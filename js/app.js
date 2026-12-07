/* ==========================================================================
   MAIN INTERACTIVE LEARNING MEDIA CONTROLLER (app.js)
   SMK Negeri 2 Surakarta | OOP RPG Workbench — Dasar-Dasar PPLG Kelas X
   ========================================================================== */

(function () {
  const DATA = window.OOP_DATA;
  const HL = window.JavaHighlighter;
  const SIM = window.rpgSimulator;
  const STORAGE_KEY = 'smkn2_oop_rpg_state_v1';

  let state = {
    activeMod: 'beranda',
    visited: ['beranda'],
    role: 'siswa',
    projector: false,
    learningStyle: '',
    diagAnswers: {},
    lkpdChecks: {},
    lkpdFields: {},
    rubricScores: { konsep: 4, fungsional: 4, kreativitas: 4, kolaborasi: 4 },
    summativeAnswers: {},
    reflections: {}
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      state = { ...state, ...parsed };
      if (!Array.isArray(state.visited) || state.visited.length === 0) {
        state.visited = ['beranda'];
      }
    } catch (_) {
      // Ignore storage failures in restricted browsers
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Safe fallback
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function copyToClipboard(text, label = 'Kode Java') {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(`✓ ${label} berhasil disalin!`)).catch(() => {
        fallbackCopy(text, label);
      });
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast(`✓ ${label} berhasil disalin!`); } catch (_) {}
    ta.remove();
  }

  /* ========================================================================
     1. NAVIGATION, SIDEBAR, ROLE MODE & PROJECTOR MODE
     ======================================================================== */
  function buildSidebar() {
    const nav = document.getElementById('nav-tree');
    if (!nav) return;
    nav.innerHTML = DATA.modules
      .map((m) => `
        <button class="nav-item" data-mod="${m.id}" data-accent="${m.accent}">
          <span class="nav-file-icon">${m.code}</span>
          <span class="nav-meta">
            <span class="nav-title">${m.title}</span>
            <span class="nav-sub">${m.phase}</span>
          </span>
          <span class="nav-check" aria-hidden="true">✓</span>
        </button>
      `)
      .join('');

    nav.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigateTo(btn.dataset.mod);
        closeMobileSidebar();
      });
    });
  }

  function navigateTo(modId) {
    const idx = DATA.modules.findIndex((m) => m.id === modId);
    if (idx === -1) return;

    state.activeMod = modId;
    if (!state.visited.includes(modId)) {
      state.visited.push(modId);
    }
    saveState();

    document.querySelectorAll('.module-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `mod-${modId}`);
    });
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mod === modId);
      btn.classList.toggle('visited', state.visited.includes(btn.dataset.mod));
    });

    // Update progress bar
    const pct = Math.round((state.visited.length / DATA.modules.length) * 100);
    const pText = document.getElementById('sidebar-progress-text');
    const pBar = document.getElementById('sidebar-progress-bar');
    if (pText) pText.textContent = `${state.visited.length} / ${DATA.modules.length} (${pct}%)`;
    if (pBar) pBar.style.width = `${pct}%`;

    // Update pager & projector HUD
    const prevBtn = document.getElementById('btn-prev-mod');
    const nextBtn = document.getElementById('btn-next-mod');
    const ind = document.getElementById('pager-indicator');
    const hudTitle = document.getElementById('hud-title');
    const mod = DATA.modules[idx];

    if (prevBtn) {
      prevBtn.disabled = idx === 0;
      prevBtn.textContent = idx > 0 ? `← ${DATA.modules[idx - 1].title}` : '← Awal Modul';
    }
    if (nextBtn) {
      nextBtn.disabled = idx === DATA.modules.length - 1;
      nextBtn.textContent = idx < DATA.modules.length - 1 ? `${DATA.modules[idx + 1].title} →` : 'Selesai ✓';
    }
    if (ind) ind.textContent = `${mod.code} / 0${DATA.modules.length} • ${mod.file}`;
    if (hudTitle) hudTitle.textContent = `${mod.code}/0${DATA.modules.length} • ${mod.title}`;

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function applyRole(role) {
    state.role = role === 'guru' ? 'guru' : 'siswa';
    document.body.classList.toggle('teacher-mode', state.role === 'guru');
    document.querySelectorAll('.role-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.role === state.role);
    });
    saveState();
  }

  function applyProjector(enabled) {
    state.projector = Boolean(enabled);
    document.body.classList.toggle('projector-mode', state.projector);
    const btn = document.getElementById('btn-projector-toggle');
    if (btn) btn.classList.toggle('active-gold', state.projector);
    if (state.projector) {
      showToast('📽 Mode Presentasi Proyektor aktif — gunakan tombol ← / → untuk berpindah modul, Esc untuk keluar.');
    }
  }

  function closeMobileSidebar() {
    document.getElementById('ide-sidebar')?.classList.remove('open');
    document.getElementById('sidebar-backdrop')?.classList.remove('open');
  }

  /* ========================================================================
     2. 4 JP PJBL TIMER POPOVER (180 MENIT)
     ======================================================================== */
  const timerState = {
    phaseIdx: 0,
    remainingSec: 20 * 60,
    running: false,
    intervalId: null
  };

  function formatMMSS(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function renderTimerUI() {
    const txt = formatMMSS(timerState.remainingSec);
    const display = document.getElementById('timer-display');
    const pillVal = document.getElementById('topbar-timer-val');
    const pillBtn = document.getElementById('btn-timer-toggle');
    const startBtn = document.getElementById('btn-timer-start');
    const desc = document.getElementById('timer-active-desc');
    const phase = DATA.timerPhases[timerState.phaseIdx];

    if (display) display.textContent = txt;
    if (pillVal) pillVal.textContent = txt;
    if (pillBtn) pillBtn.classList.toggle('timer-running', timerState.running);
    if (startBtn) startBtn.textContent = timerState.running ? '⏸ Jeda' : '▶ Mulai';
    if (desc && phase) desc.textContent = `${phase.label} (${phase.mins}m): ${phase.desc}`;

    document.querySelectorAll('.timer-phase-btn').forEach((btn, i) => {
      btn.classList.toggle('active', i === timerState.phaseIdx);
    });
  }

  function initTimer() {
    const list = document.getElementById('timer-phase-list');
    if (list) {
      list.innerHTML = DATA.timerPhases
        .map((p, i) => `<button class="timer-phase-btn ${i === 0 ? 'active' : ''}" data-idx="${i}"><strong>${p.label}</strong><span>${p.mins} menit</span></button>`)
        .join('');
      list.querySelectorAll('.timer-phase-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          stopTimer();
          timerState.phaseIdx = Number(btn.dataset.idx);
          timerState.remainingSec = DATA.timerPhases[timerState.phaseIdx].mins * 60;
          renderTimerUI();
        });
      });
    }

    const popover = document.getElementById('timer-popover');
    document.getElementById('btn-timer-toggle')?.addEventListener('click', () => {
      popover?.classList.toggle('open');
    });
    document.getElementById('btn-timer-close')?.addEventListener('click', () => {
      popover?.classList.remove('open');
    });
    document.getElementById('btn-timer-start')?.addEventListener('click', () => {
      if (timerState.running) {
        stopTimer();
      } else {
        startTimer();
      }
    });
    document.getElementById('btn-timer-reset')?.addEventListener('click', () => {
      stopTimer();
      timerState.remainingSec = DATA.timerPhases[timerState.phaseIdx].mins * 60;
      renderTimerUI();
    });
    renderTimerUI();
  }

  function startTimer() {
    if (timerState.running) return;
    timerState.running = true;
    timerState.intervalId = setInterval(() => {
      if (timerState.remainingSec > 0) {
        timerState.remainingSec--;
        renderTimerUI();
      } else {
        stopTimer();
        showToast(`⏰ Waktu ${DATA.timerPhases[timerState.phaseIdx].label} telah selesai!`);
      }
    }, 1000);
    renderTimerUI();
  }

  function stopTimer() {
    timerState.running = false;
    if (timerState.intervalId) {
      clearInterval(timerState.intervalId);
      timerState.intervalId = null;
    }
    renderTimerUI();
  }

  /* ========================================================================
     3. MODULE 01: BERANDA, PJBL TIMELINE, PEMANTIK & DIAGNOSTIK B.1
     ======================================================================== */
  function initMod01() {
    // 6 Sintak PjBL
    const tl = document.getElementById('pjbl-timeline');
    if (tl) {
      tl.innerHTML = DATA.pjblSyntaxes
        .map((s) => `
          <div class="pjbl-step" data-jump="${s.target}" role="button" tabindex="0">
            <div class="pjbl-num"><span>${s.num}</span><span>${s.time}</span></div>
            <h4>${s.title}</h4>
            <p>${s.desc}</p>
          </div>
        `)
        .join('');
    }

    // 3 Pertanyaan Pemantik
    const pg = document.getElementById('pemantik-grid');
    if (pg) {
      pg.innerHTML = DATA.pemantik
        .map((item, idx) => `
          <article class="pemantik-card" id="pemantik-${idx}">
            <div>
              <div class="eyebrow-row" style="margin-bottom: 10px;">
                <span class="badge badge-gold">${item.num}</span>
                <span class="badge badge-teal">${item.tag}</span>
              </div>
              <p class="pemantik-quote">${item.question}</p>
            </div>
            <div>
              <div class="pemantik-reveal"><strong>💡 Arah Konsep OOP:</strong> ${item.insight}</div>
              <button class="btn btn-sm" style="margin-top: 12px; width: 100%;" data-reveal-pemantik="${idx}">
                Buka Arah Diskusi OOP
              </button>
            </div>
          </article>
        `)
        .join('');

      pg.querySelectorAll('[data-reveal-pemantik]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const card = document.getElementById(`pemantik-${btn.dataset.revealPemantik}`);
          if (!card) return;
          const isOpen = card.classList.toggle('revealed');
          btn.textContent = isOpen ? 'Sembunyikan Arah Diskusi' : 'Buka Arah Diskusi OOP';
        });
      });
    }

    // Gaya Belajar Selector
    const styleTips = {
      Visual: '👁️ <strong>Rekomendasi Gaya Visual:</strong> Fokus pada <em>Diagram Kelas UML</em> di Modul 03, <em>Factory Blueprint</em> di Modul 02, serta sorotan baris warna-warni saat simulasi pertarungan di Modul 04.',
      Auditori: '🎧 <strong>Rekomendasi Gaya Auditori:</strong> Aktif berdiskusi saat menjawab <em>3 Pertanyaan Pemantik</em>, jelaskan alur kode secara lisan ke rekan tim saat Fase 2–4, dan ambil peran juru bicara saat demo singkat.',
      Kinestetik: '⌨️ <strong>Rekomendasi Gaya Kinestetik:</strong> Langsung eksperimen klik tombol <em>Arena Simulator RPG</em> (Modul 04), coba uji <code>p1.hp = -999;</code>, lalu langsung ketik kode di IDE mengikuti checklist Langkah 1–6!'
    };

    function renderStyleUI() {
      const label = document.getElementById('sidebar-style-label');
      const rec = document.getElementById('style-recommendation');
      if (label) label.textContent = state.learningStyle || 'Belum dipilih';
      document.querySelectorAll('.style-choice').forEach((btn) => {
        btn.classList.toggle('selected', btn.dataset.style === state.learningStyle);
      });
      if (rec) {
        if (state.learningStyle && styleTips[state.learningStyle]) {
          rec.innerHTML = styleTips[state.learningStyle];
          rec.classList.add('show');
        } else {
          rec.classList.remove('show');
        }
      }
    }

    document.querySelectorAll('.style-choice').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.learningStyle = btn.dataset.style;
        saveState();
        renderStyleUI();
        showToast(`Gaya belajar disetel: ${state.learningStyle}`);
      });
    });
    renderStyleUI();

    // 5 Soal Diagnostik Awal
    const list = document.getElementById('diagnostic-quiz-list');
    if (list) {
      list.innerHTML = DATA.diagnosticQuiz
        .map((q) => `
          <div class="quiz-card" id="diag-card-${q.id}">
            <strong style="font-size: 0.9rem;">${q.q}</strong>
            <div class="quiz-options">
              ${q.options
                .map((opt, oi) => `
                  <button class="quiz-opt" data-qid="${q.id}" data-oi="${oi}">
                    <span class="badge" style="padding: 2px 7px;">${String.fromCharCode(65 + oi)}</span>
                    <span>${HL.escapeHtml(opt)}</span>
                  </button>
                `)
                .join('')}
            </div>
            <div class="feedback-box" id="diag-fb-${q.id}"></div>
            <div class="teacher-only" style="margin-top: 8px; font-size: 0.78rem; color: var(--accent-gold-bright);">
              🎓 Kunci B.1: ${q.keyText}
            </div>
          </div>
        `)
        .join('');

      list.querySelectorAll('.quiz-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          const { qid, oi } = btn.dataset;
          state.diagAnswers[qid] = Number(oi);
          saveState();
          document.querySelectorAll(`[data-qid="${qid}"]`).forEach((b) => {
            b.classList.remove('selected', 'correct', 'wrong');
          });
          btn.classList.add('selected');
        });
      });

      // Restore previous selections
      Object.entries(state.diagAnswers).forEach(([qid, oi]) => {
        const el = document.querySelector(`[data-qid="${qid}"][data-oi="${oi}"]`);
        if (el) el.classList.add('selected');
      });
    }

    document.getElementById('btn-check-diag')?.addEventListener('click', () => {
      let correct = 0;
      DATA.diagnosticQuiz.forEach((q) => {
        const chosen = state.diagAnswers[q.id];
        const fb = document.getElementById(`diag-fb-${q.id}`);
        document.querySelectorAll(`[data-qid="${q.id}"]`).forEach((b) => {
          const idx = Number(b.dataset.oi);
          b.classList.remove('correct', 'wrong');
          if (idx === q.answer) b.classList.add('correct');
          else if (idx === chosen) b.classList.add('wrong');
        });
        if (chosen === q.answer) {
          correct++;
          if (fb) {
            fb.className = 'feedback-box ok show';
            fb.textContent = `✓ Tepat! ${q.keyText}`;
          }
        } else if (fb) {
          fb.className = 'feedback-box warn show';
          fb.textContent = `✕ Belum tepat. Kunci: ${q.keyText}`;
        }
      });
      const out = document.getElementById('diag-score-output');
      const score = Math.round((correct / DATA.diagnosticQuiz.length) * 100);
      if (out) {
        out.textContent = `Skor Prasyarat: ${correct}/${DATA.diagnosticQuiz.length} (${score}%) — ${score >= 80 ? 'Siap lanjut OOP!' : 'Tinjau kembali dasar Java sebelum praktikum.'}`;
      }
    });

    document.getElementById('btn-reset-diag')?.addEventListener('click', () => {
      state.diagAnswers = {};
      saveState();
      document.querySelectorAll('#diagnostic-quiz-list .quiz-opt').forEach((b) => b.classList.remove('selected', 'correct', 'wrong'));
      document.querySelectorAll('#diagnostic-quiz-list .feedback-box').forEach((f) => f.classList.remove('show'));
      const out = document.getElementById('diag-score-output');
      if (out) out.textContent = '';
    });

    document.getElementById('btn-hero-diag')?.addEventListener('click', () => {
      document.getElementById('diagnostik-section')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  /* ========================================================================
     4. MODULE 02: KONSEP DASAR OOP (Compare, Factory, Anatomy)
     ======================================================================== */
  function initMod02() {
    const procCode = `// Tanpa OOP: Variabel tercecer & rawan tertukar!
String namaHero1 = "Arjuna";
int hpHero1 = 100;
int atkHero1 = 15;

String namaHero2 = "Srikandi";
int hpHero2 = 80;
int atkHero2 = 12;

// Bahaya! Data bebas diubah jadi angka mustahil:
hpHero1 = -999; // Tidak ada validasi pelindung!
// Bayangkan jika ada 50 monster di gim RPG...`;

    const oopCode = `// Dengan OOP: Cetak biru rapi, aman & modular!
Karakter p1 = new Warrior("Arjuna", 100, 15, 10);
Karakter p2 = new Mage("Srikandi", 80, 12, 20);

// Data hp dilindungi private + setter bervalidasi:
// p1.hp = -999;   // DITOLAK kompiler Java!
p2.setHp(-50);     // Aman! Otomatis dikunci ke 0

// Satu perintah serang(), aksi beda tiap peran:
p1.serang(p2);     // Pedang Baja (-20 HP)
p2.serang(p1);     // Bola Api (-27 HP)`;

    const procEl = document.getElementById('code-compare-proc');
    const oopEl = document.getElementById('code-compare-oop');
    if (procEl) procEl.innerHTML = HL.renderCodeLines(procCode, [11], 'hl-crimson');
    if (oopEl) oopEl.innerHTML = HL.renderCodeLines(oopCode, [2, 3, 7, 10, 11], 'hl-active');

    // Interactive Object Factory
    let instances = [
      { id: 'obj@1a4f', role: 'Warrior', nama: 'Arjuna', hp: 100, atk: 15, clamped: false },
      { id: 'obj@3c9e', role: 'Mage', nama: 'Srikandi', hp: 80, atk: 12, clamped: false }
    ];

    function renderInstances() {
      const deck = document.getElementById('instance-deck');
      const countEl = document.getElementById('instance-count');
      if (countEl) countEl.textContent = String(instances.length);
      if (!deck) return;
      if (instances.length === 0) {
        deck.innerHTML = `<div class="panel-subtle" style="grid-column: 1 / -1; text-align: center; color: var(--text-muted);">Memori Heap kosong. Klik "+ Instansiasi Object (new)" di kiri untuk mencetak objek nyata dari Blueprint Class!</div>`;
        return;
      }
      deck.innerHTML = instances
        .map((obj) => `
          <div class="instance-card">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
              <span class="badge ${obj.role === 'Warrior' ? 'badge-gold' : obj.role === 'Mage' ? 'badge-cobalt' : 'badge-teal'}">${obj.role}</span>
              <span class="instance-addr">${obj.id}</span>
            </div>
            <strong style="font-size: 1rem; display: block; margin-bottom: 8px;">${HL.escapeHtml(obj.nama)}</strong>
            <div class="instance-stat-row"><span>private nama</span><span>"${HL.escapeHtml(obj.nama)}"</span></div>
            <div class="instance-stat-row"><span>private hp</span><span style="color: ${obj.clamped ? 'var(--accent-gold-bright)' : 'var(--accent-emerald)'};">${obj.hp}${obj.clamped ? ' (clamped!)' : ''}</span></div>
            <div class="instance-stat-row"><span>private attackPower</span><span>${obj.atk}</span></div>
          </div>
        `)
        .join('');
    }

    document.getElementById('btn-spawn-object')?.addEventListener('click', () => {
      const nama = (document.getElementById('obj-input-nama')?.value || '').trim() || 'HeroBaru';
      const rawHp = parseInt(document.getElementById('obj-input-hp')?.value || '100', 10);
      const atk = parseInt(document.getElementById('obj-input-atk')?.value || '15', 10);
      const role = document.getElementById('obj-input-role')?.value || 'Karakter';
      const clamped = rawHp < 0;
      const hp = clamped ? 0 : rawHp;
      const hex = Math.floor(0x1000 + Math.random() * 0xefff).toString(16);

      instances.push({ id: `obj@${hex}`, role, nama, hp, atk: Math.max(1, atk), clamped });
      renderInstances();
      if (clamped) {
        showToast(`🛡️ Constructor setHp(${rawHp}) menahan nilai negatif → hp ditetapkan ke 0!`);
      } else {
        showToast(`✓ new ${role}("${nama}", ${hp}, ${atk}) berhasil dicetak di memori!`);
      }
    });

    document.getElementById('btn-clear-objects')?.addEventListener('click', () => {
      instances = [];
      renderInstances();
    });
    renderInstances();

    // 6 Konsep Dasar OOP Anatomy Explorer
    const anatomyList = document.getElementById('anatomy-list');
    const anatomyCode = document.getElementById('anatomy-code-view');
    const karakterSrc = DATA.javaFiles['Karakter.java'];

    function selectConcept(conceptId) {
      const concept = DATA.oopConcepts.find((c) => c.id === conceptId) || DATA.oopConcepts[0];
      document.querySelectorAll('.anatomy-item').forEach((el) => {
        el.classList.toggle('active', el.dataset.cid === concept.id);
      });
      if (anatomyCode) {
        anatomyCode.innerHTML = HL.renderCodeLines(karakterSrc, concept.lines, 'hl-active');
      }
    }

    if (anatomyList) {
      anatomyList.innerHTML = DATA.oopConcepts
        .map((c, idx) => `
          <button class="anatomy-item ${idx === 0 ? 'active' : ''}" data-cid="${c.id}">
            <strong><span>${idx + 1}. ${c.name}</span><span class="badge badge-teal" style="padding: 1px 7px; font-size: 0.66rem;">${c.tag}</span></strong>
            <p>${c.desc}</p>
          </button>
        `)
        .join('');
      anatomyList.querySelectorAll('.anatomy-item').forEach((btn) => {
        btn.addEventListener('click', () => selectConcept(btn.dataset.cid));
      });
    }
    selectConcept('package');

    document.getElementById('btn-copy-anatomy')?.addEventListener('click', () => {
      copyToClipboard(karakterSrc, 'Karakter.java');
    });
  }

  /* ========================================================================
     5. MODULE 03: UML DIAGRAM, 4 PILAR OOP & ACCESS MODIFIER TESTER
     ======================================================================== */
  function initMod03() {
    // Clickable UML Class Diagram Inspector
    const umlDetails = {
      karakter: {
        title: 'Class : Karakter (Kelas Induk / Superclass)',
        badge: 'Enkapsulasi & Blueprint Dasar',
        desc: 'Menyimpan 3 atribut inti berhak akses private (nama, hp, attackPower), constructor yang langsung memanggil setHp(hp) agar validasi aktif sejak awal, getter publik, setter bervalidasi, serang(), dan tampilkanStatus().',
        code: 'public class Karakter { private String nama; private int hp; private int attackPower; ... }'
      },
      warrior: {
        title: 'Class : Warrior extends Karakter (Subclass)',
        badge: 'Pewarisan & @Override',
        desc: 'Mewarisi seluruh struktur Karakter menggunakan extends, memanggil super(nama, hp, attackPower) di constructor, menambah private int armor, serta menimpa serang() (@Override) untuk menebas dengan Pedang Baja (+5 damage).',
        code: 'public class Warrior extends Karakter { private int armor; @Override public void serang(Karakter target) { ... } }'
      },
      mage: {
        title: 'Class : Mage extends Karakter (Subclass)',
        badge: 'Pewarisan, Validasi Mana & Polimorfisme',
        desc: 'Mewarisi Karakter, menambah private int mana, dan menimpa serang(): jika mana >= 10, kurangi mana 10 & lempar Bola Api (+15 damage); jika mana habis, otomatis memanggil super.serang(target) milik induk!',
        code: 'public class Mage extends Karakter { private int mana; /* if (mana >= 10) ... else super.serang(target); */ }'
      },
      interface: {
        title: '<<interface>> DapatPulih & Kelas Kreasi (Healer / Archer)',
        badge: 'Abstraksi & Pengayaan Kreativitas',
        desc: 'Interface adalah kontrak abstrak berisi daftar method tanpa isi (void heal(int jumlah);). Subclass Healer dapat menerapkan pewarisan sekaligus kontrak interface: extends Karakter implements DapatPulih.',
        code: 'public interface DapatPulih { void heal(int jumlah); }\npublic class Healer extends Karakter implements DapatPulih { ... }'
      }
    };

    function showUmlDetail(key) {
      const d = umlDetails[key] || umlDetails.karakter;
      document.querySelectorAll('.uml-node').forEach((n) => n.classList.toggle('selected', n.dataset.uml === key));
      const box = document.getElementById('uml-inspector-box');
      if (box) {
        box.innerHTML = `
          <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px;">
            <strong style="color: var(--accent-gold-bright); font-size: 0.95rem;">${d.title}</strong>
            <span class="badge badge-teal">${d.badge}</span>
          </div>
          <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 8px;">${d.desc}</p>
          <div style="font-family: var(--font-mono); font-size: 0.78rem; padding: 8px 12px; background: var(--bg-inset); border-radius: 7px; border: 1px solid var(--border-subtle); color: var(--accent-teal); white-space: pre-wrap;">${HL.escapeHtml(d.code)}</div>
        `;
      }
    }

    document.querySelectorAll('.uml-node').forEach((node) => {
      node.addEventListener('click', () => showUmlDetail(node.dataset.uml));
    });
    showUmlDetail('karakter');

    // 4 Pilar OOP Tabs
    const pillarViews = {
      encapsulation: () => `
        <div class="grid-2" style="align-items: start;">
          <div>
            <h3 style="color: var(--accent-teal); margin-bottom: 8px;">🔒 Enkapsulasi (Encapsulation)</h3>
            <p style="font-size: 0.88rem; color: var(--text-secondary); margin-bottom: 12px;">
              Membungkus data dan method dalam satu class serta membatasi akses langsung terhadap atribut penting menggunakan modifier <code>private</code>. Perubahan data hanya diizinkan lewat method <strong>getter</strong> (membaca) dan <strong>setter</strong> (mengubah dengan validasi aturan bisnis).
            </p>
            <div class="panel-subtle">
              <strong style="font-size: 0.84rem; color: var(--accent-gold-bright);">Mengapa Wajib di Proyek RPG?</strong>
              <ul style="padding-left: 18px; margin-top: 6px; font-size: 0.83rem; color: var(--text-secondary); display: flex; flex-direction: column; gap: 5px;">
                <li>Mencegah kode luar menulis <code>p1.hp = -999;</code> secara ilegal.</li>
                <li>Validasi <code>if (hp &lt; 0) this.hp = 0;</code> memastikan sisa HP berhenti rapi di 0.</li>
                <li>Constructor langsung memanggil <code>setHp(hp);</code> agar data awal selalu valid.</li>
              </ul>
            </div>
          </div>
          <div class="code-window">
            <div class="code-window-bar">
              <div class="window-dots"><i></i><i></i><i></i></div>
              <span class="code-filename">Enkapsulasi — Karakter.java</span>
            </div>
            <div class="code-body">${HL.renderCodeLines(`private int hp; // Terkunci di dalam class

public int getHp() { return hp; } // Getter

public void setHp(int hp) { // Setter bervalidasi
    if (hp < 0) {
        this.hp = 0; // Aturan bisnis terjaga!
    } else {
        this.hp = hp;
    }
}`, [1, 6, 7], 'hl-active')}</div>
          </div>
        </div>
      `,
      inheritance: () => `
        <div class="grid-2" style="align-items: start;">
          <div>
            <h3 style="color: var(--accent-gold-bright); margin-bottom: 8px;">🧬 Pewarisan (Inheritance: extends &amp; super)</h3>
            <p style="font-size: 0.88rem; color: var(--text-secondary); margin-bottom: 12px;">
              Mekanisme di mana kelas turunan (<em>subclass</em>) mewarisi atribut dan method kelas induk (<em>superclass</em>) memakai kata kunci <code>extends</code>. Constructor kelas induk dipanggil dari kelas turunan menggunakan kata kunci <code>super(...)</code> pada baris pertama.
            </p>
            <div class="panel-subtle">
              <strong style="font-size: 0.84rem; display: block; margin-bottom: 8px;">🧪 Eksperimen: Bagaimana jika <code>super(...)</code> dihapus?</strong>
              <button id="btn-toggle-super-err" class="btn btn-crimson btn-sm">Simulasikan Hapus super(...)</button>
              <div id="super-err-feedback" class="feedback-box warn" style="margin-top: 10px;">
                <strong>❌ COMPILE ERROR!</strong> <code>constructor Karakter in class Karakter cannot be applied to given types; required: String, int, int; found: no arguments.</code><br/>
                Karena kelas induk <code>Karakter</code> memiliki constructor berparameter, subclass <code>Warrior</code> &amp; <code>Mage</code> wajib memanggil <code>super(nama, hp, attackPower);</code>!
              </div>
            </div>
          </div>
          <div class="code-window">
            <div class="code-window-bar">
              <div class="window-dots"><i></i><i></i><i></i></div>
              <span class="code-filename">Pewarisan — Warrior.java</span>
            </div>
            <div class="code-body">${HL.renderCodeLines(`public class Warrior extends Karakter {
    private int armor; // Atribut khas Warrior

    public Warrior(String nama, int hp, int atk, int armor) {
        super(nama, hp, atk); // Wajib di baris pertama!
        this.armor = armor;
    }
}`, [1, 5], 'hl-gold')}</div>
          </div>
        </div>
      `,
      polymorphism: () => `
        <div class="stack" style="gap: 14px;">
          <p style="font-size: 0.88rem; color: var(--text-secondary);">
            <strong style="color: var(--accent-cobalt);">🎭 Polimorfisme (Polymorphism)</strong> adalah kemampuan satu nama method menghasilkan perilaku berbeda. Terdiri atas dua bentuk utama yang wajib dibedakan:
          </p>
          <div class="grid-2">
            <div class="code-window">
              <div class="code-window-bar">
                <div class="window-dots"><i></i><i></i><i></i></div>
                <span class="code-filename">A. Method Overloading (1 Class, Parameter Beda)</span>
              </div>
              <div class="code-body">${HL.renderCodeLines(`// Di dalam SATU class yang sama:
public void serang(Karakter target) {
    // Serangan normal
}

public void serang(Karakter target, int bonus) {
    // Nama method SAMA, jumlah parameter BEDA!
}`, [2, 6], 'hl-active')}</div>
            </div>
            <div class="code-window">
              <div class="code-window-bar">
                <div class="window-dots"><i></i><i></i><i></i></div>
                <span class="code-filename">B. Method Overriding (Subclass, @Override)</span>
              </div>
              <div class="code-body">${HL.renderCodeLines(`// Di kelas turunan Warrior & Mage:
@Override
public void serang(Karakter target) {
    // Nama & parameter PERSIS SAMA dgn induk,
    // tetapi isi aksinya ditulis ulang!
}
// Runtime: p1.serang(p2) -> Pedang Baja
//          p2.serang(p1) -> Bola Api`, [2, 3], 'hl-gold')}</div>
            </div>
          </div>
        </div>
      `,
      abstraction: () => `
        <div class="grid-2" style="align-items: start;">
          <div>
            <h3 style="color: var(--accent-violet); margin-bottom: 8px;">🧩 Abstraksi (Abstract Class &amp; Interface)</h3>
            <p style="font-size: 0.88rem; color: var(--text-secondary); margin-bottom: 12px;">
              Menyembunyikan kerumitan implementasi teknis dan hanya menampilkan kerangka perilaku esensial melalui <code>abstract class</code> atau <code>interface</code> (<code>implements</code>).
            </p>
            <ul style="padding-left: 18px; font-size: 0.84rem; color: var(--text-secondary); display: flex; flex-direction: column; gap: 6px;">
              <li><strong>Abstract Class:</strong> Tidak bisa langsung diinstansiasi (<code>new</code>); dapat memaksa setiap subclass mengimplementasikan method abstrak seperti <code>skillKhusus()</code>.</li>
              <li><strong>Interface:</strong> Kontrak murni berisi daftar method tanpa isi (misal <code>interface DapatPulih</code> → <code>void heal(int jumlah);</code>) yang dapat diterapkan oleh banyak kelas berbeda dengan <code>implements</code>.</li>
            </ul>
          </div>
          <div class="code-window">
            <div class="code-window-bar">
              <div class="window-dots"><i></i><i></i><i></i></div>
              <span class="code-filename">Kontrak Interface — DapatPulih.java</span>
            </div>
            <div class="code-body">${HL.renderCodeLines(`public interface DapatPulih {
    void heal(int jumlah); // Kontrak wajib
}

public class Healer extends Karakter implements DapatPulih {
    @Override
    public void heal(int jumlah) {
        setHp(getHp() + jumlah);
    }
}`, [1, 2, 5, 6], 'hl-active')}</div>
          </div>
        </div>
      `
    };

    function renderPillar(key) {
      const container = document.getElementById('pillar-content');
      if (!container || !pillarViews[key]) return;
      container.innerHTML = pillarViews[key]();
      document.querySelectorAll('#pillar-tabs .tab-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.pillar === key);
      });
      if (key === 'inheritance') {
        document.getElementById('btn-toggle-super-err')?.addEventListener('click', () => {
          document.getElementById('super-err-feedback')?.classList.toggle('show');
        });
      }
    }

    document.querySelectorAll('#pillar-tabs .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => renderPillar(btn.dataset.pillar));
    });
    renderPillar('encapsulation');

    // Interactive Access Modifier Scope Tester
    const zoneLabels = [
      { title: 'Dalam Class Sama', sub: 'Karakter.java' },
      { title: 'Package Sama', sub: 'com.smkn2surakarta.pplg.rpg' },
      { title: 'Subclass (Beda Package)', sub: 'ext.game.Boss extends Karakter' },
      { title: 'Semua Class (Dunia Luar)', sub: 'other.app.HackTool' }
    ];

    function renderAccessMod(modKey) {
      const mod = DATA.accessModifiers[modKey];
      if (!mod) return;
      document.querySelectorAll('#access-selector .tab-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.mod === modKey);
      });
      const sumBox = document.getElementById('access-summary-box');
      if (sumBox) {
        sumBox.innerHTML = `
          <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;">
            <div>
              <strong style="color: var(--accent-teal); font-family: var(--font-mono); font-size: 0.96rem;">${mod.name}</strong>
              <p style="font-size: 0.84rem; color: var(--text-secondary); margin-top: 3px;">${mod.summary}</p>
            </div>
            <code style="background: var(--bg-inset); padding: 6px 10px; border-radius: 6px; border: 1px solid var(--border-subtle); font-size: 0.78rem; color: var(--accent-gold-bright);">${HL.escapeHtml(mod.example)}</code>
          </div>
        `;
      }
      const grid = document.getElementById('access-zone-grid');
      if (grid) {
        grid.innerHTML = zoneLabels
          .map((z, i) => {
            const ok = mod.zones[i];
            return `
              <div class="access-zone ${ok ? 'allowed' : 'denied'}">
                <strong style="font-size: 0.86rem; display: block;">${z.title}</strong>
                <small style="font-family: var(--font-mono); font-size: 0.69rem; color: var(--text-muted);">${z.sub}</small>
                <div><span class="access-status">${ok ? '✓ DIIZINKAN (Ya)' : '✕ DITOLAK (Tidak)'}</span></div>
              </div>
            `;
          })
          .join('');
      }
    }

    document.querySelectorAll('#access-selector .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => renderAccessMod(btn.dataset.mod));
    });
    renderAccessMod('private');
  }

  /* ========================================================================
     6. MODULE 04: ARENA SIMULATOR RPG BINDINGS
     ======================================================================== */
  function initMod04() {
    SIM.renderAll();

    document.querySelectorAll('.ide-file-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        SIM.selectFile(tab.dataset.file, []);
      });
    });

    document.getElementById('btn-sim-copy')?.addEventListener('click', () => {
      const code = DATA.javaFiles[SIM.activeFile] || '';
      copyToClipboard(code, SIM.activeFile);
    });

    document.getElementById('btn-sim-run-all')?.addEventListener('click', () => SIM.runFullSimulation());
    document.getElementById('btn-sim-reset')?.addEventListener('click', () => {
      SIM.resetState(true);
      showToast('↺ Arena & HP/Mana dikembalikan ke kondisi awal.');
    });
    document.getElementById('btn-sim-p1-atk')?.addEventListener('click', () => SIM.warriorAttack());
    document.getElementById('btn-sim-p2-atk')?.addEventListener('click', () => SIM.mageAttack());
    document.getElementById('btn-test-private')?.addEventListener('click', () => SIM.testPrivateViolation());
    document.getElementById('btn-test-setter-neg')?.addEventListener('click', () => SIM.testSetterHp(-50));
    document.getElementById('btn-test-setter-custom')?.addEventListener('click', () => {
      const val = document.getElementById('custom-hp-input')?.value;
      SIM.testSetterHp(val);
    });
  }

  /* ========================================================================
     7. MODULE 05: LKPD PROYEK MINI & KALKULATOR RUBRIK KKTP
     ======================================================================== */
  function initMod05() {
    // Auto-save text fields
    const fieldIds = [
      'lkpd-kelompok', 'lkpd-kelas', 'lkpd-anggota',
      'design-warrior-attr', 'design-warrior-meth',
      'design-mage-attr', 'design-mage-meth',
      'design-kreasi-attr', 'design-kreasi-meth',
      'lkpd-q1', 'lkpd-q2', 'lkpd-q3'
    ];
    fieldIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (state.lkpdFields[id]) el.value = state.lkpdFields[id];
      el.addEventListener('input', () => {
        state.lkpdFields[id] = el.value;
        saveState();
      });
    });

    document.getElementById('btn-print-lkpd')?.addEventListener('click', () => window.print());

    // Fill sample class design (Teacher Mode)
    document.getElementById('btn-fill-design-sample')?.addEventListener('click', () => {
      const samples = {
        'design-warrior-attr': 'private int armor',
        'design-warrior-meth': 'Warrior(...), getArmor(), @Override serang(Karakter target)',
        'design-mage-attr': 'private int mana',
        'design-mage-meth': 'Mage(...), getMana(), @Override serang(Karakter target) + super.serang()',
        'design-kreasi-attr': 'Archer: private int jumlahPanah | Healer: implements DapatPulih',
        'design-kreasi-meth': '@Override serang(target) / heal(int jumlah)'
      };
      Object.entries(samples).forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (el) {
          el.value = val;
          state.lkpdFields[id] = val;
        }
      });
      saveState();
      showToast('🎓 Contoh tabel perancangan kelas referensi diisi.');
    });

    // Check completeness of Class Design Table
    document.getElementById('btn-check-design')?.addEventListener('click', () => {
      const wAttr = (document.getElementById('design-warrior-attr')?.value || '').toLowerCase();
      const wMeth = (document.getElementById('design-warrior-meth')?.value || '').toLowerCase();
      const mAttr = (document.getElementById('design-mage-attr')?.value || '').toLowerCase();
      const mMeth = (document.getElementById('design-mage-meth')?.value || '').toLowerCase();
      const fb = document.getElementById('design-feedback');
      if (!fb) return;

      const checks = [
        { ok: wAttr.includes('private') && wAttr.includes('armor'), msg: 'Atribut Warrior harus memuat private dan armor' },
        { ok: wMeth.includes('serang'), msg: 'Method Warrior harus memuat serang() (@Override)' },
        { ok: mAttr.includes('private') && mAttr.includes('mana'), msg: 'Atribut Mage harus memuat private dan mana' },
        { ok: mMeth.includes('serang'), msg: 'Method Mage harus memuat serang() (@Override)' }
      ];
      const missing = checks.filter((c) => !c.ok).map((c) => c.msg);

      if (missing.length === 0) {
        fb.className = 'feedback-box ok show';
        fb.textContent = '✓ Mantap! Rancangan kelas Warrior & Mage sudah memenuhi indikator enkapsulasi (private) dan polimorfisme (serang). Tim siap masuk ke Langkah 1–6 di IDE!';
      } else {
        fb.className = 'feedback-box warn show';
        fb.innerHTML = '⚠️ Beberapa elemen rancangan belum lengkap: <ul style="margin-top:4px; padding-left:18px;">' + missing.map((m) => `<li>${m}</li>`).join('') + '</ul>';
      }
    });

    // Render Langkah 1-6 Checklist
    const stepsGrid = document.getElementById('lkpd-steps-grid');
    function updateStepCounter() {
      const done = DATA.lkpdSteps.filter((s) => state.lkpdChecks[s.id]).length;
      const counter = document.getElementById('lkpd-step-counter');
      if (counter) counter.textContent = `${done} / ${DATA.lkpdSteps.length} Langkah Selesai`;
    }

    if (stepsGrid) {
      stepsGrid.innerHTML = DATA.lkpdSteps
        .map((step) => {
          const checked = Boolean(state.lkpdChecks[step.id]);
          return `
            <div class="step-checklist-card ${checked ? 'completed' : ''}" id="step-card-${step.id}">
              <div style="display: flex; justify-content: space-between; align-items: start; gap: 10px; margin-bottom: 10px;">
                <label class="check-toggle">
                  <input type="checkbox" data-step-id="${step.id}" ${checked ? 'checked' : ''} />
                  <span>${step.title}</span>
                </label>
                <span class="badge badge-teal" style="flex-shrink: 0;">${step.time}</span>
              </div>
              <ul style="padding-left: 18px; font-size: 0.81rem; color: var(--text-secondary); display: flex; flex-direction: column; gap: 5px;">
                ${step.items.map((it) => `<li>${HL.escapeHtml(it)}</li>`).join('')}
              </ul>
            </div>
          `;
        })
        .join('');

      stepsGrid.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
        cb.addEventListener('change', () => {
          const sid = cb.dataset.stepId;
          state.lkpdChecks[sid] = cb.checked;
          saveState();
          document.getElementById(`step-card-${sid}`)?.classList.toggle('completed', cb.checked);
          updateStepCounter();
        });
      });
      updateStepCounter();
    }

    // Toggle LKPD Analysis Hints
    document.getElementById('btn-toggle-lkpd-hints')?.addEventListener('click', () => {
      document.querySelectorAll('.lkpd-hint').forEach((h) => h.classList.toggle('show'));
    });

    // Rubric Calculator & KKTP
    const rubContainer = document.getElementById('rubric-calculator');
    function recalcRubric() {
      let projectScore = 0;
      DATA.rubricCriteria.forEach((c) => {
        const lvl = Number(state.rubricScores[c.id] || 4);
        projectScore += (lvl / 4) * c.weight;
      });
      const sumatif = Math.min(100, Math.max(0, Number(document.getElementById('calc-sumatif')?.value || 0)));
      const formatif = Math.min(100, Math.max(0, Number(document.getElementById('calc-formatif')?.value || 0)));
      const finalScore = projectScore * 0.5 + sumatif * 0.3 + formatif * 0.2;

      const projEl = document.getElementById('rubric-project-score');
      const finEl = document.getElementById('calc-final-score');
      const kktpEl = document.getElementById('calc-kktp-badge');
      if (projEl) projEl.textContent = projectScore.toFixed(1);
      if (finEl) finEl.textContent = finalScore.toFixed(1);
      if (kktpEl) {
        if (finalScore >= 86) {
          kktpEl.className = 'badge badge-emerald';
          kktpEl.textContent = '86–100: Sangat Berkembang → Program Pengayaan';
        } else if (finalScore >= 75) {
          kktpEl.className = 'badge badge-teal';
          kktpEl.textContent = '75–85: Mencapai KKTP / Berkembang Sesuai Harapan (Tuntas)';
        } else {
          kktpEl.className = 'badge badge-crimson';
          kktpEl.textContent = '< 75: Belum Mencapai KKTP → Program Remedial';
        }
      }
    }

    if (rubContainer) {
      rubContainer.innerHTML = DATA.rubricCriteria
        .map((c) => {
          const activeLvl = state.rubricScores[c.id] || 4;
          return `
            <div class="panel-subtle">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <strong style="font-size: 0.9rem;">${c.name}</strong>
                <span class="badge badge-gold">Bobot ${c.weight}%</span>
              </div>
              <div class="grid-4" style="gap: 8px;">
                ${[4, 3, 2, 1]
                  .map((lvl) => `
                    <button class="quiz-opt rubric-choice ${activeLvl === lvl ? 'selected' : ''}" data-cid="${c.id}" data-lvl="${lvl}" style="flex-direction: column; align-items: flex-start; gap: 4px; padding: 9px 10px;">
                      <strong style="font-family: var(--font-mono); font-size: 0.74rem; color: var(--accent-teal);">Skor ${lvl}</strong>
                      <span style="font-size: 0.75rem; line-height: 1.4;">${c.levels[lvl]}</span>
                    </button>
                  `)
                  .join('')}
              </div>
            </div>
          `;
        })
        .join('');

      rubContainer.querySelectorAll('.rubric-choice').forEach((btn) => {
        btn.addEventListener('click', () => {
          const cid = btn.dataset.cid;
          const lvl = Number(btn.dataset.lvl);
          state.rubricScores[cid] = lvl;
          saveState();
          rubContainer.querySelectorAll(`[data-cid="${cid}"]`).forEach((b) => b.classList.remove('selected'));
          btn.classList.add('selected');
          recalcRubric();
        });
      });
    }

    document.getElementById('calc-sumatif')?.addEventListener('input', recalcRubric);
    document.getElementById('calc-formatif')?.addEventListener('input', recalcRubric);
    recalcRubric();
  }

  /* ========================================================================
     8. MODULE 06: EVALUASI SUMATIF (LAMPIRAN B.3) & REFLEKSI
     ======================================================================== */
  function initMod06() {
    const list = document.getElementById('summative-list');
    if (list) {
      list.innerHTML = DATA.summativeQuestions
        .map((q) => {
          const snippetHtml = q.snippet
            ? `<div class="code-window" style="margin: 10px 0;"><div class="code-body">${HL.renderCodeLines(q.snippet)}</div></div>`
            : '';

          let bodyHtml = '';
          if (q.type === 'choice-plus-reason') {
            bodyHtml = `
              <div class="quiz-options">
                ${q.options
                  .map((opt, oi) => `
                    <button class="quiz-opt sum-opt" data-sqid="${q.id}" data-oi="${oi}">
                      <span class="badge" style="padding: 2px 7px;">${String.fromCharCode(65 + oi)}</span>
                      <span>${HL.escapeHtml(opt)}</span>
                    </button>
                  `)
                  .join('')}
              </div>
            `;
          } else {
            bodyHtml = `
              <textarea id="sum-text-${q.id}" class="form-textarea" style="font-family: var(--font-mono); font-size: 0.82rem; min-height: 112px; margin-top: 8px;" placeholder="${HL.escapeHtml(q.placeholder)}"></textarea>
            `;
          }

          return `
            <div class="quiz-card">
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 8px;">
                <strong style="font-size: 0.94rem;">Soal ${q.num}. ${q.title}</strong>
                <span class="badge badge-gold">Bobot: ${q.weight}</span>
              </div>
              <p style="font-size: 0.86rem; color: var(--text-secondary);">${q.prompt}</p>
              ${snippetHtml}
              ${bodyHtml}
              <div id="sum-fb-${q.id}" class="feedback-box"></div>
              <div class="teacher-only" style="margin-top: 10px; padding: 9px 11px; border-radius: 7px; background: var(--accent-gold-soft); border: 1px solid var(--accent-gold-border); font-size: 0.79rem; color: var(--accent-gold-bright);">
                🎓 <strong>Kunci Resmi B.3:</strong> ${HL.escapeHtml(q.officialKey)}
              </div>
            </div>
          `;
        })
        .join('');

      // Wire choice clicks & textarea persistence
      list.querySelectorAll('.sum-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          const { sqid, oi } = btn.dataset;
          state.summativeAnswers[sqid] = Number(oi);
          saveState();
          list.querySelectorAll(`[data-sqid="${sqid}"]`).forEach((b) => b.classList.remove('selected', 'correct', 'wrong'));
          btn.classList.add('selected');
        });
      });

      DATA.summativeQuestions.forEach((q) => {
        if (q.type === 'code-fix') {
          const ta = document.getElementById(`sum-text-${q.id}`);
          if (ta) {
            if (typeof state.summativeAnswers[q.id] === 'string') ta.value = state.summativeAnswers[q.id];
            ta.addEventListener('input', () => {
              state.summativeAnswers[q.id] = ta.value;
              saveState();
            });
          }
        } else if (typeof state.summativeAnswers[q.id] === 'number') {
          const btn = list.querySelector(`[data-sqid="${q.id}"][data-oi="${state.summativeAnswers[q.id]}"]`);
          if (btn) btn.classList.add('selected');
        }
      });
    }

    document.getElementById('btn-grade-summative')?.addEventListener('click', () => {
      let total = 0;

      DATA.summativeQuestions.forEach((q) => {
        const fb = document.getElementById(`sum-fb-${q.id}`);
        if (q.type === 'choice-plus-reason') {
          const chosen = state.summativeAnswers[q.id];
          document.querySelectorAll(`[data-sqid="${q.id}"]`).forEach((b) => {
            const oi = Number(b.dataset.oi);
            b.classList.remove('correct', 'wrong');
            if (oi === q.correctIndex) b.classList.add('correct');
            else if (oi === chosen) b.classList.add('wrong');
          });
          if (chosen === q.correctIndex) {
            total += q.weight;
            if (fb) {
              fb.className = 'feedback-box ok show';
              fb.textContent = `✓ Benar (+${q.weight} poin)! ${q.officialKey}`;
            }
          } else if (fb) {
            fb.className = 'feedback-box warn show';
            fb.textContent = `✕ Belum tepat (+0 poin). Pembahasan: ${q.officialKey}`;
          }
        } else {
          const raw = (document.getElementById(`sum-text-${q.id}`)?.value || '').trim();
          const norm = raw.toLowerCase();
          let matched = 0;
          const missing = [];
          q.requiredTokens.forEach((tok) => {
            if (norm.includes(tok.toLowerCase())) matched++;
            else missing.push(tok);
          });
          const earned = Math.round((matched / q.requiredTokens.length) * q.weight);
          total += earned;
          if (fb) {
            fb.className = earned >= Math.round(q.weight * 0.75) ? 'feedback-box ok show' : 'feedback-box warn show';
            fb.innerHTML = `<strong>Skor Otomatis: ${earned} / ${q.weight}</strong>${missing.length ? ` — Elemen yang belum muncul: <code>${missing.join(', ')}</code>.` : ' — Semua elemen kunci OOP terpenuhi!'}<br/><small style="opacity:0.9;">Kunci Acuan: ${HL.escapeHtml(q.officialKey)}</small>`;
          }
        }
      });

      // Sync sumatif score into rubric calculator
      const calcSum = document.getElementById('calc-sumatif');
      if (calcSum) {
        calcSum.value = String(total);
        calcSum.dispatchEvent(new Event('input'));
      }

      const banner = document.getElementById('summative-result-banner');
      const valEl = document.getElementById('sum-score-val');
      const descEl = document.getElementById('sum-status-desc');
      const actEl = document.getElementById('sum-action-wrap');

      if (banner) banner.style.display = 'flex';
      if (valEl) valEl.textContent = String(total);

      if (total >= 86) {
        if (descEl) descEl.textContent = 'Sangat Berkembang (86–100)! Kamu siap mengambil tantangan lanjutan Program Pengayaan (Abstract Class, Interface DapatPulih, & ArrayList).';
        if (actEl) actEl.innerHTML = `<button class="btn btn-gold" id="btn-go-pengayaan">🚀 Buka Program Pengayaan →</button>`;
        document.getElementById('btn-go-pengayaan')?.addEventListener('click', () => {
          navigateTo('diferensiasi');
          switchDiffTab('pengayaan');
        });
      } else if (total >= 75) {
        if (descEl) descEl.textContent = 'Mencapai KKTP / Berkembang Sesuai Harapan (75–85 — Tuntas)! Pertahankan konsistensi praktik OOP dan boleh ikut mencoba tantangan pengayaan.';
        if (actEl) actEl.innerHTML = `<span class="badge badge-emerald" style="font-size:0.85rem; padding: 8px 14px;">✓ TUNTAS KKTP</span>`;
      } else {
        if (descEl) descEl.textContent = 'Belum Mencapai KKTP (< 75). Jangan khawatir — mari kuatkan konsep enkapsulasi & pewarisan di Lab Remedial Terbimbing Kendaraan & Motor!';
        if (actEl) actEl.innerHTML = `<button class="btn btn-primary" id="btn-go-remedial">🛠️ Buka Lab Remedial Terbimbing →</button>`;
        document.getElementById('btn-go-remedial')?.addEventListener('click', () => {
          navigateTo('diferensiasi');
          switchDiffTab('remedial');
        });
      }
    });

    document.getElementById('btn-reset-summative')?.addEventListener('click', () => {
      state.summativeAnswers = {};
      saveState();
      document.querySelectorAll('.sum-opt').forEach((b) => b.classList.remove('selected', 'correct', 'wrong'));
      DATA.summativeQuestions.forEach((q) => {
        const ta = document.getElementById(`sum-text-${q.id}`);
        if (ta) ta.value = '';
        document.getElementById(`sum-fb-${q.id}`)?.classList.remove('show');
      });
      const banner = document.getElementById('summative-result-banner');
      if (banner) banner.style.display = 'none';
    });

    // Lembar Refleksi Peserta Didik
    const refList = document.getElementById('student-reflection-list');
    if (refList) {
      refList.innerHTML = DATA.studentReflections
        .map((txt, i) => `
          <div class="panel-subtle" style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;">
            <span style="font-size: 0.86rem; flex: 1; min-width: 240px;"><strong>${i + 1}.</strong> ${txt}</span>
            <div style="display: inline-flex; gap: 8px;">
              <button class="btn btn-sm ref-btn ${state.reflections['r' + i] === 'Ya' ? 'btn-primary' : ''}" data-ri="${i}" data-val="Ya">✓ Ya</button>
              <button class="btn btn-sm ref-btn ${state.reflections['r' + i] === 'Belum' ? 'btn-crimson' : ''}" data-ri="${i}" data-val="Belum">○ Belum</button>
            </div>
          </div>
        `)
        .join('');

      refList.querySelectorAll('.ref-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ri = btn.dataset.ri;
          const val = btn.dataset.val;
          state.reflections['r' + ri] = val;
          saveState();
          refList.querySelectorAll(`[data-ri="${ri}"]`).forEach((b) => b.classList.remove('btn-primary', 'btn-crimson'));
          btn.classList.add(val === 'Ya' ? 'btn-primary' : 'btn-crimson');
        });
      });
    }

    const rMenarik = document.getElementById('ref-menarik');
    const rTanya = document.getElementById('ref-tanya');
    if (rMenarik && state.reflections.menarik) rMenarik.value = state.reflections.menarik;
    if (rTanya && state.reflections.tanya) rTanya.value = state.reflections.tanya;

    document.getElementById('btn-save-reflection')?.addEventListener('click', () => {
      state.reflections.menarik = rMenarik?.value || '';
      state.reflections.tanya = rTanya?.value || '';
      saveState();
      showToast('💾 Lembar refleksi peserta didik tersimpan!');
    });

    // Refleksi Pendidik (Teacher Mode)
    const tRef = document.getElementById('teacher-reflection-list');
    if (tRef) {
      tRef.innerHTML = DATA.teacherReflections
        .map((q, i) => `
          <div style="font-size: 0.84rem; color: var(--text-primary);">
            <strong>${i + 1}.</strong> ${q}
            <input class="form-input" style="margin-top: 5px;" placeholder="Catatan refleksi guru..." />
          </div>
        `)
        .join('');
    }
  }

  /* ========================================================================
     9. MODULE 07: PENGAYAAN & REMEDIAL SKELETON COMPILER
     ======================================================================== */
  function switchDiffTab(target) {
    const pPane = document.getElementById('diff-pane-pengayaan');
    const rPane = document.getElementById('diff-pane-remedial');
    if (pPane) pPane.style.display = target === 'pengayaan' ? 'flex' : 'none';
    if (rPane) rPane.style.display = target === 'remedial' ? 'flex' : 'none';
    document.querySelectorAll('#diff-tabs .tab-btn').forEach((b) => {
      const active = b.dataset.diff === target;
      b.classList.toggle('active-gold', active && target === 'pengayaan');
      b.classList.toggle('active', active && target === 'remedial');
    });
  }

  function initMod07() {
    document.querySelectorAll('#diff-tabs .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchDiffTab(btn.dataset.diff));
    });

    // Render 3 Program Pengayaan Challenges
    const enList = document.getElementById('enrichment-list');
    if (enList) {
      enList.innerHTML = DATA.enrichmentChallenges
        .map((ch) => `
          <article class="panel">
            <div class="panel-header">
              <div>
                <span class="badge badge-gold" style="margin-bottom: 8px;">${ch.badge}</span>
                <h3 style="font-size: 1.05rem;">${ch.title}</h3>
              </div>
              <button class="btn btn-sm" data-toggle-en="${ch.id}">Lihat Contoh Kode</button>
            </div>
            <p style="font-size: 0.87rem; color: var(--text-secondary);">${ch.desc}</p>
            <div id="en-code-${ch.id}" style="display: none; margin-top: 14px;">
              <div class="code-window">
                <div class="code-window-bar">
                  <div class="window-dots"><i></i><i></i><i></i></div>
                  <span class="code-filename">Referensi Pengayaan — ${ch.id.toUpperCase()}</span>
                  <button class="btn btn-sm" data-copy-en="${ch.id}">📋 Salin</button>
                </div>
                <div class="code-body">${HL.renderCodeLines(ch.code)}</div>
              </div>
            </div>
          </article>
        `)
        .join('');

      enList.querySelectorAll('[data-toggle-en]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const box = document.getElementById(`en-code-${btn.dataset.toggleEn}`);
          if (!box) return;
          const hidden = box.style.display === 'none';
          box.style.display = hidden ? 'block' : 'none';
          btn.textContent = hidden ? 'Sembunyikan Contoh' : 'Lihat Contoh Kode';
        });
      });

      enList.querySelectorAll('[data-copy-en]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ch = DATA.enrichmentChallenges.find((c) => c.id === btn.dataset.copyEn);
          if (ch) copyToClipboard(ch.code, ch.title);
        });
      });
    }

    // Remedial Interactive Skeleton Code Compiler (Page 16)
    const remExpected = [
      { id: 'rem-1', ans: 'private', hint: 'Baris 3: hak akses private untuk enkapsulasi merk' },
      { id: 'rem-2', ans: 'private', hint: 'Baris 4: hak akses private untuk enkapsulasi kecepatan' },
      { id: 'rem-3', ans: 'merk', hint: 'Baris 11: getMerk() harus mengembalikan atribut merk' },
      { id: 'rem-4', ans: 'k', hint: 'Baris 14: jika k >= 0 maka gunakan parameter k' },
      { id: 'rem-5', ans: 'extends', hint: 'Baris 22: kata kunci pewarisan Java adalah extends' },
      { id: 'rem-6', ans: 'super', hint: 'Baris 24: panggil constructor kelas induk dengan super' }
    ];

    document.getElementById('btn-rem-hint')?.addEventListener('click', () => {
      document.getElementById('rem-hint-box')?.classList.toggle('show');
    });

    document.getElementById('btn-rem-solve')?.addEventListener('click', () => {
      remExpected.forEach((item) => {
        const el = document.getElementById(item.id);
        if (el) {
          el.value = item.ans;
          el.classList.remove('invalid');
          el.classList.add('valid');
        }
      });
      showToast('🎓 Kunci isian remedial telah dilengkapi.');
    });

    document.getElementById('btn-rem-reset')?.addEventListener('click', () => {
      remExpected.forEach((item) => {
        const el = document.getElementById(item.id);
        if (el) {
          el.value = '';
          el.classList.remove('valid', 'invalid');
        }
      });
      const con = document.getElementById('rem-console-output');
      if (con) con.innerHTML = '<div class="con-line con-status">Siap mengompilasi... lengkapi 6 kolom di atas lalu klik "Compile & Uji Program Remedial".</div>';
    });

    document.getElementById('btn-rem-compile')?.addEventListener('click', () => {
      const errors = [];
      remExpected.forEach((item, idx) => {
        const el = document.getElementById(item.id);
        const val = (el?.value || '').trim();
        const ok = val === item.ans;
        if (el) {
          el.classList.toggle('valid', ok);
          el.classList.toggle('invalid', !ok);
        }
        if (!ok) {
          errors.push(`Isian #${idx + 1} tidak sesuai ("${val || 'kosong'}") → ${item.hint}`);
        }
      });

      const con = document.getElementById('rem-console-output');
      if (!con) return;

      if (errors.length > 0) {
        con.innerHTML =
          `<div class="con-line con-err">BUILD FAILED — Ditemukan ${errors.length} kesalahan sintaksis/konsep:</div>` +
          errors.map((e) => `<div class="con-line con-err">  • ${HL.escapeHtml(e)}</div>`).join('');
      } else {
        con.innerHTML = `
          <div class="con-line con-ok">✓ BUILD SUCCESSFUL — javac Kendaraan.java Motor.java (0 errors)</div>
          <div class="con-line con-sys">$ java MainUjiRemedial</div>
          <div class="con-line con-action">Kendaraan k1 = new Kendaraan("Mobil Listrik", -40);</div>
          <div class="con-line con-ok">→ Validasi setKecepatan(-40) berhasil! Kecepatan: 0 km/jam</div>
          <div class="con-line con-action">k1.klakson(); → Mobil Listrik membunyikan klakson.</div>
          <div class="con-line con-action">Kendaraan m1 = new Motor("Yamaha", 60);</div>
          <div class="con-line con-ok">→ m1.klakson(); [@Override] → Yamaha berbunyi: Tin! Tin!</div>
          <div class="con-line con-sys">🎉 Selamat! Seluruh konsep Enkapsulasi, Pewarisan, &amp; @Override remedial berhasil dituntaskan!</div>
        `;
        showToast('🎉 Kompilasi Remedial Berhasil tanpa error!');
      }
    });
  }

  /* ========================================================================
     10. MODULE 08: GLOSARIUM & DAFTAR PUSTAKA
     ======================================================================== */
  function initMod08() {
    const categories = ['Semua', ...new Set(DATA.glossary.map((g) => g.cat))];
    let activeCat = 'Semua';
    let query = '';

    const filtersWrap = document.getElementById('glossary-filters');
    const grid = document.getElementById('glossary-grid');

    function renderGlossary() {
      if (!grid) return;
      const filtered = DATA.glossary.filter((item) => {
        const matchCat = activeCat === 'Semua' || item.cat === activeCat;
        const q = query.trim().toLowerCase();
        const matchQ = !q || item.term.toLowerCase().includes(q) || item.def.toLowerCase().includes(q) || item.code.toLowerCase().includes(q);
        return matchCat && matchQ;
      });

      if (filtered.length === 0) {
        grid.innerHTML = `<div class="panel-subtle" style="grid-column: 1 / -1; text-align: center; color: var(--text-muted);">Tidak ada istilah yang cocok dengan kata kunci "${HL.escapeHtml(query)}".</div>`;
        return;
      }

      grid.innerHTML = filtered
        .map((g) => `
          <article class="glossary-card">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
              <strong style="font-size: 0.98rem; color: var(--text-primary);">${g.term}</strong>
              <span class="badge badge-teal" style="padding: 2px 8px; font-size: 0.67rem;">${g.cat}</span>
            </div>
            <p style="font-size: 0.83rem; color: var(--text-secondary); flex: 1;">${g.def}</p>
            <code style="font-size: 0.74rem; padding: 6px 9px; border-radius: 6px; background: var(--bg-inset); border: 1px solid var(--border-subtle); color: var(--accent-gold-bright);">${HL.escapeHtml(g.code)}</code>
          </article>
        `)
        .join('');
    }

    if (filtersWrap) {
      filtersWrap.innerHTML = categories
        .map((cat) => `<button class="tab-btn ${cat === 'Semua' ? 'active' : ''}" style="padding: 5px 10px; font-size: 0.75rem;" data-gcat="${cat}">${cat}</button>`)
        .join('');
      filtersWrap.querySelectorAll('[data-gcat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCat = btn.dataset.gcat;
          filtersWrap.querySelectorAll('[data-gcat]').forEach((b) => b.classList.toggle('active', b.dataset.gcat === activeCat));
          renderGlossary();
        });
      });
    }

    document.getElementById('glossary-search')?.addEventListener('input', (e) => {
      query = e.target.value;
      renderGlossary();
    });
    renderGlossary();

    const refList = document.getElementById('references-list');
    if (refList) {
      refList.innerHTML = DATA.references.map((r) => `<li>${HL.escapeHtml(r)}</li>`).join('');
    }
  }

  /* ========================================================================
     GLOBAL EVENT WIRING & BOOTSTRAP
     ======================================================================== */
  function bindGlobalEvents() {
    // Sidebar mobile/desktop toggle
    document.getElementById('btn-sidebar-toggle')?.addEventListener('click', () => {
      if (state.projector) {
        applyProjector(false);
        return;
      }
      document.getElementById('ide-sidebar')?.classList.toggle('open');
      document.getElementById('sidebar-backdrop')?.classList.toggle('open');
    });
    document.getElementById('sidebar-backdrop')?.addEventListener('click', closeMobileSidebar);

    // Role Switcher
    document.querySelectorAll('.role-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyRole(btn.dataset.role);
        showToast(state.role === 'guru' ? '🎓 Mode Guru aktif — Catatan pengajaran & kunci jawaban tampil.' : '👨‍💻 Mode Siswa aktif — Tampilan eksplorasi & praktikum lab.');
      });
    });

    // Projector Mode Toggle & HUD
    document.getElementById('btn-projector-toggle')?.addEventListener('click', () => {
      applyProjector(!state.projector);
    });
    document.getElementById('hud-exit')?.addEventListener('click', () => applyProjector(false));

    const goOffset = (delta) => {
      const idx = DATA.modules.findIndex((m) => m.id === state.activeMod);
      const next = idx + delta;
      if (next >= 0 && next < DATA.modules.length) {
        navigateTo(DATA.modules[next].id);
      }
    };

    document.getElementById('btn-prev-mod')?.addEventListener('click', () => goOffset(-1));
    document.getElementById('btn-next-mod')?.addEventListener('click', () => goOffset(1));
    document.getElementById('hud-prev')?.addEventListener('click', () => goOffset(-1));
    document.getElementById('hud-next')?.addEventListener('click', () => goOffset(1));

    // Any [data-jump] element
    document.body.addEventListener('click', (e) => {
      const jumper = e.target.closest('[data-jump]');
      if (jumper) {
        navigateTo(jumper.dataset.jump);
      }
    });

    // Keyboard shortcuts (← / → / Esc / P) when not typing inside form fields
    document.addEventListener('keydown', (e) => {
      const tag = (e.target.tagName || '').toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || tag === 'select';
      if (e.key === 'Escape' && state.projector) {
        applyProjector(false);
        return;
      }
      if (typing) return;
      if (e.key === 'ArrowRight' && state.projector) goOffset(1);
      if (e.key === 'ArrowLeft' && state.projector) goOffset(-1);
      if ((e.key === 'p' || e.key === 'P') && !e.ctrlKey && !e.metaKey) {
        applyProjector(!state.projector);
      }
    });
  }

  // Initialize Everything
  document.addEventListener('DOMContentLoaded', () => {
    loadState();
    buildSidebar();
    initTimer();
    initMod01();
    initMod02();
    initMod03();
    initMod04();
    initMod05();
    initMod06();
    initMod07();
    initMod08();
    bindGlobalEvents();

    applyRole(state.role);
    navigateTo(state.activeMod || 'beranda');
  });
})();
