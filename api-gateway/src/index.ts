import Fastify, { type FastifyReply, type FastifyRequest } from "fastify";
import proxy, { FastifyHttpProxyOptions } from "@fastify/http-proxy";
import rateLimit from "@fastify/rate-limit";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import { createRemoteJWKSet, jwtVerify, type JWTPayload } from "jose";

declare module "fastify" {
  interface FastifyRequest {
    user?: JWTPayload;
  }
}

const AUTH_URL = process.env.AUTH_URL!; // same value as BETTER_AUTH_URL

const JWKS = createRemoteJWKSet(new URL(`${AUTH_URL}/api/auth/jwks`));

const app = Fastify({ logger: false });

await app.register(helmet);
await app.register(cors, {
  origin: process.env.FRONTEND_URL,
  credentials: true,
  exposedHeaders: ["set-auth-jwt"],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
});
await app.register(rateLimit, { max: 100, timeWindow: "1 minute" });

app.get("/health", async () => ({ status: "ok" }));

// Public: Better Auth endpoints
await app.register(proxy, {
  upstream: AUTH_URL,
  prefix: "/api/auth",
  rewritePrefix: "/api/auth",
});

async function authenticate(req: FastifyRequest, reply: FastifyReply) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return reply.code(401).send({ error: "Missing token" });
  }
  try {
    const { payload } = await jwtVerify(header.slice(7), JWKS, {
      issuer: AUTH_URL,
      audience: AUTH_URL,
    });
    req.user = payload;
  } catch {
    return reply.code(401).send({ error: "Invalid or expired token" });
  }
}

// Always strip client-supplied identity headers; add verified ones only if authenticated
const forwardUser: FastifyHttpProxyOptions["replyOptions"] = {
  rewriteRequestHeaders: (req, headers) => {
    const {
      "x-user-id": _a,
      "x-user-email": _b,
      "x-user-role": _c,
      ...clean
    } = headers;

    if (!req.user) return clean;

    return {
      ...clean,
      "x-user-id": String(req.user.sub ?? ""),
      "x-user-email": String(req.user.email ?? ""),
      "x-user-role": String(req.user.accountType ?? ""),
    };
  },
};

// Job scope: GET /job and GET /job/{job_id} are public; writes require auth
await app.register(async (jobScope) => {
  jobScope.addHook("onRequest", async (req, reply) => {
    const path = req.url.split("?")[0].replace(/\/+$/, "");
    const isPublicRead = req.method === "GET" && (path === "/job" || path.startsWith("/job/"));
    if (isPublicRead) return;
    return authenticate(req, reply);
  });

  jobScope.register(proxy, {
    upstream: process.env.JOB_SERVICE_URL || "http://localhost:3004",
    prefix: "/job",
    rewritePrefix: "/job",
    replyOptions: forwardUser,
  });
});

await app.register(async (secured) => {
  secured.addHook("onRequest", authenticate);

  secured.register(proxy, {
    upstream: process.env.PROFILE_SERVICE_URL || "http://localhost:3002",
    prefix: "/profiles",
    rewritePrefix: "/profiles",
    replyOptions: forwardUser,
  });
});

await app.listen({ port: Number(process.env.PORT ?? 3000), host: "0.0.0.0" });
