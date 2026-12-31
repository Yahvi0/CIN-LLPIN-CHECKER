const $ = id => document.getElementById(id);
const LABELS = ["Number", "Result", "Kind", "Listing", "State", "Year", "Company type"];
const NAMES = { valid: "Valid format", invalid: "Invalid", unrecognised: "Code not recognised" };
let results = [], shown = 0;

function el(tag, text, className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

function numberCell(r) {
  const box = el("span", "", "id");
  if (r.kind === "Company" && r.id.length === 21)
    [[0,1],[1,6],[6,8],[8,12],[12,15],[15,21]].forEach(([a, b]) => box.append(el("span", r.id.slice(a, b))));
  else box.textContent = r.input;
  return box;
}

function row(r) {
  const tr = document.createElement("tr");
  const result = el("span", NAMES[r.status], r.status);
  [...r.errors, ...r.warnings].forEach(m => result.append(el("span", m, "msg")));
  const listing = r.listed === undefined ? "" : r.listed ? "Listed" : "Unlisted";
  [numberCell(r), result, r.kind === "Unknown" ? "" : r.kind, listing, r.state, r.year, r.type].forEach((value, i) => {
    const td = document.createElement("td");
    td.dataset.label = LABELS[i];
    if (value) td.append(value);
    tr.append(td);
  });
  return tr;
}

// Long lists are drawn 100 at a time so phones stay responsive.
function showMore() {
  $("rows").append(...results.slice(shown, shown + 100).map(row));
  shown = Math.min(shown + 100, results.length);
  $("more").hidden = shown >= results.length;
}

function run() {
  results = checkList($("input").value);
  shown = 0;
  $("rows").replaceChildren();
  $("table").hidden = !results.length;
  const count = s => results.filter(r => r.status === s).length;
  $("summary").textContent = results.length
    ? `${results.length} checked: ${count("valid")} valid format, ${count("invalid")} invalid, ${count("unrecognised")} with unrecognised codes.`
    : "Nothing to check yet. Paste a number above, or try an example.";
  showMore();
}

$("check").onclick = run;
$("more").onclick = showMore;
$("example").onclick = () => {
  $("input").value = "L17110MH1973PLC019786\nAAA-1234\nL72900KA2015PTC123456\nU17110ZZ1999PLC000001\nL1711OMH1973PLC019786\nAAA1234";
  run();
};
$("clear").onclick = () => {
  $("input").value = "";
  results = []; shown = 0;
  $("rows").replaceChildren();
  $("table").hidden = $("more").hidden = true;
  $("summary").textContent = "";
  $("input").focus();
};