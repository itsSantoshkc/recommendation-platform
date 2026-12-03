import { Hono } from "hono";
import { eq } from "drizzle-orm";

import { auth } from "../auth.js";

import {
  userRegisterSchema,
  companyRegisterSchema,
  loginSchema,
} from "../schemas/auth.schema.js";
import { user } from "../db/schema.js";
import { db } from "../db/db.js";

export const authRoutes = new Hono();

// -------------------------------------
// USER REGISTRATION
// POST /api/auth/user/register
// -------------------------------------

authRoutes.post("/user/register", async (c) => {
  const body = await c.req.json().catch(() => null);

  const parsed = userRegisterSchema.safeParse(body);

  if (!parsed.success) {
    return c.json(
      {
        success: false,
        message: "Invalid registration data",
        errors: parsed.error.flatten(),
      },
      400,
    );
  }

  const { name, email, password , phone, address} = parsed.data;
  try {
    const response = await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
        //@ts-ignore
        accountType: "USER",
        phone,
        address,
      },
      asResponse: true,
    });
    return response;
  } catch (error) {
    console.error("User registration failed:", error);

    return c.json(
      {
        success: false,
        message: "Unable to register user",
      },
      500,
    );
  }
});

// -------------------------------------
// COMPANY REGISTRATION
// POST /api/auth/company/register
// -------------------------------------

authRoutes.post("/company/register", async (c) => {
  const body = await c.req.json().catch(() => null);

  const parsed = companyRegisterSchema.safeParse(body);

  if (!parsed.success) {
    return c.json(
      {
        success: false,
        message: "Invalid company registration data",
        errors: parsed.error.flatten(),
      },
      400,
    );
  }

  const { companyName, email, password,address,phone } = parsed.data;

  try {
    const response = await auth.api.signUpEmail({
      body: {
        name: companyName,
        email,
        password,
        //@ts-ignore
        accountType: "COMPANY",
        phone,
        address,
      },
      asResponse: true,
    });
    console.log("Company registration response:", response);
    return response;
  } catch (error) {
    console.error("Company registration failed:", error);

    return c.json(
      {
        success: false,
        message: "Unable to register company",
      },
      500,
    );
  }
});

// -------------------------------------
// SHARED LOGIN FUNCTION
// -------------------------------------

async function loginAccount(
  email: string,
  password: string,
  accountType: "USER" | "COMPANY",
) {
  // Check account type using Drizzle
  const [existingUser] = await db
    .select({
      id: user.id,
      accountType: user.accountType,
    })
    .from(user)
    .where(eq(user.email, email))
    .limit(1);

  // Don't reveal whether the email exists
  if (!existingUser || existingUser.accountType !== accountType) {
    return null;
  }

  // Let Better Auth verify the password
  return auth.api.signInEmail({
    body: {
      email,
      password,
      rememberMe: true,
    },
    asResponse: true,
  });
}

// -------------------------------------
// USER LOGIN
// POST /api/auth/user/login
// -------------------------------------

authRoutes.post("/user/login", async (c) => {
  const body = await c.req.json().catch(() => null);

  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return c.json(
      {
        success: false,
        message: "Invalid login data",
        errors: parsed.error.flatten(),
      },
      400,
    );
  }

  try {
    const response = await loginAccount(
      parsed.data.email,
      parsed.data.password,
      "USER",
    );

    if (!response) {
      return c.json(
        {
          success: false,
          message: "Invalid email or password",
        },
        401,
      );
    }

    return response;
  } catch (error) {
    console.error("User login failed:", error);

    return c.json(
      {
        success: false,
        message: "Login failed",
      },
      401,
    );
  }
});

// -------------------------------------
// COMPANY LOGIN
// POST /api/auth/company/login
// -------------------------------------

authRoutes.post("/company/login", async (c) => {
  const body = await c.req.json().catch(() => null);

  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return c.json(
      {
        success: false,
        message: "Invalid login data",
        errors: parsed.error.flatten(),
      },
      400,
    );
  }

  try {
    const response = await loginAccount(
      parsed.data.email,
      parsed.data.password,
      "COMPANY",
    );

    if (!response) {
      return c.json(
        {
          success: false,
          message: "Invalid email or password",
        },
        401,
      );
    }

    return response;
  } catch (error) {
    console.error("Company login failed:", error);

    return c.json(
      {
        success: false,
        message: "Login failed",
      },
      401,
    );
  }
});
