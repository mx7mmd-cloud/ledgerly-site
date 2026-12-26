// The ledger at the top of the page: an illustration, with made-up entries and a short checksum.
(() => {
  const rows = [...document.querySelectorAll("#rows tr")];
  const verdict = document.getElementById("verdict"), text = document.getElementById("verdict-text"), undo = document.getElementById("undo");
  const seal = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h.toString(16).padStart(8, "0").slice(0, 5); };
  const digits = (row) => row.querySelector("input").value.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  const chain = () => { let last = ""; return rows.map((r) => (last = seal(last + r.cells[1].textContent + digits(r)))); };
  const posted = rows.map(digits), seals = chain();
  const grouped = (d) => d.replace(/\B(?=(\d{3})+$)/g, ",");

  function check() {
    const now = chain(), first = now.findIndex((s, i) => s !== seals[i]);
    rows.forEach((r, i) => {
      const off = first >= 0 && i >= first;
      r.classList.toggle("off", off);
      r.classList.toggle("changed", digits(r) !== posted[i]);
      r.style.setProperty("--step", off ? i - first : 0);
      r.querySelector(".seal").textContent = seals[i];
    });
    verdict.classList.toggle("bad", first >= 0);
    undo.hidden = first < 0;
    const after = rows.length - first - 1;
    text.textContent = first < 0 ? `All ${rows.length} entries match their seals.`
      : after ? `Entry ${first + 1} was changed, so its seal and the ${after === 1 ? "one" : after} after it no longer match.`
      : `Entry ${first + 1} was changed, so its seal no longer matches.`;
  }
  rows.forEach((r) => {
    const input = r.querySelector("input");
    input.addEventListener("input", check);
    input.addEventListener("blur", () => { input.value = grouped(digits(r).slice(0, 9)); check(); });
  });
  undo.addEventListener("click", () => {
    const first = rows.find((r, i) => digits(r) !== posted[i]);
    rows.forEach((r, i) => { r.querySelector("input").value = grouped(posted[i]); });
    check();
    first?.querySelector("input").focus();
  });
  check();
})();
