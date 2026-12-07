/* ==========================================================================
   JAVA SYNTAX HIGHLIGHTER & LIVE RPG OOP BATTLE SIMULATOR ENGINE
   Menyelaraskan eksekusi Java (Karakter, Warrior, Mage, MainGame)
   dengan animasi arena Arjuna vs Srikandi & konsol output secara real-time.
   ========================================================================== */

(function () {
  const JAVA_KEYWORDS = new Set([
    'package', 'import', 'public', 'private', 'protected', 'class', 'extends',
    'implements', 'interface', 'abstract', 'void', 'return', 'new', 'this',
    'super', 'if', 'else', 'for', 'while', 'static', 'int', 'boolean', 'final'
  ]);

  const JAVA_TYPES = new Set([
    'String', 'Karakter', 'Warrior', 'Mage', 'MainGame', 'System',
    'Archer', 'Healer', 'DapatPulih', 'AkunPemain', 'Kendaraan', 'Motor',
    'ArrayList', 'Scanner'
  ]);

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  /**
   * Single-pass Java syntax highlighter (safe against nested token collisions)
   */
  function highlightJavaLine(rawLine) {
    const tokenRegex = /(\/\/.*$)|("(?:\\.|[^"\\])*")|(@[A-Za-z_]\w*)|\b([A-Za-z_]\w*)\b|\b(\d+)\b/g;
    let out = '';
    let lastIndex = 0;
    let match;

    while ((match = tokenRegex.exec(rawLine)) !== null) {
      if (match.index > lastIndex) {
        out += escapeHtml(rawLine.slice(lastIndex, match.index));
      }

      const [full, comment, str, ann, ident, num] = match;
      if (comment) {
        out += `<span class="tok-com">${escapeHtml(comment)}</span>`;
      } else if (str) {
        out += `<span class="tok-str">${escapeHtml(str)}</span>`;
      } else if (ann) {
        out += `<span class="tok-ann">${escapeHtml(ann)}</span>`;
      } else if (ident) {
        if (JAVA_KEYWORDS.has(ident)) {
          out += `<span class="tok-kw">${escapeHtml(ident)}</span>`;
        } else if (JAVA_TYPES.has(ident)) {
          out += `<span class="tok-type">${escapeHtml(ident)}</span>`;
        } else {
          // Check if followed by '(' to mark method call/definition
          const nextChar = rawLine[tokenRegex.lastIndex];
          if (nextChar === '(') {
            out += `<span class="tok-fn">${escapeHtml(ident)}</span>`;
          } else {
            out += escapeHtml(ident);
          }
        }
      } else if (num) {
        out += `<span class="tok-num">${escapeHtml(num)}</span>`;
      } else {
        out += escapeHtml(full);
      }

      lastIndex = tokenRegex.lastIndex;
    }

    if (lastIndex < rawLine.length) {
      out += escapeHtml(rawLine.slice(lastIndex));
    }
    return out || ' ';
  }

  /**
   * Renders a full Java source string with line numbers and optional highlighted lines.
   */
  function renderCodeLines(sourceCode, highlightLines = [], highlightClass = 'hl-active') {
    const hlSet = new Set(highlightLines);
    return sourceCode
      .split('\n')
      .map((line, idx) => {
        const lineNo = idx + 1;
        const cls = hlSet.has(lineNo) ? `code-line ${highlightClass}` : 'code-line';
        return `<div class="${cls}" data-line="${lineNo}"><span class="line-num">${lineNo}</span><span class="line-code">${highlightJavaLine(line)}</span></div>`;
      })
      .join('');
  }

  window.JavaHighlighter = {
    highlightJavaLine,
    renderCodeLines,
    escapeHtml
  };

  /* ========================================================================
     RPG OOP BATTLE SIMULATOR STATE & CONTROLLER
     ======================================================================== */
  class RpgOopSimulator {
    constructor() {
      this.activeFile = 'MainGame.java';
      this.highlightedLines = [];
      this.highlightMode = 'hl-active';
      this.isRunningSequence = false;
      this.sequenceToken = 0;
      this.resetState(false);
    }

    resetState(shouldRender = true) {
      this.sequenceToken++;
      this.isRunningSequence = false;
      this.round = 0;
      this.p1 = {
        refType: 'Karakter',
        actualClass: 'Warrior',
        nama: 'Arjuna',
        hp: 100,
        maxHp: 100,
        attackPower: 15,
        armor: 10,
        lastDispatch: 'Siap dieksekusi: p1 = new Warrior("Arjuna", 100, 15, 10)'
      };
      this.p2 = {
        refType: 'Karakter',
        actualClass: 'Mage',
        nama: 'Srikandi',
        hp: 80,
        maxHp: 80,
        attackPower: 12,
        mana: 20,
        maxMana: 20,
        lastDispatch: 'Siap dieksekusi: p2 = new Mage("Srikandi", 80, 12, 20)'
      };
      this.logs = [
        { type: 'sys', text: '$ java com.smkn2surakarta.pplg.rpg.MainGame' },
        { type: 'sys', text: '=== STATUS AWAL ===' },
        { type: 'status', text: '[Arjuna] HP: 100' },
        { type: 'status', text: '[Srikandi] HP: 80' }
      ];
      this.traceMessage = 'Menunggu instruksi — klik "Jalankan Simulasi 3 Ronde" atau coba tombol aksi di kanan.';
      this.traceError = false;
      this.activeFile = 'MainGame.java';
      this.highlightedLines = [6, 7];
      this.highlightMode = 'hl-active';

      if (shouldRender) {
        this.renderAll();
      }
    }

    sleep(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms));
    }

    selectFile(fileName, lines = [], mode = 'hl-active') {
      this.activeFile = fileName;
      this.highlightedLines = lines;
      this.highlightMode = mode;
      this.renderCodePane();
    }

    setTrace(msg, isError = false) {
      this.traceMessage = msg;
      this.traceError = isError;
      const banner = document.getElementById('sim-trace-banner');
      if (banner) {
        banner.textContent = msg;
        banner.classList.toggle('error-trace', isError);
      }
    }

    pushLog(type, text) {
      this.logs.push({ type, text });
      this.renderConsole();
    }

    spawnFloatingTag(targetId, text, variant = '') {
      const card = document.getElementById(targetId);
      if (!card) return;
      const el = document.createElement('div');
      el.className = `float-dmg ${variant}`.trim();
      el.textContent = text;
      card.appendChild(el);
      setTimeout(() => el.remove(), 1150);
    }

    pulseCard(cardId, cls, duration = 500) {
      const card = document.getElementById(cardId);
      if (!card) return;
      card.classList.remove(cls);
      void card.offsetWidth; // trigger reflow
      card.classList.add(cls);
      setTimeout(() => card.classList.remove(cls), duration);
    }

    applySetHp(target, newVal) {
      const clamped = newVal < 0 ? 0 : newVal;
      target.hp = clamped;
      return clamped;
    }

    /**
     * Warrior (Arjuna) attacks Mage (Srikandi) -> @Override Warrior.serang()
     */
    warriorAttack() {
      const dmg = this.p1.attackPower + 5; // 15 + 5 = 20
      this.selectFile('Warrior.java', [14, 15, 16, 17, 18, 19], 'hl-gold');
      this.applySetHp(this.p2, this.p2.hp - dmg);
      this.p1.lastDispatch = '@Override Warrior.serang(p2) → dmg = 15 + 5 = 20';

      this.pulseCard('fighter-p1', 'is-attacking-right', 420);
      this.pulseCard('fighter-p2', 'is-hit', 460);
      this.spawnFloatingTag('fighter-p2', `-${dmg} HP`);

      this.pushLog('action', `${this.p1.nama} menebas ${this.p2.nama} dengan Pedang Baja (-${dmg} HP)`);
      this.setTrace('RUNTIME POLIMORFISME: p1 bertipe Karakter, tapi Java menjalankan Warrior.serang() (@Override) → Pedang Baja (-20 HP).');
      this.renderFighters();
    }

    /**
     * Mage (Srikandi) attacks Warrior (Arjuna) -> @Override Mage.serang() or super.serang()
     */
    mageAttack() {
      if (this.p2.mana >= 10) {
        this.p2.mana -= 10;
        const dmg = this.p2.attackPower + 15; // 12 + 15 = 27
        this.selectFile('Mage.java', [14, 15, 16, 17, 18, 19, 20, 21], 'hl-active');
        this.applySetHp(this.p1, this.p1.hp - dmg);
        this.p2.lastDispatch = `@Override Mage.serang(p1) → Bola Api (-27 HP), Mana: ${this.p2.mana}`;

        this.pulseCard('fighter-p2', 'is-attacking-left', 420);
        this.pulseCard('fighter-p1', 'is-hit', 460);
        this.spawnFloatingTag('fighter-p1', `-${dmg} HP 🔥`);

        this.pushLog('action', `${this.p2.nama} melempar Bola Api ke ${this.p1.nama} (-${dmg} HP) | Sisa Mana: ${this.p2.mana}`);
        this.setTrace(`POLIMORFISME MAGE: mana >= 10 terpenuhi! Sisa mana berkurang ke ${this.p2.mana}, Bola Api memberi -${dmg} HP.`);
      } else {
        const dmg = this.p2.attackPower; // 12
        this.selectFile('Mage.java', [22, 23, 24], 'hl-gold');
        this.applySetHp(this.p1, this.p1.hp - dmg);
        this.p2.lastDispatch = 'Mana < 10 → Fallback super.serang(p1) (-12 HP)';

        this.pulseCard('fighter-p2', 'is-attacking-left', 420);
        this.pulseCard('fighter-p1', 'is-hit', 460);
        this.spawnFloatingTag('fighter-p1', `-${dmg} HP (super)`);

        this.pushLog('action', `${this.p2.nama} kehabisan mana! Memakai serangan dasar.`);
        this.pushLog('action', `${this.p2.nama} menyerang ${this.p1.nama} (-${dmg} HP)`);
        this.setTrace('UJI MANA HABIS (super.serang): Mana Srikandi 0 (< 10), blok else memanggil Karakter.serang() milik kelas induk (-12 HP)!');
      }
      this.renderFighters();
    }

    /**
     * Full Automated 3-Round MainGame.java Simulation + Encapsulation Test
     */
    async runFullSimulation() {
      if (this.isRunningSequence) return;
      this.resetState(true);
      const token = this.sequenceToken;
      this.isRunningSequence = true;
      this.updateControlButtons();

      const checkAlive = () => token === this.sequenceToken;

      for (let r = 1; r <= 3; r++) {
        if (!checkAlive()) return;
        this.round = r;
        this.renderArenaHeader();
        this.selectFile('MainGame.java', [13, 14], 'hl-active');
        this.pushLog('round', `--- Ronde ${r} ---`);
        this.setTrace(`MainGame.java (Baris 13): Memulai iterasi for loop Ronde ${r} dari 3...`);
        await this.sleep(650);

        if (!checkAlive()) return;
        this.warriorAttack();
        await this.sleep(1050);

        if (!checkAlive()) return;
        this.mageAttack();
        await this.sleep(1050);

        if (!checkAlive()) return;
        this.selectFile('MainGame.java', [17, 18], 'hl-active');
        this.pushLog('status', `[${this.p1.nama}] HP: ${this.p1.hp}`);
        this.pushLog('status', `[${this.p2.nama}] HP: ${this.p2.hp}`);
        await this.sleep(700);
      }

      if (!checkAlive()) return;
      // Final step: Encapsulation validation test from MainGame.java
      this.pushLog('round', '=== UJI VALIDASI ENKAPSULASI ===');
      this.selectFile('MainGame.java', [23, 24, 25], 'hl-gold');
      this.setTrace('MainGame.java (Baris 24): Memanggil p2.setHp(-50) untuk menguji validasi setter...');
      await this.sleep(850);

      if (!checkAlive()) return;
      this.testSetterHp(-50, true);
      this.isRunningSequence = false;
      this.updateControlButtons();
    }

    /**
     * Test Langkah 5b: Direct access p1.hp = -999 -> Compile Error!
     */
    testPrivateViolation() {
      this.selectFile('Karakter.java', [6], 'hl-crimson');
      this.pulseCard('fighter-p1', 'is-shielded', 700);
      this.spawnFloatingTag('fighter-p1', 'PRIVATE BLOCKED!', 'shield-msg');
      this.p1.lastDispatch = 'ERROR: hp has private access in Karakter';

      this.pushLog('err', 'MainGame.java:22: error: hp has private access in Karakter');
      this.pushLog('err', '        p1.hp = -999; // DITOLAK KOMPILER JAVA! HP Arjuna tetap aman: ' + this.p1.hp);
      this.setTrace('ENKAPSULASI TERBUKTI! Baris p1.hp = -999 ditolak IDE karena atribut hp di Karakter.java memakai modifier private.', true);
      this.renderFighters();
    }

    /**
     * Test Langkah 5c: Validated Setter p2.setHp(val)
     */
    testSetterHp(val, fromSequence = false) {
      const numVal = parseInt(val, 10);
      if (Number.isNaN(numVal)) return;

      const isNegative = numVal < 0;
      this.selectFile('Karakter.java', isNegative ? [19, 20, 21] : [19, 22, 23], isNegative ? 'hl-gold' : 'hl-active');
      this.applySetHp(this.p2, numVal);

      if (isNegative) {
        this.pulseCard('fighter-p2', 'is-shielded', 650);
        this.spawnFloatingTag('fighter-p2', 'setHp(' + numVal + ') → 0', 'shield-msg');
        this.p2.lastDispatch = `setHp(${numVal}) ditahan validasi → this.hp = 0`;
        if (!fromSequence) {
          this.pushLog('round', '=== UJI VALIDASI ENKAPSULASI ===');
        }
        this.pushLog('ok', `p2.setHp(${numVal}); → Kondisi (hp < 0) aktif! HP dikunci ke 0.`);
        this.pushLog('status', `[${this.p2.nama}] HP: ${this.p2.hp}`);
        this.setTrace(`VALIDASI SETTER AKTIF (Karakter.java:20-21): Nilai ${numVal} ditolak dan aman ditetapkan menjadi 0 (bukan ${numVal}).`);
      } else {
        this.spawnFloatingTag('fighter-p2', `HP = ${this.p2.hp}`, 'heal-msg');
        this.p2.lastDispatch = `setHp(${numVal}) valid → this.hp = ${this.p2.hp}`;
        this.pushLog('ok', `p2.setHp(${numVal}); → Nilai valid, HP Srikandi diubah menjadi ${this.p2.hp}.`);
        this.pushLog('status', `[${this.p2.nama}] HP: ${this.p2.hp}`);
        this.setTrace(`SETTER VALID (Karakter.java:22-23): Nilai ${numVal} >= 0, atribut hp berhasil diperbarui secara terkontrol.`);
      }
      this.renderFighters();
    }

    renderArenaHeader() {
      const el = document.getElementById('sim-round-badge');
      if (el) {
        el.textContent = this.round === 0 ? 'STATUS AWAL' : `RONDE ${this.round} / 3`;
      }
    }

    renderCodePane() {
      const files = window.OOP_DATA.javaFiles;
      const code = files[this.activeFile] || '';
      const container = document.getElementById('sim-code-body');
      const filenameEl = document.getElementById('sim-active-filename');
      if (container) {
        container.innerHTML = renderCodeLines(code, this.highlightedLines, this.highlightMode);
        // Smooth scroll first highlighted line into view inside code pane only
        if (this.highlightedLines.length > 0) {
          const firstLineEl = container.querySelector(`.code-line[data-line="${this.highlightedLines[0]}"]`);
          if (firstLineEl) {
            firstLineEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          }
        }
      }
      if (filenameEl) {
        filenameEl.textContent = `com/smkn2surakarta/pplg/rpg/${this.activeFile}`;
      }
      document.querySelectorAll('.ide-file-tab').forEach((tab) => {
        tab.classList.toggle('active', tab.dataset.file === this.activeFile);
      });
    }

    renderFighters() {
      // Arjuna (p1)
      const p1HpText = document.getElementById('p1-hp-text');
      const p1HpBar = document.getElementById('p1-hp-bar');
      const p1Dispatch = document.getElementById('p1-dispatch');
      if (p1HpText) p1HpText.textContent = `${this.p1.hp} / ${this.p1.maxHp}`;
      if (p1HpBar) {
        const pct = Math.max(0, Math.min(100, (this.p1.hp / this.p1.maxHp) * 100));
        p1HpBar.style.width = `${pct}%`;
        p1HpBar.classList.toggle('low', pct <= 35);
      }
      if (p1Dispatch) {
        p1Dispatch.textContent = this.p1.lastDispatch;
        p1Dispatch.classList.add('lit');
      }

      // Srikandi (p2)
      const p2HpText = document.getElementById('p2-hp-text');
      const p2HpBar = document.getElementById('p2-hp-bar');
      const p2ManaText = document.getElementById('p2-mana-text');
      const p2ManaBar = document.getElementById('p2-mana-bar');
      const p2Dispatch = document.getElementById('p2-dispatch');
      if (p2HpText) p2HpText.textContent = `${this.p2.hp} / ${this.p2.maxHp}`;
      if (p2HpBar) {
        const pct = Math.max(0, Math.min(100, (this.p2.hp / this.p2.maxHp) * 100));
        p2HpBar.style.width = `${pct}%`;
        p2HpBar.classList.toggle('low', pct <= 35);
      }
      if (p2ManaText) p2ManaText.textContent = `${this.p2.mana} / ${this.p2.maxMana}`;
      if (p2ManaBar) {
        const mPct = Math.max(0, Math.min(100, (this.p2.mana / this.p2.maxMana) * 100));
        p2ManaBar.style.width = `${mPct}%`;
      }
      if (p2Dispatch) {
        p2Dispatch.textContent = this.p2.lastDispatch;
        p2Dispatch.classList.add('lit');
      }
    }

    renderConsole() {
      const out = document.getElementById('sim-console-output');
      if (!out) return;
      out.innerHTML = this.logs
        .map((entry) => `<div class="con-line con-${entry.type}">${escapeHtml(entry.text)}</div>`)
        .join('');
      out.scrollTop = out.scrollHeight;
    }

    updateControlButtons() {
      const runBtn = document.getElementById('btn-sim-run-all');
      if (runBtn) {
        runBtn.disabled = this.isRunningSequence;
        runBtn.textContent = this.isRunningSequence ? '⏳ Menjalankan 3 Ronde...' : '▶ Jalankan Simulasi 3 Ronde';
      }
    }

    renderAll() {
      this.renderArenaHeader();
      this.renderCodePane();
      this.renderFighters();
      this.renderConsole();
      this.setTrace(this.traceMessage, this.traceError);
      this.updateControlButtons();
    }
  }

  window.rpgSimulator = new RpgOopSimulator();
})();
