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
  const DEMO = new URLSearchParams(location.search).has("demo");   // 動作確認用: ルーレットの見せ方を決め打ちできる(__dopa.force)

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
  // 予告ランプの色(当たり帯ごとの出やすさ)。赤でもハズレることがあるのがドパ。金は A 以上(当たり帯5〜)、虹は S(当たり帯6)だけ
  const LAMP = [
    [["blue", 80], ["green", 18], ["red", 2]],
    [["blue", 70], ["green", 25], ["red", 5]],
    [["blue", 55], ["green", 35], ["red", 10]],
    [["blue", 35], ["green", 45], ["red", 20]],
    [["blue", 15], ["green", 35], ["red", 50]],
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
    try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.stats) { v.waza = v.waza || {}; v.recentGenres = v.recentGenres || []; v.recent = v.recent || []; return v; } } catch (e) { /* 初回 */ }
    // stats[ジャンル] = {n: 答えた数, c: いっぱつ正解の数} / waza[ワザ名] = そのワザの問題をいっぱつ正解した数
    return { run: null, stats: {}, best: -1, recent: [], recentGenres: [], teamName: "", total: 0, correct: 0, champion: 0, sound: true, waza: {} };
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
    // ルーレットの見せ方の音
    cut: () => { noise(0.35, 0.12, 0, 2500); sweep(300, 1400, 0.3, "sawtooth", 0.05); },
    step: k => [523, 659, 784, 1047].slice(0, k + 1).forEach((f, i) => tone(f * (1 + k * 0.06), 0.12, "square", 0.07, i * 0.05)),
    again: k => { tone(196 + k * 60, 0.12, "square", 0.1); tone(392 + k * 120, 0.18, "square", 0.09, 0.08); noise(0.15, 0.1, 0, 900); },
    crowd: () => { noise(1.3, 0.16, 0, 700); [0, .15, .3, .45, .6, .75, .9].forEach(t => tone(90, 0.08, "square", 0.08, t)); },
    boom: () => { noise(1.2, 0.35, 0, 500); sweep(160, 40, 0.9, "sawtooth", 0.14); },
    kick: () => { noise(0.08, 0.3, 0, 3000); tone(120, 0.1, "square", 0.12); },
    glint: () => [1568, 2093, 2637].forEach((f, i) => tone(f, 0.1, "sine", 0.04, i * 0.06)),
    off: () => { tone(70, 0.06, "square", 0.2); noise(0.05, 0.2, 0, 4000); },   // プツン(フリーズ)
  };
  // ザーッという音(群れ・爆発・カットインの風)。f が低いほど こもった音
  function noise(dur, vol, at, f) {
    if (!S.sound) return; const a = ac(); if (!a) return;
    const n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(), flt = a.createBiquadFilter(), g = a.createGain();
    s.buffer = buf; flt.type = "lowpass"; flt.frequency.value = f || 1200; g.gain.value = vol || 0.15;
    s.connect(flt).connect(g).connect(a.destination); s.start(a.currentTime + (at || 0));
  }
  // 音の高さをすべらせる(シュッ・ヒューン)
  function sweep(f1, f2, dur, type, vol, at) {
    if (!S.sound) return; const a = ac(); if (!a) return;
    const t = a.currentTime + (at || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || "sawtooth"; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol || 0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }

  /* ---------- 演出 ---------- */
  const cv = $("fx"), cx = cv.getContext("2d"); let parts = [], raf = 0;
  function resize() { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; }
  addEventListener("resize", resize); resize();
  const RAINBOW = ["#ff4d4d", "#ffb020", "#ffe14d", "#4dff88", "#4dc3ff", "#8a5cff", "#ff5ec8"], GOLDS = ["#ffd54a", "#ffb300", "#fff2a8", "#ffffff"], REDS = ["#ff2e4d", "#ff9aa8", "#ffffff"];
  function confetti(n, rainbow) {
    const cols = rainbow ? RAINBOW : GOLDS;
    for (let i = 0; i < n; i++) parts.push({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.4, vx: (Math.random() - 0.5) * 4, vy: 2 + Math.random() * 5, r: (4 + Math.random() * 6) * devicePixelRatio, c: pick(cols), a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, life: 200 + Math.random() * 80 });
    if (!raf) raf = requestAnimationFrame(step);
  }
  // 1点から粒が飛び散る(x, y は画面の位置)
  function burst(x, y, n, cols, speed) {
    const d = devicePixelRatio;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = (0.35 + Math.random() * 0.65) * (speed || 10) * d;
      parts.push({ x: x * d, y: y * d, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: (3 + Math.random() * 5) * d, c: pick(cols), a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4, life: 45 + Math.random() * 35, f: 0.92 });
    }
    if (!raf) raf = requestAnimationFrame(step);
  }
  const center = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  function step() {
    cx.clearRect(0, 0, cv.width, cv.height);
    parts = parts.filter(p => p.life-- > 0 && p.y < cv.height + 40);
    for (const p of parts) {
      if (p.f) { p.vx *= p.f; p.vy *= p.f; }
      p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.a += p.va;
      cx.save(); cx.globalAlpha = Math.min(1, p.life / 20); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c; cx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); cx.restore();
    }
    raf = parts.length ? requestAnimationFrame(step) : 0; if (!raf) cx.clearRect(0, 0, cv.width, cv.height);
  }
  function flash(kind) { const f = $("flash"); f.className = "flash " + kind; void f.offsetWidth; f.classList.add("on"); }
  // 画面のふちが光る(red / gold / rainbow)。空で消す
  function edge(c) { $("edge").className = "edge" + (c ? " on " + c : ""); }
  // 画面がゆれる(big で長く)
  function shake(big) {
    const el = $("app");   // 画面ぜんたい(.screen はフェードインの動きを持っているので、そちらはさわらない)
    el.classList.remove("shake", "shake-l"); void el.offsetWidth; el.classList.add(big ? "shake-l" : "shake");
    setTimeout(() => el.classList.remove("shake", "shake-l"), 700);
  }
  // 演出の部品をその場で作る(終わったら消す)
  const mk = (cls, html, parent) => { const e = document.createElement("div"); e.className = cls; e.innerHTML = html || ""; (parent || document.body).appendChild(e); return e; };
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
  function rollPlayer(role, setting, tierIn) {   // tierIn: 先に決めておいた当たり帯(ボタンが光る見せ方のため)
    const tier = tierIn != null ? tierIn : pickW(SET_W[setting]), [lo, hi] = TIERS[tier];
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
  // 1回の算数チャレンジ = 同じジャンルの3問。
  // ホップ(図を見て数える)→ ステップ(図や表で2だん)→ ジャンプ(SAPIX の入室テストの形)と、同じ考え方で だんだんむずかしくする。
  let QZ = null;
  const STEP_NAME = ["", "ホップ", "ステップ", "ジャンプ"];
  // コインの色は運しだい。でも、いっぱつ正解ほど・ジャンプほど いい色が出やすい。
  // [グレー, 青, 緑, 赤, 金, 虹] の出やすさ。行は いっぱつ正解 / 1回まちがえて正解 / 2回まちがえて正解 / 3回まちがい
  const COIN_W = [null,
    [[0, 8, 30, 37, 18, 7], [10, 35, 35, 15, 5, 0], [30, 40, 20, 8, 2, 0], [50, 35, 15, 0, 0, 0]],      // ホップ
    [[0, 3, 17, 35, 30, 15], [5, 25, 35, 25, 8, 2], [20, 40, 25, 12, 3, 0], [45, 35, 20, 0, 0, 0]],     // ステップ
    [[0, 0, 5, 25, 35, 35], [0, 15, 30, 35, 15, 5], [10, 30, 35, 20, 5, 0], [40, 35, 25, 0, 0, 0]],     // ジャンプ
  ];
  const BONUS_W = [0, 0, 0, 20, 40, 40];   // 3問ぜんぶ いっぱつ正解のボーナス
  const rollCoin = w => 1 + pickW(w);
  // ニガテなジャンルほど出やすい。さいきん出た12ジャンルは しばらく休み(わすれたころに もう一度出る)
  function chooseGenre() {
    const all = Q.genresFor(1).filter(g => Q.genresFor(2).includes(g));
    const G = all.filter(g => !S.recentGenres.includes(g));
    const w = G.map(g => { const s = S.stats[g]; const miss = s && s.n ? 1 - s.c / s.n : 0.5; return 1 + 4 * miss; });
    const g = G.length ? G[pickW(w)] : pick(all);
    S.recentGenres.push(g); if (S.recentGenres.length > 12) S.recentGenres.splice(0, S.recentGenres.length - 12);
    return g;
  }
  function chooseQuestion(g, level, kind) {
    for (let t = 0; t < 30; t++) {
      const q = Q.make(g, level, kind);
      if (!S.recent.includes(q.key) || t === 29) {
        S.recent.push(q.key); if (S.recent.length > 400) S.recent.splice(0, S.recent.length - 400);
        return q;
      }
    }
  }
  function startQuiz() {
    // ジャンプを先に作って、その「型」(たとえば 図形の数なら 三角形か長方形か)にホップ・ステップをそろえる
    const genre = chooseGenre(), jump = chooseQuestion(genre, 3);
    QZ = { i: 0, n: 3, res: [], genre, jump, kind: Q.kindOf(genre, jump) };
    save();
    show("s-quiz"); nextQuestion();
    bigText(`${QZ.genre}<br><small>ホップ ▶ ステップ ▶ ジャンプ</small>`, "gold", 1300);
  }
  function nextQuestion() {
    const lv = QZ.i + 1;
    $("quiz-count").innerHTML = `<span class="hsj">${[1, 2, 3].map(k => `<b class="${k < lv ? "done" : k === lv ? "now" : ""}">${STEP_NAME[k]}</b>`).join("<i>▶</i>")}</span>`;
    tickets($("quiz-tickets"), QZ.res.map(r => ({ set: r.set })), -1);
    $("quiz-result").classList.add("hidden");
    askQuestion(lv);
    if (lv === 3) bigText("ジャンプ！<br><small>ホップとステップと 同じ考え方で</small>", "gold", 1300);
  }
  function askQuestion(lv) {
    const q = lv === 3 ? QZ.jump : chooseQuestion(QZ.genre, lv, QZ.kind); QZ.q = q; QZ.lv = lv; QZ.miss = 0;
    $("quiz-card").classList.remove("hidden");
    if (window.Memo) Memo.clear();   // 新しい問題になったらノートを白紙に
    $("quiz-main").scrollTop = 0;
    $("q-genre").textContent = q.genre; $("q-level").textContent = STEP_NAME[lv] + " " + "★".repeat(lv) + "☆".repeat(3 - lv); $("q-level").className = "q-level lv" + lv;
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
        `<div class="hint-note">${QZ.miss < HINT_MAX ? "もう一回！" : "ラストチャンス！"}</div>`;
      $("q-hint").classList.remove("hidden");
      $("q-hint").scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }
    const first = ok && QZ.miss === 0;   // いっぱつ正解だけを「正解」として記録する
    $("q-choices").querySelectorAll(".choice").forEach((b, k) => { b.disabled = true; if (k === q.answer) b.classList.add("right"); else if (k === i) b.classList.add("wrong"); });
    const st = S.stats[q.genre] || (S.stats[q.genre] = { n: 0, c: 0 }); st.n++; if (first) st.c++;
    S.total++; if (first) S.correct++;
    if (S.run) { S.run.q++; if (first) S.run.c++; }
    if (first && q.waza) S.waza[q.waza.name] = (S.waza[q.waza.name] || 0) + 1;
    // コインの色は運しだい(いっぱつ正解ほど・ジャンプほど いい色が出やすい)。答える前に色は見せない
    const set = rollCoin(COIN_W[QZ.lv][ok ? QZ.miss : 3]);
    QZ.res.push({ ok: first, set });
    save();
    ok ? SFX.correct() : SFX.wrong();
    if (ok) { flash(first && QZ.lv === 3 ? "gold" : "white"); if (first && QZ.lv === 3) confetti(60, false); }
    setTimeout(() => {
      $("q-hint").classList.add("hidden");
      $("qr-head").innerHTML = first ? `<span class="ok">せいかい！</span>` : ok ? `<span class="ok">ヒントで せいかい！</span>` : `<span class="ng">ざんねん…</span>`;
      $("qr-set").innerHTML = `${coin(set, "big")}<div class="coin-msg">${set === 6 ? "虹コイン！ ラッキー！" : set === 5 ? "金コイン！ やった！" : ok ? "ゲット！" : "運だめしコイン"}</div>`;
      if (set >= 5) setTimeout(() => { SFX.good(); confetti(set === 6 ? 90 : 40, set === 6); }, 700);
      const w = q.waza, tip = w ? `<div class="qr-tip waza-tip"><b>${w.icon} 今日のワザ「${w.name}」</b>${first ? `<span class="waza-up">ワザ図鑑 ${S.waza[w.name]}回目！</span>` : ""}<br>${q.tip}</div>`
        : q.tip ? `<div class="qr-tip"><b>💡コツ</b> ${q.tip}</div>` : "";
      $("qr-explain").innerHTML = `<div class="qr-ans">こたえ: <b>${q.rich ? q.choices[q.answer] : esc(q.choices[q.answer])}</b></div><div class="qr-how">${q.explain}</div>${tip}`;
      $("btn-qnext").textContent = QZ.i + 1 < QZ.n ? `つぎは ${STEP_NAME[QZ.lv + 1]} ▶` : "ドパルーレットへ ▶";
      $("quiz-result").classList.remove("hidden");
      $("quiz-result").scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, ok ? 500 : 700);
  }
  function quizNext() {
    QZ.i++;
    if (QZ.i < QZ.n) { nextQuestion(); return; }
    const t = QZ.res.map(r => ({ set: r.set }));
    if (QZ.res.every(r => r.ok)) t.push({ set: rollCoin(BONUS_W), bonus: true });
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
    preRoll(); show("s-roul"); roulRender();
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
    // 押す前からボタンが光る(この1回の当たり帯は preRoll で決めてある)
    const tk = R.tickets[R.tIdx], btn = $("btn-spin"), arm = !done && !RL.busy && tk && tk.btn;
    if (arm && btn.dataset.arm !== arm) { btn.dataset.arm = arm; SFX.glint(); } else if (!arm) delete btn.dataset.arm;
  }

  /* ---------- ルーレットの見せ方(野球人生スロットの演出から) ----------
     起きるかどうかは結果で決める。期待度にうそをつかない: 金の見せ方は A 以上、虹の見せ方は S だけ。赤はハズレ(C)もある。
     ボタンが光る / 画面のふちが光る・ゆれる / 監督のカットイン / ステップアップ / 群れ / もう一丁 / PK 対決 / フリーズ / カードを溜めてめくる */
  const FXP = {
    btn: [0, 0, 0, 0.04, 0.12, 0.3, 0.45],                    // 当たり帯(0〜6)ごと: 押す前にボタンが光る割合
    yokoku: { 1: 0.08, 2: 0.18, 3: 0.5, 4: 0.85, 5: 1 },      // 結果の段(S=5 A=4 B=3 C=2 それより下=1)ごと: リールの前に予告が出る割合
    kind: { 1: { step: 1 }, 2: { step: 3, cut: 1 }, 3: { step: 5, cut: 5 }, 4: { step: 4, cut: 4, crowd: 3 }, 5: { step: 4, cut: 4, crowd: 3 } },
    again: { 1: 0, 2: 0.06, 3: 0.2, 4: 0.3, 5: 0.4 },         // 3つ目のリールが「もう一丁!」で回り直す割合
    pk: { 4: 0.45, 5: 0.6 },                                  // A 以上のリーチで PK 対決になる割合
    freeze: 0.18,                                             // S のとき、画面がまっ暗になるフリーズの割合
  };
  const chance = x => Math.random() < x;
  let FXF = null;   // 動作確認用(?demo): 次の1回の見せ方を決め打ち
  // 次の1回の当たり帯を、押す前に決めておく(ボタンが光る見せ方のため)。セーブに残すので、やり直しても変わらない
  function preRoll() {
    const R = S.run, tk = R && R.tickets[R.tIdx];
    if (!tk || tk.tier != null) return;
    const t = tk.tier = pickW(SET_W[tk.set]);
    tk.btn = chance(FXP.btn[t]) ? (t === 6 ? (chance(0.75) ? "rainbow" : "gold") : t === 5 ? (chance(0.65) ? "gold" : "red") : "red") : null;
    save();
  }
  function fxPlan(p) {
    const lv = { S: 5, A: 4, B: 3, C: 2 }[gradeOf(p.ov)[1]] || 1;
    const P = { lv, cut: null, step: 0, rb: false, crowd: false, again: 0, pk: false, freeze: false };
    if (lv === 5 && chance(FXP.freeze)) P.freeze = true;
    else {
      if (chance(FXP.yokoku[lv])) {
        const w = FXP.kind[lv], k = Object.keys(w)[pickW(Object.values(w))];
        if (k === "cut") P.cut = lv === 5 ? (chance(0.6) ? "rainbow" : "gold") : lv === 4 ? (chance(0.7) ? "gold" : "red") : "red";
        if (k === "step") { P.step = lv === 5 ? 4 : lv === 4 ? (chance(0.7) ? 4 : 3) : lv === 3 ? (chance(0.6) ? 3 : 2) : lv === 2 ? 1 + pickW([3, 3, 1]) : ri(1, 2); P.rb = lv === 5 && chance(0.6); }
        if (k === "crowd") P.crowd = true;
      }
      P.pk = chance(FXP.pk[lv] || 0);
      if (!P.pk && chance(FXP.again[lv])) P.again = lv === 5 ? (chance(0.5) ? 3 : 2) : lv === 4 ? (chance(0.6) ? 2 : 1) : 1;
    }
    if (DEMO && FXF) { Object.assign(P, FXF); FXF = null; }
    return P;
  }
  // 光ったボタンを押した瞬間: その色の光と粒
  function fxPress(c, x, y) {
    SFX.lamp(c); SFX.glint(); edge(c);
    burst(x, y, { red: 26, gold: 50, rainbow: 80 }[c], { red: REDS, gold: GOLDS, rainbow: RAINBOW }[c], c === "red" ? 9 : 14);
    if (c !== "red") { flash(c); shake(c === "rainbow"); }
  }
  // 監督のカットイン(帯が横切って、ひとこと)
  const COACH = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="58" r="30" fill="#ffd9b3"/><path d="M20 50Q22 16 52 16Q80 16 82 50Z" fill="#14307a"/><rect x="8" y="44" width="62" height="9" rx="4.5" fill="#14307a"/><circle cx="52" cy="30" r="6.5" fill="#fff"/><path d="M52 26.6l3.2 2.3-1.2 3.8h-4l-1.2-3.8z" fill="#111"/><rect x="30" y="55" width="17" height="10" rx="3" fill="#111"/><rect x="55" y="55" width="17" height="10" rx="3" fill="#111"/><rect x="46" y="58" width="10" height="2.5" fill="#111"/><path d="M40 77Q50 72 61 77" stroke="#7a3b1a" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M70 74L84 88" stroke="#666" stroke-width="2"/><circle cx="86" cy="90" r="6" fill="#c9ced9" stroke="#666" stroke-width="2"/></svg>`;
  const CUT_LINE = { red: "いい動きだ…!", gold: "本物だ!!", rainbow: "日本代表級…!?" };
  async function fxCut(c) {
    const el = mk("cutin " + c, `<div class="cut-band"><div class="cut-face">${COACH}</div><div class="cut-say"><small>監督</small><b>${CUT_LINE[c]}</b></div></div>`);
    void el.offsetWidth; el.classList.add("go"); SFX.cut(); edge(c);
    if (c !== "red") setTimeout(() => { SFX.lamp(c); shake(c === "rainbow"); }, 200);
    await sleep(1150); el.remove();
  }
  // ステップアップ(札が1枚ずつ増える: 青・緑・赤・金。4枚目のふちが虹なら S)
  const STEP_ICON = ["⚽", "👟", "🔥", "🏆"], STEP_COL = [["#5cc0ff", "#fff"], ["#3ee58e", "#fff"], REDS, GOLDS];
  async function fxSteps(n, rb) {
    const box = mk("stepup", "", $("slot"));
    for (let k = 0; k < n; k++) {
      const card = mk(`st-card s${k + 1}`, `<i>${STEP_ICON[k]}</i><b>${k + 1}</b>`, box);
      SFX.step(k);
      setTimeout(() => { const [x, y] = center(card); burst(x, y, 10 + k * 9, STEP_COL[k], 6 + k * 2); }, 90);
      if (k === 2) edge("red");
      if (k === 3) { edge("gold"); shake(); }
      await sleep(k === n - 1 ? 330 : 360);
    }
    if (rb && n === 4) {
      box.classList.add("rb"); flash("rainbow"); SFX.glint(); SFX.lamp("rainbow"); edge("rainbow");
      const [x, y] = center(box); burst(x, y, 70, RAINBOW, 15);
      await sleep(520);
    }
    box.classList.add("out"); await sleep(240); box.remove();
  }
  // 群れ(サポーターと選手が画面を一気に横切る・A 以上だけ)
  async function fxCrowd() {
    const row = list => list.map((e, i) => `<i style="animation-delay:-${(i * 37 % 12) / 40}s">${e}</i>`).join("");
    const back = row(Array.from({ length: 18 }, (_, i) => ["📣", "🙌", "🎉", "👏", "🥳"][i % 5]));
    const front = row(Array.from({ length: 14 }, (_, i) => ["🏃", "⚽", "🏃", "🏃", "⚽", "🏃", "🥅"][i % 7]));
    const el = mk("crowd", `<div class="row back">${back}</div><div class="row front">${front}</div>`);
    el.style.top = Math.round(center($("slot"))[1] - 75) + "px";
    void el.offsetWidth; el.classList.add("go"); SFX.crowd(); shake(true); edge("gold");
    await sleep(1250);
    flash("gold"); const [x, y] = center($("slot")); burst(x, y, 70, GOLDS, 16); SFX.lamp("gold");
    await sleep(350); el.remove();
  }
  // もう一丁(リールがいったん低い数字で止まって、回り直す。1回=赤・2回=金・3回=虹。結果は変えない)
  async function fxAgain(i, n, real, spinReel, stopAt) {
    const LOW = [[22, 39], [40, 49], [50, 59]], r = $("reel" + i);
    for (let k = 0; k < n; k++) {
      const [lo, hi] = LOW[Math.max(0, 3 - n + k)];
      stopAt(i, Math.max(12, Math.min(ri(lo, hi), real - ri(6, 12))));
      await sleep(420);
      const c = ["red", "gold", "rainbow"][k], [x, y] = center(r), w = mk("again k" + (k + 1), "もう一丁!");
      w.style.left = x + "px"; w.style.top = y + "px"; setTimeout(() => w.remove(), 800);
      SFX.again(k); burst(x, y, 20 + k * 18, [REDS, GOLDS, RAINBOW][k], 9 + k * 2); edge(c); if (k) shake(k === 2);
      spinReel(i); r.classList.add("kick");
      await sleep(k === n - 1 ? 600 : 480);
    }
  }
  // PK 対決(A 以上のリーチ: スカウトした選手が PK をける。A 以上のときだけなので、かならず決まる)
  const KEEPER = `<svg viewBox="0 0 60 80" aria-hidden="true"><path d="M19 29L7 11M41 29L53 11" stroke="#ffcc00" stroke-width="8" stroke-linecap="round"/><circle cx="6" cy="9" r="6" fill="#fff" stroke="#9aa" stroke-width="1.5"/><circle cx="54" cy="9" r="6" fill="#fff" stroke="#9aa" stroke-width="1.5"/><path d="M25 52L22 76M35 52L38 76" stroke="#1d2b4f" stroke-width="9" stroke-linecap="round"/><rect x="16" y="24" width="28" height="31" rx="9" fill="#ffcc00"/><circle cx="30" cy="13" r="9" fill="#ffd9b3"/></svg>`;
  const GOAL = `<svg class="pk-goal" viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="pknet" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 0L12 12M12 0L0 12" stroke="rgba(255,255,255,.4)" stroke-width="1"/></pattern></defs><rect x="6" y="6" width="288" height="114" fill="url(#pknet)"/><path d="M6 120V6H294V120" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round"/></svg>`;
  async function fxPK(lv) {
    const side = chance(0.5) ? 1 : -1, rb = lv === 5;
    const el = mk("pk", `<div class="pk-dim"></div><div class="pk-field">${GOAL}<div class="pk-keeper">${KEEPER}</div><div class="pk-ball">⚽</div></div>`);
    const f = el.querySelector(".pk-field"), ball = el.querySelector(".pk-ball"), kp = el.querySelector(".pk-keeper");
    void el.offsetWidth; el.classList.add("go"); SFX.whistle(); edge(rb ? "rainbow" : "gold");
    await bigText("PK勝負!", "red", 950);
    const fw = f.clientWidth, fh = f.clientHeight;
    ball.style.setProperty("--bx", Math.round(side * fw * 0.3) + "px"); ball.style.setProperty("--by", Math.round(-fh * 0.6) + "px");
    kp.style.setProperty("--kx", Math.round(-side * fw * 0.2) + "px"); kp.style.setProperty("--kr", -side * 75 + "deg");
    el.classList.add("kick"); SFX.kick();
    await sleep(380);
    el.classList.add("goal"); const [x, y] = center(ball);
    flash(rb ? "rainbow" : "gold"); burst(x, y, 90, rb ? RAINBOW : GOLDS, 16); shake(true); SFX.goal();
    await bigText("ゴーーール!!", rb ? "rainbow" : "gold", 1000);
    el.classList.add("out"); await sleep(260); el.remove();
  }
  // けっかのカード: 裏向きで出て、段に応じて溜めてからめくる(B=赤・A=金・S=虹まで光る)。タップで早送り
  async function fxUnveil(gl) {
    const el = $("slot-result"), t = { S: 3, A: 2, B: 1 }[gl] || 0;
    el.className = "slot-result on"; el.innerHTML = `<div class="sr-back">?</div>`;
    const back = el.firstChild; let skip = false;
    back.addEventListener("pointerdown", () => { skip = true; });
    const tw = async ms => { const end = Date.now() + ms * (FAST ? 0.15 : 1); while (!skip && Date.now() < end) await new Promise(r => setTimeout(r, 25)); };
    await tw(300);
    for (let k = 1; k <= t && !skip; k++) {
      back.className = "sr-back t" + k; SFX.step(k); if (k >= 2) shake(k === 3);
      const [x, y] = center(back); burst(x, y, 12 + k * 14, [REDS, GOLDS, RAINBOW][k - 1], 6 + k * 2);
      await tw(k === t ? 560 : 440);
    }
    back.classList.add("flip"); await sleep(150);
  }

  async function spin() {
    if (RL.busy || !RL.sel) return;
    preRoll();   // まだ決まっていなければ(前の版のセーブなど)ここで決める
    const R = S.run, tk = R.tickets[R.tIdx], role = POS.find(p => p.id === RL.sel).role, [bx, by] = center($("btn-spin"));
    RL.last = null; $("cmp").classList.add("hidden"); roulRender();   // リールを新しいポジション用にもどす
    RL.busy = true; roulRender(); ac();
    const p = rollPlayer(role, tk.set, tk.tier), tier = p.tier, P = fxPlan(p);
    if (tk.btn) { fxPress(tk.btn, bx, by); await sleep(500); }
    const reels = [0, 1, 2].map(i => $("reel" + i)), timers = [], on = [false, false, false];
    const spinReel = i => {
      const r = reels[i]; clearInterval(timers[i]); on[i] = true; r.className = "reel spinning"; r.style.removeProperty("--g");
      timers[i] = setInterval(() => { r.querySelector(".reel-num").textContent = ri(10, 99); if (on.indexOf(true) === i) SFX.tick(); }, 55);
    };
    const stopAt = (i, v, quiet) => { clearInterval(timers[i]); on[i] = false; const r = reels[i], g = gradeOf(v); r.className = "reel stopped"; r.style.setProperty("--g", g[2]); r.querySelector(".reel-num").textContent = v; if (!quiet) SFX.stop(v >= 80); };
    const stopReel = (i, quiet) => {   // ほんとうの数字で止める。80 以上はその能力のランクの色の粒(金・虹は使わない: 金・虹は総合の約束だけに使う)
      const v = p.abil[i]; stopAt(i, v, quiet);
      if (v >= 80) { const [x, y] = center(reels[i]); burst(x, y, v >= 90 ? 40 : 22, [gradeOf(v)[2], "#ffffff"], v >= 90 ? 12 : 9); }
    };
    const lamp = $("slot-lamp");
    if (P.freeze) {
      // フリーズ: 回り始めたリールが止まり、画面がまっ暗・無音に → 大爆発で3つ同時に止まる(S だけ)
      reels.forEach((r, i) => spinReel(i));
      await sleep(650);
      SFX.off(); reels.forEach((r, i) => { clearInterval(timers[i]); on[i] = false; });
      const b = mk("blackout"); void b.offsetWidth; b.classList.add("on");
      await sleep(1700);
      b.remove(); flash("rainbow"); SFX.boom(); shake(true); edge("rainbow"); confetti(140, true);
      lamp.className = "slot-lamp rainbow"; $("slot-lamp-txt").textContent = LAMP_TXT.rainbow;
      [0, 1, 2].forEach(i => stopReel(i, true)); SFX.jackpot();
      await bigText("覚醒!!<br><small>3つ同時ストップ!</small>", "rainbow", 1500);
    } else {
      // 1) 予告ランプ
      const lampList = LAMP[tier], color = lampList[pickW(lampList.map(x => x[1]))][0];
      lamp.className = "slot-lamp spin"; $("slot-lamp-txt").textContent = "";
      await sleep(500);
      lamp.className = "slot-lamp " + color; $("slot-lamp-txt").textContent = LAMP_TXT[color]; SFX.lamp(color);
      if (color === "rainbow") { flash("rainbow"); confetti(40, true); shake(true); }
      else if (color === "gold") { flash("gold"); shake(); }
      if (color !== "blue" && color !== "green") edge(color);
      await sleep(color === "blue" ? 500 : 1000);
      // 2) 予告の見せ方(カットイン・ステップアップ・群れ のどれか1つ)
      if (P.cut) await fxCut(P.cut);
      else if (P.step) await fxSteps(P.step, P.rb);
      else if (P.crowd) await fxCrowd();
      // 3) リール
      reels.forEach((r, i) => spinReel(i));
      await sleep(800); stopReel(0);
      await sleep(500); stopReel(1);
      const reach = p.abil[0] >= 75 && p.abil[1] >= 75;
      if (reach) {
        reels[2].classList.add("reach"); SFX.reach(); bigText("リーチ!!", "red", 900);
        if (P.pk) { await sleep(950); await fxPK(P.lv); } else await sleep(1700);
      } else await sleep(600);
      if (P.again) await fxAgain(2, P.again, p.abil[2], spinReel, stopAt);
      stopReel(2); reels[2].classList.remove("reach");
      await sleep(350);
    }
    // 4) けっか: カードを溜めてめくる
    const g = gradeOf(p.ov), res = $("slot-result");
    await fxUnveil(g[1]);
    res.innerHTML = `<div class="sr-grade" style="--g:${g[2]}">${g[1]}</div><div class="sr-ov">総合 <b>${p.ov}</b></div><div class="sr-name">${esc(p.name)}</div>`;
    res.className = "slot-result"; void res.offsetWidth; res.className = "slot-result on g" + g[1];
    if (g[1] === "S") { flash("rainbow"); confetti(160, true); SFX.jackpot(); await bigText("ドパーーン!!", "rainbow", 1500); }
    else if (g[1] === "A") { flash("gold"); confetti(80, false); SFX.jackpot(); await bigText("激アツ!!", "gold", 1200); }
    else if (g[1] === "B") { flash("red"); SFX.good(); await bigText("ナイス!", "red", 800); }
    else SFX.stop(false);
    edge("");
    // 5) 自動で決める: 強ければ入れかえ、同じか弱ければそのまま
    const pos = RL.sel, old = R.players[pos], better = p.ov > old.ov;
    $("cmp-old").innerHTML = pcard(old, "いまの選手"); $("cmp-new").innerHTML = pcard(p, "新しい選手");
    $("cmp-new").classList.toggle("better", better); $("cmp-old").classList.toggle("better", !better);
    $("cmp-verdict").innerHTML = better ? "強い！ 自動で入れかえ！" : "いまの選手のほうが強いので、そのまま";
    $("cmp-verdict").className = "cmp-verdict " + (better ? "swap" : "keep");
    if (better) { R.players[pos] = p; SFX.good(); }
    R.tIdx++; RL.busy = false; RL.last = { pos, better };
    RL.sel = R.tIdx < R.tickets.length ? weakest() : null; preRoll(); save();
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
        <li><b>算数チャレンジ</b>:1試合ごとに3問。3問とも<b>同じジャンル</b>で、<b>ホップ</b>(かんたん)→<b>ステップ</b>(ふつう)→<b>ジャンプ</b>(むずかしい)と だんだんむずかしくなる。ホップとステップで つかんだ考え方を、ジャンプで使おう！ 右の<b>けいさんノート</b>に指やペンで計算を書ける。</li>
        <li>答えると<b>コイン</b>がもらえる。何色が出るかは<b>運しだい</b>！ でも、いっぱつ正解ほど・ジャンプほど、いい色が出やすい。色がいいほど、ルーレットで強い選手が出やすい！<br>${[1, 2, 3, 4, 5, 6].map(s => coin(s)).join(" ＜ ")}</li>
        <li>まちがえても、すぐには答えが出ない。<b>ヒント</b>が出るので、あと2回まで答えなおせる！ 3回まちがえても「運だめしコイン」がもらえる。</li>
        <li>3問全部いっぱつ正解なら <b>ボーナスコイン</b>(金や虹が出やすい)で ルーレット+1回！</li>
        <li>答えのあとに「<b>今日のワザ</b>」が出る。きろくの<b>ワザ図鑑</b>で、8つのワザ(考え方)をきたえよう。</li>
        <li><b>ドパルーレット</b>:いちばん弱い選手が自動でえらばれる(ほかの選手をタップしてかえてもOK)。強い選手が出たら<b>自動で入れかえ</b>、弱かったらそのまま。 予告ランプが<span style="color:#ff5252">赤</span>・<span style="color:#ffc400">金</span>・<span class="rainbow-txt">虹</span>なら期待大！<br>
          まわす前に<b>ボタンが光る</b>・<b>監督のカットイン</b>・<b>ステップアップ</b>・<b>もう一丁!</b>・<b>PK勝負</b>・画面がまっ暗になる<b>フリーズ</b>…が出たらチャンス！
          <span style="color:#ffc400">金色</span>が出たら A か S、<span class="rainbow-txt">虹色</span>が出たら S 確定！ <span style="color:#ff5252">赤</span>はハズレることもある。</li>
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
      <div class="rec-top">さいこう記録: <b>${S.best >= 0 ? bestLabel(S.best) : "まだなし"}</b><br>日本一: <b>${S.champion || 0}回</b><br>算数: <b>${S.correct} / ${S.total}</b> 問正解(${rate}%)</div>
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
  $("btn-qnext").onclick = quizNext;
  $("btn-spin").onclick = spin;
  $("btn-to-match").onclick = startMatch;
  $("btn-end-new").onclick = () => { $("team-name").value = S.teamName; newRun(); };
  $("btn-end-title").onclick = title;
  const sb = $("btn-sound"); sb.textContent = S.sound ? "🔊" : "🔇";
  sb.onclick = () => { S.sound = !S.sound; sb.textContent = S.sound ? "🔊" : "🔇"; save(); if (S.sound) SFX.good(); };

  title();
  window.__dopa = { S: () => S, QZ: () => QZ, Q, rollPlayer, teamPower };   // 動作確認用
  // 動作確認用(?demo のときだけ): 例 __dopa.force({ tier: 6, btn: "rainbow", plan: { freeze: true } })
  if (DEMO) window.__dopa.force = o => {
    FXF = o.plan || null; const tk = S.run && S.run.tickets[S.run.tIdx];
    if (tk && o.tier != null) { tk.tier = o.tier; tk.btn = o.btn || null; }
    if (RL && !RL.busy) roulRender();
  };
  if (DEMO) window.__dopa.fx = { press: fxPress, cut: fxCut, steps: fxSteps, crowd: fxCrowd, pk: fxPK, unveil: fxUnveil, edge, shake, burst, plan: fxPlan, FXP, SET_W };
})();
