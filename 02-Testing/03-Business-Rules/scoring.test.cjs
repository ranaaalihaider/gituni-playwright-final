const test = require('node:test');
const assert = require('node:assert/strict');
const { scoreLowerIsBetter, scoreHigherIsBetter } = require('../05-Automated/fixtures.cjs');

function register(test) {

  // B01   Scorecard   Positive
  test("B01 Penalize rising debt for 15", () => {
    const actual = scoreLowerIsBetter(15, 5, 25);
    assert.strictEqual(actual, 50);
    return actual;
  });

  // B02   Scorecard   Boundary
  test("B02 Penalize rising debt for 5", () => {
    const actual = scoreLowerIsBetter(5, 5, 25);
    assert.strictEqual(actual, 100);
    return actual;
  });

  // B03   Scorecard   Boundary
  test("B03 Penalize rising debt for 25", () => {
    const actual = scoreLowerIsBetter(25, 5, 25);
    assert.strictEqual(actual, 0);
    return actual;
  });

  // B04   Scorecard   Negative
  test("B04 Penalize rising debt for 50", () => {
    const actual = scoreLowerIsBetter(50, 5, 25);
    assert.strictEqual(actual, 0);
    return actual;
  });

  // B05   Scorecard   Exception
  test("B05 Penalize rising debt for NaN", () => {
    const actual = scoreLowerIsBetter(NaN, 5, 25);
    assert.strictEqual(actual, 0);
    return actual;
  });

  // B06   Scorecard   Boundary
  test("B06 Penalize rising debt for 5.1", () => {
    const actual = scoreLowerIsBetter(5.1, 5, 25);
    assert.strictEqual(actual, 100);
    return actual;
  });

  // B07   Scorecard   Positive
  test("B07 Reward higher quality measurements for 90", () => {
    const actual = scoreHigherIsBetter(90, 95, 85);
    assert.strictEqual(actual, 50);
    return actual;
  });

  // B08   Scorecard   Boundary
  test("B08 Reward higher quality measurements for 95", () => {
    const actual = scoreHigherIsBetter(95, 95, 85);
    assert.strictEqual(actual, 100);
    return actual;
  });

  // B09   Scorecard   Boundary
  test("B09 Reward higher quality measurements for 85", () => {
    const actual = scoreHigherIsBetter(85, 95, 85);
    assert.strictEqual(actual, 0);
    return actual;
  });

  // B10   Scorecard   Exception
  test("B10 Reward higher quality measurements for Infinity", () => {
    const actual = scoreHigherIsBetter(Infinity, 95, 85);
    assert.strictEqual(actual, 0);
    return actual;
  });

  // B11   Scorecard   Negative
  test("B11 Reward higher quality measurements for 70", () => {
    const actual = scoreHigherIsBetter(70, 95, 85);
    assert.strictEqual(actual, 0);
    return actual;
  });

  // B12   Scorecard   Positive
  test("B12 Check symmetric midpoint", () => {
    const actual = [scoreLowerIsBetter(50, 0, 100), scoreHigherIsBetter(50, 100, 0)];
    assert.deepStrictEqual(actual, [50,50]);
    return actual;
  });

  // B13   Scorecard   Negative
  test("B13 Clamp below the supported range", () => {
    const actual = [scoreLowerIsBetter(-1, 0, 100), scoreHigherIsBetter(-1, 100, 0)];
    assert.deepStrictEqual(actual, [100,0]);
    return actual;
  });

  // B14   Scorecard   Boundary
  test("B14 Clamp at the upper endpoint", () => {
    const actual = [scoreLowerIsBetter(100, 0, 100), scoreHigherIsBetter(100, 100, 0)];
    assert.deepStrictEqual(actual, [0,100]);
    return actual;
  });

  // B15   Scorecard   Exception
  test("B15 Suppress non-finite input", () => {
    const actual = [scoreLowerIsBetter(-Infinity, 0, 100), scoreHigherIsBetter(-Infinity, 100, 0)];
    assert.deepStrictEqual(actual, [0,0]);
    return actual;
  });
}

if (require.main === module) register(test);
module.exports = register;
