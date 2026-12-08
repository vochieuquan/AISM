import { prisma } from "../src/prisma";

async function main() {
  console.log("Seeding database with sample TestCases...");
  await prisma.testCase.deleteMany();

  const tc1 = await prisma.testCase.create({
    data: {
      title: "Verify OAuth Login with Google",
      description: "[SmokeTest] 1. Navigate to /login; 2. Click Google Auth button; 3. Assert redirect to dashboard with JWT token.",
      priority: "HIGH",
      status: "ACTIVE",
    },
  });

  const tc2 = await prisma.testCase.create({
    data: {
      title: "Flaky Test Detection for Checkout Flow",
      description: "[Regression] Auto-triage failure logs when network lag occurs during 3DSecure verification step.",
      priority: "CRITICAL",
      status: "ACTIVE",
    },
  });

  const tc3 = await prisma.testCase.create({
    data: {
      title: "Self-healing Locator for Dynamic Payment Button",
      description: "[Integration] Evaluate DOM mutations and test backup CSS/XPath selectors when primary ID changes.",
      priority: "MEDIUM",
      status: "DRAFT",
    },
  });

  const tc4 = await prisma.testCase.create({
    data: {
      title: "Legacy XML Report Ingestion (Deprecated)",
      description: "[Report] Ingest old JUnit XML format from legacy Jenkins pipeline.",
      priority: "LOW",
      status: "DEPRECATED",
    },
  });

  console.log(`Seeded 4 test cases successfully: #${tc1.id}, #${tc2.id}, #${tc3.id}, #${tc4.id}`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
