(() => {
  const section = document.querySelector("#logros-mundiales");
  const status = section.querySelector("#logros-status");
  const cells = section.querySelectorAll("[data-award]");
  let message = "Cargando porcentajes…";
  let statistics;

  function render() {
    status.hidden = !message;
    status.textContent = translateText(message);
    if (!statistics) return;
    const percent = new Intl.NumberFormat(document.documentElement.lang, { style: "percent" });
    for (const cell of cells) {
      const rate = (statistics.counts[cell.dataset.award] || 0) / statistics.total;
      if (rate > 0 && rate < 0.01) cell.textContent = "<" + percent.format(0.01);
      else if (rate > 0.99 && rate < 1) cell.textContent = ">" + percent.format(0.99);
      else cell.textContent = percent.format(rate);
    }
  }

  document.addEventListener("xilotron-language-change", render);
  fetch("https://fvhsoibgwkifopcehycd.supabase.co/rest/v1/rpc/xil_awards", {
    method: "POST",
    headers: { apikey: "sb_publishable_lWVJpUXUzfQBkWsfcI4rTQ_vPdBEda4", "Content-Type": "application/json" },
    body: "{}",
    signal: AbortSignal.timeout(10000),
  })
    .then((response) => {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.json();
    })
    .then((data) => {
      if (!Number.isInteger(data.total) || !data.counts || typeof data.counts !== "object") {
        throw new Error("Invalid achievement statistics");
      }
      if (data.total < 5) {
        message = "Los porcentajes se muestran a partir de cinco pilotos participantes.";
      } else {
        statistics = data;
        message = "";
      }
    })
    .catch(() => { message = "No se han podido cargar los porcentajes."; })
    .finally(render);
})();
