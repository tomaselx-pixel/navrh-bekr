(() => {
  'use strict';

  // Mobile navigation
  const burger = document.querySelector('.burger');
  const mobnav = document.getElementById('mobnav');
  if (burger && mobnav) {
    const setOpen = (open) => {
      mobnav.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    };
    burger.addEventListener('click', () => setOpen(!mobnav.classList.contains('is-open')));
    mobnav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobnav.classList.contains('is-open')) setOpen(false);
    });
  }

  // Hero CAD Blueprint -> Concrete Kitchen Photo Scroll Reveal
  const hero = document.getElementById('hero');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rulerFill = document.querySelector('.ruler__fill');
  const stageLabel = document.getElementById('hero-stage-label');
  const stepEls = document.querySelectorAll('.ruler__steps span');

  if (hero) {
    hero.querySelectorAll('.bp-line').forEach((el, idx) => {
      const len = Math.ceil(el.getTotalLength ? el.getTotalLength() : 260);
      el.style.setProperty('--len', String(len));
      el.style.setProperty('--d', ((idx % 16) * 0.045).toFixed(3) + 's');
    });
    requestAnimationFrame(() => hero.classList.add('is-ready'));

    const applyProgress = (p) => {
      const cl = Math.max(0, Math.min(1, p));
      if (rulerFill) rulerFill.style.width = (cl * 100).toFixed(1) + '%';

      const stageIdx = cl < 0.25 ? 0 : cl < 0.78 ? 1 : 2;
      const stageNames = [
        '01 / 3D návrh & výkres',
        '02 / Konstrukce & materiály',
        '03 / Hotová betonová kuchyň'
      ];
      if (stageLabel) stageLabel.textContent = stageNames[stageIdx];
      stepEls.forEach((s, i) => s.classList.toggle('is-active', i === stageIdx));

      hero.querySelectorAll('.hero__svg').forEach(svg => {
        const masks = svg.querySelectorAll('.reveal-poly');
        const total = masks.length;
        masks.forEach((poly, i) => {
          const start = 0.04 + (i / total) * 0.72;
          const span = 0.21;
          const local = Math.max(0, Math.min(1, (cl - start) / span));
          const eased = local * local * (3 - 2 * local);
          poly.setAttribute('fill-opacity', eased.toFixed(3));
        });

        const bpGroup = svg.querySelector('.bp-lines');
        if (bpGroup) {
          const lineOp = cl < 0.55 ? 1 - cl * 0.36 : Math.max(0.08, 0.80 - (cl - 0.55) * 1.6);
          bpGroup.setAttribute('opacity', lineOp.toFixed(3));
        }

        const tagGroup = svg.querySelector('.bp-tags');
        if (tagGroup) {
          const tagOp = Math.max(0, 1 - Math.max(0, cl - 0.35) * 2.4);
          tagGroup.setAttribute('opacity', tagOp.toFixed(3));
        }

        const ledGroup = svg.querySelector('.led-glows');
        if (ledGroup) {
          const gOp = Math.max(0, Math.min(1, (cl - 0.68) / 0.26));
          ledGroup.setAttribute('opacity', gOp.toFixed(3));
        }
      });
    };

    if (reduced) {
      applyProgress(1);
    } else {
      let ticking = false;
      const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
          const rect = hero.getBoundingClientRect();
          const hdr = 80;
          const travel = Math.max(1, hero.offsetHeight - (window.innerHeight - hdr));
          const progress = Math.max(0, Math.min(1, (hdr - rect.top) / travel));
          applyProgress(progress);
        });
      };
      window.__setHeroProgress = applyProgress;
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      onScroll();
    }
  }

  // Gallery filter
  const filterBtns = document.querySelectorAll('.fbtn');
  const galItems = Array.from(document.querySelectorAll('.gal__item'));
  const applyFilter = (cat) => {
    filterBtns.forEach(b => {
      const active = b.dataset.filter === cat;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    galItems.forEach(it => {
      const match = cat === 'vse' || it.dataset.cat === cat;
      it.classList.toggle('is-hidden', !match);
    });
  };
  filterBtns.forEach(btn => btn.addEventListener('click', () => applyFilter(btn.dataset.filter || 'vse')));

  // Service card links that jump to filtered gallery
  document.querySelectorAll('[data-jump-filter]').forEach(a => {
    a.addEventListener('click', () => {
      const cat = a.getAttribute('data-jump-filter');
      if (cat) applyFilter(cat);
    });
  });

  // Lightbox
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCap = document.getElementById('lb-cap');
  const lbCount = document.getElementById('lb-count');
  let visibleList = [];
  let curIdx = 0;

  const renderLb = () => {
    const item = visibleList[curIdx];
    if (!item || !lbImg) return;
    lbImg.src = item.dataset.full || '';
    lbImg.alt = item.dataset.title || '';
    if (lbCap) lbCap.textContent = item.dataset.title || '';
    if (lbCount) lbCount.textContent = (curIdx + 1) + ' / ' + visibleList.length;
  };
  const openLb = (item) => {
    visibleList = galItems.filter(el => !el.classList.contains('is-hidden'));
    curIdx = Math.max(0, visibleList.indexOf(item));
    renderLb();
    if (lb) {
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      const closeBtn = lb.querySelector('.lb__close');
      if (closeBtn) closeBtn.focus();
    }
  };
  const closeLb = () => {
    if (!lb) return;
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  galItems.forEach(it => it.addEventListener('click', () => openLb(it)));
  if (lb) {
    lb.querySelector('.lb__close')?.addEventListener('click', closeLb);
    lb.querySelector('.lb__prev')?.addEventListener('click', () => {
      curIdx = (curIdx - 1 + visibleList.length) % visibleList.length;
      renderLb();
    });
    lb.querySelector('.lb__next')?.addEventListener('click', () => {
      curIdx = (curIdx + 1) % visibleList.length;
      renderLb();
    });
    lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
    window.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') { curIdx = (curIdx - 1 + visibleList.length) % visibleList.length; renderLb(); }
      if (e.key === 'ArrowRight') { curIdx = (curIdx + 1) % visibleList.length; renderLb(); }
    });
  }

  // Demo inquiry form validation (sends nothing)
  const form = document.getElementById('poptavka-form');
  const demoBox = document.getElementById('form-demo');
  if (form && demoBox) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      const fields = [
        { id: 'f-jmeno', msg: 'Zadejte prosím vaše jméno.' },
        { id: 'f-kontakt', msg: 'Zadejte e-mail nebo telefon, na který se můžeme ozvat.' },
        { id: 'f-zprava', msg: 'Popište prosím stručně vaši poptávku.' },
      ];
      fields.forEach(({ id, msg }) => {
        const inp = document.getElementById(id);
        const err = document.getElementById(id + '-err');
        const val = inp ? inp.value.trim() : '';
        if (!val) {
          ok = false;
          if (err) err.textContent = msg;
          inp?.setAttribute('aria-invalid', 'true');
        } else {
          if (err) err.textContent = '';
          inp?.removeAttribute('aria-invalid');
        }
      });
      if (ok) {
        demoBox.classList.add('is-visible');
        demoBox.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
      }
    });
  }
})();
