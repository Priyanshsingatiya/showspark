(() => {
  'use strict';

  // --- 1. Configuration, Cities & Cinema Geometry ---
  const STORAGE_KEY = 'showspark_live_india_v1';
  const CACHE_KEY = 'showspark_live_api_cache_v1';
  const LEGACY_KEYS = ['partiful_live_india_v2', 'partiful_live_api_cache_v1'];
  const CACHE_TTL_MS = 15 * 60 * 1000; // 15 min free cache

  const CITIES = {
    Bengaluru: { lat: 12.9716, lon: 77.5946, venues: ['PVR ICON IMAX · Forum Mall', 'INOX Megaplex · Garuda', 'Ranga Shankara Dome', 'Gilly’s Live Arena'] },
    Mumbai: { lat: 19.0760, lon: 72.8777, venues: ['Jio World Garden · BKC', 'PVR Maison · Bandra', 'Habitat Comedy Club', 'NCPA Tata Theatre'] },
    Kolkata: { lat: 22.5726, lon: 88.3639, venues: ['Nazrul Mancha Dome', 'INOX South City IMAX', 'Quest Mall Multiplex', 'Science City Auditorium'] },
    Delhi: { lat: 28.6139, lon: 77.2090, venues: ['Siri Fort Auditorium', 'PVR Director’s Cut · Ambience', 'DLF CyberHub Amphitheatre', 'Kamani Stage'] },
    Hyderabad: { lat: 17.3850, lon: 78.4867, venues: ['AMB Cinemas · Laser 4K', 'Prasads Large Screen', 'Shilpakala Vedika', 'Hitex Open Arena'] }
  };
  const CITY_NAMES = Object.keys(CITIES);

  const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K', 'L', 'M'];
  const COLS = 16; // Left: 1-3 | Aisle | Center: 4-13 | Aisle | Right: 14-16
  const SEGMENT_BOUNDS = [[1, 3], [4, 13], [14, 16]];
  const BESTSELLER_ROWS = new Set(['F', 'G', 'H', 'J', 'K']);
  const ACCESSIBLE_SEATS = new Set(['A3', 'A4', 'A13', 'A14']);

  const FRIENDS = ['Aarav', 'Meera', 'Rohan', 'Ananya', 'Kabir', 'Dev', 'Priya', 'Vikram', 'Zoya', 'Ishaan'];
  const SHOWTIME_SETS = [
    ['06:05 PM', '10:00 PM', '11:45 PM'],
    ['05:30 PM', '08:30 PM', '10:45 PM'],
    ['06:05 PM', '09:15 PM']
  ];

  const rowMeta = (row) => {
    if (row === 'L' || row === 'M') return { tier: 'Recliner', price: 650 };
    if (['E', 'F', 'G', 'H', 'J', 'K'].includes(row)) return { tier: 'Prime', price: 380 };
    return { tier: 'Classic', price: 220 };
  };

  const makeSvgPoster = (title, subtitle, c1, c2, emoji) =>
    'data:image/svg+xml;utf8,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">` +
      `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>` +
      `<rect width="400" height="500" fill="#0b0f19"/>` +
      `<circle cx="300" cy="100" r="145" fill="url(#g)" opacity="0.38"/>` +
      `<circle cx="80" cy="400" r="150" fill="url(#g)" opacity="0.28"/>` +
      `<text x="200" y="220" text-anchor="middle" font-size="82">${emoji}</text>` +
      `<text x="200" y="330" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-weight="800" font-size="27">${title}</text>` +
      `<text x="200" y="366" text-anchor="middle" fill="#cbd5e1" font-family="system-ui,sans-serif" font-weight="600" font-size="13">${subtitle}</text>` +
      `</svg>`
    );

  // Built-in offline fallback catalog
  const FALLBACK_EVENTS = [
    {
      id: 'fb-ramayana',
      title: 'Ramayana: Part I (IMAX 3D)',
      genres: ['Action', 'Epic'],
      category: 'IMAX Cinema',
      rating: 9.2,
      summary: 'Epic big-screen theatrical experience in Dolby Atmos and IMAX Laser 3D.',
      cities: ['Bengaluru', 'Mumbai', 'Delhi', 'Hyderabad', 'Kolkata'],
      panIndia: true,
      venue: 'PVR ICON IMAX · Forum Mall',
      going: 184,
      friends: 'Aarav + 6 friends',
      showtimes: ['06:05 PM', '10:00 PM', '11:45 PM'],
      defaultPoster: makeSvgPoster('RAMAYANA', 'IMAX 3D · DOLBY ATMOS', '#f59e0b', '#dc2626', '🏹'),
      seedSold: { '06:05 PM': ['G7', 'G8', 'H8', 'H9', 'F1', 'F2', 'M7'], '10:00 PM': ['H7', 'H8', 'J8', 'J9'] }
    },
    {
      id: 'fb-arijit',
      title: 'Arijit Singh Live in Concert',
      genres: ['Music', 'Live'],
      category: 'Music Arena',
      rating: 9.5,
      summary: 'An unforgettable acoustic & orchestral stadium night celebrating timeless hits.',
      cities: ['Mumbai', 'Kolkata', 'Delhi', 'Bengaluru'],
      panIndia: true,
      venue: 'Jio World Garden · BKC',
      going: 642,
      friends: 'Meera + 11 friends',
      showtimes: ['06:05 PM', '08:30 PM'],
      defaultPoster: makeSvgPoster('ARIJIT LIVE', 'INDIA ARENA TOUR', '#6366f1', '#ec4899', '🎤'),
      seedSold: { '06:05 PM': ['F7', 'F8', 'F9', 'G6', 'G10', 'M5', 'M6'], '08:30 PM': ['K7', 'K8'] }
    },
    {
      id: 'fb-kalki',
      title: 'Kalki 2898 AD: Horizon Cut',
      genres: ['Sci-Fi', 'Action'],
      category: 'Sci-Fi Premiere',
      rating: 8.8,
      summary: 'Extended director laser cut with futuristic soundscape and post-screening Q&A.',
      cities: ['Hyderabad', 'Bengaluru', 'Mumbai', 'Kolkata'],
      panIndia: true,
      venue: 'AMB Cinemas · Laser 4K',
      going: 319,
      friends: 'Rohan + 4 friends',
      showtimes: ['06:05 PM', '10:00 PM'],
      defaultPoster: makeSvgPoster('KALKI 2898', 'DIRECTOR LASER CUT', '#06b6d4', '#6366f1', '🚀'),
      seedSold: { '06:05 PM': ['H6', 'H7', 'J7', 'J8', 'D2'], '10:00 PM': ['G8', 'G9'] }
    },
    {
      id: 'fb-standup',
      title: 'Midnight Crowdwork & Chai',
      genres: ['Comedy', 'Live'],
      category: 'Standup Comedy',
      rating: 8.4,
      summary: 'Unscripted late-night crowdwork showcase featuring India’s sharpest comics.',
      cities: ['Bengaluru', 'Mumbai', 'Delhi'],
      panIndia: false,
      venue: 'Habitat Comedy Club',
      going: 92,
      friends: 'Kabir + 3 friends',
      showtimes: ['07:30 PM', '10:00 PM'],
      defaultPoster: makeSvgPoster('CROWDWORK', 'LATE NIGHT COMEDY', '#a855f7', '#f43f5e', '🎙️'),
      seedSold: { '07:30 PM': ['C7', 'C8', 'G9'], '10:00 PM': ['F6', 'F7'] }
    },
    {
      id: 'fb-indie',
      title: 'Howrah Twilight Indie Fest',
      genres: ['Music', 'Drama'],
      category: 'Indie Music',
      rating: 8.6,
      summary: 'Sunset rooftop sets with regional indie bands, vinyl stalls, and light art.',
      cities: ['Kolkata', 'Hyderabad', 'Bengaluru'],
      panIndia: false,
      venue: 'Nazrul Mancha Dome',
      going: 147,
      friends: 'Ananya + 5 friends',
      showtimes: ['06:05 PM', '09:15 PM'],
      defaultPoster: makeSvgPoster('TWILIGHT FEST', 'INDIE COLLECTIVE', '#10b981', '#3b82f6', '🎸'),
      seedSold: { '06:05 PM': ['F8', 'F9', 'H10'], '09:15 PM': ['J6', 'J7'] }
    },
    {
      id: 'fb-synth',
      title: 'Qutub Synth & Projections',
      genres: ['Sci-Fi', 'Music'],
      category: 'AV Experience',
      rating: 8.9,
      summary: '360-degree projection mapping fused with ambient electronic live performance.',
      cities: ['Delhi', 'Hyderabad', 'Kolkata', 'Mumbai'],
      panIndia: false,
      venue: 'Siri Fort Auditorium',
      going: 215,
      friends: 'Dev + 7 friends',
      showtimes: ['06:05 PM', '10:00 PM'],
      defaultPoster: makeSvgPoster('SYNTH DOME', '360° AUDIO VISUAL', '#ec4899', '#8b5cf6', '🎧'),
      seedSold: { '06:05 PM': ['G7', 'G8', 'K6'], '10:00 PM': ['H8', 'H9'] }
    }
  ];

  // --- 2. Persistent State & Helpers ---
  const createDefaultState = () => ({
    city: 'Bengaluru',
    genre: 'All',
    search: '',
    apiSource: 'tvmaze', // 'tvmaze' | 'tmdb' | 'offline'
    tmdbKey: '',
    soldMap: {},
    posters: {},
    notes: {},
    passes: []
  });

  const loadState = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...createDefaultState(), ...JSON.parse(raw) } : createDefaultState();
    } catch {
      return createDefaultState();
    }
  };

  let appState = loadState();
  let catalogEvents = [...FALLBACK_EVENTS];
  let isLoadingCatalog = false;
  let searchTimer = null;
  let editingPosterEventId = null;

  const modalState = {
    event: null,
    showtime: '',
    partySize: 2,
    autoBestseller: true,
    selected: []
  };

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const stripHtml = (html) => String(html ?? '').replace(/<[^>]*>/g, '').trim();
  const seatId = (rIdx, col) => `${ROWS[rIdx]}${col}`;
  const segmentOf = (col) => (col <= 3 ? 0 : col <= 13 ? 1 : 2);

  // Deterministic integer hash so API items always get stable venues/sold seats/QR codes
  const hashStr = (str) => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  };

  const saveState = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch {
      showToast('Storage limit reached (try a smaller poster image).', 'warn');
    }
  };

  const getCache = (key) => {
    try {
      const all = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
      const entry = all[key];
      if (entry && Date.now() - entry.ts < CACHE_TTL_MS) return entry.data;
    } catch { /* ignore */ }
    return null;
  };

  const setCache = (key, data) => {
    try {
      const all = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
      all[key] = { ts: Date.now(), data };
      localStorage.setItem(CACHE_KEY, JSON.stringify(all));
    } catch { /* ignore */ }
  };

  const announce = (msg) => {
    const el = $('ariaStatus');
    el.textContent = '';
    requestAnimationFrame(() => { el.textContent = msg; });
  };

  const showToast = (msg, tone = 'info') => {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.dataset.tone = tone;
    toast.textContent = msg;
    $('toastContainer').appendChild(toast);
    setTimeout(() => {
      toast.classList.add('is-leaving');
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  };

  // --- 3. Free Real-Data API Layer (TVmaze + Open-Meteo + Optional TMDB) ---
  const mapShowToEvent = (show, idx, sourceLabel) => {
    const h = hashStr(`${sourceLabel}-${show.id || show.title}-${idx}`);
    const genres = (show.genres && show.genres.length ? show.genres : ['Drama']).slice(0, 2);
    const assignedCities = CITY_NAMES.filter((_, ci) => ((h + ci) % 5) < 4);
    if (!assignedCities.includes(CITY_NAMES[h % CITY_NAMES.length])) assignedCities.push(CITY_NAMES[h % CITY_NAMES.length]);

    const showtimes = SHOWTIME_SETS[h % SHOWTIME_SETS.length];
    const seedSold = {};
    showtimes.forEach((st, si) => {
      const c = 6 + ((h + si * 2) % 5);
      seedSold[st] = [`G${c}`, `G${c + 1}`, `H${c}`, `F${1 + (h % 2)}`];
    });

    const fallbackArt = makeSvgPoster(
      show.title.toUpperCase().slice(0, 14),
      genres.join(' · ').toUpperCase(),
      '#6366f1',
      '#ec4899',
      '🎬'
    );

    return {
      id: `${sourceLabel}-${show.id ?? idx}`,
      title: show.title,
      genres,
      category: genres[0] || 'Screening',
      rating: show.rating ? Number(show.rating.toFixed(1)) : Number((7.2 + (h % 20) / 10).toFixed(1)),
      summary: stripHtml(show.summary).slice(0, 190) || 'Live community screening with smart squad seating.',
      cities: assignedCities.length ? assignedCities : CITY_NAMES,
      panIndia: idx % 3 === 0 || h % 4 === 0,
      venue: CITIES[appState.city].venues[h % 4],
      going: 65 + (h % 420),
      friends: `${FRIENDS[h % FRIENDS.length]} + ${2 + (h % 9)} friends`,
      showtimes,
      defaultPoster: show.poster || fallbackArt,
      seedSold,
      apiBadge: sourceLabel === 'tmdb' ? 'TMDB' : sourceLabel === 'tvmaze' ? 'TVmaze' : 'Offline'
    };
  };

  const fetchTvmazeCatalog = async (query = '') => {
    const trimmed = query.trim();
    const cacheKey = `tvmaze|${trimmed || 'top'}`;
    const cached = getCache(cacheKey);
    if (cached) return cached;

    const url = trimmed
      ? `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(trimmed)}`
      : 'https://api.tvmaze.com/shows?page=0';

    const res = await fetch(url);
    if (!res.ok) throw new Error(`TVmaze HTTP ${res.status}`);
    const json = await res.json();
    const rawList = trimmed ? json.map((item) => item.show) : json;

    const events = rawList
      .filter((s) => s && s.name && s.image?.medium)
      .sort((a, b) => (b.rating?.average || 0) - (a.rating?.average || 0))
      .slice(0, 16)
      .map((s, idx) => mapShowToEvent({
        id: s.id,
        title: s.name,
        genres: s.genres,
        rating: s.rating?.average,
        summary: s.summary,
        poster: s.image?.original || s.image?.medium
      }, idx, 'tvmaze'));

    setCache(cacheKey, events);
    return events;
  };

  const fetchTmdbCatalog = async (query = '') => {
    const key = appState.tmdbKey.trim();
    if (!key) throw new Error('Missing TMDB API key');

    const trimmed = query.trim();
    const cacheKey = `tmdb|${trimmed || 'now_playing'}`;
    const cached = getCache(cacheKey);
    if (cached) return cached;

    const url = trimmed
      ? `https://api.themoviedb.org/3/search/movie?api_key=${encodeURIComponent(key)}&region=IN&query=${encodeURIComponent(trimmed)}`
      : `https://api.themoviedb.org/3/movie/now_playing?api_key=${encodeURIComponent(key)}&region=IN&page=1`;

    const res = await fetch(url);
    if (!res.ok) throw new Error(`TMDB HTTP ${res.status}`);
    const json = await res.json();
    const GENRE_MAP = { 28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 18: 'Drama', 14: 'Fantasy', 27: 'Horror', 10402: 'Music', 878: 'Sci-Fi', 53: 'Thriller' };

    const events = (json.results || []).slice(0, 16).map((m, idx) => mapShowToEvent({
      id: m.id,
      title: m.title,
      genres: (m.genre_ids || []).map((id) => GENRE_MAP[id]).filter(Boolean),
      rating: m.vote_average,
      summary: m.overview,
      poster: m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : ''
    }, idx, 'tmdb'));

    setCache(cacheKey, events);
    return events;
  };

  const setApiStatus = (source, text) => {
    const pill = $('apiStatusPill');
    pill.dataset.source = source;
    $('apiStatusText').textContent = text;
  };

  const loadCatalog = async (query = '', forceRefresh = false) => {
    if (forceRefresh) {
      localStorage.removeItem(CACHE_KEY);
    }

    isLoadingCatalog = true;
    renderEvents();

    if (appState.apiSource === 'offline') {
      catalogEvents = [...FALLBACK_EVENTS];
      isLoadingCatalog = false;
      setApiStatus('offline', `Offline Mode · ${catalogEvents.length} curated Indian events`);
      renderGenres();
      renderEvents();
      return;
    }

    try {
      if (appState.apiSource === 'tmdb') {
        const list = await fetchTmdbCatalog(query);
        catalogEvents = list.length ? list : [...FALLBACK_EVENTS];
        setApiStatus('tmdb', `Live API: TMDB India · ${catalogEvents.length} movies`);
      } else {
        const list = await fetchTvmazeCatalog(query);
        catalogEvents = list.length ? list : [];
        setApiStatus('tvmaze', query.trim()
          ? `Live Search: TVmaze ("${query.trim()}") · ${catalogEvents.length} results`
          : `Live API: TVmaze + Open-Meteo · ${catalogEvents.length} shows ($0/mo)`);
      }
    } catch (err) {
      console.warn('API fetch failed, using fallback:', err);
      catalogEvents = [...FALLBACK_EVENTS];
      setApiStatus('offline', `Fallback active (${err.message}) · ${catalogEvents.length} cached events`);
      showToast('Live API unreachable — showing built-in catalog.', 'warn');
    } finally {
      isLoadingCatalog = false;
      renderGenres();
      renderEvents();
    }
  };

  // Free live Open-Meteo weather for the selected Indian city
  const WEATHER_CODES = {
    0: ['☀️', 'Clear sky'], 1: ['🌤', 'Mostly clear'], 2: ['⛅', 'Partly cloudy'], 3: ['☁️', 'Overcast'],
    45: ['🌫', 'Misty'], 51: ['🌦', 'Light drizzle'], 61: ['🌧', 'Light rain'], 63: ['🌧', 'Moderate rain'],
    80: ['🌦', 'Passing showers'], 95: ['⛈', 'Thunderstorm']
  };

  const fetchCityWeather = async (city) => {
    const chip = $('weatherChip');
    const coords = CITIES[city];
    if (!coords) return;

    const cacheKey = `weather|${city}`;
    let w = getCache(cacheKey);

    try {
      if (!w) {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,weather_code`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Weather error');
        const json = await res.json();
        w = { temp: Math.round(json.current.temperature_2m), code: json.current.weather_code };
        setCache(cacheKey, w);
      }
      const [icon, label] = WEATHER_CODES[w.code] || ['🌡', 'Pleasant'];
      const tip = w.code >= 61 ? 'Best night for an indoor IMAX!' : 'Great evening for live events';
      chip.innerHTML = `<span aria-hidden="true">${icon}</span><span class="weather-temp">${w.temp}°C</span><span>${esc(city)} · ${esc(label)} — ${tip}</span>`;
    } catch {
      chip.innerHTML = `<span aria-hidden="true">🌤</span><span>Live weather unavailable for ${esc(city)}</span>`;
    }
  };

  // --- 4. Seat Map & Smart Anti-Orphan Scoring ---
  const getSoldSet = (event, showtime) => {
    const key = `${event.id}|${showtime}`;
    if (!appState.soldMap[key]) {
      appState.soldMap[key] = [...(event.seedSold?.[showtime] || [])];
    }
    return new Set(appState.soldMap[key]);
  };

  const addSoldSeats = (event, showtime, seats) => {
    const key = `${event.id}|${showtime}`;
    const set = getSoldSet(event, showtime);
    seats.forEach((s) => set.add(s));
    appState.soldMap[key] = [...set];
    saveState();
  };

  const scoreCandidate = (rIdx, startCol, size, soldSet, preferBestseller, anchor) => {
    const row = ROWS[rIdx];
    const [segMin, segMax] = SEGMENT_BOUNDS[segmentOf(startCol)];
    const endCol = startCol + size - 1;
    if (endCol > segMax) return -Infinity;

    for (let c = startCol; c <= endCol; c++) {
      if (soldSet.has(seatId(rIdx, c))) return -Infinity;
    }

    // Anti-orphan penalty: avoid leaving an isolated 1-seat gap next to aisle or sold seat
    let orphanPenalty = 0;
    const leftGapFree = startCol - 1 >= segMin && !soldSet.has(seatId(rIdx, startCol - 1));
    const leftLeftBlocked = startCol - 2 < segMin || soldSet.has(seatId(rIdx, startCol - 2));
    if (leftGapFree && leftLeftBlocked) orphanPenalty += 35;

    const rightGapFree = endCol + 1 <= segMax && !soldSet.has(seatId(rIdx, endCol + 1));
    const rightRightBlocked = endCol + 2 > segMax || soldSet.has(seatId(rIdx, endCol + 2));
    if (rightGapFree && rightRightBlocked) orphanPenalty += 35;

    const centerCol = startCol + (size - 1) / 2;
    const colDist = Math.abs(centerCol - 8.5);
    const rowDist = Math.abs(rIdx - 6.5);
    const bestsellerBonus = preferBestseller && BESTSELLER_ROWS.has(row) && segmentOf(startCol) === 1 ? 40 : 0;
    const centerBlockBonus = segmentOf(startCol) === 1 ? 25 : 0;
    const anchorBonus = anchor ? -Math.abs(rIdx - anchor.rIdx) * 18 - Math.abs(centerCol - anchor.col) * 8 : 0;

    return 100 + bestsellerBonus + centerBlockBonus + anchorBonus - colDist * 5 - rowDist * 3 - orphanPenalty;
  };

  const findBestBlock = (event, showtime, size, preferBestseller, anchor = null) => {
    const soldSet = getSoldSet(event, showtime);
    let best = { score: -Infinity, seats: [] };

    for (let rIdx = 0; rIdx < ROWS.length; rIdx++) {
      for (let col = 1; col <= COLS; col++) {
        const sc = scoreCandidate(rIdx, col, size, soldSet, preferBestseller, anchor);
        if (sc > best.score) {
          best = { score: sc, seats: Array.from({ length: size }, (_, i) => seatId(rIdx, col + i)) };
        }
      }
    }
    return best.seats;
  };

  // --- 5. Rendering: Cities, Genres & Cards ---
  const renderCities = () => {
    $('cityTabs').innerHTML = CITY_NAMES.map((city) => `
      <button type="button" class="city-pill" data-city="${city}" aria-pressed="${appState.city === city}">
        ${city}
      </button>
    `).join('');
  };

  const renderGenres = () => {
    const genreSet = new Set(['All']);
    catalogEvents.forEach((ev) => (ev.genres || []).forEach((g) => genreSet.add(g)));
    const genres = [...genreSet].slice(0, 8);
    if (!genreSet.has(appState.genre)) appState.genre = 'All';

    $('genreTabs').innerHTML = genres.map((g) => `
      <button type="button" class="category-chip" data-genre="${esc(g)}" aria-pressed="${appState.genre === g}">
        ${esc(g)}
      </button>
    `).join('');
  };

  const skeletonGridHTML = (count) =>
    Array.from({ length: count }, () => `
      <div class="skeleton-card" aria-hidden="true">
        <div class="skeleton-poster"></div>
        <div class="skeleton-lines">
          <div class="skeleton-line"></div>
          <div class="skeleton-line"></div>
        </div>
      </div>
    `).join('');

  const cardHTML = (ev, showCities = false) => {
    const poster = appState.posters[ev.id] || ev.defaultPoster;
    const localVenue = ev.apiBadge ? CITIES[appState.city].venues[hashStr(ev.id) % 4] : ev.venue;

    return `
      <article class="event-card">
        <div class="poster-frame">
          <div class="poster-skeleton"></div>
          <img class="poster-img" src="${esc(poster)}" alt="${esc(ev.title)} poster" loading="lazy"
            data-fallback="${ev.defaultPoster}"
            onload="this.previousElementSibling.style.display='none'; this.classList.add('is-loaded')"
            onerror="if(this.src!==this.dataset.fallback){this.src=this.dataset.fallback} this.previousElementSibling.style.display='none'; this.classList.add('is-loaded')" />
          <div class="poster-overlay-top">
            <span class="glass-badge">${esc(ev.category)}</span>
            <button type="button" class="glass-badge" data-edit-poster="${esc(ev.id)}" title="Customize poster URL or upload">
              🖼 Poster
            </button>
          </div>
          <div class="poster-overlay-bottom">
            <span class="going-pill">${ev.going} going</span>
            <span class="rating-badge">★ ${ev.rating}</span>
          </div>
        </div>

        <button type="button" class="card-body" data-open-event="${esc(ev.id)}">
          <div>
            <h3 class="card-title">${esc(ev.title)}</h3>
            <p class="card-venue">${esc(localVenue)}${showCities ? ` · ${ev.cities.slice(0, 2).join(', ')} + more` : ''}</p>
          </div>
          <div class="card-footer">
            <span class="price-tag">From ₹220</span>
            <span class="cta-chip">Pick Seats</span>
          </div>
        </button>
      </article>
    `;
  };

  const renderEvents = () => {
    $('cityEventsHeading').textContent = `Trending in ${appState.city}`;
    $('passesCount').textContent = appState.passes.length;

    if (isLoadingCatalog) {
      $('cityCount').textContent = 'Fetching live API…';
      $('eventsGrid').innerHTML = skeletonGridHTML(4);
      $('panIndiaGrid').innerHTML = skeletonGridHTML(3);
      return;
    }

    const q = appState.search.trim().toLowerCase();
    const matchesFilters = (ev) =>
      (appState.genre === 'All' || (ev.genres || []).includes(appState.genre)) &&
      (!q || ev.title.toLowerCase().includes(q) || (ev.genres || []).some((g) => g.toLowerCase().includes(q)));

    // When live API search returns hits, show them directly even if city filter differs
    const cityList = catalogEvents.filter((ev) => (q ? true : ev.cities.includes(appState.city)) && matchesFilters(ev));
    const panList = catalogEvents.filter((ev) => ev.panIndia && matchesFilters(ev));

    $('cityCount').textContent = `${cityList.length} live experience${cityList.length === 1 ? '' : 's'}`;
    $('eventsGrid').innerHTML = cityList.length
      ? cityList.map((ev) => cardHTML(ev)).join('')
      : `<div class="empty-state"><strong>No events found</strong><span>Try another keyword, genre chip, or click Refresh Live Data.</span></div>`;

    $('panIndiaGrid').innerHTML = panList.length
      ? panList.map((ev) => cardHTML(ev, true)).join('')
      : `<div class="empty-state"><span>No Pan-India highlights match your current filter.</span></div>`;
  };

  // --- 6. Rendering: Seat Map & Modal ---
  const renderShowtimes = () => {
    $('showtimePills').innerHTML = modalState.event.showtimes.map((st) => `
      <button type="button" class="showtime-pill" data-showtime="${st}" aria-pressed="${st === modalState.showtime}">
        ${st}
      </button>
    `).join('');
  };

  const renderSeatGrid = (focusSeatId = null) => {
    const soldSet = getSoldSet(modalState.event, modalState.showtime);
    const selectedSet = new Set(modalState.selected);

    $('seatGrid').innerHTML = ROWS.map((row, rIdx) => {
      const { tier, price } = rowMeta(row);
      const showHeader = rIdx === 0 || rowMeta(ROWS[rIdx - 1]).tier !== tier;
      const tierHeader = showHeader
        ? `<div class="tier-header" data-tier="${tier.toLowerCase()}"><span>${tier}</span><span>₹${price}</span></div>`
        : '';

      const cells = [];
      for (let col = 1; col <= COLS; col++) {
        if (col === 4 || col === 14) cells.push('<div class="aisle-gap" aria-hidden="true"></div>');
        const id = `${row}${col}`;
        const isSold = soldSet.has(id);
        const isSelected = selectedSet.has(id);
        const isBest = !isSold && !isSelected && BESTSELLER_ROWS.has(row) && segmentOf(col) === 1;
        const isAcc = ACCESSIBLE_SEATS.has(id);
        const state = isSold ? 'sold' : isSelected ? 'selected' : isBest ? 'bestseller' : 'available';

        cells.push(`
          <button type="button" class="seat-btn"
            data-seat="${id}" data-r="${rIdx}" data-c="${col}" data-state="${state}"
            aria-disabled="${isSold}" aria-pressed="${isSelected}"
            aria-label="Seat ${id}, ${tier} ₹${price}, ${state}${isAcc ? ', Wheelchair accessible' : ''}">
            ${isAcc && !isSelected ? '♿' : col}
          </button>
        `);
      }

      return `${tierHeader}
        <div class="seat-row" role="row">
          <span class="row-label">${row}</span>
          ${cells.join('')}
          <span class="row-label">${row}</span>
        </div>`;
    }).join('');

    updateCheckoutSummary();
    if (focusSeatId) {
      const btn = $('seatGrid').querySelector(`[data-seat="${focusSeatId}"]`);
      if (btn) btn.focus();
    }
  };

  const updateCheckoutSummary = () => {
    const seats = modalState.selected;
    const total = seats.reduce((sum, id) => sum + rowMeta(id[0]).price, 0);
    $('selectedSummary').textContent = seats.length
      ? `${seats.length} seat${seats.length > 1 ? 's' : ''}: ${seats.join(', ')}`
      : 'No seats selected';
    $('selectedTotal').textContent = `₹${total.toLocaleString('en-IN')}`;
    $('confirmBookingBtn').disabled = seats.length === 0;
  };

  const runAutoSelect = (anchor = null, reason = '', focusFirst = false) => {
    const picked = findBestBlock(modalState.event, modalState.showtime, modalState.partySize, modalState.autoBestseller, anchor);
    modalState.selected = picked;
    const target = anchor ? seatId(anchor.rIdx, anchor.col) : (focusFirst ? picked[0] : null);
    renderSeatGrid(target);
    if (picked.length) {
      announce(`${reason ? reason + ' ' : ''}Selected ${picked.length} contiguous seats: ${picked.join(', ')}.`);
    } else {
      announce('No contiguous block available in a single aisle segment.');
      showToast(`Could not fit ${modalState.partySize} contiguous seats in one section.`, 'warn');
    }
  };

  const openModal = (el) => el.classList.add('is-open');
  const closeModal = (el) => el.classList.remove('is-open');

  const openBookingModal = (eventId) => {
    const ev = catalogEvents.find((e) => e.id === eventId);
    if (!ev) return;

    modalState.event = ev;
    modalState.showtime = ev.showtimes[0];
    modalState.partySize = Number($('partySizeSelect').value);
    modalState.autoBestseller = $('autoBestsellerToggle').checked;

    const localVenue = ev.apiBadge ? CITIES[appState.city].venues[hashStr(ev.id) % 4] : ev.venue;
    $('modalCategory').textContent = ev.category;
    $('modalRating').textContent = `★ ${ev.rating}`;
    $('modalVenue').textContent = `${localVenue} · ${appState.city}`;
    $('modalTitle').textContent = ev.title;
    $('modalSummary').textContent = ev.summary;
    $('guestNoteInput').value = appState.notes[ev.id] || '';

    renderShowtimes();
    openModal($('bookingModal'));
    runAutoSelect(null, 'Opened seat map.', true);
  };

  // --- 7. Digital Ticket Pass with Deterministic 5x5 QR ---
  const qrHTML = (id) => {
    const seed = hashStr(id);
    const cells = Array.from({ length: 25 }, (_, i) => {
      const on = ((seed >> (i % 24)) ^ (i * 7)) & 1;
      const corner = i === 0 || i === 4 || i === 20;
      return `<span class="qr-cell ${on || corner ? 'is-on' : ''}"></span>`;
    }).join('');
    return `<div class="qr-box"><div class="qr-grid" aria-hidden="true">${cells}</div><span>QR PASS</span></div>`;
  };

  const renderPassCard = (pass) => `
    <div class="pass-card">
      <div class="pass-top">
        <div>
          <span class="pass-status">Confirmed Pass</span>
          <h4 class="font-display">${esc(pass.title)}</h4>
          <p class="card-venue">${esc(pass.venue)} · ${esc(pass.city)}</p>
        </div>
        ${qrHTML(pass.id)}
      </div>
      <div class="pass-meta-grid">
        <div><span>Showtime</span><strong>${esc(pass.showtime)}</strong></div>
        <div><span>Verification ID</span><strong class="pass-id">${esc(pass.id)}</strong></div>
        <div><span>Seats (${pass.seats.length})</span><strong class="pass-seats">${esc(pass.seats.join(', '))}</strong></div>
        <div><span>Total Paid</span><strong>₹${pass.total.toLocaleString('en-IN')}</strong></div>
      </div>
      ${pass.note ? `<div class="pass-note">💬 Squad Note: ${esc(pass.note)}</div>` : ''}
    </div>
  `;

  const openPassModal = (singlePass = null) => {
    $('passModalTitle').textContent = singlePass ? 'Digital Ticket Pass' : `My Passes (${appState.passes.length})`;
    const list = singlePass ? [singlePass] : appState.passes;
    $('passModalBody').innerHTML = list.length
      ? list.map(renderPassCard).join('')
      : `<div class="empty-state"><strong>No passes yet</strong><span>Pick any live show or movie to book your seats!</span></div>`;
    openModal($('passModal'));
  };

  // --- 8. Event Wiring ---
  $('cityTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-city]');
    if (!btn) return;
    appState.city = btn.dataset.city;
    saveState();
    renderCities();
    renderEvents();
    fetchCityWeather(appState.city);
  });

  $('genreTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-genre]');
    if (!btn) return;
    appState.genre = btn.dataset.genre;
    renderGenres();
    renderEvents();
  });

  // Debounced live API search
  $('searchInput').addEventListener('input', (e) => {
    appState.search = e.target.value;
    renderEvents();
    if (appState.apiSource === 'offline') return;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => loadCatalog(appState.search), 450);
  });

  $('refreshApiBtn').addEventListener('click', () => {
    loadCatalog(appState.search, true);
    fetchCityWeather(appState.city);
    showToast('Refreshing live API data…', 'info');
  });

  document.addEventListener('click', (e) => {
    const openBtn = e.target.closest('[data-open-event]');
    if (openBtn) return openBookingModal(openBtn.dataset.openEvent);

    const posterBtn = e.target.closest('[data-edit-poster]');
    if (posterBtn) {
      editingPosterEventId = posterBtn.dataset.editPoster;
      $('posterUrlInput').value = appState.posters[editingPosterEventId] || '';
      $('posterFileInput').value = '';
      openModal($('posterModal'));
    }
  });

  // Poster modal events
  $('closePosterModalBtn').addEventListener('click', () => closeModal($('posterModal')));
  $('posterFileInput').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { $('posterUrlInput').value = reader.result; };
    reader.readAsDataURL(file);
  });
  $('savePosterBtn').addEventListener('click', () => {
    const url = $('posterUrlInput').value.trim();
    if (editingPosterEventId && url) {
      appState.posters[editingPosterEventId] = url;
      saveState();
      renderEvents();
      showToast('Custom poster saved!', 'success');
    }
    closeModal($('posterModal'));
  });
  $('clearPosterBtn').addEventListener('click', () => {
    if (editingPosterEventId) {
      delete appState.posters[editingPosterEventId];
      saveState();
      renderEvents();
    }
    closeModal($('posterModal'));
  });

  // Live API settings modal
  const syncTmdbInputVisibility = () => {
    const selected = document.querySelector('input[name="apiSource"]:checked')?.value;
    $('tmdbKeyWrap').style.display = selected === 'tmdb' ? 'flex' : 'none';
  };

  $('apiSettingsBtn').addEventListener('click', () => {
    const radio = document.querySelector(`input[name="apiSource"][value="${appState.apiSource}"]`);
    if (radio) radio.checked = true;
    $('tmdbKeyInput').value = appState.tmdbKey;
    syncTmdbInputVisibility();
    openModal($('apiModal'));
  });
  document.querySelectorAll('input[name="apiSource"]').forEach((r) => r.addEventListener('change', syncTmdbInputVisibility));
  $('closeApiModalBtn').addEventListener('click', () => closeModal($('apiModal')));
  $('clearCacheBtn').addEventListener('click', () => {
    localStorage.removeItem(CACHE_KEY);
    showToast('API cache cleared.', 'info');
  });
  $('saveApiBtn').addEventListener('click', () => {
    const src = document.querySelector('input[name="apiSource"]:checked')?.value || 'tvmaze';
    appState.apiSource = src;
    appState.tmdbKey = $('tmdbKeyInput').value.trim();
    saveState();
    closeModal($('apiModal'));
    loadCatalog(appState.search, true);
  });

  // Booking modal controls
  $('closeModalBtn').addEventListener('click', () => {
    closeModal($('bookingModal'));
    modalState.event = null;
  });
  $('showtimePills').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-showtime]');
    if (!btn) return;
    modalState.showtime = btn.dataset.showtime;
    renderShowtimes();
    runAutoSelect(null, `Switched to ${modalState.showtime}.`);
  });
  $('partySizeSelect').addEventListener('change', (e) => {
    modalState.partySize = Number(e.target.value);
    runAutoSelect(null, `Party size ${modalState.partySize}.`);
  });
  $('autoBestsellerToggle').addEventListener('change', (e) => {
    modalState.autoBestseller = e.target.checked;
    runAutoSelect(null, modalState.autoBestseller ? 'Bestseller priority on.' : 'Bestseller priority off.');
  });
  $('guestNoteInput').addEventListener('input', (e) => {
    if (!modalState.event) return;
    appState.notes[modalState.event.id] = e.target.value;
    saveState();
  });

  // Click a seat to anchor a contiguous block (or toggle single seat)
  $('seatGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-seat]');
    if (!btn) return;
    const id = btn.dataset.seat;
    if (btn.getAttribute('aria-disabled') === 'true') {
      announce(`Seat ${id} is already sold.`);
      return;
    }
    const anchor = { rIdx: Number(btn.dataset.r), col: Number(btn.dataset.c) };
    if (modalState.partySize === 1) {
      modalState.selected = modalState.selected.includes(id) ? [] : [id];
      renderSeatGrid(id);
      announce(`Seat ${id} ${modalState.selected.length ? 'selected' : 'deselected'}.`);
      return;
    }

    const soldSet = getSoldSet(modalState.event, modalState.showtime);
    const [segMin, segMax] = SEGMENT_BOUNDS[segmentOf(anchor.col)];
    const startCol = Math.min(anchor.col, segMax - modalState.partySize + 1);
    const sc = startCol >= segMin ? scoreCandidate(anchor.rIdx, startCol, modalState.partySize, soldSet, false, anchor) : -Infinity;
    if (sc > -Infinity) {
      modalState.selected = Array.from({ length: modalState.partySize }, (_, i) => seatId(anchor.rIdx, startCol + i));
      renderSeatGrid(id);
      announce(`Selected ${modalState.selected.join(', ')}.`);
    } else {
      runAutoSelect(anchor, `Adjusted near ${id}.`);
    }
  });

  // Keyboard navigation (Arrow keys + 1–6 shortcuts + Escape)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      ['posterModal', 'apiModal', 'passModal', 'bookingModal'].forEach((id) => closeModal($(id)));
      modalState.event = null;
      return;
    }

    if (!$('bookingModal').classList.contains('is-open')) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (/^[1-6]$/.test(e.key)) {
      e.preventDefault();
      modalState.partySize = Number(e.key);
      $('partySizeSelect').value = e.key;
      runAutoSelect(null, `Shortcut ${e.key} seats.`);
      return;
    }

    const seatBtn = document.activeElement?.closest?.('[data-seat]');
    if (!seatBtn) return;
    const deltas = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    const d = deltas[e.key];
    if (!d) return;

    e.preventDefault();
    const r = Math.max(0, Math.min(ROWS.length - 1, Number(seatBtn.dataset.r) + d[0]));
    const c = Math.max(1, Math.min(COLS, Number(seatBtn.dataset.c) + d[1]));
    const next = $('seatGrid').querySelector(`[data-r="${r}"][data-c="${c}"]`);
    if (next) next.focus();
  });

  // Simulate Concurrent Booking
  $('simConcurrentBtn').addEventListener('click', () => {
    if (!modalState.event) return;
    const soldSet = getSoldSet(modalState.event, modalState.showtime);
    const target = modalState.selected.find((s) => !soldSet.has(s)) ||
      (!soldSet.has('M4') ? 'M4' : findBestBlock(modalState.event, modalState.showtime, 1, true)[0]);
    if (!target) return showToast('All seats are currently sold!', 'warn');
    addSoldSeats(modalState.event, modalState.showtime, [target]);
    showToast(`Seat ${target} was just taken—re-optimizing!`, 'warn');
    runAutoSelect(null, `Seat ${target} was just taken. Re-optimized.`);
  });

  // Confirm Booking & Issue Pass
  $('confirmBookingBtn').addEventListener('click', () => {
    if (!modalState.event || !modalState.selected.length) return;
    const ev = modalState.event;
    const seats = [...modalState.selected];
    const total = seats.reduce((sum, id) => sum + rowMeta(id[0]).price, 0);
    const note = $('guestNoteInput').value.trim();
    const localVenue = ev.apiBadge ? CITIES[appState.city].venues[hashStr(ev.id) % 4] : ev.venue;

    addSoldSeats(ev, modalState.showtime, seats);
    const pass = {
      id: `SS-${Math.floor(1000 + Math.random() * 9000)}-IN`,
      eventId: ev.id,
      title: ev.title,
      city: appState.city,
      venue: localVenue,
      showtime: modalState.showtime,
      seats,
      total,
      note,
      createdAt: new Date().toISOString()
    };
    appState.passes.unshift(pass);
    saveState();
    renderEvents();
    closeModal($('bookingModal'));
    modalState.event = null;
    openPassModal(pass);
    showToast(`Pass ${pass.id} confirmed for ${seats.join(', ')}!`, 'success');
  });

  // Pass Modal & Reset Demo
  $('myPassesBtn').addEventListener('click', () => openPassModal(null));
  $('printPassBtn').addEventListener('click', () => window.print());
  $('closePassModalBtn').addEventListener('click', () => closeModal($('passModal')));
  $('resetDemoBtn').addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(CACHE_KEY);
    appState = createDefaultState();
    saveState();
    $('searchInput').value = '';
    renderCities();
    fetchCityWeather(appState.city);
    loadCatalog('', true);
    showToast('App reset to fresh state.', 'info');
  });

  // Click backdrop to dismiss modals
  ['bookingModal', 'posterModal', 'apiModal', 'passModal'].forEach((id) => {
    $(id).addEventListener('click', (e) => {
      if (e.target === $(id)) {
        closeModal($(id));
        if (id === 'bookingModal') modalState.event = null;
      }
    });
  });

  // Boot
  LEGACY_KEYS.forEach((k) => { try { localStorage.removeItem(k); } catch { /* ignore */ } });
  renderCities();
  renderGenres();
  fetchCityWeather(appState.city);
  loadCatalog();
})();
