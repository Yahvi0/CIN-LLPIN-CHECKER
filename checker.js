const STATES = {
  AN:"Andaman and Nicobar Islands", AP:"Andhra Pradesh", AR:"Arunachal Pradesh", AS:"Assam",
  BR:"Bihar", CH:"Chandigarh", CT:"Chhattisgarh", DD:"Daman and Diu", DL:"Delhi",
  DN:"Dadra and Nagar Haveli", GA:"Goa", GJ:"Gujarat", HP:"Himachal Pradesh", HR:"Haryana",
  JH:"Jharkhand", JK:"Jammu and Kashmir", KA:"Karnataka", KL:"Kerala", LA:"Ladakh",
  LD:"Lakshadweep", MH:"Maharashtra", ML:"Meghalaya", MN:"Manipur", MP:"Madhya Pradesh",
  MZ:"Mizoram", NL:"Nagaland", OR:"Odisha", OD:"Odisha", PB:"Punjab", PY:"Puducherry",
  RJ:"Rajasthan", SK:"Sikkim", TG:"Telangana", TS:"Telangana", TN:"Tamil Nadu",
  TR:"Tripura", UP:"Uttar Pradesh", UR:"Uttarakhand", UT:"Uttarakhand", WB:"West Bengal"
};
const TYPES = {
  PTC:"Private company", PLC:"Public company", OPC:"One-person company",
  NPL:"Not-for-profit (Section 8) company", GOI:"Central government company",
  SGC:"State government company", FTC:"Subsidiary of a foreign company",
  FLC:"FLC (sources disagree on its meaning)", GAP:"General association (public)",
  GAT:"General association (private)", ULL:"Public company, unlimited liability",
  ULT:"Private company, unlimited liability"
};

function checkOne(raw, currentYear = new Date().getFullYear()) {
  const id = raw.trim().toUpperCase();
  const errors = [], warnings = [];
  const done = (kind, details = {}, unknown = false) => ({
    input: raw.trim(), id, kind, errors, warnings, ...details,
    status: errors.length ? "invalid" : unknown ? "unrecognised" : "valid"
  });

  if (/^[A-Z]{3}-\d{4}$/.test(id)) return done("LLP");
  if (/^[A-Z]{3}\d{4}$/.test(id)) {
    errors.push(`LLPIN is missing its hyphen. Did you mean ${id.slice(0,3)}-${id.slice(3)}?`);
    return done("LLP");
  }
  if (/\s/.test(id)) errors.push("Contains spaces.");
  else if (id.length !== 21) errors.push(`Has ${id.length} characters. A CIN has 21; an LLPIN looks like AAA-1234.`);
  if (errors.length) return done("Unknown");

  const parts = [
    [0, 1, /^[LU]$/, "L or U"], [1, 6, /^\d{5}$/, "5 digits (industry code)"],
    [6, 8, /^[A-Z]{2}$/, "2 letters (state)"], [8, 12, /^\d{4}$/, "4 digits (year)"],
    [12, 15, /^[A-Z]{3}$/, "3 letters (company type)"], [15, 21, /^\d{6}$/, "6 digits (registration number)"]
  ];
  for (const [from, to, pattern, expected] of parts) {
    const got = id.slice(from, to);
    if (pattern.test(got)) continue;
    const where = to - from === 1 ? `Character ${to}` : `Characters ${from + 1}-${to}`;
    const hint = expected.includes("digits") && got.includes("O") ? " Check for letter O typed instead of zero." : "";
    errors.push(`${where} should be ${expected}, found "${got}".${hint}`);
  }

  const listing = id[0], stateCode = id.slice(6, 8), year = id.slice(8, 12), type = id.slice(12, 15);
  if (/^\d{4}$/.test(year) && (+year < 1850 || +year > currentYear))
    errors.push(`Year ${year} is not possible.`);
  if (errors.length) return done("Company");

  if (!STATES[stateCode]) warnings.push(`State code ${stateCode} is not recognised.`);
  if (!TYPES[type]) warnings.push(`Company type ${type} is not recognised.`);
  if (listing === "L" && (type === "PTC" || type === "OPC"))
    warnings.push(`Marked listed, but ${type} companies are not normally listed. Please verify.`);

  return done("Company", {
    listed: listing === "L", state: STATES[stateCode] ?? null,
    year: +year, type: TYPES[type] ?? null
  }, !STATES[stateCode] || !TYPES[type]);
}

function checkList(text) {
  const seen = new Set();
  return text.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(line => {
    const result = checkOne(line);
    if (seen.has(result.id)) result.warnings.push("Duplicate of an earlier line.");
    seen.add(result.id);
    return result;
  });
}

if (typeof module !== "undefined") module.exports = { checkOne, checkList };
