/* ==========================================================================
   LEGEND OF OOP — MAIN GAME CONTROLLER, STEALTH ASSESSMENT & PORTAL GURU
   ========================================================================== */

(function () {
  const DATA = window.OOP_DATA;
  const HL = window.JavaHighlighter;
  const BATTLE = window.battleEngine;
  const SFX = window.FantasySFX;

  const SESSION_KEY = 'smkn2_oop_session_v3';
  const ROSTER_KEY = 'smkn2_oop_roster_v3';
  const STAGE_ORDER = DATA.stages.map((s) => s.id); // ['s1','s2','s3','s4','s5']

  let session = null;
  let roster = {};
  let selectedHeroId = 'warrior';
  let activeCodexFile = 'Karakter.java';

  /* ========================================================================
     STORAGE & HELPERS
     ======================================================================== */
  function loadStorage() {
    try {
      roster = JSON.parse(localStorage.getItem(ROSTER_KEY) || '{}') || {};
      session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    } catch (_) {
      roster = {};
      session = null;
    }
  }

  function saveStorage() {
    try {
      localStorage.setItem(ROSTER_KEY, JSON.stringify(roster));
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch (_) {}
  }

  function currentStudent() {
    if (!session || !session.studentKey) return null;
    return roster[session.studentKey] || null;
  }

  function getHero(id) {
    return DATA.heroes.find((h) => h.id === id) || DATA.heroes[0];
  }

  function getStage(id) {
    return DATA.stages.find((s) => s.id === id) || DATA.stages[0];
  }

  function calcLevel(xp) {
    return Math.floor((xp || 0) / 140) + 1;
  }

  function calcOverallAverage(pillars = {}) {
    const vals = ['dasar', 'enkapsulasi', 'pewarisan', 'polimorfisme', 'abstraksi']
      .map((k) => pillars[k])
      .filter((v) => typeof v === 'number');
    if (vals.length === 0) return null;
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2500);
  }

  function copyCode(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(`📋 ${label} disalin`)).catch(() => {});
    }
  }

  function initParticles() {
    const wrap = document.getElementById('magic-particles');
    if (!wrap) return;
    wrap.innerHTML = Array.from({ length: 16 }, () => {
      const left = Math.round(Math.random() * 100);
      const dur = (8 + Math.random() * 9).toFixed(1);
      const delay = (Math.random() * 7).toFixed(1);
      return `<span style="left:${left}%; animation-duration:${dur}s; animation-delay:${delay}s;"></span>`;
    }).join('');
  }

  function showScreen(id) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ========================================================================
     1. LOGIN PORTAL (SISWA & GURU)
     ======================================================================== */
  function initLogin() {
    const grid = document.getElementById('avatar-picker-grid');
    if (grid) {
      grid.innerHTML = DATA.heroes
        .map((h, i) => `
          <button type="button" class="avatar-option ${i === 0 ? 'selected' : ''}" data-hero="${h.id}">
            <img src="${h.img}" alt="${h.name}" />
            <strong>${h.name} (${h.cls})</strong>
            <span>${h.trait}</span>
          </button>
        `)
        .join('');

      grid.querySelectorAll('.avatar-option').forEach((btn) => {
        btn.addEventListener('click', () => {
          SFX?.click();
          selectedHeroId = btn.dataset.hero;
          grid.querySelectorAll('.avatar-option').forEach((b) => b.classList.toggle('selected', b === btn));
        });
      });
    }

    const tabS = document.getElementById('tab-login-siswa');
    const tabG = document.getElementById('tab-login-guru');
    const formS = document.getElementById('form-login-siswa');
    const formG = document.getElementById('form-login-guru');

    const switchTab = (mode) => {
      SFX?.click();
      tabS.classList.toggle('active', mode === 'siswa');
      tabG.classList.toggle('active', mode === 'guru');
      formS.style.display = mode === 'siswa' ? 'flex' : 'none';
      formG.style.display = mode === 'guru' ? 'flex' : 'none';
    };
    tabS?.addEventListener('click', () => switchTab('siswa'));
    tabG?.addEventListener('click', () => switchTab('guru'));

    formS?.addEventListener('submit', (e) => {
      e.preventDefault();
      const nama = (document.getElementById('login-nama').value || '').trim();
      const kelas = (document.getElementById('login-kelas').value || '').trim();
      const kelompok = (document.getElementById('login-kelompok').value || '').trim();
      if (!nama || !kelas || !kelompok) return;

      const key = `${nama.toLowerCase()}_${kelas.toLowerCase()}`.replace(/\s+/g, '_');
      if (!roster[key]) {
        roster[key] = {
          key,
          nama,
          kelas,
          kelompok,
          heroId: selectedHeroId,
          xp: 0,
          clearedStages: [],
          relics: [],
          pillars: {},
          tutorialDone: false
        };
      } else {
        roster[key].heroId = selectedHeroId;
        roster[key].kelompok = kelompok;
      }

      session = { role: 'siswa', studentKey: key, previewingAsStudent: false };
      saveStorage();
      SFX?.unlockAudio();
      SFX?.setBgmMode('kingdom');
      SFX?.portalEnter();
      enterStudentRealm();
    });

    document.getElementById('btn-fill-guru-demo')?.addEventListener('click', () => {
      SFX?.click();
      document.getElementById('guru-user').value = 'guru';
      document.getElementById('guru-pass').value = 'smkn2pplg';
    });

    formG?.addEventListener('submit', (e) => {
      e.preventDefault();
      const u = (document.getElementById('guru-user').value || '').trim().toLowerCase();
      const p = (document.getElementById('guru-pass').value || '').trim();
      const errBox = document.getElementById('guru-login-error');
      const matched = DATA.teacherAccounts.find((a) => a.user === u && a.pass === p);
      if (!matched) {
        SFX?.error();
        errBox.style.display = 'block';
        errBox.textContent = 'Username atau password salah.';
        return;
      }
      errBox.style.display = 'none';
      session = { role: 'guru', teacherName: matched.name, previewingAsStudent: false };
      saveStorage();
      SFX?.unlockAudio();
      SFX?.setBgmMode('kingdom');
      SFX?.portalEnter();
      enterTeacherSanctuary();
    });
  }

  /* ========================================================================
     2. STUDENT GAME SHELL, SEQUENTIAL MAP & BATTLE ROUTING
     ======================================================================== */
  function isStageUnlocked(stageId) {
    if (session?.previewingAsStudent) return true;
    const idx = STAGE_ORDER.indexOf(stageId);
    if (idx <= 0) return true;
    const stu = currentStudent();
    if (!stu) return false;
    return stu.clearedStages.includes(STAGE_ORDER[idx - 1]);
  }

  function enterStudentRealm() {
    showScreen('screen-student');
    renderStudentHUD();
    renderWorldMap();
    showStudentView('map');
    syncAudioButtons();

    const stu = currentStudent();
    if (stu && !stu.tutorialDone && !session?.previewingAsStudent) {
      setTimeout(() => startTutorial(), 350);
    }
  }

  function showStudentView(viewName) {
    document.querySelectorAll('.quest-stage-view').forEach((v) => {
      v.classList.toggle('active', v.id === `view-${viewName}`);
    });
    if (viewName === 'battle') {
      SFX?.setBgmMode('battle');
    } else {
      SFX?.setBgmMode('kingdom');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderStudentHUD() {
    const stu = currentStudent();
    if (!stu) return;
    const hero = getHero(stu.heroId);
    const lvl = calcLevel(stu.xp);
    const xpPct = Math.round(((stu.xp % 140) / 140) * 100);

    document.getElementById('hud-avatar-img').src = hero.img;
    document.getElementById('hud-lvl').textContent = `Lv.${lvl}`;
    document.getElementById('hud-name').textContent = stu.nama;
    document.getElementById('hud-class-badge').textContent = `${stu.kelas}`;
    document.getElementById('hud-xp-text').textContent = `${stu.xp} XP`;
    document.getElementById('hud-stage-count').textContent = `${stu.clearedStages.length}/5 Stage`;
    document.getElementById('hud-xp-fill').style.width = `${Math.max(8, xpPct)}%`;

    const backGuru = document.getElementById('btn-back-teacher');
    if (backGuru) backGuru.style.display = session?.previewingAsStudent ? 'inline-flex' : 'none';

    const slots = document.getElementById('hud-relic-slots');
    if (slots) {
      slots.innerHTML = DATA.relics
        .map((r) => {
          const earned = stu.relics.includes(r.id);
          return `<div class="relic-slot ${earned ? 'earned' : ''}" title="${r.name}"><img src="${r.img}" alt="${r.name}" /></div>`;
        })
        .join('');
    }
  }

  function renderWorldMap() {
    const stu = currentStudent();
    if (!stu) return;

    const goalLine = document.getElementById('map-goal-line');
    if (goalLine) {
      goalLine.textContent =
        stu.clearedStages.length >= 5
          ? 'Malakor tumbang! Semua 5 wilayah telah dibebaskan.'
          : `Progres: ${stu.clearedStages.length}/5 Wilayah • Kalahkan penjaga secara berurutan.`;
    }

    // Illustrated Map Pins
    const pinsLayer = document.getElementById('map-pins-layer');
    if (pinsLayer) {
      pinsLayer.innerHTML = DATA.stages
        .map((s, idx) => {
          const done = stu.clearedStages.includes(s.id);
          const unlocked = isStageUnlocked(s.id);
          const isCurrent = unlocked && !done;
          return `
            <button class="map-pin ${done ? 'cleared' : ''} ${isCurrent ? 'current-quest' : ''} ${!unlocked ? 'locked' : ''} ${s.id === 's5' ? 'boss-pin' : ''}"
                    style="left:${s.pinX}; top:${s.pinY};" data-stage="${s.id}">
              <span class="map-pin-badge">${done ? '✓ CLEAR' : unlocked ? s.num : '🔒'}</span>
              <strong>${unlocked ? s.icon : '🔒'} ${s.title}</strong>
              <small>${unlocked ? s.boss.name : `Selesaikan Stage ${idx}`}</small>
            </button>
          `;
        })
        .join('');
    }

    // 5 Quick Stage Cards below map
    const quickGrid = document.getElementById('quest-quick-grid');
    if (quickGrid) {
      quickGrid.innerHTML = DATA.stages
        .map((s, idx) => {
          const done = stu.clearedStages.includes(s.id);
          const unlocked = isStageUnlocked(s.id);
          const isCurrent = unlocked && !done;
          const badgeCls = !unlocked ? '' : s.id === 's5' ? 'gem-crimson' : done ? 'gem-emerald' : '';
          return `
            <button class="quest-quick-card ${done ? 'cleared' : ''} ${isCurrent ? 'current-quest' : ''} ${!unlocked ? 'locked' : ''}" data-stage="${s.id}">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span class="gem-badge ${badgeCls}" style="padding:2px 7px; font-size:0.64rem;">${done ? '✓ CLEAR' : unlocked ? s.num : '🔒'}</span>
                <span style="font-size:1rem;">${unlocked ? s.icon : '🔒'}</span>
              </div>
              <strong style="font-family:var(--font-fantasy); font-size:0.88rem; color:var(--gold-light);">${s.title}</strong>
              <small style="font-size:0.73rem; color:var(--text-body);">${unlocked ? `vs ${s.boss.name}` : `Tuntaskan Stage ${idx}`}</small>
              <span style="font-size:0.69rem; color:var(--teal-main); font-weight:700;">+${s.xp} XP</span>
            </button>
          `;
        })
        .join('');
    }
  }

  function enterStage(stageId) {
    if (!isStageUnlocked(stageId)) {
      const idx = STAGE_ORDER.indexOf(stageId);
      SFX?.error();
      showToast(`🔒 Selesaikan Stage ${idx} dulu.`);
      return;
    }
    const stu = currentStudent();
    if (!stu) return;
    const stage = getStage(stageId);
    const hero = getHero(stu.heroId);

    SFX?.click();
    showStudentView('battle');
    BATTLE.startStage(stage, hero, stu.nama);
  }

  function showVictoryHall() {
    const stu = currentStudent();
    if (!stu) return;
    const hero = getHero(stu.heroId);
    const avg = calcOverallAverage(stu.pillars) || 85;
    const rank = avg >= 86 ? 'RANK S' : avg >= 75 ? 'RANK A' : 'RANK B';

    document.getElementById('victory-hero-img').src = hero.img;
    document.getElementById('victory-summary').innerHTML = `
      <strong>${HL.escapeHtml(stu.nama)}</strong> (${hero.name} — ${hero.cls}) menaklukkan seluruh 5 Wilayah Nusantara Realm!<br/>
      <span class="gem-badge" style="margin-top:8px;">${rank} • Lv.${calcLevel(stu.xp)} • ${stu.xp} XP</span>
    `;
    document.getElementById('victory-relics-row').innerHTML = DATA.relics
      .map((r) => `<img src="${r.img}" alt="${r.name}" title="${r.name}" style="width:58px; height:58px;" />`)
      .join('');
    showStudentView('victory');
  }

  function initBattleBindings() {
    document.getElementById('btn-skill-potion')?.addEventListener('click', () => BATTLE.usePotion());
    document.getElementById('btn-skill-guard')?.addEventListener('click', () => BATTLE.useGuard());
    document.getElementById('btn-skill-ult')?.addEventListener('click', () => BATTLE.useUltimate());

    BATTLE.onStageComplete = (stage, accuracy, goNext, isDefeat = false) => {
      const stu = currentStudent();
      if (!stu) return;

      // Stealth Assessment: record best accuracy per OOP pillar silently
      stu.pillars = stu.pillars || {};
      const prev = stu.pillars[stage.pillarKey];
      if (typeof prev !== 'number' || accuracy > prev) {
        stu.pillars[stage.pillarKey] = accuracy;
      }

      if (!isDefeat) {
        let unlockedRelic = null;
        if (!stu.clearedStages.includes(stage.id)) {
          stu.clearedStages.push(stage.id);
          stu.xp = (stu.xp || 0) + stage.xp;
        }
        if (stage.relic && !stu.relics.includes(stage.relic)) {
          stu.relics.push(stage.relic);
          unlockedRelic = DATA.relics.find((r) => r.id === stage.relic);
        }
        saveStorage();
        renderStudentHUD();
        renderWorldMap();

        if (!goNext && unlockedRelic) {
          const modal = document.getElementById('reward-modal');
          document.getElementById('reward-img').src = unlockedRelic.img;
          document.getElementById('reward-title').textContent = unlockedRelic.name;
          document.getElementById('reward-desc').textContent = `+${stage.xp} XP • ${unlockedRelic.sub}`;
          modal?.classList.add('open');
        }

        if (goNext) {
          const nextIdx = STAGE_ORDER.indexOf(stage.id) + 1;
          if (nextIdx < STAGE_ORDER.length) {
            enterStage(STAGE_ORDER[nextIdx]);
          } else {
            showVictoryHall();
          }
        }
      } else {
        saveStorage();
      }
    };
  }

  /* ========================================================================
     3. ANYTIME CODEX MODAL (GLOSARIUM + 4 FILE JAVA)
     ======================================================================== */
  function initCodex() {
    const modal = document.getElementById('codex-modal');
    const openCodex = () => {
      SFX?.click();
      modal?.classList.add('open');
      renderCodexCode(activeCodexFile);
    };
    const closeCodex = () => {
      SFX?.click();
      modal?.classList.remove('open');
    };

    document.getElementById('btn-open-codex')?.addEventListener('click', openCodex);
    document.getElementById('btn-victory-codex')?.addEventListener('click', openCodex);
    document.getElementById('btn-close-codex')?.addEventListener('click', closeCodex);
    modal?.addEventListener('click', (e) => { if (e.target === modal) closeCodex(); });

    document.querySelectorAll('#codex-tabs .tab-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        SFX?.click();
        const t = btn.dataset.ctab;
        document.querySelectorAll('#codex-tabs .tab-pill').forEach((b) => b.classList.toggle('active', b === btn));
        document.getElementById('codex-pane-gloss').style.display = t === 'gloss' ? 'flex' : 'none';
        document.getElementById('codex-pane-code').style.display = t === 'code' ? 'flex' : 'none';
      });
    });

    function renderGloss(q = '') {
      const grid = document.getElementById('codex-gloss-grid');
      if (!grid) return;
      const kw = q.trim().toLowerCase();
      const items = DATA.glossary.filter(
        (g) => !kw || g.term.toLowerCase().includes(kw) || g.def.toLowerCase().includes(kw) || g.code.toLowerCase().includes(kw)
      );
      grid.innerHTML = items
        .map((g) => `
          <div class="grimoire-card">
            <div class="flex-wrap" style="justify-content:space-between;">
              <strong style="color:var(--gold-light); font-family:var(--font-fantasy); font-size:0.9rem;">${g.term}</strong>
              <span class="gem-badge gem-teal" style="padding:1px 7px; font-size:0.64rem;">${g.cat}</span>
            </div>
            <p style="font-size:0.78rem; color:var(--text-body);">${g.def}</p>
            <code style="font-size:0.72rem; color:var(--teal-main); background:var(--bg-inset); padding:4px 7px; border-radius:6px;">${HL.escapeHtml(g.code)}</code>
          </div>
        `)
        .join('');
    }
    document.getElementById('codex-search')?.addEventListener('input', (e) => renderGloss(e.target.value));
    renderGloss();

    function renderCodexCode(file) {
      activeCodexFile = file;
      const body = document.getElementById('codex-code-lines');
      if (body) body.innerHTML = HL.renderCodeLines(DATA.javaFiles[file] || '');
      document.querySelectorAll('#codex-code-tabs .code-tab-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.file === file);
      });
    }
    document.querySelectorAll('#codex-code-tabs .code-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => { SFX?.click(); renderCodexCode(btn.dataset.file); });
    });
    document.getElementById('btn-copy-codex')?.addEventListener('click', () => {
      copyCode(DATA.javaFiles[activeCodexFile] || '', activeCodexFile);
    });
  }

  /* ========================================================================
     4. 3-STEP INTERACTIVE SPOTLIGHT COACHMARK TOUR (NO OVEREXPLAIN!)
     ======================================================================== */
  let tourActive = false;
  let tourIdx = 0;

  function isVisibleEl(el) {
    if (!el) return false;
    if (window.getComputedStyle(el).display === 'none') return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function getTourSteps() {
    return [
      {
        getTarget: () => {
          const mapBox = document.getElementById('map-stage-box');
          return isVisibleEl(mapBox) ? mapBox : document.getElementById('quest-quick-grid');
        },
        title: '5 Wilayah Berurutan',
        desc: 'Kalahkan penjaga dari Stage 1 sampai Stage 5. Wilayah bergembok 🔒 terbuka otomatis setelah stage sebelumnya tuntas.',
        interactive: false
      },
      {
        getTarget: () => document.getElementById('hud-relics-box'),
        title: '4 Relik OOP',
        desc: 'Kumpulkan 4 Relik dari Stage 1–4. Pakai 📖 Codex di sebelah kanan kapan saja jika butuh referensi sintaks Java.',
        interactive: false
      },
      {
        getTarget: () => {
          const pin = document.querySelector('#map-pins-layer [data-stage="s1"]');
          return isVisibleEl(pin) ? pin : document.querySelector('#quest-quick-grid [data-stage="s1"]');
        },
        title: 'Mulai di Stage 1',
        desc: 'Klik langsung Hutan Instansiasi yang disorot untuk memasuki pertarungan pertama.',
        actionHint: '👆 Klik Stage 1 yang bersinar.',
        interactive: true
      }
    ];
  }

  function positionTour() {
    if (!tourActive) return;
    const step = getTourSteps()[tourIdx];
    const target = step?.getTarget();
    const spot = document.getElementById('tour-spotlight');
    const tip = document.getElementById('tour-tooltip');
    if (!target || !spot || !tip) return;

    const r = target.getBoundingClientRect();
    const pad = 6;
    const sTop = Math.max(4, r.top - pad);
    const sLeft = Math.max(4, r.left - pad);
    const sW = Math.min(window.innerWidth - 8, r.width + pad * 2);
    const sH = Math.min(window.innerHeight - 8, r.height + pad * 2);

    spot.style.top = `${sTop}px`;
    spot.style.left = `${sLeft}px`;
    spot.style.width = `${sW}px`;
    spot.style.height = `${sH}px`;

    const tipW = Math.min(360, window.innerWidth - 24);
    const tipH = tip.offsetHeight || 175;
    let tLeft = Math.max(12, Math.min(window.innerWidth - tipW - 12, sLeft + sW / 2 - tipW / 2));
    let tTop = sTop + sH + 14;
    if (tTop + tipH > window.innerHeight - 12) tTop = sTop - tipH - 14;
    if (tTop < 12) tTop = Math.max(12, window.innerHeight - tipH - 14);

    tip.style.left = `${tLeft}px`;
    tip.style.top = `${tTop}px`;
  }

  function renderTourStep() {
    const steps = getTourSteps();
    const step = steps[tourIdx];
    if (!step) return;
    const target = step.getTarget();
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });

    const blocker = document.getElementById('tour-blocker');
    blocker?.classList.add('open');
    blocker?.classList.toggle('allow-target', Boolean(step.interactive));
    document.getElementById('tour-spotlight')?.classList.add('open');
    document.getElementById('tour-tooltip')?.classList.add('open');

    document.getElementById('tour-step-tag').textContent = `${tourIdx + 1} / ${steps.length}`;
    document.getElementById('tour-dots').innerHTML = steps
      .map((_, i) => `<span class="tour-dot ${i === tourIdx ? 'active' : i < tourIdx ? 'done' : ''}"></span>`)
      .join('');
    document.getElementById('tour-title').textContent = step.title;
    document.getElementById('tour-desc').textContent = step.desc;

    const hint = document.getElementById('tour-action-hint');
    hint.style.display = step.actionHint ? 'block' : 'none';
    hint.textContent = step.actionHint || '';

    document.getElementById('btn-tour-prev').style.visibility = tourIdx === 0 ? 'hidden' : 'visible';
    document.getElementById('btn-tour-next').textContent = tourIdx === steps.length - 1 ? 'Mulai Stage 1 →' : 'Lanjut →';

    positionTour();
    setTimeout(positionTour, 220);
  }

  function startTutorial() {
    showStudentView('map');
    tourActive = true;
    tourIdx = 0;
    SFX?.tutorialStep();
    renderTourStep();
  }

  function closeTutorial(markDone = true, launchStage = null) {
    tourActive = false;
    document.getElementById('tour-blocker')?.classList.remove('open', 'allow-target');
    document.getElementById('tour-spotlight')?.classList.remove('open');
    document.getElementById('tour-tooltip')?.classList.remove('open');

    const stu = currentStudent();
    if (stu && markDone && !stu.tutorialDone) {
      stu.tutorialDone = true;
      saveStorage();
    }
    if (launchStage) enterStage(launchStage);
  }

  /* ========================================================================
     5. PORTAL GURU (STEALTH PER-PILLAR ASSESSMENT DASHBOARD)
     ======================================================================== */
  const gTimer = { idx: 0, sec: 20 * 60, running: false, intId: null };
  const rubricState = { konsep: 4, fungsional: 4, kreativitas: 4, kolaborasi: 4 };

  function fmtTime(s) {
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function enterTeacherSanctuary() {
    showScreen('screen-teacher');
    SFX?.setBgmMode('kingdom');
    document.getElementById('teacher-hud-name').textContent = session?.teacherName || 'Guru PPLG';
    renderTeacherRoster();
    syncAudioButtons();
  }

  function renderTeacherRoster() {
    const tbody = document.getElementById('guru-roster-tbody');
    if (!tbody) return;
    const list = Object.values(roster).filter((s) => s.key !== '__guru_demo__');
    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="10" style="text-align:center; padding:20px; color:var(--text-muted);">Belum ada data pemain. Klik <strong>+ Data Contoh</strong> untuk simulasi.</td></tr>`;
      return;
    }

    const fmtCell = (val) => (typeof val === 'number' ? `${val}` : '—');
    tbody.innerHTML = list
      .map((s) => {
        const p = s.pillars || {};
        const avg = calcOverallAverage(p);
        let kktp = `<span class="gem-badge">Proses</span>`;
        if (typeof avg === 'number') {
          if (avg >= 86) kktp = `<span class="gem-badge gem-emerald">Pengayaan</span>`;
          else if (avg >= 75) kktp = `<span class="gem-badge gem-teal">Tuntas</span>`;
          else kktp = `<span class="gem-badge gem-crimson">Remedial</span>`;
        }
        return `
          <tr>
            <td><strong>${HL.escapeHtml(s.nama)}</strong></td>
            <td>${HL.escapeHtml(s.kelas)} / ${HL.escapeHtml(s.kelompok)}</td>
            <td>${s.clearedStages.length}/5</td>
            <td>${fmtCell(p.dasar)}</td>
            <td>${fmtCell(p.enkapsulasi)}</td>
            <td>${fmtCell(p.pewarisan)}</td>
            <td>${fmtCell(p.polimorfisme)}</td>
            <td>${fmtCell(p.abstraksi)}</td>
            <td><strong>${avg !== null ? avg : '—'}</strong></td>
            <td>${kktp}</td>
          </tr>
        `;
      })
      .join('');
  }

  function initTeacherPortal() {
    document.querySelectorAll('#guru-tabs .tab-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        SFX?.click();
        const t = btn.dataset.gtab;
        document.querySelectorAll('#guru-tabs .tab-pill').forEach((b) => b.classList.toggle('active', b === btn));
        ['roster', 'rubrik', 'bank'].forEach((k) => {
          const el = document.getElementById(`gtab-${k}`);
          if (el) el.style.display = k === t ? 'flex' : 'none';
        });
      });
    });

    document.getElementById('btn-seed-students')?.addEventListener('click', () => {
      SFX?.heal();
      [
        { key: 'demo_raka', nama: 'Raka Pratama', kelas: 'X PPLG 1', kelompok: 'Kel 1', heroId: 'warrior', xp: 770, clearedStages: ['s1','s2','s3','s4','s5'], relics: ['r_dasar','r_encap','r_inherit','r_poly'], pillars: { dasar: 100, enkapsulasi: 92, pewarisan: 88, polimorfisme: 90, abstraksi: 95 }, tutorialDone: true },
        { key: 'demo_nadia', nama: 'Nadia Kusuma', kelas: 'X PPLG 1', kelompok: 'Kel 2', heroId: 'mage', xp: 520, clearedStages: ['s1','s2','s3','s4'], relics: ['r_dasar','r_encap','r_inherit','r_poly'], pillars: { dasar: 85, enkapsulasi: 80, pewarisan: 78, polimorfisme: 80 }, tutorialDone: true },
        { key: 'demo_bagas', nama: 'Bagas Saputra', kelas: 'X PPLG 1', kelompok: 'Kel 3', heroId: 'archer', xp: 220, clearedStages: ['s1','s2'], relics: ['r_dasar','r_encap'], pillars: { dasar: 75, enkapsulasi: 60, pewarisan: 55 }, tutorialDone: true }
      ].forEach((s) => { roster[s.key] = s; });
      saveStorage();
      renderTeacherRoster();
      showToast('Data simulasi 3 siswa ditambahkan.');
    });

    document.getElementById('btn-print-rekap')?.addEventListener('click', () => window.print());
    document.getElementById('btn-clear-roster')?.addEventListener('click', () => {
      roster = {};
      saveStorage();
      renderTeacherRoster();
      showToast('Rekap siswa dikosongkan.');
    });

    // 4 JP Timer
    const phasesWrap = document.getElementById('guru-timer-phases');
    function renderGTimer() {
      const t = fmtTime(gTimer.sec);
      document.getElementById('guru-timer-val').textContent = t;
      document.getElementById('guru-timer-big').textContent = t;
      document.getElementById('guru-timer-desc').textContent = `${DATA.timerPhases[gTimer.idx].label} (${DATA.timerPhases[gTimer.idx].mins}m): ${DATA.timerPhases[gTimer.idx].desc}`;
      document.getElementById('btn-gt-start').textContent = gTimer.running ? '⏸ Jeda' : '▶ Mulai';
    }
    if (phasesWrap) {
      phasesWrap.innerHTML = DATA.timerPhases
        .map((p, i) => `<button class="rpg-btn rpg-btn-sm gt-phase" data-idx="${i}">${p.label} (${p.mins}m)</button>`)
        .join('');
      phasesWrap.querySelectorAll('.gt-phase').forEach((b) => {
        b.addEventListener('click', () => {
          clearInterval(gTimer.intId);
          gTimer.running = false;
          gTimer.idx = Number(b.dataset.idx);
          gTimer.sec = DATA.timerPhases[gTimer.idx].mins * 60;
          renderGTimer();
        });
      });
    }
    document.getElementById('btn-guru-timer-toggle')?.addEventListener('click', () => {
      const bar = document.getElementById('guru-timer-bar');
      if (bar) bar.style.display = bar.style.display === 'none' ? 'block' : 'none';
    });
    document.getElementById('btn-gt-start')?.addEventListener('click', () => {
      if (gTimer.running) {
        clearInterval(gTimer.intId);
        gTimer.running = false;
      } else {
        gTimer.running = true;
        gTimer.intId = setInterval(() => {
          if (gTimer.sec > 0) { gTimer.sec--; renderGTimer(); }
          else { clearInterval(gTimer.intId); gTimer.running = false; SFX?.victory(); showToast('Waktu fase selesai.'); renderGTimer(); }
        }, 1000);
      }
      renderGTimer();
    });
    document.getElementById('btn-gt-reset')?.addEventListener('click', () => {
      clearInterval(gTimer.intId);
      gTimer.running = false;
      gTimer.sec = DATA.timerPhases[gTimer.idx].mins * 60;
      renderGTimer();
    });
    renderGTimer();

    document.getElementById('btn-guru-projector')?.addEventListener('click', () => {
      document.body.classList.toggle('projector-mode');
    });

    document.getElementById('btn-guru-preview-game')?.addEventListener('click', () => {
      const demoKey = '__guru_demo__';
      roster[demoKey] = {
        key: demoKey, nama: 'Demo Guru', kelas: 'Proyektor', kelompok: 'Guru',
        heroId: 'warrior', xp: 400, clearedStages: [], relics: [], pillars: {}, tutorialDone: true
      };
      session.studentKey = demoKey;
      session.previewingAsStudent = true;
      saveStorage();
      enterStudentRealm();
    });

    // Rubric Calculator
    const rubWrap = document.getElementById('guru-rubric-sliders');
    function recalcRubric() {
      let proj = 0;
      DATA.rubricCriteria.forEach((c) => { proj += (rubricState[c.id] / 4) * c.weight; });
      const sum = Math.min(100, Math.max(0, Number(document.getElementById('gr-sumatif')?.value || 0)));
      const fmt = Math.min(100, Math.max(0, Number(document.getElementById('gr-formatif')?.value || 0)));
      const fin = proj * 0.5 + sum * 0.3 + fmt * 0.2;
      document.getElementById('gr-final-val').textContent = fin.toFixed(1);
      const pill = document.getElementById('gr-kktp-pill');
      if (fin >= 86) { pill.className = 'gem-badge gem-emerald'; pill.textContent = 'Pengayaan (≥86)'; }
      else if (fin >= 75) { pill.className = 'gem-badge gem-teal'; pill.textContent = 'Tuntas (75–85)'; }
      else { pill.className = 'gem-badge gem-crimson'; pill.textContent = 'Remedial (<75)'; }
    }
    if (rubWrap) {
      rubWrap.innerHTML = DATA.rubricCriteria
        .map((c) => `
          <div class="fantasy-subcard">
            <div class="flex-wrap" style="justify-content:space-between; margin-bottom:5px;">
              <strong style="font-size:0.84rem;">${c.name} (${c.weight}%)</strong>
              <span id="gr-lbl-${c.id}" class="gem-badge">4 / 4</span>
            </div>
            <input type="range" min="1" max="4" value="4" data-rc="${c.id}" style="width:100%; accent-color:var(--gold-main);" />
          </div>
        `)
        .join('');
      rubWrap.querySelectorAll('input[type="range"]').forEach((r) => {
        r.addEventListener('input', () => {
          rubricState[r.dataset.rc] = Number(r.value);
          document.getElementById(`gr-lbl-${r.dataset.rc}`).textContent = `${r.value} / 4`;
          recalcRubric();
        });
      });
    }
    document.getElementById('gr-sumatif')?.addEventListener('input', recalcRubric);
    document.getElementById('gr-formatif')?.addEventListener('input', recalcRubric);
    recalcRubric();

    // Answer Key Bank for all 5 Stages
    const bankGrid = document.getElementById('guru-bank-grid');
    if (bankGrid) {
      bankGrid.innerHTML = DATA.stages
        .map((s) => `
          <div class="fantasy-subcard">
            <strong style="color:var(--gold-light); display:block; margin-bottom:6px;">${s.num} • ${s.pillarName}</strong>
            <ul style="padding-left:16px; font-size:0.78rem; color:var(--text-body); display:flex; flex-direction:column; gap:4px;">
              ${s.challenges.map((c) => `<li><strong>${HL.escapeHtml(c.opts[c.ans])}</strong> — ${HL.escapeHtml(c.note)}</li>`).join('')}
            </ul>
          </div>
        `)
        .join('');
    }
  }

  /* ========================================================================
     GLOBAL BINDINGS & AUDIO SYNC
     ======================================================================== */
  function syncAudioButtons() {
    const bgmOn = SFX?.isBgmEnabled();
    const sfxOn = SFX?.isEnabled();
    ['btn-bgm-toggle', 'btn-guru-bgm'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = bgmOn ? '🎵' : '🔇';
      el.classList.toggle('audio-pill-on', Boolean(bgmOn));
    });
    ['btn-sfx-toggle', 'btn-guru-sfx'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = sfxOn ? '🔊' : '🔇';
      el.classList.toggle('audio-pill-on', Boolean(sfxOn));
    });
  }

  function bindGlobal() {
    document.body.addEventListener('pointerdown', () => SFX?.unlockAudio(), { once: true });

    document.body.addEventListener('click', (e) => {
      const stageBtn = e.target.closest('[data-stage]');
      if (stageBtn) {
        const sid = stageBtn.dataset.stage;
        if (tourActive && sid === 's1') {
          SFX?.portalEnter();
          closeTutorial(true, 's1');
          return;
        }
        enterStage(sid);
        return;
      }

      const viewBtn = e.target.closest('[data-view]');
      if (viewBtn) {
        SFX?.click();
        showStudentView(viewBtn.dataset.view);
      }
    });

    document.getElementById('btn-reward-close')?.addEventListener('click', () => {
      SFX?.click();
      document.getElementById('reward-modal')?.classList.remove('open');
    });

    // 3-Step Spotlight Tour controls
    document.getElementById('btn-open-tutorial')?.addEventListener('click', () => startTutorial());
    document.getElementById('btn-tour-skip')?.addEventListener('click', () => { SFX?.click(); closeTutorial(true, null); });
    document.getElementById('btn-tour-prev')?.addEventListener('click', () => {
      if (tourIdx > 0) { tourIdx--; SFX?.click(); renderTourStep(); }
    });
    document.getElementById('btn-tour-next')?.addEventListener('click', () => {
      const steps = getTourSteps();
      if (tourIdx < steps.length - 1) { tourIdx++; SFX?.tutorialStep(); renderTourStep(); }
      else { SFX?.portalEnter(); closeTutorial(true, 's1'); }
    });
    window.addEventListener('resize', positionTour);
    window.addEventListener('scroll', positionTour, { passive: true });

    // Audio toggles
    const toggleBgm = () => { SFX?.toggleBgm(); syncAudioButtons(); };
    const toggleSfx = () => { SFX?.toggle(); syncAudioButtons(); };
    document.getElementById('btn-bgm-toggle')?.addEventListener('click', toggleBgm);
    document.getElementById('btn-guru-bgm')?.addEventListener('click', toggleBgm);
    document.getElementById('btn-sfx-toggle')?.addEventListener('click', toggleSfx);
    document.getElementById('btn-guru-sfx')?.addEventListener('click', toggleSfx);

    document.getElementById('btn-back-teacher')?.addEventListener('click', () => {
      SFX?.click();
      session.previewingAsStudent = false;
      saveStorage();
      enterTeacherSanctuary();
    });

    const logout = () => {
      SFX?.click();
      closeTutorial(false, null);
      session = null;
      document.body.classList.remove('projector-mode');
      saveStorage();
      showScreen('screen-login');
    };
    document.getElementById('btn-logout-student')?.addEventListener('click', logout);
    document.getElementById('btn-logout-guru')?.addEventListener('click', logout);
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadStorage();
    initParticles();
    initLogin();
    initBattleBindings();
    initCodex();
    initTeacherPortal();
    bindGlobal();

    if (session?.role === 'guru' && !session.previewingAsStudent) {
      enterTeacherSanctuary();
    } else if (session?.studentKey && roster[session.studentKey]) {
      enterStudentRealm();
    } else {
      showScreen('screen-login');
    }
  });
})();
