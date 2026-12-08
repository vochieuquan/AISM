export type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type Status = "DRAFT" | "ACTIVE" | "DEPRECATED";

export interface TestCase {
  id: number;
  title: string;
  description: string | null;
  priority: Priority;
  status: Status;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTestCaseDTO {
  title: string;
  description?: string;
  priority?: Priority;
  status?: Status;
}

export interface UpdateTestCaseDTO {
  title?: string;
  description?: string;
  priority?: Priority;
  status?: Status;
}

const BASE_URL = "/api/testcases";

export async function fetchTestCases(params?: {
  priority?: string;
  status?: string;
  search?: string;
}): Promise<TestCase[]> {
  const query = new URLSearchParams();
  if (params?.priority) query.append("priority", params.priority);
  if (params?.status) query.append("status", params.status);
  if (params?.search) query.append("search", params.search);

  const url = query.toString() ? `${BASE_URL}?${query.toString()}` : BASE_URL;
  const res = await fetch(url);

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Failed to fetch test cases (status ${res.status})`);
  }

  return res.json();
}

export async function getTestCaseById(id: number): Promise<TestCase> {
  const res = await fetch(`${BASE_URL}/${id}`);
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Failed to fetch test case #${id}`);
  }
  return res.json();
}

export async function createTestCase(data: CreateTestCaseDTO): Promise<TestCase> {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to create test case");
  }

  return res.json();
}

export async function updateTestCase(
  id: number,
  data: UpdateTestCaseDTO
): Promise<TestCase> {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to update test case");
  }

  return res.json();
}

export async function deleteTestCase(id: number): Promise<{ message: string; id: number }> {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to delete test case");
  }

  return res.json();
}
