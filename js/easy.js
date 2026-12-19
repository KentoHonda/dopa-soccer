// やさしい問題(ゲームの「かんたん」「ふつう」)。
// かんたん = 絵や図を見て数えれば解ける1ステップ / ふつう = 図や表を見ながら2ステップ。
// どれも Q.EASY[ジャンル] = { levels: [1, 2], fn(level, kind), kinds } に登録する(よぶのは questions.js の Q.make)。
// kinds = [[ジャンプの問題文に合う正規表現, 型の名前], …]。ゲームではジャンプを先に作り、その型を kind にして
// ホップ・ステップを同じ型で作る(3問が同じ考え方でつながるように)。
// 図の部品は Q._e に入れて、easy2〜4.js でも使う。
(function (global) {
  "use strict";
  const Q = global.Q, { ri, pick, shuffle, build, buildStr, SV } = Q._h;
  const reg = (g, levels, fn, kinds) => { Q.EASY[g] = { levels, fn, kinds: kinds || null }; };
  const withHints = (q, a, b) => { q.hints = [a, b]; return q; };
  const rep = (x, n) => Array(n).fill(x);
  const nums = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const hiki = n => n + ([1, 6, 8, 10].includes(n) ? "ぴき" : n === 3 ? "びき" : "ひき");

  /* ---------- 図の部品 ---------- */
  // 絵をならべる。o.lab: 下に書く小さな字、o.hl: 色をつける番号
  const erow = (items, o) => `<div class="erow${o && o.cls ? " " + o.cls : ""}">${items.map((t, i) => {
    const hl = o && o.hl && o.hl.includes(i), lab = o && o.lab ? o.lab[i] : "";
    return `<span class="it${hl ? " hl" : ""}">${t}${lab !== undefined && lab !== "" ? `<small>${lab}</small>` : ""}</span>`; }).join("")}</div>`;
  // 小さな表。o.head: 1行目を見出しに、o.side: 1列目を見出しに
  const tbl = (rows, o) => `<table class="ttab${o && o.cls ? " " + o.cls : ""}">${rows.map((r, i) => `<tr>${r.map((c, j) =>
    (i === 0 && o && o.head) || (j === 0 && o && o.side) ? `<th>${c}</th>` : `<td${c === "?" ? ' class="q"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</table>`;
  // 木のならび。cut: はじめの2本とさいごの1本だけかく / gap: 間の長さ / allGaps: 間を全部に書く / total: ぜんたいの長さ
  function figTrees(n, o) {
    o = o || {};
    const s = 56, p = 28, y = 60, xs = o.cut ? [0, 1, 2.5] : nums(0, n - 1), last = xs[xs.length - 1], W = 2 * p + last * s, X = u => p + u * s;
    let g = `<line x1="${p - 18}" y1="${y}" x2="${W - p + 18}" y2="${y}" stroke="#b08a5a" stroke-width="6" stroke-linecap="round"/>`;
    xs.forEach(u => g += `<text x="${X(u)}" y="${y - 5}" font-size="30" text-anchor="middle">🌳</text>`);
    if (o.cut) g += `<text x="${X(1.75)}" y="${y - 14}" font-size="24" font-weight="900" text-anchor="middle" fill="#5a6380">…</text>`;
    let Ht = y + 14;
    if (o.gap) {
      const m = o.allGaps && !o.cut ? n - 1 : 1;
      for (let i = 0; i < m; i++) g += `<path d="M${X(i) + 5} ${y + 9} Q${X(i + .5)} ${y + 26} ${X(i + 1) - 5} ${y + 9}" fill="none" stroke="#c0392b" stroke-width="2"/><text x="${X(i + .5)}" y="${y + 42}" font-size="15" font-weight="800" text-anchor="middle" fill="#c0392b">${o.gap}</text>`;
      Ht = y + 50;
    }
    if (o.total) {
      const yy = Ht + 8;
      g += `<path d="M${X(0)} ${yy - 6} V${yy + 6} M${X(0)} ${yy} H${X(last)} M${X(last)} ${yy - 6} V${yy + 6}" stroke="#1d2b4f" stroke-width="2" fill="none"/><text x="${(X(0) + X(last)) / 2}" y="${yy + 22}" font-size="15" font-weight="800" text-anchor="middle" fill="#1d2b4f">${o.total}</text>`;
      Ht = yy + 30;
    }
    return SV(W, Ht, g, Math.min(W * 1.2, 420));
  }
  // 1mごとの目もりがある道
  function figTicks(L) {
    const s = Math.min(48, 300 / L), p = 24, y = 26, W = 2 * p + L * s, X = i => p + i * s;
    let g = `<line x1="${X(0)}" y1="${y}" x2="${X(L)}" y2="${y}" stroke="#b08a5a" stroke-width="6" stroke-linecap="round"/>`;
    for (let i = 0; i <= L; i++) g += `<line x1="${X(i)}" y1="${y - 11}" x2="${X(i)}" y2="${y + 11}" stroke="#1d2b4f" stroke-width="2.2"/><text x="${X(i)}" y="${y + 28}" font-size="13" font-weight="700" text-anchor="middle" fill="#1d2b4f">${i}m</text>`;
    return SV(W, y + 36, g, Math.min(W * 1.2, 420));
  }
  // 1列にならんだ子ども(左が前)。toks: "o"=子ども、"*"=注目の子ども("*ゆ"なら中に「ゆ」)、"."=「…」
  // br: [{ a, b, t, up }] a番目〜b番目をかっこでくくって t と書く
  function figLine(toks, br) {
    const s = 34, p = 64, y = 60, X = i => p + i * s, W = 2 * p + (toks.length - 1) * s;
    let g = `<text x="${X(0) - 18}" y="${y + 5}" font-size="13" font-weight="800" text-anchor="end" fill="#2b6cff">まえ</text><text x="${X(toks.length - 1) + 18}" y="${y + 5}" font-size="13" font-weight="800" text-anchor="start" fill="#5a6380">うしろ</text>`;
    toks.forEach((t, i) => {
      if (t === ".") { g += `<text x="${X(i)}" y="${y + 6}" font-size="20" font-weight="900" text-anchor="middle" fill="#5a6380">…</text>`; return; }
      const star = t[0] === "*";
      g += `<circle cx="${X(i)}" cy="${y}" r="13" fill="${star ? "#ffd23f" : "#cfe0ff"}" stroke="#1d2b4f" stroke-width="2"/>` +
        (star ? `<text x="${X(i)}" y="${y + 5}" font-size="${t.length > 1 ? 13 : 14}" font-weight="900" text-anchor="middle" fill="#1d2b4f">${t.slice(1) || "★"}</text>` : "");
    });
    (br || []).forEach(({ a, b, t, up }) => {
      const x1 = X(a) - 13, x2 = X(b) + 13, yy = up ? y - 24 : y + 24, d = up ? -8 : 8, c = up ? "#c0392b" : "#2b6cff";
      g += `<path d="M${x1} ${yy - d} V${yy} H${x2} V${yy - d}" fill="none" stroke="${c}" stroke-width="2"/><text x="${(x1 + x2) / 2}" y="${yy + (up ? -8 : 19)}" font-size="14" font-weight="800" text-anchor="middle" fill="${c}">${t}</text>`;
    });
    return SV(W, 120, g, Math.min(W * 1.2, 420));
  }
  // 線分図。rows: [{ n: 名前, a: 長さ, x: 多い分の長さ, xt: 多い分の字, t: テープの中の字 }]、tot: 右のかっこの字
  function figTape(rows, tot) {
    const p = 70, h = 24, gap = 20, maxL = Math.max(...rows.map(r => r.a + (r.x || 0))), sc = 220 / maxL, W = p + maxL * sc + (tot ? 120 : 16);
    let g = "";
    rows.forEach((r, i) => {
      const y = 14 + i * (h + gap), wa = r.a * sc, wx = (r.x || 0) * sc;
      g += `<text x="${p - 8}" y="${y + h / 2}" font-size="15" font-weight="800" text-anchor="end" dominant-baseline="central" fill="#1d2b4f">${r.n}</text>`;
      g += `<rect x="${p}" y="${y}" width="${wa}" height="${h}" fill="#cfe0ff" stroke="#1d2b4f" stroke-width="2"/>`;
      if (r.t) g += `<text x="${p + wa / 2}" y="${y + h / 2}" font-size="14" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="#1d2b4f">${r.t}</text>`;
      if (wx) g += `<rect x="${p + wa}" y="${y}" width="${wx}" height="${h}" fill="#ffc4ba" stroke="#1d2b4f" stroke-width="2"/><text x="${p + wa + wx / 2}" y="${y + h / 2}" font-size="13" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="#c0392b">${r.xt || ""}</text>`;
    });
    if (tot) {
      const y1 = 14, y2 = 14 + (rows.length - 1) * (h + gap) + h, x = p + maxL * sc + 8, m = (y1 + y2) / 2;
      g += `<path d="M${x} ${y1} Q${x + 9} ${y1} ${x + 9} ${y1 + 9} V${m - 6} L${x + 16} ${m} L${x + 9} ${m + 6} V${y2 - 9} Q${x + 9} ${y2} ${x} ${y2}" fill="none" stroke="#1d2b4f" stroke-width="2"/><text x="${x + 20}" y="${m}" font-size="14" font-weight="800" dominant-baseline="central" fill="#1d2b4f">${tot}</text>`;
    }
    return SV(W, 14 + rows.length * (h + gap), g, Math.min(W * 1.25, 430));
  }
  // 箱やいすの中に k こ入っている絵
  const figPack = (k, em, label) => {
    const W = k * 34 + 24;
    return SV(W, 72, `<rect x="6" y="6" width="${k * 34 + 12}" height="46" rx="9" fill="#fff8e1" stroke="#1d2b4f" stroke-width="2.5"/>${nums(0, k - 1).map(i => `<text x="${23 + i * 34}" y="38" font-size="26" text-anchor="middle">${em}</text>`).join("")}<text x="${W / 2}" y="68" font-size="13" font-weight="800" text-anchor="middle" fill="#5a6380">${label}</text>`, Math.min(W * 1.3, 320));
  };
  // 中があいた正方形の形にならべた●(col: 4つのまとまりを色分け)
  function figRing(n, col) {
    const s = 24, p = 14, W = (n - 1) * s + 2 * p, C = ["#e8402e", "#2b6cff", "#2fbf5b", "#f39c12"];
    let g = "";
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (i && j && i < n - 1 && j < n - 1) continue;
      const grp = j === 0 && i < n - 1 ? 0 : i === n - 1 && j < n - 1 ? 1 : j === n - 1 && i > 0 ? 2 : 3;
      g += `<circle cx="${p + i * s}" cy="${p + j * s}" r="8" fill="${col ? C[grp] : "#1d2b4f"}"/>`;
    }
    return SV(W, W, g, Math.min(W * 1.3, 200));
  }
  Q._e = { reg, withHints, rep, nums, hiki, erow, tbl, figTrees, figTicks, figLine, figTape, figPack, figRing };

  /* ---------- 植木算 ---------- */
  reg("植木算", [1, 2], (lv, kind) => {
    const G = "植木算";
    if (lv === 1) {
      // ジャンプが「木は何本」(hon)なら、間の数か本数をホップに。シュートが「間の数＝本数−1」(kan: テープ・丸太)なら、間の数か長さに
      const t = kind === "hon" ? pick([0, 2]) : kind === "kan" ? pick([0, 1]) : ri(0, 2);
      if (t === 0) {
        const n = ri(4, 6);   // 選択肢が「10つ」にならないように、間は5つまで
        return withHints(build(G, 1, `図のように、木が${n}本ならんでいます。<br>木と木の「間」は、全部でいくつありますか。`, n - 1, [n, n + 1, n - 2], "つ",
          `木と木のすき間を、左から1つずつ数えると <b>${n - 1}つ</b>。間の数は、木の数より1つ少ない(${n}−1＝${n - 1})。`, figTrees(n)),
          "木ではなく、木と木の「すき間」を指でおさえながら数えよう。", `木が${n}本のとき、間は木の数より1つ少ないよ。`);
      }
      if (t === 1) {
        const n = ri(3, 5), d = pick([2, 3, 5]), ans = (n - 1) * d;
        return withHints(build(G, 1, `図のように、木が${n}本、${d}mおきにならんでいます。<br>左はしの木から右はしの木までは、何mですか。`, ans, [n * d, (n + 1) * d, ans + 1, n + d], "m",
          `間は${n - 1}つあって、1つが${d}m。${rep(d, n - 1).join("＋")}＝<b>${ans}m</b>。`, figTrees(n, { gap: d + "m", allGaps: true })),
          `図の「${d}m」がいくつあるか数えよう。`, `間は${n - 1}つ。${d}mを${n - 1}回たそう。`);
      }
      const L = ri(4, 8);
      return withHints(build(G, 1, `長さ${L}mのまっすぐな道に、はしからはしまで、1mおきに木を植えます(0mのところにも、${L}mのところにも植えます)。<br>木は全部で何本いりますか。`, L + 1, [L, L - 1, L + 2, 2 * L], "本",
        `木を植えるのは、図の目もりのところ。0m、1m、…、${L}m と数えると <b>${L + 1}本</b>。間の数(${L}つ)より1本多い。`, figTicks(L)),
        "図の目もり(たての線)を、左から数えてみよう。0mのところも数えるよ。", `0mから${L}mまで、目もりは${L}＋1こ。`);
    }
    if (kind === "hon" || (kind !== "kan" && Math.random() < 0.5)) {
      const d = pick([2, 3, 4, 5]), k = ri(3, 6), L = d * k;
      return withHints(build(G, 2, `長さ${L}mのまっすぐな道に、はしからはしまで、${d}mおきに木を植えます。<br>木は全部で何本いりますか。`, k + 1, [k, k - 1, k + 2, L], "本",
        `間の数は ${L}÷${d}＝${k}。はしからはしまで植えるときは、木は「間の数＋1」なので ${k}＋1＝<b>${k + 1}本</b>。`, figTrees(k + 1, { cut: true, gap: d + "m", total: L + "m" })),
        `まず「間」がいくつあるかを考えよう。${L}mを${d}mずつに分けると?`, `間は ${L}÷${d}＝${k}つ。木は間より1本多い。`);
    }
    const n = ri(5, 9), d = pick([2, 3, 4, 5]), ans = (n - 1) * d;
    return withHints(build(G, 2, `まっすぐな道に、木が${n}本、${d}mおきにならんでいます。<br>左はしの木から右はしの木までは、何mですか。`, ans, [n * d, (n + 1) * d, ans + 2 * d, ans - d], "m",
      `木が${n}本なら、間は ${n}−1＝${n - 1}つ。${d}×${n - 1}＝<b>${ans}m</b>。`, figTrees(n, { cut: true, gap: d + "m", total: "?m" })),
      "木が3本のとき、間はいくつ? 木の数と間の数をくらべよう。", `間は木の数より1つ少ないので${n - 1}つ。1つの間は${d}m。`);
  }, [[/何本/, "hon"]]);

  /* ---------- 順番 ---------- */
  reg("順番", [1, 2, 4], (lv, kind) => {
    const G = "順番";
    if (lv === 4) {   // シュート: 2人が「かさなる」。前からの人数にも後ろからの人数にも、BさんからAさんまでの人が入る(型は total)
      const g = ri(2, 6), a = ri(g + 3, 15), b = ri(g + 3, 15), ans = a + b - g - 2;
      return withHints(build(G, 4, `子どもが1列にならんでいます。Aさんは前から${a}番目、Bさんは後ろから${b}番目です。BさんはAさんより<b>前</b>にいて、AさんとBさんの間には${g}人います。<br>子どもは全部で何人いますか。`, ans,
        // まちがいは「重ならないと思う(a+b+g)」と、とちゅうの数(Bさんの前から・Aさんの後ろから)か「1だけひく」の1つ。のこりは近い数(答えが大きさの順で かたよらないように)
        [a + b + g, pick([a - g - 1, b - g - 1, a + b - 1])], "人",
        `前からAさんまでの${a}人と、後ろからBさんまでの${b}人をたすと、BさんからAさんまでの${g + 2}人(間の${g}人とAさん・Bさん)を2回数えている。${a}＋${b}−${g + 2}＝<b>${ans}人</b>。<br>(べつの考え: Bさんは前から ${a}−${g}−1＝${a - g - 1}番目。後ろから${b}番目なので、全部で ${a - g - 1}＋${b}−1＝${ans}人)`),
        "○を1列にかいて、Bさん→Aさんの順に印をつけよう。", `前から${a}人にも後ろから${b}人にも入っている人がいるよ。BさんからAさんまでの人だ。`);
    }
    if (lv === 1) {
      if (kind === "total") {   // 「前から□番目で、後ろから□番目→全部で何人」のホップ: 図の子どもを数えれば答えが出る
        const a = ri(2, 4), b = ri(2, 4), N = a + b - 1, toks = rep("o", N); toks[a - 1] = "*";
        return withHints(build(G, 1, `子どもが1列にならんでいます。★の子は、前から${a}番目で、後ろから${b}番目です。<br>子どもは全部で何人ですか。`, N, [a + b, a + b + 1, N - 1, a, b], "人",
          `図の子どもを数えると <b>${N}人</b>。前から${a}人と後ろから${b}人をたすと${a + b}人になるけれど、★の子を2回数えているので ${a}＋${b}−1＝${N}。`,
          figLine(toks, [{ a: 0, b: a - 1, t: `前から${a}人`, up: true }, { a: a - 1, b: N - 1, t: `後ろから${b}人` }])),
          "図の子どもを、左から1人ずつ数えてみよう。", `★の子は「前から${a}人」にも「後ろから${b}人」にも入っているよ。`);
      }
      if (kind === "back" || (!kind && Math.random() < 0.5)) {
        const N = ri(5, 8), a = ri(2, N - 1), ans = N - a + 1, toks = rep("o", N); toks[a - 1] = "*";
        return withHints(build(G, 1, `子どもが${N}人、1列にならんでいます。★の子は、前から${a}番目です。<br>★の子は、<b>後ろから</b>何番目ですか。`, ans, [a, N - a, ans + 1, N], "番目",
          `後ろ(右はし)から1、2、…と数えると、★の子は <b>${ans}番目</b>。式にすると ${N}−${a}＋1＝${ans}。`, figLine(toks)),
          "図の右はし(後ろ)から、1、2、3…と指で数えてみよう。", `後ろから数えると、★の子までに${N - a}人いる。★の子はそのつぎ。`);
      }
      const x = ri(3, 7), y = ri(1, 3), toks = [...rep("o", x), "*", ...rep("o", y)];
      return withHints(build(G, 1, `子どもが1列にならんでいます。★の子の前には${x}人います。<br>★の子は、前から何番目ですか。`, x + 1, [x, x + 2, x + y + 1, y + 1], "番目",
        `前に${x}人いるので、★の子はそのつぎ。${x}＋1＝<b>${x + 1}番目</b>。`, figLine(toks)),
        "図の左はし(前)から、★の子まで数えてみよう。", `前の${x}人のつぎが★の子。`);
    }
    const t = kind === "total" ? 0 : kind === "back" ? 1 : ri(0, 2);
    if (t === 0) {
      const a = ri(4, 9), b = ri(4, 9), ans = a + b - 1;
      return withHints(build(G, 2, `子どもが1列にならんでいます。★の子は、前から${a}番目で、後ろから${b}番目です。<br>全部で何人ならんでいますか。`, ans, [a + b, a + b + 1, ans - 1, Math.abs(a - b)], "人",
        `前から★の子までが${a}人、★の子から後ろまでが${b}人。${a}＋${b}＝${a + b} だと、★の子を2回数えている。${a + b}−1＝<b>${ans}人</b>。`,
        figLine(["o", "o", ".", "*", ".", "o", "o"], [{ a: 0, b: 3, t: `前から${a}人`, up: true }, { a: 3, b: 6, t: `後ろから${b}人` }])),
        "図の上のかっこと下のかっこ。どちらにも入っている子がいるね。", `★の子は2回数えられている。${a}＋${b}から1をひこう。`);
    }
    if (t === 1) {
      const N = ri(10, 20), a = ri(3, N - 3), ans = N - a + 1;
      return withHints(build(G, 2, `子どもが${N}人、1列にならんでいます。★の子は、前から${a}番目です。<br>★の子は、後ろから何番目ですか。`, ans, [N - a, ans + 1, a, N - a - 1], "番目",
        `★の子より後ろにいるのは ${N}−${a}＝${N - a}人。後ろから数えると★の子はそのつぎなので、${N - a}＋1＝<b>${ans}番目</b>。`,
        figLine(["o", "o", ".", "*", ".", "o", "o"], [{ a: 0, b: 3, t: `前から${a}人`, up: true }, { a: 4, b: 6, t: "?人" }])),
        `まず、★の子より後ろに何人いるかを考えよう(${N}人から、前の${a}人をひく)。`, `後ろにいるのは${N - a}人。★の子は、後ろから数えるとそのつぎ。`);
    }
    const a = ri(2, 6), b = a + ri(3, 8), ans = b - a - 1;
    return withHints(build(G, 2, `子どもが1列にならんでいます。ゆいさんは前から${a}番目、けんたくんは前から${b}番目です。<br>2人の<b>間</b>には何人いますか。`, ans, [b - a, b - a + 1, ans - 1, a + b], "人",
      `間にいるのは、前から${a + 1}番目から${b - 1}番目までの人。${b}−${a}＝${b - a} は、けんたくんもふくめた数なので、${b - a}−1＝<b>${ans}人</b>。`,
      figLine(["o", ".", "*ゆ", "o", ".", "o", "*け", "o"], [{ a: 3, b: 5, t: "?人", up: true }])),
      "たとえば前から2番目と5番目なら、間にいるのは3番目と4番目の2人。", `${b}−${a} だと、どちらか1人を数えてしまっている。`);
  }, [[/全部で何人/, "total"], [/後ろから何番目/, "back"]]);

  /* ---------- 規則性(絵のくりかえし) ---------- */
  const EMO = [["⚽", "🏀", "⚾", "🎾", "🏐", "🏈"], ["🍎", "🍊", "🍇", "🍌", "🍓", "🍑"], ["🐶", "🐱", "🐰", "🐻", "🐼", "🐸"], ["🚗", "🚌", "🚲", "🚀", "🚃", "🚁"]];
  Q._e.EMO = EMO;
  // 数の選択肢の まちがいを4つえらぶ(数と計算のジャンル用。questions.js の spreadW と同じ)。答えが いつも「大きさの順で まん中」に
  // 来ないように、答えより小さいものを r こ(くじで0〜4)、大きいものを 4−r こにする。よくあるまちがい(ws の前のほう)を先に使い、
  // たりない側は 答えに近い数でうめる。6つ目は numChoices が くじで足す。
  function spreadW(ans, ws) {
    const ok = w => Number.isInteger(w) && w > 0 && w !== ans, u = [...new Set(ws.filter(ok))];
    const by10 = ans >= 20 && [ans, ...u].every(v => v % 10 === 0);
    let st = ans >= 2000 ? 100 : ans >= 300 ? 10 : ans >= 80 ? 5 : ans >= 25 ? 2 : 1; if (by10) st = Math.max(st, 10);
    const offs = [...new Set(by10 ? [1, 2, 3, 4, 5, 6].map(k => k * st) : [1, 2, st, 3, 2 * st, 3 * st, 4 * st, 5 * st])];
    const side = (s, n) => { const o = u.filter(w => (w < ans) === (s < 0)).slice(0, n);
      for (const d of offs) { if (o.length >= n) break; const v = ans + s * d; if (ok(v) && !o.includes(v)) o.push(v); } return o; };
    const lo = side(-1, ri(0, 4)); return [...lo, ...side(1, 4 - lo.length)];
  }
  reg("規則性", [1, 2], lv => {
    const G = "規則性", set = shuffle(pick(EMO));
    if (lv === 1) {   // くり返しは 3つか4つの ちがう絵(2つだと 6つの絵のうち2つしか出てこず、実質2択になるため)
      const p = pick([3, 4]), pat = set.slice(0, p), m = 2 * p + 1, k = ri(m + 2, m + 6), ans = pat[(k - 1) % p];
      const seq = nums(1, m).map(i => pat[(i - 1) % p]), full = nums(1, k).map(i => pat[(i - 1) % p]);
      return withHints(buildStr(G, 1, `絵が、きまりにしたがってならんでいます。<br><b>${k}番目</b>の絵はどれですか。`, ans, set.filter(e => e !== ans),
        `「${pat.join("")}」の${p}つをくりかえしている。つづきを${k}番目まで書くと:${erow(full, { lab: nums(1, k), hl: [k - 1] })}${k}番目は <b>${ans}</b>。`,
        erow([...seq, "…"], { lab: [...nums(1, m), ""] })),
        "どこからくりかえしているかを見つけよう。", `「${pat.join("")}」のくりかえし。つづきをノートに書いて、${k}番目まで進もう。`);
    }
    const p = pick([3, 4]), pat = set.slice(0, p);
    if (p === 4 && Math.random() < 0.5) pat[3] = pat[0];   // 同じ絵が2回出るくりかえし(4つのときだけ。3つでやると絵が2しゅるいになり、実質2択になる)
    const seq = nums(1, 2 * p + 1).map(i => pat[(i - 1) % p]), fig = erow([...seq, "…"], { lab: [...nums(1, 2 * p + 1), ""] });
    if (Math.random() < 0.5) {
      const k = ri(16, 30), q = Math.floor(k / p), r = k % p, ans = pat[(k - 1) % p];
      return withHints(buildStr(G, 2, `絵が、きまりにしたがってならんでいます。<br><b>${k}番目</b>の絵はどれですか。`, ans, set.filter(e => e !== ans),
        `「${pat.join("")}」の${p}こで1セット。${k}÷${p}＝${q}${r ? `あまり${r}` : ""} なので、${r ? `${q}セットのあとの${r}番目` : `ちょうど${q}セット目のさいご`}。答えは <b>${ans}</b>。`, fig),
        `何こで1セットになっているかな。${k}番目までに、セットはいくつ?`, `${p}こで1セット。${k}÷${p}のあまりを見よう。`);
    }
    const q = ri(4, 8), k = p * q, A = pat[0], c = pat.filter(e => e === A).length, ans = q * c;
    return withHints(build(G, 2, `絵が、きまりにしたがってならんでいます。<br>1番目から${k}番目までに、${A}は何こありますか。`, ans, spreadW(ans, [q, k - q, ans + c, ans - 1, k / 2]), "こ",
      `「${pat.join("")}」の${p}こで1セット。${k}÷${p}＝${q}セット。1セットに${A}は${c}こあるので、${c}×${q}＝<b>${ans}こ</b>。`, fig),
      `何こで1セットになっているかな。1セットの中に${A}はいくつ?`, `${k}番目までにセットは${q}つ。1セットに${A}は${c}こ。`);
  });

  /* ---------- 数列(同じ数ずつふえる) ---------- */
  reg("数列", [1, 2, 3], lv => {
    const G = "数列", { chainHTML } = Q._h;
    if (lv === 3) {   // ジャンプ: 「□は何番目?」(n番目の数の ぎゃく。番目は ふえた回数＋1)
      const a = ri(1, 9), d = ri(2, 7), n = ri(15, 40), X = a + d * (n - 1), s = nums(0, 4).map(i => a + d * i);
      return withHints(build(G, 3, `数が、同じ数ずつふえてならんでいます。<div class="seq">${s.join("、")}、…</div><b>${X}</b>は、はじめから数えて何番目の数ですか。`, n,
        spreadW(n, [n - 1, n + 1, Math.floor(X / d), X - a, n + 2]), "番目",
        `${a}から${X}までに ${X}−${a}＝${X - a} ふえた。1回に${d}ずつふえるので、ふえたのは ${X - a}÷${d}＝${n - 1}回。1番目から${n - 1}回ふえると、${n - 1}＋1＝<b>${n}番目</b>。`),
        `1番目の${a}から${X}まで、いくつふえた? 1回に${d}ずつふえるよ。`, "ふえた回数がわかったら、番目は「ふえた回数＋1」。植木算と同じだよ。");
    }
    if (lv === 1) {
      const d = pick([2, 3, 5, 10]), down = Math.random() < 0.3, a = down ? d * ri(6, 9) + ri(0, d - 1) : ri(1, 9), st = down ? -d : d;
      const s = nums(0, 4).map(i => a + st * i), qi = Math.random() < 0.7 ? 4 : 2, ans = s[qi], sg = down ? "−" : "＋";
      return withHints(build(G, 1, `数が、同じ数ずつ${down ? "へって" : "ふえて"}ならんでいます。<br>「?」に入る数はいくつですか。`, ans, spreadW(ans, [ans + st, ans - st, ans + 1, ans - 1, ans + 2 * st]), "",
        `となりの数とのちがいは、どこも${d}。${chainHTML(s, rep(sg + d, 4), -1)}「?」は <b>${ans}</b>。`, chainHTML(s, null, qi)),
        "となりどうしの数をくらべて、いくつ ふえているか(へっているか)を見つけよう。", `どこも${sg}${d}になっている。`);
    }
    const d = ri(2, 5), a = ri(1, 9), k = ri(8, 12), ans = a + d * (k - 1), s = nums(0, 3).map(i => a + d * i);
    return withHints(build(G, 2, `数が、同じ数ずつふえてならんでいます(下の表)。<br><b>${k}番目</b>の数はいくつですか。`, ans, spreadW(ans, [a + d * k, a + d * (k - 2), d * k, ans + 1, ans - 1]), "",
      `1つ進むごとに${d}ずつふえる。${k}番目は、1番目の${a}から${k - 1}回ふえるので、${a}＋${d}×${k - 1}＝<b>${ans}</b>。`,
      tbl([["番目", 1, 2, 3, 4, "…", k], ["数", ...s, "…", "?"]], { side: true })),
      "1番目→2番目→3番目と、いくつずつふえているかな。", `${k}番目までに、ふえるのは${k}回ではなく${k - 1}回。`);
  });

  /* ---------- 和差算(線分図) ---------- */
  reg("和差算", [1, 2], lv => {
    const G = "和差算", [A, B] = pick([["お兄さん", "弟"], ["お姉さん", "妹"]]), yen = lv === 2 && Math.random() < 0.5, m = yen ? 10 : 1, u = yen ? "円" : "こ";
    // ホップは小さいほう(ひいて÷2)、ステップは大きいほう(ひいて÷2、さらに たす)を聞く。
    // sm＝d だと、ホップの答えが問題の「差」と同じに、ステップの答えが「合計−差」と同じになるので はじく
    let d, sm; do { d = (lv === 1 ? pick([2, 4]) : ri(2, 12)) * m; sm = (lv === 1 ? ri(2, 5) : ri(6, 16)) * m; } while (sm === d);
    const S = 2 * sm + d, bg = sm + d, askBig = lv === 2, ans = askBig ? bg : sm;
    const what = yen ? "お金" : "おはじき";
    const fig = figTape([{ n: A, a: sm, x: d, xt: d + u }, { n: B, a: sm }], `あわせて${S}${u}`);
    return withHints(build(G, lv, `${A}と${B}は、${what}を あわせて${S}${u}持っています。${A}は${B}より${d}${u}多く持っています。<br>${askBig ? A : B}は何${u}持っていますか。`, ans,
      // まちがい: ÷2 をわすれる(S−d)・もう1人の数・差そのもの(ホップ)か 合計や合計の半分(ステップ)。のこりは近い数
      askBig ? [sm, S - d, pick([S, S / 2])] : [S - d, bg, d], u,
      `線分図で、${A}の多い分(${d}${u})をのぞくと、2人は同じになる。${S}−${d}＝${S - d}、${S - d}÷2＝${askBig ? sm + u + `(${B})。${A}は ${sm}＋${d}＝<b>${bg}${u}</b>` : `<b>${sm}${u}</b>`}。`, fig),
      `図の赤い部分(${A}の多い分)をとると、2人のテープは同じ長さになるよ。`,
      askBig ? `${S}から${d}をひいて2つに分けると、${B}の数。${A}は、${B}より${d}${u}多いよ。` : `${S}から${d}をひいて、2つに分けよう。`);
  });

  /* ---------- つるかめ算(表で調べる) ---------- */
  reg("つるかめ算", [1, 2], lv => {
    const G = "つるかめ算";
    if (lv === 1 && Math.random() < 0.5) {
      const a = ri(1, 4), b = ri(1, 3), ans = 2 * a + 4 * b;
      return withHints(build(G, 1, `にわとりが${a}羽、犬が${hiki(b)}います。にわとりの足は2本、犬の足は4本です。<br>足は全部で何本ありますか。`, ans, [2 * (a + b), 4 * (a + b), ans + 2, ans - 2, a + b], "本",
        `にわとりの足は 2×${a}＝${2 * a}本、犬の足は 4×${b}＝${4 * b}本。${2 * a}＋${4 * b}＝<b>${ans}本</b>。`, erow([...rep("🐔", a), ...rep("🐶", b)])),
        "にわとりと犬では、足の数がちがうよ。べつべつに数えよう。", "にわとりは2本ずつ、犬は4本ずつ。");
    }
    const n = lv === 1 ? ri(3, 4) : ri(4, 7), x = ri(1, n - 1), T = 2 * n + 2 * x, show = lv === 1 ? n : 1;
    const rows = [["自動車", ...nums(0, n).map(i => i + "台")], ["自転車", ...nums(0, n).map(i => (n - i) + "台")], ["タイヤ", ...nums(0, n).map(i => i <= show ? (2 * n + 2 * i) + "こ" : "")]];
    return withHints(build(G, lv, `自動車(タイヤ4こ)と自転車(タイヤ2こ)が、あわせて${n}台あります。タイヤは全部で${T}こです。<br>${lv === 1 ? "下の表を見て答えましょう。" : "下の表のつづきを書いて考えましょう。"}自動車は何台ですか。`, x,
      [n - x, x + 1, x - 1, n, T / 4], "台",
      `自動車が1台ふえて自転車が1台へると、タイヤは2こふえる。表で、タイヤが${T}こになるのは自動車が <b>${x}台</b>(自転車${n - x}台)のとき。<br>たしかめ: 4×${x}＋2×${n - x}＝${4 * x}＋${2 * (n - x)}＝${T}こ。`, tbl(rows, { side: true })),
      lv === 1 ? `表の「タイヤ」の行から、${T}こをさがそう。` : "表の右へ進むと、タイヤは何こずつふえるかな。",
      `自動車が1台ふえるごとに、タイヤは2こふえる。${T}こになるところをさがそう。`);
  });

  /* ---------- 過不足算(配って、あまる・足りない) ---------- */
  reg("過不足算", [1, 2], lv => {
    const G = "過不足算";
    if (lv === 1) {
      const k = ri(2, 4), n = ri(3, 5), r = ri(1, 3), more = Math.random() < 0.5, ans = more ? k * n + r : k * n - r;
      const kid = i => `<span>🧒<br>${nums(0, k - 1).map(j => i * k + j < ans ? "🍬" : `<i class="miss">🍬</i>`).join("")}</span>`;
      const fig = `<div class="egrp">${nums(0, n - 1).map(kid).join("")}${more ? `<span class="left">あまり<br>${"🍬".repeat(r)}</span>` : ""}</div>`;
      return more
        ? withHints(build(G, 1, `あめを、1人に${k}こずつ${n}人に配ったら、${r}こあまりました。<br>あめは、はじめに何こありましたか。`, ans, [k * n, k * n - r, k + n + r, ans + 1, (k + 1) * n], "こ",
          `配ったあめは ${k}×${n}＝${k * n}こ。あまりの${r}こをたして、${k * n}＋${r}＝<b>${ans}こ</b>。`, fig),
          "図のあめを、全部数えてもいいよ。", `配った分(${k}こずつ${n}人)と、あまった分をあわせよう。`)
        : withHints(build(G, 1, `あめを、1人に${k}こずつ${n}人に配ろうとしたら、${r}こ足りませんでした(図のうすいあめが、足りない分)。<br>あめは何こありますか。`, ans, [k * n, k * n + r, k + n, ans + 1, ans - 1], "こ",
          `${n}人に${k}こずつ配るには ${k}×${n}＝${k * n}こいる。${r}こ足りないので、${k * n}−${r}＝<b>${ans}こ</b>。`, fig),
          "こい色のあめだけを数えてもいいよ。", `${n}人に${k}こずつ配るのに いる数から、足りない${r}こをひこう。`);
    }
    const p = ri(1, 3), q = ri(1, 3), n = p + q, T = 2 * n + p, sh = Math.min(2, n - 1);   // 答えの列は書かない
    const rows = [["子ども", ...nums(1, 6).map(i => i + "人")], [`2こずつで${p}こあまる`, ...nums(1, 6).map(i => i <= sh ? (2 * i + p) + "こ" : "")], [`3こずつで${q}こ足りない`, ...nums(1, 6).map(i => i <= sh ? (3 * i - q > 0 ? (3 * i - q) + "こ" : "—") : "")]];
    return withHints(build(G, 2, `あめを子どもに配ります。1人に2こずつ配ると${p}こあまり、1人に3こずつ配ると${q}こ足りません。<br>下の表は、子どもの人数ごとに、あめの数を書いたものです。子どもは何人いますか。`, n,
      [p, q, n + 1, n - 1, T], "人",
      `表のつづきを書くと、子どもが${n}人のとき、どちらも${T}こで同じになる。だから <b>${n}人</b>(あめは${T}こ)。<br>べつの考え: 1人あたり1こ多く配ると、あまっていた${p}こと、足りない${q}こで、全部で ${p}＋${q}＝${n}こ多くいる。1人に1こずつ多く配って${n}こなので、子どもは${n}人。`, tbl(rows, { side: true })),
      "表のつづき(3人、4人、…)を書いてみよう。", "上の行と下の行が、同じ数になるところをさがそう。");
  });

  /* ---------- 年齢算(表で考える) ---------- */
  reg("年齢算", [1, 2, 4], lv => {
    const G = "年齢算", [P, lo, hi] = pick([["お父さん", 32, 42], ["お母さん", 30, 40], ["お兄さん", 10, 14], ["おばあさん", 60, 70]]), me = ri(6, 9), b = ri(lo, hi);
    if (lv === 4) {   // シュート: 今の年れいを「あわせた年れいと差」から出してから、ジャンプと同じ「□倍になるのは何年後」
      for (;;) {
        const k = pick([3, 4]), c = ri(5, 10), t = ri(2, 10), y = c + t, D = (k - 1) * y, F = c + D, S = F + c;
        if (t === k || t === c || F < 28 || F > 48) continue;   // 答えが、問題の数(□倍)や今の子どもの年れいと同じにならないように
        return withHints(build(G, 4, `今、お父さんと子どもの年れいをあわせると${S}才で、お父さんは子どもより${D}才年上です。<br>お父さんの年れいが、子どもの年れいのちょうど${k}倍になるのは何年後ですか。`, t,
          [y, c], "年後",   // そのときの子どもの年れい・今の子どもの年れい。のこりは近い数
          `まず今の年れい。子どもは (${S}−${D})÷2＝${c}才(お父さんは ${c}＋${D}＝${F}才)。差の${D}才は何年たっても変わらないので、${k}倍のとき、差は子どもの${k - 1}つ分。そのときの子どもは ${D}÷${k - 1}＝${y}才。${y}−${c}＝<b>${t}年後</b>。`),
          "まず、今の子どもの年れいを出そう。あわせた年れいと差で、線分図をかくよ。", `差の${D}才は変わらない。${k}倍のとき、差は子どもの${k - 1}つ分。`);
      }
    }
    if (lv === 1) {
      const t = ri(2, 6), ans = b - me;
      return withHints(build(G, 1, `今、ぼくは${me}才で、${P}は${b}才です。<br>${t}年後、2人の年れいの<b>差</b>は何才ですか。`, ans, [ans + t, ans - t, b + t, me + t, ans + 2 * t], "才",
        `${t}年たつと、2人とも${t}才ずつ年をとる。だから年れいの差はかわらない。今の差は ${b}−${me}＝<b>${ans}才</b>。<br>(${t}年後は、ぼく${me + t}才、${P}${b + t}才で、差は${ans}才)`,
        tbl([["", "今", `${t}年後`], ["ぼく", me + "才", "?"], [P, b + "才", "?"]], { head: true, side: true })),
        `表の「?」に、2人の${t}年後の年れいを書いてみよう。`, "2人とも同じだけ年をとるので、差はどうなるかな。");
    }
    // ふつう: ★1「何年後に○倍になるか」の前半。○倍のとき、変わらない差が「ぼくの(○−1)つ分」になることを線分図で見る
    for (;;) {
      const [k, Q2, c0, c1, t0, t1] = pick([[2, "お兄さん", 6, 8, 1, 4], [3, "お母さん", 6, 9, 2, 6], [4, "お父さん", 6, 9, 3, 5]]);
      const c = ri(c0, c1), y = c + ri(t0, t1), D = (k - 1) * y, F = c + D;
      if (k > 2 && F < 27) continue;
      return withHints(build(G, 2, `今、ぼくは${c}才で、${Q2}は${F}才です。<br>${Q2}の年れいが、ぼくの年れいのちょうど<b>${k}倍</b>になるとき、ぼくは何才ですか。<br>(図は、${k}倍になったときのようすです)`, y,
        [D, F - k * c, y - c, c, Math.round(F / k)], "才",
        `2人の年れいの差は ${F}−${c}＝${D}才で、何年たってもかわらない。${Q2}がぼくの${k}倍のとき、図のように、差の${D}才は ぼくの${k - 1}つ分。だから そのときのぼくは ${k > 2 ? `${D}÷${k - 1}＝` : ""}<b>${y}才</b>。(今から ${y}−${c}＝${y - c}年後のこと)`,
        figTape([{ n: "ぼく", a: y, t: "?" }, { n: Q2, a: y, x: D, xt: "ちがい" }]) + `<div class="figcap">赤いところが、2人の年れいの差(ちがい)。何才かは、今の年れいから出そう</div>`),
        "2人の年れいの差は、何年たってもかわらないね。差は何才?", `図のように、差の${D}才は、そのときのぼくの${k - 1}つ分だよ。`);
    }
  });

  /* ---------- 消去算(同じものを消す) ---------- */
  reg("消去算", [1, 2], lv => {
    const G = "消去算", [A, B] = shuffle(["🍎", "🍊", "🍐", "🍑", "🍋"]), a = 10 * ri(6, 15), o = 10 * ri(3, 9);
    const line = (items, price) => `<div class="eqrow">${items.map(e => `<span>${e}</span>`).join("")}<b>＝ ${price}円</b></div>`;
    const fig1 = `<div class="eqbox">${line([A, B], a + o)}${line([A, B, B], a + 2 * o)}</div>`;
    if (lv === 1) {
      return withHints(build(G, 1, `図のように、くだものを買いました。<br>${B}1こは何円ですか。`, o, [a + o, a, o + 10, o - 10, a + 2 * o], "円",
        `2つの買い物をくらべると、下は上より${B}が1こ多いだけ。ねだんのちがい ${a + 2 * o}−${a + o}＝<b>${o}円</b> が、${B}1このねだん。`, fig1),
        "上と下で、ちがうのはどこかな。", `下は上より${B}が1こ多い。ねだんのちがいを計算しよう。`);
    }
    if (Math.random() < 0.5) {
      return withHints(build(G, 2, `図のように、くだものを買いました。<br>${A}1こは何円ですか。`, a, [o, a + o, a - 10, a + 10, a + 2 * o - o * 3], "円",
        `下は上より${B}が1こ多いだけなので、${B}1こは ${a + 2 * o}−${a + o}＝${o}円。上の「${A}${B}＝${a + o}円」から${B}の${o}円をひいて、${A}は <b>${a}円</b>。`, fig1),
        `まず、${B}1このねだんを考えよう。`, `${B}は${o}円。上の買い物から${B}の分をひこう。`);
    }
    const fig2 = `<div class="eqbox">${line([A, A, B], 2 * a + o)}${line([A, B], a + o)}</div>`;
    return withHints(build(G, 2, `図のように、くだものを買いました。<br>${B}1こは何円ですか。`, o, [a, a + o, o + 10, o - 10, (2 * a + o) - (a + o) * 2 + 2 * o + 10], "円",
      `上は下より${A}が1こ多いだけなので、${A}1こは ${2 * a + o}−${a + o}＝${a}円。下の「${A}${B}＝${a + o}円」から${A}の${a}円をひいて、${B}は <b>${o}円</b>。`, fig2),
      `まず、${A}1このねだんを考えよう。上と下でちがうのは?`, `${A}は${a}円。下の買い物から${A}の分をひこう。`);
  });

  /* ---------- あまりの問題 ---------- */
  reg("あまりの問題", [1, 2, 3, 4], (lv, kind) => {
    const G = "あまりの問題";
    if (lv >= 3) {   // ジャンプ・シュート: ホップ・ステップと同じお話(長いす/買えるだけ)を、ぎゃくから考える
      const up = kind === "up" || (kind !== "down" && Math.random() < 0.5);
      if (lv === 3 && up) {   // 長いすの数と さいごの長いすの人数から、子どもの人数をもどす
        const k = ri(4, 8), c = ri(5, 9), r = ri(1, k - 1), ans = k * (c - 1) + r;
        return withHints(build(G, 3, `子どもが、長いす1きゃくに${k}人ずつ、じゅんにすわっていきました。長いすは${c}きゃくいって、さいごの長いすには${r}人がすわりました。<br>子どもは全部で何人ですか。`, ans,
          spreadW(ans, [k * c + r, k * c, k * (c - 1), k * c - r, ans + 1]), "人",
          `${k}人ずつすわった長いすは、さいごの1きゃくをのぞいた ${c}−1＝${c - 1}きゃく。${k}×${c - 1}＝${k * (c - 1)}人。さいごの${r}人をたして ${k * (c - 1)}＋${r}＝<b>${ans}人</b>。`,
          figPack(k, "🧒", `長いす1きゃくに${k}人`)),
          `図をかいてみよう。長いすが${c}きゃくあって、さいごの1きゃくだけ${r}人だね。`, `${k}人ずつすわっているのは、${c}きゃくではなく ${c}−1きゃく。`);
      }
      if (lv === 3) {   // 買えるだけ買ったあとから、はじめのお金をもどす
        const p = 10 * ri(3, 9), q = ri(3, 8), r = 10 * ri(1, p / 10 - 1), ans = p * q + r;
        return withHints(build(G, 3, `1さつ${p}円のノートを、持っているお金で買えるだけ買ったら、${q}さつ買えて${r}円のこりました。<br>はじめに何円持っていましたか。`, ans,
          spreadW(ans, [p * q, p * q - r, p * (q + 1), p * (q + 1) + r, ans + 10]), "円",
          `ノート${q}さつで ${p}×${q}＝${p * q}円。のこりの${r}円をたして ${p * q}＋${r}＝<b>${ans}円</b>。(${r}円では、もう1さつは買えないね)`),
          "使ったお金と、のこったお金に分けて考えよう。", `ノート${q}さつのねだんに、のこりの${r}円をたそう。`);
      }
      if (up) {   // いちばん少ないときの人数(さいごの長いすに1人)
        const k = ri(4, 8), c = ri(5, 9), ans = k * (c - 1) + 1;
        return withHints(build(G, 4, `子どもが、長いす1きゃくに${k}人ずつ、じゅんにすわります。全員がすわるには、長いすが${c}きゃくいりました。<br>子どもは、いちばん少ないときで何人ですか。`, ans,
          spreadW(ans, [k * c, k * (c - 1), k * c - 1, k * c + 1, ans + 1, k * (c - 1) - 1]), "人",
          `${c}きゃくいるのは、${c - 1}きゃくでは足りなかったから。${c - 1}きゃくには ${k}×${c - 1}＝${k * (c - 1)}人まですわれる。それより1人でも多いと${c}きゃくめがいるので、いちばん少ないのは ${k * (c - 1)}＋1＝<b>${ans}人</b>(${c}きゃくめに1人)。`),
          `${c}きゃくいるのは、${c - 1}きゃくでは足りなかったから。${c - 1}きゃくで何人すわれる?`,
          `${c}きゃくめに すわる人が いちばん少ないのは、何人のとき?`);
      }
      for (;;) {   // はじめのお金を出してから、べつのねだんで買えるだけ(のこりのお金を入れないと答えがかわる数だけ)
        const p1 = 10 * ri(3, 9), q = ri(3, 8), r = 10 * ri(1, p1 / 10 - 1), M = p1 * q + r, p2 = 10 * ri(3, 9), A = Math.floor(M / p2);
        if (p2 === p1 || A < 2 || A > 9 || A === Math.floor(p1 * q / p2)) continue;
        return withHints(build(G, 4, `1さつ${p1}円のノートを、持っているお金で買えるだけ買うと、${q}さつ買えて${r}円のこります。<br>同じお金で、1さつ${p2}円のノートを買えるだけ買うと、何さつ買えますか。`, A,
          spreadW(A, [Math.floor(p1 * q / p2), q, A + 1, q + 1, q - 1, A + 2]), "さつ",
          `持っているお金は ${p1}×${q}＋${r}＝${M}円。${p2}×${A}＝${p2 * A}円、${p2}×${A + 1}＝${p2 * (A + 1)}円 なので、${M}円で買えるのは <b>${A}さつ</b>(${M - p2 * A}円のこる)。`),
          `まず、持っているお金は何円? のこった${r}円も わすれずに。`,
          `${p2}円のノートが何さつ分まで足りるか、${p2 / 10}のだんの九九を使って考えよう。`);
      }
    }
    if (lv === 1) {
      if (kind === "up") {   // 「全員すわるには何きゃく」のホップ: さいごの長いすの人数(あまり)を見る
        let k, n; do { k = ri(3, 5); n = ri(7, 17); } while (n % k === 0 || n < 2 * k);
        const q = Math.floor(n / k), r = n % k;
        const benches = nums(0, q).map(i => rep("🧒", Math.min(k, n - i * k)).join(""));
        return withHints(build(G, 1, `子どもが${n}人います。長いす1きゃくに${k}人ずつ、じゅんにすわっていきます。<br>さいごの長いすには、何人すわりますか。`, r, spreadW(r, [k - r, q, r + 1, k, q + 1]), "人",
          `${n}÷${k}＝${q}あまり${r}。${k}人ずつの長いすが${q}きゃくで、さいごの長いすには のこりの <b>${r}人</b>。(${k}人そろっていなくても、この長いすはいるね)`,
          `<div class="egrp">${benches.map(b => `<span>${b}</span>`).join("")}</div><div class="figcap">点線のわく1つが、長いす1きゃく</div>`),
          "図の点線のわくを見よう。さいごのわくには何人いる?", `${n}÷${k} を計算しよう。あまりが、さいごの長いすの人数だよ。`);
      }
      let k, n; do { k = ri(2, 5); n = ri(7, 17); } while (n % k === 0 || n < 2 * k);
      const q = Math.floor(n / k), r = n % k, askQ = kind === "down" ? true : Math.random() < 0.5;
      return withHints(build(G, 1, `あめが${n}こあります。1人に${k}こずつ配ります。<br>${askQ ? "何人に配れますか" : "あめは何こあまりますか"}。`, askQ ? q : r,
        spreadW(askQ ? q : r, askQ ? [q + 1, r, n - k, k, q - 1] : [k - r, q, r + 1, k, r + k]), askQ ? "人" : "こ",
        `${n}÷${k}＝${q}あまり${r}。${q}人に配れて、${r}こあまる。答えは <b>${askQ ? q + "人" : r + "こ"}</b>。`, erow(rep("🍬", n), { cls: "small" })),
        `図のあめを、${k}こずつ まるでかこんでみよう。`, `${n}÷${k} を計算しよう。わりきれないときは「あまり」が出るよ。`);
    }
    let k, n; do { k = ri(3, 6); n = ri(13, 30); } while (n % k === 0);
    const q = Math.floor(n / k), r = n % k;
    if (kind === "up" || (kind !== "down" && Math.random() < 0.6)) {
      return withHints(build(G, 2, `子どもが${n}人います。長いす1きゃくに${k}人ずつすわります。<br>全員がすわるには、長いすは何きゃくいりますか。`, q + 1, spreadW(q + 1, [q, q + 2, r, k, q - 1]), "きゃく",
        `${n}÷${k}＝${q}あまり${r}。${k}人ずつすわった長いすが${q}きゃく。のこりの${r}人もすわるので、もう1きゃくいる。${q}＋1＝<b>${q + 1}きゃく</b>。`, figPack(k, "🧒", `長いす1きゃくに${k}人`)),
        `${n}÷${k} を計算しよう。あまった人はどうする?`, `あまった${r}人も、すわらないといけないね。`);
    }
    return withHints(build(G, 2, `ボールが${n}こあります。1箱に${k}こずつ入れます。<br>ボールが${k}こ入った箱は、何箱できますか。`, q, spreadW(q, [q + 1, r, q - 1, k, q + 2]), "箱",
      `${n}÷${k}＝${q}あまり${r}。${k}こ入った箱は <b>${q}箱</b>。のこりの${r}こだけの箱は、${k}こ入っていないので数えない。`, figPack(k, "⚽", `1箱に${k}こ`)),
      `${n}÷${k} を計算しよう。あまったボールの箱は数える?`, `聞かれているのは「${k}こ入った箱」の数だよ。`);
  }, [[/長いす/, "up"], [/買えるだけ/, "down"]]);

  /* ---------- 方陣算(中があいた正方形) ---------- */
  reg("方陣算", [1, 2], lv => {
    const G = "方陣算";
    if (lv === 1) {
      const n = ri(3, 5), ans = 4 * (n - 1);
      return withHints(build(G, 1, `図のように、●を、中があいた正方形の形にならべました(1辺に${n}こ)。<br>●は全部で何こありますか。`, ans, [4 * n, n * n, 4 * n - 2, ans + 1, ans - 1], "こ",
        `かどの●を2回数えないように、${n - 1}こずつ4つに分けて数える。${figRing(n, true)}${n - 1}×4＝<b>${ans}こ</b>。`, figRing(n, false)),
        "図の●を、1つずつしるしをつけながら数えよう。", `かどの●は、たての辺にも横の辺にも入っているよ。${n - 1}こずつ4つに分けてみよう。`);
    }
    const n = ri(6, 10), ans = 4 * (n - 1), ex = `<div class="figcap">(れい) 1辺に4こ → 3こずつ4つ → 12こ</div>`;
    if (Math.random() < 0.5) {
      return withHints(build(G, 2, `●を、中があいた正方形の形にならべます。図は1辺に4このときです。<br>1辺に${n}こならべると、●は全部で何こですか。`, ans, [4 * n, n * n, 4 * n - 2, ans + 4, ans - 4], "こ",
        `かどを2回数えないように、${n - 1}こずつ4つに分ける。${n - 1}×4＝<b>${ans}こ</b>。(${n}×4＝${4 * n} だと、かどの4こを2回数えている)`, figRing(4, true) + ex),
        "図のように、色ごとに分けて数えると、1つのまとまりは何こ?", `1辺${n}こなら、1つのまとまりは${n - 1}こ。それが4つ。`);
    }
    return withHints(build(G, 2, `●を、中があいた正方形の形にならべたら、全部で${ans}こでした。図は1辺に4このときです。<br>1辺に何こならんでいますか。`, n, [n - 1, ans / 4, n + 1, ans / 2, n + 2], "こ",
      `図のように4つのまとまりに分けると、1つのまとまりは ${ans}÷4＝${n - 1}こ。1辺には、それにかどの1こをたして ${n - 1}＋1＝<b>${n}こ</b>。`, figRing(4, true) + ex),
      `図のように4つに分けると、1つのまとまりは何こ?`, `1つのまとまりは ${ans}÷4＝${n - 1}こ。1辺はそれより1こ多い。`);
  });
})(window);
