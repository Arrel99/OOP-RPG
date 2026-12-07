/* ==========================================================================
   JAVA SYNTAX HIGHLIGHTER & UNIFIED TACTICAL OOP BATTLE ENGINE
   Powers all 5 Stages with Hero Passives, Combo, Ultimate, Guard, Elixir,
   Shuffled Equal-Length Cards, and Stealth Per-Pillar Assessment.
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
    'ArrayList', 'Scanner', 'List'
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

  function renderCodeLines(sourceCode) {
    return sourceCode
      .split('\n')
      .map((line, idx) => `<div class="code-line"><span class="line-num">${idx + 1}</span><span class="line-code">${highlightJavaLine(line)}</span></div>`)
      .join('');
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  window.JavaHighlighter = { highlightJavaLine, renderCodeLines, escapeHtml };

  /* ========================================================================
     TACTICAL OOP BATTLE ENGINE
     ======================================================================== */
  class TacticalBattleEngine {
    constructor() {
      this.stage = null;
      this.hero = null;
      this.playerName = 'Hero';
      this.onStageComplete = null;
      this.locked = false;
      this.resetRuntime();
    }

    resetRuntime() {
      this.turn = 1;
      this.playerHp = 100;
      this.playerMaxHp = 100;
      this.bossHp = 100;
      this.bossMaxHp = 100;
      this.bossMana = null;
      this.bossMaxMana = null;
      this.combo = 0;
      this.ultCharge = 0; // 0..100 (each hit +50)
      this.potions = 2;
      this.guardActive = false;
      this.guardCd = 0;
      this.deck = [];
      this.deckCursor = 0;
      this.currentCard = null;
      this.shuffledOpts = [];
      this.attempts = 0;
      this.correctHits = 0;
      this.locked = false;
      this.finished = false;
    }

    startStage(stageObj, heroObj, playerName) {
      this.stage = stageObj;
      this.hero = heroObj;
      this.playerName = playerName || heroObj.name;
      this.resetRuntime();

      this.playerMaxHp = heroObj.maxHp;
      this.playerHp = heroObj.maxHp;
      this.bossMaxHp = stageObj.boss.maxHp;
      this.bossHp = stageObj.boss.maxHp;
      if (typeof stageObj.boss.mana === 'number') {
        this.bossMana = stageObj.boss.mana;
        this.bossMaxMana = stageObj.boss.maxMana;
      }

      this.deck = shuffle(stageObj.challenges);
      this.drawNextCard();
      this.renderAll();
    }

    drawNextCard() {
      if (this.deckCursor >= this.deck.length) {
        this.deck = shuffle(this.stage.challenges);
        this.deckCursor = 0;
      }
      this.currentCard = this.deck[this.deckCursor++];
      const indexed = this.currentCard.opts.map((text, idx) => ({ text, isCorrect: idx === this.currentCard.ans }));
      this.shuffledOpts = shuffle(indexed);
    }

    heroProjectileSymbol() {
      if (!this.hero) return '⚔️';
      if (this.hero.id === 'mage') return '🔥';
      if (this.hero.id === 'archer') return '🏹';
      if (this.hero.id === 'healer') return '✨';
      return '⚔️';
    }

    spawnProjectile(symbol, direction) {
      const grid = document.getElementById('battle-duel-grid');
      if (!grid) return;
      const fx = document.createElement('div');
      fx.className = `projectile-fx ${direction === 'right' ? 'fly-right' : 'fly-left'}`;
      fx.textContent = symbol;
      grid.appendChild(fx);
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

    animateCard(cardId, cls, dur = 460) {
      const card = document.getElementById(cardId);
      if (!card) return;
      card.classList.remove(cls);
      void card.offsetWidth;
      card.classList.add(cls);
      setTimeout(() => card.classList.remove(cls), dur);
    }

    usePotion() {
      if (this.locked || this.finished || this.potions <= 0 || this.playerHp >= this.playerMaxHp) return;
      this.potions--;
      const heal = this.hero.potionHeal || 30;
      this.playerHp = Math.min(this.playerMaxHp, this.playerHp + heal);
      window.FantasySFX?.heal();
      this.animateCard('battle-hero-card', 'shield-flash', 520);
      this.spawnPopup('battle-hero-card', `+${heal} HP`, 'heal');
      this.setFeedback(`🧪 Elixir memulihkan +${heal} HP.`, 'ok');
      this.renderBarsAndSkills();
    }

    useGuard() {
      if (this.locked || this.finished || this.guardActive || this.guardCd > 0) return;
      this.guardActive = true;
      this.guardCd = 2;
      window.FantasySFX?.shield();
      this.animateCard('battle-hero-card', 'shield-flash', 520);
      this.spawnPopup('battle-hero-card', '🛡️ GUARD', 'shield');
      this.setFeedback('🛡️ Guard aktif untuk giliran ini.', 'info');
      this.renderBarsAndSkills();
    }

    useUltimate() {
      if (this.locked || this.finished || this.ultCharge < 100) return;
      this.locked = true;
      this.ultCharge = 0;
      const dmg = 38 + (this.hero.id === 'mage' ? 6 : 0);
      this.bossHp = Math.max(0, this.bossHp - dmg);
      window.FantasySFX?.fireball();
      this.animateCard('battle-hero-card', 'lunge-right', 440);
      this.spawnProjectile('⚡', 'right');
      setTimeout(() => {
        this.animateCard('battle-boss-card', 'hit-shake', 480);
        this.spawnPopup('battle-boss-card', `-${dmg} ULT ⚡`);
        this.renderBarsAndSkills();
        if (this.bossHp <= 0) {
          this.handleVictory();
        } else {
          this.setFeedback(`⚡ Ultimate OOP menghantam ${this.stage.boss.name} (-${dmg} HP)!`, 'ok');
          this.locked = false;
          this.renderBarsAndSkills();
        }
      }, 280);
    }

    chooseOption(optIndex) {
      if (this.locked || this.finished) return;
      const chosen = this.shuffledOpts[optIndex];
      if (!chosen) return;
      this.locked = true;
      this.attempts++;

      // Highlight buttons immediately
      document.querySelectorAll('#battle-options .spell-choice-btn').forEach((btn, idx) => {
        btn.disabled = true;
        if (this.shuffledOpts[idx].isCorrect) btn.classList.add('correct');
        else if (idx === optIndex) btn.classList.add('wrong');
      });

      if (chosen.isCorrect) {
        this.correctHits++;
        this.combo++;
        this.ultCharge = Math.min(100, this.ultCharge + 50);

        const comboMult = this.combo >= 3 ? 1.45 : this.combo === 2 ? 1.2 : 1;
        let dmg = Math.round(this.hero.baseDmg * comboMult);
        if (this.hero.id === 'archer' && this.combo >= 2) dmg += 10;
        if (this.currentCard.isHack) dmg += 8; // Counter-hack bonus

        this.bossHp = Math.max(0, this.bossHp - dmg);

        if (this.currentCard.isHack) window.FantasySFX?.shield();
        else if (this.hero.id === 'mage') window.FantasySFX?.fireball();
        else window.FantasySFX?.sword();

        this.animateCard('battle-hero-card', 'lunge-right', 420);
        this.spawnProjectile(this.currentCard.isHack ? '🛡️' : this.heroProjectileSymbol(), 'right');

        setTimeout(() => {
          this.animateCard('battle-boss-card', 'hit-shake', 460);
          this.spawnPopup('battle-boss-card', `-${dmg} HP${this.combo >= 2 ? ` x${this.combo}` : ''}`);
          this.renderBarsAndSkills();
        }, 210);

        this.setFeedback(`✓ Telak (-${dmg} HP)! ${this.currentCard.note}`, 'ok');

        // Boss still survives → Srikandi/Boss chip attack or end-turn
        setTimeout(() => {
          if (this.bossHp <= 0) {
            this.handleVictory();
            return;
          }
          // In Stage 4 (Srikandi) & Stage 5 (Malakor), boss exchanges a lighter counter-hit even on player hit so Guard & Elixir matter!
          if (this.stage.id === 's4' || this.stage.id === 's5') {
            this.bossCounterTurn(0.45);
          } else {
            this.advanceTurn();
          }
        }, 980);
      } else {
        // Missed! Combo breaks & Boss strikes full power
        this.combo = 0;
        window.FantasySFX?.error();
        this.setFeedback(`✕ Meleset! ${this.currentCard.note}`, 'err');
        setTimeout(() => {
          this.bossCounterTurn(1);
        }, 420);
      }
    }

    bossCounterTurn(scale = 1) {
      let rawDmg = this.stage.boss.atk;
      let proj = '👾';
      let atkLabel = this.stage.boss.name;

      // Stage 4 Srikandi real Mana mechanic (20/30 -> 10 -> 0 -> fallback super.serang 12 dmg!)
      if (this.bossMana !== null) {
        if (this.bossMana >= 10) {
          this.bossMana -= 10;
          rawDmg = 26;
          proj = '🔥';
          atkLabel = 'Bola Api Srikandi';
          window.FantasySFX?.fireball();
        } else {
          rawDmg = 12;
          proj = '✨';
          atkLabel = 'super.serang() Srikandi (Mana 0)';
          window.FantasySFX?.sword();
        }
      } else {
        window.FantasySFX?.error();
      }

      let finalDmg = Math.max(4, Math.round(rawDmg * scale));
      if (this.guardActive) {
        const cut = this.hero.id === 'warrior' ? 0.3 : 0.45;
        finalDmg = Math.max(2, Math.round(finalDmg * cut));
      }

      this.playerHp = Math.max(0, this.playerHp - finalDmg);
      this.animateCard('battle-boss-card', 'lunge-left', 420);
      this.spawnProjectile(proj, 'left');

      setTimeout(() => {
        this.animateCard('battle-hero-card', this.guardActive ? 'shield-flash' : 'hit-shake', 460);
        this.spawnPopup('battle-hero-card', `-${finalDmg} HP${this.guardActive ? ' 🛡️' : ''}`, this.guardActive ? 'shield' : '');
        this.renderBarsAndSkills();

        setTimeout(() => {
          if (this.playerHp <= 0) {
            this.handleDefeat();
          } else {
            if (scale < 1) {
              this.setFeedback(`${atkLabel} membalas (-${finalDmg} HP).`, 'info');
            }
            this.advanceTurn();
          }
        }, 680);
      }, 220);
    }

    advanceTurn() {
      this.turn++;
      this.guardActive = false;
      if (this.guardCd > 0) this.guardCd--;
      this.drawNextCard();
      this.locked = false;
      this.renderBarsAndSkills();
      this.renderCardStage();
    }

    calcStealthAccuracy() {
      if (this.attempts === 0) return 100;
      return Math.round((this.correctHits / this.attempts) * 100);
    }

    handleVictory() {
      this.finished = true;
      this.locked = false;
      const accuracy = this.calcStealthAccuracy();
      const rank = accuracy >= 85 ? 'S' : accuracy >= 70 ? 'A' : 'B';
      window.FantasySFX?.victory();

      const area = document.getElementById('battle-command-area');
      const isFinal = this.stage.id === 's5';
      if (area) {
        area.innerHTML = `
          <div class="stack" style="text-align:center; align-items:center; padding:10px 4px;">
            <span class="gem-badge gem-emerald">🏆 ${isFinal ? 'KERAJAAN BEBAS!' : 'VICTORY • RANK ' + rank}</span>
            <h2 style="color:var(--gold-light); font-size:1.45rem;">${this.stage.boss.name} Tumbang!</h2>
            <p style="font-size:0.86rem; color:var(--text-body);">
              Sisa HP: <strong>${this.playerHp}/${this.playerMaxHp}</strong> • Akurasi Jurus: <strong>${accuracy}%</strong> • Hadiah: <strong>+${this.stage.xp} XP</strong>
            </p>
            <div class="flex-wrap" style="justify-content:center;">
              <button id="btn-battle-replay" class="rpg-btn rpg-btn-sm">↺ Main Ulang</button>
              <button id="btn-battle-continue" class="rpg-btn rpg-btn-gold">
                ${isFinal ? '👑 Lihat Hall of Fame →' : '▶ Stage Berikutnya →'}
              </button>
            </div>
          </div>
        `;
        document.getElementById('btn-battle-replay')?.addEventListener('click', () => {
          this.startStage(this.stage, this.hero, this.playerName);
        });
        document.getElementById('btn-battle-continue')?.addEventListener('click', () => {
          this.onStageComplete?.(this.stage, accuracy, true);
        });
      }
      // Record stealth result immediately upon victory
      this.onStageComplete?.(this.stage, accuracy, false);
    }

    handleDefeat() {
      this.finished = true;
      this.locked = false;
      const accuracy = this.calcStealthAccuracy();
      window.FantasySFX?.error();

      const area = document.getElementById('battle-command-area');
      if (area) {
        area.innerHTML = `
          <div class="stack" style="text-align:center; align-items:center; padding:10px 4px;">
            <span class="gem-badge gem-crimson">💀 KALAH</span>
            <h2 style="color:#fda4af; font-size:1.35rem;">${this.playerName} Tumbang</h2>
            <p style="font-size:0.84rem; color:var(--text-body);">Manfaatkan Elixir &amp; Guard, lalu baca sintaks OOP di 📖 Codex jika ragu.</p>
            <div class="flex-wrap" style="justify-content:center;">
              <button id="btn-battle-retry" class="rpg-btn rpg-btn-gold">↺ Coba Lagi</button>
              <button class="rpg-btn rpg-btn-sm" data-view="map">← Peta</button>
            </div>
          </div>
        `;
        document.getElementById('btn-battle-retry')?.addEventListener('click', () => {
          this.startStage(this.stage, this.hero, this.playerName);
        });
      }
      // Still log stealth attempt silently so Teacher sees who struggled
      this.onStageComplete?.(this.stage, accuracy, false, true);
    }

    setFeedback(msg, tone = 'info') {
      const el = document.getElementById('battle-feedback');
      if (!el) return;
      el.textContent = msg;
      el.className = `battle-narrator ${tone === 'err' ? 'alert' : ''}`;
    }

    renderBarsAndSkills() {
      document.getElementById('battle-stage-pill').textContent = `${this.stage.num} • ${this.stage.title}`;
      document.getElementById('battle-turn-pill').textContent = `Giliran ${this.turn}${this.combo >= 2 ? ` • 🔥 Combo x${this.combo}` : ''}`;

      // Hero
      document.getElementById('battle-hero-img').src = this.hero.img;
      document.getElementById('battle-hero-name').textContent = `${this.playerName} (${this.hero.cls})`;
      document.getElementById('battle-hero-hp').textContent = `${this.playerHp} / ${this.playerMaxHp}`;
      const hBar = document.getElementById('battle-hero-bar');
      const hPct = Math.round((this.playerHp / this.playerMaxHp) * 100);
      hBar.style.width = `${hPct}%`;
      hBar.classList.toggle('low', hPct <= 30);

      // Boss
      document.getElementById('battle-boss-img').src = this.stage.boss.img;
      document.getElementById('battle-boss-name').textContent = this.stage.boss.name;
      document.getElementById('battle-boss-hp').textContent = `${this.bossHp} / ${this.bossMaxHp}`;
      document.getElementById('battle-boss-bar').style.width = `${Math.round((this.bossHp / this.bossMaxHp) * 100)}%`;

      // Boss Mana (Stage 4 Srikandi)
      const manaWrap = document.getElementById('battle-boss-mana-wrap');
      if (manaWrap) {
        if (this.bossMana !== null) {
          manaWrap.style.display = 'block';
          document.getElementById('battle-boss-mana').textContent = `${this.bossMana} / ${this.bossMaxMana}`;
          document.getElementById('battle-boss-mana-bar').style.width = `${Math.round((this.bossMana / this.bossMaxMana) * 100)}%`;
        } else {
          manaWrap.style.display = 'none';
        }
      }

      // Boss Intent Tag
      const intentEl = document.getElementById('battle-boss-intent');
      if (intentEl) {
        if (this.currentCard?.isHack) {
          intentEl.textContent = `👾 HACK INCOMING! Counter dengan Enkapsulasi`;
          intentEl.className = 'gem-badge gem-crimson';
        } else if (this.bossMana !== null) {
          intentEl.textContent = this.bossMana >= 10 ? `🔥 Siap Bola Api (-26 HP)` : `⚡ Mana Habis → super.serang (-12 HP)`;
          intentEl.className = this.bossMana >= 10 ? 'gem-badge gem-crimson' : 'gem-badge gem-teal';
        } else {
          intentEl.textContent = `⚔️ Serangan Boss: -${this.stage.boss.atk} HP`;
          intentEl.className = 'gem-badge';
        }
      }

      // Tactical Utility Buttons
      const btnPot = document.getElementById('btn-skill-potion');
      const btnGuard = document.getElementById('btn-skill-guard');
      const btnUlt = document.getElementById('btn-skill-ult');
      if (btnPot) {
        btnPot.textContent = `🧪 Elixir (${this.potions})`;
        btnPot.disabled = this.potions <= 0 || this.playerHp >= this.playerMaxHp || this.finished;
      }
      if (btnGuard) {
        btnGuard.textContent = this.guardActive ? '🛡️ Guard Aktif' : this.guardCd > 0 ? `🛡️ Guard (${this.guardCd})` : '🛡️ Guard';
        btnGuard.disabled = this.guardActive || this.guardCd > 0 || this.finished;
      }
      if (btnUlt) {
        btnUlt.textContent = this.ultCharge >= 100 ? '⚡ ULTIMATE SIAP!' : `⚡ Ult ${this.ultCharge}%`;
        btnUlt.disabled = this.ultCharge < 100 || this.finished;
        btnUlt.classList.toggle('rpg-btn-gold', this.ultCharge >= 100);
      }
    }

    renderCardStage() {
      const area = document.getElementById('battle-command-area');
      if (!area || !this.currentCard) return;

      const codeHtml = this.currentCard.code
        ? `<div class="code-scroll-drawer" style="margin:8px 0 10px;"><div class="code-lines" style="max-height:115px;">${renderCodeLines(this.currentCard.code)}</div></div>`
        : '';

      area.innerHTML = `
        <div class="flex-wrap" style="justify-content:space-between; margin-bottom:4px;">
          <strong style="font-size:0.94rem; color:var(--gold-light);">${escapeHtml(this.currentCard.prompt)}</strong>
          ${this.currentCard.isHack ? '<span class="gem-badge gem-crimson">COUNTER EVENT</span>' : ''}
        </div>
        ${codeHtml}
        <div id="battle-options" class="choice-grid">
          ${this.shuffledOpts
            .map((o, i) => `
              <button class="spell-choice-btn" data-opt="${i}">
                <span class="gem-badge" style="padding:2px 7px; flex-shrink:0;">${String.fromCharCode(65 + i)}</span>
                <span style="font-family:var(--font-mono); font-size:0.8rem;">${escapeHtml(o.text)}</span>
              </button>
            `)
            .join('')}
        </div>
      `;

      area.querySelectorAll('.spell-choice-btn').forEach((btn) => {
        btn.addEventListener('click', () => this.chooseOption(Number(btn.dataset.opt)));
      });
    }

    renderAll() {
      this.renderBarsAndSkills();
      this.renderCardStage();
      this.setFeedback(this.stage.boss.mechanic, 'info');
    }
  }

  window.battleEngine = new TacticalBattleEngine();
})();
