import { Router, Request, Response } from "express";
import { prisma } from "../prisma";
import {
  CreateTestCaseSchema,
  UpdateTestCaseSchema,
} from "../schemas/testcase.schema";

export const testCaseRouter = Router();

// GET /api/testcases - List all test cases with optional filtering
testCaseRouter.get("/", async (req: Request, res: Response) => {
  try {
    const { priority, status, search } = req.query;

    const where: any = {};
    if (priority && typeof priority === "string") {
      where.priority = priority;
    }
    if (status && typeof status === "string") {
      where.status = status;
    }
    if (search && typeof search === "string" && search.trim() !== "") {
      where.OR = [
        { title: { contains: search.trim() } },
        { description: { contains: search.trim() } },
      ];
    }

    const testcases = await prisma.testCase.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json(testcases);
  } catch (error: any) {
    console.error("Error fetching test cases:", error);
    return res.status(500).json({ error: "Failed to fetch test cases" });
  }
});

// GET /api/testcases/:id - Get test case by ID
testCaseRouter.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid test case ID format" });
    }

    const testCase = await prisma.testCase.findUnique({
      where: { id },
    });

    if (!testCase) {
      return res.status(404).json({ error: "TestCase not found" });
    }

    return res.status(200).json(testCase);
  } catch (error: any) {
    console.error("Error fetching test case:", error);
    return res.status(500).json({ error: "Failed to fetch test case" });
  }
});

// POST /api/testcases - Create a new test case
testCaseRouter.post("/", async (req: Request, res: Response) => {
  try {
    const parseResult = CreateTestCaseSchema.safeParse(req.body);

    if (!parseResult.success) {
      const errorMessage = parseResult.error.errors
        .map((e) => e.message)
        .join("; ");
      return res.status(400).json({ error: errorMessage });
    }

    const { title, description, priority, status } = parseResult.data;

    const newTestCase = await prisma.testCase.create({
      data: {
        title,
        description: description || null,
        priority,
        status,
      },
    });

    return res.status(201).json(newTestCase);
  } catch (error: any) {
    console.error("Error creating test case:", error);
    return res.status(500).json({ error: "Failed to create test case" });
  }
});

// PUT /api/testcases/:id - Update an existing test case
testCaseRouter.put("/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid test case ID format" });
    }

    const existing = await prisma.testCase.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({ error: "TestCase not found" });
    }

    const parseResult = UpdateTestCaseSchema.safeParse(req.body);

    if (!parseResult.success) {
      const errorMessage = parseResult.error.errors
        .map((e) => e.message)
        .join("; ");
      return res.status(400).json({ error: errorMessage });
    }

    const { title, description, priority, status } = parseResult.data;

    const updatedTestCase = await prisma.testCase.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description: description || null }),
        ...(priority !== undefined && { priority }),
        ...(status !== undefined && { status }),
      },
    });

    return res.status(200).json(updatedTestCase);
  } catch (error: any) {
    console.error("Error updating test case:", error);
    return res.status(500).json({ error: "Failed to update test case" });
  }
});

// DELETE /api/testcases/:id - Delete a test case
testCaseRouter.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid test case ID format" });
    }

    const existing = await prisma.testCase.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({ error: "TestCase not found" });
    }

    await prisma.testCase.delete({
      where: { id },
    });

    return res.status(200).json({ message: "TestCase deleted successfully", id });
  } catch (error: any) {
    console.error("Error deleting test case:", error);
    return res.status(500).json({ error: "Failed to delete test case" });
  }
});
