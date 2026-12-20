// ドパサッカー: 算数4問 → ドパルーレット → 大会チャレンジ(勝つかぎり つぎの試合へ)、をくり返して 世田谷大会から全国大会まで勝ちぬく。
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pickW = w => { let u = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { u -= w[i]; if (u < 0) return i; } return w.length - 1; };
  const sleep = ms => new Promise(r => setTimeout(r, ms * (FAST ? 0.15 : 1)));
  let LADW = 0;   // 勝ち上がり表を 書いた回数(とちゅうで 書きかわった 古い動きを 止めるため)
  let MSKIP = false, skipGo = null, skipP = null;   // 試合のスキップ中か(音・光・紙ふぶきを出さない。startMatch のところで使う)
  let RSKIP = false, RSKN = 0, rskipGo = null, rskipP = null;   // ルーレットのスキップ中か(まわしている間に もう一度 ボタンを押した。spin のところで使う)。RSKN: スキップした回数
  const quiet = () => MSKIP || RSKIP;   // スキップ中は 音・光・ゆれ・紙ふぶき・粒を出さない
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const FAST = new URLSearchParams(location.search).has("fast");   // 動作確認用: 演出を速くする
  const DEMO = new URLSearchParams(location.search).has("demo");   // 動作確認用: ルーレットの見せ方を決め打ちできる(__dopa.force)

  /* ---------- 決まりごと ---------- */
  const GRADES = [[90, "S", "#ff5ec8"], [80, "A", "#d94ae0"], [70, "B", "#e8402e"], [60, "C", "#f08018"], [50, "D", "#e0b400"], [40, "E", "#3fae4a"], [20, "F", "#42a8e8"], [0, "G", "#9aa8bd"]];
  const gradeOf = v => GRADES.find(g => v >= g[0]);
  // ルーレットの当たり帯(参考: 野球人生スロットの7段階)
  const TIERS = [[30, 39], [40, 49], [50, 59], [60, 69], [70, 79], [80, 89], [90, 99]];
  // 当たり帯の出やすさ。スカウト力(算数の いっぱつ正解 +3・ヒントを見て正解 +1)が高いほど、強い選手が来る。コインの色がいいほど、さらに強い。
  // 目安(ホップ8割・ステップ5割・ジャンプ3割・シュート1.5割を いっぱつ正解)で、算数10回で世田谷優勝・20回で都大会優勝・30回で日本一。
  // てきとうに答えると、日本一まで その倍以上かかる(回数ではなく、正解で強くなる)。4問にしたので b は 1.9/7(3問のときは 1.9/6)
  const SCOUT = { a: 28, b: 1.9 / 7, cap: 92, sd: 9, bon: [0, -12, -8, -4, 0, 4, 8, 12], jp: [0, 0, 0, 0, 0, 0.6, 0.9, 1.6] };   // bon・jp は コインの色(1〜7)ごと
  const erf = x => { const sg = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x);
    return sg * (1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); };
  const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
  function tierW(coin, sp) {
    const mu = Math.min(SCOUT.cap, SCOUT.a + SCOUT.b * (sp || 0)) + SCOUT.bon[coin], E = [-1e9, 40, 50, 60, 70, 80, 90, 1e9];
    const w = TIERS.map((_, t) => (Phi((E[t + 1] - 0.5 - mu) / SCOUT.sd) - Phi((E[t] - 0.5 - mu) / SCOUT.sd)) * 100);
    w[6] += SCOUT.jp[coin];   // オレンジ・赤・レインボーコインには、ごくまれに大当たり(S)
    return w;
  }
  // 予告ランプの色(当たり帯ごとの出やすさ)。赤でもハズレることがあるのがドパ。金は A 以上(当たり帯5〜)、虹は S(当たり帯6)だけ。
  // ここの当たり帯は 演出の強さ(fxTier。いまの選手より ランクが上なら 上がる)
  const LAMP = [
    [["blue", 80], ["green", 18], ["red", 2]],
    [["blue", 70], ["green", 25], ["red", 5]],
    [["blue", 55], ["green", 35], ["red", 10]],
    [["blue", 35], ["green", 45], ["red", 20]],
    [["blue", 15], ["green", 35], ["red", 50]],
    [["green", 15], ["red", 45], ["gold", 40]],
    [["red", 15], ["gold", 35], ["rainbow", 50]],
  ];
  const LAMP_TXT = { blue: "…", green: "チャンス?", red: "チャンス!", gold: "激アツ!!", rainbow: "確定!!!" };   // ボール落下の字
  // 予告ランプの ひとこと(色ごとに いくつか。毎回 くじで1つ)。色の約束は LAMP のまま(金は A 以上、虹は S だけ。赤は ハズレることもある)
  const LAMP_SAY = {
    blue: ["しずかな 立ち上がり…", "まずは ようすを見よう", "ここから ここから!", "まだ わからないぞ…"],
    green: ["おっ? いい予感", "なにか 来そう?", "ちょっと チャンス?", "いい風が 来てる?"],
    red: ["チャンス!", "アツいぞ!", "来るか!?", "スタンドが ざわつく!"],
    gold: ["激アツ!!", "大チャンス!!", "本物の 予感!!", "金色に 光った!!"],
    rainbow: ["確定!!!", "伝説の 予感…!!", "虹が 出たーー!!", "大物 確定!!"],
  };
  const LAMP_IDLE = ["どの色に 光るかな?", "まわして 起こしてね", "強い選手 来い!"];   // まわす前
  // けっかが出たときの ドパボールの ひとこと。いつも「いいね!」の 明るい調子で(入れかわったら お祝い、そのままでも ほめる。
  // 「ドンマイ」「ざんねん」は 言わない)。{d} は ふえた数
  const LAMP_RES = {
    S: ["レジェンド なかま入り!!", "とんでもない 選手だ!!"], A: ["スーパー選手 来たー!!", "すごすぎる!!"], B: ["ナイス 選手!", "いいね いいね!"],
    up: ["いいね! +{d}", "やったね! +{d}", "ナイス! +{d}", "パワーアップ! +{d}"],   // C 以下で 入れかわった
    big: ["大当たり!! +{d}", "いいね いいね!! +{d}"],                             // B 以下でも ランクが2つ以上 上(A と同じ演出)のとき
    same: ["いいね! いい勝負!", "どっちも いい選手!"],                             // 同じ 総合(そのまま)
    keep: ["いいね! 強いチーム!", "さすが いまの選手!", "いい感じ! つぎも 楽しみ!", "ナイス チーム!"],   // いまの選手のほうが強い(そのまま)
    keepHi: ["いいね! どっちも すごい!", "強い選手が そろってる!"],                // A・S が来たけど いまの選手のほうが強い
  };
  const LAMP_POKE = ["ふあ〜… まわしてね", "えへへ", "強い選手 つれてくるよ!", "ドパーッと いこう!", "くすぐったい!"];   // まわしていない間に ドパボールを タップ
  // 予告ランプの見せ方の出やすさ。lv: けっかの段(S=5 A=4 B=3 C=2 それより下=1)。さいごの色は LAMP(当たり帯ごと)で決まる
  const LORD = ["blue", "green", "red", "gold", "rainbow"];   // 色の じゅん(右ほど 期待大)
  const LFX = {
    sty: { 1: { pop: 5, type: 3, signal: 1, crack: 1 }, 2: { pop: 3, type: 3, signal: 2, crack: 2 }, 3: { pop: 2, type: 2, signal: 3, crack: 3 },
      4: { pop: 1, type: 2, signal: 3, crack: 4 }, 5: { pop: 1, type: 1, signal: 3, crack: 5 } },   // 出し方(パッ・左から ぬられる・信号・カプセル)
    long: { 1: 0.12, 2: 0.15, 3: 0.25, 4: 0.4, 5: 0.5 },      // 長く ためてから 光る
    up: { green: 0.3, red: 0.3, gold: 0.45, rainbow: 0.55 },  // さいごの色ごと: 下の色から ランクアップして見せる割合
    up2: 0.4,                                                 // そのうち 2段 上がる割合(赤から上)
    tease: { blue: 0.12, green: 0.14 },                       // 上がりそうで 上がらない(ざんねん)
    tap: { up: 0.35, tease: 0.6 },                            // ランクアップ・ざんねん の前に「ランプを なんども タップ!」が出る割合
    prem: 0.25,                                               // 虹のうち プレミア(レジェンド確定)になる割合
  };

  const POS = [
    { id: "FW", role: "FW", x: 50, y: 13 },
    { id: "MF1", role: "MF", x: 18, y: 38 }, { id: "MF2", role: "MF", x: 50, y: 42 }, { id: "MF3", role: "MF", x: 82, y: 38 },
    { id: "DF1", role: "DF", x: 18, y: 66 }, { id: "DF2", role: "DF", x: 50, y: 69 }, { id: "DF3", role: "DF", x: 82, y: 66 },
    { id: "GK", role: "GK", x: 50, y: 89 },
  ];
  // 能力は5つ(フィールドの選手はみな同じ。GK だけ GK 用)。総合 = 5つの平均。ルーレットのリールも5つ
  const ABIL5 = ["シュート", "ドリブル", "パス", "守備", "フィジカル"];
  const ABIL = { FW: ABIL5, MF: ABIL5, DF: ABIL5, GK: ["セーブ", "はんのう", "キック", "パス", "フィジカル"] };
  const REELS = [0, 1, 2, 3, 4], LAST = REELS.length - 1;
  // 守る位置らしさ(少しだけ): FW はシュート、MF はパス、DF は守備、GK はセーブ・はんのうが 高めに出やすい(5つの合計は 0)
  const BIAS = { FW: [8, 4, 0, -8, -4], MF: [-2, 3, 7, -4, -4], DF: [-8, -4, 0, 8, 4], GK: [5, 5, 0, -6, -4] };
  // 前の版(能力3つ)の名前(セーブの読みこみ用)
  const OLD_ABIL = { FW: ["シュート", "スピード", "ドリブル"], MF: ["パス", "ドリブル", "スタミナ"], DF: ["ディフェンス", "フィジカル", "スピード"], GK: ["セーブ", "はんのう", "キック"] };
  const OLD2NEW = { "ディフェンス": "守備", "スタミナ": "フィジカル" };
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
  const FINALS = STAGES.map((s, i) => s.final ? i : -1).filter(i => i >= 0);   // それぞれの大会の決勝(5・10・16試合目)

  /* ---------- 保存 ---------- */
  const KEY = "dopa-soccer-v1";
  let S = load();
  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY));
      if (v && v.stats) {
        v.waza = v.waza || {}; v.recentGenres = v.recentGenres || []; v.recent = v.recent || [];
        // titles = [世田谷大会, 東京都大会, 全国大会] で優勝した回数(前の版のセーブは、さいこう記録から おこす)
        // sv: 算数を4問にしたとき、スカウト力1あたりの強さを 1.9/6 → 1.9/7 にした。それまでの スカウト力は 7/6倍にして、ルーレットの強さを そのままにする
        if (v.sv !== 4) { if (v.run && v.run.scout != null) v.run.scout = Math.round(v.run.scout * 7 / 6); v.sv = 4; }
        // cv: コインを 6色(グレー・青・緑・赤・金・虹)から 7色(グレー・青・緑・黄色・オレンジ・赤・レインボー)にした。まだ回していないコインを うつす(赤は赤、金は赤、虹はレインボー)
        if (v.cv !== 7) { const C7 = [0, 1, 2, 3, 6, 6, 7]; if (v.run) { (v.run.tickets || []).forEach(t => { if (t && C7[t.set]) t.set = C7[t.set]; }); Object.values(v.run.players || {}).forEach(p => { if (p && C7[p.setting]) p.setting = C7[p.setting]; }); } v.cv = 7; }
        if (v.run && v.run.scout == null) {   // 前の版のセーブ: これまでの正解と、いまのチームの強さの 大きいほうから おこす(急に弱い選手ばかりにならないように)
          const ovs = Object.values(v.run.players || {}).map(p => p.ov || 0), T = ovs.length ? ovs.reduce((x, y) => x + y, 0) / ovs.length : 0;
          v.run.scout = Math.max(0, 3 * (v.run.c || 0) + Math.round(0.6 * ((v.run.q || 0) - (v.run.c || 0))), Math.round((T - 12 - SCOUT.a) / SCOUT.b));
        }
        if (v.run && v.run.players) Object.values(v.run.players).forEach(p => { if (p && p.abil && ABIL[p.role] && p.abil.length !== ABIL[p.role].length) p.abil = toFive(p); });
        const c = v.champion || 0; v.titles = v.titles || [Math.max(c, v.best > FINALS[0] ? 1 : 0), Math.max(c, v.best > FINALS[1] ? 1 : 0), c];
        // run.titles: このチームで 優勝した回数(ダイジェストは このチームで優勝した大会だけ)。前の版のセーブは、さいごのチャレンジと いまのチャレンジの 進みから おこす
        if (v.run && !v.run.titles) { const r = v.run, reach = Math.max(r.last ? r.last.to : -1, r.live ? r.stage : -1); r.titles = FINALS.map(f => reach > f ? 1 : 0); }
        return v;
      }
    } catch (e) { /* 初回 */ }
    // stats[ジャンル] = {n: 答えた数, c: いっぱつ正解の数} / waza[ワザ名] = そのワザの問題をいっぱつ正解した数
    return { run: null, stats: {}, best: -1, recent: [], recentGenres: [], teamName: "", total: 0, correct: 0, champion: 0, titles: [0, 0, 0], sound: true, waza: {}, sv: 4, cv: 7 };
  }
  // 前の版の選手(能力3つ)を 5つにうつす。同じ名前の能力は そのまま、のこりは 総合(ov)が かわらないように うめる
  function toFive(p) {
    const names = ABIL[p.role], a = names.map(() => null);
    (OLD_ABIL[p.role] || []).forEach((n, i) => { const j = names.indexOf(OLD2NEW[n] || n); if (j >= 0 && a[j] == null && p.abil[i] != null) a[j] = p.abil[i]; });
    const miss = names.map((_, j) => j).filter(j => a[j] == null);
    let rest = names.length * p.ov - a.reduce((x, v) => x + (v || 0), 0);
    miss.forEach((j, k) => { const v = Math.round(rest / (miss.length - k)); a[j] = v; rest -= v; });
    return a.every(v => v >= 1 && v <= 99) ? a : names.map(() => p.ov);
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 保存できなくても遊べる */ } }

  /* ---------- 音(WebAudio で合成。ファイル不要) ---------- */
  let AC = null;
  let BUS = null;   // 音の出口。スキップしたら つなぎ直して、鳴っている とちゅうの音も まとめて止める
  function out(a) { if (!BUS) { BUS = a.createGain(); BUS.connect(a.destination); } return BUS; }
  function cutSound() { if (BUS) { try { BUS.disconnect(); } catch (e) { /* もう はずれている */ } BUS = null; } }
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } } if (AC && AC.state === "suspended") AC.resume(); return AC; }
  function tone(f, dur, type, vol, at) {
    if (!S.sound || quiet()) return; const a = ac(); if (!a) return;
    const t = a.currentTime + (at || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || "square"; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(vol || 0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out(a)); o.start(t); o.stop(t + dur + 0.02);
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
    save: () => { noise(0.07, 0.35, 0, 1500); [440, 370, 294].forEach((f, i) => tone(f, 0.16, "triangle", 0.07, 0.12 + i * 0.15)); },   // キーパーが はじく → ざんねん
    glint: () => [1568, 2093, 2637].forEach((f, i) => tone(f, 0.1, "sine", 0.04, i * 0.06)),
    off: () => { tone(70, 0.06, "square", 0.2); noise(0.05, 0.2, 0, 4000); },   // プツン(フリーズ)
    fall: () => { sweep(1500, 420, 0.38, "sine", 0.045); tone(80, 0.2, "sine", 0.3, 0.4); noise(0.2, 0.28, 0.4, 500); },   // ヒューー…ドスン(ボール落下)
    steal: () => { noise(0.08, 0.25, 0, 2000); [392, 330, 262].forEach((f, i) => tone(f, 0.14, "triangle", 0.07, 0.08 + i * 0.12)); },   // ボールをとられた
    telop: c => [880, 1175].forEach((f, i) => tone(f * ({ red: 1.06, gold: 1.12, rainbow: 1.19 }[c] || 1), 0.12, "triangle", 0.06, i * 0.09)),   // ピンポン(実況)
    bar: () => { tone(1800, 0.09, "square", 0.08); tone(2600, 0.16, "triangle", 0.06, 0.03); noise(0.05, 0.2, 0, 5000); },   // カーン(バーに当たる)
    // 予告ランプの音
    charge: s => { sweep(260, 900, s, "sine", 0.03); for (let i = 0; i * 0.09 < s; i++) tone(700 + i * 45, 0.025, "square", 0.018, i * 0.09); },   // キュイーン(ためる)
    beep: hi => tone(hi ? 1320 : 880, hi ? 0.22 : 0.08, "square", 0.06),   // ピッ・ピッ・ポーン(信号)
    crack: () => { noise(0.07, 0.25, 0, 2600); tone(1175, 0.1, "triangle", 0.08, 0.03); },   // パカッ(カプセル)
    up: k => [784, 988, 1175, 1568, 2093].slice(0, 3 + k).forEach((f, i) => tone(f, 0.11, "square", 0.065, i * 0.05)),   // ランクアップ
    tease: () => { sweep(500, 1250, 0.4, "triangle", 0.05); sweep(1250, 260, 0.5, "triangle", 0.05, 0.42); },   // ヒュイーン…ヒュルル(ざんねん)
    tapT: n => tone(620 + n * 85, 0.05, "square", 0.05),   // タップ(たまるほど 高く)
    pon: k => { tone(480 + k * 70, 0.07, "triangle", 0.09); noise(0.03, 0.12, 0, 1800); },   // ポン(リフティング・おうえん)
    // 試合のハラハラ
    roll: () => { for (let i = 0; i < 8; i++) tone(140 + i * 12, 0.05, "square", 0.05, i * 0.055); },   // シュート…(ドラムロール)
    heart: () => { tone(70, 0.12, "sine", 0.22); tone(60, 0.14, "sine", 0.18, 0.18); },              // ドクン(のこりわずか)
  };
  // ザーッという音(群れ・爆発・カットインの風)。f が低いほど こもった音
  function noise(dur, vol, at, f) {
    if (!S.sound || quiet()) return; const a = ac(); if (!a) return;
    const n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(), flt = a.createBiquadFilter(), g = a.createGain();
    s.buffer = buf; flt.type = "lowpass"; flt.frequency.value = f || 1200; g.gain.value = vol || 0.15;
    s.connect(flt).connect(g).connect(out(a)); s.start(a.currentTime + (at || 0));
  }
  // 音の高さをすべらせる(シュッ・ヒューン)
  function sweep(f1, f2, dur, type, vol, at) {
    if (!S.sound || quiet()) return; const a = ac(); if (!a) return;
    const t = a.currentTime + (at || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || "sawtooth"; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol || 0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out(a)); o.start(t); o.stop(t + dur + 0.02);
  }

  /* ---------- 演出 ---------- */
  const cv = $("fx"), cx = cv.getContext("2d"); let parts = [], raf = 0;
  function resize() { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; }
  addEventListener("resize", resize); resize();
  const RAINBOW = ["#ff4d4d", "#ffb020", "#ffe14d", "#4dff88", "#4dc3ff", "#8a5cff", "#ff5ec8"], GOLDS = ["#ffd54a", "#ffb300", "#fff2a8", "#ffffff"], REDS = ["#ff2e4d", "#ff9aa8", "#ffffff"];
  function confetti(n, rainbow) {
    if (quiet()) return;
    const cols = rainbow ? RAINBOW : GOLDS;
    for (let i = 0; i < n; i++) parts.push({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.4, vx: (Math.random() - 0.5) * 4, vy: 2 + Math.random() * 5, r: (4 + Math.random() * 6) * devicePixelRatio, c: pick(cols), a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, life: 200 + Math.random() * 80 });
    if (parts.length > 700) parts.splice(0, parts.length - 700);   // 画面がうらにある間(描画が止まる)に たまりすぎないように
    if (!raf) raf = requestAnimationFrame(step);
  }
  // 1点から粒が飛び散る(x, y は画面の位置)
  function burst(x, y, n, cols, speed) {
    if (quiet()) return;
    const d = devicePixelRatio;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = (0.35 + Math.random() * 0.65) * (speed || 10) * d;
      parts.push({ x: x * d, y: y * d, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: (3 + Math.random() * 5) * d, c: pick(cols), a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4, life: 45 + Math.random() * 35, f: 0.92 });
    }
    if (parts.length > 700) parts.splice(0, parts.length - 700);   // 画面がうらにある間(描画が止まる)に たまりすぎないように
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
  // 画面の光(ふちが うすく光るだけ)。0.6秒より短い間かくでは光らせない(チカチカ防止)
  let lastFlash = 0;
  function flash(kind) {
    if (quiet()) return;
    const now = performance.now(); if (now - lastFlash < 600) return; lastFlash = now;
    const f = $("flash"); f.className = "flash " + kind; void f.offsetWidth; f.classList.add("on");
  }
  // 画面のふちが光る(red / gold / rainbow)。空で消す
  function edge(c) { $("edge").className = "edge" + (c ? " on " + c : ""); }
  // 画面がゆれる(big で長く)
  function shake(big) {
    if (quiet()) return;
    const el = $("app");   // 画面ぜんたい(.screen はフェードインの動きを持っているので、そちらはさわらない)
    el.classList.remove("shake", "shake-l"); void el.offsetWidth; el.classList.add(big ? "shake-l" : "shake");
    setTimeout(() => el.classList.remove("shake", "shake-l"), 700);
  }
  // 演出の部品をその場で作る(終わったら消す)
  const mk = (cls, html, parent) => { const e = document.createElement("div"); e.className = cls; e.innerHTML = html || ""; (parent || document.body).appendChild(e); return e; };
  let BT = 0;   // 大きな文字の番号札(あとから出した文字を、前の文字のタイマーで消さないように)
  async function bigText(txt, kind, ms) {
    ms = ms || 1100; const my = ++BT;
    const b = $("bigtxt"); b.innerHTML = txt; b.className = "bigtxt " + (kind || "");
    b.style.animationDuration = Math.round(ms * (FAST ? 0.15 : 1)) + "ms";   // 表示時間に合わせて文字の動きも縮める
    void b.offsetWidth; b.classList.add("on");
    await sleep(ms); if (my === BT) b.classList.remove("on");
  }
  function hideBig() { BT++; $("bigtxt").classList.remove("on"); }

  /* ---------- 選手 ---------- */
  const name = () => pick(SEI) + " " + pick(MEI);
  function makePlayer(role, abil) { const ov = Math.round(abil.reduce((a, b) => a + b, 0) / abil.length); return { name: name(), role, abil, ov }; }
  function rookie(role) { return makePlayer(role, ABIL[role].map(() => ri(22, 40))); }
  // 5つの能力は ばらばらでよい(パスは強いけど シュートは弱い、など。守る位置らしさも 少しだけ)。
  // 総合(5つの平均)は ぴったり ov にして、当たり帯の中におさめる(見せ方の約束のため)
  function spreadAbil(ov, role) {
    // 99 に近いほど ばらつきを小さく(上が 99 までしかないので)。room: 0(99)〜1(85 以下)
    const room = Math.min(1, (99 - ov) / 14), bias = (BIAS[role] || ABIL5.map(() => 0)).map(x => Math.round(x * room)), n = bias.length;
    const spMax = Math.max(1, Math.round(20 * room));
    for (let t = 0; t < 80; t++) {
      const sp = ri(Math.min(3, spMax), spMax), a = bias.map(x => ov + x + ri(-sp, sp));
      const d = n * ov - a.reduce((x, y) => x + y, 0), q = Math.floor(d / n);
      for (let j = 0; j < n; j++) a[j] += q;
      for (let r = d - q * n, used = new Set(); r > 0;) { const j = ri(0, n - 1); if (!used.has(j)) { used.add(j); a[j]++; r--; } }
      if (a.every(v => v >= 5 && v <= 99)) return a;
    }
    return bias.map(() => ov);
  }
  function rollPlayer(role, setting, tierIn) {   // tierIn: 先に決めておいた当たり帯(ボタンが光る見せ方のため)
    const tier = tierIn != null ? tierIn : pickW(tierW(setting, S.run ? S.run.scout : 0)), [lo, hi] = TIERS[tier];
    const p = makePlayer(role, spreadAbil(ri(lo, hi), role)); p.tier = tier; p.setting = setting; return p;
  }
  function teamPower(run) { const v = POS.map(p => run.players[p.id].ov); return Math.round(v.reduce((a, b) => a + b, 0) / v.length * 10) / 10; }
  const sumOf = a => a.reduce((x, y) => x + y, 0);
  const teamSum = run => sumOf(POS.map(p => run.players[p.id].ov));   // チーム力(8人の総合を たした数)
  function gradeBadge(v) { const g = gradeOf(v); return `<span class="grade" style="--g:${g[2]}">${g[1]}</span>`; }

  /* ---------- 画面 ---------- */
  function show(id) {
    document.querySelectorAll(".screen").forEach(s => s.classList.add("hidden")); $(id).classList.remove("hidden");
    document.body.classList.toggle("act-on", id === "s-roul" || id === "s-match"); document.body.classList.toggle("on-roul", id === "s-roul");
    act("");   // 画面の下のボタンは ルーレットと試合の画面だけ(どれを出すかは それぞれの画面で決める)
    scrollTo(0, 0);
  }
  // 画面の下のボタン(ルーレットと試合)。いつも 画面の いちばん下の 同じ場所に 1つだけ出す。見せ方は ぜんぶ ボタンより上に出る
  // (まわす → スキップ → まわす … → 試合へ → スキップ → つぎの試合へ … と、同じ場所を おしていける)
  // kind: "spin" = まわす(まわしている間は スキップして けっかを見る) / "match" = 試合へ / "skip" = スキップして けっかを見る / "next" = つぎの試合へ・けっかを見る / "" = なし
  function act(kind) {
    const ids = { spin: "btn-spin", match: "btn-to-match", skip: "btn-m-skip", next: "btn-m-next" };
    Object.keys(ids).forEach(k => $(ids[k]).classList.toggle("hidden", k !== kind));
    $("act-bar").classList.toggle("hidden", !kind);
  }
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
  // くらべる らんの 選手: 色・総合・名前だけ(能力5つは スロットのリールに出ている)。p が null なら「？」(まだ来ていない)
  function pmini(p, label) {
    return `<div class="pc-label">${label}</div>` + (p ? `<div class="pc-top">${gradeBadge(p.ov)}<span class="pc-ov">${p.ov}</span></div><div class="pc-name">${esc(p.name)}</div>` : `<div class="pc-q">？</div>`);
  }
  // 設定(1〜7)は数字では見せず、コインの色で見せる: グレー<青<緑<黄色<オレンジ<赤<レインボー
  const COIN = ["", "グレー", "青", "緑", "黄色", "オレンジ", "赤", "レインボー"];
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
  // 試合前の見出しに出す さいこう記録(w: いちばん先まで進んだ試合)
  function bestHead(w) {
    if (w >= STAGES.length) return "日本一!!";
    if (w === FINALS[1] + 1) return "東京都大会 優勝!";
    if (w === FINALS[0] + 1) return "世田谷大会 優勝!";
    if (w === 0) return "めざせ 1勝!";
    return `${stageLabel(w)} <small>進出</small>`;
  }
  function bestLabel(w) { return w >= STAGES.length ? "全国大会 優勝(日本一)" : w === 0 ? `${stageLabel(0)} 敗退` : `${stageLabel(w)} 進出`; }
  // 大会ごとの あいてのチームを くじで決める(チャレンジのたびに かわる)
  function drawOpps() { const opps = []; TOURS.forEach(t => { const pool = t.teams.slice().sort(() => Math.random() - 0.5); t.rounds.forEach((_, i) => opps.push(pool[i])); }); return opps; }
  function newRun() {
    S.teamName = ($("team-name").value || "").trim() || "ドパFC";
    const players = {}; POS.forEach(p => players[p.id] = rookie(p.role));
    // live: 大会チャレンジのとちゅう(勝ちつづけている間は、算数なしで つぎの試合へ) / from: このチャレンジを始めた試合
    // season: チャレンジの回数 / last: さいごのチャレンジのけっか(イエーイの画面で見せる) / titles: このチームで 優勝した回数(ダイジェストに使う)
    S.run = { name: S.teamName, players, stage: 0, opps: drawOpps(), tickets: [], tIdx: 0, games: 0, q: 0, c: 0, scout: 0, live: false, from: 0, season: 0, last: null, titles: [0, 0, 0] };
    save(); hub();
  }

  /* ---------- 試合前 ---------- */
  function hub() {
    const R = S.run;
    if (R.last && !R.last.seen) { results(); return; }   // チャレンジのけっか(イエーイ)を見ないまま閉じていたら、先に見せる
    const st = STAGES[R.stage], n = R.live ? R.season : (R.season || 0) + 1, chal = n > 1 ? ` <small class="retry">チャレンジ ${n}回目</small>` : "";
    // チャレンジは いつも世田谷大会1回戦からなので、チャレンジの前は 見出しに さいこう記録を出す(点は さいこう記録まで ぬる)。
    // 勝ちつづけている とちゅう(つぎの試合へ)は、いまの試合を出す
    const showBest = !R.live && (S.best > 0 || (R.season || 0) > 0), mark = showBest ? Math.min(S.best, STAGES.length) : R.stage;
    if (showBest) {
      $("hub-tour").textContent = "さいこう記録"; $("hub-tour").className = "tour-name best";
      $("hub-round").innerHTML = `<span class="best-rec">${bestHead(S.best)}</span>${chal}`;
    } else {
      $("hub-tour").textContent = TOURS[st.tour].name; $("hub-tour").className = "tour-name t" + st.tour;
      $("hub-round").innerHTML = st.round + (st.final ? "!!" : "") + chal;
    }
    $("hub-progress").innerHTML = TOURS.map((t, ti) => `<div class="pg-tour"><span class="pg-name">${t.name.replace("大会", "")}</span>${t.rounds.map((r, i) => {
      const idx = STAGES.findIndex(s => s.tour === ti && s.round === r);
      return `<i class="${idx < mark ? "won" : idx === mark ? (showBest ? "last" : "now") : ""}" title="${r}"></i>`; }).join("")}</div>`).join("");
    const OP = oppOf(R, R.stage), tp = teamPower(R), op = sumOf(OP.ov) / POS.length;
    $("vs-me-name").textContent = R.name; $("vs-me-power").innerHTML = `${gradeBadge(tp)}<small>合計</small>${teamSum(R)}`;
    $("vs-op-name").textContent = R.opps[R.stage]; $("vs-op-power").innerHTML = `${gradeBadge(op)}<small>合計</small>${sumOf(OP.ov)}`;
    $("hub-opp").innerHTML = oppLine(OP, `${stageLabel(R.stage)}の あいて`);
    renderPitch($("hub-pitch"), R);
    // ルーレットの途中ならルーレットへ、回し終えていたら試合へ(ページを開き直しても算数をやり直せないように)
    // 大会チャレンジのとちゅう(勝ちつづけている間)は、算数なしで つぎの試合へ
    const has = R.tickets.length > 0 || !!R.qdone, pending = !R.live && R.tIdx < R.tickets.length, ready = R.live || (has && !pending);
    $("btn-quiz").classList.toggle("hidden", has || R.live); $("btn-to-roulette").classList.toggle("hidden", !pending); $("btn-hub-match").classList.toggle("hidden", !ready);
    $("btn-hub-match").innerHTML = (R.live ? "つぎの試合へ ▶" : "試合へ ▶") + (dgOK(R.stage) ? `<small class="dg-note">${TOURS[STAGES[R.stage].tour].name}は このチームで 優勝したことがあるから ダイジェスト！</small>` : "");
    save(); show("s-hub");   // あいての選手を はじめて作ったときのために保存
  }

  /* ---------- 算数 ---------- */
  // 1回の算数チャレンジ = 同じジャンルの4問。
  // ホップ(図を見て数える)→ ステップ(図や表で2だん)→ ジャンプ(塾の基本)→ シュート(SAPIX の入室テストのレベル)と、
  // 同じ考え方で 1問ずつ むずかしくする。わからないときは「わからない」で こたえと とき方を見る(コインは グレー)
  let QZ = null;
  const QN = 4, STEP_NAME = ["", "ホップ", "ステップ", "ジャンプ", "シュート"];
  // コインの色は運しだい。でも、いっぱつ正解ほど・むずかしい段ほど いい色が出やすい。
  // [グレー, 青, 緑, 黄色, オレンジ, 赤, レインボー] の出やすさ。行は いっぱつ正解 / 1回まちがえて正解 / 2回まちがえて正解。
  // 3回まちがい と「わからない」は グレーだけ。(6色のときと 強さの平均が 同じになるように 7色に わけた)
  const COIN_W = [null,
    [[0, 6, 17, 34, 23, 13, 7], [10, 26, 26, 25, 9, 4, 0], [30, 30, 20, 14, 5, 1, 0]],      // ホップ
    [[0, 2, 9, 26, 25, 23, 15], [5, 19, 24, 30, 14, 6, 2], [20, 30, 23, 18, 7, 2, 0]],      // ステップ
    [[0, 0, 3, 15, 21, 26, 35], [0, 11, 19, 33, 21, 11, 5], [10, 23, 25, 27, 11, 4, 0]],    // ジャンプ
    [[0, 0, 0, 8, 17, 30, 45], [0, 8, 15, 30, 23, 16, 8], [5, 19, 24, 30, 15, 7, 0]],       // シュート
  ];
  const rollCoin = w => 1 + pickW(w);
  // ニガテなジャンルほど出やすい。さいきん出た12ジャンルは しばらく休み(わすれたころに もう一度出る)
  function chooseGenre() {
    const all = Q.genres4();
    const G = all.filter(g => !S.recentGenres.includes(g));
    const w = G.map(g => { const s = S.stats[g]; const miss = s && s.n ? 1 - s.c / s.n : 0.5; return 1 + 4 * miss; });
    const g = G.length ? G[pickW(w)] : pick(all);
    S.recentGenres.push(g); if (S.recentGenres.length > 12) S.recentGenres.splice(0, S.recentGenres.length - 12);
    return g;
  }
  // fit: 「型」をそろえたいときの しらべ(20回 作っても合わなければ あきらめる)
  function chooseQuestion(g, level, kind, fit) {
    let q;
    for (let t = 0; t < 30; t++) {
      q = Q.make(g, level, kind);
      if ((!fit || t >= 20 || fit(q)) && (!S.recent.includes(q.key) || t === 29)) break;
    }
    S.recent.push(q.key); if (S.recent.length > 400) S.recent.splice(0, S.recent.length - 400);
    return q;
  }
  function startQuiz() {
    // 4問を 上の段(シュート)から先に作って、さいしょに わかった「型」(たとえば 図形の数なら 三角形か長方形か)に のこりの段をそろえる。
    // 型を受けとれない問題は、型が合うまで 作りなおす(fit)
    const genre = chooseGenre(), qs = [];
    let kind = null;
    for (let lv = QN; lv >= 1; lv--) {
      qs[lv] = chooseQuestion(genre, lv, kind, kind && (q => { const k = Q.kindOf(genre, q); return !k || k === kind; }));
      kind = kind || Q.kindOf(genre, qs[lv]);
    }
    QZ = { i: 0, n: QN, res: [], genre, qs, kind };
    save();
    show("s-quiz"); nextQuestion();
    bigText(`${QZ.genre}<br><small>${STEP_NAME.slice(1, QN + 1).join(" ▶ ")}</small>`, "gold", 1300);
  }
  function nextQuestion() {
    const lv = QZ.i + 1;
    $("quiz-count").innerHTML = `<span class="hsj">${STEP_NAME.slice(1, QZ.n + 1).map((nm, k) => `<b class="${k + 1 < lv ? "done" : k + 1 === lv ? "now" : ""}">${nm}</b>`).join("<i>▶</i>")}</span>`;
    tickets($("quiz-tickets"), QZ.res.filter(r => r.set).map(r => ({ set: r.set })), -1);
    $("quiz-result").classList.add("hidden");
    askQuestion(lv);
    if (lv === 3) bigText("ジャンプ！<br><small>ここまでと 同じ考え方で</small>", "gold", 1300);
    if (lv === 4) bigText("シュート！<br><small>同じ考え方に ひとひねり</small>", "gold", 1300);
  }
  function askQuestion(lv) {
    const q = (QZ.qs && QZ.qs[lv]) || chooseQuestion(QZ.genre, lv, QZ.kind); QZ.q = q; QZ.lv = lv; QZ.miss = 0;
    $("quiz-card").classList.remove("hidden");
    if (window.Memo) Memo.clear();   // 新しい問題になったらノートを白紙に
    $("quiz-main").scrollTop = 0; window.scrollTo(0, 0);   // スマホのたて向きは ページごと うごくので、つぎの問題は いちばん上から見せる
    $("q-genre").textContent = q.genre; $("q-level").textContent = STEP_NAME[lv] + " " + "★".repeat(lv) + "☆".repeat(QZ.n - lv); $("q-level").className = "q-level lv" + lv;
    $("q-text").innerHTML = q.html; $("q-fig").innerHTML = q.fig; fitWide($("q-fig"));
    $("q-choices").innerHTML = q.choices.map((c, i) => `<button class="choice${q.rich ? " rich" : ""}" data-i="${i}"><span class="cn">${"①②③④⑤⑥"[i]}</span>${q.rich ? c : esc(c)}</button>`).join("");
    fitChoices();   // 長い答えで 入りきらないときは 列を へらす
    $("q-hint").innerHTML = ""; $("q-hint").classList.add("hidden");
    $("q-choices").querySelectorAll(".choice").forEach(b => b.addEventListener("click", () => answer(+b.dataset.i)));
    QZ.aim = false;   // ヒントボタンの「考え方ヒント」を見たか
    $("btn-hint").disabled = false; $("btn-hint").classList.remove("hidden", "used");
    $("btn-idk").disabled = false; $("btn-idk").classList.add("hidden");   // わからない は、ヒントを見たあとに出る
  }
  // 図が らんの はばより広いときは、はみ出さないように ちぢめて見せる(横スクロールさせない)
  // 選択肢が 入りきらないとき(横向きの3列に「B→D→C→E→A」など 長い答え): 2列に、2列でも 入りきらなければ 1列にする
  function fitChoices() {
    const box = $("q-choices"); if (!box) return;
    const over = () => box.scrollWidth > box.clientWidth + 1;
    box.classList.remove("c2", "c1");
    if (over()) box.classList.add("c2");
    if (over()) { box.classList.remove("c2"); box.classList.add("c1"); }
  }
  function fitWide(box) {
    if (!box) return;
    const cs = getComputedStyle(box), cw = box.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);   // 内がわの よはくを のぞいた はば
    [...box.children].forEach(el => { el.style.zoom = ""; const w = el.scrollWidth; if (cw > 0 && w > cw + 1) el.style.zoom = String(Math.max(0.6, (cw - 2) / w)); });
  }
  addEventListener("resize", () => { if (!$("s-quiz").classList.contains("hidden")) { fitWide($("q-fig")); fitWide($("q-hint").querySelector(".aim-fig")); fitWide($("qr-explain").querySelector(".qr-how")); fitChoices(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!$("s-quiz").classList.contains("hidden")) fitChoices(); });   // 字の形(ウェブフォント)が とどいたら はかり直す
  const HINT_MAX = 2;   // まちがえても、ヒントを見て あと2回まで答えなおせる
  // i = えらんだ選択肢(0〜5)。-1 は「わからない」(グレーコインで、こたえと とき方を見る)
  function answer(i) {
    const q = QZ.q, idk = i < 0, ok = !idk && i === q.answer;
    if (!ok && !idk && QZ.miss < HINT_MAX) {   // まだ答えは見せない。ヒントを出してもう一回
      QZ.miss++;
      const b = $("q-choices").querySelector(`.choice[data-i="${i}"]`); b.disabled = true; b.classList.add("wrong", "out");
      SFX.wrong();
      renderHint();
      $("q-hint").scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }
    const first = ok && QZ.miss === 0;   // いっぱつ正解だけを「正解」として記録する(わからない も まちがいとして数える)
    $("btn-idk").disabled = true; $("btn-idk").classList.add("hidden");
    $("btn-hint").disabled = true; $("btn-hint").classList.add("hidden");
    $("q-choices").querySelectorAll(".choice").forEach((b, k) => { b.disabled = true; if (k === q.answer) b.classList.add("right"); else if (k === i) b.classList.add("wrong"); });
    const st = S.stats[q.genre] || (S.stats[q.genre] = { n: 0, c: 0 }); st.n++; if (first) st.c++;
    S.total++; if (first) S.correct++;
    const sp = first ? 3 : ok ? 1 : 0;   // スカウト力(いっぱつ正解 +3・ヒントを見て正解 +1)
    if (S.run) { S.run.q++; if (first) S.run.c++; S.run.scout = (S.run.scout || 0) + sp; }
    if (first && q.waza) S.waza[q.waza.name] = (S.waza[q.waza.name] || 0) + 1;
    // コインの色は運しだい(いっぱつ正解ほど・むずかしい段ほど いい色が出やすい)。答える前に色は見せない。わからない・3回まちがい は グレーコイン
    const gray = idk || !ok, set = gray ? 1 : rollCoin(COIN_W[QZ.lv][QZ.miss]);
    QZ.res.push({ ok: first, set, idk, aim: QZ.aim });
    save();
    idk ? SFX.tick() : ok ? SFX.correct() : SFX.wrong();
    if (ok) { flash(first && QZ.lv >= 3 ? "gold" : "white"); if (first && QZ.lv >= 3) confetti(QZ.lv === 4 ? 80 : 50, false); }
    setTimeout(() => {
      $("q-hint").classList.add("hidden");
      $("qr-head").innerHTML = idk ? `<span class="idk">こたえと とき方を 見てみよう</span>` : first ? `<span class="ok">せいかい！</span>` : ok ? `<span class="ok">ヒントで せいかい！</span>` : `<span class="ng">ざんねん…</span>`;
      $("qr-set").innerHTML = gray ? `${coin(set, "big")}<div class="coin-msg idk">とき方を読んで、つぎに いかそう！</div>` :
        `${coin(set, "big")}<div class="coin-msg">${set === 7 ? "レインボーコイン！ ラッキー！" : set === 6 ? "赤コイン！ やった！" : set === 5 ? "オレンジコイン！ いいね！" : "ゲット！"}</div>` +
        (sp && S.run ? `<div class="scout-up">スカウト力 <b>+${sp}</b> <small>(いま ${S.run.scout})</small></div>` : "");
      if (set >= 6) setTimeout(() => { SFX.good(); confetti(set === 7 ? 90 : 40, set === 7); }, 700);
      const w = q.waza, tip = w ? `<div class="qr-tip waza-tip"><b>${w.icon} 今日のワザ「${w.name}」</b>${first ? `<span class="waza-up">ワザ図鑑 ${S.waza[w.name]}回目！</span>` : ""}<br>${q.tip}</div>`
        : q.tip ? `<div class="qr-tip"><b>💡コツ</b> ${q.tip}</div>` : "";
      $("qr-explain").innerHTML = `<div class="qr-ans">こたえ: <b>${q.rich ? q.choices[q.answer] : esc(q.choices[q.answer])}</b></div><div class="qr-how">${q.explain}</div>${tip}`;
      $("btn-qnext").textContent = QZ.i + 1 < QZ.n ? `つぎは ${STEP_NAME[QZ.lv + 1]} ▶` : QZ.res.some(r => r.set) ? "ドパルーレットへ ▶" : "つぎへ ▶";
      $("quiz-result").classList.remove("hidden");
      fitWide($("qr-explain").querySelector(".qr-how") || $("qr-explain"));   // 見えてから はばを はかる(かくれていると はばが0)
      $("quiz-result").scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, ok || idk ? 500 : 700);
  }
  $("btn-idk").onclick = () => { if (QZ && QZ.q && !$("btn-idk").disabled) answer(-1); };
  // ヒントの箱: ヒントボタンの「考え方ヒント」(ここがポイント/レベルアップ・考え方・ときどき図)と、まちがえたときのヒント①②
  function renderHint() {
    const q = QZ.q, a = q.aim || [];
    let h = "";
    if (QZ.aim) h += `<div class="aim"><div class="hint-head">💡 ヒント</div>` +
      `<div class="aim-row"><b>${QZ.lv === 1 ? "ここがポイント" : "ここがレベルアップ"}</b><span>${a[0] || ""}</span></div>` +
      `<div class="aim-row"><b>考え方</b><span>${a[1] || ""}</span></div>${a[2] ? `<div class="aim-fig">${a[2]}</div>` : ""}</div>`;
    if (QZ.miss) h += `<div class="miss"><div class="hint-head">おしい！ ヒント${"①②"[QZ.miss - 1]}</div>` +
      q.hints.slice(0, QZ.miss).map((t, k) => `<div class="hint-row"><b>${"①②"[k]}</b>${t}</div>`).join("") +
      `<div class="hint-note">${QZ.miss < HINT_MAX ? "もう一回！" : "ラストチャンス！"}</div></div>`;
    $("q-hint").innerHTML = h; $("q-hint").classList.toggle("hidden", !h);
    fitWide($("q-hint").querySelector(".aim-fig"));
  }
  // ヒントボタン: 答える前に いつでも押せる。コインも スカウト力も へらない。押すと となりに「わからない」が出る
  $("btn-hint").onclick = () => {
    if (!QZ || !QZ.q || $("btn-hint").disabled) return;
    QZ.aim = true; SFX.glint();
    $("btn-hint").disabled = true; $("btn-hint").classList.add("used");
    $("btn-idk").classList.remove("hidden");
    renderHint();
    $("q-hint").scrollIntoView({ behavior: "smooth", block: "nearest" });
  };
  function quizNext() {
    QZ.i++;
    if (QZ.i < QZ.n) { nextQuestion(); return; }
    // コイン1まいで ルーレット1回(わからない の問題は グレーコイン)。qdone = この回の算数は おわった(コインが0まいでも 試合へ進む)
    S.run.tickets = QZ.res.filter(r => r.set).map(r => ({ set: r.set })); S.run.tIdx = 0; S.run.qdone = true; save();
    roulette();
  }

  /* ---------- ドパルーレット ---------- */
  let RL = null;
  // ルーレットの待ち時間と大きな文字。まわしている間に もう一度 ボタンを押したら(RSKIP)、待たずに すぐ先へ進む
  const rwait = ms => RSKIP ? null : rskipP ? Promise.race([sleep(ms), rskipP]) : sleep(ms);
  const rbig = (txt, kind, ms) => RSKIP ? null : rskipP ? Promise.race([bigText(txt, kind, ms), rskipP]) : bigText(txt, kind, ms);
  // いちばん弱い選手(総合が低い順のさいしょ)を自動でえらんでおく。ほかの選手をタップしてかえてもよい
  const weakest = () => POS.reduce((a, p) => S.run.players[p.id].ov < S.run.players[a].ov ? p.id : a, POS[0].id);
  function roulette() {
    RL = { sel: S.run.tIdx < S.run.tickets.length ? weakest() : null, busy: false, last: null, t0: 0, end: -1e9 };   // t0: まわし始めた時刻 / end: さいごに けっかが出た時刻(2度おし よけ)
    preRoll(); show("s-roul"); roulRender();
  }
  function roulRender(flashPos) {
    const R = S.run, done = R.tIdx >= R.tickets.length;
    tickets($("roul-tickets"), R.tickets, R.tIdx);
    $("roul-scout").textContent = `スカウト力 ${R.scout || 0}`;
    renderPitch($("roul-pitch"), R, { selectable: !done && !RL.busy, selected: done ? null : RL.sel, flash: flashPos,
      onPick: id => { if (RL.busy || done) return; RL.sel = id; RL.last = null; SFX.tick(); roulRender(); } });
    // 画面の下のボタン: まわす(まわしている間は「スキップして けっかを見る」。もう一度 押すと すぐ けっか) → ぜんぶ まわしたら 試合へ
    act(done ? "match" : RL.sel ? "spin" : "");
    const sb = $("btn-spin"); sb.classList.toggle("gold", !RL.busy); sb.classList.toggle("btn-skip", RL.busy);
    sb.textContent = RL.busy ? "スキップして けっかを見る ▶▶" : "まわす！";
    $("slot").classList.toggle("hidden", done && !RL.last);
    const role = RL.sel ? POS.find(p => p.id === RL.sel).role : null;
    if (!RL.busy && !RL.last) {   // 直前のけっかを見せている間はリールをそのままにする
      REELS.forEach(i => { const r = $("reel" + i); r.querySelector(".reel-name").textContent = role ? ABIL[role][i] : "-"; r.querySelector(".reel-num").textContent = "--"; r.className = "reel"; r.style.removeProperty("--g"); });
      lampIdle(); $("slot-result").innerHTML = ""; $("slot-result").className = "slot-result";
    }
    if (!RL.last) cmpWait(RL.sel && R.players[RL.sel]);   // くらべる らん: けっかを見せている間は そのまま
    $("roul-msg").innerHTML = "<span>" + (done ? (R.tickets.length ? `ルーレット終了！ チーム力(合計) <b>${teamSum(R)}</b>` : `コインが ないので、今回は スカウトお休み。チーム力(合計) <b>${teamSum(R)}</b>`) :
      RL.busy ? `<b>${RL.sel.replace(/\d/, "")}</b> をスカウト中…` :
      `${RL.sel === weakest() ? "いちばん弱い " : ""}<b>${RL.sel.replace(/\d/, "")}</b> をスカウト！ ${coin(R.tickets[R.tIdx].set)} で まわそう`) + "</span>";   // 入れかえと タップの案内は くらべる らんへ
    // 押す前からボタンが光る(この1回の当たり帯は preRoll で決めてある)
    const tk = R.tickets[R.tIdx], btn = $("btn-spin"), arm = !done && !RL.busy && tk && tk.btn;
    if (arm && btn.dataset.arm !== arm) { btn.dataset.arm = arm; SFX.glint(); } else if (!arm) delete btn.dataset.arm;
  }
  // くらべる らん(いつも同じ場所・同じ大きさ): まわす前・まわしている間は「いまの選手 → ？」
  function cmpWait(cur) {
    $("cmp").classList.toggle("hidden", !cur);
    if (!cur) return;
    $("cmp-old").innerHTML = pmini(cur, "いまの選手"); $("cmp-new").innerHTML = pmini(null, "新しい選手");
    $("cmp-old").classList.remove("better"); $("cmp-new").classList.remove("better");
    $("cmp-verdict").className = "cmp-verdict wait";
    $("cmp-verdict").innerHTML = `<span>${RL.busy ? "どんな選手が 来るかな…" : "強い選手が来たら 自動で入れかえ！<small>ほかの選手をタップして えらんでもOK</small>"}</span>`;
  }

  /* ---------- ルーレットの見せ方(野球人生スロットの演出から) ----------
     起きるかどうかは結果で決める。期待度にうそをつかない: 金の見せ方は A 以上、虹の見せ方は S だけ。赤はハズレ(C)もある。
     ここでの「A 以上」「C 以上」は 演出の強さ(fxTier): いまの選手より ランクが2つ以上 上なら A と同じ、1つ上なら C と同じ(F ばかりのチームに C が来たときなど)。虹は いつも S だけ。
     ボタンが光る / 画面のふちが光る・ゆれる / カットイン(監督・キャプテン・スカウト) / ステップアップ / 群れ / ボール落下 / ドリブル突破 /
     実況テロップ / シュートボタン / もう一丁 / PK 勝負・フリーキック / フリーズ / カードを溜めてめくる */
  const FXP = {
    btn: [0, 0, 0, 0.04, 0.12, 0.3, 0.45],                    // 当たり帯(0〜6)ごと: 押す前にボタンが光る割合
    yokoku: { 1: 0.35, 2: 0.45, 3: 0.6, 4: 0.88, 5: 1 },      // 演出の段(S=5 A=4 B=3 C=2 それより下=1)ごと: リールの前に予告が出る割合(スカウト力が低くても 楽しめるように 段1でも 3割すこし)
    // 予告の見せ方(カットイン・ステップアップ・群れ・ボール落下・ドリブル突破・リフティング・ドパボールの おうえん のどれか1つ)の出やすさ
    kind: { 1: { step: 2, drop: 1, drib: 2, lift: 3, ouen: 2 }, 2: { step: 3, cut: 2, drop: 2, drib: 2, lift: 3, ouen: 1 }, 3: { step: 4, cut: 4, drop: 3, drib: 3, lift: 3, ouen: 1 },
      4: { step: 3, cut: 3, crowd: 3, drop: 2, drib: 3, lift: 2, ouen: 1 }, 5: { step: 3, cut: 3, crowd: 3, drop: 2, drib: 3, lift: 2, ouen: 1 } },
    telop: { 1: 0.15, 2: 0.25, 3: 0.3, 4: 0.45, 5: 0.5 },     // リールが回っている間に、実況のテロップが出る割合
    again: { 1: 0, 2: 0.06, 3: 0.2, 4: 0.3, 5: 0.4 },         // さいごのリールが「もう一丁!」で回り直す割合
    pk: { 2: 0.04, 3: 0.2, 4: 0.45, 5: 0.6 },                 // リーチで 勝負(PK か フリーキック)になる割合(A 以上は決まる。B・C は止められる)
    fk: 0.4,                                                  // 勝負のうち フリーキックになる割合(のこりは PK)
    pkRevive: 0.3,                                            // A 以上の勝負で、いったん止められてから こぼれ球を押しこむ割合
    push: { 2: 0.3, 3: 0.4, 4: 0.5, 5: 0.5 },                 // 勝負のないリーチで「シュート!」ボタンが出る割合(タップで さいごのリールが止まる)
    freeze: 0.18,                                             // S のとき、画面がまっ暗になるフリーズの割合
  };
  // 色で期待度を見せる見せ方の、段ごとの色の出やすさ。赤は C 以上(段2〜)、金は A 以上(段4〜)、虹は S(段5)だけ
  const COLW = {
    drop: { 1: { white: 1 }, 2: { white: 6, red: 4 }, 3: { white: 4, red: 6 }, 4: { red: 5, gold: 5 }, 5: { red: 15, gold: 40, rainbow: 45 } },
    telop: { 1: { white: 7, green: 3 }, 2: { white: 4, green: 4, red: 2 }, 3: { white: 2, green: 4, red: 4 }, 4: { green: 15, red: 45, gold: 40 }, 5: { red: 20, gold: 40, rainbow: 40 } },
    push: { 2: { white: 7, red: 3 }, 3: { white: 5, red: 5 }, 4: { white: 15, red: 35, gold: 50 }, 5: { red: 10, gold: 40, rainbow: 50 } },
  };
  const chance = x => Math.random() < x;
  const colorOf = (t, lv) => { const w = COLW[t][lv] || { white: 1 }; return Object.keys(w)[pickW(Object.values(w))]; };
  // ステップアップの枚数・ドリブル突破の人数(3=赤は C 以上、4=金は A 以上)
  const stepN = lv => lv === 5 ? 4 : lv === 4 ? (chance(0.7) ? 4 : 3) : lv === 3 ? (chance(0.6) ? 3 : 2) : lv === 2 ? 1 + pickW([3, 3, 1]) : ri(1, 2);
  // リフティングの回数(3=青・4=緑。5=赤は C 以上、6=金は A 以上、8=虹は S だけ)
  const liftN = lv => lv === 5 ? (chance(0.55) ? 8 : 6) : lv === 4 ? (chance(0.65) ? 6 : 5) : lv === 3 ? (chance(0.6) ? 5 : 4) : lv === 2 ? 3 + pickW([3, 3, 2]) : ri(2, 4);
  const avg4 = p => p.abil.slice(0, LAST).reduce((x, y) => x + y, 0) / LAST;   // さいご以外の4つの平均(76 以上でリーチ)
  let FXF = null;   // 動作確認用(?demo): 次の1回の見せ方を決め打ち
  // 次の1回の当たり帯を、押す前に決めておく(ボタンが光る見せ方のため)。セーブに残すので、やり直しても変わらない
  function preRoll() {
    const R = S.run, tk = R && R.tickets[R.tIdx];
    if (!tk || tk.tier != null) return;
    const t = tk.tier = pickW(tierW(tk.set, R.scout));
    tk.btn = chance(FXP.btn[t]) ? (t === 6 ? (chance(0.75) ? "rainbow" : "gold") : t === 5 ? (chance(0.65) ? "gold" : "red") : "red") : null;
    save();
  }
  // 演出の強さ(当たり帯 0〜6 = F〜S)は、ランクと「いまの選手(o: くらべる相手)より ランクが いくつ上か」の 高いほう。
  // チームが まだ弱くても 楽しめるように、F ばかりのチームに C が来たら、C ばかりのチームに A が来たのと 同じ演出にする:
  // ランクが 1つ上なら C の演出(赤も出る)、2つ以上 上なら A の演出(金も出る)。虹は S だけ(ランクの差では 出ない)。o がないとき(テスト)は ランクだけ
  const GT = { S: 6, A: 5, B: 4, C: 3, D: 2, E: 1 }, rankOf = ov => GT[(gradeOf(ov) || [])[1]] || 0;
  const fxTier = (p, o) => { const t = rankOf(p.ov), up = o ? t - rankOf(o.ov) : 0; return t >= 6 ? 6 : Math.max(t, up >= 2 ? 5 : up === 1 ? 3 : 0); };
  function fxPlan(p, o) {
    const et = fxTier(p, o), lv = { 6: 5, 5: 4, 4: 3, 3: 2 }[et] || 1;   // et: 演出の強さ(当たり帯)。lv: 段(S=5 A=4 B=3 C=2 それより下=1)
    const P = { lv, et, cut: null, who: null, step: 0, rb: false, crowd: false, drop: null, drib: 0, drb: false, telop: null,
      again: 0, pk: false, fk: false, pkMode: null, push: null, freeze: false, lift: 0, ouen: false, lamp: null };
    if (lv === 5 && chance(FXP.freeze)) P.freeze = true;
    else {
      if (chance(FXP.yokoku[lv])) {
        const w = FXP.kind[lv], k = Object.keys(w)[pickW(Object.values(w))];
        if (k === "cut") { P.cut = lv === 5 ? (chance(0.6) ? "rainbow" : "gold") : lv === 4 ? (chance(0.7) ? "gold" : "red") : "red"; P.who = pick(Object.keys(CUT_WHO)); }
        if (k === "step") { P.step = stepN(lv); P.rb = lv === 5 && chance(0.6); }
        if (k === "drib") { P.drib = stepN(lv); P.drb = lv === 5 && chance(0.6); }
        if (k === "crowd") P.crowd = true;
        if (k === "drop") P.drop = colorOf("drop", lv);
        if (k === "lift") P.lift = liftN(lv);
        if (k === "ouen") P.ouen = true;
      }
      if (chance(FXP.telop[lv])) P.telop = colorOf("telop", lv);
      P.pk = chance(FXP.pk[lv] || 0);
      if (P.pk) { P.pkMode = lv >= 4 ? (chance(FXP.pkRevive) ? "revive" : "goal") : "save"; P.fk = chance(FXP.fk); }
      if (!P.pk && chance(FXP.again[lv])) P.again = lv === 5 ? (chance(0.5) ? 3 : 2) : lv === 4 ? (chance(0.6) ? 2 : 1) : 1;
      if (!P.pk && avg4(p) >= 76 && chance(FXP.push[lv] || 0)) P.push = colorOf("push", lv);   // 勝負のないリーチで ときどき
    }
    P.lamp = lampPlan(p, lv, et);   // 予告ランプ(フリーズのときは使わない)
    if (DEMO && FXF) {
      const fl = FXF.lamp; Object.assign(P, FXF);
      P.lamp = fl ? lampNorm(Object.assign({ tease: false, tap: false, long: false, prem: false, sty: "pop" }, fl)) : lampPlan(p, lv, et);   // 決め打ち(足りないところは うめる)
      FXF = null;
    }
    return P;
  }
  // 予告ランプの計画。さいごの色は LAMP どおり。ランクアップは、さいごの色より下の色から 1〜2段 上がって見せるだけ(とちゅうの色で うそをつかない)
  function lampPlan(p, lv, et) {   // et: 演出の強さ(ないときは 当たり帯)
    const L = LAMP[et != null ? et : p.tier] || LAMP[0], fin = L[pickW(L.map(x => x[1]))][0], fi = LORD.indexOf(fin), path = [fin];
    if (fi >= 1 && chance(LFX.up[fin] || 0)) {
      if (fi >= 2 && chance(LFX.up2)) { const mid = 1 + Math.floor(Math.random() * (fi - 1)); path.unshift(LORD[Math.floor(Math.random() * mid)], LORD[mid]); }
      else path.unshift(LORD[Math.floor(Math.random() * fi)]);
    }
    const tease = path.length === 1 && chance(LFX.tease[fin] || 0), w = LFX.sty[lv] || LFX.sty[1];
    return lampNorm({ path, tease, tap: path.length > 1 ? chance(LFX.tap.up) : tease && chance(LFX.tap.tease),
      sty: Object.keys(w)[pickW(Object.values(w))], long: chance(LFX.long[lv] || 0), prem: fin === "rainbow" && chance(LFX.prem) });
  }
  // ランプの計画を そろえる: path(とちゅうの色 → さいごの色)と、色ごとの ひとこと
  function lampNorm(L) {
    if (!L.path || !L.path.length) L.path = [L.fin || "blue"];
    L.fin = L.path[L.path.length - 1];
    if (!L.says || L.says.length !== L.path.length) L.says = L.path.map(c => pick(LAMP_SAY[c]));
    return L;
  }
  // 光ったボタンを押した瞬間: その色の光と粒
  function fxPress(c, x, y) {
    SFX.lamp(c); SFX.glint(); edge(c);
    burst(x, y, { red: 26, gold: 50, rainbow: 80 }[c], { red: REDS, gold: GOLDS, rainbow: RAINBOW }[c], c === "red" ? 9 : 14);
    if (c !== "red") { flash(c); shake(c === "rainbow"); }
  }
  // カットイン(監督・キャプテン・スカウトのだれかの帯が横切って、ひとこと)
  const COACH = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="58" r="30" fill="#ffd9b3"/><path d="M20 50Q22 16 52 16Q80 16 82 50Z" fill="#14307a"/><rect x="8" y="44" width="62" height="9" rx="4.5" fill="#14307a"/><circle cx="52" cy="30" r="6.5" fill="#fff"/><path d="M52 26.6l3.2 2.3-1.2 3.8h-4l-1.2-3.8z" fill="#111"/><rect x="30" y="55" width="17" height="10" rx="3" fill="#111"/><rect x="55" y="55" width="17" height="10" rx="3" fill="#111"/><rect x="46" y="58" width="10" height="2.5" fill="#111"/><path d="M40 77Q50 72 61 77" stroke="#7a3b1a" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M70 74L84 88" stroke="#666" stroke-width="2"/><circle cx="86" cy="90" r="6" fill="#c9ced9" stroke="#666" stroke-width="2"/></svg>`;
  const CAPTAIN = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M12 100Q14 77 50 75Q86 77 88 100Z" fill="#1f5fd6"/><path d="M38 76L50 88L62 76" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><rect x="15" y="84" width="17" height="11" rx="2" fill="#ffcc00"/><text x="23.5" y="93" font-size="10" font-weight="900" text-anchor="middle" fill="#14307a">C</text><circle cx="50" cy="47" r="26" fill="#ffd9b3"/><path d="M23 45Q22 19 50 17Q78 19 77 45L71 33L64 40L57 29L50 38L43 29L36 40L29 33Z" fill="#2a1a10"/><rect x="23" y="35" width="54" height="7" rx="3" fill="#e8402e"/><path d="M33 46L45 49M67 46L55 49" stroke="#2a1a10" stroke-width="3.5" stroke-linecap="round"/><circle cx="40" cy="54" r="3.6" fill="#111"/><circle cx="60" cy="54" r="3.6" fill="#111"/><path d="M39 62Q50 74 61 62Z" fill="#fff" stroke="#7a3b1a" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
  const SCOUTMAN = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M12 100Q14 79 50 77Q86 79 88 100Z" fill="#3a3f55"/><path d="M41 78L50 92L59 78Z" fill="#fff"/><path d="M48 81H52L53.5 95L50 99L46.5 95Z" fill="#e8402e"/><circle cx="50" cy="52" r="25" fill="#f2c9a0"/><path d="M30 35Q30 12 50 12Q70 12 70 35Z" fill="#6e4a28"/><rect x="30" y="28" width="40" height="5" fill="#2a1a10"/><ellipse cx="50" cy="35" rx="35" ry="6.5" fill="#5a3b1f"/><circle cx="40" cy="52" r="7.5" fill="rgba(255,255,255,.4)" stroke="#111" stroke-width="2.5"/><circle cx="60" cy="52" r="7.5" fill="rgba(255,255,255,.4)" stroke="#111" stroke-width="2.5"/><path d="M47.5 52H52.5" stroke="#111" stroke-width="2.5"/><circle cx="40" cy="53" r="2.2" fill="#111"/><circle cx="60" cy="53" r="2.2" fill="#111"/><path d="M38 66Q44 60 50 64Q56 60 62 66Q56 69 50 67Q44 69 38 66Z" fill="#5a3b1f"/></svg>`;
  // カットインに出る人と、色ごとのひとこと(赤 → 金 → 虹 の じゅんに期待大。金は A 以上、虹は S だけ)
  const CUT_WHO = {
    coach: { name: "監督", svg: COACH, line: { red: "いい動きだ…!", gold: "本物だ!!", rainbow: "日本代表級…!?" } },
    captain: { name: "キャプテン", svg: CAPTAIN, line: { red: "いっしょに勝とう!", gold: "最強の仲間だ!!", rainbow: "世界をとれる…!?" } },
    scout: { name: "スカウト", svg: SCOUTMAN, line: { red: "光るものがある…!", gold: "ほり出し物だ!!", rainbow: "百年に一人…!?" } },
  };
  async function fxCut(c, who) {
    const W = CUT_WHO[who] || CUT_WHO.coach;
    const el = mk("cutin " + c, `<div class="cut-band"><div class="cut-face">${W.svg}</div><div class="cut-say"><small>${W.name}</small><b>${W.line[c]}</b></div></div>`);
    void el.offsetWidth; el.classList.add("go"); SFX.cut(); edge(c);
    const k = RSKN; if (c !== "red") setTimeout(() => { if (k === RSKN) { SFX.lamp(c); shake(c === "rainbow"); } }, 200);   // スキップしたあとには 鳴らさない
    await rwait(1150); el.remove();
  }
  // ステップアップ(札が1枚ずつ増える: 青・緑・赤・金。4枚目のふちが虹なら S)
  const STEP_ICON = ["⚽", "👟", "🔥", "🏆"], STEP_COL = [["#5cc0ff", "#fff"], ["#3ee58e", "#fff"], REDS, GOLDS];
  async function fxSteps(n, rb) {
    const box = mk("stepup", "", $("slot"));
    for (let k = 0; k < n; k++) {
      const card = mk(`st-card s${k + 1}`, `<i>${STEP_ICON[k]}</i><b>${k + 1}</b>`, box);
      SFX.step(k);
      setTimeout(() => { if (!card.isConnected) return; const [x, y] = center(card); burst(x, y, 10 + k * 9, STEP_COL[k], 6 + k * 2); }, 90);   // スキップで 消えていたら 出さない
      if (k === 2) edge("red");
      if (k === 3) { edge("gold"); shake(); }
      await rwait(k === n - 1 ? 330 : 360);
    }
    if (rb && n === 4) {
      box.classList.add("rb"); flash("rainbow"); SFX.glint(); SFX.lamp("rainbow"); edge("rainbow");
      const [x, y] = center(box); burst(x, y, 70, RAINBOW, 15);
      await rwait(520);
    }
    box.classList.add("out"); await rwait(240); box.remove();
  }
  // 群れ(サポーターと選手が画面を一気に横切る・A 以上だけ)
  async function fxCrowd() {
    const row = list => list.map((e, i) => `<i style="animation-delay:-${(i * 37 % 12) / 40}s">${e}</i>`).join("");
    const back = row(Array.from({ length: 18 }, (_, i) => ["📣", "🙌", "🎉", "👏", "🥳"][i % 5]));
    const front = row(Array.from({ length: 14 }, (_, i) => ["🏃", "⚽", "🏃", "🏃", "⚽", "🏃", "🥅"][i % 7]));
    const el = mk("crowd", `<div class="row back">${back}</div><div class="row front">${front}</div>`);
    el.style.top = Math.round(center($("slot"))[1] - 75) + "px";
    void el.offsetWidth; el.classList.add("go"); SFX.crowd(); shake(true); edge("gold");
    await rwait(1250);
    flash("gold"); const [x, y] = center($("slot")); burst(x, y, 70, GOLDS, 16); SFX.lamp("gold");
    await rwait(350); el.remove();
  }
  // もう一丁(リールがいったん低い数字で止まって、回り直す。1回=赤・2回=金・3回=虹。結果は変えない)
  async function fxAgain(i, n, real, spinReel, stopAt) {
    const LOW = [[22, 39], [40, 49], [50, 59]], r = $("reel" + i);
    for (let k = 0; k < n; k++) {
      const [lo, hi] = LOW[Math.max(0, 3 - n + k)];
      stopAt(i, Math.max(12, Math.min(ri(lo, hi), real - ri(6, 12))));
      await rwait(420);
      const c = ["red", "gold", "rainbow"][k], [x, y] = center(r), w = mk("again k" + (k + 1), "もう一丁!");
      w.style.left = x + "px"; w.style.top = y + "px"; setTimeout(() => w.remove(), 800);
      SFX.again(k); burst(x, y, 20 + k * 18, [REDS, GOLDS, RAINBOW][k], 9 + k * 2); edge(c); if (k) shake(k === 2);
      spinReel(i); r.classList.add("kick");
      await rwait(k === n - 1 ? 600 : 480);
    }
  }
  // PK 勝負(リーチで、スカウトした選手が PK をける)。A 以上なら決まる(ときどき いったん止められて、こぼれ球を押しこむ)。
  // B・C はキーパーに止められる。はじまりは赤(どちらになるか わからない)。決まったときだけ 金・虹
  const KEEPER = `<svg viewBox="0 0 60 80" aria-hidden="true"><path d="M19 29L7 11M41 29L53 11" stroke="#ffcc00" stroke-width="8" stroke-linecap="round"/><circle cx="6" cy="9" r="6" fill="#fff" stroke="#9aa" stroke-width="1.5"/><circle cx="54" cy="9" r="6" fill="#fff" stroke="#9aa" stroke-width="1.5"/><path d="M25 52L22 76M35 52L38 76" stroke="#1d2b4f" stroke-width="9" stroke-linecap="round"/><rect x="16" y="24" width="28" height="31" rx="9" fill="#ffcc00"/><circle cx="30" cy="13" r="9" fill="#ffd9b3"/></svg>`;
  const GOAL = `<svg class="pk-goal" viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="pknet" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 0L12 12M12 0L0 12" stroke="rgba(255,255,255,.4)" stroke-width="1"/></pattern></defs><rect x="6" y="6" width="288" height="114" fill="url(#pknet)"/><path d="M6 120V6H294V120" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round"/></svg>`;
  async function fxPK(lv, mode) {
    mode = lv >= 4 ? (mode === "revive" ? "revive" : "goal") : "save";   // うそをつかない: A 以上だけ決まる
    const side = chance(0.5) ? 1 : -1, rb = lv === 5;
    const el = mk("pk", `<div class="pk-dim"></div><div class="pk-field">${GOAL}<div class="pk-keeper">${KEEPER}</div><div class="pk-ball">⚽</div></div>`);
    const f = el.querySelector(".pk-field"), ball = el.querySelector(".pk-ball"), kp = el.querySelector(".pk-keeper");
    void el.offsetWidth; el.classList.add("go"); SFX.whistle(); edge(rb && chance(0.5) ? "rainbow" : "red");   // 虹は S だけ
    await rbig("PK勝負!", "red", 950);
    const fw = f.clientWidth, fh = f.clientHeight, px = v => Math.round(v) + "px", stop = mode !== "goal";   // stop: キーパーが よんで 止める
    ball.style.setProperty("--bx", px(side * fw * (stop ? 0.2 : 0.3))); ball.style.setProperty("--by", px(-fh * (stop ? 0.5 : 0.6)));
    kp.style.setProperty("--kx", px((stop ? side : -side) * fw * 0.2)); kp.style.setProperty("--kr", (stop ? side : -side) * 75 + "deg");
    el.classList.add("kick"); SFX.kick();
    await rwait(380);
    if (stop) {
      // キーパーが はじく(revive のときは前に こぼれる)
      const rv = mode === "revive";
      ball.style.setProperty("--sx", px(side * fw * (rv ? 0.1 : 0.46))); ball.style.setProperty("--sy", px(-fh * (rv ? 0.16 : 0.04)));
      el.classList.add("save"); SFX.save(); shake();
      const [kx, ky] = center(kp); burst(kx, ky, 26, ["#ffffff", "#8ec5ff"], 9);
      await rbig("止められた…!", "blue", 800);   // こぼれ球で決まるときも 同じ文字(ここでは まだ わからない)
      if (!rv) { await rwait(400); el.classList.add("out"); await rwait(260); el.remove(); return; }
      await rbig("こぼれ球!", "red", 650);
      ball.style.setProperty("--b2x", px(-side * fw * 0.28)); ball.style.setProperty("--b2y", px(-fh * 0.6));
      el.classList.add("kick2"); SFX.kick();
      await rwait(320);
    }
    el.classList.add("goal"); const [x, y] = center(ball);
    flash(rb ? "rainbow" : "gold"); edge(rb ? "rainbow" : "gold"); burst(x, y, 90, rb ? RAINBOW : GOLDS, 16); shake(true); SFX.goal();
    await rbig("ゴーーール!!", rb ? "rainbow" : "gold", 1000);
    el.classList.add("out"); await rwait(260); el.remove();
  }
  // ボール落下(大きなボールが スロットに落ちてくる。白・赤・金・虹。赤は C 以上、金は A 以上、虹は S だけ)
  const pent = (cx, cy, r, a0) => Array.from({ length: 5 }, (_, j) => { const a = (a0 + 72 * j) * Math.PI / 180; return (cx + r * Math.cos(a)).toFixed(1) + "," + (cy + r * Math.sin(a)).toFixed(1); }).join(" ");
  let BALLN = 0;   // 図の中の名前(id)が ぶつからないように 番号をつける
  function ballSVG(c) {
    const id = "dball" + (++BALLN), R = Math.PI / 180, dk = c === "gold" ? "#7a5200" : "#1d1d24";
    const fill = c === "red" ? `<radialGradient id="${id}" cx="35%" cy="30%"><stop offset="0" stop-color="#ffc2ca"/><stop offset="1" stop-color="#e0102e"/></radialGradient>`
      : c === "gold" ? `<radialGradient id="${id}" cx="35%" cy="30%"><stop offset="0" stop-color="#fff8cc"/><stop offset=".55" stop-color="#ffcc33"/><stop offset="1" stop-color="#c88a00"/></radialGradient>`
      : c === "rainbow" ? `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${RAINBOW.map((col, i) => `<stop offset="${(i / 6).toFixed(2)}" stop-color="${col}"/>`).join("")}</linearGradient>`
      : `<radialGradient id="${id}" cx="35%" cy="30%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d4dae8"/></radialGradient>`;
    let g = "", s = "";
    for (let k = 0; k < 5; k++) { const a = -54 + 72 * k; g += `<polygon points="${pent(50 + 47 * Math.cos(a * R), 50 + 47 * Math.sin(a * R), 13, a + 180)}"/>`; }
    for (let k = 0; k < 5; k++) { const a = (-90 + 72 * k) * R; s += `M${(50 + 15 * Math.cos(a)).toFixed(1)} ${(50 + 15 * Math.sin(a)).toFixed(1)}L${(50 + 34 * Math.cos(a)).toFixed(1)} ${(50 + 34 * Math.sin(a)).toFixed(1)}`; }
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs>${fill}<clipPath id="${id}c"><circle cx="50" cy="50" r="46"/></clipPath></defs><circle cx="50" cy="50" r="46" fill="url(#${id})"/>` +
      `<g clip-path="url(#${id}c)" fill="${dk}">${g}<polygon points="${pent(50, 50, 15, -90)}"/></g><path d="${s}" stroke="${dk}" stroke-width="2.5"/><circle cx="50" cy="50" r="46" fill="none" stroke="${dk}" stroke-width="3"/></svg>`;
  }
  async function fxDrop(c) {
    const [x, y] = center($("slot")), el = mk("drop " + c, ballSVG(c) + (c === "white" ? "" : `<b>${LAMP_TXT[c]}</b>`));
    el.style.left = x + "px"; el.style.top = y + "px";
    el.animate([
      { transform: `translate(-50%, -50%) translateY(${-Math.round(y + 140)}px)`, easing: "cubic-bezier(.55,0,1,.45)" },
      { transform: "translate(-50%, -50%) scale(1.12, .86)", offset: 0.54, easing: "ease-out" },
      { transform: "translate(-50%, -50%) translateY(-36px)", offset: 0.76, easing: "ease-in" },
      { transform: "translate(-50%, -50%) scale(1.04, .96)", offset: 0.92 },
      { transform: "translate(-50%, -50%)" },
    ], { duration: 760 * (FAST ? 0.15 : 1), fill: "forwards" });
    SFX.fall();
    await rwait(410);   // ドスン
    burst(x, y, { white: 14, red: 28, gold: 50, rainbow: 80 }[c], { white: ["#ffffff", "#cfd8ff"], red: REDS, gold: GOLDS, rainbow: RAINBOW }[c], c === "white" ? 7 : 12);
    if (c !== "white") { edge(c); shake(c === "rainbow"); }
    if (c === "gold" || c === "rainbow") { flash(c); SFX.lamp(c); }
    await rwait(c === "white" ? 650 : 900);
    el.classList.add("out"); await rwait(220); el.remove();
  }
  // ドリブル突破(スロットの上で、ボールを持った選手が 相手を1人ずつ ぬいていく。とられたら そこで おわり。
  // 3人ぬき=赤は C 以上、4人ぬいてゴール=金は A 以上、虹のゴールは S だけ)
  const PLAYER = (c, guard) => `<svg viewBox="0 0 40 60" aria-hidden="true">${guard ? `<path d="M12 25L3 15M28 25L37 15" stroke="${c}" stroke-width="5" stroke-linecap="round"/>` : `<path d="M12 25L5 35M28 25L35 33" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`}` +
    `<path d="M15 42L11 58M25 42L29 58" stroke="#1d2b4f" stroke-width="6" stroke-linecap="round"/><rect x="9" y="19" width="22" height="25" rx="7" fill="${c}"/><circle cx="20" cy="10" r="8" fill="#ffd9b3"/></svg>`;
  const NET = `<svg viewBox="0 0 40 60" aria-hidden="true"><path d="M8 18H34M8 31H34M8 44H34M17 6V56M26 6V56" stroke="rgba(255,255,255,.35)" stroke-width="1.5"/><path d="M34 6H8V56H34" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg>`;
  async function fxDribble(n, rb) {
    const XS = [22, 40, 58, 76];   // 相手のいる所(はばの %)
    const box = mk("drib", `<div class="dr-cnt">ドリブル突破!</div><div class="dr-lane">${XS.map(x => `<div class="dr-df" style="left:${x}%">${PLAYER("#c9354b", true)}</div>`).join("")}` +
      `<div class="dr-goal">${NET}</div><div class="dr-me" style="left:6%">${PLAYER("#2f7bff")}<span class="dr-ball">${ballSVG("white")}</span></div></div>`, $("slot"));
    const me = box.querySelector(".dr-me"), cnt = box.querySelector(".dr-cnt"), dfs = [...box.querySelectorAll(".dr-df")], ball = box.querySelector(".dr-ball");
    SFX.whistle(); await rwait(420);
    for (let k = 0; k < 4; k++) {
      me.style.left = (XS[k] - 9) + "%"; await rwait(230);
      if (k >= n) {   // とられた(ここで おわり)
        dfs[k].classList.add("steal"); ball.classList.add("lost"); me.classList.add("lost"); SFX.steal();
        cnt.textContent = "とられた…!"; cnt.className = "dr-cnt lost";
        await rwait(700); break;
      }
      me.style.left = (XS[k] + 8) + "%"; me.classList.remove("hop"); void me.offsetWidth; me.classList.add("hop"); dfs[k].classList.add("beaten");
      SFX.step(k); cnt.textContent = `${k + 1}人ぬき${"!".repeat(Math.min(k + 1, 3))}`; cnt.className = "dr-cnt c" + (k + 1);
      const [x, y] = center(dfs[k]); burst(x, y, 10 + k * 9, STEP_COL[k], 6 + k * 2);
      if (k === 2) edge("red");
      if (k === 3) { edge("gold"); shake(); }
      await rwait(260);
    }
    if (n >= 4) {   // 4人ぬいて シュート → ゴール(金。S なら虹)
      const gl = box.querySelector(".dr-goal"), [gx, gy] = center(gl), [bx, by] = center(ball);
      ball.style.setProperty("--sx", Math.round(gx - bx) + "px"); ball.style.setProperty("--sy", Math.round(gy - by) + "px");
      ball.classList.add("shot"); SFX.kick(); await rwait(300);
      gl.classList.add("in"); cnt.textContent = "ゴール!!"; cnt.className = "dr-cnt " + (rb ? "rb" : "c4"); SFX.goal();
      if (rb) { box.classList.add("rb"); flash("rainbow"); edge("rainbow"); SFX.lamp("rainbow"); burst(gx, gy, 70, RAINBOW, 15); }
      else burst(gx, gy, 50, GOLDS, 12);
      await rwait(rb ? 780 : 640);
    }
    box.classList.add("out"); await rwait(240); box.remove();
  }
  // リフティング(ボールを 足で ポンポン。回数で 色が かわる: 3回=青・4回=緑・5回=赤は C 以上・6回=金は A 以上・8回=虹は S だけ。4回までは さいごに ポロッ)
  const SHOE = `<svg viewBox="0 0 64 34" aria-hidden="true"><path d="M5 25C5 16 11 9 20 9H31L41 16C50 17 59 20 59 26V29H5Z" fill="#2f7bff" stroke="#0d2a66" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<path d="M5 26.5H59" stroke="#fff" stroke-width="3"/><path d="M24 11L28 17M30 11L34 17" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`;
  const LIFT_COL = n => n >= 8 ? "rainbow" : n >= 6 ? "gold" : n === 5 ? "red" : n === 4 ? "green" : n === 3 ? "blue" : "white";
  const LIFT_P = { white: ["#ffffff", "#cfd8ff"], blue: ["#5cc0ff", "#ffffff"], green: ["#3ee58e", "#ffffff"], red: REDS, gold: GOLDS, rainbow: RAINBOW };
  async function fxLift(n) {
    const box = mk("lift", `<div class="lf-cnt">リフティング!</div><div class="lf-ball">${ballSVG("white")}</div><div class="lf-foot">${SHOE}</div>`, $("slot"));
    const cnt = box.querySelector(".lf-cnt"), ball = box.querySelector(".lf-ball"), foot = box.querySelector(".lf-foot"), F = FAST ? 0.15 : 1;
    // 地面の高さ: ふつうは 枠の下。スマホの たて向きで 枠の下が 画面の下の ボタンに かくれているときは、見えている所の下に(足が かくれないように)
    const br = box.getBoundingClientRect(), ab = $("act-bar").getBoundingClientRect(), bt = ab.height > 0 && ab.top > br.top ? ab.top : innerHeight;
    const gy = Math.round(Math.max(120, Math.min(br.height, Math.min(innerHeight, bt) - br.top - 4) - 11));
    box.style.setProperty("--gy", gy + "px");
    const H = Math.round(Math.min(130, Math.max(40, gy - 115)));   // はねる高さ(上の 回数の文字に かからないように)
    SFX.whistle(); await rwait(380);
    for (let k = 1; k <= n && !RSKIP; k++) {
      const c = LIFT_COL(k);
      foot.animate([{ transform: "rotate(0)" }, { transform: "rotate(-18deg)", offset: 0.3 }, { transform: "rotate(0)" }], { duration: 260 * F });
      ball.animate([{ transform: "translateY(0)", easing: "cubic-bezier(.2,.8,.4,1)" }, { transform: `translateY(-${H}px) rotate(180deg)`, offset: 0.5, easing: "cubic-bezier(.6,0,.8,.2)" },
        { transform: "translateY(0) rotate(360deg)" }], { duration: 300 * F });
      SFX.pon(k);
      cnt.textContent = `${k}回${"!".repeat(Math.min(k, 3))}`; cnt.className = "lf-cnt c-" + c; void cnt.offsetWidth; cnt.classList.add("pop");
      if (k >= 3) { const [x, y] = center(ball); burst(x, y, 6 + k * 4, LIFT_P[c], 5 + k); }
      if (c === "red" && k === 5) edge("red");
      if (c === "gold" && k === 6) { edge("gold"); shake(); }
      if (c === "rainbow") { box.classList.add("rb"); flash("rainbow"); edge("rainbow"); SFX.lamp("rainbow"); }
      await rwait(300);
    }
    if (!RSKIP) {
      if (n <= 4) { ball.classList.add("fall"); cnt.textContent = "ポロッ…"; cnt.className = "lf-cnt lost pop"; SFX.steal(); await rwait(650); }
      else {
        const c = LIFT_COL(n); cnt.textContent = n >= 8 ? "神リフティング!!" : n >= 6 ? "すごい!!" : "ナイス!"; cnt.className = "lf-cnt pop c-" + c;
        ball.animate([{ transform: "translateY(0)" }, { transform: `translateY(-${H + 30}px) scale(1.2)` }], { duration: 320 * F, fill: "forwards", easing: "ease-out" });
        SFX.good(); const [x, y] = center(box); burst(x, y, c === "rainbow" ? 70 : c === "gold" ? 45 : 25, LIFT_P[c], 10);
        await rwait(620);
      }
    }
    box.classList.add("out"); await rwait(240); box.remove();
  }
  // ドパボールの おうえん(ランプの ドパボールが とび出して、リールの上を ぴょんぴょん。色なし: 期待度とは 関係ない にぎやかし)
  const OUEN = ["がんばれー!", "いけいけー!", "強い選手 こーい!", "ドパーッと いこう!", "まわれ まわれー!"];
  async function fxOuen() {
    const slot = $("slot"), lb = $("lp-ball"), sr = slot.getBoundingClientRect(), br = lb.getBoundingClientRect(), rr = slot.querySelector(".reels").getBoundingClientRect(), F = FAST ? 0.15 : 1;
    const el = mk("ouen", `<div class="ou-ball">${dopaBall("cheer", "ou")}</div><div class="ou-say">${pick(OUEN)}</div>`, slot), W = el.offsetWidth || 52;
    const x0 = br.left - sr.left + br.width / 2 - W / 2, y0 = br.top - sr.top + br.height / 2 - W / 2, yR = rr.top - sr.top + rr.height * 0.3 - W / 2;
    const pts = [[x0, y0], ...[0.25, 0.5, 0.75].map(f => [rr.left - sr.left + rr.width * f - W / 2, yR]), [x0, y0]];
    el.style.transform = `translate(${x0}px, ${y0}px)`; lb.classList.add("away"); SFX.glint();
    for (let i = 1; i < pts.length && !RSKIP; i++) {   // 弧を えがいて ぴょん
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], mx = (ax + bx) / 2, my = Math.min(ay, by) - 46;
      el.animate([{ transform: `translate(${ax}px, ${ay}px)`, easing: "ease-out" }, { transform: `translate(${mx}px, ${my}px)`, easing: "ease-in" }, { transform: `translate(${bx}px, ${by}px)` }],
        { duration: 320 * F, fill: "forwards" });
      SFX.pon(i + 1); await rwait(i === pts.length - 1 ? 340 : 360);
    }
    el.remove(); lb.classList.remove("away"); if (!RSKIP) boing(lb);
  }
  // 実況テロップ(リールが回っている間に、スロットの上に 実況のひとこと。白・緑・赤・金・虹。赤は C 以上、金は A 以上、虹は S だけ。待たない)
  const TELOP = {
    white: ["さあ、スカウト開始です!", "どんな選手が来るのか…?"],
    green: ["おっと、これは…?", "いい動きをしていますね!"],
    red: ["スタジアムがざわついている!", "これは期待できそうだ!"],
    gold: ["とんでもない選手の予感!!", "観客が立ち上がった!!"],
    rainbow: ["伝説のはじまりだーっ!!", "世界がおどろく選手か!?"],
  };
  function fxTelop(c) {
    const el = mk("telop " + c, `<i>実況</i><span>${pick(TELOP[c])}</span>`, $("slot"));
    SFX.telop(c);
    if (c === "gold" || c === "rainbow") { edge(c); const [x, y] = center(el); burst(x, y, c === "rainbow" ? 40 : 24, c === "rainbow" ? RAINBOW : GOLDS, 8); }
    setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 320); }, 2400 * (FAST ? 0.15 : 1));
  }
  // シュートボタン(勝負のないリーチで、さいごのリールの上に「シュート!」ボタン。タップで止まる。4秒たつと自動で止まる。
  // 白・赤・金・虹。赤は C 以上、金は A 以上、虹は S だけ)
  async function fxPush(c, reel) {
    const [rx, y] = center(reel), x = Math.min(Math.max(rx, 64), innerWidth - 64);
    const el = mk("push " + c, `<button type="button" class="push-btn">シュート!</button><small>タップ!</small>`);
    el.style.left = x + "px"; el.style.top = y + "px";
    SFX.lamp(c === "white" ? "green" : c);
    if (c !== "white") edge(c);
    if (c === "gold" || c === "rainbow") shake(c === "rainbow");
    const btn = el.querySelector("button");
    await new Promise(res => {
      let done = false; const go = () => { if (!done) { done = true; res(); } };
      btn.addEventListener("pointerdown", go); btn.addEventListener("click", go);
      setTimeout(go, 4000 * (FAST ? 0.15 : 1));
      if (rskipP) rskipP.then(go);   // スキップしたら すぐ
    });
    el.classList.add("hit"); SFX.kick();
    burst(x, y, { white: 14, red: 26, gold: 50, rainbow: 80 }[c], { white: ["#ffffff", "#cfd8ff"], red: REDS, gold: GOLDS, rainbow: RAINBOW }[c], c === "white" ? 7 : 12);
    await rwait(240); el.remove();
  }
  // フリーキック勝負(PK勝負の なかま。かべの上を まがって ゴールへ)。A 以上なら決まる(ときどき バーに当たってから、こぼれ球を押しこむ)。
  // B・C はバーに当たる。はじまりは赤。「バーに当たった…!」の文字は どちらも同じ(こぼれ球が来るまで わからない)
  async function fxFK(lv, mode) {
    mode = lv >= 4 ? (mode === "revive" ? "revive" : "goal") : "save";   // うそをつかない: A 以上だけ決まる
    const side = chance(0.5) ? 1 : -1, rb = lv === 5;
    const el = mk("pk fk", `<div class="pk-dim"></div><div class="pk-field">${GOAL}<div class="pk-keeper">${KEEPER}</div><div class="fk-wall">${PLAYER("#c9354b").repeat(4)}</div><div class="pk-ball">⚽</div></div>`);
    const f = el.querySelector(".pk-field"), ball = el.querySelector(".pk-ball"), kp = el.querySelector(".pk-keeper");
    ball.style.left = (50 - side * 16) + "%";
    void el.offsetWidth; el.classList.add("go"); SFX.whistle(); edge(rb && chance(0.5) ? "rainbow" : "red");   // 虹は S だけ
    await rbig("フリーキック!", "red narrow", 950);
    const fw = f.clientWidth, fh = f.clientHeight, D = ms => ms * (FAST ? 0.15 : 1);
    // ボールの動きは けった所からの ずれ(はば・高さの何倍か)。PK の CSS の動きとは べつに、ここで動かす
    const T = (dx, dy, s, r) => `translate(-50%, -50%) translate(${Math.round(dx * fw)}px, ${Math.round(dy * fh)}px) scale(${s}) rotate(${r}deg)`;
    let cur = T(0, 0, 1, 0);
    const move = (to, ms, ease) => ball.animate([{ transform: cur }, { transform: cur = to }], { duration: D(ms), easing: ease || "ease-out", fill: "forwards" });
    const goal = mode === "goal", ex = side * (goal ? 0.44 : 0.38), ey = goal ? -0.6 : -0.7;   // 決まる: ゴールのすみ / 止まる: バー
    kp.style.setProperty("--kx", Math.round((goal ? -side : side) * fw * (goal ? 0.18 : 0.08)) + "px"); kp.style.setProperty("--kr", (goal ? -side : side) * (goal ? 70 : 35) + "deg");
    el.classList.add("dive"); SFX.kick();
    ball.animate([{ transform: cur }, { transform: T(-side * 0.06, -0.42, 0.72, 400), offset: 0.5 }, { transform: cur = T(ex, ey, 0.48, 800) }],
      { duration: D(560), easing: "cubic-bezier(.3,.6,.4,1)", fill: "forwards" });
    await rwait(560);
    if (!goal) {
      const rv = mode === "revive";
      el.classList.add("bar"); SFX.bar(); shake();
      move(rv ? T(ex - side * 0.1, -0.36, 0.56, 1100) : T(ex + side * 0.12, -0.92, 0.3, 1200), 420);
      await rbig("バーに<br>当たった…!", "blue", 800);   // こぼれ球で決まるときも 同じ文字(ここでは まだ わからない)
      if (!rv) { await rwait(400); el.classList.add("out"); await rwait(260); el.remove(); return; }
      await rbig("こぼれ球!", "red", 650);
      move(T(-side * 0.06, -0.6, 0.44, 1500), 300, "cubic-bezier(.15,.7,.3,1)"); SFX.kick();
      await rwait(320);
    }
    el.classList.add("goal"); const [x, y] = center(ball);
    flash(rb ? "rainbow" : "gold"); edge(rb ? "rainbow" : "gold"); burst(x, y, 90, rb ? RAINBOW : GOLDS, 16); shake(true); SFX.goal();
    await rbig("ゴーーール!!", rb ? "rainbow" : "gold", 1000);
    el.classList.add("out"); await rwait(260); el.remove();
  }
  // けっかのカード: 裏向きで出て、段に応じて溜めてからめくる(B=赤・A=金・S=虹まで光る)。タップで早送り
  async function fxUnveil(gl) {
    const el = $("slot-result"), t = { S: 3, A: 2, B: 1 }[gl] || 0;
    el.className = "slot-result on"; el.innerHTML = `<div class="sr-back">?</div>`;
    const back = el.firstChild; let skip = false;
    back.addEventListener("pointerdown", () => { skip = true; });
    const tw = async ms => { const end = Date.now() + ms * (FAST ? 0.15 : 1); while (!skip && !RSKIP && Date.now() < end) await new Promise(r => setTimeout(r, 25)); };
    await tw(300);
    for (let k = 1; k <= t && !skip && !RSKIP; k++) {
      back.className = "sr-back t" + k; SFX.step(k); if (k >= 2) shake(k === 3);
      const [x, y] = center(back); burst(x, y, 12 + k * 14, [REDS, GOLDS, RAINBOW][k - 1], 6 + k * 2);
      await tw(k === t ? 560 : 440);
    }
    back.classList.add("flip"); await rwait(150);
  }

  /* ---------- 予告ランプ(マスコット「ドパボール」と 光るカプセル) ---------- */
  // ドパボール(サッカーボールの顔)。m: sleep ねむい / look きょろきょろ / meh う〜ん / smile にこ / wow えっ!? / star きらきら / crown 王かん / prem レジェンド / sad しょんぼり / cheer やったー
  const starPts = (cx, cy, r) => Array.from({ length: 10 }, (_, j) => { const a = (-90 + 36 * j) * Math.PI / 180, q = j % 2 ? r * 0.45 : r; return (cx + q * Math.cos(a)).toFixed(1) + "," + (cy + q * Math.sin(a)).toFixed(1); }).join(" ");
  function dopaBall(m, pre = "lp") {   // pre: 図の中の名前(id)の頭(おうえんで 2つ目を出すとき ぶつからないように)
    const dk = "#1d1d24", gold = m === "star" || m === "prem", pc = gold ? "#7a5200" : dk;
    const fill = gold ? '<stop offset="0" stop-color="#fff8cc"/><stop offset=".6" stop-color="#ffcc33"/><stop offset="1" stop-color="#c88a00"/>'
      : '<stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfd6e6"/>';
    const eye = (x, dy) => `<ellipse cx="${x}" cy="54" rx="8" ry="10" fill="#fff" stroke="${dk}" stroke-width="2"/><g class="pp"><circle cx="${x + 1}" cy="${56 + dy}" r="4.6" fill="${dk}"/><circle cx="${x + 2.6}" cy="${53.6 + dy}" r="1.5" fill="#fff"/></g>`;
    const E = {
      open: eye(36, 0) + eye(64, 0),
      down: eye(36, 3) + eye(64, 3) + `<path d="M27 43L43 39M73 43L57 39" stroke="${dk}" stroke-width="3" stroke-linecap="round"/>`,
      closed: `<path d="M28 55Q36 61 44 55M56 55Q64 61 72 55" fill="none" stroke="${dk}" stroke-width="3" stroke-linecap="round"/>`,
      happy: `<path d="M28 58Q36 47 44 58M56 58Q64 47 72 58" fill="none" stroke="${dk}" stroke-width="3.4" stroke-linecap="round"/>`,
      flat: `<path d="M28 51H44M56 51H72" stroke="${dk}" stroke-width="3" stroke-linecap="round"/><circle cx="36" cy="56" r="3.4" fill="${dk}"/><circle cx="64" cy="56" r="3.4" fill="${dk}"/>`,
      wow: `<ellipse cx="36" cy="53" rx="9" ry="11" fill="#fff" stroke="${dk}" stroke-width="2"/><ellipse cx="64" cy="53" rx="9" ry="11" fill="#fff" stroke="${dk}" stroke-width="2"/><circle cx="36" cy="53" r="3" fill="${dk}"/><circle cx="64" cy="53" r="3" fill="${dk}"/>`,
      star: `<polygon points="${starPts(36, 54, 11)}" fill="#ffd23c" stroke="${pc}" stroke-width="2" stroke-linejoin="round"/><polygon points="${starPts(64, 54, 11)}" fill="#ffd23c" stroke="${pc}" stroke-width="2" stroke-linejoin="round"/>`,
    };
    const M = {
      o: `<circle cx="50" cy="71" r="3.2" fill="${dk}"/>`,
      flat: `<path d="M43 72H57" stroke="${dk}" stroke-width="3" stroke-linecap="round"/>`,
      smile: `<path d="M39 67Q50 78 61 67" fill="none" stroke="${dk}" stroke-width="3" stroke-linecap="round"/>`,
      grin: `<path d="M36 65Q50 87 64 65Z" fill="#7a1020" stroke="${dk}" stroke-width="2.5" stroke-linejoin="round"/><path d="M43 75Q50 81 57 75Q50 72 43 75Z" fill="#ff7a8a"/>`,
      frown: `<path d="M41 75Q50 67 59 75" fill="none" stroke="${dk}" stroke-width="3" stroke-linecap="round"/>`,
      wow: `<ellipse cx="50" cy="73" rx="5.5" ry="7" fill="#7a1020" stroke="${dk}" stroke-width="2"/>`,
    };
    const X = {
      blush: '<ellipse cx="24" cy="66" rx="6" ry="3.6" fill="#ff8aa0" opacity=".75"/><ellipse cx="76" cy="66" rx="6" ry="3.6" fill="#ff8aa0" opacity=".75"/>',
      sweat: '<path d="M86 22Q93 33 88 39Q81 41 80 34Q81 29 86 22Z" fill="#6ec8ff" stroke="#2a6fb0" stroke-width="1.5"/>',
      crown: '<path d="M30 12L35 -6L43 6L50 -10L57 6L65 -6L70 12Z" fill="#ffd23c" stroke="#a86a00" stroke-width="2.2" stroke-linejoin="round"/><circle cx="50" cy="3" r="3.2" fill="#ff4d6d"/><circle cx="38" cy="6" r="2.4" fill="#4dc3ff"/><circle cx="62" cy="6" r="2.4" fill="#4dff88"/>',
      ring: `<circle cx="50" cy="50" r="50" fill="none" stroke="url(#${pre}r)" stroke-width="4"/>`,
      spark: `<polygon points="${starPts(8, 14, 6)}" fill="#fff6b0"/><polygon points="${starPts(95, 80, 5)}" fill="#fff6b0"/><polygon points="${starPts(94, 6, 4)}" fill="#ffffff"/>`,
    };
    const F = { sleep: ["closed", "o", ""], look: ["open", "o", ""], meh: ["flat", "flat", "sweat"], smile: ["open", "smile", "blush"], wow: ["wow", "wow", ""],
      star: ["star", "grin", "blush spark"], crown: ["star", "grin", "blush ring crown spark"], prem: ["star", "grin", "blush ring crown spark"],
      sad: ["down", "frown", "sweat"], cheer: ["happy", "grin", "blush"] }[m] || ["open", "smile", ""];
    return `<svg viewBox="-2 -2 104 104" aria-hidden="true"><defs><radialGradient id="${pre}g" cx="35%" cy="28%">${fill}</radialGradient>` +
      `<linearGradient id="${pre}r" x1="0" y1="0" x2="1" y2="1">${RAINBOW.map((c, i) => `<stop offset="${(i / 6).toFixed(2)}" stop-color="${c}"/>`).join("")}</linearGradient>` +
      `<clipPath id="${pre}c"><circle cx="50" cy="50" r="46"/></clipPath></defs><circle cx="50" cy="50" r="46" fill="url(#${pre}g)"/>` +
      `<g clip-path="url(#${pre}c)" fill="${pc}"><polygon points="${pent(50, 15, 11, -90)}"/><polygon points="${pent(5, 40, 11, -90)}"/><polygon points="${pent(95, 40, 11, -90)}"/></g>` +
      `<circle cx="50" cy="50" r="46" fill="none" stroke="${pc}" stroke-width="3"/>` + E[F[0]] + M[F[1]] + F[2].split(" ").filter(Boolean).map(k => X[k]).join("") + "</svg>";
  }
  const MOOD = { blue: "meh", green: "smile", red: "wow", gold: "star", rainbow: "crown" };   // 色ごとの ドパボールの顔
  const LCOL = { blue: ["#3d7cf0", "#cfe0ff"], green: ["#3ccf6a", "#d6ffe2"], red: REDS, gold: GOLDS, rainbow: RAINBOW };
  const HOLD = { blue: 380, green: 600, red: 850, gold: 950, rainbow: 1000 };   // さいごの色を 見せておく時間(ms)
  const boing = el => { el.classList.remove("boing"); void el.offsetWidth; el.classList.add("boing"); };
  let LGEN = 0;   // ランプを かきかえた回数(タップの ひとことを もどすときに、そのあと かわっていないか見る)
  // ランプの見た目。st: "idle"(まつ) / "charge"(ためる) / 色。mood: ドパボールの顔
  function lampSet(st, txt, mood) {
    LGEN++;
    $("slot-lamp").className = "slot-lamp " + st;
    $("slot-lamp-txt").textContent = txt || "";
    if (mood) lampMood(mood);
  }
  function lampMood(m) {
    const b = $("lp-ball"); if (!b) return;
    if (b.dataset.m !== m) { b.dataset.m = m; b.innerHTML = dopaBall(m); }
    boing(b);
  }
  // カプセルの動きを 1回だけ(pop: ポン / wipe: 左から ぬられる / typing: 字が 左から出る / shk: ぶるぶる / tease: ふくらんで しぼむ)
  function capFx(cls) { const c = $("lp-cap"); c.classList.remove("pop", "wipe", "typing", "shk", "tease"); void c.offsetWidth; if (cls) c.classList.add(...cls.split(" ")); }
  function lampIdle() { lampSet("idle", RL.idle || (RL.idle = pick(LAMP_IDLE)), "sleep"); }   // まつ間: ドパボールは ねむっている
  function upBadge(txt) { const b = mk("lp-upb", txt, $("slot-lamp")); setTimeout(() => b.remove(), 950); }
  // 色が出た瞬間の 光・ゆれ・粒(光は 画面のふちが うすく光るだけ)
  function lampBang(c) {
    if (c === "rainbow") { flash("rainbow"); confetti(40, true); shake(true); }
    else if (c === "gold") { flash("gold"); shake(); }
    if (c !== "blue" && c !== "green") edge(c);
    const [x, y] = center($("lp-cap")); burst(x, y, { blue: 8, green: 12, red: 18, gold: 30, rainbow: 44 }[c], LCOL[c], c === "rainbow" ? 11 : 8);
  }
  // 色を出す。sty: pop=パッ / type=左から ぬられて 字が出る / signal=信号(ピッ・ピッ・ポーン) / crack=カプセルが ぶるぶる → パカッ
  async function lampReveal(sty, c, say) {
    const cap = $("lp-cap");
    if (sty === "signal") {
      const sg = mk("lp-sig", "<i></i><i></i><i></i>", cap), ls = sg.querySelectorAll("i");
      for (let k = 0; k < 3 && !RSKIP; k++) { ls[k].className = k < 2 ? "on" : "c-" + c; SFX.beep(k === 2); await rwait(k < 2 ? 240 : 300); }
      sg.remove();
    } else if (sty === "crack") {
      const eg = mk("lp-egg", "<i></i><i></i><b>?</b>", cap);
      SFX.tick(); await rwait(160); SFX.tick(); await rwait(300);
      eg.classList.add("open"); SFX.crack(); setTimeout(() => eg.remove(), 380);
    }
    if (RSKIP) return;
    lampSet(c, say, MOOD[c]); capFx(sty === "type" ? "wipe typing" : "pop"); SFX.lamp(c); lampBang(c);
  }
  // 「ランプを なんども タップ!」: タップで ゲージが たまる(さわらなくても 1.25秒たつと 自動で たまっていく)。
  // 来る選手は まわす前に 決まっているので、タップは 見せ方だけ(たまったら つぎへ)
  let TAP = null;
  async function lampTap() {
    const el = $("slot-lamp"), g = mk("lp-gauge", "", $("lp-cap")), F = FAST ? 0.15 : 1; let n = 0, full;
    el.classList.add("tap"); $("slot-lamp-txt").textContent = "ランプを なんども タップ!"; lampMood("wow");
    const done = new Promise(r => { full = r; });
    TAP = () => { if (n >= 7) return; n++; g.style.width = Math.round(n * 100 / 7) + "%"; SFX.tapT(n); boing($("lp-ball")); if (n >= 7) full(); };
    let auto = setTimeout(function go() { if (TAP && n < 7) { TAP(); auto = setTimeout(go, 170 * F); } }, 1250 * F);
    await Promise.race(rskipP ? [done, rskipP] : [done]);
    TAP = null; clearTimeout(auto);
    if (!RSKIP) { $("slot-lamp-txt").textContent = "MAX!"; SFX.glint(); await rwait(300); }
    g.remove(); el.classList.remove("tap");
  }
  // 予告ランプ: ためる → 光る(出し方 4つ) → ときどき「なんども タップ!」 → ランクアップ / ざんねん → (虹の一部は)プレミア。
  // 色の約束: さいごの色は LAMP どおり(金は A 以上・虹は S だけ)。とちゅうで見せる色は さいごの色より下だけ。スキップしたら すぐ さいごの色
  async function lampShow(L) {
    const path = L.path, fin = L.fin, drama = path.length > 1 || L.tease;
    lampSet("charge" + (L.long ? " long" : ""), L.long ? "ドキドキ ドキドキ…" : "ドキドキ…", "look");
    SFX.charge(L.long ? 1.05 : 0.45);
    await rwait(L.long ? 1150 : 480);
    if (!RSKIP) await lampReveal(L.sty, path[0], L.says[0]);
    if (!RSKIP) await rwait(drama ? 450 : HOLD[fin]);
    if (drama && L.tap && !RSKIP) await lampTap();
    for (let i = 1; i < path.length && !RSKIP; i++) {   // ランクアップ: ぶるぶる → 色が上がる
      lampMood("wow"); capFx("shk"); SFX.tick(); await rwait(400);
      if (RSKIP) break;
      lampSet(path[i], L.says[i], MOOD[path[i]]); capFx("pop"); SFX.up(i); SFX.lamp(path[i]); lampBang(path[i]);
      upBadge(i === 1 ? "ランクアップ!" : "さらに アップ!!");
      await rwait(i < path.length - 1 ? 560 : HOLD[path[i]]);
    }
    if (L.tease && !RSKIP) {   // 上がりそうで 上がらない
      lampMood("wow"); capFx("tease"); $("slot-lamp-txt").textContent = "…!?"; SFX.tease();
      await rwait(950);
      if (!RSKIP) { $("slot-lamp-txt").textContent = "ざんねん… でも まだまだ!"; lampMood("meh"); await rwait(450); }
    }
    if (L.prem && fin === "rainbow" && !RSKIP) {   // プレミア(虹 = S のときだけ)
      lampSet("rainbow prem", "レジェンド 確定!!", "prem"); capFx("pop"); SFX.fanfare(); confetti(60, true); lampBang("rainbow");
      await rwait(1000);
    }
    if (RSKIP) {   // スキップしたら さいごの色に そろえる(音・光は 出さない)
      if (L.prem && fin === "rainbow") lampSet("rainbow prem", "レジェンド 確定!!", "prem");
      else lampSet(fin, L.tease ? "ざんねん… でも まだまだ!" : L.says[L.says.length - 1], L.tease ? "meh" : MOOD[fin]);
    }
  }
  // けっかが出たら ドパボールが 反応する(ランプの色は そのまま)。d: いまの選手との 総合の差(+ なら 入れかわる)。et: 演出の強さ(fxTier)。
  // 入れかわったら お祝い(S は 王かん)、そのままでも 前向きな ひとこと(にこにこ)
  function lampRes(gr, d, et) {
    LGEN++; RL.idle = null;   // つぎに まつときは べつの ひとこと
    const R = LAMP_RES, hi = gr === "S" || gr === "A", big = d > 0 && et >= 5;   // ランクが2つ以上 上(A と同じ演出)なら 大当たり
    const list = d > 0 ? (hi ? R[gr] : big ? R.big : R[gr] || R.up) : d === 0 ? R.same : hi ? R.keepHi : R.keep;
    $("slot-lamp").classList.remove("charge", "long", "tap", "idle");
    $("slot-lamp-txt").textContent = pick(list).replace("{d}", d);
    lampMood(d > 0 ? (gr === "S" ? "crown" : gr === "A" || big ? "star" : "cheer") : "smile"); capFx("pop");
  }
  // まわしていない間に ドパボール(ランプ)を タップすると ひとこと(1.4秒で もとにもどる)
  let POKE = 0, POKEK = null;
  function lampPoke() {
    if (!RL || RL.busy) return;
    const t = $("slot-lamp-txt"), b = $("lp-ball"), k = ++POKE;
    if (!POKEK || POKEK.gen !== LGEN) POKEK = { html: t.innerHTML, m: b.dataset.m, gen: LGEN };
    lampMood(/sad|meh/.test(POKEK.m) ? "smile" : "cheer"); t.textContent = pick(LAMP_POKE); SFX.tapT(4);
    setTimeout(() => { if (k !== POKE) return; const o = POKEK; POKEK = null; if (o && o.gen === LGEN && RL && !RL.busy) { t.innerHTML = o.html; lampMood(o.m); } }, 1400);
  }

  // まわしている間に もう一度 ボタンを押したら: のこりの見せ方を とばして(鳴っている音・光・ゆれ・紙ふぶきも止める)、すぐ けっかを出す。
  // 来る選手は まわす前に決まっているので、スキップしても けっかは かわらない
  function skipSpin() {
    if (!RL || !RL.busy || RSKIP || !rskipGo) return;
    if (performance.now() - RL.t0 < 350) return;   // 「まわす！」の 2度おし(ダブルタップ)では とばさない
    RSKIP = true; RSKN++; rskipGo();
    cutSound(); hideBig(); fxClear(); edge(""); parts = [];
    $("flash").className = "flash"; $("app").classList.remove("shake", "shake-l");
  }
  // ルーレットの見せ方で出した部品を ぜんぶ消す
  function fxClear() {
    document.querySelectorAll("body > .cutin, body > .crowd, body > .again, body > .pk, body > .blackout, body > .drop, body > .push, #slot > .stepup, #slot > .drib, #slot > .telop, #slot > .lift, #slot > .ouen, #slot-lamp .lp-upb, #slot-lamp .lp-sig, #slot-lamp .lp-egg, #slot-lamp .lp-gauge").forEach(e => e.remove());
    const lb = $("lp-ball"); if (lb) lb.classList.remove("away");   // おうえんで とび出していた ドパボールを もどす
  }

  async function spin() {
    if (RL.busy) return skipSpin();   // まわしている間に もう一度 押した → のこりの見せ方を とばして すぐ けっか
    if (!RL.sel || performance.now() - RL.end < 400) return;   // けっかが出た すぐあとの 2度おしでは、つぎを まわさない
    preRoll();   // まだ決まっていなければ(前の版のセーブなど)ここで決める
    const R = S.run, tk = R.tickets[R.tIdx], role = POS.find(p => p.id === RL.sel).role, [bx, by] = center($("btn-spin"));
    RL.last = null; roulRender();   // リールを新しいポジション用にもどす
    RL.busy = true; RL.t0 = performance.now(); RSKIP = false; rskipP = new Promise(r => { rskipGo = r; });
    roulRender(); ac();   // ボタンは「スキップして けっかを見る」に かわる
    const p = rollPlayer(role, tk.set, tk.tier), cur = R.players[RL.sel], gain = p.ov - cur.ov, P = fxPlan(p, cur);   // いまの選手より ランクが上なら 演出も強く。gain: 総合の差
    if (tk.btn) { fxPress(tk.btn, bx, by); await rwait(500); }
    const reels = REELS.map(i => $("reel" + i)), timers = [], on = REELS.map(() => false);
    const spinReel = i => {
      const r = reels[i]; clearInterval(timers[i]); on[i] = true; r.className = "reel spinning"; r.style.removeProperty("--g");
      timers[i] = setInterval(() => { r.querySelector(".reel-num").textContent = ri(10, 99); if (on.indexOf(true) === i) SFX.tick(); }, 55);
    };
    const stopAt = (i, v, quiet) => { clearInterval(timers[i]); on[i] = false; const r = reels[i], g = gradeOf(v); r.className = "reel stopped"; r.style.setProperty("--g", g[2]); r.querySelector(".reel-num").textContent = v; if (!quiet) SFX.stop(v >= 80); };
    const stopReel = (i, quiet) => {   // ほんとうの数字で止める。80 以上はその能力のランクの色の粒(金・虹は使わない: 金・虹は総合の約束だけに使う)
      const v = p.abil[i]; stopAt(i, v, quiet);
      if (v >= 80) { const [x, y] = center(reels[i]); burst(x, y, v >= 90 ? 40 : 22, [gradeOf(v)[2], "#ffffff"], v >= 90 ? 12 : 9); }
    };
    if (P.freeze) {
      // フリーズ: 回り始めたリールが止まり、画面がまっ暗・無音に → 大爆発で5つ同時に止まる(S だけ)
      lampSet("charge long", "ドキドキ ドキドキ…", "look");
      reels.forEach((r, i) => spinReel(i));
      await rwait(650);
      SFX.off(); reels.forEach((r, i) => { clearInterval(timers[i]); on[i] = false; });
      const b = mk("blackout"); void b.offsetWidth; b.classList.add("on");
      await rwait(1700);
      b.classList.remove("on"); flash("rainbow"); SFX.boom(); shake(true); edge("rainbow"); confetti(140, true);   // まっ暗から ふわっと もどす
      setTimeout(() => b.remove(), 400);
      lampSet("rainbow", "覚醒!!", "crown"); capFx("pop");
      REELS.forEach(i => stopReel(i, true)); SFX.jackpot();
      await rbig("覚醒!!<br><small>5つ同時ストップ!</small>", "rainbow", 1500);
    } else {
      // 1) 予告ランプ(ためる → 光る → ときどき「なんども タップ!」・ランクアップ・ざんねん)
      await lampShow(P.lamp);
      // 2) 予告の見せ方(カットイン・ステップアップ・群れ・ボール落下・ドリブル突破 のどれか1つ)。スキップしたら 出さない
      if (RSKIP) { /* とばす */ }
      else if (P.cut) await fxCut(P.cut, P.who);
      else if (P.step) await fxSteps(P.step, P.rb);
      else if (P.crowd) await fxCrowd();
      else if (P.drop) await fxDrop(P.drop);
      else if (P.drib) await fxDribble(P.drib, P.drb);
      else if (P.lift) await fxLift(P.lift);
      else if (P.ouen) await fxOuen();
      // 3) リール(実況のテロップは、回っている間に出る)
      reels.forEach((r, i) => spinReel(i));
      if (P.telop && !RSKIP) fxTelop(P.telop);
      await rwait(800); stopReel(0);
      for (let i = 1; i < LAST; i++) { await rwait(330); stopReel(i); }
      // 能力はばらばらなので、さいご以外の4つの平均で決める(勝負・シュートボタンのときは かならずリーチ)
      const reach = P.pk || P.push || avg4(p) >= 76;
      if (reach) {
        reels[LAST].classList.add("reach"); SFX.reach(); rbig("リーチ!!", "red", 900);
        if (P.pk) { await rwait(950); if (!RSKIP) await (P.fk ? fxFK : fxPK)(P.lv, P.pkMode); }
        else if (P.push) { await rwait(950); if (!RSKIP) await fxPush(P.push, reels[LAST]); }
        else await rwait(1700);
      } else await rwait(600);
      if (P.again && !RSKIP) await fxAgain(LAST, P.again, p.abil[LAST], spinReel, stopAt);
      stopReel(LAST); reels[LAST].classList.remove("reach");
      await rwait(350);
    }
    // 4) けっか: カードを溜めてめくる。スキップしたときは めくらずに すぐ出す(けっかの音と紙ふぶきは 出す)
    const g = gradeOf(p.ov), res = $("slot-result"), eg = "FEDCBAS"[P.et];   // eg: お祝いの強さ(ランクが2つ以上 上なら A と同じ お祝い。カードの字は 本当のランク)
    if (!RSKIP) await fxUnveil(eg);
    const quick = RSKIP; if (quick) { fxClear(); RSKIP = false; }   // ここからの音は 鳴らす
    res.innerHTML = `<div class="sr-grade" style="--g:${g[2]}">${g[1]}</div><div class="sr-ov">総合 <b>${p.ov}</b></div><div class="sr-name">${esc(p.name)}</div>`;
    res.className = "slot-result"; void res.offsetWidth; res.className = "slot-result on g" + g[1];
    lampRes(g[1], gain, P.et);   // ドパボールが けっかに 反応(入れかわるかで ひとことが かわる)
    if (eg === "S") { confetti(160, true); SFX.jackpot(); if (!quick) { flash("rainbow"); await rbig("ドパーーン!!", "rainbow", 1500); } }
    else if (eg === "A") { confetti(80, false); SFX.jackpot(); if (!quick) { flash("gold"); await rbig("激アツ!!", "gold", 1200); } }
    else if (eg === "B") { SFX.good(); if (!quick) { flash("red"); await rbig("ナイス!", "red", 800); } }
    else SFX.stop(false);
    edge("");
    // 5) 自動で決める: 強ければ入れかえ、同じか弱ければそのまま
    const pos = RL.sel, old = R.players[pos], better = p.ov > old.ov;
    $("cmp-old").innerHTML = pmini(old, "いまの選手"); $("cmp-new").innerHTML = pmini(p, "新しい選手");
    $("cmp-new").classList.toggle("better", better); $("cmp-old").classList.toggle("better", !better);
    $("cmp-verdict").innerHTML = `<span>${better ? `いいね！ 入れかえ！ <small>チーム力 +${p.ov - old.ov}</small>` : "いいね！ いまの選手で いこう！"}</span>`;   // どちらも 明るい調子で(いちばん せまい画面でも 1行に入る長さ)
    $("cmp-verdict").className = "cmp-verdict " + (better ? "swap" : "keep");
    if (better) { R.players[pos] = p; SFX.good(); }
    R.tIdx++; RL.busy = false; RL.last = { pos, better }; RL.end = performance.now();
    if (RSKIP) fxClear();   // けっかの文字の とちゅうで スキップしたとき
    RSKIP = false; rskipGo = null; rskipP = null;
    RL.sel = R.tIdx < R.tickets.length ? weakest() : null; preRoll(); save();
    $("cmp").classList.remove("hidden"); roulRender(better ? pos : null);
    $("cmp").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  /* ---------- 試合 ---------- */
  // 大会チャレンジ: 算数 → ルーレット → 試合。勝ったら そのまま つぎの試合へ。負けたら(敗退)チャレンジ終了で、優勝した大会があれば「イエーイ!!」。
  // つぎのチャレンジは 世田谷大会1回戦から(選手は そのまま)。
  // 試合のなりゆきは、キックオフのときに決めた種(seed)から作る(とちゅうで閉じて開き直しても、同じ試合になる)。
  const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  function poisson(l, rnd) { let L = Math.exp(-l), k = 0, p = 1; do { k++; p *= rnd(); } while (p > L); return k - 1; }
  // きょうの調子(運しだい)。lo〜hi は 合計に たされる数で、試合ごとに乱数で決まる(平均は 好調 +24・絶好調 +48 くらい)。
  // 合計が大きくても、調子しだいで負けることがある
  const COND = [{ n: "絶不調", lo: -56, hi: -41, w: 1 }, { n: "不調", lo: -40, hi: -8, w: 2 }, { n: "ふつう", lo: 0, hi: 0, w: 4 }, { n: "好調", lo: 8, hi: 40, w: 2 }, { n: "絶好調", lo: 41, hi: 56, w: 1 }];
  const GOAL_K = 20;   // 大きいほど番くるわせが起きやすい(1人あたりの強さの差が +10 で2割、+20 で5% くらい負ける。+30 以上は まず負けない)
  // あいての8人: その試合の強さ(pow)のまわりに ばらつかせる。1人は とびぬけた「注目選手」(GK 以外)
  function oppTeam(pow) {
    const ov = POS.map(() => clamp(Math.round(pow + (Math.random() + Math.random() + Math.random() - 1.5) * 9), 10, 99));
    const ace = ri(0, POS.length - 2); ov[ace] = clamp(ov[ace] + ri(7, 13), 10, 99);
    const shift = Math.round(pow - sumOf(ov) / ov.length);   // 平均を pow にそろえる
    return { ov: ov.map(v => clamp(v + shift, 10, 99)), nm: POS.map(() => name()), ace };
  }
  function oppOf(R, i) { R.oppT = R.oppT || []; return R.oppT[i] || (R.oppT[i] = oppTeam(STAGES[i].pow)); }
  // あいての選手の強さ(ポジションごと)と注目選手
  function oppLine(OP, head) {
    const chips = POS.map((p, i) => { const g = gradeOf(OP.ov[i]); return `<span class="opc${i === OP.ace ? " ace" : ""}" style="--g:${g[2]}"><i>${p.role}</i><b>${g[1]}</b>${OP.ov[i]}</span>`; }).join("");
    const a = OP.ace, g = gradeOf(OP.ov[a]);
    return `<div class="opp-title">${head || "あいての選手"}</div><div class="opp-chips">${chips}</div>` +
      `<div class="opp-ace">注目選手: ${POS[a].role} <b>${esc(OP.nm[a])}</b> <span style="color:${g[2]}">${g[1]} ${OP.ov[a]}</span></div>`;
  }
  const condTag = (c, b) => `<span class="cond k${c}">${COND[c].n}${b ? ` ${b > 0 ? "+" : "−"}${Math.abs(b)}` : ""}</span>`;   // b: 合計に たす数
  // 勝ち上がり表: いまの大会の回戦を 階段にして、どこまで勝ち上がったかを見せる(いちばん上は 優勝のトロフィー)。
  // at: いまの試合(⚽のいる段) / o.champ: at(決勝)に勝って優勝 / o.lost: at で負けた(o.res: そのスコア) / o.from: このチャレンジを始めた試合
  const LAD_LABEL = { "準々決勝": "<ruby>準々<rt>じゅんじゅん</rt></ruby>|決勝", "準決勝": "<ruby>準<rt>じゅん</rt></ruby>|決勝" };   // せまい画面では「|」のところで2行に折る
  const REDUCE = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const resTxt = r => r ? (r.pk ? "PK" : r.s) : "";
  function renderLadder(at, o) {
    o = o || {}; LADW++;
    document.querySelectorAll(".lad-fly").forEach(e => e.remove());
    const R = S.run, st = STAGES[at], tour = TOURS[st.tour], first = STAGES.findIndex(s => s.tour === st.tour), fin = first + tour.rounds.length - 1;
    const res = R.res || [], from = o.from != null ? o.from : (R.from || 0), wins = at - from + (o.champ ? 1 : 0), left = fin - at + 1;
    const steps = tour.rounds.map((r, i) => {
      const idx = first + i, won = idx < at || (o.champ && idx === at), now = idx === at && !o.champ, lost = now && o.lost;
      const mark = won ? `<span class="lad-mark ok">○${resTxt(res[idx])}</span>` : lost ? `<span class="lad-mark ng">✕${resTxt(o.res)}</span>` : now ? `<span class="lad-mark me"><i>⚽</i></span>` : "";
      const lab = (LAD_LABEL[r] || r).split("|").map(x => `<span class="seg">${x}</span>`).join("<wbr>");
      return `<div class="lad-step${won ? " won" : ""}${now ? " now" : ""}${lost ? " lost" : ""}${idx === fin ? " fin" : ""}" style="--i:${i}">${mark}<span class="lad-lab">${lab}</span></div>`;
    }).join("");
    const cup = `<div class="lad-step cup${o.champ ? " got" : ""}" style="--i:${tour.rounds.length}"><span class="lad-mark"><i>🏆</i></span><span class="lad-lab"><span class="seg">優勝</span></span></div>`;
    const right = o.champ ? `<span class="lad-left win">優勝!!</span>`
      : o.lost ? (o.record ? `<span class="lad-left rec">さいこう記録!</span>` : "")
      : left === 1 ? `<span class="lad-left win">勝てば 優勝!!</span>` : `<span class="lad-left">あと<b>${left}</b>勝で 優勝!</span>`;
    const streak = wins >= 2 && !o.lost ? `<span class="lad-streak">${wins}連勝${o.champ && at === STAGES.length - 1 ? "" : "中"}!</span>` : "";
    $("m-ladder").innerHTML = `<div class="lad-head"><span class="lad-tour t${st.tour}">${tour.name}</span>${streak}${right}</div><div class="lad-steps">${steps}${cup}</div>`;
  }
  // 勝ったあと: いまの段に ○とスコアがついて、⚽が 1だん上へ とぶ(決勝なら トロフィーへ)
  async function ladderWin(at, champ, from, quick) {
    const my = ++LADW; await sleep(quick ? 0 : 300); if (my !== LADW) return;   // まつ間に 表が 書きかわったら やめる
    const box = $("m-ladder"), b0 = box.querySelector(".lad-mark.me i"), r0 = b0 && b0.getBoundingClientRect(), fs = b0 && getComputedStyle(b0).fontSize;
    renderLadder(champ ? at : at + 1, { champ, from });
    const first = STAGES.findIndex(s => s.tour === STAGES[at].tour), steps = box.querySelectorAll(".lad-step");
    const m = steps[at - first].querySelector(".lad-mark"); if (m) m.classList.add("new");
    const num = box.querySelector(".lad-left"); if (num) num.classList.add("pop");
    const dest = champ ? steps[steps.length - 1] : steps[at - first + 1], tgt = dest && dest.querySelector(".lad-mark i");
    if (!dest) return;
    if (champ) dest.classList.remove("got");   // トロフィーは ⚽が とどいてから 光らせる
    const land = () => dest.classList.add(champ ? "got" : "arrive");
    if (!r0 || !tgt || REDUCE || !Element.prototype.animate) { land(); return; }
    const r1 = tgt.getBoundingClientRect(), fly = document.createElement("i");
    fly.className = "lad-fly"; fly.textContent = "⚽"; fly.style.cssText = `left:${r0.left}px;top:${r0.top}px;font-size:${fs}`;
    document.body.appendChild(fly);
    if (!champ) tgt.style.visibility = "hidden";
    const dx = r1.left - r0.left + (r1.width - r0.width) / 2, dy = r1.top - r0.top + (r1.height - r0.height) / 2;
    const an = fly.animate([{ transform: "none" }, { transform: `translate(${dx / 2}px, ${dy / 2 - 36}px)`, offset: .5 }, { transform: `translate(${dx}px, ${dy}px)` }],
      { duration: Math.round((quick ? 380 : 700) * (FAST ? 0.15 : 1)), easing: "ease-in-out", fill: "forwards" });
    try { await an.finished; } catch (e) { /* とちゅうで 画面がかわった */ }
    fly.remove(); tgt.style.visibility = ""; land();
  }
  let AUTO = 0;   // 勝ったあと、自動で つぎへ進むタイマー
  // 試合のスキップ: おすと、のこりの試合を 待たずに・音や光なしで 一気に進めて、すぐ けっかを出す。
  // 試合のなりゆきは キックオフのときの種(mseed)で決まっているので、スキップしても けっかは同じ
  const mwait = ms => MSKIP ? null : Promise.race([sleep(ms), skipP]);
  const mbig = (txt, kind, ms) => MSKIP ? null : Promise.race([bigText(txt, kind, ms), skipP]);
  function skipMatch() {
    if (MSKIP || !skipGo) return;
    MSKIP = true; skipGo(); hideBig(); act("");
  }
  function endSkip() { MSKIP = false; skipGo = null; act(""); }
  // このチームで 優勝したことがある大会(世田谷大会・東京都大会)は ダイジェストで進む。全国大会は いつも ふつうの試合。
  // チームを はじめから作りなおしたら、また ふつうの試合から(S.titles は きろく用で、チームが かわっても のこる)
  function dgOK(i) { const R = S.run; return i < STAGES.length && STAGES[i].tour < 2 && !!R && !!R.titles && R.titles[STAGES[i].tour] > 0; }
  async function startMatch() {
    const R = S.run;
    clearTimeout(AUTO);
    MSKIP = false; skipP = new Promise(r => { skipGo = r; });
    if (!R.live) { R.live = true; R.from = R.stage; R.best0 = S.best; R.season = (R.season || 0) + 1; R.tickets = []; R.tIdx = 0; R.qdone = false; R.res = []; }   // チャレンジのはじまり(res: この大会チャレンジで勝った試合のスコア)
    show("s-match"); act("skip"); $("m-log").innerHTML = ""; $("m-end").classList.add("hidden");
    if (dgOK(R.stage)) return digest();
    if (R.mseed == null) R.mseed = ri(1, 2147483646);
    const M = simMatch(R);
    save();   // 種と、はじめて作った あいての選手を 保存
    await playMatch(M);
    endSkip();   // けっかの音と紙ふぶきは 出す
    finishMatch(M.win, M.score, M.res);
  }
  // 試合の なりゆきを、キックオフの前に ぜんぶ決める(種 mseed で決まる)。
  // ふつうに見ても・とちゅうでスキップしても・ダイジェストでも、同じ種なら けっかは同じ
  const HALF = 15, FULL = HALF * 2, tm = m => (m <= HALF ? "前半" : "後半") + ((m - 1) % HALF + 1) + "分";
  function simMatch(R) {
    const at = R.stage, st = STAGES[at], OP = oppOf(R, at), opp = R.opps[at];
    const rnd = rng(R.mseed), rri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), rpick = a => a[Math.floor(rnd() * a.length)];
    const rpickW = w => { let u = rnd() * sumOf(w); for (let i = 0; i < w.length; i++) { u -= w[i]; if (u < 0) return i; } return w.length - 1; };
    const meOv = POS.map(p => R.players[p.id].ov), Tsum = sumOf(meOv), Osum = sumOf(OP.ov);
    const c1 = rpickW(COND.map(c => c.w)), c2 = rpickW(COND.map(c => c.w));
    const b1 = rri(COND[c1].lo, COND[c1].hi), b2 = rri(COND[c2].lo, COND[c2].hi);   // 調子の数(合計に たす。試合ごとの乱数)
    const d = (Tsum + b1 - Osum - b2) / POS.length;   // 1人あたりの強さの差(調子こみ)
    const g1 = Math.min(poisson(1.35 * Math.exp(d / GOAL_K), rnd), 9), g2 = Math.min(poisson(1.35 * Math.exp(-d / GOAL_K), rnd), 9), ev = [];
    // 点を決める人(FW ほど、強いほど 決めやすい)
    const wt = ovs => POS.map((p, i) => p.role === "GK" ? 0 : (p.role === "FW" ? 5 : p.role === "MF" ? 2 : 0.5) * ovs[i]);
    const meW = wt(meOv), opW = wt(OP.ov);
    const meWho = () => { const i = rpickW(meW); return { nm: R.players[POS[i].id].name, role: POS[i].role }; };
    const opWho = () => { const i = rpickW(opW); return { nm: OP.nm[i], role: POS[i].role }; };
    for (let i = 0; i < g1; i++) ev.push({ m: rri(1, FULL), me: true, goal: true, who: meWho() });
    for (let i = 0; i < g2; i++) ev.push({ m: rri(1, FULL), me: false, goal: true, who: opWho() });
    // 入らなかったシュート(ハラハラの見せ場。けっかは変わらない)
    for (let i = rri(1, 3); i > 0; i--) ev.push({ m: rri(2, FULL - 1), me: true, who: meWho(), how: rpick(["ポストに当たった!", "GKにとめられた!", "わずかに外れた!", "バーの上!"]) });
    for (let i = rri(1, 3); i > 0; i--) ev.push({ m: rri(2, FULL - 1), me: false, who: opWho(), how: rpick([`ナイスセーブ! GK ${R.players.GK.name}`, `${R.players[rpick(["DF1", "DF2", "DF3"])].name} がブロック!`, "外れた! セーフ!", "ポストに当たった! セーフ!"]) });
    ev.sort((a, b) => a.m - b.m);
    const pk = g1 === g2 ? pkSim(R, OP, rnd) : null;   // 同点なら PK戦
    return { at, st, opp, Tsum, Osum, cond: [[c1, b1], [c2, b2]], ev, pk, win: pk ? pk.win : g1 > g2,
      score: `${g1}-${g2}${pk ? ` (PK ${pk.a}-${pk.b})` : ""}`, res: { s: `${g1}-${g2}`, pk: !!pk } };
  }
  // PK戦の なりゆき: こちらのFW 対 あいてのGK、あいてのFW 対 こちらのGK。kicks = けった じゅんに [0 こちら・1 あいて, 入ったか, 何人目(0から)]
  function pkSim(R, OP, rnd) {
    const gi = POS.findIndex(p => p.role === "GK"), fi = POS.findIndex(p => p.role === "FW");
    const pA = clamp(0.72 + (R.players.FW.ov - OP.ov[gi]) / 250, 0.5, 0.92), pB = clamp(0.72 + (OP.ov[fi] - R.players.GK.ov) / 250, 0.5, 0.92);
    const kicks = []; let a = 0, b = 0;
    for (let r = 0; r < 30; r++) {
      const ka = rnd() < pA; kicks.push([0, ka, r]); if (ka) a++;
      if (r < 5 && (a > b + (5 - r) || b > a + (4 - r))) break;
      const kb = rnd() < pB; kicks.push([1, kb, r]); if (kb) b++;
      if (r < 5 && (a > b + (4 - r) || b > a + (4 - r))) break;
      if (r >= 4 && a !== b) break;
    }
    return { win: a > b, a, b, kicks };
  }
  // スコアボード: 大会と回戦・チーム名・0-0 にする
  function boardReset(M, clock) {
    const R = S.run, st = M.st;
    $("m-tour").innerHTML = `<span class="bt-tour">${TOURS[st.tour].name}</span><span class="bt-round${st.final ? " fin" : ""}">${st.round}${st.final ? "!!" : ""}</span>`; $("m-me").textContent = R.name; $("m-op").textContent = M.opp;
    $("m-s1").textContent = "0"; $("m-s2").textContent = "0"; $("m-pk").classList.add("hidden"); $("m-pk").innerHTML = "";
    $("m-clock").textContent = clock; $("m-ball").style.left = "50%";
  }
  // スコアボードの 合計と きょうの調子(a, b: [調子, 調子の数])
  function boardInfo(M, a, b) { $("m-me-info").innerHTML = `合計 <b>${M.Tsum}</b>${a ? condTag(...a) : ""}`; $("m-op-info").innerHTML = `合計 <b>${M.Osum}</b>${b ? condTag(...b) : ""}`; }
  // 試合を見せる(なりゆきは simMatch で決めてある)。MSKIP のときは 待たずに・音や光なしで 終わりまで いっきに
  async function playMatch(M) {
    const R = S.run, st = M.st, opp = M.opp, ev = M.ev;
    boardReset(M, "キックオフ");
    const info = (a, b) => boardInfo(M, a, b);
    info(); renderLadder(M.at);
    log(`${stageLabel(M.at)} キックオフ!`, "info");
    log(`<b>${esc(R.name)}</b> 合計${M.Tsum} 対 <b>${esc(opp)}</b> 合計${M.Osum}`, "info");
    const top = STAGES.findIndex(s => s.tour === st.tour) === M.at, nx = STAGES[M.at + 1];   // top: 大会のさいしょの試合
    const call = st.final ? "勝てば 優勝!!" : nx && nx.final ? "勝てば 決勝!" : "";
    await mbig(`<small>${TOURS[st.tour].name}</small><br>${st.round}${st.final ? "!!" : ""}<br><small>vs ${esc(opp)}</small>${call ? `<span class="call">${call}</span>` : ""}`, st.final ? "red" : "gold", top || call ? 1300 : 1000);
    // きょうの調子を くじで見せる
    $("m-clock").textContent = "きょうの調子は…?";
    const rc = () => { const k = ri(0, 4); return [k, ri(COND[k].lo, COND[k].hi)]; };   // くじの見せかけ(けっかには関係ない)
    for (let i = 0; i < 7; i++) { info(rc(), rc()); SFX.tick(); await mwait(70); }
    const [[c1, b1], [c2, b2]] = M.cond;
    info([c1, b1], [c2, b2]); SFX.stop(b1 >= b2);
    if (b1 - b2 >= 40) log("きょうは こっちが のってる！", "info");
    else if (b2 - b1 >= 40) log("あいては 調子がいい… 気をつけろ！", "pinch");
    await mwait(500);
    SFX.whistle(); await mwait(350);
    let s1 = 0, s2 = 0, k = 0, led = false, trailed = false, late = false;
    for (let m = 1; m <= FULL; m++) {
      $("m-clock").textContent = tm(m);
      $("m-ball").style.left = clamp(50 + (s1 - s2) * 8 + ri(-30, 30), 6, 94) + "%";
      // のこり5分で せっていたら、時計をゆっくりにして ドキドキさせる
      if (m === FULL - 4 && Math.abs(s1 - s2) <= 1) {
        late = true; SFX.heart();
        await mbig(`のこり5分!<br><small>${s1 === s2 ? "どっちが決める!?" : s1 > s2 ? "にげきれるか!?" : "追いつけるか!?"}</small>`, "red", 1000);
      }
      while (k < ev.length && ev[k].m === m) {
        const e = ev[k++], tense = Math.abs(s1 - s2) <= 1;
        $("m-ball").style.left = (e.me ? 90 : 10) + "%";
        const li = log(`${tm(m)} ${e.me ? "チャンス!" : "ピンチ! あいての"} ${esc(e.who.nm)} のシュート…`, e.me ? "chance" : "pinch");
        if (tense) { SFX.roll(); await mwait(late ? 750 : 520); }
        if (!e.goal) { li.innerHTML = `${tm(m)} ${e.me ? "おしい!" : "ふう…"} ${esc(e.how)}`; li.className = e.me ? "miss" : "save"; await mwait(tense ? 260 : 110); continue; }
        if (e.me) {
          const wasTie = s1 === s2; s1++; $("m-s1").textContent = s1; pulse("m-s1");
          const rev = s1 > s2 && trailed, tie = s1 === s2, ahead = wasTie && m > FULL - 5;
          if (s1 > s2) led = true;
          if (rev) trailed = false;
          SFX.goal(); flash(rev ? "rainbow" : "gold"); confetti(rev ? 90 : 50, rev);
          const what = rev ? "逆転ゴール!!" : tie ? "同点ゴール!!" : ahead ? "勝ちこしゴール!!" : "ゴーーール!!";
          li.innerHTML = `${tm(m)} ⚽ ${what} ${esc(e.who.nm)}(${e.who.role})`; li.className = "goal";
          await mbig(what, rev ? "rainbow" : "gold", s1 - s2 >= 3 ? 420 : 650);
        } else {
          s2++; $("m-s2").textContent = s2; pulse("m-s2");
          const rev = s2 > s1 && led, tie = s1 === s2;
          if (s2 > s1) trailed = true;
          if (rev) led = false;
          SFX.lost(); flash("dark");
          li.innerHTML = `${tm(m)} ${rev ? "逆転された…" : tie ? "追いつかれた…" : "失点…"} ${esc(e.who.nm)}(${esc(opp)})`; li.className = "lost";
          if (rev || tie) { shake(false); await mbig(rev ? "逆転された…!" : "追いつかれた…!", "", 700); } else await mwait(450);
        }
      }
      if (m === HALF) { log(`ハーフタイム ${s1}-${s2}`, "info"); SFX.whistle(); await mwait(300); }
      if (late && m % 2 === 0) SFX.heart();
      await mwait(late ? 130 : Math.abs(s1 - s2) >= 3 ? 40 : 60);
    }
    SFX.whistle(); $("m-clock").textContent = "試合終了";
    if (M.pk) { await mwait(300); await penalty(M.pk); }
    await mwait(250);
  }
  function log(html, cls) { const li = document.createElement("li"); li.className = cls || ""; li.innerHTML = html; $("m-log").prepend(li); return li; }
  function pulse(id) { const el = $(id); el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
  // PK戦を見せる(なりゆきは pkSim で決めてある)。4人目からは1本ずつ ためて見せる
  async function penalty(P) {
    log("同点！ PK戦だ！", "info"); await mbig("PK戦!!", "red", 600);
    const pk = $("m-pk"); pk.classList.remove("hidden");
    const A = [], B = [];
    const draw = q => { pk.innerHTML = `<div>${A.map(x => x ? "○" : "×").join("")}${q === 0 ? "<i>?</i>" : ""}</div><div>${B.map(x => x ? "○" : "×").join("")}${q === 1 ? "<i>?</i>" : ""}</div>`; };
    for (const [side, ok, r] of P.kicks) {
      if (r === 5 && side === 0) await mbig("サドンデス!!", "red", 700);
      const slow = r >= 3;
      if (slow) { draw(side); SFX.roll(); await mwait(560); }
      (side ? B : A).push(ok); draw(); ok === !side ? SFX.good() : SFX.lost(); await mwait(slow ? 420 : 280);
    }
  }
  // 大会ダイジェスト: このチームで 優勝したことがある大会は、1試合ずつ 見ないで、けっかを どんどん見せる(けっかは ふつうに試合をしたときと同じ)。
  // 負けたら そこで止めて、その試合の 終わりの画面(スコア・PK・実況)を見せる。とちゅうで「スキップ」をおすと、いっきに さいごまで
  async function digest() {
    const R = S.run;
    let tour = -1;
    while (dgOK(R.stage)) {
      const at = R.stage, st = STAGES[at], from = R.from || 0;
      if (R.mseed == null) R.mseed = ri(1, 2147483646);
      const M = simMatch(R);
      save();
      if (st.tour !== tour) {   // 大会の はじめ
        tour = st.tour; renderLadder(at); boardReset(M, "ダイジェスト"); boardInfo(M);
        log(`${TOURS[tour].name}は このチームで 優勝したことがあるから ダイジェスト！`, "info");
        await mbig(`<small>このチームで 優勝したから</small><br>${TOURS[tour].name}は<br>ダイジェスト!`, "gold", 1400);
      }
      await dgShow(M);
      if (!M.win) {   // 負けた試合: その試合の 終わりの画面(スコア・PK・実況)を見せる
        await mwait(400);
        MSKIP = true; hideBig(); await playMatch(M);
        endSkip(); finishMatch(false, M.score, M.res); return;
      }
      log(`<b>${st.round}</b> ○ ${M.score} <small>vs ${esc(M.opp)}</small>`, "dg");
      if (st.final && !dgOK(at + 1)) { endSkip(); finishMatch(true, M.score, M.res); return; }   // ダイジェストの さいごの試合: いつもの 優勝の画面から つぎの大会へ
      winRecord(at, M.res); save();
      if (st.final) {   // 優勝！ つぎの大会も ダイジェスト
        SFX.fanfare(); confetti(160, true);
        if (MSKIP) renderLadder(at, { champ: true, from }); else ladderWin(at, true, from, true);
        await mbig(`${TOURS[st.tour].name}<br>優勝!!`, "rainbow", 1700);
      } else {
        SFX.good();
        if (MSKIP) renderLadder(at + 1, { from }); else await Promise.race([ladderWin(at, false, from, true), skipP]);
        await mwait(120);
      }
    }
  }
  // ダイジェストの1試合: スコアボードに さっと出す(点は 入ったじゅんに 数える)
  async function dgShow(M) {
    boardReset(M, "ダイジェスト"); boardInfo(M, ...M.cond);
    await mwait(260);
    let s1 = 0, s2 = 0;
    const goals = M.ev.filter(e => e.goal), per = Math.min(170, Math.round(600 / Math.max(1, goals.length)));   // 点が多くても 数えるのは 0.6秒くらい
    for (const e of goals) {
      if (e.me) { s1++; $("m-s1").textContent = s1; pulse("m-s1"); SFX.kick(); } else { s2++; $("m-s2").textContent = s2; pulse("m-s2"); SFX.tick(); }
      $("m-ball").style.left = (e.me ? 90 : 10) + "%";
      await mwait(per);
    }
    if (M.pk) {
      const marks = side => M.pk.kicks.filter(x => x[0] === side).map(x => x[1] ? "○" : "×").join("");
      $("m-pk").innerHTML = `<div>${marks(0)}</div><div>${marks(1)}</div>`; $("m-pk").classList.remove("hidden");
      $("m-clock").textContent = "PK戦"; await mwait(420);
    }
    $("m-clock").textContent = "試合終了"; $("m-ball").style.left = "50%";
    await mwait(140);
  }
  // 勝ちの記録(ふつうの試合も ダイジェストも 同じ)
  function winRecord(at, res) {
    const R = S.run, st = STAGES[at];
    R.games = (R.games || 0) + 1; R.mseed = null;
    (R.res = R.res || [])[at] = res;
    R.stage++; S.best = Math.max(S.best, R.stage);
    if (st.final) { S.titles[st.tour]++; R.titles = R.titles || [0, 0, 0]; R.titles[st.tour]++; }   // S.titles: これまでの きろく / R.titles: このチームで(ダイジェストに使う)
  }
  function finishMatch(win, score, res) {
    const R = S.run, at = R.stage, st = STAGES[at], tour = TOURS[st.tour], opp = R.opps[at], from = R.from || 0;
    $("m-end").classList.remove("hidden");
    if (win) {
      winRecord(at, res);
      SFX.fanfare(); confetti(st.final ? 220 : 90, st.final);
      ladderWin(at, st.final, from);
      if (R.stage >= STAGES.length) {   // 日本一！
        S.champion = (S.champion || 0) + 1; endChallenge(true, score, opp);
        $("m-end-head").innerHTML = `<span class="ok">日本一!!!</span>`; $("m-end-sub").textContent = `全国大会 決勝 ${score}`;
        bigText("日本一!!!", "rainbow", 2000);
        autoNext("表しょう式へ ▶", 5000, results);
      } else {
        const nx = STAGES[R.stage];
        $("m-end-head").innerHTML = `<span class="ok">${st.final ? tour.name + " 優勝!!" : st.round + " 突破！"}</span>`;
        $("m-end-sub").textContent = st.final ? `${score}　つぎは ${TOURS[nx.tour].name} だ！` : `${score} で勝利！ つぎは ${nx.final ? "いよいよ 決勝!!" : nx.round}`;
        if (st.final) bigText(`${tour.name}<br>優勝!!`, "rainbow", 1800);
        autoNext(st.final ? `${TOURS[nx.tour].name}へ ▶` : `${nx.round}へ ▶`, st.final ? 4200 : 2600, startMatch);
      }
    } else {
      R.games = (R.games || 0) + 1; R.mseed = null;
      SFX.wrong();
      S.best = Math.max(S.best, R.stage);
      const b0 = R.best0 == null ? -1 : R.best0;
      renderLadder(at, { lost: true, res, from, record: at > Math.max(b0, 0) });   // さいこう記録を こえたか(endChallenge と同じ見かた)
      endChallenge(false, score, opp);
      $("m-end-head").innerHTML = `<span class="ng">まけてしまった…</span>`;
      $("m-end-sub").textContent = `${score}　${stageLabel(R.last.lostAt)}で敗退`;
      autoNext("けっかを見る ▶", 3200, results);
    }
    save();
  }
  // 少し待って自動で つぎへ(ボタンを押せば すぐ)。ボタンの下の線が のびきったら進む
  function autoNext(label, ms, fn) {
    const b = $("btn-m-next"), t = Math.round(ms * (FAST ? 0.15 : 1));
    clearTimeout(AUTO); b.textContent = label; b.classList.remove("auto"); act("next"); void b.offsetWidth;
    b.style.setProperty("--t", t + "ms"); b.classList.add("auto");
    let done = false; const go = () => { if (done) return; done = true; clearTimeout(AUTO); b.classList.remove("auto"); b.onclick = null; act(""); fn(); };
    AUTO = setTimeout(go, t); b.onclick = go;
  }
  // チャレンジのおわり: けっかを とっておいて(イエーイの画面で見せる)、つぎのチャレンジは 世田谷大会1回戦から
  function endChallenge(champion, score, opp) {
    const R = S.run, b0 = R.best0 == null ? -1 : R.best0;
    R.last = { from: R.from || 0, to: R.stage, champion, lostAt: champion ? -1 : R.stage, opp, score, season: R.season || 1,
      record: R.stage > Math.max(b0, 0), titles: S.titles.slice(), seen: false };
    R.live = false; R.stage = 0; R.from = 0; R.opps = drawOpps(); R.oppT = [];
  }

  /* ---------- 大会チャレンジのけっか(イエーイ!!) ---------- */
  function results() {
    clearTimeout(AUTO);
    const R = S.run, L = R && R.last;
    if (!L) { title(); return; }
    L.seen = true; save();
    const won = [0, 1, 2].filter(ti => L.from <= FINALS[ti] && FINALS[ti] < L.to), wins = L.to - L.from;
    $("end-head").innerHTML = L.champion ? `<span class="ok">🏆 日本一 🏆</span>` : won.length ? `<span class="ok">やったね!!</span>` : `<span class="ng">チャレンジ終了</span>`;
    const rec = L.champion ? "全国大会 優勝！ 日本一！ おめでとう！" : `${stageLabel(L.lostAt)}で敗退 <small>(${esc(L.opp)} に ${esc(L.score)})</small>`;
    $("end-body").innerHTML = `<div class="end-season">チャレンジ ${L.season}回目 のけっか</div>
      <div class="yy-row">${won.length ? won.map(ti => yeahCard(ti, L.titles[ti])).join("") : yeahCard(3)}</div>
      <div class="end-rec">${rec}</div>
      <div class="end-wins">${wins >= 2 ? `今回 <b>${wins}連勝</b>！` : wins === 1 ? "今回 <b>1勝</b>！" : "つぎは まず 1勝！"}${L.record ? ` <span class="new-rec">さいこう記録 こうしん！</span>` : ""}</div>
      <div class="end-stats">チーム力(合計): <b>${teamSum(R)}</b><br>さいこう記録: <b>${bestLabel(S.best)}</b><br>これまでの優勝: 世田谷大会 <b>${S.titles[0]}回</b>・東京都大会 <b>${S.titles[1]}回</b>・日本一 <b>${S.titles[2]}回</b></div>
      <div class="end-next">つぎのチャレンジは 世田谷大会1回戦から！ ${L.champion ? "もう一度 日本一をめざそう！" : "算数で強くなって、もっと先へ！"}</div>`;
    $("btn-end-new").textContent = L.champion ? "もう一度 日本一をめざす ▶" : "算数で強くなって もう一度チャレンジ ▶";
    show("s-end");
    if (won.length) setTimeout(() => { SFX.fanfare(); confetti(L.champion ? 300 : 100 + 50 * won.length, L.champion || won.includes(2)); }, 350);
  }
  function yeahCard(ti, n) {
    if (ti === 3) return `<div class="yy-card t3">${yeahSvg(3)}<div class="yy-name">つぎは 勝つぞ!</div><div class="yy-cnt">算数で強くなって、もう一度！</div></div>`;
    return `<div class="yy-card t${ti}">${yeahSvg(ti)}<div class="yy-name">${TOURS[ti].name} 優勝!!</div><div class="yy-cnt">${ti === 2 ? "日本一！ " : ""}${n}回目の優勝</div></div>`;
  }
  // イエーイ!!の絵(SVG)。ti: 0 世田谷(緑)/ 1 東京都(青)/ 2 全国(金)/ 3 負けたとき(ドンマイ)
  const YY = [["#43d474", "#0e7a36"], ["#5b9dff", "#1740a8"], ["#ffd23f", "#ff6a00"], ["#3a4f86", "#141f45"]];
  let yyN = 0;
  function yeahSvg(ti) {
    const id = "yy" + (++yyN), [c1, c2] = YY[ti], lose = ti === 3;
    const P = a => `${(170 + 330 * Math.cos(a)).toFixed(1)} ${(140 + 330 * Math.sin(a)).toFixed(1)}`;
    const rays = Array.from({ length: 12 }, (_, i) => `<path d="M170 140L${P(i * Math.PI / 6)}L${P(i * Math.PI / 6 + Math.PI / 12)}Z"/>`).join("");
    const conf = lose ? "" : Array.from({ length: 18 }, (_, i) => `<rect x="${(i * 73 + 17) % 326 + 4}" y="${(i * 41 + 9) % 118 + 4}" width="${6 + i % 3 * 2}" height="4" rx="1" fill="${RAINBOW[i % RAINBOW.length]}" style="animation-delay:-${(i * 0.37 % 2.4).toFixed(2)}s"/>`).join("");
    const kids = lose ? yyKid(170, 1.18, "fist", 1, "10", 0, true)
      : yyKid(72, 0.95, "v", 0, "9", 0) + yyKid(268, 0.95, "fist", 2, "7", 0.3) + yyKid(170, 1.08, "hold", 1, "10", 0.15, false, yyCup(ti, id));
    return `<svg viewBox="0 0 340 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lose ? "ドンマイ" : "イエーイ"}">
      <defs>
        <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
        <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6b0"/><stop offset=".45" stop-color="#ffc61a"/><stop offset="1" stop-color="#c98a00"/></linearGradient>
        <clipPath id="${id}c"><rect width="340" height="250" rx="16"/></clipPath>
      </defs>
      <g clip-path="url(#${id}c)">
        <rect width="340" height="250" fill="url(#${id}b)"/>
        <g fill="#fff" opacity="${lose ? 0.06 : 0.17}">${rays}<animateTransform attributeName="transform" type="rotate" from="0 170 140" to="360 170 140" dur="24s" repeatCount="indefinite"/></g>
        <rect y="234" width="340" height="16" fill="#2a9043"/><rect y="234" width="340" height="3" fill="#7fdc8e"/>
        <g class="yy-conf">${conf}</g>
        ${kids}
        <text class="yy-txt" x="170" y="47" text-anchor="middle" font-size="${lose ? 40 : 46}" font-weight="900" fill="${lose ? "#ffd34d" : "#fff"}" stroke="#1b1b1b" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${lose ? "ドンマイ!" : "イエーイ!!"}</text>
      </g></svg>`;
  }
  // 子ども1人(足もとが x, 242)。pose: v(バンザイ)/ hold(トロフィーを持ち上げる)/ fist(ガッツポーズ)。sad: くやしい顔
  function yyKid(x, s, pose, hair, num, delay, sad, extra) {
    const SK = "#ffd9b8", JR = "#e8402e", D = "#2b1a10";
    const ARM = {
      v: [["M-14 -66Q-27 -84 -31 -107", -31, -110], ["M14 -66Q27 -84 31 -107", 31, -110]],
      hold: [["M-14 -66Q-32 -96 -11 -115", -11, -118], ["M14 -66Q32 -96 11 -115", 11, -118]],
      fist: [["M-14 -66Q-31 -70 -36 -87", -37, -90], ["M14 -66Q28 -86 30 -109", 30, -113]],
    }[pose];
    const arms = ARM.map(([d, hx, hy], i) => `<path d="${d}" stroke="${SK}" stroke-width="7.5" fill="none" stroke-linecap="round"/>` +
      `<path d="${d}" stroke="${JR}" stroke-width="10.5" fill="none" stroke-linecap="round" stroke-dasharray="9 400"/>` +
      `<circle cx="${hx}" cy="${hy}" r="${pose === "fist" && i === 1 ? 6.5 : 5.5}" fill="${SK}" stroke="${D}" stroke-width="1.2"/>`).join("");
    const HAIR = ["M-19 -92Q-21 -113 0 -112Q21 -113 19 -92L15 -101L10 -95L5 -103L0 -96L-5 -103L-10 -95L-15 -101Z",
      "M-20 -88Q-23 -115 0 -112Q23 -115 20 -88Q17 -102 0 -101Q-17 -102 -20 -88Z",
      "M-19 -94Q-17 -114 3 -112Q22 -110 19 -91Q14 -105 -2 -101Q-13 -99 -19 -94Z"][hair];
    const face = sad
      ? `<circle cx="-7" cy="-90" r="2.8" fill="${D}"/><circle cx="7" cy="-90" r="2.8" fill="${D}"/><path d="M-13 -100L-3 -96M13 -100L3 -96" stroke="${D}" stroke-width="2.6" stroke-linecap="round"/>` +
        `<path d="M-6 -80Q0 -84 6 -80" stroke="${D}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M24 -106q4 6 0 9q-4 -3 0 -9z" fill="#8fd3ff"/>`
      : `<path d="M-11 -90Q-7 -96 -3 -90M3 -90Q7 -96 11 -90" stroke="${D}" stroke-width="2.6" fill="none" stroke-linecap="round"/>` +
        `<path d="M-8 -82Q0 -68 8 -82Z" fill="#d63a2a" stroke="${D}" stroke-width="1.4" stroke-linejoin="round"/><ellipse cx="0" cy="-75.5" rx="3.6" ry="2" fill="#ff9a9a"/>` +
        `<circle cx="-13" cy="-83" r="3.6" fill="#ff8f8f" opacity=".6"/><circle cx="13" cy="-83" r="3.6" fill="#ff8f8f" opacity=".6"/>`;
    return `<ellipse cx="${x}" cy="244" rx="${(20 * s).toFixed(1)}" ry="4.5" fill="rgba(0,0,0,.28)"/>
      <g class="yy-kid" style="animation-delay:${delay}s"><g transform="translate(${x} 242) scale(${s})">
        <path d="M-6 -27Q-14 -18 -10 -7M6 -27Q14 -18 10 -7" stroke="${SK}" stroke-width="7.5" fill="none" stroke-linecap="round"/>
        <path d="M-12.2 -16Q-11.5 -11 -10 -7M12.2 -16Q11.5 -11 10 -7" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>
        <ellipse cx="-11" cy="-4" rx="8" ry="4.2" fill="#222"/><ellipse cx="11" cy="-4" rx="8" ry="4.2" fill="#222"/>
        <path d="M-15 -40H15L16 -26Q9 -24 3 -26L0 -32L-3 -26Q-9 -24 -16 -26Z" fill="#fff" stroke="rgba(0,0,0,.18)"/>
        <path d="M-16 -70Q0 -77 16 -70L18 -38Q0 -35 -18 -38Z" fill="${JR}"/>
        <path d="M-6 -73L0 -66L6 -73" stroke="#fff" stroke-width="2.5" fill="none" stroke-linejoin="round"/>
        <text x="0" y="-45" font-size="15" font-weight="900" fill="#fff" text-anchor="middle">${num}</text>
        ${extra || ""}${arms}
        <circle cx="-18.5" cy="-88" r="4.5" fill="${SK}"/><circle cx="18.5" cy="-88" r="4.5" fill="${SK}"/>
        <circle cx="0" cy="-90" r="19" fill="${SK}"/>
        <path d="${HAIR}" fill="${D}"/>${face}
      </g></g>`;
  }
  // トロフィー(大会が上になるほど大きい。全国は「日本一」)
  function yyCup(ti, id) {
    const s = ti === 2 ? 1.18 : ti === 1 ? 1.04 : 0.92;
    return `<g transform="translate(0 -116) scale(${s})">
      ${ti === 2 ? `<circle cx="0" cy="-30" r="34" fill="#fff" opacity=".35"><animate attributeName="r" values="30;40;30" dur="1.6s" repeatCount="indefinite"/></circle>` : ""}
      <path d="M-20 -40Q-34 -40 -32 -28Q-30 -18 -16 -20M20 -40Q34 -40 32 -28Q30 -18 16 -20" stroke="#c98a00" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M-21 -46H21Q22 -18 0 -13Q-22 -18 -21 -46Z" fill="url(#${id}g)" stroke="#9a6a00" stroke-width="1.5"/>
      <rect x="-23" y="-50" width="46" height="6" rx="3" fill="#ffe680" stroke="#9a6a00" stroke-width="1.2"/>
      <path d="M-4 -14H4L6 -8H-6Z" fill="#c98a00"/><rect x="-15" y="-8" width="30" height="8" rx="2" fill="#8a5a00"/>
      ${ti === 2 ? `<text x="0" y="-25" font-size="10" font-weight="900" fill="#7a4a00" text-anchor="middle">日本一</text>` : `<text x="0" y="-22" font-size="15" fill="#fff8d0" text-anchor="middle">★</text>`}
      <path d="M-14 -41Q-15 -26 -7 -19" stroke="#fff" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>
    </g>`;
  }

  /* ---------- あそびかた・きろく ---------- */
  function rules() {
    $("info-body").innerHTML = `<h2>あそびかた</h2>
      <ol class="rules">
        <li><b>算数チャレンジ</b>:1回に4問。4問とも<b>同じジャンル</b>で、<b>ホップ</b>(かんたん)→<b>ステップ</b>(ふつう)→<b>ジャンプ</b>(むずかしい)→<b>シュート</b>(入室テストのレベル)と 1問ずつ むずかしくなる。前の問題で つかんだ考え方を、つぎの問題で使おう！ 右の<b>けいさんノート</b>に指やペンで計算を書ける。</li>
        <li>答えると<b>コイン</b>がもらえる。何色が出るかは<b>運しだい</b>！ でも、いっぱつ正解ほど・むずかしい問題ほど、いい色が出やすい。色がいいほど、ルーレットで強い選手が出やすい！<br>${[1, 2, 3, 4, 5, 6, 7].map(s => coin(s)).join(" ＜ ")}</li>
        <li>まちがえても、すぐには答えが出ない。<b>ヒント</b>が出るので、あと2回まで答えなおせる！ 3回まちがえると こたえと とき方が出て、コインは グレーになる。</li>
        <li>こまったら「<b>💡 ヒント</b>」をおすと、考え方のヒントが出る。ヒントを見ても コインは へらないよ！</li>
        <li>ヒントを見ても わからないときは、となりに出る「<b>わからない</b>」をおすと、こたえと とき方が見られる。コインは グレーになるけど、とき方を読んで つぎに いかそう！</li>
        <li>いっぱつ正解で <b>スカウト力 +3</b>、ヒントを見て正解で +1。スカウト力が上がるほど、ルーレットで強い選手が来るようになる！ さいしょは弱い選手ばかりだけど、算数をがんばるほど だんだん強くなる。</li>
        <li>答えのあとに「<b>今日のワザ</b>」が出る。きろくの<b>ワザ図鑑</b>で、8つのワザ(考え方)をきたえよう。</li>
        <li><b>ドパルーレット</b>:いちばん弱い選手が自動でえらばれる(ほかの選手をタップしてかえてもOK)。強い選手が出たら<b>自動で入れかえ</b>、弱かったらそのまま。 まわしている間に もう一度 ボタンを おすと、すぐ けっかが出る(来る選手は かわらない)。 能力は5つ(シュート・ドリブル・パス・守備・フィジカル。GK はセーブ・はんのう・キック・パス・フィジカル)で、5つの平均が「総合」。 <b>PK勝負</b>・<b>フリーキック</b>は、決まれば 大当たり！(A 以上か、いまの選手より ランクが2つ以上 上) 止められたら ざんねん…。 <b>ドパボール</b>の予告ランプが<span style="color:#ff5252">赤</span>・<span style="color:#ffc400">金</span>・<span class="rainbow-txt">虹</span>なら期待大！ ランプの色が<b>ランクアップ</b>することも！ 「ランプを なんども タップ!」が出たら、ランプを タップしよう！<br>
          まわす前に<b>ボタンが光る</b>・<b>カットイン</b>(監督・キャプテン・スカウト)・<b>ステップアップ</b>・<b>ボール落下</b>・<b>ドリブル突破</b>・<b>実況</b>・<b>もう一丁!</b>・<b>PK勝負</b>・<b>フリーキック</b>・画面がまっ暗になる<b>フリーズ</b>…が出たらチャンス！
          リーチで<b>シュート!</b>ボタンが出たら、タップしてね。
          <span style="color:#ffc400">金色</span>が出たら A か S、<span class="rainbow-txt">虹色</span>が出たら S 確定！ <span style="color:#ff5252">赤</span>はハズレることもある。</li>
        <li>8人制(GK1・DF3・MF3・FW1)、前半15分・後半15分。8人の総合を たした数が「<b>チーム力</b>(合計)」。試合の前に、あいての選手の強さと合計も見られる。 合計が大きいほうが勝ちやすいけど、「<b>きょうの調子</b>」(合計に たされる数。試合ごとに かわる)しだいで 負けることも…！ さいごまで ハラハラ！ 「<b>スキップして けっかを見る</b>」をおすと、試合を とばして すぐ けっかが見られる(けっかは同じ)。</li>
        <li>算数をといてガチャを引いたら <b>大会チャレンジ</b>！ 世田谷大会 → 東京都大会 → 全国大会と、<b>勝つかぎり つぎの試合へどんどん進む</b>。負けたらチャレンジ終了。優勝した大会があれば「<b>イエーイ!!</b>」。 また算数で強くなって、世田谷大会1回戦から もう一度チャレンジ！(選手は そのまま) <b>このチームで</b> いちど優勝した大会(世田谷大会・東京都大会)は、つぎからは <b>ダイジェスト</b>！ けっかが どんどん出る。負けたら そこで止まって、その試合の けっかが見られる。「はじめから」で チームを作りなおしたら、また ふつうの試合から。</li>
      </ol>
      <p class="note">問題は毎回ちがう数字で作られるので、答えをおぼえることはできません。ニガテなジャンルほど出やすくなります。</p>`;
    show("s-info");
  }
  function record() {
    const rows = Q.GENRES.map(g => { const s = S.stats[g] || { n: 0, c: 0 }; return { g, n: s.n, c: s.c, r: s.n ? s.c / s.n : -1 }; })
      .sort((a, b) => (a.r < 0) - (b.r < 0) || a.r - b.r);
    const rate = S.total ? Math.round(S.correct / S.total * 100) : 0;
    $("info-body").innerHTML = `<h2>きろく</h2>
      <div class="rec-top">さいこう記録: <b>${S.best >= 0 ? bestLabel(S.best) : "まだなし"}</b><br>優勝: 世田谷大会 <b>${S.titles[0]}回</b>・東京都大会 <b>${S.titles[1]}回</b>・日本一 <b>${S.titles[2]}回</b><br>算数: <b>${S.correct} / ${S.total}</b> 問正解(${rate}%)</div>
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
  // 予告ランプを タップ: 「ランプを なんども タップ!」の場面では ゲージが たまる。まわしていない間は ドパボールが ひとこと
  $("slot-lamp").addEventListener("pointerdown", e => { if (TAP) { e.preventDefault(); TAP(); } else lampPoke(); });
  $("btn-to-match").onclick = () => { if (RL && performance.now() - RL.end < 400) return; startMatch(); };   // けっかが出た すぐあとの 2度おしでは 進まない
  $("btn-m-skip").onclick = skipMatch;
  $("btn-end-new").onclick = () => { ac(); hub(); };   // 同じチームで、世田谷大会1回戦から もう一度
  $("btn-end-title").onclick = title;
  const sb = $("btn-sound"); sb.textContent = S.sound ? "🔊" : "🔇";
  sb.onclick = () => { S.sound = !S.sound; sb.textContent = S.sound ? "🔊" : "🔇"; save(); if (S.sound) SFX.good(); };

  title();
  window.__dopa = { S: () => S, QZ: () => QZ, Q, rollPlayer, teamPower, teamSum, fitWide, fitChoices, ladder: renderLadder, ladderWin };   // 動作確認用
  // 動作確認用(?demo のときだけ): 例 __dopa.force({ tier: 6, btn: "rainbow", plan: { freeze: true } })
  if (DEMO) window.__dopa.force = o => {
    FXF = o.plan || null; const tk = S.run && S.run.tickets[S.run.tIdx];
    if (tk && o.tier != null) { tk.tier = o.tier; tk.btn = o.btn || null; }
    if (RL && !RL.busy) roulRender();
  };
  if (DEMO) window.__dopa.fx = { press: fxPress, cut: fxCut, steps: fxSteps, crowd: fxCrowd, pk: fxPK, fk: fxFK, drop: fxDrop, dribble: fxDribble, lift: fxLift, ouen: fxOuen, telop: fxTelop, push: fxPush, unveil: fxUnveil, edge, shake, burst, plan: fxPlan, tier: fxTier, FXP, tierW, lamp: lampShow, lampPlan, lampSet, lampRes, ball: dopaBall, LORD, LFX, LAMP_SAY, LAMP_RES, LAMP_IDLE, LAMP_POKE };
})();
