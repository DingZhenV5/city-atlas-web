/* 三城文旅图册 · 公共工具：配色、数据预处理、SVG、提示框、卡片与导出 */
const C = {
  paper: '#FCFAF5', card: '#FFFDF9', ink: '#172B35', sub: '#50616A', mute: '#8A979C',
  play: '#286493', food: '#C65D2F', both: '#674D82',
  grid: '#DDE4E5', border: '#AEBEC0', na: '#E5E8E7', line: '#E7E2D7',
};
const FONT = '"Noto Sans SC","Source Han Sans SC","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif';
const NS = 'http://www.w3.org/2000/svg';
const TYPES = ['play', 'food'];
const TYPE = { play: { label: '游玩', color: C.play }, food: { label: '美食', color: C.food } };
const FOOD_SHADES = { '正餐门店': '#A44A22', '小吃门店': '#C65D2F', '饮品甜品门店': '#DC8E62', '其他餐饮门店': '#E8BC9C' };
const HEAT = t => d3.interpolateLab('#F4F0E7', '#1E3A48')(t);

/* ---------------- 数据预处理 ---------------- */
const A = window.ATLAS;
A.byKey = {};
const hasXY = r => r.longitude != null && r.latitude != null;
A.cities.forEach(c => {
  A.byKey[c.key] = c;
  c.chapter = { hangzhou: 3, nanjing: 4, xuzhou: 5 }[c.key];
  c.byType = {
    play: c.records.filter(r => r.resource_type === 'play'),
    food: c.records.filter(r => r.resource_type === 'food'),
  };
  c.districtNames = c.geo.features.map(f => f.properties.name);
  // 分类缺口：来源本身不含的统一大类显示为「未采样」，而不是 0
  c.catGaps = { play: [], food: c.key === 'hangzhou' ? ['饮品甜品门店', '其他餐饮门店'] : [] };
  c.label = c.placeholder ? `${c.city}（占位）` : c.city;
  c.extras = c.extras || {};
});
const catsOf = t => (t === 'play' ? A.play_cats : A.food_cats);

/* ---------------- 格式与计算 ---------------- */
const pct = (v, d = 1) => (v == null || isNaN(v) ? '—' : (v * 100).toFixed(d) + '%');
const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
function haversine(a, b) {
  const R = 6371008.8, k = Math.PI / 180;
  const dLat = (b[1] - a[1]) * k, dLng = (b[0] - a[0]) * k;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * k) * Math.cos(b[1] * k) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
const fmtDist = m => (m < 1000 ? Math.round(m) + ' m' : (m / 1000).toFixed(m < 10000 ? 1 : 0) + ' km');
function gini(values) {
  const n = values.length, mean = d3.mean(values);
  if (!n || !mean) return null;
  let s = 0;
  for (const a of values) for (const b of values) s += Math.abs(a - b);
  return s / (2 * n * n * mean);
}
const ll = r => [r.longitude, r.latitude];

/* ---------------- SVG ---------------- */
let _uid = 0;
const uid = p => `${p}${++_uid}`;
function makeSvg(container, w, h) {
  const svg = d3.select(container).append('svg')
    .attr('xmlns', NS).attr('viewBox', `0 0 ${w} ${h}`).attr('width', '100%')
    .attr('font-family', FONT).attr('font-size', 11).attr('fill', C.ink)
    .style('display', 'block').style('overflow', 'visible');
  const defs = svg.append('defs');
  const id = uid('hatch');
  const p = defs.append('pattern').attr('id', id).attr('patternUnits', 'userSpaceOnUse')
    .attr('width', 6).attr('height', 6).attr('patternTransform', 'rotate(45)');
  p.append('rect').attr('width', 6).attr('height', 6).attr('fill', C.na);
  p.append('line').attr('x1', 1).attr('y1', 0).attr('x2', 1).attr('y2', 6).attr('stroke', C.border).attr('stroke-width', 1.4);
  svg.hatch = `url(#${id})`;
  svg.defs = defs;
  return svg;
}
/** 游玩 = 圆，美食 = 菱形（与地图一致，黑白打印可分） */
function markPath(type, x, y, r) {
  if (type === 'play') return `M${x - r},${y}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0Z`;
  const s = r * 1.25;
  return `M${x},${y - s}L${x + s},${y}L${x},${y + s}L${x - s},${y}Z`;
}
function halo(sel, color = C.card, w = 3) {
  return sel.attr('stroke', color).attr('stroke-width', w).attr('stroke-linejoin', 'round').attr('paint-order', 'stroke');
}
function placeholderTag(g, x, y, svg) {
  const t = g.append('g').attr('transform', `translate(${x},${y})`);
  t.append('rect').attr('width', 34).attr('height', 15).attr('rx', 3).attr('fill', svg.hatch).attr('stroke', C.border);
  t.append('text').attr('x', 17).attr('y', 11).attr('text-anchor', 'middle').attr('font-size', 9.5).attr('fill', C.ink).text('占位');
}

/* ---------------- 提示框 ---------------- */
const tip = {
  el: null,
  show(evt, html) { const e = this.el || (this.el = document.getElementById('tip')); e.innerHTML = html; e.style.opacity = 1; this.move(evt); },
  move(evt) {
    const e = this.el; if (!e) return;
    const pad = 14, r = e.getBoundingClientRect();
    let x = evt.clientX + pad, y = evt.clientY + pad;
    if (x + r.width > innerWidth - 8) x = evt.clientX - r.width - pad;
    if (y + r.height > innerHeight - 8) y = evt.clientY - r.height - pad;
    e.style.transform = `translate(${x}px,${y}px)`;
  },
  hide() { if (this.el) this.el.style.opacity = 0; },
};
function bindTip(sel, html) {
  return sel.on('mouseenter.tip', (e, d) => tip.show(e, html(d))).on('mousemove.tip', e => tip.move(e)).on('mouseleave.tip', () => tip.hide());
}

/* ---------------- 图卡 ---------------- */
const CARDS = new Set();
/**
 * cfg.render(el, width, card) → { kicker, title, sub, caption, file }
 * 标题写成可核对的结论；caption 写数据版本、分母、范围与缺失处理。
 */
function chartCard(fig, cfg) {
  fig.classList.add('card', 'chart-card');
  fig.innerHTML = `<div class="card-head"><div class="card-titles"><div class="kicker"></div><h3></h3><p class="sub"></p></div>
    <div class="card-tools">${cfg.controls || ''}<button class="ex" data-ex="svg" title="导出 SVG（含标题与题注）">SVG</button><button class="ex" data-ex="png" title="导出 PNG：160 mm 通栏 · 300 dpi">PNG</button></div></div>
    <div class="chart"></div><figcaption></figcaption>`;
  const card = { fig, cfg, chart: fig.querySelector('.chart'), meta: {} };
  card.render = () => {
    if (!fig.offsetParent) return; // 隐藏视图不渲染
    card.chart.innerHTML = '';
    const w = Math.max(300, Math.round(card.chart.clientWidth || 600));
    const meta = cfg.render(card.chart, w, card) || {};
    card.meta = meta;
    fig.querySelector('.kicker').textContent = meta.kicker || '';
    fig.querySelector('h3').textContent = meta.title || '';
    fig.querySelector('.sub').textContent = meta.sub || '';
    fig.querySelector('figcaption').innerHTML = meta.caption || '';
  };
  fig.querySelectorAll('.ex').forEach(b => (b.onclick = () => exportCard(card, b.dataset.ex)));
  if (cfg.onControls) cfg.onControls(fig, card);
  CARDS.add(card);
  return card;
}
function segBind(root, sel, onPick) {
  const seg = typeof sel === 'string' ? root.querySelector(sel) : sel;
  seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.classList.contains('on')));
  seg.querySelectorAll('button').forEach(b => (b.onclick = () => {
    seg.querySelectorAll('button').forEach(x => {
      x.classList.toggle('on', x === b);
      x.setAttribute('aria-pressed', x === b);
    });
    onPick(b.dataset.v);
  }));
}
function segSet(sel, v) {
  document.querySelectorAll(`${sel} button`).forEach(b => {
    b.classList.toggle('on', b.dataset.v === v);
    b.setAttribute('aria-pressed', b.dataset.v === v);
  });
}

/* ---------------- 导出：SVG / 300 dpi PNG（160 mm ≈ 1890 px） ---------------- */
function wrapText(str, perLine) {
  const out = [];
  for (const para of str.split('\n')) for (let i = 0; i < para.length; i += perLine) out.push(para.slice(i, i + perLine));
  return out;
}
function exportCard(card, fmt) {
  const src = card.chart.querySelector('svg');
  if (!src) return;
  const vb = src.viewBox.baseVal, W = vb.width, H = vb.height, pad = 22, m = card.meta;
  const cap = (m.caption || '').replace(/<[^>]+>/g, '');
  const lines = wrapText(cap, Math.floor(W / 10.2));
  const titleLines = wrapText(m.title || '', Math.floor(W / 17.5));
  const headH = 18 + titleLines.length * 24 + (m.sub ? 18 : 0) + 12;
  const TW = W + pad * 2, TH = pad + headH + H + 16 + lines.length * 15 + pad;
  const out = d3.create('svg').attr('xmlns', NS).attr('width', TW).attr('height', TH)
    .attr('viewBox', `0 0 ${TW} ${TH}`).attr('font-family', FONT);
  out.append('rect').attr('width', TW).attr('height', TH).attr('fill', C.paper);
  let y = pad + 10;
  out.append('text').attr('x', pad).attr('y', y).attr('font-size', 10.5).attr('fill', C.sub).text(m.kicker || '');
  titleLines.forEach(t => { y += 24; out.append('text').attr('x', pad).attr('y', y).attr('font-size', 17).attr('font-weight', 700).attr('fill', C.ink).text(t); });
  if (m.sub) { y += 18; out.append('text').attr('x', pad).attr('y', y).attr('font-size', 11).attr('fill', C.sub).text(m.sub); }
  const clone = src.cloneNode(true);
  clone.setAttribute('x', pad); clone.setAttribute('y', pad + headH);
  clone.setAttribute('width', W); clone.setAttribute('height', H); clone.removeAttribute('style');
  out.node().appendChild(clone);
  let cy = pad + headH + H + 20;
  out.append('line').attr('x1', pad).attr('x2', TW - pad).attr('y1', cy - 12).attr('y2', cy - 12).attr('stroke', C.line);
  lines.forEach(l => { out.append('text').attr('x', pad).attr('y', cy).attr('font-size', 9.5).attr('fill', C.sub).text(l); cy += 15; });
  const str = '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(out.node());
  const name = (m.file || m.kicker || 'figure').replace(/[\\/:*?"<>|\s·]+/g, '_');
  if (fmt === 'svg') return download(new Blob([str], { type: 'image/svg+xml;charset=utf-8' }), name + '.svg');
  const img = new Image();
  img.onload = () => {
    const target = 1890, s = target / TW, cv = document.createElement('canvas');
    cv.width = target; cv.height = Math.round(TH * s);
    const ctx = cv.getContext('2d');
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.drawImage(img, 0, 0, cv.width, cv.height);
    cv.toBlob(b => download(b, name + '.png'), 'image/png');
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(str);
}
function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
}
