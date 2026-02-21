/**
 * ============================================================
 * Dataset Runner
 * ============================================================
 *
 * Entry point to generate the Nostro demo dataset.
 *
 * Usage:
 *    node generateNostroDataset.js
 *
 * This file:
 *   - Calls the generator engine
 *   - Ensures output folder exists
 *   - Writes JSON dataset to disk
 */

const fs = require("fs");
const path = require("path");

const { generateDataset } = require("./nostroDataGenerator");
const generatorConfig = require("./generatorConfig");

/* ============================================================
   Ensure Output Directory Exists
============================================================ */

function ensureDirectoryExists(filePath) {
  const dir = path.dirname(filePath);

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

/* ============================================================
   Execute Generation
============================================================ */

function run() {

  console.log("Starting Nostro dataset generation...");
  console.log("");

  const dataset = generateDataset();

  const outputPath = generatorConfig.outputPath;
  const absolutePath = path.resolve(outputPath);

  ensureDirectoryExists(absolutePath);

  fs.writeFileSync(
    absolutePath,
    JSON.stringify(dataset, null, 2),
    "utf8"
  );

  console.log("");
  console.log("Dataset successfully written to:");
  console.log(absolutePath);
  console.log("--------------------------------------------------");
}

run();