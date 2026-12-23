const test = require('node:test');
const assert = require('node:assert/strict');
const { fixture, validate, readExport } = require('../05-Automated/fixtures.cjs');

function register(test) {

  // I01   FR5.6   Positive
  test("I01 Match cycle finding to the actual files", () => {
    const actual = fixture('f03-cycles').findings
      .find(f => f.rule_id === 'SM-CYCLE').evidence.cycle;
    assert.deepStrictEqual(actual, ["src/a.ts","src/b.ts"]);
    return actual;
  });

  // I02   FR6.1   Positive
  test("I02 Validate the analysis bundle", () => {
    const actual = validate(g => {});
    assert.strictEqual(actual, "Accepted");
    return actual;
  });

  // I03   FR6.1   Negative
  test("I03 Reject duplicate graph nodes", () => {
    const actual = validate(g => { g.nodes.push(g.nodes[0]); });
    assert.strictEqual(actual, "Duplicate node id");
    return actual;
  });

  // I04   FR6.1   Boundary
  test("I04 Enforce minimum edge weight", () => {
    const actual = validate(g => { g.edges[0].weight = 0; });
    assert.strictEqual(actual, "Invalid edge weight");
    return actual;
  });

  // I05   FR6.1   Exception
  test("I05 Reject missing endpoint during import", () => {
    const actual = validate(g => { g.edges[0].target_id = 'absent.ts'; });
    assert.strictEqual(actual, "Dangling edge endpoint");
    return actual;
  });

  // I06   FR6.1   Boundary
  test("I06 Allow the minimum legal weight", () => {
    const actual = validate(g => { g.edges[0].weight = 1; });
    assert.strictEqual(actual, "Accepted");
    return actual;
  });

  // I07   FR6.1   Positive
  test("I07 Read back compressed worker export", () => {
    const actual = readExport();
    assert.deepStrictEqual(actual, [89,55,true,true]);
    return actual;
  });

  // I08   FR6.1   Negative
  test("I08 Reject a repeated edge with a new ID", () => {
    const actual = validate(g => { g.edges.push({ ...g.edges[0], id: 'extra' }); });
    assert.strictEqual(actual, "Duplicate edge merge key");
    return actual;
  });

  // I09   FR6.1   Boundary
  test("I09 Reject fractional link weights", () => {
    const actual = validate(g => { g.edges[0].weight = 1.5; });
    assert.strictEqual(actual, "Invalid edge weight");
    return actual;
  });

  // I10   FR6.1   Exception
  test("I10 Reject a nonfinite repository feature", () => {
    const actual = validate(g => { g.repoVector.file_count = NaN; });
    assert.strictEqual(actual, "Invalid repo_vector feature file_count");
    return actual;
  });

  // I11   FR6.1   Positive
  test("I11 Validate after reversing export order", () => {
    const actual = validate(g => { g.nodes.reverse(); g.edges.reverse(); });
    assert.strictEqual(actual, "Accepted");
    return actual;
  });
}

if (require.main === module) register(test);
module.exports = register;
