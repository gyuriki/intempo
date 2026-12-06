/* Intempo — PC workspace and phone tabs share one song app. */
const IntempoApp = (() => {
  const KEY = "intempo.pc.v1";
  const PROFILE = "intempo.profile.v1";
  const PLAYS = "intempo.plays.v1";
  const RECENT = "intempo.recent.v1";
  const MOODS = ["설렘", "그리움", "도시의 밤", "따뜻한 밤", "잔잔함", "떠나는 아침", "몽환", "깊은 밤"];
  const GENRES = ["Pop", "Jazz", "R&B", "Ballad", "Synth-pop"];
  const KEYS = ["C", "G", "D", "A", "F", "Am", "Em"];
  const VOICES = [
    ["airy", "부드러운"],
    ["warm", "따뜻한"],
    ["bright", "밝은"],
    ["raspy", "거친"],
  ];
  const FILTERS = ["전체", "밤", "비", "설렘", "jazz", "아침", "도시"];
  const MOOD_ENGINE = {
    설렘: "bright", 그리움: "nostalgic", "도시의 밤": "energetic", "따뜻한 밤": "chill",
    잔잔함: "chill", "떠나는 아침": "nostalgic", 몽환: "dreamy", "깊은 밤": "melancholy",
  };
  const GENRE_ENGINE = { Pop: "pop", Jazz: "jazz", "R&B": "rnb", Ballad: "ballad", "Synth-pop": "dance" };
  const COVER = {
    rain: ["#163056", "#070b14", "#8ec5e8"],
    neon: ["#4a126e", "#140818", "#f472b6"],
    lantern: ["#7c2d12", "#1a0b07", "#fdba74"],
    sugars: ["#44403c", "#1c1917", "#f5e6c8"],
    platform: ["#1e3a5f", "#0b1220", "#fde68a"],
    sunday: ["#3f3f46", "#18181b", "#e7e5e4"],
    glass: ["#4c1d95", "#12081f", "#ddd6fe"],
    salt: ["#115e59", "#042f2e", "#99f6e4"],
    velvet: ["#7f1d1d", "#1a0808", "#fda4af"],
  };

  const CATALOG = [
    song("rain", "Call Me When It Rains", "오준", "그리움", "Ballad", 20110, "Call me when it rains\nI still know the way you say my name\nThe window keeps a little of your light\nI walk the long way home tonight", false),
    song("neon", "Neon Hymn", "정세린", "도시의 밤", "Synth-pop", 15330, "Neon on the river, we don't look down\nYour voice is a color over this town\nWe hold the chorus in the midnight glass\nThe city sings us as the streetlights pass", false),
    song("lantern", "Paper Lantern", "한서윤", "따뜻한 밤", "Pop", 12840, "A paper lantern in a quieter street\nYour hand is warm, the evening is sweet\nWe let the hook arrive when it wants to\nI saved this line for you", false),
    song("sugars", "Two Sugars", "배나은", "설렘", "Pop", 8640, "Two sugars in the morning, you know the way\nThe kettle clicks and the day can stay\nYou laugh before the chorus even starts\nI keep your cup beside my heart", false),
    song("platform", "Platform 4", "이도하", "떠나는 아침", "Ballad", 6420, "Platform four, the morning train\nI almost say your name again\nThe doors close on a softer town\nI watch the window, not the ground", false),
    song("sunday", "Slow Sunday", "문지호", "잔잔함", "Jazz", 4390, "Slow Sunday, low and late\nThe record player keeps the date\nWe don't perform, we just stay near\nThe afternoon is ours this year", false),
    song("glass", "Glass Elevator", "la", "몽환", "Synth-pop", 980, "Glass elevator, don't look down\nThe city folds into a crown\nWe ride the chorus up to the roof\nThe night is loud, and so are you", true),
    song("salt", "Salt Air Radio", "나", "잔잔함", "Pop", 0, "Salt air radio, low and slow\nThe tide comes in and the voices go\nLeave the window open to the blue\nThis quiet song is just for you", true, false),
    song("velvet", "Velvet Minute", "나", "깊은 밤", "R&B", 640, "One velvet minute, don't explain\nThe room is dark and the hook remains\nSay less, stay close, let the bass decide\nI'll meet you on the other side", true),
  ];

  const S = {
    view: "browse",
    sort: "plays",
    filter: "전체",
    query: "",
    projects: [],
    profile: { name: "나" },
    plays: {},
    recent: [],
    heard: [],
    draft: null,
    current: null,
    layer: "all",
    pausedAt: 0,
    arrangement: null,
    rec: { phase: "idle", token: "" },
  };
  let toastTimer = 0;

  function song(id, title, author, mood, genre, plays, lyrics, inProjects, isPublic) {
    return {
      id, title, author, mood, genre, plays, lyrics, hook: lyrics.split("\n")[0],
      inProjects: !!inProjects,
      isPublic: isPublic !== false,
      isSample: true,
      createdAt: Date.now() - plays * 1000,
    };
  }
  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function hash(text) {
    let h = 2166136261;
    const s = String(text);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function clock(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }
  function commas(n) { return Number(n || 0).toLocaleString("ko-KR"); }
  function toast(text) {
    const el = document.getElementById("toast");
    el.hidden = false;
    el.textContent = text;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
  }
  function load() {
    try { S.projects = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (err) { S.projects = []; }
    if (!Array.isArray(S.projects)) S.projects = [];
    if (!S.projects.length) {
      const old = JSON.parse(localStorage.getItem("intempo.library.v1") || "[]");
      if (Array.isArray(old)) S.projects = old.filter((item) => item && item.title && !String(item.id).startsWith("preset")).map(migrate);
    }
    try { S.profile = Object.assign({ name: "나" }, JSON.parse(localStorage.getItem(PROFILE) || "{}")); } catch (err) { S.profile = { name: "나" }; }
    try { S.plays = JSON.parse(localStorage.getItem(PLAYS) || "{}"); } catch (err) { S.plays = {}; }
    try { S.recent = JSON.parse(localStorage.getItem(RECENT) || "[]"); } catch (err) { S.recent = []; }
  }
  function migrate(old) {
    const mood = { bright: "설렘", melancholy: "그리움", dreamy: "몽환", energetic: "도시의 밤", nostalgic: "떠나는 아침", chill: "잔잔함" }[old.mood] || "따뜻한 밤";
    const genre = { pop: "Pop", jazz: "Jazz", rnb: "R&B", ballad: "Ballad", dance: "Synth-pop" }[old.genre] || "Pop";
    const lyrics = IntempoLyrics.SECTIONS.map(([id]) => (old.sections && old.sections[id]) || "").filter((text) => text.trim()).join("\n");
    return {
      id: old.id, title: old.title, author: "나", mood, genre, lyrics,
      sections: old.sections, hook: (lyrics.split("\n").find(Boolean) || old.title),
      isPublic: false, isMine: true, plays: 0, createdAt: old.createdAt || Date.now(),
      bpm: old.bpm, key: old.key, vocal: old.vocal, melodySeed: old.melodySeed,
    };
  }
  function saveProjects() { localStorage.setItem(KEY, JSON.stringify(S.projects)); }
  function mine() { return S.projects.filter((item) => item.isMine); }
  function samplesInProjects() { return CATALOG.filter((item) => item.inProjects); }
  function projectList() { return mine().concat(samplesInProjects()); }
  function chartList() {
    const pub = CATALOG.filter((item) => item.isPublic).concat(mine().filter((item) => item.isPublic));
    const filtered = pub.filter((item) => matchFilter(item, S.filter));
    filtered.sort((a, b) => S.sort === "new" ? (b.createdAt || 0) - (a.createdAt || 0) : playCount(b) - playCount(a));
    return filtered;
  }
  function playCount(item) { return (item.plays || 0) + (S.plays[item.id] || 0); }
  function findSong(id) {
    return mine().find((item) => item.id === id) || CATALOG.find((item) => item.id === id) || null;
  }
  function matchFilter(item, filter) {
    if (filter === "전체") return true;
    const blob = (item.mood + " " + item.genre + " " + item.title + " " + (item.lyrics || "")).toLowerCase();
    if (filter === "밤") return item.mood.includes("밤") || /night|midnight/.test(blob);
    if (filter === "비") return /rain|비/.test(blob);
    if (filter === "설렘") return item.mood === "설렘";
    if (filter === "jazz") return item.genre.toLowerCase() === "jazz";
    if (filter === "아침") return item.mood.includes("아침") || /morning|dawn/.test(blob);
    if (filter === "도시") return item.mood.includes("도시") || /city|neon|street/.test(blob);
    return true;
  }
  function searchPool(q) {
    const query = q.trim().toLowerCase();
    if (!query) return [];
    return CATALOG.concat(mine()).filter((item) => {
      const blob = [item.title, item.author, item.mood, item.genre, item.lyrics, item.hook].join(" ").toLowerCase();
      return query.split(/\s+/).filter(Boolean).every((part) => {
        const escaped = part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return new RegExp("(^|[^a-z0-9가-힣])" + escaped, "i").test(blob);
      });
    });
  }
  function blankDraft() {
    return { title: "", genre: "Pop", mood: "따뜻한 밤", mode: "write", seed: "Leave the light on", lyrics: "", isPublic: true };
  }
  function linesOf(text) { return String(text || "").split(/\n/).map((s) => s.trim()).filter(Boolean); }
  function splitLyrics(text) {
    const lines = linesOf(text);
    const empty = { verse1: "", pre: "", chorus: "", verse2: "", bridge: "", outro: "" };
    if (!lines.length) return empty;
    const half = Math.max(1, Math.ceil(lines.length / 2));
    empty.verse1 = lines.slice(0, half).join("\n");
    empty.chorus = lines.slice(half).join("\n") || lines[0];
    return empty;
  }
  function engineOf(item) {
    return {
      title: item.title,
      genre: GENRE_ENGINE[item.genre] || "pop",
      key: item.key || (item.genre === "Ballad" ? "Am" : item.genre === "Jazz" ? "F" : "C"),
      bpm: item.bpm || (item.genre === "Ballad" ? 76 : item.genre === "Synth-pop" ? 118 : item.genre === "Jazz" ? 94 : 102),
      vocal: item.vocal || { gender: "female", texture: "airy", tone: "soft" },
      sections: item.sections || splitLyrics(item.lyrics),
      melodySeed: item.melodySeed || (hash(item.id || item.title) % 9000) + 1,
    };
  }
  function go(view) {
    if (S.rec.phase === "count" || S.rec.phase === "recording" || S.rec.phase === "arming") abortRecord();
    S.view = view;
    render();
    const main = document.getElementById("main");
    if (main) main.scrollTop = 0;
  }
  function markNav() {
    document.querySelectorAll("[data-nav]").forEach((btn) => btn.classList.toggle("active", btn.dataset.nav === S.view));
    const user = document.getElementById("side-user");
    if (user) user.textContent = S.profile.name || "나";
  }

  function trackRow(item, index) {
    return `<button type="button" class="track${S.current && S.current.id === item.id ? " on" : ""}" data-act="open" data-id="${esc(item.id)}">
      <span class="rank">${index + 1}</span>
      <canvas class="cover" data-cover="${esc(item.id)}" width="120" height="120"></canvas>
      <span><b>${esc(item.title)}</b><small>${esc(item.author)} · ${esc(item.mood)}</small></span>
      <span class="desk muted">${esc(item.genre)}</span>
      <span class="desk muted">${esc(item.mood)}</span>
      <span class="plays">${commas(playCount(item))}</span>
    </button>`;
  }
  function renderBrowse() {
    const list = chartList();
    return `<section>
      <p class="kicker">Intempo</p>
      <div class="spread page-head"><div><h1>둘러보기</h1><p class="lede">공개로 둔 창작곡만 차트에 올라옵니다. 연관 단어로 좁힐 수 있습니다.</p></div></div>
      <div class="row" style="margin-bottom:12px">
        <button type="button" class="chip${S.sort === "plays" ? " on" : ""}" data-act="sort" data-sort="plays">조회수 순</button>
        <button type="button" class="chip${S.sort === "new" ? " on" : ""}" data-act="sort" data-sort="new">최신 순</button>
      </div>
      <div class="chips scroll-chips" style="margin-bottom:16px">${FILTERS.map((name) => `<button type="button" class="chip${S.filter === name ? " on" : ""}" data-act="filter" data-filter="${esc(name)}">${esc(name)}</button>`).join("")}</div>
      <div class="tracks">${list.map(trackRow).join("") || `<p class="muted">이 단어에 해당하는 공개 곡이 없습니다.</p>`}</div>
    </section>`;
  }
  function renderSearch() {
    const results = searchPool(S.query);
    const heard = S.heard.map(findSong).filter(Boolean);
    return `<section>
      <h1>검색</h1>
      <input class="search" id="q" data-live="query" value="${esc(S.query)}" placeholder="제목, 분위기, 가사 단어" />
      <div class="spread"><span class="muted">최근 검색</span><button type="button" class="ghost" data-act="clear-recent">지우기</button></div>
      <div class="chips" style="margin:10px 0 18px">${S.recent.map((word) => `<button type="button" class="chip" data-act="recent" data-q="${esc(word)}">${esc(word)}</button>`).join("") || `<span class="muted">아직 없습니다.</span>`}</div>
      <h2 style="font-size:18px;margin-bottom:10px">${S.query.trim() ? "검색 결과" : "찾아 듣던 곡"}</h2>
      <div class="tracks">${(S.query.trim() ? results : heard).map(trackRow).join("") || `<p class="muted">${S.query.trim() ? "맞는 곡이 없습니다." : "재생한 곡이 여기에 남습니다."}</p>`}</div>
    </section>`;
  }
  function renderCreate() {
    const d = S.draft;
    return `<section class="work">
      <div>
        <p class="kicker">노래 만들기</p>
        <h1>먼저 이 곡을 정하기</h1>
        <p class="lede">제목, 장르, 분위기, 가사를 누구와 쓸지 고릅니다. 분위기에 맞는 앨범 표지가 붙습니다.</p>
        <div class="field-block"><label for="title">제목</label><input id="title" class="title-input" data-draft="title" value="${esc(d.title)}" placeholder="제목 없는 곡" /></div>
        <div class="field-block"><span class="label">장르</span><div class="chips">${GENRES.map((name) => chip("genre", name, d.genre)).join("")}</div></div>
        <div class="field-block"><span class="label">곡 분위기</span><div class="chips">${MOODS.map((name) => chip("mood", name, d.mood)).join("")}</div></div>
        <div class="field-block"><span class="label">가사</span><div class="chips">
          ${chip("mode", "ai", d.mode, "AI와 함께")}
          ${chip("mode", "write", d.mode, "직접 쓰기")}
        </div></div>
        <div class="field-block"><label for="seed">가사 적기</label><input id="seed" class="field" data-draft="seed" value="${esc(d.seed)}" placeholder="Leave the light on" /></div>
        <button type="button" class="btn" data-act="to-write">이 설정으로 가사 쓰기</button>
      </div>
      <aside class="card">
        <canvas class="cover-lg" data-cover="draft" width="640" height="640"></canvas>
        <p class="muted" style="margin-top:12px">${esc(d.mood)} · ${esc(d.genre)}</p>
      </aside>
    </section>`;
  }
  function chip(group, value, current, label) {
    const on = value === current;
    return `<button type="button" class="chip${on ? " on" : ""}" data-act="pick" data-group="${group}" data-value="${esc(value)}" aria-pressed="${on}">${esc(label || value)}</button>`;
  }
  function renderWrite() {
    const d = S.draft;
    return `<section class="work">
      <div>
        <p class="kicker">${d.mode === "ai" ? "AI와 함께" : "직접 쓰기"}</p>
        <h1>${esc(d.title || "제목 없는 곡")}</h1>
        <p class="lede">${esc(d.mood)} · ${esc(d.genre)}. 가사를 다 쓰면 문법과 맥락을 보거나, 바로 작곡으로 넘어갑니다.</p>
        <textarea data-draft="lyrics" aria-label="가사">${esc(d.lyrics)}</textarea>
        <div class="row" style="margin-top:12px">
          <button type="button" class="btn" data-act="review">문법과 맥락 보기</button>
          <button type="button" class="btn" data-act="to-compose">작곡하기</button>
          <button type="button" class="ghost" data-act="regen">다른 가사</button>
          <button type="button" class="ghost" data-act="go" data-view="create">설정으로</button>
        </div>
      </div>
      <aside class="card">
        <canvas class="cover-lg" data-cover="draft" width="640" height="640"></canvas>
        <p style="margin-top:12px"><b>${esc(d.seed || "첫 줄")}</b></p>
        <p class="muted">PC에서는 가사와 표지를 나란히 두고, 휴대폰에서는 아래로 이어집니다.</p>
      </aside>
    </section>`;
  }
  function reviewModel() {
    const text = (S.draft && S.draft.lyrics) || "";
    const lines = linesOf(text);
    const corrected = IntempoLyrics.polishLyrics(text);
    const fixes = corrected.notes;
    const polished = corrected.text;
    const langs = lines.map((line) => (/[가-힣]/.test(line) ? "ko" : "en"));
    const shifted = langs.includes("ko") && langs.includes("en");
    const blob = lines.join(" ").toLowerCase();
    let context = "이야기가 갑자기 다른 말로 바뀌지는 않습니다.";
    if (shifted) context = "한글과 영어가 한 곡에 섞여 있습니다. 부를 줄은 영어로 맞추는 편이 좋습니다.";
    else if (/\bhate\b/.test(blob) && /\blove\b/.test(blob)) context = "hate와 love가 한 가사에 같이 있습니다. 마음이 바뀌는 이유를 한 줄 넣으면 이야기가 이어집니다.";
    return { polished, fixes, context };
  }
  function renderReview() {
    const model = reviewModel();
    const pairs = model.fixes || [];
    const grammar = pairs.length
      ? pairs.map((pair) => `<p class="struck">${esc(pair.before)}</p><p><b>${esc(pair.after)}</b></p>${pair.messages && pair.messages.length ? `<p class="muted">${pair.messages.map(esc).join(" ")}</p>` : ""}`).join("")
      : `<p>문법에서 바로 고칠 곳은 없습니다.</p>`;
    const more = "";
    return `<section class="work">
      <div>
        <p class="kicker">${S.draft.mode === "ai" ? "AI와 함께" : "직접 쓰기"}</p>
        <h1>문법과 맥락</h1>
        <p class="lede">틀린 문법은 가사에 고쳐 두었습니다. 줄이 갑자기 다른 이야기로 바뀌는지도 같이 봤습니다.</p>
        <div class="field-block"><span class="label">고친 가사</span><div class="fixed-line">${esc(model.polished || "가사가 비어 있습니다")}</div></div>
        <div class="row">
          <button type="button" class="ghost" data-act="back-write">다시 고치기</button>
          <button type="button" class="btn" data-act="to-compose">작곡하기</button>
          <button type="button" class="ghost" data-act="save">내 프로젝트에 저장</button>
        </div>
      </div>
      <aside>
        <article class="card"><h2 style="font-size:20px">문법</h2>${grammar}${more}</article>
        <article class="card" style="margin-top:12px"><h2 style="font-size:20px">맥락</h2><p>${esc(model.context)}</p></article>
      </aside>
    </section>`;
  }
  function musicDefaults(genre) {
    return {
      key: genre === "Ballad" ? "Am" : genre === "Jazz" ? "F" : "C",
      bpm: genre === "Ballad" ? 76 : genre === "Synth-pop" ? 118 : genre === "Jazz" ? 94 : 102,
    };
  }
  function ensureMusic(draft) {
    const base = musicDefaults(draft.genre);
    if (!draft.key) draft.key = base.key;
    if (!draft.bpm) draft.bpm = base.bpm;
    if (!draft.vocal || !draft.vocal.texture) draft.vocal = { gender: "female", texture: "airy", tone: "soft" };
  }
  function renderCompose() {
    const d = S.draft;
    ensureMusic(d);
    const voice = d.vocal.texture;
    return `<section class="work">
      <div>
        <p class="kicker">작곡</p>
        <h1>${esc(d.title || "제목 없는 곡")}</h1>
        <p class="lede">가사에 맞춰 반주를 먼저 깔고, 그 위에 목소리가 단어를 노래로 부릅니다.</p>
        <div class="field-block"><span class="label">장르</span><div class="chips">${GENRES.map((name) => chip("genre", name, d.genre)).join("")}</div></div>
        <div class="field-block"><span class="label">키</span><div class="chips">${KEYS.map((name) => chip("key", name, d.key)).join("")}</div></div>
        <div class="field-block"><label for="bpm">템포</label><input id="bpm" class="field" type="number" min="60" max="180" step="1" data-draft="bpm" value="${esc(d.bpm)}" /></div>
        <div class="field-block"><span class="label">목소리</span><div class="chips">${VOICES.map(([id, label]) => `<button type="button" class="chip${voice === id ? " on" : ""}" data-act="vocal" data-value="${id}" aria-pressed="${voice === id}">${label}</button>`).join("")}</div></div>
        <div class="row">
          <button type="button" class="ghost" data-act="go" data-view="review">가사로</button>
          <button type="button" class="btn" data-act="make-song">멜로디와 반주 만들기</button>
        </div>
      </div>
      <aside class="card">
        <canvas class="cover-lg" data-cover="draft" width="640" height="640"></canvas>
        <p class="fixed-line" style="margin-top:12px">${esc(d.lyrics || "")}</p>
      </aside>
    </section>`;
  }
  function renderProjects() {
    const list = projectList();
    return `<section>
      <p class="kicker">작업실</p>
      <h1>내 프로젝트</h1>
      <p class="lede">예시 곡과, 여기서 저장한 곡이 함께 있습니다. 저장은 이 브라우저에 남습니다.</p>
      <div class="cards" style="margin-top:16px">${list.map((item) => `<button type="button" class="project" data-act="open" data-id="${esc(item.id)}">
        <canvas class="cover" data-cover="${esc(item.id)}" width="160" height="160"></canvas>
        <span><b>${esc(item.title)}</b><small>${esc(item.mood)} · ${esc(item.genre)} · ${item.isPublic ? "공개" : "비공개"}</small><small>${esc(item.hook || "")}</small></span>
      </button>`).join("")}</div>
    </section>`;
  }
  function renderDetail() {
    const item = S.current;
    if (!item) return `<p class="muted">곡을 찾지 못했습니다.</p>`;
    const mine = !!item.isMine;
    return `<section class="detail">
      <div class="detail-head">
        <p class="kicker">${esc(item.author)} · ${esc(item.mood)} · ${esc(item.genre)}</p>
        <h1>${esc(item.title)}</h1>
      </div>
      <div class="detail-art">
        <canvas class="cover-lg" data-cover="${esc(item.id)}" width="640" height="640"></canvas>
        <div class="row" style="margin-top:12px">
          <button type="button" class="btn" data-act="play" data-id="${esc(item.id)}">재생</button>
          <p class="muted">반주가 끊기지 않고 이어지고, 가사 한 줄을 사람 목소리로 부릅니다.</p>
          <button type="button" class="ghost" data-act="layer" data-layer="inst">반주</button>
          <button type="button" class="ghost" data-act="layer" data-layer="vocal">가이드</button>
        </div>
        <div class="row" style="margin-top:8px">
          <button type="button" class="ghost" data-act="wav">반주 파일</button>
          <button type="button" class="ghost" data-act="midi">MIDI</button>
          ${mine ? `<button type="button" class="ghost" data-act="toggle-public">${item.isPublic ? "비공개로" : "공개로"}</button>` : ""}
          ${mine ? `<button type="button" class="ghost" data-act="remove">삭제</button>` : ""}
        </div>
        <div class="card" style="margin-top:14px">
          <div class="row">
            <button type="button" class="rec-dot" data-act="record">${S.rec.phase === "recording" ? "정지" : "녹음"}</button>
            <div><b id="rec-state">${S.rec.phase === "recording" ? "녹음 중" : "카운트 후 반주가 나옵니다"}</b><p class="muted" id="rec-note">이어폰을 쓰면 반주가 덜 섞입니다.</p></div>
          </div>
          <div id="review-slot"></div>
        </div>
      </div>
      <div class="detail-lyrics">
        <p class="lyric-sheet">${esc(item.lyrics || "")}</p>
        ${mine ? `<button type="button" class="ghost" data-act="edit-lyrics" style="margin-top:12px">가사 다시 고치기</button>` : ""}
      </div>
    </section>`;
  }
  function renderProfile() {
    return `<section style="max-width:640px">
      <p class="kicker">Intempo</p>
      <h1>내 정보</h1>
      <p class="lede">PC와 휴대폰 화면이 달라도 같은 주소의 앱입니다. 차트의 예시 곡은 누구나 듣고, 내가 저장한 곡은 이 브라우저에 남습니다.</p>
      <div class="field-block"><label for="name">이름</label><input id="name" class="field" data-live="name" value="${esc(S.profile.name)}" /></div>
      <p class="muted">프로젝트 ${mine().length}곡 · 찾아 들은 곡 ${S.heard.length}곡</p>
    </section>`;
  }
  function render() {
    const views = { browse: renderBrowse, search: renderSearch, create: renderCreate, write: renderWrite, review: renderReview, compose: renderCompose, projects: renderProjects, detail: renderDetail, profile: renderProfile };
    document.getElementById("main").innerHTML = (views[S.view] || renderBrowse)();
    markNav();
    paintCovers();
    updatePlayer();
  }
  function paintCovers() {
    document.querySelectorAll("[data-cover]").forEach((canvas) => {
      const id = canvas.dataset.cover;
      const item = id === "draft" ? { id: "draft", mood: S.draft && S.draft.mood, title: (S.draft && S.draft.title) || "Intempo" } : findSong(id);
      if (item) drawCover(canvas, item);
    });
    const player = document.getElementById("player-cover");
    if (player && S.current) drawCover(player, S.current);
  }
  function drawCover(canvas, item) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const pal = COVER[item.id] || palette(item.mood);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, pal[0]);
    g.addColorStop(1, pal[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = pal[2];
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(w * 0.68, h * 0.32, w * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = "#fff";
    ctx.fillRect(w * 0.12, h * 0.62, w * 0.5, h * 0.08);
    ctx.globalAlpha = 1;
  }
  function palette(mood) {
    const map = {
      설렘: ["#7c2d12", "#1a0b07", "#fdba74"],
      그리움: ["#163056", "#070b14", "#8ec5e8"],
      "도시의 밤": ["#4a126e", "#140818", "#f472b6"],
      "따뜻한 밤": ["#7c2d12", "#1a0b07", "#fdba74"],
      잔잔함: ["#115e59", "#042f2e", "#99f6e4"],
      "떠나는 아침": ["#1e3a5f", "#0b1220", "#fde68a"],
      몽환: ["#4c1d95", "#12081f", "#ddd6fe"],
      "깊은 밤": ["#7f1d1d", "#1a0808", "#fda4af"],
    };
    return map[mood] || ["#3b0764", "#120818", "#d8b4fe"];
  }
  function readDraft() {
    if (!S.draft) return;
    document.querySelectorAll("[data-draft]").forEach((el) => {
      S.draft[el.dataset.draft] = el.value;
      if (el.dataset.draft === "lyrics") S.draft.sections = null;
    });
  }
  function fillFromAI() {
    readDraft();
    const d = S.draft;
    const gen = IntempoLyrics.generate({
      title: d.title,
      theme: [d.mood, d.title, d.seed].filter(Boolean).join(" "),
      message: d.seed,
      keywords: [],
      mood: MOOD_ENGINE[d.mood] || "chill",
      level: "beginner",
      genre: GENRE_ENGINE[d.genre] || "pop",
      variant: d.variant || 0,
    });
    d.sections = gen.sections;
    d.lyrics = IntempoLyrics.SECTIONS.map(([id]) => gen.sections[id]).filter((text) => text && text.trim()).join("\n");
    if (!String(d.title || "").trim()) d.title = gen.title;
  }
  function saveSong(message) {
    readDraft();
    const model = reviewModel();
    const d = S.draft;
    const lyrics = model.polished || d.lyrics;
    ensureMusic(d);
    d.bpm = Math.round(Number(d.bpm) || musicDefaults(d.genre).bpm);
    const existing = d.id ? mine().find((item) => item.id === d.id) : null;
    const next = Object.assign(existing || {}, {
      id: (existing && existing.id) || uid(),
      title: String(d.title || "").trim() || "제목 없는 곡",
      author: S.profile.name || "나",
      mood: d.mood,
      genre: d.genre,
      lyrics,
      sections: d.sections || splitLyrics(lyrics),
      hook: linesOf(lyrics)[0] || d.seed,
      isPublic: d.isPublic !== false,
      isMine: true,
      plays: existing ? existing.plays || 0 : 0,
      createdAt: existing ? existing.createdAt : Date.now(),
      mode: d.mode,
      key: d.key,
      bpm: d.bpm,
      vocal: d.vocal,
      melodySeed: d.melodySeed || (hash(d.title + d.mood) % 8000) + 1,
    });
    if (!existing) S.projects.unshift(next);
    saveProjects();
    S.current = next;
    toast(message || "내 프로젝트에 저장했습니다");
    go("detail");
  }
  function playSong(item, from) {
    if (!item) return;
    if (!from) S.layer = "all";
    S.current = item;
    const engine = engineOf(item);
    S.arrangement = IntempoMusic.build(engine);
    S.pausedAt = from || 0;
    IntempoAudio.play(S.arrangement, { from: S.pausedAt, layer: S.layer, vocal: engine.vocal });
    if (!from) {
      S.plays[item.id] = (S.plays[item.id] || 0) + 1;
      localStorage.setItem(PLAYS, JSON.stringify(S.plays));
      S.heard = [item.id].concat(S.heard.filter((id) => id !== item.id)).slice(0, 8);
    }
    document.body.classList.add("has-player");
    updatePlayer();
    paintCovers();
  }
  function toggle() {
    if (!S.current) { toast("먼저 곡을 골라 주세요"); return; }
    if (IntempoAudio.isPlaying()) {
      S.pausedAt = IntempoAudio.currentTime();
      IntempoAudio.stop();
      updatePlayer();
      return;
    }
    playSong(S.current, S.pausedAt || 0);
  }
  function updatePlayer() {
    const bar = document.getElementById("player");
    const on = !!S.current;
    bar.classList.toggle("on", on);
    document.body.classList.toggle("has-player", on);
    if (!on) return;
    document.getElementById("player-title").textContent = S.current.title;
    document.getElementById("play-btn").textContent = IntempoAudio.isPlaying() ? "정지" : "재생";
    document.querySelectorAll(".layers button").forEach((btn) => btn.classList.toggle("on", btn.dataset.layer === S.layer));
    const now = IntempoAudio.isPlaying() ? IntempoAudio.currentTime() : S.pausedAt;
    paintHead(now);
  }
  function paintHead(time) {
    const total = (S.arrangement && S.arrangement.duration) || 0;
    const fill = document.getElementById("seek-fill");
    if (fill) fill.style.width = (total ? Math.max(0, Math.min(1, time / total)) * 100 : 0) + "%";
    const label = document.getElementById("time-label");
    if (label) label.textContent = clock(time) + " / " + clock(total);
    const line = S.arrangement && (S.arrangement.lines || []).find((item) => time >= item.time && time < item.time + item.dur);
    const el = document.getElementById("player-line");
    if (el) el.textContent = line ? line.text : (IntempoAudio.isPlaying() ? "연주 중" : "멈춤");
  }
  function frame() {
    if (IntempoAudio.isPlaying()) paintHead(IntempoAudio.currentTime());
    requestAnimationFrame(frame);
  }
  async function downloadWav() {
    if (!S.current) return;
    toast("반주 파일을 만들고 있습니다");
    const blob = await IntempoAudio.renderWav(IntempoMusic.build(engineOf(S.current)), engineOf(S.current).vocal, "inst");
    download(blob, safe(S.current.title) + "-inst.wav");
  }
  function download(blob, name) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1500);
  }
  function safe(title) { return String(title || "intempo").replace(/[\\/:*?"<>|]+/g, "").trim().replace(/\s+/g, "-") || "intempo"; }

  async function startRecord() {
    if (!S.current) return;
    if (S.rec.phase === "recording") { finishRecord(); return; }
    if (S.rec.phase === "arming" || S.rec.phase === "count") { abortRecord(); return; }
    if (!window.MediaRecorder) { toast("이 브라우저는 녹음을 지원하지 않습니다"); return; }
    const token = uid();
    S.rec.token = token;
    S.rec.phase = "arming";
    let mic;
    try { mic = await IntempoAudio.openMic(); }
    catch (err) { S.rec.phase = "idle"; toast("마이크 권한이 필요합니다"); return; }
    if (S.rec.token !== token) { mic.stream.getTracks().forEach((track) => track.stop()); return; }
    S.rec.stream = mic.stream;
    S.rec.phase = "count";
    const note = document.getElementById("rec-note");
    await IntempoAudio.countIn(engineOf(S.current).bpm, (beat) => { if (note) note.textContent = beat + " 박"; });
    if (S.rec.token !== token || S.rec.phase !== "count") return;
    const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "";
    const recorder = mime ? new MediaRecorder(mic.stream, { mimeType: mime }) : new MediaRecorder(mic.stream);
    const chunks = [];
    recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
    recorder.onstop = () => {
      mic.stream.getTracks().forEach((track) => track.stop());
      const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
      const slot = document.getElementById("review-slot");
      if (slot) {
        const url = URL.createObjectURL(blob);
        slot.innerHTML = `<audio controls src="${url}" style="width:100%;margin-top:10px"></audio><p class="muted">녹음이 끝났습니다. 파일로 남기려면 아래를 누르세요.</p><button type="button" class="ghost" id="save-take">녹음 저장</button>`;
        document.getElementById("save-take").onclick = () => download(blob, safe(S.current.title) + "-vocal.webm");
      }
      S.rec.phase = "idle";
      const state = document.getElementById("rec-state");
      if (state) state.textContent = "녹음이 끝났습니다";
    };
    S.rec.recorder = recorder;
    S.layer = "inst";
    recorder.start();
    S.rec.phase = "recording";
    const recBtn = document.querySelector("[data-act='record']");
    if (recBtn) recBtn.textContent = "정지";
    playSong(S.current, 0);
    const state = document.getElementById("rec-state");
    if (state) state.textContent = "녹음 중";
  }
  function finishRecord() {
    IntempoAudio.stop();
    if (S.rec.recorder && S.rec.recorder.state === "recording") S.rec.recorder.stop();
    S.rec.phase = "idle";
  }
  function abortRecord() {
    S.rec.token = "";
    S.rec.phase = "idle";
    if (S.rec.recorder && S.rec.recorder.state === "recording") {
      S.rec.recorder.onstop = null;
      S.rec.recorder.stop();
    }
    if (S.rec.stream) S.rec.stream.getTracks().forEach((track) => track.stop());
    IntempoAudio.stop();
  }

  function onClick(event) {
    const btn = event.target.closest("[data-act]");
    if (!btn) return;
    const act = btn.dataset.act;
    if (act === "go") go(btn.dataset.view);
    if (act === "create") { S.draft = blankDraft(); go("create"); }
    if (act === "sort") { S.sort = btn.dataset.sort; render(); }
    if (act === "filter") { S.filter = btn.dataset.filter; render(); }
    if (act === "open") {
      const item = findSong(btn.dataset.id);
      if (!item) return;
      S.current = item;
      go("detail");
      playSong(item);
    }
    if (act === "pick" && S.draft) {
      readDraft();
      S.draft[btn.dataset.group] = btn.dataset.value;
      render();
    }
    if (act === "to-write") {
      readDraft();
      if (S.draft.mode === "ai") {
        try { fillFromAI(); } catch (err) { toast("가사를 만들지 못했습니다"); return; }
      } else if (!S.draft.lyrics) S.draft.lyrics = S.draft.seed || "";
      go("write");
    }
    if (act === "regen" && S.draft) {
      readDraft();
      S.draft.variant = (S.draft.variant || 0) + 1;
      S.draft.mode = "ai";
      try { fillFromAI(); render(); } catch (err) { toast("다른 가사를 만들지 못했습니다"); }
    }
    if (act === "review") { readDraft(); go("review"); }
    if (act === "to-compose") {
      readDraft();
      const model = reviewModel();
      const lyrics = model.polished || (S.draft && S.draft.lyrics) || "";
      if (!linesOf(lyrics).length) { toast("가사를 먼저 적어 주세요"); return; }
      S.draft.lyrics = lyrics;
      S.draft.sections = null;
      ensureMusic(S.draft);
      go("compose");
    }
    if (act === "vocal" && S.draft) {
      readDraft();
      ensureMusic(S.draft);
      S.draft.vocal = Object.assign({}, S.draft.vocal, { texture: btn.dataset.value });
      render();
    }
    if (act === "make-song") {
      readDraft();
      const bpm = Number(S.draft.bpm);
      if (!(bpm >= 60 && bpm <= 180)) { toast("템포는 60에서 180 사이로 적어 주세요"); return; }
      S.draft.bpm = Math.round(bpm);
      saveSong("멜로디와 반주를 만들고 저장했습니다");
      playSong(S.current);
    }
    if (act === "back-write") {
      const model = reviewModel();
      if (model.polished) S.draft.lyrics = model.polished;
      S.draft.sections = null;
      go("write");
    }
    if (act === "save") saveSong();
    if (act === "play") playSong(findSong(btn.dataset.id));
    if (act === "toggle") toggle();
    if (act === "layer") {
      S.layer = btn.dataset.layer;
      if (S.current && IntempoAudio.isPlaying()) playSong(S.current, IntempoAudio.currentTime());
      else updatePlayer();
    }
    if (act === "seek") {
      if (!S.current) return;
      const rect = btn.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      if (!S.arrangement) S.arrangement = IntempoMusic.build(engineOf(S.current));
      playSong(S.current, (S.arrangement.duration || 0) * ratio);
    }
    if (act === "wav") downloadWav();
    if (act === "midi" && S.current) {
      const engine = engineOf(S.current);
      download(IntempoMusic.toMidi(IntempoMusic.build(engine), engine.vocal), safe(S.current.title) + ".mid");
    }
    if (act === "toggle-public" && S.current && S.current.isMine) {
      S.current.isPublic = !S.current.isPublic;
      saveProjects();
      render();
    }
    if (act === "remove" && S.current && S.current.isMine) {
      if (!confirm("이 곡을 내 프로젝트에서 지울까요?")) return;
      S.projects = S.projects.filter((item) => item.id !== S.current.id);
      saveProjects();
      S.current = null;
      IntempoAudio.stop();
      go("projects");
    }
    if (act === "edit-lyrics" && S.current && S.current.isMine) {
      S.draft = {
        id: S.current.id, title: S.current.title, genre: S.current.genre, mood: S.current.mood,
        mode: "write", seed: S.current.hook, lyrics: S.current.lyrics, isPublic: S.current.isPublic,
        createdAt: S.current.createdAt, melodySeed: S.current.melodySeed,
      };
      go("write");
    }
    if (act === "record") startRecord();
    if (act === "clear-recent") { S.recent = []; localStorage.setItem(RECENT, "[]"); render(); }
    if (act === "recent") { S.query = btn.dataset.q; render(); }
  }
  function onInput(event) {
    const el = event.target;
    if (el.dataset.draft && S.draft) {
      S.draft[el.dataset.draft] = el.value;
      if (el.dataset.draft === "lyrics") S.draft.sections = null;
    }
    if (el.dataset.live === "name") {
      S.profile.name = el.value.trim() || "나";
      localStorage.setItem(PROFILE, JSON.stringify(S.profile));
      markNav();
    }
    if (el.id === "q") {
      S.query = el.value;
      clearTimeout(S.searchTimer);
      S.searchTimer = setTimeout(() => {
        if (S.view !== "search") return;
        render();
        const box = document.getElementById("q");
        if (box) {
          box.focus();
          const end = box.value.length;
          box.setSelectionRange(end, end);
        }
      }, 180);
    }
  }
  function onKey(event) {
    if (event.key === "Enter" && event.target.id === "q") {
      const q = S.query.trim();
      if (q) {
        S.recent = [q].concat(S.recent.filter((word) => word !== q)).slice(0, 6);
        localStorage.setItem(RECENT, JSON.stringify(S.recent));
      }
      render();
    }
    if (event.code === "Space") {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON") return;
      event.preventDefault();
      toggle();
    }
  }
  function init() {
    load();
    document.body.addEventListener("click", onClick);
    document.body.addEventListener("input", onInput);
    document.getElementById("player-open").addEventListener("click", () => { if (S.current) go("detail"); });
    document.addEventListener("keydown", onKey);
    window.addEventListener("error", (event) => {
      const el = document.getElementById("boot-error");
      el.hidden = false;
      el.textContent = event.message || "화면을 그리지 못했습니다";
    });
    render();
    requestAnimationFrame(frame);
  }
  return { init };
})();
document.addEventListener("DOMContentLoaded", () => IntempoApp.init());
