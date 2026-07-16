const loginScreen = document.getElementById('loginScreen');
const adminScreen = document.getElementById('adminScreen');
const logoutLink = document.getElementById('logoutLink');

async function checkSession() {
  const res = await fetch('/api/admin/session');
  const data = await res.json();
  if (data.isAdmin) {
    showAdmin();
  } else {
    showLogin();
  }
}

function showLogin() {
  loginScreen.style.display = 'block';
  adminScreen.style.display = 'none';
  logoutLink.style.display = 'none';
}

function showAdmin() {
  loginScreen.style.display = 'none';
  adminScreen.style.display = 'block';
  logoutLink.style.display = 'inline';
  loadMatchesAdmin();
  loadTeamsAdmin();
}

document.getElementById('loginBtn').addEventListener('click', async () => {
  const password = document.getElementById('passwordInput').value;
  const errEl = document.getElementById('loginError');
  errEl.textContent = '';
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password })
  });
  if (res.ok) {
    showAdmin();
  } else {
    errEl.textContent = 'Mot de passe incorrect.';
  }
});

logoutLink.addEventListener('click', async (e) => {
  e.preventDefault();
  await fetch('/api/admin/logout', { method: 'POST' });
  showLogin();
});

// ---------- MATCHS ----------

document.getElementById('addMatchBtn').addEventListener('click', async () => {
  const errEl = document.getElementById('matchError');
  errEl.textContent = '';

  const payload = {
    teamA: document.getElementById('mTeamA').value.trim(),
    teamB: document.getElementById('mTeamB').value.trim(),
    date: document.getElementById('mDate').value,
    heure: document.getElementById('mHeure').value,
    lieu: document.getElementById('mLieu').value.trim(),
    prix: document.getElementById('mPrix').value,
    youtubeId: document.getElementById('mYoutubeId').value.trim(),
    isLive: document.getElementById('mIsLive').checked
  };

  if (!payload.teamA || !payload.teamB) {
    errEl.textContent = 'Merci de renseigner les deux équipes.';
    return;
  }

  const res = await fetch('/api/admin/matches', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (res.ok) {
    document.getElementById('mTeamA').value = '';
    document.getElementById('mTeamB').value = '';
    document.getElementById('mDate').value = '';
    document.getElementById('mHeure').value = '';
    document.getElementById('mLieu').value = '';
    document.getElementById('mPrix').value = 500;
    document.getElementById('mYoutubeId').value = '';
    document.getElementById('mIsLive').checked = false;
    loadMatchesAdmin();
  } else {
    errEl.textContent = "Erreur lors de l'ajout du match.";
  }
});

async function loadMatchesAdmin() {
  const res = await fetch('/api/matches');
  const matches = await res.json();
  const el = document.getElementById('matchesAdminList');

  if (matches.length === 0) {
    el.innerHTML = '<p class="pill">Aucun match pour le moment.</p>';
    return;
  }

  el.innerHTML = matches.map(m => `
    <div class="list-item">
      <div>
        <strong>${escapeHtml(m.teamA)} vs ${escapeHtml(m.teamB)}</strong>
        <div class="pill">${m.date || '—'} ${m.heure || ''} · ${m.prix} FCFA ${m.isLive ? '· <span style="color:var(--flame)">EN DIRECT</span>' : ''}</div>
      </div>
      <div class="row" style="max-width:280px;">
        <button class="btn-ghost" onclick="toggleLive('${m.id}', ${!m.isLive})">${m.isLive ? 'Arrêter le direct' : 'Passer en direct'}</button>
        <button class="btn-danger" onclick="deleteMatch('${m.id}')">Supprimer</button>
      </div>
    </div>
  `).join('');
}

async function toggleLive(id, isLive) {
  await fetch(`/api/admin/matches/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isLive })
  });
  loadMatchesAdmin();
}

async function deleteMatch(id) {
  if (!confirm('Supprimer ce match ?')) return;
  await fetch(`/api/admin/matches/${id}`, { method: 'DELETE' });
  loadMatchesAdmin();
}

// ---------- ÉQUIPES ----------

document.getElementById('addTeamBtn').addEventListener('click', async () => {
  const name = document.getElementById('tName').value.trim();
  const zone = document.getElementById('tZone').value.trim();
  if (!name) return;

  await fetch('/api/admin/teams', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, zone })
  });

  document.getElementById('tName').value = '';
  document.getElementById('tZone').value = '';
  loadTeamsAdmin();
});

async function loadTeamsAdmin() {
  const res = await fetch('/api/teams');
  const teams = await res.json();
  const el = document.getElementById('teamsAdminList');

  if (teams.length === 0) {
    el.innerHTML = '<p class="pill">Aucune équipe pour le moment.</p>';
    return;
  }

  el.innerHTML = teams.map(t => `
    <div class="list-item">
      <div>
        <strong>${escapeHtml(t.name)}</strong>
        <div class="pill">${escapeHtml(t.zone || '')}</div>
      </div>
      <button class="btn-danger" onclick="deleteTeam('${t.id}')">Supprimer</button>
    </div>
  `).join('');
}

async function deleteTeam(id) {
  if (!confirm('Supprimer cette équipe ?')) return;
  await fetch(`/api/admin/teams/${id}`, { method: 'DELETE' });
  loadTeamsAdmin();
}

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, s => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[s]));
}

checkSession();
