const test = require("node:test"), assert = require("node:assert");
const { checkOne, checkList } = require("./checker.js");
const status = s => checkOne(s, 2026).status;

test("valid CIN and LLPIN", () => {
  assert.equal(status("L17110MH1973PLC019786"), "valid");
  assert.equal(status("  aaa-1234 "), "valid");
});
test("unknown codes are not called invalid", () => {
  assert.equal(status("U17110ZZ1973PLC019786"), "unrecognised");
  assert.equal(status("U17110MH1973XYZ019786"), "unrecognised");
});
test("listed private company warns", () => {
  const r = checkOne("L17110MH1973PTC019786");
  assert.equal(r.status, "valid");
  assert.equal(r.warnings.length, 1);
});
test("errors", () => {
  for (const s of ["AAA1234", "L17110MH2099PLC019786", "L17110MH1973PLC01978",
                   "X17110MH1973PLC019786", "L1711OMH1973PLC019786"])
    assert.equal(status(s), "invalid", s);
});
test("lists skip blanks and flag duplicates", () => {
  assert.equal(checkList("").length, 0);
  assert.match(checkList("AAA-1234\n\naaa-1234")[1].warnings[0], /Duplicate/);
});
