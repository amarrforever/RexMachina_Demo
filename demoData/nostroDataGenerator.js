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
  let groupCounter = 1000; // numeric unique GroupIDs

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

  function nextGroupId() {
    return (++groupCounter).toString();
  }

  function randomDate(daysBack = 30) {
    const d = new Date(today);
    d.setDate(d.getDate() - Math.floor(rand() * daysBack));
    return d.toISOString().split("T")[0];
  }

  function calculateAge(postDate) {
    return Math.floor((today - new Date(postDate)) / (1000 * 60 * 60 * 24));
  }

  function pushRow(common, side, amount, debitCredit) {
    dataset.push({
      ...common,
      recordSide: side,
      debitCredit,
      amount
    });
  }

  function generateSuggestedRecId(pattern) {

    const recId = buildRecId();
    const groupId = nextGroupId(); // UNIQUE per RecID

    const currency = randomFrom(config.currencies);
    const ledgerAccount = randomFrom(config.ledgerAccounts);
    const statementAccount = randomFrom(config.statementAccounts);
    const counterparty = randomFrom(config.counterparties);

    const postDate = randomDate();
    const valueDate = randomDate();
    const baseAmount = Math.floor(rand() * 200000) + 10000;

    const referenceValue = `REF-${Math.floor(rand() * 100000)}`;

    const reasoning = pattern.allocationReasoning;
    const dept = allocationMap[reasoning];

    const common = {
      recId,
      currency,
      ledgerAccount,
      statementAccount,
      counterpartyName: counterparty,
      beneficiaryDetails: `${counterparty} Beneficiary`,
      valueDate,
      postDate,
      age: calculateAge(postDate),
      reference_1: pattern.enforceRefMatch ? referenceValue : `REF-${Math.floor(rand() * 100000)}`,
      reference_2: pattern.enforceRefMatch ? referenceValue : `REF-${Math.floor(rand() * 100000)}`,
      reference_3: `R3-${recId}`,
      reference_4: `R4-${recId}`,
      reference_5: `R5-${recId}`,
      tradeDetails: reasoning,
      assignedTo: dept,
      suggestedMatch: "Yes",
      similarityPattern: pattern.name,
      groupId: groupId,
      recommendedAllocation: dept,
      allocationReasoning: reasoning,
      cardinalityType: pattern.type
    };

    // ----------------------------
    // 1L1S
    // ----------------------------
    if (pattern.type === "1L1S") {

      const tolerance = Math.floor(rand() * pattern.amountTolerance);
      const ledgerAmt = baseAmount;
      const stmtAmt = -(ledgerAmt) + tolerance;

      pushRow(common, "Ledger", ledgerAmt, "Debit");
      pushRow(common, "Statement", stmtAmt, "Credit");
    }

    // ----------------------------
    // 1LMS
    // ----------------------------
    else if (pattern.type === "1LMS") {

      const stmtCount = 2 + Math.floor(rand() * 3);
      const ledgerAmt = baseAmount;

      pushRow(common, "Ledger", ledgerAmt, "Debit");

      let remaining = -ledgerAmt;

      for (let i = 0; i < stmtCount - 1; i++) {
        const part = Math.floor(ledgerAmt / stmtCount);
        remaining -= -part;
        pushRow(common, "Statement", -part, "Credit");
      }

      const tolerance = Math.floor(rand() * pattern.amountTolerance);
      const finalStmt = remaining + tolerance;

      pushRow(common, "Statement", finalStmt, "Credit");
    }

    // ----------------------------
    // MLMS
    // ----------------------------
    else if (pattern.type === "MLMS") {

      const ledgerCount = 2 + Math.floor(rand() * 2);
      const stmtCount = 2 + Math.floor(rand() * 2);

      let totalLedger = 0;

      for (let i = 0; i < ledgerCount; i++) {
        const part = Math.floor(baseAmount / ledgerCount);
        totalLedger += part;
        pushRow(common, "Ledger", part, "Debit");
      }

      let remaining = -totalLedger;

      for (let i = 0; i < stmtCount - 1; i++) {
        const part = Math.floor(totalLedger / stmtCount);
        remaining -= -part;
        pushRow(common, "Statement", -part, "Credit");
      }

      const tolerance = Math.floor(rand() * pattern.amountTolerance);
      const finalStmt = remaining + tolerance;

      pushRow(common, "Statement", finalStmt, "Credit");
    }
  }

  function generateManualRecId() {

    const recId = buildRecId();

    const common = {
      recId,
      currency: randomFrom(config.currencies),
      ledgerAccount: randomFrom(config.ledgerAccounts),
      statementAccount: randomFrom(config.statementAccounts),
      counterpartyName: randomFrom(config.counterparties),
      beneficiaryDetails: "Unknown",
      valueDate: randomDate(),
      postDate: randomDate(60),
      age: 0,
      reference_1: `X-${Math.floor(rand() * 100000)}`,
      reference_2: `Y-${Math.floor(rand() * 100000)}`,
      reference_3: "",
      reference_4: "",
      reference_5: "",
      tradeDetails: "",
      assignedTo: "",
      suggestedMatch: "No",
      similarityPattern: null,
      groupId: null,
      recommendedAllocation: null,
      allocationReasoning: null,
      cardinalityType: null
    };

    const ledgerCount = 1 + Math.floor(rand() * 3);
    const stmtCount = 1 + Math.floor(rand() * 3);

    for (let i = 0; i < ledgerCount; i++) {
      pushRow(common, "Ledger", Math.floor(rand() * 200000), "Debit");
    }

    for (let i = 0; i < stmtCount; i++) {
      pushRow(common, "Statement", -Math.floor(rand() * 200000), "Credit");
    }
  }

  const suggestedTotal = Math.floor(config.totalRecIds * config.suggestedPercentage);
  const manualTotal = config.totalRecIds - suggestedTotal;

  for (let i = 0; i < suggestedTotal; i++) {
    const pattern = randomFrom(config.patterns);
    generateSuggestedRecId(pattern);
  }

  for (let i = 0; i < manualTotal; i++) {
    generateManualRecId();
  }

  return dataset;
}

module.exports = { generateNostroDataset };