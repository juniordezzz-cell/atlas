function AtivosCiclos($, load, catalog) {
  const input = $("asset"), arrow = $("assetArrow"), list = $("symbols");
  const normalize = s => s.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
  let assets, loading = false, matches = [], active = -1, query = "";

  function close() {
    list.hidden = true;
    input.removeAttribute("aria-activedescendant");
    for (const el of [input, arrow]) el.setAttribute("aria-expanded", "false");
    active = -1;
  }
  function highlight(i) {
    list.children[active]?.setAttribute("aria-selected", "false");
    active = i;
    const option = list.children[i];
    option.setAttribute("aria-selected", "true");
    input.setAttribute("aria-activedescendant", option.id);
    option.scrollIntoView({block: "nearest"});
  }
  function render() {
    const q = normalize(query).replace(/\/?USDT$/, "");
    matches = (assets || []).filter(a => a.s.startsWith(q) || (q.length > 1 && normalize(a.nome).startsWith(q)));
    matches.sort((a,b) => Number(b.s.startsWith(q))-Number(a.s.startsWith(q)) || a.s.localeCompare(b.s));
    active = -1;
    input.removeAttribute("aria-activedescendant");
    list.replaceChildren();
    for (const [i, a] of matches.entries()) {
      const row = document.createElement("div"), symbol = document.createElement("b");
      row.id = "cp-asset-" + i;
      row.setAttribute("role", "option");
      row.dataset.symbol = a.s;
      symbol.textContent = a.s;
      row.append(symbol, String(a.nome));
      list.append(row);
    }
    if (!matches.length) list.textContent = loading ? "Carregando pares…" :
      assets ? "Sem sugestões. Digite a sigla e clique em Abrir." : "Lista indisponível. Digite a sigla ou tente novamente.";
    list.scrollTop = 0;
  }
  async function open(text) {
    query = text;
    list.hidden = false;
    for (const el of [input, arrow]) el.setAttribute("aria-expanded", "true");
    if (assets || loading) return render();
    loading = true;
    render();
    try { assets = await catalog(); } catch { assets = null; }
    loading = false;
    if (!list.hidden) render();
  }
  function select(symbol) {
    close();
    input.value = symbol;
    load(symbol);
  }
  arrow.onclick = () => {
    if (!list.hidden) return close();
    input.focus();
    input.select();
    open("");
  };
  input.onclick = () => { if (list.hidden) { input.select(); open(""); } };
  input.oninput = () => open(input.value);
  input.onkeydown = e => {
    if (e.key === "Escape") return close();
    if (e.key === "Tab") return close();
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    if (list.hidden) open("");
    if (matches.length) highlight(active < 0 ? (e.key === "ArrowDown" ? 0 : matches.length-1) :
      (active + (e.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length);
  };
  list.onclick = e => {
    const row = e.target.closest("[data-symbol]");
    if (row) select(row.dataset.symbol);
  };
  document.addEventListener("pointerdown", e => {
    if (!input.parentElement.contains(e.target)) close();
  });
  $("search").onsubmit = e => {
    e.preventDefault();
    const q = normalize(input.value);
    const exact = assets?.find(a => a.s === q || normalize(a.nome) === q);
    const unique = !list.hidden && matches.length === 1 && normalize(query) === q ? matches[0].s : "";
    select((!list.hidden && matches[active]?.s) || exact?.s || unique || input.value);
  };
}
