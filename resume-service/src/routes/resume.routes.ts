import { Hono } from "hono";
import { eq, desc } from "drizzle-orm";

import { resume } from "../db/schema.js";
import { db } from "../db/db.js";
import {
  createResumeSchema,
  updateResumeSchema,
  listResumesQuery,
  resumeIdParam,
} from "../schemas/resume.schema.js";

export const resumeRoutes = new Hono();

// -------------------------------------
// CREATE RESUME
// POST /resumes
// -------------------------------------

resumeRoutes.post("/", async (c) => {
  const body = await c.req.json().catch(() => null);

  const parsed = createResumeSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      {
        success: false,
        message: "Invalid resume data",
        errors: parsed.error.flatten(),
      },
      400,
    );
  }

  const { userId, title, data } = parsed.data;

  try {
    const [created] = await db
      .insert(resume)
      .values({ userId, title, data })
      .returning();

    return c.json(
      {
        success: true,
        resume: created,
      },
      201,
    );
  } catch (error) {
    console.error("Create resume failed:", error);
    return c.json(
      {
        success: false,
        message: "Unable to create resume",
      },
      500,
    );
  }
});

// -------------------------------------
// LIST RESUMES
// GET /resumes?userId=...
// -------------------------------------

resumeRoutes.get("/", async (c) => {
  const query = c.req.query();
  const parsed = listResumesQuery.safeParse(query);

  if (!parsed.success) {
    return c.json(
      {
        success: false,
        message: "Invalid query parameters",
        errors: parsed.error.flatten(),
      },
      400,
    );
  }

  const { userId, limit, offset } = parsed.data;

  try {
    const where = userId ? eq(resume.userId, userId) : undefined;
    const items = await db
      .select()
      .from(resume)
      .where(where)
      .orderBy(desc(resume.updatedAt))
      .limit(limit)
      .offset(offset);

    return c.json({
      success: true,
      items,
      count: items.length,
    });
  } catch (error) {
    console.error("List resumes failed:", error);
    return c.json(
      {
        success: false,
        message: "Unable to list resumes",
      },
      500,
    );
  }
});

// -------------------------------------
// GET RESUME BY ID
// GET /resumes/:id
// -------------------------------------

resumeRoutes.get("/:id", async (c) => {
  const { id } = c.req.param();

  const parsed = resumeIdParam.safeParse({ id });
  if (!parsed.success) {
    return c.json(
      {
        success: false,
        message: "Invalid resume id",
        errors: parsed.error.flatten(),
      },
      400,
    );
  }

  try {
    const [found] = await db
      .select()
      .from(resume)
      .where(eq(resume.id, parsed.data.id));

    if (!found) {
      return c.json(
        {
          success: false,
          message: "Resume not found",
        },
        404,
      );
    }

    return c.json({
      success: true,
      resume: found,
    });
  } catch (error) {
    console.error("Get resume failed:", error);
    return c.json(
      {
        success: false,
        message: "Unable to get resume",
      },
      500,
    );
  }
});

// -------------------------------------
// UPDATE RESUME
// PUT /resumes/:id
// -------------------------------------

resumeRoutes.put("/:id", async (c) => {
  const { id } = c.req.param();

  const paramParsed = resumeIdParam.safeParse({ id });
  if (!paramParsed.success) {
    return c.json(
      {
        success: false,
        message: "Invalid resume id",
        errors: paramParsed.error.flatten(),
      },
      400,
    );
  }

  const body = await c.req.json().catch(() => null);
  const parsed = updateResumeSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      {
        success: false,
        message: "Invalid update data",
        errors: parsed.error.flatten(),
      },
      400,
    );
  }

  const { title, data } = parsed.data;

  const updateValues: Record<string, unknown> = {};
  if (title !== undefined) updateValues.title = title;
  if (data !== undefined) updateValues.data = data;

  if (Object.keys(updateValues).length === 0) {
    return c.json(
      {
        success: false,
        message: "No fields to update",
      },
      400,
    );
  }

  try {
    const [updated] = await db
      .update(resume)
      .set(updateValues)
      .where(eq(resume.id, paramParsed.data.id))
      .returning();

    if (!updated) {
      return c.json(
        {
          success: false,
          message: "Resume not found",
        },
        404,
      );
    }

    return c.json({
      success: true,
      resume: updated,
    });
  } catch (error) {
    console.error("Update resume failed:", error);
    return c.json(
      {
        success: false,
        message: "Unable to update resume",
      },
      500,
    );
  }
});

// -------------------------------------
// DELETE RESUME
// DELETE /resumes/:id
// -------------------------------------

resumeRoutes.delete("/:id", async (c) => {
  const { id } = c.req.param();

  const parsed = resumeIdParam.safeParse({ id });
  if (!parsed.success) {
    return c.json(
      {
        success: false,
        message: "Invalid resume id",
        errors: parsed.error.flatten(),
      },
      400,
    );
  }

  try {
    const [deleted] = await db
      .delete(resume)
      .where(eq(resume.id, parsed.data.id))
      .returning();

    if (!deleted) {
      return c.json(
        {
          success: false,
          message: "Resume not found",
        },
        404,
      );
    }

    return c.json({
      success: true,
      resume: deleted,
    });
  } catch (error) {
    console.error("Delete resume failed:", error);
    return c.json(
      {
        success: false,
        message: "Unable to delete resume",
      },
      500,
    );
  }
});
