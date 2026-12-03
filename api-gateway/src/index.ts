import Fastify from "fastify";
import proxy from "@fastify/http-proxy";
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
  origin: process.env.FRONTEND_URL, // must be explicit when credentials are on
  credentials: true,
  exposedHeaders: ["set-auth-jwt"],
});
await app.register(rateLimit, { max: 100, timeWindow: "1 minute" });

app.get("/health", async () => ({ status: "ok" }));

// Public: Better Auth endpoints (sign-in, sign-up, session, token, jwks)
await app.register(proxy, {
  upstream: AUTH_URL,
  prefix: "/api/auth",
  rewritePrefix: "/api/auth",

});

async function authenticate(req: any, reply: any) {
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
    console.log("Authenticated user:", req.user);
  } catch {
    return reply.code(401).send({ error: "Invalid or expired token" });
  }
}

// Strip any client-supplied identity headers, then inject verified ones
const forwardUser = {
  rewriteRequestHeaders: (req: any, headers: Record<string, any>) => {
    const {
      "x-user-id": _a,
      "x-user-email": _b,
      "x-user-role": _c,
      ...clean
    } = headers;
    return {
      ...clean,
      "x-user-id": String(req.user?.sub ?? req.user?.id ?? ""),
      "x-user-email": String(req.user?.email ?? ""),
      "x-user-role": String(req.user?.role ?? ""),
    };
  },
};

await app.register(async (secured) => {
  secured.addHook("onRequest", authenticate);

  secured.register(proxy, {
    upstream: "http://localhost:4002",
    prefix: "/users",
    rewritePrefix: "/users",
    replyOptions: forwardUser,
  });
  secured.register(proxy, {
    upstream: "http://localhost:4003",
    prefix: "/orders",
    rewritePrefix: "/orders",
    replyOptions: forwardUser,
  });

  secured.register(proxy, {
    upstream: process.env.PROFILE_SERVICE_URL || "http://localhost:3002",
    prefix: "/profiles",
    rewritePrefix: "/profiles",
    replyOptions: forwardUser,
  });
});

await app.listen({ port: Number(process.env.PORT ?? 3000), host: "0.0.0.0" });
