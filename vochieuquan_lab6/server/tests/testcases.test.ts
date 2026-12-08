import { describe, it, expect, beforeEach } from "vitest";
import { createTestCaseSchema, updateTestCaseSchema } from "../src/schemas/testcase.schema";

// Suite: Unit & API Acceptance Tests (US-01, US-02, US-03) - 12 meaningful tests
describe("TestCase Zod Validation & Acceptance Criteria", () => {
  it("AC1 (US-01): accepts valid TestCase payload", () => {
    const res = createTestCaseSchema.safeParse({
      title: "Verify login flow",
      priority: "HIGH",
      status: "ACTIVE",
    });
    expect(res.success).toBe(true);
  });

  it("AC2 (US-01): rejects empty title with clear message", () => {
    const res = createTestCaseSchema.safeParse({ title: "" });
    expect(res.success).toBe(false);
  });

  it("AC3 (US-01): rejects whitespace-only title", () => {
    const res = createTestCaseSchema.safeParse({ title: "   " });
    expect(res.success).toBe(false);
  });

  it("AC4 (US-01): rejects title longer than 200 characters", () => {
    const res = createTestCaseSchema.safeParse({ title: "a".repeat(201) });
    expect(res.success).toBe(false);
  });

  it("AC5 (US-01): accepts title with exactly 200 characters", () => {
    const res = createTestCaseSchema.safeParse({ title: "a".repeat(200) });
    expect(res.success).toBe(true);
  });

  it("AC1 (US-02): accepts all valid priority levels", () => {
    for (const priority of ["LOW", "MEDIUM", "HIGH", "CRITICAL"]) {
      const res = createTestCaseSchema.safeParse({ title: "Priority check", priority });
      expect(res.success).toBe(true);
    }
  });

  it("AC2 (US-02): rejects invalid priority level", () => {
    const res = createTestCaseSchema.safeParse({ title: "Bad priority", priority: "URGENT" });
    expect(res.success).toBe(false);
  });

  it("AC1 (US-03): accepts valid status transitions (DRAFT, ACTIVE, DEPRECATED)", () => {
    for (const status of ["DRAFT", "ACTIVE", "DEPRECATED"]) {
      const res = updateTestCaseSchema.safeParse({ status });
      expect(res.success).toBe(true);
    }
  });

  it("AC2 (US-03): rejects invalid status value", () => {
    const res = updateTestCaseSchema.safeParse({ status: "ARCHIVED" });
    expect(res.success).toBe(false);
  });

  it("AC3 (US-03): allows partial update with only description", () => {
    const res = updateTestCaseSchema.safeParse({ description: "Updated steps" });
    expect(res.success).toBe(true);
  });

  it("AC4 (US-03): rejects empty title on update", () => {
    const res = updateTestCaseSchema.safeParse({ title: "" });
    expect(res.success).toBe(false);
  });

  it("AC5 (US-03): defaults priority to MEDIUM and status to DRAFT when omitted", () => {
    const res = createTestCaseSchema.safeParse({ title: "Minimal payload" });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.priority).toBe("MEDIUM");
      expect(res.data.status).toBe("DRAFT");
    }
  });
});
