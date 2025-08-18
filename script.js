// ====== Songs List ======
const songs = [
  { title: "Jutti Meri",        file: "assests/songs/jutti_meri.mp3" },
  { title: "Naam Chale",        file: "assests/songs/Naam_Chale_1.mp3" },
  { title: "One Thousand Miles",file: "assests/songs/One Thousand Miles .mp3" },
  { title: "Power",             file: "assests/songs/Onethousndtimes.mp3" },
  { title: "Sapphire",          file: "assests/songs/Sapphire.mp3" },
  { title: "Thodi Si Daru",     file: "assests/songs/thodi_si_daru.mp3" }
];

// ====== DOM refs ======
const audio       = document.getElementById("audioPlayer");
const songListEl  = document.getElementById("songList");
const songInfoEl  = document.getElementById("songInfo");
const songTimeEl  = document.getElementById("songTime");

const prevBtn     = document.getElementById("prevBtn");
const playPauseBtn= document.getElementById("playPauseBtn");
const playIconImg = document.getElementById("playIcon");
const nextBtn     = document.getElementById("nextBtn");
const seekBar     = document.getElementById("seekBar");

const menuToggle = document.getElementById("menuToggle");
const menuClose  = document.getElementById("menuClose");
const sidebar    = document.querySelector(".left");
const overlay    = document.getElementById("overlay");

const volumeSlider = document.getElementById("volumeSlider");
const volumeIcon   = document.getElementById("volumeIcon");

const themeToggle  = document.getElementById("themeToggle");

// ====== State ======
let currentIndex = 0;
let isPlaying = false;
let saveTimer = null;
const STORAGE_KEY = "my_spotify_clone_state_v1";

// ====== Build Library List ======
function renderList() {
  songListEl.innerHTML = "";
  songs.forEach((s, i) => {
    const li = document.createElement("li");
    li.className = "song-row";
    li.dataset.index = i;
    li.innerHTML = `
      <span>${s.title}</span>
      <button class="playBtn" data-index="${i}" aria-label="Play ${s.title}">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="18" height="18" fill="currentColor">
          <path d="M11.596 8.697L6.233 12.48a.5.5 0 0 1-.733-.446V3.965a.5.5 0 0 1 .733-.446l5.363 3.784a.5.5 0 0 1 0 .894z"/>
        </svg>
      </button>
    `;
    songListEl.appendChild(li);
  });
}
renderList();

// ====== Helpers ======
function formatTime(sec) {
  if (isNaN(sec)) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
function setPlayIcon(flag) {
  isPlaying = !!flag;
  playIconImg.src = isPlaying ? "assests/images/pause.svg" : "assests/images/play.svg";
  playPauseBtn.setAttribute("aria-pressed", String(isPlaying));
}
function highlightList(index) {
  document.querySelectorAll(".song-row").forEach(li => li.classList.remove("active"));
  const el = document.querySelector(`li.song-row[data-index="${index}"]`);
  if (el) el.classList.add("active");
}

// ====== Load / Play with transition ======
function loadAndPlay(index, autoplay = true) {
  currentIndex = index;
  const song = songs[currentIndex];
  // small UI fade for feel
  const playlists = document.querySelector(".spotify-playlists");
  if (playlists) {
    playlists.classList.add("fade");
    setTimeout(() => playlists.classList.remove("fade"), 380);
  }

  audio.src = song.file;
  songInfoEl.textContent = song.title;
  highlightList(currentIndex);
  saveStateDebounced();

  if (autoplay) {
    audio.play().then(() => setPlayIcon(true)).catch(() => setPlayIcon(false));
  } else {
    setPlayIcon(false);
  }
}

function playPause() {
  if (!audio.src) {
    loadAndPlay(currentIndex);
    return;
  }
  if (audio.paused) {
    audio.play();
    setPlayIcon(true);
  } else {
    audio.pause();
    setPlayIcon(false);
  }
}
function nextSong() {
  currentIndex = (currentIndex + 1) % songs.length;
  loadAndPlay(currentIndex);
}
function prevSong() {
  currentIndex = (currentIndex - 1 + songs.length) % songs.length;
  loadAndPlay(currentIndex);
}

// ====== Events ======
// Click list or play button
songListEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".playBtn");
  const row = e.target.closest("li.song-row");
  if (btn) {
    const idx = parseInt(btn.dataset.index, 10);
    loadAndPlay(idx);
  } else if (row) {
    const idx = parseInt(row.dataset.index, 10);
    // if clicked active row -> toggle play/pause
    if (idx === currentIndex && !audio.paused) {
      audio.pause();
      setPlayIcon(false);
    } else {
      loadAndPlay(idx);
    }
  }
});

playPauseBtn.addEventListener("click", playPause);
nextBtn.addEventListener("click", nextSong);
prevBtn.addEventListener("click", prevSong);

// Update time + seekbar
audio.addEventListener("timeupdate", () => {
  if (!isNaN(audio.duration)) {
    const progress = (audio.currentTime / audio.duration) * 100;
    seekBar.value = progress;
    seekBar.style.background = `linear-gradient(to right, #1fdf64 ${progress}%, #333 ${progress}%)`;
    songTimeEl.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
  } else {
    songTimeEl.textContent = `${formatTime(audio.currentTime)} / 00:00`;
  }

  // save occasionally (every 5s)
  if (!saveTimer) {
    saveTimer = setTimeout(() => {
      saveState();
      saveTimer = null;
    }, 5000);
  }
});

// Seek
seekBar.addEventListener("input", () => {
  if (!isNaN(audio.duration)) {
    const seekTime = (seekBar.value / 100) * audio.duration;
    audio.currentTime = seekTime;
    seekBar.style.background = `linear-gradient(to right, #1fdf64 ${seekBar.value}%, #333 ${seekBar.value}%)`;
  }
});

// ended -> next
audio.addEventListener("ended", nextSong);

// ====== Sidebar toggles (existing) ======
if (menuToggle) {
  menuToggle.addEventListener("click", () => {
    sidebar.classList.add("active");
    document.body.classList.add("menu-open");
    overlay.classList.add("show");
  });
}
if (menuClose) {
  menuClose.addEventListener("click", () => {
    sidebar.classList.remove("active");
    document.body.classList.remove("menu-open");
    overlay.classList.remove("show");
  });
}
if (overlay) {
  overlay.addEventListener("click", () => {
    sidebar.classList.remove("active");
    document.body.classList.remove("menu-open");
    overlay.classList.remove("show");
  });
}

// ====== Volume and mute/unmute ======
// Initial volume from slider
audio.volume = parseFloat(volumeSlider.value || 0.8);

// Muted / unmuted SVGs (white fill)
const unmutedSVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="white">
  <path d="M3 10v4h4l5 5V5l-5 5H3z"/>
  <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v8.06c1.48-.74 2.5-2.26 2.5-4.03z"/>
</svg>`;
const mutedSVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="white">
  <path d="M3 10v4h4l5 5V5l-5 5H3z"/>
  <line x1="22" y1="2" x2="2" y2="22" stroke="white" stroke-width="2" stroke-linecap="round"/>
</svg>`;

// Keep the volume icon as clickable (some HTML already uses the same #volumeIcon)
function updateVolumeIcon() {
  if (!volumeIcon) return;
  if (audio.volume === 0) volumeIcon.innerHTML = mutedSVG;
  else volumeIcon.innerHTML = unmutedSVG;
}
updateVolumeIcon();

volumeSlider.addEventListener("input", () => {
  audio.volume = parseFloat(volumeSlider.value);
  if (audio.volume === 0) {
    volumeIcon.innerHTML = mutedSVG;
  } else {
    volumeIcon.innerHTML = unmutedSVG;
  }
  saveStateDebounced();
});

// Toggle mute/unmute when icon clicked
if (volumeIcon) {
  volumeIcon.style.cursor = "pointer";
  volumeIcon.addEventListener("click", () => {
    if (audio.volume > 0) {
      audio.dataset.prevVolume = String(audio.volume);
      audio.volume = 0;
      volumeSlider.value = 0;
      volumeIcon.innerHTML = mutedSVG;
    } else {
      const prev = parseFloat(audio.dataset.prevVolume || 0.8);
      audio.volume = prev;
      volumeSlider.value = prev;
      volumeIcon.innerHTML = unmutedSVG;
    }
    saveStateDebounced();
  });
}

// ====== Save/Load state (localStorage) ======
function saveState() {
  try {
    const payload = {
      currentIndex,
      currentTime: audio.currentTime || 0,
      volume: audio.volume || 0.8,
      isPlaying,
      theme: document.documentElement.classList.contains("light") ? "light" : "dark"
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (e) { /* ignore */ }
}
function saveStateDebounced() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveState();
    saveTimer = null;
  }, 600);
}
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const obj = JSON.parse(raw);
    if (typeof obj.currentIndex === "number") currentIndex = obj.currentIndex;
    if (typeof obj.theme === "string" && obj.theme === "light") {
      document.documentElement.classList.add("light");
      if (themeToggle) themeToggle.textContent = "☀️";
    }
    // set volume first
    if (typeof obj.volume === "number") {
      audio.volume = obj.volume;
      volumeSlider.value = obj.volume;
      updateVolumeIcon();
    }
    // load file but don't autoplay unless previous was playing
    if (songs[currentIndex]) {
      audio.src = songs[currentIndex].file;
      songInfoEl.textContent = songs[currentIndex].title;
      highlightList(currentIndex);
      if (typeof obj.currentTime === "number" && obj.currentTime > 0) {
        // try to restore after metadata loaded
        audio.addEventListener("loadedmetadata", function restoreTime() {
          audio.currentTime = Math.min(obj.currentTime, audio.duration || obj.currentTime);
          audio.removeEventListener("loadedmetadata", restoreTime);
        });
      }
      if (obj.isPlaying) {
        audio.play().then(() => setPlayIcon(true)).catch(() => setPlayIcon(false));
      } else {
        setPlayIcon(false);
      }
    }
  } catch (e) { /* ignore */ }
}
window.addEventListener("beforeunload", saveState);

// ====== Theme toggle ======
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const root = document.documentElement;
    if (root.classList.contains("light")) {
      root.classList.remove("light");
      themeToggle.textContent = "🌙";
    } else {
      root.classList.add("light");
      themeToggle.textContent = "☀️";
    }
    saveStateDebounced();
  });
}

// keyboard shortcuts (space play/pause, left prev, right next)
window.addEventListener("keydown", (e) => {
  const tag = document.activeElement && document.activeElement.tagName.toLowerCase();
  if (tag === "input" || tag === "textarea") return; // ignore typing
  if (e.code === "Space") { e.preventDefault(); playPause(); }
  if (e.key === "ArrowLeft") prevSong();
  if (e.key === "ArrowRight") nextSong();
});

// ====== Initialization ======
(function init() {
  renderList();
  // If state exists, load it; else init defaults
  loadState();
  // If nothing loaded, set defaults
  if (!audio.src) {
    songTimeEl.textContent = "00:00 / 00:00";
    songInfoEl.textContent = "Select a song to play";
    seekBar.value = 0;
    seekBar.style.background = `linear-gradient(to right, #1fdf64 0%, #333 0%)`;
  }
  // ensure highlight matches index
  highlightList(currentIndex);
})();
function updateActiveSong() {
  const items = document.querySelectorAll(".songItem");
  items.forEach((item, index) => {
    if (index === currentSongIndex) {
      item.classList.add("active-song");
    } else {
      item.classList.remove("active-song");
    }
  });
}

// ✅ Call this whenever song changes
loadSong(currentSongIndex);
updateActiveSong();
// Save current song + time
audio.addEventListener("timeupdate", () => {
  localStorage.setItem("currentSongIndex", currentSongIndex);
  localStorage.setItem("currentTime", audio.currentTime);
});

// Restore on reload
window.addEventListener("load", () => {
  const savedIndex = localStorage.getItem("currentSongIndex");
  const savedTime = localStorage.getItem("currentTime");

  if (savedIndex !== null) {
    currentSongIndex = parseInt(savedIndex);
    loadSong(currentSongIndex);
    if (savedTime) {
      audio.currentTime = savedTime;
    }
  }
});
