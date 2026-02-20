// generateNostroData.js

// generateNostroData.js

const fs = require("fs");
const path = require("path");
const { generateNostroDataset } = require("./nostroDataGenerator");

/*
======================================================
CONFIGURATION KNOBS (DEMO CONTROL PANEL)
======================================================
*/

const CONFIG = {

  // Deterministic seed
  seed: 42,

  // Anchor date for Age calculation
  today: "2026-02-20",

  // Total reconciliation cases (RecIDs)
  totalRecIds: 845,

  // % of cases that receive suggested matching
  suggestedPercentage: 0.6,   // 60% → ~507 cases

  currencies: ["USD", "EUR", "GBP"],

  ledgerAccounts: [
    "LED-1001",
    "LED-2001",
    "LED-3001"
  ],

  statementAccounts: [
    "STM-4001",
    "STM-5001",
    "STM-6001"
  ],

  counterparties: [
    "Bank of NY",
    "JP Morgan",
    "HSBC London",
    "Deutsche Bank",
    "Citi NA"
  ],

  patterns: [
    {
      name: "1L1S | Ref Match | Amt±5",
      type: "1L1S",
      amountTolerance: 5,
      allocationReasoning: "Corporate Action proceeds received"
    },
    {
      name: "1LMS | Sweep Pattern | Amt±3",
      type: "1LMS",
      amountTolerance: 3,
      allocationReasoning: "Trade settlement cash movement"
    },
    {
      name: "MLMS | Funding Net | Amt±2",
      type: "MLMS",
      amountTolerance: 2,
      allocationReasoning: "Funding Transfer between accounts"
    }
  ]
};

/*
======================================================
GENERATION EXECUTION
======================================================
*/

function main() {

  try {

    const data = generateNostroDataset(CONFIG);

    const outputDir = path.join(__dirname, "output");

    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const outputPath = path.join(outputDir, "nostro-demo.json");

    fs.writeFileSync(
      outputPath,
      JSON.stringify(data, null, 2),
      "utf8"
    );

    console.log("====================================");
    console.log("✅ Nostro demo dataset generated.");
    console.log(`📁 Output: ${outputPath}`);
    console.log(`📊 Total Rows: ${data.length}`);
    console.log("====================================");

    /*
      Console sanity check
    */

    const totalRecIds = new Set(data.map(r => r.recId)).size;
    const suggestedRecIds = new Set(
      data.filter(r => r.suggestedMatch === "Yes")
          .map(r => r.recId)
    ).size;

    console.log(`Total RecIDs: ${totalRecIds}`);
    console.log(`Suggested RecIDs: ${suggestedRecIds}`);
    console.log(`Manual RecIDs: ${totalRecIds - suggestedRecIds}`);

  } catch (err) {
    console.error("❌ Generation failed:");
    console.error(err.message);
    process.exit(1);
  }
}

main();