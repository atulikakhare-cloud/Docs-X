let currentUser = null;
let usersDb = {};

let gameState = {
  docceeBalance: 0,
  docceeSpent: 0,
  timeSpentMinutes: 0,
  gamesWon: 0
};

document.addEventListener('DOMContentLoaded', () => {
  loadUsersDb();
  checkSession();

  setInterval(() => {
    if (currentUser && gameState) {
      gameState.timeSpentMinutes += 1;
      saveCurrentUserData();
      updateUI();
    }
  }, 60000);
});

function loadUsersDb() {
  const db = localStorage.getItem('docsx_users_db');
  if (db) {
    try {
      usersDb = JSON.parse(db);
    } catch (e) {}
  }
}

function saveUsersDb() {
  localStorage.setItem('docsx_users_db', JSON.stringify(usersDb));
}

function syncBalanceStorage() {
  localStorage.setItem('docceeBalance', String(gameState.docceeBalance));
  localStorage.setItem('docceeSpent', String(gameState.docceeSpent));
  localStorage.setItem('docsx_doccee_balance', String(gameState.docceeBalance));
  localStorage.setItem('docsx_doccee_spent', String(gameState.docceeSpent));
}

function checkSession() {
  const sessionUser = localStorage.getItem('docsx_active_user');
  if (sessionUser && usersDb[sessionUser]) {
    currentUser = sessionUser;
    gameState = usersDb[currentUser].data;
    document.getElementById('authOverlay').style.display = 'none';
    syncBalanceStorage();
    updateUI();
  } else {
    document.getElementById('authOverlay').style.display = 'flex';
  }
}

function showAuthForm(type) {
  document.getElementById('authHome').style.display = 'none';
  document.getElementById('signupForm').style.display = type === 'signup' ? 'flex' : 'none';
  document.getElementById('loginForm').style.display = type === 'login' ? 'flex' : 'none';
}

function resetAuthMenu() {
  document.getElementById('authHome').style.display = 'flex';
  document.getElementById('signupForm').style.display = 'none';
  document.getElementById('loginForm').style.display = 'none';
}

function handleAuthSubmit(e, type) {
  e.preventDefault();
  if (type === 'signup') {
    const u = document.getElementById('su-user').value.trim();
    const p = document.getElementById('su-pass').value;
    if (!u || !p) return;
    if (usersDb[u]) {
      alert('Username already exists!');
      return;
    }
    usersDb[u] = {
      password: p,
      data: { docceeBalance: 0, docceeSpent: 0, timeSpentMinutes: 0, gamesWon: 0 }
    };
    saveUsersDb();
    loginSession(u);
  } else if (type === 'login') {
    const u = document.getElementById('li-user').value.trim();
    const p = document.getElementById('li-pass').value;
    if (!usersDb[u] || usersDb[u].password !== p) {
      alert('Invalid username or password!');
      return;
    }
    loginSession(u);
  }
}

function loginSession(username) {
  currentUser = username;
  gameState = usersDb[username].data;
  localStorage.setItem('docsx_active_user', username);
  document.getElementById('authOverlay').style.display = 'none';
  resetAuthMenu();
  syncBalanceStorage();
  updateUI();
}

function logoutUser() {
  currentUser = null;
  localStorage.removeItem('docsx_active_user');
  document.getElementById('authOverlay').style.display = 'flex';
}

function saveCurrentUserData() {
  if (currentUser && usersDb[currentUser]) {
    usersDb[currentUser].data = gameState;
    saveUsersDb();
  }
}

function recordGameWin(gameName, rewardAmount) {
  if (!currentUser) return;
  gameState.docceeBalance += rewardAmount;
  gameState.gamesWon += 1;
  saveCurrentUserData();
  syncBalanceStorage();
  updateUI();
  showWinPopup(gameName, rewardAmount);
}

function grantDocceeBonus(amount, label = 'Discovery') {
  const safeAmount = Math.max(0, Math.floor(Number(amount) || 0));
  if (!safeAmount) return;
  gameState.docceeBalance += safeAmount;
  if (currentUser) {
    saveCurrentUserData();
  }
  syncBalanceStorage();
  updateUI();
  showWinPopup(label, safeAmount);
}

window.onDocceeBalanceChanged = function (nextBalance, nextSpent) {
  gameState.docceeBalance = Math.max(0, Math.floor(Number(nextBalance) || 0));
  gameState.docceeSpent = Math.max(0, Math.floor(Number(nextSpent) || 0));
  if (currentUser) {
    saveCurrentUserData();
  }
  syncBalanceStorage();
  updateUI();
};

function showWinPopup(gameName, rewardAmount) {
  const existing = document.getElementById('docceeWinPopup');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'docceeWinPopup';
  overlay.style.cssText = `
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.65);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
    backdrop-filter: blur(4px);
  `;

  overlay.innerHTML = `
    <div style="
      background: #1e1e2e;
      color: #fff;
      padding: 28px 32px;
      border-radius: 16px;
      text-align: center;
      max-width: 340px;
      width: 90%;
      border: 1px solid rgba(255, 215, 0, 0.35);
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
      font-family: system-ui, -apple-system, sans-serif;
    ">
      <div style="font-size: 42px; margin-bottom: 10px;">🎉🪙</div>
      <h2 style="margin: 0 0 10px; font-size: 22px; color: #ffd700;">Congratulations!</h2>
      <p style="margin: 0 0 6px; font-size: 15px; line-height: 1.5; color: #e2e8f0;">
        You won <strong>${rewardAmount} DOCCEE</strong>${gameName ? ` in <strong>${gameName}</strong>` : ''}!
      </p>
      <p style="margin: 0 0 20px; font-size: 13px; color: #94a3b8;">
        Added to your balance. New total: <strong>${gameState.docceeBalance} 🪙</strong>
      </p>
      <button id="closeWinPopupBtn" style="
        background: #ffd700;
        color: #111;
        border: none;
        padding: 10px 26px;
        border-radius: 10px;
        font-size: 14px;
        font-weight: 700;
        cursor: pointer;
      ">Awesome!</button>
    </div>
  `;

  document.body.appendChild(overlay);

  const close = () => overlay.remove();
  overlay.querySelector('#closeWinPopupBtn').addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });
}

function spendDoccee(amount) {
  if (!currentUser) return false;
  if (gameState.docceeBalance >= amount) {
    gameState.docceeBalance -= amount;
    gameState.docceeSpent += amount;
    saveCurrentUserData();
    syncBalanceStorage();
    updateUI();
    return true;
  }
  return false;
}

function updateUI() {
  const userBadge = document.getElementById('userBadge');
  if (userBadge) {
    userBadge.innerText = currentUser ? `User: ${currentUser}` : 'User: Guest';
  }

  const statusEl = document.getElementById('status');
  if (statusEl) {
    statusEl.innerText = `DOCCEE 🪙: ${gameState.docceeBalance}`;
  }

  const lbTime = document.getElementById('lb-time');
  const lbWins = document.getElementById('lb-wins');
  const lbBalance = document.getElementById('lb-balance');
  const lbSpent = document.getElementById('lb-spent');

  if (lbTime) lbTime.innerText = `${gameState.timeSpentMinutes} mins`;
  if (lbWins) lbWins.innerText = `${gameState.gamesWon} wins`;
  if (lbBalance) lbBalance.innerText = `${gameState.docceeBalance} 🪙`;
  if (lbSpent) lbSpent.innerText = `${gameState.docceeSpent} 🪙`;
}
