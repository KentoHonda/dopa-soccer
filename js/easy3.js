// やさしい問題 その3: 図形のなかま
// (図形の数・まわりの長さ・円と球・つみ木・立体・サイコロ・展開図・紙おり・ぼうの数・図形の規則・ぬり分け)
(function (global) {
  "use strict";
  const Q = global.Q, { ri, pick, shuffle, sum, build, buildStr, SV, withAim, iso, figBalls, figGrid, figMatch, DIE, dieT, DOTS, figDotSeq, NURI, nuriCount, fold, turnNet, figNet } = Q._h;
  const { reg, withHints, nums, tbl } = Q._e;
  const ord = a => a.slice().sort((x, y) => x - y);
  const C2 = n => n * (n - 1) / 2;
  const D16 = [1, 2, 3, 4, 5, 6];
  // まちがい選択肢を4つえらぶ(questions.js の 図形のなかまの zSpread と同じ)。よくあるまちがいを「答えより小さい・大きい」に分けて、
  // 答えより下に来る数を くじで決める(答えが いつも大きさの順で同じあたりに来ないように)。たりない分は 答えに近い数でうめる
  function spread(ans, ws) {
    const ok = w => Number.isInteger(w) && w > 0 && w !== ans, W = [...new Set(ws.filter(ok))], all = [ans, ...W];
    let step = ans >= 300 ? 10 : ans >= 80 ? 5 : ans >= 25 ? 2 : 1;
    if (ans >= 20 && all.every(v => v % 10 === 0)) step = 10; else if (all.every(v => v % 2 === 0) && step % 2) step *= 2;
    const nearLo = [1, 2, 3, 4].map(k => ans - k * step).filter(w => ok(w) && !W.includes(w)), nearHi = [1, 2, 3, 4, 5, 6, 7, 8].map(k => ans + k * step).filter(w => !W.includes(w));
    const Wlo = shuffle(W.filter(w => w < ans)), Whi = shuffle(W.filter(w => w > ans)), b = ri(0, 4), nLo = Math.min(b, Wlo.length), nHi = Math.min(4 - b, Whi.length);
    const out = Wlo.slice(0, nLo).concat(Whi.slice(0, nHi)), rest = shuffle(Wlo.slice(nLo).concat(Whi.slice(nHi)));
    while (out.length < Math.min(2, W.length)) out.push(rest.shift());   // よくあるまちがいは 少なくとも2つ(あれば)
    while (out.length < 4) out.push(out.filter(w => w < ans).length < b && nearLo.length ? nearLo.shift() : nearHi.shift());
    return shuffle(out);
  }

  /* ---------- 図形の数(大きさごとに数える) ---------- */
  function figApex(n) {
    const W = 240, H = 130, p = 10; let b = `<line x1="${p}" y1="${H - p}" x2="${W - p}" y2="${H - p}"/>`;
    for (let i = 0; i < n; i++) b += `<line x1="${W / 2}" y1="${p}" x2="${(p + i * (W - 2 * p) / (n - 1)).toFixed(1)}" y2="${H - p}"/>`;
    return SV(W, H, `<g stroke="#1d2b4f" stroke-width="2.2">${b}</g>`, 260);
  }
  reg("図形の数", [1, 2], (lv, kind) => {
    const G = "図形の数", t = kind === "rect" ? 0 : kind === "tri" ? 1 : ri(0, lv === 1 ? 1 : 2);
    // ホップは「小さい形から じゅんに」、ステップは「大きさを決めて、ずらして数える」
    const A1 = ["大きさのちがう形がかくれている", "いちばん小さい形から じゅんに数えよう。つぎは となりと合わせた形…と、大きさを1つずつ ふやしていこう。"];
    if (t === 0) {
      const n = lv === 1 ? ri(2, 3) : ri(4, 5), ans = n * (n + 1) / 2;
      return withAim(withHints(build(G, lv, `下の図は、正方形が${n}こ、横一列にならんだ図です。<br>この図の中に、長方形(正方形もふくむ)は全部でいくつありますか。`, ans, spread(ans, [n, 2 * n, ans - 1, ans + 1, n * n]), "こ",
        `正方形いくつ分の大きさかで分けて数える。${nums(1, n).map(k => `${k}こ分: ${n - k + 1}こ`).join("、")}。${nums(1, n).reverse().join("＋")}＝<b>${ans}こ</b>。`, figGrid(1, n)),
        `小さい正方形1こ分だけでなく、${nums(2, n).map(k => k + "こ分").join("・")}の長方形もあるよ。`, `大きさごとに分けて数えよう。正方形1こ分は${n}こ。`),
        ...(lv === 1 ? A1 : ["正方形が多くて 数えもれしやすい", "大きさを1つ決めたら、その形を 左はしから1こずつ右へずらして数えよう。大きさがかわると、数はどうかわる?"]));
    }
    if (t === 1) {
      const n = lv === 1 ? 3 : ri(4, 5), ans = C2(n);
      return withAim(withHints(build(G, lv, `下の図のように、1つの点から${n}本の直線を引き、その下に横の直線を1本引きました。<br>この図の中に、三角形は全部でいくつありますか。`, ans, spread(ans, [n - 1, n, ans - 1, ans + 1, 2 * (n - 1)]), "こ",
        `いちばん小さい三角形いくつ分かで分けて数える。${nums(1, n - 1).map(k => `${k}つ分: ${n - k}こ`).join("、")}。${nums(1, n - 1).reverse().join("＋")}＝<b>${ans}こ</b>。`, figApex(n)),
        `小さい三角形だけでなく、${nums(2, n - 1).map(k => k + "つ").join("・")}あわせた大きい三角形もあるよ。`, `大きさごとに分けて数えよう。いちばん小さい三角形は${n - 1}こ。`),
        ...(lv === 1 ? A1 : ["線が多くて 数えもれしやすい", "大きさを1つ決めたら、その三角形を 左はしから じゅんに右へずらして数えよう。大きさがかわると、数はどうかわる?"]));
    }
    const [r, c] = pick([[2, 2], [2, 3]]), big = (r - 1) * (c - 1), ans = r * c + big;
    return withAim(withHints(build(G, 2, `下の図のように、たて${r}マス・横${c}マスの正方形のマス目があります。<br>この図の中に、<b>正方形</b>は全部でいくつありますか。`, ans, spread(ans, [r * c, ans + 1, ans - 1, C2(r + 1) * C2(c + 1), r * c + 2 * big + 1]), "こ",
      `大きさごとに数える。小さい正方形(1×1)が${r * c}こ、2×2の正方形が${big}こ。${r * c}＋${big}＝<b>${ans}こ</b>。`, figGrid(r, c)),
      "小さい正方形のほかに、4つあわせた大きい正方形もあるよ。", `2×2の正方形は、どこにいくつあるかな。`),
      "正方形だけを数える", "長方形は数えないよ。小さい正方形と、それを合わせた大きい正方形に分けて、大きさごとに数えよう。");
  }, [[/三角形/, "tri"], [/長方形/, "rect"]]);

  /* ---------- まわりの長さ ---------- */
  function figGridShape(W, H, notch) {   // 1cm方眼の上の W×H の形。notch=[cw, ch] なら右上を切りとる
    const s = 26, p = 12, X = i => p + i * s, Y = j => p + j * s, [cw, ch] = notch || [0, 0];
    const pts = (notch ? [[0, 0], [W - cw, 0], [W - cw, ch], [W, ch], [W, H], [0, H]] : [[0, 0], [W, 0], [W, H], [0, H]]).map(([i, j]) => X(i) + "," + Y(j)).join(" ");
    let g = `<polygon points="${pts}" fill="#e7f0ff"/>`;
    for (let i = 0; i <= W; i++) g += `<line x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${Y(H)}" stroke="#c9d3ec" stroke-width="1"/>`;
    for (let j = 0; j <= H; j++) g += `<line x1="${X(0)}" y1="${Y(j)}" x2="${X(W)}" y2="${Y(j)}" stroke="#c9d3ec" stroke-width="1"/>`;
    g += `<polygon points="${pts}" fill="none" stroke="#1d2b4f" stroke-width="3"/><text x="${X(0.5)}" y="${Y(H) + 17}" font-size="13" font-weight="800" text-anchor="middle" fill="#c0392b">1cm</text>`;
    return SV(X(W) + p, Y(H) + 24, g, Math.min((X(W) + p) * 1.3, 320));
  }
  function figSq2(a) {
    const s = 70, p = 12;
    return SV(2 * s + 2 * p, s + 2 * p + 16, `<rect x="${p}" y="${p}" width="${s}" height="${s}" fill="#e7f0ff" stroke="#1d2b4f" stroke-width="2.5"/><rect x="${p + s}" y="${p}" width="${s}" height="${s}" fill="#e7f0ff" stroke="#1d2b4f" stroke-width="2.5"/><text x="${p + s / 2}" y="${p + s + 16}" font-size="14" font-weight="800" text-anchor="middle" fill="#c0392b">${a}cm</text>`, 220);
  }
  reg("まわりの長さ", [1, 2], (lv, kind) => {
    const G = "まわりの長さ";
    if (lv === 1) {
      let W, H; do { W = ri(2, 6); H = ri(1, 4); } while (W === H);
      const ans = 2 * (W + H);
      return withAim(withHints(build(G, 1, `1目もりが1cmの方眼に、長方形をかきました。<br>この長方形のまわりの長さは何cmですか。`, ans, spread(ans, [W * H, W + H, 2 * W + H, ans + 2, ans - 2]), "cm",
        `横が${W}cm、たてが${H}cm。まわりは 横・たて・横・たて で ${W}＋${H}＋${W}＋${H}＝<b>${ans}cm</b>。`, figGridShape(W, H)),
        "まわりの線の上の目もりを、指でなぞりながら数えよう。", `横${W}cmが2本、たて${H}cmが2本。`),
        "ふちを ぐるっと1しゅうした長さ", "長方形の中の ひろさではなく、ふちの線の長さだよ。辺は何本あって、同じ長さの辺は どれかな?");
    }
    if (kind === "row" || (kind !== "shift" && Math.random() < 0.5)) {   // 3問目・4問目が「辺をうつす」形(shift)なら、ステップも へこんだ形にそろえる
      const a = ri(3, 9), ans = 6 * a;
      return withAim(withHints(build(G, 2, `1辺${a}cmの正方形を2まい、横にすきまなくならべて長方形を作りました。<br>この長方形のまわりの長さは何cmですか。`, ans, spread(ans, [8 * a, 4 * a, 7 * a, 3 * a, ans + a]), "cm",
        `できた長方形は、横が ${a}×2＝${2 * a}cm、たてが${a}cm。まわりは ${2 * a}＋${a}＋${2 * a}＋${a}＝<b>${ans}cm</b>。(正方形2まいのまわりをたした ${8 * a}cm だと、くっついた辺も数えてしまう)`, figSq2(a)),
        "くっついたところの辺は、まわりに入るかな?", `長方形の横は${2 * a}cm、たては${a}cm。`),
        "くっついた辺がある", "ならべてできた 大きな形の ふちだけを、指でなぞろう。なぞった辺の長さだけを たそう。");
    }
    const W = ri(4, 6), H = ri(3, 4), cw = ri(1, 2), ch = ri(1, H - 2), ans = 2 * (W + H);
    // 解説の図: へこんだ2本の辺(赤)を、点線のところへ ずらすと長方形になる
    const s = 26, p = 12, X = i => p + i * s, Y = j => p + j * s, ex = (W - cw), dash = (x1, y1, x2, y2) => `<line x1="${X(x1)}" y1="${Y(y1)}" x2="${X(x2)}" y2="${Y(y2)}" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4"/>`;
    const exFig = SV(X(W) + p, Y(H) + p, `<polygon points="${[[0, 0], [ex, 0], [ex, ch], [W, ch], [W, H], [0, H]].map(([i, j]) => X(i) + "," + Y(j)).join(" ")}" fill="#e7f0ff" stroke="#1d2b4f" stroke-width="3"/>` +
      `<line x1="${X(ex)}" y1="${Y(ch)}" x2="${X(W)}" y2="${Y(ch)}" stroke="#c0392b" stroke-width="5"/><line x1="${X(ex)}" y1="${Y(0)}" x2="${X(ex)}" y2="${Y(ch)}" stroke="#c0392b" stroke-width="5"/>` +
      dash(ex, 0, W, 0) + dash(W, 0, W, ch), Math.min((X(W) + p) * 1.2, 260)) + `<div class="figcap">赤い2本の辺を 点線のところへ ずらすと、長方形になる</div>`;
    return withAim(withHints(build(G, 2, `1目もりが1cmの方眼に、図のような形をかきました。<br>この形のまわりの長さは何cmですか。`, ans, spread(ans, [ans - 2, ans - 4, ans + 2, W * H - cw * ch, ans - 2 * ch]), "cm",
      `へこんだところの2本の辺を、外がわにずらすと、横${W}cm・たて${H}cmの長方形のまわりと同じ長さになる。${W}＋${H}＋${W}＋${H}＝<b>${ans}cm</b>。<div>${exFig}</div>`, figGridShape(W, H, [cw, ch])),
      "へこんだところの辺を、外がわにずらしてみよう。どんな形になる?", `大きな長方形(横${W}cm・たて${H}cm)のまわりと同じになるよ。`),
      "かどが へこんだ形", "横の辺と たての辺に分けて考えよう。上がわの横の辺を ぜんぶ合わせると、下の辺とくらべて どうなるかな?");
  }, [[/横一列/, "row"], [/切り取|階だん|図のような形/, "shift"]]);

  /* ---------- 円と球(半径と直径) ---------- */
  function figCircle(lab, kind) {
    const R = 50, c = 62; let g = `<circle cx="${c}" cy="${c}" r="${R}" fill="#e7f0ff" stroke="#1d2b4f" stroke-width="2.5"/><circle cx="${c}" cy="${c}" r="3" fill="#1d2b4f"/>`;
    g += kind === "r" ? `<line x1="${c}" y1="${c}" x2="${c + R}" y2="${c}" stroke="#c0392b" stroke-width="3"/><text x="${c + R / 2}" y="${c - 9}" font-size="14" font-weight="800" text-anchor="middle" fill="#c0392b">${lab}</text>`
      : `<line x1="${c - R}" y1="${c}" x2="${c + R}" y2="${c}" stroke="#c0392b" stroke-width="3"/><text x="${c}" y="${c - 9}" font-size="14" font-weight="800" text-anchor="middle" fill="#c0392b">${lab}</text>`;
    return SV(2 * c, 2 * c, g, 150);
  }
  reg("円と球", [1, 2], (lv, kind) => {
    const G = "円と球", A1 = ["半径と直径のちがい", "半径は 中心から まわりまで、直径は 中心を通って はしからはしまで。図の円で 両方を指でなぞって、くらべよう。"];
    if (lv === 1) {
      if (kind === "rad" || Math.random() < 0.5) {   // ジャンプが「半径」なら、半径→直径をホップに
        const r = ri(2, 9), ans = 2 * r;
        return withAim(withHints(build(G, 1, `図の円の半径は${r}cmです。<br>この円の直径は何cmですか。`, ans, spread(ans, [r, r + 2, 3 * r, 4 * r, ans + 1]), "cm",
          `直径は、円の中心を通って、はしからはしまで引いた線。半径の2つ分なので ${r}×2＝<b>${ans}cm</b>。`, figCircle(`${r}cm`, "r")),
          "直径は、半径いくつ分の長さかな。", "直径＝半径×2。"), ...A1);
      }
      const r = ri(2, 9), d = 2 * r;
      return withAim(withHints(build(G, 1, `図の円の直径は${d}cmです。<br>この円の半径は何cmですか。`, r, spread(r, [d, 2 * d, r + 1, r - 1, d + 2]), "cm",
        `半径は直径の半分。${d}÷2＝<b>${r}cm</b>。`, figCircle(`${d}cm`, "d")),
        "半径は、中心から円のまわりまでの長さ。直径とくらべると?", "半径＝直径÷2。"), ...A1);
    }
    if (kind !== "rad" && Math.random() < 0.5) {
      const d = ri(2, 8), n = ri(2, 4), ans = d * n;
      return withAim(withHints(build(G, 2, `直径${d}cmのボールを、図のように箱の中に横一列に${n}こ、ぴったり入れました。<br>箱の横の長さ(内がわ)は何cmですか。`, ans, spread(ans, [d * (n - 1), d + n, d * n / 2, 2 * d * n, ans + d]), "cm",
        `箱の横の長さは、ボールの直径${n}こ分。${d}×${n}＝<b>${ans}cm</b>。`, figBalls(1, n) + `<div class="figcap">ボール1この直径は${d}cm</div>`),
        "箱の横には、ボールの直径がいくつならんでいるかな。", `直径${d}cmが${n}こ分。`),
        "ボールが 横にならんでいる", "箱の横の長さを、ボール1こずつに 区切ってみよう。区切った1つ分は、何cmかな?");
    }
    const r = ri(2, 6), n = ri(2, 3), ans = 2 * r * n;
    return withAim(withHints(build(G, 2, `半径${r}cmのボールを、図のように箱の中に横一列に${n}こ、ぴったり入れました。<br>箱の横の長さ(内がわ)は何cmですか。`, ans, spread(ans, [r * n, 2 * r, r * (n + 1), 4 * r * n, ans + 2 * r, 2 * r * (n - 1)]), "cm",
      `ボール1この直径は ${r}×2＝${2 * r}cm。箱の横は直径${n}こ分なので ${2 * r}×${n}＝<b>${ans}cm</b>。`, figBalls(1, n) + `<div class="figcap">ボール1この半径は${r}cm</div>`),
      "まず、ボール1この直径を考えよう。", `直径は ${r}×2＝${2 * r}cm。それが${n}こ分。`),
      "ボールが 横にならんでいる", "箱の横の長さを、ボール1こずつに 区切ってみよう。ボール1こが使っている長さは、円のどこの長さと同じかな?");
  }, [[/半径/, "rad"]]);

  /* ---------- つみ木(だんごとに数える) ---------- */
  const cubesOf = H => { const c = []; H.forEach((row, y) => row.forEach((h, x) => { for (let z = 0; z < h; z++) c.push({ x, y, z }); })); return c; };
  const hiddenN = H => { let k = 0; H.forEach((row, y) => row.forEach((h, x) => { for (let z = 0; z < h; z++) if (z + 1 < h && (row[x + 1] || 0) > z && ((H[y + 1] || [])[x] || 0) > z) k++; })); return k; };
  const layers = H => { const m = Math.max(...H.flat()), out = []; for (let z = 0; z < m; z++) out.push(H.flat().filter(h => h > z).length); return out; };
  reg("つみ木", [1, 2], lv => {
    const G = "つみ木";
    for (;;) {
      let H;
      if (lv === 1) { const n = ri(3, 4); H = [nums(1, n).map(() => ri(1, 3)).sort((a, b) => b - a)]; if (H[0][0] < 2) continue; }   // 右ほどひくい(上の面がかくれない)
      else {   // 手前・右ほどひくい(上の面が全部見える)。見えない積み木が1こ以上
        const c = ri(2, 3), top = nums(1, c).map(() => ri(1, 3)).sort((a, b) => b - a), bot = [];
        top.forEach((h, x) => bot.push(ri(1, Math.min(h, x ? bot[x - 1] : 3))));
        H = [top, bot]; if (hiddenN(H) < 1 || sum(H.flat()) > 10) continue;
      }
      const ans = sum(H.flat()), L = layers(H), hid = hiddenN(H);
      return withAim(withHints(build(G, lv, `同じ大きさの立方体の積み木を、図のように積みました。${lv === 2 ? "見えないところにも、積み木がつまっています(下に何もないところには積めません)。" : ""}<br>積み木は全部で何こありますか。`, ans,
        spread(ans, [ans - hid || ans + 2, ans + 1, ans - 1, L[0], ans + 2]), "こ",
        `だんごとに数える。${L.map((v, i) => `${i + 1}だん目(下から): ${v}こ`).join("、")}。${L.join("＋")}＝<b>${ans}こ</b>。${hid ? `見えない積み木が${hid}こある。` : ""}`, iso(cubesOf(H), 30, 220)),
        lv === 1 ? "1つのたてのならびごとに、何こ積んであるか数えよう。" : "いちばん下のだんに、何こならんでいるかな。見えないところも考えよう。",
        "下から1だん目、2だん目…と、だんごとに数えてたそう。"),
        ...(lv === 1 ? ["数える じゅんばんを決める", "あちこち数えると、2回数えたり わすれたりするよ。どこから どのじゅんに数えるかを、先に決めよう。"]
          : ["見えない積み木がある", "上に積み木があるのに 下が見えないところを さがそう。下に何もないと 積めないから、そこには…?"]));
    }
  });

  /* ---------- 立体(かけ算で数える) ---------- */
  reg("立体", [1, 2], (lv, kind) => {
    const G = "立体";
    if (lv === 1) {
      const a = ri(2, 3), b = ri(2, 4), ans = a * b, H = nums(1, a).map(() => nums(1, b).map(() => 1));
      return withAim(withHints(build(G, 1, `同じ大きさの立方体の積み木を、図のように1だんだけならべました。<br>積み木は全部で何こありますか。`, ans, spread(ans, [a + b, ans + 1, ans - 1, 2 * (a + b), ans + a]), "こ",
        `たてに${a}こ、横に${b}こならんでいる。${b}×${a}＝<b>${ans}こ</b>。(1こずつ数えなくても、かけ算で数えられる)`, iso(cubesOf(H), 30, 220)),
        "たてに何こ、横に何こならんでいるかな。", `横${b}こが${a}列。かけ算で数えよう。`),
        "同じ数ずつ ならんでいる", "1こずつ数えなくても、まとまりで数えられるよ。どこを1つのまとまりにすると 数えやすいかな?");
    }
    if (kind === "paint" || Math.random() < 0.5) {   // 3問目・4問目が「色をぬった立方体」なら、ステップは だんの重なった直方体にそろえる
      const b = ri(2, 3), a = 2, ans = 2 * a * b, H = nums(1, a).map(() => nums(1, b).map(() => 2));
      return withAim(withHints(build(G, 2, `同じ大きさの立方体の積み木を、図のように2だん積みました(見えないところにもつまっています)。<br>積み木は全部で何こありますか。`, ans, spread(ans, [a * b, a * b + 2, ans - 1, ans + a * b, a + b + 2]), "こ",
        `1だんに ${b}×${a}＝${a * b}こ。それが2だんなので ${a * b}×2＝<b>${ans}こ</b>。`, iso(cubesOf(H), 30, 220)),
        "1だんに何こあるかを先に考えよう。", `1だんに${a * b}こ。それが何だん?`),
        "だんが 重なっている", "見えないところも つまっているよ。だんごとに切って、それぞれのだんが どんな形か 思いうかべよう。");
    }
    const n = ri(2, 3), ans = nums(1, n).reduce((s, k) => s + k * k, 0), H = nums(1, n).map((_, y) => nums(1, n).map((_, x) => n - Math.max(x, y)));
    return withAim(withHints(build(G, 2, `同じ大きさの立方体の積み木を、図のように${n}だんのピラミッドの形に積みました(見えないところにもつまっています)。<br>積み木は全部で何こありますか。`, ans, spread(ans, [nums(1, n).reduce((s, k) => s + k, 0), n * n, ans - 1, ans + 1, n * n * n]), "こ",
      `だんごとに数える。上から ${nums(1, n).map(k => `${k}だん目: ${k}×${k}＝${k * k}こ`).join("、")}。${nums(1, n).map(k => k * k).join("＋")}＝<b>${ans}こ</b>。`, iso(cubesOf(H), 30, 220)),
      "いちばん上のだんから、1だんずつ何こあるか考えよう。", "どのだんも、たてと横に同じ数ずつならんだ正方形の形だよ。"),
      "だんごとに 数がちがう", "見えない中まで つまっているよ。だんごとに切って、上から見た形を ノートにかいてみよう。");
  }, [[/色をぬ/, "paint"]]);

  /* ---------- サイコロ(向かい合う面の和は7) ---------- */
  reg("サイコロ", [1, 2], lv => {
    const G = "サイコロ", d = dieT(), fig = iso([{ x: 0, y: 0, z: 0, t: d, col: DIE }], 56, 150), note = "サイコロは、向かい合う面の目をたすと7になります。";
    if (lv === 1) {
      const ans = 7 - d[0];
      return withAim(withHints(buildStr(G, 1, `${note}<br>図のサイコロで、ゆかについている面(下の面)の目はいくつですか。`, String(ans), D16.filter(v => v !== ans).map(String),
        `下の面は、上の面(${d[0]})と向かい合っている。だから 7−${d[0]}＝<b>${ans}</b>。`, fig, ord),
        "下の面と向かい合っているのは、どの面かな。", `上の面は${d[0]}。たして7になる数は?`),
        "向かい合う面の組を使う", "見えない面の目は、その面と向かい合う面の目から わかるよ。手にサイコロを もったつもりで、組になる面を 思いうかべよう。");
    }
    // ステップ: 見えない3つの面(4問目の「かくれた面」につなぐ)。面の名前は出さず、どれと向かい合うかを自分でさがす
    const ans = 21 - sum(d);
    return withAim(withHints(build(G, 2, `${note}<br>図のサイコロで、<b>見えていない3つの面</b>の目をたすといくつですか。`, ans,
      spread(ans, [sum(d), 21, 7, 14 - d[0] - d[1], 14 - d[1] - d[2], ans + 1, ans - 1]), "",
      `見えない3つの面は、見えている ${d[0]}・${d[1]}・${d[2]} の面と1つずつ向かい合っている。7−${d[0]}＝${7 - d[0]}、7−${d[1]}＝${7 - d[1]}、7−${d[2]}＝${7 - d[2]}。${7 - d[0]}＋${7 - d[1]}＋${7 - d[2]}＝<b>${ans}</b>。(サイコロの目を全部たした21から、見えている ${sum(d)} をひいても同じ)`, fig),
      "見えない3つの面は、見えている面のどれと向かい合っているかな。", "向かい合う面の目は、7から見えている目をひくと出る。3つ分出して たそう。"),
      "見えない面が いくつもある", "見えない面ごとに、向かい合う 見えている面を さがして 線でむすぼう。組ごとに考えてから たそう。");
  });

  /* ---------- 展開図(十字の形のサイコロ) ---------- */
  const CROSS = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]];   // 0と5が上下の出っぱり、1〜4がまっすぐな列
  reg("展開図", [1, 2], lv => {
    const G = "展開図", cells = turnNet(CROSS), face = fold(cells), pairs = shuffle([[1, 6], [2, 5], [3, 4]]).map(shuffle), val = f => pairs[f >> 1][f & 1];
    const q = lv === 1 ? pick([1, 2, 3, 4]) : pick([0, 5]), o = face.indexOf(face[q] ^ 1), lab = cells.map(() => ""), ans = val(face[q]);
    lab[q] = "?"; lab[o] = String(val(face[o]));
    // ほかの面にも数を2つ書く(数が1つだけだと、向かい合う面をさがさなくても 7−その数 で答えが出てしまう)
    if (lv === 2) shuffle([1, 2, 3, 4]).slice(0, 2).forEach(i => lab[i] = String(val(face[i])));
    else shuffle([0, 1, 2, 3, 4, 5].filter(i => i !== q && i !== o)).slice(0, 2).forEach(i => lab[i] = String(val(face[i])));
    const why = lv === 1 ? "まっすぐ4つならんだ面は、1つとばしの面どうしが向かい合う(組み立てると、1つ目と3つ目、2つ目と4つ目が向かい合う)。" : "まっすぐな列から、同じ面の上と下に出っぱった2つの面は、組み立てると上と下になって向かい合う。";
    return withAim(withHints(buildStr(G, lv, `下の図は、サイコロの展開図です。サイコロは、向かい合う面の目をたすと7になります。<br>「?」の面に入る目はいくつですか。`, String(ans), D16.filter(v => v !== ans).map(String),
      `${why}「?」と向かい合うのは ${lab[o]} の面(色をつけた面)なので、7−${lab[o]}＝<b>${ans}</b>。${figNet(cells, lab, [q, o])}`, figNet(cells, lab), ord),
      lv === 1 ? "まっすぐ4つならんだ面で、「?」から1つとばした面をさがそう。" : "「?」の面は、組み立てるとどこに来るかな。もう1つの出っぱりとくらべよう。",
      "「?」と向かい合う面の目がわかったら、7からひこう。"),
      ...(lv === 1 ? ["組み立てたときに 向かい合う面", "まっすぐ ならんだ面を、くるっと丸めて わっかにするところを 思いうかべよう。「?」の反対がわに来るのは どの面かな?"]
        : ["「?」が 出っぱった面にある", "まっすぐな列を丸めて つつにしたところを 思いうかべよう。出っぱった面は、つつの どこに ふたをするかな?"]));
  });

  /* ---------- 紙おり(重なった数だけあながあく) ---------- */
  function figPaper(folds, holes, open) {
    const S = 120, p = 12, w = open ? S : S / 2, h = open ? S : folds === 1 ? S : S / 2;
    const mir = open ? holes.flatMap(([x, y]) => folds === 1 ? [[x, y], [S - x, y]] : [[x, y], [S - x, y], [x, S - y], [S - x, S - y]]) : holes;
    let g = `<rect x="${p}" y="${p}" width="${w}" height="${h}" fill="#fff8e1" stroke="#1d2b4f" stroke-width="2.5"/>`;
    const dash = (x1, y1, x2, y2) => `<line x1="${p + x1}" y1="${p + y1}" x2="${p + x2}" y2="${p + y2}" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>`;
    if (open) { g += dash(S / 2, 0, S / 2, S); if (folds === 2) g += dash(0, S / 2, S, S / 2); }
    else { g += dash(w, 0, w, h) + `<text x="${p + w + 5}" y="${p + 14}" font-size="13" font-weight="800" fill="#c0392b">おり目</text>`; if (folds === 2) g += dash(0, h, w, h); }
    mir.forEach(([x, y]) => g += `<circle cx="${p + x}" cy="${p + y}" r="6" fill="#1d2b4f"/>`);
    return SV(p + w + (open ? p : 50), p + h + p, g, open ? 150 : 170);
  }
  // 4問目用: 2回おった紙(右と下の辺が おり目)。おり目の線の上の あな(右の辺・下の辺・右下のかど)も かく
  function figPaperLine(holes, open) {
    const S = 120, p = 12, w = open ? S : S / 2, h = w;
    const dash = (x1, y1, x2, y2) => `<line x1="${p + x1}" y1="${p + y1}" x2="${p + x2}" y2="${p + y2}" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>`;
    const lab = (x, y) => `<text x="${p + x}" y="${p + y}" font-size="13" font-weight="800" fill="#c0392b">おり目</text>`;
    let g = `<rect x="${p}" y="${p}" width="${w}" height="${h}" fill="#fff8e1" stroke="#1d2b4f" stroke-width="2.5"/>`;
    g += open ? dash(S / 2, 0, S / 2, S) + dash(0, S / 2, S, S / 2) : dash(w, 0, w, h) + dash(0, h, w, h) + lab(w + 10, 16) + lab(2, h + 22);
    const pts = open ? [...new Set(holes.flatMap(([x, y]) => [[x, y], [S - x, y], [x, S - y], [S - x, S - y]]).map(q => q.join(",")))].map(k => k.split(",").map(Number)) : holes;
    pts.forEach(([x, y]) => g += `<circle cx="${p + x}" cy="${p + y}" r="6" fill="#1d2b4f"/>`);
    return SV(p + w + (open ? p : 56), p + h + (open ? p : 30), g, open ? 150 : 180);
  }
  reg("紙おり", [1, 2, 4], lv => {
    const G = "紙おり";
    if (lv === 4) {   // ジャンプ: おり目の線の上の あなは、広げると線の両がわが1つにつながる(4こではなく2こ。かどは1こ)
      for (;;) {
        const a = ri(1, 2), b = ri(1, 2), c = Math.random() < 0.3 ? 1 : 0, holes = [], far = pt => holes.every(([x, y]) => Math.hypot(x - pt[0], y - pt[1]) > 18);
        for (let t = 0; t < 40 && holes.length < a; t++) { const pt = [ri(14, 40), ri(14, 40)]; if (far(pt)) holes.push(pt); }
        for (let t = 0; t < 40 && holes.length < a + b; t++) { const v = ri(14, 40), pt = Math.random() < 0.5 ? [60, v] : [v, 60]; if (far(pt)) holes.push(pt); }
        if (holes.length < a + b) continue;
        if (c) holes.push([60, 60]);
        const k = a + b + c, ans = 4 * a + 2 * b + c;
        return withAim(withHints(build(G, 4, `正方形の紙を、半分に2回(たてに半分、さらに横に半分)おりました。<br>図の●のところに、あなを${k}こあけました(<b>おり目の線の上</b>にあけたあなもあります)。紙を広げると、あなは全部でいくつありますか。`, ans,
          spread(ans, [4 * k, k, 4 * a + b + c, 4 * a, 2 * k, 4 * a + 4 * b + c]), "こ",
          `紙は4まいかさなっている。おり目の線の上にない あな(${a}こ)は、4まいの紙にあくので 4×${a}＝${4 * a}こ。おり目の線の上の あな(${b}こ)は、広げると線の両がわが つながって1つのあなになるので、1こにつき2こで 2×${b}＝${2 * b}こ。` +
          (c ? `2本のおり目が交わる かどの あなは、広げると まん中に1こ。${4 * a}＋${2 * b}＋1＝<b>${ans}こ</b>。` : `${4 * a}＋${2 * b}＝<b>${ans}こ</b>。`) + figPaperLine(holes, true), figPaperLine(holes, false)),
          "おり目の線の上に あけたあなは、広げるとどうなるかな。1回だけ広げた図をかいてみよう。",
          `線の両がわの半分どうしが くっついて、1つのあなになる。だから4こではなく2こ。${c ? "2本のおり目が交わる かどのあなは どうなるかな。" : ""}`),
          "おり目の線の上に あながある", "ステップと同じに数えると、合わない あながあるよ。おり目の線の上の あなと、それいがいの あなに分けよう。");
      }
    }
    const k = lv === 1 ? ri(1, 3) : ri(1, 2), lim = lv === 1 ? [14, 46, 14, 106] : [14, 46, 14, 46], holes = [];
    while (holes.length < k) { const pt = [ri(lim[0], lim[1]), ri(lim[2], lim[3])]; if (holes.every(([x, y]) => Math.hypot(x - pt[0], y - pt[1]) > 18)) holes.push(pt); }
    const L = lv === 1 ? 2 : 4, ans = L * k;
    // かさなった紙のまい数は、ホップもステップも 問題文には書かない(ホップの「紙は2まいかさなっています」は ヒントの考え方へ うつした)
    return withAim(withHints(build(G, lv, `正方形の紙を、${lv === 1 ? "半分に1回" : "半分に2回(たてに半分、さらに横に半分)"}おりました。<br>図の●のところに、あなを${k}こあけました。紙を広げると、あなは全部でいくつありますか。`, ans,
      spread(ans, [k, k + 1, ans + 1, ans - 1, L * k * 2, L + k, 2 * k]), "こ",
      `紙は${L}まいかさなっているので、あな1こで${L}まいの紙にあながあく。${L}×${k}＝<b>${ans}こ</b>。広げると、おり目をはさんで同じ形にならぶ。${figPaper(lv, holes, true)}`, figPaper(lv, holes, false)),
      lv === 1 ? "あなをあけたとき、紙は何まいかさなっていたかな。" : "1回おると、紙は2まいかさなる。2回おると何まいかさなっているかな。",
      lv === 1 ? `${L}まいかさなっているので、あな1こで${L}こあく。` : "2まいの紙を、また半分におるので 2×2＝4まい。あな1こで4こあく。"),
      ...(lv === 1 ? ["紙が かさなっている", "おった紙に あなをあけると、かさなった紙の ぜんぶに あながあくよ。広げた図を ノートにかいて たしかめよう。"]
        : ["半分に2回 おっている", "紙を1まい用意して、じっさいに2回おってみよう。かさなった紙を 数えてから、あなのことを考えよう。"]));
  });

  /* ---------- ぼうの数(1つふえると3本ふえる) ---------- */
  reg("ぼうの数", [1, 2], lv => {
    const G = "ぼうの数";
    if (lv === 1) {
      const n = ri(2, 3), ans = 3 * n + 1;
      return withAim(withHints(build(G, 1, `ぼうで、図のように正方形を横に${n}こつなげました。<br>ぼうは全部で何本ありますか。`, ans, spread(ans, [4 * n, 3 * n, 4 * n - 1, ans + 2, ans - 2]), "本",
        `横のぼうが ${n}×2＝${2 * n}本、たてのぼうが ${n}＋1＝${n + 1}本。${2 * n}＋${n + 1}＝<b>${ans}本</b>。(4×${n}＝${4 * n} だと、となりとくっついたぼうを2回数えている)`, figMatch(n, 1)),
        "図のぼうに1本ずつしるしをつけながら数えよう。", "横のぼうと、たてのぼうに分けて数えるとかんたんだよ。"),
        "となりと ぼうを分け合う", "正方形ごとに4本ずつ数えると、2回数えてしまうぼうが あるよ。それは どのぼうかな? 図で さがしてみよう。");
    }
    const n = ri(4, 6), ans = 3 * n + 1;
    // 正方形とぼうの数の表は、問題の図から ヒント(aim の3つ目)へ うつした。解説には 答えまでのばした表
    const q = withHints(build(G, 2, `ぼうで、図のように正方形を横につなげてならべます。<br>正方形を${n}こつなげるには、ぼうは何本いりますか。`, ans, spread(ans, [4 * n, 3 * n, 4 * n - 1, ans + 3, ans - 3]), "本",
      `正方形の数とぼうの数を表にすると、正方形が1こふえるごとに、ぼうは3本ずつふえる。1こで4本、そのあと3本ずつ${n - 1}回ふえるので 4＋3×${n - 1}＝<b>${ans}本</b>。` +
      tbl([["正方形", ...nums(1, n)], ["ぼう", ...nums(1, n).map(k => `${3 * k + 1}本`)]], { side: true }),
      figMatch(3, 1)),
      "正方形が1こ・2こ・3このときの ぼうの数を数えて、1こふえると何本ふえるか見よう。", "1こふえるごとに3本ふえる。");
    q.aim = ["図にない数まで 考える", "正方形の数と ぼうの数を、下の表のように 書きならべよう。ならべてみると、どんな きまりが 見えるかな?",
      tbl([["正方形", 1, 2, 3, "…", n], ["ぼう", "4本", "7本", "10本", "…", "?"]], { side: true })];
    return q;
  });

  /* ---------- 図形の規則(●のならび) ---------- */
  // kind は ●のならびの形(DOTS の名前)。3問目・4問目と同じ形にそろえ、q.kind に入れる
  reg("図形の規則", [1, 2], (lv, kind) => {
    const G = "図形の規則", NL = ["sq", "rect", "tri"];
    // 番目と●の数の表は、問題の図から ヒント(aim の3つ目)へ うつした。解説には N番目までのばした表(ふえた数つき・N番目に色)
    const hintTbl = (P, N) => tbl([["番目", 1, 2, 3, "…", N], ["●の数", P.c(1), P.c(2), P.c(3), "…", "?"]], { side: true });
    const longTbl = (P, N) => { const ks = nums(1, N), td = (k, t) => `<td${k === N ? ' class="hit"' : ""}>${t}</td>`;
      return `<table class="ttab"><tr><th>番目</th>${ks.map(k => td(k, k)).join("")}</tr><tr><th>●の数</th>${ks.map(k => td(k, P.c(k))).join("")}</tr>` +
        `<tr><th>ふえた数</th>${ks.map(k => td(k, k > 1 ? "＋" + (P.c(k) - P.c(k - 1)) : "")).join("")}</tr></table>`; };
    if (lv === 1) {
      const key = DOTS[kind] ? kind : pick(["L", "tri", "sq", "frame"]), P = DOTS[key], ans = P.c(4);
      const q = withHints(build(G, 1, `図のように、●をきまりにしたがってならべていきます。<br><b>4番目</b>の図には、●が何こありますか。`, ans, spread(ans, [P.c(3), P.c(5), P.c(3) + 1, ans + 1, ans - 1, 2 * P.c(3) - P.c(2)]), "こ",
        `1番目・2番目・3番目の数は ${P.c(1)}こ・${P.c(2)}こ・${P.c(3)}こ。${P.how(4, ans)}`, figDotSeq(P.f, 3)),
        "1番目→2番目→3番目で、●がどうふえているか見よう。", "4番目の図をノートにかいてみよう。");
      q.kind = key; return withAim(q, "ならび方の きまり", "1番目から2番目、2番目から3番目で ふえた●を ○でかこもう。つぎは どこに ふえるかな?");
    }
    if (NL.includes(kind)) {   // ふえ方が だんだん大きくなる ならび(正方形・長方形・三角の階だん)
      const P = DOTS[kind], N = ri(5, 6), ans = P.c(N), d = [1, 2, 3].map(k => P.c(k + 1) - P.c(k));
      const q = withHints(build(G, 2, `図のように、●をきまりにしたがってならべていきます。<br><b>${N}番目</b>の図には、●が何こありますか。`, ans, spread(ans, [P.c(N - 1), P.c(N + 1), N * 4, ans + N, ans - 1, P.c(3) + d[1] * (N - 3)]), "こ",   // さいご: ふえ方が ずっと同じだと思ったまちがい
        `表にすると ${P.c(1)}、${P.c(2)}、${P.c(3)}、${P.c(4)}…。ふえ方は ${d.join("、")}…と、${d[1] - d[0]}ずつ大きくなっている。${P.how(N, ans)}${longTbl(P, N)}`,
        figDotSeq(P.f, 3)),
        "1番目・2番目・3番目の図は、たてと よこに何こずつ ならんでいるかな。",
        kind === "sq" ? "□番目は、たて□こ・よこ□こ の正方形になっているよ。" : kind === "rect" ? "□番目は、たて□こ・よこ(□＋1)こ の長方形になっているよ。" : "□番目は、1だん目に1こ、2だん目に2こ…と、□だんの階だんになっているよ。");
      q.kind = kind;
      q.aim = ["ふえ方が かわっていく", "●の数を 下のような表に書こう。ふえ方が かわるときは、数だけでなく 図の形にも 目をつけよう。", hintTbl(P, N)];
      return q;
    }
    const key = ["L", "plus", "frame"].includes(kind) ? kind : pick(["L", "plus", "frame"]), P = DOTS[key], N = ri(5, 7), ans = P.c(N);
    const q = withHints(build(G, 2, `図のように、●をきまりにしたがってならべていきます。<br><b>${N}番目</b>の図には、●が何こありますか。`, ans, spread(ans, [P.c(N - 1), P.c(N + 1), P.step * N, ans + 1, ans - 1]), "こ",
      `表にすると ${P.c(1)}、${P.c(2)}、${P.c(3)}…と、${P.step}こずつふえている。${P.how(N, ans)}${longTbl(P, N)}`,
      figDotSeq(P.f, 3)),
      "1番目・2番目・3番目の●を数えて、1つ進むと何こふえるか見よう。", `1つ進むごとに${P.step}こずつふえる。表に書いて、${N}番目まで のばしてみよう。`);
    q.kind = key;
    q.aim = ["先の番目を 聞かれている", `●の数を 下のような表に書いて、ふえ方を見よう。${N}番目までに、ふえるのは何回かな?`, hintTbl(P, N)];
    return q;
  });

  /* ---------- ぬり分け(となりはちがう色) ---------- */
  reg("ぬり分け", [1, 2], lv => {
    const G = "ぬり分け", n = lv === 1 ? 2 : 3, c = lv === 1 ? pick([2, 3]) : 3, L = NURI.stripe(n), ans = nuriCount(L, c, false);
    // 色の名前は いくつかの組から(ステップは いつも「3つのしま・3色」なので、見た目まで毎回同じにならないように)
    const C = pick([["赤", "青", "黄"], ["赤", "白", "青"], ["黄", "緑", "青"], ["白", "黒", "赤"]]).slice(0, c), names = C.join("・");
    const how = n === 2 ? `アは${c}通り。イはアとちがう色なので${c - 1}通り。${c}×${c - 1}＝${ans}` : `アは${c}通り。イはアとちがう色なので${c - 1}通り。ウはイとちがう色なので${c - 1}通り(アと同じ色でもよい)。${c}×${c - 1}×${c - 1}＝${ans}`;
    return withAim(withHints(build(G, lv, `図の${n}つの部分を、${names}の${c}色でぬり分けます。となり合う部分は、ちがう色にします。使わない色があってもかまいません。<br>ぬり方は全部で何通りありますか。`, ans,
      spread(ans, [c ** n, c * (c - 1), c * (c - 1) * (c - 2), ans + 2, ans - 1, c + n]), "通り",
      `左からじゅんに、何色えらべるかを考える。${how}。全部で <b>${ans}通り</b>。`, L.svg),
      "アの色を1つ決めてから、イにぬれる色を考えよう。", n === 2 ? `アを${C[0]}にしたら、イには ${C[0]}のほかの${c - 1}色がぬれる。` : `ウは、イとちがえばアと同じ色でもいいよ。`),
      ...(lv === 1 ? ["となりは ちがう色", "アとイが 同じ色のぬり方は 入れないよ。アの色ごとに分けて、ぬり方を全部 書き出そう。"]
        : ["となり合わない部分もある", "樹形図をかいて、アから じゅんに色を決めていこう。ウは、どの部分と となり合っているかな?"]));
  });
})(window);
