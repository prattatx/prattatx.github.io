/* Recursive Self-Improvement post: the review-gate chart. Diagram nodes and the
   dial are in explainer.js. Progressive enhancement only: with JavaScript off the
   post shows the formula and the table at the default setting. */
(() => {
  const $ = id => document.getElementById(id);

  // days for generation k = 180 / s^(k-1) + g, for 8 generations
  const svg = $("xp-chart");
  if (svg) {
    const NS = "http://www.w3.org/2000/svg";
    const D0 = 180, N = 8;
    const L = 44, R = 528, T = 26, B = 220;
    const days = v => Math.round(v).toLocaleString("en-US") + " days";
    const niceMax = v => { const p = Math.pow(10, Math.floor(Math.log10(v))); for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p; };
    const el = (tag, attrs, text) => {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) e.setAttribute(k, attrs[k]);
      if (text != null) e.textContent = text;
      return e;
    };
    const tip = $("xp-tip");

    const draw = () => {
      const s = +$("xp-spd").value, g = +$("xp-gate").value;
      $("xp-spd-o").textContent = s.toFixed(1) + "×";
      $("xp-gate-o").textContent = g + " days";
      const rows = [];
      for (let k = 1; k <= N; k++) { const r = D0 / Math.pow(s, k - 1); rows.push({ k, r, t: r + g }); }
      const tot = rows.reduce((a, x) => a + x.t, 0);
      $("xp-t-tot").textContent = days(tot);
      $("xp-t-last").textContent = days(rows[N - 1].t);
      $("xp-t-rev").textContent = Math.round(100 * g * N / tot) + "%";
      $("xp-rows").innerHTML = rows.map(x => `<tr><td>${x.k}</td><td>${Math.round(x.r)}</td><td>${Math.round(x.t)}</td></tr>`).join("");

      const ymax = niceMax(D0 + g);
      const sx = i => L + (R - L) * i / (N - 1), sy = v => B - (B - T) * v / ymax;
      svg.replaceChildren();
      svg.append(el("line", { class: "xp-base", x1: L, x2: R, y1: B, y2: B }));
      if (g > 0) {
        svg.append(el("line", { class: "xp-ref", x1: L, x2: R, y1: sy(g), y2: sy(g) }));
        svg.append(el("text", { class: "xp-axis", x: L - 8, y: sy(g) + 4, "text-anchor": "end" }, String(g)));
      }
      svg.append(el("text", { class: "xp-axis", x: L - 8, y: B + 4, "text-anchor": "end" }, "0"));
      svg.append(el("polyline", { class: "xp-line", points: rows.map((x, i) => `${sx(i)},${sy(x.t)}`).join(" ") }));
      rows.forEach((x, i) => {
        const dot = el("circle", { class: "xp-dot", cx: sx(i), cy: sy(x.t), r: 3.5, tabindex: "-1" });
        dot.addEventListener("pointerenter", () => {
          tip.textContent = `Generation ${x.k}: research ${days(x.r)}, review ${days(g)}, total ${days(x.t)}`;
        });
        svg.append(dot);
        if (i === 0 || i === N - 1) {
          svg.append(el("text", { class: "xp-val", x: sx(i), y: sy(x.t) - 10, "text-anchor": i === 0 ? "start" : "end" }, String(Math.round(x.t))));
        }
      });
      svg.append(el("text", { class: "xp-axis", x: L, y: B + 20, "text-anchor": "start" }, "1"));
      svg.append(el("text", { class: "xp-axis", x: R, y: B + 20, "text-anchor": "end" }, String(N)));
      svg.append(el("text", { class: "xp-axis", x: (L + R) / 2, y: B + 38, "text-anchor": "middle" }, "model generation (days per generation)"));
    };

    ["xp-spd", "xp-gate"].forEach(id => $(id).addEventListener("input", draw));
    $("xp-controls").hidden = false;
    $("xp-chart-wrap").hidden = false;
    tip.hidden = false;
    draw();
  }
})();
