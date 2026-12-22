/* 三城文旅图册 · 主控逻辑（合二为一版：含杭州 136 店逐店复核细类与完整交接对账） */
(() => {
  const S = {
    view: 'hangzhou',
    city: A.byKey.hangzhou,
    layer: 'base',       // base | topic
    types: { play: true, food: true },
    extent: 'core',      // core | all
    basemap: 'amap',     // amap | none
    catMode: 'standard', // standard | original | subcat
    query: '',
    filter: { district: null, cat: null, spot: null }, // cat: {type,key,mode}
    cmpExtent: 'core',
  };

  // “逐店复核细类（11）”及其复核日期只适用于杭州交接数据。
  // 南京的少量 food_subcategory 字段不代表同一套逐店复核口径。
  const hasSubcat = c => c.key === 'hangzhou' && c.byType.food.some(r => r.food_subcategory);

  /* ---------------- 地图初始化 ---------------- */
  const map = L.map('map', { zoomControl: true, preferCanvas: true, attributionControl: true });
  L.control.scale({ imperial: false, metric: true, position: 'bottomright' }).addTo(map);
  const amapTile = L.tileLayer('https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}', {
    subdomains: '1234', maxZoom: 18, attribution: '底图：高德（GCJ-02）｜边界：DataV',
  }).addTo(map);

  const gDist = L.layerGroup().addTo(map);
  const gTopic = L.layerGroup().addTo(map);
  const gPts = L.layerGroup().addTo(map);
  const gLbl = L.layerGroup().addTo(map);

  let cityCards = [];
  let cmpCards = [];

  function setBasemap(v) {
    S.basemap = v;
    segSet('#seg-base', v);
    if (v === 'amap') { if (!map.hasLayer(amapTile)) amapTile.addTo(map); }
    else { if (map.hasLayer(amapTile)) map.removeLayer(amapTile); }
    drawMap();
  }

  function fitExtent(extent) {
    S.extent = extent;
    segSet('#seg-extent', extent);
    const c = S.city;
    if (extent === 'core') {
      map.fitBounds(c.core_bounds, { padding: [18, 18] });
    } else {
      const b = L.geoJSON(c.geo).getBounds();
      if (b.isValid()) map.fitBounds(b, { padding: [16, 16] });
    }
  }

  /* ---------------- 过滤逻辑 ---------------- */
  function recordCatVal(r, mode) {
    if (mode === 'subcat' && r.resource_type === 'food') return r.food_subcategory || '__null__';
    if (mode === 'original') return r.original_category || '__null__';
    return r.standard_category || '__null__';
  }

  function matchRecord(r) {
    if (!S.types[r.resource_type]) return false;
    if (S.query && ![r.name, r.district, r.original_category, r.standard_category, r.food_subcategory]
      .some(value => String(value || '').toLocaleLowerCase().includes(S.query))) return false;
    if (S.filter.district) {
      if (S.filter.district === '__unknown__') { if (r.district != null) return false; }
      else if (r.district !== S.filter.district) return false;
    }
    if (S.filter.cat) {
      const fc = S.filter.cat;
      if (r.resource_type !== fc.type) return false;
      if (recordCatVal(r, fc.mode) !== fc.key) return false;
    }
    return true;
  }

  function renderChips() {
    const el = document.getElementById('chips');
    const items = [];
    if (S.filter.district) {
      const lbl = S.filter.district === '__unknown__' ? '区县未知' : S.filter.district;
      items.push(`<button type="button" class="chip" data-clear="district" aria-label="清除区县筛选">区县：${esc(lbl)} ×</button>`);
    }
    if (S.filter.cat) {
      const lbl = S.filter.cat.key === '__null__' ? '待核验 / 未分类' : S.filter.cat.key;
      items.push(`<button type="button" class="chip" data-clear="cat" aria-label="清除类别筛选">${TYPE[S.filter.cat.type].label}·${esc(lbl)} ×</button>`);
    }
    if (S.filter.spot) {
      items.push(`<button type="button" class="chip" data-clear="spot" aria-label="清除焦点">焦点：${esc(S.filter.spot.name)} ×</button>`);
    }
    if (items.length > 1) items.push('<button type="button" class="chip" data-clear="all">清除全部</button>');
    el.innerHTML = items.join('');
    el.querySelectorAll('.chip').forEach(ch => {
      ch.onclick = () => {
        const k = ch.dataset.clear;
        if (k === 'all') S.filter = { district: null, cat: null, spot: null };
        else S.filter[k] = null;
        refreshCityViews();
      };
    });
  }

  /* ---------------- 地图渲染 ---------------- */
  function popupHtml(r, c) {
    const ex = c.extras[r.id] || {};
    const tLabel = TYPE[r.resource_type].label;
    const tags = [
      `<span class="t-${r.resource_type}">${tLabel}</span>`,
      r.standard_category ? `<span>${esc(r.standard_category)}</span>` : '<span>待核验</span>',
      r.food_subcategory ? `<span class="badge-sub">细类：${esc(r.food_subcategory)}</span>` : '',
      r.original_category ? `<span>原：${esc(r.original_category)}</span>` : '',
      r.district ? `<span>${esc(r.district)}</span>` : '<span>区县未知</span>',
      ...(ex.tags || []).slice(0, 3).map(t => `<span>${esc(t)}</span>`),
    ].filter(Boolean).join('');
    const srcs = (r.source || []).map(s => s.url
      ? `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`
      : `<li>${esc(s.label)}</li>`).join('');
    return `<div class="pop">
      <h4>${esc(r.name)}</h4>
      <div class="tags">${tags}</div>
      ${ex.desc ? `<p class="desc">${esc(ex.desc)}</p>` : ''}
      ${ex.note ? `<p class="meta">复核说明：${esc(ex.note)}</p>` : ''}
      ${r.quality_status ? `<p class="meta">补检标记：${esc(r.quality_status)}${r.quality_reason ? `；${esc(r.quality_reason)}` : ''}</p>` : ''}
      <div class="meta">ID：${esc(r.id)} · 核验：${esc(r.checked_at || '未知')}${r.food_subcategory_checked_at ? ` · 细类复核：${esc(r.food_subcategory_checked_at)}` : ''}</div>
      ${srcs ? `<ul>${srcs}</ul>` : ''}
    </div>`;
  }

  function makeIcon(type, cls = '', sz = 10) {
    return L.divIcon({
      className: `mk mk-${type} ${cls}`,
      html: '<i></i>',
      iconSize: [sz, sz],
      iconAnchor: [sz / 2, sz / 2],
    });
  }

  function drawMap() {
    const c = S.city;
    gDist.clearLayers(); gTopic.clearLayers(); gPts.clearLayers(); gLbl.clearLayers();

    L.geoJSON(c.geo, {
      style: f => {
        const name = f.properties.name;
        const on = S.filter.district === name;
        return {
          color: on ? C.ink : C.border,
          weight: on ? 2.1 : 1,
          fillColor: on ? C.play : C.paper,
          fillOpacity: on ? 0.1 : (S.basemap === 'none' ? 0.55 : 0.08),
        };
      },
      onEachFeature: (f, layer) => {
        const name = f.properties.name;
        layer.on('click', () => {
          S.filter.district = S.filter.district === name ? null : name;
          refreshCityViews();
        });
        if (f.properties.center) {
          const [lng, lat] = f.properties.center;
          L.marker([lat, lng], {
            interactive: false,
            icon: L.divIcon({ className: 'dlabel', html: `<span>${esc(name)}</span>`, iconSize: [0, 0] }),
          }).addTo(gLbl);
        }
      },
    }).addTo(gDist);

    const legend = document.getElementById('map-legend');
    const hasFilter = !!(S.filter.district || S.filter.cat || S.query);
    const search = document.getElementById('map-query');
    const searchStatus = document.getElementById('map-search-status');
    search.disabled = S.layer === 'topic';
    search.placeholder = S.layer === 'topic' ? '切换到资源分布后搜索' : '搜索地点、区县或类别';
    searchStatus.textContent = '';

    if (S.layer === 'topic' && c.key === 'hangzhou' && c.routes) {
      drawHangzhouRoutesOnMap(c, legend);
      return;
    }

    if (S.layer === 'topic' && c.key === 'xuzhou') {
      drawXuzhouBuffersOnMap(c, legend);
      return;
    }

    const pts = c.records.filter(hasXY);
    const shown = { play: 0, food: 0 };
    pts.forEach(r => {
      if (!S.types[r.resource_type]) return;
      const ok = matchRecord(r);
      if (ok) shown[r.resource_type]++;
      const dim = hasFilter && !ok;
      const m = L.marker([r.latitude, r.longitude], {
        icon: makeIcon(r.resource_type, dim ? 'dim' : '', 10),
        zIndexOffset: dim ? 0 : (r.resource_type === 'food' ? 20 : 40),
      });
      const subLbl = r.food_subcategory ? ` · ${r.food_subcategory}` : '';
      m.bindTooltip(`<b>${esc(r.name)}</b><br><span class="mute">${TYPE[r.resource_type].label} · ${esc(r.original_category || '未分类')}${esc(subLbl)} · ${esc(r.district || '区县未知')}</span>`, { className: 'ltip', direction: 'top', offset: [0, -6] });
      m.bindPopup(() => popupHtml(r, c), { maxWidth: 310 });
      m.addTo(gPts);
    });

    const miss = c.records.length - pts.length;
    if (S.query) searchStatus.textContent = `匹配 ${shown.play + shown.food} 个地点`;
    legend.innerHTML = `
      <div class="row"><span class="dot"></span><span>游玩（已填写坐标 ${shown.play} / ${c.byType.play.filter(hasXY).length}）</span></div>
      <div class="row"><span class="dia"></span><span>美食（已填写坐标 ${shown.food} / ${c.byType.food.filter(hasXY).length}）</span></div>
      <div class="muted">坐标系：${esc(c.coordinate_system)} · ${miss ? `无坐标记录 ${miss} 条（仅计入类别/区县）` : '全部记录均填写坐标（位置准确性见数据说明）'}</div>
    `;
  }

  function drawHangzhouRoutesOnMap(c, legend) {
    const rt = c.routes;
    const focus = S.filter.spot ? S.filter.spot.id : null;
    rt.routes.forEach(r => {
      const hit = !focus || r.stops.includes(focus);
      const latlngs = r.path.map(([lng, lat]) => [lat, lng]);
      const line = L.polyline(latlngs, {
        color: hit ? (r.type === '徒步' ? '#58717D' : '#8A9FA8') : '#C8D0D2',
        weight: focus && hit ? 2.8 : 1.5,
        opacity: focus ? (hit ? 0.9 : 0.18) : 0.65,
        dashArray: r.type === '逛玩' ? '5 4' : null,
      });
      line.bindTooltip(`<b>${esc(r.name)}</b><br><span class="mute">${r.type} · ${esc(r.region)} · ${r.stops.length} 站</span>`, { className: 'ltip', sticky: true });
      line.addTo(gTopic);
    });

    rt.nodes.slice().reverse().forEach(n => {
      const shared = n.routes >= 2;
      const sz = shared ? (8 + n.routes * 3.5) : 7;
      const isFocus = focus === n.id;
      const m = L.marker([n.lat, n.lng], {
        icon: makeIcon('play', shared ? (isFocus ? 'big' : '') : 'gray', sz),
        zIndexOffset: shared ? 100 + n.routes * 20 : 10,
      });
      m.bindTooltip(`<b>${esc(n.name)}</b><br>被 <b>${n.routes}</b> 条路线引用 · ${esc(n.district || '')}<br><span class="mute">${esc(n.category)}</span>`, { className: 'ltip', direction: 'top', offset: [0, -6] });
      m.on('click', () => {
        S.filter.spot = S.filter.spot && S.filter.spot.id === n.id ? null : n;
        refreshCityViews();
      });
      m.addTo(gPts);
      if (n.routes >= 3 || isFocus) {
        const up = n.name === '河坊街' ? ' up' : (n.name === '胡庆余堂' ? ' down' : '');
        L.marker([n.lat, n.lng], {
          interactive: false,
          icon: L.divIcon({ className: 'nlabel' + up, html: `<span>${esc(n.name)} ×${n.routes}</span>`, iconSize: [0, 0] }),
          zIndexOffset: 200,
        }).addTo(gLbl);
      }
    });

    legend.innerHTML = `
      <div class="row"><span class="ln"></span><span>徒步路线（28 条）</span><span class="ln dash" style="margin-left:8px"></span><span>逛玩路线（14 条）</span></div>
      <div class="row"><span class="dot" style="width:12px;height:12px"></span><span>共享站点（≥2 条路线，共 14 处）</span></div>
      <div class="row"><span class="dot" style="background:#B9C3C5"></span><span>单线站点（108 处）</span></div>
      <div class="muted">路线线形为概览线（overview_only）；点击节点高亮关联路线</div>
    `;
  }

  function computeXuzhouBuffers(c) {
    const foods = c.byType.food.filter(hasXY);
    const featured = c.byType.play.filter(r => hasXY(r) && c.extras[r.id]?.featured);
    const others = c.byType.play.filter(r => hasXY(r) && !c.extras[r.id]?.featured);
    // 仅计算已收录样本，不将视窗矩形当作实际采集覆盖边界。
    const inComplete = () => true;
    const countAround = r => {
      const parts = {};
      let total = 0;
      const nearby = [];
      foods.forEach(f => {
        if (haversine(ll(r), ll(f)) <= 1000) {
          total++;
          const k = f.standard_category || '其他餐饮门店';
          parts[k] = (parts[k] || 0) + 1;
          nearby.push(f);
        }
      });
      return { id: r.id, name: r.name, rec: r, complete: inComplete(r), total, parts, nearby };
    };
    const rows = featured.map(countAround).sort((a, b) => (b.complete - a.complete) || (b.total - a.total));
    const otherCounts = others.filter(inComplete).map(r => countAround(r).total);
    const ref = otherCounts.length ? Math.round(d3.median(otherCounts)) : null;
    return { rows, ref };
  }

  function drawXuzhouBuffersOnMap(c, legend) {
    const { rows } = computeXuzhouBuffers(c);
    const focus = S.filter.spot ? S.filter.spot.id : null;
    const nearSet = new Set();
    rows.forEach(r => {
      if (!focus || focus === r.id) r.nearby.forEach(f => nearSet.add(f.id));
    });

    rows.forEach(r => {
      const on = !focus || focus === r.id;
      L.circle([r.rec.latitude, r.rec.longitude], {
        radius: 1000,
        color: r.complete ? C.play : C.mute,
        weight: focus === r.id ? 2 : 1.2,
        dashArray: r.complete ? '4 4' : '2 4',
        fillColor: C.play,
        fillOpacity: on ? (r.complete ? 0.08 : 0.03) : 0.01,
      }).addTo(gTopic);
    });

    c.byType.food.filter(hasXY).forEach(f => {
      const hit = nearSet.has(f.id);
      const m = L.marker([f.latitude, f.longitude], {
        icon: makeIcon('food', hit ? '' : 'dim', hit ? 10 : 8),
        zIndexOffset: hit ? 50 : 5,
      });
      m.bindTooltip(`<b>${esc(f.name)}</b><br><span class="mute">${esc(f.original_category)} · ${esc(f.district || '未知')}</span>`, { className: 'ltip', direction: 'top' });
      m.addTo(gPts);
    });

    rows.forEach(r => {
      const on = !focus || focus === r.id;
      const m = L.marker([r.rec.latitude, r.rec.longitude], {
        icon: makeIcon('play', on ? 'big' : 'dim', 12),
        zIndexOffset: 120,
      });
      m.bindTooltip(`<b>${esc(r.name)}</b><br>1 km 内已收录美食样本 <b>${r.total}</b> 家`, { className: 'ltip', direction: 'top' });
      m.on('click', () => {
        S.filter.spot = S.filter.spot && S.filter.spot.id === r.id ? null : { id: r.id, name: r.name };
        refreshCityViews();
      });
      m.addTo(gPts);
    });

    legend.innerHTML = `
      <div class="row"><span class="dot" style="width:11px;height:11px"></span><span>徐州专题地点（${rows.length} 处）</span></div>
      <div class="row"><span class="ring"></span><span>1 km 直线缓冲圈</span></div>
      <div class="row"><span class="dia"></span><span>圈内美食门店（高亮显示）</span></div>
      <div class="muted">仅表示已收录样本；采集覆盖未知。各缓冲圈可能重叠。</div>
    `;
  }

  /* ---------------- 城市视图（第 3–5 章） ---------------- */
  function setupCityView(key) {
    S.city = A.byKey[key];
    S.filter = { district: null, cat: null, spot: null };
    S.layer = 'base';
    S.types = { play: true, food: true };
    S.query = '';
    document.getElementById('map-query').value = '';
    if (S.catMode === 'subcat' && !hasSubcat(S.city)) S.catMode = 'standard';
    segSet('#seg-layer', 'base');

    const c = S.city;
    document.getElementById('city-chapter').textContent = `第 ${c.chapter} 章 · ${c.city}专题（负责人 ${c.owner}）`;
    document.getElementById('city-name').textContent = c.city;
    document.getElementById('city-scope').textContent = c.study_scope;

    const ph = document.getElementById('ph-banner');
    if (c.placeholder) {
      ph.hidden = false;
      ph.innerHTML = `<b>占位数据</b>当前展示的是按区县边界随机生成的演示样本，仅用于对版与交互验证，不代表${c.city}真实分布。待负责人 ${c.owner} 交付 <code>${c.key}_poi.json</code> 后替换。`;
    } else if (c.review_status === 'pending') {
      ph.hidden = false;
      ph.innerHTML = `<b>数据质量说明</b>${esc(c.review_note || '数据中的部分记录仍待复核。')} ${esc(c.source_note || '')}`;
    } else {
      ph.hidden = true;
    }

    const nP = c.byType.play.length, nF = c.byType.food.length, nT = nP + nF;
    const covD = new Set(c.records.map(r => r.district).filter(Boolean)).size;
    const missXY = c.records.filter(r => !hasXY(r)).length;
    const subCnt = hasSubcat(c) ? new Set(c.byType.food.map(r => r.food_subcategory).filter(Boolean)).size : 0;
    document.getElementById('kpis').innerHTML = `
      <div class="kpi ${c.placeholder ? 'ph' : ''}"><div class="v">${nT}</div><div class="l">主表总样本</div></div>
      <div class="kpi play"><div class="v">${nP}<small>${pct(nP / nT, 0)}</small></div><div class="l">游玩地点</div></div>
      <div class="kpi food"><div class="v">${nF}<small>${pct(nF / nT, 0)}</small></div><div class="l">美食门店${subCnt ? ` · ${subCnt} 细类` : ''}</div></div>
      <div class="kpi"><div class="v">${covD}<small>/ ${c.districtNames.length}</small></div><div class="l">有记录区县</div></div>
      ${missXY ? `<div class="kpi"><div class="v">${missXY}</div><div class="l">无坐标记录</div></div>` : ''}
    `;

    const tg = document.getElementById('type-toggles');
    tg.innerHTML = TYPES.map(t => `<button type="button" class="toggle" data-t="${t}" aria-pressed="true"><span class="${t === 'play' ? 'dot' : 'dia'}"></span>${TYPE[t].label} <span class="n">${c.byType[t].length}</span></button>`).join('');
    tg.querySelectorAll('.toggle').forEach(el => {
      el.onclick = () => {
        const t = el.dataset.t;
        S.types[t] = !S.types[t];
        el.classList.toggle('off', !S.types[t]);
        el.setAttribute('aria-pressed', S.types[t]);
        drawMap();
      };
    });

    cityCards.forEach(cd => CARDS.delete(cd));
    cityCards = [];

    // 图卡 1：类别结构（杭州支持第 3 档：美食复核细类）
    const catControls = `<div class="seg mini" id="seg-cat">
      <button data-v="standard" class="${S.catMode === 'standard' ? 'on' : ''}">统一大类</button>
      <button data-v="original" class="${S.catMode === 'original' ? 'on' : ''}">原始类别</button>
      ${hasSubcat(c) ? `<button data-v="subcat" class="${S.catMode === 'subcat' ? 'on' : ''}">美食复核细类(11)</button>` : ''}
    </div>`;

    const catCard = chartCard(document.getElementById('card-cat'), {
      controls: catControls,
      onControls: (fig, card) => {
        segBind(fig, '#seg-cat', v => {
          S.catMode = v;
          S.filter.cat = null;
          card.render();
          drawMap();
          renderChips();
        });
      },
      render: (el, W) => {
        const mode = S.catMode;
        const panels = TYPES.map(t => {
          const recs = c.byType[t];
          const denom = recs.length;
          let rows = [];
          let titleSuffix = mode === 'standard' ? '统一大类' : '原始细类';

          if (mode === 'subcat' && t === 'food' && hasSubcat(c)) {
            titleSuffix = '2026-11-29 逐店复核细分类';
            const cnt = d3.rollups(recs, v => v.length, r => r.food_subcategory || '__null__').sort((a, b) => b[1] - a[1]);
            rows = cnt.map(([k, n]) => ({
              key: k, label: k === '__null__' ? '待核实' : k, n, share: n / denom, hatch: k === '__null__',
            }));
          } else if (mode === 'standard' || (mode === 'subcat' && t === 'play')) {
            titleSuffix = '统一大类';
            const cnt = d3.rollup(recs, v => v.length, r => r.standard_category || '__null__');
            rows = catsOf(t)
              .filter(k => cnt.has(k))
              .map(k => ({ key: k, label: k, n: cnt.get(k), share: cnt.get(k) / denom }))
              .sort((a, b) => b.n - a.n);
            const un = cnt.get('__null__') || 0;
            if (un > 0) rows.push({ key: '__null__', label: '待核验', n: un, share: un / denom, hatch: true });
          } else {
            const cnt = d3.rollups(recs, v => v.length, r => r.original_category || '__null__').sort((a, b) => b[1] - a[1]);
            const top = cnt.slice(0, 10);
            const rest = cnt.slice(10);
            rows = top.map(([k, n]) => ({
              key: k, label: k === '__null__' ? '未分类' : k, n, share: n / denom, hatch: k === '__null__',
            }));
            if (rest.length) {
              const rn = d3.sum(rest, d => d[1]);
              rows.push({
                key: '__other_orig__', label: `其余 ${rest.length} 类`, n: rn, share: rn / denom, muted: true,
                members: rest.slice(0, 8).map(d => `${d[0]}(${d[1]})`).join('、') + (rest.length > 8 ? ' 等' : ''),
              });
            }
          }
          return { type: t, title: `${TYPE[t].label}（${titleSuffix}）`, denom, rows, effMode: (mode === 'subcat' && t === 'play') ? 'standard' : mode };
        });

        const topP = panels[0].rows.find(r => !r.na);
        const topF = panels[1].rows.find(r => !r.na);
        barPanels(el, W, {
          panels,
          sel: S.filter.cat,
          onClick: (type, row) => {
            if (row.key === '__other_orig__') return;
            const effMode = (mode === 'subcat' && type === 'play') ? 'standard' : mode;
            const cur = S.filter.cat;
            S.filter.cat = (cur && cur.type === type && cur.key === row.key && cur.mode === effMode)
              ? null : { type, key: row.key, mode: effMode };
            refreshCityViews();
          },
        });
        return {
          kicker: `图 ${c.chapter}.2 · 类别结构`,
          title: topP && topF
            ? `${c.city}游玩以${topP.label}为主（${pct(topP.share)}），美食中${topF.label}占 ${pct(topF.share)}`
            : `${c.city}游玩与美食类别构成`,
          sub: '点击任意横条在左侧地图高亮对应点位；杭州可切换「美食复核细类(11)」查看逐店复核结果。',
          caption: `<b>口径</b>：${c.label}主表（游玩 n = ${c.byType.play.length}，美食 n = ${c.byType.food.length}），比例 = 类别条数 ÷ 本城该资源类型样本量。${c.key === 'hangzhou' ? '杭州原分类仅正餐(83)/小吃(52)，经 2026-11-29 逐店复核拆分为 11 个细分类。' : ''} `,
          file: `fig_${c.chapter}_2_${c.key}_category_${mode}`,
        };
      },
    });
    cityCards.push(catCard);

    // 图卡 2：区县对照
    const distFig = document.getElementById('card-dist');
    const distCard = c.key === 'hangzhou' ? hangzhouDistrictCard(distFig, c) : chartCard(distFig, {
      render: (el, W) => {
        const pCnt = d3.rollup(c.byType.play, v => v.length, r => r.district || '__unknown__');
        const fCnt = d3.rollup(c.byType.food, v => v.length, r => r.district || '__unknown__');
        const nP = c.byType.play.length, nF = c.byType.food.length;
        const rows = c.districtNames.map(d => {
          const p = pCnt.get(d) || 0, f = fCnt.get(d) || 0;
          return { key: d, label: d, play: p, food: f, ps: p / nP, fs: f / nF, status: p + f === 0 ? 'none' : 'ok' };
        }).filter(row => row.play + row.food > 0)
          .sort((a, b) => (b.play + b.food) - (a.play + a.food));
        const unkP = pCnt.get('__unknown__') || 0, unkF = fCnt.get('__unknown__') || 0;
        if (unkP + unkF > 0) {
          rows.push({ key: '__unknown__', label: '区县未知', play: unkP, food: unkF, ps: unkP / nP, fs: unkF / nF, status: 'unknown' });
        }
        const top = rows[0];
        districtBars(el, W, {
          rows,
          sel: S.filter.district,
          onClick: k => { S.filter.district = S.filter.district === k ? null : k; refreshCityViews(); },
        });
        return {
          kicker: `图 ${c.chapter}.3 · 区域分布`,
          title: `${top.label}样本量居首（游玩 ${top.play}、美食 ${top.food}）`,
          sub: '按总样本量降序；每行依次显示游玩（蓝）与美食（橙）条数及占本城该类比例。点击行联动地图。',
          caption: `<b>口径</b>：仅展示有记录的区县。${unkP + unkF ? `区县未知共 ${unkP + unkF} 条单列。` : '各条记录均填写了区县；归属与核验情况见数据说明。'}`,
          file: `fig_${c.chapter}_3_${c.key}_district`,
        };
      },
    });
    cityCards.push(distCard);

    setupTopicSection(c);
    document.getElementById('hangzhou-analysis').hidden = c.key !== 'hangzhou';

    setTimeout(() => {
      map.invalidateSize();
      fitExtent('core');
      refreshCityViews();
    }, 0);
  }

  function hangzhouDistrictCard(fig, city) {
    const svg = 'hangzhou_figures/analysis/district-share-gap.svg?v=paper';
    fig.classList.add('card');
    fig.innerHTML = `
      <div class="card-head">
        <div class="card-titles">
          <div class="kicker">图 3.3 · 区县份额差</div>
          <h3>西湖区偏游玩，钱塘区偏美食</h3>
        </div>
        <div class="card-tools">
          <a class="ex" href="${svg}" download aria-label="下载区县份额差 SVG">SVG</a>
          <a class="ex" href="hangzhou_figures/analysis/district-share-gap.png?v=paper" download aria-label="下载区县份额差 PNG">PNG</a>
        </div>
      </div>
      <div class="district-share-controls">
        <label for="district-share-filter">地图筛选</label>
        <select id="district-share-filter">
          <option value="">全部区县</option>
          ${city.districtNames.map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('')}
        </select>
        <a href="${svg}" target="_blank" rel="noopener">放大图表</a>
      </div>
      <img class="district-share-image" src="${svg}" width="2172" height="1114" alt="杭州区县分界图和零线条形图。西湖区游玩份额高 14.8 个百分点，钱塘区美食份额高 6.6 个百分点，建德市无收录样本。">
      <figcaption>各区县游玩份额减去美食份额，分母分别是全市收录的 122 个游玩点和 135 家美食门店。蓝色表示游玩份额较高，橙色表示美食份额较高，斜纹表示无收录样本。</figcaption>`;
    const filter = fig.querySelector('select');
    filter.addEventListener('change', () => {
      S.filter.district = filter.value || null;
      refreshCityViews();
    });
    return { render() { filter.value = S.filter.district || ''; } };
  }

  function setupTopicSection(c) {
    const titleEl = document.getElementById('topic-title');
    const descEl = document.getElementById('topic-desc');
    const grid = document.getElementById('topic-grid');
    grid.innerHTML = '';


    if (c.key === 'hangzhou') {
      titleEl.textContent = '杭州美食细类';
      descEl.textContent = '查看 135 家门店的细类构成，点击树图或热力图可定位对应门店。路线站点网络仍可在地图中查看。';
      grid.innerHTML = '<figure id="topic-c"></figure><figure id="topic-d"></figure>';

      const foods = c.byType.food;
      cityCards.push(chartCard(document.getElementById('topic-c'), {
        render: (el, W) => {
          const byStd = d3.group(foods, r => r.standard_category || '待核验');
          const groups = [...byStd.entries()].map(([std, arr]) => {
            const bySub = d3.rollups(arr, v => v.length, r => r.food_subcategory || '待核实');
            return {
              name: std,
              color: FOOD_SHADES[std] || C.na,
              hatch: std === '待核验',
              light: false,
              children: bySub.map(([k, v]) => ({ name: k, value: v })),
            };
          });
          treemapChart(el, W, {
            groups,
            sel: S.filter.cat && S.filter.cat.mode === 'subcat' ? S.filter.cat.key : null,
            onClick: sub => {
              S.layer = 'base'; segSet('#seg-layer', 'base');
              S.catMode = 'subcat';
              const cur = S.filter.cat;
              S.filter.cat = cur && cur.key === sub && cur.mode === 'subcat' ? null : { type: 'food', key: sub, mode: 'subcat' };
              refreshCityViews();
            },
          });
          return {
            kicker: '图 3.4 · 杭州美食逐店复核细类树图',
            title: '面食与米粉（26）、早点与小吃（19）、家常与土菜（19）居前三',
            sub: '按正餐门店（83）/ 小吃门店（52）分组，内部拆分为 11 个复核细类；点击色块在地图上筛选。',
            caption: '<b>口径</b>：杭州主表美食 n = 135，2026-11-29 结合店名、榜单推荐菜与门店 POI 逐店复核（详见第 2 章表 2.4）。',
            file: 'fig_3_4_hangzhou_food_subcat_treemap',
          };
        },
      }));

      // 图 3.5：杭州区县 × 美食复核细类热力图
      cityCards.push(chartCard(document.getElementById('topic-d'), {
        render: (el, W) => {
          const topSub = d3.rollups(foods, v => v.length, r => r.food_subcategory || '待核实')
            .sort((a, b) => b[1] - a[1]).slice(0, 9);
          const dists = d3.rollups(foods, v => v.length, r => r.district)
            .sort((a, b) => b[1] - a[1]).map(d => d[0]);
          const byDS = d3.rollup(foods, v => v.length, r => r.district, r => r.food_subcategory || '待核实');
          const subTotals = new Map(topSub);
          let maxShare = 0;
          dists.forEach(d => topSub.forEach(([s, tot]) => {
            const n = byDS.get(d)?.get(s) || 0;
            if (tot > 0) maxShare = Math.max(maxShare, n / tot);
          }));
          heatmapPanels(el, W, {
            max: Math.max(0.35, maxShare),
            rotate: true,
            cellH: 22,
            legend: '占全市同细类比例',
            naLegend: '该细类总样本 < 5 家',
            fmt: v => (v.n ? `${v.n}` : '·'),
            panels: [{
              rows: dists.map(d => ({ key: d, label: d })),
              cols: topSub.map(([s]) => ({ key: s, label: s })),
              value: (r, col) => {
                const n = byDS.get(r.key)?.get(col.key) || 0;
                const tot = subTotals.get(col.key) || 1;
                const sh = n / tot;
                return {
                  v: sh, n, weak: tot < 5,
                  tip: `<b>${esc(r.label)} × ${esc(col.label)}</b><br>${n} 家（占该细类 ${pct(sh)}，全市共 ${tot} 家）`,
                };
              },
            }],
            onClick: (r, col) => {
              S.layer = 'base'; segSet('#seg-layer', 'base');
              S.filter.district = r.key;
              S.catMode = 'subcat';
              S.filter.cat = { type: 'food', key: col.key, mode: 'subcat' };
              refreshCityViews();
            },
          });
          return {
            kicker: '图 3.5 · 杭州区县 × 美食复核细类热力图',
            title: '上城、西湖、拱墅聚集主要面馆、早点与家常土菜样本',
            sub: '格内数字为门店数，色深为该区占该细类全市样本的比例；点击格子同时筛选区县与美食细类。',
            caption: '<b>口径</b>：展示杭州 12 个区县 × 前 9 个美食复核细类（素食 2 家、烘焙与甜品 2 家因样本过小略去）。',
            file: 'fig_3_5_hangzhou_food_subcat_heatmap',
          };
        },
      }));
    } else if (c.key === 'nanjing') {
      titleEl.textContent = '南京哪类美食集中在哪些片区？';
      descEl.textContent = '先用原始美食品类树图观察结构，再用「区县 × 原始品类」热力图检查高占比品类的空间集中度；样本量不足 5 家的细类以灰斜纹弱化，避免误读。';
      grid.innerHTML = '<figure id="topic-a"></figure><figure id="topic-b"></figure>';

      const foods = c.byType.food;
      cityCards.push(chartCard(document.getElementById('topic-a'), {
        render: (el, W) => {
          const byStd = d3.group(foods, r => r.standard_category || '待核验');
          const groups = [...byStd.entries()].map(([std, arr]) => {
            const byOrig = d3.rollups(arr, v => v.length, r => r.original_category || '未分类');
            return {
              name: std,
              color: FOOD_SHADES[std] || C.na,
              hatch: std === '待核验',
              light: std === '其他餐饮门店' || std === '待核验',
              children: byOrig.map(([k, v]) => ({ name: k, value: v })),
            };
          });
          treemapChart(el, W, {
            groups,
            sel: S.filter.cat && S.filter.cat.mode === 'original' && S.filter.cat.type === 'food' ? S.filter.cat.key : null,
            onClick: orig => {
              const cur = S.filter.cat;
              S.catMode = 'original';
              S.filter.cat = cur && cur.key === orig && cur.mode === 'original' ? null : { type: 'food', key: orig, mode: 'original' };
              refreshCityViews();
            },
          });
          return {
            kicker: '图 4.4 · 南京原始美食品类树图',
            title: '南京美食样本的原始类别结构',
            sub: '按统一大类分组，面积对应门店数；点击色块在地图上筛选该品类。',
            caption: `<b>口径</b>：${c.label}美食样本 n = ${foods.length}；待核验类用灰斜纹标出。`,
            file: 'fig_4_4_nanjing_food_treemap',
          };
        },
      }));

      cityCards.push(chartCard(document.getElementById('topic-b'), {
        render: (el, W) => {
          const topOrig = d3.rollups(foods, v => v.length, r => r.original_category || '未分类')
            .sort((a, b) => b[1] - a[1]).slice(0, 8);
          const dists = d3.rollups(foods.filter(r => r.district), v => v.length, r => r.district)
            .sort((a, b) => b[1] - a[1]).slice(0, 8).map(d => d[0]);
          const byDO = d3.rollup(foods, v => v.length, r => r.district, r => r.original_category || '未分类');
          const origTotals = new Map(topOrig);
          let maxShare = 0;
          dists.forEach(d => topOrig.forEach(([o, tot]) => {
            const n = (byDO.get(d)?.get(o)) || 0;
            if (tot > 0) maxShare = Math.max(maxShare, n / tot);
          }));
          heatmapPanels(el, W, {
            max: Math.max(0.4, maxShare),
            rotate: true,
            cellH: 25,
            legend: '品类区内占比',
            naLegend: '该品类总样本 < 5 家（弱化显示）',
            fmt: v => (v.n ? `${v.n}` : '·'),
            panels: [{
              rows: dists.map(d => ({ key: d, label: d })),
              cols: topOrig.map(([o]) => ({ key: o, label: o })),
              value: (r, col) => {
                const n = byDO.get(r.key)?.get(col.key) || 0;
                const tot = origTotals.get(col.key) || 1;
                const sh = n / tot;
                return {
                  v: sh, n, weak: tot < 5,
                  tip: `<b>${esc(r.label)} × ${esc(col.label)}</b><br>${n} 家（占该品类 ${pct(sh)}，该品类共 ${tot} 家）`,
                };
              },
            }],
            onClick: (r, col) => {
              S.filter.district = r.key;
              S.catMode = 'original';
              S.filter.cat = { type: 'food', key: col.key, mode: 'original' };
              refreshCityViews();
            },
          });
          return {
            kicker: '图 4.5 · 区县 × 原始美食品类热力图',
            title: '南京各区县与美食品类的样本分布',
            sub: '格内数字为门店计数，底色深浅为该区占该品类的比例；点击格子同时筛选区县与品类。',
            caption: `<b>口径</b>：取门店数前 8 的区县与前 8 的原始美食品类；分母为各原始品类样本量。`,
            file: 'fig_4_5_nanjing_food_heatmap',
          };
        },
      }));
    } else {
      titleEl.textContent = '特色文旅点周边 1 km 有什么美食？';
      descEl.textContent = '按交接材料选择文旅点，叠加 1 km 直线缓冲圈，统计圈内已收录美食门店。采集覆盖未知，结果不代表门店总量。';
      grid.innerHTML = '<figure id="topic-a"></figure><figure id="topic-b"></figure>';

      const { rows, ref } = computeXuzhouBuffers(c);
      cityCards.push(chartCard(document.getElementById('topic-a'), {
        render: (el, W) => {
          bufferBars(el, W, {
            rows, ref, cats: A.food_cats,
            sel: S.filter.spot ? S.filter.spot.id : null,
            onClick: r => {
              S.layer = 'topic'; segSet('#seg-layer', 'topic');
              S.filter.spot = S.filter.spot && S.filter.spot.id === r.id ? null : { id: r.id, name: r.name };
              refreshCityViews();
              map.flyTo([r.rec.latitude, r.rec.longitude], 14, { duration: 0.6 });
            },
          });
          const valid = rows.filter(r => r.complete);
          const med = valid.length ? Math.round(d3.median(valid, r => r.total)) : 0;
          return {
            kicker: '图 5.4 · 文旅点 1 km 周边美食门店统计',
            title: `${valid.length} 处专题点周边 1 km 的已收录门店数`,
            sub: '按门店总数降序；虚线为其余游玩点的中位参考；点击任意行在地图聚焦该点 1 km 圈。',
            caption: `<b>口径</b>：${c.label}已收录样本，按球面大圆（Haversine）计算近似直线距离；不同圆可重叠，实际采集覆盖未知。`,
            file: 'fig_5_4_xuzhou_buffer_bars',
          };
        },
      }));

      cityCards.push(chartCard(document.getElementById('topic-b'), {
        render: (el, W) => {
          const foods = c.byType.food;
          const dists = d3.rollups(foods.filter(r => r.district), v => v.length, r => r.district)
            .sort((a, b) => b[1] - a[1]).slice(0, 7).map(d => d[0]);
          const byDC = d3.rollup(foods, v => v.length, r => r.district, r => r.standard_category || '其他餐饮门店');
          const dTot = d3.rollup(foods, v => v.length, r => r.district);
          heatmapPanels(el, W, {
            max: 0.7,
            cellH: 26,
            legend: '区内美食占比',
            fmt: v => (v.n ? `${v.n} (${pct(v.v, 0)})` : '0'),
            panels: [{
              rows: dists.map(d => ({ key: d, label: d })),
              cols: A.food_cats.filter(cat => foods.some(r => r.standard_category === cat))
                .map(cat => ({ key: cat, label: cat.replace('门店', '') })),
              value: (r, col) => {
                const n = byDC.get(r.key)?.get(col.key) || 0;
                const tot = dTot.get(r.key) || 1;
                return { v: n / tot, n, tip: `<b>${esc(r.label)} · ${esc(col.key)}</b><br>${n} / ${tot} = ${pct(n / tot)}` };
              },
            }],
            onClick: r => { S.filter.district = r.key; refreshCityViews(); },
          });
          return {
            kicker: '图 5.5 · 区县美食品类对照（备选口径）',
            title: '徐州各区县美食样本的类别构成',
            sub: '当 1 km 共同覆盖条件不足时，可用区县级品类对照作为稳健补充。',
            caption: `<b>口径</b>：取美食样本前 7 的区县，色深为本区内该餐饮大类占比。`,
            file: 'fig_5_5_xuzhou_district_food',
          };
        },
      }));
    }
  }

  function refreshCityViews() {
    renderChips();
    drawMap();
    cityCards.forEach(cd => cd.render());
  }

  /* ---------------- 第 6 章 横向比较 ---------------- */
  function initCompareView() {
    // Keep the original city handoffs independent from the revised comparison.
    const cities=window.ATLAS.cities.map(c=>{
      const records=window.COMPARE_POI[c.key];
      const byType=Object.fromEntries(TYPES.map(t=>[t,records.filter(r=>r.resource_type===t)]));
      return {...c,records,byType};
    });
    const A={cities,byKey:Object.fromEntries(cities.map(c=>[c.key,c]))};
    const phCities = A.cities.filter(c => c.placeholder).map(c => c.city);
    const sources = {
      hangzhou: '杭州地图、文旅名录与餐饮榜单',
      nanjing: '金陵四景核验表，携程、高德、大众点评等',
      xuzhou: '徐州交接主表，文旅名录与餐饮榜单等',
    };
    document.getElementById('card-src').innerHTML = `
      <table class="tbl">
        <thead><tr><th>城市</th><th>来源与选点范围</th><th class="n">游玩</th><th class="n">美食</th><th class="n">合计</th><th class="n">有记录区县数</th></tr></thead>
        <tbody>${A.cities.map(c => `<tr><td><b>${esc(c.city)}</b></td>
          <td>${esc(sources[c.key])}</td><td class="n">${c.byType.play.length}</td><td class="n">${c.byType.food.length}</td>
          <td class="n">${c.records.length}</td><td class="n">${new Set(c.records.map(r => r.district).filter(Boolean)).size}</td></tr>`).join('')}</tbody>
      </table>
      <p class="note">三城样本来源和选点范围不同。共 1,005 个点位，采用 GCJ-02 坐标。南京 7 家街区参考门店仅参与构成和分布统计。徐州按十区县市交接表统计。<a href="data/comparison.csv" download>下载三城明细 CSV</a></p>`;

    cmpCards.push(chartCard(document.getElementById('card-comp'), {
      render: (el, W) => {
        const rows = A.cities.map(c => ({ label: c.city, play: c.byType.play.length, food: c.byType.food.length, placeholder: c.placeholder }));
        stacked100(el, Math.max(W, 575), { rows });
        const hz = rows[0];
        return {
          kicker: '图 6.1 · 资源构成',
          title: '已收录样本中的游玩与美食构成',
          sub: '100% 堆叠条，虚线标出 50%。',
          caption: `<b>口径</b>：分母为各城游玩与美食样本总数（${rows.map(r => `${esc(r.label)} ${r.play + r.food}`).join('，')}）。`,
          file: 'fig_6_1_composition',
        };
      },
    }));

    cmpCards.push(chartCard(document.getElementById('card-matrix'), {
      render: (el, W) => {
        const cols = A.cities.map(c => ({ key: c.key, label: c.city, placeholder: c.placeholder }));
        const buildPanel = (type, title) => {
          const cats = [...catsOf(type),"未分类"].filter(k =>
            A.cities.some(c => c.byType[type].some(r => r.standard_category === k)));
          const hasNull = A.cities.some(c => c.byType[type].some(r => !r.standard_category));
          const rows = cats.map(k => ({ key: k, label: k }));
          if (hasNull) rows.push({ key: '__null__', label: '待核验', muted: true });
          return {
            title, type, rows, cols,
            value: (r, col) => {
              const c = A.byKey[col.key];
              const recs = c.byType[type];
              if (c.key === 'hangzhou' && type === 'food' && ['饮品甜品门店', '其他餐饮门店'].includes(r.key)) {
                return {na: true, n: null, tip: '杭州原榜单未按此分类采样，不能推断真实数量。'};
              }
              const n = recs.filter(x => (x.standard_category || '__null__') === r.key).length;
              const v = recs.length ? n / recs.length : 0;
              return { v, n, tip: `<b>${c.label} · ${r.label}</b><br>${n} / ${recs.length} = ${pct(v)}` };
            },
          };
        };
        heatmapPanels(el, Math.max(W, 575), {
          max: 0.65,
          cellH: 26,
          legend: '同色标占比',
          fmt: v => v.na ? '未采样' : pct(v.v, 0),
          panels: [buildPanel('play', '游玩'), buildPanel('food', '美食')],
        });
        return {
          kicker: '图 6.2 · 类别结构热力矩阵',
          title: '各城已收录样本的统一类别构成',
          sub: '游玩与美食两面板共用同一百分比色标；各城市的来源和覆盖范围不同。',
          caption: `<b>口径</b>：各格为该类别占本城同类资源的比例；0 表示该样本中未见记录，不表示实际资源为零，斜纹为未采样。${phCities.length ? `${phCities.join('、')}为占位样本。` : '各城来源与采集范围不同。'}`,
          file: 'fig_6_2_category_matrix',
        };
      },
    }));

    cmpCards.push(chartCard(document.getElementById('card-tri'), {
      controls: `<div class="seg mini" id="seg-tri"><button data-v="core" class="on">主城视窗</button><button data-v="all">市域全境</button></div>`,
      onControls: (fig, card) => {
        segBind(fig, '#seg-tri', v => { S.cmpExtent = v; card.render(); });
      },
      render: (el, W) => {
        triMaps(el, Math.max(W, 575), { cities: A.cities.map(c => ({...c, label:c.city})), extent: S.cmpExtent });
        return {
          kicker: '图 6.3 · 样本总体分布',
          title: '游玩与美食样本的点位分布',
          sub: `顺序：${A.cities.map(c => c.city).join('、')}；游玩蓝圆、美食橙菱形，各图独立比例尺。`,
          caption: `<b>口径</b>：仅绘制填写了 GCJ-02 坐标的记录，各面板标出坐标数量；南京部分点位可能存在偏差，不作为导航依据；边界来源 DataV。`,
          file: 'fig_6_3_tri_maps',
        };
      },
    }));

    cmpCards.push(chartCard(document.getElementById('card-lorenz'), {
      render: (el, W) => {
        const data = A.cities.map(c => {
          const activeD = c.districtNames.filter(d => c.records.some(r => r.district === d));
          const series = {}, g = {}, top20 = {};
          const k20 = Math.max(1, Math.ceil(0.2 * activeD.length));
          TYPES.forEach(t => {
            const cnt = d3.rollup(c.byType[t], v => v.length, r => r.district);
            const arr = activeD.map(d => cnt.get(d) || 0).sort((a, b) => b - a);
            const tot = d3.sum(arr) || 1;
            series[t] = arr.map(v => v / tot);
            g[t] = gini(arr);
            top20[t] = d3.sum(arr.slice(0, k20)) / tot;
          });
          return { label: c.city, placeholder: c.placeholder, k: activeD.length, series, gini: g, top20 };
        });
        lorenzPanels(el, Math.max(W, 575), { cities: data });
        const hz = data[0];
        return {
          kicker: '图 6.4 补充 · 区县累计曲线',
          title: `杭州游玩与美食的区县集中度（基尼系数 ${hz.gini.play.toFixed(2)} vs ${hz.gini.food.toFixed(2)}）`,
          sub: '横轴为按样本量降序累计的区县比例，纵轴为累计样本占比；曲线越凸向左上越集中。',
          caption: `<b>方法说明</b>：仅计入有记录区县，反映收录样本在这些区县内的分配；城市覆盖与选点不同，结果不能解释为真实资源集中度或跨城排名。`,
          file: 'fig_6_4_concentration',
        };
      },
    }));

    cmpCards.push(chartCard(document.getElementById('card-near'), {
      render: (el, W) => {
        const rows = A.cities.map(c => {
          const plays = c.byType.play.filter(hasXY);
          const foods = c.byType.food.filter(r=>hasXY(r) && r.distance_ok!==false);
          const d = plays.map(p => {
            let best = Infinity, near = '';
            for (const f of foods) {
              const dist = haversine(ll(p), ll(f));
              if (dist < best) { best = dist; near = f.name; }
            }
            return { name: p.name, m: best, near };
          });
          return { city: c.city, placeholder: c.placeholder, d };
        });
        stripDist(el, Math.max(W, 575), { rows });
        const hz = rows[0];
        const hzMed = d3.median(hz.d, d => d.m);
        const hz1k = hz.d.filter(d => d.m <= 1000).length / hz.d.length;
        return {
          kicker: '图 6.5 补充 · 游玩点到门店的距离',
          title: `杭州游玩点到最近美食样本的中位距离为 ${fmtDist(hzMed)}（${pct(hz1k, 0)} 在 1 km 内）`,
          sub: '每个蓝点为一个游玩地点，横轴为到本城最近一家美食样本的直线距离（对数刻度），竖黑线为中位数。',
          caption: `<b>口径</b>：仅计算收录样本间的近邻距离；南京部分坐标可能存在偏差。覆盖不明和选点差异会影响距离，不能推断真实门店配套或城市间可达性。`,
          file: 'fig_6_5_nearest_food',
        };
      },
    }));

    // The report graphics use the same three-city snapshot as the interactive views.
    // Keep the original views available for filtering, inspection and export.
    const current = A.cities.map(c => [c.key, c.byType.play.length, c.byType.food.length].join('/')).join(',');
    if (phCities.length || current !== 'hangzhou/211/244,nanjing/195/202,xuzhou/59/94') {
      const banner = document.getElementById('cmp-banner');
      banner.hidden = false;
      banner.textContent = phCities.length ? '部分城市使用演示数据，结果仅供展示。' : '样本数量发生变化，下图按当前数据计算。';
      return;
    }
    const plates = [
      ['composition','样本构成','杭州、南京两类样本数量接近，徐州餐饮占 61.4%',
       '带宽表示记录数，左侧比例以各城样本总数为分母。三城共收录 465 条游玩记录和 540 条餐饮记录。','按各城 100% 对齐比较'],
      ['profile','类别构成','杭州、南京的历史文化占比最高，徐州以自然景观居首',
       '各列按本城游玩或美食总数归一化。色带连接同一类别。南京景点按主要功能归类，16 家门店缺少统一分类。杭州未单列饮品甜品和其他餐饮。','查看热力矩阵和各类数量'],
      ['maps','空间分布','从市域分布看主城区的游玩与美食点位',
       '上排虚框对应下排放大范围，蓝圆为游玩点，橙菱形为美食门店。各图使用独立比例尺，徐州覆盖十个区县市。','切换主城视窗与市域全境'],
      ['districts','区县份额差','西湖区游玩份额高出 21.3 个百分点，云龙区美食份额高出 13.5 个百分点',
       '各区县游玩份额减去美食份额，单位为百分点。总变差为各区县份额差绝对值之和的一半，衡量两类样本在区县间的分布差异。','查看区县累计曲线与基尼系数'],
      ['neighbors','双向最近邻','1 千米内，南京和徐州从门店出发的覆盖率更高',
       '横轴为直线距离阈值（千米），纵轴为能找到另一类样本的起点比例。南京剔除 7 家街区参考门店，两个方向各有 195 个起点。蓝线以游玩点为起点，橙线以门店为起点。','逐个查看游玩点与最近门店的距离'],
    ];
    cmpCards.forEach((card, index) => {
      const [file, topic, title, caption, action] = plates[index];
      const src = 'compare_figures/ch6-' + file;
      const panel = document.createElement('article');
      panel.className = 'card cmp-plate ' + (index === 4 ? 'span-12' : 'span-6');
      panel.innerHTML = `<div class="card-head">
        <div class="card-titles"><div class="kicker">图 6.${index+1} · ${topic}</div><h3>${title}</h3></div>
        <div class="card-tools"><a class="ex" href="${src}.svg?v=1005" download aria-label="下载${topic} SVG">SVG</a>
        <a class="ex" href="${src}.png?v=1005" download aria-label="下载${topic} PNG">PNG</a></div></div>
        <figure style="margin:auto 0;display:flex;flex-direction:column;flex:1">
          <a class="cmp-graphic" href="${src}.svg?v=1005" target="_blank" rel="noopener" title="放大查看${topic}">
            <img src="${src}.svg?v=1005" alt="${title}。点击放大查看${topic}"></a>
          <figcaption>${caption}</figcaption>
        </figure><details><summary>${action}</summary></details>`;
      const details = panel.querySelector('details');
      card.fig.replaceWith(panel);
      details.append(card.fig);
      details.addEventListener('toggle', () => { if (details.open) card.render(); });
      panel.querySelector('img').addEventListener('error', () => {
        panel.querySelector('figure').hidden = true;
        panel.querySelector('figure').style.display = 'none';
        details.open = true;
      });
    });
  }

  /* ---------------- 第 2 章 数据与方法（完整合并交接包） ---------------- */
  function initMethodView() {
    const hz = A.byKey.hangzhou;
    const prov = hz.provenance;
    const recRows = Object.entries(hz.reconcile).sort((a, b) => (b[1].raw_play + b[1].raw_food) - (a[1].raw_play + a[1].raw_food));
    const tot = recRows.reduce((s, [, v]) => ({
      rp: s.rp + v.raw_play, rf: s.rf + v.raw_food, p: s.p + v.play, f: s.f + v.food,
    }), { rp: 0, rf: 0, p: 0, f: 0 });

    const subcats = [...new Set(hz.food_review.map(r => r.subcat))];

    const el = document.getElementById('method');
    el.innerHTML = `
      <div class="card wide">
        <div class="kicker">表 2.0 · 数据溯源与 SHA-256 校验（provenance.json）</div>
        <h4>杭州交接包版本锁定与排除原因汇总</h4>
        <table class="tbl">
          <thead><tr><th>项目</th><th>内容 / 校验值</th><th>数量对账与排除汇总</th></tr></thead>
          <tbody>
            <tr><td class="nw">版本库与提交</td><td><a href="${esc(prov.repository)}" target="_blank" rel="noopener">${esc(prov.repository)}</a><br>commit: <code>${esc(prov.commit)}</code></td>
              <td rowspan="4">
                原始：游玩 <b>${prov.raw_counts.play}</b> · 美食 <b>${prov.raw_counts.food}</b> · 路线 <b>${prov.raw_counts.routes}</b><br>
                纳入主表：游玩 <b>${prov.included_counts.play}</b> · 美食 <b>${prov.included_counts.food}</b>（共 <b>257</b> 条）<br>
                美食逐店细类复核日期：<code>${esc(prov.food_subcategory_reviewed_at)}</code><br>
                排除原因拆解：<br>
                ${Object.entries(prov.excluded_by_reason).map(([k, v]) => `· ${esc(k)}：<b>${v}</b> 条`).join('<br>')}
              </td></tr>
            <tr><td class="nw">places.json SHA-256</td><td><code style="word-break:break-all">${esc(prov.source_files_sha256['places.json'])}</code></td></tr>
            <tr><td class="nw">food.json SHA-256</td><td><code style="word-break:break-all">${esc(prov.source_files_sha256['food.json'])}</code></td></tr>
            <tr><td class="nw">routes.json SHA-256</td><td><code style="word-break:break-all">${esc(prov.source_files_sha256['routes.json'])}</code></td></tr>
          </tbody>
        </table>
      </div>

      <div class="card">
        <div class="kicker">表 2.1 · 杭州样本筛选对账（district_counts.csv）</div>
        <h4>原始记录 → 横向主表（西湖区游玩占比 41.2% → 30.3%）</h4>
        <div class="scroll">
          <table class="tbl">
            <thead><tr><th>区县</th><th class="n">原游玩</th><th class="n">主表游玩</th><th class="n">差值</th><th class="n">原美食</th><th class="n">主表美食</th></tr></thead>
            <tbody>
              ${recRows.map(([d, v]) => `<tr>
                <td>${esc(d)}</td>
                <td class="n">${v.raw_play}</td>
                <td class="n"><b>${v.play}</b></td>
                <td class="n ${v.play < v.raw_play ? 'warn' : ''}">${v.play - v.raw_play || '—'}</td>
                <td class="n">${v.raw_food}</td>
                <td class="n"><b>${v.food}</b></td>
              </tr>`).join('')}
              <tr class="total"><td>合计</td><td class="n">${tot.rp}</td><td class="n">${tot.p}</td><td class="n">${tot.p - tot.rp}</td><td class="n">${tot.rf}</td><td class="n">${tot.f}</td></tr>
            </tbody>
          </table>
        </div>
        <p class="note">西湖区剔除 26 条非 POI / 轨迹端点与 1 个纯登山出口后，占杭州游玩样本比例从 41.2%（63/153）降至 30.3%（37/122）。</p>
      </div>

      <div class="card">
        <div class="kicker">表 2.2 · 杭州原始类别 → 统一大类映射（category_mapping.csv，共 ${hz.category_mapping.length} 项）</div>
        <h4>原始分类、统一大类、映射规则与纳入条数</h4>
        <div class="scroll">
          <table class="tbl">
            <thead><tr><th class="nw">类型</th><th class="nw">原始类别</th><th class="nw">统一大类</th><th>映射规则</th><th class="n">条数</th></tr></thead>
            <tbody>
              ${hz.category_mapping.map(m => `<tr>
                <td class="nw">${TYPE[m.type].label}</td>
                <td class="nw">${esc(m.orig)}</td>
                <td class="nw"><b>${esc(m.std)}</b></td>
                <td>${esc(m.rule)}</td>
                <td class="n">${m.count}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card wide">
        <div class="kicker">表 2.3 · 杭州排除记录明细（exclusions.csv，共 ${hz.excluded.length} 条）</div>
        <h4>不进入横向主表的记录、原坐标精度及原因</h4>
        <div class="scroll">
          <table class="tbl">
            <thead><tr><th class="nw">ID</th><th class="nw">名称</th><th class="nw">类型</th><th class="nw">区县</th><th class="nw">原类别</th><th>原坐标系 / 精度</th><th>排除原因</th></tr></thead>
            <tbody>${hz.excluded.map(e => `<tr>
              <td class="nw"><code>${esc(e.id)}</code></td>
              <td class="nw">${esc(e.name)}</td>
              <td class="nw">${TYPE[e.type].label}</td>
              <td class="nw">${esc(e.district)}</td>
              <td class="nw">${esc(e.original_category)}</td>
              <td><code>${esc(e.coord_sys)}</code> · <code>${esc(e.coord_prec)}</code></td>
              <td>${esc(e.reason)}</td>
            </tr>`).join('')}</tbody>
          </table>
        </div>
      </div>

      <div class="card wide">
        <div class="kicker">表 2.4 · 杭州 136 家美食逐店细分类复核表（food_subcategory_review.csv · 2026-11-29）</div>
        <h4>结合店名、推荐菜品与门店资料的逐店复核记录</h4>
        <div class="filter-bar">
          <select id="rev-sub">
            <option value="">全部细分类（11 类 + 待核实）</option>
            ${subcats.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('')}
          </select>
          <input id="rev-q" type="search" placeholder="搜索店名、区县或菜品线索…">
          <span class="count" id="rev-cnt"></span>
        </div>
        <div class="scroll">
          <table class="tbl">
            <thead><tr><th class="nw">门店名称</th><th class="nw">区县</th><th class="nw">原分类</th><th class="nw">复核细分类</th><th class="nw">纳入</th><th>菜品与榜单线索</th><th>复核判断说明</th></tr></thead>
            <tbody id="rev-body"></tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="kicker">2.5 · 空间指标口径说明</div>
        <h4>为什么用区县洛伦兹曲线与最近邻距离，替代 1 km 网格？</h4>
        <p class="note" style="color:var(--ink);font-size:13px;line-height:1.7">
          网格分析需要两类数据的共同采集范围和一致的空间参考。行政区界或区内有记录，并不能证明数据在区内完整覆盖；当前共同覆盖范围尚未得到证明。
        </p>
        <p class="note" style="color:var(--ink);font-size:13px;line-height:1.7">
          区县累计曲线和最近邻距离仅作样本内描述。二者均受选点方式、区域覆盖和样本规模影响，不能替代对实际共同采集范围的验证，也不能直接表示完整的空间集聚或设施可达性。
        </p>
      </div>

      <div class="card">
        <div class="kicker">2.6 · 完整交接文件包下载</div>
        <h4>一键下载杭州正式交接文件与三城 JSON</h4>
        <p class="note" style="margin-bottom:10px">杭州 <code>hangzhou_poi.json</code> 已包含逐店复核的 <code>food_subcategory</code> 与完整 <code>source</code> 数组；全部对账 CSV 与溯源 JSON 均可直接交付给 D。</p>
        <div class="dl" id="dl-btns"></div>
      </div>
    `;

    // 绑定逐店复核表筛选
    const renderReviewRows = () => {
      const sub = document.getElementById('rev-sub').value;
      const q = document.getElementById('rev-q').value.trim().toLowerCase();
      const rows = hz.food_review.filter(r => {
        if (sub && r.subcat !== sub) return false;
        if (q && !(`${r.name} ${r.district} ${r.subcat} ${r.evidence} ${r.note}`.toLowerCase().includes(q))) return false;
        return true;
      });
      document.getElementById('rev-cnt').textContent = `显示 ${rows.length} / ${hz.food_review.length} 条`;
      document.getElementById('rev-body').innerHTML = rows.map(r => `<tr class="${r.included ? '' : 'ph'}">
        <td class="nw"><b>${esc(r.name)}</b></td>
        <td class="nw">${esc(r.district)}</td>
        <td class="nw">${esc(r.orig)}</td>
        <td class="nw"><span class="badge-sub">${esc(r.subcat)}</span></td>
        <td class="nw">${r.included ? '<span class="ok">纳入</span>' : '<span class="warn">排除</span>'}</td>
        <td>${esc(r.evidence)}</td>
        <td>${esc(r.note)}</td>
      </tr>`).join('');
    };
    document.getElementById('rev-sub').onchange = renderReviewRows;
    document.getElementById('rev-q').oninput = renderReviewRows;
    renderReviewRows();

    // 下载按钮：三城 JSON + 杭州交接包全部 CSV/JSON/README
    const dl = document.getElementById('dl-btns');
    A.cities.forEach(c => {
      const btn = document.createElement('button');
      btn.className = 'btn';
      btn.textContent = `${c.key}_poi.json${c.placeholder ? '（占位）' : c.review_status === 'pending' ? '（待确认）' : ''}`;
      btn.onclick = () => {
        const clean = {
          city: c.city, is_sample: c.is_sample, coordinate_system: c.coordinate_system,
          study_scope: c.study_scope, collection_date: c.collection_date, records: c.records,
          review_status: c.review_status || null, review_note: c.review_note || null,
          source_note: c.source_note || null, source_coordinate_system: c.source_coordinate_system || null,
          coordinate_conversion: c.coordinate_conversion || null,
        };
        download(new Blob([JSON.stringify(clean, null, 2)], { type: 'application/json;charset=utf-8' }), `${c.key}_poi.json`);
      };
      dl.appendChild(btn);
    });
    Object.entries(hz.handoff_files || {}).forEach(([fname, content]) => {
      const btn = document.createElement('button');
      btn.className = 'btn';
      btn.textContent = fname;
      btn.onclick = () => {
        const mime = fname.endsWith('.csv') ? 'text/csv;charset=utf-8' : (fname.endsWith('.json') ? 'application/json;charset=utf-8' : 'text/markdown;charset=utf-8');
        download(new Blob([content], { type: mime }), fname);
      };
      dl.appendChild(btn);
    });
  }

  /* ---------------- 路由与事件 ---------------- */
  function switchView(v) {
    const njCompare = v === 'nanjing-compare';
    if (njCompare) v = 'nanjing';
    const njAtlas = v === 'nanjing' && !njCompare;
    const frame = document.getElementById('nj-map');
    document.getElementById('nj-atlas').classList.toggle('on', njAtlas);
    document.getElementById('nj-return').hidden = !njCompare;
    if (njAtlas && !frame.hasAttribute('src')) {
      const path = location.protocol === 'file:'
        ? 'nanjing/02_网页与录屏/金陵四景·城境.html'
        : 'nanjing/03_项目源码/jinling/';
      frame.src = document.getElementById('nj-full').href = path;
    } else if (!njAtlas && frame.hasAttribute('src')) {
      frame.removeAttribute('src');
    }
    if (!['compare', 'method'].includes(v) && !A.byKey[v]) v = 'hangzhou';
    S.view = v;
    document.querySelectorAll('#tabs a').forEach(a => {
      const selected = a.dataset.view === v;
      a.classList.toggle('on', selected);
      if (selected) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    const isCity = njCompare || v === 'xuzhou';
    const hz = v === 'hangzhou';
    document.getElementById('hz').classList.toggle('on', hz);
    document.getElementById('version').hidden = hz || njAtlas;
    document.getElementById('version').textContent = v==='compare'
      ? A.cities.map(c=>c.city+' '+window.COMPARE_POI[c.key].length+' 条').join(' · ')
      : isCity ? A.byKey[v].city+'专题 · '+A.byKey[v].records.length+' 条' : '原始交接资料';
    if (hz) window.openHangzhou();
    document.getElementById('view-city').classList.toggle('on', isCity);
    document.getElementById('view-compare').classList.toggle('on', v === 'compare');
    document.getElementById('view-method').classList.toggle('on', v === 'method');

    if (isCity) {
      setupCityView(v);
    } else if (v === 'compare') {
      cmpCards.forEach(cd => cd.render());
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  document.getElementById('version').textContent = A.cities.map(c => c.city + ' ' + c.records.length.toLocaleString() + ' 条').join(' · ');
  document.querySelectorAll('#tabs a[data-view]').forEach(a => {
    if (['hangzhou', 'nanjing', 'xuzhou'].includes(a.dataset.view) && !A.byKey[a.dataset.view]) { a.hidden = true; a.style.display = 'none'; }
  });

  document.getElementById('map-query').addEventListener('input', event => {
    S.query = event.target.value.trim().toLocaleLowerCase();
    drawMap();
  });
  document.getElementById('reset-map').addEventListener('click', () => {
    S.filter = { district: null, cat: null, spot: null };
    S.query = '';
    document.getElementById('map-query').value = '';
    S.types = { play: true, food: true };
    document.querySelectorAll('#type-toggles .toggle').forEach(button => {
      button.classList.remove('off');
      button.setAttribute('aria-pressed', 'true');
    });
    S.layer = 'base';
    segSet('#seg-layer', 'base');
    refreshCityViews();
    fitExtent('core');
  });
  segBind(document, '#seg-layer', v => { S.layer = v; drawMap(); });
  segBind(document, '#seg-extent', v => fitExtent(v));
  segBind(document, '#seg-base', v => setBasemap(v));
  document.getElementById('btn-topic-map').onclick = () => {
    S.layer = 'topic'; segSet('#seg-layer', 'topic');
    drawMap();
    document.querySelector('.map-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  initCompareView();
  initMethodView();

  window.addEventListener('hashchange', () => switchView(location.hash.slice(1)));
  let rTimer;
  window.addEventListener('resize', () => {
    clearTimeout(rTimer);
    rTimer = setTimeout(() => {
      CARDS.forEach(cd => cd.render());
      if (['hangzhou', 'nanjing', 'xuzhou'].includes(S.view)) map.invalidateSize();
    }, 180);
  });

  switchView(location.hash.slice(1) || 'hangzhou');
})();
