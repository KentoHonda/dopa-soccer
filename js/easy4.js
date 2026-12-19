// やさしい問題 その4: 考えるなかま
// (場合の数・推理・魔方陣・集合・数のならび・てんびん・道順・うそつき)
// ホップ(かんたん) → ステップ(ふつう) → ジャンプ(questions.js の★1) が、同じ考え方でつながるように作る。
(function (global) {
  "use strict";
  const Q = global.Q, { ri, pick, shuffle, build, buildStr, SV, withAim, chainHTML, gridHTML, figBal, roadCount } = Q._h;
  const { reg, withHints, rep, nums, erow, tbl } = Q._e;
  const perms = a => a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
  const tx = (x, y, t, o) => `<text x="${x}" y="${y}" font-size="${(o && o.sz) || 18}" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="${(o && o.col) || "#1d2b4f"}">${t}</text>`;

  /* ---------- 場合の数(えだ分かれの図・かけ算) ---------- */
  // えだ分かれの図。rows: [{ r: 左の字, c: 右の字のならび(null なら「?」1つ) }]
  function figTree(rows, head) {
    const lh = 28, x1 = 40, x2 = 132; let y = head ? 26 : 6, g = "";
    if (head) g += tx(x1, 12, head[0], { sz: 13, col: "#5a6380" }) + tx(x2, 12, head[1], { sz: 13, col: "#5a6380" });
    rows.forEach(({ r, c }) => {
      const lf = c || ["?"], ym = y + (lf.length - 1) * lh / 2 + lh / 2;
      g += tx(x1, ym, r);
      lf.forEach((t, i) => {
        const yy = y + i * lh + lh / 2;
        g += `<line x1="${x1 + 13}" y1="${ym}" x2="${x2 - 15}" y2="${yy}" stroke="#5a6380" stroke-width="1.8"${c ? "" : ' stroke-dasharray="4 3"'}/>` + tx(x2, yy, t, { col: t === "?" ? "#c0392b" : "#1d2b4f" });
      });
      y += lf.length * lh + 6;
    });
    return SV(172, y + 2, g, 180);
  }
  // 名前を円のまわりにおいて、lines の2人を線でむすぶ
  function figPairs(names, lines) {
    const n = names.length, c = 80, R = 56, P = names.map((_, i) => { const a = -Math.PI / 2 + 2 * Math.PI * i / n + (n === 4 ? -Math.PI / 4 : 0); return [c + R * Math.cos(a), c + R * Math.sin(a)].map(v => +v.toFixed(1)); });
    let g = lines.map(([i, j]) => `<line x1="${P[i][0]}" y1="${P[i][1]}" x2="${P[j][0]}" y2="${P[j][1]}" stroke="#c0392b" stroke-width="3"/>`).join("");
    g += P.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="17" fill="#cfe0ff" stroke="#1d2b4f" stroke-width="2"/>` + tx(x, y, names[i])).join("");
    return SV(160, 160, g, 170);
  }
  // (場合の数・魔方陣・集合・てんびん・道順)まちがいは「よくあるまちがい」から1〜2こを くじで えらぶ。
  // のこりは numChoices が 答えの上と下に ちらす(4つ わたすと、答えの大きさの順番が いつも同じあたりになる)
  const some = (ws, ans) => shuffle([...new Set(ws)].filter(w => Number.isInteger(w) && w > 0 && w !== ans)).slice(0, ri(1, 2));
  const HEAD10 = ["十のくらい", "一のくらい"];
  reg("場合の数", [1, 2], (lv, kind) => {
    const G = "場合の数";
    if (lv === 1 && kind === "iin") {   // 「委員長と副委員長」のホップ: 3人で、えだ分かれの図のつづきを考える
      // えだ分かれの図(とき方)は ヒントボタンの図へ移した。問題は 自分で書き出して数える
      const P = ["A", "B", "C"], HD = ["委員長", "ふく委員長"];
      const q = withHints(build(G, 1, `A・B・Cの3人の中から、委員長と副委員長を1人ずつえらびます。<br>えらび方は全部で何通りありますか。`, 6, some([3, 9, 2, 5], 6), "通り",
        `Aさんが委員長のとき、副委員長は のこりの2人で2通り(B・C)。Bさんが委員長のときも、Cさんが委員長のときも2通りずつ。2＋2＋2＝<b>6通り</b>(3×2＝6)。${figTree(P.map(x => ({ r: x, c: P.filter(y => y !== x) })), HD)}`),
        "Aさんが委員長のときは2通り。Bさんが委員長のとき、副委員長になれるのはだれ?", "委員長は3通り。そのどれにも、副委員長が2通りずつあるよ。");
      q.aim = ["えだ分かれの図で数える", "下の図は、Aさんが委員長のときだけ。Bさん・Cさんが委員長のときの えだもかいて、えだの先を全部数えよう。",
        figTree(P.map((x, i) => ({ r: x, c: i ? null : P.filter(y => y !== x) })), HD)];
      return q;
    }
    if (lv === 1 && kind === "toban") {   // 「当番を2人」のホップ: 2人の組を書き出して数える(線でむすんだ図は ヒントボタンへ移した)
      const n = pick([3, 4]), P = "ABCD".slice(0, n).split(""), all = [];
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) all.push([i, j]);
      const ans = all.length;
      const q = withHints(build(G, 1, `${P.join("・")}の${n}人の中から、そうじ当番を2人えらびます。<br>えらび方は全部で何通りありますか。`, ans, some([n * (n - 1), n * n, n], ans), "通り",
        `2人の組は、図の線1本で1つ。線を数えると ${all.map(([i, j]) => P[i] + "と" + P[j]).join("、")} の <b>${ans}通り</b>。(「AとB」と「BとA」は同じ組なので、1回だけ数える)<div style="text-align:center">${figPairs(P, all)}</div>`),
        "Aさんと組む人から順に、2人の組を書き出してみよう。", "「AとB」と「BとA」は同じ組。同じ組を2回数えていないか、たしかめよう。");
      q.aim = ["2人の組には順番がない", "2人の組を線でむすぶと数えやすいよ。下の図の線を、しるしをつけながら1本ずつ数えよう。", figPairs(P, all)];
      return q;
    }
    if (lv === 1) {
      if (kind === "card" || (!kind && Math.random() < 0.5)) {
        // ホップ: 3まいか4まい。図は 十の位ごとの枝を全部かいて、十の位が いちばん小さいときだけ 一の位を見せる
        // (この図は とき方なので、問題には出さず ヒントボタンの図にする)
        const n = pick([3, 4]), d = shuffle(nums(1, 9)).slice(0, n).sort((a, b) => a - b), rest = x => d.filter(y => y !== x).map(String), ans = n * (n - 1);
        const q = withHints(build(G, 1, `${d.join("、")} の${n}まいのカードがあります。このうち2まいをならべて、2けたの数を作ります。<br>2けたの数は、全部で何通りできますか。`, ans,
          some(n === 3 ? [3, 9, 2, 5] : [4, 16, 3, 6, 7], ans), "通り",
          `十の位が${d[0]}のとき、一の位は のこりの${n - 1}まいで${n - 1}通り(${rest(d[0]).map(y => d[0] + y).join("、")})。十の位がほかのカードのときも${n - 1}通りずつ。${d.map(() => n - 1).join("＋")}＝<b>${ans}通り</b>(${n}×${n - 1}＝${ans})。${figTree(d.map(x => ({ r: String(x), c: rest(x) })), HEAD10)}`),
          `十の位が${d[0]}のときは${n - 1}通り。十の位が${d[1]}のときは、一の位に何が入る?`, `十の位は${n}通り。そのどれにも、一の位が${n - 1}通りずつあるよ。`);
        q.aim = ["同じカードは2回使えない", "十の位を1まい決めると、一の位は のこりのカードから。下の図のつづきの えだもかいて、全部数えよう。",
          figTree(d.map((x, i) => ({ r: String(x), c: i ? null : rest(x) })), HEAD10)];
        return q;
      }
      // (型の注文がないときだけ出る)シャツとズボン。○の表(とき方)は ヒントボタンへ移して、解説には ○を全部書いた表を入れた
      const a = ri(2, 3), b = ri(2, 4), ans = a * b, SH = ["赤", "青", "黄"].slice(0, a), PA = ["ア", "イ", "ウ", "エ"].slice(0, b);
      const fig = all => tbl([["", ...PA.map(p => `ズボン${p}`)], ...SH.map((s, i) => [`${s}のシャツ`, ...PA.map(() => i && !all ? "" : "○")])], { head: true, side: true });
      const q = withHints(build(G, 1, `シャツが${a}まい(${SH.join("・")})、ズボンが${b}本(${PA.join("・")})あります。シャツとズボンを1つずつえらんで着ます。<br>組み合わせは全部で何通りありますか。`, ans, some([a + b, a, b], ans), "通り",
        `${SH[0]}のシャツのとき、ズボンは${b}通り。ほかのシャツのときも${b}通りずつ。${fig(true)}${SH.map(() => b).join("＋")}＝<b>${ans}通り</b>(${b}×${a}＝${ans})。`),
        `${SH[0]}のシャツのとき、組めるズボンは何本? ほかのシャツのときは?`, `シャツ1まいにつき、ズボンは${b}通りずつあるよ。`);
      q.aim = ["シャツとズボンの組み合わせ", "下のような表をかいて、組み合わせ1つに○を1つつけよう。のこりのマスもうめると、○はいくつ?", fig(false)];
      return q;
    }
    const t = kind === "card" ? 0 : kind === "iin" ? 1 : kind === "toban" ? 2 : ri(0, 2), n = pick([4, 5]), P = "ABCDE".slice(0, n).split("");
    if (t === 0) {
      // ステップ: 図は 十の位が いちばん小さいカードの枝だけ。ほかの十の位は 自分で考える
      const d = shuffle(nums(1, 9)).slice(0, n).sort((a, b) => a - b), ans = n * (n - 1);
      // (ステップの図は「1つ分から ぜんたいを考える」ための問題の一部なので のこす。ヒントボタンへ移すと、4まいのとき ホップと同じ問題になる)
      return withAim(withHints(build(G, 2, `${d.join("、")} の${n}まいのカードから2まいをならべて、2けたの数を作ります。<br>2けたの数は、全部で何通りできますか。<br>(図は、十の位が${d[0]}のときだけをかいたものです)`, ans, some([n * n, ans / 2, n + (n - 1), n - 1], ans), "通り",
        `十の位が${d[0]}のときは、図のように${n - 1}通り。十の位は ${d.join("・")} の${n}通りあって、そのどれにも、一の位は のこりの${n - 1}まいで${n - 1}通りずつ。${tbl([["十の位", ...d], ["一の位", ...d.map(() => `${n - 1}通り`)]], { side: true })}${n}×${n - 1}＝<b>${ans}通り</b>。`,
        figTree([{ r: String(d[0]), c: d.slice(1).map(String) }], HEAD10)),
        `十の位が${d[0]}のときは${n - 1}通り。十の位になれるカードは、ほかに何まいある?`, `十の位は${n}通り。そのどれにも、一の位が${n - 1}通りずつあるよ。`),
        "図は1つの十の位の分だけ", "ほかの十の位のときも、えだの数は同じかな? 全部かかずに「同じ数ずつが、いくつ分」と考えよう。");
    }
    if (t === 1) {
      const ans = n * (n - 1);
      return withAim(withHints(build(G, 2, `${P.join("・")}の${n}人の中から、委員長と副委員長を1人ずつえらびます。<br>えらび方は全部で何通りありますか。<br>(図は、${P[0]}さんが委員長のときです)`, ans, some([n * n, ans / 2, n + (n - 1), n - 1], ans), "通り",
        `委員長が${P[0]}さんのとき、副委員長は のこりの${n - 1}人で${n - 1}通り。委員長は${n}通りあって、だれが委員長でも 副委員長は${n - 1}通りずつ。${tbl([["委員長", ...P.map(x => `${x}さん`)], ["副委員長", ...P.map(() => `${n - 1}通り`)]], { side: true })}${n}×${n - 1}＝<b>${ans}通り</b>。(「${P[0]}さんが委員長で${P[1]}さんが副」と「${P[1]}さんが委員長で${P[0]}さんが副」は、べつのえらび方)`,
        figTree(P.map((x, i) => ({ r: x, c: i ? null : P.filter(y => y !== x) })), ["委員長", "ふく委員長"])),
        `${P[0]}さんが委員長のときは${n - 1}通り。${P[1]}さんが委員長のときは?`, `委員長は${n}通り。そのどれにも、副委員長が${n - 1}通りずつ。`),
        "図は1人が委員長のときだけ", "だれが委員長でも、副委員長になれる人数は同じかな? 全部かかずに「同じ数ずつが、いくつ分」と考えよう。");
    }
    const ans = n * (n - 1) / 2, allL = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) allL.push([i, j]);
    return withAim(withHints(build(G, 2, `${P.join("・")}の${n}人の中から、そうじ当番を2人えらびます。<br>えらび方は全部で何通りありますか。<br>(2人の組を線でむすぶと考えます。図の線は、${P[0]}さんと組むえらび方です)`, ans, some([n * (n - 1), n * n, n, n - 1], ans), "通り",
      `${P[0]}さんと組むのは${n - 1}通り。${P[1]}さんと組むのは(${P[0]}さんとの組はもう数えたので)${n - 2}通り。…と数えると ${nums(1, n - 1).reverse().join("＋")}＝<b>${ans}通り</b>。線の数と同じになる。${figPairs(P, allL)}`, figPairs(P, allL.filter(([i]) => i === 0))),
      `${P[0]}さんと組むえらび方は${n - 1}通り。つぎに${P[1]}さんと組むえらび方を考えよう(${P[0]}さんとの組は、もう数えたよ)。`, `「${P[0]}と${P[1]}」と「${P[1]}と${P[0]}」は同じ組。2人をむすぶ線が何本になるかを数えよう。`),
      "図はAさんの線だけ", "のこりの線を自分でかき足そう。もうかいた線は かかないようにして、同じ組を2回数えないようにしよう。");
  }, [[/カード/, "card"], [/委員長/, "iin"], [/当番/, "toban"]]);

  /* ---------- 推理(順位の席をかいて入れる) ---------- */
  reg("推理", [1, 2], lv => {
    const G = "推理", P = ["A", "B", "C"], all = perms(P), lab = o => o.join("→");
    const seats = o => tbl([["1位", "2位", "3位"], o || ["", "", ""]], { head: true });
    for (;;) {
      const T = pick(all), at = (o, x) => o.indexOf(x), rel = [];
      for (const x of P) for (const y of P) if (x !== y) {
        if (at(T, x) < at(T, y)) rel.push({ t: `${x}さんは${y}さんより先にゴールしました。`, f: o => at(o, x) < at(o, y) }, { t: `${y}さんは${x}さんより後にゴールしました。`, f: o => at(o, x) < at(o, y) });
        if (at(T, x) === at(T, y) + 1) rel.push({ t: `${x}さんは${y}さんのすぐ後にゴールしました。`, f: o => at(o, x) === at(o, y) + 1, just: true });
      }
      let used, how, h2;
      if (lv === 1) {
        const k = pick([0, 2]), X = T[k], [Y, Z] = T.filter(v => v !== X);
        const direct = { t: `${X}さんは${k ? "3位(さいご)" : "1位"}でした。`, f: o => at(o, X) === k };
        used = shuffle([direct, pick(rel.filter(r => !r.just && r.t.includes(Y) && r.t.includes(Z)))]);
        how = `まず、${X}さんを${k + 1}位の席に入れる。のこりの2つの席に、${Y}さん→${Z}さんの順に入れる。`;
        h2 = `${X}さんは${k + 1}位。のこりの${Y}さんと${Z}さんは、どちらが先かな?`;
      } else {
        const neg = P.flatMap(x => [at(T, x) !== 0 ? { t: `${x}さんは1位ではありません。`, f: o => at(o, x) !== 0 } : null, at(T, x) !== 2 ? { t: `${x}さんは3位(さいご)ではありません。`, f: o => at(o, x) !== 2 } : null]).filter(Boolean);
        const pool = [...rel, ...neg], pairs = [];
        for (let i = 0; i < pool.length; i++) for (let j = i + 1; j < pool.length; j++)
          if ((rel.includes(pool[i]) || rel.includes(pool[j])) && all.filter(o => pool[i].f(o) && pool[j].f(o)).length === 1) pairs.push([pool[i], pool[j]]);
        if (!pairs.length) continue;
        used = shuffle(pick(pairs));
        how = "1位・2位・3位の席をかいて、ヒントに合うように入れていく。6通りのならび方のうち、2つのヒントの両方に合うのは1つだけ。";
        h2 = used.some(u => u.just) ? "「すぐ後」は、すぐとなりの順位。「より先」「より後」は、間にだれかいてもいいよ。" : used.some(u => /ではありません/.test(u.t)) ? "「〜ではありません」のヒントは、その人が入れない席に×をつけよう。" : "「より先」のヒントをつなげて、3人の順番を考えよう。";
      }
      if (all.filter(o => used.every(u => u.f(o))).length !== 1) continue;
      const score = o => used.filter(u => u.f(o)).length, wr = all.filter(o => lab(o) !== lab(T)).sort((p, q) => score(q) - score(p)).map(lab);
      // 空の席の表(とき方)は 問題には出さず、ヒントボタンの図にする(ジャンプ・シュートと同じく、表は自分でかく)
      const q = withHints(buildStr(G, lv, `${P.join("・")}の3人がかけっこをしました(同じ順位の人はいません)。次のことがわかっています。<ul class="hints">${used.map(u => `<li>${u.t}</li>`).join("")}</ul>1位から順にならべると、どうなりますか。`, lab(T), wr,
        `${how}${seats(T)}答えは <b>${lab(T)}</b>。`),
        lv === 1 ? "1位・2位・3位の席をかいて、何位かがはっきりわかっている人から入れよう。" : "1位・2位・3位の席に、ヒントを1つずつためしながら入れてみよう。", h2);
      q.aim = lv === 1 ? ["決まるところから入れる", "下のような席の表をかこう。ヒントは書いてある順でなくていいので、席がすぐ決まるヒントから先に使おう。", seats(null)]
        : ["すぐに決まる人がいない", "「もしも この人が1位なら?」と下の席の表に入れて、ヒントに合うかを調べよう。合わなければ、べつの人でためそう。", seats(null)];
      return q;
    }
  });

  /* ---------- 魔方陣(1つだけ空いている列をさがす) ---------- */
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const LNAME = ["いちばん上の横の列", "まん中の横の列", "いちばん下の横の列", "左のたての列", "まん中のたての列", "右のたての列", "ななめの列", "ななめの列"];
  reg("魔方陣", [1, 2], lv => {
    const G = "魔方陣", rot = x => [x[6], x[3], x[0], x[7], x[4], x[1], x[8], x[5], x[2]], flip = x => [x[2], x[1], x[0], x[5], x[4], x[3], x[8], x[7], x[6]];
    let b = [2, 7, 6, 9, 5, 1, 4, 3, 8];
    for (let i = ri(0, 3); i > 0; i--) b = rot(b);
    if (Math.random() < 0.5) b = flip(b);
    const sh = lv === 1 ? 0 : ri(0, 2), sq = b.map(v => v + sh), S = 3 * sq[4];   // かんたんは1〜9、ふつうは2〜10や3〜11も
    for (;;) {
      const q = ri(0, 8), o = lv === 2 ? pick(nums(0, 8).filter(i => i !== q)) : -1;
      if (lv === 2 && !LINES.some(L => L.includes(q) && L.includes(o))) continue;   // 「?」と同じ列に、もう1つの空らんがある問題にする
      const okL = nums(0, 7).filter(k => LINES[k].includes(q) && !LINES[k].includes(o)), k = pick(okL), oth = LINES[k].filter(i => i !== q), ans = sq[q];
      const cells = [0, 1, 2].map(r => [0, 1, 2].map(c => { const i = r * 3 + c; return i === q ? "?" : i === o ? "" : String(sq[i]); }));
      const done = [0, 1, 2].map(r => [0, 1, 2].map(c => String(sq[r * 3 + c])));
      return withAim(withHints(build(G, lv, `たて・横・ななめに3つずつならんだ数をたすと、どれも<b>${S}</b>になるようにします。${lv === 2 ? "(空いているマスが2つあります)" : ""}<br>「?」に入る数は何ですか。`, ans,
        some([lv === 2 ? sq[o] : sq[(q + 1) % 9], S - sq[oth[0]], S - sq[oth[1]], sq[oth[0]] + sq[oth[1]]], ans), "",
        `${LNAME[k]}を見ると、${sq[oth[0]]}と${sq[oth[1]]}がわかっている。${S}−${sq[oth[0]]}−${sq[oth[1]]}＝<b>${ans}</b>。${lv === 2 ? "(もう1つの空らんがある列は、まだ使えない)" : ""}完成するとこうなる。${gridHTML(done, "mgrid small")}`, gridHTML(cells)),
        lv === 1 ? "「?」と同じ列(たて・横・ななめ)を1つえらんで、その列の数を見よう。" : "「?」と同じ列で、ほかの2つの数がどちらもわかっている列をさがそう。空らんがある列は使えないよ。",
        `${LNAME[k]}が使える。${S}から、わかっている2つの数をひこう。`),
        ...(lv === 1 ? ["どの列も、たすと同じ数", "「?」の列の数を全部たすと、和になるね。和はわかっているから、「?」はどう出せるかな?"]
          : ["空いているマスが ほかにもある", "「?」のほかにも空らんがある列は、まだ使えないね。「?」の列を全部見て、使える列をさがそう。"]));
    }
  });

  /* ---------- 集合(図にかいて、2回数えないように) ---------- */
  function figVenn(x, y, z, nA, nB) {   // x: 左だけ / y: 重なり / z: 右だけ("" ならかかない)
    let g = `<circle cx="112" cy="84" r="62" fill="#2b6cff" fill-opacity=".1" stroke="#2b6cff" stroke-width="2.5"/><circle cx="188" cy="84" r="62" fill="#e8402e" fill-opacity=".1" stroke="#e8402e" stroke-width="2.5"/>`;
    g += tx(78, 12, nA, { sz: 13, col: "#2b6cff" }) + tx(222, 12, nB, { sz: 13, col: "#c0392b" });
    const v = (X, t) => t === "" ? "" : tx(X, 88, t, { sz: 18, col: t === "?" ? "#c0392b" : "#1d2b4f" });
    g += v(84, x) + v(150, y) + v(216, z) + tx(150, 156, "まん中は りょうほう すきな人", { sz: 13, col: "#5a6380" });
    return SV(300, 166, g, 300);
  }
  reg("集合", [1, 2], lv => {
    const G = "集合", [A, B, nA, nB] = pick([["犬", "ねこ", "犬がすき", "ねこがすき"], ["サッカー", "野球", "サッカーがすき", "野球がすき"], ["りんご", "みかん", "りんごがすき", "みかんがすき"]]);
    if (lv === 1) {
      const x = ri(3, 12), y = ri(2, 6), z = ri(3, 12);
      if (Math.random() < 0.5) {
        return withAim(withHints(build(G, 1, `クラスで、${A}と${B}が好きかを聞いて、図にまとめました。(図の数は人数です)<br>${A}が好きな人は、全部で何人ですか。`, x + y, some([x, x + y + z, y, x + z], x + y), "人",
          `${A}が好きな人は、青い円の中の人。${A}だけが好きな${x}人と、両方とも好きな${y}人をたして ${x}＋${y}＝<b>${x + y}人</b>。`, figVenn(`${x}人`, `${y}人`, `${z}人`, nA, nB)),
          `青い円(${A}が好き)の中には、数が2つあるね。`, `まん中の${y}人も、${A}が好きな人だよ。`),
          "円のどこを数えるか", `${A}が好きな人は、青い円の中にいる人。円の中を指でなぞって、入っている数を もれなく見つけよう。`);
      }
      return withAim(withHints(build(G, 1, `クラスで、${A}と${B}が好きかを聞いて、図にまとめました。(図の数は人数です)<br>${A}か${B}が好きな人(両方とも好きな人もふくめます)は、全部で何人ですか。`, x + y + z, some([x + 2 * y + z, x + z, x + y, y + z], x + y + z), "人",
        `2つの円の中にいる人を数える。${x}＋${y}＋${z}＝<b>${x + y + z}人</b>。まん中の${y}人を2回たさないように。`, figVenn(`${x}人`, `${y}人`, `${z}人`, nA, nB)),
        "2つの円の中にある数を、全部たそう。", `まん中の${y}人は1回だけ数えるよ。`),
        "重なりを2回数えない", "図を左・まん中・右の部分に分けて見よう。どの部分も1回ずつ数えて、もれや重なりがないようにしよう。");
    }
    // ステップは「どちらか一方でも好きな人(合わせた人数)」だけ。ジャンプ・シュート(全体から引く・両方を出す)の土台になる
    // まん中だけ数を書いた図(とき方)は 問題には出さず、ヒントボタンの図にする(ジャンプ・シュートと同じく、図は自分でかく)
    const c = ri(2, 6), a = c + ri(3, 12), b = c + ri(3, 12);
    const q = withHints(build(G, 2, `クラスで聞くと、${A}が好きな人は${a}人、${B}が好きな人は${b}人、両方とも好きな人は${c}人でした。<br>${A}か${B}が好きな人(両方とも好きな人もふくめます)は、全部で何人ですか。`, a + b - c, some([a + b, a + b + c, a + b - 2 * c, a - c + b - c], a + b - c), "人",
      `${a}＋${b} だと、両方とも好きな${c}人を2回数えてしまう。${a}＋${b}−${c}＝<b>${a + b - c}人</b>。${figVenn(`${a - c}人`, `${c}人`, `${b - c}人`, nA, nB)}`),
      `${a}＋${b} だと、両方とも好きな${c}人はどうなる?`, `2回数えた${c}人を1回分ひこう。`);
    q.aim = ["人数に重なりが入っている", `「${A}が好き」の人数にも「${B}が好き」の人数にも、両方好きな人が入っているよ。下のような図をかいて考えよう。`, figVenn("", `${c}人`, "", nA, nB)];
    return q;
  });

  /* ---------- 数のならび(ちがいを書く) ---------- */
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
  const STEP2 = [
    () => { const a = ri(1, 9), s = [a]; for (let k = 1; k < 6; k++) s.push(s[k - 1] + k); return { s, lab: nums(1, 5).map(k => "+" + k), h: "ちがいは +1、+2、+3 …と、1ずつ大きくなっている。" }; },
    () => { const a = ri(1, 3), s = [a]; for (let k = 1; k < 6; k++) s.push(s[k - 1] * 2); return { s, lab: rep("×2", 5), h: "どれも、前の数の2倍になっている。" }; },
    () => { const u = ri(4, 9), d = ri(1, u - 2), a = ri(d + 1, 12), s = [a]; for (let k = 1; k < 6; k++) s.push(k % 2 ? s[k - 1] + u : s[k - 1] - d); return { s, lab: nums(1, 5).map(k => k % 2 ? "+" + u : "−" + d), h: `+${u} と −${d} をくり返している。` }; },
  ];
  reg("数のならび", [1, 2], lv => {
    const G = "数のならび";
    let s, lab, h;
    if (lv === 1) {
      const d = pick([2, 3, 4, 5, 10]), down = Math.random() < 0.3, a = down ? ri(5 * d + 2, 5 * d + 20) : ri(1, 15);
      s = nums(0, 5).map(i => down ? a - d * i : a + d * i); lab = rep((down ? "−" : "+") + d, 5); h = `どれも ${lab[0]} になっている。`;
    } else ({ s, lab, h } = pick(STEP2)());
    const show = lv === 1 ? 2 : 3, qi = Math.random() < 0.7 ? 5 : 4, ans = s[qi], a1 = s[qi - 1], a0 = s[qi - 2];
    return withAim(withHints(build(G, lv, `数が、あるきまりでならんでいます。<br>「?」に入る数はいくつですか。<br>(矢じるしの上の小さい字は、となりの数への進み方です)`, ans,
      spreadW(ans, [a1 + (a1 - a0), a1 * 2, a1 + 2 * (a1 - a0), ans + (a1 - a0), ans + 1, ans - 1]), "",
      `${h}${chainHTML(s, lab, -1)}答えは <b>${ans}</b>。`, chainHTML(s, lab.map((v, i) => i < show ? v : ""), qi)),
      "矢じるしの上に書いてある進み方のつづきを、自分で書いてみよう。", lv === 1 ? `どこも ${lab[0]} ずつ。` : h),
      // ホップ(lv2): 書いてある3つの進み方から きまりを見つける。lv1 はゲームでは使わない
      ...(lv === 1 ? ["同じ進み方のくり返し", "書いてある進み方が、そのあとも つづくとしたら、「?」は いくつになるかな?"]
        : ["進み方のきまりを見つける", "書いてある3つの進み方を、くらべてみよう。同じかな? かわるなら、どうかわっているかな?"]));
  });

  /* ---------- てんびん(つりあう＝同じ重さ) ---------- */
  const gcd = Q._h.gcd;
  reg("てんびん", [1, 2, 4], lv => {
    const G = "てんびん", [A, B] = shuffle(["🍎", "🍊", "🍌", "🍇", "🍓", "🍐"]), same = "(同じくだものは、どれも同じ重さです)";
    // 重さは どれも10の倍数にして、まちがいも10の倍数だけ わたす(numChoices が 10とびで うめるので、答えだけ キリがいい、にならない)
    const s10 = (ws, ans) => some(ws.filter(v => v % 10 === 0), ans);
    if (lv === 1) {
      const k = ri(2, 4), w = 10 * ri(2, 9), W = k * w;
      if (Math.random() < 0.5)
        return withAim(withHints(build(G, 1, `てんびんが図のようにつりあっています。${same}<br>${A}1個の重さは何gですか。`, w, s10([W, W * k, W - w, W + w], w), "g",
          `つりあっているので、${A}${k}個で${W}g。${A}1個は ${W}÷${k}＝<b>${w}g</b>。`, figBal(rep(A, k), [W])),
          `つりあっているとき、左と右は同じ重さ。${A}${k}個で何g?`, `${W}gを${k}こに同じように分けよう。`),
          "つりあう＝同じ重さ", `つりあっているので、左の皿と右の皿は同じ重さ。図を「${A}□個で□g」と ことばにしてみよう。`);
      return withAim(withHints(build(G, 1, `てんびんが図のようにつりあっています。${same}<br>${A}${k}個の重さは何gですか。`, W, s10([w, w * (k + 1), W + w, W - w], W), "g",
        `つりあっているので、${A}1個は${w}g。${k}個では ${w}×${k}＝<b>${W}g</b>。`, figBal([A], [w])),
        `${A}1個の重さは何g?`, `${w}gが${k}こ分。`),
        "つりあう＝同じ重さ", "つりあっているので、左の皿と右の皿は同じ重さ。図からわかることと、聞かれていることを分けて考えよう。");
    }
    if (lv === 2) {
      // ステップ: 「右の重さを出す(かけ算)」→「左の個数でわる(わり算)」の2つの式
      let a, b; do { a = ri(2, 3); b = ri(a + 1, 5); } while (gcd(a, b) > 1);
      const m = 10 * ri(1, 4), wB = a * m, tot = wB * b, ans = b * m;
      return withAim(withHints(build(G, 2, `てんびんが図のようにつりあっています。${same}<br>${B}1個の重さは${wB}gです。${A}1個の重さは何gですか。`, ans, s10([tot, wB, wB * a, ans + wB], ans), "g",
        `右の${B}${b}個は ${wB}×${b}＝${tot}g。つりあっているので、左の${A}${a}個も${tot}g。${A}1個は ${tot}÷${a}＝<b>${ans}g</b>。`, figBal(rep(A, a), rep(B, b))),
        `まず、右の${B}${b}個で何gになるかを出そう。`, `左の${A}${a}個も、それと同じ重さ。${a}こに同じように分けよう。`),
        "ちがうものどうしが つりあう", "重さがわかっているほうの皿から先に考えよう。左と右は同じ重さだから、そのあと もう一方の皿を考えよう。");
    }
    // 4問目(シュートのつぎ): 両方の皿にある同じものを、同じ数ずつ取る
    const p = ri(1, 2), d = ri(1, 2), r = p + d, q = ri(d + 1, 5 - p);   // 左: A p個＋B q個 / 右: A r個
    const w = d === 2 && q % 2 ? 20 * ri(1, 3) : 10 * ri(2, 6), wq = w * q, ans = wq / d;   // 答えも10の倍数になるように
    // 解説の図: 両方の皿から A を取ったあとの てんびん
    return withAim(withHints(build(G, 4, `てんびんが図のようにつりあっています。${same}<br>${B}1個の重さは${w}gです。<br>${A}1個の重さは何gですか。`, ans,
      s10([wq / r, d > 1 ? wq : 0, wq / (p + r), w, ans + w], ans), "g",
      `左にも右にも${A}がある。両方の皿から${A}を${p}個ずつ取っても、つりあったまま。のこりは 左が${B}${q}個、右が${A}${d}個。<div style="text-align:center">${figBal(rep(B, q), rep(A, d))}</div>${B}${q}個は ${w}×${q}＝${wq}g なので、${A}${d}個も${wq}g。${d > 1 ? `${A}1個は ${wq}÷${d}＝<b>${ans}g</b>。` : `つまり ${A}1個が <b>${ans}g</b>。`}`,
      figBal([...rep(A, p), ...rep(B, q)], rep(A, r))),
      `左と右の両方に${A}があるね。同じものを両方の皿から同じ数だけ取っても、てんびんはつりあったままだよ。`,
      `${A}を${p}個ずつ取ると、左は${B}${q}個、右は${A}${d}個。${B}${q}個で何g?`),
      "両方の皿に同じものがある", "このままでは重さが出せないね。両方の皿にあるものに目をつけて、図を かんたんにできないか考えよう。");
  });

  /* ---------- 道順(かどに道順の数を書きこむ) ---------- */
  function figRoad2(m, n, lab) {   // lab[i][j]: かどに書く字(null なら丸もかかない)
    const s = 52, p = 30, W = m * s + 2 * p, H = n * s + 2 * p + 6, X = i => p + i * s, Y = j => p + (n - j) * s; let b = "", ex = "";
    for (let j = 0; j <= n; j++) for (let i = 0; i < m; i++) b += `<line x1="${X(i)}" y1="${Y(j)}" x2="${X(i + 1)}" y2="${Y(j)}"/>`;
    for (let i = 0; i <= m; i++) for (let j = 0; j < n; j++) b += `<line x1="${X(i)}" y1="${Y(j)}" x2="${X(i)}" y2="${Y(j + 1)}"/>`;
    if (lab) for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) {
      const t = lab[i][j]; if (t === null) continue;
      ex += `<circle cx="${X(i)}" cy="${Y(j)}" r="12" fill="#fff" stroke="#e08a00" stroke-width="1.5"/>` + (t === "" ? "" : tx(X(i), Y(j), t, { sz: 13, col: t === "?" ? "#c0392b" : "#b35a00" }));
    }
    ex += `<text x="${X(0) - 4}" y="${Y(0) + 32}" font-size="19" text-anchor="middle">🤖</text><text x="${X(m) + 4}" y="${Y(n) - 15}" font-size="18" text-anchor="middle">🏁</text>`;
    return SV(W, H, `<g stroke="#1d2b4f" stroke-width="3" stroke-linecap="round">${b}</g>${ex}`, Math.min(W * 1.15, 340));
  }
  const routes = (m, n) => !m && !n ? [""] : [...(m ? routes(m - 1, n).map(r => r + "右") : []), ...(n ? routes(m, n - 1).map(r => r + "上") : [])];
  reg("道順", [1, 2], lv => {
    const G = "道順", rule = `ロボット🤖は、道にそって<b>右</b>か<b>上</b>にだけ進めます。<br>`;
    if (lv === 1) {
      const [m, n] = pick([[1, 1], [2, 1], [1, 2], [3, 1], [1, 3]]), N = roadCount(m, n), ans = N[m][n];
      return withAim(withHints(build(G, 1, `${rule}🤖から🏁まで行く道順は、全部で何通りありますか。`, ans, some([m + n, m * n, ans + 1], ans), "通り",
        `指で道をなぞって数える。${routes(m, n).map(r => r.split("").join("→")).join("、")} の <b>${ans}通り</b>。かどに「そこまで行く道順の数」を書くと、こうなる。${figRoad2(m, n, N.map(r => r.map(String)))}`, figRoad2(m, n, null)),
        "指で道をなぞってみよう。右と上にしか進めないよ。", "どこで上に曲がるかで、道順が1つずつ決まるよ。"),
        "右と上にしか進めない", "道順を「右→上…」のように ことばで書き出そう。書く順番を決めて、もれや重なりがないようにしよう。");
    }
    // ステップ: かどに道順の数を書きこむ やり方(説明の文と、数を書いたかど)は とき方なので、問題には出さず ヒントボタンへ移した
    const [m, n] = pick([[2, 2], [3, 2], [2, 3], [4, 2], [2, 4]]), N = roadCount(m, n), ans = N[m][n];
    const lab = N.map((r, i) => r.map((v, j) => i === m && j === n ? "?" : !i || !j || (i === 1 && j === 1) ? String(v) : ""));
    const q = withHints(build(G, 2, `${rule}🤖から🏁まで行く道順は、全部で何通りありますか。`, ans, some([m * n, m + n, (m + 1) * (n + 1)], ans), "通り",
      `どのかども「左のかどの数＋下のかどの数」になる。左下から順に書きこんでいくと、🏁のかどは <b>${ans}通り</b>。${figRoad2(m, n, N.map(r => r.map(String)))}`, figRoad2(m, n, null)),
      "🤖のすぐ右や すぐ上のかどへは、何通りで行ける? どのかどにも、左からか下からしか来られないよ。", "どのかども「左のかどの数＋下のかどの数」。");
    q.aim = ["なぞって数えるには道が多い", "かどに「🤖からそこまで行く道順の数」を書きこむと数えやすい。下の図の、あいている丸をうめていこう。", figRoad2(m, n, lab)];
    return q;
  });

  /* ---------- うそつき(もし〜なら、とためす) ---------- */
  const BX = ["赤", "青", "黄"];
  const mkSt = () => BX.map(sp => { const x = ri(0, 2), pos = Math.random() < 0.5; return { sp, t: `宝物は${BX[x]}の箱に${pos ? "あります" : "ありません"}。`, f: tr => (tr === x) === pos }; });
  const say = st => `<ul class="hints">${st.map(s => `<li><b>${s.sp}の箱</b>「${s.t}」</li>`).join("")}</ul>`;
  // もしも表。cols[t]: "show" なら○×を書く、"?" なら「?」、それ以外は空ける。cnt: いちばん下に「うその数」の行をつける
  const ifTable = (st, cols, cnt, hit) => `<table class="ttab"><tr><th></th>${BX.map(b => `<th>${b}に<br>あるとき</th>`).join("")}</tr>${st.map(s => `<tr><td>${s.sp}の箱</td>${BX.map((_, t) =>
    cols[t] === "show" ? `<td>${s.f(t) ? "○" : "×"}</td>` : cols[t] === "?" ? `<td class="q">?</td>` : "<td></td>").join("")}</tr>`).join("")}${cnt ? `<tr><td>うその数</td>${BX.map((_, t) => `<td${t === hit ? ' class="hit"' : ""}>${st.filter(s => !s.f(t)).length}</td>`).join("")}</tr>` : ""}</table>`;
  const SETLAB = { 0: "どの箱もうそを言っていない", 1: "赤の箱だけ", 2: "青の箱だけ", 4: "黄の箱だけ", 3: "赤と青の箱", 5: "赤と黄の箱", 6: "青と黄の箱", 7: "3つの箱ぜんぶ" };
  const SETORD = [0, 1, 2, 4, 3, 5, 6, 7], ORDLAB = SETORD.map(m => SETLAB[m]), bits = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1);
  reg("うそつき", [1, 2], lv => {
    const G = "うそつき", intro = `宝物は ${BX.join("・")} の箱のどれか1つに入っています。それぞれの箱が言いました。`;
    if (lv === 1) {
      for (;;) {
        const st = mkSt(), H = ri(0, 2), mask = st.reduce((m, s, i) => m | (s.f(H) ? 0 : 1 << i), 0);
        if (bits(mask) === 0 || bits(mask) === 3) continue;   // うそは1つか2つ
        // 選択肢は「うそが1つか2つ」の6通りぜんぶ(「どれもうそでない」「3つぜんぶ」を入れると、答えが はしに来ない)
        const wr = [1, 2, 4, 3, 5, 6].filter(m => m !== mask).map(m => SETLAB[m]);
        return withAim(withHints(buildStr(G, 1, `${intro}${say(st)}<b>もし、宝物が${BX[H]}の箱に入っているとすると</b>、うそを言っているのはどの箱ですか。`, SETLAB[mask], wr,
          `宝物が${BX[H]}の箱にあるとして、1つずつたしかめる。<br>${st.map(s => `${s.sp}の箱「${s.t}」→ ${s.f(H) ? "本当" : "<b>うそ</b>"}`).join("<br>")}<br>うそを言っているのは <b>${SETLAB[mask]}</b>。`,
          erow(BX.map((_, i) => i === H ? "🎁" : "📦"), { lab: BX.map(b => b + "の箱"), hl: [H] }), a => a.sort((p, q) => ORDLAB.indexOf(p) - ORDLAB.indexOf(q))),
          `「宝物は${BX[H]}の箱にある」と決めて、それぞれの箱の言葉が本当かうそかを1つずつ考えよう。`, `たとえば赤の箱の「${st[0].t}」は、宝物が${BX[H]}にあるとき、本当かな?`),
          "もしもの場所で考える", "宝物がその箱に入っている絵をかこう。それぞれの箱の言葉が 絵と合っているか、1つずつ見くらべよう。");
      }
    }
    for (;;) {
      const st = mkSt(), sols = [0, 1, 2].filter(t => st.filter(s => !s.f(t)).length === 1);
      if (sols.length !== 1) continue;
      const T = sols[0], liar = st.find(s => !s.f(T)).sp, ex = pick([0, 1, 2].filter(t => t !== T)), lab = (t, w) => `宝:${t}・うそ:${w}`, ans = lab(BX[T], liar);
      const close = x => (x.startsWith(`宝:${BX[T]}・`) || x.endsWith(`:${liar}`)) ? 1 : 0;
      const wr = shuffle(BX.flatMap(t => BX.map(w => lab(t, w))).filter(x => x !== ans)).sort((p, q) => close(q) - close(p));
      // 1列だけ書いた見本(とき方)は ヒントボタンへ移した。問題の表は「?」だけ(表を自分でかく ジャンプとの間の段)
      const q = withHints(buildStr(G, 2, `${intro}${say(st)}このうち<b>1つだけがうそ</b>で、ほかの2つは本当のことを言っています。<br>宝物の箱と、うそを言った箱の組み合わせはどれですか。<br>(表は「もし宝物が○の箱にあったら」と考えて、本当なら○、うそなら×を書くものです)`, ans, wr,
        `表をうめると、こうなる。${ifTable(st, ["show", "show", "show"], true, T)}うそが1つだけになるのは、宝物が<b>${BX[T]}</b>にあるときだけ。うそを言ったのは <b>${liar}の箱</b>。`,
        ifTable(st, BX.map(() => "?"))),
        `表の「?」を自分でうめよう。たとえば「${BX[(ex + 1) % 3]}にあるとき」、赤の箱の言葉は本当?`, "×(うそ)がちょうど1つになる列をさがそう。その列で×がついている箱が、うそを言った箱。");
      q.aim = ["宝物の場所がわからない", `下の表は、宝物が${BX[ex]}にあるときの○×。ほかの場所のときも同じように書いて、問題に合う列をさがそう。`, ifTable(st, BX.map((_, t) => t === ex ? "show" : "?"))];
      return q;
    }
  });
})(window);
