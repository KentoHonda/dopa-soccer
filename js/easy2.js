// やさしい問題 その2: 計算のなかま
// (四則計算・逆算・計算のくふう・キリのいい数・単位の計算・時間と時こく・約束記号・記号入れ・虫食い算)
// ホップ(かんたん) → ステップ(ふつう) → ジャンプ(questions.js の★1) が、同じ考え方でつながるように作る。
(function (global) {
  "use strict";
  const Q = global.Q, { ri, pick, shuffle, sum, build, buildStr, SV, withAim } = Q._h, { reg, withHints, rep, nums, tbl, figTape } = Q._e;
  const eq = s => `<div class="eq">${s}</div>`;
  const mk = s => `<span class="mk">${s}</span>`;   // 先に計算するところ
  const ord = a => a.slice().sort((x, y) => parseFloat(x) - parseFloat(y));

  /* ---------- 四則計算(×と÷を先に) ---------- */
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
  // 文字の選択肢(何時何分・何m何cm など)用: まちがいを5つえらぶ(questions.js の spreadS と同じ)。ws: よくあるまちがいの「大きさ」、
  // lab: 大きさ→字。答えより小さいものを r こ(くじ)にして、たりない側は st とびでうめる。fix: いつも入れる字(書き方のまちがい)
  function spreadS(ans, ws, st, lab, fix) {
    const out = (fix || []).slice(0, 2), seen = new Set([lab(ans), ...out]), u = [];
    const okv = v => Number.isInteger(v) && v > 0 && v !== ans && !!lab(v) && !seen.has(lab(v));
    for (const v of ws) if (okv(v)) { seen.add(lab(v)); u.push(v); }
    const n = 5 - out.length, side = (s, k) => { const o = u.filter(v => (v < ans) === (s < 0)).slice(0, k);
      for (let i = 1; o.length < k && i <= 24; i++) { const v = ans + s * i * st; if (okv(v) && !o.includes(v)) o.push(v); } return o; };
    const lo = side(-1, ri(0, n)), hi = side(1, n - lo.length);
    return [...out, ...lo.map(lab), ...hi.map(lab)];
  }
  reg("四則計算", [1, 2], lv => {
    const G = "四則計算";
    if (lv === 1) {
      if (Math.random() < 0.4) {
        const a = ri(1, 6), b = ri(2, 5), c = ri(2, 4), ans = a + b * c;
        const fig = `<div class="egrp">${nums(1, c).map(() => `<span>ふくろ<br>${"🍬".repeat(b)}</span>`).join("")}<span class="left">ばら<br>${"🍬".repeat(a)}</span></div>`;
        // 問題文の「式は ○＋○×○ です。」と、数えると答えが出る ふくろの図は ヒントへ(式は 数を入れずに言いかえる)。問題には ふくろ1つの図だけ
        const q1 = withHints(build(G, 1, `あめが${b}こずつ入ったふくろが${c}ふくろと、ばらのあめが${a}こあります。<br>あめは全部で何こですか。`, ans, spreadW(ans, [(a + b) * c, a + b + c, a * b + c, ans + 1, ans - 1]), "こ",
          `${fig}ふくろのあめは ${b}×${c}＝${b * c}こ。ばらの${a}こをたして ${a}＋${b * c}＝<b>${ans}こ</b>。${eq(`${a}＋${mk(`${b}×${c}`)}＝${a}＋${b * c}＝${ans}`)}だから、式の中の「×」は先に計算する。`,
          Q._e.figPack(b, "🍬", `ふくろ1つに${b}こ`)),
          "ふくろの中のあめは、全部で何こ?", `${b}×${c} を先に計算して、ばらの${a}こをたそう。`);
        q1.aim = ["ふくろの分と、ばらの分", "ふくろの分は かけ算、ばらの分は たし算で表せるね。ひとつの式にすると、どこを先に計算するかな?", fig];
        return q1;
      }
      const a = ri(2, 15), b = ri(2, 9), c = ri(2, 9), ans = a + b * c;
      return withAim(withHints(build(G, 1, `次の計算をしましょう。${eq(`${a}＋${b}×${c}`)}`, ans, spreadW(ans, [(a + b) * c, a + b + c, a * b + c, ans + 1, ans - 1]), "",
        `×を先に計算する。${eq(`${a}＋${mk(`${b}×${c}`)}＝${a}＋${b * c}＝${ans}`)}答えは <b>${ans}</b>。(${a}＋${b}を先にして ${(a + b)}×${c}＝${(a + b) * c} にするのは、まちがい)`),
        "＋と×がまざった式では、どちらを先に計算するんだったかな。", `×が先。${b}×${c} を先に計算しよう。`),
        "計算のじゅんばん", "左から じゅんに計算してよいかな? 式の中の記号を、よく見てから始めよう。");
    }
    const t = ri(0, 2);
    const plan = ["先にする計算を決めたら、式を書きなおそう。のこりは、どのじゅんに計算するかな?"];
    if (t === 0) {
      const b = ri(2, 9), c = ri(2, 9), a = b * c + ri(1, 30), d = ri(1, 20), ans = a - b * c + d;
      return withAim(withHints(build(G, 2, `次の計算をしましょう。${eq(`${a}−${b}×${c}＋${d}`)}`, ans, spreadW(ans, [(a - b) * c + d, a - b * c - d, a - (b * c + d), ans + 1, ans - 1]), "",
        `×を先に計算する。${eq(`${a}−${mk(`${b}×${c}`)}＋${d}＝${a}−${b * c}＋${d}`)}あとは左から順に。${a}−${b * c}＝${a - b * c}、${a - b * c}＋${d}＝<b>${ans}</b>。`),
        "×のところに線を引いて、そこを先に計算しよう。", `${b}×${c}＝${b * c}。そのあとは左から順に ${a}−${b * c}＋${d}。`),
        "×と、＋・−が まざった式", ...plan);
    }
    if (t === 1) {
      const b = ri(2, 9), q = ri(2, 9), a = b * q, c = ri(2, 9), d = ri(2, 9), ans = q + c * d;
      return withAim(withHints(build(G, 2, `次の計算をしましょう。${eq(`${a}÷${b}＋${c}×${d}`)}`, ans, spreadW(ans, [(q + c) * d, q + c + d, q * c + d, ans + 1, ans - 1]), "",
        `÷と×を先に計算する。${eq(`${mk(`${a}÷${b}`)}＋${mk(`${c}×${d}`)}＝${q}＋${c * d}＝${ans}`)}答えは <b>${ans}</b>。`),
        "÷と×のところに線を引いて、2つとも先に計算しよう。", `${a}÷${b}＝${q}、${c}×${d}＝${c * d}。さいごにたす。`),
        "÷と×と＋が まざった式", "先に計算するところは、ひとつとはかぎらないよ。式の中の記号を、ひとつずつ見ていこう。");
    }
    const b = ri(2, 9), c = ri(2, 9), a = ri(2, 30), d = ri(1, a + b * c - 1), ans = a + b * c - d;
    return withAim(withHints(build(G, 2, `次の計算をしましょう。${eq(`${a}＋${b}×${c}−${d}`)}`, ans, spreadW(ans, [(a + b) * c - d, a + b + c - d, a + b * c + d, ans + 1, ans - 1]), "",
      `×を先に計算する。${eq(`${a}＋${mk(`${b}×${c}`)}−${d}＝${a}＋${b * c}−${d}`)}あとは左から順に。${a}＋${b * c}＝${a + b * c}、${a + b * c}−${d}＝<b>${ans}</b>。`),
      "×のところに線を引いて、そこを先に計算しよう。", `${b}×${c}＝${b * c}。そのあとは左から順に。`),
      "×と、＋・−が まざった式", ...plan);
  });

  /* ---------- 逆算(もどって考える) ---------- */
  const back = (x, ops, c) => `<div class="chain"><b class="q">${x}</b>${ops.map((o, i) => `<i><small>${o}</small>→</i><b>${i === ops.length - 1 ? c : "?"}</b>`).join("")}</div>`;
  reg("逆算", [1, 2], lv => {
    const G = "逆算";
    const back0 = "もとの数(□)にもどす";
    // 問題につけた図(テープの図・矢じるしの図)は、とき方の手助けなので ヒント(aim の3つ目)と 解説へ移す
    const withFig = (q, p, h, fig) => { q.aim = [p, h, fig]; return q; };
    // 解説の図: とちゅうの数も書いた 矢じるしの図(vals[0] は □)
    const backAns = (vals, ops) => `<div class="chain">${vals.map((v, i) => `${i ? `<i><small>${ops[i - 1]}</small>→</i>` : ""}<b${i ? "" : ' class="q"'}>${v}</b>`).join("")}</div>`;
    if (lv === 1) {
      const t = ri(0, 3);
      if (t === 0) {
        const x = ri(3, 30), a = ri(2, 20), b = x + a, tape = figTape([{ n: "", a: x, t: "□", x: a, xt: String(a) }], `あわせて${b}`);
        return withFig(withHints(build(G, 1, `□にあてはまる数を求めましょう。${eq(`□＋${a}＝${b}`)}`, x, spreadW(x, [b + a, x + 1, x - 1, a, b]), "",
          `${tape}図のように、□と${a}をあわせると${b}。□は ${b}−${a}＝<b>${x}</b>。たしかめ: ${x}＋${a}＝${b}。`),
          `□と${a}をあわせると${b}。□は、${b}から何をとった数かな。`, `□＝${b}−${a}。`),
          back0, `□に${a}をたしたら${b}になったね。□は${b}より大きい? 小さい? 下の図で考えよう。`, tape);
      }
      if (t === 1) {
        const a = ri(2, 20), b = ri(2, 30), x = a + b, tape = figTape([{ n: "", a: b, t: String(b), x: a, xt: `${a}(ひく)` }], "ぜんぶで□");
        return withFig(withHints(build(G, 1, `□にあてはまる数を求めましょう。${eq(`□−${a}＝${b}`)}`, x, spreadW(x, [b - a, x + 1, x - 1, a, b, b + 1]), "",
          `□から${a}をひいたら${b}になった。${tape}図のように、□は${b}と${a}をあわせた数なので ${b}＋${a}＝<b>${x}</b>。たしかめ: ${x}−${a}＝${b}。`),
          "ひいて小さくなったのだから、□は大きい数? 小さい数?", `□＝${b}＋${a}。`),
          back0, `□から${a}をひいたら${b}になったね。ひく前の□にもどすには、どうすればいいかな? 下の図で考えよう。`, tape);
      }
      if (t === 2) {
        const a = ri(2, 9), x = ri(2, 9), b = a * x;
        return withAim(withHints(build(G, 1, `□にあてはまる数を求めましょう。${eq(`□×${a}＝${b}`)}`, x, spreadW(x, [b - a, b + a, x + 1, x - 1, a]), "",
          `□×${a}＝${b} の□は、${b}÷${a}＝<b>${x}</b>。(${a}のだんの九九で、答えが${b}になるもの)`),
          `${a}のだんの九九で、答えが${b}になるのは?`, `□＝${b}÷${a}。`),
          back0, `□の${a}こ分が${b}だね。かけ算を ぎゃくに もどすには、どんな計算を使うかな?`);
      }
      const a = ri(2, 9), b = ri(2, 9), x = a * b;
      return withAim(withHints(build(G, 1, `□にあてはまる数を求めましょう。${eq(`□÷${a}＝${b}`)}`, x, spreadW(x, [b + a, a * b + a, x + 1, x - 1, b]), "",
        `□を${a}つに分けたら、1つ分が${b}になった。□は ${b}×${a}＝<b>${x}</b>。たしかめ: ${x}÷${a}＝${b}。`),
        "わったら小さくなったのだから、□は大きい数? 小さい数?", `□＝${b}×${a}。`),
        back0, `□を${a}つに分けたら、ひとつ分が${b}になったね。分ける前の□にもどすには、どんな計算を使うかな?`);
    }
    const two = ["計算が ふたつ かさなっている", "下の図のように、□にした計算を じゅんに ならべてみよう。どの計算から もどればいいかな?"];
    if (Math.random() < 0.5) {
      const x = ri(2, 12), a = ri(2, 9), b = ri(1, 20), c = x * a + b;
      return withFig(withHints(build(G, 2, `□にあてはまる数を求めましょう。${eq(`□×${a}＋${b}＝${c}`)}`, x, spreadW(x, [(c + b) / a, c / a, (c - b), x + 1, x - 1]), "",
        `□に「×${a}」と「＋${b}」をして${c}になった。${backAns(["□", c - b, c], [`×${a}`, `＋${b}`])}うしろから、反対の計算でもどる。${c}−${b}＝${c - b}、${c - b}÷${a}＝<b>${x}</b>。`),
        `□に「×${a}」、つぎに「＋${b}」をして${c}になった。うしろの計算から、じゅんにもどってみよう。`, `「＋${b}」の反対は「−${b}」、「×${a}」の反対は「÷${a}」。`),
        ...two, back("□", [`×${a}`, `＋${b}`], c));
    }
    const x = ri(2, 12), a = ri(1, 9), b = ri(2, 6), c = (x + a) * b;
    return withFig(withHints(build(G, 2, `□にあてはまる数を求めましょう。${eq(`(□＋${a})×${b}＝${c}`)}`, x, spreadW(x, [c / b + a, c - a, (c - a) / b, x + 1, x - 1]), "",
      `□に「＋${a}」と「×${b}」をして${c}になった。${backAns(["□", c / b, c], [`＋${a}`, `×${b}`])}うしろから、反対の計算でもどる。${c}÷${b}＝${c / b}、${c / b}−${a}＝<b>${x}</b>。`),
      "かっこの中を1つのかたまり(?)と見て、?×" + b + "＝" + c + " の?を先に考えよう。", `?＝${c}÷${b}＝${c / b}。□＋${a}＝${c / b} の□は?`),
      ...two, back("□", [`＋${a}`, `×${b}`], c));
  });

  /* ---------- 計算のくふう(10や100を作る) ---------- */
  reg("計算のくふう", [1, 2], (lv, kind) => {
    const G = "計算のくふう";
    // 「100に近い数」のたし算(ホップの99、ステップの98・99)で使う aim
    const near = n => ["100に近い数のたし算", `たす前に、${n}をよく見よう。キリのいい数に とても近いね。それを使って計算できないかな?`];
    // ステップの「はなれた2つで組を作る」(25×□×4・125×□×8)で使う aim
    const apart = ["はなれた2つの数で組を作る", "かける順番は、かえてもいいね。はなれている数どうしでも、先にかけると キリのいい数になる組はないかな?"];
    if (lv === 1 && kind === "99") {   // 「99×□」のホップ: 99を100−1と見る(たし算で)
      const a = ri(12, 48), ans = 99 + a;
      return withAim(withHints(build(G, 1, `くふうして計算しましょう。${eq(`99＋${a}`)}`, ans, spreadW(ans, [100 + a, ans + 10, ans - 10, ans + 2, ans - 2]), "",
        `99は 100より1小さい。100＋${a}＝${100 + a}、そこから1をひいて <b>${ans}</b>。`),
        "99を「100−1」と考えよう。", `100＋${a} を計算してから、1をひく。`), ...near(99));
    }
    if (lv === 1) {
      const a = ri(3, 19), t = ri(0, 2), [p, q, s] = t === 0 ? [5, 2, 10] : t === 1 ? [2, 5, 10] : [4, 5, 20], ans = s * a;
      return withAim(withHints(build(G, 1, `くふうして計算しましょう。${eq(`${p}×${a}×${q}`)}`, ans, spreadW(ans, [p * a + q, ans + s, ans - s, (p + q) * a, p * a]), "",
        `かけ算は、かける順番をかえても答えは同じ。${p}×${q}＝${s} を先に計算すると ${s}×${a}＝<b>${ans}</b>。`),
        `${p}と${q}を先にかけると、キリのいい数になるよ。`, `${p}×${q}＝${s}。そのあと ${s}×${a}。`),
        "かける順番をかえる", "かけ算は、かける順番をかえても答えは同じ。どの2つを先にかけると、楽になるかな?");
    }
    if (kind === "125") {   // 「125×□」のステップ: 125×8＝1000
      const a = ri(2, 9), ans = 1000 * a, [p, q] = Math.random() < 0.5 ? [125, 8] : [8, 125];
      return withAim(withHints(build(G, 2, `くふうして計算しましょう。${eq(`${p}×${a}×${q}`)}`, ans, spreadW(ans, [ans + 1000, ans - 1000, 125 * a + 8, 133 * a, ans + 125]), "",
        `125×8＝1000 を先に計算すると、1000×${a}＝<b>${ans}</b>。`),
        "125と8をかけると、いくつになる?", `125×8＝1000。そのあと 1000×${a}。`), ...apart);
    }
    const t = kind === "25" ? 0 : kind === "99" ? 1 : ri(0, 2);
    if (t === 0) {
      const a = ri(2, 9), ans = 100 * a, [p, q] = Math.random() < 0.5 ? [25, 4] : [4, 25];
      return withAim(withHints(build(G, 2, `くふうして計算しましょう。${eq(`${p}×${a}×${q}`)}`, ans, spreadW(ans, [ans + 100, ans - 100, 25 * a + 4, 29 * a, ans + 25]), "",
        `25×4＝100 を先に計算すると、100×${a}＝<b>${ans}</b>。`),
        "25と4をかけると、いくつになる?", `25×4＝100。そのあと 100×${a}。`), ...apart);
    }
    if (t === 1) {
      const k = ri(3, 5), ans = 99 * k;
      return withAim(withHints(build(G, 2, `くふうして計算しましょう。${eq(rep(99, k).join("＋"))}`, ans, spreadW(ans, [100 * k, 100 * k - 10, ans + 1, ans - 1, 99 + k]), "",
        `99は 100より1小さい。100が${k}こで${100 * k}、そこから1を${k}回ひいて ${100 * k}−${k}＝<b>${ans}</b>。`),
        "99は、100とくらべるといくつ小さい?", `100×${k}＝${100 * k} から、${k}をひこう。`),
        "99が いくつもならぶ", "ひとつずつたすと大へん。99は、どんな数に近いかな? それを使って、まとめて考えよう。");
    }
    const a = ri(13, 89), n = pick([98, 99]), ans = n + a;
    return withAim(withHints(build(G, 2, `くふうして計算しましょう。${eq(`${n}＋${a}`)}`, ans, spreadW(ans, [100 + a, ans + 10, ans - 10, ans + 1, ans - 1]), "",
      `${n}は 100より${100 - n}小さい。100＋${a}＝${100 + a}、そこから${100 - n}をひいて <b>${ans}</b>。`),
      `${n}を「100−${100 - n}」と考えよう。`, `100＋${a} を計算してから、${100 - n}をひく。`), ...near(n));
  }, [[/125×/, "125"], [/25×/, "25"], [/99×/, "99"]]);

  /* ---------- キリのいい数(たして10・100を作る) ---------- */
  reg("キリのいい数", [1, 2], lv => {
    const G = "キリのいい数";
    // ホップの問題文にあった「(たすと10になる組をさがそう)」は とき方なので、ヒント(考え方)へ移した
    const ten = ["10のまとまりを作る", "たす順番は かえてもいいよ。たすと10になる組を さがして、先にたそう。"];
    if (lv === 1) {
      if (Math.random() < 0.5) {
        const x = ri(1, 9), y = 10 - x, z = ri(1, 9), arr = shuffle([x, y, z]);
        if (Math.abs(arr.indexOf(x) - arr.indexOf(y)) === 1 && Math.random() < 0.6) arr.reverse();
        const ans = 10 + z;
        return withAim(withHints(build(G, 1, `<b>くふうして</b>計算しましょう。${eq(arr.join("＋"))}`, ans, spreadW(ans, [ans + 1, ans - 1, ans + 10, ans + 2, z]), "",
          `${x}＋${y}＝10 を先にたす。10＋${z}＝<b>${ans}</b>。`),
          "たすと10になる2つの数をさがそう。", `${x}と${y}で10。`), ...ten);
      }
      // 4つの数: 10の組が1つと、のこり2つ(答えが いつも20にならないように。のこり2つは 10の組にならない数)
      let x, z, w; do { x = ri(1, 9); z = ri(1, 9); w = ri(1, 9); } while ([z, w].some(v => v === x || v === 10 - x) || z + w === 10);
      const y = 10 - x, arr = shuffle([x, y, z, w]), ans = 10 + z + w;
      return withAim(withHints(build(G, 1, `<b>くふうして</b>計算しましょう。${eq(arr.join("＋"))}`, ans, spreadW(ans, [ans - w, ans - z, ans + 10, ans - 10, ans + 1, ans - 1]), "",
        `たすと10になる組 ${x}＋${y}＝10 を先にたす。10＋${z}＋${w}＝<b>${ans}</b>。`),
        "たすと10になる2つの数をさがそう。", `${x}と${y}で10。のこりの${z}と${w}も わすれずにたそう。`), ...ten);
    }
    if (Math.random() < 0.5) {
      const a = 10 * ri(1, 8) + ri(1, 9), b = 10 - a % 10, c = ri(2, 9), ans = a + b + c;
      return withAim(withHints(build(G, 2, `<b>くふうして</b>計算しましょう。${eq(`${a}＋${c}＋${b}`)}`, ans, spreadW(ans, [ans + 10, ans - 10, ans + 1, ans - 1, a + b]), "",
        `${a}＋${b}＝${a + b}(キリのいい数)を先に。${a + b}＋${c}＝<b>${ans}</b>。`),
        `${a}にいくつたすと、キリのいい数になる?`, `${a}＋${b}＝${a + b}。`),
        "2けたの数と1けたの数の組", "どの2つをたすと、キリのいい数になるかな? 一の位に目をつけよう。");
    }
    const T = 10 * ri(3, 9); let x; do { x = ri(11, T - 11); } while (x % 10 === 0);
    const y = T - x, z = ri(11, 49), arr = shuffle([x, y, z]), ans = T + z;
    return withAim(withHints(build(G, 2, `<b>くふうして</b>計算しましょう。${eq(arr.join("＋"))}`, ans, spreadW(ans, [ans + 10, ans - 10, ans + 1, ans - 1, ans + 20]), "",
      `一の位どうしをたすと10になる組 ${x}＋${y}＝${T} を先に。${T}＋${z}＝<b>${ans}</b>。`),
      "一の位どうしをたすと10になる組をさがそう。", `${x}と${y}で${T}。`),
      "2けたの数どうしの組", "3つの数のうち、どの2つをたすとキリのいい数になるかな? 数のどこを見ればいいかな?");
  });

  /* ---------- 単位の計算 ---------- */
  const U1 = [
    () => { const a = ri(2, 9); return { q: `${a}m は何cmですか。`, ans: 100 * a, u: "cm", rel: "1m＝100cm", w: [10 * a, 1000 * a, a + 100, a] }; },
    () => { const a = ri(2, 9); return { q: `${a}kg は何gですか。`, ans: 1000 * a, u: "g", rel: "1kg＝1000g", w: [100 * a, 10 * a, a + 1000, 10000 * a, a] }; },
    () => { const a = ri(2, 9); return { q: `${a}cm は何mmですか。`, ans: 10 * a, u: "mm", rel: "1cm＝10mm", w: [100 * a, a + 10, 1000 * a, a] }; },
    () => { const a = ri(2, 9); return { q: `${a}L は何dLですか。`, ans: 10 * a, u: "dL", rel: "1L＝10dL", w: [100 * a, 1000 * a, a + 10, a] }; },
    () => { const m = 5 * ri(1, 11); return { q: `1時間${m}分 は何分ですか。`, ans: 60 + m, u: "分", rel: "1時間＝60分", h2: `1時間${m}分 は、60分と${m}分をあわせた時間だよ。`, w: [100 + m, 10 + m, 70 + m, m, 1 + m] }; },
    () => { const a = ri(2, 5); return { q: `${a}km は何mですか。`, ans: 1000 * a, u: "m", rel: "1km＝1000m", w: [100 * a, 10 * a, a + 1000, 10000 * a, a] }; },
  ];
  const U2 = [
    () => { const a = ri(1, 5), b = ri(11, 99); return { q: `${a}m${b}cm は何cmですか。`, ans: 100 * a + b, u: "cm", rel: "1m＝100cm", w: [10 * a + b, a + b, 1000 * a + b, 100 * a, b] }; },
    () => { const a = ri(1, 5), b = 100 * ri(1, 9); return { q: `${a}kg${b}g は何gですか。`, ans: 1000 * a + b, u: "g", rel: "1kg＝1000g", w: [100 * a + b, 1000 * a, 10 * a + b, a + b, b] }; },
    () => { const a = ri(1, 9), b = ri(1, 9); return { q: `${a}L${b}dL は何dLですか。`, ans: 10 * a + b, u: "dL", rel: "1L＝10dL", w: [100 * a + b, a + b, 10 * a, 1000 * a + b, b] }; },
    () => { const a = ri(1, 3), m = 5 * ri(1, 11); return { q: `${a}時間${m}分 は何分ですか。`, ans: 60 * a + m, u: "分", rel: "1時間＝60分", w: [100 * a + m, 60 * a, 60 + m, 10 * a + m, m] }; },
    () => { const a = ri(1, 9), b = ri(1, 9); return { q: `${a}cm${b}mm は何mmですか。`, ans: 10 * a + b, u: "mm", rel: "1cm＝10mm", w: [100 * a + b, a + b, 10 * a, 1000 * a + b, b] }; },
    () => { const a = ri(1, 5), b = 100 * ri(1, 9); return { q: `${a}km${b}m は何mですか。`, ans: 1000 * a + b, u: "m", rel: "1km＝1000m", w: [100 * a + b, 1000 * a, 10 * a + b, a + b, b] }; },
  ];
  // ジャンプの単位に合わせる: ホップは U1、ステップは U2 の何番目を使うか
  const UK = { km: [5, 5], kg: [1, 1], L: [3, 2], 時間: [4, 3] };
  reg("単位の計算", [1, 2], (lv, kind) => {
    const G = "単位の計算";
    if (lv === 2 && !kind && Math.random() < 0.3) {   // 何m何cm になおす
      const a = ri(1, 5), b = ri(11, 98), n = 100 * a + b, ans = `${a}m${b}cm`, mcm = v => v < 100 || v % 100 === 0 ? "" : `${Math.floor(v / 100)}m${v % 100}cm`;
      const w = spreadS(n, [(10 * a + Math.floor(b / 10)) * 100 + b % 10, n + 100, n + 1, 100 * a + (b % 10) * 10 + Math.floor(b / 10), n - 1, n - 100], 1, mcm, [`${n}m`]);
      return withAim(withHints(buildStr(G, 2, `${n}cm は 何m何cm ですか。`, ans, w,
        `100cm＝1m。${n}cm は 100cm が${a}つと${b}cm なので <b>${ans}</b>。`),
        "100cmで1m。100cmのかたまりがいくつある?", `${n}cm＝${100 * a}cm＋${b}cm。`),
        "大きい単位になおす", "答えは「何m何cm」の形だね。mになる分と、cmのままの分に分けて考えよう。");
    }
    const P = (UK[kind] ? (lv === 1 ? U1 : U2)[UK[kind][lv - 1]] : pick(lv === 1 ? U1 : U2))();
    // ホップの問題文にあった「おぼえておこう: 1m＝100cm」は とき方の手助けなので、ヒント(考え方)へ移した
    return withAim(withHints(build(G, lv, P.q, P.ans, spreadW(P.ans, [P.ans + 10, P.ans - 10, ...P.w]), P.u,
      `${P.rel}。${P.q.replace(/ は.*/, "")} を${P.u}になおすと <b>${P.ans}${P.u}</b>。`),
      `${P.rel} を思い出そう。`, lv === 1 ? P.h2 || `${P.rel}。${P.q.replace(/ は.*/, "")} は、そのいくつ分かな。` : "大きい単位の分を小さい単位になおしてから、のこりをたそう。"),
      ...(lv === 1 ? ["単位のかんけい", `おぼえておこう: ${P.rel}。大きい単位を小さい単位になおすと、数は大きくなる? 小さくなる?`]
        : ["単位が ふたつ まざっている", "ちがう単位のままでは、たせないね。どちらの単位に そろえるかを、聞かれていることから決めよう。"]));
  }, [[/km/, "km"], [/kg/, "kg"], [/dL/, "L"], [/時間/, "時間"]]);

  /* ---------- 時間と時こく(時計・数直線) ---------- */
  function figClock(h, m) {
    const r = 56, c = 62, f = v => v.toFixed(1); let g = `<circle cx="${c}" cy="${c}" r="${r}" fill="#fff" stroke="#1d2b4f" stroke-width="3"/>`;
    for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, r1 = i % 5 ? r - 5 : r - 9; g += `<line x1="${f(c + r1 * Math.sin(a))}" y1="${f(c - r1 * Math.cos(a))}" x2="${f(c + (r - 2) * Math.sin(a))}" y2="${f(c - (r - 2) * Math.cos(a))}" stroke="#1d2b4f" stroke-width="${i % 5 ? 1 : 2.2}"/>`; }
    for (let k = 1; k <= 12; k++) { const a = k * Math.PI / 6; g += `<text x="${f(c + (r - 19) * Math.sin(a))}" y="${f(c - (r - 19) * Math.cos(a))}" font-size="13" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="#1d2b4f">${k}</text>`; }
    const ha = ((h % 12) + m / 60) * Math.PI / 6, ma = m * Math.PI / 30;
    g += `<line x1="${c}" y1="${c}" x2="${f(c + 27 * Math.sin(ha))}" y2="${f(c - 27 * Math.cos(ha))}" stroke="#1d2b4f" stroke-width="6" stroke-linecap="round"/>`;
    g += `<line x1="${c}" y1="${c}" x2="${f(c + 45 * Math.sin(ma))}" y2="${f(c - 45 * Math.cos(ma))}" stroke="#c0392b" stroke-width="3.5" stroke-linecap="round"/><circle cx="${c}" cy="${c}" r="4.5" fill="#1d2b4f"/>`;
    return SV(2 * c, 2 * c, g, 170);
  }
  const hm = (h, m) => `${h}時${m === 0 ? "ちょうど" : m + "分"}`;
  function figTimeLine(h, m1, m2) {   // h時m1分 → (h+1)時 → (h+1)時m2分
    const W = 340, y = 46, x0 = 30, x2 = W - 30, x1 = x0 + (x2 - x0) * (60 - m1) / (60 - m1 + m2);
    // 目もりの間が せまいときは、まん中の時こくを 1だん下に書く(となりの時こくと 字が重ならないように)
    const low = Math.min(x1 - x0, x2 - x1) < 72 ? 20 : 0;
    const tk = (x, t, dy = 0) => `<line x1="${x}" y1="${y - 9}" x2="${x}" y2="${y + 9}" stroke="#1d2b4f" stroke-width="2.5"/>` + (dy ? `<line x1="${x}" y1="${y + 11}" x2="${x}" y2="${y + 14 + dy}" stroke="#8a97b8" stroke-width="1.5" stroke-dasharray="3 3"/>` : "") + `<text x="${x}" y="${y + 27 + dy}" font-size="13" font-weight="800" text-anchor="middle" fill="#1d2b4f">${t}</text>`;
    const arc = (a, b) => `<path d="M${a + 3} ${y - 12} Q${(a + b) / 2} ${y - 34} ${b - 3} ${y - 12}" fill="none" stroke="#c0392b" stroke-width="2"/><text x="${(a + b) / 2}" y="${y - 28}" font-size="13" font-weight="800" text-anchor="middle" fill="#c0392b">?分</text>`;
    return SV(W, y + 36 + low, `<line x1="${x0}" y1="${y}" x2="${x2}" y2="${y}" stroke="#2b6cff" stroke-width="4"/>${tk(x0, hm(h, m1))}${tk(x1, hm(h + 1, 0), low)}${tk(x2, hm(h + 1, m2))}${arc(x0, x1)}${arc(x1, x2)}`, 380);
  }
  reg("時間と時こく", [1, 2, 3], (lv, kind) => {
    const G = "時間と時こく";
    const hmT = t => hm(Math.floor(t / 60), t % 60);                                     // 分 → 何時何分
    const hmC = t => { const h = Math.floor(t / 60) % 12; return hm(h || 12, t % 60); };   // 時計の時こく(0時は12時と書く)
    // 解説の図: 時こく →(かかった時間)→ ちょうどの時こく →(のこりの時間)→ 時こく
    const tChain = (a, d1, b, d2, c) => `<div class="chain"><b>${a}</b><i><small>${d1}</small>→</i><b>${b}</b><i><small>${d2}</small>→</i><b>${c}</b></div>`;
    if (lv === 3) {   // ジャンプ: □時□分から△分後(1時間より長い)の時こく。60分＝1時間に くり上げる
      let h, m, D, end; do { h = ri(7, 9); m = 5 * ri(1, 11); D = 5 * ri(13, 30); end = h * 60 + m + D; } while (end > 11 * 60 + 55);
      const rest = D - (60 - m), rh = Math.floor(rest / 60), rm = rest % 60, ans = hmT(end), rs = rh ? `${rh}時間${rm ? rm + "分" : ""}` : `${rest}分`;
      const bad = h * 60 + Math.floor((m + D) / 100) * 60 + (m + D) % 100;   // 100分を1時間とした まちがい
      const w = spreadS(end, [end + 60, end - 60, end + 10, end - 10, ...((m + D) % 100 < 60 ? [bad] : [])], 5, hmT, [`${h}時${m + D}分`]);
      return withAim(withHints(buildStr(G, 3, `${hm(h, m)}から、${D}分のテレビ番組を見ました。<br>番組が終わるのは何時何分ですか。`, ans, w,
        `${hm(h, m)}から${h + 1}時ちょうどまでが${60 - m}分。のこりは ${D}−${60 - m}＝${rest}分${rh ? `＝${rs}` : ""}。${tChain(hm(h, m), `${60 - m}分`, `${h + 1}時`, rs, ans)}${h + 1}時から${rs}すすめて <b>${ans}</b>。(${m}＋${D}＝${m + D}分 なので、「${h}時${m + D}分」とは言わない)`),
        `まず、${h + 1}時ちょうどまで何分?`,
        rest >= 60 ? `のこりの${rest}分は、60分＝1時間 を使って「何時間何分」になおそう。` : `${D}分を「${h + 1}時までの${60 - m}分」と「のこり」に分けよう。のこりは何分?`),
        "60分より長い時間", "ちょうどの時こくで、いったん区切ろう。のこりの時間が60分より長いときは、どうなおすかな?");
    }
    if (lv === 1) {
      const h = ri(1, 11);
      if (kind === "dur") {   // 「何分間」のホップ: ちょうどの時こくまで、あと何分かを時計で見る
        const m = 5 * ri(6, 11), ans = 60 - m, h2 = h % 12 + 1;
        return withAim(withHints(build(G, 1, `時計の時こくから、<b>${h2}時ちょうど</b>までは何分ですか。`, ans, spreadW(ans, [m, ans + 5, ans - 5, 60 + m, ans + 10]), "分",
          `時計は ${hm(h, m)}。長いはり(赤)が12まで進むと${h2}時ちょうど。数字${ans / 5}つ分なので 5×${ans / 5}＝<b>${ans}分</b>(60−${m}＝${ans})。`, figClock(h, m)),
          "まず、時計が何時何分かを読もう。", "長いはり(赤)が12まで進むのに、数字いくつ分かな。1つ分は5分だよ。"),
          "ちょうどの時こくまでの時間", "長いはりが いちばん上まで進むと、ちょうどの時こくになるね。あと どれだけ進めばいいかな?");
      }
      if (!kind && Math.random() < 0.55) {
        const m = 5 * ri(1, 11), T = h * 60 + m, ans = hmC(T);
        const w = spreadS(T, [T + 60, T - 60, h * 60 + m / 5, (m / 5) * 60 + h * 5, h * 60 + 60 - m, T + 5, T - 5, m <= 40 ? T + 15 : T - 15, (h + 2) * 60 - m], 5, hmC);
        return withAim(withHints(buildStr(G, 1, `時計は何時何分をさしていますか。<br>(みじかいはりが「時」、赤い長いはりが「分」)`, ans, w, `みじかいはりは${h}と${h % 12 + 1}の間なので、${h}時。長いはりは${m / 5}をさしていて、1つの数字が5分なので ${m / 5}×5＝${m}分。答えは <b>${ans}</b>。`, figClock(h, m)),
          "長いはり(赤)は、数字1つで5分ずつ進むよ。", `長いはりは${m / 5}をさしているから、5×${m / 5}分。みじかいはりは、すぎた数字を読む。`),
          "時計の はりを読む", "みじかいはりで「時」、長いはりで「分」を読もう。それぞれ、どの数字の近くにあるかな?");
      }
      const m = 5 * ri(0, 3), d = pick([10, 20, 30]), t = m + d, T = h * 60 + t, ans = hmC(T);
      const w = spreadS(T, [T + 10, T - 10, T + 60, T + 5, T - 60, T + d], 5, hmC);
      return withAim(withHints(buildStr(G, 1, `時計の時こくから、<b>${d}分後</b>の時こくは何時何分ですか。`, ans, w,
        `時計は ${hm(h, m)}。${d}分後は、長いはりが数字${d / 5}つ分進んで <b>${ans}</b>。`, figClock(h, m)),
        "まず、時計が何時何分かを読もう。", `${hm(h, m)}の${d}分後。分に${d}をたそう。`),
        "時計を読んで、時こくを進める", `${d}分たつと、長いはりは どこまで進むかな? 長いはりは、数字ひとつ分で5分 進むよ。`);
    }
    const h = ri(7, 10), m1 = 5 * ri(7, 11), m2 = 5 * ri(1, 6), D = 60 - m1 + m2;
    if (kind === "dur" || (kind !== "after" && Math.random() < 0.55)) {
      // 時間の線の図は「ちょうどの時こくで分ける」とき方そのものなので、ヒント(aim の3つ目)と解説へ移す
      const line = figTimeLine(h, m1, m2), q2 = withHints(build(G, 2, `${hm(h, m1)}から${hm(h + 1, m2)}までは、何分間ですか。`, D, spreadW(D, [m1 - m2, 100 + m2 - m1, 60 - m1, m2, D + 10, D - 10]), "分間",
        `${h + 1}時ちょうどで分けて考える。${line}${hm(h, m1)} → ${h + 1}時 は ${60 - m1}分、${h + 1}時 → ${hm(h + 1, m2)} は ${m2}分。${60 - m1}＋${m2}＝<b>${D}分間</b>。`),
        `${h + 1}時ちょうどで、2つに分けて考えよう。`, `${hm(h, m1)}から${h + 1}時までは${60 - m1}分。`);
      q2.aim = ["「時」をまたぐ時間", "ちょうどの時こくで区切ると、考えやすくなるよ。下の図で、どこで区切るかを見よう。", line];
      return q2;
    }
    const d = 60 - m1 + 5 * ri(1, 6), t = m1 + d, T = h * 60 + t, ans = hm(h + 1, t - 60);   // かならず次の「時」にまたがる
    const w = spreadS(T, [T - 60, T + 60, T + 10, T - 10, T + 5], 5, hmT, [`${h}時${t}分`]);
    // 時計の図は、目もりを数えると答えが出るので ヒント(aim の3つ目)へ移す(時こくは問題文に書いてある)
    const q2 = withHints(buildStr(G, 2, `${hm(h, m1)}の${d}分後は、何時何分ですか。`, ans, w,
      `${hm(h, m1)}から${h + 1}時ちょうどまでが${60 - m1}分。のこりの ${d}−${60 - m1}＝${d - (60 - m1)}分を${h + 1}時からすすめて <b>${ans}</b>。${tChain(hm(h, m1), `${60 - m1}分`, `${h + 1}時`, `${d - (60 - m1)}分`, ans)}(${m1}＋${d}＝${t}分 は、60分より大きいので「${h}時${t}分」とは言わない)`),
      `まず${h + 1}時ちょうどまで、あと何分かを考えよう。`, `${h + 1}時まではあと${60 - m1}分。のこりは${d - (60 - m1)}分。`);
    q2.aim = ["「時」をまたいで進む", "ちょうどの時こくで、いったん区切ろう。下の時計で、長いはりが いちばん上に来るまでを考えよう。", figClock(h, m1)];
    return q2;
  }, [[/何分間/, "dur"], [/終わる/, "after"]]);   // after: 「終わる時こく」(□分後)。4問目(練習と休けい)がこの型なので、ホップ・ステップも□分後にする

  /* ---------- 約束記号(ルールにあてはめる) ---------- */
  const R1 = [{ s: "A＋B＋1", f: (a, b) => a + b + 1 }, { s: "A×B＋1", f: (a, b) => a * b + 1 }, { s: "A＋A＋B", f: (a, b) => a + a + b }, { s: "A×B−1", f: (a, b) => a * b - 1 }];
  const R2 = [{ s: "A×2＋B", f: (a, b) => a * 2 + b }, { s: "A×B＋A", f: (a, b) => a * b + a }, { s: "(A＋B)×2", f: (a, b) => (a + b) * 2 }, { s: "A×B−B", f: (a, b) => a * b - b }];
  reg("約束記号", [1, 2], lv => {
    const G = "約束記号", R = pick(lv === 1 ? R1 : R2), others = (lv === 1 ? R1 : R2).filter(r => r !== R);
    let x, y; do { x = ri(2, lv === 1 ? 6 : 9); y = ri(2, lv === 1 ? 6 : 9); } while (x === y);
    const ans = R.f(x, y), put = R.s.replace(/A/g, x).replace(/B/g, y);
    const ex = lv === 2 ? (() => { let p, q; do { p = ri(2, 5); q = ri(2, 5); } while (p === q || (p === x && q === y)); return [p, q, R.f(p, q)]; })() : null;
    const fig = tbl([["A", "B", "A◎B"], ...(ex ? [ex] : []), [x, y, "?"]], { head: true });
    // A・B に何を入れるかを書いた表は、とき方の手助けなので ヒント(aim の3つ目)へ移す(「たとえば」の文は問題に のこす)
    const q = withHints(build(G, lv, `「A◎B」は、<b>${R.s}</b> を計算するという約束です。${ex ? `たとえば ${ex[0]}◎${ex[1]}＝${ex[2]} です。` : ""}<br>このとき、<b>${x}◎${y}</b> はいくつですか。`, ans,
      spreadW(ans, [R.f(y, x), ...others.map(o => o.f(x, y)), ans + 1, ans - 1]), "",
      `Aのところに${x}、Bのところに${y}を入れる。${eq(`${put}＝${ans}`)}答えは <b>${ans}</b>。`),
      `「${R.s}」のAを${x}に、Bを${y}にかえた式を書いてみよう。`, `${put} を計算しよう。${/×/.test(R.s) && !/\(/.test(R.s) ? "×が先だよ。" : ""}`);
    q.aim = lv === 1 ? ["約束のとおりに計算する", "◎は、ふつうの計算の記号ではないよ。約束の式のAとBに、それぞれ何が入るかな? 下の表で考えよう。", fig]
      : ["れいで、約束をたしかめる", "まず「たとえば」の数を約束の式に入れて、本当に合うかを たしかめよう。下の表も見てね。", fig];
    return q;
  });

  /* ---------- 記号入れ(かんたん: ＋と−をためす / ふつう: ×は先に計算する) ---------- */
  const ev = (ns, ops) => { const t = [ns[0]], o = []; ops.forEach((op, i) => { if (op === "×") t[t.length - 1] *= ns[i + 1]; else { o.push(op); t.push(ns[i + 1]); } }); return o.reduce((v, op, i) => op === "＋" ? v + t[i + 1] : v - t[i + 1], t[0]); };
  const evL = (ns, ops) => ops.reduce((v, op, i) => op === "＋" ? v + ns[i + 1] : op === "−" ? v - ns[i + 1] : v * ns[i + 1], ns[0]);
  const combos = (k, set) => k ? combos(k - 1, set).flatMap(c => set.map(o => [...c, o])) : [[]];
  reg("記号入れ", [1, 2], lv => {
    const G = "記号入れ", k = 2, lab = c => c.join(" ");
    if (lv === 2) {
      for (;;) {
        const ns = nums(0, 2).map(() => ri(2, 9)), all = combos(2, ["＋", "−", "×"]), val = all.map(c => ev(ns, c));
        const ok = all.filter((c, i) => c.includes("×") && val[i] > 0 && val.filter(v => v === val[i]).length === 1);
        if (!ok.length) continue;
        const pref = ok.filter(c => c[0] !== "×" && c[1] === "×");   // 「a ＋ b × c」のように、左から計算するとまちがう形を多めに
        const ans = pref.length && Math.random() < 0.7 ? pick(pref) : pick(ok), T = ev(ns, ans), [a, b, c] = ns, [o1, o2] = ans;
        const trap = all.filter(x => x !== ans && evL(ns, x) === T), rest = shuffle(all.filter(x => x !== ans && !trap.includes(x)));
        const how = o1 !== "×" ? `${a} ${o1} ${mk(`${b}×${c}`)} ＝ ${a} ${o1} ${b * c} ＝ ${T}` : o2 !== "×" ? `${mk(`${a}×${b}`)} ${o2} ${c} ＝ ${a * b} ${o2} ${c} ＝ ${T}` : `${a}×${b}×${c} ＝ ${T}`;
        return withAim(withHints(buildStr(G, 2, `□に「＋」「−」「×」のどれかを1つずつ入れて、式を正しくします(同じ記号を2回使ってもかまいません)。<b>×は、＋や−より先に計算します。</b>${eq(`${a} <span class="box">□</span>${b} <span class="box">□</span>${c} ＝ ${T}`)}□に入る記号を、左から順にならべたものはどれですか。`,
          lab(ans), [...trap, ...rest].slice(0, 5).map(lab),
          `×を先に計算する。${eq(how)}答えは <b>${lab(ans)}</b>。${trap.length ? `(左から順に計算すると「${lab(trap[0])}」でも${T}になってしまうけれど、×を先に計算するきまりなので、まちがい)` : ""}`),
          `ぜんぶ「＋」にすると ${a}＋${b}＋${c}＝${a + b + c}。答えの${T}とくらべて、×が入りそうな場所を考えよう。`, "×のところを先に計算して、たしかめよう。"),
          "×は先に計算する", "ためすときも、×のところを先に計算しよう。左から順に計算して「合った」と思っても、まちがいのことがあるので気をつけよう。");
      }
    }
    for (;;) {
      const ns = nums(0, k).map(() => ri(1, 9)), pm = combos(k, ["＋", "−"]), val = pm.map(c => ev(ns, c));
      // 左から計算して、とちゅうで0より小さくなる式(3年生は まだ計算できない)は 答えにしない
      const neg = c => c.reduce((a, op, i) => { const v = op === "＋" ? a.v + ns[i + 1] : a.v - ns[i + 1]; return { v, bad: a.bad || v < 0 }; }, { v: ns[0], bad: false }).bad;
      const ok = pm.filter((c, i) => val[i] >= 0 && !neg(c) && val.filter(v => v === val[i]).length === 1);
      if (!ok.length) continue;
      const ans = pick(ok), T = ev(ns, ans);
      let pool = pm.filter(c => c !== ans);
      if (lv === 1) pool = pool.concat(shuffle(combos(k, ["＋", "−", "×"]).filter(c => c.includes("×") && ev(ns, c) !== T && evL(ns, c) !== T)).slice(0, 2));
      if (pool.some(c => ev(ns, c) === T) || pool.length < 5) continue;
      const steps = ans.reduce((a, op, i) => { const v = op === "＋" ? a.v + ns[i + 1] : a.v - ns[i + 1]; a.s.push(`${a.v}${op}${ns[i + 1]}＝${v}`); a.v = v; return a; }, { v: ns[0], s: [] }).s;
      return withAim(withHints(buildStr(G, lv, `□に${lv === 1 ? "「＋」「−」「×」のどれか" : "「＋」か「−」"}を1つずつ入れて、式を正しくします。${eq(`${ns.map((v, i) => i ? `<span class="box">□</span>${v}` : v).join(" ")} ＝ ${T}`)}□に入る記号を、左から順にならべたものはどれですか。`,
        lab(ans), shuffle(pool).slice(0, 5).map(lab),
        `1つずつ入れてためす。${eq(`${ns.map((v, i) => i ? `${ans[i - 1]} ${v}` : v).join(" ")} ＝ ${T}`)}左から順に計算すると、${steps.join("、")}。答えは <b>${lab(ans)}</b>。`),
        `答えの${T}は、${ns[0]}より大きい? 小さい? たすのか、ひくのかの見当をつけよう。`, "えらんだ記号を式に入れて、左から順に計算してたしかめよう。"),
        "記号を入れてためす", "記号を入れたら、式を計算して答えとくらべよう。大きすぎたら、小さすぎたら、どの記号をかえる?");
    }
  });

  /* ---------- 虫食い算(筆算の一の位から) ---------- */
  const KANA = "アイウエ";
  function hissan(rows, op, lab) {
    const W = Math.max(...rows.map(s => s.length));
    const cell = (r, i, ch) => lab[r + ":" + i] ? `<td class="hole">${lab[r + ":" + i]}</td>` : `<td>${ch}</td>`;
    const line = (r, pre) => `<tr><td class="op">${pre}</td>${"<td></td>".repeat(W - rows[r].length)}${[...rows[r]].map((ch, i) => cell(r, i, ch)).join("")}</tr>`;
    return `<table class="hissan">${line(0, "")}${line(1, op)}<tr class="bar"><td colspan="${W + 1}"></td></tr>${line(2, "")}</table>`;
  }
  reg("虫食い算", [1, 2], lv => {
    const G = "虫食い算";
    for (;;) {
      let a, b, c, d;
      if (lv === 1) { a = ri(1, 7); c = ri(1, 8 - a); b = ri(0, 8); d = ri(1, 9 - b); }
      else { a = ri(1, 6); c = ri(1, 7 - a); b = ri(2, 9); d = ri(10 - b, 9); }
      const top = 10 * a + b, bot = 10 * c + d, res = top + bot, rows = [String(top), String(bot), String(res)];
      const slots = []; rows.forEach((s, r) => [...s].forEach((ch, i) => slots.push({ r, i, v: +ch })));
      const holes = shuffle(slots.filter(s => s.v > 0)).slice(0, lv).sort((p, q) => p.r - q.r || p.i - q.i);
      if (lv === 2 && holes.every(h => h.r === 2)) continue;   // あなが答えの行だけだと、ふつうのたし算になってしまうので作りなおす
      if (lv === 2) {   // 2つのあなで、答えが1通りだけか確かめる
        let cnt = 0;
        for (let v = 0; v < 100 && cnt < 2; v++) {
          const dg = [Math.floor(v / 10), v % 10], R = rows.map(s => s.split(""));
          holes.forEach((h, k) => R[h.r][h.i] = String(dg[k]));
          if (holes.some((h, k) => h.i === 0 && dg[k] === 0)) continue;
          const [A, B, C] = R.map(x => +x.join("")); if (A + B === C) cnt++;
        }
        if (cnt !== 1) continue;
      }
      const lab = {}; holes.forEach((h, k) => lab[h.r + ":" + h.i] = KANA[k]);
      const tbl1 = hissan(rows, "＋", lab), one = `一の位: ${b}＋${d}＝${b + d}${b + d >= 10 ? `(${b + d - 10}を書いて、十の位へ1くり上がる)` : ""}`, ten = `十の位: ${a}＋${c}${b + d >= 10 ? "＋1(くり上がり)" : ""}＝${a + c + (b + d >= 10 ? 1 : 0)}`;
      if (lv === 1) {
        // 選択肢は となりあう6つの数字(小さい順)。答えが何番目に来るか(p)を くじで決めてから まどをえらぶ
        // (答えに近い数字を5つ えらぶと、答えが いつも④あたりに来てしまう)
        const v = holes[0].v, p = ri(Math.max(0, v - 4), Math.min(5, v)), st = v - p;
        return withAim(withHints(buildStr(G, 1, `下の筆算の「ア」には、0〜9のどれかの数字が1つ入ります。<br>アに入る数字は何ですか。`, String(v), nums(st, st + 5).filter(x => x !== v).map(String),
          `位ごとに計算する。${one}。${ten}。式は ${top}＋${bot}＝${res} なので、アは <b>${v}</b>。`, tbl1, ord),
          "アがあるのは、一の位? 十の位? その位の計算だけを考えよう。", "ほかの数字を見て、「□＋○＝△」の形で考えよう。"),
          "位ごとのたし算", "筆算は、位ごとに たての列が 小さなたし算になっているよ。アのある列は、どんなたし算かな?");
      }
      const ans = sum(holes.map(h => h.v));
      if (ans < 1) continue;
      // まちがいは「くり上がりをわすれて1ずれる」を1つだけ。のこりは numChoices が 答えの上と下に ちらす
      return withAim(withHints(build(G, 2, `下の筆算のア・イには、0〜9のどれかの数字が1つずつ入ります。<br><b>ア＋イ</b> はいくつですか。`, ans, [pick([ans + 1, ans - 1])], "",
        `一の位から順に決める。${one}。${ten}。式は ${top}＋${bot}＝${res}。ア＝${holes[0].v}、イ＝${holes[1].v} なので、ア＋イ＝<b>${ans}</b>。`, tbl1),
        "一の位から先に考えよう。くり上がりはあるかな?", "一の位の答えが10より大きいと、十の位に1くり上がるよ。"),
        "くり上がりがある", "右の位から順に決めよう。右の位から くり上がってくる数も、わすれずに入れて考えよう。");
    }
  });
})(window);
