"use strict";
// 問題文と同じ値を使って、SVG形式の模式図を組み立てる。
const D = (() => {
  const line = (x, y, X, Y, extra = "") =>
    `<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" ${extra}/>`;
  const rect = (x, y, w, h, extra = "") =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${extra}/>`;
  const circ = (x, y, r, extra = "") =>
    `<circle cx="${x}" cy="${y}" r="${r}" ${extra}/>`;
  const text = (x, y, s, extra = "") =>
    `<text x="${x}" y="${y}" ${extra}>${s}</text>`;
  const poly = (p, extra = "") => `<polyline points="${p}" ${extra}/>`;
  const arrow = (x, y, X, Y) =>
    line(x, y, X, Y) +
    `<path d="M ${X} ${Y} l -4 -7 m 4 7 l 4 -7" transform="rotate(${(Math.atan2(Y - y, X - x) * 180) / Math.PI - 90} ${X} ${Y})"/>`;
  const svg = (s, w = 320, h = 140) =>
    `<svg class="diagram-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="問題の模式図（数値は本文と図中の表示に従う）" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#26384a" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">${s}</g></svg>`;
  const dim = (x, X, y, label) =>
    line(x, y, X, y) +
    line(x, y - 4, x, y + 4) +
    line(X, y - 4, X, y + 4) +
    text((x + X) / 2, y - 5, label);
  const weight = (x, y, label) =>
    line(x, 54, x, y) +
    rect(x - 22, y, 44, 22, 'fill="#eef1f4"') +
    text(x, y + 15, label);
  function lever(left, right, loads, { beam = "" } = {}) {
    const min = Math.min(-left, ...loads.map((load) => load[0]));
    const max = Math.max(right, ...loads.map((load) => load[0]));
    const positionToX = (position) =>
      34 + ((position - min) / (max - min)) * 252;
    let s =
      rect(
        positionToX(min),
        48,
        positionToX(max) - positionToX(min),
        6,
        'fill="#dbe3eb"',
      ) +
      `<path d="M ${positionToX(0)} 54 l -12 18 h 24 z" fill="#e3e8ec"/>` +
      text(positionToX(0), 84, "支点");
    if (beam) s += text(160, 13, beam);
    const markedPositions = [
      ...new Set([min, 0, max, ...loads.map((load) => load[0])]),
    ].sort((a, b) => a - b);

    for (let index = 1; index < markedPositions.length; index += 1) {
      const previous = markedPositions[index - 1];
      const current = markedPositions[index];
      s += dim(
        positionToX(previous),
        positionToX(current),
        32,
        `${current - previous}cm`,
      );
    }

    for (const [position, label, direction] of loads) {
      const x = positionToX(position);
      if (direction === "down") {
        s += arrow(x, 55, x, 103) + text(x, 118, label);
      } else if (direction) {
        s += arrow(x, 104, x, 58) + text(x, 118, label);
      } else {
        s += weight(x, 98, label);
      }
    }
    return svg(s, 320, 130);
  }
  function pulley(n, load, { free = "F", moving = "動滑車", rise = "" } = {}) {
    // n=2: fixed ceiling end, moving pulley, fixed pulley, free end. n=3: moving block end, fixed, moving, fixed, free.
    let s =
      line(28, 15, 292, 15) +
      line(40, 11, 280, 11, 'stroke-width="4"') +
      text(160, 9, "天井", 'font-size="9"');
    if (n === 2) {
      s +=
        line(63, 15, 63, 84) +
        `<path d="M63 84 A21 21 0 0 0 105 84 L105 43 A21 21 0 0 1 147 43 L147 103"/>` +
        circ(84, 84, 21) +
        circ(126, 43, 21) +
        line(126, 15, 126, 22) +
        line(84, 84, 84, 125) +
        text(181, 108, free) +
        arrow(147, 103, 147, 120) +
        text(47, 29, "固定端") +
        text(209, 78, moving) +
        line(106, 84, 173, 79);
      s += rect(53, 125, 62, 23, 'fill="#eef1f4"') + text(84, 141, load);
    } else {
      s +=
        `<path d="M42 111 L42 43 A20 20 0 0 1 82 43 L82 91 A20 20 0 0 0 122 91 L122 43 A20 20 0 0 1 162 43 L162 108"/>` +
        circ(62, 43, 20) +
        circ(102, 91, 20) +
        circ(142, 43, 20) +
        line(62, 15, 62, 23) +
        line(142, 15, 142, 23) +
        line(42, 111, 102, 111, 'stroke-width="3"') +
        line(102, 111, 102, 125) +
        circ(42, 111, 3, 'fill="#26384a"') +
        text(23, 102, "端") +
        arrow(162, 108, 162, 122) +
        text(202, 110, free) +
        text(221, 83, moving) +
        line(124, 91, 182, 84) +
        rect(71, 125, 62, 23, 'fill="#eef1f4"') +
        text(102, 141, load);
    }
    if (rise) s += text(251, 143, rise);
    return svg(s, 320, 156);
  }
  function spring(type, a, b, c = "") {
    const coil = (x, y, len) => {
      let p = `${x},${y} ${x},${y + 5}`;
      for (let i = 0; i < 8; i++)
        p += ` ${x + (i % 2 ? 8 : -8)},${y + 7 + ((i + 1) * (len - 14)) / 9}`;
      return poly(p + ` ${x},${y + len - 5} ${x},${y + len}`);
    };
    let s = line(40, 17, 280, 17) + line(50, 13, 270, 13, 'stroke-width="4"');
    if (type === "series") {
      s +=
        coil(160, 18, 46) +
        coil(160, 64, 46) +
        rect(133, 110, 54, 20, 'fill="#eef1f4"') +
        text(160, 124, c) +
        text(190, 45, a) +
        text(190, 91, b);
    } else {
      s +=
        coil(105, 18, 70) +
        coil(215, 18, 70) +
        rect(85, 88, 150, 8, 'fill="#dbe3eb"') +
        line(160, 96, 160, 112) +
        rect(135, 112, 50, 20, 'fill="#eef1f4"') +
        text(160, 126, c) +
        text(75, 53, a) +
        text(245, 53, b);
    }
    return svg(s, 320, 140);
  }
  function float({ w, h, depth, label = "", bottom = false }) {
    let s =
      poly("40,20 40,128 280,128 280,20") +
      rect(41, 62, 238, 65, 'fill="#eaf2f8" stroke="none"') +
      line(40, 62, 280, 62, 'stroke="#547a9b" stroke-dasharray="5 3"');
    let bh = 70,
      y = bottom ? 70 : 62 - (1 - depth / h) * bh;
    s +=
      rect(120, y, 80, bh, 'fill="#dce2e7"') +
      text(160, y + bh / 2 + 4, label) +
      line(215, y, 215, y + bh) +
      line(210, y, 220, y) +
      line(210, y + bh, 220, y + bh) +
      text(247, y + bh / 2 + 4, `${h}cm`) +
      text(78, 58, "水面") +
      text(160, y + bh + 12, `${w}cm²（底面）`) +
      line(108, 62, 108, y + bh) +
      line(104, 62, 112, 62) +
      line(104, y + bh, 112, y + bh) +
      text(75, (62 + y + bh) / 2 + 4, `${depth}cm`);
    return svg(s, 320, 150);
  }
  function circuit(type, labels, voltage = "") {
    const resistor = (x, y, l) =>
      line(x - 33, y, x - 19, y) +
      rect(x - 19, y - 8, 38, 16, 'fill="#f4f6f8"') +
      line(x + 19, y, x + 33, y) +
      text(x, y - 13, l);
    let s =
      poly("34,23 34,112 143,112") +
      poly("177,112 286,112 286,23") +
      line(143, 99, 143, 125, 'stroke-width="2.5"') +
      line(153, 105, 153, 119) +
      line(153, 112, 177, 112) +
      text(160, 137, voltage) +
      text(135, 100, "＋", 'font-size="10"') +
      text(161, 100, "−", 'font-size="10"');
    if (type === "parallelSeries") {
      s +=
        line(34, 23, 68, 23) +
        resistor(101, 23, labels[0]) +
        line(134, 23, 157, 23) +
        line(157, 23, 157, 78) +
        line(264, 23, 264, 78) +
        line(157, 23, 177, 23) +
        resistor(210, 23, labels[1]) +
        line(243, 23, 286, 23) +
        line(157, 78, 177, 78) +
        resistor(210, 78, labels[2]) +
        line(243, 78, 264, 78);
    } else if (type === "branch") {
      s +=
        line(34, 23, 75, 23) +
        line(75, 23, 75, 76) +
        line(245, 23, 245, 76) +
        line(75, 23, 117, 23) +
        resistor(150, 23, labels[0]) +
        line(183, 23, 286, 23) +
        line(75, 76, 89, 76) +
        resistor(122, 76, labels[1]) +
        line(155, 76, 168, 76) +
        resistor(201, 76, labels[2]) +
        line(234, 76, 245, 76);
    } else {
      s +=
        line(34, 23, 75, 23) +
        resistor(108, 23, labels[0]) +
        line(141, 23, 177, 23) +
        resistor(210, 23, labels[1]) +
        line(243, 23, 286, 23);
    }
    return svg(s, 320, 144);
  }
  function mirror(a) {
    let th = (a * Math.PI) / 180,
      x = 160 - 80 * Math.sin(th),
      y = 95 - 80 * Math.cos(th);
    return svg(
      line(20, 95, 300, 95, 'stroke-width="3"') +
        line(160, 15, 160, 108, 'stroke-dasharray="4 3"') +
        line(x, y, 160, 95) +
        line(160, 95, 160 + 80 * Math.sin(th), y, 'stroke-dasharray="3 3"') +
        text(160, 12, "垂線") +
        text(265, 111, "鏡") +
        text(65, 18, "入射光") +
        text(254, 18, "反射光") +
        `<path d="M 127 95 A 33 33 0 0 1 ${160 - 33 * Math.sin(th)} ${95 - 33 * Math.cos(th)}"/>` +
        text(113, 85, `${90 - a}°`),
      320,
      120,
    );
  }
  function graph(xs, ys, points, xLabel, yLabel) {
    let s = line(46, 15, 46, 117) + line(46, 117, 300, 117);
    let X = (v) => 46 + (242 * (v - xs[0])) / (xs.at(-1) - xs[0]),
      Y = (v) => 117 - (96 * (v - ys[0])) / (ys.at(-1) - ys[0]);
    for (const v of xs)
      s += line(X(v), 117, X(v), 121) + text(X(v), 132, v, 'font-size="10"');
    for (const v of ys)
      s +=
        line(42, Y(v), 46, Y(v)) +
        text(29, Y(v) + 3, v, 'font-size="10"') +
        line(46, Y(v), 288, Y(v), 'stroke="#dce2e8" stroke-width=".7"');
    s +=
      poly(
        points.map(([x, y]) => `${X(x)},${Y(y)}`).join(" "),
        'stroke-width="2"',
      ) +
      points.map(([x, y]) => circ(X(x), Y(y), 2.8, 'fill="#26384a"')).join("") +
      text(50, 10, yLabel, 'text-anchor="start" font-size="10"') +
      text(295, 145, xLabel, 'text-anchor="end" font-size="10"');
    return svg(s, 320, 150);
  }
  function table(headers, rows) {
    return `<table class="data-table"><thead><tr>${headers.map((v) => `<th scope="col">${v}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((v, i) => (i === 0 ? `<th scope="row">${v}</th>` : `<td>${v}</td>`)).join("")}</tr>`).join("")}</tbody></table>`;
  }
  function shadow(h, d, l) {
    return svg(
      line(22, 110, 298, 110) +
        line(43, 110, 43, 110 - h * 3, 'stroke-width="3"') +
        line(43, 110 - h * 3, 43 + d * 3, 110) +
        line(180, 110, 180, 110 - l * 3, 'stroke-width="3"') +
        line(
          180,
          110 - l * 3,
          180 + ((l * d) / h) * 3,
          110,
          'stroke-dasharray="4 3"',
        ) +
        text(42, 110 - h * 3 - 5, `${h}m`) +
        text(180, 110 - l * 3 - 5, "？") +
        text(43 + d * 1.5, 124, `${d}m`) +
        text(180 + ((l * d) / h) * 1.5, 124, "影"),
      320,
      135,
    );
  }
  function earthSection() {
    return svg(
      circ(155, 70, 48) +
        line(155, 8, 155, 132, 'stroke-dasharray="4 3"') +
        line(107, 70, 203, 70) +
        line(10, 35, 94, 35) +
        line(10, 60, 94, 60) +
        line(10, 85, 94, 85) +
        text(47, 22, "太陽の光") +
        circ(155, 22, 3, 'fill="#26384a"') +
        text(171, 19, "北極") +
        circ(107, 70, 3, 'fill="#26384a"') +
        text(100, 84, "赤道"),
      320,
      140,
    );
  }
  function strata(top, mid, low) {
    let s = "";
    for (let i = 0; i < 2; i++) {
      let x = 65 + i * 135;
      const t = i ? top[1] : top[0],
        m = i ? mid[1] : mid[0],
        l = i ? low[1] : low[0];
      s +=
        rect(x, 18, 56, 112, 'fill="#f5f6f6"') +
        rect(x, 18, 56, t, 'fill="#e2e5e8"') +
        rect(x, 18 + t, 56, m, 'fill="#c5ced7"') +
        rect(x, 18 + t + m, 56, l, 'fill="#f3f3f3"') +
        text(x + 28, 10, i ? "B地点" : "A地点") +
        text(x + 28, 18 + t / 2 + 4, "砂岩") +
        text(x + 28, 18 + t + m / 2 + 4, "凝灰岩") +
        text(x + 28, 18 + t + m + l / 2 + 4, "泥岩");
    }
    return svg(s, 320, 140);
  }
  return {
    lever,
    pulley,
    spring,
    float,
    circuit,
    mirror,
    graph,
    table,
    shadow,
    earthSection,
    strata,
    svg,
    line,
    rect,
    circ,
    text,
    poly,
    arrow,
  };
})();
