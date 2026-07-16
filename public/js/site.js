let currentLiveKey = null; // retient quel match/vidéo est actuellement affiché dans le lecteur

async function loadMatches() {
  const res = await fetch('/api/matches');
  const matches = await res.json();

  // -- Bloc "en direct" --
  const live = matches.find(m => m.isLive && m.youtubeId);
  const playerWrap = document.getElementById('playerWrap');
  const liveTag = document.getElementById('liveTag');
  const liveMeta = document.getElementById('liveMeta');
  const liveKey = live ? live.id + ':' + live.youtubeId : null;

  if (live) {
    liveTag.style.display = 'inline-flex';
    liveMeta.textContent = `${live.teamA} vs ${live.teamB} — ${live.lieu || ''}`;
  } else {
    liveTag.style.display = 'none';
    liveMeta.textContent = '';
  }

  // On ne touche au lecteur QUE si le direct a changé (nouveau match, ou fin du direct).
  // Sinon on laisse l'iframe telle quelle pour ne pas couper la vidéo à chaque rafraîchissement.
  if (liveKey !== currentLiveKey) {
    currentLiveKey = liveKey;
    if (live) {
      playerWrap.innerHTML = `
        <iframe
          src="https://www.youtube.com/embed/${live.youtubeId}?autoplay=1"
          title="Direct ${live.teamA} vs ${live.teamB}"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen>
        </iframe>`;
    } else {
      playerWrap.innerHTML = `<div class="player-empty">Aucun match en direct pour le moment.<br>Reviens ici à l'heure du prochain match.</div>`;
    }
  }

  // -- Programme --
  const list = document.getElementById('matchesList');
  if (matches.length === 0) {
    list.innerHTML = `<div class="match-card">Aucun match programmé pour l'instant.</div>`;
    return;
  }
  list.innerHTML = matches.map(m => `
    <div class="match-card">
      <div class="match-meta">
        <span>${formatDate(m.date)} · ${m.heure || ''}</span>
        <span>${m.lieu || ''}</span>
      </div>
      <div class="match-teams">
        <div class="match-team">${escapeHtml(m.teamA)}</div>
        <div class="vs">VS</div>
        <div class="match-team">${escapeHtml(m.teamB)}</div>
      </div>
      ${m.isLive ? '<span class="live-badge">● EN DIRECT MAINTENANT</span>' : `<span class="price-tag">${m.prix} FCFA</span>`}
    </div>
  `).join('');
}

async function loadTeams() {
  const res = await fetch('/api/teams');
  const teams = await res.json();
  const list = document.getElementById('teamsList');
  if (teams.length === 0) {
    list.innerHTML = `<div class="team-card">Aucune équipe pour l'instant.</div>`;
    return;
  }
  list.innerHTML = teams.map(t => `
    <div class="team-card">
      <div class="name">${escapeHtml(t.name)}</div>
      <div class="zone">${escapeHtml(t.zone || '')}</div>
    </div>
  `).join('');
}

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d)) return iso;
  return d.toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit', month: 'short' }).toUpperCase();
}

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, s => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[s]));
}

loadMatches();
loadTeams();
// Rafraîchit automatiquement toutes les 20 secondes pour suivre le direct/le score
setInterval(loadMatches, 20000);