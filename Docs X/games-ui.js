const DOCSX_GAMES = [
  { id: 'alchemy', name: 'Craft Alchemy', icon: '🧪', reward: 70, desc: 'Combine elements to discover a target creation.', start: startCraftAlchemy },
  { id: 'asmr', name: 'Controller ASMR', icon: '🎛️', reward: 45, desc: 'Hit the calm button sequence to trigger satisfaction.', start: startControllerASMR },
  { id: 'tetris', name: 'Tetris', icon: '🧱', reward: 80, rebirth: true, desc: 'Clear 4 lines to win. Rebirth boosts your run.', start: startTetris },
  { id: 'blockblast', name: 'Block Blast', icon: '🟦', reward: 75, desc: 'Clear 2 rows or columns on the grid.', start: startBlockBlast },
  { id: 'lanerush', name: 'Lane Rush', icon: '🏎️', reward: 85, rebirth: true, desc: 'Dodge hazards across 3 lanes for 12 seconds.', start: startLaneRush },
  { id: 'riddlevault', name: 'Riddle Vault', icon: '🔐', reward: 65, rebirth: true, desc: 'Crack 2 riddles to unlock the vault.', start: startRiddleVault },
  { id: 'shadowblade', name: 'Shadow Blade', icon: '⚔️', reward: 80, desc: 'Slice 10 targets before missing 3 bombs.', start: startShadowBlade },
  { id: 'tilematch', name: 'Tile Match', icon: '🀄', reward: 60, desc: 'Clear all 6 matching tiles on the board.', start: startTileMatch },
  { id: 'stackjump', name: 'Stack Jump', icon: '🪜', reward: 70, desc: 'Climb 7 moving platforms without falling.', start: startStackJump },
  { id: 'pulsetiles', name: 'Pulse Tiles', icon: '🎹', reward: 65, desc: 'Tap the glowing rhythm tiles in 8 rounds.', start: startPulseTiles }
];

let activeGameCleanup = null;

function getRebirthKey() {
  const user = (typeof currentUser !== 'undefined' && currentUser) ? currentUser : 'guest';
  return `docsx_game_rebirths_${user}`;
}

function getRebirthMap() {
  try {
    return JSON.parse(localStorage.getItem(getRebirthKey()) || '{}');
  } catch (e) {
    return {};
  }
}

function incrementRebirth(gameId) {
  const map = getRebirthMap();
  map[gameId] = (map[gameId] || 0) + 1;
  localStorage.setItem(getRebirthKey(), JSON.stringify(map));
  initGamingHubUI();
}

function getHubStats() {
  if (typeof currentUser !== 'undefined' && currentUser && typeof gameState !== 'undefined' && gameState) {
    return {
      coins: gameState.docceeBalance ?? 0,
      wins: gameState.gamesWon ?? 0
    };
  }
  return {
    coins: parseInt(localStorage.getItem('docceeBalance') || '0', 10),
    wins: parseInt(localStorage.getItem('gamesWon') || '0', 10)
  };
}

function awardDoccees(amount, gameName) {
  if (typeof recordGameWin === 'function' && typeof currentUser !== 'undefined' && currentUser) {
    recordGameWin(gameName, amount);
  } else {
    const nextCoins = parseInt(localStorage.getItem('docceeBalance') || '0', 10) + amount;
    const nextWins = parseInt(localStorage.getItem('gamesWon') || '0', 10) + 1;
    localStorage.setItem('docceeBalance', String(nextCoins));
    localStorage.setItem('gamesWon', String(nextWins));
    alert(`🎉 Congratulations! You won ${amount} DOCCEE in ${gameName}! Added to your balance.`);
  }
  closeGameModal();
  initGamingHubUI();
}

function closeGameModal() {
  if (typeof activeGameCleanup === 'function') {
    activeGameCleanup();
    activeGameCleanup = null;
  }
  const modal = document.getElementById('gameModalContainer');
  if (modal) {
    modal.style.display = 'none';
    modal.innerHTML = '';
  }
}

function initGamingHubUI() {
  const container = document.getElementById('gamingHubView');
  if (!container) return;

  const { coins, wins } = getHubStats();
  const rebirths = getRebirthMap();

  const cardsHtml = DOCSX_GAMES.map((g, i) => {
    const rbCount = rebirths[g.id] || 0;
    const rbBadge = g.rebirth
      ? `<div style="margin-top:8px;display:flex;align-items:center;justify-content:space-between;gap:6px;">
           <span style="font-size:11px;color:#cba6f7;">Rebirths: <b>${rbCount}</b></span>
           <button onclick="incrementRebirth('${g.id}')" style="background:#313244;color:#cdd6f4;border:1px solid #45475a;border-radius:4px;padding:3px 8px;font-size:11px;cursor:pointer;">Rebirth</button>
         </div>`
      : '';

    return `
      <div style="background:#11111b;border:1px solid #313244;padding:14px;border-radius:8px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <h4 style="margin:0;color:#89b4fa;font-size:15px;">${g.icon} ${g.name}</h4>
            <span style="font-size:12px;color:#f9e2af;font-weight:bold;">+${g.reward} 🪙</span>
          </div>
          <p style="font-size:12px;color:#a6adc8;margin:0;">${g.desc}</p>
          ${rbBadge}
        </div>
        <button onclick="launchDocsXGame(${i})" style="background:#89b4fa;color:#11111b;padding:8px 12px;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">Play</button>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <div style="background:#181825;padding:20px;border-radius:10px;border:1px solid #313244;display:flex;flex-direction:column;gap:18px;flex:1;color:#cdd6f4;">
      <div style="display:flex;justify-content:space-between;align-items:center;background:#11111b;padding:15px;border-radius:8px;border:1px solid #313244;">
        <div>
          <h3 style="margin:0;color:#89b4fa;">🎮 Docs X Gaming Hub</h3>
          <p style="margin:4px 0 0;font-size:13px;color:#a6adc8;">All 10 morning lineup games wired to your DOCCEE balance.</p>
        </div>
        <div style="text-align:right;">
          <div style="font-size:16px;font-weight:bold;color:#f9e2af;">🪙 ${coins} DOCCEE</div>
          <div style="font-size:12px;color:#a6adc8;">Games Won: ${wins}</div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:12px;">
        ${cardsHtml}
      </div>

      <div id="gameModalContainer" style="display:none;background:#11111b;border:1px solid #45475a;padding:20px;border-radius:8px;text-align:center;"></div>
    </div>
  `;
}

function launchDocsXGame(index) {
  const game = DOCSX_GAMES[index];
  if (!game) return;
  closeGameModal();
  const modal = document.getElementById('gameModalContainer');
  modal.style.display = 'block';
  const rb = getRebirthMap()[game.id] || 0;
  game.start(modal, game.reward, game.name, rb);
}

function modalFooter() {
  return `<div style="margin-top:16px;"><button onclick="closeGameModal()" style="background:#f38ba8;color:#11111b;padding:6px 14px;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">Close Game</button></div>`;
}

// 1. Craft Alchemy
function startCraftAlchemy(modal, reward, name) {
  const elements = ['🔥 Fire', '💧 Water', '🌱 Earth', '💨 Air'];
  let picked = [];
  const recipes = { '🔥 Fire+💧 Water': '💨 Steam', '🔥 Fire+🌱 Earth': '🌋 Lava', '💧 Water+🌱 Earth': '🌿 Mud' };
  let crafted = new Set();

  const render = (msg = 'Pick 2 elements to fuse (craft 2 combos to win).') => {
    modal.innerHTML = `
      <h4 style="margin:0 0 6px;color:#89b4fa;">${name}</h4>
      <p style="margin:0 0 10px;color:#a6adc8;">${msg} | Crafted: <b>${crafted.size}</b>/2</p>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
        ${elements.map(el => `<button onclick="fuseEl('${el}')" style="padding:8px 14px;background:#313244;color:#fff;border:1px solid #45475a;border-radius:6px;cursor:pointer;">${el}</button>`).join('')}
      </div>
      ${modalFooter()}
    `;
  };

  window.fuseEl = (el) => {
    picked.push(el);
    if (picked.length < 2) return render(`Selected ${el}. Pick one more.`);
    const key = picked.join('+');
    const rev = [picked[1], picked[0]].join('+');
    const out = recipes[key] || recipes[rev];
    picked = [];
    if (out) {
      crafted.add(out);
      if (crafted.size >= 2) return awardDoccees(reward, name);
      render(`Created ${out}!`);
    } else {
      render('No reaction. Try Fire+Water or Water+Earth.');
    }
  };
  render();
}

// 2. Controller ASMR
function startControllerASMR(modal, reward, name) {
  const seq = ['L1', 'A', 'R1', 'Y', 'X'];
  let idx = 0;

  const render = () => {
    modal.innerHTML = `
      <h4 style="margin:0 0 6px;color:#89b4fa;">${name}</h4>
      <p style="margin:0 0 12px;color:#a6adc8;">Tap the highlighted calm trigger: <b style="color:#a6e3a1;">${seq[idx]}</b> (${idx + 1}/${seq.length})</p>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
        ${['L1','A','R1','Y','X'].map(btn => `<button onclick="tapASMR('${btn}')" style="padding:12px 16px;background:${btn===seq[idx]?'#a6e3a1':'#181825'};color:${btn===seq[idx]?'#11111b':'#cdd6f4'};border:1px solid #45475a;border-radius:8px;font-weight:bold;cursor:pointer;">${btn}</button>`).join('')}
      </div>
      ${modalFooter()}
    `;
  };

  window.tapASMR = (btn) => {
    if (btn === seq[idx]) {
      idx++;
      if (idx >= seq.length) return awardDoccees(reward, name);
      render();
    }
  };
  render();
}

// 3. Tetris (Rebirth-ready)
function startTetris(modal, reward, name, rebirths = 0) {
  let lines = 0;
  const target = Math.max(2, 4 - rebirths);
  const cols = 6, rows = 8;
  let x = 2, y = 0;

  const drop = setInterval(() => {
    y++;
    if (y >= rows) { y = 0; x = Math.floor(Math.random() * cols); }
    draw();
  }, Math.max(220, 480 - rebirths * 40));
  activeGameCleanup = () => clearInterval(drop);

  const draw = () => {
    let cells = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const active = (r === y && c === x) || (r === rows - 1 && c !== 2);
        cells += `<div style="width:28px;height:28px;background:${active?'#89b4fa':'#181825'};border:1px solid #313244;"></div>`;
      }
    }
    modal.innerHTML = `
      <h4 style="margin:0 0 6px;color:#89b4fa;">${name} (Rebirth Lv.${rebirths})</h4>
      <p style="margin:0 0 8px;">Lines Cleared: <b>${lines}</b>/${target}</p>
      <div style="display:grid;grid-template-columns:repeat(${cols},28px);gap:2px;justify-content:center;">${cells}</div>
      <div style="margin-top:10px;display:flex;gap:8px;justify-content:center;">
        <button onclick="tetMove(-1)" style="padding:6px 12px;cursor:pointer;">◀</button>
        <button onclick="tetDropClear()" style="padding:6px 12px;background:#a6e3a1;color:#111;border:none;border-radius:4px;font-weight:bold;cursor:pointer;">Hard Drop</button>
        <button onclick="tetMove(1)" style="padding:6px 12px;cursor:pointer;">▶</button>
      </div>
      ${modalFooter()}
    `;
  };

  window.tetMove = (dx) => { x = Math.max(0, Math.min(cols - 1, x + dx)); draw(); };
  window.tetDropClear = () => {
    if (x === 2) {
      lines++;
      if (lines >= target) { clearInterval(drop); return awardDoccees(reward, name); }
    }
    y = 0;
    x = Math.floor(Math.random() * cols);
    draw();
  };
  draw();
}

// 4. Block Blast
function startBlockBlast(modal, reward, name) {
  let grid = Array(9).fill(0), cleared = 0;
  const render = () => {
    modal.innerHTML = `
      <h4 style="margin:0 0 6px;color:#89b4fa;">${name}</h4>
      <p style="margin:0 0 10px;">Fill a full row of 3 to blast! Rows blasted: <b>${cleared}</b>/2</p>
      <div style="display:grid;grid-template-columns:repeat(3,64px);gap:6px;justify-content:center;">
        ${grid.map((v, i) => `<button onclick="blastCell(${i})" style="width:64px;height:64px;background:${v?'#f9e2af':'#181825'};border:1px solid #45475a;cursor:pointer;"></button>`).join('')}
      </div>
      ${modalFooter()}
    `;
  };
  window.blastCell = (i) => {
    grid[i] = 1;
    for (let r = 0; r < 3; r++) {
      if (grid[r*3] && grid[r*3+1] && grid[r*3+2]) {
        grid[r*3] = grid[r*3+1] = grid[r*3+2] = 0;
        cleared++;
        if (cleared >= 2) return awardDoccees(reward, name);
      }
    }
    render();
  };
  render();
}

// 5. Lane Rush (Rebirth-ready)
function startLaneRush(modal, reward, name, rebirths = 0) {
  let lane = 1, obstacleLane = 1, tick = 0;
  const goal = Math.max(8, 14 - rebirths);
  const loop = setInterval(() => {
    tick++;
    if (tick % 3 === 0) obstacleLane = Math.floor(Math.random() * 3);
    if (tick % 3 === 2 && lane === obstacleLane) {
      clearInterval(loop);
      modal.innerHTML = `<p style="color:#f38ba8;">Hit a hazard at ${tick}/${goal}!</p>${modalFooter()}`;
      return;
    }
    if (tick >= goal) { clearInterval(loop); return awardDoccees(reward, name); }
    render();
  }, 450);
  activeGameCleanup = () => clearInterval(loop);

  const render = () => {
    modal.innerHTML = `
      <h4 style="margin:0 0 6px;color:#89b4fa;">${name} (Rebirth Lv.${rebirths})</h4>
      <p>Progress: <b>${tick}</b>/${goal} | Hazard lane: <b>${obstacleLane + 1}</b></p>
      <div style="display:flex;gap:10px;justify-content:center;">
        ${[0,1,2].map(l => `<button onclick="setLane(${l})" style="width:72px;height:80px;background:${l===lane?'#89b4fa':'#181825'};color:${l===lane?'#111':'#fff'};border:1px solid #45475a;border-radius:6px;font-weight:bold;cursor:pointer;">Lane ${l+1}</button>`).join('')}
      </div>
      ${modalFooter()}
    `;
  };
  window.setLane = (l) => { lane = l; render(); };
  render();
}

// 6. Riddle Vault (Rebirth-ready)
function startRiddleVault(modal, reward, name, rebirths = 0) {
  const bank = [
    { q: 'What has keys but no locks?', a: 'keyboard' },
    { q: 'What goes up but never comes down?', a: 'age' },
    { q: 'What has hands but cannot clap?', a: 'clock' }
  ];
  const need = rebirths > 0 ? 1 : 2;
  let solved = 0, idx = 0;

  const render = (msg = '') => {
    modal.innerHTML = `
      <h4 style="margin:0 0 6px;color:#89b4fa;">${name}</h4>
      <p>Vault locks opened: <b>${solved}</b>/${need}</p>
      <p style="font-size:16px;color:#f9e2af;">"${bank[idx % bank.length].q}"</p>
      <input id="riddleAns" placeholder="1-word answer" style="padding:8px;background:#181825;color:#fff;border:1px solid #45475a;border-radius:6px;" />
      <button onclick="checkRiddle()" style="padding:8px 14px;background:#a6e3a1;color:#111;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">Unlock</button>
      <p style="color:#f38ba8;min-height:18px;">${msg}</p>
      ${modalFooter()}
    `;
  };
  window.checkRiddle = () => {
    const val = document.getElementById('riddleAns').value.trim().toLowerCase();
    if (val === bank[idx % bank.length].a) {
      solved++;
      idx++;
      if (solved >= need) return awardDoccees(reward, name);
      render('Unlocked!');
    } else {
      render('Wrong code, try again.');
    }
  };
  render();
}

// 7. Shadow Blade
function startShadowBlade(modal, reward, name) {
  let sliced = 0, bombs = 0, targetIdx = 0, isBomb = false;
  const spawner = setInterval(() => {
    targetIdx = Math.floor(Math.random() * 6);
    isBomb = Math.random() < 0.25;
    render();
  }, 650);
  activeGameCleanup = () => clearInterval(spawner);

  const render = () => {
    modal.innerHTML = `
      <h4 style="margin:0 0 6px;color:#89b4fa;">${name}</h4>
      <p>Sliced: <b>${sliced}</b>/10 | Bombs hit: <b>${bombs}</b>/3</p>
      <div style="display:grid;grid-template-columns:repeat(3,72px);gap:8px;justify-content:center;">
        ${Array.from({ length: 6 }, (_, i) => {
          const icon = i === targetIdx ? (isBomb ? '💣' : '🍉') : '';
          return `<button onclick="sliceSlot(${i})" style="width:72px;height:72px;font-size:28px;background:#181825;border:1px solid #45475a;border-radius:8px;cursor:pointer;">${icon}</button>`;
        }).join('')}
      </div>
      ${modalFooter()}
    `;
  };
  window.sliceSlot = (i) => {
    if (i !== targetIdx) return;
    if (isBomb) {
      bombs++;
      if (bombs >= 3) { clearInterval(spawner); modal.innerHTML = `<p style="color:#f38ba8;">Boom! Game over.</p>${modalFooter()}`; return; }
    } else {
      sliced++;
      if (sliced >= 10) { clearInterval(spawner); return awardDoccees(reward, name); }
    }
    targetIdx = (targetIdx + 1) % 6;
    render();
  };
  render();
}

// 8. Tile Match
function startTileMatch(modal, reward, name) {
  const tiles = ['🐉','⚡','🔥','🐉','⚡','🔥'];
  let selected = null, cleared = new Set();

  const render = () => {
    modal.innerHTML = `
      <h4 style="margin:0 0 6px;color:#89b4fa;">${name}</h4>
      <p>Cleared: <b>${cleared.size}</b>/6</p>
      <div style="display:grid;grid-template-columns:repeat(3,66px);gap:8px;justify-content:center;">
        ${tiles.map((t, i) => {
          const done = cleared.has(i);
          const active = selected === i;
          return `<button onclick="pickTile(${i})" style="width:66px;height:66px;font-size:26px;background:${done?'#11111b':active?'#89b4fa':'#181825'};opacity:${done?0.25:1};border:1px solid #45475a;cursor:pointer;">${t}</button>`;
        }).join('')}
      </div>
      ${modalFooter()}
    `;
  };
  window.pickTile = (i) => {
    if (cleared.has(i)) return;
    if (selected === null) { selected = i; return render(); }
    if (selected !== i && tiles[selected] === tiles[i]) {
      cleared.add(selected); cleared.add(i);
      if (cleared.size === tiles.length) return awardDoccees(reward, name);
    }
    selected = null;
    render();
  };
  render();
}

// 9. Stack Jump
function startStackJump(modal, reward, name) {
  let height = 0, barPos = 0, dir = 1;
  const mover = setInterval(() => {
    barPos += dir * 20;
    if (barPos >= 100 || barPos <= 0) dir *= -1;
    const meter = document.getElementById('jumpCursor');
    if (meter) meter.style.left = `${barPos}%`;
  }, 50);
  activeGameCleanup = () => clearInterval(mover);

  modal.innerHTML = `
    <h4 style="margin:0 0 6px;color:#89b4fa;">${name}</h4>
    <p>Stack height: <b id="stackCount">0</b>/7 — hit Jump in the green zone!</p>
    <div style="position:relative;width:240px;height:24px;margin:12px auto;background:#181825;border:1px solid #45475a;border-radius:6px;overflow:hidden;">
      <div style="position:absolute;left:35%;width:30%;height:100%;background:rgba(166,227,161,0.35);"></div>
      <div id="jumpCursor" style="position:absolute;left:0;width:10px;height:100%;background:#f9e2af;"></div>
    </div>
    <button onclick="doStackJump()" style="padding:10px 20px;background:#89b4fa;color:#111;border:none;border-radius:6px;font-weight:bold;cursor:pointer;">Jump</button>
    ${modalFooter()}
  `;

  window.doStackJump = () => {
    if (barPos >= 32 && barPos <= 68) {
      height++;
      const el = document.getElementById('stackCount');
      if (el) el.textContent = height;
      if (height >= 7) { clearInterval(mover); return awardDoccees(reward, name); }
    } else {
      height = 0;
      const el = document.getElementById('stackCount');
      if (el) el.textContent = height;
    }
  };
}

// 10. Pulse Tiles
function startPulseTiles(modal, reward, name) {
  let rounds = 0, lit = 0;
  const beat = setInterval(() => {
    lit = Math.floor(Math.random() * 4);
    render();
  }, 750);
  activeGameCleanup = () => clearInterval(beat);

  const render = () => {
    modal.innerHTML = `
      <h4 style="margin:0 0 6px;color:#89b4fa;">${name}</h4>
      <p>Hits: <b>${rounds}</b>/8 — tap the glowing tile!</p>
      <div style="display:grid;grid-template-columns:repeat(2,90px);gap:10px;justify-content:center;">
        ${[0,1,2,3].map(i => `<button onclick="tapPulse(${i})" style="height:70px;background:${i===lit?'#cba6f7':'#181825'};border:1px solid #45475a;border-radius:8px;cursor:pointer;"></button>`).join('')}
      </div>
      ${modalFooter()}
    `;
  };
  window.tapPulse = (i) => {
    if (i === lit) {
      rounds++;
      if (rounds >= 8) { clearInterval(beat); return awardDoccees(reward, name); }
      lit = (lit + 1) % 4;
      render();
    }
  };
  render();
}
