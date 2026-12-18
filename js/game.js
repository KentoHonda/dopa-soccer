// ドパサッカー: 算数3問 → ドパルーレット3回 → 試合、をくり返して世田谷大会から全国大会まで勝ちぬく。
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pickW = w => { let u = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { u -= w[i]; if (u < 0) return i; } return w.length - 1; };
  const sleep = ms => new Promise(r => setTimeout(r, ms * (FAST ? 0.15 : 1)));
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const FAST = new URLSearchParams(location.search).has("fast");   // 動作確認用: 演出を速くする

  /* ---------- 決まりごと ---------- */
  const GRADES = [[90, "S", "#ff5ec8"], [80, "A", "#d94ae0"], [70, "B", "#e8402e"], [60, "C", "#f08018"], [50, "D", "#e0b400"], [40, "E", "#3fae4a"], [20, "F", "#42a8e8"], [0, "G", "#9aa8bd"]];
  const gradeOf = v => GRADES.find(g => v >= g[0]);
  // ルーレットの当たり帯(参考: 野球人生スロットの7段階)。設定が高いほど上の帯が出やすい
  const TIERS = [[30, 39], [40, 49], [50, 59], [60, 69], [70, 79], [80, 89], [90, 99]];
  const SET_W = {
    1: [30, 30, 22, 11, 5, 1.6, 0.4],
    2: [22, 28, 25, 15, 7, 2.4, 0.6],
    3: [14, 24, 28, 19, 10, 4, 1],
    4: [6, 14, 26, 27, 17, 8, 2],
    5: [2, 8, 18, 29, 25, 14, 4],
    6: [0, 3, 12, 25, 30, 21, 9],
  };
  // 予告ランプの色(当たり帯ごとの出やすさ)。赤でもハズレることがあるのがドパ
  const LAMP = [
    [["blue", 80], ["green", 18], ["red", 2]],
    [["blue", 70], ["green", 25], ["red", 5]],
    [["blue", 55], ["green", 35], ["red", 10]],
    [["blue", 35], ["green", 45], ["red", 18], ["gold", 2]],
    [["blue", 15], ["green", 35], ["red", 40], ["gold", 10]],
    [["green", 15], ["red", 45], ["gold", 40]],
    [["red", 15], ["gold", 35], ["rainbow", 50]],
  ];
  const LAMP_TXT = { blue: "…", green: "チャンス?", red: "チャンス!", gold: "激アツ!!", rainbow: "確定!!!" };

  const POS = [
    { id: "FW", role: "FW", x: 50, y: 13 },
    { id: "MF1", role: "MF", x: 18, y: 38 }, { id: "MF2", role: "MF", x: 50, y: 42 }, { id: "MF3", role: "MF", x: 82, y: 38 },
    { id: "DF1", role: "DF", x: 18, y: 66 }, { id: "DF2", role: "DF", x: 50, y: 69 }, { id: "DF3", role: "DF", x: 82, y: 66 },
    { id: "GK", role: "GK", x: 50, y: 89 },
  ];
  const ABIL = { FW: ["シュート", "スピード", "ドリブル"], MF: ["パス", "ドリブル", "スタミナ"], DF: ["ディフェンス", "フィジカル", "スピード"], GK: ["セーブ", "はんのう", "キック"] };
  const SEI = ["佐藤", "鈴木", "高橋", "田中", "伊藤", "渡辺", "山本", "中村", "小林", "加藤", "吉田", "山田", "松本", "井上", "木村", "清水", "斎藤", "山口", "池田", "橋本", "石川", "前田", "藤田", "岡田", "長谷川", "村上", "近藤", "坂本"];
  const MEI = ["陽翔", "蓮", "湊", "悠真", "大和", "颯太", "樹", "陸", "翔", "健太", "大翔", "蒼", "律", "朝陽", "悠人", "一輝", "拓海", "航", "颯", "晴", "奏太", "瑛太", "陽向", "結翔", "湊斗", "大雅"];

  const TOURS = [
    { name: "世田谷大会", rounds: ["1回戦", "2回戦", "3回戦", "準決勝", "決勝"], pow: [34, 40, 46, 51, 55],
      teams: ["桜新町キッカーズ", "経堂SC", "三軒茶屋FC", "成城ユナイテッド", "二子玉川SC", "用賀ジュニア", "千歳烏山FC", "下北沢キッズ", "駒沢ウイングス", "等々力FC"] },
    { name: "東京都大会", rounds: ["1回戦", "2回戦", "準々決勝", "準決勝", "決勝"], pow: [59, 63, 66, 69, 72],
      teams: ["八王子ファイターズ", "町田ジュニアFC", "府中キッカーズ", "江戸川SC", "練馬ユナイテッド", "立川ブルーズ", "品川シーガルズ", "足立レッズ", "調布スターズ", "杉並FC"] },
    { name: "全国大会", rounds: ["1回戦", "2回戦", "3回戦", "準々決勝", "準決勝", "決勝"], pow: [76, 79, 82, 84, 86, 89],
      teams: ["札幌スノーズ", "仙台イーグルス", "名古屋シャチホコFC", "なにわキッカーズ", "神戸ポートSC", "博多ドリームス", "鹿児島サウスFC", "金沢ジュニア", "沖縄マリンズ", "静岡サッカー少年団", "新潟アルビーズ", "高松うどんFC"] },
  ];
  const STAGES = []; TOURS.forEach((t, ti) => t.rounds.forEach((r, ri_) => STAGES.push({ tour: ti, round: r, pow: t.pow[ri_], final: ri_ === t.rounds.length - 1 })));
  const stageLabel = i => `${TOURS[STAGES[i].tour].name} ${STAGES[i].round}`;

  /* ---------- 保存 ---------- */
  const KEY = "dopa-soccer-v1";
  let S = load();
  function load() {
    try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.stats) { v.uc = v.uc || [0, 0, 0, 0]; v.waza = v.waza || {}; return v; } } catch (e) { /* 初回 */ }
    // uc[レベル] = そのレベルで正解した数(次のレベルをひらくのに使う) / waza[ワザ名] = そのワザの問題をいっぱつ正解した数
    return { run: null, stats: {}, best: -1, recent: [], recentGenres: [], teamName: "", total: 0, correct: 0, champion: 0, sound: true, uc: [0, 0, 0, 0], waza: {} };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 保存できなくても遊べる */ } }

  /* ---------- 音(WebAudio で合成。ファイル不要) ---------- */
  let AC = null;
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } } if (AC && AC.state === "suspended") AC.resume(); return AC; }
  function tone(f, dur, type, vol, at) {
    if (!S.sound) return; const a = ac(); if (!a) return;
    const t = a.currentTime + (at || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || "square"; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(vol || 0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  const SFX = {
    tick: () => tone(1200 + Math.random() * 400, 0.03, "square", 0.025),
    stop: (hi) => { tone(hi ? 1320 : 880, 0.12, "triangle", 0.12); },
    lamp: c => { const m = { blue: [440], green: [523, 659], red: [659, 784, 988], gold: [784, 988, 1175, 1568], rainbow: [523, 659, 784, 1047, 1319, 1568, 2093] }[c]; m.forEach((f, i) => tone(f, 0.18, "square", 0.07, i * 0.07)); },
    correct: () => [880, 1109, 1319].forEach((f, i) => tone(f, 0.2, "triangle", 0.12, i * 0.09)),
    wrong: () => [300, 220].forEach((f, i) => tone(f, 0.25, "sawtooth", 0.06, i * 0.15)),
    jackpot: () => [523, 659, 784, 1047, 784, 1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.2, "square", 0.08, i * 0.08)),
    good: () => [659, 880, 1175].forEach((f, i) => tone(f, 0.16, "square", 0.07, i * 0.08)),
    goal: () => [523, 523, 784, 1047].forEach((f, i) => tone(f, 0.25, "square", 0.09, i * 0.12)),
    lost: () => tone(180, 0.4, "sawtooth", 0.06),
    whistle: () => { tone(2200, 0.35, "sine", 0.06); tone(2400, 0.35, "sine", 0.04); },
    reach: () => [988, 0, 988, 0, 988].forEach((f, i) => f && tone(f, 0.1, "square", 0.07, i * 0.1)),
    fanfare: () => [523, 659, 784, 1047, 0, 784, 1047, 1319, 1568].forEach((f, i) => f && tone(f, 0.28, "triangle", 0.11, i * 0.14)),
  };

  /* ---------- 演出 ---------- */
  const cv = $("fx"), cx = cv.getContext("2d"); let parts = [], raf = 0;
  function resize() { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; }
  addEventListener("resize", resize); resize();
  function confetti(n, rainbow) {
    const cols = rainbow ? ["#ff4d4d", "#ffb020", "#ffe14d", "#4dff88", "#4dc3ff", "#8a5cff", "#ff5ec8"] : ["#ffd54a", "#ffb300", "#fff2a8", "#ffffff"];
    for (let i = 0; i < n; i++) parts.push({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.4, vx: (Math.random() - 0.5) * 4, vy: 2 + Math.random() * 5, r: (4 + Math.random() * 6) * devicePixelRatio, c: pick(cols), a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, life: 200 + Math.random() * 80 });
    if (!raf) raf = requestAnimationFrame(step);
  }
  function step() {
    cx.clearRect(0, 0, cv.width, cv.height);
    parts = parts.filter(p => p.life-- > 0 && p.y < cv.height + 40);
    for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.a += p.va; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c; cx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); cx.restore(); }
    raf = parts.length ? requestAnimationFrame(step) : 0; if (!raf) cx.clearRect(0, 0, cv.width, cv.height);
  }
  function flash(kind) { const f = $("flash"); f.className = "flash " + kind; void f.offsetWidth; f.classList.add("on"); }
  async function bigText(txt, kind, ms) {
    ms = ms || 1100;
    const b = $("bigtxt"); b.innerHTML = txt; b.className = "bigtxt " + (kind || "");
    b.style.animationDuration = Math.round(ms * (FAST ? 0.15 : 1)) + "ms";   // 表示時間に合わせて文字の動きも縮める
    void b.offsetWidth; b.classList.add("on");
    await sleep(ms); b.classList.remove("on");
  }

  /* ---------- 選手 ---------- */
  const name = () => pick(SEI) + " " + pick(MEI);
  function makePlayer(role, abil) { const ov = Math.round(abil.reduce((a, b) => a + b, 0) / abil.length); return { name: name(), role, abil, ov }; }
  function rookie(role) { return makePlayer(role, [ri(22, 40), ri(22, 40), ri(22, 40)]); }
  function rollPlayer(role, setting) {
    const tier = pickW(SET_W[setting]), [lo, hi] = TIERS[tier];
    const abil = [ri(lo, hi), ri(lo, hi), ri(lo, hi)];
    if (Math.random() < 0.25) { const k = ri(0, 2); abil[k] = clamp(abil[k] + ri(3, 9), 1, 99); }   // とびぬけた武器
    const p = makePlayer(role, abil); p.tier = tier; p.setting = setting; return p;
  }
  function teamPower(run) { const v = POS.map(p => run.players[p.id].ov); return Math.round(v.reduce((a, b) => a + b, 0) / v.length * 10) / 10; }
  function gradeBadge(v) { const g = gradeOf(v); return `<span class="grade" style="--g:${g[2]}">${g[1]}</span>`; }

  /* ---------- 画面 ---------- */
  function show(id) { document.querySelectorAll(".screen").forEach(s => s.classList.add("hidden")); $(id).classList.remove("hidden"); scrollTo(0, 0); }
  function renderPitch(el, run, opt) {
    opt = opt || {};
    el.innerHTML = `<div class="pitch-lines"><i class="c"></i><i class="h"></i><i class="b1"></i><i class="b2"></i></div>` + POS.map(p => {
      const pl = run.players[p.id], g = gradeOf(pl.ov);
      const sel = opt.selected === p.id ? " sel" : "", hl = opt.flash === p.id ? " pop" : "";
      return `<button class="pl${sel}${hl}${opt.selectable ? " can" : ""}" data-pos="${p.id}" style="left:${p.x}%;top:${p.y}%;--g:${g[2]}">
        <span class="pl-role">${p.role}</span><span class="pl-g">${g[1]}</span><span class="pl-ov">${pl.ov}</span><span class="pl-name">${esc(pl.name.split(" ")[1])}</span></button>`;
    }).join("");
    if (opt.onPick) el.querySelectorAll(".pl").forEach(b => b.addEventListener("click", () => opt.onPick(b.dataset.pos)));
  }
  function pcard(p, label) {
    const ab = ABIL[p.role].map((n, i) => { const g = gradeOf(p.abil[i]); return `<div class="ab"><span>${n}</span><b style="color:${g[2]}">${g[1]} ${p.abil[i]}</b></div>`; }).join("");
    return `<div class="pc-label">${label}</div><div class="pc-top">${gradeBadge(p.ov)}<span class="pc-ov">${p.ov}</span></div><div class="pc-name">${esc(p.name)}</div>${ab}`;
  }
  // 設定(1〜6)は数字では見せず、コインの色で見せる: グレー<青<緑<赤<金<虹
  const COIN = ["", "グレー", "青", "緑", "赤", "金", "虹"];
  const coin = (set, cls, label) => `<span class="coin c${set}${cls ? " " + cls : ""}"><i></i>${label == null ? COIN[set] + "コイン" : label}</span>`;
  function tickets(el, list, cur) {
    el.innerHTML = list.map((t, i) => coin(t.set, (i < cur ? "used" : "") + (i === cur ? " cur" : ""), t.bonus ? "ボーナス" : "")).join("");
  }

  /* ---------- タイトル ---------- */
  function title() {
    $("team-name").value = S.teamName || "";
    $("btn-continue").classList.toggle("hidden", !S.run);
    $("title-best").innerHTML = S.best >= 0 ? `さいこう記録: <b>${bestLabel(S.best)}</b>${S.champion ? ` / 日本一 ${S.champion}回` : ""}` : "";
    show("s-title");
  }
  function bestLabel(w) { return w >= STAGES.length ? "全国大会 優勝(日本一)" : w === 0 ? `${stageLabel(0)} 敗退` : `${stageLabel(w)} 進出`; }
  function newRun() {
    S.teamName = ($("team-name").value || "").trim() || "ドパFC";
    const players = {}; POS.forEach(p => players[p.id] = rookie(p.role));
    const opps = []; TOURS.forEach(t => { const pool = t.teams.slice().sort(() => Math.random() - 0.5); t.rounds.forEach((_, i) => opps.push(pool[i])); });
    S.run = { name: S.teamName, players, stage: 0, opps, tickets: [], tIdx: 0, lost: 0, games: 0, q: 0, c: 0 };   // lost: いまの試合で負けた回数
    save(); hub();
  }

  /* ---------- 試合前 ---------- */
  function hub() {
    const R = S.run, st = STAGES[R.stage];
    $("hub-tour").textContent = TOURS[st.tour].name; $("hub-tour").className = "tour-name t" + st.tour;
    $("hub-round").innerHTML = st.round + (st.final ? "!!" : "") + (R.lost ? ` <small class="retry">再チャレンジ ${R.lost + 1}回目</small>` : "");
    $("hub-progress").innerHTML = TOURS.map((t, ti) => `<div class="pg-tour"><span class="pg-name">${t.name.replace("大会", "")}</span>${t.rounds.map((r, i) => {
      const idx = STAGES.findIndex(s => s.tour === ti && s.round === r); return `<i class="${idx < R.stage ? "won" : idx === R.stage ? "now" : ""}" title="${r}"></i>`; }).join("")}</div>`).join("");
    const tp = teamPower(R), op = st.pow;
    $("vs-me-name").textContent = R.name; $("vs-me-power").innerHTML = `${gradeBadge(tp)} ${tp}`;
    $("vs-op-name").textContent = R.opps[R.stage]; $("vs-op-power").innerHTML = `${gradeBadge(op)} ${op}`;
    renderPitch($("hub-pitch"), R);
    // ルーレットの途中ならルーレットへ、回し終えていたら試合へ(ページを開き直しても算数をやり直せないように)
    const has = R.tickets.length > 0, pending = has && R.tIdx < R.tickets.length, ready = has && !pending;
    $("btn-quiz").classList.toggle("hidden", has); $("btn-to-roulette").classList.toggle("hidden", !pending); $("btn-hub-match").classList.toggle("hidden", !ready);
    show("s-hub");
  }

  /* ---------- 算数 ---------- */
  let QZ = null;
  const LV_NAME = ["", "かんたん", "ふつう", "むずかしい"];
  const UNLOCK_N = 8;   // 1つ下のレベルでこの数だけ正解すると、次のレベルがひらく
  const maxLv = () => S.uc[1] < UNLOCK_N ? 1 : S.uc[2] < UNLOCK_N ? 2 : 3;
  function renderPick() {
    const top = maxLv();
    document.querySelectorAll(".pick-btn").forEach(b => {
      const lv = +b.dataset.lv, lock = lv > top, sub = b.querySelector(".pick-sub");
      b.disabled = lock; b.classList.toggle("locked", lock);
      if (!lock) { sub.innerHTML = `せいかいで ${coin(3 + lv)}`; return; }
      const got = Math.min(S.uc[lv - 1], UNLOCK_N);
      sub.innerHTML = lv - 1 > top ? `🔒 ${LV_NAME[lv - 1]}をひらいてから` :
        `🔒 ${LV_NAME[lv - 1]}で あと<b>${UNLOCK_N - got}問</b> せいかいで ひらく<span class="ul-bar"><i style="width:${Math.round(got / UNLOCK_N * 100)}%"></i></span>`;
    });
  }
  function chooseQuestion(level) {
    const G = Q.GENRES.filter(g => !S.recentGenres.slice(-6).includes(g));
    const w = G.map(g => { const s = S.stats[g]; const miss = s && s.n ? 1 - s.c / s.n : 0.5; return 1 + 2 * miss; });
    for (let t = 0; t < 30; t++) {
      const g = G[pickW(w)], q = Q.make(g, level);
      if (!S.recent.includes(q.key) || t === 29) {
        S.recent.push(q.key); if (S.recent.length > 400) S.recent.splice(0, S.recent.length - 400);
        S.recentGenres.push(g); if (S.recentGenres.length > 12) S.recentGenres.shift();
        return q;
      }
    }
  }
  function startQuiz() {
    QZ = { i: 0, n: 3, res: [] };
    show("s-quiz"); nextQuestion();
  }
  function nextQuestion() {
    $("quiz-count").textContent = `第${QZ.i + 1}問 / ${QZ.n}`;
    tickets($("quiz-tickets"), QZ.res.map(r => ({ set: r.set })), -1);
    $("quiz-result").classList.add("hidden");
    renderPick();
    $("quiz-card").classList.add("hidden"); $("quiz-pick").classList.remove("hidden");
    $("s-quiz").classList.add("picking");
  }
  function askQuestion(lv) {
    const q = chooseQuestion(lv); QZ.q = q; QZ.lv = lv; QZ.miss = 0;
    $("quiz-pick").classList.add("hidden"); $("quiz-card").classList.remove("hidden");
    $("s-quiz").classList.remove("picking");
    if (window.Memo) Memo.clear();   // 新しい問題になったらノートを白紙に
    $("quiz-main").scrollTop = 0;
    $("q-genre").textContent = q.genre; $("q-level").textContent = "★".repeat(lv) + " " + LV_NAME[lv]; $("q-level").className = "q-level lv" + lv;
    $("q-text").innerHTML = q.html; $("q-fig").innerHTML = q.fig;
    $("q-choices").innerHTML = q.choices.map((c, i) => `<button class="choice${q.rich ? " rich" : ""}" data-i="${i}"><span class="cn">${"①②③④⑤⑥"[i]}</span>${q.rich ? c : esc(c)}</button>`).join("");
    $("q-hint").innerHTML = ""; $("q-hint").classList.add("hidden");
    $("q-choices").querySelectorAll(".choice").forEach(b => b.addEventListener("click", () => answer(+b.dataset.i)));
  }
  const HINT_MAX = 2;   // まちがえても、ヒントを見て あと2回まで答えなおせる
  function answer(i) {
    const q = QZ.q, ok = i === q.answer;
    if (!ok && QZ.miss < HINT_MAX) {   // まだ答えは見せない。ヒントを出してもう一回
      QZ.miss++;
      const b = $("q-choices").querySelector(`.choice[data-i="${i}"]`); b.disabled = true; b.classList.add("wrong", "out");
      SFX.wrong();
      $("q-hint").innerHTML = `<div class="hint-head">おしい！ ヒント${"①②"[QZ.miss - 1]}</div>` +
        q.hints.slice(0, QZ.miss).map((t, k) => `<div class="hint-row"><b>${"①②"[k]}</b>${t}</div>`).join("") +
        `<div class="hint-note">${QZ.miss < HINT_MAX ? "もう一回！" : "ラストチャンス！"} 正解なら ${coin(3 + QZ.lv - QZ.miss)}</div>`;
      $("q-hint").classList.remove("hidden");
      $("q-hint").scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }
    const first = ok && QZ.miss === 0;   // いっぱつ正解だけを「正解」として記録する
    $("q-choices").querySelectorAll(".choice").forEach((b, k) => { b.disabled = true; if (k === q.answer) b.classList.add("right"); else if (k === i) b.classList.add("wrong"); });
    const st = S.stats[q.genre] || (S.stats[q.genre] = { n: 0, c: 0 }); st.n++; if (first) st.c++;
    S.total++; if (first) S.correct++;
    if (S.run) { S.run.q++; if (first) S.run.c++; }
    const before = maxLv(); if (first) S.uc[QZ.lv]++;
    const after = maxLv();
    if (first && q.waza) S.waza[q.waza.name] = (S.waza[q.waza.name] || 0) + 1;
    // いっぱつ正解: かんたん=赤・ふつう=金・むずかしい=虹 / ヒントで正解: 1回まちがえるごとに1つ下の色 / まちがい: グレー・青・緑(運だめし)
    const set = ok ? 3 + QZ.lv - QZ.miss : 1 + pickW([45, 35, 20]);
    QZ.res.push({ ok: first, set });
    save();
    const toNext = after === before && before < 3 && QZ.lv === before && first ? `<div class="ul-note">${LV_NAME[before + 1]}がひらくまで あと${UNLOCK_N - S.uc[before]}問</div>` : "";
    ok ? SFX.correct() : SFX.wrong();
    if (ok) { flash(first && QZ.lv === 3 ? "gold" : "white"); if (first && QZ.lv === 3) confetti(60, false); }
    setTimeout(() => {
      $("q-hint").classList.add("hidden");
      $("qr-head").innerHTML = first ? `<span class="ok">せいかい！</span>` : ok ? `<span class="ok">ヒントで せいかい！</span>` : `<span class="ng">ざんねん…</span>`;
      $("qr-set").innerHTML = `${coin(set, "big")}<div class="coin-msg">${ok ? "ゲット！" : "運だめしコイン"}</div>${toNext}`;
      const w = q.waza, tip = w ? `<div class="qr-tip waza-tip"><b>${w.icon} 今日のワザ「${w.name}」</b>${first ? `<span class="waza-up">ワザ図鑑 ${S.waza[w.name]}回目！</span>` : ""}<br>${q.tip}</div>`
        : q.tip ? `<div class="qr-tip"><b>💡コツ</b> ${q.tip}</div>` : "";
      $("qr-explain").innerHTML = `<div class="qr-ans">こたえ: <b>${q.rich ? q.choices[q.answer] : esc(q.choices[q.answer])}</b></div><div class="qr-how">${q.explain}</div>${tip}`;
      if (after > before) setTimeout(() => { SFX.fanfare(); bigText(`「${LV_NAME[after]}」がひらいた!!`, "gold", 1600); confetti(140, true); }, 500);
      $("btn-qnext").textContent = QZ.i + 1 < QZ.n ? "つぎの問題へ ▶" : "ドパルーレットへ ▶";
      $("quiz-result").classList.remove("hidden");
      $("quiz-result").scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, ok ? 500 : 700);
  }
  function quizNext() {
    QZ.i++;
    if (QZ.i < QZ.n) { nextQuestion(); return; }
    const t = QZ.res.map(r => ({ set: r.set }));
    if (QZ.res.every(r => r.ok)) t.push({ set: 6, bonus: true });
    S.run.tickets = t; S.run.tIdx = 0; save();
    roulette();
  }

  /* ---------- ドパルーレット ---------- */
  let RL = null;
  // いちばん弱い選手(総合が低い順のさいしょ)を自動でえらんでおく。ほかの選手をタップしてかえてもよい
  const weakest = () => POS.reduce((a, p) => S.run.players[p.id].ov < S.run.players[a].ov ? p.id : a, POS[0].id);
  function roulette() {
    RL = { sel: S.run.tIdx < S.run.tickets.length ? weakest() : null, busy: false, last: null };
    $("cmp").classList.add("hidden");
    show("s-roul"); roulRender();
    if (S.run.tickets.length === 4 && S.run.tIdx === 0) bigText("全問正解ボーナス！<br><small>ルーレット+1回</small>", "gold", 1400);
  }
  function roulRender(flashPos) {
    const R = S.run, done = R.tIdx >= R.tickets.length;
    tickets($("roul-tickets"), R.tickets, R.tIdx);
    renderPitch($("roul-pitch"), R, { selectable: !done && !RL.busy, selected: done ? null : RL.sel, flash: flashPos,
      onPick: id => { if (RL.busy || done) return; RL.sel = id; RL.last = null; $("cmp").classList.add("hidden"); SFX.tick(); roulRender(); } });
    $("btn-spin").classList.toggle("hidden", done || !RL.sel || RL.busy);
    $("btn-to-match").classList.toggle("hidden", !done);
    $("slot").classList.toggle("hidden", done && !RL.last);
    const role = RL.sel ? POS.find(p => p.id === RL.sel).role : null;
    if (!RL.busy && !RL.last) {   // 直前のけっかを見せている間はリールをそのままにする
      [0, 1, 2].forEach(i => { const r = $("reel" + i); r.querySelector(".reel-name").textContent = role ? ABIL[role][i] : "-"; r.querySelector(".reel-num").textContent = "--"; r.className = "reel"; r.style.removeProperty("--g"); });
      $("slot-lamp").className = "slot-lamp"; $("slot-lamp-txt").textContent = ""; $("slot-result").innerHTML = "";
    }
    $("roul-msg").innerHTML = done ? `ルーレット終了！ チーム力 <b>${teamPower(R)}</b>` :
      RL.busy ? `<b>${RL.sel.replace(/\d/, "")}</b> をスカウト中…` :
      `${RL.sel === weakest() ? "いちばん弱い " : ""}<b>${RL.sel.replace(/\d/, "")}</b> をスカウト！ ${coin(R.tickets[R.tIdx].set)} で まわそう<br><small>強い選手が出たら自動で入れかえ(ほかの選手をタップしてえらんでもOK)</small>`;
  }
  async function spin() {
    if (RL.busy || !RL.sel) return;
    RL.last = null; $("cmp").classList.add("hidden"); roulRender();   // リールを新しいポジション用にもどす
    RL.busy = true; roulRender(); ac();
    const R = S.run, tk = R.tickets[R.tIdx], role = POS.find(p => p.id === RL.sel).role;
    const p = rollPlayer(role, tk.set), tier = p.tier;
    // 1) 予告ランプ
    const lampList = LAMP[tier], color = lampList[pickW(lampList.map(x => x[1]))][0];
    const lamp = $("slot-lamp"); lamp.className = "slot-lamp spin"; $("slot-lamp-txt").textContent = "";
    await sleep(500);
    lamp.className = "slot-lamp " + color; $("slot-lamp-txt").textContent = LAMP_TXT[color]; SFX.lamp(color);
    if (color === "rainbow") { flash("rainbow"); confetti(40, true); }
    else if (color === "gold") flash("gold");
    await sleep(color === "blue" ? 500 : 1000);
    // 2) リール
    const reels = [0, 1, 2].map(i => $("reel" + i)), timers = [];
    reels.forEach((r, i) => { r.className = "reel spinning"; timers[i] = setInterval(() => { r.querySelector(".reel-num").textContent = ri(10, 99); if (i === 0) SFX.tick(); }, 55); });
    const stopReel = (i) => { clearInterval(timers[i]); const r = reels[i], v = p.abil[i], g = gradeOf(v); r.className = "reel stopped"; r.style.setProperty("--g", g[2]); r.querySelector(".reel-num").textContent = v; SFX.stop(v >= 80); };
    await sleep(800); stopReel(0);
    await sleep(500); stopReel(1);
    if (p.abil[0] >= 75 && p.abil[1] >= 75) {
      reels[2].classList.add("reach"); SFX.reach(); bigText("リーチ!!", "red", 900);
      await sleep(1700);
    } else await sleep(600);
    stopReel(2); reels[2].classList.remove("reach");
    await sleep(350);
    // 3) けっか
    const g = gradeOf(p.ov);
    $("slot-result").innerHTML = `<div class="sr-grade" style="--g:${g[2]}">${g[1]}</div><div class="sr-ov">総合 <b>${p.ov}</b></div><div class="sr-name">${esc(p.name)}</div>`;
    $("slot-result").className = "slot-result on g" + g[1];
    if (g[1] === "S") { flash("rainbow"); confetti(160, true); SFX.jackpot(); await bigText("ドパーーン!!", "rainbow", 1500); }
    else if (g[1] === "A") { flash("gold"); confetti(80, false); SFX.jackpot(); await bigText("激アツ!!", "gold", 1200); }
    else if (g[1] === "B") { flash("red"); SFX.good(); await bigText("ナイス!", "red", 800); }
    else SFX.stop(false);
    // 4) 自動で決める: 強ければ入れかえ、同じか弱ければそのまま
    const pos = RL.sel, old = R.players[pos], better = p.ov > old.ov;
    $("cmp-old").innerHTML = pcard(old, "いまの選手"); $("cmp-new").innerHTML = pcard(p, "新しい選手");
    $("cmp-new").classList.toggle("better", better); $("cmp-old").classList.toggle("better", !better);
    $("cmp-verdict").innerHTML = better ? "強い！ 自動で入れかえ！" : "いまの選手のほうが強いので、そのまま";
    $("cmp-verdict").className = "cmp-verdict " + (better ? "swap" : "keep");
    if (better) { R.players[pos] = p; SFX.good(); }
    R.tIdx++; RL.busy = false; RL.last = { pos, better };
    RL.sel = R.tIdx < R.tickets.length ? weakest() : null; save();
    $("cmp").classList.remove("hidden"); roulRender(better ? pos : null);
    $("cmp").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  /* ---------- 試合 ---------- */
  function poisson(l) { let L = Math.exp(-l), k = 0, p = 1; do { k++; p *= Math.random(); } while (p > L); return k - 1; }
  let MT = null;
  async function startMatch() {
    const R = S.run, st = STAGES[R.stage], T = teamPower(R), O = st.pow;
    R.tickets = []; R.tIdx = 0; save();
    show("s-match");
    $("m-tour").textContent = stageLabel(R.stage); $("m-me").textContent = R.name; $("m-op").textContent = R.opps[R.stage];
    $("m-s1").textContent = "0"; $("m-s2").textContent = "0"; $("m-log").innerHTML = ""; $("m-end").classList.add("hidden"); $("m-pk").classList.add("hidden");
    $("m-clock").textContent = "キックオフ";
    const l1 = 1.35 * Math.exp((T - O) / 14), l2 = 1.35 * Math.exp((O - T) / 14);
    const g1 = Math.min(poisson(l1), 9), g2 = Math.min(poisson(l2), 9), ev = [];
    const scorer = () => { const c = POS.filter(p => p.role !== "GK").map(p => ({ p, w: (p.role === "FW" ? 5 : p.role === "MF" ? 2 : 0.5) * R.players[p.id].ov })); return R.players[c[pickW(c.map(x => x.w))].p.id]; };
    // 前半15分・後半15分。1分あたりの待ちを短くして、テンポよく終わらせる(点の入りやすさは試合時間に関係なく同じ)
    const HALF = 15, FULL = HALF * 2, tm = m => (m <= HALF ? "前半" : "後半") + ((m - 1) % HALF + 1) + "分";
    for (let i = 0; i < g1; i++) ev.push({ m: ri(1, FULL), me: true, who: scorer() });
    for (let i = 0; i < g2; i++) ev.push({ m: ri(1, FULL), me: false });
    for (let i = ri(1, 2); i > 0; i--) ev.push({ m: ri(2, FULL - 1), flavor: true });
    ev.sort((a, b) => a.m - b.m);
    log(`<b>${esc(R.name)}</b>(${T}) 対 <b>${esc(R.opps[R.stage])}</b>(${O})`, "info");
    SFX.whistle(); await sleep(350);
    let s1 = 0, s2 = 0, k = 0;
    for (let m = 1; m <= FULL; m++) {
      $("m-clock").textContent = tm(m);
      $("m-ball").style.left = clamp(50 + (s1 - s2) * 8 + ri(-30, 30), 6, 94) + "%";
      while (k < ev.length && ev[k].m === m) {
        const e = ev[k++];
        if (e.flavor) { const f = pick([`ナイスセーブ！ GK ${R.players.GK.name}`, `${R.players[pick(["DF1", "DF2", "DF3"])].name} がボールをうばった！`, `${R.players[pick(["MF1", "MF2", "MF3"])].name} のスルーパス！`, `あいてのシュートはポストに当たった！`]); log(`${tm(m)} ${esc(f)}`, ""); await sleep(150); continue; }
        if (e.me) { s1++; $("m-s1").textContent = s1; pulse("m-s1"); SFX.goal(); flash("gold"); confetti(50, false); log(`${tm(m)} ⚽ ゴール！ ${esc(e.who.name)}(${e.who.role})`, "goal"); await bigText("ゴーーール!!", "gold", 650); }
        else { s2++; $("m-s2").textContent = s2; pulse("m-s2"); SFX.lost(); flash("dark"); log(`${tm(m)} 失点… ${esc(R.opps[R.stage])}`, "lost"); await sleep(450); }
      }
      if (m === HALF) { log("ハーフタイム", "info"); SFX.whistle(); await sleep(300); }
      await sleep(60);
    }
    SFX.whistle(); $("m-clock").textContent = "試合終了";
    let win = s1 > s2, pkTxt = "";
    if (s1 === s2) { await sleep(300); const pk = await penalty(T, O, R); win = pk.win; pkTxt = ` (PK ${pk.a}-${pk.b})`; }
    await sleep(250);
    finishMatch(win, `${s1}-${s2}${pkTxt}`);
  }
  function log(html, cls) { const li = document.createElement("li"); li.className = cls || ""; li.innerHTML = html; $("m-log").prepend(li); }
  function pulse(id) { const el = $(id); el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
  async function penalty(T, O, R) {
    log("同点！ PK戦だ！", "info"); await bigText("PK戦!!", "red", 600);
    const pk = $("m-pk"); pk.classList.remove("hidden");
    const pA = clamp(0.72 + (R.players.FW.ov - O) / 250, 0.5, 0.92), pB = clamp(0.72 + (O - R.players.GK.ov) / 250, 0.5, 0.92);
    const A = [], B = []; let a = 0, b = 0;
    const draw = () => { pk.innerHTML = `<div>${A.map(x => x ? "○" : "×").join("")}</div><div>${B.map(x => x ? "○" : "×").join("")}</div>`; };
    for (let r = 0; r < 30; r++) {
      const ka = Math.random() < pA; A.push(ka); if (ka) a++; draw(); ka ? SFX.good() : SFX.lost(); await sleep(280);
      if (r < 5 && (a > b + (5 - r) || b > a + (4 - r))) break;
      const kb = Math.random() < pB; B.push(kb); if (kb) b++; draw(); kb ? SFX.lost() : SFX.good(); await sleep(280);
      if (r < 5 && (a > b + (4 - r) || b > a + (4 - r))) break;
      if (r >= 4 && a !== b) break;
    }
    return { win: a > b, a, b };
  }
  function finishMatch(win, score) {
    const R = S.run, st = STAGES[R.stage], tour = TOURS[st.tour];
    $("m-end").classList.remove("hidden");
    R.games = (R.games || 0) + 1;
    if (win) {
      R.stage++; R.lost = 0; S.best = Math.max(S.best, R.stage); save();
      SFX.fanfare(); confetti(st.final ? 220 : 90, st.final);
      if (R.stage >= STAGES.length) {
        $("m-end-head").innerHTML = `<span class="ok">日本一!!!</span>`; $("m-end-sub").textContent = `決勝 ${score}`;
        $("btn-m-next").textContent = "表しょう式へ ▶"; $("btn-m-next").onclick = () => endRun(true);
      } else if (st.final) {
        $("m-end-head").innerHTML = `<span class="ok">${tour.name} 優勝!!</span>`; $("m-end-sub").textContent = `${score}　つぎは ${TOURS[st.tour + 1].name} だ！`;
        $("btn-m-next").textContent = `${TOURS[st.tour + 1].name}へ ▶`; $("btn-m-next").onclick = hub;
        bigText(`${tour.name}<br>優勝!!`, "rainbow", 1800);
      } else {
        $("m-end-head").innerHTML = `<span class="ok">勝利！</span>`; $("m-end-sub").textContent = `${score}　${st.round} 突破！`;
        $("btn-m-next").textContent = "つぎの試合へ ▶"; $("btn-m-next").onclick = hub;
      }
    } else {
      SFX.wrong();
      // 負けても終わりにしない: 問題をといてガチャで強くなって、同じ試合にもう一度チャレンジ
      R.lost = (R.lost || 0) + 1;
      $("m-end-head").innerHTML = `<span class="ng">まけてしまった…</span>`;
      $("m-end-sub").textContent = `${score}　問題をといてガチャで強くなって、もう一度チャレンジだ！`;
      $("btn-m-next").textContent = "問題をといて再チャレンジ ▶"; $("btn-m-next").onclick = hub;
    }
    $("btn-m-next").classList.remove("hidden");
    save();
  }
  function endRun(champion) {
    const R = S.run;
    if (champion) S.champion = (S.champion || 0) + 1;
    $("end-head").innerHTML = champion ? `<span class="ok">🏆 日本一 🏆</span>` : `<span class="ng">ゲームセット</span>`;
    const rate = R.q ? Math.round(R.c / R.q * 100) : 0;
    $("end-body").innerHTML = `<div class="end-rec">${champion ? "全国大会 優勝！ おめでとう！" : `${stageLabel(R.stage)} で敗退`}</div>
      <div class="end-stats">今回の算数: <b>${R.c} / ${R.q}</b> 問正解(${rate}%)<br>チーム力: <b>${teamPower(R)}</b><br>試合: <b>${R.games || 0}試合</b>${R.games > STAGES.length ? `(負けても再チャレンジ ${R.games - STAGES.length}回)` : ""}<br>さいこう記録: <b>${bestLabel(S.best)}</b></div>`;
    renderPitch($("end-team"), R);
    S.run = null; save();
    show("s-end");
    if (champion) { confetti(300, true); SFX.fanfare(); }
  }

  /* ---------- あそびかた・きろく ---------- */
  function rules() {
    $("info-body").innerHTML = `<h2>あそびかた</h2>
      <ol class="rules">
        <li><b>算数チャレンジ</b>:1試合ごとに3問。問題ごとに むずかしさをえらぶ。右の<b>けいさんノート</b>に指やペンで計算を書ける。</li>
        <li>はじめは<b>かんたん</b>だけ。かんたんで${UNLOCK_N}問正解すると<b>ふつう</b>が、ふつうで${UNLOCK_N}問正解すると<b>むずかしい</b>がひらく！</li>
        <li>答えると<b>コイン</b>がもらえる。色がいいほど、ルーレットで強い選手が出やすい！<br>${[1, 2, 3, 4, 5, 6].map(s => coin(s)).join(" ＜ ")}<br>いっぱつ正解なら かんたん=赤・ふつう=金・むずかしい=虹。</li>
        <li>まちがえても、すぐには答えが出ない。<b>ヒント</b>が出るので、あと2回まで答えなおせる！ ヒントで正解なら コインは1つ下の色。3回まちがえたら グレー・青・緑の「運だめしコイン」。</li>
        <li>3問全部いっぱつ正解なら <b>ボーナスの虹コイン</b>で ルーレット+1回！</li>
        <li>答えのあとに「<b>今日のワザ</b>」が出る。きろくの<b>ワザ図鑑</b>で、8つのワザ(考え方)をきたえよう。</li>
        <li><b>ドパルーレット</b>:いちばん弱い選手が自動でえらばれる(ほかの選手をタップしてかえてもOK)。強い選手が出たら<b>自動で入れかえ</b>、弱かったらそのまま。 予告ランプが<span style="color:#ff5252">赤</span>・<span style="color:#ffc400">金</span>・<span class="rainbow-txt">虹</span>なら期待大！</li>
        <li>8人制(GK1・DF3・MF3・FW1)、前半15分・後半15分。8人の総合の平均が「チーム力」。</li>
        <li>世田谷大会 → 東京都大会 → 全国大会。負けても大丈夫！ 問題をといてガチャを引けば、<b>同じ試合に何度でも再チャレンジ</b>できる。</li>
      </ol>
      <p class="note">問題は毎回ちがう数字で作られるので、答えをおぼえることはできません。ニガテなジャンルほど出やすくなります。</p>`;
    show("s-info");
  }
  function record() {
    const rows = Q.GENRES.map(g => { const s = S.stats[g] || { n: 0, c: 0 }; return { g, n: s.n, c: s.c, r: s.n ? s.c / s.n : -1 }; })
      .sort((a, b) => (a.r < 0) - (b.r < 0) || a.r - b.r);
    const rate = S.total ? Math.round(S.correct / S.total * 100) : 0;
    $("info-body").innerHTML = `<h2>きろく</h2>
      <div class="rec-top">さいこう記録: <b>${S.best >= 0 ? bestLabel(S.best) : "まだなし"}</b><br>日本一: <b>${S.champion || 0}回</b><br>算数: <b>${S.correct} / ${S.total}</b> 問正解(${rate}%)<br>ひらいたレベル: <b>${LV_NAME.slice(1, maxLv() + 1).join("・")}</b>${maxLv() < 3 ? `(${LV_NAME[maxLv() + 1]}まで あと${UNLOCK_N - S.uc[maxLv()]}問)` : ""}</div>
      <h3>ワザ図鑑(いっぱつ正解の回数)</h3>
      <div class="waza-list">${Q.WAZA.map(w => { const n = S.waza[w.name] || 0, st = n >= 15 ? 3 : n >= 5 ? 2 : n >= 1 ? 1 : 0;
        return `<div class="waza-card${n ? "" : " none"}"><div class="wz-name">${w.icon} ${w.name}</div><div class="wz-star">${"★".repeat(st)}${"☆".repeat(3 - st)} <b>${n}回</b></div><div class="wz-desc">${w.desc}</div></div>`; }).join("")}</div>
      <h3>ジャンル別 正答率(ニガテ順)</h3>
      <table class="rec">${rows.map(r => `<tr><td>${r.g}</td><td class="bar"><i style="width:${r.r < 0 ? 0 : Math.round(r.r * 100)}%;background:${r.r < 0 ? "#555" : r.r >= 0.8 ? "#3fae4a" : r.r >= 0.5 ? "#e0b400" : "#e8402e"}"></i></td><td class="num">${r.n ? `${r.c}/${r.n}` : "-"}</td></tr>`).join("")}</table>
      <button id="btn-reset" class="btn small ghost">きろくを消す</button>`;
    $("btn-reset").onclick = () => { if (confirm("きろくを全部消しますか？(遊んでいるチームも消えます)")) { const snd = S.sound; localStorage.removeItem(KEY); S = load(); S.sound = snd; save(); record(); } };
    show("s-info");
  }

  /* ---------- ボタン ---------- */
  $("btn-new").onclick = () => { if (S.run && !confirm("いまのチームは消えます。はじめからにしますか？")) return; ac(); newRun(); };
  $("btn-continue").onclick = () => { ac(); hub(); };
  $("btn-rule").onclick = rules; $("btn-record").onclick = record; $("btn-info-back").onclick = title;
  $("btn-quiz").onclick = () => { ac(); startQuiz(); };
  $("btn-to-roulette").onclick = roulette;
  $("btn-hub-match").onclick = startMatch;
  $("btn-to-title").onclick = title;
  document.querySelectorAll(".pick-btn").forEach(b => b.addEventListener("click", () => { SFX.tick(); askQuestion(+b.dataset.lv); }));
  $("btn-qnext").onclick = quizNext;
  $("btn-spin").onclick = spin;
  $("btn-to-match").onclick = startMatch;
  $("btn-end-new").onclick = () => { $("team-name").value = S.teamName; newRun(); };
  $("btn-end-title").onclick = title;
  const sb = $("btn-sound"); sb.textContent = S.sound ? "🔊" : "🔇";
  sb.onclick = () => { S.sound = !S.sound; sb.textContent = S.sound ? "🔊" : "🔇"; save(); if (S.sound) SFX.good(); };

  title();
  window.__dopa = { S: () => S, QZ: () => QZ, Q, rollPlayer, teamPower };   // 動作確認用
})();
