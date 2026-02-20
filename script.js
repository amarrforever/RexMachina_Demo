let currentState = "today";
let data = {};

fetch("data.json")
  .then(res => res.json())
  .then(json => {
    data = json;
    renderToday();
  });

document.getElementById("state-today").onclick = renderToday;
document.getElementById("state-historical").onclick = renderHistorical;
document.getElementById("state-grouped").onclick = renderGrouped;

function renderToday() {
  currentState = "today";
  document.getElementById("total-count").innerText = data.today.total;
  document.getElementById("auto-count").innerText = 0;
  document.getElementById("group-count").innerText = 0;

  renderTable(data.today.records, [
    "txnId", "source", "counterparty", "amount", "currency", "age"
  ]);
}

function renderHistorical() {
  currentState = "historical";
  document.getElementById("total-count").innerText = data.historicalApplied.total;
  document.getElementById("auto-count").innerText = data.historicalApplied.autoMatched;
  document.getElementById("group-count").innerText = 0;

  renderTable(data.historicalApplied.records, [
    "txnId", "source", "counterparty", "amount", "currency", "age"
  ]);
}

function renderGrouped() {
  currentState = "grouped";
  document.getElementById("total-count").innerText = data.grouped.total;
  document.getElementById("auto-count").innerText = data.historicalApplied.autoMatched;
  document.getElementById("group-count").innerText = data.grouped.groups.length;

  renderTable(data.grouped.groups, [
    "groupId", "pattern", "count", "suggestedTreatment"
  ]);
}

function renderTable(rows, columns) {
  const head = document.getElementById("table-head-row");
  const body = document.getElementById("table-body");

  head.innerHTML = "";
  body.innerHTML = "";

  columns.forEach(col => {
    const th = document.createElement("th");
    th.innerText = col;
    head.appendChild(th);
  });

  rows.forEach(row => {
    const tr = document.createElement("tr");
    columns.forEach(col => {
      const td = document.createElement("td");
      td.innerText = row[col];
      tr.appendChild(td);
    });
    body.appendChild(tr);
  });
}
