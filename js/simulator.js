/* ==========================================================================
   JAVA SYNTAX HIGHLIGHTER & COLOSSEUM FANTASY RPG BATTLE ENGINE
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
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function highlightJavaLine(rawLine) {
    const tokenRegex = /(\/\/.*$)|("(?:\\.|[^"\\])*")|(@[A-Za-z_]\w*)|\b([A-Za-z_]\w*)\b|\b(\d+)\b/g;
    let out = '';
    let lastIndex = 0;
    let match;

    while ((match = tokenRegex.exec(rawLine)) !== null) {
      if (match.index > lastIndex) out += escapeHtml(rawLine.slice(lastIndex, match.index));
      const [full, comment, str, ann, ident, num] = match;
      if (comment) out += `<span class="tok-com">${escapeHtml(comment)}</span>`;
      else if (str) out += `<span class="tok-str">${escapeHtml(str)}</span>`;
      else if (ann) out += `<span class="tok-ann">${escapeHtml(ann)}</span>`;
      else if (ident) {
        if (JAVA_KEYWORDS.has(ident)) out += `<span class="tok-kw">${escapeHtml(ident)}</span>`;
        else if (JAVA_TYPES.has(ident)) out += `<span class="tok-type">${escapeHtml(ident)}</span>`;
        else if (rawLine[tokenRegex.lastIndex] === '(') out += `<span class="tok-fn">${escapeHtml(ident)}</span>`;
        else out += escapeHtml(ident);
      } else if (num) out += `<span class="tok-num">${escapeHtml(num)}</span>`;
      else out += escapeHtml(full);
      lastIndex = tokenRegex.lastIndex;
    }

    if (lastIndex < rawLine.length) out += escapeHtml(rawLine.slice(lastIndex));
    return out || ' ';
  }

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

  window.JavaHighlighter = { highlightJavaLine, renderCodeLines, escapeHtml };

  /* ========================================================================
     COLOSSEUM DUEL SIMULATOR (Arjuna Warrior vs Srikandi Mage)
     ======================================================================== */
  class ColosseumSimulator {
    constructor() {
      this.activeFile = 'MainGame.java';
      this.highlightedLines = [6, 7];
      this.highlightMode = 'hl-active';
      this.isRunning = false;
      this.seqToken = 0;
      this.onMissionAction = null;
      this.reset(false);
    }

    reset(shouldRender = true) {
      this.seqToken++;
      this.isRunning = false;
      this.round = 0;
      this.p1 = { nama: 'Arjuna', hp: 100, maxHp: 100, atk: 15, armor: 10, badge: 'Warrior • Pedang Baja' };
      this.p2 = { nama: 'Srikandi', hp: 80, maxHp: 80, atk: 12, mana: 20, maxMana: 20, badge: 'Mage • Bola Api' };
      this.narrator = '⚔️ Pilih aksi serangan, jalankan Simulasi 3 Ronde, atau uji serangan Hacker pada Perisai private!';
      this.narratorAlert = false;
      this.logs = [
        '=== STATUS AWAL ===',
        '[Arjuna] HP: 100 | [Srikandi] HP: 80'
      ];
      this.activeFile = 'MainGame.java';
      this.highlightedLines = [6, 7];
      this.highlightMode = 'hl-active';
      if (shouldRender) this.renderAll();
    }

    sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

    spawnProjectile(symbol, direction) {
      const stage = document.getElementById('colosseum-duel-grid');
      if (!stage) return;
      const fx = document.createElement('div');
      fx.className = `projectile-fx ${direction === 'right' ? 'fly-right' : 'fly-left'}`;
      fx.textContent = symbol;
      stage.appendChild(fx);
      setTimeout(() => fx.remove(), 560);
    }

    spawnPopup(cardId, text, variant = '') {
      const card = document.getElementById(cardId);
      if (!card) return;
      const el = document.createElement('div');
      el.className = `dmg-popup ${variant}`.trim();
      el.textContent = text;
      card.appendChild(el);
      setTimeout(() => el.remove(), 1150);
    }

    animateCard(cardId, cls, dur = 480) {
      const card = document.getElementById(cardId);
      if (!card) return;
      card.classList.remove(cls);
      void card.offsetWidth;
      card.classList.add(cls);
      setTimeout(() => card.classList.remove(cls), dur);
    }

    setFile(name, lines = [], mode = 'hl-active') {
      this.activeFile = name;
      this.highlightedLines = lines;
      this.highlightMode = mode;
      this.renderCode();
    }

    setNarrator(msg, alert = false) {
      this.narrator = msg;
      this.narratorAlert = alert;
      const el = document.getElementById('arena-narrator');
      if (el) {
        el.textContent = msg;
        el.classList.toggle('alert', alert);
      }
    }

    warriorAttack() {
      const dmg = this.p1.atk + 5; // 20
      this.p2.hp = Math.max(0, this.p2.hp - dmg);
      this.p1.badge = '@Override Warrior.serang() → -20 HP';
      window.FantasySFX?.sword();
      this.animateCard('col-p1', 'lunge-right', 420);
      this.spawnProjectile('⚔️', 'right');
      setTimeout(() => {
        this.animateCard('col-p2', 'hit-shake', 450);
        this.spawnPopup('col-p2', `-${dmg} HP`);
      }, 210);
      this.setFile('Warrior.java', [14, 15, 16, 17, 18, 19], 'hl-gold');
      this.logs.push(`Arjuna menebas Srikandi dengan Pedang Baja (-${dmg} HP)`);
      this.setNarrator(`⚔️ POLIMORFISME (@Override): Arjuna menebas Srikandi dengan Pedang Baja (-20 HP)!`);
      this.renderFighters();
      this.onMissionAction?.('warrior');
    }

    mageAttack() {
      if (this.p2.mana >= 10) {
        this.p2.mana -= 10;
        const dmg = this.p2.atk + 15; // 27
        this.p1.hp = Math.max(0, this.p1.hp - dmg);
        this.p2.badge = `@Override Mage.serang() → Bola Api (-27 HP)`;
        window.FantasySFX?.fireball();
        this.animateCard('col-p2', 'lunge-left', 420);
        this.spawnProjectile('🔥', 'left');
        setTimeout(() => {
          this.animateCard('col-p1', 'hit-shake', 450);
          this.spawnPopup('col-p1', `-${dmg} HP 🔥`);
        }, 210);
        this.setFile('Mage.java', [14, 15, 16, 17, 18, 19, 20, 21], 'hl-active');
        this.logs.push(`Srikandi melempar Bola Api ke Arjuna (-${dmg} HP) | Sisa Mana: ${this.p2.mana}`);
        this.setNarrator(`🔥 BOLA API (@Override): Mana berkurang ke ${this.p2.mana}, Arjuna terkena -27 HP!`);
      } else {
        const dmg = this.p2.atk; // 12
        this.p1.hp = Math.max(0, this.p1.hp - dmg);
        this.p2.badge = `Mana Habis → super.serang() (-12 HP)`;
        window.FantasySFX?.sword();
        this.animateCard('col-p2', 'lunge-left', 420);
        this.spawnProjectile('✨', 'left');
        setTimeout(() => {
          this.animateCard('col-p1', 'hit-shake', 450);
          this.spawnPopup('col-p1', `-${dmg} HP (super)`);
        }, 210);
        this.setFile('Mage.java', [22, 23, 24], 'hl-gold');
        this.logs.push(`Srikandi kehabisan mana! Memakai serangan dasar (-${dmg} HP).`);
        this.setNarrator(`⚡ FALLBACK super.serang(): Mana Srikandi 0! Serangan otomatis kembali ke jurus dasar kelas induk (-12 HP)!`);
      }
      this.renderFighters();
      this.onMissionAction?.('mage');
    }

    testPrivateHack() {
      window.FantasySFX?.error();
      this.animateCard('col-p1', 'shield-flash', 700);
      this.spawnPopup('col-p1', '🛡️ PRIVATE BLOCKED!', 'shield');
      this.p1.badge = 'ERROR: hp has private access!';
      this.setFile('Karakter.java', [6], 'hl-crimson');
      this.logs.push('ERROR: MainGame.java:22: hp has private access in Karakter (p1.hp = -999 DITOLAK!)');
      this.setNarrator('🚫 SERANGAN HACKER DIGAGALKAN! Baris `p1.hp = -999;` ditolak kompiler Java karena atribut `hp` dilindungi `private`!', true);
      this.renderFighters();
      this.onMissionAction?.('hack');
    }

    testSetterNeg(val = -50) {
      const n = parseInt(val, 10);
      if (Number.isNaN(n)) return;
      const isNeg = n < 0;
      this.p2.hp = isNeg ? 0 : n;
      window.FantasySFX?.shield();
      this.animateCard('col-p2', 'shield-flash', 650);
      this.spawnPopup('col-p2', isNeg ? `setHp(${n}) → 0` : `HP = ${n}`, isNeg ? 'shield' : 'heal');
      this.p2.badge = isNeg ? `Validasi setHp(${n}) → dikunci ke 0` : `setHp(${n}) → HP diperbarui`;
      this.setFile('Karakter.java', isNeg ? [19, 20, 21] : [19, 22, 23], 'hl-gold');
      this.logs.push(`=== UJI ENKAPSULASI === p2.setHp(${n}) → [Srikandi] HP: ${this.p2.hp}`);
      this.setNarrator(
        isNeg
          ? `🛡️ VALIDASI SETTER AKTIF! p2.setHp(${n}) ditahan oleh if (hp < 0) sehingga HP Srikandi aman berhenti di 0 (bukan ${n})!`
          : `✨ p2.setHp(${n}) berhasil memperbarui HP Srikandi menjadi ${n} lewat jalur resmi setter.`
      );
      this.renderFighters();
      this.onMissionAction?.('setter');
    }

    async runThreeRounds() {
      if (this.isRunning) return;
      this.reset(true);
      const myToken = this.seqToken;
      this.isRunning = true;
      this.updateRunBtn();

      for (let r = 1; r <= 3; r++) {
        if (myToken !== this.seqToken) return;
        this.round = r;
        this.renderRoundTag();
        this.logs.push(`--- Ronde ${r} ---`);
        this.setFile('MainGame.java', [13, 14, 15], 'hl-active');
        this.setNarrator(`🔔 RONDE ${r} / 3 DIMULAI — Memanggil p1.serang(p2) & p2.serang(p1)...`);
        await this.sleep(600);

        if (myToken !== this.seqToken) return;
        this.warriorAttack();
        await this.sleep(1050);

        if (myToken !== this.seqToken) return;
        this.mageAttack();
        await this.sleep(1050);

        this.logs.push(`[Arjuna] HP: ${this.p1.hp} | [Srikandi] HP: ${this.p2.hp}`);
        this.renderConsole();
        await this.sleep(450);
      }

      if (myToken !== this.seqToken) return;
      this.setFile('MainGame.java', [23, 24, 25], 'hl-gold');
      await this.sleep(500);
      if (myToken !== this.seqToken) return;
      this.testSetterNeg(-50);
      this.isRunning = false;
      this.updateRunBtn();
      window.FantasySFX?.victory();
      this.onMissionAction?.('complete3');
    }

    updateRunBtn() {
      const btn = document.getElementById('btn-arena-auto');
      if (btn) {
        btn.disabled = this.isRunning;
        btn.textContent = this.isRunning ? '⏳ Pertarungan 3 Ronde...' : '⚡ Auto Duel 3 Ronde (MainGame)';
      }
    }

    renderRoundTag() {
      const el = document.getElementById('arena-round-pill');
      if (el) el.textContent = this.round === 0 ? 'SIAP BERTARUNG' : `RONDE ${this.round} / 3`;
    }

    renderFighters() {
      const p1Hp = document.getElementById('col-p1-hp');
      const p1Bar = document.getElementById('col-p1-bar');
      const p1Tag = document.getElementById('col-p1-tag');
      if (p1Hp) p1Hp.textContent = `${this.p1.hp} / ${this.p1.maxHp}`;
      if (p1Bar) {
        const pct = Math.max(0, Math.min(100, (this.p1.hp / this.p1.maxHp) * 100));
        p1Bar.style.width = `${pct}%`;
        p1Bar.classList.toggle('low', pct <= 35);
      }
      if (p1Tag) p1Tag.textContent = this.p1.badge;

      const p2Hp = document.getElementById('col-p2-hp');
      const p2Bar = document.getElementById('col-p2-bar');
      const p2Mana = document.getElementById('col-p2-mana');
      const p2ManaBar = document.getElementById('col-p2-mana-bar');
      const p2Tag = document.getElementById('col-p2-tag');
      if (p2Hp) p2Hp.textContent = `${this.p2.hp} / ${this.p2.maxHp}`;
      if (p2Bar) {
        const pct = Math.max(0, Math.min(100, (this.p2.hp / this.p2.maxHp) * 100));
        p2Bar.style.width = `${pct}%`;
        p2Bar.classList.toggle('low', pct <= 35);
      }
      if (p2Mana) p2Mana.textContent = `${this.p2.mana} / ${this.p2.maxMana}`;
      if (p2ManaBar) p2ManaBar.style.width = `${Math.max(0, Math.min(100, (this.p2.mana / this.p2.maxMana) * 100))}%`;
      if (p2Tag) p2Tag.textContent = this.p2.badge;

      this.renderConsole();
    }

    renderConsole() {
      const el = document.getElementById('arena-console-mini');
      if (!el) return;
      el.innerHTML = this.logs.slice(-6).map((line) => {
        const isErr = line.includes('ERROR');
        return `<div style="color:${isErr ? '#fda4af' : '#9fe7dd'}">${escapeHtml(line)}</div>`;
      }).join('');
    }

    renderCode() {
      const body = document.getElementById('arena-code-lines');
      const src = window.OOP_DATA.javaFiles[this.activeFile] || '';
      if (body) body.innerHTML = renderCodeLines(src, this.highlightedLines, this.highlightMode);
      document.querySelectorAll('#arena-code-tabs .code-tab-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.file === this.activeFile);
      });
    }

    renderAll() {
      this.renderRoundTag();
      this.renderFighters();
      this.renderCode();
      this.setNarrator(this.narrator, this.narratorAlert);
      this.updateRunBtn();
    }
  }

  window.rpgSimulator = new ColosseumSimulator();
})();
