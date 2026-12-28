function AtivosCiclos($, load, catalog, {id="asset", restore, info} = {}) {
  const input = $(id), history = id === "asset";
  if (!history) {
    const box=document.createElement("div");
    box.className="assetPicker";
    input.before(box);
    box.append(input);
    box.insertAdjacentHTML("beforeend", '<button type="button" aria-label="Listar ativos" aria-expanded="false">▾</button><div role="listbox" hidden></div>');
    input.autocomplete="off";
    input.spellcheck=false;
    input.setAttribute("role","combobox");
    input.setAttribute("aria-autocomplete","list");
    input.setAttribute("aria-expanded","false");
  }
  const arrow=input.nextElementSibling, list=arrow.nextElementSibling;
  if (!history) {
    list.id=id+"Options";
    list.setAttribute("aria-label",input.labels[0].textContent);
    for (const el of [input,arrow]) el.setAttribute("aria-controls",list.id);
  }
  const normalize = s => s.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
  let assets, loading = false, matches = [], active = -1, query = "";

  function close() {
    list.hidden = true;
    input.removeAttribute("aria-activedescendant");
    for (const el of [input, arrow]) el.setAttribute("aria-expanded", "false");
    active = -1;
    if (restore) input.value = restore();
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
    const priority = a => a.s === q ? 0 : normalize(a.nome) === q ? 1 : a.s.startsWith(q) ? 2 : 3;
    matches.sort((a,b) => priority(a)-priority(b) || a.s.localeCompare(b.s));
    active = -1;
    input.removeAttribute("aria-activedescendant");
    list.replaceChildren();
    for (const [i, a] of matches.entries()) {
      const row = document.createElement("div"), symbol = document.createElement("b");
      row.id = "cp-"+id+"-" + i;
      row.setAttribute("role", "option");
      row.dataset.symbol = a.s;
      row.dataset.index = i;
      symbol.textContent = a.s;
      row.append(symbol, String(a.nome) + (info ? info(a) : ""));
      list.append(row);
    }
    if (!matches.length) list.textContent = loading ? "Carregando pares…" :
      assets ? (history ? "Sem sugestões. Digite a sigla e clique em Abrir." : "Nenhum ativo encontrado.") : "Lista indisponível. Tente novamente.";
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
  function select(asset) {
    close();
    if (history) {
      input.value = asset.s;
      load(asset.s);
    } else load(asset);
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
    if (!history && e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      if (!list.hidden && matches.length) {
        const q=normalize(input.value);
        select(matches[active] || matches.find(a=>a.s===q || normalize(a.nome)===q) || matches[0]);
      }
      return;
    }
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
    if (row) select(matches[row.dataset.index]);
  };
  document.addEventListener("pointerdown", e => {
    if (!list.hidden && !input.parentElement.contains(e.target)) close();
  });
  if (!history) return;
  $("search").onsubmit = e => {
    e.preventDefault();
    const q = normalize(input.value);
    const exact = assets?.find(a => a.s === q || normalize(a.nome) === q);
    const unique = !list.hidden && matches.length === 1 && normalize(query) === q ? matches[0].s : "";
    select({s:(!list.hidden && matches[active]?.s) || exact?.s || unique || input.value});
  };
}
