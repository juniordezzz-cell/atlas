const EstudioCiclos = (() => {
  let collapsed = false;
  const L = LightweightCharts,
    day = 86400;
  const fmt = (n) => n.toLocaleString("pt-BR", { maximumSignificantDigits: 7 });
  const date = (t) =>
    new Date(t * day * 1000)
      .toISOString()
      .slice(0, 10)
      .split("-")
      .reverse()
      .join("/");
  function mount({
    host,
    chart,
    ref,
    key: group,
    start,
    n,
    bars = [],
    unit = "USDT",
    data = [],
    overlay,
    playback = false,
    own = false,
    onDraw,
  }) {
    const root = document.createElement("section");
    root.className = "cp-studio";
    host.before(root);
    root.innerHTML =
      '<div class="cp-actions"><div data-ui="railActions"><button data-ui="fold" aria-expanded="true" >‹ Desenhos</button><button data-ui="magnet">Ímã</button><button data-ui="lock">Bloquear</button><button data-ui="hideArt">Ocultar</button><button data-ui="replay">▷ Replay</button></div>\n\n<dialog data-ui="editor"><form data-ui="form"><h2 data-ui="heading"></h2><div data-ui="fields"></div><p data-ui="calc"></p><div class="seg"><button type="button" data-ui="cancel">Cancelar</button><button data-ui="apply" aria-pressed="true">Salvar</button></div></form></dialog>\n<button data-ui="out" aria-label="Reduzir zoom">−</button><button data-ui="in" aria-label="Ampliar">+</button><button data-ui="fit">Ajustar</button><button data-ui="full" aria-label="Tela cheia">⛶</button></div><div data-ui="desk"><div data-ui="pens"></div></div><canvas data-ui="mini"></canvas><small data-ui="tip"></small>';
    const $ = (id) => root.querySelector('[data-ui="' + id + '"]');
    const on = (b, v) => b.setAttribute("aria-pressed", String(v)),
      show = (id, t) => ($(id).textContent = t);
    const axis = chart.timeScale(),
      key = "atlas.ciclos.ink.v3." + group;
    const money = unit === "USDT",
      signal = new AbortController();
    $("desk").append(host);
    const canvas = document.createElement("canvas");
    canvas.className = "cp-ink";
    host.append(canvas);
    const ctx = canvas.getContext("2d"),
      ratio = window.devicePixelRatio;
    const X = (t) => axis.logicalToCoordinate(t - start),
      Y = (v) => ref().priceToCoordinate(v);
    let draft = null,
      drawings = [],
      future = [],
      mode = "move",
      pending = 0,
      dead = false,
      lastDay = start + n - 1;
    function redraw() {
      if (!dead && !pending) pending = requestAnimationFrame(render);
    }
    function render() {
      pending = 0;
      const W = axis.width(),
        height = host.clientHeight - axis.height();
      if (!W || height <= 0 || !ref()) return;
      if (
        canvas.width !== Math.round(W * ratio) ||
        canvas.height !== Math.round(height * ratio)
      ) {
        canvas.width = Math.round(W * ratio);
        canvas.height = Math.round(height * ratio);
        canvas.style.width = W + "px";
        canvas.style.height = height + "px";
      }
      canvas.style.pointerEvents = mode === "move" ? "none" : "auto";
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, W, height);
      overlay?.({ ctx, X, Y, W, height });
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.font = "11px Consolas, monospace";
      if (!invisible)
        for (const d of draft ? [...drawings, draft] : drawings) {
          if (!available(d)) continue;
          ctx.strokeStyle = ctx.fillStyle = d.color;
          const p = pathFor(d);
          if (d.type === "box") {
            ctx.fillStyle = d.color + "1e";
            ctx.fill(p);
          }
          if (d.type === "level")
            ctx.fillText(fmt(d.pts.at(-1)[1]), 10, Y(d.pts.at(-1)[1]) - 5);
          ctx.stroke(p);
        }
      overview();
    }
    function point(e) {
      const r = canvas.getBoundingClientRect(),
        t = start + axis.coordinateToLogical(e.clientX - r.left),
        y = e.clientY - r.top;
      let v = ref().coordinateToPrice(y);
      const bar = bars[t - start];
      if (magnet && bar && t <= lastDay) {
        const best = [bar.h, bar.l].sort(
          (a, b) => Math.abs(Y(a) - y) - Math.abs(Y(b) - y),
        )[0];
        if (Math.abs(Y(best) - y) < 14) v = best;
      }
      return [t, v];
    }
    // All drawings use UTC days (elapsed days on risk curves) and unscaled ordinates.
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(saved))
        drawings = saved.filter(
          (d) =>
            Array.isArray(d?.pts) &&
            d.pts.length >= 2 &&
            d.pts.every(
              (p) =>
                Array.isArray(p) && p.length === 2 && p.every(Number.isFinite),
            ),
        );
    } catch {}
    const items = [
      [
        "move",
        "Mover",
        "M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4",
      ],
      ["pen", "Lápis", "M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4"],
      ["arrow", "Seta", "M4 20L20 4M10 4h10v10"],
      [
        "line",
        "Linha de tendência",
        "M5 18L19 6M2 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0M18 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
      ],
      ["level", "Nível horizontal", "M2 12h20M5 8v8"],
      ["box", "Retângulo", "M3 5h18v14H3z"],
      [
        "fib",
        "Retração de Fibonacci",
        "M3 3h18M3 9h14M3 13h14M3 16h14M3 21h18",
      ],
      [
        "ruler",
        "Régua de dias e variação",
        "M2 16L16 2l6 6L8 22zM6 12l3 3M10 8l2 2M14 4l3 3",
      ],
      [
        "channel",
        "Canal paralelo",
        "M2 13L20 3M4 21L22 11M4 16l3-1.6M10 13l3-1.6M16 10l3-1.6",
      ],
      [
        "ext",
        "Extensão de Fibonacci",
        "M2 21L9 9l5 5L22 2M12 3h9M16 7h6M18 11h4",
      ],
      ["text", "Texto", "M4 7V4h16v3M12 4v16M8 20h8"],
      [
        "long",
        "Compra · risco e retorno",
        "M3 20V4h18v16zM3 15h18M12 12V7M9 10l3-3 3 3",
      ],
      [
        "short",
        "Venda · risco e retorno",
        "M3 20V4h18v16zM3 9h18M12 12v5M9 14l3 3 3-3",
      ],

      ["erase", "Borracha", "M10 20L3 13 14 2l7 7-11 11h11M7 9l7 7"],
      ["undo", "Desfazer", "M9 4L3 10l6 6M3 10h11q7 0 7 7v2"],
      ["redo", "Refazer", "M15 4l6 6-6 6M21 10H10q-7 0-7 7v2"],
    ];
    $("pens").innerHTML =
      items
        .map(
          ([id, title, d]) =>
            `<button data-ui="t-${id}" title="${title}" aria-label="${title}"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg></button>`,
        )
        .join("") +
      '<input data-ui="color" type="color" value="#ffca59" title="Cor do traço" aria-label="Cor do traço"><span data-ui="toolName"></span>';
    let locked = false,
      invisible = false,
      magnet = false;
    $("railActions").after($("toolName"));
    const tips = {
      ruler: !money
        ? "Arraste para medir dias e a diferença em " + unit + "."
        : "Arraste entre duas datas para medir dias, diferença em USDT e variação percentual.",
      channel:
        "Arraste a primeira linha. Solte e clique para definir a largura do canal.",
      ext: "Arraste do início ao fim do movimento. Clique no ponto de recuo para projetar os níveis.",
      text: "Clique no gráfico para escrever uma anotação.",
      long: "Arraste da entrada até o alvo de compra. Ajuste o stop na janela.",
      short: "Arraste da entrada até o alvo de venda. Ajuste o stop na janela.",
      erase: "Clique no traço para apagar. Ctrl+Z desfaz.",
      move: "Roda para zoom · Arraste para mover · Esc para navegar · Ctrl+Z desfaz · Ctrl+Y refaz",
    };
    function syncExtras() {
      for (const [n, b] of [
        ["magnet", magnet],
        ["lock", locked],
        ["hideArt", invisible],
      ])
        on($(n), b);
      show("lock", locked ? "Desbloquear" : "Bloquear");
      show("hideArt", invisible ? "Mostrar" : "Ocultar");
      show(
        "tip",
        locked
          ? "Desenhos bloqueados. Desbloqueie para editar."
          : invisible
            ? "Desenhos ocultos. Clique em Mostrar para editar."
            : tips[mode] ||
              "Arraste no gráfico para desenhar. Esc volta à navegação.",
      );
      for (const [n] of items)
        if (n !== "move")
          $("t-" + n).disabled =
            locked ||
            invisible ||
            (n === "undo" && !past.length) ||
            (n === "redo" && !future.length);
    }
    $("fold").onclick = () => {
      const v = ($("pens").hidden = !$("pens").hidden);
      collapsed = v;
      $("fold").setAttribute("aria-expanded", !v);
      show("fold", v ? "› Desenhos" : "‹ Desenhos");
      choose("move");
    };
    $("lock").onclick = () => {
      locked = !locked;
      choose("move");
    };
    $("hideArt").onclick = () => {
      invisible = !invisible;
      choose("move");
    };
    $("magnet").onclick = () => {
      magnet = !magnet;
      syncExtras();
    };
    function available(d) {
      return (
        (d.createdAt ?? d.pts.reduce((a, p) => Math.max(a, p[0]), -Infinity)) <=
        lastDay
      );
    }
    function storeDrawing(d) {
      if (playback) d.createdAt = lastDay;
      remember();
      drawings.push(d);
      saveArt();
    }
    function editArt(d) {
      const text = d.type === "text",
        buy = d.type === "long",
        dir = buy ? 1 : -1;
      const start = d.pts[0][1],
        diff = Math.abs(d.pts[1][1] - start) || start * 0.1;
      show(
        "heading",
        text ? "Anotação" : buy ? "Simular compra" : "Simular venda",
      );
      $("fields").innerHTML = text
        ? '<label>Texto<input data-ui="noteText" maxlength="90" required></label>'
        : [
            ["entry", "Entrada", start],
            ["exit", "Alvo", Math.max(start * 0.01, start + diff * dir)],
            ["loss", "Stop", Math.max(start * 0.01, start - (dir * diff) / 2)],
          ]
            .map(
              ([key, label, v]) =>
                "<label>" +
                label +
                ' · USDT<input type="number" step="any" min="0" required data-ui="' +
                key +
                '" value="' +
                Number(v.toPrecision(8)) +
                '"></label>',
            )
            .join("");
      const check = () => {
        if (text) {
          show("calc", "");
          return !!$("noteText").value.trim();
        }
        const [a, b, c] = ["entry", "exit", "loss"].map(
          (k) => $(k).valueAsNumber,
        );
        const good =
          a > 0 && b > 0 && c > 0 && (b - a) * dir > 0 && (a - c) * dir > 0;
        show(
          "calc",
          good
            ? "Risco " +
                fmt((Math.abs(a - c) / a) * 100) +
                "% · Retorno " +
                fmt((Math.abs(b - a) / a) * 100) +
                "% · " +
                fmt(Math.abs((b - a) / (a - c))) +
                " R · Sem custos"
            : buy
              ? "Stop abaixo da entrada e alvo acima."
              : "Stop acima da entrada e alvo abaixo.",
        );
        return good;
      };
      const update = () => {
        $("apply").disabled = !check();
      };
      $("form").oninput = update;
      update();
      $("form").onsubmit = (e) => {
        e.preventDefault();
        if (!check()) return;
        if (text) d.text = $("noteText").value.trim();
        else {
          d.pts[0][1] = $("entry").valueAsNumber;
          d.pts[1][1] = $("exit").valueAsNumber;
          d.stop = $("loss").valueAsNumber;
        }
        storeDrawing(d);
        $("editor").close();
        choose("move");
      };
      $("cancel").onclick = () => $("editor").close();
      $("editor").showModal();
    }

    const past = [];
    function remember() {
      past.push(drawings.slice());
      if (past.length > 100) past.shift();
      future = [];
    }
    function syncTools() {
      syncExtras();
      for (const [name, title] of items.slice(0, -2)) {
        on($("t-" + name), mode === name);
        if (mode === name) show("toolName", title);
      }
    }
    function saveArt() {
      try {
        localStorage.setItem(key, JSON.stringify(drawings));
      } catch {
        show("tip", "Desenhos disponíveis apenas nesta sessão.");
      }
      syncTools();
      redraw?.();
    }
    function choose(name) {
      if ((locked || invisible) && name !== "move") return;
      draft = null;
      if (name === "undo") {
        if (past.length) {
          future.push(drawings);
          drawings = past.pop();
        }
        saveArt();
        return;
      }
      if (name === "redo") {
        if (future.length) {
          past.push(drawings);
          drawings = future.pop();
        }
        saveArt();
        return;
      }
      if (name !== "move") onDraw?.();
      mode = name;
      syncTools();
      redraw?.();
    }
    for (const [name] of items) $("t-" + name).onclick = () => choose(name);
    window.addEventListener(
      "keydown",
      (e) => {
        if (
          !root.offsetWidth ||
          (mode === "move" && e.key === "Escape") ||
          (document.querySelector("dialog[open]") &&
            !root.closest("dialog[open]")) ||
          $("editor").open ||
          e.target.tagName === "INPUT"
        )
          return;
        if (e.key === "Escape") choose("move");
        if (
          (e.ctrlKey || e.metaKey) &&
          ["z", "y"].includes(e.key.toLowerCase())
        ) {
          e.preventDefault();
          choose(e.shiftKey || e.key.toLowerCase() === "y" ? "redo" : "undo");
        }
      },
      { signal: signal.signal },
    );
    syncTools();
    if (collapsed) $("fold").click();
    const pathFor = (d) => {
      const p = new Path2D(),
        [a, b] = d.pts[0],
        [j, k] = d.pts.at(-1),
        x0 = X(a),
        y0 = Y(b),
        x1 = X(j),
        y1 = Y(k);
      const seg = (x, y, u, v) => {
        p.moveTo(x, y);
        p.lineTo(u, v);
      };
      const badge = (s, u, v, col = d.color) => {
        const width = Math.min(axis.width() - 6, ctx.measureText(s).width + 12);
        u = Math.max(2, Math.min(axis.width() - width - 2, u));
        v = Math.max(11, Math.min(canvas.height / ratio - 12, v));
        ctx.fillStyle = "#091221ef";
        ctx.fillRect(u, v - 10, width, 20);
        ctx.fillStyle = col;
        ctx.fillText(s, u + 6, v + 4, width - 12);
        return [u, v - 10, width, 20];
      };
      if (d.type === "text") {
        if (
          x0 >= 0 &&
          x0 <= axis.width() &&
          y0 >= 0 &&
          y0 < canvas.height / ratio
        )
          p.rect(...badge(d.text, x0, y0));
      } else if (d.type === "ruler") {
        seg(x0, y0, x1, y1);
        seg(x0, y0, x1, y0);
        seg(x1, y0, x1, y1);
        if (Math.max(x0, x1) >= 0 && Math.min(x0, x1) < axis.width())
          badge(
            Math.abs(j - a) +
              " d  ·  " +
              (money && b ? fmt((k / b - 1) * 100) + "%  ·  " : "") +
              fmt(k - b) +
              " " +
              unit,
            Math.min(x0, x1),
            Math.min(y0, y1) - 14,
          );
      } else if (d.type === "channel") {
        const [t, v] = d.pts[2] || [j, k],
          offset = Y(v) - y0 - ((y1 - y0) * (X(t) - x0)) / (x1 - x0 || 1);
        seg(x0, y0, x1, y1);
        seg(x0, y0 + offset, x1, y1 + offset);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.lineTo(x1, y1 + offset);
        ctx.lineTo(x0, y0 + offset);
        ctx.fillStyle = d.color + "22";
        ctx.fill();
      } else if (d.type === "ext") {
        const [t, v] = d.pts[2] || [j, k];
        seg(x0, y0, x1, y1);
        seg(x1, y1, X(t), Y(v));
        for (const f of [0.618, 1, 1.272, 1.618, 2.618]) {
          const price = v + (k - b) * f;
          if (money && price <= 0) continue;
          const y = Y(price);
          seg(X(t), y, X(t) + 170, y);
          ctx.fillText(f + "×  " + fmt(price), X(t) + 4, y - 4);
        }
      } else if (["long", "short"].includes(d.type)) {
        const buy = d.type === "long",
          stop = d.stop ?? b - ((buy ? 1 : -1) * Math.abs(k - b)) / 2;
        const target = d.stop ? k : b + (buy ? 1 : -1) * Math.abs(k - b);
        const xEnd = Math.max(x0 + 95, x1),
          ys = Y(stop),
          yt = Y(target);
        for (const [y, col] of [
          [ys, "#ff7485"],
          [yt, "#38d6ad"],
        ]) {
          ctx.fillStyle = col + "30";
          ctx.fillRect(x0, y0, xEnd - x0, y - y0);
          ctx.strokeStyle = col;
          ctx.strokeRect(x0, y0, xEnd - x0, y - y0);
          p.rect(x0, y0, xEnd - x0, y - y0);
        }
        if (d.stop && xEnd >= 0 && x0 < axis.width()) {
          badge("Alvo " + fmt(k), x0, yt, "#49ecc5");
          badge("Stop " + fmt(stop), x0, ys, "#ff91a2");
          badge(
            (buy ? "Compra " : "Venda ") +
              fmt(b) +
              " · " +
              fmt(Math.abs((k - b) / (b - stop))) +
              " R",
            x0,
            y0,
          );
        }
        ctx.strokeStyle = "transparent";
      } else if (d.type === "box") p.rect(x0, y0, x1 - x0, y1 - y0);
      else if (d.type === "level") seg(0, y1, axis.width(), y1);
      else if (d.type === "pen") {
        p.moveTo(x0, y0);
        for (const [t, v] of d.pts) p.lineTo(X(t), Y(v));
      } else if (d.type === "fib") {
        for (const f of [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1]) {
          const v = k + (b - k) * f,
            y = Y(v);
          seg(x0, y, x1, y);
          ctx.fillText(
            +(100 * f).toFixed(1) + "%  " + fmt(v),
            Math.min(x0, x1) + 3,
            y - 4,
          );
        }
      } else {
        seg(x0, y0, x1, y1);
        if (d.type === "arrow") {
          const angle = Math.atan2(y1 - y0, x1 - x0);
          for (const delta of [-0.47, 0.47])
            seg(
              x1,
              y1,
              x1 - 14 * Math.cos(angle + delta),
              y1 - 14 * Math.sin(angle + delta),
            );
        }
      }
      return p;
    };

    canvas.onpointerdown = (e) => {
      if (e.button !== 0 || locked || invisible || mode === "move") return;
      if (draft?.third) {
        draft.pts[2] = point(e);
        delete draft.third;
        storeDrawing(draft);
        draft = null;
        syncExtras();
        return;
      }

      stop();
      if (mode === "erase") {
        ctx.lineWidth = 14;
        const i = drawings.findLastIndex(
          (d) =>
            available(d) &&
            ctx.isPointInStroke(
              pathFor(d),
              e.offsetX * ratio,
              e.offsetY * ratio,
            ),
        );
        if (i >= 0) {
          remember();
          drawings.splice(i, 1);
          saveArt();
        }
        redraw();
        return;
      }
      canvas.setPointerCapture(e.pointerId);
      const a = point(e);
      draft = { type: mode, color: $("color").value, pts: [a, a] };
      redraw();
    };
    canvas.onpointermove = (e) => {
      if (!draft) return;
      if (draft.third) draft.pts[2] = point(e);
      else if (mode === "pen") draft.pts.push(point(e));
      else draft.pts[1] = point(e);
      redraw();
    };
    canvas.onpointerup = (e) => {
      if (!draft) return;
      canvas.onpointermove(e);
      if (["ext", "channel"].includes(mode)) {
        if (Math.abs(draft.pts[0][0] - draft.pts[1][0]) < 1) {
          draft = null;
          show("tip", "Arraste a base por pelo menos um dia.");
          redraw();
          return;
        }
        draft.third = true;
        draft.pts.push(point(e));
        show("tip", "Clique no terceiro ponto ou pressione Esc para cancelar.");
        return;
      }
      const d = draft;
      draft = null;
      if (["text", "long", "short"].includes(mode)) {
        d.pts = d.pts.map((p) => p.slice());
        editArt(d);
        redraw();
      } else storeDrawing(d);
    };
    canvas.onpointercancel = () => {
      draft = null;
      redraw();
    };

    const mini = $("mini"),
      mc = mini.getContext("2d");
    const values = data.flat().filter(Number.isFinite);
    const low = Math.min(...values),
      high = Math.max(...values);
    const span = () => Math.max(1, n - 1);
    function overview() {
      const r = axis.getVisibleLogicalRange(),
        w = mini.clientWidth;
      if (!r || !w || !values.length) return;
      mini.width = w * ratio;
      mini.height = 40 * ratio;
      mc.scale(ratio, ratio);
      data.forEach((a, i) => {
        mc.beginPath();
        mc.strokeStyle = ["#8ebaff", "#50d8ad", "#cfa6ff"][i % 3];
        a.forEach((v, j) => {
          if (Number.isFinite(v) && j + start <= lastDay)
            mc.lineTo(
              (j * w) / span(),
              36 - ((v - low) * 32) / (high - low || 1),
            );
        });
        mc.stroke();
      });
      const x = (r.from * w) / span(),
        b = (r.to * w) / span();
      mc.fillStyle = "#699aff30";
      mc.fillRect(x, 0, b - x, 40);
      mc.fillStyle = "#95bfff";
      for (const p of [x, b])
        mc.fillRect(Math.min(w - 5, Math.max(0, p - 2)), 0, 5, 40);
    }
    function setRange(a, b) {
      if (b - a >= Math.min(3, n - 1))
        axis.setVisibleLogicalRange({ from: a, to: b });
    }
    let drag;
    mini.onpointerdown = (e) => {
      const r = axis.getVisibleLogicalRange();
      if (!r) return;
      const t = (e.offsetX * span()) / mini.clientWidth,
        near = (x) => (Math.abs(x - t) * mini.clientWidth) / span() < 13;
      drag = { ...r, t, side: near(r.from) ? -1 : near(r.to) ? 1 : 0 };
      mini.setPointerCapture(e.pointerId);
    };
    mini.onpointermove = (e) => {
      if (!drag) return;
      const { from, to, t, side } = drag,
        v = (e.offsetX * span()) / mini.clientWidth;
      const diff = Math.max(-from, Math.min(span() - to, v - t));
      setRange(
        side === 1 ? from : side === -1 ? v : from + diff,
        side === -1 ? to : side === 1 ? v : to + diff,
      );
    };
    mini.onpointerup = mini.onpointercancel = () => (drag = null);
    const zoom = (z, f = 0.5) => {
      const r = axis.getVisibleLogicalRange();
      if (!r) return;
      const w = r.to - r.from,
        len = Math.min(n, Math.max(4, w * z)),
        a = r.from + (w - len) * f;
      if (len >= n) axis.fitContent();
      else setRange(a, a + len);
    };
    host.addEventListener(
      "wheel",
      (e) => {
        if (e.ctrlKey || e.metaKey) return;
        e.stopPropagation();
        e.preventDefault();
        const r = axis.getVisibleLogicalRange();
        if (!r) return;
        if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
          const d = ((e.deltaX || e.deltaY) * (r.to - r.from)) / axis.width();
          setRange(r.from + d, r.to + d);
        } else
          zoom(
            Math.exp(
              Math.max(
                -0.4,
                Math.min(0.4, e.deltaY * (e.deltaMode ? 0.06 : 0.002)),
              ),
            ),
            Math.min(
              1,
              (e.clientX - host.getBoundingClientRect().left) / axis.width(),
            ),
          );
      },
      { capture: true, passive: false, signal: signal.signal },
    );
    $("in").onclick = () => zoom(0.7);
    $("out").onclick = () => zoom(1.4);
    $("fit").onclick = () => {
      chart.priceScale("right").applyOptions({ autoScale: true });
      axis.fitContent();
    };
    $("full").onclick = () =>
      document.fullscreenElement
        ? document.exitFullscreen()
        : root.requestFullscreen();
    $("magnet").hidden = !bars.length;
    $("replay").hidden = playback || bars.length < 2;
    $("replay").onclick = () => replay(root, bars, group);
    for (const name of ["long", "short"]) $("t-" + name).hidden = !money;
    let volume;
    if (!playback && bars.some((v) => v.v > 0)) {
      const toggle = document.createElement("button");
      toggle.textContent = "Volume";
      root.querySelector(".cp-actions").append(toggle);
      on(toggle, false);
      toggle.onclick = () => {
        if (volume) {
          chart.removeSeries(volume);
          volume = null;
        } else {
          volume = chart.addHistogramSeries({
            priceScaleId: "volume",
            priceFormat: { type: "volume" },
            lastValueVisible: false,
            priceLineVisible: false,
          });
          volume
            .priceScale()
            .applyOptions({ scaleMargins: { top: 0.86, bottom: 0 } });
          volume.setData(
            bars.map((v) => ({
              time: v.t / 1000,
              value: v.v || 0,
              color: v.c > v.o ? "#40d5ae77" : "#ff728977",
            })),
          );
        }
        on(toggle, !!volume);
      };
    }
    const ro = new ResizeObserver(() => {
      if (host.clientWidth && host.clientHeight) {
        chart.resize(host.clientWidth, host.clientHeight);
        redraw();
      }
    });
    ro.observe(host);
    axis.subscribeVisibleLogicalRangeChange(redraw);
    for (const type of ["pointermove", "pointerup", "dblclick", "touchmove"])
      host.addEventListener(type, redraw, { signal: signal.signal });
    const primitive = {
      paneViews: () => [{ renderer: () => ({ draw: redraw }) }],
    };
    ref().attachPrimitive(primitive);
    redraw();
    return {
      redraw,
      root,
      choose,
      limit(t) {
        lastDay = t;
        redraw();
      },
      destroy() {
        dead = true;
        cancelAnimationFrame(pending);
        signal.abort();
        ro.disconnect();
        axis.unsubscribeVisibleLogicalRangeChange(redraw);
        ref().detachPrimitive(primitive);
        if (volume && !own) chart.removeSeries(volume);
        canvas.remove();
        root.before(host);
        root.remove();
        if (own) chart.remove();
      },
    };
  }
  function create(host, extra = {}) {
    return L.createChart(host, {
      layout: {
        background: { color: "transparent" },
        textColor: "#a3b2c9",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: "#19263a" },
        horzLines: { color: "#23324a" },
      },
      timeScale: { minBarSpacing: 0.02, lockVisibleTimeRangeOnResize: true },
      rightPriceScale: { mode: L.PriceScaleMode.Logarithmic },
      localization: {
        locale: "pt-BR",
        dateFormat: "dd/MM/yyyy",
        priceFormatter: fmt,
      },
      crosshair: { mode: L.CrosshairMode.Normal },
      ...extra,
    });
  }
  const candleOptions = {
    upColor: "#38d4b4",
    downColor: "#f77991",
    wickUpColor: "#38d4b4",
    wickDownColor: "#f77991",
    borderVisible: false,
    priceLineVisible: false,
    lastValueVisible: false,
  };
  const ohlc = (v) => ({
    time: v.t / 1000,
    open: v.o,
    high: v.h,
    low: v.l,
    close: v.c,
  });
  function replay(parent, bars, group) {
    const dialog = document.createElement("dialog");
    dialog.className = "cp-replay";
    dialog.innerHTML =
      '<div class="bar"><strong>Replay diário</strong><button>−1</button><button>▶</button><button>+1</button><input aria-label="Dia do replay" type="range" min="0"><select aria-label="Velocidade"><option value="1000">1×</option><option value="500">2×</option><option value="200">5×</option></select><button>Fechar</button></div><p></p><div class="cp-plot"></div>';
    parent.append(dialog);
    dialog.showModal();
    const host = dialog.lastElementChild,
      chart = create(host),
      line = chart.addCandlestickSeries(candleOptions);
    const [prev, play, next, close] = dialog.querySelectorAll("button"),
      dayInput = dialog.querySelector("input"),
      speed = dialog.querySelector("select");
    const start = bars[0].t / 86400000;
    line.setData(bars.slice(0, 1).map(ohlc));
    const studio = mount({
      host,
      chart,
      ref: () => line,
      key: group,
      start,
      n: bars.length,
      bars,
      data: [bars.map((v) => v.c)],
      playback: true,
      own: true,
    });
    let timer;
    const pause = () => {
      clearInterval(timer);
      timer = null;
      play.textContent = "▶";
    };
    const seek = (i) => {
      i = Math.max(0, Math.min(bars.length - 1, i));
      dayInput.value = i;
      const v = bars[i];
      studio.limit(start + i);
      line.setData(bars.slice(0, i + 1).map(ohlc));
      chart
        .timeScale()
        .setVisibleLogicalRange({ from: Math.max(-1, i - 110), to: i + 5 });
      dialog.querySelector("p").textContent =
        date(start + i) +
        " · Abertura " +
        fmt(v.o) +
        " · Máx " +
        fmt(v.h) +
        " · Mín " +
        fmt(v.l) +
        " · Fechamento " +
        fmt(v.c) +
        (v.v ? " · Volume " + fmt(v.v) : "");
      if (i === bars.length - 1) pause();
    };
    dayInput.max = bars.length - 1;
    seek(Math.floor(bars.length * 0.8));
    prev.onclick = () => {
      pause();
      seek(+dayInput.value - 1);
    };
    next.onclick = () => {
      pause();
      seek(+dayInput.value + 1);
    };
    dayInput.oninput = () => {
      pause();
      seek(+dayInput.value);
    };
    play.onclick = () => {
      if (timer) return pause();
      if (dayInput.value === dayInput.max) seek(0);
      play.textContent = "Ⅱ";
      timer = setInterval(() => seek(+dayInput.value + 1), +speed.value);
    };
    speed.onchange = () => {
      if (timer) {
        pause();
        play.click();
      }
    };
    close.onclick = () => dialog.close();
    dialog.onclose = () => {
      pause();
      studio.destroy();
      dialog.remove();
    };
  }
  function projection({
    host,
    bars,
    r,
    paths,
    show,
    outer,
    real,
    dates,
    h,
    hover,
    zone,
    back,
  }) {
    const chart = create(host),
      start = bars[0].t / 86400000,
      cut = start + bars.length - 1;
    const candles = chart.addCandlestickSeries(candleOptions);
    candles.setData(
      bars
        .map(ohlc)
        .concat(
          Array.from({ length: h }, (_, i) => ({ time: (cut + i + 1) * day })),
        ),
    );
    const colors = [
      "#c196ff",
      "#40debf",
      "#699fff",
      "#f68d9d",
      "#b8c5e3",
      "#baba72",
    ];
    const add = (a, color, width = 2, dashed = false) => {
      if (!a.length) return;
      chart
        .addLineSeries({
          color,
          lineWidth: width,
          lineStyle: dashed ? 2 : 0,
          lastValueVisible: false,
          priceLineVisible: false,
        })
        .setData(a.map((value, j) => ({ time: (cut + j) * day, value })));
    };
    const q = (j) => r.faixas.map((a) => a[j]);
    if (show) {
      if (outer) {
        add(q(0), "#7894ba", 1, true);
        add(q(4), "#7894ba", 1, true);
      }
      add(q(1), "#fa8495", 1, true);
      add(q(3), "#3ed69c", 1, true);
      add(q(2), "#79afff");
    }
    paths.forEach((a, i) => add(a, colors[i % colors.length]));
    add(real, "#ffb053");
    const target = chart.addLineSeries({
      lineVisible: false,
      priceLineVisible: false,
      lastValueVisible: false,
    });
    target.setData([
      { time: cut * day, value: r.alvo },
      { time: (cut + h) * day, value: r.alvo },
    ]);
    target.createPriceLine({
      price: r.alvo,
      title: "Alvo",
      color: "#ffc257",
      lineWidth: 1,
      lineStyle: 2,
      axisLabelVisible: true,
    });
    const zones = show ? [q(1), q(3)] : [[], []],
      wins = [];
    for (let j = 0; j <= h; j++) {
      const vals = paths.map((a) => a[j]).filter(Number.isFinite);
      if (!show && vals.length >= 2) {
        zones[0][j] = Math.min(...vals);
        zones[1][j] = Math.max(...vals);
      }
    }
    for (const a of show ? [q(2), ...paths] : paths) {
      const j = a.findIndex((v) => v >= r.alvo);
      if (j >= 0) wins.push([j, a[j]]);
    }
    let selected = h,
      band = true,
      area = true;
    const overlay = ({ ctx, X, Y, W, height }) => {
      if (band) {
        ctx.fillStyle = "#499eff1c";
        ctx.fillRect(0, Y(zone[1]), W, Y(zone[0]) - Y(zone[1]));
      }
      if (area) {
        const shade = (a, b, color) => {
          ctx.beginPath();
          a.forEach((v, i) => ctx.lineTo(X(cut + i), Y(v)));
          for (let i = b.length - 1; i >= 0; i--)
            ctx.lineTo(X(cut + i), Y(b[i]));
          ctx.fillStyle = color;
          ctx.fill();
        };
        if (outer && show) shade(q(0), q(4), "#7199ff18");
        shade(...zones, "#739aff29");
      }
      ctx.save();
      ctx.setLineDash([3, 4]);
      ctx.font = "bold 11px monospace";
      const guide = (j, label, y) => {
        const x = X(cut + j);
        if (x < 0 || x > W) return;
        ctx.fillStyle = ctx.strokeStyle = "#adbee4";
        ctx.beginPath();
        ctx.moveTo(x, 20);
        ctx.lineTo(x, height);
        ctx.stroke();
        ctx.fillText(label, Math.min(W - 38, Math.max(1, x - 15)), y);
      };
      guide(0, "CORTE", 14);
      if (show)
        dates.forEach((t, i) => {
          if (t != null) guide(t, ["25%", "50%", "75%"][i], 28 + i * 13);
        });
      guide(selected, "", 0);
      ctx.restore();
      for (const [j, v] of wins) {
        ctx.save();
        ctx.translate(X(cut + j), Y(v));
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = "#ffcb59";
        ctx.fillRect(-4, -4, 8, 8);
        ctx.restore();
      }
    };
    const base = bars.map((v) => v.c);
    const studio = mount({
      host,
      chart,
      ref: () => candles,
      start,
      n: bars.length + h,
      bars,
      key:
        document.getElementById("pair").textContent + "." + cut + ".projecao",
      own: true,
      overlay,
      data: [base.concat((show ? q(2) : paths[0] || real).slice(1))],
    });
    const bar = studio.root.querySelector(".cp-actions");
    const action = (text, fn, active) => {
      const b = document.createElement("button");
      b.textContent = text;
      b.onclick = fn;
      bar.append(b);
      if (active) b.setAttribute("aria-pressed", "true");
    };
    action(
      "Faixa",
      (e) => {
        e.target.setAttribute("aria-pressed", (band = !band));
        studio.redraw();
      },
      true,
    );
    action(
      show ? "Percentis" : "Dispersão",
      (e) => {
        e.target.setAttribute("aria-pressed", (area = !area));
        studio.redraw();
      },
      true,
    );
    const focus = (j) => {
      chart
        .timeScale()
        .setVisibleLogicalRange({
          from: bars.length - 1 + j - 55,
          to: bars.length - 1 + j + 55,
        });
      hover(j);
    };
    action("Corte", () => focus(0));
    if (wins.length)
      action("1º acerto", () => focus(Math.min(...wins.map((a) => a[0]))));
    chart.subscribeCrosshairMove((p) => {
      if (p.time) hover(p.time / day - cut);
    });
    chart
      .timeScale()
      .setVisibleLogicalRange({
        from: bars.length - 1 - back,
        to: bars.length + h,
      });
    studio.select = (j) => {
      selected = j;
      studio.redraw();
    };
    return studio;
  }
  function risk(host, points, h, key) {
    const start = 10000,
      label = (t) => t / day - start + " d";
    const chart = create(host, {
      rightPriceScale: { mode: 0 },
      timeScale: { minBarSpacing: 0.02, tickMarkFormatter: label },
      localization: {
        timeFormatter: label,
        priceFormatter: (v) => fmt(v) + "%",
      },
    });
    const line = chart.addLineSeries({
      color: "#79a7ff",
      lineType: L.LineType.WithSteps,
      priceLineVisible: false,
      lastValueVisible: false,
      autoscaleInfoProvider: () => ({
        priceRange: { minValue: 0, maxValue: 100 },
      }),
    });
    const values = Array(h + 1).fill(null);
    let j = 0,
      value = 0;
    for (let i = 0; i <= points.at(-1).t; i++) {
      while (points[j]?.t === i) value = points[j++].p * 100;
      values[i] = value;
    }
    line.setData(
      values.map((v, i) =>
        v == null
          ? { time: (start + i) * day }
          : { time: (start + i) * day, value: v },
      ),
    );
    chart.timeScale().fitContent();
    return mount({
      host,
      chart,
      ref: () => line,
      start,
      n: h + 1,
      data: [values],
      key: key + ".risco." + h,
      unit: "p.p.",
      own: true,
    });
  }

  return { mount, projection, risk };
})();
