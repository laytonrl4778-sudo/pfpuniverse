// ─── PFP DATA ────────────────────────────────────────────────────
// Using Picsum + DiceBear + UI Avatars as placeholder PFP sources
// In production, replace with real PFP image URLs

const CATEGORIES = [
  { id: 'discord',   name: 'Discord',    emoji: '💬', count: 64 },
  { id: 'anime',     name: 'Anime',      emoji: '⚡', count: 128 },
  { id: 'memes',     name: 'Memes',      emoji: '😂', count: 48 },
  { id: 'aesthetic', name: 'Aesthetic',  emoji: '🌸', count: 96 },
  { id: 'bw',        name: 'Black & White', emoji: '🖤', count: 40 },
  { id: 'funny',     name: 'Funny',      emoji: '🤣', count: 52 },
  { id: 'gaming',    name: 'Gaming',     emoji: '🎮', count: 72 },
  { id: 'minimal',   name: 'Minimal',    emoji: '⬜', count: 36 },
  { id: 'dark',      name: 'Dark',       emoji: '🌑', count: 58 },
  { id: 'cute',      name: 'Cute',       emoji: '🐱', count: 84 },
  { id: 'nature',    name: 'Nature',     emoji: '🌿', count: 44 },
  { id: 'art',       name: 'Digital Art', emoji: '🎨', count: 60 },
];

// Generate PFP data using free avatar APIs
function generatePFPs() {
  const pfps = [];
  const catNames = {
    discord:   ['Blurple Vibes', 'Server Icon', 'Bot Face', 'Discord Dark', 'Nitro Style', 'Classic Blue', 'Purple Wave', 'Discord Orb'],
    anime:     ['Sasuke Edge', 'Nezuko Cute', 'Gojo Infinity', 'Levi Clean', 'Naruto Run', 'Zero Two', 'Itadori Spirit', 'Mikasa Focus'],
    memes:     ['Trollface Classic', 'Doge Wow', 'Pepe Rare', 'NPC Face', 'Sigma Grindset', 'Based Moment', 'Gigachad', 'Skill Issue'],
    aesthetic: ['Lo-fi Sunset', 'Pink Haze', 'Vaporwave Glow', 'Soft Pastel', 'Y2K Style', 'Dreamy Blue', 'Rose Gold', 'Purple Mist'],
    bw:        ['Monochrome One', 'Shadow Portrait', 'Film Grain', 'Noir Classic', 'Contrast Max', 'Grey Scale'],
    funny:     ['Clown Energy', 'Surprised Pikachu', 'Crying Laughing', 'Bruh Moment', 'Touch Grass', 'Big Brain'],
    gaming:    ['FPS Chad', 'Controller Life', 'RGB Everything', 'Headset On', 'Victory Screen', 'GG EZ', 'Respawn Soon', 'Clutch Time'],
    minimal:   ['Clean White', 'Simple Dot', 'Line Art', 'Zen Mode', 'Pure Form'],
    dark:      ['Shadow Self', 'Midnight Vibes', 'Void Walker', 'Dark Mode', 'Eclipse', 'Abyss'],
    cute:      ['Pixel Cat', 'Bunny Hop', 'Soft Puppy', 'Chibi Style', 'Kawaii Mode', 'Star Friend', 'Little Fox', 'Cloud Bear'],
    nature:    ['Forest Calm', 'Ocean Wave', 'Mountain Peak', 'Leaf Life', 'Sunflower'],
    art:       ['Neon Splash', 'Concept Art', 'Digital Dream', 'Abstract Flow', 'Glitch Art', 'Pixel Perfect'],
  };

  // Avatar styles for variety
  const styles = [
    (seed) => `https://api.dicebear.com/7.x/adventurer/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffdfbf&radius=50`,
    (seed) => `https://api.dicebear.com/7.x/personas/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9&radius=50`,
    (seed) => `https://api.dicebear.com/7.x/pixel-art/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc&radius=0`,
    (seed) => `https://api.dicebear.com/7.x/lorelei/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9&radius=50`,
    (seed) => `https://api.dicebear.com/7.x/notionists/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9&radius=50`,
    (seed) => `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf&radius=50`,
    (seed) => `https://api.dicebear.com/7.x/thumbs/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9&radius=50`,
    (seed) => `https://api.dicebear.com/7.x/rings/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9&radius=50`,
  ];

  let id = 1;
  for (const [cat, names] of Object.entries(catNames)) {
    names.forEach((name, i) => {
      const seed = `${cat}-${name}-${i}`.replace(/\s/g, '');
      const styleFn = styles[(id - 1) % styles.length];
      pfps.push({
        id: `pfp-${id++}`,
        name,
        category: cat,
        url: styleFn(seed),
        tags: [cat, 'pfp', 'profile picture'],
        popular: Math.random() > 0.5,
        createdAt: Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000,
      });
    });
  }

  return pfps;
}

const ALL_PFPS = generatePFPs();
const PAGE_SIZE = 24;

// ─── STATE ───────────────────────────────────────────────────────
let state = {
  user: null,
  saved: [],
  currentCategory: 'all',
  currentPage: 0,
  searchQuery: '',
  sortBy: 'popular',
  lightboxPfp: null,
};

// ─── INIT ─────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  buildCategoryGrid();
  buildHeroGrid();
  await checkAuth();
  renderGallery(true);
});

// ─── AUTH ─────────────────────────────────────────────────────────
async function checkAuth() {
  try {
    const res = await fetch('/api/me');
    if (res.ok) {
      const data = await res.json();
      state.user = data;
      await loadSaved();
      showUserUI();
    }
  } catch {}
}

function showUserUI() {
  document.getElementById('guestActions').classList.add('hidden');
  document.getElementById('userActions').classList.remove('hidden');
  document.getElementById('userChipName').textContent = state.user.username;
}

function showGuestUI() {
  document.getElementById('userActions').classList.add('hidden');
  document.getElementById('guestActions').classList.remove('hidden');
}

async function loadSaved() {
  try {
    const res = await fetch('/api/saved');
    if (res.ok) {
      const data = await res.json();
      state.saved = data.saved || [];
    }
  } catch {}
}

// ─── AUTH MODALS ──────────────────────────────────────────────────
function openAuth(type) {
  document.getElementById('authOverlay').classList.remove('hidden');
  switchModal(type);
}
function closeAuth() { document.getElementById('authOverlay').classList.add('hidden'); }
function switchModal(type) {
  document.getElementById('loginModal').classList.toggle('hidden', type !== 'login');
  document.getElementById('signupModal').classList.toggle('hidden', type !== 'signup');
  document.getElementById('loginError').classList.add('hidden');
  document.getElementById('signupError').classList.add('hidden');
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errEl = document.getElementById('loginError');
  errEl.classList.add('hidden');
  try {
    const res = await fetch('/api/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: document.getElementById('loginEmail').value, password: document.getElementById('loginPassword').value })
    });
    const data = await res.json();
    if (!res.ok) { errEl.textContent = data.error; errEl.classList.remove('hidden'); return; }
    state.user = data;
    await loadSaved();
    showUserUI();
    closeAuth();
    renderGallery(true);
  } catch { errEl.textContent = 'Something went wrong. Try again.'; errEl.classList.remove('hidden'); }
});

document.getElementById('signupForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errEl = document.getElementById('signupError');
  errEl.classList.add('hidden');
  try {
    const res = await fetch('/api/signup', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: document.getElementById('signupUsername').value,
        email: document.getElementById('signupEmail').value,
        password: document.getElementById('signupPassword').value
      })
    });
    const data = await res.json();
    if (!res.ok) { errEl.textContent = data.error; errEl.classList.remove('hidden'); return; }
    state.user = data;
    await loadSaved();
    showUserUI();
    closeAuth();
    renderGallery(true);
  } catch { errEl.textContent = 'Something went wrong. Try again.'; errEl.classList.remove('hidden'); }
});

async function logout() {
  await fetch('/api/logout', { method: 'POST' });
  state.user = null; state.saved = [];
  showGuestUI();
  renderGallery(true);
}

// ─── NAVIGATION ──────────────────────────────────────────────────
function showPage(page) {
  document.getElementById('homePage').classList.toggle('hidden', page !== 'home');
  document.getElementById('savedPage').classList.toggle('hidden', page !== 'saved');
  if (page === 'saved') renderSavedPage();
}

// ─── CATEGORY & GALLERY BUILDERS ─────────────────────────────────
function buildCategoryGrid() {
  const grid = document.getElementById('catGrid');
  grid.innerHTML = CATEGORIES.map(c => `
    <div class="cat-card" onclick="filterCategory('${c.id}')">
      <span class="cat-emoji">${c.emoji}</span>
      <span class="cat-name">${c.name}</span>
      <span class="cat-count">${c.count}+ PFPs</span>
    </div>
  `).join('');
}

function buildHeroGrid() {
  const grid = document.getElementById('heroGrid');
  const picks = ALL_PFPS.slice(0, 9);
  grid.innerHTML = picks.map(p => `
    <div class="float-card">
      <img src="${p.url}" alt="${p.name}" loading="lazy"/>
    </div>
  `).join('');
}

// ─── GALLERY ─────────────────────────────────────────────────────
function getFilteredPFPs() {
  let list = ALL_PFPS;
  if (state.currentCategory !== 'all') list = list.filter(p => p.category === state.currentCategory);
  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase();
    list = list.filter(p => p.name.toLowerCase().includes(q) || p.category.includes(q) || p.tags.some(t => t.includes(q)));
  }
  if (state.sortBy === 'popular') list = [...list].sort((a, b) => b.popular - a.popular);
  else if (state.sortBy === 'newest') list = [...list].sort((a, b) => b.createdAt - a.createdAt);
  else if (state.sortBy === 'az') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  return list;
}

function renderGallery(reset = false) {
  if (reset) state.currentPage = 0;
  const list = getFilteredPFPs();
  const page = list.slice(0, (state.currentPage + 1) * PAGE_SIZE);
  const grid = document.getElementById('pfpGrid');

  if (reset) grid.innerHTML = '';

  if (page.length === 0) {
    grid.innerHTML = '<div style="color:var(--muted);text-align:center;padding:60px;grid-column:1/-1">No PFPs found. Try a different search!</div>';
    document.getElementById('loadMore').classList.add('hidden');
    return;
  }

  const start = reset ? 0 : state.currentPage * PAGE_SIZE;
  const newItems = page.slice(start);

  newItems.forEach(pfp => {
    grid.appendChild(createPFPCard(pfp));
  });

  document.getElementById('loadMore').classList.toggle('hidden', page.length >= list.length);

  // Update title
  const catObj = CATEGORIES.find(c => c.id === state.currentCategory);
  document.getElementById('galleryTitle').textContent = catObj ? `${catObj.emoji} ${catObj.name} PFPs` : 'All PFPs';
}

function createPFPCard(pfp) {
  const isSaved = state.saved.includes(pfp.id);
  const div = document.createElement('div');
  div.className = 'pfp-card';
  div.dataset.id = pfp.id;
  div.innerHTML = `
    <div class="pfp-img-wrap">
      <img src="${pfp.url}" alt="${pfp.name}" loading="lazy"/>
      <div class="pfp-overlay">
        <div class="pfp-overlay-btns">
          <button class="pfp-btn" onclick="openLightbox('${pfp.id}',event)" title="View">🔍</button>
          <button class="pfp-btn ${isSaved ? 'saved' : ''}" onclick="toggleSave('${pfp.id}',event)" title="Save">${isSaved ? '❤️' : '🤍'}</button>
          <a class="pfp-btn" href="${pfp.url}" download="${pfp.name}.svg" onclick="event.stopPropagation()" title="Download">⬇️</a>
        </div>
      </div>
    </div>
    <div class="pfp-info">
      <div class="pfp-name">${pfp.name}</div>
      <span class="pfp-cat-tag">${pfp.category}</span>
    </div>
  `;
  div.addEventListener('click', () => openLightbox(pfp.id));
  return div;
}

function loadMorePFPs() {
  state.currentPage++;
  renderGallery(false);
}

// ─── FILTER / SEARCH / SORT ──────────────────────────────────────
function filterCategory(cat) {
  state.currentCategory = cat;
  document.querySelectorAll('.nav-cats a').forEach(a => a.classList.remove('active'));
  renderGallery(true);
  document.getElementById('gallerySection').scrollIntoView({ behavior: 'smooth' });
}

function searchPFPs() {
  state.searchQuery = document.getElementById('searchInput').value.trim();
  renderGallery(true);
}

function sortPFPs() {
  state.sortBy = document.getElementById('sortSelect').value;
  renderGallery(true);
}

function scrollToGallery() {
  document.getElementById('gallerySection').scrollIntoView({ behavior: 'smooth' });
}

// ─── SAVE ────────────────────────────────────────────────────────
async function toggleSave(pfpId, event) {
  if (event) event.stopPropagation();
  if (!state.user) { openAuth('signup'); return; }
  try {
    const res = await fetch('/api/save', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pfpId })
    });
    const data = await res.json();
    if (data.saved) {
      if (!state.saved.includes(pfpId)) state.saved.push(pfpId);
    } else {
      state.saved = state.saved.filter(id => id !== pfpId);
    }
    // Update card UI
    const card = document.querySelector(`.pfp-card[data-id="${pfpId}"]`);
    if (card) {
      const btn = card.querySelector('.pfp-btn.saved, .pfp-btn:not(.saved)');
      if (btn && btn.title === 'Save') {
        btn.classList.toggle('saved', data.saved);
        btn.textContent = data.saved ? '❤️' : '🤍';
      }
    }
    // Update lightbox
    if (state.lightboxPfp === pfpId) {
      document.getElementById('lightboxSave').textContent = data.saved ? '❤️ Saved' : '🤍 Save';
    }
  } catch {}
}

async function toggleSaveFromLightbox() {
  if (state.lightboxPfp) await toggleSave(state.lightboxPfp);
}

// ─── LIGHTBOX ────────────────────────────────────────────────────
function openLightbox(pfpId, event) {
  if (event) event.stopPropagation();
  const pfp = ALL_PFPS.find(p => p.id === pfpId);
  if (!pfp) return;
  state.lightboxPfp = pfpId;
  document.getElementById('lightboxImg').src = pfp.url;
  document.getElementById('lightboxName').textContent = pfp.name;
  document.getElementById('lightboxTags').innerHTML = [pfp.category, 'pfp', 'profile picture'].map(t =>
    `<span class="lightbox-tag">${t}</span>`).join('');
  document.getElementById('lightboxDownload').href = pfp.url;
  document.getElementById('lightboxDownload').download = `${pfp.name}.svg`;
  document.getElementById('lightboxSave').textContent = state.saved.includes(pfpId) ? '❤️ Saved' : '🤍 Save';
  document.getElementById('lightbox').classList.remove('hidden');
}

function closeLightbox() {
  document.getElementById('lightbox').classList.add('hidden');
  state.lightboxPfp = null;
}

// ─── SAVED PAGE ──────────────────────────────────────────────────
function renderSavedPage() {
  const grid = document.getElementById('savedGrid');
  const emptyEl = document.getElementById('savedEmpty');
  grid.innerHTML = '';

  if (!state.user) {
    grid.innerHTML = '';
    emptyEl.innerHTML = `<span>🔒</span><h3>Sign in to see saved PFPs</h3><p>Create an account to save your favourites</p><button class="btn-primary" onclick="openAuth('signup')">Get Started</button>`;
    emptyEl.classList.remove('hidden');
    return;
  }

  const savedPFPs = ALL_PFPS.filter(p => state.saved.includes(p.id));
  if (savedPFPs.length === 0) {
    emptyEl.classList.remove('hidden');
    return;
  }

  emptyEl.classList.add('hidden');
  savedPFPs.forEach(pfp => grid.appendChild(createPFPCard(pfp)));
}

// ─── KEYBOARD ───────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeLightbox(); closeAuth(); }
});
