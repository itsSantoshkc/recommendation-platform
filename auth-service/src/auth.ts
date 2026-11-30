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
        input: false,
        defaultValue: "USER",
      },
    },
  },

  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          sub: user.id,
          email: user.email,
          accountType: user.accountType,
        }),
      },
    }),
  ],

  trustedOrigins: ["http://localhost:3001"],
});
