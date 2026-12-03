import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { jwt } from "better-auth/plugins/jwt";
import { db } from "./db/db.js";
import * as schema from './db/schema.js';
import "dotenv/config";





export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  basePath: "/api/auth",
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3001",
  secret: process.env.BETTER_AUTH_SECRET,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },

  user: {
    additionalFields: {
      accountType: {
        type: "string",
        required: true,
        input: true,
        defaultValue: "USER",
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      address: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },

  plugins: [
    jwt({
    jwt: {
      expirationTime: "15m",
      definePayload: ({ user }) => ({
          sub: user.id,
          email: user.email,
          accountType: user.accountType,
        }),
      },
    }),
  ],

  trustedOrigins: process.env.TRUSTED_ORIGIN!.split(','),
});
