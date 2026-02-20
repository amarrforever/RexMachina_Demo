// generateNostroData.js

const fs = require("fs");
const path = require("path");
const { generateNostroDataset } = require("./nostroDataGenerator");

const CONFIG = {
  seed: 42,
  today: "2026-02-20",

  totalRecIds: 845,
  suggestedPercentage: 0.6,

  currencies: ["USD", "EUR", "GBP"],
  ledgerAccounts: ["LED-1001", "LED-2001"],
  statementAccounts: ["STM-3001", "STM-4001"],

  counterparties: [
    "Bank of NY",
    "JP Morgan",
    "HSBC London",
    "Deutsche Bank"
  ],

  patterns: [
    {
      code: "1L1S_REF_AMT5",
      name: "1L1S | Ref1=Ref2 | Amt±5",
      type: "1L1S",
      amountTolerance: 5,
      enforceRefMatch: true,
      allocationReasoning: "Corporate Action proceeds received"
    },
    {
      code: "1LMS_SUM_AMT3",
      name: "1LMS | Sum(Stmnt)=Ledger | Amt±3",
      type: "1LMS",
      amountTolerance: 3,
      enforceRefMatch: false,
      allocationReasoning: "Trade settlement cash movement"
    },
    {
      code: "MLMS_NET_AMT2",
      name: "MLMS | Sum(Led)=Sum(Stmnt) | Amt±2",
      type: "MLMS",
      amountTolerance: 2,
      enforceRefMatch: false,
      allocationReasoning: "Funding Transfer between accounts"
    }
  ]
};

function main() {

  const data = generateNostroDataset(CONFIG);

  const outputDir = path.join(__dirname, "output");
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputPath = path.join(outputDir, "nostro-demo.json");

  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), "utf8");

  console.log("====================================");
  console.log("✅ Nostro demo dataset generated.");
  console.log(`📁 Output: ${outputPath}`);
  console.log(`📊 Total Rows: ${data.length}`);
  console.log("====================================");
}

main();