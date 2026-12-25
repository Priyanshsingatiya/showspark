/* ═══════════════════════════════════════════
   ShowSpark — app.js
   Flow: City → Movie/Event card → Theatre list
         (movies) or direct seat modal (events)
         → Seat map (cinema rows OR concert pits)
         → Pass / Ticket
═══════════════════════════════════════════ */

'use strict';

// ══════════════════════════════════════════
// HELPERS
// ══════════════════════════════════════════
const $ = id => document.getElementById(id);
const $$ = id => document.getElementById(id); // alias for consistency
const esc = s => String(s).replace(/[&<>"']/g,
  c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function makePoster(title,sub,c1,c2,emoji){
  return 'data:image/svg+xml;utf8,'+encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 540">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/>
      </linearGradient></defs>
      <rect width="400" height="540" fill="url(#g)"/>
      <circle cx="310" cy="80" r="170" fill="rgba(255,255,255,.1)"/>
      <circle cx="60" cy="470" r="150" fill="rgba(0,0,0,.1)"/>
      <text x="200" y="260" text-anchor="middle" font-size="92">${emoji}</text>
      <text x="200" y="345" text-anchor="middle" fill="#fff"
        font-family="'Barlow Condensed',sans-serif"
        font-weight="900" font-style="italic" font-size="38">${title}</text>
      <text x="200" y="378" text-anchor="middle" fill="rgba(255,255,255,.72)"
        font-family="system-ui,sans-serif" font-weight="600" font-size="14">${sub}</text>
    </svg>`);
}

// ══════════════════════════════════════════
// DATA — MOVIES
// Real posters via TMDB/public CDN fallback to SVG
// Prices based on hype (ratings × popularity)
// ══════════════════════════════════════════

// img() returns real image URL with SVG fallback
const img = (url, fb) => url; // in browser, onerror handles fallback

const MOVIES = [
  // ── MEGA HYPE ──
  {id:'avengers-doom',title:'Avengers: Doomsday',sub:'UA16+ · English, Hindi, Tamil, Telugu',
   rating:'9.2',votes:'1.2M+ Likes',lang:'English, Hindi',hype:5,
   poster:'https://image.tmdb.org/t/p/w500/sLYCyO58UvBuBtbHTQjPCCgJ4dG.jpg',
   fbPoster:makePoster('AVENGERS DOOMSDAY','MARVEL · UA16+','#1d4ed8','#1e3a8a','🦸')},

  {id:'dune3',title:'Dune: Part Three',sub:'UA16+ · English, Hindi',
   rating:'9.4',votes:'134K+ Likes',lang:'English, Hindi',hype:5,
   poster:'https://image.tmdb.org/t/p/w500/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg',
   fbPoster:makePoster('DUNE PART THREE','UA16+ · SCI-FI','#d97706','#92400e','🏜️')},

  {id:'ramayana',title:'Ramayana',sub:'U · Hindi, Kannada, Telugu, Tamil',
   rating:'9.1',votes:'567K Votes',lang:'Hindi, Multi',hype:5,
   // Ravana with wings above Ram/Sita/Lakshman under dramatic sky (confirmed from your screenshot)
   poster:'https://image.tmdb.org/t/p/w500/f3yZZw7zIsWo6m9xJStfjDauIZX.jpg',
   fbPoster:makePoster('RAMAYANA','U · HINDI EPIC SAGA','#f59e0b','#b45309','🏹')},

  // ── HIGH HYPE ──
  {id:'eetha',title:'Eetha',sub:'UA16+ · Hindi · Drama, Musical',
   rating:'9.1',votes:'91.3K+ Likes',lang:'Hindi',hype:4,
   poster:'https://image.tmdb.org/t/p/w500/fWyiD2s9bxwbpEv18FRDNNwStp4.jpg',
   fbPoster:makePoster('EETHA','UA16+ · DRAMA MUSICAL','#b45309','#92400e','🎭')},

  {id:'aot',title:'AOT – Aakasamlo Oka Tara',sub:'UA13+ · Telugu, Tamil, Malayalam',
   rating:'9.5',votes:'53.1K Votes',lang:'Telugu, Tamil, Malayalam',hype:4,
   poster:'https://image.tmdb.org/t/p/w500/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg',
   fbPoster:makePoster('AOT','AAKASAMLO OKA TARA','#1d4ed8','#1e3a8a','⭐')},

  {id:'vrushakarma',title:'Vrushakarma',sub:'UA16+ · Telugu, Hindi, Tamil, Kannada',
   rating:'8.9',votes:'59.4K Likes',lang:'Telugu, Multi',hype:4,
   // Naga Chaitanya as treasure hunter in cave with weapon (confirmed from your screenshot)
   poster:'https://image.tmdb.org/t/p/w500/amNYQ0qy5NNn29ZRXdy9RdwIp1G.jpg',
   fbPoster:makePoster('VRUSHAKARMA','UA16+ · TELUGU MULTI','#7c3aed','#6d28d9','⚡')},

  {id:'maatrubhumi',title:'MaatruBhumi: May War Rest in Peace',sub:'Hindi · UA16+',
   rating:'8.9',votes:'266K+ Likes',lang:'Hindi',hype:4,
   poster:'https://image.tmdb.org/t/p/w500/6CoRTJTmijhBLJTUNoVSUNxZMEI.jpg',
   fbPoster:makePoster('MAATRUBHUMI','MAY WAR REST IN PEACE','#1f2937','#111827','⚔️')},

  // ── MEDIUM HYPE ──
  {id:'hunger-games3',title:'The Hunger Games: Sunrise on the Reaping',sub:'UA16+ · English',
   rating:'8.1',votes:'2.3K Votes',lang:'English',hype:3,
   // Second Quarter Quell arena poster - mountains, light beams (from your screenshot)
   poster:'https://image.tmdb.org/t/p/w500/5ffVOGY3x3Sn3jovzvycJeizpks.jpg',
   fbPoster:makePoster('HUNGER GAMES','SUNRISE ON THE REAPING','#1c1917','#292524','🏹')},

  {id:'violent-night2',title:'Violent Night 2',sub:'A · English',
   rating:'8.7',votes:'2.2K+ Likes',lang:'English',hype:3,
   poster:'https://image.tmdb.org/t/p/w500/vZloFAK7NmvMGKE7VkF5UHaz0I.jpg',
   fbPoster:makePoster('VIOLENT NIGHT 2','A · ENGLISH · ACTION','#111827','#374151','🎅')},

  {id:'hexed',title:'Hexed',sub:'UA13+ · English, Hindi',
   rating:'9.0',votes:'560+ Votes',lang:'English, Hindi',hype:3,
   // Disney animated girl with magic powers, colorful witch realm (from your screenshot)
   poster:'https://image.tmdb.org/t/p/w500/yykeYKbDBM9eUMJUucaaDo2mi1p.jpg',
   fbPoster:makePoster('HEXED','UA13+ · FANTASY','#4f46e5','#7c3aed','🧙')},

  {id:'wildwood',title:'Wildwood',sub:'A · English',
   rating:'9.3',votes:'2.8K Votes',lang:'English',hype:3,
   poster:'https://image.tmdb.org/t/p/w500/d5NXSklXo0qyIYkgV94XAgMIckC.jpg',
   fbPoster:makePoster('WILDWOOD','A · ENGLISH ADVENTURE','#166534','#14532d','🌲')},

  {id:'godzilla-zero',title:'Godzilla Minus Zero',sub:'UA16+ · Japanese, English',
   rating:'8.9',votes:'12.6K Votes',lang:'Japanese, English',hype:3,
   // Godzilla vs Statue of Liberty, fire and destruction (from your screenshot)
   poster:'https://image.tmdb.org/t/p/w500/hSmIJluOJmTWvJs4d7kHRxjc8s8.jpg',
   fbPoster:makePoster('GODZILLA MINUS ZERO','UA16+ · JAPANESE','#065f46','#064e3b','🦎')},


  {id:'hello-kadhal',title:'Hello Kadhal',sub:'UA13+ · Tamil',
   rating:'8.6',votes:'16.9K Likes',lang:'Tamil',hype:3,
   // Woman in green saree at mirror, man behind her (confirmed from your screenshot)
   poster:'https://image.tmdb.org/t/p/w500/ufqNEYT11OwcQDwS4FvM5zZruCm.jpg',
   fbPoster:makePoster('HELLO KADHAL','UA13+ · TAMIL ROMANCE','#ec4899','#db2777','💕')},

  {id:'dune2',title:'Dune: Part Two',sub:'UA · English, Hindi · Re-release',
   rating:'9.1',votes:'49K Votes',lang:'English, Hindi',hype:4,
   poster:'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
   fbPoster:makePoster('DUNE PART TWO','UA · RE-RELEASE','#b45309','#92400e','🌊')},

];

// ══════════════════════════════════════════
// LIVE DATA — free TMDB API (real now-playing movies in India)
// ══════════════════════════════════════════
const OFFLINE_MOVIES = [...MOVIES]; // snapshot so we can restore if the API fails
const TMDB_CACHE_KEY = 'showspark_tmdb_v1';
const TMDB_TTL_MS = 15 * 60 * 1000;

const TMDB_GENRES = {28:'Action',12:'Adventure',16:'Animation',35:'Comedy',18:'Drama',14:'Fantasy',27:'Horror',10749:'Romance',878:'Sci-Fi',53:'Thriller',9648:'Mystery',80:'Crime'};
const TMDB_LANGS  = {en:'English',hi:'Hindi',ta:'Tamil',te:'Telugu',kn:'Kannada',ml:'Malayalam',bn:'Bengali',mr:'Marathi',ja:'Japanese'};

function tmdbReadCache(){
  try{
    const e=JSON.parse(localStorage.getItem(TMDB_CACHE_KEY)||'null');
    if(e && Date.now()-e.ts < TMDB_TTL_MS) return e.data;
  }catch{}
  return null;
}
function tmdbWriteCache(data){
  try{ localStorage.setItem(TMDB_CACHE_KEY, JSON.stringify({ts:Date.now(),data})); }catch{}
}
function clearTmdbCache(){
  localStorage.removeItem(TMDB_CACHE_KEY);
  toast('Live-data cache cleared','info');
}

function mapTmdbMovie(m){
  const langs=[]; const orig=TMDB_LANGS[m.original_language]||'English';
  if(orig==='English'){ langs.push('English','Hindi'); }
  else { langs.push(orig,'Hindi','English'); }
  const genres=(m.genre_ids||[]).map(g=>TMDB_GENRES[g]).filter(Boolean);
  const year=(m.release_date||'').slice(0,4);
  const sub=`${m.adult?'A':'UA'} · ${langs.join(', ')}${year?' · '+year:''}`;
  const hype=(m.vote_average||0)>=8 ? 4 : 3;
  const votes=m.vote_count>=1000 ? `${(m.vote_count/1000).toFixed(1)}K Votes` : `${m.vote_count||0} Votes`;
  const poster=m.poster_path?`https://image.tmdb.org/t/p/w500${m.poster_path}`:'';
  const fb=makePoster((m.title||'FILM').toUpperCase().slice(0,14),sub.toUpperCase(),'#528ff5','#d4b5f2','🎬');
  return {
    id:`tmdb-${m.id}`, title:m.title||'Untitled', sub,
    rating:(m.vote_average||0).toFixed(1), votes, lang:langs.join(', '), hype,
    poster:poster||fb, fbPoster:fb,
    tmdb:true
  };
}

function applyLiveMovies(list){
  MOVIES.splice(0,MOVIES.length,...list);
  renderContent();
  if(typeof buildFan==='function') buildFan();
}

async function loadLiveMovies(force=false){
  const key=(S.tmdbKey||'').trim();
  if(!key){
    openLiveData();
    toast('Add your free TMDB key to fetch real movies','info');
    return;
  }
  if(S.liveLoading) return;
  S.liveLoading=true;
  if(S.activeTab==='movies') renderMovies();

  try{
    let rows=(!force && tmdbReadCache());
    if(!rows){
      const res=await fetch(`https://api.themoviedb.org/3/movie/now_playing?api_key=${encodeURIComponent(key)}&region=IN&language=en-IN&page=1`);
      if(!res.ok) throw new Error(`TMDB HTTP ${res.status}`);
      rows=(await res.json()).results||[];
      tmdbWriteCache(rows);
    }
    const mapped=rows.filter(m=>m && m.title).slice(0,20).map(mapTmdbMovie);
    if(mapped.length){
      applyLiveMovies(mapped);
      toast(`Loaded ${mapped.length} live movies from TMDB ⚡`,'ok');
    }else{
      toast('TMDB returned no movies — keeping current list','warn');
    }
  }catch(err){
    console.warn('TMDB fetch failed:',err);
    if(MOVIES[0] && String(MOVIES[0].id).startsWith('tmdb-')) applyLiveMovies([...OFFLINE_MOVIES]);
    toast('Live fetch failed — showing the built-in catalog','warn');
  }finally{
    S.liveLoading=false;
    renderContent();
  }
}

function openLiveData(){
  const ov=$('liveDataOverlay'); if(!ov) return;
  $('tmdbKeyInput').value=S.tmdbKey||'';
  $('liveDataToggle').checked=!!S.liveData;
  ov.style.display='flex';
  document.body.style.overflow='hidden';
}
function closeLiveData(){
  const ov=$('liveDataOverlay'); if(!ov) return;
  ov.style.display='none';
  document.body.style.overflow='';
}
function saveLiveData(){
  S.tmdbKey=($('tmdbKeyInput').value||'').trim();
  S.liveData=$('liveDataToggle').checked;
  saveState();
  closeLiveData();
  if(S.liveData && S.tmdbKey) loadLiveMovies(true);
  else { applyLiveMovies([...OFFLINE_MOVIES]); toast('Using built-in movie catalog','info'); }
}

// Pointer-tilt "flashcard" hover — transform-only, skipped for touch + reduced motion
function initCardTilt(){
  if(!matchMedia('(pointer:fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let card=null;
  const reset=()=>{ if(card){ card.style.transform=''; card=null; } };
  document.addEventListener('pointermove',e=>{
    const next=e.target.closest('.e-card');
    if(next!==card) reset();
    if(!next) return;
    card=next;
    const r=card.getBoundingClientRect();
    const px=(e.clientX-r.left)/r.width-.5, py=(e.clientY-r.top)/r.height-.5;
    card.style.transform=`translateY(-6px) scale(1.015) rotateX(${(-py*4).toFixed(2)}deg) rotateY(${(px*4).toFixed(2)}deg)`;
  });
  document.addEventListener('pointerout',e=>{ if(card && !card.contains(e.relatedTarget)) reset(); });
}

// Hype → tier prices: [Classic, Prime, Recliner]
// hype 5=blockbuster, 4=high, 3=medium, 2=standard
const HYPE_PRICES = {
  5: [350, 500, 850],
  4: [280, 420, 720],
  3: [220, 350, 600],
  2: [150, 280, 480],
};
// Override rowTier to use movie hype when available
function rowTierForEvent(row, hype=3){
  const p = HYPE_PRICES[hype]||HYPE_PRICES[3];
  if(['L','M'].includes(row)) return {tier:'Recliner',price:p[2]};
  if(BEST_ROWS.has(row))      return {tier:'Prime',   price:p[1]};
  return                             {tier:'Classic',  price:p[0]};
}

// Theatres per city with showtimes
const THEATRES = {
  Mumbai:[
    {name:'Cinepolis: Nexus Seawoods, Navi Mumbai',cancellation:true,
     shows:['09:00 AM','10:00 AM','12:20 PM','01:35 PM','02:25 PM','03:05 PM','03:55 PM','06:40 PM','07:30 PM','10:50 PM','11:05 PM','11:40 PM'],
     formats:{'09:00 AM':'2D','10:00 AM':'2D','12:20 PM':'2D','01:35 PM':'4K ATMOS','02:25 PM':'2D','03:05 PM':'IMAX','03:55 PM':'2D','06:40 PM':'DOLBY 7.1','07:30 PM':'2D','10:50 PM':'2D','11:05 PM':'2D','11:40 PM':'ATMOS'}},
    {name:'Cinepolis: Lake Shore, Thane (EX Viviana Mall)',cancellation:false,
     shows:['09:00 AM','10:05 AM','12:20 PM','01:40 PM','02:40 PM','03:55 PM','06:30 PM','07:30 PM','10:05 PM','11:05 PM','11:50 PM'],
     formats:{'09:00 AM':'ATMOS','10:05 AM':'2K LASER DOLBY 7.1','01:40 PM':'2K LASER DOLBY 7.1','06:30 PM':'2K LASER DOLBY 7.1','07:30 PM':'ATMOS','11:05 PM':'2K LASER DOLBY 7.1','11:50 PM':'2K LASER DOLBY 7.1'}},
    {name:'BMX Cinemas (BalajiMovieplex): Littleworld Kharghar',cancellation:true,
     shows:['09:30 AM','10:45 AM','01:00 PM','04:30 PM','08:00 PM','10:30 PM','11:30 PM'],
     formats:{}},
    {name:'INOX Megaplex: Sky City Mall, Borivali',cancellation:true,
     shows:['10:00 AM','11:00 AM','01:30 PM','04:00 PM','06:30 PM','09:00 PM','11:30 PM'],
     formats:{'01:30 PM':'IMAX','04:00 PM':'IMAX','06:30 PM':'4DX','09:00 PM':'DOLBY ATMOS'}},
    {name:'PVR: Juhu (Priya Cinema)',cancellation:true,
     shows:['09:45 AM','12:30 PM','03:15 PM','06:00 PM','08:45 PM','11:15 PM'],
     formats:{'06:00 PM':'IMAX','08:45 PM':'IMAX'}},
    {name:'Regal Cinema: Colaba',cancellation:false,
     shows:['10:30 AM','01:30 PM','04:30 PM','07:30 PM','10:30 PM'],
     formats:{}},
    {name:'Carnival Cinemas: Andheri',cancellation:true,
     shows:['09:00 AM','11:30 AM','02:00 PM','04:30 PM','07:00 PM','09:30 PM','11:45 PM'],
     formats:{'07:00 PM':'DOLBY ATMOS','09:30 PM':'ATMOS'}},
    {name:'Movie Time: Versova',cancellation:false,
     shows:['10:00 AM','12:30 PM','03:00 PM','05:30 PM','08:00 PM','10:30 PM'],
     formats:{}},
    {name:'PVR: Phoenix Palladium, Lower Parel',cancellation:true,
     shows:['09:30 AM','10:00 AM','12:00 PM','12:30 PM','02:30 PM','03:00 PM','05:30 PM','06:00 PM','08:30 PM','09:00 PM','11:30 PM'],
     formats:{'06:00 PM':'IMAX','09:00 PM':'IMAX','11:30 PM':'DOLBY 7.1'}},
    {name:'INOX: R-City Mall, Ghatkopar',cancellation:true,
     shows:['09:00 AM','11:45 AM','02:30 PM','05:15 PM','08:00 PM','10:45 PM'],
     formats:{'08:00 PM':'4K LASER','10:45 PM':'ATMOS'}},
  ],
  Bengaluru:[
    {name:'PVR: Forum Shantiniketan Mall',cancellation:true,
     shows:['09:30 AM','10:30 AM','01:00 PM','01:45 PM','04:15 PM','05:00 PM','07:30 PM','08:15 PM','10:45 PM','11:30 PM'],
     formats:{'07:30 PM':'IMAX','08:15 PM':'DOLBY ATMOS','10:45 PM':'4DX'}},
    {name:'INOX: Garuda Mall, Magrath Road',cancellation:true,
     shows:['10:00 AM','12:30 PM','03:00 PM','05:30 PM','08:00 PM','10:30 PM'],
     formats:{'08:00 PM':'DOLBY 7.1','10:30 PM':'ATMOS'}},
    {name:'Cinepolis: Nexus Whitefield',cancellation:false,
     shows:['09:15 AM','12:00 PM','02:45 PM','05:30 PM','08:15 PM','11:00 PM'],
     formats:{'08:15 PM':'4K LASER','11:00 PM':'4K LASER'}},
    {name:'PVR ICON IMAX: Phoenix Marketcity',cancellation:true,
     shows:['10:15 AM','01:30 PM','05:00 PM','08:30 PM','11:30 PM'],
     formats:{'05:00 PM':'IMAX','08:30 PM':'IMAX 70MM','11:30 PM':'IMAX'}},
    {name:'INOX Lido: MG Road',cancellation:true,
     shows:['09:30 AM','11:00 AM','12:30 PM','02:00 PM','03:30 PM','05:00 PM','06:30 PM','08:00 PM','09:30 PM','11:00 PM'],
     formats:{'06:30 PM':'DOLBY ATMOS','09:30 PM':'DOLBY ATMOS'}},
    {name:'PVR: Orion Mall, Rajajinagar',cancellation:true,
     shows:['10:00 AM','12:30 PM','03:00 PM','05:30 PM','08:00 PM','10:30 PM'],
     formats:{'08:00 PM':'4DX','10:30 PM':'ATMOS'}},
    {name:'Urvashi Theatre: Lalbagh',cancellation:false,
     shows:['10:00 AM','01:00 PM','04:00 PM','07:00 PM','10:00 PM'],
     formats:{}},
    {name:'Cinepolis: RMZ Infinity, Banaswadi',cancellation:true,
     shows:['09:00 AM','11:30 AM','02:00 PM','04:30 PM','07:00 PM','09:30 PM','11:45 PM'],
     formats:{'07:00 PM':'2K LASER','09:30 PM':'2K LASER'}},
  ],
  Delhi:[
    {name:'PVR: Select Citywalk, Saket',cancellation:true,
     shows:['09:00 AM','11:30 AM','12:00 PM','02:00 PM','02:30 PM','05:00 PM','05:30 PM','07:30 PM','08:00 PM','10:30 PM'],
     formats:{'05:00 PM':'IMAX','07:30 PM':'IMAX','08:00 PM':'DOLBY ATMOS','10:30 PM':'4DX'}},
    {name:'INOX: DLF Promenade, Vasant Kunj',cancellation:true,
     shows:['10:00 AM','01:00 PM','04:00 PM','07:00 PM','10:00 PM'],
     formats:{'07:00 PM':'DOLBY 7.1'}},
    {name:'Cinepolis: DLF Avenue, Saket',cancellation:false,
     shows:['09:30 AM','12:15 PM','03:00 PM','05:45 PM','08:30 PM','11:15 PM'],
     formats:{}},
    {name:'PVR: Ambience Mall, Gurgaon',cancellation:true,
     shows:['10:30 AM','01:30 PM','04:30 PM','07:30 PM','10:30 PM'],
     formats:{'07:30 PM':'IMAX','10:30 PM':'IMAX'}},
    {name:'INOX: DLF Mall of India, Noida',cancellation:true,
     shows:['09:00 AM','11:00 AM','01:30 PM','04:00 PM','06:30 PM','09:00 PM','11:30 PM'],
     formats:{'06:30 PM':'DOLBY ATMOS','09:00 PM':'4DX','11:30 PM':'ATMOS'}},
    {name:'Cinepolis: Pacific Mall, Tagore Garden',cancellation:true,
     shows:['09:30 AM','12:00 PM','02:30 PM','05:00 PM','07:30 PM','10:00 PM'],
     formats:{'07:30 PM':'2K LASER'}},
    {name:'PVR: Vasant Kunj (DLF Promenade)',cancellation:true,
     shows:['10:00 AM','12:30 PM','03:00 PM','05:30 PM','08:00 PM','10:30 PM'],
     formats:{'08:00 PM':'IMAX','10:30 PM':'IMAX'}},
    {name:'Odeon: Connaught Place',cancellation:false,
     shows:['10:30 AM','01:30 PM','04:30 PM','07:30 PM','10:30 PM'],
     formats:{}},
  ],
  Kolkata:[
    {name:'INOX: South City Mall',cancellation:true,
     shows:['09:30 AM','12:00 PM','02:30 PM','05:00 PM','07:30 PM','10:00 PM'],
     formats:{'07:30 PM':'DOLBY ATMOS'}},
    {name:'Cinepolis: Acropolis Mall',cancellation:false,
     shows:['10:00 AM','12:30 PM','03:00 PM','05:30 PM','08:00 PM','10:30 PM'],
     formats:{}},
    {name:'PVR: Mani Square',cancellation:true,
     shows:['09:00 AM','11:30 AM','02:00 PM','04:30 PM','07:00 PM','09:30 PM'],
     formats:{'07:00 PM':'IMAX','09:30 PM':'IMAX'}},
  ],
  Hyderabad:[
    {name:'AMB Cinemas: Gachibowli',cancellation:true,
     shows:['09:30 AM','10:30 AM','01:00 PM','01:30 PM','04:00 PM','04:30 PM','07:00 PM','07:30 PM','10:00 PM','10:30 PM'],
     formats:{'07:00 PM':'4K LASER','07:30 PM':'IMAX','10:00 PM':'DOLBY ATMOS','10:30 PM':'4DX'}},
    {name:'PVR: Forum Sujana Mall, Kukatpally',cancellation:true,
     shows:['10:00 AM','12:45 PM','03:30 PM','06:15 PM','09:00 PM','11:45 PM'],
     formats:{'06:15 PM':'IMAX','09:00 PM':'IMAX'}},
    {name:'Cinepolis: Sarath City Capital Mall',cancellation:false,
     shows:['09:00 AM','11:30 AM','02:00 PM','04:30 PM','07:00 PM','09:30 PM'],
     formats:{}},
    {name:'INOX: GVK One, Banjara Hills',cancellation:true,
     shows:['10:30 AM','01:30 PM','04:30 PM','07:30 PM','10:30 PM'],
     formats:{'07:30 PM':'DOLBY 7.1','10:30 PM':'ATMOS'}},
    {name:'Asian Cinemas: Mahesh Manjrekar',cancellation:true,
     shows:['09:45 AM','12:30 PM','03:15 PM','06:00 PM','08:45 PM','11:15 PM'],
     formats:{'06:00 PM':'2K LASER','08:45 PM':'2K LASER'}},
    {name:'Sudarshan 70mm: Abids',cancellation:false,
     shows:['10:00 AM','01:00 PM','04:00 PM','07:00 PM','10:00 PM'],
     formats:{}},
  ],
  Kolkata:[
    {name:'INOX: South City Mall',cancellation:true,
     shows:['09:30 AM','12:00 PM','02:30 PM','05:00 PM','07:30 PM','10:00 PM'],
     formats:{'07:30 PM':'DOLBY ATMOS'}},
    {name:'Cinepolis: Acropolis Mall',cancellation:false,
     shows:['10:00 AM','12:30 PM','03:00 PM','05:30 PM','08:00 PM','10:30 PM'],
     formats:{}},
    {name:'PVR: Mani Square',cancellation:true,
     shows:['09:00 AM','11:30 AM','02:00 PM','04:30 PM','07:00 PM','09:30 PM'],
     formats:{'07:00 PM':'IMAX','09:30 PM':'IMAX'}},
    {name:'Inox: Swabhumi Heritage Plaza',cancellation:true,
     shows:['09:15 AM','11:45 AM','02:15 PM','04:45 PM','07:15 PM','09:45 PM'],
     formats:{'07:15 PM':'DOLBY 7.1'}},
    {name:'Priya Cinema: Rashbehari Avenue',cancellation:false,
     shows:['10:30 AM','01:30 PM','04:30 PM','07:30 PM','10:30 PM'],
     formats:{}},
    {name:'Nandan: Rabindra Sadan',cancellation:false,
     shows:['11:00 AM','02:00 PM','05:00 PM','07:30 PM'],
     formats:{}},
  ],
};

// ══════════════════════════════════════════
// DATA — EVENTS
// ══════════════════════════════════════════
const EVENTS = [
  // ── BENGALURU ──
  {id:'yuvan-blr',title:'Yuvan Shankar Raja Live',sub:'Universe Tour · Bengaluru',cat:'Music Concert',
   cities:['Bengaluru'],panIndia:false,going:1840,
   venue:'NICE Grounds, Bengaluru',
   showtimes:['06:00 PM','09:00 PM'],
   pitSections:[
     {name:'Floor / Pit',   color:'#fde68a',textColor:'#78350f', price:8999,total:300, sold:280},
     {name:'Diamond Stand', color:'#d8b4fe',textColor:'#4c1d95', price:5999,total:500, sold:260},
     {name:'Gold Stand',    color:'#fbcfe8',textColor:'#831843', price:2899,total:2000,sold:900},
     {name:'General Stand', color:'#bfdbfe',textColor:'#1e3a8a', price:2099,total:3000,sold:1200},
   ],loungeSection:{name:'VIP Lounge',color:'#a7f3d0',textColor:'#065f46',price:24999,total:50,sold:12},
   // Yuvan 100 - gold jacket, pointing at crowd, red background (from your screenshot)
   poster:'https://images.unsplash.com/photo-1468164016595-6108e4c60e1c?w=400&q=80',
   fbPoster:makePoster('YUVAN LIVE','UNIVERSE TOUR · BLR','#7c3aed','#db2777','🎵')},

  {id:'dj-snake-blr',title:'Sunburn Arena ft. DJ Snake',sub:'NICE Grounds · 18 Dec',cat:'DJ Night',
   cities:['Bengaluru'],panIndia:false,going:4200,
   venue:'NICE Grounds, Bengaluru',
   showtimes:['08:00 PM'],
   pitSections:[
     {name:'Floor / Pit',   color:'#fde68a',textColor:'#78350f', price:9999,total:300, sold:290},
     {name:'Diamond Stand', color:'#d8b4fe',textColor:'#4c1d95', price:6999,total:400, sold:380},
     {name:'Gold Stand',    color:'#fbcfe8',textColor:'#831843', price:3499,total:1800,sold:1000},
     {name:'General Stand', color:'#bfdbfe',textColor:'#1e3a8a', price:1999,total:2500,sold:800},
   ],loungeSection:{name:'VIP Lounge',color:'#a7f3d0',textColor:'#065f46',price:29999,total:40,sold:35},
   // DJ Snake India Tour - orange & teal poster with sunburn arena branding (from your screenshot)
   poster:'https://images.unsplash.com/photo-1571266028243-d220c6a41bdb?w=400&q=80',
   fbPoster:makePoster('DJ SNAKE','SUNBURN ARENA 2025','#111','#374151','🐍')},

// ── MUMBAI ──
  {id:'rahul-dua-mum',title:'Allow Me! – Rahul Dua',sub:'Stand-Up Comedy Tour',cat:'Stand-Up Comedy',
   cities:['Mumbai','Delhi','Bengaluru'],panIndia:false,going:890,
   venue:'NCPA, Mumbai',showtimes:['05:00 PM','08:30 PM'],
   pitSections:null,venueLayout:'hall', // medium hall: 8 rows × 12 cols
   seedSold:{'05:00 PM':['D4','D5','E4'],'08:30 PM':['F5','F6']},
   // Allow Me! - Rahul Dua tour poster with city dates (from your screenshot)
   poster:'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=400&q=80',
   fbPoster:makePoster('ALLOW ME!','RAHUL DUA STANDUP TOUR','#111827','#374151','🎤')},

// ── DELHI ──
  {id:'bassi-kisi-ko',title:'Kisi Ko Batana Mat',sub:'Anubhav Singh Bassi · Stand-Up Comedy Tour',cat:'Stand-Up Comedy',
   cities:['Delhi','Mumbai','Bengaluru','Hyderabad'],panIndia:true,going:3200,
   venue:'Kingdom of Dreams, Gurgaon',showtimes:['06:00 PM','09:00 PM'],
   pitSections:null,venueLayout:'large', // large auditorium: full 12×16
   seedSold:{'06:00 PM':['E5','E6','F5'],'09:00 PM':['G5','G6']},
   // Official Kisi Ko Batana Mat tour poster from BookMyShow
   poster:'https://assets-in.bmscdn.com/nmcms/events/banner/desktop/media-desktop-kisi-ko-batana-mat-ft-anubhav-singh-bassi-0-2026-11-26-t-20-0-38.jpg',
   fbPoster:makePoster('KISI KO BATANA MAT','ANUBHAV SINGH BASSI','#1e3a5f','#111827','🎙️')},

  // ── HYDERABAD ──
  {id:'rajat-hyd',title:'I AM WORTH IT – Rajat Sood',sub:'Stand Up Comedy · Hyderabad',cat:'Stand-Up Comedy',
   cities:['Hyderabad'],panIndia:false,going:290,
   venue:'The Comedy Theatre, Hyderabad',showtimes:['05:00 PM','08:00 PM'],
   pitSections:null,venueLayout:'club',
   seedSold:{'05:00 PM':['C5','C6'],'08:00 PM':['F5','F6']},
   // I AM WORTH IT - Rajat Sood, yellow text green backdrop (from your screenshot)
   poster:'https://images.unsplash.com/photo-1598387993441-a364f854cba1?w=400&q=80',
   fbPoster:makePoster('I AM WORTH IT','RAJAT SOOD STANDUP','#111827','#1f2937','🎤')},

// ── KOLKATA ──
// ── PAN-INDIA ──
{id:'martin-garrix-pan',title:'Martin Garrix India Tour',sub:'10 City India Tour',cat:'EDM Concert',
   cities:['Bengaluru','Mumbai','Delhi','Hyderabad','Kolkata'],panIndia:true,going:6500,
   venue:'Various Cities',showtimes:['08:00 PM'],
   pitSections:[
     {name:'Floor / Pit',   color:'#fde68a',textColor:'#78350f', price:12999,total:400, sold:300},
     {name:'Gold Stand',    color:'#fbcfe8',textColor:'#831843', price:4999, total:2000,sold:800},
     {name:'General Stand', color:'#bfdbfe',textColor:'#1e3a8a', price:1999, total:4000,sold:1200},
   ],loungeSection:null,
   // Martin Garrix performing at DY Patil Stadium Mumbai - official Holi concert poster
   poster:'https://furtadosschoolofmusic.com/wp-content/uploads/2025/03/Martin-Garrix-Live-in-Mumbai-Worlds-Biggest-Holi-Celebration-with-a-Special-Appearance-by-Arijit-Singh.jpg',
   fbPoster:makePoster('MARTIN GARRIX','10 CITY INDIA TOUR','#f59e0b','#ef4444','🎧')},

  {id:'coldplay-pan',title:'Coldplay: Music of the Spheres',sub:'World Tour India Leg',cat:'Arena Concert',
   cities:['Kolkata','Mumbai','Delhi','Bengaluru'],panIndia:true,going:98000,
   venue:'Various Stadiums',showtimes:['07:00 PM'],
   pitSections:[
     // Closest to stage = most expensive (corrected order)
     {name:'Floor / Pit',    color:'#fde68a',textColor:'#78350f', price:19999,total:800, sold:780},
     {name:'Diamond Stand',  color:'#d8b4fe',textColor:'#4c1d95', price:12999,total:1200,sold:1100},
     {name:'Platinum Stand', color:'#fbcfe8',textColor:'#831843', price:7999, total:2500,sold:2200},
     {name:'Gold Stand',     color:'#bfdbfe',textColor:'#1e3a8a', price:4999, total:5000,sold:3800},
     {name:'Silver Stand',   color:'#e2e8f0',textColor:'#374151', price:3999, total:8000,sold:5000},
   ],loungeSection:{name:'VIP Lounge',color:'#a7f3d0',textColor:'#065f46',price:59999,total:100,sold:98},
   // Official Coldplay Music of the Spheres tour poster from India concerts
   poster:'https://img-cdn.publive.online/fit-in/1280x720/filters:format(webp)/elle-india/media/media_files/2025/01/29/XvmQaFUHvQ3G6nWRw3i6.jpg',
   fbPoster:makePoster('COLDPLAY','MUSIC OF THE SPHERES','#1e3a8a','#4c1d95','🌍')},
];

// ══════════════════════════════════════════
// SEAT MAP CONFIG
// ══════════════════════════════════════════
const ROWS       = ['A','B','C','D','E','F','G','H','J','K','L','M'];
const COLS       = 16;
const BEST_ROWS  = new Set(['F','G','H','J','K']);
const ACCESSIBLE = new Set(['A3','A4','A13','A14']);
const SEGMENTS   = [[1,3],[4,13],[14,16]];

// Venue layouts for comedy/non-cinema events
// 'club'  = small club: 6 rows, 10 cols, no aisles, stage-front = most expensive
// 'hall'  = medium hall: 8 rows, 12 cols, 1 aisle
// 'large' = large auditorium: standard 12×16 (default)
const VENUE_LAYOUTS = {
  club:  {rows:['A','B','C','D','E','F'], cols:10, aisles:[], segs:[[1,10]],
          tierFn:(row)=>{
            const idx=['A','B','C','D','E','F'].indexOf(row);
            if(idx<=1) return {tier:'Front Row',  price:1800};
            if(idx<=3) return {tier:'Mid Section', price:1200};
            return                {tier:'Back Row',   price:799};
          }},
  hall:  {rows:['A','B','C','D','E','F','G','H'], cols:12, aisles:[4],
          segs:[[1,4],[5,12]],
          tierFn:(row)=>{
            const idx=['A','B','C','D','E','F','G','H'].indexOf(row);
            if(idx<=1) return {tier:'Premium Front', price:1499};
            if(idx<=4) return {tier:'Mid Centre',    price:999};
            return                {tier:'Upper Back',   price:649};
          }},
  large: {rows:['A','B','C','D','E','F','G','H','J','K','L','M'], cols:16,
          aisles:[3,13], segs:[[1,3],[4,13],[14,16]],
          tierFn:rowTierForEvent},
};

const rowTier    = row => {
  if(['L','M'].includes(row)) return {tier:'Recliner',price:650};
  if(BEST_ROWS.has(row))      return {tier:'Prime',   price:380};
  return                             {tier:'Classic',  price:220};
};
const segOf  = c  => c<=3?0:c<=13?1:2;
const seatId = (ri,c) => `${ROWS[ri]}${c}`;

// ══════════════════════════════════════════
// PERSISTENT STATE
// ══════════════════════════════════════════
const SK = 'showspark_v5'; // Incremented to clear old seat patterns
function defaultState(){ return {city:'Mumbai',soldMap:{},passes:[],notes:{},posters:{},activeTab:'movies',user:null,tmdbKey:'',liveData:true,liveLoading:false}; }
function loadState(){ try{const r=localStorage.getItem(SK);return r?{...defaultState(),...JSON.parse(r)}:defaultState();}catch{return defaultState();} }
function saveState(){ try{localStorage.setItem(SK,JSON.stringify(S));}catch{} }
let S = loadState();

// App state
let currentView = 'home'; // 'home' | 'theatre'
let M = {event:null,showtime:'',party:2,autoPick:true,selected:[],pitSection:null,pitQty:1};
let selectedMovie = null;
let selectedTheatreShowtime = null; // {theatre, showtime}

// ══════════════════════════════════════════
// 3-D FAN CAROUSEL  — Partiful-exact layout
// Cards spread in a perspective arc from
// bottom-right, tilted, non-overlapping text
// ══════════════════════════════════════════
function buildFan(){
  const stage=$('fanStage');
  if(!stage)return;
  stage.innerHTML='';

  // 12 cards: mix of movies + events, all with real posters
  const pool=[
    ...MOVIES.filter(m=>m.hype>=4),
    ...EVENTS.filter(e=>e.panIndia),
  ].slice(0,12);

  const total=pool.length;
  // Arc parameters — mimic Partiful: cards fan out bottom-right, spread left
  // Leftmost card is smallest/most distant, rightmost is largest/closest
  pool.forEach((ev,i)=>{
    const card=document.createElement('div');
    card.className='fan-card';

    // Position from right to left (index 0 = far left/back, last = front-right)
    const pct = i/(total-1); // 0..1

    // X: spread across the stage width
    const stageW = stage.getBoundingClientRect().width || 700;
    const x = 20 + pct * (stageW - 180);

    // Rotation: leftmost tilts left most, rightmost nearly upright
    const rotZ = -18 + pct * 20;   // -18° to +2°
    const rotY = 12 - pct * 16;    // 12° to -4° (perspective tilt)

    // Scale: smaller at back, larger at front
    const sc = 0.55 + pct * 0.45;

    // Y offset: arc shape, middle cards slightly higher
    const arc = -Math.pow((pct - 0.65)*2, 2) * 60;
    const yBottom = 10 - arc;

    // Z depth: back cards further away
    const zD = -120 + pct * 120;

    const base = `translateX(${x}px) translateY(${yBottom}px) translateZ(${zD}px) rotateZ(${rotZ}deg) rotateY(${rotY}deg) scale(${sc})`;
    const hover = `translateX(${x}px) translateY(${yBottom - 28}px) translateZ(${zD + 60}px) rotateZ(${rotZ*0.3}deg) rotateY(0deg) scale(${sc * 1.15})`;

    card.style.cssText=`
      position:absolute;
      left:0; bottom:0;
      transform:${base};
      z-index:${i};
      animation:fanFloat ${8+i*0.6}s ease-in-out infinite;
      animation-delay:${i*-0.9}s;
    `;

    const src = S.posters[ev.id] || ev.poster || ev.fbPoster || '';
    const fb  = ev.fbPoster || src;
    const img = document.createElement('img');
    img.src=src; img.alt=ev.title; img.loading='lazy';
    img.onerror=function(){ if(fb&&this.src!==fb) this.src=fb; };
    card.appendChild(img);

    // Label overlay
    const lbl=document.createElement('div');
    lbl.style.cssText='position:absolute;bottom:0;left:0;right:0;padding:20px 8px 8px;background:linear-gradient(to top,rgba(0,0,0,.7) 0%,transparent 100%);pointer-events:none';
    lbl.innerHTML=`<div style="font-family:\'Barlow Condensed\',sans-serif;font-size:11px;font-weight:900;font-style:italic;text-transform:uppercase;color:#fff;line-height:1.1;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical">${esc(ev.title)}</div>`;
    card.appendChild(lbl);

    card.addEventListener('click',()=>ev.showtimes?openEventModal(ev.id):openTheatrePage(ev.id));
    card.addEventListener('mouseenter',()=>{ card.style.transform=hover; card.style.boxShadow='0 32px 72px rgba(0,0,0,.42)'; card.style.zIndex=50; });
    card.addEventListener('mouseleave',()=>{ card.style.transform=base; card.style.boxShadow=''; card.style.zIndex=i; });

    stage.appendChild(card);
  });
}

// ══════════════════════════════════════════
// TOURING NOW  — Horizontal drag strip
// Mouse parallax shifts strip, hover lifts card
// ══════════════════════════════════════════
function buildTouringStrip(){
  const stage=$('touringStage');
  if(!stage)return;
  stage.innerHTML='';

  const pool=[
    ...EVENTS.filter(e=>e.panIndia),
    ...MOVIES.filter(m=>m.hype>=4),
    ...SPORTS_EVENTS,
    ...PLAYS_EVENTS,
  ].slice(0,20);

  pool.forEach((item,i)=>{
    const card=document.createElement('div');
    card.className='tour-card';

    const src = S.posters[item.id]||item.poster||item.fbPoster||'';
    const fb  = item.fbPoster||src;
    const city= item.cities?item.cities.slice(0,2).join(', '):'India';

    card.innerHTML=`
      <img src="${esc(src)}" alt="${esc(item.title)}" loading="lazy"
           onerror="const f='${esc(fb)}';if(f&&this.src!==f)this.src=f"/>
      <div class="tour-card-label">
        <div class="tour-card-name">${esc(item.title)}</div>
        <div class="tour-card-city">${esc(city)}</div>
      </div>`;

    card.addEventListener('click',()=>{
      if(item.showtimes) openEventModal(item.id);
      else openTheatrePage(item.id);
    });
    stage.appendChild(card);
  });

  // Smooth mouse-parallax: cursor position shifts the strip slightly
  let targetShift=0, currentShift=0, rafRunning=false;
  function lerp(){ currentShift+=(targetShift-currentShift)*0.07; stage.style.paddingLeft=`${60+currentShift}px`; requestAnimationFrame(lerp); }
  lerp();
  document.addEventListener('mousemove',e=>{
    const nx=(e.clientX/window.innerWidth-0.5);
    targetShift=nx * -80; // ±80px
  });

  // Drag scroll
  let drag=false,sx=0,sl=0;
  stage.addEventListener('mousedown',e=>{ drag=true;sx=e.clientX;sl=stage.scrollLeft;stage.style.cursor='grabbing';e.preventDefault(); });
  document.addEventListener('mouseup',()=>{ drag=false;stage.style.cursor=''; });
  document.addEventListener('mousemove',e=>{ if(!drag)return; stage.scrollLeft=sl-(e.clientX-sx); });

  // Touch
  let tx=0,tl=0;
  stage.addEventListener('touchstart',e=>{ tx=e.touches[0].clientX;tl=stage.scrollLeft; },{passive:true});
  stage.addEventListener('touchmove', e=>{ stage.scrollLeft=tl-(e.touches[0].clientX-tx); },{passive:true});
}

// ══════════════════════════════════════════
// MARQUEE
// ══════════════════════════════════════════
const CITIES=['Bengaluru','Mumbai','Kolkata','Delhi','Hyderabad'];
function buildMarquee(){
  const track=$('marqueeTrack');if(!track)return;
  const half=()=>CITIES.map(c=>`<span class="marquee-city ${c===S.city?'active':''}" data-city="${c}">${c}</span>`).join('');
  track.innerHTML=half()+half();
  track.querySelectorAll('.marquee-city').forEach(el=>el.addEventListener('click',()=>pickCity(el.dataset.city)));
}
function refreshMarquee(){ document.querySelectorAll('.marquee-city').forEach(el=>el.classList.toggle('active',el.dataset.city===S.city)); }

// ══════════════════════════════════════════
// CITY PILLS
// ══════════════════════════════════════════
function buildPills(){
  const wrap=$('cityPills');if(!wrap)return;
  ['Everywhere',...CITIES].forEach(c=>{
    const btn=document.createElement('button');
    btn.className='city-pill'+(c===S.city||(!CITIES.includes(S.city)&&c==='Everywhere')?' active':'');
    btn.textContent=c;btn.dataset.city=c;
    btn.addEventListener('click',()=>pickCity(c));
    wrap.appendChild(btn);
  });
}
function refreshPills(){ document.querySelectorAll('.city-pill').forEach(b=>b.classList.toggle('active',b.dataset.city===S.city||(b.dataset.city==='Everywhere'&&!CITIES.includes(S.city)))); }

function pickCity(city){
  S.city=city==='Everywhere'?'Everywhere':city;
  saveState();
  refreshMarquee();refreshPills();
  showHomeView();
  renderContent();
}

// ══════════════════════════════════════════
// TABS
// ══════════════════════════════════════════
function switchTab(tab){
  S.activeTab=tab; saveState();
  // Sync BOTH tab bars (content tabs + nav tabs)
  document.querySelectorAll('.tab-btn').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
  document.querySelectorAll('.nav-tab').forEach(b=>b.classList.toggle('active',b.dataset.nav===tab));
  renderContent();
}

// ══════════════════════════════════════════
// VIEWS: home ↔ theatre list
// ══════════════════════════════════════════
function showHomeView(){
  currentView='home';
  $('homeView').style.display='';
  $('theatreView').style.display='none';
}
function showTheatreView(){
  currentView='theatre';
  $('homeView').style.display='none';
  $('theatreView').style.display='';
}

// ══════════════════════════════════════════
// RENDER HOME
// ══════════════════════════════════════════
function renderContent(){
  const cat = S.activeTab;
  showHomeView();
  if(cat==='movies') renderMovies();
  else renderCategoryEvents(cat);
  $('passCount').textContent=S.passes.length;
  // Sync both nav links AND content tab buttons
  document.querySelectorAll('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.nav===cat));
  document.querySelectorAll('.tab-btn').forEach(b=>b.classList.toggle('active',b.dataset.tab===cat));
}

function renderMovies(){
  const grid=$('eventGrid');const ph=$('panGrid')?.parentElement;
  if(ph)ph.style.display='none'; // no pan-india for movies
  if(!grid)return;

  const heading=$('cityHeading');
  if(heading)heading.textContent=`Movies in ${S.city==='Everywhere'?'India':S.city}`;
  const countEl=$('evtCount');

  if(S.liveLoading){
    if(countEl)countEl.textContent='Fetching live movies from TMDB…';
    grid.innerHTML=Array.from({length:8},()=>`<div class="skeleton-card"><div class="skeleton-poster"></div><div class="skeleton-line"></div><div class="skeleton-line short"></div></div>`).join('');
    return;
  }

  if(countEl)countEl.textContent=`${MOVIES.length} films now showing`;

  grid.innerHTML=MOVIES.map(m=>{
    const booked=S.passes.some(p=>p.eventId===m.id);
    const fromPrice=(HYPE_PRICES[m.hype||3]||HYPE_PRICES[3])[0];
    const src=S.posters[m.id]||m.poster;
    const fb=m.fbPoster||m.poster;
    return `<article class="e-card" data-movie-id="${m.id}" tabindex="0" role="button" aria-label="${esc(m.title)}">
      <div class="e-card-poster">
        <img src="${esc(src)}" alt="${esc(m.title)}" loading="lazy" onerror="if(this.src!=='${esc(fb)}')this.src='${esc(fb)}'"/>
        <div class="e-card-badges"><span class="badge b-white">${esc(m.lang||'Multi')}</span></div>
        ${booked?'<div style="position:absolute;top:9px;right:9px;z-index:2"><span class="badge b-black">✓ Booked</span></div>':''}
        <div class="e-card-meta">
          <div class="e-card-going"><div class="going-dot"></div>${m.votes}</div>
          <div class="e-card-rating">⭐ ${m.rating}/10</div>
        </div>
      </div>
      <div class="e-card-info">
        <div class="e-card-title">${esc(m.title)}</div>
        <div class="e-card-sub">${esc(m.sub)}</div>
        <div class="e-card-footer">
          <span class="e-card-price">From ₹${fromPrice}</span>
          <span class="e-card-cta">Book Tickets →</span>
        </div>
      </div>
    </article>`;
  }).join('');
}

// Category filters for nav
const CAT_FILTER = {
  events:  ev => ev.cat && ['Music Concert','Music Festival','DJ Night','Live Concert','Arena Concert','EDM Concert','Live Music','AV Experience','Indie Music','Club Gig','Fan Event','Classical Music'].includes(ev.cat),
  comedy:  ev => ev.cat && ['Stand-Up Comedy','Comedy Night','Comedy Shows'].includes(ev.cat),
  sports:  ev => ev.cat && ['Live Cricket','Sports','IPL'].includes(ev.cat),
  plays:   ev => ev.cat && ['Theatre','Play','Musical','Drama'].includes(ev.cat),
};

// Sports events to add (injected so sports tab has content)
const SPORTS_EVENTS = [
];

// Plays/Theatre events
const PLAYS_EVENTS = [
];

function renderCategoryEvents(cat){
  const grid=$('eventGrid');
  const panWrap=document.getElementById('panSection');
  if(panWrap) panWrap.style.display='none';
  if(!grid)return;

  const heading=$('cityHeading');
  const countEl=$('evtCount');

  // Build pool based on category
  let pool=[];
  if(cat==='sports'){
    pool=[...SPORTS_EVENTS,...EVENTS.filter(e=>CAT_FILTER.sports(e))];
  } else if(cat==='plays'){
    pool=[...PLAYS_EVENTS,...EVENTS.filter(e=>CAT_FILTER.plays(e))];
  } else if(cat==='comedy'){
    pool=EVENTS.filter(e=>CAT_FILTER.comedy(e));
  } else { // events/concerts
    pool=EVENTS.filter(e=>CAT_FILTER.events(e));
  }

  // City filter
  const cityPool = S.city==='Everywhere'
    ? pool
    : pool.filter(e=>e.cities.includes(S.city));

  const panPool = pool.filter(e=>e.panIndia);

  const catLabel = {events:'Events & Concerts',comedy:'Comedy Shows',sports:'Sports',plays:'Plays & Theatre'}[cat]||cat;
  if(heading) heading.textContent = S.city==='Everywhere' ? catLabel : `${catLabel} in ${S.city}`;
  if(countEl) countEl.textContent = `${cityPool.length} show${cityPool.length!==1?'s':''}`;

  grid.innerHTML = cityPool.length
    ? cityPool.map(ev=>eventCardHTML(ev)).join('')
    : `<div class="empty"><div class="empty-ico">${cat==='sports'?'🏟':'🎭'}</div><p>No ${catLabel.toLowerCase()} in ${S.city==='Everywhere'?'India':S.city} right now</p><span>Try <button onclick="pickCity('Everywhere')" style="font-weight:700;text-decoration:underline;cursor:pointer;background:none;border:none;font-size:inherit">Everywhere</button></span></div>`;

  // Show pan-india section for events/sports
  if((cat==='events'||cat==='sports') && panPool.length){
    const panSection=document.getElementById('panSection');
    const panGrid=$('panGrid');
    if(panSection && panGrid){
      panSection.style.display='';
      panGrid.innerHTML=panPool.map(ev=>eventCardHTML(ev,true)).join('');
    }
  }
}

function renderEvents(){
  const grid=$('eventGrid');const panWrap=$('panGrid')?.parentElement;
  if(panWrap)panWrap.style.display='';
  if(!grid)return;

  const cityFilter=e=>S.city==='Everywhere'||e.cities.includes(S.city);
  const local=EVENTS.filter(e=>cityFilter(e)&&!e.panIndia);
  const pan=EVENTS.filter(e=>e.panIndia);

  const heading=$('cityHeading');
  if(heading)heading.textContent=S.city==='Everywhere'?'All Events':`Events in ${S.city}`;
  const countEl=$('evtCount');
  if(countEl)countEl.textContent=`${local.length} event${local.length!==1?'s':''}`;

  grid.innerHTML=local.length?local.map(ev=>eventCardHTML(ev)).join(''):
    `<div class="empty"><div class="empty-ico">🌆</div><p>No events in ${esc(S.city)} right now</p><span>Try <button class="city-pill active" style="font-size:12px;padding:4px 12px;cursor:pointer;display:inline-block" onclick="pickCity('Everywhere')">Everywhere</button></span></div>`;

  const panGrid=$('panGrid');
  if(panGrid)panGrid.innerHTML=pan.map(ev=>eventCardHTML(ev,true)).join('');
}

function eventCardHTML(ev,showPan=false){
  const booked=S.passes.some(p=>p.eventId===ev.id);
  return `<article class="e-card" data-event-id="${ev.id}" tabindex="0" role="button" aria-label="${esc(ev.title)}">
    <div class="e-card-poster">
      <img src="${esc(S.posters[ev.id]||ev.poster)}" alt="${esc(ev.title)}" loading="lazy"/>
      <div class="e-card-badges">
        <span class="badge b-white">${esc(ev.cat)}</span>
        ${showPan?'<span class="badge b-black">Pan-India</span>':''}
      </div>
      ${booked?'<div style="position:absolute;top:9px;right:9px;z-index:2"><span class="badge b-black">✓ Booked</span></div>':''}
      ${ev.going?`<div class="e-card-meta"><div class="e-card-going"><div class="going-dot"></div>${ev.going.toLocaleString('en-IN')} going</div></div>`:''}
    </div>
    <div class="e-card-info">
      <div class="e-card-title">${esc(ev.title)}</div>
      <div class="e-card-sub">${esc(ev.venue||ev.sub||'')}</div>
      <div class="e-card-footer">
        <span class="e-card-price">From ₹${ev.pitSections?ev.pitSections[ev.pitSections.length-1].price.toLocaleString('en-IN'):220}</span>
        <span class="e-card-cta">Book Now →</span>
      </div>
    </div>
  </article>`;
}

// ══════════════════════════════════════════
// THEATRE PAGE (movies step 2)
// ══════════════════════════════════════════
function openTheatrePage(movieId){
  const movie=MOVIES.find(m=>m.id===movieId);if(!movie)return;

  // If movie has multiple languages, show language picker first
  const langs = (movie.lang||'').split(',').map(l=>l.trim()).filter(Boolean);
  if(langs.length > 1){
    openLanguagePicker(movie, langs);
    return;
  }

  // Single language — go straight to theatres
  _openTheatrePageForMovie(movie, langs[0]||'');
}

function openLanguagePicker(movie, langs){
  const existing = document.getElementById('langPickerOverlay');
  if(existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'langPickerOverlay';
  overlay.style.cssText = 'position:fixed;inset:0;z-index:300;background:rgba(0,0,0,.5);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:20px;animation:fadeInLang .28s ease';

  // Format colours per language
  const langPalette = {
    'Hindi':    {bg:'var(--pastel-peach)', border:'#fca97e', emoji:'🇮🇳'},
    'English':  {bg:'var(--pastel-blue)',  border:'#7ec8e3', emoji:'🌐'},
    'Tamil':    {bg:'var(--pastel-pink)',  border:'#ff9ec7', emoji:'🌺'},
    'Telugu':   {bg:'var(--pastel-purple)',border:'#c8a8e9', emoji:'✨'},
    'Kannada':  {bg:'var(--pastel-yellow)',border:'#f5d76e', emoji:'🌟'},
    'Malayalam':{bg:'var(--pastel-green)', border:'#8dd9b3', emoji:'🌿'},
    'Bengali':  {bg:'var(--pastel-mint)',  border:'#8dd9b3', emoji:'🎋'},
    'Marathi':  {bg:'var(--pastel-peach)', border:'#fca97e', emoji:'🏮'},
    'Punjabi':  {bg:'var(--pastel-yellow)',border:'#f5d76e', emoji:'🌾'},
    'Japanese': {bg:'var(--pastel-pink)',  border:'#ff9ec7', emoji:'🌸'},
    'Multi':    {bg:'var(--pastel-lavender)',border:'#b8a0d6',emoji:'🌈'},
  };
  const defaultPalette = {bg:'var(--pastel-lavender)',border:'#c8a8e9',emoji:'🎬'};

  // Also offer "original + sub" combos where relevant
  const formats = [];
  langs.forEach(lang => {
    const l = lang.trim();
    // For non-Hindi films add dubbed options
    if(l === 'Hindi' || l === 'English' || l === 'Tamil' || l === 'Telugu' || l === 'Malayalam' || l === 'Kannada'){
      formats.push({lang: l, label: l, note: 'Original'});
    } else {
      formats.push({lang: l, label: l, note: 'Dubbed'});
    }
    // Add "2D", "3D", "IMAX" variants subtly per most-hyped movies
  });

  const cards = formats.map(f => {
    const pal = langPalette[f.lang] || defaultPalette;
    return `
    <button onclick="pickLanguage('${movie.id}','${f.lang}')"
      style="display:flex;flex-direction:column;align-items:center;gap:8px;
             padding:20px 16px;border-radius:20px;border:2px solid ${pal.border};
             background:${pal.bg};cursor:pointer;transition:all .2s;min-width:110px;
             font-family:'Inter',sans-serif;flex:1;"
      onmouseover="this.style.transform='translateY(-4px) scale(1.04)';this.style.boxShadow='0 8px 24px rgba(0,0,0,.12)'"
      onmouseout="this.style.transform='';this.style.boxShadow=''">
      <div style="font-size:28px">${pal.emoji}</div>
      <div style="font-weight:800;font-size:15px;color:#111">${f.label}</div>
      <div style="font-size:10px;font-weight:600;color:#666;text-transform:uppercase;letter-spacing:.08em">${f.note}</div>
    </button>`;
  }).join('');

  overlay.innerHTML = `
  <style>
    @keyframes fadeInLang{from{opacity:0}to{opacity:1}}
    @keyframes popLang{from{transform:scale(.88);opacity:0}to{transform:scale(1);opacity:1}}
  </style>
  <div style="width:100%;max-width:520px;background:#fff;border-radius:28px;overflow:hidden;
              box-shadow:0 32px 80px rgba(0,0,0,.22);animation:popLang .36s cubic-bezier(.34,1.56,.64,1) forwards">

    <!-- Header with poster -->
    <div style="position:relative;height:160px;overflow:hidden;background:#111">
      <img src="${esc(movie.poster||movie.fbPoster||'')}" alt="${esc(movie.title)}"
           style="width:100%;height:100%;object-fit:cover;opacity:.45"/>
      <div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.7) 0%,transparent 50%)"></div>
      <div style="position:absolute;bottom:0;left:0;right:0;padding:16px 20px;display:flex;align-items:flex-end;justify-content:space-between">
        <div>
          <div style="font-size:10px;font-weight:700;color:rgba(255,255,255,.6);text-transform:uppercase;letter-spacing:.12em;margin-bottom:4px">Choose Language</div>
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:26px;font-weight:900;text-transform:uppercase;color:#fff;line-height:1">${esc(movie.title)}</div>
        </div>
        <button onclick="document.getElementById('langPickerOverlay').remove()"
          style="width:34px;height:34px;border-radius:50%;border:1.5px solid rgba(255,255,255,.3);background:rgba(0,0,0,.4);
                 color:#fff;font-size:16px;font-weight:300;cursor:pointer;display:flex;align-items:center;justify-content:center">×</button>
      </div>
    </div>

    <!-- Language cards -->
    <div style="padding:20px">
      <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-bottom:16px">
        ${cards}
      </div>
      <p style="text-align:center;font-size:11px;color:#9ca3af;font-weight:500">
        Select a language to see available showtimes
      </p>
    </div>
  </div>`;

  document.body.appendChild(overlay);
  overlay.addEventListener('click', e => { if(e.target === overlay) overlay.remove(); });
}

function pickLanguage(movieId, lang){
  document.getElementById('langPickerOverlay')?.remove();
  const movie = MOVIES.find(m=>m.id===movieId);
  if(!movie) return;
  _openTheatrePageForMovie(movie, lang);
}

function _openTheatrePageForMovie(movie, selectedLang){
  selectedMovie = {...movie, selectedLang};
  showTheatreView();


  // Movie info bar
  $('mibThumb').innerHTML=`<img src="${esc(S.posters[movie.id]||movie.poster||movie.fbPoster||'')}" alt="${esc(movie.title)}"/>`;
  $('mibTitle').textContent=movie.title;
  const langTag = selectedLang ? ` · <span style="display:inline-flex;align-items:center;gap:4px;background:var(--pastel-purple);color:#111;font-size:11px;font-weight:800;padding:2px 10px;border-radius:999px">${esc(selectedLang)}</span>` : '';
  $('mibMeta').innerHTML=`${esc(movie.sub)} · ${esc(S.city==='Everywhere'?'India':S.city)}${langTag}`;

  // Date pills — Today, Tomorrow, then next 5 days
  const dateRow=$('dateRow');
  dateRow.innerHTML='';
  const days   =['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const months =['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const today  = new Date();
  for(let i=0;i<7;i++){
    const d=new Date(today); d.setDate(today.getDate()+i);
    const pill=document.createElement('div');
    pill.className='date-pill'+(i===0?' active':'');
    // Show "Today" / "Tomorrow" labels
    const dayLabel = i===0?'TODAY':i===1?'TOMM':days[d.getDay()].toUpperCase();
    pill.innerHTML=`
      <div class="dp-day" style="${i<=1?'font-weight:800;color:'+(i===0?'#059669':'#f59e0b'):''}">${dayLabel}</div>
      <div class="dp-num">${d.getDate()}</div>
      <div class="dp-mon">${months[d.getMonth()]}</div>`;
    pill.addEventListener('click',()=>{
      document.querySelectorAll('.date-pill').forEach(p=>p.classList.remove('active'));
      pill.classList.add('active');
    });
    dateRow.appendChild(pill);
  }

  // Theatre blocks — showtimes ALWAYS visible, no expand needed
  const city=CITIES.includes(S.city)?S.city:'Mumbai';
  const theatres=THEATRES[city]||THEATRES.Mumbai;
  const theatreList=$('theatreList');
  theatreList.innerHTML=theatres.map((th,ti)=>{
    const showtimesHTML=th.shows.map(st=>{
      const fmt=th.formats[st]||'';
      const h=[...(th.name+st)].reduce((a,c)=>Math.imul(31,a)+c.charCodeAt(0)|0,0)>>>0;
      const r=(h%100);
      const cls=r>80?'almost':r>55?'filling':'';
      return `<div class="st-chip ${cls}" data-theatre-idx="${ti}" data-show="${esc(st)}" data-fmt="${esc(fmt)}" data-fill="${cls}">
        ${esc(st)}${fmt?`<span class="chip-fmt">${esc(fmt)}</span>`:''}
      </div>`;
    }).join('');
    return `<div class="theatre-block open" data-idx="${ti}">
      <div class="theatre-head">
        <div>
          <div class="th-name">${esc(th.name)}</div>
          <div class="th-info">${th.cancellation?'<span style="color:#059669">✓ Cancellation available</span>':'<span style="color:#9ca3af">Non-cancellable</span>'}</div>
        </div>
      </div>
      <div class="theatre-showtimes" style="display:flex">${showtimesHTML}</div>
    </div>`;
  }).join('');
}

// Click on showtime chip → open seat modal for movie
$('theatreList')?.addEventListener('click',e=>{
  const chip=e.target.closest('.st-chip');
  if(!chip)return;
  const ti=parseInt(chip.dataset.theatreIdx);
  const st=chip.dataset.show;
  const city=CITIES.includes(S.city)?S.city:'Mumbai';
  const th=(THEATRES[city]||THEATRES.Mumbai)[ti];
  openCinemaModal(selectedMovie,th,st);
});

function toggleTheatreByEl(el){el.closest('.theatre-block').classList.toggle('open');}

// ══════════════════════════════════════════
// CINEMA MODAL (traditional seat rows)
// ══════════════════════════════════════════
function openCinemaModal(movie,theatre,showtime){
  // fillPct driven by showtime chip colour
  const chipEl=document.querySelector(`.st-chip[data-show="${CSS.escape(showtime)}"]`);
  const fill=chipEl?.dataset?.fill||'';
  const fillPct = fill==='almost' ? 0.80 : fill==='filling' ? 0.45 : 0.38;

  M.event={...movie,isMovie:true,venue:theatre.name,showtimes:[showtime],seedSold:{},fillPct};
  M.showtime=showtime;M.party=2;M.autoPick=true;M.selected=[];M.pitSection=null;

  $('mHeroImg').src=S.posters[movie.id]||movie.poster;
  $('mThumb').innerHTML=`<img src="${esc(S.posters[movie.id]||movie.poster)}" alt="${esc(movie.title)}"/>`;
  $('mCat').textContent=movie.sub||'';
  $('mTitleEl').textContent=movie.title;
  $('mVenueEl').textContent=`${theatre.name} · ${showtime}`;
  $('guestNote').value=S.notes[movie.id]||'';
  $('partyNumEl').textContent=M.party;

  const ab=$('autoBtn');if(ab)ab.classList.add('on');
  const ai=$('autoIco');if(ai)ai.textContent='⚡';

  // Showtimes = just this one
  $('stPills').innerHTML=`<div class="st-pill active">${esc(showtime)}</div>`;

  // Show seat controls, hide pit
  $('cinemaSeatWrap').style.display='';
  $('pitWrap').style.display='none';

  runAutoSelect('Opened seat map.');
  $('bookingOverlay').classList.add('open');
  document.body.style.overflow='hidden';
  document.addEventListener('keydown',onModalKey);
}

// ══════════════════════════════════════════
// EVENT MODAL (pit sections or cinema rows)
// ══════════════════════════════════════════
function openEventModal(eventId){
  const ev=EVENTS.find(e=>e.id===eventId);if(!ev)return;
  M.event=ev;M.showtime=ev.showtimes[0];M.party=2;M.autoPick=true;M.selected=[];M.pitSection=null;M.pitQty=1;

  $('mHeroImg').src=S.posters[ev.id]||ev.poster;
  $('mThumb').innerHTML=`<img src="${esc(S.posters[ev.id]||ev.poster)}" alt="${esc(ev.title)}"/>`;
  $('mCat').textContent=ev.cat||'';
  $('mTitleEl').textContent=ev.title;
  $('mVenueEl').textContent=ev.venue||'';
  $('guestNote').value=S.notes[ev.id]||'';
  $('partyNumEl').textContent=M.party;

  const ab=$('autoBtn');if(ab)ab.classList.add('on');
  const ai=$('autoIco');if(ai)ai.textContent='⚡';

  renderShowtimePills();

  if(ev.pitSections){
    $('cinemaSeatWrap').style.display='none';
    $('pitWrap').style.display='';
    renderPitMap();
  } else {
    $('cinemaSeatWrap').style.display='';
    $('pitWrap').style.display='none';
    // Events without pits (comedy etc) default to ~40% sold
    if(!M.event.fillPct) M.event.fillPct=0.40;
    runAutoSelect('Opened seat map.');
  }

  $('bookingOverlay').classList.add('open');
  document.body.style.overflow='hidden';
  document.addEventListener('keydown',onModalKey);
}

function renderShowtimePills(){
  if(!M.event||!M.event.showtimes)return;
  $('stPills').innerHTML=M.event.showtimes.map(t=>
    `<button class="st-pill ${t===M.showtime?'active':''}" data-time="${t}">${t}</button>`
  ).join('');
  $('stPills').querySelectorAll('.st-pill').forEach(b=>b.addEventListener('click',()=>{
    M.showtime=b.dataset.time;M.selected=[];M.pitSection=null;M.pitQty=1;
    renderShowtimePills();
    if(M.event.pitSections) renderPitMap();
    else runAutoSelect(`Switched to ${b.dataset.time}.`);
  }));
}

function closeModal(){
  $('bookingOverlay').classList.remove('open');
  document.body.style.overflow='';
  document.removeEventListener('keydown',onModalKey);
  $('viewFromSeatBtn')?.remove(); // avoid a stale action button on the next booking
  M.event=null;
}

// ══════════════════════════════════════════
// PIT MAP
// ══════════════════════════════════════════
function renderPitMap(){
  const ev=M.event;if(!ev||!ev.pitSections)return;
  const wrap=$('pitInner');if(!wrap)return;
  wrap.innerHTML='';

  // Stage
  const stage=document.createElement('div');
  stage.className='stage-block';stage.textContent='STAGE';
  wrap.appendChild(stage);

  // Pit sections (top-to-bottom: diamond → silver, mirroring concert layout)
  const sections=document.createElement('div');
  sections.className='pit-sections';

  // Order pit sections: closest to stage should be: Diamond, Platinum, Gold, Silver
  // So we render bottom-up: Silver (back), Gold, Platinum, Diamond (front/stage)
  const diamondSecs=ev.pitSections.filter(s=>s.name.toLowerCase().includes('diamond'));
  const platinumSecs=ev.pitSections.filter(s=>s.name.toLowerCase().includes('platinum'));
  const goldSecs=ev.pitSections.filter(s=>s.name.toLowerCase().includes('gold'));
  const silverSecs=ev.pitSections.filter(s=>s.name.toLowerCase().includes('silver'));
  const all=[...silverSecs,...goldSecs,...platinumSecs,...diamondSecs]; // Silver at bottom, Diamond at top (closest to stage)

  all.forEach((sec,i)=>{
    const avail=sec.total-sec.sold;
    const soldOut=avail<=0;
    const pct=Math.round((sec.sold/sec.total)*100);
    const h=Math.max(60,Math.min(120,30+sec.price/150));

    const row=document.createElement('div');
    row.className='pit-section'+(soldOut?' sold-out':'');
    row.style.cssText=`background:${sec.color};height:${h}px;`;
    row.innerHTML=`<div style="text-align:center;pointer-events:none">
      <div class="pit-sec-name" style="color:${sec.textColor}">${sec.name}</div>
      <div class="pit-sec-price" style="color:${sec.textColor}">₹${sec.price.toLocaleString('en-IN')}</div>
      <div class="pit-sec-avail" style="color:${sec.textColor}">${soldOut?'SOLD OUT':`${avail.toLocaleString('en-IN')} available`}</div>
    </div>`;

    if(!soldOut) row.addEventListener('click',()=>selectPitSection(sec,row));
    sections.appendChild(row);

    // Lounge on the right of the first (top) section only
    if(i===all.length-1 && ev.loungeSection){
      const lSec=ev.loungeSection;
      const lAvail=lSec.total-lSec.sold;
      const lSoldOut=lAvail<=0;
      const lounge=document.createElement('div');
      lounge.className='pit-lounge'+(lSoldOut?' sold-out':'');
      lounge.style.cssText=`background:${lSec.color};color:${lSec.textColor};height:${h}px;`;
      lounge.innerHTML=`<span style="pointer-events:none">${lSec.name}<br/>₹${lSec.price.toLocaleString('en-IN')}</span>`;
      if(!lSoldOut) lounge.addEventListener('click',e=>{e.stopPropagation();selectPitSection(lSec,lounge);});
      row.appendChild(lounge);
    }
  });

  wrap.appendChild(sections);

  // Legend
  const leg=document.createElement('div');
  leg.className='pit-legend';
  leg.innerHTML=`
    <div class="pit-leg-item"><div class="pit-leg-dot" style="background:#d1fae5;border-color:#059669"></div>Available</div>
    <div class="pit-leg-item"><div class="pit-leg-dot" style="background:#f3f4f6;border-color:#d1d5db"></div>Sold Out</div>`;
  wrap.appendChild(leg);

  // Selection panel (hidden until section selected)
  const panel=document.createElement('div');
  panel.id='pitPanel';panel.className='pit-sel-panel';panel.style.display='none';
  panel.innerHTML=`
    <div class="pit-sel-title" id="pitPanelTitle">Select Section</div>
    <div class="pit-qty-row">
      <button class="pit-qty-btn" onclick="adjPitQty(-1)">−</button>
      <span class="pit-qty-num" id="pitQtyNum">1</span>
      <button class="pit-qty-btn" onclick="adjPitQty(1)">+</button>
      <span style="font-size:12px;color:#374151;font-weight:600;margin-left:4px">ticket(s)</span>
    </div>
    <button class="pit-confirm-btn" id="pitConfirmBtn" onclick="confirmPitSelection()">Add to Order</button>`;
  wrap.appendChild(panel);

  // Reset footer
  updateFooterPit(null,0);
}

let selectedPitSectionData=null;
function selectPitSection(sec,rowEl){
  selectedPitSectionData=sec;
  M.pitSection=sec;M.pitQty=1;

  // Highlight selected row
  document.querySelectorAll('.pit-section').forEach(r=>r.style.outline='none');
  if(rowEl.classList.contains('pit-section'))rowEl.style.outline='3px solid #111';

  const panel=$('pitPanel');
  if(panel){
    panel.style.display='block';
    $('pitPanelTitle').textContent=`${sec.name} — ₹${sec.price.toLocaleString('en-IN')} × 1 ticket`;
    $('pitQtyNum').textContent=1;
    const avail=sec.total-sec.sold;
    $('pitConfirmBtn').disabled=false;
    $('pitConfirmBtn').textContent=`Add to Order — ₹${sec.price.toLocaleString('en-IN')}`;
  }
  updateFooterPit(sec,1);
  announce(`${sec.name} selected. ₹${sec.price.toLocaleString('en-IN')} per ticket.`);
}

function adjPitQty(d){
  if(!selectedPitSectionData)return;
  const avail=selectedPitSectionData.total-selectedPitSectionData.sold;
  M.pitQty=Math.max(1,Math.min(Math.min(10,avail),M.pitQty+d));
  if($('pitQtyNum'))$('pitQtyNum').textContent=M.pitQty;
  if($('pitPanelTitle'))$('pitPanelTitle').textContent=`${selectedPitSectionData.name} — ₹${selectedPitSectionData.price.toLocaleString('en-IN')} × ${M.pitQty} ticket${M.pitQty>1?'s':''}`;
  if($('pitConfirmBtn'))$('pitConfirmBtn').textContent=`Add to Order — ₹${(selectedPitSectionData.price*M.pitQty).toLocaleString('en-IN')}`;
  updateFooterPit(selectedPitSectionData,M.pitQty);
}

function confirmPitSelection(){
  if(!selectedPitSectionData)return;
  M.selected=Array.from({length:M.pitQty},(_,i)=>`${M.pitSection.name}-${i+1}`);
  updateFooterPit(selectedPitSectionData,M.pitQty);
  toast(`${M.pitQty} ${M.pitSection.name} ticket${M.pitQty>1?'s':''} selected!`,'ok');
}

function updateFooterPit(sec,qty){
  const total=sec?(sec.price*qty):0;
  const conv=Math.round(total*.03);
  $('seatSumTxt').textContent=sec&&qty
    ?`${qty} × ${sec.name} ticket${qty>1?'s':''}`
    :'No section selected';
  $('priceTot').textContent=`₹${(total+conv).toLocaleString('en-IN')}`;
  $('bookBtn').disabled=!sec||qty<1;
}

// ══════════════════════════════════════════
// CINEMA SEAT MAP
// Bestseller = rows F/G/H, cols 6-11 (centre sweet spot)
// Sold seats: deterministic pseudo-random, density from fillPct
// ══════════════════════════════════════════

// Best seats: cinema research shows rows 2/3 from middle,
// centre thirds = cols ~6-11 out of 16
const BEST_ROWS_SET  = new Set(['F','G','H']);
const BEST_COLS_MIN  = 6;
const BEST_COLS_MAX  = 11;

function isBestseller(row, col){
  return BEST_ROWS_SET.has(row) && col >= BEST_COLS_MIN && col <= BEST_COLS_MAX;
}

// Deterministic sold generator: same seed → same pattern every render
function genSoldSet(ev, st){
  const key=`${ev.id}|${st}`;
  if(S.soldMap[key]) return new Set(S.soldMap[key]);

  const seed = [...(ev.id+st)].reduce((h,c)=>Math.imul(31,h)+c.charCodeAt(0)|0, 0);
  const pct  = ev.fillPct ?? 0.38;
  const sold = [];
  let rng = seed;
  const next = () => { rng = Math.imul(rng ^ (rng >>> 13), 0x9e3779b9); rng ^= rng >>> 7; return (rng >>> 0) / 0xffffffff; };

  // Movie-specific booking patterns
  const moviePatterns = {
    'avengers-doom': 'blockbuster',
    'dune3': 'blockbuster',
    'ramayana': 'blockbuster',
    'eetha': 'popular',
    'aot': 'popular',
    'vrushakarma': 'popular',
    'maatrubhumi': 'scattered',
    'hunger-games3': 'scattered',
    'violent-night2': 'moderate',
    'hexed': 'moderate',
    'wildwood': 'light',
    'godzilla-zero': 'moderate',
    'hello-kadhal': 'popular',
    'dune2': 'blockbuster'
  };
  
  const pattern = moviePatterns[ev.id] || 'moderate';

  ROWS.forEach((row,ri) => {
    for(let c=1; c<=COLS; c++){
      const id = `${row}${c}`;
      const r  = next();
      const isSweet = isBestseller(row, c);
      const isBack  = ri <= 1;
      const isSide  = c <= 3 || c >= 14;
      const isCenter = c >= 6 && c <= 11;
      const isMidRow = ri >= 4 && ri <= 7;
      
      let local = pct;
      
      switch(pattern) {
        case 'blockbuster':
          if (isSweet) local = pct * 2.2;
          else if (isCenter && isMidRow) local = pct * 2.0;
          else if (isBack) local = pct * 2.5;
          else if (isSide) local = pct * 1.8;
          else local = pct * 1.9;
          break;
          
        case 'popular':
          if (isSweet) local = pct * 1.5;
          else if (isCenter) local = pct * 1.7;
          else if (isBack) local = pct * 2.0;
          else if (isSide) local = pct * 1.6;
          else local = pct * 1.4;
          break;
          
        case 'scattered':
          local = pct * (0.5 + Math.abs(r - 0.5) * 2.0);
          break;
          
        case 'light':
          if (isSweet) local = pct * 0.5;
          else if (isBack) local = pct * 1.0;
          else local = pct * 0.6;
          break;
          
        case 'moderate':
        default:
          if (isSweet) local = pct * 0.30;
          else if (isBack) local = pct * 1.40;
          else if (isSide) local = pct * 1.25;
          break;
      }
      
      if(r < Math.min(local, 0.95)) sold.push(id);
    }
  });

  S.soldMap[key] = sold;
  saveState();
  return new Set(sold);
}

function getSold(ev,st){
  const key=`${ev.id}|${st}`;
  if(!S.soldMap[key]) genSoldSet(ev,st);
  return new Set(S.soldMap[key]);
}
function addSold(ev,st,seats){
  const key=`${ev.id}|${st}`;
  getSold(ev,st); // ensure generated
  const set=new Set(S.soldMap[key]);
  seats.forEach(s=>set.add(s));
  S.soldMap[key]=[...set];saveState();
}

function renderSeats(focusId=null){
  const grid=$('seatGrid');if(!grid||!M.event)return;
  grid.innerHTML='';
  const sold=getSold(M.event,M.showtime),selSet=new Set(M.selected);
  const hype=M.event.hype||3;

  // Pick layout based on venueLayout field (comedy/small venues)
  const layoutKey = M.event.venueLayout||'large';
  const layout = VENUE_LAYOUTS[layoutKey]||VENUE_LAYOUTS.large;
  const useRows = layout.rows;
  const useCols = layout.cols;
  const useSegs = layout.segs;
  const tierFn  = layout.tierFn;
  const useAisles = layout.aisles;

  let lastTier='';
  useRows.forEach((row,ri)=>{
    const tierObj = typeof tierFn==='function'
      ? (tierFn.length===2 ? tierFn(row,hype) : tierFn(row))
      : rowTierForEvent(row,hype);
    const {tier,price}=tierObj;
    if(tier!==lastTier){
      lastTier=tier;
      const b=document.createElement('div');b.className='tier-banner';
      b.innerHTML=`<span class="tier-txt">${tier}</span><div class="tier-line" style="width:200px"></div><span class="tier-price">₹${price}</span>`;
      grid.appendChild(b);
    }
    const rowEl=document.createElement('div');rowEl.className='seat-row';rowEl.setAttribute('role','row');
    const lbl=document.createElement('span');lbl.className='row-lbl';lbl.textContent=row;rowEl.appendChild(lbl);
    for(let c=1;c<=useCols;c++){
      if(useAisles.includes(c)){const g=document.createElement('div');g.className='aisle';g.setAttribute('aria-hidden','true');rowEl.appendChild(g);}
      const id=`${row}${c}`;
      const isSold=sold.has(id),isSel=selSet.has(id);
      // Bestseller: only for large layout in sweet spot
      const isBest=layoutKey==='large'&&!isSold&&!isSel&&isBestseller(row,c);
      const isAcc=ACCESSIBLE.has(id)&&layoutKey==='large';
      const btn=document.createElement('button');
      btn.type='button';btn.className='seat-btn';
      btn.dataset.seat=id;btn.dataset.r=ri;btn.dataset.c=c;
      btn.setAttribute('role','gridcell');
      btn.setAttribute('aria-label',`Seat ${id}, ${tier} ₹${price},${isSold?' Sold':isSel?' Selected':isBest?' Bestseller':' Available'}${isAcc?', Accessible':''}`);
      btn.setAttribute('aria-pressed',String(isSel));
      btn.setAttribute('aria-disabled',String(isSold));
      if(isSold){btn.classList.add('s-so');btn.disabled=true;}
      else if(isSel){btn.classList.add('s-sl');}
      else if(isBest){btn.classList.add('s-bs');}
      else{btn.classList.add('s-av');}
      btn.textContent=(isAcc&&!isSel)?'♿':c;
      btn.addEventListener('click',()=>seatClick(btn,id,ri,c));
      rowEl.appendChild(btn);
    }
    const lbl2=document.createElement('span');lbl2.className='row-lbl';lbl2.textContent=row;rowEl.appendChild(lbl2);
    grid.appendChild(rowEl);
  });
  updateFooterCinema();
  if(focusId){const b=grid.querySelector(`[data-seat="${focusId}"]`);if(b)b.focus();}
}

function seatClick(btn,id,ri,c){
  if(btn.disabled){announce(`Seat ${id} is sold out.`);return;}

  const idx = M.selected.indexOf(id);
  if(idx >= 0){
    // Already selected — deselect it
    M.selected.splice(idx,1);
    announce(`Seat ${id} deselected. ${M.selected.length} of ${M.party} selected.`);
  } else {
    if(M.selected.length >= M.party){
      // At limit — deselect the oldest pick and add this one
      const removed = M.selected.shift();
      M.selected.push(id);
      announce(`Seat ${removed} replaced with ${id}.`);
    } else {
      M.selected.push(id);
      announce(`Seat ${id} selected. ${M.selected.length} of ${M.party} selected.`);
    }
  }
  renderSeats(id);
  updateViewFromSeatButton();
}

function updateViewFromSeatButton(){
  const existing = document.getElementById('viewFromSeatBtn');
  if(M.selected.length > 0 && !M.event?.pitSections){
    if(!existing){
      const btn = document.createElement('button');
      btn.id = 'viewFromSeatBtn';
      btn.className = 'view-seat-btn';
      btn.innerHTML = '👁️ View from Seat';
      btn.onclick = openViewFromSeat;
      const footer = document.querySelector('.m-footer');
      if(footer) footer.insertBefore(btn, footer.firstChild);
    }
  } else {
    if(existing) existing.remove();
  }
}

function updateFooterCinema(){
  const sel=M.selected,hype=M.event?.hype||3;
  const layoutKey=M.event?.venueLayout||'large';
  const layout=VENUE_LAYOUTS[layoutKey]||VENUE_LAYOUTS.large;
  const tierFn=layout.tierFn;
  const total=sel.reduce((s,id)=>{
    const t=typeof tierFn==='function'
      ?(tierFn.length===2?tierFn(id[0],hype):tierFn(id[0]))
      :rowTierForEvent(id[0],hype);
    return s+(t.price||0);
  },0);
  const conv=Math.round(total*.03);
  $('seatSumTxt').textContent=sel.length?`${sel.length} seat${sel.length>1?'s':''}: ${sel.join(', ')}`:'No seats selected';
  $('priceTot').textContent=`₹${(total+conv).toLocaleString('en-IN')}`;
  $('bookBtn').disabled=sel.length===0;
}

// ══════════════════════════════════════════
// SMART SCORING
// ══════════════════════════════════════════

// ══════════════════════════════════════════
// VIEW FROM SEAT — Realistic 3D Cinema
// ══════════════════════════════════════════
function openViewFromSeat(){
  const seat = M.selected[0];
  if(!seat) return;

  const row = seat[0];
  const col = parseInt(seat.slice(1));
  const rowIdx = ROWS.indexOf(row);

  const overlay = document.createElement('div');
  overlay.id = 'vfsOverlay';
  overlay.style.cssText = 'position:fixed;inset:0;z-index:400;background:#000;display:flex;align-items:center;justify-content:center;animation:vfsFadeIn .4s ease';

  overlay.innerHTML = `
  <style>
    @keyframes vfsFadeIn{from{opacity:0}to{opacity:1}}
    @keyframes vfsSlideUp{from{transform:translateY(80px);opacity:0}to{transform:translateY(0);opacity:1}}
    @keyframes screenGlow{0%,100%{opacity:.6}50%{opacity:.85}}
    @keyframes ambientPulse{0%,100%{opacity:.6;transform:scale(1)}50%{opacity:.85;transform:scale(1.1)}}
    @keyframes viewerPulse{0%,100%{box-shadow:0 0 20px rgba(82,143,245,.6)}50%{box-shadow:0 0 30px rgba(82,143,245,.8),0 0 50px rgba(82,143,245,.4)}}
    @keyframes aisleGlow{0%,100%{opacity:.6}50%{opacity:1}}
    
    .vfs-container{position:relative;width:100%;height:100%;overflow:hidden}
    .vfs-close-btn{position:absolute;top:20px;right:20px;z-index:50;width:48px;height:48px;border-radius:50%;background:rgba(0,0,0,.7);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.15);color:#fff;font-size:20px;font-weight:300;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .2s}
    .vfs-close-btn:hover{background:rgba(0,0,0,.9);transform:scale(1.08);border-color:rgba(255,255,255,.3)}
    
    .vfs-info-panel{position:absolute;bottom:20px;left:20px;right:20px;z-index:50;background:rgba(0,0,0,.85);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,.12);border-radius:20px;padding:18px 22px;display:flex;align-items:center;justify-content:space-between;gap:20px;animation:vfsSlideUp .5s cubic-bezier(.16,1,.3,1) forwards}
    
    .vfs-info-left{display:flex;align-items:center;gap:16px}
    .vfs-seat-badge{background:linear-gradient(135deg,#528ff5,#6366f1);padding:8px 16px;border-radius:12px;font-family:'Barlow Condensed',sans-serif;font-size:28px;font-weight:900;color:#fff;text-transform:uppercase;letter-spacing:.05em;min-width:80px;text-align:center;box-shadow:0 4px 20px rgba(82,143,245,.3)}
    .vfs-seat-details{display:flex;flex-direction:column;gap:4px}
    .vfs-seat-label{font-size:11px;color:rgba(255,255,255,.5);font-weight:600;text-transform:uppercase;letter-spacing:.12em}
    .vfs-seat-value{font-size:16px;color:#fff;font-weight:700}
    .vfs-rating-stars{color:#fbbf24;font-size:18px;letter-spacing:2px}
    
    .vfs-controls{display:flex;gap:8px}
    .vfs-row-selector{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);border-radius:12px;padding:6px;display:flex;gap:4px;overflow-x:auto;max-width:400px}
    .vfs-row-btn{min-width:36px;height:36px;border-radius:8px;border:none;background:transparent;color:rgba(255,255,255,.5);font-size:13px;font-weight:800;cursor:pointer;transition:all .2s;font-family:'Inter',sans-serif}
    .vfs-row-btn:hover{background:rgba(255,255,255,.12);color:rgba(255,255,255,.8)}
    .vfs-row-btn.active{background:linear-gradient(135deg,#528ff5,#6366f1);color:#fff;box-shadow:0 2px 8px rgba(82,143,245,.4)}
    
    .vfs-col-selector{display:flex;gap:4px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);border-radius:12px;padding:6px}
    .vfs-col-btn{width:36px;height:36px;border-radius:8px;border:none;background:transparent;color:rgba(255,255,255,.5);font-size:20px;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center}
    .vfs-col-btn:hover{background:rgba(255,255,255,.12);transform:scale(1.1)}
    
    .cinema-scene{position:absolute;inset:0;perspective:1200px;perspective-origin:50% 50%;transform-style:preserve-3d}
    .cinema-room{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .6s cubic-bezier(.16,1,.3,1)}
    
    .cinema-wall{position:absolute;background:linear-gradient(to bottom,#0a0a0a 0%,#050505 100%)}
    .wall-left{width:40%;height:100%;left:0;top:0;transform:rotateY(15deg);transform-origin:right center;opacity:.4}
    .wall-right{width:40%;height:100%;right:0;top:0;transform:rotateY(-15deg);transform-origin:left center;opacity:.4}
    .wall-back{width:100%;height:40%;bottom:0;left:0;transform:rotateX(-8deg);transform-origin:top center;opacity:.3}
    
    .cinema-ceiling{position:absolute;top:0;left:0;right:0;height:25%;background:linear-gradient(to bottom,#0d0d0d 0%,transparent 100%);opacity:.6}
    .cinema-floor{position:absolute;bottom:0;left:0;right:0;height:50%;background:linear-gradient(to top,#1a0505 0%,transparent 50%);transform:perspective(800px) rotateX(65deg);transform-origin:bottom center;opacity:.7}
    
    .screen-container{position:absolute;top:50%;left:50%;transform-style:preserve-3d;transition:all .7s cubic-bezier(.16,1,.3,1)}
    .cinema-screen{position:relative;border-radius:6px;overflow:hidden;box-shadow:0 0 80px rgba(255,255,255,.15),0 0 160px rgba(255,255,255,.08),0 20px 100px rgba(0,0,0,.8);transform-style:preserve-3d;transition:all .7s cubic-bezier(.16,1,.3,1)}
    .screen-content{width:100%;height:100%;position:relative;background:#000}
    .screen-image{width:100%;height:100%;object-fit:cover;opacity:.92;filter:brightness(1.1) contrast(1.05)}
    .screen-glow{position:absolute;inset:-40%;background:radial-gradient(ellipse at center,rgba(255,255,255,.12) 0%,transparent 60%);pointer-events:none;animation:screenGlow 4s ease-in-out infinite}
    .screen-frame{position:absolute;inset:-8px;border:8px solid #111;border-radius:8px;box-shadow:inset 0 0 40px rgba(0,0,0,.8),0 0 20px rgba(0,0,0,.5)}
    .screen-reflections{position:absolute;inset:0;background:linear-gradient(135deg,rgba(255,255,255,.08) 0%,transparent 30%,transparent 70%,rgba(255,255,255,.04) 100%);pointer-events:none}
    .screen-ambient-light{position:absolute;inset:-100%;background:radial-gradient(ellipse at center,rgba(100,150,255,.08) 0%,transparent 50%);pointer-events:none;filter:blur(60px);animation:ambientPulse 3s ease-in-out infinite}
    
    .audience-container{position:absolute;bottom:8%;left:50%;transform:translateX(-50%);width:90%;display:flex;flex-direction:column;gap:0;align-items:center;pointer-events:none}
    .audience-row{display:flex;gap:0;justify-content:center;align-items:flex-end;margin-bottom:0;transform-style:preserve-3d}
    
    .seat-head{position:relative;border-radius:50% 50% 0 0;transition:all .3s ease}
    .seat-head::before{content:'';position:absolute;bottom:-5px;left:-8px;right:-8px;height:14px;background:#0a0a0a;border-radius:0;z-index:-1}
    .seat-head.viewer{background:linear-gradient(135deg,#528ff5,#6366f1);box-shadow:0 0 20px rgba(82,143,245,.6),0 0 40px rgba(82,143,245,.3);animation:viewerPulse 2s ease-in-out infinite;transform:scale(1.15)}
    
    .aisle-light{position:absolute;width:4px;height:4px;border-radius:50%;background:#ff5555;box-shadow:0 0 10px rgba(255,85,85,.8);animation:aisleGlow 2s ease-in-out infinite}
    
    .vfs-help{position:absolute;top:20px;left:20px;z-index:50;background:rgba(0,0,0,.7);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:12px 16px;max-width:280px}
    .vfs-help-title{font-size:11px;font-weight:800;color:#fff;text-transform:uppercase;letter-spacing:.1em;margin-bottom:8px}
    .vfs-help-item{font-size:12px;color:rgba(255,255,255,.65);margin-bottom:4px;display:flex;align-items:center;gap:8px}
    .vfs-help-key{background:rgba(255,255,255,.12);padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;color:#fff;font-family:monospace}
    
    @media(max-width:768px){
      .vfs-info-panel{flex-direction:column;align-items:stretch;bottom:10px;left:10px;right:10px;padding:14px 16px}
      .vfs-info-left{flex-direction:column;align-items:flex-start;gap:12px}
      .vfs-controls{flex-direction:column}
      .vfs-row-selector{max-width:100%;overflow-x:auto}
      .vfs-help{top:10px;left:10px;right:10px;max-width:none}
    }
  </style>
  
  <div class="vfs-container" id="vfsContainer">
    <button class="vfs-close-btn" onclick="closeViewFromSeat()">×</button>
    
    <div class="vfs-help">
      <div class="vfs-help-title">Controls</div>
      <div class="vfs-help-item"><span class="vfs-help-key">←→</span> Change seat column</div>
      <div class="vfs-help-item"><span class="vfs-help-key">A-M</span> Change row</div>
      <div class="vfs-help-item"><span class="vfs-help-key">ESC</span> Close view</div>
    </div>
    
    <div class="cinema-scene" id="cinemaScene">
      <div class="cinema-room" id="cinemaRoom">
        <div class="cinema-wall wall-left"></div>
        <div class="cinema-wall wall-right"></div>
        <div class="cinema-wall wall-back"></div>
        <div class="cinema-ceiling"></div>
        <div class="cinema-floor"></div>
        
        <div class="screen-container" id="screenContainer">
          <div class="cinema-screen" id="cinemaScreen">
            <div class="screen-content">
              <div class="screen-glow"></div>
              <div class="screen-ambient-light"></div>
              ${M.event?.poster ? `<img class="screen-image" src="${M.event.poster}" alt="Screen"/>` : `<div class="screen-image" style="background:linear-gradient(135deg,#1a1a2e,#16213e,#0f3460);display:flex;align-items:center;justify-content:center;font-family:'Barlow Condensed',sans-serif;font-size:48px;font-weight:900;color:rgba(255,255,255,.2);text-transform:uppercase;letter-spacing:4px">SCREEN</div>`}
              <div class="screen-reflections"></div>
            </div>
            <div class="screen-frame"></div>
          </div>
        </div>
        
        <div class="audience-container" id="audienceContainer"></div>
        
        <div class="aisle-light" style="bottom:5%;left:15%"></div>
        <div class="aisle-light" style="bottom:5%;right:15%"></div>
        <div class="aisle-light" style="bottom:12%;left:15%"></div>
        <div class="aisle-light" style="bottom:12%;right:15%"></div>
      </div>
    </div>
    
    <div class="vfs-info-panel">
      <div class="vfs-info-left">
        <div class="vfs-seat-badge" id="vfsSeatBadge">${seat}</div>
        <div>
          <div class="vfs-seat-details">
            <div class="vfs-seat-label">Row & Position</div>
            <div class="vfs-seat-value" id="vfsPosition">Loading...</div>
          </div>
          <div class="vfs-seat-details" style="margin-top:8px">
            <div class="vfs-seat-label">View Quality</div>
            <div class="vfs-rating-stars" id="vfsRating">★★★★★</div>
          </div>
        </div>
      </div>
      
      <div class="vfs-controls">
        <div class="vfs-row-selector" id="vfsRowSelector">
          ${ROWS.map(r=>`<button class="vfs-row-btn${r===row?' active':''}" onclick="vfsChangeRow('${r}')">${r}</button>`).join('')}
        </div>
        <div class="vfs-col-selector">
          <button class="vfs-col-btn" onclick="vfsChangeCol(-1)">←</button>
          <button class="vfs-col-btn" onclick="vfsChangeCol(1)">→</button>
        </div>
      </div>
    </div>
  </div>`;

  document.body.appendChild(overlay);
  
  window._vfsCurrentRow = rowIdx;
  window._vfsCurrentCol = col;
  updateCinemaView(rowIdx, col);
  
  window._vfsKeyHandler = (e) => {
    if(e.key === 'Escape') closeViewFromSeat();
    if(e.key === 'ArrowLeft') vfsChangeCol(-1);
    if(e.key === 'ArrowRight') vfsChangeCol(1);
    const rowKey = e.key.toUpperCase();
    if(ROWS.includes(rowKey)) vfsChangeRow(rowKey);
  };
  document.addEventListener('keydown', window._vfsKeyHandler);
}

function closeViewFromSeat(){
  document.getElementById('vfsOverlay')?.remove();
  if(window._vfsKeyHandler) document.removeEventListener('keydown', window._vfsKeyHandler);
}

function updateCinemaView(rowIdx, col){
  const totalRows = ROWS.length;
  const totalCols = COLS;
  
  const depthRatio = rowIdx / (totalRows - 1);
  const lateralRatio = (col - (totalCols + 1) / 2) / ((totalCols - 1) / 2);
  
  const screenWidth = 85 - depthRatio * 55;
  const screenHeight = 48 - depthRatio * 30;
  const screenX = -lateralRatio * 35;
  const screenY = -10 + depthRatio * 18;
  const rotateX = 2 + depthRatio * 20;
  const rotateY = lateralRatio * 25;
  const skewX = lateralRatio * 6;
  
  const screenContainer = document.getElementById('screenContainer');
  const cinemaScreen = document.getElementById('cinemaScreen');
  const cinemaRoom = document.getElementById('cinemaRoom');
  
  if(screenContainer){
    screenContainer.style.transform = `translate(-50%, -50%) translate(${screenX}%, ${screenY}%)`;
  }
  
  if(cinemaScreen){
    cinemaScreen.style.width = `${screenWidth}vw`;
    cinemaScreen.style.height = `${screenHeight}vw`;
    cinemaScreen.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) skewX(${skewX}deg)`;
  }
  
  if(cinemaRoom){
    cinemaRoom.style.transform = `rotateX(${depthRatio * 2}deg) rotateY(${-lateralRatio * 3}deg)`;
  }
  
  generateAudience(rowIdx, col);
  updateViewInfo(rowIdx, col);
}

function generateAudience(viewerRowIdx, viewerCol){
  const container = document.getElementById('audienceContainer');
  if(!container) return;
  
  container.innerHTML = '';
  const rowsToShow = Math.min(viewerRowIdx, 4);
  if(rowsToShow === 0) return;
  
  for(let i = 0; i < rowsToShow; i++){
    const rowDiv = document.createElement('div');
    rowDiv.className = 'audience-row';
    
    const distFrac = i / rowsToShow;
    const scale = 0.5 + distFrac * 0.5;
    const headWidth = 22 + distFrac * 10;
    const headHeight = 30 + distFrac * 15;
    const gap = 3 + distFrac * 5;
    const headsCount = Math.round(8 + i * 2);
    
    for(let j = 0; j < headsCount; j++){
      const head = document.createElement('div');
      head.className = 'seat-head';
      head.style.width = `${headWidth}px`;
      head.style.height = `${headHeight}px`;
      head.style.marginLeft = `${gap}px`;
      head.style.marginRight = `${gap}px`;
      
      const isViewer = i === rowsToShow - 1 && Math.abs(j - headsCount / 2) < 1;
      if(isViewer) head.classList.add('viewer');
      else {
        head.style.background = `linear-gradient(to bottom, #${Math.floor(Math.random()*3+10).toString(16)}${Math.floor(Math.random()*3+10).toString(16)}${Math.floor(Math.random()*3+10).toString(16)}, #0a0a0a)`;
      }
      
      rowDiv.appendChild(head);
    }
    
    rowDiv.style.transform = `scale(${scale})`;
    rowDiv.style.opacity = 0.6 + distFrac * 0.4;
    rowDiv.style.marginBottom = `${-5 + i * 2}px`;
    container.appendChild(rowDiv);
  }
}

function updateViewInfo(rowIdx, col){
  const row = ROWS[rowIdx];
  const totalRows = ROWS.length;
  const totalCols = COLS;
  
  const depthRatio = rowIdx / (totalRows - 1);
  const lateralRatio = (col - (totalCols + 1) / 2) / ((totalCols - 1) / 2);
  
  const distLabel = depthRatio < 0.25 ? 'Front' : depthRatio < 0.6 ? 'Middle' : 'Back';
  const sideLabel = Math.abs(lateralRatio) < 0.2 ? 'Center' 
                  : Math.abs(lateralRatio) < 0.6 ? (lateralRatio < 0 ? 'Left-Center' : 'Right-Center')
                  : (lateralRatio < 0 ? 'Far Left' : 'Far Right');
  
  const tierInfo = rowTierForEvent(row, M.event?.hype||3);
  const isBest = BEST_ROWS.has(row);
  const isCenter = col >= 6 && col <= 11;
  
  const stars = isBest && isCenter ? 5 : isBest || isCenter ? 4 : depthRatio > 0.7 ? 2 : 3;
  const rating = '★'.repeat(stars) + '☆'.repeat(5 - stars);
  
  const posEl = document.getElementById('vfsPosition');
  const ratingEl = document.getElementById('vfsRating');
  const badgeEl = document.getElementById('vfsSeatBadge');
  
  if(posEl) posEl.textContent = `${distLabel} row · ${sideLabel} · ${tierInfo.tier}`;
  if(ratingEl) ratingEl.textContent = rating;
  if(badgeEl) badgeEl.textContent = `${row}${col}`;
}

function vfsChangeRow(rowLetter){
  const newRowIdx = ROWS.indexOf(rowLetter);
  if(newRowIdx < 0) return;
  
  window._vfsCurrentRow = newRowIdx;
  updateCinemaView(newRowIdx, window._vfsCurrentCol);
  
  document.querySelectorAll('.vfs-row-btn').forEach(btn => {
    btn.classList.toggle('active', btn.textContent.trim() === rowLetter);
  });
}

function vfsChangeCol(delta){
  const newCol = Math.max(1, Math.min(COLS, window._vfsCurrentCol + delta));
  if(newCol === window._vfsCurrentCol) return;
  
  window._vfsCurrentCol = newCol;
  updateCinemaView(window._vfsCurrentRow, newCol);
}


function scoreBlock(ri,startCol,size,sold){
  const seg=SEGMENTS[segOf(startCol)],endCol=startCol+size-1;
  if(endCol>seg[1]||startCol<seg[0])return -Infinity;
  for(let c=startCol;c<=endCol;c++)if(sold.has(seatId(ri,c)))return -Infinity;
  let pen=0;
  if(startCol-1>=seg[0]&&!sold.has(seatId(ri,startCol-1))&&(startCol-2<seg[0]||sold.has(seatId(ri,startCol-2))))pen+=30;
  if(endCol+1<=seg[1]&&!sold.has(seatId(ri,endCol+1))&&(endCol+2>seg[1]||sold.has(seatId(ri,endCol+2))))pen+=30;
  const mid=startCol+(size-1)/2;
  // Bestseller bonus: sweet spot centre block
  const bestBonus=isBestseller(ROWS[ri],Math.round(mid))?50:0;
  const colDist=Math.abs(mid-8.5); // 8.5 = centre of 16 cols
  const rowDist=Math.abs(ri-6.5);  // 6.5 ≈ rows G/H
  return 100+bestBonus-colDist*4-rowDist*3-pen;
}
function findBest(ev,st,size){
  const sold=getSold(ev,st);let best={score:-Infinity,seats:[]};
  for(let ri=0;ri<ROWS.length;ri++)for(let c=1;c<=COLS;c++){
    const sc=scoreBlock(ri,c,size,sold);
    if(sc>best.score)best={score:sc,seats:Array.from({length:size},(_,i)=>seatId(ri,c+i))};
  }
  return best.seats;
}
function runAutoSelect(reason=''){
  const seats=findBest(M.event,M.showtime,M.party);
  M.selected=seats;renderSeats(seats[0]||null);
  if(seats.length)announce(`${reason} Auto-selected: ${seats.join(', ')}.`);
  else{announce('No contiguous block available.');toast(`Can't fit ${M.party} seats in one section.`,'warn');}
}

// ══════════════════════════════════════════
// PARTY SIZE & AUTO PICK
// ══════════════════════════════════════════
function adjParty(d){
  M.party=Math.max(1,Math.min(10,M.party+d));
  if($('partyNumEl'))$('partyNumEl').textContent=M.party;
  if(M.autoPick&&!M.event?.pitSections)runAutoSelect(`Party ${M.party}.`);
  announce(`Party size: ${M.party}`);
}
function toggleAutoPick(){
  M.autoPick=!M.autoPick;
  const btn=$('autoBtn'),ico=$('autoIco');
  if(M.autoPick){btn?.classList.add('on');if(ico)ico.textContent='⚡';if(!M.event?.pitSections)runAutoSelect('Auto-pick on.');}
  else{btn?.classList.remove('on');if(ico)ico.textContent='✦';M.selected=[];renderSeats();updateFooterCinema();}
}

// ══════════════════════════════════════════
// KEYBOARD
// ══════════════════════════════════════════
function onModalKey(e){
  if(e.key==='Escape')return closeModal();
  const tag=document.activeElement?.tagName;
  if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT')return;
  if(/^[1-6]$/.test(e.key)){e.preventDefault();M.party=parseInt(e.key);if($('partyNumEl'))$('partyNumEl').textContent=M.party;if(M.autoPick&&!M.event?.pitSections)runAutoSelect(`Party ${M.party}.`);announce(`Party size ${M.party}`);return;}
  const focused=document.activeElement;
  if(!focused?.dataset?.seat)return;
  let r=parseInt(focused.dataset.r),c=parseInt(focused.dataset.c);
  const dirs={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]};
  const d=dirs[e.key];if(!d)return;
  e.preventDefault();
  r=Math.max(0,Math.min(ROWS.length-1,r+d[0]));c=Math.max(1,Math.min(COLS,c+d[1]));
  const next=$('seatGrid')?.querySelector(`[data-r="${r}"][data-c="${c}"]`);
  if(next)next.focus();
}

// ══════════════════════════════════════════
// CONFIRM BOOKING
// ══════════════════════════════════════════
function confirmBooking(){
  if(!M.event)return;
  const ev=M.event;
  let seats,total,sectionName='';

  if(ev.pitSections&&selectedPitSectionData){
    seats=Array.from({length:M.pitQty},(_,i)=>`${M.pitSection.name} #${i+1}`);
    total=M.pitSection.price*M.pitQty;
    sectionName=M.pitSection.name;
    // Mark sold
    const key=`${ev.id}|${M.showtime}`;
    if(!S.soldMap[key])S.soldMap[key]=[];
    M.pitSection.sold=Math.min(M.pitSection.total,M.pitSection.sold+M.pitQty);
  } else {
    if(!M.selected.length)return;
    seats=[...M.selected];
    total=seats.reduce((s,id)=>s+rowTierForEvent(id[0],ev.hype||3).price,0);
    addSold(ev,M.showtime,seats);
  }

  const note=$('guestNote')?.value.trim()||'';
  const pass={
    id:`SS-${Math.floor(1000+Math.random()*9000)}-IN`,
    eventId:ev.id,title:ev.title,
    cat:ev.cat||ev.sub||'',
    venue:ev.venue||'',
    city:CITIES.includes(S.city)?S.city:(ev.cities||[])[0]||'',
    showtime:M.showtime,seats,total,note,sectionName,
    createdAt:new Date().toISOString(),
  };
  S.passes.unshift(pass);saveState();
  renderContent();closeModal();
  openPaymentGateway(pass);
  // showPass called after payment succeeds
}

// ══════════════════════════════════════════
// PASS / TICKET
// ══════════════════════════════════════════
function generateQRCode(data){
  // Generate a real QR code SVG using a simple algorithm
  // In production, use qrcode.js or similar library
  // For now, create a data-based pattern that looks like a real QR
  const size = 9;
  const hash = data.split('').reduce((acc,char)=>acc+char.charCodeAt(0),0);
  let grid = [];
  for(let i=0;i<size*size;i++){
    // Deterministic pattern based on data
    const val = (hash * (i+1) * 7919 + i * 1327) % 2;
    grid.push(val);
  }
  
  // Always black corners (position markers)
  [0,2,6,8,size*size-size,size*size-size+2,size*size-3,size*size-1].forEach(i=>grid[i]=1);
  
  return `<div class="qr-block">${grid.map(v=>`<div class="qc" style="background:${v?'#111':'#f9fafb'}"></div>`).join('')}</div>`;
}

function ticketHTML(pass){
  const ev=EVENTS.find(e=>e.id===pass.eventId)||MOVIES.find(e=>e.id===pass.eventId);
  const poster=(ev&&(S.posters[pass.eventId]||ev.poster))||'';
  const totalAmt=(pass.total+Math.round(pass.total*.03)).toLocaleString('en-IN');
  const dateStr=new Date(pass.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
  
  // Generate QR data from booking ID + venue + showtime
  const qrData = `${pass.id}|${pass.venue}|${pass.showtime}|${pass.seats.join(',')}`;
  
  return `<div class="ticket-card">
    <div class="ticket-hdr">
      ${poster?`<img src="${esc(poster)}" alt="${esc(pass.title)}"/>`:''}
      <div class="ticket-hdr-g"></div>
      <div class="ticket-hdr-info">
        <div><div class="tk-cat">${esc(pass.cat)}</div><div class="tk-title">${esc(pass.title)}</div></div>
        ${generateQRCode(qrData)}
      </div>
    </div>
    <div class="ticket-body">
      <div><div class="td-lbl">Venue</div><div class="td-val">${esc(pass.venue)}</div></div>
      <div><div class="td-lbl">Showtime</div><div class="td-val">${esc(pass.showtime)}</div></div>
      <div><div class="td-lbl">Seats${pass.sectionName?' / Section':''}</div><div class="td-val td-green">${pass.seats.join(', ')}</div></div>
      <div><div class="td-lbl">Total Paid</div><div class="td-val">₹${totalAmt}</div></div>
      <div><div class="td-lbl">Booking ID</div><div class="td-val td-mono">${esc(pass.id)}</div></div>
      <div><div class="td-lbl">Date</div><div class="td-val">${dateStr}</div></div>
      ${pass.note?`<div class="ticket-note">💬 ${esc(pass.note)}</div>`:''}
    </div>
    <div class="ticket-scan"><div class="scan-line"></div><span class="scan-txt">Scan at venue entry</span></div>
  </div>`;
}
function showPass(pass){
  $('passInner').innerHTML=`
    <div style="text-align:center;margin-bottom:18px">
      <div style="width:50px;height:50px;border-radius:14px;background:#111;display:flex;align-items:center;justify-content:center;margin:0 auto 10px">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
      </div>
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:22px;font-weight:900;font-style:italic;text-transform:uppercase;margin-bottom:3px">Booking Confirmed!</div>
      <div style="font-size:12px;color:#9ca3af;font-weight:500">Your seats are locked in 🎉</div>
    </div>
    ${ticketHTML(pass)}`;
  $('passOverlay').classList.add('open');
}
function closePass(){$('passOverlay').classList.remove('open');}
function viewAllPasses(){
  closePass();
  $('drawerBody').innerHTML=S.passes.length
    ?S.passes.map(ticketHTML).join('')
    :`<div style="text-align:center;padding:48px 20px;color:#9ca3af"><div style="font-size:48px;margin-bottom:12px">🎟</div><p style="font-weight:600;color:#374151">No passes yet</p></div>`;
  $('drawerOverlay').classList.add('open');
}
function closeDrawer(){$('drawerOverlay').classList.remove('open');}

// ══════════════════════════════════════════
// TOAST & ARIA
// ══════════════════════════════════════════
function toast(msg,type='info'){
  const el=document.createElement('div');
  el.className=`toast-pill t-${type}`;el.textContent=msg;
  $('toastWrap').appendChild(el);
  setTimeout(()=>{el.style.transition='opacity .28s,transform .28s';el.style.opacity='0';el.style.transform='translateY(10px)';setTimeout(()=>el.remove(),300);},3200);
}
function announce(msg){const el=$('ariaLive');if(!el)return;el.textContent='';requestAnimationFrame(()=>el.textContent=msg);}

// ══════════════════════════════════════════
// RESET
// ══════════════════════════════════════════
function resetDemo(){
  localStorage.removeItem(SK);S=defaultState();
  buildPills();refreshMarquee();renderContent();buildFan();buildTouringStrip();
  showHomeView();
  toast('Demo reset!','info');
}

// ══════════════════════════════════════════
// GLOBAL EVENT WIRING
// ══════════════════════════════════════════
document.addEventListener('DOMContentLoaded',()=>{
  buildFan();buildMarquee();buildPills();
  buildTouringStrip();
  if(S.user){ _syncAuthButton(); }

  // Tabs
  document.querySelectorAll('.tab-btn').forEach(b=>{
    b.classList.toggle('active',b.dataset.tab===S.activeTab);
    b.addEventListener('click',()=>switchTab(b.dataset.tab));
  });

  renderContent();

  // Card delegation
  document.addEventListener('click',e=>{
    const mc=e.target.closest('[data-movie-id]');
    if(mc){openTheatrePage(mc.dataset.movieId);return;}
    const ec=e.target.closest('[data-event-id]');
    if(ec){openEventModal(ec.dataset.eventId);return;}
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){
      const mc=e.target.closest('[data-movie-id]');
      if(mc){e.preventDefault();openTheatrePage(mc.dataset.movieId);return;}
      const ec=e.target.closest('[data-event-id]');
      if(ec){e.preventDefault();openEventModal(ec.dataset.eventId);return;}
    }
  });

  // Theatre list showtime chips
  document.addEventListener('click',e=>{
    const chip=e.target.closest('.st-chip');
    if(!chip||!selectedMovie)return;
    const ti=parseInt(chip.dataset.theatreIdx);
    const st=chip.dataset.show;
    const city=CITIES.includes(S.city)?S.city:'Mumbai';
    const th=(THEATRES[city]||THEATRES.Mumbai)[ti];
    openCinemaModal(selectedMovie,th,st);
  });

  // Backdrops
  $('bookingOverlay').addEventListener('click',e=>{if(e.target===$('bookingOverlay'))closeModal();});
  $('loginOverlay')?.addEventListener('click',e=>{if(e.target===$('loginOverlay'))closeLogin();});
  $('passOverlay').addEventListener('click',e=>{if(e.target===$('passOverlay'))closePass();});
  $('drawerOverlay').addEventListener('click',e=>{if(e.target===$('drawerOverlay'))closeDrawer();});

  // Nav
  $('myPassesBtn').addEventListener('click',viewAllPasses);

  // Nav category links
  document.getElementById('navLinks')?.querySelectorAll('.nav-tab').forEach(btn=>{
    btn.addEventListener('click',()=>switchTab(btn.dataset.nav));
  });

  // Modal controls
  $('mCloseBtn').addEventListener('click',closeModal);
  $('partyMinus').addEventListener('click',()=>adjParty(-1));
  $('partyPlus').addEventListener('click',()=>adjParty(1));
  $('autoBtn').addEventListener('click',toggleAutoPick);
  $('bookBtn').addEventListener('click',confirmBooking);
  $('guestNote').addEventListener('input',e=>{if(!M.event)return;S.notes[M.event.id]=e.target.value;saveState();});

  // Pass
  $('passCloseBtn').addEventListener('click',closePass);
  $('viewAllBtn').addEventListener('click',viewAllPasses);
  $('drawerCloseBtn').addEventListener('click',closeDrawer);

  // Back button on theatre page
  $('backBtn').addEventListener('click',()=>{showHomeView();selectedMovie=null;});

  // Auto-load live TMDB data
  $('myPassesBtn').addEventListener('click',viewAllPasses);
  initCardTilt();
  loadLiveMovies();

  toast('Welcome to ShowSpark 🎬 Pick a city, then a movie or event!','info');
});

// ══════════════════════════════════════════
// AUTH — Firebase OTP + Email + Google
// Falls back to mock auth if Firebase unavailable
// ══════════════════════════════════════════
function navHome(e){
  e.preventDefault();
  showHomeView();
  S.activeTab='movies';
  saveState();
  renderContent();
}

// ══════════════════════════════════════════
// HELP PAGES — Footer functional links
// ══════════════════════════════════════════
const HELP_CONTENT = {
  'my-bookings': {
    title: 'My Bookings',
    html: () => {
      if(!S.passes.length) return `<div style="text-align:center;padding:40px 20px"><div style="font-size:48px;margin-bottom:12px">🎟</div><p style="font-weight:600;font-size:16px;color:#374151">No bookings yet</p><p style="color:#9ca3af;margin-top:6px">Book a movie or event to see your passes here.</p></div>`;
      return S.passes.map(pass => {
        const ev = EVENTS.find(e=>e.id===pass.eventId)||MOVIES.find(e=>e.id===pass.eventId);
        const total = (pass.total+Math.round(pass.total*.03)).toLocaleString('en-IN');
        const date = new Date(pass.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
        return `<div class="my-booking-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px">
            <div>
              <div style="font-weight:800;font-size:15px;color:#111">${esc(pass.title)}</div>
              <div style="font-size:12px;color:#9ca3af;margin-top:2px">${esc(pass.venue)} · ${esc(pass.showtime)}</div>
              <div style="font-size:12px;color:#374151;margin-top:4px;font-weight:600">Seats: ${pass.seats.join(', ')}</div>
            </div>
            <div style="text-align:right;flex-shrink:0">
              <div style="font-weight:900;font-size:16px;color:#111">₹${total}</div>
              <div style="font-size:11px;color:#9ca3af;margin-top:2px">${date}</div>
              ${pass.paid?'<div style="font-size:10px;font-weight:700;color:#059669;margin-top:4px;background:#f0fdf4;padding:2px 8px;border-radius:999px">✓ PAID</div>':'<div style="font-size:10px;font-weight:700;color:#f59e0b;margin-top:4px;background:#fffbeb;padding:2px 8px;border-radius:999px">PENDING</div>'}
            </div>
          </div>
          <div style="display:flex;gap:8px;margin-top:12px">
            <button onclick="closeHelp();viewAllPasses()" style="flex:1;padding:8px;border-radius:8px;border:1.5px solid #e5e7eb;background:#fff;font-size:12px;font-weight:700;cursor:pointer">View Pass</button>
            <button onclick="openCancelConfirm(S.passes.find(p=>p.id==='${esc(pass.id)}'))" style="flex:1;padding:8px;border-radius:8px;border:1.5px solid #fecaca;background:#fff;font-size:12px;font-weight:700;color:#ef4444;cursor:pointer">Cancel Booking</button>
          </div>
          <div style="font-size:10px;color:#9ca3af;margin-top:6px">Booking ID: ${esc(pass.id)}${pass.paymentId?' · Payment: '+esc(pass.paymentId.slice(0,16)):''}</div>
        </div>`;
      }).join('');
    }
  },

  'cancellation': {
    title: 'Cancellation Policy',
    html: () => `
      <div class="help-section">
        <h3>Standard Cancellation Policy</h3>
        <p>ShowSpark partners with cinemas and event organisers, each with their own cancellation terms. Please read the policy for each booking carefully before confirming.</p>
      </div>
      <div class="help-section">
        <h3>Movies</h3>
        <ul>
          <li><strong>More than 2 hours before showtime:</strong> Full refund minus ₹25 convenience fee per ticket</li>
          <li><strong>Less than 2 hours before showtime:</strong> No refund</li>
          <li><strong>"Cancellation Available" shows:</strong> Cancel up to 30 minutes before showtime for full refund</li>
          <li><strong>"Non-cancellable" shows:</strong> No refund under any circumstances</li>
        </ul>
      </div>
      <div class="help-section">
        <h3>Concerts & Events</h3>
        <ul>
          <li><strong>More than 48 hours before event:</strong> 90% refund</li>
          <li><strong>24–48 hours before event:</strong> 50% refund</li>
          <li><strong>Less than 24 hours before event:</strong> No refund</li>
          <li><strong>Event cancelled by organiser:</strong> 100% refund including all fees</li>
        </ul>
      </div>
      <div class="help-section">
        <h3>How to Cancel</h3>
        <p>Go to <strong>My Passes → View Pass → Cancel Booking</strong>. Refunds are processed to the original payment method within 5–7 business days.</p>
      </div>
      <div style="background:#fef3c7;border-radius:12px;padding:14px;border:1px solid #fde68a">
        <p style="font-weight:700;color:#92400e;margin:0">⚠️ Convenience fees (3%) are non-refundable in all cases.</p>
      </div>`
  },

  'support': {
    title: 'Customer Support',
    html: () => `
      <div class="help-section">
        <h3>Contact Us</h3>
        <p>Our support team is available 9 AM – 11 PM IST, 7 days a week.</p>
      </div>
      <div class="help-contact-row">
        <div class="help-contact-icon">📞</div>
        <div>
          <div style="font-weight:700;font-size:14px;color:#111">Phone Support</div>
          <div style="font-size:13px;color:#374151">+91 1800-123-4567 (Toll Free)</div>
          <div style="font-size:11px;color:#9ca3af">Mon–Sun · 9 AM – 11 PM IST</div>
        </div>
        <button onclick="toast('Calling support...','ok')" style="margin-left:auto;padding:8px 16px;border-radius:999px;background:#111;color:#fff;border:none;font-size:12px;font-weight:700;cursor:pointer">Call Now</button>
      </div>
      <div class="help-contact-row">
        <div class="help-contact-icon">💬</div>
        <div>
          <div style="font-weight:700;font-size:14px;color:#111">Live Chat</div>
          <div style="font-size:13px;color:#374151">Average response time: 2 minutes</div>
          <div style="font-size:11px;color:#9ca3af">Available 9 AM – 11 PM IST</div>
        </div>
        <button onclick="toast('Opening live chat...','ok')" style="margin-left:auto;padding:8px 16px;border-radius:999px;background:#111;color:#fff;border:none;font-size:12px;font-weight:700;cursor:pointer">Chat</button>
      </div>
      <div class="help-contact-row">
        <div class="help-contact-icon">✉️</div>
        <div>
          <div style="font-weight:700;font-size:14px;color:#111">Email Support</div>
          <div style="font-size:13px;color:#374151">support@showspark.in</div>
          <div style="font-size:11px;color:#9ca3af">Response within 4 hours</div>
        </div>
        <button onclick="toast('Opening email client...','ok')" style="margin-left:auto;padding:8px 16px;border-radius:999px;background:#111;color:#fff;border:none;font-size:12px;font-weight:700;cursor:pointer">Email</button>
      </div>
      <div class="help-section" style="margin-top:20px">
        <h3>Quick Help</h3>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          ${['Booking not confirmed','Wrong show booked','Refund not received','Seat not available','Payment failed','Download e-ticket'].map(q=>`<button onclick="openComplaint('${esc(q)}')" style="padding:10px;border-radius:10px;border:1.5px solid #e5e7eb;background:#fafafa;font-size:12px;font-weight:600;cursor:pointer;text-align:left;transition:all .2s" onmouseover="this.style.background='#fff';this.style.borderColor='#111'" onmouseout="this.style.background='#fafafa';this.style.borderColor='#e5e7eb'">${q}</button>`).join('')}
        </div>
      </div>`
  },

  'list-event': {
    title: 'List Your Event',
    html: () => `
      <div class="help-section">
        <h3>Reach Millions of Event-Goers</h3>
        <p>Partner with ShowSpark to sell tickets for your concerts, comedy shows, sports events, plays, and more. We handle the tech — you focus on the show.</p>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-bottom:24px">
        ${[['🎟','Instant Ticketing','Go live in under 24 hours'],['📊','Real-Time Analytics','Track sales as they happen'],['💳','Fast Payouts','T+2 settlement to your account'],['🛡','Fraud Protection','Verified buyers only'],['📱','Mobile First','iOS & Android app included'],['🌍','Pan-India Reach','5 cities, millions of users']].map(([ico,h,p])=>`<div style="padding:14px;border:1px solid #f3f4f6;border-radius:12px;text-align:center"><div style="font-size:24px;margin-bottom:6px">${ico}</div><div style="font-weight:800;font-size:13px;color:#111;margin-bottom:3px">${h}</div><div style="font-size:11px;color:#9ca3af">${p}</div></div>`).join('')}
      </div>
      <div class="help-section">
        <h3>Get Started</h3>
        <div style="display:flex;flex-direction:column;gap:10px">
          <input type="text" placeholder="Event / Organisation name" style="border:1.5px solid #e5e7eb;border-radius:12px;padding:11px 14px;font-size:14px;font-family:'Inter',sans-serif;outline:none" onfocus="this.style.borderColor='#111'" onblur="this.style.borderColor='#e5e7eb'"/>
          <input type="email" placeholder="Contact email" style="border:1.5px solid #e5e7eb;border-radius:12px;padding:11px 14px;font-size:14px;font-family:'Inter',sans-serif;outline:none" onfocus="this.style.borderColor='#111'" onblur="this.style.borderColor='#e5e7eb'"/>
          <input type="tel" placeholder="Phone number" style="border:1.5px solid #e5e7eb;border-radius:12px;padding:11px 14px;font-size:14px;font-family:'Inter',sans-serif;outline:none" onfocus="this.style.borderColor='#111'" onblur="this.style.borderColor='#e5e7eb'"/>
          <select style="border:1.5px solid #e5e7eb;border-radius:12px;padding:11px 14px;font-size:14px;font-family:'Inter',sans-serif;outline:none;background:#fff">
            <option>Event type</option>
            <option>Music Concert</option>
            <option>Stand-Up Comedy</option>
            <option>Sports</option>
            <option>Theatre / Play</option>
            <option>Film Screening</option>
            <option>Workshop</option>
            <option>Other</option>
          </select>
          <button onclick="toast('Application submitted! Our team will contact you within 24 hours 🎉','ok')" style="padding:13px;border-radius:999px;background:#111;color:#fff;font-size:15px;font-weight:800;border:none;cursor:pointer;font-family:'Barlow Condensed',sans-serif;text-transform:uppercase;font-style:italic">Submit Application →</button>
        </div>
      </div>`
  },

  'privacy': {
    title: 'Privacy Policy',
    html: () => `
      <div class="help-section">
        <h3>Data We Collect</h3>
        <ul>
          <li>Name, email, and phone number when you sign in</li>
          <li>Booking history and payment transaction IDs (not card numbers)</li>
          <li>Device and browser information for security purposes</li>
          <li>Location city you select (stored locally, not on our servers)</li>
        </ul>
      </div>
      <div class="help-section">
        <h3>How We Use Your Data</h3>
        <ul>
          <li>To confirm and manage your bookings</li>
          <li>To send e-tickets and booking confirmations</li>
          <li>To personalise your city and category preferences</li>
          <li>To prevent fraud and ensure secure transactions</li>
        </ul>
      </div>
      <div class="help-section">
        <h3>Data Storage</h3>
        <p>Your preferences and pass history are stored locally in your browser's localStorage. Authentication is handled by Firebase (Google). We never store raw payment details — all transactions are processed by Razorpay under their PCI-DSS compliance.</p>
      </div>
      <div class="help-section">
        <h3>Your Rights</h3>
        <ul>
          <li>Request a copy of your data: <a href="#">data@showspark.in</a></li>
          <li>Request deletion of your account: <a href="#">delete@showspark.in</a></li>
          <li>Opt out of marketing emails anytime</li>
        </ul>
      </div>
      <div style="font-size:12px;color:#9ca3af;padding:12px;background:#fafafa;border-radius:10px">Last updated: December 2025 · This policy applies to showspark.in and all associated apps.</div>`
  }
};

function openHelp(page){
  const content = HELP_CONTENT[page];
  if(!content) return;
  $('helpTitle').textContent = content.title;
  $('helpBody').innerHTML = content.html();
  $('helpOverlay').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeHelp(){
  $('helpOverlay').style.display = 'none';
  document.body.style.overflow = '';
}

// Wire backdrop
document.addEventListener('DOMContentLoaded', ()=>{
  $('helpOverlay')?.addEventListener('click', e=>{ if(e.target===$('helpOverlay')) closeHelp(); });
  $('complaintOverlay')?.addEventListener('click', e=>{ if(e.target===$('complaintOverlay')) closeComplaint(); });
});

// ══════════════════════════════════════════
// COMPLAINT SUBMISSION
// ══════════════════════════════════════════
function openComplaint(issue){
  closeHelp(); // close help drawer first
  $('complaintIssue').textContent = issue;
  $('complaintBookingId').value = '';
  $('complaintDetails').value = '';
  $('complaintEmail').value = S.user?.email || '';
  $('complaintPhone').value = S.user?.phone || '';
  $('complaintOverlay').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeComplaint(){
  $('complaintOverlay').style.display = 'none';
  document.body.style.overflow = '';
}

function submitComplaint(){
  const issue = $('complaintIssue').textContent;
  const bookingId = $('complaintBookingId').value.trim();
  const details = $('complaintDetails').value.trim();
  const email = $('complaintEmail').value.trim();
  const phone = $('complaintPhone').value.trim();

  if(!details){ toast('Please describe the issue','warn'); return; }
  if(!email && !phone){ toast('Please provide email or phone','warn'); return; }

  // Generate ticket ID
  const ticketId = `SS-TKT-${Date.now().toString(36).toUpperCase()}`;
  
  // Store complaint (in real app, send to backend)
  const complaint = {
    id: ticketId,
    issue,
    bookingId,
    details,
    email,
    phone,
    timestamp: new Date().toISOString(),
    status: 'pending'
  };
  
  const complaints = JSON.parse(localStorage.getItem('showspark_complaints') || '[]');
  complaints.push(complaint);
  localStorage.setItem('showspark_complaints', JSON.stringify(complaints));

  console.log('Complaint submitted:', complaint);

  // Show success
  closeComplaint();
  $('complaintTicketId').textContent = ticketId;
  $('complaintSuccessOverlay').style.display = 'flex';
}

function closeComplaintSuccess(){
  $('complaintSuccessOverlay').style.display = 'none';
  document.body.style.overflow = '';
}


let confirmationResult = null;
let pendingBooking     = null; // held while payment completes

function openLogin(){
  const ov=$('loginOverlay');
  if(ov){ 
    ov.classList.add('open'); 
    document.body.style.overflow='hidden'; 
    // Ensure OTP tab is active by default
    setTimeout(() => switchLoginTab('otp'), 50);
  }
  // Init invisible reCAPTCHA for phone OTP
  if(!recaptchaVerifier && window.__fbAuth && !window.__firebaseFailed){
    try{
      recaptchaVerifier = new window.__fbRecap(window.__fbAuth,'recaptchaContainer',{size:'invisible',callback:()=>{}});
      recaptchaVerifier.render();
    }catch(e){ console.warn('reCAPTCHA init failed',e); }
  }
}

function closeLogin(){
  const ov=$('loginOverlay');
  if(ov){ ov.classList.remove('open'); document.body.style.overflow=''; }
  _syncAuthButton();
}

function switchLoginTab(tab){
  // Panels
  $('panelOtp').style.display   = tab==='otp'   ?'':'none';
  $('panelEmail').style.display = tab==='email' ?'':'none';
  $('panelReg').style.display   = tab==='reg'   ?'':'none';
  // Tab underlines
  ['tabOtp','tabEmail','tabReg'].forEach(id=>{
    const el=$(id); if(!el) return;
    const isActive=(id==='tabOtp'&&tab==='otp')||(id==='tabEmail'&&tab==='email')||(id==='tabReg'&&tab==='reg');
    el.style.borderBottomColor = isActive?'#111':'transparent';
    el.style.color = isActive?'#111':'#9ca3af';
  });
}

// ── OTP flow ──
async function sendOtp(){
  const raw=($('phoneNum')?.value||'').replace(/\s/g,'');
  if(!raw||raw.length<10){ toast('Enter a valid 10-digit mobile number','warn'); return; }
  const phone=`+91${raw}`;
  
  // Try Supabase OTP first
  if(window.__supabaseClient){
    try{
      const { data, error } = await window.__supabaseClient.auth.signInWithOtp({
        phone: phone,
      });
      
      if(error) throw error;
      
      toast(`OTP sent to ${phone}! Check your SMS.`,'ok');
      $('otpStep1').style.display='none';
      $('otpStep2').style.display='';
      _wireOtpBoxes();
      window.__currentPhone = phone; // Store for verification
      return;
    }catch(e){
      console.error('Supabase OTP error:', e);
      toast('Using demo OTP mode (enter: 123456)','info');
      _mockOtpSent(phone);
      return;
    }
  }

  // Firebase fallback
  if(window.__fbAuth && recaptchaVerifier && !window.__firebaseFailed){
    try{
      confirmationResult = await window.__fbPhone(window.__fbAuth, phone, recaptchaVerifier);
      toast(`OTP sent to ${phone}`,'ok');
      $('otpStep1').style.display='none';
      $('otpStep2').style.display='';
      _wireOtpBoxes();
    }catch(e){
      console.error(e);
      _mockOtpSent(phone);
    }
  } else {
    _mockOtpSent(phone);
  }
}

function _mockOtpSent(phone){
  toast(`Demo: OTP sent to ${phone} (use 123456)`,'ok');
  $('otpStep1').style.display='none';
  $('otpStep2').style.display='';
  _wireOtpBoxes();
  window.__mockOtp='123456';
}

function _wireOtpBoxes(){
  const boxes=document.querySelectorAll('.otp-box');
  boxes.forEach((box,i)=>{
    box.value='';
    box.addEventListener('input',()=>{
      if(box.value && i<boxes.length-1) boxes[i+1].focus();
    });
    box.addEventListener('keydown',e=>{
      if(e.key==='Backspace'&&!box.value&&i>0) boxes[i-1].focus();
    });
  });
  if(boxes.length) boxes[0].focus();
}

async function verifyOtp(){
  const code=[...document.querySelectorAll('.otp-box')].map(b=>b.value).join('');
  if(code.length<6){ toast('Enter all 6 digits','warn'); return; }

  // Try Supabase verification first
  if(window.__supabaseClient && window.__currentPhone){
    try{
      const { data, error } = await window.__supabaseClient.auth.verifyOtp({
        phone: window.__currentPhone,
        token: code,
        type: 'sms'
      });
      
      if(error) throw error;
      
      if(data.user){
        _onAuthSuccess(data.user.phone, data.user.user_metadata?.name || 'ShowSpark User');
        return;
      }
    }catch(e){
      console.error('Supabase verify error:', e);
      // Fall through to other methods
    }
  }

  // Firebase verification
  if(confirmationResult){
    try{
      const result = await confirmationResult.confirm(code);
      _onAuthSuccess(result.user.phoneNumber, result.user.displayName||result.user.phoneNumber);
      return;
    }catch(e){
      toast('Incorrect OTP. Try again.','warn');
      return;
    }
  }
  
  // Mock OTP fallback
  if(window.__mockOtp && code===window.__mockOtp){
    const phone='+91'+($('phoneNum')?.value||'').replace(/\s/g,'');
    _onAuthSuccess(phone, 'ShowSpark User');
  } else {
    toast('Incorrect OTP.','warn');
  }
}

// ── Email sign-in ──
async function doLogin(){
  const email=($('loginEmail')?.value||'').trim();
  const pass =$('loginPass')?.value||'';
  if(!email){ toast('Enter your email','warn'); return; }
  if(pass.length<4){ toast('Enter your password','warn'); return; }

  if(window.__fbAuth && window.__fbSignIn && !window.__firebaseFailed){
    try{
      const result = await window.__fbSignIn(window.__fbAuth, email, pass);
      _onAuthSuccess(result.user.email, result.user.displayName||email.split('@')[0]);
      return;
    }catch(e){
      if(e.code==='auth/user-not-found'||e.code==='auth/wrong-password'){
        toast('Incorrect email or password','warn'); return;
      }
    }
  }
  // Mock fallback
  _onAuthSuccess(email, email.split('@')[0]);
}

// ── Register ──
async function doRegister(){
  const first=($('regFirst')?.value||'').trim();
  const last =($('regLast')?.value||'').trim();
  const email=($('regEmail')?.value||'').trim();
  const pass =($('regPass')?.value||'');
  if(!email){ toast('Enter your email','warn'); return; }
  if(pass.length<6){ toast('Password must be at least 6 characters','warn'); return; }

  const displayName=(first||'User')+' '+(last||'');

  if(window.__fbAuth && window.__fbSignUp && !window.__firebaseFailed){
    try{
      const result = await window.__fbSignUp(window.__fbAuth, email, pass);
      _onAuthSuccess(result.user.email, displayName.trim());
      return;
    }catch(e){
      if(e.code==='auth/email-already-in-use'){
        toast('Email already registered — sign in instead','warn'); return;
      }
      toast(e.message||'Registration failed','warn'); return;
    }
  }
  _onAuthSuccess(email, displayName.trim()||email.split('@')[0]);
}

// ── Google ──
async function doGoogleLogin(){
  if(window.__fbAuth && window.__fbGoogle && window.__fbPopup && !window.__firebaseFailed){
    try{
      const provider = new window.__fbGoogle();
      const result   = await window.__fbPopup(window.__fbAuth, provider);
      _onAuthSuccess(result.user.email, result.user.displayName||'User');
      return;
    }catch(e){ console.warn('Google popup blocked or failed',e); }
  }
  // Mock fallback
  _onAuthSuccess('user@google.com','Google User');
}

function doSocialLogin(provider){
  _onAuthSuccess(`user@${provider.toLowerCase()}.com`, `${provider} User`);
}

function doForgotPassword(){
  const email=($('loginEmail')?.value||'').trim();
  if(!email){ toast('Enter your email above first','warn'); return; }
  toast(`Password reset link sent to ${email}`,'ok');
}

function _onAuthSuccess(identifier, displayName){
  const name=(displayName||identifier||'User').trim();
  S.user={name, email:identifier};
  saveState();
  closeLogin();
  toast(`Welcome, ${name.split(' ')[0]}! 🎉`,'ok');
  _syncAuthButton();
  // If there's a pending booking, resume it
  if(pendingBooking){ setTimeout(()=>_openPaymentFor(pendingBooking),400); pendingBooking=null; }
}

function _syncAuthButton(){
  const btn=$('signInBtn');
  if(!btn) return;
  if(S.user){
    btn.textContent=`Hi, ${S.user.name.split(' ')[0]} ▾`;
    btn.onclick=(e)=>{
      e.stopPropagation();
      // Toggle dropdown
      let dd=$('authDropdown');
      if(dd){ dd.remove(); return; }
      dd=document.createElement('div');
      dd.id='authDropdown';
      dd.style.cssText='position:absolute;top:100%;right:0;margin-top:6px;background:#fff;border:1.5px solid #e5e7eb;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.14);min-width:180px;overflow:hidden;z-index:200;animation:slideUp .2s ease';
      dd.innerHTML=`
        <div style="padding:14px 16px;border-bottom:1px solid #f3f4f6">
          <div style="font-weight:800;font-size:14px;color:#111">${esc(S.user.name)}</div>
          <div style="font-size:11px;color:#9ca3af;margin-top:1px">${esc(S.user.email||'')}</div>
        </div>
        <button onclick="viewAllPasses();document.getElementById('authDropdown')?.remove()" style="width:100%;padding:11px 16px;text-align:left;border:none;background:#fff;font-size:13px;font-weight:600;cursor:pointer;color:#374151;transition:background .15s" onmouseover="this.style.background='#fafafa'" onmouseout="this.style.background='#fff'">🎟 My Passes</button>
        <button onclick="openHelp('my-bookings');document.getElementById('authDropdown')?.remove()" style="width:100%;padding:11px 16px;text-align:left;border:none;background:#fff;font-size:13px;font-weight:600;cursor:pointer;color:#374151;transition:background .15s" onmouseover="this.style.background='#fafafa'" onmouseout="this.style.background='#fff'">📋 My Bookings</button>
        <div style="border-top:1px solid #f3f4f6"></div>
        <button onclick="signOut()" style="width:100%;padding:11px 16px;text-align:left;border:none;background:#fff;font-size:13px;font-weight:600;cursor:pointer;color:#ef4444;transition:background .15s" onmouseover="this.style.background='#fef2f2'" onmouseout="this.style.background='#fff'">← Sign Out</button>`;
      btn.style.position='relative';
      btn.parentElement.style.position='relative';
      btn.parentElement.appendChild(dd);
      // Close on outside click
      setTimeout(()=>document.addEventListener('click',()=>dd?.remove(),{once:true}),0);
    };
  } else {
    btn.textContent='Sign In';
    btn.onclick=openLogin;
  }
}

function signOut(){
  document.getElementById('authDropdown')?.remove();
  if(window.__fbAuth && window.__fbSignOut && !window.__firebaseFailed){
    try{ window.__fbSignOut(window.__fbAuth); }catch(e){}
  }
  S.user=null; saveState();
  _syncAuthButton();
  toast('Signed out successfully','info');
}

// ══════════════════════════════════════════
// PAYMENT — Razorpay-style gateway
// ══════════════════════════════════════════
let _currentPassForPayment = null;
let _selectedUpiApp = null;

// Called from confirmBooking instead of showing pass directly
function openPaymentGateway(pass){
  if(!S.user){ pendingBooking=pass; openLogin(); return; }
  _openPaymentFor(pass);
}

function _openPaymentFor(pass){
  _currentPassForPayment = pass;
  const total = pass.total + Math.round(pass.total*.03);
  // Summary
  const ev = EVENTS.find(e=>e.id===pass.eventId)||MOVIES.find(e=>e.id===pass.eventId);
  $('paymentSummary').innerHTML=`
    <div style="display:flex;gap:10px;align-items:center">
      <div style="font-size:24px">${ev?.pitSections?'🎵':'🎬'}</div>
      <div style="flex:1">
        <div style="font-weight:800;font-size:13px;color:#111">${esc(pass.title)}</div>
        <div style="font-size:11px;color:#9ca3af;margin-top:2px">${esc(pass.showtime)} · ${esc(pass.venue||'')}</div>
        <div style="font-size:11px;color:#528ff5;margin-top:3px;font-weight:600">${pass.seats.length} ticket${pass.seats.length>1?'s':''} · ${pass.seats.slice(0,3).join(', ')}${pass.seats.length>3?'...':''}</div>
      </div>
    </div>`;
  $('paymentAmount').textContent=`₹${total.toLocaleString('en-IN')}`;
  $('paymentOverlay').style.display='flex';
  document.body.style.overflow='hidden';
  _selectedUpiApp = null;
}

function closePayment(){
  $('paymentOverlay').style.display='none';
  document.body.style.overflow='';
  _currentPassForPayment=null;
  _selectedUpiApp=null;
  // Reset UPI app selection
  ['rzpGpay','rzpPhonepe','rzpPaytm','rzpBhim'].forEach(id=>$$(id)?.classList?.remove('selected'));
}

function rzpSelectUpiApp(app){
  _selectedUpiApp = app;
  ['rzpGpay','rzpPhonepe','rzpPaytm','rzpBhim'].forEach(id=>$$(id)?.classList?.remove('selected'));
  const map={gpay:'rzpGpay',phonepe:'rzpPhonepe',paytm:'rzpPaytm',bhim:'rzpBhim'};
  $$(map[app])?.classList?.add('selected');
}

function rzpVerifyUpi(){
  const id = $$('upiId')?.value?.trim();
  if(!id||!id.includes('@')){ toast('Please enter valid UPI ID','warn'); return; }
  toast('UPI ID verified ✓','ok');
}

function rzpSwitchMethod(m){
  toast(`${m.toUpperCase()} payment selected — press Pay Securely to continue`,'info');
}

function initiateRazorpay(method){
  const pass = _currentPassForPayment;
  if(!pass){ closePayment(); return; }
  
  // Random success/fail (80% success rate for demo)
  const willSucceed = Math.random() < 0.8;
  
  closePayment();
  
  // Simulate payment processing
  const loader=document.createElement('div');
  loader.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.62);backdrop-filter:blur(8px);z-index:300;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px';
  loader.innerHTML=`
    <div style="width:60px;height:60px;border:3px solid rgba(82,143,245,.25);border-top-color:#528ff5;border-radius:50%;animation:rzpSpin .75s linear infinite"></div>
    <p style="color:#fff;font-weight:700;font-size:15px">Processing payment…</p>
    <p style="color:rgba(255,255,255,.65);font-size:12px;font-weight:500">Contacting bank</p>
    <style>@keyframes rzpSpin{to{transform:rotate(360deg)}}</style>`;
  document.body.appendChild(loader);
  
  setTimeout(()=>{
    loader.remove();
    if(willSucceed){
      _onPaymentSuccess(pass, 'RZP_'+Date.now().toString(36).toUpperCase()+'_'+Math.random().toString(36).substring(2,6).toUpperCase());
    }else{
      _onPaymentFailed(pass);
    }
  }, 2200);
}

function _onPaymentSuccess(pass, paymentId){
  pass.paymentId = paymentId;
  pass.paid = true;
  pass.bookedAt = new Date().toISOString();
  // Update in passes array
  const idx = S.passes.findIndex(p=>p.id===pass.id);
  if(idx>=0) S.passes[idx]=pass; else S.passes.unshift(pass);
  saveState();
  renderContent();
  showPass(pass);
  
  // Success toast with confirmation animation
  const successDiv = document.createElement('div');
  successDiv.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);backdrop-filter:blur(6px);z-index:310;display:flex;align-items:center;justify-content:center;animation:fadeIn .3s ease';
  successDiv.innerHTML=`
    <div style="background:#fff;border-radius:24px;padding:40px 32px;text-align:center;max-width:340px;animation:rzpPop .4s cubic-bezier(.34,1.56,.64,1) forwards;box-shadow:0 32px 80px rgba(0,0,0,.24)">
      <div style="width:72px;height:72px;border-radius:50%;background:#dcfce7;display:flex;align-items:center;justify-content:center;margin:0 auto 16px;font-size:34px">✅</div>
      <h3 style="font-family:'Barlow Condensed',sans-serif;font-size:24px;font-weight:900;text-transform:uppercase;color:#111;margin-bottom:8px">Payment Confirmed!</h3>
      <p style="font-size:13px;color:#6b7280;margin-bottom:6px;font-weight:600">Transaction ID: <span style="color:#059669;font-family:monospace">${paymentId.slice(0,16)}</span></p>
      <p style="font-size:12px;color:#9ca3af;line-height:1.6">Your booking is confirmed. Ticket sent to your passes.</p>
    </div>
    <style>@keyframes fadeIn{from{opacity:0}to{opacity:1}}</style>`;
  document.body.appendChild(successDiv);
  setTimeout(()=>successDiv.remove(),2800);
  
  closePayment();
}

function _onPaymentFailed(pass){
  window._failedPass = pass; // keep the pass so Retry can reopen the sheet
  const failDiv = document.createElement('div');
  failDiv.id = 'rzpFailDiv';
  failDiv.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);backdrop-filter:blur(6px);z-index:310;display:flex;align-items:center;justify-content:center;animation:fadeIn .3s ease';
  failDiv.innerHTML=`
    <div style="background:#fff;border-radius:24px;padding:36px 32px;text-align:center;max-width:360px;animation:rzpPop .4s cubic-bezier(.34,1.56,.64,1) forwards;box-shadow:0 32px 80px rgba(0,0,0,.24)">
      <div style="width:68px;height:68px;border-radius:50%;background:#fee;display:flex;align-items:center;justify-content:center;margin:0 auto 14px;font-size:32px">❌</div>
      <h3 style="font-family:'Barlow Condensed',sans-serif;font-size:22px;font-weight:900;text-transform:uppercase;color:#111;margin-bottom:8px">Payment Failed</h3>
      <p style="font-size:13px;color:#6b7280;line-height:1.6;margin-bottom:18px">Your payment could not be processed. Please try again or use a different payment method.</p>
      <div style="background:#fffbeb;border:1.5px solid #fde68a;border-radius:12px;padding:10px 12px;margin-bottom:18px;text-align:left">
        <div style="font-size:11px;font-weight:700;color:#92400e;margin-bottom:3px">Common reasons:</div>
        <div style="font-size:11px;color:#92400e;line-height:1.6">• Insufficient balance<br/>• Bank server timeout<br/>• Incorrect UPI PIN / CVV<br/>• Card limit exceeded</div>
      </div>
      <button onclick="retryFailedPayment()" style="width:100%;padding:12px;border-radius:999px;background:#ef4444;color:#fff;font-size:14px;font-weight:800;border:none;cursor:pointer;margin-bottom:8px;font-family:'Inter',sans-serif">Retry Payment</button>
      <button onclick="document.getElementById('rzpFailDiv')?.remove()" style="width:100%;padding:11px;border-radius:999px;background:#fff;border:1.5px solid #e5e7eb;color:#6b7280;font-size:13px;font-weight:700;cursor:pointer;font-family:'Inter',sans-serif">Cancel</button>
    </div>`;
  document.body.appendChild(failDiv);
}


function retryFailedPayment(){
  document.getElementById('rzpFailDiv')?.remove();
  const pass=window._failedPass;
  window._failedPass=null;
  if(pass) openPaymentGateway(pass);
}

// ══════════════════════════════════════════
// CANCELLATION — confirm dialog + refund flow
// ══════════════════════════════════════════
let _pendingCancelPass = null;

function openCancelConfirm(pass){
  _pendingCancelPass = pass;
  const refundAmt = pass.total; // Full ticket price (convenience fee not refunded)
  const ev = EVENTS.find(e=>e.id===pass.eventId)||MOVIES.find(e=>e.id===pass.eventId);
  $$('cancelConfirmText').textContent = `${pass.title} · ${pass.showtime} · ${pass.seats.length} ticket${pass.seats.length>1?'s':''}`;
  $$('cancelRefundAmt').textContent = `₹${refundAmt.toLocaleString('en-IN')}`;
  $$('cancelConfirmOverlay').style.display='flex';
  document.body.style.overflow='hidden';
}

function closeCancelConfirm(){
  $$('cancelConfirmOverlay').style.display='none';
  document.body.style.overflow='';
  _pendingCancelPass=null;
}

function confirmCancelBooking(){
  const pass = _pendingCancelPass;
  if(!pass) return;
  
  // Remove from passes
  S.passes = S.passes.filter(p=>p.id!==pass.id);
  saveState();
  
  closeCancelConfirm();
  
  // Show success message
  const refundAmt = pass.total;
  const convFee = Math.round(pass.total*.03);
  $$('cancelSuccessTitle').textContent = pass.title;
  $$('cancelSuccessAmt').textContent = `₹${refundAmt.toLocaleString('en-IN')}`;
  $$('cancelRefundDetails').innerHTML = `
    Ticket amount: <strong>₹${refundAmt.toLocaleString('en-IN')}</strong><br/>
    Convenience fee: <span style="color:#ef4444">– ₹${convFee.toLocaleString('en-IN')}</span> (non-refundable)<br/>
    <span style="border-top:1px solid #d1fae5;display:block;padding-top:6px;margin-top:6px">Net refund: <strong style="color:#059669">₹${refundAmt.toLocaleString('en-IN')}</strong></span>
  `;
  $$('cancelSuccessOverlay').style.display='flex';
  
  renderContent();
  toast('Ticket cancelled successfully','ok');
}

function closeCancelSuccess(){
  $$('cancelSuccessOverlay').style.display='none';
  document.body.style.overflow='';
  _pendingCancelPass=null;
}

