(() => {
  'use strict';
  const EN = document.documentElement.lang === 'en';
  const T = (fa, en) => (EN ? en : fa);

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const doc = $('#content');
  if (!doc) return;

  /* ------------------------------------------------------------------ */
  /* DOM preparation                                                      */
  /* ------------------------------------------------------------------ */

  const tocPage = $('.toc-page', doc);
  if (tocPage) tocPage.id = 'toc';

  $$('table.gh-table', doc).forEach((t) => {
    const heads = $$('thead th', t).map((th) => th.textContent.trim());
    $$('tbody tr', t).forEach((tr) => $$('td', tr).forEach((td, i) => {
      if (heads[i]) td.dataset.label = heads[i];
    }));
    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    t.parentNode.insertBefore(wrap, t);
    wrap.appendChild(t);
  });

  $$('.terminal-box > .tree-table', doc).forEach((t) => {
    const wrap = document.createElement('div');
    wrap.className = 'tree-scroll';
    t.parentNode.insertBefore(wrap, t);
    wrap.appendChild(t);
  });

  // display-only fix: keep Latin parentheticals like "(Bonus Features)" in one LTR run
  const walker = document.createTreeWalker(doc, NodeFilter.SHOW_TEXT);
  const fixes = [];
  while (walker.nextNode()) {
    const n = walker.currentNode;
    if (n.parentElement.closest('code, pre, svg, .terminal-box, .cmd-syntax')) continue;
    if (/\([A-Za-z][^()\u0600-\u06FF]*\)/.test(n.nodeValue)) fixes.push(n);
  }
  fixes.forEach((n) => {
    const frag = document.createDocumentFragment();
    n.nodeValue.split(/(\([A-Za-z][^()\u0600-\u06FF]*\))/).forEach((part, i) => {
      if (i % 2) {
        const b = document.createElement('bdi');
        b.dir = 'ltr';
        b.textContent = part;
        frag.appendChild(b);
      } else if (part) frag.appendChild(document.createTextNode(part));
    });
    n.parentNode.replaceChild(frag, n);
  });

  $$('h2.sec-title[id]', doc).forEach((h) => {
    const a = document.createElement('a');
    a.className = 'sec-anchor';
    a.href = '#' + h.id;
    a.textContent = '#';
    a.setAttribute('aria-label', T('پیوند مستقیم به این بخش', 'Direct link to this section'));
    h.appendChild(a);
  });

  /* ------------------------------------------------------------------ */
  /* Chapter model (read from the document itself)                       */
  /* ------------------------------------------------------------------ */

  const tocTitleFor = (id) => $(`.toc-ch-title[href="#${id}"]`, doc);
  const shortTitle = (s) => {
    const t = s.replace(/\s+/g, ' ').trim();
    const i = t.indexOf(':');
    return (i >= 0 ? t.slice(i + 1).trim() : t).replace(/\s*\(.*\)\s*$/, '');
  };

  const nodes = [];
  if (tocPage) {
    nodes.push({
      id: 'toc', el: tocPage, tag: 'init', lane: 0, sections: [],
      title: T('فهرست مطالب', 'Contents'), full: T('فهرست مطالب', 'Table of Contents'), branch: 'main',
    });
  }
  $$('section.chapter', doc).forEach((sec) => {
    const tocLink = tocTitleFor(sec.id);
    const tagEl = tocLink && $('.toc-ch-tag', tocLink);
    const h1 = $('.chapter-banner h1', sec);
    const pill = $('.ch-branch-pill', sec);
    const full = (h1 ? h1.textContent : sec.id).replace(/\s+/g, ' ').trim();
    const tocText = tocLink ? $('span', tocLink).textContent : full;
    let tag = tagEl ? tagEl.textContent.trim() : sec.id;
    if (tag.includes('•')) tag = tag.split('•')[0].trim();
    nodes.push({
      id: sec.id,
      el: sec,
      tag,
      lane: /bonus/i.test(tag) ? 1 : 0,
      title: shortTitle(tocText),
      full,
      branch: pill ? pill.textContent.replace(/\s+/g, ' ').trim() : 'main',
      sections: $$('h2.sec-title', sec).map((h) => ({
        id: h.id,
        el: h,
        text: h.textContent.replace('#', '').replace(/\s+/g, ' ').trim(),
      })),
    });
  });
  const allSections = nodes.flatMap((n) => n.sections);

  /* ------------------------------------------------------------------ */
  /* Toast: every navigation is a checkout                               */
  /* ------------------------------------------------------------------ */

  const toastEl = $('#toast');
  let toastTimers = [];
  function toast(cmd, outHtml) {
    if (!toastEl) return;
    toastTimers.forEach(clearTimeout);
    toastTimers = [];
    toastEl.innerHTML = '<div class="t-cmd"></div><div class="t-out"></div>';
    const c = $('.t-cmd', toastEl);
    const o = $('.t-out', toastEl);
    o.innerHTML = outHtml;
    toastEl.classList.add('show');
    if (reduceMotion) {
      c.textContent = cmd;
      o.classList.add('show');
    } else {
      [...cmd].forEach((ch, i) => toastTimers.push(setTimeout(() => { c.textContent += ch; }, 16 * i)));
      toastTimers.push(setTimeout(() => o.classList.add('show'), 16 * cmd.length + 120));
    }
    toastTimers.push(setTimeout(() => toastEl.classList.remove('show'), 16 * cmd.length + 2600));
  }

  function announce(targetId) {
    const node = nodes.find((n) => n.id === targetId);
    if (node) {
      const cmd = node.id === 'toc' ? 'git log --graph --oneline' : `git checkout ${node.tag}`;
      const out = node.id === 'toc'
        ? T('نمایش <b>فهرست مطالب</b>', 'Showing the <b>Table of Contents</b>')
        : `Switched to <b>${node.full}</b>`;
      toast(cmd, out);
      return;
    }
    const sec = allSections.find((s) => s.id === targetId);
    if (sec) toast(`git show ${sec.id}`, `<b>${sec.text}</b>`);
  }

  function goTo(id, push = true) {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    if (push) history.pushState(null, '', '#' + id);
    announce(id);
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    const id = decodeURIComponent(a.getAttribute('href').slice(1));
    if (!id || id === 'top' || id === 'content') return;
    if (!document.getElementById(id)) return;
    e.preventDefault();
    closeDrawer();
    goTo(id);
  });

  /* ------------------------------------------------------------------ */
  /* Commit-graph rail                                                    */
  /* ------------------------------------------------------------------ */

  const rail = $('#rail');
  const SVGNS = 'http://www.w3.org/2000/svg';
  const LANE_X = [8, 38];
  let railState = null;

  function railVisible() {
    return rail && getComputedStyle(rail).display !== 'none';
  }

  function buildRail() {
    if (!railVisible() || nodes.length < 2) {
      railState = null;
      return;
    }
    rail.innerHTML = `
      <div class="rail-title">git log --graph --oneline</div>
      <div class="rail-canvas"></div>
      <div class="rail-foot" id="rail-foot"></div>`;
    const canvas = $('.rail-canvas', rail);
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    const pad = 16;

    const weights = nodes.slice(0, -1).map((n) => 1 + 0.32 * n.sections.length);
    const total = weights.reduce((a, b) => a + b, 0);
    let acc = 0;
    const pos = nodes.map((n, i) => {
      const y = pad + (H - 2 * pad) * (acc / total);
      if (i < weights.length) acc += weights[i];
      return { x: EN ? LANE_X[n.lane] : W - LANE_X[n.lane], y };
    });

    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('class', 'rail-svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = `<defs><linearGradient id="railGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f05032"/><stop offset="1" stop-color="#ff8a3d"/></linearGradient></defs>`;
    canvas.appendChild(svg);

    const segPath = (a, b) => {
      if (a.x === b.x) return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
      const dy = b.y - a.y;
      return `M ${a.x} ${a.y} C ${a.x} ${a.y + dy * 0.55}, ${b.x} ${b.y - dy * 0.55}, ${b.x} ${b.y}`;
    };

    for (let i = 0; i < nodes.length - 1; i++) {
      if (nodes[i + 1].lane === 1 && nodes[i].lane === 0) {
        const nextMain = nodes.findIndex((n, k) => k > i && n.lane === 0);
        if (nextMain > 0) {
          const g = document.createElementNS(SVGNS, 'path');
          g.setAttribute('class', 'seg-ghost');
          g.setAttribute('d', segPath(pos[i], pos[nextMain]));
          svg.appendChild(g);
        }
      }
    }

    const segs = [];
    for (let i = 0; i < nodes.length - 1; i++) {
      const d = segPath(pos[i], pos[i + 1]);
      const bg = document.createElementNS(SVGNS, 'path');
      bg.setAttribute('class', 'seg-bg');
      bg.setAttribute('d', d);
      const fg = document.createElementNS(SVGNS, 'path');
      fg.setAttribute('class', 'seg-fg');
      fg.setAttribute('d', d);
      svg.appendChild(bg);
      svg.appendChild(fg);
      const len = fg.getTotalLength();
      fg.style.strokeDasharray = `${len}`;
      fg.style.strokeDashoffset = `${len}`;
      segs.push({ fg, len });
    }

    const nodeEls = nodes.map((n, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `rail-node lane-${n.lane}`;
      b.style.top = `${pos[i].y}px`;
      b.innerHTML = `<span class="rn-dot"></span><span class="rn-label"><span class="rn-tag">${n.tag}</span><span class="rn-title">${n.title}</span></span>`;
      b.title = n.full;
      b.setAttribute('aria-label', n.full);
      b.addEventListener('click', () => goTo(n.id));
      canvas.appendChild(b);
      return b;
    });

    const tickEls = [];
    nodes.forEach((n, i) => {
      if (i >= segs.length || !n.sections.length) return;
      const k = n.sections.length;
      n.sections.forEach((s, j) => {
        const p = segs[i].fg.getPointAtLength(segs[i].len * ((j + 1) / (k + 1)));
        const t = document.createElement('button');
        t.type = 'button';
        t.className = 'rail-tick';
        if (EN) { t.style.left = `${p.x}px`; t.style.transform = 'translate(-50%, -50%)'; } else t.style.right = `${W - p.x}px`;
        t.style.top = `${p.y}px`;
        t.setAttribute('aria-label', s.text);
        t.innerHTML = `<span class="tick-tip">${s.text}</span>`;
        t.addEventListener('click', () => goTo(s.id));
        canvas.appendChild(t);
        tickEls.push({ el: t, id: s.id });
      });
    });

    const head = document.createElement('div');
    head.className = 'rail-head';
    head.innerHTML = '<div class="rail-head-dot"></div><span class="rail-head-pill">HEAD</span>';
    canvas.appendChild(head);

    railState = { W, H, pos, segs, nodeEls, tickEls, head, foot: $('#rail-foot', rail) };
  }

  /* ------------------------------------------------------------------ */
  /* Scroll tracking                                                      */
  /* ------------------------------------------------------------------ */

  const topbar = $('#topbar');
  const progressEl = $('#tb-progress');
  const branchEl = $('#tb-branch');
  const hero = $('.hero');
  let currentBranch = branchEl ? branchEl.textContent : '';
  let lastNode = -2;

  function setBranch(text) {
    if (!branchEl || text === currentBranch) return;
    currentBranch = text;
    if (reduceMotion) {
      branchEl.textContent = text;
      return;
    }
    branchEl.classList.remove('flip-in');
    branchEl.classList.add('flip-out');
    setTimeout(() => {
      branchEl.textContent = text;
      branchEl.classList.remove('flip-out');
      void branchEl.offsetWidth;
      branchEl.classList.add('flip-in');
    }, 200);
  }

  function update() {
    const sy = window.scrollY;
    const vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    if (progressEl) progressEl.style.transform = `scaleX(${max > 0 ? Math.min(1, sy / max) : 0})`;

    const heroBottom = hero ? hero.offsetTop + hero.offsetHeight : 0;
    document.body.classList.toggle('past-hero', sy > heroBottom - 90);

    const line = sy + vh * 0.32;
    const tops = nodes.map((n) => n.el.getBoundingClientRect().top + sy);
    let i = -1;
    for (let k = 0; k < tops.length; k++) if (tops[k] <= line) i = k;
    let f = 0;
    if (i >= 0 && i < tops.length - 1) {
      const end = tops[i + 1];
      f = Math.max(0, Math.min(1, (line - tops[i]) / Math.max(1, end - tops[i])));
    }

    let secIdx = -1;
    allSections.forEach((s, k) => {
      if (s.el.getBoundingClientRect().top + sy <= line) secIdx = k;
    });

    if (i !== lastNode) {
      lastNode = i;
      setBranch(i >= 0 ? nodes[i].branch : 'main');
      $$('.drawer-ch').forEach((d) => d.classList.toggle('active', i >= 0 && d.dataset.id === nodes[i].id));
    }

    if (!railState) return;
    const { segs, nodeEls, tickEls, head, pos } = railState;
    segs.forEach((s, k) => {
      const p = k < i ? 1 : k === i ? f : 0;
      s.fg.style.strokeDashoffset = `${s.len * (1 - p)}`;
    });
    nodeEls.forEach((el, k) => {
      el.classList.toggle('visited', k <= i);
      el.classList.toggle('active', k === i);
      if (k === i) el.setAttribute('aria-current', 'location');
      else el.removeAttribute('aria-current');
    });
    tickEls.forEach((t, k) => {
      const idx = allSections.findIndex((s) => s.id === t.id);
      t.el.classList.toggle('visited', idx <= secIdx);
      t.el.classList.toggle('active', idx === secIdx);
    });

    let hp;
    if (i < 0) hp = pos[0];
    else if (i >= segs.length) hp = pos[pos.length - 1];
    else hp = segs[i].fg.getPointAtLength(segs[i].len * f);
    head.style.top = `${hp.y}px`;
    if (EN) { head.style.left = `${hp.x}px`; head.style.transform = 'translate(-50%, -50%)'; } else head.style.right = `${railState.W - hp.x}px`;
    if (railState.foot) {
      const n = i >= 0 ? nodes[i] : nodes[0];
      railState.foot.textContent = `HEAD → ${n.tag}  (${Math.round((i < 0 ? 0 : (i + f) / (nodes.length - 1)) * 100)}%)`;
    }
  }

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      update();
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      buildRail();
      lastNode = -2;
      update();
    }, 150);
  });

  /* ------------------------------------------------------------------ */
  /* Reveal animations                                                    */
  /* ------------------------------------------------------------------ */

  function typePill(pill) {
    const text = pill.textContent;
    pill.setAttribute('aria-label', text);
    if (reduceMotion) return;
    pill.textContent = '';
    const span = document.createElement('span');
    const caret = document.createElement('span');
    caret.className = 'typing-caret';
    pill.append(span, caret);
    [...text].forEach((ch, i) => setTimeout(() => { span.textContent += ch; }, 500 + i * 32));
    setTimeout(() => caret.remove(), 500 + text.length * 32 + 900);
  }

  function prepareDiagram(card) {
    const svg = $('svg', card);
    if (!svg) return;
    const strokes = $$('line, path, polyline', svg).filter((el) =>
      !el.closest('marker, defs') && el.getAttribute('stroke') && !el.getAttribute('stroke-dasharray'));
    const shapes = $$('circle, rect, text', svg).filter((el) => !el.closest('marker, defs'));
    strokes.forEach((el) => {
      let len = 0;
      try { len = el.getTotalLength(); } catch (_) { len = 0; }
      if (!len) return;
      el.dataset.len = len;
      el.style.strokeDasharray = `${len}`;
      el.style.strokeDashoffset = `${len}`;
    });
    shapes.forEach((el) => {
      el.style.opacity = '0';
      el.style.transition = 'opacity .5s ease';
    });
    card._diagram = { strokes, shapes };
  }

  function playDiagram(card) {
    const d = card._diagram;
    if (!d) return;
    d.strokes.forEach((el, i) => {
      if (!el.dataset.len) return;
      el.style.transition = `stroke-dashoffset 1.1s cubic-bezier(.2,.75,.2,1) ${0.1 + i * 0.12}s`;
      requestAnimationFrame(() => { el.style.strokeDashoffset = '0'; });
      setTimeout(() => {
        el.style.strokeDasharray = '';
        el.style.strokeDashoffset = '';
        el.style.transition = '';
      }, 1400 + i * 120);
    });
    d.shapes.forEach((el, i) => {
      el.style.transitionDelay = `${0.15 + i * 0.035}s`;
      requestAnimationFrame(() => { el.style.opacity = ''; });
    });
  }

  const revealSel = [
    '.toc-header', '.toc-chapter', '.chapter-banner', 'h2.sec-title', '.chapter > p', '.sec-block > p',
    '.cmd-card', '.callout', '.table-wrap', '.diagram-card', '.terminal-box', 'ol.assumptions-list > li',
    '.pillar-card', 'ul.git-list > li', '.conflict-box',
  ].join(',');

  const revealEls = $$(revealSel, doc);
  const groups = new Map();
  revealEls.forEach((el) => {
    el.classList.add('rv');
    const parent = el.parentElement;
    const n = groups.get(parent) || 0;
    if (el.matches('.toc-chapter, ol.assumptions-list > li, .pillar-card, ul.git-list > li')) {
      el.style.setProperty('--rv-d', `${Math.min(n, 8) * 0.07}s`);
    }
    groups.set(parent, n + 1);
    if (el.matches('.diagram-card') && !reduceMotion) prepareDiagram(el);
    if (el.matches('.table-wrap')) $$('tbody tr', el).forEach((tr, k) => {
      tr.classList.add('rv');
      tr.style.setProperty('--rv-d', `${0.15 + Math.min(k, 10) * 0.06}s`);
    });
  });

  function reveal(el) {
    el.classList.add('in');
    if (el.matches('.chapter-banner')) {
      const pill = $('.ch-branch-pill', el);
      if (pill) typePill(pill);
    }
    if (el.matches('.diagram-card')) playDiagram(el);
    if (el.matches('.table-wrap')) $$('tbody tr', el).forEach((tr) => tr.classList.add('in'));
  }

  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          reveal(en.target);
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    // a fully clipped banner never reports an intersection, so watch its chapter instead
    const bannerIo = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          const b = $('.chapter-banner', en.target);
          if (b) reveal(b);
          bannerIo.unobserve(en.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
    revealEls.forEach((el) => {
      if (el.matches('.chapter-banner')) bannerIo.observe(el.parentElement);
      else io.observe(el);
    });
  } else {
    revealEls.forEach(reveal);
  }

  /* ------------------------------------------------------------------ */
  /* Copy command syntax                                                  */
  /* ------------------------------------------------------------------ */

  $$('.cmd-syntax', doc).forEach((el) => {
    el.setAttribute('title', T('کپی دستور', 'Copy command'));
    el.addEventListener('click', async () => {
      const text = el.textContent.replace(/\s+/g, ' ').trim();
      try {
        await navigator.clipboard.writeText(text);
        el.classList.add('copied');
        setTimeout(() => el.classList.remove('copied'), 1400);
      } catch (_) { /* clipboard unavailable */ }
    });
  });

  /* ------------------------------------------------------------------ */
  /* Drawer (mobile TOC)                                                  */
  /* ------------------------------------------------------------------ */

  const drawer = $('#drawer');
  const drawerList = $('#drawer-list');
  const tocBtn = $('#tb-toc');

  if (drawerList) {
    drawerList.innerHTML = nodes.map((n) => `
      <div class="drawer-ch" data-id="${n.id}">
        <a href="#${n.id}">${n.full}</a>
        ${n.sections.length ? `<ul>${n.sections.map((s) => `<li><a href="#${s.id}">${s.text}</a></li>`).join('')}</ul>` : ''}
      </div>`).join('');
  }

  function openDrawer() {
    if (!drawer) return;
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    tocBtn && tocBtn.setAttribute('aria-expanded', 'true');
    const first = $('a', drawerList);
    first && first.focus({ preventScroll: true });
  }

  function closeDrawer() {
    if (!drawer || !drawer.classList.contains('open')) return;
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    tocBtn && tocBtn.setAttribute('aria-expanded', 'false');
  }

  tocBtn && tocBtn.addEventListener('click', openDrawer);
  drawer && $$('[data-close]', drawer).forEach((b) => b.addEventListener('click', closeDrawer));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });

  /* ------------------------------------------------------------------ */
  /* Hero                                                                 */
  /* ------------------------------------------------------------------ */

  function initHero() {
    const svg = $('.hero-graph svg');
    if (svg) {
      const H = 1100;
      const paths = $$('path', svg);
      paths.forEach((p) => {
        const m = /M\s*[\d.]+\s+([\d.]+)/.exec(p.getAttribute('d') || '');
        const y = m ? parseFloat(m[1]) : 0;
        p.classList.add('hg-line');
        p.setAttribute('pathLength', '1');
        p.style.setProperty('--d', `${0.15 + (y / H) * 1.3}s`);
      });
      $$('circle', svg).forEach((c) => {
        const y = parseFloat(c.getAttribute('cy')) || 0;
        c.classList.add('hg-node');
        c.style.setProperty('--d', `${0.35 + (y / H) * 1.6}s`);
      });
      $$('rect, text', svg).forEach((el) => {
        const y = parseFloat(el.getAttribute('y')) || 0;
        el.classList.add('hg-label');
        el.style.setProperty('--d', `${0.6 + (y / H) * 1.6}s`);
      });
      if (!reduceMotion && paths.length >= 2) {
        const comet = (pathD, dur, begin, color) => {
          const c = document.createElementNS(SVGNS, 'circle');
          c.setAttribute('r', '5');
          c.setAttribute('fill', color);
          c.setAttribute('class', 'hg-comet');
          c.setAttribute('opacity', '0');
          c.innerHTML = `<animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${pathD}"/>
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.08;.9;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>`;
          svg.appendChild(c);
        };
        comet(paths[0].getAttribute('d'), 7, 2.4, '#ffb454');
        comet(paths[1].getAttribute('d'), 5.5, 4.2, '#a9c9f5');
        if (paths[2]) comet(paths[2].getAttribute('d'), 6, 6.1, '#ffd08a');
      }
    }

    const cmd = $('#hero-cmd');
    const out = $('#hero-out');
    if (cmd) {
      const text = cmd.dataset.text || '';
      if (reduceMotion) {
        cmd.textContent = text;
        out && out.classList.add('show');
      } else {
        [...text].forEach((ch, i) => setTimeout(() => { cmd.textContent += ch; }, 1500 + i * 42));
        setTimeout(() => out && out.classList.add('show'), 1500 + text.length * 42 + 350);
      }
    }

    if (!reduceMotion && hero && window.matchMedia('(pointer: fine)').matches) {
      const glows = $$('.hero-glow', hero);
      const graph = $('.hero-graph', hero);
      let raf = 0;
      hero.addEventListener('mousemove', (e) => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const r = hero.getBoundingClientRect();
          const dx = (e.clientX - r.left) / r.width - 0.5;
          const dy = (e.clientY - r.top) / r.height - 0.5;
          glows.forEach((g, i) => { g.style.translate = `${dx * (i ? -40 : 40)}px ${dy * (i ? -30 : 30)}px`; });
          if (graph) graph.style.translate = `${dx * -14}px ${dy * -10}px`;
        });
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Boot                                                                 */
  /* ------------------------------------------------------------------ */

  initHero();
  buildRail();
  update();

  const relayout = () => {
    buildRail();
    lastNode = -2;
    update();
  };
  window.addEventListener('load', relayout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);

  window.ProjectGit = { toast, goTo };
})();
