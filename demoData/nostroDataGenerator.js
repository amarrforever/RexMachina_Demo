/**
 * ============================================================
 * Nostro Data Generator Engine
 * ============================================================
 *
 * Responsibilities:
 *  - Generate reconciliation scopes (reconIds)
 *  - Generate suggested groups based on patternConfig
 *  - Generate manual records
 *  - Enforce grouping + matching + tolerance rules
 *  - Apply allocation logic (independent of matching)
 *  - Emit patternMeta per record
 *  - Produce console summary stats
 *
 * No UI logic here.
 */

const generatorConfig = require("./generatorConfig");
const patternConfig = require("./patternConfig");

/* ============================================================
   Utility Helpers
============================================================ */

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pad(num, size) {
  return String(num).padStart(size, "0");
}

function randomAmount(base = 100000) {
  return randomInt(1000, base);
}

function todayMinus(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().split("T")[0];
}

/* ============================================================
   Recon Scope Generator
============================================================ */

function generateReconScopes(count) {

  const currencies = ["USD", "GBP", "EUR", "HKD"];
  const agentBanks = ["CITI", "JPM", "HSBC", "DB", "BNY"];

  const scopes = [];

  for (let i = 1; i <= count; i++) {

    const currency = randomChoice(currencies);
    const agentBank = randomChoice(agentBanks);

    scopes.push({
      reconId: `RECON_${pad(i, 3)}`,
      ledgerAccount: `${randomInt(100000, 999999)}-${currency}`,
      statementAccount: `${randomInt(10000000, 99999999)}`,
      currency,
      agentBank
    });
  }

  return scopes;
}

/* ============================================================
   Weighted Pattern Selection
============================================================ */

function selectPattern(patterns) {
  const totalWeight = patterns.reduce((sum, p) => sum + p.weight, 0);
  const rand = Math.random() * totalWeight;

  let cumulative = 0;

  for (let pattern of patterns) {
    cumulative += pattern.weight;
    if (rand <= cumulative) return pattern;
  }

  return patterns[0];
}

/* ============================================================
   Fuzzy Mutation
============================================================ */

function mutateRef(value, strength) {
  if (!generatorConfig.enableFuzzy) return value;

  let result = value;

  const mutations = [
    v => v.replace("1", "I"),
    v => v.replace("5", "S"),
    v => v.replace("-", ""),
    v => v.slice(0, -1)
  ];

  for (let i = 0; i < strength; i++) {
    const mutation = randomChoice(mutations);
    result = mutation(result);
  }

  return result;
}

/* ============================================================
   Allocation Engine
============================================================ */

function determineAllocation(tradeDetails) {

  const map = [
    { key: "DIV", value: "CAIP", reason: "Corporate Action proceeds detected" },
    { key: "COUPON", value: "FIIP", reason: "Fixed income coupon receipt" },
    { key: "FX", value: "FXIP", reason: "FX settlement detected" },
    { key: "MARGIN", value: "TREAS", reason: "Margin related movement" },
    { key: "FEE", value: "OPEX", reason: "Operational fee posting" }
  ];

  for (let rule of map) {
    if (tradeDetails.includes(rule.key)) {
      return { allocation: rule.value, reasoning: rule.reason };
    }
  }

  return { allocation: null, reasoning: null };
}

/* ============================================================
   Suggested Group Generator
============================================================ */

function generateSuggestedGroup(scope, pattern, recordCounter, groupId) {

  const groupRecords = [];

  const ledgerCount = randomInt(
    pattern.cardinality.ledger.min,
    pattern.cardinality.ledger.max
  );

  const statementCount = randomInt(
    pattern.cardinality.statement.min,
    pattern.cardinality.statement.max
  );

  const totalLedger = [];
  const totalStatement = [];

  const baseRef = `TRD-${randomInt(10000, 99999)}`;
  const groupingValue = pattern.grouping
    ? `GRP-${randomInt(1000, 9999)}`
    : null;

  let sumLedger = 0;

  for (let i = 0; i < ledgerCount; i++) {
    const amt = randomAmount();
    sumLedger += amt;
    totalLedger.push(amt);
  }

  let remaining = sumLedger;

  for (let i = 0; i < statementCount; i++) {
    if (i === statementCount - 1) {
      totalStatement.push(remaining);
    } else {
      const part = randomInt(1000, remaining - 1000);
      totalStatement.push(part);
      remaining -= part;
    }
  }

  // Apply tolerance
  const tolerance = randomInt(0, pattern.amountTolerance);
  totalStatement[0] += tolerance;

  const tradeDetailsOptions = ["DIV", "COUPON", "FX", "MARGIN", "FEE"];
  const tradeDetails = randomChoice(tradeDetailsOptions);

  const allocationInfo = determineAllocation(tradeDetails);

  // Ledger Records
  for (let amt of totalLedger) {
    groupRecords.push({
      recordId: `R${pad(recordCounter.value++, 9)}`,
      reconId: scope.reconId,
      ledgerAccount: scope.ledgerAccount,
      statementAccount: scope.statementAccount,
      recordSide: "Ledger",
      currency: scope.currency,
      amount: amt,
      debitCredit: amt >= 0 ? "Debit" : "Credit",
      valueDate: todayMinus(randomInt(0, 5)),
      postDate: todayMinus(randomInt(0, generatorConfig.maxAgeDays)),
      age: randomInt(0, generatorConfig.maxAgeDays),
      reference_1: baseRef,
      reference_2: `ALT-${randomInt(1000, 9999)}`,
      reference_3: groupingValue,
      reference_4: groupingValue,
      reference_5: `REF-${randomInt(1000, 9999)}`,
      counterpartyName: "GLOBAL FUND",
      beneficiaryDetails: "Beneficiary A",
      tradeDetails,
      assignedTo: null,
      recommendedAllocation: allocationInfo.allocation,
      allocationReasoning: allocationInfo.reason,
      suggestedMatch: "Yes",
      groupId,
      patternMeta: {
        type: pattern.type,
        amountTolerance: pattern.amountTolerance,
        grouping: pattern.grouping,
        matching: pattern.matching
      }
    });
  }

  // Statement Records
  for (let amt of totalStatement) {

    let statementRef = baseRef;

    if (pattern.matching.refMatch &&
        pattern.matching.refMatch.mode === "fuzzy") {
      statementRef = mutateRef(baseRef, generatorConfig.fuzzyMutationStrength);
    }

    groupRecords.push({
      recordId: `R${pad(recordCounter.value++, 9)}`,
      reconId: scope.reconId,
      ledgerAccount: scope.ledgerAccount,
      statementAccount: scope.statementAccount,
      recordSide: "Statement",
      currency: scope.currency,
      amount: -amt,
      debitCredit: amt >= 0 ? "Credit" : "Debit",
      valueDate: todayMinus(randomInt(0, 5)),
      postDate: todayMinus(randomInt(0, generatorConfig.maxAgeDays)),
      age: randomInt(0, generatorConfig.maxAgeDays),
      reference_1: statementRef,
      reference_2: statementRef,
      reference_3: groupingValue,
      reference_4: groupingValue,
      reference_5: `REF-${randomInt(1000, 9999)}`,
      counterpartyName: "GLOBAL FUND",
      beneficiaryDetails: "Beneficiary A",
      tradeDetails,
      assignedTo: null,
      recommendedAllocation: allocationInfo.allocation,
      allocationReasoning: allocationInfo.reason,
      suggestedMatch: "Yes",
      groupId,
      patternMeta: {
        type: pattern.type,
        amountTolerance: pattern.amountTolerance,
        grouping: pattern.grouping,
        matching: pattern.matching
      }
    });
  }

  return groupRecords;
}

/* ============================================================
   Manual Record Generator
============================================================ */

function generateManualRecord(scope, recordCounter) {

  const tradeDetailsOptions = ["DIV", "COUPON", "FX", "MARGIN", "FEE", "OTHER"];
  const tradeDetails = randomChoice(tradeDetailsOptions);

  const allocationInfo = determineAllocation(tradeDetails);

  const assignAllocation =
    Math.random() * 100 < generatorConfig.manualAllocationPercentage;

  return {
    recordId: `R${pad(recordCounter.value++, 9)}`,
    reconId: scope.reconId,
    ledgerAccount: scope.ledgerAccount,
    statementAccount: scope.statementAccount,
    recordSide: randomChoice(["Ledger", "Statement"]),
    currency: scope.currency,
    amount: randomAmount(),
    debitCredit: randomChoice(["Debit", "Credit"]),
    valueDate: todayMinus(randomInt(0, 5)),
    postDate: todayMinus(randomInt(0, generatorConfig.maxAgeDays)),
    age: randomInt(0, generatorConfig.maxAgeDays),
    reference_1: `MAN-${randomInt(1000, 9999)}`,
    reference_2: `MAN-${randomInt(1000, 9999)}`,
    reference_3: null,
    reference_4: null,
    reference_5: null,
    counterpartyName: "MISC ENTITY",
    beneficiaryDetails: "Manual Beneficiary",
    tradeDetails,
    assignedTo: null,
    recommendedAllocation: assignAllocation ? allocationInfo.allocation : null,
    allocationReasoning: assignAllocation ? allocationInfo.reason : null,
    suggestedMatch: "No",
    groupId: null,
    patternMeta: null
  };
}

/* ============================================================
   Main Generation Function
============================================================ */

function generateDataset() {

  const dataset = [];
  const scopes = generateReconScopes(generatorConfig.totalReconIds);

  const recordCounter = { value: 1 };
  const targetSuggested =
    Math.floor(generatorConfig.totalRecords *
      (generatorConfig.suggestedPercentage / 100));

  let suggestedCount = 0;
  let groupCounter = 0;

  while (dataset.length < generatorConfig.totalRecords) {

    const scope = randomChoice(scopes);

    if (suggestedCount < targetSuggested) {

      const pattern = selectPattern(patternConfig.patterns);
      const groupId = randomInt(100000, 999999);

      const group = generateSuggestedGroup(
        scope,
        pattern,
        recordCounter,
        groupId
      );

      dataset.push(...group);
      suggestedCount += group.length;
      groupCounter++;

    } else {

      dataset.push(generateManualRecord(scope, recordCounter));
    }
  }

  /* ================= Summary Logging ================= */

  console.log("--------------------------------------------------");
  console.log("Nostro Dataset Generation Summary");
  console.log("--------------------------------------------------");
  console.log("Total Records:", dataset.length);
  console.log("Suggested Records:", dataset.filter(r => r.suggestedMatch === "Yes").length);
  console.log("Manual Records:", dataset.filter(r => r.suggestedMatch === "No").length);
  console.log("Suggested Groups:", groupCounter);
  console.log("Recon Scopes:", scopes.length);
  console.log("--------------------------------------------------");

  return dataset;
}

module.exports = { generateDataset };