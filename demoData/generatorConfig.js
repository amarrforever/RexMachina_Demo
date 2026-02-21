/**
 * ============================================================
 * Global Generator Configuration
 * ============================================================
 *
 * This file controls overall dataset behaviour.
 * It does NOT define matching patterns.
 * It controls size, distribution and realism knobs.
 *
 * Adjust these values to tune demo scenarios.
 */

module.exports = {

  /**
   * ------------------------------------------------------------
   * Dataset Size Controls
   * ------------------------------------------------------------
   */

  // Total number of reconciliation scopes (Ledger ↔ Statement mappings)
  // These represent real Nostro account pairings.
  totalReconIds: 6,

  // Total number of records (ledger + statement combined)
  // These will be distributed across reconIds.
  totalRecords: 845,


  /**
   * ------------------------------------------------------------
   * Suggested vs Manual Distribution
   * ------------------------------------------------------------
   */

  // Percentage of records that should belong to suggested match groups.
  // Remaining records will be manual.
  suggestedPercentage: 60,


  /**
   * ------------------------------------------------------------
   * Manual Allocation Behaviour
   * ------------------------------------------------------------
   */

  // Percentage of manual records that should still receive
  // a recommended allocation.
  // (Allocation intelligence is independent of matching intelligence.)
  manualAllocationPercentage: 40,


  /**
   * ------------------------------------------------------------
   * Fuzzy Matching Controls
   * ------------------------------------------------------------
   */

  // Master switch for fuzzy reference mutation.
  // If false, all patterns behave as exact match.
  enableFuzzy: true,

  // Number of character mutations applied in fuzzy mode.
  // Keep small (1–2) for realism.
  fuzzyMutationStrength: 1,


  /**
   * ------------------------------------------------------------
   * Record Age Controls
   * ------------------------------------------------------------
   */

  // Maximum number of days in the past a record can be posted.
  // Controls break ageing realism.
  maxAgeDays: 15,


  /**
   * ------------------------------------------------------------
   * Output
   * ------------------------------------------------------------
   */

  // Path where the generated dataset will be written.
  outputPath: "./demodata/output/nostro-demo.json"
};