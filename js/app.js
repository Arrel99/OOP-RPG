/* ==========================================================================
   LEGEND OF OOP: NUSANTARA REALM — MAIN GAME & PORTAL CONTROLLER
   Login Siswa & Guru • Peta Kerajaan • 5 Playable Quests • Boss Battle • SFX
   ========================================================================== */

(function () {
  const DATA = window.OOP_DATA;
  const HL = window.JavaHighlighter;
  const SIM = window.rpgSimulator;
  const SFX = window.FantasySFX;

  const SESSION_KEY = 'smkn2_oop_session_v2';
  const ROSTER_KEY = 'smkn2_oop_roster_v2';

  let session = null; // { role: 'siswa'|'guru', studentKey?, teacherName?, previewingAsStudent? }
  let roster = {};    // { [key]: StudentProfile }
  let selectedAvatarId = 'warrior';
  let activeView = 'map';

  /* ========================================================================
     STORAGE & ROSTER HELPERS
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

  function getHeroById(id) {
    return DATA.heroes.find((h) => h.id === id) || DATA.heroes[0];
  }

  function calcLevel(xp) {
    return Math.floor((xp || 0) / 150) + 1;
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function copyCode(text, label = 'Kode Java') {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(`📋 ${label} disalin!`)).catch(() => {});
    }
  }

  function openRewardModal(img, title, desc) {
    SFX?.victory();
    const m = document.getElementById('reward-modal');
    if (!m) return;
    document.getElementById('reward-img').src = img;
    document.getElementById('reward-title').textContent = title;
    document.getElementById('reward-desc').textContent = desc;
    m.classList.add('open');
  }

  function awardQuest(questId, xpBonus, relicId) {
    const stu = currentStudent();
    if (!stu) return;
    let newlyCleared = false;
    if (!stu.clearedQuests.includes(questId)) {
      stu.clearedQuests.push(questId);
      stu.xp = (stu.xp || 0) + xpBonus;
      newlyCleared = true;
    }
    let newlyRelic = null;
    if (relicId && !stu.relics.includes(relicId)) {
      stu.relics.push(relicId);
      newlyRelic = DATA.relics.find((r) => r.id === relicId);
    }
    saveStorage();
    renderStudentHUD();
    renderWorldMap();

    if (newlyRelic) {
      openRewardModal(
        newlyRelic.img,
        `Relik Diperoleh: ${newlyRelic.name}!`,
        `Selamat ${stu.nama}! Kamu mendapatkan +${xpBonus} XP dan membuka Relik "${newlyRelic.name}" (${newlyRelic.sub}).`
      );
    } else if (newlyCleared) {
      SFX?.victory();
      showToast(`✨ Quest selesai! +${xpBonus} XP diperoleh!`);
    }
  }

  /* ========================================================================
     AMBIENT FLOATING MAGIC PARTICLES
     ======================================================================== */
  function initParticles() {
    const wrap = document.getElementById('magic-particles');
    if (!wrap) return;
    const sparks = [];
    for (let i = 0; i < 18; i++) {
      const left = Math.round(Math.random() * 100);
      const dur = (8 + Math.random() * 10).toFixed(1);
      const delay = (Math.random() * 8).toFixed(1);
      sparks.push(`<span style="left:${left}%; animation-duration:${dur}s; animation-delay:${delay}s;"></span>`);
    }
    wrap.innerHTML = sparks.join('');
  }

  /* ========================================================================
     SCREEN SWITCHER & LOGIN PORTAL (SISWA & GURU)
     ======================================================================== */
  function showScreen(id) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function initLoginPortal() {
    // Render 4 Hero Avatars
    const grid = document.getElementById('avatar-picker-grid');
    if (grid) {
      grid.innerHTML = DATA.heroes
        .map((h, i) => `
          <button type="button" class="avatar-option ${i === 0 ? 'selected' : ''}" data-hero="${h.id}">
            <img src="${h.img}" alt="${h.name}" />
            <strong>${h.name}</strong>
            <span>${h.cls}</span>
          </button>
        `)
        .join('');

      grid.querySelectorAll('.avatar-option').forEach((btn) => {
        btn.addEventListener('click', () => {
          SFX?.click();
          selectedAvatarId = btn.dataset.hero;
          grid.querySelectorAll('.avatar-option').forEach((b) => b.classList.toggle('selected', b === btn));
        });
      });
    }

    // Switch Siswa vs Guru Login Tabs
    const tabSiswa = document.getElementById('tab-login-siswa');
    const tabGuru = document.getElementById('tab-login-guru');
    const formSiswa = document.getElementById('form-login-siswa');
    const formGuru = document.getElementById('form-login-guru');

    function setPortalTab(mode) {
      SFX?.click();
      tabSiswa.classList.toggle('active', mode === 'siswa');
      tabGuru.classList.toggle('active', mode === 'guru');
      formSiswa.style.display = mode === 'siswa' ? 'flex' : 'none';
      formGuru.style.display = mode === 'guru' ? 'flex' : 'none';
    }
    tabSiswa?.addEventListener('click', () => setPortalTab('siswa'));
    tabGuru?.addEventListener('click', () => setPortalTab('guru'));

    // Student Login Submit
    formSiswa?.addEventListener('submit', (e) => {
      e.preventDefault();
      const nama = (document.getElementById('login-nama').value || '').trim();
      if (!nama) return;
      const kelas = document.getElementById('login-kelas').value;
      const kelompok = document.getElementById('login-kelompok').value;
      const style = document.getElementById('login-style').value;
      const key = `${nama.toLowerCase()}_${kelas.toLowerCase()}`.replace(/\s+/g, '_');

      if (!roster[key]) {
        roster[key] = {
          key,
          nama,
          kelas,
          kelompok,
          heroId: selectedAvatarId,
          style,
          xp: 20,
          clearedQuests: [],
          relics: [],
          diagScore: null,
          bossScore: null,
          lkpdChecks: {},
          refFav: '',
          refAsk: '',
          tutorialDone: false
        };
      } else {
        roster[key].heroId = selectedAvatarId;
        roster[key].kelompok = kelompok;
        roster[key].style = style;
      }

      session = { role: 'siswa', studentKey: key, previewingAsStudent: false };
      saveStorage();
      SFX?.unlockAudio();
      SFX?.setBgmMode('kingdom');
      SFX?.portalEnter();
      enterStudentRealm();
    });

    // Teacher Demo Fill & Login
    document.getElementById('btn-fill-guru-demo')?.addEventListener('click', () => {
      SFX?.click();
      document.getElementById('guru-user').value = 'guru';
      document.getElementById('guru-pass').value = 'smkn2pplg';
    });

    formGuru?.addEventListener('submit', (e) => {
      e.preventDefault();
      const u = (document.getElementById('guru-user').value || '').trim().toLowerCase();
      const p = (document.getElementById('guru-pass').value || '').trim();
      const errBox = document.getElementById('guru-login-error');

      const matched = DATA.teacherAccounts.find((acc) => acc.user === u && acc.pass === p);
      if (!matched) {
        SFX?.error();
        if (errBox) {
          errBox.style.display = 'block';
          errBox.textContent = '✕ Username atau kata sandi tidak cocok! Coba klik tombol "Isi Demo (guru / smkn2pplg)".';
        }
        return;
      }

      if (errBox) errBox.style.display = 'none';
      session = { role: 'guru', teacherName: matched.name, previewingAsStudent: false };
      saveStorage();
      SFX?.unlockAudio();
      SFX?.setBgmMode('kingdom');
      SFX?.portalEnter();
      enterTeacherSanctuary();
    });
  }

  /* ========================================================================
     STUDENT REALM (HUD, WORLD MAP & VIEW ROUTING)
     ======================================================================== */
  function enterStudentRealm() {
    showScreen('screen-student');
    renderStudentHUD();
    renderWorldMap();
    switchStudentView('map');
    initQuest1State();
    initQuest2Forge();
    initQuest4Boss();
    renderQuest5LKPD();
    syncAudioButtons();

    const stu = currentStudent();
    if (stu && !stu.tutorialDone && !session?.previewingAsStudent) {
      setTimeout(() => startTutorial(), 350);
    }
  }

  function renderStudentHUD() {
    const stu = currentStudent();
    if (!stu) return;
    const hero = getHeroById(stu.heroId);
    const lvl = calcLevel(stu.xp);
    const xpInLvl = (stu.xp || 0) % 150;
    const xpPct = Math.round((xpInLvl / 150) * 100);

    document.getElementById('hud-avatar-img').src = hero.img;
    document.getElementById('hud-lvl').textContent = `Lv.${lvl}`;
    document.getElementById('hud-name').textContent = stu.nama;
    document.getElementById('hud-class-badge').textContent = `${stu.kelas} • ${stu.kelompok}`;
    document.getElementById('hud-xp-text').textContent = `${stu.xp || 0} XP`;
    document.getElementById('hud-quest-count').textContent = `${stu.clearedQuests.length}/5 Quest`;
    document.getElementById('hud-xp-fill').style.width = `${Math.max(8, xpPct)}%`;

    const backTeacher = document.getElementById('btn-back-teacher');
    if (backTeacher) backTeacher.style.display = session?.previewingAsStudent ? 'inline-flex' : 'none';

    // 4 Relic Slots
    const slots = document.getElementById('hud-relic-slots');
    if (slots) {
      slots.innerHTML = DATA.relics
        .map((r) => {
          const earned = stu.relics.includes(r.id);
          return `<div class="relic-slot ${earned ? 'earned' : ''}" title="${r.name} (${earned ? 'Dimiliki!' : 'Belum terbuka'})"><img src="${r.img}" alt="${r.name}" /></div>`;
        })
        .join('');
    }
  }

  function renderWorldMap() {
    const stu = currentStudent();
    if (!stu) return;

    // Pins on illustrated Fantasy Map
    const pinsLayer = document.getElementById('map-pins-layer');
    if (pinsLayer) {
      pinsLayer.innerHTML = DATA.quests
        .map((q) => {
          const done = stu.clearedQuests.includes(q.id);
          return `
            <button class="map-pin ${done ? 'cleared' : ''} ${q.boss ? 'boss-pin' : ''}"
                    style="left:${q.pinX}; top:${q.pinY};" data-view="${q.id}">
              <span class="map-pin-badge">${done ? '✓ SELESAI' : q.num}</span>
              <strong>${q.icon} ${q.title}</strong>
              <small>${q.sub}</small>
            </button>
          `;
        })
        .join('');
    }

    // Quick Quest Cards below map
    const quickGrid = document.getElementById('quest-quick-grid');
    if (quickGrid) {
      quickGrid.innerHTML = DATA.quests
        .map((q) => {
          const done = stu.clearedQuests.includes(q.id);
          return `
            <button class="quest-quick-card ${done ? 'cleared' : ''}" data-view="${q.id}">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span class="gem-badge ${q.boss ? 'gem-crimson' : done ? 'gem-emerald' : ''}" style="padding:2px 8px; font-size:0.65rem;">${done ? '✓ SELESAI' : q.num}</span>
                <span style="font-size:1.1rem;">${q.icon}</span>
              </div>
              <strong style="font-family:var(--font-fantasy); font-size:0.9rem; color:var(--gold-light);">${q.title}</strong>
              <small style="font-size:0.74rem; color:var(--text-body);">${q.sub}</small>
              <span style="font-size:0.7rem; color:var(--teal-main); font-weight:700;">Hadiah: +${q.xp} XP</span>
            </button>
          `;
        })
        .join('');
    }

    // Dynamic Mentor Hint
    const nextQuest = DATA.quests.find((q) => !stu.clearedQuests.includes(q.id)) || DATA.quests[2];
    const styleChip = document.getElementById('mentor-style-chip');
    const dialogue = document.getElementById('mentor-dialogue');
    const nextBtn = document.getElementById('btn-mentor-next-quest');

    if (styleChip) styleChip.textContent = `Gaya: ${stu.style}`;
    if (dialogue) {
      if (stu.clearedQuests.length === 0) {
        dialogue.innerHTML = `Halo <strong>${HL.escapeHtml(stu.nama)}</strong>! Mulailah dari <strong>Quest 1: Gerbang Pelatihan</strong> untuk mengalahkan Goblin Bug dan membuka Relik pertamamu!`;
      } else if (stu.clearedQuests.length < 4) {
        dialogue.innerHTML = `Bagus sekali, <strong>${HL.escapeHtml(stu.nama)}</strong>! Kamu sudah meraih ${stu.relics.length}/4 Relik OOP. Lanjutkan ke <strong>${nextQuest.title}</strong> (${nextQuest.sub})!`;
      } else {
        dialogue.innerHTML = `Luar biasa, Legenda OOP <strong>${HL.escapeHtml(stu.nama)}</strong>! Semua Relik telah bersinar. Kamu dapat mengulang duel Koloseum atau eksplorasi <strong>Menara Pengayaan</strong> di Quest 5!`;
      }
    }
    if (nextBtn) {
      nextBtn.dataset.view = nextQuest.id;
      nextBtn.textContent = `▶ Buka ${nextQuest.title}`;
    }
  }

  function switchStudentView(viewId) {
    activeView = viewId;
    document.querySelectorAll('.quest-stage-view').forEach((v) => {
      v.classList.toggle('active', v.id === `view-${viewId}`);
    });
    if (viewId === 'q3' || viewId === 'q4') {
      SFX?.setBgmMode('battle');
    } else {
      SFX?.setBgmMode('kingdom');
    }
    if (viewId === 'q3') {
      SIM.renderAll();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ========================================================================
     QUEST 1: GERBANG PELATIHAN (PEMANTIK + GOBLIN BUG DIAGNOSTIK B.1)
     ======================================================================== */
  let q1Idx = 0;
  let q1Correct = 0;
  let q1GoblinHp = 100;
  let q1Locked = false;

  function initQuest1UI() {
    const pGrid = document.getElementById('q1-pemantik-grid');
    if (pGrid) {
      pGrid.innerHTML = DATA.pemantik
        .map((p, i) => `
          <div class="fantasy-subcard" style="cursor:pointer;" id="q1-pem-${i}">
            <span class="gem-badge gem-violet" style="margin-bottom:6px;">${p.tag}</span>
            <p style="font-size:0.86rem; color:var(--text-bright); font-weight:600;">"${p.q}"</p>
            <p class="q1-pem-ans" style="display:none; margin-top:8px; padding-top:8px; border-top:1px dashed rgba(232,184,75,0.3); font-size:0.82rem; color:var(--teal-main);">✨ ${p.ans}</p>
            <small style="display:block; margin-top:8px; color:var(--gold-main); font-weight:700;">Klik untuk intip rahasia →</small>
          </div>
        `)
        .join('');

      DATA.pemantik.forEach((_, i) => {
        document.getElementById(`q1-pem-${i}`)?.addEventListener('click', (e) => {
          SFX?.click();
          const ans = e.currentTarget.querySelector('.q1-pem-ans');
          if (ans) ans.style.display = ans.style.display === 'none' ? 'block' : 'none';
        });
      });
    }
  }

  function initQuest1State() {
    q1Idx = 0;
    q1Correct = 0;
    q1GoblinHp = 100;
    q1Locked = false;
    renderQuest1Card();
  }

  function renderQuest1Card() {
    const hpEl = document.getElementById('q1-goblin-hp');
    const barEl = document.getElementById('q1-goblin-bar');
    const scoreEl = document.getElementById('q1-score-badge');
    const progEl = document.getElementById('q1-progress-pill');
    const stage = document.getElementById('q1-quiz-stage');

    if (hpEl) hpEl.textContent = `${q1GoblinHp} / 100`;
    if (barEl) barEl.style.width = `${q1GoblinHp}%`;
    if (scoreEl) scoreEl.textContent = `Skor Benar: ${q1Correct} / ${DATA.diagnosticCards.length}`;

    if (q1Idx >= DATA.diagnosticCards.length) {
      const pct = Math.round((q1Correct / DATA.diagnosticCards.length) * 100);
      const stu = currentStudent();
      if (stu) {
        stu.diagScore = pct;
        saveStorage();
      }
      if (progEl) progEl.textContent = 'Latihan Selesai!';
      if (stage) {
        stage.innerHTML = `
          <div class="stack" style="text-align:center; align-items:center;">
            <span class="gem-badge gem-emerald">✓ GERBANG PELATIHAN TUNTAS!</span>
            <h3 style="color:var(--gold-light); font-size:1.3rem;">Skor Diagnostik: ${pct}% (${q1Correct}/5 Benar)</h3>
            <p style="font-size:0.86rem; color:var(--text-body);">
              ${pct >= 80 ? 'Dasar pemrograman terstrukturmu sangat kuat! Lanjut ke Bengkel Cetak Biru!' : 'Bagus sudah mencoba! Kamu bisa mengulang latihan atau lanjut ke Bengkel Cetak Biru.'}
            </p>
            <div class="flex-wrap" style="justify-content:center;">
              <button class="rpg-btn rpg-btn-sm" id="btn-q1-retry">↺ Ulangi Latihan</button>
              <button class="rpg-btn rpg-btn-gold" data-view="q2">Lanjut Quest 2: Bengkel Cetak Biru →</button>
            </div>
          </div>
        `;
        document.getElementById('btn-q1-retry')?.addEventListener('click', initQuest1State);
      }
      awardQuest('q1', 100, 'inheritance');
      return;
    }

    const card = DATA.diagnosticCards[q1Idx];
    if (progEl) progEl.textContent = `Soal ${q1Idx + 1} / ${DATA.diagnosticCards.length}`;
    if (stage) {
      stage.innerHTML = `
        <strong style="font-size:1rem; color:var(--gold-light); display:block; margin-bottom:8px;">Soal ${q1Idx + 1}: ${HL.escapeHtml(card.q)}</strong>
        <div class="stack" style="gap:8px;">
          ${card.opts
            .map((opt, oi) => `
              <button class="spell-choice-btn q1-opt-btn" data-oi="${oi}">
                <span class="gem-badge" style="padding:2px 8px;">${String.fromCharCode(65 + oi)}</span>
                <span>${HL.escapeHtml(opt)}</span>
              </button>
            `)
            .join('')}
        </div>
        <div id="q1-fb" style="margin-top:10px; font-size:0.82rem; display:none;"></div>
      `;

      stage.querySelectorAll('.q1-opt-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (q1Locked) return;
          q1Locked = true;
          const oi = Number(btn.dataset.oi);
          const ok = oi === card.ans;
          const fb = document.getElementById('q1-fb');
          stage.querySelectorAll('.q1-opt-btn').forEach((b) => {
            b.disabled = true;
            const bIdx = Number(b.dataset.oi);
            if (bIdx === card.ans) b.classList.add('correct');
            else if (bIdx === oi) b.classList.add('wrong');
          });

          if (ok) {
            q1Correct++;
            q1GoblinHp = Math.max(0, q1GoblinHp - 20);
            SFX?.sword();
            SIM.animateCard('q1-goblin-card', 'hit-shake', 450);
            SIM.spawnPopup('q1-goblin-card', '-20 HP ⚔️');
            if (fb) {
              fb.style.display = 'block';
              fb.style.color = '#6ee7b7';
              fb.textContent = `✓ Tepat! Serangan masuk (-20 HP). ${card.key}`;
            }
          } else {
            SFX?.error();
            if (fb) {
              fb.style.display = 'block';
              fb.style.color = '#fda4af';
              fb.textContent = `✕ Meleset! Kunci: ${card.key}`;
            }
          }

          if (hpEl) hpEl.textContent = `${q1GoblinHp} / 100`;
          if (barEl) barEl.style.width = `${q1GoblinHp}%`;
          if (scoreEl) scoreEl.textContent = `Skor Benar: ${q1Correct} / ${DATA.diagnosticCards.length}`;

          setTimeout(() => {
            q1Idx++;
            q1Locked = false;
            renderQuest1Card();
          }, 1250);
        });
      });
    }
  }

  /* ========================================================================
     QUEST 2: BENGKEL CETAK BIRU (FORGE HERO + ACCESS MODIFIER SHIELD)
     ======================================================================== */
  let forgedParty = [];

  function initQuest2Forge() {
    forgedParty = [
      { role: 'warrior', nama: 'Arjuna', hp: 100, atk: 15, clamped: false },
      { role: 'mage', nama: 'Srikandi', hp: 80, atk: 12, clamped: false }
    ];
    renderForgedParty();
    renderShieldMod('private');
  }

  function renderForgedParty() {
    const grid = document.getElementById('forge-party-grid');
    const cnt = document.getElementById('forge-count');
    if (cnt) cnt.textContent = String(forgedParty.length);
    if (!grid) return;
    grid.innerHTML = forgedParty
      .map((p) => {
        const hero = getHeroById(p.role);
        return `
          <div class="hero-token-card">
            <img src="${hero.img}" alt="${HL.escapeHtml(p.nama)}" />
            <span class="gem-badge gem-teal" style="padding:1px 8px; font-size:0.65rem;">new ${hero.cls}()</span>
            <strong style="display:block; font-family:var(--font-fantasy); color:var(--gold-light); margin-top:4px;">${HL.escapeHtml(p.nama)}</strong>
            <div style="font-family:var(--font-mono); font-size:0.74rem; color:var(--text-body); margin-top:3px;">
              HP: <strong style="color:${p.clamped ? 'var(--gold-light)' : 'var(--emerald-main)'};">${p.hp}${p.clamped ? ' 🛡️' : ''}</strong> | ATK: ${p.atk}
            </div>
          </div>
        `;
      })
      .join('');
  }

  function renderShieldMod(modKey) {
    const mod = DATA.accessModifiers[modKey];
    if (!mod) return;
    document.querySelectorAll('#shield-mod-btns button').forEach((b) => {
      b.classList.toggle('rpg-btn-teal', b.dataset.mod === modKey);
    });
    const info = document.getElementById('shield-info-box');
    if (info) {
      info.innerHTML = `
        <div class="flex-wrap" style="justify-content:space-between;">
          <strong style="font-family:var(--font-mono); font-size:1rem; color:var(--gold-light);">${mod.name}</strong>
          <span class="gem-badge gem-teal">${mod.badge}</span>
        </div>
        <p style="font-size:0.85rem; color:var(--text-body); margin-top:6px;">${mod.desc}</p>
      `;
    }
    const zones = [
      { title: 'Dalam Class Sama', icon: '🏰' },
      { title: 'Package Sama', icon: '📦' },
      { title: 'Subclass Beda Package', icon: '🧬' },
      { title: 'Penyusup / Luar Class', icon: '👾' }
    ];
    const grid = document.getElementById('shield-zones-grid');
    if (grid) {
      grid.innerHTML = zones
        .map((z, i) => {
          const ok = mod.zones[i];
          return `
            <div class="shield-zone-card ${ok ? 'allow' : 'block'}">
              <div style="font-size:1.6rem;">${z.icon}</div>
              <strong style="font-size:0.82rem; display:block; margin:4px 0;">${z.title}</strong>
              <span class="gem-badge ${ok ? 'gem-emerald' : 'gem-crimson'}" style="font-size:0.68rem;">${ok ? '✓ DIIZINKAN' : '🛡️ DIBLOKIR'}</span>
            </div>
          `;
        })
        .join('');
    }
  }

  function initQuest2Events() {
    document.querySelectorAll('#q2-tabs .tab-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        SFX?.click();
        const t = btn.dataset.q2;
        document.querySelectorAll('#q2-tabs .tab-pill').forEach((b) => b.classList.toggle('active', b === btn));
        document.getElementById('q2-pane-forge').style.display = t === 'forge' ? 'block' : 'none';
        document.getElementById('q2-pane-shield').style.display = t === 'shield' ? 'block' : 'none';
      });
    });

    document.getElementById('btn-forge-hero')?.addEventListener('click', () => {
      const role = document.getElementById('forge-role').value;
      const nama = (document.getElementById('forge-name').value || '').trim() || 'Ksatria';
      const rawHp = parseInt(document.getElementById('forge-hp').value || '100', 10);
      const atk = Math.max(1, parseInt(document.getElementById('forge-atk').value || '15', 10));
      const clamped = rawHp < 0;
      const hp = clamped ? 0 : rawHp;
      forgedParty.push({ role, nama, hp, atk, clamped });
      renderForgedParty();
      const fb = document.getElementById('forge-feedback');
      if (clamped) {
        SFX?.shield();
        if (fb) fb.textContent = `🛡️ Perisai setHp(${rawHp}) aktif! HP negatif ditolak & aman ditetapkan menjadi 0!`;
      } else {
        SFX?.anvil();
        if (fb) fb.textContent = `✨ Object baru "${nama}" berhasil dicetak di memori dari Blueprint ${getHeroById(role).cls}!`;
      }
    });

    document.getElementById('btn-forge-clear')?.addEventListener('click', () => {
      SFX?.click();
      initQuest2Forge();
    });

    document.querySelectorAll('#shield-mod-btns button').forEach((b) => {
      b.addEventListener('click', () => {
        SFX?.click();
        renderShieldMod(b.dataset.mod);
      });
    });

    document.querySelectorAll('.q2-quiz-btn').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.dataset.ans === 'private') {
          SFX?.shield();
          awardQuest('q2', 120, 'encapsulation');
        } else {
          SFX?.error();
          showToast('👾 Belum aman! Coba lihat modifier mana yang memblokir semua zona luar!');
        }
      });
    });
  }

  /* ========================================================================
     QUEST 3: KOLOSEUM ARENA BINDINGS
     ======================================================================== */
  const q3ActionsDone = new Set();

  function initQuest3Events() {
    SIM.onMissionAction = (action) => {
      q3ActionsDone.add(action);
      const badge = document.getElementById('q3-mission-status');
      const hasAttack = q3ActionsDone.has('warrior') || q3ActionsDone.has('mage') || q3ActionsDone.has('complete3');
      const hasEncap = q3ActionsDone.has('hack') || q3ActionsDone.has('setter') || q3ActionsDone.has('complete3');
      if (hasAttack && hasEncap) {
        if (badge) badge.textContent = '✓ Relik Polimorfisme Terbuka!';
        awardQuest('q3', 150, 'polymorphism');
      } else if (badge) {
        badge.textContent = hasAttack ? '1/2 • Sekarang coba Uji Hacker / setHp(-50)!' : '1/2 • Sekarang coba Duel / serang()!';
      }
    };

    document.getElementById('btn-arena-auto')?.addEventListener('click', () => SIM.runThreeRounds());
    document.getElementById('btn-arena-p1')?.addEventListener('click', () => SIM.warriorAttack());
    document.getElementById('btn-arena-p2')?.addEventListener('click', () => SIM.mageAttack());
    document.getElementById('btn-arena-hack')?.addEventListener('click', () => SIM.testPrivateHack());
    document.getElementById('btn-arena-setter')?.addEventListener('click', () => SIM.testSetterNeg(-50));
    document.getElementById('btn-arena-reset')?.addEventListener('click', () => { SFX?.click(); SIM.reset(true); });

    document.getElementById('btn-toggle-spellbook')?.addEventListener('click', () => {
      SFX?.click();
      const drawer = document.getElementById('arena-spellbook');
      if (!drawer) return;
      const hidden = drawer.style.display === 'none';
      drawer.style.display = hidden ? 'block' : 'none';
      if (hidden) SIM.renderCode();
    });

    document.querySelectorAll('#arena-code-tabs .code-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        SFX?.click();
        SIM.setFile(btn.dataset.file, []);
      });
    });

    document.getElementById('btn-copy-arena-code')?.addEventListener('click', () => {
      copyCode(DATA.javaFiles[SIM.activeFile] || '', SIM.activeFile);
    });
  }

  /* ========================================================================
     QUEST 4: BOSS BATTLE MALAKOR (EVALUASI SUMATIF B.3 — 5 FASE)
     ======================================================================== */
  let bossPhaseIdx = 0;
  let bossScore = 0;
  let bossHp = 100;
  let heroHp = 100;
  let bossLocked = false;

  function initQuest4Boss() {
    bossPhaseIdx = 0;
    bossScore = 0;
    bossHp = 100;
    heroHp = 100;
    bossLocked = false;

    const stu = currentStudent();
    if (stu) {
      const hero = getHeroById(stu.heroId);
      document.getElementById('boss-player-img').src = hero.img;
      document.getElementById('boss-player-name').textContent = `${stu.nama} (${hero.cls})`;
    }
    renderBossBars();
    renderBossPhase();
  }

  function renderBossBars() {
    document.getElementById('boss-player-hp').textContent = `${heroHp} / 100`;
    document.getElementById('boss-player-bar').style.width = `${heroHp}%`;
    document.getElementById('boss-enemy-hp').textContent = `${bossHp} / 100`;
    document.getElementById('boss-enemy-bar').style.width = `${bossHp}%`;
  }

  function renderBossPhase() {
    const box = document.getElementById('boss-phase-box');
    if (!box) return;

    if (bossPhaseIdx >= DATA.bossPhases.length) {
      const stu = currentStudent();
      if (stu) {
        stu.bossScore = bossScore;
        saveStorage();
      }
      const rank = bossScore >= 86 ? 'RANK S — LEGENDA OOP' : bossScore >= 75 ? 'RANK A — KSATRIA TUNTAS' : 'RANK B — BUTUH LATIHAN';
      const statusText =
        bossScore >= 86
          ? 'Sangat Berkembang (≥ 86)! Kamu berhak masuk Menara Pengayaan (Abstract Class & Interface DapatPulih).'
          : bossScore >= 75
          ? 'Mencapai KKTP (75–85 — Tuntas)! Kamu menguasai konsep OOP dengan mantap.'
          : 'Belum Mencapai KKTP (< 75). Mari perkuat konsep lewat Bengkel Remedial Motor agar makin jago!';

      box.innerHTML = `
        <div class="stack" style="text-align:center; align-items:center;">
          <span class="gem-badge ${bossScore >= 75 ? 'gem-emerald' : 'gem-crimson'}">${rank}</span>
          <h2 style="color:var(--gold-light); font-size:1.65rem;">Skor Evaluasi Sumatif: ${bossScore} / 100</h2>
          <p style="font-size:0.9rem; color:var(--text-body); max-width:560px;">${statusText}</p>
          <div class="flex-wrap" style="justify-content:center;">
            <button class="rpg-btn rpg-btn-sm" id="btn-boss-retry">↺ Lawan Ulang Boss</button>
            ${
              bossScore >= 86
                ? `<button class="rpg-btn rpg-btn-gold" id="btn-go-enrich">🚀 Buka Menara Pengayaan →</button>`
                : bossScore < 75
                ? `<button class="rpg-btn rpg-btn-teal" id="btn-go-rem">🛠️ Buka Bengkel Remedial →</button>`
                : `<button class="rpg-btn rpg-btn-gold" data-view="q5">📜 Buka Menara Grimoire →</button>`
            }
          </div>
        </div>
      `;
      document.getElementById('btn-boss-retry')?.addEventListener('click', initQuest4Boss);
      document.getElementById('btn-go-enrich')?.addEventListener('click', () => { switchStudentView('q5'); switchQ5Tab('pengayaan'); });
      document.getElementById('btn-go-rem')?.addEventListener('click', () => { switchStudentView('q5'); switchQ5Tab('remedial'); });

      awardQuest('q4', 200, 'abstraction');
      return;
    }

    const phase = DATA.bossPhases[bossPhaseIdx];
    const codeHtml = phase.snippet
      ? `<div class="code-scroll-drawer" style="margin:10px 0;"><div class="code-lines" style="max-height:140px;">${HL.renderCodeLines(phase.snippet)}</div></div>`
      : '';

    box.innerHTML = `
      <div class="flex-wrap" style="justify-content:space-between; margin-bottom:8px;">
        <span class="gem-badge gem-crimson">${phase.title}</span>
        <span class="gem-badge">⚡ ${phase.attackName}</span>
      </div>
      <p style="font-size:0.94rem; color:var(--text-bright); font-weight:600;">${phase.prompt}</p>
      ${codeHtml}
      <div class="choice-grid">
        ${phase.opts
          .map((opt, oi) => `
            <button class="spell-choice-btn boss-opt-btn" data-oi="${oi}">
              <span class="gem-badge" style="padding:2px 8px;">${String.fromCharCode(65 + oi)}</span>
              <span>${HL.escapeHtml(opt)}</span>
            </button>
          `)
          .join('')}
      </div>
      <div id="boss-fb" style="margin-top:12px; font-size:0.84rem; display:none;"></div>
    `;

    box.querySelectorAll('.boss-opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (bossLocked) return;
        bossLocked = true;
        const oi = Number(btn.dataset.oi);
        const ok = oi === phase.ans;
        const fb = document.getElementById('boss-fb');

        box.querySelectorAll('.boss-opt-btn').forEach((b) => {
          b.disabled = true;
          const idx = Number(b.dataset.oi);
          if (idx === phase.ans) b.classList.add('correct');
          else if (idx === oi) b.classList.add('wrong');
        });

        if (ok) {
          bossScore += phase.weight;
          bossHp = Math.max(0, bossHp - phase.weight);
          SFX?.fireball();
          SIM.animateCard('boss-player-card', 'lunge-right', 420);
          SIM.animateCard('boss-enemy-card', 'hit-shake', 460);
          SIM.spawnPopup('boss-enemy-card', `-${phase.weight} HP 🔥`);
          if (fb) {
            fb.style.display = 'block';
            fb.style.color = '#6ee7b7';
            fb.textContent = `✓ TELAK! ${phase.attackName} mengenai Malakor (-${phase.weight} HP)! ${phase.key}`;
          }
        } else {
          heroHp = Math.max(15, heroHp - 18);
          SFX?.error();
          SIM.animateCard('boss-enemy-card', 'lunge-left', 420);
          SIM.animateCard('boss-player-card', 'hit-shake', 460);
          SIM.spawnPopup('boss-player-card', '-18 HP 👾');
          if (fb) {
            fb.style.display = 'block';
            fb.style.color = '#fda4af';
            fb.textContent = `✕ Malakor menyerang balik! Pembahasan: ${phase.key}`;
          }
        }

        renderBossBars();
        setTimeout(() => {
          bossPhaseIdx++;
          bossLocked = false;
          renderBossPhase();
        }, 1650);
      });
    });
  }

  /* ========================================================================
     QUEST 5: MENARA GRIMOIRE (LKPD, REMEDIAL, PENGAYAAN, GLOSARIUM)
     ======================================================================== */
  function switchQ5Tab(tab) {
    document.querySelectorAll('#q5-tabs .tab-pill').forEach((b) => b.classList.toggle('active', b.dataset.q5 === tab));
    ['lkpd', 'remedial', 'pengayaan', 'glosarium'].forEach((k) => {
      const el = document.getElementById(`q5-pane-${k}`);
      if (el) el.style.display = k === tab ? 'flex' : 'none';
    });
  }

  function renderQuest5LKPD() {
    const stu = currentStudent();
    const list = document.getElementById('q5-lkpd-list');
    if (!list || !stu) return;

    const checks = stu.lkpdChecks || {};
    const doneCount = DATA.lkpdSteps.filter((s) => checks[s.id]).length;
    const pill = document.getElementById('lkpd-done-pill');
    if (pill) pill.textContent = `${doneCount} / ${DATA.lkpdSteps.length} Selesai`;

    list.innerHTML = DATA.lkpdSteps
      .map((s) => {
        const checked = Boolean(checks[s.id]);
        return `
          <label class="fantasy-subcard" style="cursor:pointer; display:flex; gap:10px; align-items:flex-start; border-color:${checked ? 'var(--emerald-main)' : 'rgba(232,184,75,0.24)'};">
            <input type="checkbox" data-lkpd="${s.id}" ${checked ? 'checked' : ''} style="margin-top:4px; accent-color:var(--teal-main); width:17px; height:17px;" />
            <div>
              <div class="flex-wrap" style="gap:6px;">
                <strong style="font-size:0.86rem; color:var(--gold-light);">${s.title}</strong>
                <span class="gem-badge gem-teal" style="padding:1px 7px; font-size:0.65rem;">${s.time}</span>
              </div>
              <p style="font-size:0.78rem; color:var(--text-body); margin-top:4px;">${s.desc}</p>
            </div>
          </label>
        `;
      })
      .join('');

    list.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener('change', () => {
        SFX?.click();
        stu.lkpdChecks = stu.lkpdChecks || {};
        stu.lkpdChecks[cb.dataset.lkpd] = cb.checked;
        saveStorage();
        renderQuest5LKPD();
        const allDone = DATA.lkpdSteps.every((st) => stu.lkpdChecks[st.id]);
        if (allDone) awardQuest('q5', 100, null);
      });
    });

    const rFav = document.getElementById('student-ref-fav');
    const rAsk = document.getElementById('student-ref-ask');
    if (rFav) rFav.value = stu.refFav || '';
    if (rAsk) rAsk.value = stu.refAsk || '';
  }

  function initQuest5Static() {
    document.querySelectorAll('#q5-tabs .tab-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        SFX?.click();
        switchQ5Tab(btn.dataset.q5);
      });
    });

    document.getElementById('btn-save-student-ref')?.addEventListener('click', () => {
      const stu = currentStudent();
      if (!stu) return;
      stu.refFav = document.getElementById('student-ref-fav')?.value || '';
      stu.refAsk = document.getElementById('student-ref-ask')?.value || '';
      if (!stu.refSaved) {
        stu.refSaved = true;
        stu.xp = (stu.xp || 0) + 20;
      }
      saveStorage();
      renderStudentHUD();
      SFX?.heal();
      showToast('💾 Refleksi petualang tersimpan! (+20 XP)');
    });

    // Enrichment Cards
    const enWrap = document.getElementById('q5-enrichment-list');
    if (enWrap) {
      enWrap.innerHTML = DATA.enrichmentChallenges
        .map((c, idx) => `
          <div class="fantasy-subcard stack" style="gap:8px;">
            <div class="flex-wrap" style="justify-content:space-between;">
              <strong style="color:var(--gold-light);">${c.title}</strong>
              <button class="rpg-btn rpg-btn-sm" data-copy-en="${idx}">📋 Salin Kode</button>
            </div>
            <p style="font-size:0.84rem; color:var(--text-body);">${c.desc}</p>
            <div class="code-scroll-drawer" style="margin-top:0;"><div class="code-lines">${HL.renderCodeLines(c.code)}</div></div>
          </div>
        `)
        .join('');
      enWrap.querySelectorAll('[data-copy-en]').forEach((b) => {
        b.addEventListener('click', () => {
          const item = DATA.enrichmentChallenges[Number(b.dataset.copyEn)];
          if (item) copyCode(item.code, item.title);
        });
      });
    }

    // Remedial Compiler
    const remAns = [
      { id: 'rem-1', ans: 'private' },
      { id: 'rem-2', ans: 'private' },
      { id: 'rem-3', ans: 'merk' },
      { id: 'rem-4', ans: 'k' },
      { id: 'rem-5', ans: 'extends' },
      { id: 'rem-6', ans: 'super' }
    ];
    document.getElementById('btn-rem-hint-toggle')?.addEventListener('click', () => {
      SFX?.click();
      const b = document.getElementById('rem-hint-banner');
      if (b) b.style.display = b.style.display === 'none' ? 'block' : 'none';
    });
    document.getElementById('btn-rem-clear')?.addEventListener('click', () => {
      remAns.forEach((r) => {
        const el = document.getElementById(r.id);
        if (el) { el.value = ''; el.classList.remove('ok', 'err'); }
      });
      document.getElementById('rem-output').textContent = 'Siap mengompilasi 6 rune...';
    });
    document.getElementById('btn-rem-run')?.addEventListener('click', () => {
      let wrong = 0;
      remAns.forEach((r) => {
        const el = document.getElementById(r.id);
        const ok = (el?.value || '').trim() === r.ans;
        if (el) { el.classList.toggle('ok', ok); el.classList.toggle('err', !ok); }
        if (!ok) wrong++;
      });
      const out = document.getElementById('rem-output');
      if (wrong === 0) {
        SFX?.victory();
        out.style.color = '#6ee7b7';
        out.innerHTML = '✓ BUILD SUCCESSFUL! Motor melaju!<br/>→ setKecepatan(-40) ditahan ke 0 km/jam<br/>→ new Motor("Yamaha", 60).klakson() → "Yamaha berbunyi: Tin! Tin!"';
        awardQuest('q5', 100, null);
      } else {
        SFX?.error();
        out.style.color = '#fda4af';
        out.textContent = `✕ Masih ada ${wrong} rune yang kurang tepat (berwarna merah). Klik "💡 Petunjuk" jika butuh bantuan!`;
      }
    });

    // Glossary Search
    function renderGrimoire(q = '') {
      const grid = document.getElementById('grimoire-grid');
      if (!grid) return;
      const kw = q.trim().toLowerCase();
      const items = DATA.glossary.filter(
        (g) => !kw || g.term.toLowerCase().includes(kw) || g.def.toLowerCase().includes(kw) || g.code.toLowerCase().includes(kw)
      );
      grid.innerHTML = items
        .map((g) => `
          <div class="grimoire-card">
            <div class="flex-wrap" style="justify-content:space-between;">
              <strong style="color:var(--gold-light); font-family:var(--font-fantasy);">${g.term}</strong>
              <span class="gem-badge gem-teal" style="padding:1px 8px; font-size:0.65rem;">${g.cat}</span>
            </div>
            <p style="font-size:0.8rem; color:var(--text-body); flex:1;">${g.def}</p>
            <code style="font-size:0.74rem; color:var(--teal-main); background:var(--bg-inset); padding:5px 8px; border-radius:7px;">${HL.escapeHtml(g.code)}</code>
          </div>
        `)
        .join('');
    }
    document.getElementById('grimoire-search')?.addEventListener('input', (e) => renderGrimoire(e.target.value));
    renderGrimoire();
  }

  /* ========================================================================
     TEACHER GRANDMASTER SANCTUARY (PORTAL GURU)
     ======================================================================== */
  const gTimer = { idx: 0, sec: 20 * 60, running: false, intId: null };
  const rubricState = { konsep: 4, fungsional: 4, kreativitas: 4, kolaborasi: 4 };

  function fmtTime(s) {
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function enterTeacherSanctuary() {
    showScreen('screen-teacher');
    SFX?.setBgmMode('kingdom');
    const nameEl = document.getElementById('teacher-hud-name');
    if (nameEl) nameEl.textContent = session?.teacherName || 'Grandmaster Pengajar';
    renderTeacherRoster();
    syncAudioButtons();
  }

  function renderTeacherRoster() {
    const tbody = document.getElementById('guru-roster-tbody');
    if (!tbody) return;
    const list = Object.values(roster);
    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:24px; color:var(--text-muted);">Belum ada siswa yang login di perangkat ini. Klik <strong>"✨ Tambah Simulasi 3 Siswa"</strong> untuk melihat contoh rekap!</td></tr>`;
      return;
    }
    tbody.innerHTML = list
      .map((s) => {
        const hero = getHeroById(s.heroId);
        const lvl = calcLevel(s.xp);
        let kktpBadge = `<span class="gem-badge">Belum Boss</span>`;
        if (typeof s.bossScore === 'number') {
          if (s.bossScore >= 86) kktpBadge = `<span class="gem-badge gem-emerald">Pengayaan (≥86)</span>`;
          else if (s.bossScore >= 75) kktpBadge = `<span class="gem-badge gem-teal">Tuntas KKTP</span>`;
          else kktpBadge = `<span class="gem-badge gem-crimson">Remedial (&lt;75)</span>`;
        }
        return `
          <tr>
            <td><strong>${HL.escapeHtml(s.nama)}</strong></td>
            <td>${HL.escapeHtml(s.kelas)} / ${HL.escapeHtml(s.kelompok)}</td>
            <td>${hero.name} (${hero.cls})</td>
            <td>${HL.escapeHtml(s.style)}</td>
            <td>Lv.${lvl} • ${s.xp || 0} XP (${s.relics.length}/4 Relik)</td>
            <td>${s.diagScore !== null ? s.diagScore + '%' : '—'}</td>
            <td><strong>${s.bossScore !== null ? s.bossScore : '—'}</strong></td>
            <td>${kktpBadge}</td>
          </tr>
        `;
      })
      .join('');
  }

  function initTeacherPortal() {
    // Tabs
    document.querySelectorAll('#guru-tabs .tab-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        SFX?.click();
        const t = btn.dataset.gtab;
        document.querySelectorAll('#guru-tabs .tab-pill').forEach((b) => b.classList.toggle('active', b === btn));
        ['roster', 'rubrik', 'presentasi'].forEach((k) => {
          const el = document.getElementById(`gtab-${k}`);
          if (el) el.style.display = k === t ? (k === 'rubrik' ? 'flex' : 'block') : 'none';
        });
      });
    });

    // Seed Demo Students
    document.getElementById('btn-seed-students')?.addEventListener('click', () => {
      SFX?.heal();
      const samples = [
        { key: 'demo_raka', nama: 'Raka Pratama', kelas: 'X PPLG 1', kelompok: 'Kelompok 1', heroId: 'warrior', style: 'Kinestetik', xp: 520, clearedQuests: ['q1','q2','q3','q4'], relics: ['inheritance','encapsulation','polymorphism','abstraction'], diagScore: 100, bossScore: 95, lkpdChecks: {} },
        { key: 'demo_nadia', nama: 'Nadia Kusuma', kelas: 'X PPLG 1', kelompok: 'Kelompok 2', heroId: 'mage', style: 'Visual', xp: 410, clearedQuests: ['q1','q2','q3','q4'], relics: ['inheritance','encapsulation','polymorphism','abstraction'], diagScore: 80, bossScore: 80, lkpdChecks: {} },
        { key: 'demo_bagas', nama: 'Bagas Saputra', kelas: 'X PPLG 1', kelompok: 'Kelompok 3', heroId: 'archer', style: 'Auditori', xp: 240, clearedQuests: ['q1','q2','q4'], relics: ['inheritance','encapsulation'], diagScore: 60, bossScore: 65, lkpdChecks: {} }
      ];
      samples.forEach((s) => { roster[s.key] = s; });
      saveStorage();
      renderTeacherRoster();
      showToast('✨ 3 profil siswa contoh ditambahkan ke tabel rekap.');
    });

    document.getElementById('btn-print-rekap')?.addEventListener('click', () => window.print());
    document.getElementById('btn-clear-roster')?.addEventListener('click', () => {
      roster = {};
      saveStorage();
      renderTeacherRoster();
      showToast('🗑️ Rekap siswa telah dibersihkan.');
    });

    // Teacher Timer 4 JP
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
          else { clearInterval(gTimer.intId); gTimer.running = false; SFX?.victory(); showToast('⏰ Waktu fase selesai!'); renderGTimer(); }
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

    // Projector Toggle & Demo Student Mode
    document.getElementById('btn-guru-projector')?.addEventListener('click', () => {
      const on = document.body.classList.toggle('projector-mode');
      showToast(on ? '📽 Mode Proyektor aktif (font diperbesar untuk Smart TV).' : 'Mode Proyektor dimatikan.');
    });

    document.getElementById('btn-guru-preview-game')?.addEventListener('click', () => {
      const demoKey = '__guru_demo__';
      if (!roster[demoKey]) {
        roster[demoKey] = {
          key: demoKey,
          nama: session?.teacherName || 'Mode Demo Guru',
          kelas: 'Demo Kelas',
          kelompok: 'Proyektor',
          heroId: 'warrior',
          style: 'Visual',
          xp: 300,
          clearedQuests: [],
          relics: [],
          diagScore: null,
          bossScore: null,
          lkpdChecks: {}
        };
      }
      session.studentKey = demoKey;
      session.previewingAsStudent = true;
      saveStorage();
      enterStudentRealm();
      switchStudentView('q3');
      showToast('⚔️ Demo Arena Siswa aktif — klik "👑 Ruang Guru" kapan saja untuk kembali.');
    });

    // Rubric Calculator
    const rubWrap = document.getElementById('guru-rubric-sliders');
    function recalcGuruRubric() {
      let proj = 0;
      DATA.rubricCriteria.forEach((c) => { proj += (rubricState[c.id] / 4) * c.weight; });
      const sum = Math.min(100, Math.max(0, Number(document.getElementById('gr-sumatif')?.value || 0)));
      const fmt = Math.min(100, Math.max(0, Number(document.getElementById('gr-formatif')?.value || 0)));
      const fin = proj * 0.5 + sum * 0.3 + fmt * 0.2;
      document.getElementById('gr-final-val').textContent = fin.toFixed(1);
      const pill = document.getElementById('gr-kktp-pill');
      if (fin >= 86) { pill.className = 'gem-badge gem-emerald'; pill.textContent = '86–100: Sangat Berkembang → Pengayaan'; }
      else if (fin >= 75) { pill.className = 'gem-badge gem-teal'; pill.textContent = '75–85: Mencapai KKTP (Tuntas)'; }
      else { pill.className = 'gem-badge gem-crimson'; pill.textContent = '< 75: Belum KKTP → Remedial'; }
    }
    if (rubWrap) {
      rubWrap.innerHTML = DATA.rubricCriteria
        .map((c) => `
          <div class="fantasy-subcard">
            <div class="flex-wrap" style="justify-content:space-between; margin-bottom:6px;">
              <strong style="font-size:0.86rem;">${c.name} (${c.weight}%)</strong>
              <span id="gr-lbl-${c.id}" class="gem-badge">Skor 4 / 4</span>
            </div>
            <input type="range" min="1" max="4" value="4" data-rc="${c.id}" style="width:100%; accent-color:var(--gold-main);" />
          </div>
        `)
        .join('');
      rubWrap.querySelectorAll('input[type="range"]').forEach((r) => {
        r.addEventListener('input', () => {
          rubricState[r.dataset.rc] = Number(r.value);
          document.getElementById(`gr-lbl-${r.dataset.rc}`).textContent = `Skor ${r.value} / 4`;
          recalcGuruRubric();
        });
      });
    }
    document.getElementById('gr-sumatif')?.addEventListener('input', recalcGuruRubric);
    document.getElementById('gr-formatif')?.addEventListener('input', recalcGuruRubric);
    recalcGuruRubric();

    // Official Answer Keys Summary
    const keyWrap = document.getElementById('guru-answer-keys');
    if (keyWrap) {
      keyWrap.innerHTML = `
        <div class="fantasy-subcard">
          <strong style="color:var(--gold-light); display:block; margin-bottom:8px;">🔑 Kunci Boss Battle / Sumatif B.3 (1–5)</strong>
          <ol style="padding-left:18px; font-size:0.8rem; color:var(--text-body); display:flex; flex-direction:column; gap:6px;">
            ${DATA.bossPhases.map((b) => `<li>${HL.escapeHtml(b.key)}</li>`).join('')}
          </ol>
        </div>
        <div class="fantasy-subcard">
          <strong style="color:var(--teal-main); display:block; margin-bottom:8px;">🔑 Kunci Diagnostik B.1 &amp; Remedial Motor</strong>
          <ol style="padding-left:18px; font-size:0.8rem; color:var(--text-body); display:flex; flex-direction:column; gap:5px; margin-bottom:10px;">
            ${DATA.diagnosticCards.map((d) => `<li>${HL.escapeHtml(d.key)}</li>`).join('')}
          </ol>
          <div style="font-family:var(--font-mono); font-size:0.78rem; color:var(--gold-light); background:var(--bg-inset); padding:8px 10px; border-radius:8px;">
            Kunci 6 Rune Remedial: 1) private | 2) private | 3) merk | 4) k | 5) extends | 6) super
          </div>
        </div>
      `;
    }
  }

  /* ========================================================================
     INTERACTIVE 5-STEP ONBOARDING TUTORIAL (GRANDMASTER GUIDED)
     ======================================================================== */
  let tutStep = 0;
  let tutShieldCleared = false;
  const TUT_TOTAL = 5;

  function clearTutorialSpotlight() {
    document.querySelectorAll('.tutorial-spotlight-target').forEach((el) => {
      el.classList.remove('tutorial-spotlight-target');
    });
  }

  function applyTutorialSpotlight(elId) {
    clearTutorialSpotlight();
    if (!elId) return;
    const target = document.getElementById(elId);
    if (target) {
      target.classList.add('tutorial-spotlight-target');
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function startTutorial() {
    switchStudentView('map');
    tutStep = 0;
    tutShieldCleared = false;
    document.getElementById('tutorial-backdrop')?.classList.add('open');
    document.getElementById('tutorial-dialog-wrap')?.classList.add('open');
    SFX?.tutorialStep();
    renderTutorialStep();
  }

  function closeTutorial(markDone = true, jumpQuest = null) {
    clearTutorialSpotlight();
    document.getElementById('tutorial-backdrop')?.classList.remove('open');
    document.getElementById('tutorial-dialog-wrap')?.classList.remove('open');

    const stu = currentStudent();
    if (stu && markDone) {
      const firstFinish = !stu.tutorialDone;
      stu.tutorialDone = true;
      if (firstFinish) {
        stu.xp = (stu.xp || 0) + 30;
        showToast('🎁 Tutorial Selesai! Kamu mendapat +30 XP Bekal Petualang!');
      }
      saveStorage();
      renderStudentHUD();
      renderWorldMap();
    }

    if (jumpQuest) {
      switchStudentView(jumpQuest);
    }
  }

  function renderTutorialStep() {
    const stu = currentStudent();
    const hero = getHeroById(stu?.heroId || 'warrior');
    const nama = stu ? HL.escapeHtml(stu.nama) : 'Petualang';

    const wrap = document.getElementById('tutorial-dialog-wrap');
    const tag = document.getElementById('tutorial-step-tag');
    const title = document.getElementById('tutorial-title');
    const desc = document.getElementById('tutorial-desc');
    const area = document.getElementById('tutorial-interactive-area');
    const dots = document.getElementById('tutorial-dots');
    const prevBtn = document.getElementById('btn-tutorial-prev');
    const rightWrap = document.getElementById('tutorial-right-btns');

    if (tag) tag.textContent = `TUTORIAL ${tutStep + 1} / ${TUT_TOTAL}`;
    if (dots) {
      dots.innerHTML = Array.from({ length: TUT_TOTAL }, (_, i) => {
        const cls = i === tutStep ? 'active' : i < tutStep ? 'done' : '';
        return `<span class="tutorial-dot ${cls}"></span>`;
      }).join('');
    }
    if (prevBtn) prevBtn.style.visibility = tutStep === 0 ? 'hidden' : 'visible';

    clearTutorialSpotlight();
    wrap?.classList.toggle('pos-center', tutStep === 0 || tutStep === 2 || tutStep === 4);

    if (tutStep === 0) {
      title.textContent = `Selamat Datang, ${nama}!`;
      desc.innerHTML = `Kamu telah memilih hero <strong>${hero.name} (${hero.cls})</strong>! Sebelum berpetualang menaklukkan <strong>Pemrograman Berorientasi Objek (OOP)</strong>, coba aktifkan dan uji suara fantasi kerajaan di bawah ini:`;
      area.innerHTML = `
        <div class="flex-wrap" style="justify-content:center;">
          <button type="button" id="tut-btn-harp" class="rpg-btn rpg-btn-teal rpg-btn-sm">🎵 Coba Bunyikan Harpa &amp; BGM</button>
          <button type="button" id="tut-btn-sword" class="rpg-btn rpg-btn-sm">⚔️ Coba Efek Pedang</button>
          <button type="button" id="tut-btn-fire" class="rpg-btn rpg-btn-mana rpg-btn-sm">🔥 Coba Bola Api</button>
        </div>
        <p id="tut-audio-note" style="font-size:0.78rem; color:var(--teal-main); text-align:center; margin-top:8px;">
          Tip: Kamu bisa menyalakan/mematikan <strong>🎵 BGM</strong> &amp; <strong>🔊 SFX</strong> kapan saja di pojok kanan atas.
        </p>
      `;
      document.getElementById('tut-btn-harp')?.addEventListener('click', () => {
        SFX?.unlockAudio();
        SFX?.harp();
        syncAudioButtons();
        document.getElementById('tut-audio-note').textContent = '✨ Musik Harpa Nusantara & BGM Fantasi aktif!';
      });
      document.getElementById('tut-btn-sword')?.addEventListener('click', () => { SFX?.unlockAudio(); SFX?.sword(); });
      document.getElementById('tut-btn-fire')?.addEventListener('click', () => { SFX?.unlockAudio(); SFX?.fireball(); });
      rightWrap.innerHTML = `<button id="btn-tutorial-next" class="rpg-btn rpg-btn-gold rpg-btn-sm">Lanjut →</button>`;
    } else if (tutStep === 1) {
      applyTutorialSpotlight('student-hud-bar');
      title.textContent = 'Profil Hero, XP & 4 Relik OOP';
      desc.innerHTML = `Perhatikan bilah atas yang bersinar! Setiap Quest memberimu <strong>XP untuk naik Level</strong> dan membuka <strong>4 Relik Pilar OOP</strong>. Klik ikon relik di bawah untuk melihat sumbernya:`;
      area.innerHTML = `
        <div class="flex-wrap" style="justify-content:center;">
          ${DATA.relics
            .map((r) => `
              <button type="button" class="rpg-btn rpg-btn-sm tut-relic-peek" data-rname="${r.name}" data-rsub="${r.sub}" style="padding:6px 10px;">
                <img src="${r.img}" width="26" height="26" alt="${r.name}" />
                <span>${r.name.split(' ')[1] || r.name}</span>
              </button>
            `)
            .join('')}
        </div>
        <p id="tut-relic-info" style="font-size:0.8rem; color:var(--gold-light); text-align:center; margin-top:8px;">
          Klik salah satu relik di atas untuk mengintip cara mendapatkannya!
        </p>
      `;
      area.querySelectorAll('.tut-relic-peek').forEach((b) => {
        b.addEventListener('click', () => {
          SFX?.tutorialStep();
          document.getElementById('tut-relic-info').textContent = `✦ ${b.dataset.rname}: Diperoleh dari ${b.dataset.rsub}!`;
        });
      });
      rightWrap.innerHTML = `<button id="btn-tutorial-next" class="rpg-btn rpg-btn-gold rpg-btn-sm">Lanjut →</button>`;
    } else if (tutStep === 2) {
      title.textContent = 'Latihan Kilat: Coba Aksi Enkapsulasi!';
      desc.innerHTML = `Awas! <strong>Goblin Bug</strong> menyusup dan mencoba menulis <code>p1.hp = -999;</code>! Klik tombol perisai di bawah untuk memblokirnya:`;
      area.innerHTML = `
        <div class="tutorial-mini-duel">
          <div id="tut-goblin-wrap" class="tutorial-mini-enemy ${tutShieldCleared ? 'defeated' : ''}">
            <img src="assets/enemy-dummy.svg" alt="Goblin Bug" />
            <div>
              <strong style="color:${tutShieldCleared ? '#6ee7b7' : '#fda4af'}; font-size:0.86rem;">${tutShieldCleared ? 'Goblin Bug Terpental!' : 'Goblin Bug Menyerang!'}</strong>
              <div style="font-family:var(--font-mono); font-size:0.75rem; color:var(--text-body);">${tutShieldCleared ? 'ERROR: hp has private access!' : 'Mencoba: p1.hp = -999;'}</div>
            </div>
          </div>
          <button type="button" id="tut-btn-shield" class="rpg-btn ${tutShieldCleared ? 'rpg-btn-teal' : 'rpg-btn-gold'} rpg-btn-sm" ${tutShieldCleared ? 'disabled' : ''}>
            ${tutShieldCleared ? '✓ Perisai private Aktif!' : '🛡️ Aktifkan Perisai private!'}
          </button>
        </div>
      `;
      document.getElementById('tut-btn-shield')?.addEventListener('click', () => {
        tutShieldCleared = true;
        SFX?.shield();
        renderTutorialStep();
      });
      rightWrap.innerHTML = `<button id="btn-tutorial-next" class="rpg-btn rpg-btn-gold rpg-btn-sm" ${tutShieldCleared ? '' : 'disabled'}>${tutShieldCleared ? 'Mantap! Lanjut →' : '🔒 Klik Perisai Dulu'}</button>`;
    } else if (tutStep === 3) {
      const mapEl = document.getElementById('map-stage-box');
      const isMapVisible = mapEl && window.getComputedStyle(mapEl).display !== 'none';
      applyTutorialSpotlight(isMapVisible ? 'map-stage-box' : 'quest-quick-grid');
      title.textContent = 'Peta 5 Pulau Petualangan OOP';
      desc.innerHTML = `Ikuti jalur emas pada <strong>Peta Kerajaan</strong> secara berurutan untuk menguasai seluruh materi modul ajar:`;
      area.innerHTML = `
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(120px, 1fr)); gap:8px; font-size:0.76rem; text-align:center;">
          <div class="fantasy-subcard" style="padding:8px;"><strong>🗡️ Q1</strong><br/>Pelatihan</div>
          <div class="fantasy-subcard" style="padding:8px;"><strong>🛡️ Q2</strong><br/>Bengkel Forge</div>
          <div class="fantasy-subcard" style="padding:8px;"><strong>⚔️ Q3</strong><br/>Koloseum RPG</div>
          <div class="fantasy-subcard" style="padding:8px;"><strong>👹 Q4</strong><br/>Boss Malakor</div>
          <div class="fantasy-subcard" style="padding:8px;"><strong>📜 Q5</strong><br/>LKPD &amp; Kitab</div>
        </div>
      `;
      rightWrap.innerHTML = `<button id="btn-tutorial-next" class="rpg-btn rpg-btn-gold rpg-btn-sm">Lanjut →</button>`;
    } else {
      SFX?.victory();
      title.textContent = 'Siap Memulai Petualangan!';
      desc.innerHTML = `Hebat sekali, <strong>${nama}</strong>! Kamu telah menuntaskan pelatihan dasar Grandmaster dan berhak atas <strong>+30 XP Bekal Petualang</strong>. Pilih tujuan pertamamu:`;
      area.innerHTML = `
        <div style="text-align:center; font-size:0.86rem; color:var(--gold-light); font-weight:700;">
          🎁 Hadiah Pelatihan: +30 XP &amp; Akses Penuh Peta Nusantara Realm!
        </div>
      `;
      rightWrap.innerHTML = `
        <button id="btn-tut-finish-map" class="rpg-btn rpg-btn-sm">🗺️ Lihat Peta</button>
        <button id="btn-tut-finish-q1" class="rpg-btn rpg-btn-gold rpg-btn-sm">🗡️ Mulai Quest 1 →</button>
      `;
      document.getElementById('btn-tut-finish-map')?.addEventListener('click', () => { SFX?.click(); closeTutorial(true, 'map'); });
      document.getElementById('btn-tut-finish-q1')?.addEventListener('click', () => { SFX?.portalEnter(); closeTutorial(true, 'q1'); });
    }

    document.getElementById('btn-tutorial-next')?.addEventListener('click', () => {
      if (tutStep < TUT_TOTAL - 1) {
        tutStep++;
        SFX?.tutorialStep();
        renderTutorialStep();
      }
    });
  }

  function syncAudioButtons() {
    const bgmOn = SFX?.isBgmEnabled();
    const sfxOn = SFX?.isEnabled();
    ['btn-bgm-toggle', 'btn-guru-bgm'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = bgmOn ? '🎵 BGM' : '🔇 BGM';
      el.classList.toggle('audio-pill-on', Boolean(bgmOn));
    });
    ['btn-sfx-toggle', 'btn-guru-sfx'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = sfxOn ? '🔊 SFX' : '🔇 SFX';
      el.classList.toggle('audio-pill-on', Boolean(sfxOn));
    });
  }

  /* ========================================================================
     GLOBAL ACTIONS & BOOTSTRAP
     ======================================================================== */
  function bindGlobal() {
    // Unlock audio smoothly on first user interaction if session restored
    document.body.addEventListener('pointerdown', () => {
      SFX?.unlockAudio();
    }, { once: true });

    document.body.addEventListener('click', (e) => {
      const nav = e.target.closest('[data-view]');
      if (nav) {
        SFX?.click();
        switchStudentView(nav.dataset.view);
      }
    });

    document.getElementById('btn-reward-close')?.addEventListener('click', () => {
      SFX?.click();
      document.getElementById('reward-modal')?.classList.remove('open');
    });

    // Tutorial triggers & navigation
    document.getElementById('btn-open-tutorial')?.addEventListener('click', () => startTutorial());
    document.getElementById('btn-tutorial-skip')?.addEventListener('click', () => {
      SFX?.click();
      closeTutorial(true, null);
    });
    document.getElementById('btn-tutorial-prev')?.addEventListener('click', () => {
      if (tutStep > 0) {
        tutStep--;
        SFX?.click();
        renderTutorialStep();
      }
    });

    // Audio BGM & SFX Toggles (Student & Teacher HUD)
    const handleToggleBgm = () => {
      const on = SFX?.toggleBgm();
      syncAudioButtons();
      showToast(on ? '🎵 Musik Latar Fantasi dinyalakan!' : '🔇 Musik Latar dimatikan.');
    };
    const handleToggleSfx = () => {
      const on = SFX?.toggle();
      syncAudioButtons();
      showToast(on ? '🔊 Efek Suara dinyalakan!' : '🔇 Efek Suara dimatikan.');
    };
    document.getElementById('btn-bgm-toggle')?.addEventListener('click', handleToggleBgm);
    document.getElementById('btn-guru-bgm')?.addEventListener('click', handleToggleBgm);
    document.getElementById('btn-sfx-toggle')?.addEventListener('click', handleToggleSfx);
    document.getElementById('btn-guru-sfx')?.addEventListener('click', handleToggleSfx);

    document.getElementById('btn-back-teacher')?.addEventListener('click', () => {
      SFX?.click();
      session.previewingAsStudent = false;
      saveStorage();
      enterTeacherSanctuary();
    });

    const doLogout = () => {
      SFX?.click();
      closeTutorial(false, null);
      session = null;
      document.body.classList.remove('projector-mode');
      saveStorage();
      showScreen('screen-login');
    };
    document.getElementById('btn-logout-student')?.addEventListener('click', doLogout);
    document.getElementById('btn-logout-guru')?.addEventListener('click', doLogout);
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadStorage();
    initParticles();
    initLoginPortal();
    initQuest1UI();
    initQuest2Events();
    initQuest3Events();
    initQuest5Static();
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
