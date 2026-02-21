/**
 * ============================================================
 * Pattern Configuration
 * ============================================================
 *
 * Defines all suggested match patterns.
 *
 * Each pattern describes:
 *  - Distribution weight
 *  - Cardinality rules
 *  - Grouping logic
 *  - Matching logic
 *  - Amount tolerance
 *
 * The generator enforces these rules strictly.
 */

module.exports = {

  patterns: [

    /**
     * ------------------------------------------------------------
     * P1 - Simple 1L1S Exact Reference Match
     * ------------------------------------------------------------
     *
     * One Ledger
     * One Statement
     * Exact reference equality
     * Sum equality enforced
     */
    {
      code: "P1",

      // Percentage distribution among suggested groups
      weight: 50,

      name: "1L1S | Ref1=Ref2 | Amt±5",

      type: "1L1S",

      // Cardinality definition (fixed)
      cardinality: {
        ledger: { min: 1, max: 1 },
        statement: { min: 1, max: 1 }
      },

      // Amount tolerance for Σ(Ledger) ≈ Σ(Statement)
      amountTolerance: 5,

      // No additional grouping key required
      grouping: null,

      matching: {
        refMatch: {
          ledger: "reference_1",
          statement: "reference_2",
          mode: "exact" // exact match required
        },

        // Enforce sum equality
        sumEquality: true
      }
    },



    /**
     * ------------------------------------------------------------
     * P2 - 1LMS Fuzzy Reference Match
     * ------------------------------------------------------------
     *
     * One Ledger
     * Many Statements
     * Fuzzy reference matching
     * Additional grouping via reference_3
     * Sum equality enforced
     */
    {
      code: "P2",

      weight: 30,

      name: "1LMS | Ref1≈Ref1 | Amt±3",

      type: "1LMS",

      cardinality: {
        ledger: { min: 1, max: 1 },
        statement: { min: 2, max: 4 } // controls width of many-side
      },

      amountTolerance: 3,

      // Grouping key ensures structural coherence inside group
      grouping: {
        by: "reference_3",
        mode: "exact"
      },

      matching: {
        refMatch: {
          ledger: "reference_1",
          statement: "reference_1",
          mode: "fuzzy" // fuzzy matching enabled
        },

        sumEquality: true
      }
    },



    /**
     * ------------------------------------------------------------
     * P3 - MLMS Sum-Based Matching
     * ------------------------------------------------------------
     *
     * Many Ledger
     * Many Statement
     * No cross-side reference matching
     * Grouping via reference_4
     * Sum equality is the primary match driver
     */
    {
      code: "P3",

      weight: 20,

      name: "MLMS | Σ(Led)=Σ(Stmnt) | Amt±2",

      type: "MLMS",

      cardinality: {
        ledger: { min: 2, max: 3 },
        statement: { min: 2, max: 4 }
      },

      amountTolerance: 2,

      grouping: {
        by: "reference_4",
        mode: "exact"
      },

      matching: {
        refMatch: null, // no direct ref equality

        sumEquality: true
      }
    }

  ]
};