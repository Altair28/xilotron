(() => {
  const section = document.querySelector("#records-mundiales");
  const status = section.querySelector("#records-status");
  const table = section.querySelector(".world-records");
  const body = section.querySelector("#records-rows");
  let message = "Cargando clasificación…";
  let scores = [];
  const systems = new Map([["PC", "PC"], ["AND", "Android"], ["XR", "XR"]]);

  function render() {
    status.textContent = translateText(message);
    const format = new Intl.NumberFormat(document.documentElement.lang);
    body.replaceChildren(...scores.map((score, index) => {
      const row = document.createElement("tr");
      for (const value of [index + 1, score.name || "—", systems.get(score.device) || "—", format.format(score.score)]) {
        row.insertCell().textContent = value;
      }
      return row;
    }));
    status.hidden = scores.length > 0;
    table.hidden = scores.length === 0;
  }

  document.addEventListener("xilotron-language-change", render);
  fetch("https://fvhsoibgwkifopcehycd.supabase.co/rest/v1/rpc/xil_board", {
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
      if (!Array.isArray(data.rows)) throw new Error("Invalid leaderboard");
      scores = data.rows;
      message = "Aún no hay récords publicados.";
    })
    .catch(() => { message = "No se ha podido cargar la clasificación."; })
    .finally(render);
})();
