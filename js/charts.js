/* 三城文旅图册 · 图形组件（全部用内联属性，便于导出 SVG/PNG） */

/* ========== 1. 分面横条图：类别结构 ========== */
/** o.panels: [{type, title, denom, rows:[{key,label,n,share,na,naText,hatch,muted}]}]
 *  o.sel: {type,key} | null   o.onClick(type,row) */
function barPanels(el, W, o) {
  const all = o.panels.flatMap(p => p.rows);
  const labelW = Math.min(132, Math.max(70, (d3.max(all, r => r.label.length) || 0) * 11.5 + 12));
  const valW = 84, rowH = 21, headH = 26, gap = 12;
  const H = o.panels.reduce((s, p) => s + headH + p.rows.length * rowH + gap, 0);
  const svg = makeSvg(el, W, H);
  const max = d3.max(all.filter(r => !r.na), r => r.share) || 1;
  const x = d3.scaleLinear([0, max], [0, W - labelW - valW]);
  let y = 0;
  o.panels.forEach(p => {
    const g = svg.append('g').attr('transform', `translate(0,${y})`);
    g.append('path').attr('d', markPath(p.type, 6, 11, 4.6)).attr('fill', TYPE[p.type].color);
    g.append('text').attr('x', 17).attr('y', 15.5).attr('font-size', 12.5).attr('font-weight', 700).text(p.title);
    g.append('text').attr('x', W).attr('y', 15.5).attr('text-anchor', 'end').attr('font-size', 10.5).attr('fill', C.sub)
      .text(`分母 n = ${p.denom}`);
    g.append('line').attr('x1', labelW).attr('x2', labelW).attr('y1', headH - 3).attr('y2', headH + p.rows.length * rowH)
      .attr('stroke', C.border);
    p.rows.forEach((r, i) => {
      const active = !o.sel || (o.sel.type === p.type && o.sel.key === r.key);
      const row = g.append('g').attr('transform', `translate(0,${headH + i * rowH})`)
        .attr('opacity', active ? 1 : 0.3).style('cursor', o.onClick && !r.na ? 'pointer' : 'default');
      row.append('rect').attr('width', W).attr('height', rowH).attr('fill', 'transparent');
      row.append('text').attr('x', labelW - 8).attr('y', rowH / 2 + 4).attr('text-anchor', 'end')
        .attr('font-size', 11.5).attr('fill', r.na || r.hatch ? C.sub : C.ink).text(r.label);
      const bw = r.na ? 46 : Math.max(r.n > 0 ? 1.5 : 0, x(r.share));
      row.append('rect').attr('x', labelW).attr('y', 4).attr('width', bw).attr('height', rowH - 8)
        .attr('fill', r.na || r.hatch ? svg.hatch : TYPE[p.type].color).attr('opacity', r.muted ? 0.45 : 1);
      const t = row.append('text').attr('x', labelW + bw + 6).attr('y', rowH / 2 + 4).attr('font-size', 11);
      if (r.na) t.attr('fill', C.sub).text(r.naText || '缺测');
      else {
        t.append('tspan').attr('font-weight', 700).text(pct(r.share));
        t.append('tspan').attr('dx', 5).attr('fill', C.sub).text(r.n);
      }
      if (o.onClick && !r.na) row.on('click', () => o.onClick(p.type, r));
      bindTip(row, () => r.na ? `<b>${esc(r.label)}</b><br>${esc(r.naText)}：来源不含该类，不能视为 0`
        : `<b>${esc(r.label)}</b><br>${r.n} / ${p.denom} = ${pct(r.share)}${r.members ? `<br><span class="mute">${esc(r.members)}</span>` : ''}`);
    });
    y += headH + p.rows.length * rowH + gap;
  });
}

/* ========== 2. 区县并列横条（同轴，从 0 起） ========== */
/** o.rows: [{key,label,play,food,ps,fs,status:'ok'|'none'|'unknown'}]  o.sel  o.onClick(key) */
function districtBars(el, W, o) {
  const labelW = 74, valW = 92, rowH = 31, top = 24;
  const H = top + o.rows.length * rowH + 4;
  const svg = makeSvg(el, W, H);
  const max = d3.max(o.rows, r => Math.max(r.play, r.food)) || 1;
  const x = d3.scaleLinear([0, max], [0, W - labelW - valW]).nice();
  const ax = svg.append('g').attr('transform', `translate(${labelW},0)`);
  x.ticks(4).forEach(t => {
    ax.append('line').attr('x1', x(t)).attr('x2', x(t)).attr('y1', top - 4).attr('y2', H).attr('stroke', C.grid);
    ax.append('text').attr('x', x(t)).attr('y', top - 9).attr('text-anchor', 'middle').attr('font-size', 9.5).attr('fill', C.sub).text(t);
  });
  ax.append('text').attr('x', x.range()[1] + 6).attr('y', top - 9).attr('font-size', 9.5).attr('fill', C.sub).text('条数');
  o.rows.forEach((r, i) => {
    const active = !o.sel || o.sel === r.key;
    const g = svg.append('g').attr('transform', `translate(0,${top + i * rowH})`).attr('opacity', active ? 1 : 0.3)
      .style('cursor', r.status === 'none' ? 'default' : 'pointer');
    if (i % 2 === 0) g.append('rect').attr('width', W).attr('height', rowH).attr('fill', '#F7F4EC').attr('opacity', 0.6);
    else g.append('rect').attr('width', W).attr('height', rowH).attr('fill', 'transparent');
    g.append('text').attr('x', labelW - 8).attr('y', rowH / 2 + 4).attr('text-anchor', 'end').attr('font-size', 11.5)
      .attr('fill', r.status === 'ok' ? C.ink : C.sub).text(r.label);
    if (r.status === 'none') {
      g.append('rect').attr('x', labelW).attr('y', 7).attr('width', x.range()[1]).attr('height', rowH - 14).attr('fill', svg.hatch);
      halo(g.append('text').attr('x', labelW + 8).attr('y', rowH / 2 + 4).attr('font-size', 10.5).attr('fill', C.sub), '#EEF0EF')
        .text('两类均无记录 · 覆盖未知');
    } else {
      [['play', r.play, r.ps, 5], ['food', r.food, r.fs, 16]].forEach(([t, n, s, yy]) => {
        const bw = Math.max(n > 0 ? 1.5 : 0, x(n));
        g.append('rect').attr('x', labelW).attr('y', yy).attr('width', bw).attr('height', 10).attr('fill', TYPE[t].color);
        const tx = g.append('text').attr('x', labelW + bw + 5).attr('y', yy + 9).attr('font-size', 10);
        tx.append('tspan').attr('font-weight', 700).attr('fill', TYPE[t].color).text(n);
        tx.append('tspan').attr('dx', 4).attr('fill', C.sub).text(pct(s));
      });
      g.on('click', () => o.onClick && o.onClick(r.key));
    }
    bindTip(g, () => r.status === 'none' ? `<b>${esc(r.label)}</b><br>行政区内两类样本均无记录。<br><span class="mute">无法区分「真实为 0」与「未采集」，按覆盖未知处理</span>`
      : `<b>${esc(r.label)}</b><br>游玩 ${r.play}（占本城游玩 ${pct(r.ps)}）<br>美食 ${r.food}（占本城美食 ${pct(r.fs)}）<br><span class="mute">点击筛选地图</span>`);
  });
}

/* ========== 3. 100% 堆叠条：三城资源构成 ========== */
function stacked100(el, W, o) {
  const labelW = 100, rowH = 50, top = 8, bottom = 26, barH = 26;
  const H = top + o.rows.length * rowH + bottom;
  const svg = makeSvg(el, W, H);
  const x = d3.scaleLinear([0, 1], [labelW, W - 6]);
  [0, 0.25, 0.5, 0.75, 1].forEach(t => {
    svg.append('line').attr('x1', x(t)).attr('x2', x(t)).attr('y1', top).attr('y2', H - bottom + 4)
      .attr('stroke', t === 0.5 ? C.sub : C.grid).attr('stroke-dasharray', t === 0.5 ? '3 3' : null);
    svg.append('text').attr('x', x(t)).attr('y', H - 8).attr('text-anchor', 'middle').attr('font-size', 9.5).attr('fill', C.sub).text(pct(t, 0));
  });
  o.rows.forEach((r, i) => {
    const y = top + i * rowH + (rowH - barH) / 2, n = r.play + r.food, p = r.play / n;
    const g = svg.append('g');
    g.append('text').attr('x', 0).attr('y', y + 11).attr('font-size', 13).attr('font-weight', 700).text(r.label);
    g.append('text').attr('x', 0).attr('y', y + 25).attr('font-size', 10).attr('fill', C.sub).text(`n = ${n}`);
    const seg = [['play', 0, p, r.play], ['food', p, 1, r.food]];
    seg.forEach(([t, a, b, cnt]) => {
      g.append('rect').attr('x', x(a)).attr('y', y).attr('width', x(b) - x(a) - (t === 'play' ? 1 : 0)).attr('height', barH).attr('fill', TYPE[t].color);
      const w = x(b) - x(a);
      if (w > 70) g.append('text').attr('x', t === 'play' ? x(a) + 8 : x(b) - 8).attr('y', y + barH / 2 + 4)
        .attr('text-anchor', t === 'play' ? 'start' : 'end').attr('font-size', 11).attr('fill', '#fff')
        .text(`${TYPE[t].label} ${cnt} · ${pct(t === 'play' ? p : 1 - p)}`);
    });
    if (r.placeholder) {
      g.append('rect').attr('x', x(0)).attr('y', y).attr('width', x(1) - x(0)).attr('height', barH).attr('fill', svg.hatch).attr('opacity', 0.38);
      placeholderTag(g, 46, y + 13, svg);
    }
    bindTip(g, () => `<b>${esc(r.label)}</b><br>游玩 ${r.play} · ${pct(p)}<br>美食 ${r.food} · ${pct(1 - p)}<br><span class="mute">分母 = play + food = ${n}</span>`);
  });
}

/* ========== 4. 热力矩阵（共用色标，可多面板） ========== */
/** o.panels: [{title,type,rows:[{key,label}],cols:[{key,label,placeholder}],value:(r,c)=>({v,n,na,weak,tip})}]
 *  o.max  o.fmt(cell)  o.rotate  o.legend  o.onClick(r,c) */
function heatmapPanels(el, W, o) {
  const horiz = o.panels.length > 1 && W >= 640, gapP = 26, cellH = o.cellH || 27;
  const labelW = (d3.max(o.panels, p => d3.max(p.rows, r => r.label.length)) || 0) * 11.5 + 14;
  const colLabH = o.rotate ? 64 : 22, titleH = o.panels.some(p => p.title) ? 22 : 0, legendH = 40;
  const totalCols = d3.sum(o.panels, p => p.cols.length);
  const avail = horiz ? W - labelW * o.panels.length - gapP * (o.panels.length - 1) : W - labelW;
  const cellW = Math.min(o.maxCellW || 120, horiz ? avail / (totalCols || 1) : avail / (d3.max(o.panels, p => p.cols.length) || 1));
  const blockH = p => titleH + colLabH + p.rows.length * cellH;
  const H = (horiz ? d3.max(o.panels, blockH) : d3.sum(o.panels, p => blockH(p) + 16)) + legendH;
  const svg = makeSvg(el, W, H);
  const color = d3.scaleSequential([0, o.max], HEAT);
  let ox = 0, oy = 0;
  o.panels.forEach(p => {
    const g = svg.append('g').attr('transform', `translate(${ox},${oy})`);
    if (p.title) {
      if (p.type) g.append('path').attr('d', markPath(p.type, 6, 9, 4.5)).attr('fill', TYPE[p.type].color);
      g.append('text').attr('x', p.type ? 16 : 0).attr('y', 13).attr('font-size', 12.5).attr('font-weight', 700).text(p.title);
    }
    p.cols.forEach((c, j) => {
      const cx = labelW + j * cellW + cellW / 2, cy = titleH + colLabH - 7;
      const t = g.append('text').attr('font-size', 11).attr('fill', c.placeholder ? C.sub : C.ink).attr('font-weight', 600);
      if (o.rotate) t.attr('transform', `translate(${cx - 2},${cy}) rotate(-45)`).attr('font-weight', 400).attr('font-size', 10.5).text(c.label);
      else t.attr('x', cx).attr('y', cy).attr('text-anchor', 'middle').text(c.label);
    });
    p.rows.forEach((r, i) => {
      const y = titleH + colLabH + i * cellH;
      g.append('text').attr('x', labelW - 8).attr('y', y + cellH / 2 + 4).attr('text-anchor', 'end').attr('font-size', 11.5)
        .attr('fill', r.muted ? C.sub : C.ink).text(r.label);
      p.cols.forEach((c, j) => {
        const v = p.value(r, c), x = labelW + j * cellW;
        const cell = g.append('g').style('cursor', o.onClick ? 'pointer' : 'default');
        cell.append('rect').attr('x', x + 1).attr('y', y + 1).attr('width', cellW - 2).attr('height', cellH - 2).attr('rx', 2)
          .attr('fill', v.na ? svg.hatch : color(v.v || 0));
        if (v.weak && !v.na) cell.append('rect').attr('x', x + 1).attr('y', y + 1).attr('width', cellW - 2).attr('height', cellH - 2)
          .attr('fill', svg.hatch).attr('opacity', 0.55);
        const dark = !v.na && !v.weak && (v.v || 0) > o.max * 0.52;
        if (cellW >= 22) cell.append('text').attr('x', x + cellW / 2).attr('y', y + cellH / 2 + 4).attr('text-anchor', 'middle')
          .attr('font-size', cellW < 34 ? 9.5 : 10.5).attr('fill', dark ? '#fff' : (v.na || v.weak ? C.sub : C.ink))
          .attr('font-weight', v.na ? 400 : 600).text(o.fmt(v));
        if (o.onClick) cell.on('click', () => o.onClick(r, c));
        bindTip(cell, () => v.tip || `${esc(r.label)} × ${esc(c.label)}<br>${o.fmt(v)}`);
      });
    });
    if (horiz) ox += labelW + p.cols.length * cellW + gapP; else oy += blockH(p) + 16;
  });
  // 图例
  const lg = svg.append('g').attr('transform', `translate(${0},${H - 24})`);
  const gid = uid('grad');
  const grad = svg.defs.append('linearGradient').attr('id', gid);
  d3.range(0, 1.01, 0.1).forEach(t => grad.append('stop').attr('offset', `${t * 100}%`).attr('stop-color', HEAT(t)));
  lg.append('text').attr('x', 0).attr('y', 9).attr('font-size', 10).attr('fill', C.sub).text(o.legend || '占比');
  const lx = 60;
  lg.append('rect').attr('x', lx).attr('y', 0).attr('width', 150).attr('height', 10).attr('fill', `url(#${gid})`);
  [0, 0.5, 1].forEach(t => lg.append('text').attr('x', lx + t * 150).attr('y', 22).attr('text-anchor', 'middle')
    .attr('font-size', 9.5).attr('fill', C.sub).text(pct(o.max * t, 0)));
  const hasWeak = o.panels.some(p => p.rows.some(r =>
    p.cols.some(c => { const value = p.value(r, c); return value.weak && !value.na && value.n !== 0; })));
  const hasMissing = o.panels.some(p => p.rows.some(r => p.cols.some(c => p.value(r, c).na)));
  if (hasWeak || hasMissing) {
    lg.append('rect').attr('x', lx + 172).attr('y', 0).attr('width', 16).attr('height', 10).attr('fill', svg.hatch);
    lg.append('text').attr('x', lx + 194).attr('y', 9).attr('font-size', 10).attr('fill', C.sub).text(o.naLegend || (hasMissing ? '未采样 / 缺测' : '样本不足'));
  }
}

/* ========== 5. 三联点位图（D3 投影，各自比例尺） ========== */
function scaleBar(g, proj, x, y) {
  const c0 = proj.invert([x, y]), c1 = proj.invert([x + 100, y]);
  const mPer100 = haversine(c0, c1);
  const nice = [1, 2, 5, 10, 20, 50, 100].map(k => k * 1000).find(L => (L / mPer100) * 100 >= 36) || 100000;
  const px = (nice / mPer100) * 100;
  g.append('path').attr('d', `M${x},${y - 4}V${y}H${x + px}V${y - 4}`).attr('fill', 'none').attr('stroke', C.ink).attr('stroke-width', 1.2);
  halo(g.append('text').attr('x', x + px / 2).attr('y', y - 7).attr('text-anchor', 'middle').attr('font-size', 9.5), C.paper).text(`${nice / 1000} km`);
}
function triMaps(el, W, o) {
  const n = o.cities.length, gap = 14, pw = (W - gap * (n - 1)) / n, ph = Math.round(pw * 1.02), top = 40, bottom = 22;
  const H = top + ph + bottom;
  const svg = makeSvg(el, W, H);
  o.cities.forEach((c, i) => {
    const g = svg.append('g').attr('transform', `translate(${i * (pw + gap)},0)`);
    const pts = { play: c.byType.play.filter(hasXY), food: c.byType.food.filter(hasXY) };
    const miss = c.records.length - pts.play.length - pts.food.length;
    g.append('text').attr('y', 15).attr('font-size', 14).attr('font-weight', 700).text(c.label);
    const st = g.append('text').attr('y', 32).attr('font-size', 10.5).attr('fill', C.sub);
    st.append('tspan').attr('fill', C.play).text(`● 游玩 ${pts.play.length}`);
    st.append('tspan').attr('dx', 8).attr('fill', C.food).text(`◆ 美食 ${pts.food.length}`);
    st.append('tspan').attr('dx', 8).text(miss ? `无坐标 ${miss}` : '全部有坐标');
    if (c.placeholder) placeholderTag(g, pw - 36, 3, svg);
    const clip = uid('clip');
    svg.defs.append('clipPath').attr('id', clip).append('rect').attr('width', pw).attr('height', ph);
    const mg = g.append('g').attr('transform', `translate(0,${top})`);
    mg.append('rect').attr('width', pw).attr('height', ph).attr('fill', '#F6F3EC').attr('stroke', C.line);
    const [[s, w], [nn, e]] = c.core_bounds;
    const target = o.extent === 'core' ? { type: 'MultiPoint', coordinates: [[w, s], [e, nn]] } : c.geo;
    const proj = d3.geoMercator().fitExtent([[8, 8], [pw - 8, ph - 8]], target);
    const path = d3.geoPath(proj);
    const inner = mg.append('g').attr('clip-path', `url(#${clip})`);
    inner.selectAll('path').data(c.geo.features).join('path').attr('d', path)
      .attr('fill', C.paper).attr('stroke', C.border).attr('stroke-width', 0.7);
    const rr = o.extent === 'core' ? 2.6 : 1.9;
    TYPES.forEach(t => inner.append('g').selectAll('path').data(pts[t]).join('path')
      .attr('d', r => { const [x, y] = proj(ll(r)); return markPath(t, x, y, rr); })
      .attr('fill', TYPE[t].color).attr('fill-opacity', 0.78).attr('stroke', '#fff').attr('stroke-width', 0.4));
    if (o.extent === 'core') {
      inner.selectAll('text.d').data(c.geo.features.filter(f => {
        const [x, y] = proj(f.properties.center);
        return !(x < 96 && y > ph - 36); // 避开左下角比例尺
      })).join('text').attr('font-size', 9).attr('fill', C.sub).attr('text-anchor', 'middle')
        .attr('x', f => proj(f.properties.center)[0]).attr('y', f => proj(f.properties.center)[1])
        .call(halo, C.paper, 2.5).text(f => f.properties.name);
    }
    scaleBar(mg, proj, 10, ph - 10);
    g.append('text').attr('x', pw).attr('y', H - 6).attr('text-anchor', 'end').attr('font-size', 9).attr('fill', C.mute)
      .text(o.extent === 'core' ? '范围：主城矩形视窗' : '范围：市域行政边界');
  });
}

/* ========== 6. 区县集中曲线（洛伦兹式，降序累计） ========== */
function lorenzPanels(el, W, o) {
  const n = o.cities.length, gap = 18, pw = (W - gap * (n - 1)) / n, left = 30, top = 34, bottom = 48;
  const s = Math.min(pw - left - 6, 230), H = top + s + bottom;
  const svg = makeSvg(el, W, H);
  o.cities.forEach((c, i) => {
    const g = svg.append('g').attr('transform', `translate(${i * (pw + gap)},0)`);
    g.append('text').attr('y', 14).attr('font-size', 13).attr('font-weight', 700).text(c.label);
    g.append('text').attr('y', 28).attr('font-size', 10).attr('fill', C.sub).text(`k = ${c.k} 个有记录区县`);
    if (c.placeholder) placeholderTag(g, pw - 40, 2, svg);
    const x = d3.scaleLinear([0, 1], [left, left + s]), y = d3.scaleLinear([0, 1], [top + s, top]);
    [0, 0.5, 1].forEach(t => {
      g.append('line').attr('x1', x(t)).attr('x2', x(t)).attr('y1', y(0)).attr('y2', y(1)).attr('stroke', C.grid);
      g.append('line').attr('x1', x(0)).attr('x2', x(1)).attr('y1', y(t)).attr('y2', y(t)).attr('stroke', C.grid);
      g.append('text').attr('x', x(0) - 4).attr('y', y(t) + 3).attr('text-anchor', 'end').attr('font-size', 9).attr('fill', C.sub).text(pct(t, 0));
      g.append('text').attr('x', x(t)).attr('y', y(0) + 12).attr('text-anchor', 'middle').attr('font-size', 9).attr('fill', C.sub).text(pct(t, 0));
    });
    g.append('line').attr('x1', x(0)).attr('y1', y(0)).attr('x2', x(1)).attr('y2', y(1)).attr('stroke', C.border).attr('stroke-dasharray', '3 3');
    g.append('line').attr('x1', x(0.2)).attr('x2', x(0.2)).attr('y1', y(0)).attr('y2', y(1)).attr('stroke', C.sub).attr('stroke-dasharray', '1 2');
    TYPES.forEach(t => {
      const sh = c.series[t];
      const pts = [[0, 0]];
      let cum = 0;
      sh.forEach((v, j) => { cum += v; pts.push([(j + 1) / sh.length, cum]); });
      g.append('path').attr('d', d3.line().x(d => x(d[0])).y(d => y(d[1]))(pts)).attr('fill', 'none')
        .attr('stroke', TYPE[t].color).attr('stroke-width', 2);
      g.append('g').selectAll('path').data(pts.slice(1)).join('path').attr('d', d => markPath(t, x(d[0]), y(d[1]), 2.4)).attr('fill', TYPE[t].color);
    });
    const leg = g.append('text').attr('x', left).attr('y', H - 18).attr('font-size', 10.5);
    leg.append('tspan').attr('fill', C.play).attr('font-weight', 700).text(`游玩 G ${c.gini.play?.toFixed(2) ?? '—'}`);
    leg.append('tspan').attr('dx', 10).attr('fill', C.food).attr('font-weight', 700).text(`美食 G ${c.gini.food?.toFixed(2) ?? '—'}`);
    g.append('text').attr('x', left).attr('y', H - 4).attr('font-size', 9.5).attr('fill', C.sub)
      .text(`前 20% 区县：游玩 ${pct(c.top20.play, 0)} · 美食 ${pct(c.top20.food, 0)}`);
  });
}

/* ========== 7. 距离条带图（对数轴） ========== */
function stripDist(el, W, o) {
  const labelW = 86, rightW = 118, rowH = 62, top = 10, bottom = 30;
  const H = top + o.rows.length * rowH + bottom;
  const svg = makeSvg(el, W, H);
  const x = d3.scaleLog([20, 40000], [labelW, W - rightW]).clamp(true);
  [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000].forEach(t => {
    svg.append('line').attr('x1', x(t)).attr('x2', x(t)).attr('y1', top).attr('y2', H - bottom + 4)
      .attr('stroke', t === 1000 ? C.ink : C.grid).attr('stroke-dasharray', t === 1000 ? '3 3' : null);
    svg.append('text').attr('x', x(t)).attr('y', H - 10).attr('text-anchor', 'middle').attr('font-size', 9.5).attr('fill', t === 1000 ? C.ink : C.sub).text(fmtDist(t));
  });
  o.rows.forEach((r, i) => {
    const y0 = top + i * rowH, cy = y0 + rowH / 2;
    const g = svg.append('g');
    g.append('text').attr('x', 0).attr('y', cy - 2).attr('font-size', 13).attr('font-weight', 700).text(r.city);
    g.append('text').attr('x', 0).attr('y', cy + 13).attr('font-size', 10).attr('fill', C.sub).text(`n = ${r.d.length}`);
    if (r.placeholder) placeholderTag(g, 40, cy - 13, svg);
    const jit = j => (((j * 2654435761) % 1000) / 1000 - 0.5) * (rowH - 22);
    g.append('g').selectAll('circle').data(r.d).join('circle').attr('cx', d => x(Math.max(20, d.m))).attr('cy', (d, j) => cy + jit(j))
      .attr('r', 2.7).attr('fill', C.play).attr('fill-opacity', 0.5).attr('stroke', C.play).attr('stroke-opacity', 0.7).attr('stroke-width', 0.4)
      .call(bindTip, d => `<b>${esc(d.name)}</b><br>最近美食：${esc(d.near)}<br>${fmtDist(d.m)}`);
    const med = d3.median(r.d, d => d.m);
    g.append('line').attr('x1', x(med)).attr('x2', x(med)).attr('y1', y0 + 6).attr('y2', y0 + rowH - 6).attr('stroke', C.ink).attr('stroke-width', 2.2);
    const within = r.d.filter(d => d.m <= 1000).length / r.d.length;
    const tx = g.append('text').attr('x', W - rightW + 12).attr('y', cy - 3).attr('font-size', 11);
    tx.append('tspan').attr('fill', C.sub).text('中位 ');
    tx.append('tspan').attr('font-weight', 700).text(fmtDist(med));
    const tx2 = g.append('text').attr('x', W - rightW + 12).attr('y', cy + 13).attr('font-size', 11);
    tx2.append('tspan').attr('fill', C.sub).text('≤1 km ');
    tx2.append('tspan').attr('font-weight', 700).text(pct(within, 0));
  });
}

/* ========== 8. 力导向网络：路线站点 ========== */
function forceNet(el, W, o) {
  const H = Math.round(Math.min(W * 0.68, 470));
  const svg = makeSvg(el, W, H);
  const rad = d => 2.7 + (d.routes - 1) * 2.8;
  const nodes = o.nodes.map(d => ({ ...d }));
  const links = o.edges.map(([a, b]) => ({ source: a, target: b }));
  const sim = d3.forceSimulation(nodes)
    .force('link', d3.forceLink(links).id(d => d.id).distance(12).strength(1))
    .force('charge', d3.forceManyBody().strength(-14).distanceMax(110))
    .force('x', d3.forceX(0).strength(0.05)).force('y', d3.forceY(0).strength(0.075))
    .force('collide', d3.forceCollide(d => rad(d) + 1.6)).stop();
  for (let i = 0; i < 400; i++) sim.tick();
  const pad = 30, xs = d3.extent(nodes, d => d.x), ys = d3.extent(nodes, d => d.y);
  const k = Math.min((W - 2 * pad - 40) / (xs[1] - xs[0] || 1), (H - 2 * pad) / (ys[1] - ys[0] || 1));
  const offX = (W - (xs[1] - xs[0]) * k) / 2, offY = (H - (ys[1] - ys[0]) * k) / 2;
  nodes.forEach(d => { d.px = offX + (d.x - xs[0]) * k; d.py = offY + (d.y - ys[0]) * k; });
  const lk = svg.append('g').selectAll('line').data(links).join('line')
    .attr('x1', d => d.source.px).attr('y1', d => d.source.py).attr('x2', d => d.target.px).attr('y2', d => d.target.py)
    .attr('stroke', C.border).attr('stroke-width', 1);
  const nd = svg.append('g').selectAll('circle').data(nodes.sort((a, b) => a.routes - b.routes)).join('circle')
    .attr('cx', d => d.px).attr('cy', d => d.py).attr('r', rad)
    .attr('fill', d => (d.routes >= 2 ? C.play : C.card)).attr('stroke', d => (d.routes >= 2 ? '#fff' : C.play)).attr('stroke-width', 1.1)
    .style('cursor', 'pointer')
    .on('mouseenter', (e, d) => { tip.show(e, `<b>${esc(d.name)}</b><br>被 ${d.routes} 条路线引用 · ${esc(d.district || '')}<br><span class="mute">${esc(d.category)}</span>`); o.onHover && o.onHover(d.id); })
    .on('mousemove', e => tip.move(e))
    .on('mouseleave', () => { tip.hide(); o.onHover && o.onHover(null); })
    .on('click', (e, d) => o.onClick && o.onClick(d));
  const sharedNodes = nodes.filter(d => d.routes >= 2).map(d => ({ ...d, lx: d.px + rad(d) + 3, ly: d.py + 3.5 }))
    .sort((a, b) => a.ly - b.ly);
  for (let pass = 0; pass < 4; pass++) {
    for (let i = 0; i < sharedNodes.length; i++) {
      for (let j = i + 1; j < sharedNodes.length; j++) {
        const a = sharedNodes[i], b = sharedNodes[j];
        if (Math.abs(a.lx - b.lx) < 54 && Math.abs(b.ly - a.ly) < 12) {
          const push = (12 - (b.ly - a.ly)) / 2;
          a.ly -= push; b.ly += push;
        }
      }
    }
  }
  const lb = svg.append('g').selectAll('text').data(sharedNodes).join('text')
    .attr('x', d => d.lx).attr('y', d => d.ly)
    .attr('font-size', d => (d.routes >= 3 ? 11 : 9.5)).attr('font-weight', d => (d.routes >= 3 ? 700 : 400))
    .attr('fill', d => (d.routes >= 3 ? C.ink : C.sub)).call(halo).style('pointer-events', 'none').text(d => d.name);
  // 图例
  const lg = svg.append('g').attr('transform', `translate(4,8)`);
  lg.append('text').attr('y', 4).attr('font-size', 10).attr('fill', C.sub).text('引用路线数');
  [1, 2, 3].forEach((v, i) => {
    const cx = 10 + i * 30;
    lg.append('circle').attr('cx', cx).attr('cy', 20).attr('r', rad({ routes: v }))
      .attr('fill', v >= 2 ? C.play : C.card).attr('stroke', v >= 2 ? '#fff' : C.play);
    lg.append('text').attr('x', cx + rad({ routes: v }) + 3).attr('y', 24).attr('font-size', 10).text(v);
  });
  return {
    highlight(id) {
      const nb = new Set(id ? [id] : []);
      links.forEach(l => { if (l.source.id === id) nb.add(l.target.id); if (l.target.id === id) nb.add(l.source.id); });
      nd.attr('opacity', d => (!id || nb.has(d.id) ? 1 : 0.22));
      lb.attr('opacity', d => (!id || nb.has(d.id) ? 1 : 0.2));
      lk.attr('stroke', l => (id && (l.source.id === id || l.target.id === id) ? C.ink : C.border))
        .attr('stroke-width', l => (id && (l.source.id === id || l.target.id === id) ? 2 : 1))
        .attr('opacity', l => (!id || l.source.id === id || l.target.id === id ? 1 : 0.25));
    },
  };
}

/* ========== 9. 站点 × 路线矩阵（UpSet 式） ========== */
function stopRouteMatrix(el, W, o) {
  const stops = o.stops, sset = new Set(stops.map(s => s.id));
  const rowIdx = new Map(stops.map((s, i) => [s.id, i]));
  const cols = o.routes.filter(r => r.stops.some(s => sset.has(s)))
    .map(r => ({ ...r, hit: [...new Set(r.stops.filter(s => sset.has(s)))].map(s => rowIdx.get(s)).sort((a, b) => a - b) }))
    .sort((a, b) => a.hit[0] - b.hit[0] || b.hit.length - a.hit.length);
  const labelW = 92, rightW = 36, top = 96;
  const cell = Math.max(11, Math.min(22, (W - labelW - rightW) / cols.length));
  const H = top + stops.length * cell + 8;
  const svg = makeSvg(el, W, H);
  const cx = j => labelW + j * cell + cell / 2, cy = i => top + i * cell + cell / 2;
  const rowsG = svg.append('g');
  stops.forEach((s, i) => {
    const g = rowsG.append('g').attr('class', 'row').datum(s).style('cursor', 'pointer');
    g.append('rect').attr('x', 0).attr('y', top + i * cell).attr('width', W).attr('height', cell).attr('fill', i % 2 ? 'transparent' : '#F7F4EC');
    g.append('text').attr('x', labelW - 8).attr('y', cy(i) + 4).attr('text-anchor', 'end').attr('font-size', 11)
      .attr('font-weight', s.routes >= 3 ? 700 : 400).text(s.name);
    g.append('text').attr('x', W - rightW + 8).attr('y', cy(i) + 4).attr('font-size', 11).attr('fill', C.play).attr('font-weight', 700).text(`×${s.routes}`);
    g.on('mouseenter', e => { tip.show(e, `<b>${esc(s.name)}</b><br>被 ${s.routes} 条路线共享`); o.onHoverStop && o.onHoverStop(s.id); })
      .on('mousemove', e => tip.move(e)).on('mouseleave', () => { tip.hide(); o.onHoverStop && o.onHoverStop(null); })
      .on('click', () => o.onClickStop && o.onClickStop(s));
  });
  const colG = svg.append('g');
  cols.forEach((c, j) => {
    const g = colG.append('g').attr('class', 'col').datum(c).style('cursor', 'pointer');
    g.append('rect').attr('x', labelW + j * cell).attr('y', top - 92).attr('width', cell).attr('height', H - top + 92).attr('fill', 'transparent');
    g.append('rect').attr('x', cx(j) - 3.5).attr('y', top - 11).attr('width', 7).attr('height', 7)
      .attr('fill', c.type === '徒步' ? C.ink : C.card).attr('stroke', C.ink);
    g.append('text').attr('transform', `translate(${cx(j) + 3},${top - 16}) rotate(-55)`).attr('font-size', 9.5).attr('fill', C.sub)
      .text(c.name.length > 8 ? c.name.slice(0, 8) + '…' : c.name);
    stops.forEach((s, i) => g.append('circle').attr('cx', cx(j)).attr('cy', cy(i)).attr('r', 1.6).attr('fill', C.grid));
    if (c.hit.length > 1) g.append('line').attr('x1', cx(j)).attr('x2', cx(j)).attr('y1', cy(c.hit[0])).attr('y2', cy(c.hit[c.hit.length - 1]))
      .attr('stroke', C.play).attr('stroke-width', 2);
    c.hit.forEach(i => g.append('circle').attr('cx', cx(j)).attr('cy', cy(i)).attr('r', Math.min(5, cell * 0.28)).attr('fill', C.play));
    g.on('mouseenter', e => { tip.show(e, `<b>${esc(c.name)}</b><br>${c.type} · ${esc(c.region)} · ${c.stops.length} 站`); o.onHoverRoute && o.onHoverRoute(c.id); })
      .on('mousemove', e => tip.move(e)).on('mouseleave', () => { tip.hide(); o.onHoverRoute && o.onHoverRoute(null); });
  });
  const lg = svg.append('g').attr('transform', 'translate(0,10)');
  lg.append('rect').attr('width', 8).attr('height', 8).attr('fill', C.ink).attr('stroke', C.ink);
  lg.append('text').attr('x', 13).attr('y', 8).attr('font-size', 10).text('徒步路线');
  lg.append('rect').attr('y', 16).attr('width', 8).attr('height', 8).attr('fill', C.card).attr('stroke', C.ink);
  lg.append('text').attr('x', 13).attr('y', 24).attr('font-size', 10).text('逛玩路线');
  return {
    highlight(id) {
      rowsG.selectAll('g.row').attr('opacity', d => (!id || d.id === id ? 1 : 0.35));
      colG.selectAll('g.col').attr('opacity', d => (!id || d.stops.includes(id) ? 1 : 0.18));
    },
  };
}

/* ========== 10. 树图：原始品类 ========== */
function treemapChart(el, W, o) {
  const H = Math.round(Math.min(W * 0.6, 420));
  const svg = makeSvg(el, W, H);
  const root = d3.hierarchy({ name: 'root', children: o.groups }).sum(d => d.value || 0).sort((a, b) => b.value - a.value);
  d3.treemap().size([W, H]).paddingTop(d => (d.depth === 1 ? 19 : 0)).paddingInner(2).paddingOuter(d => (d.depth === 1 ? 1 : 0)).round(true)(root);
  const total = root.value;
  root.children.forEach(gp => {
    const g = svg.append('g');
    const gw = gp.x1 - gp.x0;
    g.append('rect').attr('x', gp.x0).attr('y', gp.y0).attr('width', gw).attr('height', gp.y1 - gp.y0).attr('fill', 'none');
    if (gw > 56) {
      const cid = uid('tgp');
      svg.defs.append('clipPath').attr('id', cid).append('rect').attr('x', gp.x0).attr('y', gp.y0).attr('width', gw - 2).attr('height', 18);
      const t = g.append('text').attr('clip-path', `url(#${cid})`).attr('x', gp.x0 + 3).attr('y', gp.y0 + 13).attr('font-size', 11).attr('font-weight', 700);
      t.append('tspan').text(gp.data.name);
      if (gw > 105) t.append('tspan').attr('dx', 5).attr('font-weight', 400).attr('fill', C.sub).text(`${gp.value} · ${pct(gp.value / total)}`);
    }
  });
  const leaves = svg.append('g').selectAll('g').data(root.leaves()).join('g').style('cursor', 'pointer');
  leaves.append('rect').attr('x', d => d.x0).attr('y', d => d.y0).attr('width', d => d.x1 - d.x0).attr('height', d => d.y1 - d.y0)
    .attr('fill', d => (d.parent.data.hatch ? svg.hatch : d.parent.data.color))
    .attr('opacity', d => (!o.sel || o.sel === d.data.name ? 1 : 0.3));
  leaves.each(function (d) {
    const w = d.x1 - d.x0, h = d.y1 - d.y0, g = d3.select(this);
    const fg = d.parent.data.light ? C.ink : '#fff';
    if (w > 34 && h > 18) {
      const cid = uid('tlv');
      svg.defs.append('clipPath').attr('id', cid).append('rect').attr('x', d.x0 + 2).attr('y', d.y0 + 1).attr('width', Math.max(0, w - 4)).attr('height', Math.max(0, h - 2));
      const tg = g.append('g').attr('clip-path', `url(#${cid})`);
      const fs = w > 84 ? 11.5 : (w > 56 ? 10.5 : 9.5);
      const raw = d.data.name;
      const lbl = (w < raw.length * fs + 8 && raw.includes('与')) ? raw.split('与')[0] : raw;
      tg.append('text').attr('x', d.x0 + 5).attr('y', d.y0 + 14).attr('font-size', fs).attr('font-weight', 700).attr('fill', fg).text(lbl);
      if (w > 54 && h > 32) tg.append('text').attr('x', d.x0 + 5).attr('y', d.y0 + 28).attr('font-size', 9.5).attr('fill', fg).attr('opacity', 0.9).text(`${d.value} · ${pct(d.value / total)}`);
    }
  });
  leaves.on('click', (e, d) => o.onClick && o.onClick(d.data.name));
  bindTip(leaves, d => `<b>${esc(d.data.name)}</b>（${esc(d.parent.data.name)}）<br>${d.value} 家 · 占美食样本 ${pct(d.value / total)}<br><span class="mute">点击在地图上筛选</span>`);
}

/* ========== 11. 堆叠横条：文旅点周边门店 ========== */
function bufferBars(el, W, o) {
  const labelW = 112, valW = 40, rowH = 22, top = 46;
  const H = top + o.rows.length * rowH + 6;
  const svg = makeSvg(el, W, H);
  const max = d3.max([...o.rows.map(r => r.total), o.ref || 0]) || 1;
  const x = d3.scaleLinear([0, max], [labelW, W - valW]).nice();
  x.ticks(5).forEach(t => {
    svg.append('line').attr('x1', x(t)).attr('x2', x(t)).attr('y1', top - 6).attr('y2', H).attr('stroke', C.grid);
    svg.append('text').attr('x', x(t)).attr('y', top - 10).attr('text-anchor', 'middle').attr('font-size', 9.5).attr('fill', C.sub).text(t);
  });
  let lx = 0;
  o.cats.forEach(cat => {
    svg.append('rect').attr('x', lx).attr('y', 2).attr('width', 10).attr('height', 10).attr('fill', FOOD_SHADES[cat]);
    svg.append('text').attr('x', lx + 14).attr('y', 11).attr('font-size', 10).text(cat.replace('门店', ''));
    lx += 14 + cat.replace('门店', '').length * 10 + 14;
  });
  o.rows.forEach((r, i) => {
    const y = top + i * rowH;
    const g = svg.append('g').style('cursor', 'pointer').attr('opacity', !o.sel || o.sel === r.id ? 1 : 0.35);
    g.append('rect').attr('width', W).attr('y', y).attr('height', rowH).attr('fill', 'transparent');
    g.append('text').attr('x', labelW - 8).attr('y', y + rowH / 2 + 4).attr('text-anchor', 'end').attr('font-size', 11)
      .attr('fill', r.complete ? C.ink : C.sub).text(r.name.length > 9 ? r.name.slice(0, 9) + '…' : r.name);
    if (!r.complete) {
      g.append('rect').attr('x', x(0)).attr('y', y + 4).attr('width', 60).attr('height', rowH - 8).attr('fill', svg.hatch);
      g.append('text').attr('x', x(0) + 66).attr('y', y + rowH / 2 + 4).attr('font-size', 10).attr('fill', C.sub).text('1 km 圈超出覆盖 · 不统计');
    } else {
      let acc = 0;
      o.cats.forEach(cat => {
        const v = r.parts[cat] || 0;
        if (v) g.append('rect').attr('x', x(acc)).attr('y', y + 4).attr('width', x(acc + v) - x(acc) - 0.5).attr('height', rowH - 8).attr('fill', FOOD_SHADES[cat]);
        acc += v;
      });
      g.append('text').attr('x', x(acc) + 5).attr('y', y + rowH / 2 + 4).attr('font-size', 10.5).attr('font-weight', 700).text(r.total);
    }
    g.on('click', () => o.onClick && o.onClick(r));
    bindTip(g, () => `<b>${esc(r.name)}</b><br>${r.complete ? `1 km 内门店 ${r.total} 家<br>${o.cats.map(c => `${c.replace('门店', '')} ${r.parts[c] || 0}`).join(' · ')}` : '1 km 缓冲区未完整落在共同覆盖内'}`);
  });
  if (o.ref != null) {
    svg.append('line').attr('x1', x(o.ref)).attr('x2', x(o.ref)).attr('y1', top - 4).attr('y2', H).attr('stroke', C.ink).attr('stroke-dasharray', '4 3').attr('stroke-width', 1.4);
    halo(svg.append('text').attr('x', x(o.ref) + 4).attr('y', top + 8).attr('font-size', 10).attr('fill', C.ink)).text(`其他游玩点中位 ${o.ref}`);
  }
}
