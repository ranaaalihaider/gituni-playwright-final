const test = require('node:test');
const assert = require('node:assert/strict');
const { lines, edges, countCycles } = require('../05-Automated/fixtures.cjs');

function register(test) {

  // U01   FR5.2   Positive
  test("U01 Count physical and executable lines", () => {
    const actual = lines('// note\r\n\r\nlet a = 1;\r\n');
    assert.deepStrictEqual(actual, [3,1,1,1]);
    return actual;
  });

  // U02   FR5.2   Boundary
  test("U02 Empty file counters", () => {
    const actual = lines('');
    assert.deepStrictEqual(actual, [0,0,0,0]);
    return actual;
  });

  // U03   FR5.2   Negative
  test("U03 Comment-only source", () => {
    const actual = lines('// a\n// b');
    assert.deepStrictEqual(actual, [2,0,2,0]);
    return actual;
  });

  // U04   FR6.1   Positive
  test("U04 Compute reachable depths", () => {
    const actual = edges(['ab','bc']);
    assert.deepStrictEqual(actual, [0,1,1,2]);
    return actual;
  });

  // U05   FR6.1   Boundary
  test("U05 Deduplicate repeated imports", () => {
    const actual = edges(['ab','ab']);
    assert.deepStrictEqual(actual, [0,1,1,null]);
    return actual;
  });

  // U06   FR5.6   Negative
  test("U06 Exclude lazy back edges from runtime cycles", () => {
    const actual = edges(['ab','bad']);
    assert.deepStrictEqual(actual, [0,1,1,null]);
    return actual;
  });

  // U07   FR5.6   Positive
  test("U07 Detect runtime loop with an exit", () => {
    const actual = edges(['ab','ba','bc']);
    assert.deepStrictEqual(actual, [1,1,1,2]);
    return actual;
  });

  // U08   FR6.1   Exception
  test("U08 Ignore missing graph endpoints", () => {
    const actual = edges(['ax','yb']);
    assert.deepStrictEqual(actual, [0,0,0,null]);
    return actual;
  });

  // U09   FR5.6   Boundary
  test("U09 Type-only edge closing a chain", () => {
    const actual = edges(['ab','bc','cat']);
    assert.deepStrictEqual(actual, [0,1,1,2]);
    return actual;
  });

  // U10   FR5.6   Positive
  test("U10 Count two independent cycles", () => {
    const actual = countCycles(["ab","ba","cd","dc"]);
    assert.strictEqual(actual, 2);
    return actual;
  });

  // U11   FR5.6   Boundary
  test("U11 Detect a self import", () => {
    const actual = countCycles(["aa"]);
    assert.strictEqual(actual, 1);
    return actual;
  });

  // U12   FR5.6   Negative
  test("U12 Avoid a false cycle in a diamond", () => {
    const actual = countCycles(["ab","ac","bd","cd"]);
    assert.strictEqual(actual, 0);
    return actual;
  });

  // U13   FR5.6   Exception
  test("U13 Keep a valid cycle despite an unknown target", () => {
    const actual = countCycles(["ab","ba","cx"]);
    assert.strictEqual(actual, 1);
    return actual;
  });
}

if (require.main === module) register(test);
module.exports = register;
