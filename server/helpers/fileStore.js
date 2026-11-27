const fs = require('fs');
const path = require('path');

/**
 * Reads and parses a JSON file synchronously.
 * @param {string} filePath - Absolute or relative path to the JSON file.
 * @returns {any} Parsed JSON data.
 */
function readJSON(filePath) {
  const resolved = path.resolve(filePath);
  const raw = fs.readFileSync(resolved, 'utf-8');
  return JSON.parse(raw);
}

/**
 * Serializes data as JSON and writes it to a file synchronously.
 * @param {string} filePath - Absolute or relative path to the JSON file.
 * @param {any} data - Data to serialize and write.
 */
function writeJSON(filePath, data) {
  const resolved = path.resolve(filePath);
  fs.writeFileSync(resolved, JSON.stringify(data, null, 2), 'utf-8');
}

module.exports = { readJSON, writeJSON };
