// nostroDataGenerator.js

function createRNG(seed) {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;
  return function () {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function generateNostroDataset(config) {

  const rand = createRNG(config.seed);
  const today = new Date(config.today);

  const dataset = [];
  let recCounter = 1;

  const allocationMap = {
    "Corporate Action proceeds received": "CAIP",
    "Trade settlement cash movement": "TSET",
    "Funding Transfer between accounts": "TRSY"
  };

  function randomFrom(arr) {
    return arr[Math.floor(rand() * arr.length)];
  }

  function buildRecId() {
    return `REC-${String(recCounter++).padStart(5, "0")}`;
  }

  function randomDate(daysBack = 20) {
    const d = new Date(today);
    d.setDate(d.getDate() - Math.floor(rand() * daysBack));
    return d.toISOString().split("T")[0];
  }

  function age(postDate) {
    return Math.floor((today - new Date(postDate)) / (1000 * 60 * 60 * 24));
  }

  function pushRow(common, side, amount) {
    dataset.push({
      ...common,
      recordSide: side,
      amount
    });
  }

  function generateSuggestedCase(pattern) {

    const recId = buildRecId();
    const currency = randomFrom(config.currencies);
    const reasoning = pattern.allocationReasoning;
    const dept = allocationMap[reasoning];

    const ledgerAccount = randomFrom(config.ledgerAccounts);
    const statementAccount = randomFrom(config.statementAccounts);
    const counterparty = randomFrom(config.counterparties);

    const postDate = randomDate();
    const valueDate = randomDate();

    const common = {
      recId,
      currency,
      ledgerAccount,
      statementAccount,
      counterpartyName: counterparty,
      beneficiaryDetails: `${counterparty} Beneficiary`,
      valueDate,
      postDate,
      age: age(postDate),
      reference_1: `REF-${Math.floor(rand() * 10000)}`,
      reference_2: `REF-${Math.floor(rand() * 10000)}`,
      reference_3: `R3-${recId}`,
      reference_4: `R4-${recId}`,
      reference_5: `R5-${recId}`,
      tradeDetails: reasoning,
      assignedTo: dept,
      suggestedMatch: "Yes",
      similarityPattern: pattern.name,
      recommendedAllocation: dept,
      allocationReasoning: reasoning,
      cardinalityType: pattern.type
    };

    const baseAmount = Math.floor(rand() * 200000) + 10000;

    if (pattern.type === "1L1S") {

      const ledgerAmt = baseAmount;
      const stmtAmt = -ledgerAmt + Math.floor(rand() * pattern.amountTolerance);

      pushRow(common, "Ledger", ledgerAmt);
      pushRow(common, "Statement", stmtAmt);

    }

    else if (pattern.type === "1LMS") {

      const stmtCount = 2 + Math.floor(rand() * 3);
      const ledgerAmt = baseAmount;
      let totalStmt = 0;

      for (let i = 0; i < stmtCount - 1; i++) {
        const part = Math.floor(baseAmount / stmtCount);
        totalStmt += part;
        pushRow(common, "Statement", -part);
      }

      const finalPart =
        -(ledgerAmt) - totalStmt +
        Math.floor(rand() * pattern.amountTolerance);

      pushRow(common, "Statement", finalPart);
      pushRow(common, "Ledger", ledgerAmt);

    }

    else if (pattern.type === "MLMS") {

      const ledgerCount = 2 + Math.floor(rand() * 2);
      const stmtCount = 2 + Math.floor(rand() * 2);

      let totalLedger = 0;

      for (let i = 0; i < ledgerCount; i++) {
        const part = Math.floor(baseAmount / ledgerCount);
        totalLedger += part;
        pushRow(common, "Ledger", part);
      }

      let totalStmt = 0;

      for (let i = 0; i < stmtCount - 1; i++) {
        const part = Math.floor(totalLedger / stmtCount);
        totalStmt += part;
        pushRow(common, "Statement", -part);
      }

      const finalStmt =
        -(totalLedger) - totalStmt +
        Math.floor(rand() * pattern.amountTolerance);

      pushRow(common, "Statement", finalStmt);
    }
  }

  function generateManualCase() {

    const recId = buildRecId();
    const currency = randomFrom(config.currencies);
    const ledgerAccount = randomFrom(config.ledgerAccounts);
    const statementAccount = randomFrom(config.statementAccounts);

    const postDate = randomDate(40);

    const common = {
      recId,
      currency,
      ledgerAccount,
      statementAccount,
      counterpartyName: randomFrom(config.counterparties),
      beneficiaryDetails: "Unknown",
      valueDate: randomDate(),
      postDate,
      age: age(postDate),
      reference_1: `X-${Math.floor(rand() * 10000)}`,
      reference_2: `Y-${Math.floor(rand() * 10000)}`,
      reference_3: "",
      reference_4: "",
      reference_5: "",
      tradeDetails: "",
      assignedTo: "",
      suggestedMatch: "No",
      similarityPattern: null,
      recommendedAllocation: null,
      allocationReasoning: null,
      cardinalityType: "Manual"
    };

    const ledgerCount = 1 + Math.floor(rand() * 3);
    const stmtCount = 1 + Math.floor(rand() * 3);

    for (let i = 0; i < ledgerCount; i++) {
      pushRow(common, "Ledger", Math.floor(rand() * 200000));
    }

    for (let i = 0; i < stmtCount; i++) {
      pushRow(common, "Statement", -Math.floor(rand() * 200000));
    }
  }

  const suggestedCount = Math.floor(
    config.totalRecIds * config.suggestedPercentage
  );

  const manualCount = config.totalRecIds - suggestedCount;

  for (let i = 0; i < suggestedCount; i++) {
    const pattern = randomFrom(config.patterns);
    generateSuggestedCase(pattern);
  }

  for (let i = 0; i < manualCount; i++) {
    generateManualCase();
  }

  return dataset;
}

module.exports = { generateNostroDataset };