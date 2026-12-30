(() => {
  const section = document.querySelector("#records-mundiales");
  const status = section.querySelector("#records-status");
  const table = section.querySelector(".world-records");
  const body = section.querySelector("#records-rows");
  let message = "Cargando clasificación…";
  let scores = [];
  const systems = new Map([["PC", "PC"], ["AND", "Android"], ["XR", "XR"]]);
  const medals = ["🥇", "🥈", "🥉"];

  function render() {
    status.textContent = translateText(message);
    const format = new Intl.NumberFormat(document.documentElement.lang);
    const percent = new Intl.NumberFormat(document.documentElement.lang, {
      style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1,
    });
    body.replaceChildren(...scores.map((score, index) => {
      const row = document.createElement("tr");
      const position = index + 1;
      if (position <= 10) row.classList.add("record-top-ten");
      else if (score.seeded !== true && systems.has(score.device)) row.classList.add("record-player");
      const rank = row.insertCell();
      rank.textContent = position;
      if (medals[index]) {
        row.dataset.podium = position;
        const medal = document.createElement("span");
        medal.setAttribute("aria-hidden", "true");
        medal.textContent = medals[index];
        rank.append(" ", medal);
      }
      row.insertCell().textContent = score.name || "—";
      const system = row.insertCell();
      system.textContent = systems.get(score.device) || "—";
      if (systems.has(score.device)) system.dataset.system = score.device;
      row.insertCell().textContent = format.format(score.score);
      const { stage, stage_pct: pct } = score;
      if (Number.isInteger(stage) && stage >= 1 && stage <= 5 &&
          Number.isInteger(pct) && pct >= 0 && pct <= 100) {
        row.insertCell().textContent = stage;
        const total = ((stage - 1) * 100 + pct) / 5;
        for (const [type, value] of [["stage", pct], ["total", total]]) {
          const cell = row.insertCell();
          cell.className = "record-" + type;
          if (type === "total" && total === 100) {
            cell.classList.add("record-won");
            cell.append("🏆 ");
          }
          cell.append(percent.format(value / 100));
          cell.style.setProperty("--progress", value + "%");
        }
      } else {
        for (let i = 0; i < 3; i++) row.insertCell().textContent = "—";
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
