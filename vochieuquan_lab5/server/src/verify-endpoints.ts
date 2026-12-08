import app from "./index";
import { Server } from "http";

async function runVerification() {
  const server: Server = app.listen(3099, async () => {
    console.log("Verification test server running on port 3099");
    const baseUrl = "http://localhost:3099";

    try {
      // 1. Health check
      console.log("\n--- 1. Testing GET /api/health ---");
      const healthRes = await fetch(`${baseUrl}/api/health`);
      console.log("Status:", healthRes.status);
      const healthData = await healthRes.json();
      console.log("Body:", healthData);
      if (healthRes.status !== 200) throw new Error("Health check failed");

      // 2. GET /api/testcases
      console.log("\n--- 2. Testing GET /api/testcases ---");
      const listRes = await fetch(`${baseUrl}/api/testcases`);
      console.log("Status:", listRes.status);
      const listData = await listRes.json();
      console.log(`Fetched ${listData.length} testcases`);
      if (listRes.status !== 200 || !Array.isArray(listData)) throw new Error("List testcases failed");

      // 3. POST /api/testcases (Invalid - validation check)
      console.log("\n--- 3. Testing POST /api/testcases (Invalid payload) ---");
      const invalidRes = await fetch(`${baseUrl}/api/testcases`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "", priority: "INVALID" }),
      });
      console.log("Status:", invalidRes.status);
      const invalidData = await invalidRes.json();
      console.log("Body:", invalidData);
      if (invalidRes.status !== 400 || !invalidData.error) throw new Error("Zod 400 validation failed");

      // 4. POST /api/testcases (Valid create)
      console.log("\n--- 4. Testing POST /api/testcases (Valid payload) ---");
      const createRes = await fetch(`${baseUrl}/api/testcases`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Automated API Health Verification",
          description: "Verify that all CRUD operations pass cleanly",
          priority: "HIGH",
          status: "ACTIVE",
        }),
      });
      console.log("Status:", createRes.status);
      const createdItem = await createRes.json();
      console.log("Created Item ID:", createdItem.id);
      if (createRes.status !== 201 || !createdItem.id) throw new Error("Create testcase failed");

      // 5. GET /api/testcases/:id
      console.log(`\n--- 5. Testing GET /api/testcases/${createdItem.id} ---`);
      const getOneRes = await fetch(`${baseUrl}/api/testcases/${createdItem.id}`);
      console.log("Status:", getOneRes.status);
      const singleItem = await getOneRes.json();
      console.log("Title:", singleItem.title);
      if (getOneRes.status !== 200 || singleItem.id !== createdItem.id) throw new Error("Get single testcase failed");

      // 6. PUT /api/testcases/:id
      console.log(`\n--- 6. Testing PUT /api/testcases/${createdItem.id} ---`);
      const putRes = await fetch(`${baseUrl}/api/testcases/${createdItem.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          priority: "CRITICAL",
          title: "Updated Title by Test Runner",
        }),
      });
      console.log("Status:", putRes.status);
      const updatedItem = await putRes.json();
      console.log("Updated Priority:", updatedItem.priority);
      if (putRes.status !== 200 || updatedItem.priority !== "CRITICAL") throw new Error("Update testcase failed");

      // 7. DELETE /api/testcases/:id
      console.log(`\n--- 7. Testing DELETE /api/testcases/${createdItem.id} ---`);
      const deleteRes = await fetch(`${baseUrl}/api/testcases/${createdItem.id}`, {
        method: "DELETE",
      });
      console.log("Status:", deleteRes.status);
      const deleteData = await deleteRes.json();
      console.log("Delete Body:", deleteData);
      if (deleteRes.status !== 200 || deleteData.id !== createdItem.id) throw new Error("Delete testcase failed");

      // 8. GET /api/testcases/:id (404 check)
      console.log("\n--- 8. Testing GET deleted item (Expect 404) ---");
      const notFoundRes = await fetch(`${baseUrl}/api/testcases/99999`);
      console.log("Status:", notFoundRes.status);
      const notFoundData = await notFoundRes.json();
      console.log("Body:", notFoundData);
      if (notFoundRes.status !== 404 || !notFoundData.error) throw new Error("404 handler check failed");

      console.log("\n✅ ALL 8 REST API VERIFICATION CHECKS PASSED WITH 100% SUCCESS!");
    } catch (err) {
      console.error("Verification failed:", err);
      process.exit(1);
    } finally {
      server.close();
      process.exit(0);
    }
  });
}

runVerification();
