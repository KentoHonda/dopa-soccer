// サピックス入室テスト(新4年)向けの「思考力系」算数問題を、毎回ちがう数字で作る。
// どの問題も Q.make(ジャンル, レベル) で { genre, level, html, fig, choices[6], answer, explain } を返す。
// レベル 1=★ 2=★★ 3=★★★ 。答えは必ず計算で出し、6択のまちがい選択肢は「よくあるまちがい」から優先して作る。
(function (global) {
  "use strict";
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmt = n => Math.abs(n) >= 10000 ? Number(n).toLocaleString("ja-JP") : String(n);   // 4けたまでは「4000」のようにカンマなし(教科書と同じ)
  const sum = a => a.reduce((s, v) => s + v, 0);
  const C2 = n => n * (n - 1) / 2;

  /* ---------- 選択肢 ---------- */
  function numChoices(ans, wrongs, unit) {
    const used = new Set([ans]), out = [];
    const ok = w => Number.isInteger(w) && w > 0 && !used.has(w);
    const add = w => { if (ok(w)) { used.add(w); out.push(w); } };
    for (const w of wrongs) { if (out.length >= 4) break; add(w); }
    // のこりは 答えに近い数でうめる。答えが いつも「大きさの順で まん中」に来ないように(まん中をえらぶだけで当たらないように)、
    // 答えより小さい選択肢を いくつにするかを くじで決めて、下と上に わけてうめる。
    // 答えも まちがいも 10の倍数なら、近い数も 10とびにする(はんぱな数が1つだけ まざって すぐ消せる、をふせぐ)。
    // 同じように、答えと まちがいが みな偶数(または みな奇数)なら、近い数も 2とびにして 1つだけ ちがう数が まざらないようにする
    const by10 = ans >= 20 && [ans, ...out].every(v => v % 10 === 0);
    const by2 = !by10 && ans >= 4 && out.length >= 2 && out.every(v => (v - ans) % 2 === 0);
    let step = ans >= 2000 ? 100 : ans >= 300 ? 10 : ans >= 80 ? 5 : ans >= 25 ? 2 : 1;
    if (by10) step = Math.max(step, 10);
    if (by2) step = step === 1 ? 2 : step === 5 ? 4 : step;
    const offs = [...new Set(by10 ? [1, 2, 3, 4, 5, 6, 7, 8].map(k => k * step) :
      by2 ? [2, 4, step, 2 * step, 6, 3 * step, 4 * step, 5 * step, 6 * step, 7 * step] :
      [1, 2, step, 2 * step, 3, 3 * step, 4 * step, 5 * step, 6 * step, 7 * step])];
    const near = shuffle(offs.slice(0, 4)).concat(offs.slice(4));
    const lo = near.map(o => ans - o), hi = near.map(o => ans + o), want = ri(0, 5);   // want: 答えより小さい選択肢の数(ねらい)
    while (out.length < 5) {
      const goLow = out.filter(v => v < ans).length < want && lo.some(ok), w = (goLow ? lo : hi).find(ok);
      if (w === undefined) { for (let k = 9; out.length < 5; k++) add(ans + k * step); break; }
      add(w);
    }
    const all = shuffle([ans, ...out]);
    return { labels: all.map(v => fmt(v) + (unit || "")), index: all.indexOf(ans) };
  }
  function strChoices(ans, wrongs, keepOrder) {
    const out = [];
    for (const w of wrongs) if (w !== ans && !out.includes(w) && out.length < 5) out.push(w);
    const all = keepOrder ? keepOrder([ans, ...out]) : shuffle([ans, ...out]);
    return { labels: all, index: all.indexOf(ans) };
  }
  function build(genre, level, html, ans, wrongs, unit, explain, fig) {
    const c = numChoices(ans, wrongs, unit);
    return { genre, level, html, fig: fig || "", choices: c.labels, answer: c.index, explain };
  }
  function buildStr(genre, level, html, ans, wrongs, explain, fig, keepOrder) {
    const c = strChoices(ans, wrongs, keepOrder);
    return { genre, level, html, fig: fig || "", choices: c.labels, answer: c.index, explain };
  }

  /* ---------- 図(SVG) ---------- */
  // 文字が入っている図は 1.25 倍の大きさで見せる(図の中の文字を読みやすく。画面がせまければ はばに合わせる)。文字のない図は そのまま
  const FIG_K = 1.25;
  const SV = (w, h, body, maxw) => `<svg class="fig" viewBox="0 0 ${w} ${h}" style="max-width:${Math.round((maxw || w) * (/<text/.test(body) ? FIG_K : 1))}px" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  function figGrid(r, c) {
    const s = 34, p = 6, w = c * s + p * 2, h = r * s + p * 2; let b = "";
    for (let i = 0; i <= r; i++) b += `<line x1="${p}" y1="${p + i * s}" x2="${p + c * s}" y2="${p + i * s}" />`;
    for (let j = 0; j <= c; j++) b += `<line x1="${p + j * s}" y1="${p}" x2="${p + j * s}" y2="${p + r * s}" />`;
    return SV(w, h, `<g stroke="#1d2b4f" stroke-width="2.2">${b}</g>`, Math.min(w * 1.3, 340));
  }
  function figDots(n, w) {
    const s = 18, p = 10, W = n * s + p; let b = "";
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const inner = w && i >= w && i < n - w && j >= w && j < n - w;
      if (!inner) b += `<circle cx="${p / 2 + j * s + s / 2}" cy="${p / 2 + i * s + s / 2}" r="7" fill="#1d2b4f"/>`;
    }
    return SV(W, W, b, 170);
  }
  function figStairs(k) {
    const s = 26, p = 8;
    // 階だん: 左下から、1段ずつ右上へ
    const P = [[0, k * s]]; for (let i = 0; i < k; i++) { P.push([i * s, (k - i - 1) * s]); P.push([(i + 1) * s, (k - i - 1) * s]); } P.push([k * s, k * s]);
    const d = P.map((q, i) => (i ? "L" : "M") + (q[0] + p) + " " + (q[1] + p)).join(" ") + " Z";
    return SV(k * s + p * 2, k * s + p * 2, `<path d="${d}" fill="#e7f0ff" stroke="#1d2b4f" stroke-width="2.5"/>`, 200);
  }
  function figNotch(A, B, u, v) {
    const sc = Math.min(16, 220 / A), p = 10, W = A * sc, H = B * sc, x0 = (A - u) / 2 * sc, x1 = x0 + u * sc, dv = v * sc;
    const d = `M${p} ${p} L${p + x0} ${p} L${p + x0} ${p + dv} L${p + x1} ${p + dv} L${p + x1} ${p} L${p + W} ${p} L${p + W} ${p + H} L${p} ${p + H} Z`;
    return SV(W + p * 2, H + p * 2, `<path d="${d}" fill="#e7f0ff" stroke="#1d2b4f" stroke-width="2.5"/>
      <text x="${p + W / 2}" y="${p + dv / 2 + 5}" font-size="13" text-anchor="middle" fill="#c0392b">${u}cm</text>
      <text x="${p + x1 + 4}" y="${p + dv / 2 + 4}" font-size="13" fill="#c0392b">${v}cm</text>`, 260);
  }
  function figMatch(n, rows) {
    const s = 30, p = 8, W = n * s + p * 2, H = rows * s + p * 2; let b = "";
    for (let r = 0; r <= rows; r++) for (let j = 0; j < n; j++) b += `<line x1="${p + j * s + 3}" y1="${p + r * s}" x2="${p + (j + 1) * s - 3}" y2="${p + r * s}"/>`;
    for (let r = 0; r < rows; r++) for (let j = 0; j <= n; j++) b += `<line x1="${p + j * s}" y1="${p + r * s + 3}" x2="${p + j * s}" y2="${p + (r + 1) * s - 3}"/>`;
    return SV(W, H, `<g stroke="#c47a2c" stroke-width="4" stroke-linecap="round">${b}</g>`, 200);
  }
  function figCube(n) {
    const s = 22, c = Math.cos(Math.PI / 6) * s, h = 0.5 * s;
    const P = (x, y, z) => [(x - y) * c, (x + y) * h - z * s];
    const all = []; const poly = (pts, fill) => all.push({ pts: pts.map(q => P(...q)), fill });
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) poly([[i, j, n], [i + 1, j, n], [i + 1, j + 1, n], [i, j + 1, n]], "#ffd76a");
    for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) poly([[n, j, k], [n, j + 1, k], [n, j + 1, k + 1], [n, j, k + 1]], "#f5a524");
    for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) poly([[i, n, k], [i + 1, n, k], [i + 1, n, k + 1], [i, n, k + 1]], "#e07b12");
    let mnx = 1e9, mny = 1e9, mxx = -1e9, mxy = -1e9;
    all.forEach(a => a.pts.forEach(([x, y]) => { mnx = Math.min(mnx, x); mny = Math.min(mny, y); mxx = Math.max(mxx, x); mxy = Math.max(mxy, y); }));
    const p = 4, body = all.map(a => `<polygon points="${a.pts.map(([x, y]) => (x - mnx + p).toFixed(1) + "," + (y - mny + p).toFixed(1)).join(" ")}" fill="${a.fill}" stroke="#5a3200" stroke-width="1.2"/>`).join("");
    return SV(mxx - mnx + p * 2, mxy - mny + p * 2, body, 200);
  }
  function gridHTML(cells, cls) {
    return `<table class="${cls || "mgrid"}">${cells.map(r => `<tr>${r.map(v => `<td class="${v === "?" ? "q" : v === "" ? "e" : ""}">${v}</td>`).join("")}</tr>`).join("")}</table>`;
  }

  /* ---------- 1 植木算 ---------- */
  // kind: "hon" = 長さから木の本数を出す型 / "kan" = 本数から「間の数(本数−1)」を出す型(時計・階段・テープ・丸太)
  function uekizan(lv, kind) {
    const G = "植木算", H = (q, a, b, k) => { q.hints = [a, b]; if (k) q.kind = k; return q; };
    // 解説の図(このジャンルの中だけで使う)。figGap: 点(かねの音・階)を n こならべ、間に弧と字を書く
    const figGap = (n, mark, fs, gt) => {
      const s = 56, p = 30, y = 26, X = i => p + i * s, W = 2 * p + (n - 1) * s;
      let g = "";
      for (let i = 0; i < n; i++) {
        g += `<text x="${X(i)}" y="${y}" font-size="${fs}" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="#1d2b4f">${mark(i)}</text>`;
        if (i < n - 1) g += `<path d="M${X(i) + 10} ${y + 14} Q${X(i + .5)} ${y + 30} ${X(i + 1) - 10} ${y + 14}" fill="none" stroke="#c0392b" stroke-width="2"/><text x="${X(i + .5)}" y="${y + 44}" font-size="13" font-weight="800" text-anchor="middle" fill="#c0392b">${gt}</text>`;
      }
      return SV(W, y + 52, g, Math.min(W * 1.2, 380));
    };
    // figRow: 「テープ・のりしろ」「切る・休む」のならびを左から1列に(null は「…」)。alt: A・B・A…・A(A が n こ。長いときは ちぢめる)
    const figRow = segs => {
      const s = 54, h = 28, p = 6, W = 2 * p + segs.length * s;
      return SV(W, h + 2 * p, segs.map((v, i) => { const x = p + i * s;
        return v ? `<rect x="${x + 1}" y="${p}" width="${s - 2}" height="${h}" rx="5" fill="${v[1]}" stroke="#1d2b4f" stroke-width="1.5"/><text x="${x + s / 2}" y="${p + h / 2}" font-size="12" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="#1d2b4f">${v[0]}</text>`
          : `<text x="${x + s / 2}" y="${p + h / 2 + 6}" font-size="20" font-weight="900" text-anchor="middle" fill="#5a6380">…</text>`; }).join(""), Math.min(W * 1.2, 420));
    };
    const alt = (A, B, n) => n <= 4 ? Array.from({ length: 2 * n - 1 }, (_, i) => i % 2 ? B : A) : [A, B, A, B, null, B, A];
    if (lv === 1) {
      const d = pick([2, 3, 4, 5, 6, 10]), n = ri(6, 20), L = d * n;
      return build(G, 1, `長さ${L}mのまっすぐな道の片側に、はしからはしまで${d}mおきに木を植えます。<br>木は全部で何本いりますか。`,
        n + 1, [n, n - 1, n + 2, 2 * (n + 1)], "本",
        `木と木の「間」の数は ${L}÷${d}＝${n}。はしからはしまで植えるときは「間の数＋1」なので、${n}＋1＝<b>${n + 1}本</b>。`);
    }
    if (lv === 2) {
      // 4問目(★3)は いつも kan の型なので、kind が kan なら 時計・階段にそろえる
      const v = kind === "kan" ? pick([3, 4]) : kind === "hon" ? ri(0, 2) : ri(0, 4), d = pick([3, 4, 5, 6, 8]), n = ri(8, 25), L = d * n;
      if (v === 3) {
        const g = ri(2, 5), a = ri(3, 6), b = ri(7, 12), T = g * (a - 1), ans = g * (b - 1);
        return withAim(H(build(G, 2, `ある時計は、${a}時に${a}回かねを鳴らします。1回目から${a}回目まで鳴らし終わるのに${T}秒かかります。かねとかねの間の時間は、いつも同じです。<br>${b}時に${b}回鳴らし終わるには何秒かかりますか。`,
          ans, [g * b, T * b / a, T * b, ans + g, ans - g], "秒",
          `${a}回鳴らすとき、かねとかねの「間」は${a - 1}こ。<div>${figGap(a, () => "🔔", 22, `${g}秒`)}</div>1つの間は ${T}÷${a - 1}＝${g}秒。${b}回では間が${b - 1}こなので ${g}×${b - 1}＝<b>${ans}秒</b>。`),
          `${a}回鳴らすとき、かねとかねの「間」はいくつ? ○を${a}こかいて数えよう。`, `まず、1つの間が何秒かを出そう。${b}回鳴らすとき、間は${b}こではなく${b - 1}こ。`, "kan"),
          "木のかわりに、かねの音", "かねの音を木、音と音の間を「木と木の間」と見よう。時間がかかっているのは、音? それとも間?");
      }
      if (v === 4) {
        const g = ri(5, 15), a = ri(3, 5), b = ri(6, 10), T = g * (a - 1), ans = g * (b - 1);
        return withAim(H(build(G, 2, `1階から${a}階まで階だんで上ると${T}秒かかります。<br>同じ速さで、1階から${b}階まで上ると何秒かかりますか。`,
          ans, [T * b / a, g * b, T / a * b + g, ans + g, ans - g], "秒",
          `1階から${a}階までは「${a - 1}階分」上る。<div>${figGap(a, i => `${i + 1}階`, 15, `${g}秒`)}</div>1階分は ${T}÷${a - 1}＝${g}秒。${b}階までは${b - 1}階分なので ${g}×${b - 1}＝<b>${ans}秒</b>。`),
          `1階から2階までは「1階分」。1階から${a}階までは、何階分上る?`, `まず、1階分が何秒かを出そう。1階から${b}階までは、${b}階分ではなく${b - 1}階分。`, "kan"),
          "木のかわりに、階", "階を木、階と階の間を「木と木の間」と見よう。時間がかかるのは、階? それとも間?");
      }
      if (v === 0) return withAim(H(build(G, 2, `まわりの長さが${L}mの池のまわりに、${d}mおきに木を植えます。<br>木は全部で何本いりますか。`,
        n, [n + 1, n - 1, n + 2], "本", `池のまわりのように「輪」になっているときは、木の数＝間の数。${L}÷${d}＝<b>${n}本</b>。`),
        `まず、間の数を考えよう。まわりの${L}mを${d}mずつに分けると、間はいくつ?`, "池のまわりは「輪」になっている。さいごの木のとなりは、はじめの木。だから、木の数は間の数と同じ。"),
        "池のまわりは輪になっている", "まっすぐな道とちがって、はしがないよ。少ない本数で輪の図をかいて、木と間の数をくらべよう。");
      if (v === 1) return withAim(H(build(G, 2, `長さ${L}mの道の片側に、${d}mおきに木を植えます。ただし、道の両はしには植えません。<br>木は全部で何本いりますか。`,
        n - 1, [n, n + 1, n - 2], "本", `間の数は ${L}÷${d}＝${n}。両はしに植えないときは「間の数−1」なので ${n}−1＝<b>${n - 1}本</b>。`),
        `まず、間の数を考えよう。${L}mを${d}mずつに分けると、間はいくつ?`, "両はしに植えないときは、木は間の数より1本少ない。"),
        "両はしには植えない", "はしからはしまで植えるときと、どこがちがうかな? みじかい道の図をかいて、木と間の数をくらべよう。");
      return withAim(H(build(G, 2, `長さ${L}mの道の<b>両側</b>に、はしからはしまで${d}mおきに木を植えます。<br>木は全部で何本いりますか。`,
        2 * (n + 1), [n + 1, 2 * n, 2 * n + 1, 2 * (n + 2)], "本", `片側は ${L}÷${d}＋1＝${n + 1}本。両側なので ${n + 1}×2＝<b>${2 * (n + 1)}本</b>。`),
        "まず、片側だけで何本いるかを考えよう。", "片側は、はしからはしまで植えるので「間の数＋1」本。両側は、その2つ分。"),
        "道の両側に植える", "道の図をかいて、木がどこにならぶか見よう。木のならびは何列できるかな?");
    }
    if (Math.random() < 0.5) {
      const a = ri(12, 30), k = ri(5, 9), b = ri(1, 4), t = a * k - b * (k - 1);
      // まちがい: のりしろを本数分ひく・のりしろをわすれる。のこりは近い数(答えが大きさの順で かたよらないように)
      return withAim(H(build(G, 3, `長さ${a}cmの紙テープを${k}本、のりしろを${b}cmずつにして、まっすぐ1本につなぎます。<br>つないだテープ全体の長さは何cmですか。`,
        t, [a * k - b * k, a * k], "cm",
        `のりしろは「テープの本数−1」の${k - 1}か所。${figRow(alt(["テープ", "#cfe0ff"], ["のりしろ", "#ffc4ba"], k))}<div class="figcap">テープ${k}本をつなぐと、のりしろは${k - 1}か所</div>${a}×${k}＝${a * k}、${b}×${k - 1}＝${b * (k - 1)}、${a * k}−${b * (k - 1)}＝<b>${t}cm</b>。`),
        "のりしろは何か所あるかな。テープ2本なら1か所、3本なら2か所。", `のりしろの数は、テープの本数より1つ少ない。テープ${k}本の長さから、のりしろの分をひこう。`, "kan"),
        "のりしろでかさなる", "つなぐと、のりしろの分だけ短くなるよ。テープを木、のりしろを「間」と見て、植木算で考えよう。");
    }
    // 「本数×1回の時間」(t×p)が答えと同じにならないように、t＝r×(p−2) ははじく
    let p, t, r; do { p = ri(5, 10); t = ri(3, 8); r = ri(1, 3); } while (t === r * (p - 2));
    const T = t * (p - 1) + r * (p - 2);
    return withAim(H(build(G, 3, `1本の丸太を${p}本に切り分けます。1回切るのに${t}分かかり、1回切るごとに${r}分休みます(さいごに切ったあとは休みません)。<br>全部切り終わるまでに何分かかりますか。`,
      T, [t * p + r * (p - 1), t * (p - 1) + r * (p - 1), t * (p - 1)], "分",   // まちがい: 本数と同じ回数切る・休みも切る回数と同じ・休みをわすれる。のこりは近い数
      `${p}本にするには ${p - 1}回切る。休けいは切る回数より1回少ない${p - 2}回。${figRow(alt(["切る", "#cfe0ff"], ["休む", "#ffd9a8"], p - 1))}<div class="figcap">切る${p - 1}回の間に、休む${p - 2}回</div>${t}×${p - 1}＋${r}×${p - 2}＝<b>${T}分</b>。`),
      `${p}本に切り分けるには、何回切る? 2本にするなら1回だね。`, "休むのは、切る回数より1回少ない(さいごに切ったあとは休まない)。", "kan"),
      "切る回数と休む回数", "「切る・休む・切る…」と、じゅんに書きならべよう。丸太の本数と、切る回数・休む回数をべつべつに数えよう。");
  }

  /* ---------- 2 規則性(周期算・日暦算) ---------- */
  const WD = ["日", "月", "火", "水", "木", "金", "土"];
  const MD = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const doy = (m, d) => sum(MD.slice(1, m)) + d;
  const SYM = ["○", "●", "△", "▲", "□", "■"];
  function symPattern() {
    for (;;) {
      const k = ri(4, 6), use = shuffle(SYM).slice(0, 3), a = Array.from({ length: k }, () => pick(use));
      if (new Set(a).size < 3) continue;
      let minimal = true; for (let d = 1; d < k; d++) if (k % d === 0 && a.every((v, i) => v === a[i % d])) minimal = false;
      if (minimal) return a;
    }
  }
  // ---- 数と計算のジャンル(規則性〜本のページ)で使う道具 ----
  // 数の選択肢の まちがいを4つえらぶ。答えが いつも「大きさの順で まん中」に来ないように、
  // 答えより小さいものを r こ(くじで0〜4)、大きいものを 4−r こにする。よくあるまちがい(ws の前のほう)を先に使い、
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
  // 文字の選択肢(何時何分・何時間何分 など)用: まちがいを5つえらぶ。ws: よくあるまちがいの「大きさ」(分など)、lab: 大きさ→字。
  // 答えより小さいものを r こ(くじ)にして、たりない側は st とびでうめる。fix: いつも入れる字(「9時75分」のような書き方のまちがい)
  function spreadS(ans, ws, st, lab, fix) {
    const out = (fix || []).slice(0, 2), seen = new Set([lab(ans), ...out]), u = [];
    const okv = v => Number.isInteger(v) && v > 0 && v !== ans && !!lab(v) && !seen.has(lab(v));
    for (const v of ws) if (okv(v)) { seen.add(lab(v)); u.push(v); }
    const n = 5 - out.length, side = (s, k) => { const o = u.filter(v => (v < ans) === (s < 0)).slice(0, k);
      for (let i = 1; o.length < k && i <= 24; i++) { const v = ans + s * i * st; if (okv(v) && !o.includes(v)) o.push(v); } return o; };
    const lo = side(-1, ri(0, n)), hi = side(1, n - lo.length);
    return [...out, ...lo.map(lab), ...hi.map(lab)];
  }
  const hint2 = (q, a, b) => { q.hints = [a, b]; return q; };   // その問題に合わせたヒント(① 手がかり ② ひとひねりのところ)
  const withAim = (q, p, h) => { q.aim = [p, h]; return q; };   // ヒントボタンで見せる「ポイント(その段で むずかしくなったところ)」と「考え方」。答えは書かない

  function kisoku(lv) {
    const G = "規則性";
    if (lv === 4) {   // ○が□個目に出てくるのは何番目?(セットのさいごとはかぎらない)
      for (;;) {
        const a = symPattern(), k = a.length;
        const cand = [...new Set(a)].filter(s => { const c = a.filter(v => v === s).length; return c >= 2 && c <= 3 && a[k - 1] !== s; });
        if (!cand.length) continue;
        const s = pick(cand), pos = a.map((v, i) => v === s ? i + 1 : 0).filter(Boolean), c = pos.length, M = ri(12, 30);
        const q = Math.floor((M - 1) / c), j = (M - 1) % c, ans = k * q + pos[j], Q2 = Math.floor(M / c), R2 = M % c;
        const show = `<div class="seq">${a.concat(a).join(" ")} …</div>`;
        const ex = R2 === 0
          ? `${M}÷${c}＝${Q2} なので、${Q2}セット目の さいご(${c}個目)の${s}。その前の${Q2 - 1}セットで ${k}×${Q2 - 1}＝${k * (Q2 - 1)}番目まで進む。${c}個目の${s}はセットの${pos[c - 1]}番目なので、${k * (Q2 - 1)}＋${pos[c - 1]}＝<b>${ans}番目</b>。`
          : `${M}÷${c}＝${Q2}あまり${R2}。${Q2}セットで ${k}×${Q2}＝${k * Q2}番目まで進み、${s}は${c * Q2}個出る。${M}個目は、つぎのセットの${R2}個目の${s}で、セットの${pos[R2 - 1]}番目。${k * Q2}＋${pos[R2 - 1]}＝<b>${ans}番目</b>。`;
        // 解説の表: 1セットの中で、${s}が 何番目にあって 何個目か
        const setTab = `<table class="ttab"><tr><th>セットの中の番目</th>${a.map((_, i) => `<th>${i + 1}</th>`).join("")}</tr><tr><th>記号</th>${a.map(v => `<td${v === s ? ' class="hit"' : ""}>${v}</td>`).join("")}</tr><tr><th>${s}の何個目</th>${a.map((v, i) => `<td>${v === s ? pos.indexOf(i + 1) + 1 : ""}</td>`).join("")}</tr></table>`;
        return withAim(hint2(build(G, 4, `次のように、記号がある決まりでならんでいます。${show}はじめから数えて、<b>${s}が${M}個目</b>に出てくるのは何番目ですか。`, ans,
          spreadW(ans, [Math.ceil(M / c) * k, k * q + j + 1, j ? k * q + pos[0] : k * q + pos[c - 1], ans + k, ans - k, ans + 1]), "番目",
          `「${a.join("")}」の${k}個で1セット。1セットに${s}は${c}個(${pos.join("番目・")}番目)。${setTab}${ex}`),
          `1セット(${k}個)の中に${s}は何個ある? ${s}がその数だけ出ると、何番目まで進む?`,
          `${M}個目の${s}は、セットのさいごにあるとはかぎらないよ。セットの中の何番目にあるかを見よう。`),
          "「何個目」から「何番目」を出す", `セットごとに「${s}が何個・何番目まで」を表にしよう。${M}個目の${s}は、どのセットに入るかな?`);
      }
    }
    if (lv <= 2 && Math.random() < 0.5) {
      const a = symPattern(), k = a.length, show = `<div class="seq">${a.concat(a).join(" ")} …</div>`, n = ri(25, 70), q = Math.floor(n / k), r = n % k;
      if (lv === 1) {
        const ans = a[(n - 1) % k];
        return buildStr(G, 1, `次のように、記号がある決まりでならんでいます。${show}はじめから数えて${n}番目の記号はどれですか。`, ans, SYM.filter(s => s !== ans),
          `「${a.join("")}」の${k}個のくり返し。${n}÷${k}＝${q}あまり${r}。${r === 0 ? "あまり0なので、くり返しの<b>さいご</b>" : `あまり${r}なので、くり返しの${r}番目`} → <b>${ans}</b>。`, "", arr => SYM.filter(s => arr.includes(s)));
      }
      const s = pick([...new Set(a)]), cnt = a.filter(v => v === s).length, part = a.slice(0, r).filter(v => v === s).length, ans = q * cnt + part;
      return withAim(hint2(build(G, 2, `次のように、記号がある決まりでならんでいます。${show}はじめから${n}番目までに、<b>${s}</b>は何個ありますか。`, ans,
        spreadW(ans, [q * cnt, (q + 1) * cnt, Math.floor(n / 3), ans + 1, ans - 1]), "個",
        `「${a.join("")}」の${k}個のくり返しの中に${s}は${cnt}個。${n}÷${k}＝${q}あまり${r}。${cnt}×${q}＝${q * cnt}${r ? `、のこりの${r}個(${a.slice(0, r).join("")})の中に${part}個` : ""}。合計 <b>${ans}個</b>。`),
        `「${a.join("")}」の${k}個で1セット。1セットの中に${s}は何個ある? ${n}番目までに、セットはいくつ?`,
        `${n}番目までに、セットが何回と、あと何個あるかを考えよう。はんぱの分の中の${s}も、わすれずに数えよう。`),
        ...(r ? ["セットのあとに、はんぱがある", "くり返しのセットごとに、区切りの線を引くつもりで考えよう。さいごは、セットのとちゅうで終わっていないかな?"]
          : ["ひとつずつは数えきれない", "全部を書き出すのは大へん。くり返しのセットを見つけて、セットのまとまりで数えよう。"]));
    }
    if (lv <= 2) {
      const k = ri(3, 5), arr = Array.from({ length: k }, () => ri(1, 9));
      const show = arr.concat(arr).join("、") + "、…";
      if (lv === 1) {
        const n = ri(30, 90), r = n % k, ans = arr[(n - 1) % k], q = Math.floor(n / k);
        return build(G, 1, `次のように、数がある決まりでならんでいます。<div class="seq">${show}</div>はじめから数えて${n}番目の数は何ですか。`,
          ans, [arr[n % k], arr[(n - 2 + k) % k], ...arr], "",
          `${arr.join("、")} の${k}個のくり返し。${n}÷${k}＝${q}あまり${r}。${r === 0 ? `あまり0なので、くり返しの<b>さいごの数</b>` : `あまり${r}なので、くり返しの${r}番目の数`} → <b>${ans}</b>。`);
      }
      const n = ri(25, 60), q = Math.floor(n / k), r = n % k, cyc = sum(arr), ans = q * cyc + sum(arr.slice(0, r));
      return withAim(hint2(build(G, 2, `次のように、数がある決まりでならんでいます。<div class="seq">${show}</div>はじめから${n}番目までの数を全部たすといくつですか。`,
        ans, spreadW(ans, [q * cyc, (q + 1) * cyc, q * cyc + sum(arr.slice(0, r + 1)), q * cyc + sum(arr.slice(0, Math.max(0, r - 1)))]), "",
        `1回のくり返し(${k}個)の和は ${cyc}。${n}÷${k}＝${q}あまり${r}。${cyc}×${q}＝${q * cyc}${r ? `、のこり${r}個の和は${sum(arr.slice(0, r))}` : ""}。合計 <b>${ans}</b>。`),
        `1セット(${k}個)の数をたすと いくつ? ${n}番目までに、セットは何回ある?`,
        `${n}番目までに、セットが何回と、あと何個あるかを考えよう。はんぱの分は、セットのはじめから その個数だけたそう。`),
        "全部たした数を聞かれている", "ひとつずつたすと大へん。どのセットも、たすと同じ数になることを使おう。");
    }
    const sm = pick([4, 5, 6]), sd = ri(1, 20), w0 = ri(0, 6);
    let tm, td; do { tm = ri(sm + 1, 12); td = ri(1, MD[tm]); } while (doy(tm, td) - doy(sm, sd) < 30);
    const diff = doy(tm, td) - doy(sm, sd), ans = (w0 + diff) % 7, q = Math.floor(diff / 7), r = diff % 7;
    // まちがいは のこりの6つの曜日から5つ(ぬく1つは くじ)。月曜から順にならべるので、答えの場所が かたよらないように
    const wrong = shuffle([1, 2, 3, 4, 5, 6].map(d => WD[(ans + d) % 7])).slice(0, 5);
    const order = arr => arr.slice().sort((a, b) => ((WD.indexOf(a[0]) + 6) % 7) - ((WD.indexOf(b[0]) + 6) % 7));
    return hint2(buildStr(G, 3, `ある年の${sm}月${sd}日は${WD[w0]}曜日です。<br>この年の${tm}月${td}日は何曜日ですか。`,
      WD[ans] + "曜日", wrong.map(w => w + "曜日"),
      `${sm}月${sd}日から${tm}月${td}日までは${diff}日後(月の日数:30日の月と31日の月に注意)。${diff}÷7＝${q}あまり${r}。${WD[w0]}曜日から${r}つ進めて <b>${WD[ans]}曜日</b>。`,
      "", order),
      `${sm}月${sd}日から${tm}月${td}日まで、何日後かを先に出そう。月ごとの日数(30日か31日か)に気をつけて。`,
      "7日ごとに同じ曜日にもどる。日数を7でわった「あまり」の分だけ、曜日を進めよう。");
  }

  /* ---------- 3 和差算・分配算 ---------- */
  function wasa(lv) {
    const G = "和差算", H = (q, a, b) => { q.hints = [a, b]; return q; }, E = Q._e;   // E.figTape: 解説の線分図
    if (lv === 1) {
      const S = 10 * ri(8, 40), D = 10 * ri(2, 15), B = S + D, T = B + S;
      return withAim(H(build(G, 1, `兄と弟の持っているお金を合わせると${T}円です。兄は弟より${D}円多く持っています。<br>兄は何円持っていますか。`,
        B, [S, pick([T + D, T - D, T / 2, T])], "円", `${E.figTape([{ n: "兄", a: B }, { n: "弟", a: S, x: D }], `${T}＋${D}円`)}<div class="figcap">弟に${D}円(赤いところ)をたすと、2人とも兄と同じ長さ</div>(合計＋差)÷2＝大きいほう。(${T}＋${D})÷2＝<b>${B}円</b>。`),
        `線分図をかこう。兄のテープは、弟のテープより${D}円長い。`, `弟に${D}円たすと、兄と同じになる。合計の${T}円に${D}円をたすと、兄の2人分。`),
        "線分図を自分でかく", "線分図をかいて、2本のテープの長さをそろえよう。長いほうを切る? 短いほうをのばす?");
    }
    if (lv === 2) {
      let c, x, y; do { c = ri(8, 40); x = ri(2, 12); y = ri(2, 12); } while (x === c || y === c);   // 問題の数が答えと同じにならないように
      const B = c + x, A = B + y, T = A + B + c;
      return withAim(H(build(G, 2, `A、B、Cの3人がカードを持っています。AはBより${y}まい多く、BはCより${x}まい多く持っています。3人のカードを合わせると${T}まいです。<br>Cは何まい持っていますか。`,
        c, [B, A, (T - x - y) / 3, (T - x) / 3, Math.round(T / 3)], "まい",
        `いちばん少ないCにそろえる。${E.figTape([{ n: "A", a: c, x: x + y }, { n: "B", a: c, x }, { n: "C", a: c }], `${T}まい`)}<div class="figcap">3人あわせて${T}まい。赤いところ(AはCより${x + y}まい、BはCより${x}まい多い分)をとると、3人ともCと同じ長さ</div>BはCより${x}まい、AはCより${x}＋${y}＝${x + y}まい多い。${T}−${x}−${x + y}＝${3 * c}。これが C 3人分なので ${3 * c}÷3＝<b>${c}まい</b>。`),
        "いちばん少ないCにそろえよう。3人の線分図をかいてみよう。", `BはCより${x}まい多く、AはCより${x}＋${y}まい多い。合計からその分をひくと、C 3人分になる。`),
        "3人のちがいが2つある", "3人の線分図をたてにならべてかこう。だれのテープにそろえると考えやすいかな?");
    }
    const k = ri(2, 4), b = ri(8, 30), m = ri(2, 12), A = k * b + m, T = A + b;
    return build(G, 3, `AとBがビー玉を持っています。Aのビー玉の数は、Bのビー玉の数の${k}倍より${m}個多く、2人合わせると${T}個です。<br>Aは何個持っていますか。`,
      A, [b, (T - m) / k, k * b, T - b + m, (T + m) / (k + 1), A - m], "個",
      `Bを「1つ分」とすると、Aは「${k}つ分＋${m}個」。合計は「${k + 1}つ分＋${m}個」＝${T}個。1つ分＝(${T}−${m})÷${k + 1}＝${b}個。A＝${b}×${k}＋${m}＝<b>${A}個</b>。`);
  }

  /* ---------- 4 つるかめ算 ---------- */
  function tsurukame(lv) {
    const G = "つるかめ算", H = (q, a, b) => { q.hints = [a, b]; return q; };
    // 解説の表: かめ(わったコップ)を 0、1、2…とふやしたときのようす(長いときは「…」でちぢめる)
    const E = Q._e, cols = m => m <= 3 ? E.nums(0, m) : [0, 1, 2, "…", m];
    if (lv === 1) {
      const n = ri(10, 25), k = ri(2, n - 2), legs = 2 * (n - k) + 4 * k;
      return withAim(H(build(G, 1, `つるとかめが合わせて${n}ひきいます。足の数を合わせると${legs}本です。<br>かめは何びきいますか。`,
        k, [n - k, legs - 2 * n, legs / 4, k + 1], "ひき",
        `全部つるだとすると足は ${2 * n}本。本当は${legs - 2 * n}本多い。つる1羽をかめ1ぴきにかえると足は2本ふえるので、${legs - 2 * n}÷2＝<b>${k}ひき</b>。` +
        // 単位は行の名前に書く(「11ぴき」「18ぴき」のような 数え方の読みのずれを さけるため)
        E.tbl([["かめ(ひき)", ...cols(k)], ["つる(羽)", ...cols(k).map(i => i === "…" ? i : n - i)], ["足(本)", ...cols(k).map(i => i === "…" ? i : 2 * n + 2 * i)]], { side: true }).replace(`<td>${legs}</td>`, `<td class="hit">${legs}</td>`) +
        `<div class="figcap">かめが1ぴきふえるごとに、足は2本ふえる</div>`),
        `もし${n}ひき全部がつるだったら、足は何本になる?`, "つる1羽をかめ1ぴきに入れかえると、足は2本ふえる。本当の足の数より、何本たりないかな。"),
        "数が大きく、表がたいへん", "表を全部書かなくても、はしから考えられるよ。「もしも全部が同じ動物だったら」と考えてみよう。");
    }
    if (lv === 2) {
      const [lo, hi, nm] = pick([[10, 50, "円玉"], [50, 100, "円玉"], [80, 120, "円切手"], [60, 90, "円切手"]]);
      const n = ri(12, 30), k = ri(3, n - 3), tot = lo * (n - k) + hi * k;
      return build(G, 2, `${lo}${nm}と${hi}${nm}が合わせて${n}まいあり、金額の合計は${tot}円です。<br>${hi}${nm}は何まいありますか。`,
        k, [n - k, (tot - lo * n) / lo, tot / hi, k + 1, k - 1], "まい",
        `全部${lo}${nm}だとすると ${lo}×${n}＝${lo * n}円。本当は${tot - lo * n}円多い。1まいを${hi}${nm}にかえると${hi - lo}円ふえるので、${tot - lo * n}÷${hi - lo}＝<b>${k}まい</b>。`);
    }
    // わる数(a＋b)が100までになるように b は30〜50(わり算が「九九＋0」の形になる)
    let a, b, n, x, X;
    do { a = pick([20, 30, 40, 50]); b = pick([30, 40, 50]); n = ri(30, 100); x = ri(2, 8); X = a * (n - x) - b * x; } while (X <= 0);
    return withAim(H(build(G, 3, `コップを運ぶ仕事があります。1個ぶじに運ぶと${a}円もらえますが、わってしまうと、お金はもらえず、さらに${b}円はらいます。${n}個運んで、もらったお金は${fmt(X)}円でした。<br>わったコップは何個ですか。`,
      x, [(a * n - X) / b, (a * n - X) / a, x + 1, x - 1, n - x], "個",
      `全部ぶじなら ${a}×${n}＝${fmt(a * n)}円。本当との差は ${fmt(a * n - X)}円。1個わると「もらえない${a}円」と「はらう${b}円」で ${a + b}円へる。${a * n - X}÷${a + b}＝<b>${x}個</b>。` +
      E.tbl([["わった数", ...cols(x).map(i => i === "…" ? i : i + "個")], ["もらうお金", ...cols(x).map(i => i === "…" ? i : fmt(a * n - (a + b) * i) + "円")]], { side: true }).replace(`<td>${fmt(X)}円</td>`, `<td class="hit">${fmt(X)}円</td>`) +
      `<div class="figcap">1個わるごとに、${a}＋${b}＝${a + b}円へる</div>`),
      `もし${n}個全部をぶじに運べたら、何円もらえる?`, `1個わると、${a}円もらえず、さらに${b}円はらう。あわせて何円へるかな。`),
      "わると、もらえない上にはらう", "ジャンプと同じく「もしも全部〜だったら」で考えよう。1個わったときのちがいは、もらえない分だけかな?");
  }

  /* ---------- 5 年齢算 ---------- */
  function nenrei(lv) {
    const G = "年齢算";
    if (lv === 1) {
      let k, c, t, F; do { k = pick([2, 3]); c = ri(4, 10); t = ri(2, 12); F = k * (c + t) - t; } while (F < 28 || F > 50);
      const q = build(G, 1, `いま、お父さんは${F}才、子どもは${c}才です。<br>お父さんの年れいが子どもの年れいのちょうど${k}倍になるのは何年後ですか。`,
        t, [c + t, pick([F - c, t - 1])], "年後",
        `2人の年れいの差 ${F - c}才は何年たっても変わらない。${Q._e.figTape([{ n: "子ども", a: c + t, t: "1つ分" }, { n: "お父さん", a: c + t, t: "1つ分", x: F - c, xt: `ちがい${F - c}才` }])}<div class="figcap">${k}倍になったとき。差の${F - c}才は、子どもの${k - 1}つ分</div>父が子の${k}倍のとき、差は子の${k - 1}つ分なので、そのときの子は ${F - c}÷${k - 1}＝${c + t}才。${c + t}−${c}＝<b>${t}年後</b>。`);
      q.hints = ["2人の年れいの差は何才? 差は、何年たっても変わらないよ。", `${k}倍になったとき、差は子どもの年れいの${k - 1}つ分。線分図をかいてみよう。`];
      return withAim(q, "聞かれているのは何年後", "ステップと同じく、かわらない差から「倍になったときの子どもの年れい」を出そう。そのあと、今とくらべよう。");
    }
    if (lv === 2) {
      let k, c, t, F; do { k = pick([4, 5, 6, 7]); c = ri(8, 14); t = ri(1, c - 2); F = k * (c - t) + t; } while (F < 28 || F > 55);
      return build(G, 2, `いま、お母さんは${F}才、子どもは${c}才です。<br>お母さんの年れいが子どもの年れいのちょうど${k}倍だったのは何年前ですか。`,
        t, [c - t, k * c - F, t + 1, t - 1, F - c], "年前",
        `年れいの差 ${F - c}才は変わらない。母が子の${k}倍のとき、差は子の${k - 1}つ分なので、そのときの子は ${F - c}÷${k - 1}＝${c - t}才。${c}−${c - t}＝<b>${t}年前</b>。`);
    }
    let s, t, S; do { s = ri(14, 22); t = ri(8, 16); S = 2 * s + 2 * t; } while (S < 60 || S > 90);
    return build(G, 3, `お父さんとお母さんの年れいの和は${S}才、兄と妹の年れいの和は${s}才です。<br>お父さんとお母さんの年れいの和が、兄と妹の年れいの和のちょうど2倍になるのは何年後ですか。`,
      t, [2 * t, S - 2 * s + 1, t + 1, t - 1, (S - s) / 2], "年後",
      `1年たつと、どちらの「2人の和」も<b>2才ずつ</b>ふえるのがポイント。□年後: ${S}＋2×□＝(${s}＋2×□)×2＝${2 * s}＋4×□。<br>2×□＝${S}−${2 * s}＝${S - 2 * s} より □＝<b>${t}年後</b>。`);
  }

  /* ---------- 6 方陣算 ---------- */
  function houjin(lv) {
    const G = "方陣算";
    // 解説の図: 中がからっぽの正方形(1辺 n・w 列)を、同じ形の長方形4つに色分け(このジャンルの中だけで使う)
    const fig4 = (n, w) => {
      const s = 18, p = 10, W = n * s + p, C = ["#e8402e", "#2b6cff", "#2fbf5b", "#f39c12"]; let b = "";
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        if (i >= w && i < n - w && j >= w && j < n - w) continue;
        const g = i < w && j < n - w ? 0 : j >= n - w && i < n - w ? 1 : i >= n - w && j >= w ? 2 : 3;
        b += `<circle cx="${p / 2 + j * s + s / 2}" cy="${p / 2 + i * s + s / 2}" r="7" fill="${C[g]}"/>`;
      }
      return SV(W, W, b, 170);
    };
    if (lv === 1) {
      const n = ri(6, 20), ans = 4 * (n - 1);
      if (Math.random() < 0.4) return build(G, 1, `ご石を正方形の形にすきまなくならべたら、一番外側にならんでいるご石は${ans}個でした(図は1辺4個のときの例)。<br>一番外側の1辺には何個ならんでいますか。`,
        n, [ans / 4, ans / 4 - 1, n + 1, n - 2], "個",
        `1辺の数を□とすると、外側は □×4−4(かどの4個を2回数えない)。${ans}＋4＝${ans + 4}、${ans + 4}÷4＝<b>${n}個</b>。`, figDots(4));
      return build(G, 1, `ご石を正方形の形にすきまなくならべたら、一番外側の1辺に${n}個ならびました(図は1辺4個のときの例)。<br>一番外側にならんでいるご石は何個ですか。`,
        ans, [4 * n, 4 * (n - 2), n * n, 4 * n + 4], "個",
        `1辺${n}個を4つたすと、かどの4個を2回ずつ数えてしまう。${n}×4−4＝<b>${ans}個</b>。`, figDots(4));
    }
    if (lv === 2) {
      const n = ri(6, 20), m = 4 * (n - 1);
      const q = build(G, 2, `ご石を正方形の形にすきまなくならべたら、一番外側のご石は${m}個でした(図は1辺4個のときの例)。<br>ご石は全部で何個ありますか。`,
        n * n, [(n - 1) * (n - 1), (n + 1) * (n + 1), (m / 4) * (m / 4), m * 2], "個",
        `外側${m}個 → 1辺は ${m}÷4＋1＝${n}個。全部で ${n}×${n}＝<b>${n * n}個</b>。${chainHTML([["外側", m], ["1辺", n], ["全部", n * n]].map(([h, v]) => `<span style="font-size:14px">${h}</span><br>${v}個`), ["÷4＋1", `${n}×${n}`], -1)}`, figDots(4));
      q.hints = ["まず、1辺に何個ならんでいるかを出そう。図の1辺4個のときは、外側は何個?", "外側の数は「(1辺−1)×4」。1辺がわかったら、全部の数は 1辺×1辺。"];
      return withAim(q, "中までつまった正方形", "ゴールから考えよう。全部の数を出すには、何がわかればいい? それは外がわの数から出せるかな?");
    }
    const n = ri(8, 18), w = pick([2, 3]), ans = n * n - (n - 2 * w) * (n - 2 * w);
    const q = build(G, 3, `ご石を、中がからっぽの正方形の形に<b>${w}列</b>(${w}重)にならべました。一番外側の1辺は${n}個です(図は1辺6個・2列の例)。<br>ご石は全部で何個ですか。`,
      ans, [4 * (n - 1) * w, n * n - (n - w) * (n - w)], "個",
      `全体を「すきまなくならべた ${n}×${n}＝${n * n}個」と考え、中のからっぽ部分 1辺${n - 2 * w}個(${(n - 2 * w) ** 2}個)をひく。${n * n}−${(n - 2 * w) ** 2}＝<b>${ans}個</b>。<br>べつの考え: まわりを、たて${n - w}個・横${w}個の長方形4つに分ける。(1辺−列の数)×列の数×4 で、(${n}−${w})×${w}×4＝${ans}個。<div>${fig4(6, 2)}</div><div class="figcap">(れい) 1辺6個・2列のとき。同じ色の長方形(4個×2列)が4つ</div>`, figDots(6, 2));
    q.hints = ["中のからっぽのところにも、ご石がつまっていると考えよう。", `全体の正方形から、中のからっぽの正方形をひこう。からっぽの正方形の1辺は、${n}個から両側の${w}列ずつをひいた数。`];
    return withAim(q, "何列にもならんでいる", "1こずつ数えるのはたいへん。数えやすい形(正方形や長方形)に分けたり、うめたりして考えよう。");
  }

  /* ---------- 7 過不足算 ---------- */
  function kabusoku(lv) {
    const G = "過不足算";
    if (lv === 1) {
      let p, a, d, b, s, N, f; do { p = ri(5, 15); a = ri(2, 5); d = ri(1, 3); b = a + d; s = ri(1, 10); N = a * p + s; f = b * p - N; } while (f <= 0);
      const q = build(G, 1, `子どもにあめを配ります。1人に${a}個ずつ配ると${s}個あまり、${b}個ずつ配ると${f}個たりません。<br>子どもは何人いますか。`,
        p, [s + f, N, Math.abs(s - f), p + 1, p - 1], "人",
        `1人あたり${d}個ふやすと、全体では「あまり${s}個」＋「たりない${f}個」＝${s + f}個多く必要になる。${s + f}÷${d}＝<b>${p}人</b>。` +
        Q._e.tbl([["人数", "1人", "2人", "3人", "…", `${p}人`], ["いる数のちがい", `${d}個`, `${2 * d}個`, `${3 * d}個`, "…", `${s + f}個`]], { side: true }).replace(`<td>${s + f}個</td>`, `<td class="hit">${s + f}個</td>`) +
        `<div class="figcap">${a}個ずつと${b}個ずつでは、1人${d}個ずつのちがいが、人数分あつまる</div>`);
      q.hints = [`1人に${a}個ずつと${b}個ずつでは、1人あたり何個ちがう?`, `${a}個ずつであまる${s}個と、${b}個ずつでたりない${f}個。あわせた数が、全員の「1人あたりのちがい」を集めた数だよ。`];
      return withAim(q, "あまると足りないが両方ある", "2つの配り方で、いるあめの数はどれだけちがう? 1人分のちがいと、全体のちがいに目をつけよう。");
    }
    if (lv === 2) {
      const p = ri(6, 15), a = ri(3, 6), d = ri(1, 3), b = a + d;
      if (Math.random() < 0.5) {
        const s2 = ri(1, 6), s1 = s2 + d * p, N = a * p + s1;
        return build(G, 2, `えんぴつを子どもに配ります。1人に${a}本ずつ配ると${s1}本あまり、${b}本ずつ配っても${s2}本あまります。<br>えんぴつは全部で何本ありますか。`,
          N, [p, a * p, b * p, N + a, s1 + s2], "本",
          `あまりの差 ${s1}−${s2}＝${s1 - s2}本は、1人${d}本ずつ多く配った分。子どもは ${s1 - s2}÷${d}＝${p}人。えんぴつは ${a}×${p}＋${s1}＝<b>${N}本</b>。`);
      }
      let s, N, f; do { s = ri(1, 10); N = a * p + s; f = b * p - N; } while (f <= 0);
      return build(G, 2, `えんぴつを子どもに配ります。1人に${a}本ずつ配ると${s}本あまり、${b}本ずつ配ると${f}本たりません。<br>えんぴつは全部で何本ありますか。`,
        N, [p, a * p, b * p, N + f, s + f], "本",
        `子どもは (${s}＋${f})÷${d}＝${p}人。えんぴつは ${a}×${p}＋${s}＝<b>${N}本</b>。`);
    }
    let c, a, b, e, P, m; do { c = ri(8, 20); a = ri(3, 5); b = a + ri(1, 3); e = ri(1, 3); P = b * (c - e); m = P - a * c; } while (m <= 0);
    const q = build(G, 3, `長いすに子どもがすわります。1きゃくに${a}人ずつすわると${m}人がすわれません。1きゃくに${b}人ずつすわると、長いすがちょうど${e}きゃくあまります(だれもすわらない)。<br>子どもは何人いますか。`,
      P, [a * c, b * c, pick([c, P + b, a * c - m])], "人",
      `「${b}人ずつで${e}きゃくあまる」は「あと${b}×${e}＝${b * e}人すわれる(${b * e}人たりない)」と同じ。差は ${m}＋${b * e}＝${m + b * e}人で、1きゃくあたり${b - a}人の差だから長いすは ${m + b * e}÷${b - a}＝${c}きゃく。子どもは ${a}×${c}＋${m}＝<b>${P}人</b>。` +
      Q._e.tbl([["", `${a}人ずつ`, `${b}人ずつ`], ["子どもは", `${m}人 すわれない`, `あと${b * e}人 すわれる`]], { head: true, side: true }) +
      `<div class="figcap">「${e}きゃくあまる」を、人数に言いかえる</div>`);
    q.hints = [`「${e}きゃくあまる」は、あと何人すわれるということかな?`, `すわれない${m}人と、あと すわれる${b}×${e}人。あわせた数を、1きゃくあたりのちがい${b - a}人でわると、長いすの数。`];
    return withAim(q, "あまるのは子どもではなく長いす", "長いすがあまることを、人数の「あまる・足りない」に言いかえて、ジャンプと同じ形にしよう。");
  }

  /* ---------- 8 数列・図形の規則 ---------- */
  function suretsu(lv) {
    const G = "数列";
    const a = ri(1, 9), d = ri(2, 7), seq = [0, 1, 2, 3, 4].map(i => a + i * d).join("、") + "、…";
    if (lv === 1) {
      const n = ri(15, 40), ans = a + (n - 1) * d;
      return build(G, 1, `次のように、数が同じ数ずつふえてならんでいます。<div class="seq">${seq}</div>${n}番目の数は何ですか。`,
        ans, [a + n * d, n * d, a + (n - 2) * d, (n - 1) * d], "",
        `${d}ずつふえる。${n}番目は、はじめの${a}に${d}を(${n}−1)回たす。${a}＋${d}×${n - 1}＝<b>${ans}</b>。`);
    }
    if (lv === 2) {
      const n = ri(10, 20), last = a + (n - 1) * d, ans = (a + last) * n / 2;
      return build(G, 2, `次のように、数が同じ数ずつふえてならんでいます。<div class="seq">${seq}</div>1番目から${n}番目までの数を全部たすといくつですか。`,
        ans, [(a + last) * n, ans - last, ans + last + d, (a + last) * (n - 1) / 2], "",
        `${n}番目は ${a}＋${d}×${n - 1}＝${last}。(はじめ＋おわり)×こ数÷2 より (${a}＋${last})×${n}÷2＝<b>${ans}</b>。`);
    }
    // 解説の表(数がいくつのとき、マッチぼうが何本か)。ふえ方が 目で見えるように
    const mTab = (head, cols, vals) => `<table class="ttab"><tr><th>${head[0]}</th>${cols.map(c => `<td>${c}</td>`).join("")}</tr><tr><th>${head[1]}</th>${vals.map(v => `<td>${v}</td>`).join("")}</tr></table>`;
    if (Math.random() < 0.5) {
      const n = ri(10, 30), ans = 5 * n + 2;
      return withAim(hint2(build(G, 3, `マッチぼうで、図のように正方形を<b>2だん</b>にならべていきます(図は横に3列のとき)。<br>横に${n}列ならべるには、マッチぼうは何本いりますか。`,
        ans, spreadW(ans, [8 * n, 6 * n + 2, 5 * n, 5 * n + 3, 7 * n + 1]), "本",
        `横ぼうは「3列(上・中・下)×${n}本」＝${3 * n}本。たてぼうは「2だん×(${n}＋1)本」＝${2 * (n + 1)}本。合わせて <b>${ans}本</b>。(1列ふえるごとに5本ふえる)${mTab(["横の列", "本数"], [1, 2, 3, "…", n], [7, 12, 17, "…", `<b>${ans}</b>`])}`, figMatch(3, 2)),
        "横ぼうと たてぼうに分けて数えよう。横ぼうは、上・中・下の3本の線になっているね。",
        "たてぼうは、1だんに「列の数より1本多い」本数。それが2だん分あるよ。"),
        "図の形が、数のならびになる", `1列・2列・3列のときの本数を表にしよう。1列ふえるごとに、何本ずつふえるかな?`);
    }
    const n = ri(15, 45), M = 3 * n + 1;
    return withAim(hint2(build(G, 3, `マッチぼうで、図のように正方形を横一列につなげてならべていきます(図は正方形3個)。<br>マッチぼうを${M}本全部使うと、正方形は何個できますか。`,
      n, spreadW(n, [Math.floor(M / 4), Math.floor(M / 3), n + 1, n - 1, (M + 1) / 2]), "個",
      `はじめの1本(左のたてぼう)のあと、正方形1個ふえるごとに3本ずつふえる。(${M}−1)÷3＝<b>${n}個</b>。${mTab(["正方形", "本数"], [1, 2, 3, "…", `<b>${n}</b>`], [4, 7, 10, "…", M])}`, figMatch(3, 1)),
      "正方形が1個ふえると、マッチぼうは何本ふえる? 図で数えてみよう。",
      `左はしの たてぼう1本をのけると、のこりは 正方形1個につき3本ずつ。${M}本から、まず1本をひこう。`),
      "本数から、正方形の数を出す", "正方形1個・2個・3個のときの本数を表にしよう。ジャンプと同じように、ふえ方からもどって考えよう。");
  }

  /* ---------- 9 計算のくふう ---------- */
  // kind: 型("25"・"99"・"125")。ゲームは4問目(★2)を先に作り、その型を ★1 と ホップ・ステップにわたす
  function kufuu(lv, kind) {
    const G = "計算のくふう";
    if (lv === 1) {
      const v = kind === "25" ? 0 : kind === "99" ? 1 : kind === "125" ? 2 : ri(0, 2);
      // ジャンプの aim: かける数の中に、ステップで使った「キリのいい組」の相手がかくれている(99 は 100 と見る)
      if (v === 0) { const m = ri(6, 24), x = 4 * m, ans = 25 * x;
        return withAim(hint2(build(G, 1, `くふうして計算しましょう。<div class="eq">25×${x}</div>`, ans, spreadW(ans, [ans * 10, ans / 10, ans + 100, ans - 100, ans + 25]), "",
          `${x}＝4×${m}。25×4＝100 を使うと 100×${m}＝<b>${fmt(ans)}</b>。`),
          "25×4 はいくつだったかな。", `25×4＝100 を使えるように、${x} を「4×□」の形にしてみよう。`),
          "組になる数がかくれている", `${x}を、2つの数のかけ算に分けてみよう。ステップと同じ、キリのいい組が作れるかな?`); }
      if (v === 1) { const n = ri(12, 48), ans = 99 * n;
        return withAim(hint2(build(G, 1, `くふうして計算しましょう。<div class="eq">99×${n}</div>`, ans, spreadW(ans, [100 * n, 101 * n, 100 * n - 100, ans - 100, ans + 1]), "",
          `99＝100−1。100×${n}−1×${n}＝${100 * n}−${n}＝<b>${fmt(ans)}</b>。`),
          "99を「100−1」と考えよう。", `100×${n} を計算してから、${n}が1こ分 多すぎる分をひこう。`),
          "99を100と見るかけ算", `ステップと同じように、100で考えよう。99×${n}は、100×${n}とくらべて どれだけ少ないかな?`); }
      const m = ri(2, 9), x = 8 * m, ans = 125 * x;
      return withAim(hint2(build(G, 1, `くふうして計算しましょう。<div class="eq">125×${x}</div>`, ans, spreadW(ans, [ans * 10, ans / 10, ans + 1000, ans - 1000, ans + 125]), "",
        `${x}＝8×${m}。125×8＝1000 を使うと 1000×${m}＝<b>${fmt(ans)}</b>。`),
        "125×8 はいくつだったかな。", `125×8＝1000 を使えるように、${x} を「8×□」の形にしてみよう。`),
        "組になる数がかくれている", `${x}を、2つの数のかけ算に分けてみよう。ステップと同じ、キリのいい組が作れるかな?`);
    }
    if (lv === 2) {   // 同じ数をまとめる(型の数 25・125・99 で)
      const v = kind === "25" ? 0 : kind === "99" ? 1 : kind === "125" ? 2 : ri(0, 2);
      if (v === 1) {
        const a = ri(12, 48), ans = 100 * a;
        return withAim(hint2(build(G, 2, `くふうして計算しましょう。<div class="eq">99×${a}＋${a}</div>`, ans, spreadW(ans, [99 * a, 101 * a, ans - 100, ans + 1, ans + 100, 98 * a]), "",
          `＋${a} は ${a}×1 のこと。99×${a}＋${a} は、${a}が99こと、${a}が1こ。あわせて${a}が100こなので ${a}×100＝<b>${fmt(ans)}</b>。`),
          `＋${a} は「${a}×1」と同じだね。`, `${a}が99こと1こ。あわせて${a}が何こになる?`),
          "たす数も、かけ算と見る", "かけ算を「何が何こ」と読みかえよう。2つの部分に、同じ数が入っていないかな?");
      }
      const [N, U] = v === 0 ? [25, 4] : [125, 8];
      let a, b, S; do { S = U * ri(v === 0 ? 3 : 1, v === 0 ? 9 : 4); a = ri(3, S - 3); b = S - a; } while (a === b || a % U === 0);
      const ans = N * S, m = S / U;
      return withAim(hint2(build(G, 2, `くふうして計算しましょう。<div class="eq">${N}×${a}＋${N}×${b}</div>`, ans,
        spreadW(ans, [ans + N, ans - N, ans + N * U, ans - N * U, 2 * N * S, N * Math.max(a, b)]), "",
        `同じ${N}をまとめる。${N}×${a}＋${N}×${b}＝${N}×(${a}＋${b})＝${N}×${S}。${m > 1 ? `${S}＝${U}×${m} なので ${N}×${U}×${m}＝${N * U}×${m}＝<b>${fmt(ans)}</b>。` : `${N}×${U}＝<b>${fmt(ans)}</b>。`}`),
        `どちらにも「${N}×」がある。まとめられないかな。`, `${N}×(${a}＋${b}) にしてから、${N}×${U}＝${N * U} を使おう。`),
        "同じ数のかけ算が2つある", `かけ算を「何が何こ」と読みかえよう。${N}は全部で何こあるかな? まとめてからキリよくしよう。`);
    }
    if (Math.random() < 0.6) {
      const m = ri(11, 40), k = pick([10, 15, 20]), last = m + k - 1, ans = (m + last) * k / 2;
      return build(G, 3, `次の計算をしましょう。<div class="eq">${m}＋${m + 1}＋${m + 2}＋…＋${last}</div>`, ans,
        [(m + last) * k, ans - m, ans + last + 1, (m + last) * (k - 1) / 2, (m + last + 1) * k / 2], "",
        `${m}から${last}までは ${last}−${m}＋1＝${k}個。(はじめ＋おわり)×こ数÷2＝(${m}＋${last})×${k}÷2＝<b>${fmt(ans)}</b>。`);
    }
    const n = ri(8, 15), ans = n * n;
    return build(G, 3, `次の計算をしましょう。<div class="eq">1＋3＋5＋7＋…＋${2 * n - 1}</div>`, ans,
      [n * (n + 1), (n - 1) * (n - 1), (2 * n - 1) * n, ans + 2 * n - 1, (n + 1) * (n + 1)], "",
      `1から${2 * n - 1}までの奇数は${n}個。(1＋${2 * n - 1})×${n}÷2＝<b>${ans}</b>。(奇数を1から順にたすと「個数×個数」になる!)`);
  }

  /* ---------- 10 逆算 ---------- */
  function gyakusan(lv) {
    const G = "逆算";
    // 解説の図: □にした計算を矢じるしでつないで、とちゅうの数も書く(vals[0] は □)
    const flow = (vals, ops) => `<div class="chain">${vals.map((v, i) => `${i ? `<i><small>${ops[i - 1]}</small>→</i>` : ""}<b${i ? "" : ' class="q"'}>${v}</b>`).join("")}</div>`;
    if (lv === 1) {
      const x = ri(3, 30), a = ri(2, 20), b = ri(2, 9), c = (x + a) * b;
      return build(G, 1, `□にあてはまる数を求めましょう。<div class="eq">(□＋${a})×${b}＝${c}</div>`, x,
        [c / b + a, c - a, c * b - a, (c - a) / b, x + a], "",
        `□＋${a}＝${c}÷${b}＝${c / b}。□＝${c / b}−${a}＝<b>${x}</b>。`);
    }
    if (lv === 2) {
      let x, a, b, c; do { x = ri(4, 30); a = ri(2, 9); b = ri(1, 20); c = ri(2, 9); } while (x * a - b <= 0 || (x * a - b) % c);
      const d = (x * a - b) / c;
      return withAim(hint2(build(G, 2, `□にあてはまる数を求めましょう。<div class="eq">(□×${a}−${b})÷${c}＝${d}</div>`, x,
        spreadW(x, [(d * c - b) / a, (d + b) * c / a, d * c + b, (d * c) / a, x + 1, x - 1]), "",
        `□×${a}−${b}＝${d}×${c}＝${d * c}。□×${a}＝${d * c}＋${b}＝${d * c + b}。□＝${d * c + b}÷${a}＝<b>${x}</b>。${flow(["□", x * a, x * a - b, d], [`×${a}`, `−${b}`, `÷${c}`])}<div class="figcap">もどるときは うしろから。÷${c} は ×${c}、−${b} は ＋${b}、×${a} は ÷${a} でもどす。</div>`),
        `いちばん外がわの「÷${c}」からもどろう。( )の中は いくつになる?`,
        `つぎは「−${b}」をもどす(${b}をたす)。「×${a}」をもどす(${a}でわる)のは、そのあとだよ。`),
        "計算が みっつ かさなっている", "□にした計算を、じゅんに矢じるしの図にかいてみよう。そのあと、さいごの計算からもどろう。");
    }
    let x, a, b, c; do { x = ri(4, 40); a = ri(2, 9); b = ri(1, 30); c = ri(2, 9); } while ((x * a + b) % c);
    const q = (x * a + b) / c, f = ri(5, 60), e = q + f;
    return withAim(hint2(build(G, 3, `□にあてはまる数を求めましょう。<div class="eq">${e}−(□×${a}＋${b})÷${c}＝${f}</div>`, x,
      spreadW(x, [((e + f) * c - b) / a, (q * c - b) / a + 1, (q * c + b) / a, (q - b) / a, x + 1, x - 1]), "",
      `まず (□×${a}＋${b})÷${c}＝${e}−${f}＝${q}。□×${a}＋${b}＝${q}×${c}＝${q * c}。□×${a}＝${q * c}−${b}＝${q * c - b}。□＝${q * c - b}÷${a}＝<b>${x}</b>。${flow(["□", x * a, x * a + b, q], [`×${a}`, `＋${b}`, `÷${c}`])}<div class="figcap">さいごに ${e}から この${q}をひくと${f}。だから、いちばんはじめに出すのは ${e}−${f}。</div>`),
      `(□×${a}＋${b})÷${c} を、1つのかたまり「?」と見よう。${e}−?＝${f} だね。`,
      `${e}−?＝${f} の ? は、${e}−${f} で出す(たすのではないよ)。そのあと、うしろから1つずつもどろう。`),
      "□が「ひく数」の中にある", "式の大きな形を見よう。いちばんさいごにする計算はどれかな? そこから、じゅんにもどろう。");
  }

  /* ---------- 11 図形の数 ---------- */
  // 図形のなかま(図形の数〜ぬり分け)で使う道具(名前の z は図形。ほかのジャンルの道具と ぶつからないように)。
  // zSpread: まちがい選択肢を4つえらぶ。よくあるまちがい(ws)を「答えより小さい」「大きい」に分けて、答えより下に来る数を くじで決める
  // (小さいまちがいばかりだと、答えが いつも「大きさの順で うしろのほう」に来て、形でわかってしまう)。たりない分は 答えに近い数でうめる。
  // 5つ目は numChoices が くじでうめる。答えと まちがいが みな10の倍数(または みな偶数)なら、近い数も そろえる
  function zSpread(ans, ws) {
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
  const zHinted = (q, a, b) => { q.hints = [a, b]; return q; };   // 問題に合わせたヒント2つ(①考えはじめ ②ひねりの所)
  const zPlus = n => Array.from({ length: n }, (_, i) => n - i).join("＋");   // n＋(n−1)＋…＋1
  function zukeiKazu(lv, kind) {
    const G = "図形の数";
    // 解説の表(1列目は見出し。head なら1行目も見出し)
    const tab = (rows, head) => `<table class="ttab">${rows.map((r, i) => `<tr>${r.map((c, j) => !j || (head && !i) ? `<th>${c}</th>` : `<td>${c}</td>`).join("")}</tr>`).join("")}</table>`;
    const upto = n => Array.from({ length: n }, (_, i) => i + 1);
    // ★1: 三角形は kind が "tri" のとき(または型の注文がないとき 4わり)。シュートが長方形(★2)なら、ジャンプも長方形
    if (lv === 1 && (kind === "tri" || (kind !== "rect" && Math.random() < 0.4))) {
      const n = ri(6, 8), ans = C2(n), W = 240, H = 130, p = 10; let b = `<line x1="${p}" y1="${H - p}" x2="${W - p}" y2="${H - p}"/>`;
      for (let i = 0; i < n; i++) b += `<line x1="${W / 2}" y1="${p}" x2="${(p + i * (W - 2 * p) / (n - 1)).toFixed(1)}" y2="${H - p}"/>`;
      return withAim(zHinted(build(G, 1, `下の図のように、1つの点から${n}本の直線を引き、その下に横の直線を1本引きました。<br>この図の中に、三角形は全部でいくつありますか。`,
        ans, zSpread(ans, [n - 1, C2(n - 1), (n - 1) * 2, ans - 1, C2(n + 1), n * (n - 1)]), "こ",
        `いちばん小さい三角形いくつ分かで分けて数える。1つ分:${n - 1}こ、2つ分:${n - 2}こ、…、${n - 1}つ分:1こ。${zPlus(n - 1)}＝<b>${ans}こ</b>。` +
        tab([["小さい三角形いくつ分", ...upto(n - 1)], ["三角形の数", ...upto(n - 1).reverse()]], true),
        SV(W, H, `<g stroke="#1d2b4f" stroke-width="2.2">${b}</g>`, 280)),
        "いちばん小さい三角形は いくつあるかな。となりどうしを2つ・3つ…とあわせた 大きい三角形もあるよ。",
        `小さい三角形1つ分が${n - 1}こ、2つ分が${n - 2}こ…と、大きくなるほど1こずつへる。${n - 1}＋${n - 2}＋…＋1 をたそう。`),
        "多すぎて 1つずつは数えにくい", "線が少ないとき(3本・4本…)で ためして、大きさごとの数を書きならべよう。どんな きまりが あるかな?");
    }
    if (lv === 1) {
      const n = ri(7, 10), ans = n * (n + 1) / 2;
      return withAim(zHinted(build(G, 1, `下の図は、正方形が${n}個、横一列にならんだ図です。<br>この図の中に、長方形(正方形もふくむ)は全部でいくつありますか。`,
        ans, zSpread(ans, [n, ans - n, ans - 1, n * n, n * (n + 1), ans + n + 1]), "こ",
        `正方形いくつ分の大きさかで分けて数える。1こ分:${n}こ、2こ分:${n - 1}こ、…、${n}こ分:1こ。${zPlus(n)}＝<b>${ans}こ</b>。` +
        tab([["正方形いくつ分", ...upto(n)], ["長方形の数", ...upto(n).reverse()]], true), figGrid(1, n)),
        "正方形1こ分の長方形、2こ分の長方形…と、大きさごとに分けて数えよう。1こ分はいくつ?",
        `1こ分が${n}こ、2こ分が${n - 1}こ…と、1こ大きくなるごとに1こずつへる。${n}＋${n - 1}＋…＋1 をたそう。`),
        "多すぎて 1つずつは数えにくい", "正方形が少ないとき(2こ・3こ…)で ためして、大きさごとの数を書きならべよう。どんな きまりが あるかな?");
    }
    if (lv === 2 && (kind === "tri" || (kind !== "rect" && Math.random() < 0.4))) {
      // ★2の三角形: 横の直線を2本にする(ひとひねり)。三角形は「上の点＋同じ横の直線の上の2点」でできる。2本の横の直線の間は四角形
      const n = ri(4, 6), one = C2(n), ans = 2 * one, W = 240, H = 180, p = 10, y1 = Math.round(p + (H - 2 * p) / 2), k = (y1 - p) / (H - 2 * p);
      let b = `<line x1="${p}" y1="${H - p}" x2="${W - p}" y2="${H - p}"/><line x1="${(W / 2 + (p - W / 2) * k).toFixed(1)}" y1="${y1}" x2="${(W / 2 + (W / 2 - p) * k).toFixed(1)}" y2="${y1}"/>`;
      for (let i = 0; i < n; i++) b += `<line x1="${W / 2}" y1="${p}" x2="${(p + i * (W - 2 * p) / (n - 1)).toFixed(1)}" y2="${H - p}"/>`;
      // 解説の図: 上の線を使う三角形・下の線を使う三角形・2本の線の間の四角形(どれも 小さい三角形2つ分のところを例に)
      const Lx = i => p + i * (W - 2 * p) / (n - 1), Ux = i => W / 2 + (Lx(i) - W / 2) * k;
      const pan = (ox, pts, col, cap) => `<g transform="translate(${ox},0)"><polygon points="${pts.map(([x, y]) => x.toFixed(1) + "," + y).join(" ")}" fill="${col}"/><g stroke="#1d2b4f" stroke-width="2.2">${b}</g><text x="${W / 2}" y="${H + 30}" font-size="28" font-weight="800" text-anchor="middle" fill="#1d2b4f">${cap}</text></g>`;
      const exFig = SV(3 * W + 40, H + 40, pan(0, [[W / 2, p], [Ux(0), y1], [Ux(2), y1]], "#bfe0ff", "上の線で") + pan(W + 20, [[W / 2, p], [Lx(0), H - p], [Lx(2), H - p]], "#ffd9a8", "下の線で") +
        pan(2 * W + 40, [[Ux(0), y1], [Ux(2), y1], [Lx(2), H - p], [Lx(0), H - p]], "#d5d9e4", "あいだは四角形"), 460);
      const q = zHinted(build(G, 2, `下の図のように、1つの点から${n}本の直線を引き、それを横切る直線を2本引きました。<br>この図の中に、三角形は全部でいくつありますか。`,
        ans, zSpread(ans, [one, 2 * (n - 1), 3 * one, one + n - 1, ans + 1]), "こ",
        `三角形は、上の点と、同じ横の直線の上の2つの点でできる。上の横の直線を使う三角形は、小さい三角形いくつ分かで数えて ${zPlus(n - 1)}＝${one}こ。下の横の直線を使う三角形も 同じ${one}こ。2本の横の直線の間にできる形は 四角形なので数えない。${one}×2＝<b>${ans}こ</b>。<div>${exFig}</div>`,
        SV(W, H, `<g stroke="#1d2b4f" stroke-width="2.2">${b}</g>`, 280)),
        "まず、上の横の直線だけを使う三角形を数えよう。横の直線が1本のときと同じ数え方だよ。",
        "下の横の直線を使う三角形も、同じ数だけある。2本の横の直線の間にできる形は、三角形かな?");
      q.kind = "tri";
      return withAim(q, "横の直線が2本ある", "横の直線を1本ずつ 指でかくして見てみよう。三角形を、どちらの線を使うかで 分けて数えられないかな?");
    }
    if (lv === 2) {   // マス目の長方形: 横のはばの決め方(横一列のときと同じ)×たての決め方
      const [r, c] = pick([[2, 3], [2, 4], [3, 3], [2, 5]]), X = C2(c + 1), Y = C2(r + 1), ans = X * Y;
      let sq = 0; for (let k = 1; k <= Math.min(r, c); k++) sq += (r - k + 1) * (c - k + 1);
      const m = Math.max(r, c), way = (lab, t) => [lab, ...upto(m).map(w => w <= t ? t - w + 1 : ""), C2(t + 1)];   // はば(高さ)wマスの おき方は t−w+1 通り
      return withAim(zHinted(build(G, 2, `下の図のように、たて${r}マス・横${c}マスの正方形のマス目があります。<br>この図の中に、長方形(正方形もふくむ)は全部でいくつありますか。`,
        ans, zSpread(ans, [X * r, X + Y, r * c, ans - 1, ans + sq, ans + c]), "こ",
        `横のはばの決め方は、横一列に${c}こならんだときと同じで ${zPlus(c)}＝${X}通り。たての決め方は ${zPlus(r)}＝${Y}通り。横のはば1つごとに、たての決め方が${Y}通りずつあるので ${X}×${Y}＝<b>${ans}こ</b>。` +
        tab([["マスいくつ分", ...upto(m), "合計"], way("横のはばの決め方", c), way("たての高さの決め方", r)], true), figGrid(r, c)),
        "まず、横1だんだけで 長方形がいくつできるか数えよう(横一列の正方形と同じ考え方)。",
        "横のはばの決め方1つ1つに、たての決め方が 同じ数ずつある。横の決め方の数と、たての決め方の数を、べつべつに数えてみよう。"),
        "たてにも横にも マスがある", "長方形は「横のはば」と「たての高さ」を決めるとできるよ。ジャンプの横一列の数え方を、横とたての両方に使ってみよう。");
    }
    const [r, c] = pick([[3, 3], [3, 4], [4, 4], [3, 5], [4, 5], [3, 6], [5, 5], [4, 6], [5, 6], [2, 7]]); let ans = 0; const parts = [];
    for (let k = 1; k <= Math.min(r, c); k++) { const v = (r - k + 1) * (c - k + 1); ans += v; parts.push(`${k}×${k}:${v}こ`); }
    return zHinted(build(G, 3, `下の図のように、たて${r}マス・横${c}マスの正方形のマス目があります。<br>この図の中に、<b>正方形</b>は全部でいくつありますか。`,
      ans, zSpread(ans, [r * c, ans - (r - Math.min(r, c) + 1) * (c - Math.min(r, c) + 1), r * c + (r - 1) * (c - 1), C2(r + 1) * C2(c + 1), ans + r * c]), "こ",
      `大きさごとに数える。${parts.join("、")}。合わせて <b>${ans}こ</b>。`, figGrid(r, c)),
      "1×1の正方形のほかに、2×2、3×3…の 大きい正方形もあるよ。",
      "大きさごとに、横にいくつ・たてにいくつ ならべられるかを数えて、かけ算しよう。");
  }

  /* ---------- 12 まわりの長さ ---------- */
  function mawari(lv) {
    const G = "まわりの長さ";
    if (lv === 1) {
      const a = ri(2, 9), n = ri(3, 8), ans = 2 * (a * n + a);
      return zHinted(build(G, 1, `1辺${a}cmの正方形を${n}まい、横一列にすきまなくならべて長方形を作りました。<br>この長方形のまわりの長さは何cmですか。`,
        ans, zSpread(ans, [4 * a * n, 2 * a * n, a * n + a, 2 * a * n + a, ans - 2 * a]), "cm",
        `横は ${a}×${n}＝${a * n}cm、たては${a}cm。(${a * n}＋${a})×2＝<b>${ans}cm</b>。(${a}×4×${n}にすると、くっついた辺まで数えてしまう)`),
        "できた長方形の 横の長さと たての長さを、先に考えよう。", "くっついたところの辺は、まわりに入らない。まわりは 横・たて・横・たて。");
    }
    // 解説の図の矢じるし(赤)
    const arw = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), hd = t => [x2 - 7 * Math.cos(a + t), y2 - 7 * Math.sin(a + t)].map(v => v.toFixed(1)).join(",");
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#c0392b" stroke-width="2"/><polygon points="${x2},${y2} ${hd(0.45)} ${hd(-0.45)}" fill="#c0392b"/>`; };
    if (lv === 2) {   // 階だん: でこぼこの辺を外へうつすと 長方形
      const k = ri(3, 6), w = ri(2, 5), h = ri(2, 5), ans = 2 * (k * w + k * h);
      // 解説の図: 横の辺は上へ、たての辺は左へうつすと、点線の大きな長方形のまわりになる
      const s = 26, p = 26, P = [[0, k * s]]; for (let i = 0; i < k; i++) { P.push([i * s, (k - i - 1) * s]); P.push([(i + 1) * s, (k - i - 1) * s]); } P.push([k * s, k * s]);
      let g = `<path d="${P.map((q, i) => (i ? "L" : "M") + (q[0] + p) + " " + (q[1] + p)).join(" ")} Z" fill="#e7f0ff" stroke="#1d2b4f" stroke-width="2.5"/>` +
        `<path d="M${p} ${p + (k - 1) * s} V${p} H${p + (k - 1) * s}" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>`;
      for (let i = 0; i < k - 1; i++) g += arw(p + (i + 0.5) * s, p + (k - i - 1) * s - 3, p + (i + 0.5) * s, p + 4);
      for (let i = 1; i < k; i++) g += arw(p + i * s - 3, p + (k - i - 0.5) * s, p + 4, p + (k - i - 0.5) * s);
      g += `<text x="${p + k * s / 2}" y="${p - 8}" font-size="14" font-weight="800" text-anchor="middle" fill="#c0392b">横${k * w}cm</text><text x="${p - 6}" y="${p + k * s / 2}" font-size="14" font-weight="800" text-anchor="middle" fill="#c0392b" transform="rotate(-90 ${p - 6} ${p + k * s / 2})">たて${k * h}cm</text>`;
      const exFig = SV(k * s + p + 10, k * s + p + 10, g, 230) + `<div class="figcap">横の辺は上へ、たての辺は左へうつす</div>`;
      return withAim(zHinted(build(G, 2, `下の図のような階だんの形の図形があります。1だんの横の長さは${w}cm、高さは${h}cmで、${k}だんあります。<br>この図形のまわりの長さは何cmですか。`,
        ans, zSpread(ans, [k * (w + h), 2 * k * (w + h) + 2 * w, 2 * k * w + k * h, k * w + 2 * k * h, 4 * k * (w + h)]), "cm",
        `でこぼこの辺を外側へうつすと、横${k * w}cm・たて${k * h}cmの長方形のまわりと同じ長さ。(${k * w}＋${k * h})×2＝<b>${ans}cm</b>。<div>${exFig}</div>`, figStairs(k)),
        "でこぼこの辺を、外がわへうつしてみよう。どんな形になるかな。",
        "横の辺はぜんぶ上へ、たての辺はぜんぶ左へうつすと、大きな長方形のまわりと同じになる。その長方形の横とたては何cm?"),
        "でこぼこが いくつもある", "ステップと同じように、横の辺と たての辺に分けて考えよう。上がわの横の辺を ぜんぶ合わせると 何cmかな?");
    }
    // まん中のへこみ: 横の辺はへらないが、へこみの左右のたての辺がふえる(ひとひねり)
    const A = ri(10, 16), B = ri(6, 12), u = ri(2, A - 6), v = ri(2, B - 3), ans = 2 * (A + B) + 2 * v;
    // 解説の図: 青の2本(切り取った上の辺・へこみの底)は同じ長さ。赤の2本(へこみの左右)がふえる
    const sc = Math.min(16, 220 / A), p = 12, t = 22, W = A * sc, H = B * sc, x0 = p + (A - u) / 2 * sc, x1 = x0 + u * sc, y0 = t, yv = t + v * sc;
    const exFig = SV(W + 2 * p, H + t + p, `<path d="M${p} ${y0} H${x0} V${yv} H${x1} V${y0} H${p + W} V${y0 + H} H${p} Z" fill="#e7f0ff" stroke="#1d2b4f" stroke-width="2.5"/>` +
      `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" stroke="#2b6cff" stroke-width="3" stroke-dasharray="5 4"/><line x1="${x0}" y1="${yv}" x2="${x1}" y2="${yv}" stroke="#2b6cff" stroke-width="5"/>` +
      `<line x1="${x0}" y1="${y0}" x2="${x0}" y2="${yv}" stroke="#c0392b" stroke-width="5"/><line x1="${x1}" y1="${y0}" x2="${x1}" y2="${yv}" stroke="#c0392b" stroke-width="5"/>` +
      `<text x="${(x0 + x1) / 2}" y="${y0 - 6}" font-size="13" font-weight="800" text-anchor="middle" fill="#2b6cff">${u}cm</text><text x="${(x0 + x1) / 2}" y="${yv + 16}" font-size="13" font-weight="800" text-anchor="middle" fill="#2b6cff">${u}cm</text>` +
      `<text x="${x1 + 5}" y="${(y0 + yv) / 2 + 5}" font-size="13" font-weight="800" fill="#c0392b">${v}cm</text>`, 260) + `<div class="figcap">青い2本は同じ長さ。赤い2本がふえる</div>`;
    return withAim(zHinted(build(G, 3, `たて${B}cm・横${A}cmの長方形から、図のように上の辺のまん中を、横${u}cm・たて${v}cmの長方形の形に切り取りました。<br>のこった図形のまわりの長さは何cmですか。`,
      ans, zSpread(ans, [2 * (A + B), 2 * (A + B) - 2 * u, 2 * (A + B) + 2 * u, 2 * (A + B) + 2 * u + 2 * v, 2 * (A + B) + v, 2 * (A + B) + 4 * v]), "cm",
      `切り取った横${u}cmの部分は、へこみの底に同じ長さがあるので変わらない。ふえるのは、へこみの左右のたて${v}cm×2本。(${A}＋${B})×2＋${v}×2＝<b>${ans}cm</b>。<div>${exFig}</div>`, figNotch(A, B, u, v)),
      "切り取る前の長方形のまわりとくらべよう。切り取って、どこがへって、どこがふえたかな。",
      "へこみの底の横の辺は、切り取った上の辺と同じ長さ。ふえるのは、へこみの左右の たての辺だよ。"),
      "へこみが まん中にある", "ジャンプと同じように、横の辺と たての辺に分けて くらべよう。うまく合わない辺は ないかな?");
  }

  /* ---------- 13 場合の数 ---------- */
  function baai(lv, kind) {
    const G = "場合の数", H = (q, a, b) => { q.hints = [a, b]; return q; };
    // まちがい選択肢は「よくあるまちがい」から1〜2こを くじでえらぶ(のこりは numChoices が 答えの上と下に ちらす)
    // (いつも2こだと、答えより大きいまちがいが かならず入り、答えが「いちばん大きい数」に ならなくなる)
    const two = a => shuffle(a).slice(0, ri(1, 2));
    // 解説の表: 1行に1つ、決めるところ(位・役)と「何から えらべるか」「何通りか」。.ttab は折り返さないので、まん中の列だけ折り返す(スマホではみ出さないように)
    const slotTab = (what, rows) => `<table class="ttab"><tr><th></th><th>${what}</th><th>何通り</th></tr>${rows.map(r => `<tr><th>${r[0]}</th><td style="white-space:normal">${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</table>`;
    if (lv === 1) {
      // 型(kind)は ホップ・ステップと同じにする。カードは ステップ(4〜5まい)より多い 6〜8まいで、図なし
      const v = kind === "card" ? 0 : kind === "iin" ? 1 : kind === "toban" ? 2 : ri(0, 2), n = v === 0 ? ri(6, 8) : ri(5, 12);
      if (v === 0) return withAim(H(build(G, 1, `${Array.from({ length: n }, (_, i) => i + 1).join("、")} の${n}まいのカードがあります。このうち2まいをならべて、2けたの数を作ります。<br>2けたの数は、全部で何通りできますか。`,
        n * (n - 1), two([n * n, n * (n - 1) / 2, n + (n - 1)]), "通り",
        `十の位は${n}通り。そのどれにも、一の位は 十の位で使ったカード以外の${n - 1}通りずつ。${n}×${n - 1}＝<b>${n * (n - 1)}通り</b>。${slotTab("おけるカード", [["十の位", `${n}まい`, `${n}通り`], ["一の位", `のこりの${n - 1}まい`, `${n - 1}通りずつ`]])}`),
        "十の位に入るカードは何通り? そのどれにも、一の位は何通りずつあるかな。", "十の位で使ったカードは、一の位には使えない。だから一の位は1まい少なくなるよ。"),
        "図がなく、カードが多い", "全部書き出すと たいへん。十の位を1まい決めたときの えだの数を考えて、同じ形がいくつあるか考えよう。");
      if (v === 1) return withAim(H(build(G, 1, `${n}人の中から、学級委員長と副委員長を1人ずつえらびます。<br>えらび方は全部で何通りありますか。`,
        n * (n - 1), two([n * n, n * (n - 1) / 2, n + (n - 1)]), "通り",
        `委員長は${n}通り。そのどれにも、副委員長は のこりの${n - 1}通りずつ。${n}×${n - 1}＝<b>${n * (n - 1)}通り</b>。(役がちがうので、AとBの入れかえは別のえらび方)${slotTab("えらべる人", [["委員長", `${n}人`, `${n}通り`], ["副委員長", `のこりの${n - 1}人`, `${n - 1}通りずつ`]])}`),
        "委員長は何通り? そのどれにも、副委員長は何通りずつあるかな。", "委員長になった人は、副委員長にはなれない。だから副委員長は1人少ない人の中からえらぶよ。"),
        "図がなく、人数が多い", "全部書き出すと たいへん。委員長を1人決めたときの えだの数を考えて、同じ形がいくつあるか考えよう。");
      return withAim(H(build(G, 1, `${n}人の中から、そうじ当番を2人えらびます。<br>えらび方は全部で何通りありますか。`,
        n * (n - 1) / 2, two([n * (n - 1), n * n, n - 1]), "通り",
        `ならべ方なら ${n}×${n - 1}＝${n * (n - 1)}通り。でも当番2人は「AとB」と「BとA」が同じ組なので、2回ずつ数えている。${n * (n - 1)}÷2＝<b>${n * (n - 1) / 2}通り</b>。` +
          `<table class="ttab"><tr><th>ならべ方(順番つき)</th><th>当番の組</th></tr>${[["A", "B"], ["A", "C"], ["B", "C"]].map(([x, y]) => `<tr><td>${x}と${y}、${y}と${x}</td><td>${x}と${y} の1組</td></tr>`).join("")}<tr><td>…</td><td>…</td></tr></table>`),
        "まず、1人目と2人目をならべるつもりで数えると何通り?", "当番は「AとB」と「BとA」が同じ組。ならべ方では1つの組を2回数えているよ。"),
        "図がなく、人数が多い", "順番をつけて数えるほうが かんたん。順番つきで数えてから、同じ組の重なりを あとで考えよう。");
    }
    if (lv === 2) {
      // 型(kind)が 委員長・当番なら、その考え方に ひとひねりした問題。型の注文がないとき(4問目を先に作るとき)は カード4わり・委員長3わり・当番3わり
      const t = kind === "card" ? 0 : kind === "iin" ? 1 : kind === "toban" ? 2 : (r => r < 0.4 ? 0 : r < 0.7 ? 1 : 2)(Math.random());
      // 委員長・当番の まちがい選択肢: いちばん大事なまちがい(key)は いつも入れ、ほかから 0〜1こを くじで足す(のこりは numChoices が ちらす)
      const tw = (key, others) => [key, ...shuffle(others).slice(0, ri(0, 1))];
      if (t === 1 && Math.random() < 0.5) {   // 役が3つ: 1つ決まるごとに、えらべる人が1人へる
        const n = ri(4, 6), P = "ABCDEF".slice(0, n).split("").join("・"), ans = n * (n - 1) * (n - 2);
        return withAim(H(build(G, 2, `${P}の${n}人の中から、委員長・副委員長・書記を1人ずつえらびます。<br>えらび方は全部で何通りありますか。`,
          ans, tw(n * (n - 1), [n * (n - 1) * (n - 2) / 6, n * n * n, 3 * n]), "通り",
          `委員長は${n}通り。そのどれにも、副委員長は のこりの${n - 1}通り、書記は さらに のこりの${n - 2}通りずつ。${n}×${n - 1}×${n - 2}＝<b>${ans}通り</b>。(役がちがうので、同じ3人でも 役を入れかえたら べつのえらび方)` +
            slotTab("えらべる人", [["委員長", `${n}人`, `${n}通り`], ["副委員長", `のこりの${n - 1}人`, `${n - 1}通りずつ`], ["書記", `のこりの${n - 2}人`, `${n - 2}通りずつ`]])),
          "委員長・副委員長・書記の順に、それぞれ 何人の中から えらべるかを考えよう。",
          "役が1つ決まるごとに、えらべる人は1人へるよ。委員長と副委員長だけのときと同じように、かけ算で考えよう。"),
          "役が3つある", "えだ分かれの図が もう1だん のびると考えよう。役が1つ決まるたびに、えらべる人は どうかわる?");
      }
      if (t === 1) {   // 決まりつき: Aさんは委員長にならない(副委員長には なれる)
        const n = ri(4, 7), P = "ABCDEFG".slice(0, n).split("").join("・"), ans = (n - 1) * (n - 1);
        return withAim(H(build(G, 2, `${P}の${n}人の中から、委員長と副委員長を1人ずつえらびます。ただし、Aさんは委員長にはなりません(副委員長になるのは かまいません)。<br>えらび方は全部で何通りありますか。`,
          ans, tw((n - 1) * (n - 2), [n * (n - 1), n * (n - 1) - 1, n * (n - 1) / 2]), "通り",
          `委員長になれるのは、Aさんいがいの${n - 1}人で${n - 1}通り。副委員長は、委員長になった人いがいの${n - 1}人(Aさんもふくむ)から えらぶので${n - 1}通りずつ。${n - 1}×${n - 1}＝<b>${ans}通り</b>。` +
            slotTab("えらべる人", [["委員長", `Aさんいがいの${n - 1}人`, `${n - 1}通り`], ["副委員長", `委員長いがいの${n - 1}人(Aさんもなれる)`, `${n - 1}通りずつ`]]) +
            `(べつの考え: 決まりがなければ ${n}×${n - 1}＝${n * (n - 1)}通り。そのうち Aさんが委員長になるのは${n - 1}通りなので、${n * (n - 1)}−${n - 1}＝${ans}通り)`),
          "先に、Aさんが なれない 委員長から決めよう。委員長は何通り?",
          "副委員長は、委員長になった人いがいなら だれでもよい。Aさんも 副委員長には なれるよ。"),
          "「ただし」の決まりがある", "決まりのある役から先に決めよう。Aさんが なれる役と なれない役を、問題文でよくたしかめよう。");
      }
      if (t === 2 && Math.random() < 0.6) {   // 当番にならない2人を考える(5人から3人 → えらばない2人のえらび方)
        const n = ri(5, 7), k = n - 2, P = "ABCDEFG".slice(0, n).split("").join("・"), ans = n * (n - 1) / 2;
        const nm = "ABCDEFG".slice(0, n).split(""), rest = (x, y) => nm.filter(z => z !== x && z !== y).join("・");
        return withAim(H(build(G, 2, `${P}の${n}人の中から、そうじ当番を${k}人えらびます。<br>えらび方は全部で何通りありますか。`,
          ans, tw(n * (n - 1), [n, k, n * k]), "通り",
          `当番に えらばれない人は ${n}−${k}＝2人。えらばれない2人を決めれば、のこりの${k}人が当番に決まる。だから、えらび方の数は「えらばれない2人のえらび方」と同じ。2人のえらび方は ${n}×${n - 1}÷2＝<b>${ans}通り</b>。` +
            `<table class="ttab"><tr><th>えらばれない2人</th><th>当番になる${k}人</th></tr>${[["A", "B"], ["A", "C"], ["A", "D"]].map(([x, y]) => `<tr><td>${x}と${y}</td><td>${rest(x, y)}</td></tr>`).join("")}<tr><td>…</td><td>…</td></tr></table>`),
          `当番になる${k}人より、当番に ならない人のほうが少ないね。ならない人は何人?`,
          "当番にならない2人を決めれば、当番の人も決まる。2人のえらび方は、どう数えたかな。"),
          "えらぶ人数が多い", "「当番になる人」を決めると、「当番にならない人」も決まるね。どちらを考えるほうが かんたんかな?");
      }
      if (t === 2) {   // 決まりつき: AさんとBさんは いっしょに当番にならない
        const n = ri(5, 8), P = "ABCDEFGH".slice(0, n).split("").join("・"), C = n * (n - 1) / 2, ans = C - 1;
        // 解説の図: 2人の組を全部 線でむすび、「AとB」の線だけ ×にする
        const figX = (() => {
          const c = 80, R = 58, pt = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 - Math.PI / n + 2 * Math.PI * i / n; return [c + R * Math.cos(a), c + R * Math.sin(a)].map(v => +v.toFixed(1)); });
          let g = "";
          for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) g += i === 0 && j === 1
            ? `<line x1="${pt[i][0]}" y1="${pt[i][1]}" x2="${pt[j][0]}" y2="${pt[j][1]}" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4"/>`
            : `<line x1="${pt[i][0]}" y1="${pt[i][1]}" x2="${pt[j][0]}" y2="${pt[j][1]}" stroke="#8a94b0" stroke-width="1.6"/>`;
          g += `<text x="${((pt[0][0] + pt[1][0]) / 2).toFixed(1)}" y="${((pt[0][1] + pt[1][1]) / 2).toFixed(1)}" font-size="20" font-weight="900" text-anchor="middle" dominant-baseline="central" fill="#c0392b">×</text>`;
          g += pt.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="14" fill="#cfe0ff" stroke="#1d2b4f" stroke-width="2"/><text x="${x}" y="${y}" font-size="15" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="#1d2b4f">${"ABCDEFGH"[i]}</text>`).join("");
          return SV(160, 160, g, 170);
        })();
        return withAim(H(build(G, 2, `${P}の${n}人の中から、そうじ当番を2人えらびます。ただし、AさんとBさんの2人が いっしょに当番になることは ありません。<br>えらび方は全部で何通りありますか。`,
          ans, tw(C, [C - 2, n * (n - 1) - 1, (n - 2) * (n - 3) / 2]), "通り",
          `決まりがなければ、2人のえらび方は ${n}×${n - 1}÷2＝${C}通り(図の線の数)。そのうち「AさんとBさん」の組は1通りだけなので、${C}−1＝<b>${ans}通り</b>。(Aさんも Bさんも、ほかの人となら 当番になれる)<div style="text-align:center">${figX}</div>`),
          "まず、決まりがないときの 2人のえらび方を数えよう。",
          "「AさんとBさん」の組は何通りある? その組だけを のぞこう。Aさんが当番にならないわけでは ないよ。"),
          "いっしょになれない2人がいる", "決まりを守る組だけを数えるより、全部の組から だめな組をのぞくほうが かんたん。だめな組はどれかな?");
      }
      const m = ri(3, 6), cards = Array.from({ length: m + 1 }, (_, i) => i).join("、");
      const hints = top => [`いちばん上の位(${top})に入るカードは何通り? 0のカードは、そこにはおけないよ。`,
        "上の位で使ったカードは、もう使えない。でも0は、下の位なら使える。上の位から順に「何通り」を書いて、かけ算しよう。"];
      const aim0 = ["0のカードがある", "0のカードは、どこにでもおけるかな? おけるカードが少ない場所から先に決めて、位ごとに何通りかを考えよう。"];
      if (Math.random() < 0.5) { const ans = m * m * (m - 1);
        return withAim(H(build(G, 2, `${cards} の${m + 1}まいのカードから3まいをならべて、3けたの数を作ります。<br>3けたの数は、全部で何通りできますか。`,
          ans, two([(m + 1) * m * (m - 1), m * (m - 1) * (m - 2), m * m * m]), "通り",
          `百の位に0はおけないので${m}通り。十の位は 0をふくむのこり${m}通り、一の位はのこり${m - 1}通り。${m}×${m}×${m - 1}＝<b>${ans}通り</b>。` +
            slotTab("おけるカード", [["百の位", `0いがいの${m}まい`, `${m}通り`], ["十の位", `のこりの${m}まい(0もおける)`, `${m}通りずつ`], ["一の位", `のこりの${m - 1}まい`, `${m - 1}通りずつ`]])), ...hints("百の位")), ...aim0); }
      const ans = m * m;
      return withAim(H(build(G, 2, `${cards} の${m + 1}まいのカードから2まいをならべて、2けたの数を作ります。<br>2けたの数は、全部で何通りできますか。`,
        ans, two([(m + 1) * m, m * (m - 1), (m + 1) * (m + 1)]), "通り",
        `十の位に0はおけないので${m}通り。一の位は 0をふくむのこり${m}通り。${m}×${m}＝<b>${ans}通り</b>。` +
          slotTab("おけるカード", [["十の位", `0いがいの${m}まい`, `${m}通り`], ["一の位", `のこりの${m}まい(0もおける)`, `${m}通りずつ`]])), ...hints("十の位")), ...aim0);
    }
    if (Math.random() < 0.5) {
      const n = ri(5, 9), f = [0, 1, 2]; for (let i = 3; i <= n + 1; i++) f[i] = f[i - 1] + f[i - 2];
      return build(G, 3, `${n}だんの階だんを、1回に1だんか2だんずつ上ります。<br>上り方は全部で何通りありますか。`,
        f[n], [f[n - 1], f[n + 1], 2 ** (n - 1), 2 * n, f[n] - 1], "通り",
        `□だん目へは「1つ下のだん」か「2つ下のだん」から来る。だから通り数は前の2つをたしていく:${f.slice(1, n + 1).join("→")}。<b>${f[n]}通り</b>。`);
    }
    let x, y, z, set; do {
      x = ri(1, 2); y = ri(1, 3); z = ri(1, 4); set = new Set();
      for (let i = 0; i <= x; i++) for (let j = 0; j <= y; j++) for (let k = 0; k <= z; k++) if (i + j + k) set.add(100 * i + 50 * j + 10 * k);
    } while (set.size === (x + 1) * (y + 1) * (z + 1) - 1);
    const ans = set.size, naive = (x + 1) * (y + 1) * (z + 1) - 1;
    return build(G, 3, `100円玉が${x}まい、50円玉が${y}まい、10円玉が${z}まいあります。これらを使って、おつりが出ないように<b>ちょうど</b>しはらえる金額は何通りありますか(0円はのぞきます)。`,
      ans, [naive, naive + 1, x * y * z, ans + 1, ans - 1], "通り",
      `まい数の組み合わせは (${x}＋1)×(${y}＋1)×(${z}＋1)−1＝${naive}通りあるが、${y >= 2 ? "50円玉2まい＝100円玉1まい" : "50円玉1まいと100円玉の組み合わせ"}など<b>同じ金額になるもの</b>があるので、金額でちがうものだけ数えると <b>${ans}通り</b>。`);
  }

  /* ---------- 14 時間と時こく ---------- */
  const hm = (t) => `${Math.floor(t / 60)}時${t % 60 === 0 ? "ちょうど" : (t % 60) + "分"}`;
  function jikan(lv) {
    const G = "時間と時こく";
    if (lv === 1) {
      const h1 = ri(7, 10), m1 = 5 * ri(1, 11), D = 5 * ri(14, 40), t2 = h1 * 60 + m1 + D, h2 = Math.floor(t2 / 60), m2 = t2 % 60;
      return build(G, 1, `${h1}時${m1}分から${h2}時${m2 === 0 ? "ちょうど" : m2 + "分"}までは何分間ですか。`,
        D, [D + 60, D - 60, (h2 - h1) * 100 + m2 - m1, D + 10, D - 10, (h2 - h1) * 60 + Math.abs(m2 - m1)], "分間",
        `${h1}時${m1}分 → ${h1 + 1}時ちょうど は ${60 - m1}分。${h1 + 1}時 → ${h2}時${m2 === 0 ? "" : m2 + "分"} は ${t2 - (h1 + 1) * 60}分。合わせて <b>${D}分間</b>。`);
    }
    if (lv === 2) {   // 始まりは 8時か9時(終わりが 12時をこえないように。3年の教科書は「午前・午後」の書き方なので 13時・14時は使わない)
      let a, n, b, h, st, end; do { a = 5 * ri(2, 5); n = ri(3, 6); b = ri(3, 10); h = pick([8, 9]); st = h * 60; end = st + a * n + b * (n - 1); } while (end > 12 * 60);
      const tot = end - st, w = spreadS(end, [st + a * n + b * n, st + a * n + b * (n - 2), st + a * n, end + 60, end - 60], 5, hm, tot >= 60 ? [`${h}時${tot}分`] : []);
      // 解説の図: 練習(青)と休けい(オレンジ)を、時間の長さに合わせて じゅんにならべた帯
      const band = (() => {
        const W = 320, x0 = 14, sc = W / tot; let x = x0, g = "";
        for (let i = 0; i < n; i++) {
          g += `<rect x="${x.toFixed(1)}" y="20" width="${(a * sc).toFixed(1)}" height="30" fill="#cfe0ff" stroke="#1d2b4f" stroke-width="2"/><text x="${(x + a * sc / 2).toFixed(1)}" y="35" font-size="13" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="#1d2b4f">${i + 1}</text>`;
          x += a * sc;
          if (i < n - 1) { g += `<rect x="${x.toFixed(1)}" y="20" width="${(b * sc).toFixed(1)}" height="30" fill="#ffd9a0" stroke="#1d2b4f" stroke-width="2"/>`; x += b * sc; }
        }
        g += `<text x="${x0}" y="68" font-size="13" font-weight="800" text-anchor="middle" fill="#1d2b4f">${h}時</text><text x="${(x0 + W).toFixed(1)}" y="68" font-size="13" font-weight="800" text-anchor="middle" fill="#c0392b">${hm(end)}</text>`;
        g += `<text x="${x0 + W / 2}" y="12" font-size="12" font-weight="800" text-anchor="middle" fill="#5a6380">青＝練習(${a}分)・オレンジ＝休けい(${b}分)</text>`;
        return SV(W + 2 * x0 + 20, 76, g, 380);
      })();
      return withAim(hint2(buildStr(G, 2, `1回${a}分の練習を${n}回します。練習と練習の間には${b}分ずつ休けいします。<br>${h}時ちょうどに始めると、終わるのは何時何分ですか。`,
        hm(end), w,
        `練習は ${a}×${n}＝${a * n}分。休けいは練習の回数より1回少ない${n - 1}回で ${b}×${n - 1}＝${b * (n - 1)}分。${band}合計 ${a * n}＋${b * (n - 1)}＝${tot}分${tot >= 60 ? `＝${Math.floor(tot / 60)}時間${tot % 60 ? tot % 60 + "分" : ""}` : ""}。${h}時ちょうどの${tot}分後なので <b>${hm(end)}</b>。`),
        "練習の時間と、休けいの時間に分けて計算しよう。",
        `休けいは、練習と練習の「間」だけ。練習が${n}回なら、休けいは何回?`),
        "練習と練習の「間」の休けい", "練習と休けいを、じゅんに図にかいてみよう。さいごの練習のあとにも、休けいはあるかな?");
    }
    let A, B, D, T; do { B = ri(40, 150); D = ri(10, 60); A = B + D; T = A + B; } while (T % 60 === 0);
    return build(G, 3, `AさんとBさんが1週間に読書をした時間を合わせると${Math.floor(T / 60)}時間${T % 60}分でした。AさんはBさんより${D}分長く読書をしました。<br>Aさんは何分読書をしましたか。`,
      A, [B, T + D, Math.floor(T / 2), A + 60, (Math.floor(T / 60) * 100 + T % 60 + D) / 2], "分",
      `${Math.floor(T / 60)}時間${T % 60}分＝${T}分(1時間＝60分)。(合計＋差)÷2＝(${T}＋${D})÷2＝<b>${A}分</b>。`);
  }

  /* ---------- 15 魔方陣 ---------- */
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  function mahoujin(lv) {
    const G = "魔方陣";
    let base = [2, 7, 6, 9, 5, 1, 4, 3, 8];
    const rot = b => [b[6], b[3], b[0], b[7], b[4], b[1], b[8], b[5], b[2]], flip = b => [b[2], b[1], b[0], b[5], b[4], b[3], b[8], b[7], b[6]];
    for (let i = ri(0, 3); i > 0; i--) base = rot(base); if (Math.random() < 0.5) base = flip(base);
    const a = lv === 1 ? ri(1, 5) : ri(2, 12), d = lv === 1 ? 1 : ri(2, 4);
    const sq = base.map(v => a + (v - 1) * d), S = sq[0] + sq[1] + sq[2];
    const nBlank = lv === 1 ? 3 : lv === 2 ? 4 : 5;
    const LN = ["いちばん上の横の列", "まん中の横の列", "いちばん下の横の列", "左のたての列", "まん中のたての列", "右のたての列", "ななめの列(左上から右下)", "ななめの列(右上から左下)"];
    for (let tries = 0; tries < 500; tries++) {
      const blanks = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, nBlank), q = blanks[0];
      const known = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => !blanks.includes(i)));
      const fullK = LINES.findIndex(L => L.every(i => known.has(i)));
      if (lv > 1 && fullK < 0) continue;
      // 「?」がうまるまでの回数を数える。1回 = その時点で「1つだけ空いている列」を ぜんぶ いっしょにうめる
      // (関係ないマスを先にうめた手は数えない。how[i] = [列の番号, 使う2マス])
      let rounds = 0; const k = new Set(known), how = {};
      while (!k.has(q)) {
        const add = [];
        LINES.forEach((L, li) => { const u = L.filter(i => !k.has(i)); if (u.length === 1 && !add.includes(u[0])) { add.push(u[0]); how[u[0]] = [li, L.filter(i => i !== u[0])]; } });
        if (!add.length) break;
        rounds++; add.forEach(i => k.add(i));
      }
      if (!k.has(q)) continue;
      if (lv === 3 && rounds < 3) continue;   // シュート: 和を出したあと、3回うめて やっと「?」
      if (lv === 2 && (rounds > 2 || rounds === 1 && Math.random() < 0.5)) continue;   // ジャンプ: 1回か2回(半々くらい)
      // 「?」を出すのに いるマスだけを、うめる順にならべる
      const need = [], look = i => { if (known.has(i) || need.includes(i)) return; how[i][1].forEach(look); need.push(i); };
      look(q);
      const line = i => `${LN[how[i][0]]}で ${S}−${sq[how[i][1][0]]}−${sq[how[i][1][1]]}＝${i === q ? `<b>${sq[i]}</b>` : sq[i]}`;
      const cells = [0, 1, 2].map(r => [0, 1, 2].map(c => { const i = r * 3 + c; return i === q ? "?" : known.has(i) ? String(sq[i]) : ""; }));
      const done = [0, 1, 2].map(r => [0, 1, 2].map(c => String(sq[r * 3 + c])));
      const others = blanks.slice(1).map(i => sq[i]);
      // 解説の図(うめるマスが2つ以上のとき): うめる順番を ①②… で書いたマス目(わかっている数は そのまま、「?」は さいごの番号)
      const MARK = "①②③④⑤⑥", orderGrid = `<table class="mgrid small">${[0, 1, 2].map(r => `<tr>${[0, 1, 2].map(c => { const i = r * 3 + c, k = need.indexOf(i);
        return known.has(i) ? `<td>${sq[i]}</td>` : k < 0 ? `<td class="e"></td>` : `<td class="${i === q ? "q" : ""}" style="${i === q ? "" : "background:#ffe08a"}">${MARK[k]}</td>`; }).join("")}</tr>`).join("")}</table>`;
      const q1 = build(G, lv, `たて・横・ななめに3つずつならんだ数の和が、どれも同じになるようにします${lv === 1 ? `(和は<b>${S}</b>)` : ""}。<br>「?」に入る数は何ですか。`,
        sq[q], [...others, S - sq[q], sq[q] + d, sq[q] - d], "",
        `${lv === 1 ? "" : `3つともわかっている${LN[fullK]}から、1列の和は ${LINES[fullK].map(i => sq[i]).join("＋")}＝${S}。`}${need.length > 1 ? `1つだけ空いている列から順にうめる(うめる順番は ${MARK.slice(0, need.length).split("").join("→")})。${orderGrid}` : ""}${need.map(line).join("。")}。完成するとこうなる。${gridHTML(done, "mgrid small")}`,
        gridHTML(cells));
      if (lv > 1) q1.hints = ["まず、3つとも数がわかっている列をさがして、1列の和を出そう。",
        rounds === 1 ? "「?」をふくむ列で、ほかの2つの数がわかっている列をさがそう。和から、その2つの数をひけばいいよ。"
          : "「?」をふくむ列は、まだ空らんがあって使えない。先に「1つだけ空いている列」をうめて、そのあと「?」の列を使おう。"];
      // ヒントボタン: ジャンプ(lv2)は「和が書いていない」、シュート(lv3)は「?の列がすぐには使えない」(このファイルの lv1 は ゲームでは使わない)
      if (lv === 1) withAim(q1, "どの列も、たすと同じ数", "「?」が入っている列で、ほかのマスの数がわかる列をさがそう。和を使うと「?」が出せるよ。どの列にする?");
      else if (lv === 2) withAim(q1, "和が書いていない", "和がわからないと、「?」は出せないね。どの列を見れば、和がわかるかな?");
      else withAim(q1, "「?」の列がすぐには使えない", "「?」をいきなりねらわないで、和を出したら、うめられるマスから順にうめて「?」に近づこう。");
      return q1;
    }
    return mahoujin(lv);
  }

  /* ---------- 16 消去算 ---------- */
  function shoukyo(lv) {
    const G = "消去算";
    const r = 10 * ri(8, 20), m = 10 * ri(3, 7);
    // 解説の表: 2つの買い方を たてにならべて、ちがいを見る(このジャンルの中だけで使う)
    const tb = rows => Q._e.tbl([["", "りんご", "みかん", "代金"], ...rows.map(([h, x, y, z]) => [h, x, y, z + "円"])], { head: true, side: true });
    if (lv === 1) {
      const X = r + m, Y = r + 3 * m;
      return build(G, 1, `りんご1個とみかん1個を買うと${X}円、りんご1個とみかん3個を買うと${Y}円です。<br>みかん1個は何円ですか。`,
        m, [Y - X, r, (Y - X) / 3, X - m / 2, m + 10], "円",
        `2つをくらべると、ちがいは「みかん2個」で ${Y}−${X}＝${Y - X}円。みかん1個は ${Y - X}÷2＝<b>${m}円</b>。`);
    }
    if (lv === 2) {
      const X = 2 * r + 3 * m, Y = 2 * r + m;
      const q = build(G, 2, `りんご2個とみかん3個を買うと${X}円、りんご2個とみかん1個を買うと${Y}円です。<br>りんご1個は何円ですか。`,
        r, [m, Y - m], "円",
        `${tb([["上", "2個", "3個", X], ["下", "2個", "1個", Y], ["ちがい", "0個", "2個", X - Y]])}ちがいは「みかん2個」で ${X}−${Y}＝${X - Y}円 → みかん1個${m}円。りんご2個は ${Y}−${m}＝${Y - m}円なので、りんご1個は <b>${r}円</b>。`);
      q.hints = ["2つの買い方をたてにならべて、ちがうところを見よう。", "ちがいは みかん2個分。みかん1個のねだんがわかったら、りんご2個分のねだんを出そう。"];
      return withAim(q, "ちがいが1こ分ではない", "ステップと同じく、同じものを消してくらべよう。わかったねだんが何こ分かに気をつけて、1こ分を出そう。");
    }
    const X = 3 * r + 2 * m, Y = r + 4 * m;
    const q = build(G, 3, `りんご3個とみかん2個を買うと${X}円、りんご1個とみかん4個を買うと${Y}円です。<br>りんご1個は何円ですか。`,
      r, [m, Y - m, pick([3 * Y - X, (X - Y) / 2])], "円",
      `下の買い方を3倍すると「りんご3個とみかん12個で${3 * Y}円」。${tb([["上", "3個", "2個", X], ["下×3", "3個", "12個", 3 * Y], ["ちがい", "0個", "10個", 3 * Y - X]])}上とくらべると、みかん10個で ${3 * Y}−${X}＝${3 * Y - X}円 → みかん1個${m}円。りんご1個は ${Y}−${m}×4＝<b>${r}円</b>。`);
    q.hints = ["りんごの数をそろえよう。下の買い方を何倍すると、りんごが3個になる?", `3倍すると「りんご3個とみかん12個で${3 * Y}円」。上の買い方とくらべよう。`];
    return withAim(q, "そのままでは消せない", "ジャンプのように消したいけれど、同じ数のものがないね。買い方を何倍かして、数をそろえられないかな?");
  }

  /* ---------- 17 立体(積み木・色ぬり) ---------- */
  function paintCount(n, faces) {   // faces: x0,x1,y0,y1,z0,z1 のうちぬる面
    const cnt = [0, 0, 0, 0, 0, 0, 0];
    for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) {
      let f = 0; if (x === 0 && faces.x0) f++; if (x === n - 1 && faces.x1) f++; if (y === 0 && faces.y0) f++; if (y === n - 1 && faces.y1) f++; if (z === 0 && faces.z0) f++; if (z === n - 1 && faces.z1) f++;
      cnt[f]++;
    }
    return cnt;
  }
  function rittai(lv) {
    const G = "立体";
    if (lv === 1) {
      const n = ri(3, 5); let ans = 0; const parts = [];
      if (Math.random() < 0.34) {
        const a = ri(1, 2), b = ri(2, 4), m = ri(3, 4);
        for (let k = 0; k < m; k++) { ans += (a + k) * (b + k); parts.push(`${a + k}×${b + k}`); }
        return build(G, 1, `同じ大きさの立方体の積み木を、上から1だん目はたて${a}個×横${b}個、2だん目はたて${a + 1}個×横${b + 1}個、…のように、下のだんほどたても横も1個ずつふやして${m}だん積みました。<br>積み木は全部で何個ですか。`,
          ans, zSpread(ans, [ans - (a + m - 1) * (b + m - 1), ans + (a + m) * (b + m), (a + m - 1) * (b + m - 1), a * b * m, ans + 1]), "個",
          `${parts.join("＋")}＝<b>${ans}個</b>。(だんごとに計算してたす)`);
      }
      if (Math.random() < 0.5) {
        for (let k = 1; k <= n; k++) { ans += k * (k + 1) / 2; parts.push(k * (k + 1) / 2); }
        return build(G, 1, `同じ大きさの立方体の積み木を、上から1だん目は1個、2だん目は1＋2＝3個、3だん目は1＋2＋3＝6個、…のように、三角の形のだんを${n}だん積みました。<br>積み木は全部で何個ですか。`,
          ans, zSpread(ans, [n * (n + 1) / 2, n * n, ans - parts[n - 1], ans + n + 1, n * (n + 1)]), "個",
          `${n}だん目は 1＋2＋…＋${n}＝${parts[n - 1]}個。全部で ${parts.join("＋")}＝<b>${ans}個</b>。`);
      }
      for (let k = 1; k <= n; k++) { ans += k * k; parts.push(k * k); }
      return build(G, 1, `同じ大きさの立方体の積み木を、上から1だん目は1個、2だん目はたて2個×横2個、3だん目はたて3個×横3個、…のように、ピラミッドの形に${n}だん積みました。<br>積み木は全部で何個ですか。`,
        ans, zSpread(ans, [n * n, n * (n + 1) / 2, n * n * n, ans - n * n, ans + 1]), "個",
        `${parts.join("＋")}＝<b>${ans}個</b>。`);
    }
    // 色ぬり(★2: 6つの面 / ★3: 底をぬらない=ひとひねり)。1辺は3〜4個(入室テストの大きさ)
    const n = ri(3, 4), m = n - 2;
    // 解説の図: 上のだんから じゅんに、小さな立方体1こ1この「ぬられた面の数」。聞かれている数のところに色
    const layers = (fc, f) => {
      const s = 20, gap = 16, p = 4, w = n * s; let g = "";
      for (let k = 0; k < n; k++) {
        const z = n - 1 - k, ox = p + k * (w + gap);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const v = (x === 0 && fc.x0) + (x === n - 1 && fc.x1) + (y === 0 && fc.y0) + (y === n - 1 && fc.y1) + (z === 0 && fc.z0) + (z === n - 1 && fc.z1);
          g += `<rect x="${ox + x * s}" y="${p + y * s}" width="${s}" height="${s}" fill="${v === f ? "#ffe08a" : "#fff"}" stroke="#1d2b4f" stroke-width="1.2"/><text x="${ox + x * s + s / 2}" y="${p + y * s + s / 2 + 4}" font-size="12" font-weight="800" text-anchor="middle" fill="#1d2b4f">${v}</text>`;
        }
        g += `<text x="${ox + w / 2}" y="${p + w + 15}" font-size="12" font-weight="700" text-anchor="middle" fill="#5a6380">${k + 1}だん目</text>`;
      }
      return `<div>${SV(n * w + (n - 1) * gap + 2 * p, w + p + 22, g, 330)}<div class="figcap">上のだんから じゅんに。数字は、その立方体の ぬられた面の数</div></div>`;
    };
    if (lv === 2) {
      // 1辺4個だと「1つの面」も「2つの面」も24個になるので、4個のときは「1つもぬられていない」を多めに(24ばかり答えにならないように)
      const cnt = paintCount(n, { x0: 1, x1: 1, y0: 1, y1: 1, z0: 1, z1: 1 }), f = n === 4 ? pick([0, 0, 1, 2]) : pick([0, 1, 1, 2, 2]);
      const word = f === 0 ? "1つの面もぬられていない" : `ちょうど${f}つの面がぬられている`;
      return withAim(zHinted(build(G, 2, `小さな立方体を${n * n * n}個使って、図のような大きな立方体(1辺に${n}個)を作り、<b>外側の6つの面すべて</b>に色をぬりました。<br>バラバラにしたとき、${word}小さな立方体は何個ですか。`,
        cnt[f], zSpread(cnt[f], [cnt[0], cnt[1], cnt[2], cnt[3], (n - 1) ** 3, 6 * n * n, 6 * m]), "個",
        `3つの面:かどの8個。2つの面:辺12本に${m}個ずつで${12 * m}個。1つの面:6つの面のまん中に${m}×${m}個ずつで${6 * m * m}個。0の面:中の${m}×${m}×${m}＝${m ** 3}個。答えは <b>${cnt[f]}個</b>。` +
        layers({ x0: 1, x1: 1, y0: 1, y1: 1, z0: 1, z1: 1 }, f), figCube(n)),
        "小さな立方体を、「かど」「辺のとちゅう」「面のまん中」「いちばん中」の4つに分けて考えよう。",
        f === 0 ? `1つの面もぬられていないのは、外から見えない いちばん中の立方体。外がわを1まいずつはがすと、1辺に何個のこるかな。`
          : f === 1 ? `1つの面だけぬられているのは、6つの面の まん中の部分にある立方体。1つの面に何個あるかな。`
            : `2つの面がぬられているのは、辺の上(かどと かどの間)にある立方体。辺は12本。1本に何個あるかな。`),
        "場所で 色のつき方がちがう", `小さな立方体を いくつか指さして、色のついた面を数えてみよう。${f === 0 ? "色が まったくつかない" : f === 1 ? "色が1つの面だけにつく" : "色が2つの面につく"}のは、どんな場所かな?`);
    }
    // 1辺3個の「2つの面」と1辺4個の「0の面」がどちらも12個なので、4個のときは0の面を少なめに
    const cnt = paintCount(n, { x0: 1, x1: 1, y0: 1, y1: 1, z0: 0, z1: 1 }), all = paintCount(n, { x0: 1, x1: 1, y0: 1, y1: 1, z0: 1, z1: 1 }), f = n === 4 ? pick([0, 1, 1, 2, 2]) : pick([0, 1, 2]);
    const word = f === 0 ? "1つの面もぬられていない" : `ちょうど${f}つの面がぬられている`;
    const how = f === 0 ? `色がぬられていないのは、外から見えない部分。上と まわりの4つの面から1まいずつはがすと、のこりは たて${m}個・横${m}個・高さ${n - 1}個(底はぬっていないので、いちばん下のだんも のこる)。${m}×${m}×${n - 1}＝<b>${cnt[0]}個</b>。`
      : f === 1 ? `1つの面だけぬられているのは、上の面のまん中 ${m}×${m}＝${m * m}個 と、まわりの4つの面のまん中(いちばん下のだんもふくむ) ${m}×${n - 1}＝${m * (n - 1)}個ずつで${4 * m * (n - 1)}個。${m * m}＋${4 * m * (n - 1)}＝<b>${cnt[1]}個</b>。`
        : `2つの面がぬられているのは、上の面のふちの辺(かどをのぞく) ${m}個×4本＝${4 * m}個 と、たての辺(上のかどをのぞく) ${n - 1}個×4本＝${4 * (n - 1)}個。${4 * m}＋${4 * (n - 1)}＝<b>${cnt[2]}個</b>。`;
    return withAim(zHinted(build(G, 3, `小さな立方体を${n * n * n}個使って、図のような大きな立方体(1辺に${n}個)を作り、ゆかに置いたまま<b>ゆかについている底の面以外の5つの面</b>に色をぬりました。<br>バラバラにしたとき、${word}小さな立方体は何個ですか。`,
      cnt[f], zSpread(cnt[f], [all[f], cnt[0], cnt[1], cnt[2], cnt[3], all[f] + 4]), "個",
      `底がぬられていないので、いちばん下のだんの立方体は「ぬられた面」が1つ少なくなる。${how}(0面:${cnt[0]}個、1面:${cnt[1]}個、2面:${cnt[2]}個、3面:${cnt[3]}個で、合計${n * n * n}個)` +
      layers({ x0: 1, x1: 1, y0: 1, y1: 1, z0: 0, z1: 1 }, f), figCube(n)),
      "まず、6つの面ぜんぶにぬったときと同じように、「かど」「辺のとちゅう」「面のまん中」「中」に分けて考えよう。",
      "底はぬらないので、いちばん下のだんの立方体だけ、ぬられた面が1つ少なくなる。いちばん下のだんを べつに数えよう。"),
      "底の面には 色がない", "ジャンプと同じように 場所で分けて考えよう。そのあと、ゆかについている立方体の色のつき方が どうかわるか考えよう。");
  }

  /* ---------- 18 約束記号 ---------- */
  const RULES = [
    { s: "A◎B＝A×B＋A＋B", f: (a, b) => a * b + a + b, mono: true },
    { s: "A◎B＝A×2＋B", f: (a, b) => a * 2 + b, mono: true },
    { s: "A◎B＝A×B−A−B", f: (a, b) => a * b - a - b, mono: true },
    { s: "A◎B＝(A＋B)×(A−B)", f: (a, b) => (a + b) * (a - b), mono: false },
  ];
  function yakusoku(lv) {
    const G = "約束記号";
    const R = pick(lv === 3 ? RULES.filter(r => r.mono) : RULES), others = RULES.filter(r => r !== R);
    const intro = `「A◎B」は、次のような計算をするという約束です。<div class="eq">${R.s}</div>`;
    if (lv === 1) {
      let x, y, ans; do { x = ri(3, 9); y = ri(2, 8); ans = R.f(x, y); } while (ans <= 0 || x === y);
      return build(G, 1, `${intro}このとき、<b>${x}◎${y}</b> はいくつですか。`, ans, [R.f(y, x), ...others.map(o => o.f(x, y)), x * y], "",
        `A＝${x}、B＝${y} を式にあてはめる。${R.s.split("＝")[1].replace(/A/g, x).replace(/B/g, y)}＝<b>${ans}</b>。`);
    }
    const put = (a, b) => R.s.split("＝")[1].replace(/A/g, a).replace(/B/g, b);
    if (lv === 2) {
      let x, y, z, m, ans; do { x = ri(2, 6); y = ri(2, 5); z = ri(2, 5); m = R.f(x, y); ans = m > 0 ? R.f(m, z) : -1; } while (ans <= 0 || ans > 2000 || m <= 0);
      return withAim(hint2(build(G, 2, `${intro}このとき、<b>(${x}◎${y})◎${z}</b> はいくつですか。`, ans, spreadW(ans, [R.f(x, R.f(y, z)), m, R.f(z, m), m * z, ans + z]), "",
        `まずかっこの中:${x}◎${y}＝${put(x, y)}＝${m}。つぎに ${m}◎${z}＝${put(m, z)}＝<b>${ans}</b>。`),
        `かっこの中の ${x}◎${y} を先に計算しよう。`,
        `${x}◎${y} の答えを Aのところに、${z} を Bのところに入れて、もう1回計算しよう。`),
        "◎をくり返して使う", "◎は いちどに ひとつずつ計算しよう。どの◎から先にするかを決めて、さいしょの答えを書いておこう。");
    }
    // □◎y＝v の□を、約束の式を「もどして」求める(わり算は九九の中で)
    const k = R.s.includes("A×2") ? 0 : R.s.includes("＋A＋B") ? 1 : 2;
    let x, y, v; do { x = ri(2, k ? 9 : 12); y = k === 1 ? ri(2, 8) : ri(3, 9); v = R.f(x, y); } while (v <= 0);
    const ws = k === 0 ? [v - y, (v + y) / 2, v / 2, x + 1, x - 1]
      : k === 1 ? [(v - y) / y, v - y, (v + y) / (y + 1), v / (y + 1), x + 1, x - 1]
      : [(v + y) / y, v + y, (v - y) / (y - 1), v / (y - 1), x + 1, x - 1];
    const ex = k === 0 ? `□◎${y} は □×2＋${y}。□×2＋${y}＝${v} なので、□×2＝${v}−${y}＝${v - y}。□＝${v - y}÷2＝<b>${x}</b>。`
      : k === 1 ? `□◎${y} は □×${y}＋□＋${y}。□×${y}＋□ は、□が${y}こと1こで □×${y + 1}。だから □×${y + 1}＋${y}＝${v}。□×${y + 1}＝${v}−${y}＝${v - y}。□＝${v - y}÷${y + 1}＝<b>${x}</b>。`
      : `□◎${y} は □×${y}−□−${y}。□×${y}−□ は、□が${y}こから1こへって □×${y - 1}。だから □×${y - 1}−${y}＝${v}。□×${y - 1}＝${v}＋${y}＝${v + y}。□＝${v + y}÷${y - 1}＝<b>${x}</b>。`;
    // 解説の図: □をまとめた式を、矢じるしで じゅんにかく(逆算と同じ形)
    const [o1, mid, o2] = k === 0 ? ["×2", v - y, `＋${y}`] : k === 1 ? [`×${y + 1}`, v - y, `＋${y}`] : [`×${y - 1}`, v + y, `−${y}`];
    const arrow = `<div class="chain"><b class="q">□</b><i><small>${o1}</small>→</i><b>${mid}</b><i><small>${o2}</small>→</i><b>${v}</b></div><div class="figcap">もどるときは 右から左へ、反対の計算をする。</div>`;
    return withAim(hint2(build(G, 3, `${intro}<b>□◎${y}＝${v}</b> のとき、□にあてはまる数は何ですか。`, x, spreadW(x, ws), "",
      `${ex}${arrow}(たしかめ: ${x}◎${y}＝${put(x, y)}＝${v})`),
      `□◎${y} を、約束の式にあてはめて書いてみよう(Aが□、Bが${y})。${put("□", y)}＝${v} になるね。`,
      k === 0 ? `＋${y} をもどしてから、×2 をもどそう。` : k === 1 ? `□×${y}＋□ は、□が${y + 1}こ分。まず＋${y}をもどそう。` : `□×${y}−□ は、□が${y - 1}こ分。まず−${y}をもどそう(${y}をたす)。`),
      "ぎゃくに□を聞かれている", k === 0 ? "□を入れて約束の式を書こう。あとは逆算と同じように、さいごにした計算からもどろう。"
        : "□を入れて約束の式を書くと、□が ふたつ出てくるよ。□をまとめてから、逆算でもどろう。");
  }

  /* ---------- 19 集合(ベン図) ---------- */
  function shugo(lv) {
    const G = "集合";
    if (lv <= 2) {
      let N, a, b, c, e; do { N = ri(30, 40); a = ri(12, 25); b = ri(10, 22); c = ri(3, Math.min(a, b) - 2); e = N - (a + b - c); } while (e < 1 || [a, b, c].includes(e));   // 答えが ヒントに出てくる数(a・b・c)と同じだと、ヒントが答えに見えてしまう
      // まちがいは「よくあるまちがい」から1〜2こを くじで(のこりは numChoices が 答えの上と下に ちらす)
      const some = (ws, ans) => shuffle(ws.filter(w => w > 0 && w !== ans)).slice(0, ri(1, 2));
      // 解説の図: クラス全体の四角に、犬の円とねこの円(4つの部分の人数。聞かれた部分は赤)
      const venn = ask => {
        const t = (x, y, s, o) => `<text x="${x}" y="${y}" font-size="${(o && o.sz) || 17}" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="${(o && o.col) || "#1d2b4f"}">${s}</text>`;
        let g = `<rect x="3" y="3" width="314" height="190" rx="8" fill="#fff" stroke="#1d2b4f" stroke-width="2"/>` + t(160, 16, `クラス全体 ${N}人`, { sz: 13, col: "#5a6380" });
        g += `<circle cx="125" cy="98" r="64" fill="#2b6cff" fill-opacity=".1" stroke="#2b6cff" stroke-width="2.5"/><circle cx="195" cy="98" r="64" fill="#e8402e" fill-opacity=".1" stroke="#e8402e" stroke-width="2.5"/>`;
        g += t(62, 40, `犬 ${a}人`, { sz: 13, col: "#2b6cff" }) + t(258, 40, `ねこ ${b}人`, { sz: 13, col: "#c0392b" });
        g += t(97, 100, `${a - c}人`) + t(160, 100, `${c}人`, ask === "c" ? { col: "#c0392b" } : null) + t(223, 100, `${b - c}人`);
        g += t(160, 176, `どちらも好きではない ${e}人`, { sz: 13, col: ask === "e" ? "#c0392b" : "#5a6380" });
        return SV(320, 196, g, 320);
      };
      if (lv === 1) { const q = build(G, 1, `${N}人のクラスで、犬が好きな人は${a}人、ねこが好きな人は${b}人、両方とも好きな人は${c}人でした。<br>犬もねこも好きではない人は何人ですか。`,
        e, some([N - a - b, a + b - c, e + c, N - a, c], e), "人",
        `犬かねこの少なくとも一方が好きな人は ${a}＋${b}−${c}＝${a + b - c}人(両方好きな${c}人を2回数えないように)。${N}−${a + b - c}＝<b>${e}人</b>。<div style="text-align:center">${venn("e")}</div>`);
        q.hints = ["2つの円が重なった図(ベン図)をかこう。重なったところが「両方とも好きな人」、円の外が「どちらも好きではない人」だよ。",
          `犬好き${a}人とねこ好き${b}人をたすと、両方好きな${c}人を2回数えてしまう。まず「犬かねこの少なくとも一方が好きな人」を出そう。`];
        return withAim(q, "円の外の人を聞かれている", "クラス全体を大きな四角にして、犬の円とねこの円をかこう。円の中の人数がわかれば、外の人数はどう出せる?"); }
      const q = build(G, 2, `${N}人のクラスで、犬が好きな人は${a}人、ねこが好きな人は${b}人、どちらも好きではない人は${e}人でした。<br>犬もねこも両方好きな人は何人ですか。`,
        c, some([a + b - N, N - e, c + e, Math.abs(a - b), e], c), "人",
        `どちらか一方でも好きな人は ${N}−${e}＝${N - e}人。犬好き＋ねこ好き＝${a + b}人とのちがいが「2回数えた人」＝両方好き。${a + b}−${N - e}＝<b>${c}人</b>。<div style="text-align:center">${venn("c")}</div>`);
      q.hints = ["犬かねこの、どちらか一方でも好きな人は、クラス全体から「どちらも好きではない人」をひいた数だよ。",
        "犬好き＋ねこ好き の人数とくらべよう。両方好きな人を2回数えた分だけ、多くなっているよ。"];
      return withAim(q, "重なりの人数を聞かれている", "ベン図をかいて、わかる人数から書きこもう。円の中にいる人数を先に出すと、重なりが見えてくるかな?");
    }
    const [p, q] = pick([[2, 3], [3, 4], [3, 5], [4, 5], [2, 5], [2, 7], [3, 7]]), M = ri(50, 120);
    const fp = Math.floor(M / p), fq = Math.floor(M / q), fpq = Math.floor(M / (p * q)), ans = M - fp - fq + fpq;
    return build(G, 3, `1から${M}までの整数のうち、<b>${p}でも${q}でもわり切れない</b>数は何個ありますか。`,
      ans, [M - fp - fq, M - fp - fq + 2 * fpq, fp + fq - fpq, M - fp, ans + 1], "個",
      `${p}でわり切れる:${M}÷${p}＝${fp}個、${q}でわり切れる:${fq}個、両方(${p * q}でわり切れる):${fpq}個。どちらかでわり切れる数は ${fp}＋${fq}−${fpq}＝${fp + fq - fpq}個。${M}−${fp + fq - fpq}＝<b>${ans}個</b>。`);
  }

  /* ---------- 20 虫食い算 ---------- */
  const KANA = ["ア", "イ", "ウ", "エ"];
  function mushikui(lv) {
    const G = "虫食い算";
    for (let tries = 0; tries < 300; tries++) {
      let top, bot, op, res;
      if (lv === 1) { top = ri(100, 899); bot = ri(100, 999 - top); op = "＋"; res = top + bot; }
      else if (lv === 2) { top = ri(12, 99); bot = ri(3, 9); op = "×"; res = top * bot; }
      else { top = ri(102, 499); bot = ri(3, 9); op = "×"; res = top * bot; }
      const rows = [String(top), String(bot), String(res)], W = Math.max(...rows.map(s => s.length));
      const slots = []; rows.forEach((s, r) => [...s].forEach((ch, i) => slots.push({ r, i, len: s.length })));
      const nh = lv === 1 ? 3 : lv === 2 ? 3 : 4;
      const holes = shuffle(slots).slice(0, nh);
      if (holes.filter(h => h.r === 1).length > (lv === 1 ? 2 : 1)) continue;
      if (holes.every(h => h.r === 2)) continue;   // あなが答えの行だけだと、ふつうの筆算になってしまうので作りなおす
      // 総当たりで答えがひとつだけか確かめる
      let sols = 0, sol = null;
      const total = 10 ** nh;
      for (let v = 0; v < total; v++) {
        const dg = String(v).padStart(nh, "0").split("").map(Number);
        const R = rows.map(s => s.split(""));
        let bad = false;
        holes.forEach((h, k) => { if (h.i === 0 && dg[k] === 0 && h.len > 1) bad = true; R[h.r][h.i] = String(dg[k]); });
        if (bad) continue;
        const [A, B, Cc] = R.map(a => Number(a.join("")));
        if ((op === "＋" ? A + B : A * B) === Cc) { sols++; sol = dg; if (sols > 1) break; }
      }
      if (sols !== 1) continue;
      const order = holes.map((h, k) => ({ h, k })).sort((a, b) => a.h.r - b.h.r || a.h.i - b.h.i);
      const label = {}; order.forEach((o, j) => label[o.h.r + ":" + o.h.i] = KANA[j]);
      const cell = (r, i, ch) => label[r + ":" + i] ? `<td class="hole">${label[r + ":" + i]}</td>` : `<td>${ch}</td>`;
      const line = (r, pre) => `<tr><td class="op">${pre}</td>${Array(W - rows[r].length).fill("<td></td>").join("")}${[...rows[r]].map((ch, i) => cell(r, i, ch)).join("")}</tr>`;
      const tbl = `<table class="hissan">${line(0, "")}${line(1, op)}<tr class="bar"><td colspan="${W + 1}"></td></tr>${line(2, "")}</table>`;
      const ans = sum(sol), names = order.map(o => KANA[order.indexOf(o)]).join("＋");
      const vals = order.map(o => `${label[o.h.r + ":" + o.h.i]}＝${sol[o.k]}`).join("、");
      // まちがいは「くり上がりをわすれて1ずれる」を1つだけ。のこりは numChoices が 答えの上と下に ちらす
      // (±1・±2 を4つ わたすと、答えが いつも まん中の大きさになってしまう)
      const q = build(G, lv, `下の筆算のア〜${KANA[nh - 1]}には、それぞれ0〜9のどれかの数字が1つ入ります。<br><b>${names}</b> はいくつですか。`,
        ans, [pick([ans + 1, ans - 1])], "",
        `${vals}。式は ${top}${op}${bot}＝${res}。${names}＝${vals.split("、").map(v => v.split("＝")[1]).join("＋")}＝<b>${ans}</b>。<br>(一の位から順に、「くり上がり」に気をつけて決めていこう)`, tbl);
      const COL = ["一", "十", "百", "千"], first = COL[Math.min(...holes.map(h => h.len - 1 - h.i))];
      q.hints = op === "＋"
        ? [`あながある いちばん右の位(${first}の位)から考えよう。その位の上の2つの数字をたすと、答えの数字になる(10をこえたら、一の位の数字を書く)。`,
          "10をこえた位からは、つぎの位に1くり上がる。くり上がりの1を小さく書いて、つぎの位でたしわすれないようにしよう。"]
        : [`一の位から考えよう。${holes.some(h => h.r === 1) ? "かける数" : bot}×(上の数の一の位)の答えの一の位が、答えの一の位になる。九九でさがそう。`,
          "くり上がりを小さく書いて、つぎの位のかけ算の答えにたそう。答えの十の位・百の位は、くり上がりの分だけ大きくなるよ。"];
      // 解説の図: あなに数字を入れた筆算。いちばん上に「くり上がり」を小さく書く(右の位から くり上がってきた数)
      const ups = Array(W).fill(0);   // ups[k]: 右から k 番目の位へ くり上がってきた数
      for (let k = 0, cr = 0; k < W; k++) {
        const dt = +(rows[0][rows[0].length - 1 - k] || 0);
        const v = op === "＋" ? dt + +(rows[1][rows[1].length - 1 - k] || 0) + cr : dt * bot + cr;
        ups[k] = cr; cr = Math.floor(v / 10);
      }
      const upRow = `<tr><td class="op"></td>${Array.from({ length: W }, (_, j) => { const u = ups[W - 1 - j]; return `<td style="height:20px;font-size:15px;color:#c0392b">${u ? u : ""}</td>`; }).join("")}</tr>`;
      const doneCell = (r, i, ch) => label[r + ":" + i] ? `<td class="hole" style="font-family:var(--num),sans-serif;font-size:28px">${ch}</td>` : `<td>${ch}</td>`;
      const doneLine = (r, pre) => `<tr><td class="op">${pre}</td>${Array(W - rows[r].length).fill("<td></td>").join("")}${[...rows[r]].map((ch, i) => doneCell(r, i, ch)).join("")}</tr>`;
      q.explain += `<table class="hissan">${ups.some(u => u) ? upRow : ""}${doneLine(0, "")}${doneLine(1, op)}<tr class="bar"><td colspan="${W + 1}"></td></tr>${doneLine(2, "")}</table>` +
        (ups.some(u => u) ? `<div style="text-align:center;font-size:15px;color:#c0392b">(いちばん上の小さい数は くり上がり)</div>` : "");
      // ヒントボタン: ジャンプ(lv1・たし算)は「けたもあなも多い」、シュート(lv3・かけ算)は かける数がわかるか どうかで分ける
      if (op === "＋") return withAim(q, "けたも、あなも多い", "一の位から順に決めよう。どの位も、右の位から くり上がりがあるかを たしかめてから 進もう。");
      return holes.some(h => h.r === 1) ? withAim(q, "かける数もわからない", "一の位どうしのかけ算から考えよう。九九で、答えの一の位に合うかける数をさがして、ほかの位でもたしかめよう。")
        : withAim(q, "かけ算の虫食い", "一の位から順に決めよう。かけ算のくり上がりは いろいろな数になるので、小さく書いて つぎの位でたそう。");
    }
    return mushikui(lv);
  }

  /* ---------- 立体の図(等角図)。cubes: [{x,y,z,t:[上,正面,右の文字],col}] ---------- */
  function iso(cubes, s, maxw) {
    const c = Math.cos(Math.PI / 6) * s, h = 0.5 * s, P = (x, y, z) => [(x - y) * c, (x + y) * h - z * s], F = [];
    cubes.slice().sort((a, b) => a.x + a.y + a.z - b.x - b.y - b.z).forEach(({ x, y, z, t, col }) => {
      const k = col || ["#ffd76a", "#e07b12", "#f5a524"];
      F.push([[[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], k[0], t && t[0]]);
      F.push([[[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], k[1], t && t[1]]);
      F.push([[[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]], k[2], t && t[2]]);
    });
    const L = F.map(([q, fill, txt]) => ({ pts: q.map(v => P(...v)), fill, txt }));
    const xs = L.flatMap(f => f.pts.map(q => q[0])), ys = L.flatMap(f => f.pts.map(q => q[1]));
    const mnx = Math.min(...xs), mny = Math.min(...ys), p = 4, X = v => (v - mnx + p).toFixed(1), Y = v => (v - mny + p).toFixed(1);
    const body = L.map(f => `<polygon points="${f.pts.map(([x, y]) => X(x) + "," + Y(y)).join(" ")}" fill="${f.fill}" stroke="#5a3200" stroke-width="1.2"/>` +
      (f.txt ? `<text x="${X(sum(f.pts.map(q => q[0])) / 4)}" y="${Y(sum(f.pts.map(q => q[1])) / 4)}" font-size="${Math.round(s * 0.42)}" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="#1d2b4f">${f.txt}</text>` : "")).join("");
    return SV(Math.max(...xs) - mnx + p * 2, Math.max(...ys) - mny + p * 2, body, maxw || 220);
  }
  function figBalls(rows, cols) {
    const r = 13, p = 5, w = cols * 2 * r, h = rows * 2 * r;
    let b = `<rect x="${p}" y="${p}" width="${w}" height="${h}" fill="#fff8e1" stroke="#1d2b4f" stroke-width="2.5"/>`;
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) b += `<circle cx="${p + r + 2 * r * j}" cy="${p + r + 2 * r * i}" r="${r - 0.8}" fill="#8fd0ff" stroke="#1d5f9e" stroke-width="1.5"/>`;
    return SV(w + 2 * p, h + 2 * p, b, Math.min((w + 2 * p) * 1.4, 320));
  }
  function figChain(n) {
    const r = 24, p = 18, W = r * (n + 1) + 2 * p, cy = p + r; let b = "";
    for (let i = 0; i < n; i++) b += `<circle cx="${p + r + i * r}" cy="${cy}" r="${r}" fill="none" stroke="#1d2b4f" stroke-width="2"/><circle cx="${p + r + i * r}" cy="${cy}" r="2.6" fill="#c0392b"/>`;
    b += `<line x1="${p}" y1="${cy}" x2="${W - p}" y2="${cy}" stroke="#c0392b" stroke-width="1.6" stroke-dasharray="5 3"/>`;
    b += `<text x="${p - 4}" y="${cy + 5}" font-size="15" font-weight="800" text-anchor="end" fill="#c0392b">ア</text><text x="${W - p + 4}" y="${cy + 5}" font-size="15" font-weight="800" fill="#c0392b">イ</text>`;
    return SV(W, 2 * r + 2 * p, b, Math.min(W * 1.1, 400));
  }
  function figViews(F, S) {
    const s = 26, p = 16, gap = 56, H = Math.max(...F, ...S) * s;
    const view = (A, ox) => A.map((v, i) => Array.from({ length: v }, (_, k) => `<rect x="${ox + i * s}" y="${p + H - (k + 1) * s}" width="${s}" height="${s}" fill="#ffd76a" stroke="#5a3200" stroke-width="1.5"/>`).join("")).join("") +
      `<line x1="${ox - 4}" y1="${p + H}" x2="${ox + A.length * s + 4}" y2="${p + H}" stroke="#1d2b4f" stroke-width="2"/>`;
    const ox2 = p + F.length * s + gap, W = ox2 + S.length * s + p;
    const lab = (t, x) => `<text x="${x}" y="${p + H + 20}" font-size="13" font-weight="700" text-anchor="middle" fill="#1d2b4f">${t}</text>`;
    return SV(W, p + H + 28, view(F, p) + view(S, ox2) + lab("正面から見た図", p + F.length * s / 2) + lab("右から見た図", ox2 + S.length * s / 2), Math.min(W * 1.3, 400));
  }
  const gcd = (a, b) => b ? gcd(b, a % b) : a;

  /* ---------- 21 単位の計算(入室テスト大問1に毎回ある) ---------- */
  // kind: 型("km"・"kg"・"L"・"時間")。ゲームは4問目(★3)を先に作り、その型を ★2 と ホップ・ステップにわたす
  function tani(lv, kind) {
    const G = "単位の計算";
    if (lv === 1) {
      const v = ri(0, 3);
      if (v <= 1) {
        const [B, S] = v ? ["kg", "g"] : ["km", "m"], a = ri(1, 9), b = pick([ri(1, 9), ri(10, 99), ri(10, 99), ri(100, 999)]), ans = a * 1000 + b;
        return build(G, 1, `<b>${a}${B}${b}${S}</b> は何${S}ですか。`, ans, [Number(`${a}${b}`), a * 100 + b, a * 1000 + b * 10, a * 10000 + b, ans + 1000], S,
          `1${B}＝1000${S}。${a > 1 ? `${a}${B}＝${fmt(a * 1000)}${S}。` : ""}${fmt(a * 1000)}＋${b}＝<b>${fmt(ans)}${S}</b>。(0の数に気をつけよう)`);
      }
      if (v === 2) {
        const a = ri(1, 9), b = ri(1, 9), ans = a * 10 + b;
        return build(G, 1, `<b>${a}L${b}dL</b> は何dLですか。`, ans, [a + b, a * 100 + b, a * 1000 + b, b * 10 + a, ans + 10], "dL",
          `1L＝10dL。${a > 1 ? `${a}L＝${a * 10}dL。` : ""}${a * 10}＋${b}＝<b>${ans}dL</b>。`);
      }
      const a = ri(1, 3), b = ri(5, 55), ans = a * 60 + b;
      return build(G, 1, `<b>${a}時間${b}分</b> は何分ですか。`, ans, [a * 100 + b, a * 60, a + b, ans + 60, ans - 10], "分",
        `1時間＝60分。${a > 1 ? `${a}時間＝${a * 60}分。` : ""}${a * 60}＋${b}＝<b>${ans}分</b>。(1時間は100分ではないよ)`);
    }
    // 解説の表(単位の筆算): 大きい単位を1つくずして、小さい単位どうしでひく。c が null なら 大きい単位はひかない
    const kuri = (B, S, u, a, b, c, d) => `<table class="ttab"><tr><th></th><th>${B}</th><th>${S}</th></tr><tr><th>はじめ</th><td>${a}</td><td>${b}</td></tr><tr><th>1${B}をくずす</th><td>${a - 1}</td><td>${b + u}</td></tr><tr><th>ひく</th><td>${c === null ? "" : c}</td><td>${d}</td></tr><tr><th>のこり</th><td>${a - 1 - (c || 0)}</td><td>${b + u - d}</td></tr></table>`;
    // 解説の表: 3つの数を、小さい単位になおしたところ
    const conv = (S, from, to) => `<table class="ttab"><tr><th>もとの数</th>${from.map(t => `<td>${t}</td>`).join("")}</tr><tr><th>${S}になおす</th>${to.map(t => `<td>${t}</td>`).join("")}</tr></table>`;
    const kuriAim = (B, S) => [`${S}のところが ひけない`, `筆算のくり下がりと同じように考えよう。${S}どうしでひけないときは、${B}から かりてこよう。`];
    // 表の下の一言: 大きい単位がのこれば「2km650m＝2,650m」、のこらなければ「のこりは 650m」
    const kuriCap = (B, S, big, small, ans) => `<div class="figcap">くり下がりの筆算のように${B}と${S}に分けて計算しても、${big ? `${big}${B}${small}${S}＝${ans}${S}` : `のこりは ${small}${S}`}。</div>`;
    if (lv === 2) {   // くり下がりのあるひき算(大きい単位を1つくずす)
      const v = kind === "km" ? 0 : kind === "kg" ? 1 : kind === "時間" ? 2 : kind === "L" ? 3 : ri(0, 3);
      if (v <= 1) {
        const [B, S] = v ? ["kg", "g"] : ["km", "m"], a = ri(3, 9), c = ri(1, a - 1), b = ri(10, 400), d = ri(b + 50, 950), X = a * 1000 + b, Y = c * 1000 + d, ans = X - Y;
        return withAim(hint2(build(G, 2, `<b>${a}${B}${b}${S} − ${c}${B}${d}${S}</b> は何${S}ですか。`, ans, spreadW(ans, [(a - c) * 1000 + (d - b), ans + 1000, (a - c) * 100 + d - b, ans - 100, ans + 100]), S,
          `${S}にそろえる。${a}${B}${b}${S}＝${fmt(X)}${S}、${c}${B}${d}${S}＝${fmt(Y)}${S}。${fmt(X)}−${fmt(Y)}＝<b>${fmt(ans)}${S}</b>。(${b}−${d}はひけないので、1${B}を1000${S}にくずす)${kuri(B, S, 1000, a, b, c, d)}${kuriCap(B, S, a - 1 - c, b + 1000 - d, fmt(ans))}`),
          `1${B}＝1000${S}。どちらも${S}になおしてみよう。`, `${b}${S}から${d}${S}はひけない。1${B}を1000${S}にくずそう。`), ...kuriAim(B, S));
      }
      if (v === 3) {
        const a = ri(3, 9), c = ri(1, a - 1), b = ri(1, 8), d = ri(b + 1, 9), X = 10 * a + b, Y = 10 * c + d, ans = X - Y;
        return withAim(hint2(build(G, 2, `<b>${a}L${b}dL − ${c}L${d}dL</b> は何dLですか。`, ans, spreadW(ans, [(a - c) * 10 + (d - b), ans + 10, ans - 10, (a - c) * 100 - (d - b), ans + 1]), "dL",
          `dLにそろえる。${a}L${b}dL＝${X}dL、${c}L${d}dL＝${Y}dL。${X}−${Y}＝<b>${ans}dL</b>。(${b}−${d}はひけないので、1Lを10dLにくずす)${kuri("L", "dL", 10, a, b, c, d)}${kuriCap("L", "dL", a - 1 - c, b + 10 - d, ans)}`),
          "1L＝10dL。どちらもdLになおしてみよう。", `${b}dLから${d}dLはひけない。1Lを10dLにくずそう。`), ...kuriAim("L", "dL"));
      }
      const a = ri(2, 4), b = 5 * ri(1, 8), c = 5 * ri(b / 5 + 1, 11), t = a * 60 + b - c, hm2 = x => x < 60 ? "" : `${Math.floor(x / 60)}時間${x % 60 ? x % 60 + "分" : ""}`;
      const bm = 100 + b - c;   // 1時間を100分とした まちがい。60分以上なら「2時間85分」のような書き方のまちがいになる
      const w = spreadS(t, [t + 60, (a - 1) * 60 + c - b, a * 60 + c - b, t - 60, ...(bm < 60 ? [(a - 1) * 60 + bm] : [])], 5, hm2, bm >= 60 ? [`${a - 1}時間${bm}分`] : []);
      return withAim(hint2(buildStr(G, 2, `<b>${a}時間${b}分 − ${c}分</b> は何時間何分ですか。`, hm2(t), w,
        `${b}分から${c}分はひけないので、1時間を60分にくずす。${a}時間${b}分＝${a - 1}時間${b + 60}分。${kuri("時間", "分", 60, a, b, null, c)}${b + 60}−${c}＝${b + 60 - c}分。答えは <b>${hm2(t)}</b>。`),
        `1時間＝60分。${b}分から${c}分は ひけるかな?`, `ひけないときは、1時間を60分にくずす(100分ではないよ)。`),
        "分のところが ひけない", "筆算のくり下がりと同じように考えよう。分どうしでひけないときは、時間から かりてこよう。何分 かりられるかな?");
    }
    // 3つの数を、小さい単位にそろえてから計算する
    const v = kind === "kg" ? 0 : kind === "L" ? 1 : kind === "時間" ? 2 : kind === "km" ? 3 : ri(0, 3);
    if (v === 0 || v === 3) {
      const [B, S] = v ? ["km", "m"] : ["kg", "g"];
      let a, b, c, d, ans; do { a = ri(2, 5); b = ri(1, a - 1); c = ri(50, 900); d = ri(100, 990); ans = a * 1000 - (b * 1000 + c) - d; } while (ans < 50);
      const m = a * 1000 - (b * 1000 + c);
      return withAim(hint2(build(G, 3, `<b>${a}${B} − ${b}${B}${c}${S} − ${d}${S}</b> は何${S}ですか。`, ans, spreadW(ans, [ans + 1000, a * 1000 - b * 1000 - c + d, ans + 100, ans - 100, a * 100 - (b * 100 + c) - d]), S,
        `${S}にそろえる。${conv(S, [`${a}${B}`, `${b}${B}${c}${S}`, `${d}${S}`], [`${fmt(a * 1000)}${S}`, `${fmt(b * 1000 + c)}${S}`, `${d}${S}`])}${a}${B}＝${fmt(a * 1000)}${S}、${b}${B}${c}${S}＝${fmt(b * 1000 + c)}${S}。${fmt(a * 1000)}−${fmt(b * 1000 + c)}＝${fmt(m)}、${fmt(m)}−${d}＝<b>${fmt(ans)}${S}</b>。`),
        `全部を${S}になおしてから計算しよう。1${B}＝1000${S}。`, `${b}${B}${c}${S} は ${fmt(b * 1000 + c)}${S}。ひく数が2つあるので、じゅんに2回ひこう。`),
        "単位のちがう数が3つある", `${B}と${S}がまざったままでは、ひき算しにくいね。3つとも同じ単位にそろえるなら、どちらがいいかな?`);
    }
    if (v === 1) {
      let a, b, c, ans; do { a = ri(1, 3); b = ri(1, 9); c = 10 * ri(3, 60); ans = a * 1000 - b * 100 - c; } while (ans <= 0);
      return withAim(hint2(build(G, 3, `<b>${a}L − ${b}dL − ${c}mL</b> は何mLですか。`, ans, spreadW(ans, [a * 1000 - b * 10 - c, a * 100 - b * 10 - c, a * 1000 - b - c, ans + 100, ans - 100]), "mL",
        `1L＝1000mL、1dL＝100mL。${conv("mL", [`${a}L`, `${b}dL`, `${c}mL`], [`${fmt(a * 1000)}mL`, `${b * 100}mL`, `${c}mL`])}${a}L＝${fmt(a * 1000)}mL、${b}dL＝${b * 100}mL。${fmt(a * 1000)}−${b * 100}＝${fmt(a * 1000 - b * 100)}、${fmt(a * 1000 - b * 100)}−${c}＝<b>${fmt(ans)}mL</b>。`),
        "全部をmLになおしてから計算しよう。1L＝1000mL、1dL＝100mL。", `${b}dL は ${b * 100}mL(${b * 10}mL ではないよ)。`),
        "単位が3しゅるいある", "L・dL・mL のかんけいを、先に書き出そう。どの単位にそろえると、ひき算ができるかな?");
    }
    let a, b, c, d, ans; do { a = ri(2, 4); b = ri(1, a - 1); c = 5 * ri(1, 11); d = 5 * ri(4, 11); ans = a * 60 - (b * 60 + c) - d; } while (ans <= 0);
    return withAim(hint2(build(G, 3, `<b>${a}時間 − ${b}時間${c}分 − ${d}分</b> は何分ですか。`, ans, spreadW(ans, [a * 100 - (b * 100 + c) - d, ans + 60, ans + 10, ans - 10, a * 60 - b * 60 - c + d]), "分",
      `分にそろえる。${conv("分", [`${a}時間`, `${b}時間${c}分`, `${d}分`], [`${a * 60}分`, `${b * 60 + c}分`, `${d}分`])}${a}時間＝${a * 60}分、${b}時間${c}分＝${b * 60 + c}分。${a * 60}−${b * 60 + c}＝${a * 60 - b * 60 - c}、${a * 60 - b * 60 - c}−${d}＝<b>${ans}分</b>。`),
      "全部を分になおしてから計算しよう。1時間＝60分。", `${b}時間${c}分 は ${b * 60 + c}分(${b * 100 + c}分 ではないよ)。`),
      "単位のちがう数が3つある", "時間と分がまざったままでは、ひき算しにくいね。3つとも同じ単位にそろえるなら、どちらがいいかな?");
  }

  /* ---------- 22 四則計算(計算の順じょ) ---------- */
  function shisoku(lv) {
    const G = "四則計算";
    // 解説の図: 黄色のところを計算して、式を1行ずつ書きなおす
    const mk = t => `<span class="mk">${t}</span>`;
    const steps = rows => `<div class="seq">${rows.join("<br>＝")}</div><div class="figcap">黄色のところを先に計算して、式を書きなおしていく。</div>`;
    for (;;) {
      if (lv === 1) {
        const a = ri(20, 90), b = ri(2, 9), c = ri(2, 9), e = ri(2, 9), d = e * ri(2, 9); if (a - b * c <= 0) continue;
        const ans = a - b * c + d / e;
        return build(G, 1, `次の計算をしましょう。<div class="eq">${a}−${b}×${c}＋${d}÷${e}</div>`, ans,
          [(a - b) * c + d / e, ((a - b) * c + d) / e, a - b * c - d / e, a - b * (c + d / e), a + b * c + d / e], "",
          `×と÷を先に計算する。${b}×${c}＝${b * c}、${d}÷${e}＝${d / e}。${a}−${b * c}＋${d / e}＝<b>${ans}</b>。`);
      }
      if (lv === 2) {
        const a = ri(3, 30), b = ri(3, 30), c = ri(2, 9), e = ri(2, 9), d = e * ri(2, 12), ans = (a + b) * c - d / e; if (ans <= 0) continue;
        return withAim(hint2(build(G, 2, `次の計算をしましょう。<div class="eq">(${a}＋${b})×${c}−${d}÷${e}</div>`, ans,
          spreadW(ans, [a + b * c - d / e, ((a + b) * c - d) / e, (a + b) * (c - d / e), (a + b) * c - d * e, ans + c]), "",
          `( )の中が先: ${a}＋${b}＝${a + b}。つぎに×と÷: ${a + b}×${c}＝${(a + b) * c}、${d}÷${e}＝${d / e}。${(a + b) * c}−${d / e}＝<b>${ans}</b>。`
          + steps([`${mk(`(${a}＋${b})`)}×${c}−${d}÷${e}`, `${mk(`${a + b}×${c}`)}−${mk(`${d}÷${e}`)}`, `${(a + b) * c}−${d / e}`, `<b>${ans}</b>`])),
          `まず ( ) の中、${a}＋${b} を計算しよう。`, `つぎは×と÷。${d}÷${e} も、ひき算より先に計算するよ。`),
          "( ) が入った式", "計算するじゅんに、式の上に番号をつけてみよう。( ) と ×・÷ では、どちらが先かな?");
      }
      const f = ri(2, 9), q = ri(2, 12), b = ri(6, 15), c = ri(3, 9), s = b * c - f * q; if (s < 4) continue;
      const d = ri(1, s - 1), e = s - d, a = q + ri(5, 60), ans = a - q;
      return withAim(hint2(build(G, 3, `次の計算をしましょう。<div class="eq">${a}−{${b}×${c}−(${d}＋${e})}÷${f}</div>`, ans,
        spreadW(ans, [a - (b * c - d + e) / f, (a - b * c + s) / f, a - b * c - s / f, ans + f, a - q * f, ans - 1]), "",
        `内側から順に。( ): ${d}＋${e}＝${s}。{ }: ${b}×${c}−${s}＝${b * c}−${s}＝${f * q}。${f * q}÷${f}＝${q}。${a}−${q}＝<b>${ans}</b>。`
        + steps([`${a}−{${b}×${c}−${mk(`(${d}＋${e})`)}}÷${f}`, `${a}−{${mk(`${b}×${c}`)}−${s}}÷${f}`, `${a}−${mk(`{${b * c}−${s}}`)}÷${f}`, `${a}−${mk(`${f * q}÷${f}`)}`, `${a}−${q}`, `<b>${ans}</b>`])),
        "いちばん内がわの ( ) から計算しよう。つぎは { } の中だよ。",
        `{ } の中が出たら、つぎは ÷${f}。${a}からひくのは、さいごだよ。`),
      "かっこの中に、かっこがある", "一度に全部やらず、計算したところから式を書きなおしていこう。どのかっこから始めるかな?");
    }
  }

  /* ---------- 23 推理(表やならび順で整理する) ---------- */
  const perms = a => a.length < 2 ? [a.slice()] : a.flatMap((x, i) => perms(a.filter((_, j) => j !== i)).map(p => [x, ...p]));
  function narrow(all, cand, maxN) {
    let left = all, used = [];
    for (const c of shuffle(cand)) { const nx = left.filter(c.f); if (nx.length < left.length) { left = nx; used.push(c); } if (left.length === 1) break; }
    if (left.length !== 1) return null;
    for (const c of used.slice()) { const rest = used.filter(u => u !== c); if (all.filter(o => rest.every(u => u.f(o))).length === 1) used = rest; }
    return used.length <= maxN ? used : null;
  }
  const nearMiss = (all, T, used, lab) => all.filter(o => o !== T).map(o => ({ o, s: used.filter(u => u.f(o)).length + Math.random() })).sort((a, b) => b.s - a.s).slice(0, 5).map(x => lab(x.o));
  function suiri(lv) {
    const G = "推理";
    // (シュートにあった「カードの組み合わせ」は、ホップ・ステップの「順位」とつながらないので やめた)
    const n = lv + 2, P = "ABCDE".slice(0, n).split(""), all = perms(P);
    for (;;) {
      const T = pick(all), at = (o, x) => o.indexOf(x), cand = [];
      for (const x of P) for (const y of P) if (x !== y) {
        if (at(T, x) < at(T, y)) cand.push({ t: `${x}さんは${y}さんより先にゴールしました。`, f: o => at(o, x) < at(o, y) });
        if (at(T, x) === at(T, y) + 1) cand.push({ t: `${x}さんは${y}さんのすぐ後にゴールしました。`, f: o => at(o, x) === at(o, y) + 1 });
        const g = Math.abs(at(T, x) - at(T, y)) - 1;
        if (lv === 3 && x < y && g >= 1) cand.push({ t: `${x}さんと${y}さんの間には${g}人いました。`, f: o => Math.abs(at(o, x) - at(o, y)) - 1 === g });
      }
      for (const x of P) {
        if (at(T, x) !== 0) cand.push({ t: `${x}さんは1位ではありません。`, f: o => at(o, x) !== 0 });
        if (at(T, x) !== n - 1) cand.push({ t: `${x}さんは${n}位(さいご)ではありません。`, f: o => at(o, x) !== n - 1 });
      }
      const used = narrow(all, cand, n); if (!used || used.length < 2) continue;
      const lab = o => o.join("→");
      const seats = o => `<table class="ttab"><tr>${o.map((_, i) => `<th>${i + 1}位</th>`).join("")}</tr><tr>${o.map(x => `<td>${x}</td>`).join("")}</tr></table>`;
      const pair = used.some(u => /すぐ後|間には/.test(u.t)), neg = used.some(u => /ではありません/.test(u.t));
      const q = buildStr(G, lv, `${P.join("・")}の${n}人がかけっこをしました(同じ順位の人はいません)。次のことがわかっています。<ul class="hints">${used.map(u => `<li>${u.t}</li>`).join("")}</ul>1位から順にならべると、どうなりますか。`,
        lab(T), nearMiss(all, T, used, lab),
        `1位〜${n}位の「席」をかいて、はっきりわかるヒントから入れていく。入れ方が2つ以上あるときは、1つずつためして、ほかのヒントに合わないものを消す。全部のヒントに合うのは <b>${lab(T)}</b> だけ。${seats(T)}`);
      q.hints = [`1位〜${n}位の席をかこう。${pair ? "「すぐ後」「間に□人」のヒントは、2人をセットにして、入れられる場所をさがそう。" : neg ? "「〜ではありません」のヒントは、その人が入れない席に×をつけよう。" : "「より先」のヒントをつなげて、順番の線をかこう。"}`,
        "入れ方が2つ以上考えられるときは、1つずつためして、ほかのヒントに合わないほうを消そう。"];
      // ヒントボタン: ジャンプ(lv2)は4人、シュート(lv3)は5人。「間に□人」(どちらが先か書いていない)があれば それを名指しする
      if (used.some(u => /間には/.test(u.t))) return withAim(q, "どちらが先かわからないヒント", "「間に□人」は、どちらが前でもいいね。2人が入れる席の組を書き出して、1つずつ「もしも」でためそう。");
      if (lv === 3) return withAim(q, "5人で、ならび方がとても多い", "場所がしぼれるヒントから席に入れよう。入れ方が2通りに分かれたら、「もしも」で1つずつためそう。");
      return withAim(q, `${n}人で、ならび方が多い`, "全部書き出すのは たいへん。入る場所がいちばんしぼれるヒントから使って、席の表に入れていこう。");
    }
  }

  /* ---------- 24 つみ木(だんごとに数える・見る向きをかえる) ---------- */
  function tsumiki(lv) {
    const G = "つみ木";
    if (lv === 1) {   // 見えないところもつまった積み木を だんごとに数える
      const A = pick([2, 3]), B = A === 2 ? pick([2, 3]) : 2, mx = 3, H = [];
      for (let x = 0; x < A; x++) { H[x] = []; for (let y = 0; y < B; y++) { const lim = Math.min(x ? H[x - 1][y] : mx, y ? H[x][y - 1] : mx); H[x][y] = ri(Math.max(1, lim - 1), lim); } }
      const cubes = [], layer = []; let tot = 0, hid = 0;
      for (let x = 0; x < A; x++) for (let y = 0; y < B; y++) for (let z = 0; z < H[x][y]; z++) {
        cubes.push({ x, y, z }); tot++; layer[z] = (layer[z] || 0) + 1;
        if (z + 1 < H[x][y] && x + 1 < A && H[x + 1][y] > z && y + 1 < B && H[x][y + 1] > z) hid++;
      }
      return build(G, 1, `同じ大きさの立方体の積み木を、図のように積みました。見えないところにも、積み木はすきまなくつまっています。<br>積み木は全部で何個ありますか。`,
        tot, zSpread(tot, [tot - hid, A * B, A * B * mx, tot + A * B]), "個",
        `1だんずつ数える。${layer.map((v, i) => `下から${i + 1}だん目:${v}個`).join("、")}。合わせて <b>${tot}個</b>。`, iso(cubes, 26));
    }
    if (lv === 2) {   // 真上から見た図 → 正面(右)から見える面の数
      const R = 3, C = pick([3, 4]), H = Array.from({ length: R }, () => Array.from({ length: C }, () => ri(1, 4)));
      const cmax = [...Array(C).keys()].map(c => Math.max(...H.map(r => r[c]))), rmax = H.map(r => Math.max(...r));
      const front = Math.random() < 0.5, m = front ? cmax : rmax, ans = sum(m), tot = sum(H.flat());
      const tv = `<div class="tview"><div class="tv-row">${gridHTML(H.map(r => r.map(String)))}<b class="tv-r">◀右</b></div><b class="tv-f">▲正面</b></div>`;
      // 解説の図: その向きから見た形(右から見ると、正面がわの行が左に来る)
      const V = front ? cmax : rmax.slice().reverse(), s = 24, p = 10, Hh = Math.max(...V) * s;
      let g = ""; V.forEach((v, i) => { for (let k = 0; k < v; k++) g += `<rect x="${p + i * s}" y="${p + Hh - (k + 1) * s}" width="${s}" height="${s}" fill="#ffd76a" stroke="#5a3200" stroke-width="1.5"/>`; });
      g += `<line x1="${p - 4}" y1="${p + Hh}" x2="${p + V.length * s + 4}" y2="${p + Hh}" stroke="#1d2b4f" stroke-width="2"/><text x="${p + V.length * s / 2}" y="${p + Hh + 20}" font-size="13" font-weight="700" text-anchor="middle" fill="#1d2b4f">${front ? "正面" : "右"}から見た図</text>`;
      return withAim(zHinted(build(G, 2, `図は、積み木を<b>真上から見た図</b>です。マスの数字は、そこに積んである積み木の数です(図の下がわが正面、右がわが右)。<br>この積み木を<b>${front ? "正面" : "右"}から見る</b>と、積み木の正方形の面は何個見えますか。`,
        ans, zSpread(ans, [tot, sum(front ? rmax : cmax), sum(front ? H[R - 1] : H.map(r => r[C - 1])), R * C, ans + 1]), "個",
        `${front ? "正面" : "右"}から見ると、${front ? "たての列" : "横の行"}ごとに<b>いちばん高いところ</b>まで見える(低い積み木のうしろの高い積み木も見える)。${m.join("＋")}＝<b>${ans}個</b>。<div>${SV(V.length * s + 2 * p, Hh + p + 28, g, (V.length * s + 2 * p) * 1.2)}</div>`, tv),
        `${front ? "正面" : "右"}から見ると、${front ? "1つのたての列" : "1つの横の行"}にならんだ積み木は 前とうしろに重なって見えるね。`,
        `前に低い積み木があっても、うしろに高い積み木があれば 上のほうが見える。${front ? "たての列" : "横の行"}ごとに、いちばん高い数だけ見えるよ。`),
        "真上から見た図しかない", `${front ? "正面" : "右"}に立ったつもりで、見える形をノートにかいてみよう。手前とおくに ならんだ積み木は、どう見えるかな?`);
    }
    // 正面と右から見た図 → いちばん多くて何個(たて2マス・横3マス)
    let F, S; do { F = [ri(1, 3), ri(1, 3), ri(1, 3)]; S = [ri(1, 3), ri(1, 3)]; } while (Math.max(...F) !== Math.max(...S) || Math.max(...F) < 2);
    const M = [0, 1].map(r => [0, 1, 2].map(c => Math.min(F[c], S[r]))), mx = sum(M.flat());
    let mn = 0; for (let v = 1; v <= 3; v++) mn += v * Math.max(F.filter(a => a === v).length, S.filter(a => a === v).length);
    return withAim(zHinted(build(G, 3, `たて2マス・横3マスのマス目の上に、同じ大きさの立方体の積み木を積みました。この積み木を<b>正面</b>と<b>右</b>から見ると、下の図のようになりました。<br>積み木は<b>最も多くて</b>何個ありますか。`,
      mx, zSpread(mx, [mn, sum(F) + sum(S), sum(F) * 2, mx - 1, mx + 1, Math.max(...F) * 6]), "個",
      `真上から見たマス目に「そこに積めるいちばん多い数」を書く。正面の図のその列の高さと、右の図のその行の高さの<b>小さいほう</b>まで積める。${gridHTML(M.slice().reverse().map(r => r.map(String)), "mgrid small")}全部たして <b>${mx}個</b>。`, figViews(F, S)),
      "真上から見たマス目(たて2・横3)をかいて、1マスずつ「何個まで積めるか」を書きこもう。正面の図はたての列の高さ、右の図は横の行の高さだよ。",
      "1つのマスに積めるのは、正面の図のその列の高さと、右の図のその行の高さの 小さいほうまで。大きいほうまで積むと、どちらかの図と合わなくなる。"),
      "見た図から 積み方を考える", "ジャンプのぎゃくだよ。真上から見た図をノートにかいて、正面の図にも右の図にも合うように、なるべく多く積んでみよう。");
  }

  /* ---------- 25 円と球 ---------- */
  function enKyu(lv) {
    const G = "円と球";
    if (lv === 1) {
      const r = ri(2, 9), n = ri(3, 7), ans = 2 * r * n;
      return build(G, 1, `半径${r}cmのボールを、図のように箱の中に横一列に${n}個、ぴったり入れました。<br>箱の横の長さ(内がわ)は何cmですか。`,
        ans, [r * n, 2 * r * n + 2 * r, 2 * r * (n - 1), r * (n + 1), 4 * r * n], "cm",
        `ボール1個のはばは直径で、半径×2＝${2 * r}cm。それが${n}個分なので ${2 * r}×${n}＝<b>${ans}cm</b>。`, figBalls(1, n));
    }
    if (lv === 2) {
      const r = ri(2, 8), a = ri(2, 3), b = ri(3, 5), W = 2 * r * b, H = 2 * r * a;
      if (Math.random() < 0.5) return withAim(zHinted(build(G, 2, `同じ大きさのボールを、図のように箱の中にぴったり入れました(たて${a}個・横${b}個)。箱の横の長さ(内がわ)は${W}cmです。<br>ボール1個の<b>半径</b>は何cmですか。`,
        r, zSpread(r, [2 * r, W / a, W / b, r + 1, r - 1, W / (2 * a)]), "cm",
        `横に${b}個ならんで${W}cmなので、直径は ${W}÷${b}＝${2 * r}cm。半径は直径の半分で <b>${r}cm</b>。`, figBalls(a, b)),
        "箱の横の長さは、ボールの直径いくつ分かな。",
        `使うのは横にならんだ${b}個だけ(たての${a}個は使わない)。先に直径を出してから、半径にしよう。`),
        "ぎゃくに聞かれている", "ステップのぎゃくだよ。箱の横の長さ → ボール1このはば → 半径 のじゅんに もどって考えよう。");
      const ans = 2 * (W + H);
      return withAim(zHinted(build(G, 2, `半径${r}cmのボールを、図のように箱の中にぴったり入れました(たて${a}個・横${b}個)。<br>箱のまわりの長さ(内がわ)は何cmですか。`,
        ans, zSpread(ans, [W + H, r * (a + b) * 2, ans + 4 * r, ans / 2 + 2 * r, 2 * ans]), "cm",
        `直径は${2 * r}cm。横は ${2 * r}×${b}＝${W}cm、たては ${2 * r}×${a}＝${H}cm。(${W}＋${H})×2＝<b>${ans}cm</b>。`, figBalls(a, b)),
        "まず直径を出そう。箱の横とたては、それぞれ直径いくつ分かな。",
        `横は直径${b}こ分、たては直径${a}こ分。まわりは 横＋たて＋横＋たて だよ。`),
        "たてにも横にも ならんでいる", "箱を上から見た図をノートにかいて、横の辺とたての辺に、ボールがいくつずつ ならぶか書きこもう。");
    }
    // 中心を通るようにならべた円: となりの中心どうしは「半径」1つ分(直径とまちがえやすい)
    const r = ri(2, 9), n = ri(4, 9), ans = r * (n + 1);
    // 解説の図: アからイまでを、半径1つ分ずつの区切り(赤と青)に分ける
    const R = 24, P = 18, cy = P + R, Wd = R * (n + 1) + 2 * P, yb = cy + R + 14;
    let g = `<line x1="${P}" y1="${cy}" x2="${Wd - P}" y2="${cy}" stroke="#c0392b" stroke-width="1.6" stroke-dasharray="5 3"/>`;
    for (let i = 0; i < n; i++) g += `<circle cx="${P + R + i * R}" cy="${cy}" r="${R}" fill="none" stroke="#1d2b4f" stroke-width="2"/><circle cx="${P + R + i * R}" cy="${cy}" r="2.6" fill="#c0392b"/><line x1="${P + R + i * R}" y1="${cy}" x2="${P + R + i * R}" y2="${yb}" stroke="#9aa3b5" stroke-width="1" stroke-dasharray="2 2"/>`;
    for (let j = 0; j <= n; j++) { const xa = P + j * R, col = j % 2 ? "#2b6cff" : "#c0392b"; g += `<line x1="${xa + 1}" y1="${yb}" x2="${xa + R - 1}" y2="${yb}" stroke="${col}" stroke-width="5"/><text x="${xa + R / 2}" y="${yb + 16}" font-size="12" font-weight="800" text-anchor="middle" fill="${col}">${r}</text>`; }
    g += `<text x="${P - 4}" y="${cy + 5}" font-size="15" font-weight="800" text-anchor="end" fill="#c0392b">ア</text><text x="${Wd - P + 4}" y="${cy + 5}" font-size="15" font-weight="800" fill="#c0392b">イ</text>`;
    const exFig = SV(Wd, yb + 22, g, Math.min(Wd * 1.1, 400)) + `<div class="figcap">赤や青の区切り1つが、半径の${r}cm</div>`;
    return withAim(zHinted(build(G, 3, `半径${r}cmの円を、図のように、となりの円の<b>中心を通るように</b>${n}個ならべました。<br>アからイまでの長さは何cmですか。`,
      ans, zSpread(ans, [2 * r * n, r * n, r * (n + 2), r * (n - 1), 2 * r * (n + 1)]), "cm",
      `となりの円の中心どうしは、半径1つ分の${r}cmはなれている。中心から中心までが${n - 1}つ分で${r * (n - 1)}cm、両はしに半径1つずつ。${r}×${n - 1}＋${r}×2＝<b>${ans}cm</b>。<div>${exFig}</div>`, figChain(n)),
      "となりどうしの円の中心は、何cmはなれているかな。図の中で、中心から中心まで線を引いてみよう。",
      "中心どうしは 半径1つ分(直径ではない)。それが何こあるか数えて、両はしの はみ出した半径もたそう。"),
      "円が かさなっている", "ジャンプのように「直径いくつ分」では数えられないよ。アからイまでを、同じ長さの区切りに分けられないかな?");
  }

  /* ---------- 26 サイコロ ---------- */
  const DIE = ["#ffffff", "#eef2f7", "#dbe3ee"];
  function dieT() { const t = ri(1, 6), f = pick([1, 2, 3, 4, 5, 6].filter(x => x !== t && x !== 7 - t)), r = pick([1, 2, 3, 4, 5, 6].filter(x => ![t, 7 - t, f, 7 - f].includes(x))); return [t, f, r]; }
  const ROLL = { "右": ([t, f, r]) => [7 - r, f, t], "左": ([t, f, r]) => [r, f, 7 - t], "おく": ([t, f, r]) => [f, 7 - t, r], "手前": ([t, f, r]) => [7 - f, t, r] };
  function saikoro(lv) {
    const G = "サイコロ", N6 = [1, 2, 3, 4, 5, 6], ord = arr => arr.slice().sort((a, b) => a - b), note = "サイコロは、向かい合う面の目をたすと7になります。";
    const face = "(図の左下に見える面が正面、右下に見える面が右の面)";
    if (lv === 1) {
      const d = dieT(), fig = iso([{ x: 0, y: 0, z: 0, t: d, col: DIE }], 56, 150);
      if (Math.random() < 0.4) {
        const ans = 7 - d[0];
        return buildStr(G, 1, `${note}<br>図のサイコロで、ゆかについている面(下の面)の目はいくつですか。`, String(ans), N6.filter(v => v !== ans).map(String),
          `上の面は${d[0]}。下の面は上の面と向かい合っているので 7−${d[0]}＝<b>${ans}</b>。`, fig, ord);
      }
      const ans = 21 - sum(d);
      return build(G, 1, `${note}<br>図のサイコロで、<b>見えていない3つの面</b>の目をたすといくつですか。`, ans, [sum(d), 21, ans + 1, ans - 1, 7], "",
        `サイコロの目は全部で 1＋2＋3＋4＋5＋6＝21。見えている面は ${d.join("＋")}＝${sum(d)}。21−${sum(d)}＝<b>${ans}</b>。(7−${d[0]}、7−${d[1]}、7−${d[2]} をたしても同じ)`, fig);
    }
    if (lv === 2) {   // まっすぐ積んだサイコロの かくれた面: 下の何個かは 上下の2面(＝7)が両方かくれる
      const n = ri(2, 4), t = ri(1, 6), ans = 7 * n - t, cubes = [];
      for (let z = 0; z < n; z++) cubes.push({ x: 0, y: 0, z, t: z === n - 1 ? [t] : null, col: DIE });
      // 解説の図: 横から見たところ。赤い線が かくれた面(くっついたところは 上と下の2つの面)
      const s = 34, p = 24, x0 = 12; let g = `<line x1="2" y1="${p + n * s}" x2="${x0 + s + 10}" y2="${p + n * s}" stroke="#9aa3b5" stroke-width="3"/><text x="${x0 + s / 2}" y="${p - 7}" font-size="14" font-weight="800" text-anchor="middle" fill="#1d2b4f">上は${t}</text>`;
      for (let i = 0; i < n; i++) {
        const y = p + (n - 1 - i) * s;
        g += `<rect x="${x0}" y="${y}" width="${s}" height="${s}" rx="5" fill="#fff" stroke="#1d2b4f" stroke-width="2"/><line x1="${x0 + 5}" y1="${y + s - 4}" x2="${x0 + s - 5}" y2="${y + s - 4}" stroke="#c0392b" stroke-width="3.5"/>` +
          (i < n - 1 ? `<line x1="${x0 + 5}" y1="${y + 4}" x2="${x0 + s - 5}" y2="${y + 4}" stroke="#c0392b" stroke-width="3.5"/>` : "") +
          `<text x="${x0 + s + 8}" y="${y + s / 2 + 5}" font-size="14" font-weight="800" fill="#c0392b">${i < n - 1 ? "上と下で 7" : `下は 7−${t}＝${7 - t}`}</text>`;
      }
      const exFig = SV(x0 + s + 140, p + n * s + 6, g, 190) + `<div class="figcap">横から見たところ。赤い線が かくれた面</div>`;
      return withAim(zHinted(build(G, 2, `${note}<br>同じサイコロを${n}個、図のようにまっすぐ積みました。いちばん上の面の目は${t}です。<br>ゆかについている面と、サイコロどうしがくっついている面の目を、全部たすといくつですか。`,
        ans, zSpread(ans, [7 * n, 7 * (n - 1), 7 * (n - 1) + t, 7 * n + t, 7 - t, ans + 1]), "",
        `下の${n - 1}個は、上の面と下の面(向かい合う面)が両方かくれているので1個につき7。いちばん上の1個は下の面だけで 7−${t}＝${7 - t}。7×${n - 1}＋${7 - t}＝<b>${ans}</b>。<div>${exFig}</div>`, iso(cubes, 40, 110)),
        "かくれている面はどこかな。ゆかについている面と、くっついている面を、サイコロ1個ずつ見ていこう。",
        `下の${n - 1}個は、上の面と下の面が両方かくれている。向かい合う2つの面をたすと7だね。いちばん上の1個は どこがかくれているかな。`),
        "サイコロが 積みかさなっている", "かくれている面に しるしをつけた図を ノートにかこう。サイコロ1こずつ見ると、しるしの面は どことどこかな?");
    }
    // 転がす: 2〜3回。すぐ前と反対の向き(右→左など)には転がさない(もとにもどるだけの問題にしない)
    const BACK = { "右": "左", "左": "右", "おく": "手前", "手前": "おく" }, path = [], len = ri(2, 3);
    while (path.length < len) { const m = pick(Object.keys(ROLL)); if (!path.length || BACK[m] !== path[path.length - 1]) path.push(m); }
    let d = dieT(); const d0 = d.slice(), st = [d0];
    path.forEach(m => { d = ROLL[m](d); st.push(d); });
    // 解説の表: たおすたびの 上・正面・右の目(さいごの上の目に色)
    const td = (v, hit) => `<td${hit ? ' class="hit"' : ""}>${v}</td>`;
    const tb = `<table class="ttab"><tr><th></th><th>はじめ</th>${path.map(m => `<th>${m}へ</th>`).join("")}</tr>` +
      ["上", "正面", "右"].map((nm, k) => `<tr><th>${nm}</th>${st.map((s, i) => td(s[k], !k && i === st.length - 1)).join("")}</tr>`).join("") + `</table>`;
    return withAim(zHinted(buildStr(G, 3, `${note}<br>図のサイコロ${face}を、マス目の上で <b>${path.map(m => m + "へ").join("、")}</b> の順に1回ずつたおして転がします。<br>さいごに、上の面の目はいくつですか。`,
      String(d[0]), N6.filter(v => v !== d[0]).map(String),
      `たおすと、たおした向きの面が下になり、反対がわの面が上に来る。上・正面・右を書きながら進める。${tb}答えは <b>${d[0]}</b>。`, iso([{ x: 0, y: 0, z: 0, t: d0, col: DIE }], 56, 150), ord),
      "上・正面・右の3つの目を書いておいて、1回たおすごとに書きかえよう。",
      "たおすと、たおした向きにあった面が下に、その反対がわの面が上に来る。見えない面の目は、7からひいて出せるよ。"),
      "転がすと 面の場所がかわる", "頭の中だけで回すと まちがえやすいよ。たおすたびに、どの面が上に来るかを 図にかいて たしかめよう。");
  }

  /* ---------- 27 あまりの問題 ---------- */
  function amari(lv) {
    const G = "あまりの問題";
    if (lv === 1) {
      if (Math.random() < 0.5) {
        let k, N; do { k = ri(3, 8); N = ri(20, 70); } while (N % k === 0); const q = Math.floor(N / k);
        return build(G, 1, `${N}人の子どもが、1きゃくに${k}人ずつ長いすにすわります。<br>全員がすわるには、長いすは何きゃくいりますか。`, q + 1, [q, q + 2, N % k, k], "きゃく",
          `${N}÷${k}＝${q}あまり${N % k}。あまった${N % k}人もすわるので、もう1きゃくいる。${q}＋1＝<b>${q + 1}きゃく</b>。`);
      }
      let p, M; do { p = 10 * ri(3, 15); M = 100 * ri(3, 10); } while (M % p === 0 || M < 2 * p); const q = Math.floor(M / p);
      return build(G, 1, `1さつ${p}円のノートを、${M}円で買えるだけ買います。<br>ノートは何さつ買えますか。`, q, [q + 1, q - 1, M % p, q + 2], "さつ",
        `${M}÷${p}＝${q}あまり${M % p}。あまりの${M % p}円では1さつ買えないので <b>${q}さつ</b>。`);
    }
    if (lv === 2) {
      const k = ri(3, 9), r = ri(1, k - 1), N = ri(40, 120), ans = Math.floor((N - r) / k) + 1;
      return build(G, 2, `1から${N}までの整数のうち、<b>${k}でわると${r}あまる数</b>は何個ありますか。`, ans,
        [Math.floor(N / k), Math.floor(N / k) + 1, ans - 1, ans + 1, Math.floor((N - r) / k)], "個",
        `${k}でわると${r}あまる数は ${r}、${r + k}、${r + 2 * k}、… と${k}ずつふえる。${N}までに、はじめの${r}と、そのあと${k}ずつ${Math.floor((N - r) / k)}回ふえる分があるので ${Math.floor((N - r) / k)}＋1＝<b>${ans}個</b>。`);
    }
    for (;;) {
      const a = ri(3, 9), b = ri(3, 9); if (a === b) continue;
      const ra = ri(1, a - 1), rb = ri(1, b - 1); let x = 0;
      for (let t = 1; t <= 150; t++) if (t % a === ra && t % b === rb) { x = t; break; }
      if (x < 12 || x > 99) continue;
      const L = a * b / gcd(a, b), list = []; for (let t = ra; t <= x; t += a) list.push(t);
      return build(G, 3, `<b>${a}でわると${ra}あまり、${b}でわると${rb}あまる</b>整数のうち、いちばん小さい数は何ですか。`, x,
        [x + L, L + ra, L + rb, x - a, x + a, a * b + ra], "",
        `${a}でわると${ra}あまる数を、小さい順に書き出す:${list.join("、")}…。このうち${b}でわると${rb}あまる、いちばん小さい数は <b>${x}</b>。`);
    }
  }

  /* ---------- 28 順番(前から・後ろから・間) ---------- */
  function junban(lv, kind) {   // kind: easy.js の型(total = 全部で何人)。lv3 は total をうけとったら「全部で何人」にする
    const G = "順番";
    if (lv === 1) {
      if (Math.random() < 0.5) {
        const a = ri(4, 15), b = ri(4, 15), ans = a + b - 1;
        return build(G, 1, `子どもが1列にならんでいます。ゆうきさんは前から${a}番目で、後ろから${b}番目です。<br>子どもは全部で何人いますか。`, ans, [a + b, a + b - 2, a + b + 1, Math.abs(a - b) + 1], "人",
          `前から${a}人(ゆうきさんまで)と、後ろから${b}人(ゆうきさんまで)をたすと、ゆうきさんを2回数えている。${a}＋${b}−1＝<b>${ans}人</b>。`);
      }
      const N = ri(15, 35), a = ri(3, N - 3), ans = N - a + 1;
      return build(G, 1, `${N}人が1列にならんでいます。ゆうきさんは前から${a}番目です。<br>ゆうきさんは後ろから何番目ですか。`, ans, [N - a, N - a + 2, N - a - 1, a + 1], "番目",
        `ゆうきさんより後ろには ${N}−${a}＝${N - a}人いる。ゆうきさんはそのすぐ前なので、後ろから ${N - a}＋1＝<b>${ans}番目</b>。`);
    }
    if (lv === 2) {
      if (Math.random() < 0.5) {
        const a = ri(3, 12), b = a + ri(4, 15), ans = b - a - 1;
        return build(G, 2, `1列にならんでいます。Aさんは前から${a}番目、Bさんは前から${b}番目です。<br>AさんとBさんの<b>間</b>には何人いますか。`, ans, [b - a, b - a + 1, b - a - 2, a + b], "人",
          `${b}−${a}＝${b - a} は「AさんからBさんまで何人分進むか」。その中にBさん本人が入っているので、間の人数は ${b - a}−1＝<b>${ans}人</b>。`);
      }
      const a = ri(3, 12), g = ri(3, 12), ans = a + g + 1;
      return build(G, 2, `1列にならんでいます。Aさんは前から${a}番目です。BさんはAさんより後ろにいて、AさんとBさんの間には${g}人います。<br>Bさんは前から何番目ですか。`, ans, [a + g, a + g + 2, a + g - 1, g + 1], "番目",
        `Aさんまでで${a}人、間に${g}人、そのすぐ後ろがBさん。${a}＋${g}＋1＝<b>${ans}番目</b>。`);
    }
    if (kind !== "total" && Math.random() < 0.5) {
      let N, a, b; do { N = ri(25, 45); a = ri(4, 15); b = ri(4, 15); } while (N - a - b < 2);
      const ans = N - a - b;
      const q = build(G, 3, `${N}人が1列にならんでいます。Aさんは前から${a}番目、Bさんは後ろから${b}番目で、BさんはAさんより後ろにいます。<br>AさんとBさんの間には何人いますか。`, ans, [ans + 1, ans - 1, ans + 2, N - a, N - b], "人",
        `Bさんは前から ${N}−${b}＋1＝${N - b + 1}番目。間の人数は ${N - b + 1}−${a}−1＝<b>${ans}人</b>。` +
        Q._e.figLine(["o", ".", "*A", "o", ".", "o", "*B", ".", "o"], [{ a: 0, b: 2, t: `前から${a}番目`, up: true }, { a: 6, b: 8, t: `後ろから${b}番目`, up: true }, { a: 3, b: 5, t: "?人" }]));
      q.hints = ["○を1列にかいて、AさんとBさんに印をつけよう。", `まず、Bさんが前から何番目かを出そう。後ろから${b}番目の人は、前から数えると${N}−${b}＋1番目。`];
      return withAim(q, "前からと後ろからがまざっている", "前から数えた番号と、後ろから数えた番号は、そのままではくらべられないよ。数え方を1つにそろえよう。");
    }
    const a = ri(3, 12), b = ri(3, 12), g = ri(3, 15), ans = a + g + b;
    const q = build(G, 3, `1列にならんでいます。Aさんは前から${a}番目、Bさんは後ろから${b}番目で、AさんとBさんの間には${g}人います(BさんのほうがAさんより後ろ)。<br>全部で何人ならんでいますか。`, ans,
      [ans - 1, pick([a + b, a + g + 1, ans + 2, ans + 1])], "人",   // まちがい: ステップと同じく1ひく と、間をわすれる・Bさんの前から の番号 など1つ。のこりは近い数
      `前からAさんまでで${a}人、間に${g}人、Bさんから後ろのはしまでで${b}人。だれも重なっていないので ${a}＋${g}＋${b}＝<b>${ans}人</b>。` +
      Q._e.figLine(["o", ".", "*A", "o", ".", "o", "*B", ".", "o"], [{ a: 0, b: 2, t: `前から${a}人`, up: true }, { a: 3, b: 5, t: `間に${g}人` }, { a: 6, b: 8, t: `後ろから${b}人`, up: true }]) +
      `<div class="figcap">3つのまとまりは、かさなっていない</div>`);
    q.hints = [`○を1列にかいて、「前からAさんまで」「間の${g}人」「Bさんから後ろまで」の3つに分けよう。`, `Aさんは「前から${a}人」に、Bさんは「後ろから${b}人」に入っている。3つのまとまりは重なっていないよ。`];
    return withAim(q, "かさなるか、かさならないか", "いつも1ひけばよいとはかぎらないよ。○の図をかいて、2回数える人がいるか たしかめよう。");
  }

  /* ---------- 29 展開図(組み立てたときに向かい合う面) ---------- */
  // 立方体の展開図11種類。[x, y] はマスの位置
  const NETS = [
    ...[[0, 0], [0, 1], [0, 2], [0, 3], [1, 1], [1, 2]].map(([a, b]) => [[a, 0], [0, 1], [1, 1], [2, 1], [3, 1], [b, 2]]),
    ...[1, 2, 3].map(c => [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [c, 2]]),
    [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]],
    [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]],
  ];
  // 立方体を展開図の上で転がすと、各マスにどの面がつくかがわかる(0と1、2と3、4と5が向かい合う)
  function fold(cells) {
    const key = (x, y) => x + "," + y, idx = new Map(cells.map((c, i) => [key(...c), i])), face = cells.map(() => -1);
    const MV = [[1, 0, s => [s[4], s[5], s[2], s[3], s[1], s[0]]], [-1, 0, s => [s[5], s[4], s[2], s[3], s[0], s[1]]],
      [0, 1, s => [s[3], s[2], s[0], s[1], s[4], s[5]]], [0, -1, s => [s[2], s[3], s[1], s[0], s[4], s[5]]]];
    const st = [[0, [0, 1, 2, 3, 4, 5]]]; face[0] = 0;
    while (st.length) {
      const [i, s] = st.pop(), [x, y] = cells[i];
      for (const [dx, dy, f] of MV) { const j = idx.get(key(x + dx, y + dy)); if (j !== undefined && face[j] < 0) { const t = f(s); face[j] = t[0]; st.push([j, t]); } }
    }
    return face;
  }
  const VNETS = NETS.filter(n => new Set(fold(n)).size === 6);
  function turnNet(cells) {
    let c = cells.map(q => q.slice()); for (let r = ri(0, 3); r > 0; r--) c = c.map(([x, y]) => [-y, x]); if (Math.random() < 0.5) c = c.map(([x, y]) => [-x, y]);
    const mx = Math.min(...c.map(q => q[0])), my = Math.min(...c.map(q => q[1])); return c.map(([x, y]) => [x - mx, y - my]);
  }
  function figNet(cells, lab, hl) {
    const s = 46, p = 6, W = (Math.max(...cells.map(c => c[0])) + 1) * s + 2 * p, H = (Math.max(...cells.map(c => c[1])) + 1) * s + 2 * p;
    const b = cells.map(([x, y], i) => `<rect x="${p + x * s}" y="${p + y * s}" width="${s}" height="${s}" fill="${hl && hl.includes(i) ? "#ffe08a" : "#fff"}" stroke="#1d2b4f" stroke-width="2.2"/>` +
      (lab[i] ? `<text x="${p + x * s + s / 2}" y="${p + y * s + s / 2}" font-size="22" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="${lab[i] === "?" ? "#c0392b" : "#1d2b4f"}">${lab[i]}</text>` : "")).join("");
    return SV(W, H, b, Math.min(W * 1.2, 280));
  }
  function tenkai(lv) {
    const G = "展開図", pool = lv === 1 ? VNETS.slice(0, 6) : VNETS;   // かんたんは1-4-1の形(十字に近い)
    for (;;) {
      const cells = turnNet(pick(pool)), face = fold(cells), q = ri(0, 5), o = face.indexOf(face[q] ^ 1), lab = cells.map(() => "");
      const [dx, dy] = [Math.abs(cells[q][0] - cells[o][0]), Math.abs(cells[q][1] - cells[o][1])], straight = (dx === 2 && dy === 0) || (dx === 0 && dy === 2);
      if (lv === 1 && !straight && Math.random() < 0.7) continue;   // かんたんは「1つとばし」が多め
      if (lv === 2 && straight && Math.random() < 0.6) continue;    // ふつうはジグザグの向かい合いが多め
      if (lv <= 2) {
        const pairs = shuffle([[1, 6], [2, 5], [3, 4]]).map(shuffle), val = f => pairs[f >> 1][f & 1], ans = val(face[q]);
        lab[q] = "?"; lab[o] = String(val(face[o]));
        shuffle([0, 1, 2, 3, 4, 5].filter(i => i !== q && i !== o)).slice(0, lv).forEach(i => lab[i] = String(val(face[i])));
        return withAim(zHinted(buildStr(G, lv, `下の図は、サイコロの展開図です。サイコロは、向かい合う面の目をたすと7になります。<br>「?」の面に入る目はいくつですか。`,
          String(ans), [1, 2, 3, 4, 5, 6].filter(v => v !== ans).map(String),
          `組み立てると、「?」の面と向かい合うのは ${lab[o]} の面(色をつけた面)。7−${lab[o]}＝<b>${ans}</b>。${figNet(cells, lab, [q, o])}${straight ? "まっすぐならんだ3つの面の両はしは向かい合う。" : "まっすぐでなくても、ジグザグに1つとばした面が向かい合うことがある。"}`,
          figNet(cells, lab), arr => arr.slice().sort((a, b) => a - b)),
          "「?」の面と 辺でくっついている面はどれかな。となり合う面は、組み立てても向かい合わないよ。",
          straight ? "まっすぐ3つならんだ面の両はし(1つとばし)は、組み立てると向かい合う。" : "まっすぐでなくても、かいだんのように1つずつずらして、1つとばした面が向かい合うことがあるよ。"),
          "いろいろな形の展開図", "「?」の面をゆかにおいて、まわりの面を おり上げていくつもりで組み立てよう。さいごに ふたになる面はどれかな?");
      }
      // むずかしい: 向かい合う面の和がどこも同じ(その和は書いていない)
      let S, v; do { S = ri(9, 20); const a = ri(1, S - 1), b = ri(1, S - 1), c = ri(1, S - 1); v = [a, S - a, b, S - b, c, S - c]; } while (new Set(v).size < 6);
      const k = pick([0, 1, 2].filter(t => t !== face[q] >> 1)), x = face.indexOf(2 * k), y = face.indexOf(2 * k + 1), ans = S - v[face[o]];
      lab[q] = "?"; lab[o] = String(v[face[o]]); lab[x] = String(v[2 * k]); lab[y] = String(v[2 * k + 1]);
      const near = [0, 1, 2, 3, 4, 5].filter(i => ![q, o, x, y].includes(i));
      return withAim(zHinted(build(G, 3, `下の図は立方体の展開図で、面に数が書いてあります(書いていない面もあります)。組み立てたとき、<b>向かい合う面の数の和はどれも同じ</b>になります。<br>「?」の面の数はいくつですか。`,
        ans, zSpread(ans, [7 - v[face[o]], S - v[2 * k], S - v[2 * k + 1], v[2 * k] + v[2 * k + 1] + v[face[o]], ans + 1, near.length ? v[face[near[0]]] : ans + 2]), "",
        `組み立てると ${lab[x]} と ${lab[y]} が向かい合うので、向かい合う面の和は ${lab[x]}＋${lab[y]}＝${S}。「?」と向かい合うのは ${lab[o]} の面なので ${S}−${lab[o]}＝<b>${ans}</b>。${figNet(cells, lab, [q, o, x, y])}`,
        figNet(cells, lab)),
        "数が書いてある面のうち、組み立てると向かい合う2つの面をさがして、その和を出そう。",
        "「?」と向かい合う面を見つけて、さっきの和からひこう。和は7とはかぎらないよ。"),
        "向かい合う面の和が わからない", "サイコロとちがって、和がいくつか 書いていないよ。ジャンプと同じように組み立てて、まず和を図の中から見つけよう。");
    }
  }

  /* ---------- 30 数のならび(きまりを見つける・2だんかいのヒントつき) ---------- */
  const chainHTML = (s, lab, qi) => `<div class="chain">${s.map((v, i) => `${i ? `<i>${lab ? `<small>${lab[i - 1]}</small>` : ""}→</i>` : ""}<b${i === qi ? ' class="q"' : ""}>${i === qi ? "?" : v}</b>`).join("")}</div>`;
  const NARABI = {
    1: [
      () => { const a = ri(1, 9), s = [a]; for (let k = 1; k < 6; k++) s.push(s[k - 1] + k); return { s, lab: [1, 2, 3, 4, 5].map(k => "+" + k), h: ["となりの数との「ちがい」を書いてみよう。", "ちがいは +1、+2、+3、+4 …と、1ずつ大きくなっている。"] }; },
      () => { const a = ri(1, 3), s = [a]; for (let k = 1; k < 6; k++) s.push(s[k - 1] * 2); return { s, lab: Array(5).fill("×2"), h: ["「ちがい」ではなく「何倍になっているか」を見てみよう。", "どれも、前の数の2倍になっている。"] }; },
      () => { const u = ri(4, 9), d = ri(1, u - 2), a = ri(d + 1, 12), s = [a]; for (let k = 1; k < 6; k++) s.push(k % 2 ? s[k - 1] + u : s[k - 1] - d); return { s, lab: [1, 2, 3, 4, 5].map(k => k % 2 ? "+" + u : "−" + d), h: ["ふえたり へったりしている。となりとの「ちがい」を書いてみよう。", `+${u} と −${d} をくり返している。`] }; },
    ],
    2: [
      () => { const a = ri(1, 2), s = [a]; for (let k = 1; k < 6; k++) s.push(s[k - 1] * 2 + 1); return { s, lab: Array(5).fill("×2+1"), h: ["前の数を何倍かして、少したしてみよう。", "前の数を2倍して、1をたしている。"] }; },
      () => { const a = ri(2, 3), s = [a]; for (let k = 1; k < 6; k++) s.push(s[k - 1] * 2 - 1); return { s, lab: Array(5).fill("×2−1"), h: ["前の数を何倍かして、少しひいてみよう。", "前の数を2倍して、1をひいている。"] }; },
      () => { const a = ri(1, 9), st = ri(2, 3), s = [a]; for (let k = 1; k < 6; k++) s.push(s[k - 1] + st * k); return { s, lab: [1, 2, 3, 4, 5].map(k => "+" + st * k), h: ["となりの数との「ちがい」を書いてみよう。", `ちがいは ${st}、${2 * st}、${3 * st} …と、${st}ずつ大きくなっている。`] }; },
      // fx: 解説に足す表(1つおきの2つのならびを、2だんに分けて見せる)
      () => { const a = ri(1, 4), m = pick([10, 5, 3]), s = []; for (let k = 0; k < 6; k++) s.push(k % 2 ? (a + (k - 1) / 2) * m : a + k / 2); return { s, lab: null, h: ["1つおきに見てみよう。", `1つおきに見ると「${a}、${a + 1}、${a + 2}…」と「${a * m}、${(a + 1) * m}…」の2つのならびがまざっている。`],
        fx: qi => `<table class="ttab">${[[0, "1・3・5番目"], [1, "2・4・6番目"]].map(([o, t]) => `<tr><th>${t}</th>${[o, o + 2, o + 4].map(i => `<td${i === qi ? ' class="hit"' : ""}>${s[i]}</td>`).join("")}</tr>`).join("")}</table>` }; },
    ],
    // シュートは種類ごとの aim(ポイントは 見てわかる様子だけ。きまりそのものは書かない)。fx は 解説に足す図
    3: [
      () => { const a = ri(1, 3), b = ri(a, 4), s = [a, b]; for (let k = 2; k < 6; k++) s.push(s[k - 1] + s[k - 2]); return { s, lab: null, h: ["となりどうしの2つの数をたしてみよう。", "どの数も、すぐ前の2つの数をたした数になっている。"],
        a: ["ちがいも 何倍も そろわない", "すぐ前の数だけでなく、その前の数も使えないかな? つづけてならんだ数を、くらべてみよう。"],
        fx: () => `<div class="seq">${[2, 3, 4, 5].map(k => `${s[k - 2]}＋${s[k - 1]}＝${s[k]}`).join("<br>")}</div>` }; },
      () => { const k0 = ri(1, 4), s = []; for (let k = 0; k < 6; k++) s.push((k0 + k) ** 2); return { s, lab: null, h: ["九九の中で、同じ数どうしをかけた答えをさがしてみよう。", `${k0}×${k0}、${k0 + 1}×${k0 + 1}、…と、同じ数を2回かけた数がならんでいる。`],
        a: ["ふえる数が、だんだん大きくなる", "数と数のあいだに、進み方を書きこもう。進み方のならびにも、きまりがないかな?"],
        fx: () => `<table class="ttab"><tr><th>ならんだ数</th>${s.map(v => `<td>${v}</td>`).join("")}</tr><tr><th>かけ算</th>${s.map((v, i) => `<td>${k0 + i}×${k0 + i}</td>`).join("")}</tr></table>` }; },
      () => { const a = ri(1, 9), s = [a]; for (let k = 1; k < 6; k++) s.push(s[k - 1] + 2 ** (k - 1)); return { s, lab: [1, 2, 4, 8, 16].map(v => "+" + v), h: ["となりの数との「ちがい」を書いてみよう。", "ちがいは 1、2、4、8 …と、2倍ずつになっている。"],
        a: ["ふえる数が、だんだん大きくなる", "数と数のあいだに、進み方を書きこもう。進み方のならびにも、きまりがないかな?"] }; },
      () => { const a = ri(1, 5), c = ri(1, 5), s = [a]; for (let k = 1; k < 6; k++) s.push(k % 2 ? s[k - 1] * 2 : s[k - 1] + c); return { s, lab: [1, 2, 3, 4, 5].map(k => k % 2 ? "×2" : "+" + c), h: ["2つの計算を交ごにくり返しているかも。となりどうしをくらべよう。", `×2 と +${c} を交ごにくり返している。`],
        a: ["ふえ方が、ばらばら", "となりへ進むたびに何をしたかを、矢じるしに書きこもう。いつも同じ計算かな?"] }; },
    ],
  };
  function narabi(lv) {
    const G = "数のならび", { s, lab, h, a: aim3, fx } = pick(NARABI[lv])(), x = Math.random(), qi = x < 0.6 ? 5 : x < 0.8 ? 4 : 3, ans = s[qi];
    const a1 = s[qi - 1], a0 = s[qi - 2];
    const q = build(G, lv, `数が、あるきまりでならんでいます。<br>「?」に入る数はいくつですか。`, ans,
      spreadW(ans, [a1 + (a1 - a0), a1 * 2, ans + 1, ans - 1, a1 + 2 * (a1 - a0), ans + (a1 - a0)]), "",
      `${h[1]}${chainHTML(s, lab, -1)}${fx ? fx(qi) : ""}答えは <b>${ans}</b>。`, chainHTML(s, null, qi));
    q.hints = h;
    // ヒントボタン: ステップ(lv1)は 進み方が書いていないこと、ジャンプ(lv2)は 見方をかえること、シュート(lv3)は 種類ごと
    return withAim(q, ...(lv === 1 ? ["進み方が書いていない", "数と数のあいだの矢じるしに、進み方を自分で書きこもう。進み方は、いつも同じかな?"]
      : lv === 2 ? ["ちがいがそろっていない", "きまりを見つけるには、「ちがい」「何倍か」「1つおき」と、見方をかえてためしてみよう。"] : aim3));
  }

  /* ---------- 31 てんびん(同じものを消す・おきかえる) ---------- */
  function figBal(L, R) {
    const side = (arr, cx) => {
      const wd = arr.map(t => typeof t === "number" ? 60 : 30); let x = cx - sum(wd) / 2;
      return arr.map((t, i) => { const mid = x + wd[i] / 2; x += wd[i];
        return typeof t === "number" ? `<rect x="${mid - 27}" y="16" width="54" height="26" rx="5" fill="#c9cfdd" stroke="#5a6380"/><text x="${mid}" y="35" font-size="15" font-weight="800" text-anchor="middle" fill="#1d2b4f">${t}g</text>`
          : `<text x="${mid}" y="41" font-size="25" text-anchor="middle">${t}</text>`; }).join("");
    };
    const pan = cx => `<path d="M${cx - 64} 46 Q${cx} 60 ${cx + 64} 46" fill="#e6e9f2" stroke="#5a6380" stroke-width="3"/><line x1="${cx}" y1="53" x2="${cx}" y2="78" stroke="#5a6380" stroke-width="3"/>`;
    return SV(330, 112, `${pan(85)}${pan(245)}<rect x="75" y="76" width="180" height="7" rx="3" fill="#5a6380"/><polygon points="165,82 149,110 181,110" fill="#8a94b0"/>${side(L, 85)}${side(R, 245)}`, 330);
  }
  function tenbin(lv) {
    const G = "てんびん", [A, B, C] = shuffle(["🍎", "🍊", "🍌", "🍇", "🍓", "🍐", "⭐"]), rep = (x, n) => Array(n).fill(x);
    if (lv === 1) {
      let a, b; do { a = ri(1, 4); b = ri(2, 5); } while (a >= b || gcd(a, b) > 1);
      const m = 5 * ri(2, 8), wA = b * m, wB = a * m;
      return build(G, 1, `てんびんが図のようにつりあっています。<br>${A}1個の重さが${wA}gのとき、${B}1個の重さは何gですか。`, wB,
        [wA * b / a, wA * a, wA, wA / b, wB + 10, wB - 10], "g",
        `左の${A}${a}個は ${wA}×${a}＝${wA * a}g。つりあっているので、右の${B}${b}個も${wA * a}g。${B}1個は ${wA * a}÷${b}＝<b>${wB}g</b>。`, figBal(rep(A, a), rep(B, b)));
    }
    // まちがいは「よくあるまちがい」から1〜2こを くじで(のこりは numChoices が 答えの上と下に ちらす)
    const some = (ws, ans) => shuffle([...new Set(ws)].filter(w => Number.isInteger(w) && w > 0 && w !== ans)).slice(0, ri(1, 2));
    if (lv === 2) {
      let wA, wB; do { wA = 10 * ri(4, 12); wB = 10 * ri(2, 9); } while (wB === 2 * wA);   // ヒントの「${A}2個で□g」が答えと同じ数にならないように
      if (Math.random() < 0.5) {
        const P = wA + wB, Q = 2 * wA;
        const q = build(G, 2, `2つのてんびんが、図のようにつりあっています。<br>${B}1個の重さは何gですか。`, wB, some([Q - P, P / 2, Q / 2, wA, P - Q].filter(v => v % 10 === 0), wB), "g",
          `下のてんびんで ${A}2個が${Q}g なので、${A}1個は ${Q}÷2＝${Q / 2}g。上のてんびんの「${A}${B}」から${A}の${Q / 2}gを消すと、${B}は ${P}−${Q / 2}＝<b>${wB}g</b>。` +
            `<br>(上のてんびんの${A}を、${Q / 2}gのおもりに おきかえた図)<div style="text-align:center">${figBal([Q / 2, B], [P])}</div>`,
          figBal([A, B], [P]) + figBal([A, A], [Q]));
        q.hints = [`先に、下のてんびんを見よう。${A}2個で${Q}g。${A}1個は何g?`, `上のてんびんの${A}${B}から、${A}1個分の重さを取ると、${B}1個の重さがのこるよ。`];
        return withAim(q, "てんびんが2つある", "2つのてんびんを、1つずつ使おう。どちらのてんびんなら、すぐに1個の重さがわかるかな?");
      }
      const P = wA + wB, Q = wA + 2 * wB;
      const q = build(G, 2, `2つのてんびんが、図のようにつりあっています。<br>${B}1個の重さは何gですか。`, wB, some([P / 2, Q / 3, wA, Q - wA, wB * 2].filter(v => v % 10 === 0), wB), "g",
        `2つのてんびんをくらべると、同じ「${A}${B}」を消して、ちがうのは${B}1個だけ。${Q}−${P}＝<b>${wB}g</b>。` +
          `<br>(下のてんびんの 左の皿から${A}${B}を、右の皿から${P}gを とっても、つりあったまま)<div style="text-align:center">${figBal([B], [Q - P])}</div>`,
        figBal([A, B], [P]) + figBal([A, B, B], [Q]));
      q.hints = ["2つのてんびんの左の皿をくらべよう。ちがうのは何?", `同じ${A}${B}の分を取ると、のこりは${B}1個。2つの重さのちがいが、${B}1個の重さだよ。`];
      return withAim(q, "どちらのてんびんにも2しゅるい", "1つのてんびんだけでは、重さは出せないね。2つのてんびんを ならべて見ると、何かわからないかな?");
    }
    let a, b, c, d; do { a = ri(1, 3); b = ri(2, 4); c = ri(1, 3); d = ri(2, 4); } while (a >= b || c >= d || gcd(a, b) > 1 || gcd(c, d) > 1);
    const u = 5 * ri(1, 6), W = a * c * u, O = a * d * u, Aw = b * d * u;
    // 1個で わる式(÷1)は書かない
    const q3 = build(G, 3, `2つのてんびんが、図のようにつりあっています。${C}1個の重さは${W}gです。<br>${A}1個の重さは何gですか。`, Aw,
      some([O, W * b / a, W * d, b * O], Aw), "g",
      `${C}を使って順におきかえる。下のてんびん: ${B}${c}個＝${C}${d}個＝${W}×${d}＝${W * d}g${c > 1 ? ` なので、${B}1個は ${W * d}÷${c}＝${O}g` : ""}。上のてんびん: ${A}${a}個＝${B}${b}個＝${O}×${b}＝${a > 1 ? `${O * b}g なので、${A}1個は ${O * b}÷${a}＝<b>${Aw}g</b>` : `<b>${Aw}g</b>`}。`,
      figBal(rep(A, a), rep(B, b)) + figBal(rep(B, c), rep(C, d)));
    q3.hints = [`下のてんびんから、${B}1個の重さを出そう。${C}${d}個で何g?`, `つぎに上のてんびん。${B}${b}個の重さが、${A}${a}個の重さと同じだよ。`];
    return q3;
  }

  /* ---------- 32 道順(右と上だけ・かどに数を書きこむ) ---------- */
  function roadCount(m, n, bl, av) {   // bl: 通れない道 / av: 通れないかど
    const N = []; for (let i = 0; i <= m; i++) { N[i] = []; for (let j = 0; j <= n; j++) {
      if (!i && !j) { N[i][j] = 1; continue; }
      if (av && av[0] === i && av[1] === j) { N[i][j] = 0; continue; }
      let v = 0;
      if (i > 0 && !(bl && bl.d === "r" && bl.i === i - 1 && bl.j === j)) v += N[i - 1][j];
      if (j > 0 && !(bl && bl.d === "u" && bl.i === i && bl.j === j - 1)) v += N[i][j - 1];
      N[i][j] = v;
    } }
    return N;
  }
  const ways = (m, n) => roadCount(m, n)[m][n];
  function figRoad(m, n, bl, N, mk) {
    const s = 52, p = 30, W = m * s + 2 * p, H = n * s + 2 * p, X = i => p + i * s, Y = j => p + (n - j) * s; let b = "", ex = "";
    for (let j = 0; j <= n; j++) for (let i = 0; i < m; i++) if (!(bl && bl.d === "r" && bl.i === i && bl.j === j)) b += `<line x1="${X(i)}" y1="${Y(j)}" x2="${X(i + 1)}" y2="${Y(j)}"/>`;
    for (let i = 0; i <= m; i++) for (let j = 0; j < n; j++) if (!(bl && bl.d === "u" && bl.i === i && bl.j === j)) b += `<line x1="${X(i)}" y1="${Y(j)}" x2="${X(i)}" y2="${Y(j + 1)}"/>`;
    if (bl) {
      const [x1, y1, x2, y2] = bl.d === "r" ? [X(bl.i), Y(bl.j), X(bl.i + 1), Y(bl.j)] : [X(bl.i), Y(bl.j), X(bl.i), Y(bl.j + 1)];
      ex += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#c0392b" stroke-width="2" stroke-dasharray="3 4"/><text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 + 7}" font-size="20" font-weight="900" text-anchor="middle" fill="#c0392b">×</text>`;
    }
    const isMk = (i, j) => mk && mk.p[0] === i && mk.p[1] === j;
    if (N) for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) {
      if (isMk(i, j) && mk.t === "avoid") continue;
      ex += `<circle cx="${X(i)}" cy="${Y(j)}" r="12" fill="#fff" stroke="#e08a00" stroke-width="1.5"/><text x="${X(i)}" y="${Y(j) + 5}" font-size="13" font-weight="800" text-anchor="middle" fill="#b35a00">${N[i][j]}</text>`;
    }
    else ex += `<text x="${X(0) - 6}" y="${Y(0) + 26}" font-size="22" text-anchor="middle">🤖</text><text x="${X(m) + 8}" y="${Y(n) - 6}" font-size="22" text-anchor="middle">🏁</text>`;
    if (mk) { const x = X(mk.p[0]), y = Y(mk.p[1]);
      ex += mk.t === "via" ? (N ? "" : `<circle cx="${x}" cy="${y}" r="8" fill="#2b6cff" stroke="#fff" stroke-width="2"/>`)
        : `<circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="#c0392b" stroke-width="2.5"/><text x="${x}" y="${y + 6}" font-size="17" font-weight="900" text-anchor="middle" fill="#c0392b">×</text>`; }
    return SV(W, H, `<g stroke="#1d2b4f" stroke-width="3" stroke-linecap="round">${b}</g>${ex}`, Math.min(W * 1.15, 340));
  }
  function michi(lv) {
    const G = "道順";
    for (;;) {
      const mode = lv === 1 ? "plain" : lv === 2 ? (Math.random() < 0.5 ? "plain" : "via") : (Math.random() < 0.6 ? "block" : "avoid");
      const [m, n] = pick(lv === 1 ? [[2, 1], [1, 2], [2, 2], [3, 1], [1, 3], [3, 2], [2, 3]] : lv === 2 ? [[3, 2], [2, 3], [3, 3], [4, 2], [2, 4], [4, 3], [3, 4]] : [[3, 3], [4, 3], [3, 4], [4, 4], [5, 3]]);
      let bl = null, mk = null;
      if (mode === "block") bl = Math.random() < 0.5 ? { d: "r", i: ri(0, m - 1), j: ri(0, n) } : { d: "u", i: ri(0, m), j: ri(0, n - 1) };
      if (mode === "via" || mode === "avoid") {
        // ●は ふちより内がわの かどから えらぶ(ふちだと 片方が1通りで、かけ算のわけが見えない)
        const p = mode === "via" ? [ri(1, m - 1), ri(1, n - 1)] : [ri(0, m), ri(0, n)];
        if ((!p[0] && !p[1]) || (p[0] === m && p[1] === n)) continue;
        mk = { p, t: mode };
      }
      const full = ways(m, n), N = roadCount(m, n, bl, mode === "avoid" ? mk.p : null);
      const a = mk ? ways(mk.p[0], mk.p[1]) : 0, b = mk ? ways(m - mk.p[0], n - mk.p[1]) : 0, ans = mode === "via" ? a * b : N[m][n];
      if ((mode === "block" || mode === "avoid") && (full - ans < 3 || ans === 0)) continue;   // 通れない所で道順が3通り以上へる問題だけ
      const rule = bl ? "(×の道は工事中で通れません)" : mode === "avoid" ? "(×のかどは工事中で通れません)" : "";
      const ask = mode === "via" ? `🤖から<b>青い●のかどを通って</b>🏁まで行く道順は、何通りありますか。` : `🤖から🏁まで行く道順は、全部で何通りありますか。`;
      // 解説の図(●を通る問題): 「🤖から●まで」と「●から🏁まで」の2つの道に分けて、かどに道順の数を書いた図
      const part = (w, h, cap) => `<div style="text-align:center">${figRoad(w, h, null, roadCount(w, h))}<div style="font-size:15px;font-weight:700">${cap}</div></div>`;
      const how = mode === "via" ? `🤖から●までが${a}通り、●から🏁までが${b}通り。●までのどの行き方にも、そのあと${b}通りずつ行き方があるので、かけ算で ${a}×${b}＝<b>${ans}通り</b>。(たし算の ${a}＋${b} ではない)` +
          `<div style="display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-end;gap:6px 14px">${part(mk.p[0], mk.p[1], `🤖から●まで ${a}通り`)}${part(m - mk.p[0], n - mk.p[1], `●から🏁まで ${b}通り`)}</div>`
        : `かどごとに「そこまで行く道順の数」を書きこむ。左から来る数と下から来る数をたしていく${bl ? "(×の道からは来られない)" : mode === "avoid" ? "(×のかどは0として考える)" : ""}。🏁のかどは <b>${ans}通り</b>。${figRoad(m, n, bl, N, mk)}`;
      // まちがいは「よくあるまちがい」から1〜2こ(●の問題は「たしてしまう a＋b」を かならず入れる)。のこりは numChoices が ちらす
      const some = ws => shuffle([...new Set(ws)].filter(w => w > 0 && w !== ans)).slice(0, ri(1, 2));
      const wr = mode === "via" ? [a + b, ...some([full, m * n])].slice(0, ri(1, 2))
        : mode === "plain" ? some([m * n, m + n, (m + 1) * (n + 1)]) : some([full, full - 1, m * n]);
      const q = build(G, lv, `ロボット🤖は、道にそって<b>右</b>か<b>上</b>にだけ進めます${rule}。<br>${ask}`,
        ans, wr, "通り", how, figRoad(m, n, bl, null, mk));
      q.hints = mode === "via" ? ["🤖から●まで と、●から🏁まで の2つに分けて考えよう。", "それぞれの道順の数を出したら、たすのではなく かけ算をする。"]
        : mode === "plain" ? ["小さい道から考えよう。まず、🤖のすぐ右やすぐ上のかどまでは何通り?", "どのかども「左のかどの数＋下のかどの数」になる。かどに数を書きこんでいこう。"]
        : ["かどに「そこまで行く道順の数」を書きこもう。どのかども「左のかどの数＋下のかどの数」だよ。",
          mode === "block" ? "×の道は通れない。×の道の先のかどでは、その道から来る数はたさないよ。" : "×のかどは通れないので、0と書いておこう。その先のかどでは、0をたすことになるよ。"];
      // ヒントボタン: ジャンプ(lv2)は「道が多い」か「●を通る」、シュート(lv3)は「×の道」か「×のかど」
      const AIM = {
        plain: ["道順がとても多い", "全部なぞると、もれや重なりが出やすいね。🤖に近いかどから順に、そこまで行く道順の数を書きこもう。"],
        via: ["かならず通る点がある", "●を通らない道は 数えないよ。●は とちゅうで かならず立ちよる場所だから、道順を どこで分けて考えればいいかな?"],
        block: ["通れない道がある", "×の道を通る道順は、数えないよ。×の道があると、どのかどまでの道順の数が かわるかな?"],
        avoid: ["通れないかどがある", "×のかどを通る道順は、数えないよ。×のかどまで来る道順は、何通りと考えればいいかな?"],
      };
      return withAim(q, ...AIM[mode]);
    }
  }

  /* ---------- 33 うそつき(場合を分けてためす) ---------- */
  function usotsuki(lv) {
    const G = "うそつき", bx = lv === 3 ? ["赤", "青", "黄", "緑"] : ["赤", "青", "黄"], nB = bx.length, need = lv === 1 ? nB - 1 : 1, role = lv === 1 ? "うそ" : "本当";
    for (;;) {
      const st = bx.map(sp => { const x = ri(0, nB - 1), pos = Math.random() < 0.5; return { sp, t: `宝物は${bx[x]}の箱に${pos ? "あります" : "ありません"}。`, f: tr => (tr === x) === pos }; });
      const sols = [...Array(nB).keys()].filter(tr => st.filter(s => s.f(tr)).length === need);
      if (sols.length !== 1) continue;
      const T = sols[0], who = st.filter(s => s.f(T) === (lv !== 1)).map(s => s.sp);
      if (who.length !== 1) continue;
      const lab = (t, w) => `宝:${t}・${role}:${w}`, ans = lab(bx[T], who[0]), all = [];
      bx.forEach(t => bx.forEach(w => all.push(lab(t, w))));
      const close = x => (x.startsWith(`宝:${bx[T]}・`) || x.endsWith(`:${who[0]}`)) ? 1 : 0;
      const wrongs = shuffle(all.filter(x => x !== ans)).sort((p, q) => close(q) - close(p));
      const table = `<table class="ttab"><tr><th></th>${bx.map(b => `<th>${b}に<br>あるとき</th>`).join("")}</tr>${st.map(s => `<tr><td>${s.sp}の箱</td>${bx.map((_, t) => `<td>${s.f(t) ? "○" : "×"}</td>`).join("")}</tr>`).join("")}<tr><td>本当の数</td>${bx.map((_, t) => `<td${t === T ? ' class="hit"' : ""}>${st.filter(s => s.f(t)).length}</td>`).join("")}</tr></table>`;
      const q = buildStr(G, lv, `宝物は ${bx.join("・")} の箱のどれか1つに入っています。それぞれの箱が言いました。<ul class="hints">${st.map(s => `<li><b>${s.sp}</b>「${s.t}」</li>`).join("")}</ul>${lv === 1 ? "このうち<b>1つだけがうそ</b>で、ほかは本当のことを言っています。" : "このうち<b>1つだけが本当</b>のことを言っています。"}<br>宝物の箱と、${role}を言った箱の組み合わせはどれですか。`,
        ans, wrongs,
        `「もし宝物が○の箱にあったら」と1つずつためして、表にする(○は本当、×はうそ)。${table}${lv === 1 ? `うそが1つだけ(本当が${nB - 1}つ)` : "本当が1つだけ"}になるのは、宝物が<b>${bx[T]}</b>にあるときだけ。${role}を言ったのは <b>${who[0]}の箱</b>。`);
      q.hints = ["「もし宝物が赤の箱にあったら?」と考えて、それぞれの言葉が本当かうそかを調べよう。", `宝物の場所を1つずつ決めて、本当のことを言っている箱がいくつになるかを表にしよう。${role === "本当" ? "本当が1つだけ" : "うそが1つだけ"}になる場所をさがす。`];
      // ヒントボタン: ジャンプ(lv1・箱3つ)は「表を自分で作る」、シュート(lv3・箱4つ)は「本当が1つだけ」
      if (lv === 1) return withAim(q, "表を自分で作る", "たてに箱、よこに「宝物の場所」の表をかこう。1マスずつ○(本当)か×(うそ)を書いて、見落としがないようにしよう。");
      if (lv === 3) return withAim(q, "本当が1つだけ・箱が4つ", "箱が4つでも、「もしも」の表をかけばいいね。問題文の「1つだけ」が、本当とうそのどちらなのかに気をつけよう。");
      return withAim(q, "本当が1つだけ", "「もしも」の表をかこう。問題文の「1つだけ」が、本当とうそのどちらなのかに気をつけよう。");
    }
  }

  /* ---------- 34 キリのいい数(組み合わせをさがす) ---------- */
  function kiri(lv) {
    const G = "キリのいい数", pair = T => { let x; do { x = ri(11, T - 11); } while (x % 10 === 0); return [x, T - x]; };
    if (lv === 4) {   // 98＋197＋296＋9 : 3つの数の「あといくつで何百」を、のこりの1つの数を分けて うめる
      const ks = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), ds = ks.map(() => ri(1, 4)), three = ks.map((k, i) => 100 * k - ds[i]), D = sum(ds), ans = 100 * sum(ks);
      const at = ri(0, 3), arr = three.slice(); arr.splice(at, 0, D);
      // 解説の表: それぞれの数が「あといくつで何百」か。足りない分の合計が、のこりの数とぴったり同じ
      const fill = `<table class="ttab"><tr><th>数</th>${three.map(v => `<td>${v}</td>`).join("")}</tr><tr><th>あと</th>${ds.map(d => `<td class="hit">${d}</td>`).join("")}</tr><tr><th>何百</th>${ks.map(k => `<td>${100 * k}</td>`).join("")}</tr></table><div class="figcap">足りない分を合わせると ${ds.join("＋")}＝${D}。のこりの数の${D}と ぴったり同じ。</div>`;
      return withAim(hint2(build(G, 4, `くふうして計算しましょう。<div class="eq">${arr.join("＋")}</div>`, ans,
        spreadW(ans, [ans - D, ans + D, ans - 100, ans + 100, ans - 10, ans + 10, ans - 100 * Math.min(...ks)]), "",
        `${three.map((v, i) => `${v}は あと${ds[i]}で${100 * ks[i]}`).join("、")}。${fill}${D}を ${ds.join("と")} に分けて、それぞれにたすと ${ks.map(k => 100 * k).join("＋")}＝<b>${fmt(ans)}</b>。`),
        `${three.join("・")} は、それぞれ あといくつで キリのいい数(何百)になる?`,
        `足りない分を合わせると いくつ? ${D}を分けて、それぞれの数にたしてみよう。`),
        "組になる相手が見つからない", "キリのいい数に近い数を見つけよう。足りない分を、ほかの数から分けてもらえないかな?");
    }
    if (lv <= 2) {
      const k = lv === 1 ? 2 : 3, Ts = Array.from({ length: k }, () => lv === 1 ? 10 * ri(3, 10) : pick([50, 100, 100, 150, 200])), P = Ts.map(pair), nums = P.flat();
      let ord; do { ord = shuffle(nums.map((_, i) => i)); } while (ord.some((v, i) => i && (ord[i - 1] >> 1) === (v >> 1)));
      const ans = sum(Ts);
      // 解説の図: 組ごとに点線のわくでかこむ
      const grp = `<div class="egrp">${P.map(([x, y], i) => `<span>${x}＋${y}<br>＝${Ts[i]}</span>`).join("")}</div>`;
      return withAim(hint2(build(G, lv, `<b>くふうして</b>計算しましょう(たすとキリのいい数になる組をさがそう)。<div class="eq">${ord.map(i => nums[i]).join("＋")}</div>`, ans,
        spreadW(ans, [ans + 10, ans - 10, ans + 100, ans - 100, ans + 1, ans + 20]), "",
        `一の位どうしをたすと10になる組を先にたす。${P.map(([x, y], i) => `${x}＋${y}＝${Ts[i]}`).join("、")}。${grp}${Ts.join("＋")}＝<b>${ans}</b>。`),
        `一の位どうしをたすと10になる2つの数をさがそう。${k}組できるよ。`,
        "組の一の位をたすと10なので、十の位に1くり上がる。組ごとにたしてから、さいごに全部たそう。"),
        "組になる数が、はなれている", "組になる数に、同じしるしをつけていこう。数のどこを見ると、組が見つけやすいかな?");
    }
    if (Math.random() < 0.5) {
      const parts = Array.from({ length: ri(3, 4) }, () => [ri(1, 9) * 100, ri(1, 4)]), nums = parts.map(([h, d]) => h - d), ans = sum(nums), H = sum(parts.map(p => p[0])), D = sum(parts.map(p => p[1]));
      return build(G, 3, `くふうして計算しましょう。<div class="eq">${nums.join("＋")}</div>`, ans, [H, ans + 10, ans - 10, H + D, ans + 100, ans - 1], "",
        `${nums.map((v, i) => `${v}＝${parts[i][0]}−${parts[i][1]}`).join("、")} と考える。${parts.map(p => p[0]).join("＋")}＝${fmt(H)}。そこから ${parts.map(p => p[1]).join("＋")}＝${D} をひいて <b>${fmt(ans)}</b>。`);
    }
    const [x, y] = pair(100), z = ri(11, 89), ans = 1000 - 100 - z, seq = shuffle([x, y, z]);
    return build(G, 3, `くふうして計算しましょう。<div class="eq">1000−${seq.join("−")}</div>`, ans, [ans + 100, ans - 10, ans + 10, 1000 - x - y + z, ans + 1, ans - 100], "",
      `ひく数をまとめてから、1000からひく。${x}＋${y}＝100 なので、1000−100−${z}＝<b>${ans}</b>。`);
  }

  /* ---------- 35 ぼうの数(1つふえると何本ふえる?) ---------- */
  function figStairSq(k) {
    const s = 24, p = 8; let b = "";
    for (let r = 0; r < k; r++) for (let c = 0; c < k - r; c++) b += `<rect x="${p + c * s}" y="${p + (k - 1 - r) * s}" width="${s}" height="${s}" fill="none"/>`;
    return SV(k * s + 2 * p, k * s + 2 * p, `<g stroke="#c47a2c" stroke-width="4" stroke-linejoin="round">${b}</g>`, 150);
  }
  function figTri(n) {
    const s = 34, h = 30, p = 8, Xp = j => p + j * s / 2, top = p, bot = p + h; let b = "";
    for (let j = 0; j <= n; j++) b += `<line x1="${Xp(j)}" y1="${j % 2 ? top : bot}" x2="${Xp(j + 1)}" y2="${j % 2 ? bot : top}"/>`;
    for (let t = 0; t < n; t++) b += t % 2 ? `<line x1="${Xp(t)}" y1="${top}" x2="${Xp(t + 2)}" y2="${top}"/>` : `<line x1="${Xp(t)}" y1="${bot}" x2="${Xp(t + 2)}" y2="${bot}"/>`;
    return SV(Xp(n + 1) + p, h + 2 * p, `<g stroke="#c47a2c" stroke-width="4" stroke-linecap="round">${b}</g>`, 240);
  }
  function bou(lv) {
    const G = "ぼうの数";
    if (lv === 1) {   // 1こふえると3本ふえる。数が大きいので、表を書きつづけるより式で
      const n = ri(10, 20), ans = 3 * n + 1;
      // 解説の図: 1こ目は4本(こい青)、そのあとは1こにつき3本(だいだい)
      const s = 46, p = 10, L = (x1, y1, x2, y2, c) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
      let g = L(p, p + 3, p, p + s - 3, "#1d2b4f");
      for (let i = 0; i < 4; i++) {
        const c = i ? "#e07b12" : "#1d2b4f", x = p + i * s;
        g += L(x + 3, p, x + s - 3, p, c) + L(x + 3, p + s, x + s - 3, p + s, c) + L(x + s, p + 3, x + s, p + s - 3, c) +
          `<text x="${x + s / 2}" y="${p + s + 20}" font-size="13" font-weight="800" text-anchor="middle" fill="${c}">${i ? "＋3本" : "4本"}</text>`;
      }
      g += `<text x="${p + 4 * s + 16}" y="${p + s / 2 + 6}" font-size="18" font-weight="900" text-anchor="middle" fill="#5a6380">…</text>`;
      const exFig = SV(4 * s + 2 * p + 30, s + p + 30, g, 250) + `<div class="figcap">1こ目は4本。そのあとは 1こにつき3本ふえる</div>`;
      return withAim(zHinted(build(G, 1, `ぼうで、図のように正方形を横につなげてならべます。正方形1個なら4本、2個なら7本、3個なら10本です。<br>正方形を${n}個つなげるには、ぼうは何本いりますか。`, ans,
        zSpread(ans, [4 * n, 3 * n, 4 * n - 1, 3 * n + 4, 3 * (n - 1) + 1, ans + 3]), "本",
        `正方形1個で4本。そのあと1個ふえるごとに3本ずつふえる(となりの正方形と1本のぼうをいっしょに使うので)。ふえるのは${n - 1}回なので、4＋3×${n - 1}＝<b>${ans}本</b>。(4×${n}＝${4 * n} だと、いっしょに使うぼうを2回数えてしまう)<div>${exFig}</div>`, figMatch(3, 1)),
        "正方形が1個ふえると、ぼうは何本ふえるかな(4本→7本→10本)。",
        `1個目は4本。そのあとは3本ずつふえる。${n}個までに、3本ふえるのは何回かな。`),
        "数が大きくて かききれない", "全部かかなくても、ステップと同じ きまりで出せるよ。正方形が2こ・3このときの本数を、式で書いてみよう。");
    }
    if (lv === 2) {   // 階だん: 横のぼうと たてのぼうに分けて、だんごとに数える
      const n = ri(4, 6), ans = n * (n + 3), yoko = n + n * (n + 1) / 2, tate = n * (n + 1) / 2 + n;
      // 解説の図: nだんの階だん。横のぼうは青、たてのぼうは赤
      const s = 22, p = 10, L = (x1, y1, x2, y2, c) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
      let g = "";
      for (let j = 0; j <= n; j++) { const y = p + (n - j) * s; for (let c = 0; c < (j ? n - j + 1 : n); c++) g += L(p + c * s + 3, y, p + (c + 1) * s - 3, y, "#2b6cff"); }
      for (let r = 0; r < n; r++) { const y = p + (n - 1 - r) * s; for (let c = 0; c <= n - r; c++) g += L(p + c * s, y + 3, p + c * s, y + s - 3, "#c0392b"); }
      const exFig = SV(n * s + 2 * p, n * s + 2 * p, g, 170) + `<div class="figcap">${n}だんの階だん。横のぼうは青、たてのぼうは赤</div>`;
      return withAim(zHinted(build(G, 2, `ぼうで、図のように正方形を階だんの形にならべます(図は3だん)。<br>${n}だんの階だんを作るには、ぼうは何本いりますか。`, ans,
        zSpread(ans, [4 * n * (n + 1) / 2, 3 * n * (n + 1) / 2 + 1, ans - n, ans + n, yoko, ans + 2]), "本",   // yoko: 横のぼうだけ数えた
        `横のぼうとたてのぼうに分けて数える。横のぼう: いちばん下の線に${n}本。その上の線は、下から順に ${n}本、${n - 1}本、…、1本。${n}＋${zPlus(n)}＝${yoko}本。たてのぼう: どのだんも(正方形の数＋1)本なので、下のだんから ${Array.from({ length: n }, (_, i) => n - i + 1).join("＋")}＝${tate}本。${yoko}＋${tate}＝<b>${ans}本</b>。<div>${exFig}</div>`, figStairSq(3)),
        "横のぼうと たてのぼうに分けて、まず図の3だんで数えてみよう。",
        `横のぼうは線ごとに、たてのぼうは だんごとに(正方形の数＋1)本。${n}だんまで書き出してたそう。`),
        "ふえる本数が かわっていく", "ジャンプのように 同じ数ずつは ふえないよ。ぼうを 横むきと たてむきに分けて、ノートの図に色をぬってみよう。");
    }
    if (Math.random() < 0.5) {
      const n = ri(8, 30), M = 2 * n + 1;
      return build(G, 3, `ぼうで、図のように三角形を上むき・下むきに交ごにつなげてならべます。<br>ぼうを${M}本全部使うと、三角形は何個できますか。`, n, [Math.floor(M / 3), n + 1, n - 1, (M + 1) / 2, Math.floor(M / 2) + 2], "個",
        `三角形1個は3本。そのあとは1個ふえるごとに<b>2本</b>ずつふえる。(${M}−1)÷2＝<b>${n}個</b>。`, figTri(5));
    }
    const n = ri(4, 9), M = n * (n + 3);
    return build(G, 3, `ぼうで、図のように正方形を階だんの形にならべます(図は3だんで18本)。<br>ぼうを${M}本全部使うと、何だんの階だんができますか。`, n, [n + 1, n - 1, Math.round(M / 4), Math.round(M / 3), n + 2], "だん",
      `だんの数と本数を表にしてみる: 1だん4本、2だん10本、3だん18本、4だん28本、… ふえ方は 6、8、10 …と2ずつ大きくなる。${M}本になるのは <b>${n}だん</b>(${n}×(${n}＋3)＝${M})。`, figStairSq(3));
  }

  /* ---------- 36 紙おり(おってあなをあけ、ひらくと?) ---------- */
  function paperSmall(cells) {
    const u = 15, p = 3; let b = `<rect x="${p}" y="${p}" width="${4 * u}" height="${4 * u}" fill="#fff" stroke="#1d2b4f" stroke-width="2"/>`;
    for (let k = 1; k < 4; k++) b += `<line x1="${p + k * u}" y1="${p}" x2="${p + k * u}" y2="${p + 4 * u}" stroke="#dfe4ee"/><line x1="${p}" y1="${p + k * u}" x2="${p + 4 * u}" y2="${p + k * u}" stroke="#dfe4ee"/>`;
    cells.forEach(([r, c]) => b += `<circle cx="${p + (c + 0.5) * u}" cy="${p + (r + 0.5) * u}" r="4.5" fill="#1d2b4f"/>`);
    return SV(4 * u + 2 * p, 4 * u + 2 * p, b, 70);
  }
  function figFolds(folds, punch) {
    const u = 16, S = 4 * u, gap = 40, p = 22, panels = [];
    const shape = fs => fs.includes("d") ? `<polygon points="0,0 ${S},0 ${S},${S}" fill="#fff" stroke="#1d2b4f" stroke-width="2"/>`
      : `<rect x="${fs.includes("v") ? 2 * u : 0}" y="${fs.includes("h") ? 2 * u : 0}" width="${fs.includes("v") ? 2 * u : S}" height="${fs.includes("h") ? 2 * u : S}" fill="#fff" stroke="#1d2b4f" stroke-width="2"/>`;
    for (let k = 0; k <= folds.length; k++) {
      const done = folds.slice(0, k), x0 = done.includes("v") ? 2 * u : 0, y0 = done.includes("h") ? 2 * u : 0;
      let g = `<rect x="0" y="0" width="${S}" height="${S}" fill="none" stroke="#c9cfdd" stroke-dasharray="3 3"/>${shape(done)}`;
      if (k < folds.length) {
        const f = folds[k];
        if (f === "v") g += `<line x1="${2 * u}" y1="${y0}" x2="${2 * u}" y2="${S}" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 3"/><path d="M${u} ${y0 + 6} Q${2 * u} ${y0 - 16} ${3 * u} ${y0 + 6}" fill="none" stroke="#c0392b" stroke-width="2" marker-end="url(#ar)"/>`;
        if (f === "h") g += `<line x1="${x0}" y1="${2 * u}" x2="${S}" y2="${2 * u}" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 3"/><path d="M${x0 + 6} ${u} Q${x0 - 16} ${2 * u} ${x0 + 6} ${3 * u}" fill="none" stroke="#c0392b" stroke-width="2" marker-end="url(#ar)"/>`;
        if (f === "d") g += `<line x1="0" y1="0" x2="${S}" y2="${S}" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 3"/><path d="M${u} ${3 * u} Q${0.6 * u} ${0.6 * u} ${3 * u} ${u}" fill="none" stroke="#c0392b" stroke-width="2" marker-end="url(#ar)"/>`;
      } else punch.forEach(([r, c]) => g += `<circle cx="${(c + 0.5) * u}" cy="${(r + 0.5) * u}" r="5" fill="#1d2b4f"/>`);
      panels.push(g);
    }
    const W = p * 2 + panels.length * S + (panels.length - 1) * gap;
    const body = `<defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#c0392b"/></marker></defs>` +
      panels.map((g, k) => `<g transform="translate(${p + k * (S + gap)},${p})">${g}</g>` + (k < panels.length - 1 ? `<text x="${p + k * (S + gap) + S + gap / 2}" y="${p + S / 2 + 6}" font-size="18" font-weight="900" text-anchor="middle" fill="#5a6380">→</text>` : "")).join("");
    return SV(W, S + p * 2, body, Math.min(W * 1.25, 420));
  }
  function kamiori(lv) {
    const G = "紙おり", folds = lv === 1 ? [pick(["v", "h"])] : lv === 2 ? pick([["v", "h"], ["h", "v"]]) : pick([["v", "h"], ["d"], ["d"]]);
    const inReg = (r, c) => folds.every(f => f === "v" ? c >= 2 : f === "h" ? r >= 2 : c > r), cand = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (inReg(r, c)) cand.push([r, c]);
    const punch = shuffle(cand).slice(0, lv === 3 ? 2 : 1), mir = (f, [r, c]) => f === "v" ? [r, 3 - c] : f === "h" ? [3 - r, c] : f === "a" ? [3 - c, 3 - r] : [c, r];
    const unfold = (pts, fs) => { let H = pts.slice(); fs.slice().reverse().forEach(f => H = H.concat(H.map(q => mir(f, q)))); return H; };
    const K = arr => [...new Set(arr.map(([r, c]) => r * 4 + c))].sort((a, b) => a - b).join(","), fromK = k => k.split(",").map(Number).map(v => [v >> 2, v & 3]);
    const ansK = K(unfold(punch, folds)), seen = new Set([ansK]), wrong = [];
    const tryAdd = arr => { const k = K(arr.filter(([r, c]) => r >= 0 && r < 4 && c >= 0 && c < 4)); if (k && !seen.has(k)) { seen.add(k); wrong.push(k); } };
    if (folds.length === 2) {   // あなの数は同じ(4こ)で、広げ方をまちがえた図: 鏡にせず ずらしただけ / 横だけ鏡 / たてだけ鏡
      tryAdd(punch.flatMap(([r, c]) => [[r, c], [r, c - 2], [r - 2, c], [r - 2, c - 2]]));
      tryAdd(punch.flatMap(([r, c]) => [[r, c], [r, 3 - c], [r - 2, c], [r - 2, 3 - c]]));
      tryAdd(punch.flatMap(([r, c]) => [[r, c], [3 - r, c], [r, c - 2], [3 - r, c - 2]]));
    }
    tryAdd(punch);
    tryAdd(unfold(punch, folds.map(f => f === "v" ? "h" : f === "h" ? "v" : "a")).map(q => q));
    tryAdd(punch.concat(punch.map(([r, c]) => folds[0] === "v" ? [r, c - 2] : folds[0] === "h" ? [r - 2, c] : [3 - c, 3 - r])));
    if (folds.length > 1) { tryAdd(unfold(punch, [folds[0]])); tryAdd(unfold(punch, [folds[1]])); }
    tryAdd(unfold(punch, ["v", "h"]).concat(punch.map(([r, c]) => [c, r])));
    while (wrong.length < 5) { const n = fromK(ansK).length, cells = shuffle([...Array(16).keys()]).slice(0, n).map(v => [v >> 2, v & 3]); tryAdd(cells); }
    const labels = shuffle([ansK, ...wrong.slice(0, 5)]), q = {
      genre: G, level: lv, rich: true,
      html: `正方形の紙を、図のように${folds.length === 1 ? "1回" : "2回"}おって、●のところにあなをあけました。<br>紙を広げると、あなはどこにありますか。`,
      fig: figFolds(folds, punch), choices: labels.map(k => paperSmall(fromK(k))), answer: labels.indexOf(ansK),
      explain: `おり目をはさんで、反対がわの同じ場所にもあながあく(おった線で鏡にうつしたように)。${folds.length > 1 ? "2回おったときは、ひらくたびにあなが2倍になる。" : ""}${paperSmall(fromK(ansK))}`,
    };
    q.hints = folds.length === 2 ? ["おったときと反対の順に、1回ずつもどすように広げよう。",
      "1回広げるたびに、おり目を鏡にして反対がわにも同じあなができる(ずらすのではない)。2回広げるので、あなは1回ごとに2倍になる。"]
      : ["1回ずつ、もどすように広げて考えよう。", "広げると、おり目の線をはさんで反対がわにも同じあなができる。"];
    return withAim(q, "あなの場所を 聞かれている", "頭の中だけで広げると まちがえやすいよ。1回広げるごとに ノートに図をかいて、あながどこへうつるか たしかめよう。");
  }

  /* ---------- 37 いらない情報(使う数だけえらぶ) ---------- */
  function iranai(lv, kind) {   // kind: easy5.js の型(bus = バスの台数)。bus をうけとったら バスの問題にする
    const G = "いらない情報", who = pick(["ケンタくん", "ゆいさん", "そうたくん", "はるかさん"]);
    if (lv === 1 || (kind !== "bus" && Math.random() < 0.6)) {
      for (;;) {
        const M = pick([500, 1000, 1000, 2000]), a = 10 * ri(8, 20), b = ri(2, 3), c = 10 * ri(5, 15), d = lv === 1 ? 1 : ri(2, 3);
        if (a * b + c * d >= M - 50 || [a, c].includes(M - a * b - c * d)) continue;   // 答えが ねだん(問題の数)と同じにならないように
        const walk = ri(5, 20), ppl = ri(8, 30), day = ri(2, 28), other = a + 10 * ri(1, 5), ans = M - a * b - c * d;
        const ex = [`お店までは歩いて${walk}分かかりました。`, `お店には${ppl}人のお客さんがいました。`, `となりのお店では、同じジュースが1本${other}円でした。`, `その日は${day}日でした。`].slice(0, lv + 1);
        const q = build(G, lv, `${who}は${M}円持ってお店に行きました。${ex[0]}1本${a}円のジュースを${b}本と、1個${c}円のおかしを${d}個買いました。${ex.slice(1).join("")}<br>のこったお金は何円ですか。`, ans,
          [ans - walk, ans - ppl, M - a - c * d, M - a * b - c, M - other * b - c * d, ans - day], "円",
          `使う数は「${M}円」「${a}円を${b}本」「${c}円を${d}個」だけ。${ex.length > 1 ? "歩いた時間やお客さんの数などは" : "歩いた時間は"}答えに関係ない。${M}−${a}×${b}−${c}×${d}＝${M}−${a * b}−${c * d}＝<b>${ans}円</b>。`);
        q.hints = ["聞かれているのは「のこったお金」。お金に関係のある数だけに線を引こう。", `ジュースの代金(${a}円の${b}本分)と、おかしの代金(${c}円の${d}個分)を、それぞれ出してから${M}円からひこう。`];
        // lv1 は(★1 は今は つかわないが)にたねだんが出ないので、ポイントを分ける
        return lv === 1 ? withAim(q, "買ったものが2しゅるい", "使う数をえらんだら、何をじゅんに計算すればいいか考えよう。")
          : withAim(q, "にたねだんがまじっている", "ねだんがいくつも出てくるね。それは、自分が買ったもののねだんかな? 1つずつたしかめよう。");
      }
    }
    for (;;) {
      const cls = Array.from({ length: ri(2, 4) }, () => ri(24, 35)), total = sum(cls), t = 5 * ri(14, 20), cap = pick([25, 30, 35, 40, 45]), hr = ri(1, 3), h0 = ri(8, 9), ans = Math.ceil(total / cap);
      if (total % cap === 0 || hr === ans || cls.length === ans) continue;   // 乗った時間や組の数が、たまたま答えと同じにならないように
      const q = build(G, lv, `3年生は${cls.map((c, i) => `${i + 1}組が${c}人`).join("、")}です。遠足の日、${h0}時に学校を出発して、バスに${hr}時間乗りました。動物園の入園りょうは1人${t}円です。バスは1台に${cap}人まで乗れます。<br>3年生全員がバスに乗るには、バスは何台いりますか。`, ans,
        [Math.floor(total / cap), ans + 1, Math.ceil(cls[0] / cap), hr, h0, cls.length], "台",
        `使う数は「${cls.join("人」「")}人」と「1台${cap}人」だけ(時こく・時間・入園りょうは使わない)。全員で ${cls.join("＋")}＝${total}人。${cap}×${ans - 1}＝${cap * (ans - 1)}人では、のこりの${total - cap * (ans - 1)}人が乗れないので、もう1台いる。${cap}×${ans}＝${cap * ans}人なら全員乗れるので <b>${ans}台</b>。` +
        Q._e.erow(Q._e.rep("🚌", ans), { lab: Q._e.nums(1, ans).map(i => i < ans ? `${cap}人` : `のこり${total - cap * (ans - 1)}人`), hl: [ans - 1] }));
      q.hints = ["聞かれているのは「バスの台数」。人数と、1台に乗れる人数だけに線を引こう。", `まず全員の人数を出そう。そのあと${cap}人ずつバスに乗せていく。さいごに のこった人も、バスに乗らないといけないよ。`];
      return withAim(q, "使う数えらびと、あまり", "使う数がえらべたら、もう1つ気をつけよう。バスに乗れなかった人がのこったら、どうする?");
    }
  }

  /* ---------- 38 倍と半分(わかっている人から逆にたどる) ---------- */
  const NAMES = ["ゆうと", "みお", "そら", "あかり", "れん", "ひな"];
  const THINGS = [["シール", "まい"], ["カード", "まい"], ["ビー玉", "こ"], ["あめ", "こ"], ["えんぴつ", "本"]];
  function bai(lv) {
    const G = "倍と半分", [A, B, C] = shuffle(NAMES), [nm, u] = pick(THINGS);
    const bx = (n, v) => `<span style="font-size:14px">${n}</span><br>${v}`;   // 解説の矢じるしの図(chainHTML)の箱: 上に小さく名前、下に数
    if (lv === 1) {
      if (Math.random() < 0.5) {
        const c = ri(6, 25), ans = 2 * c;
        return build(G, 1, `${B}さんの${nm}の数は、${A}さんの<b>半分</b>で、${c}${u}です。<br>${A}さんの${nm}は何${u}ですか。`, ans,
          [c % 2 ? 0 : c / 2, c + 2, 3 * c, c - 2, ans + 2], u,
          `${B}さんは${A}さんの半分。ということは、${A}さんは${B}さんの2倍。${c}×2＝<b>${ans}${u}</b>。(「半分」という言葉につられて ÷2 にしないこと!)`);
      }
      const k = ri(3, 6), b = ri(4, 12), a = k * b;
      return build(G, 1, `${A}さんの${nm}は${a}${u}で、これは${B}さんの<b>${k}倍</b>です。<br>${B}さんの${nm}は何${u}ですか。`, b,
        [a * k, a - k, a + k, b + 1, 2 * b], u,
        `${A}さんが${B}さんの${k}倍なので、${B}さんは${A}さんを${k}でわればよい。${a}÷${k}＝<b>${b}${u}</b>。`);
    }
    if (lv === 2) {
      const c = ri(4, 15), k = ri(2, 4), b = 2 * c, ans = k * b;
      const q = build(G, 2, `${A}さんの${nm}は${B}さんの<b>${k}倍</b>、${C}さんの${nm}は${B}さんの<b>半分</b>です。${C}さんの${nm}は${c}${u}です。<br>${A}さんの${nm}は何${u}ですか。`, ans,
        [k * c, pick([b, c % 2 ? 0 : k * c / 2, ans + c])], u,
        `わかっている${C}さんから逆にたどる。${C}さんは${B}さんの半分なので、${B}さんは ${c}×2＝${b}${u}。${A}さんは${B}さんの${k}倍なので ${b}×${k}＝<b>${ans}${u}</b>。${chainHTML([bx(C + "さん", c + u), bx(B + "さん", b + u), bx(A + "さん", ans + u)], ["×2", `×${k}`], -1)}`);
      q.hints = [`数がわかっているのは${C}さんだけ。${C}さんから逆にたどろう。`, `${C}さんが${B}さんの半分なら、${B}さんは${C}さんの2倍。`];
      return withAim(q, "3人がつながっている", "3人のかんけいを、矢じるしや線分図でかいてみよう。どこからたどれば、1人ずつ出せるかな?");
    }
    if (Math.random() < 0.5) {   // 「□倍より○少なく」: もどるときは ○をたす
      let b, k, d, a; do { b = ri(4, 15); k = ri(2, 4); d = ri(2, 9); a = k * b - d; } while (a < 6 || d === 2 * b);
      const ans = 2 * b;
      const q = build(G, 3, `${A}さんの${nm}は、${B}さんの${k}倍より${d}${u}<b>少なく</b>、${a}${u}です。${B}さんの${nm}は、${C}さんの半分です。<br>${C}さんの${nm}は何${u}ですか。`, ans,
        [(a - d) % k ? 0 : 2 * (a - d) / k, b, a % k ? 0 : 2 * a / k, (a + d) * 2, ans + 2], u,
        `さいごから逆にたどる。${A}さんの${a}${u}は、${B}さんの${k}倍より${d}${u}少ない。少ない${d}${u}をたすと${B}さんの${k}倍: ${a}＋${d}＝${a + d}${u}。${B}さんは ${a + d}÷${k}＝${b}${u}。${B}さんは${C}さんの半分なので、${C}さんは ${b}×2＝<b>${ans}${u}</b>。${chainHTML([bx(A + "さん", a + u), bx(`${B}さんの${k}倍`, (a + d) + u), bx(B + "さん", b + u), bx(C + "さん", ans + u)], [`＋${d}`, `÷${k}`, "×2"], -1)}`);
      q.hints = [`さいごにわかっている${A}さんから、もどっていこう。`, `「${k}倍より${d}${u}少ない」なら、${d}${u}をたすと${k}倍になる。`];
      return withAim(q, "「倍より少ない」がある", "ジャンプと同じく、わかっている人からもどろう。「倍より少ない」は、もどるときにどうする? 線分図でたしかめよう。");
    }
    let b, k, d; do { b = ri(4, 15); k = ri(2, 4); d = ri(2, 9); } while (d === 2 * b);   // 問題の数(d)が答えと同じにならないように
    const a = k * b + d, ans = 2 * b;
    const q = build(G, 3, `${A}さんの${nm}は、${B}さんの${k}倍より${d}${u}多く、${a}${u}です。${B}さんの${nm}は、${C}さんの半分です。<br>${C}さんの${nm}は何${u}ですか。`, ans,
      [(a + d) % k ? 0 : 2 * (a + d) / k, b, a % k ? 0 : 2 * a / k, (a - d) * 2, ans + 2], u,
      `さいごから逆にたどる。${A}さんの${a}${u}から、多い${d}${u}をひくと${B}さんの${k}倍: ${a}−${d}＝${a - d}${u}。${B}さんは ${a - d}÷${k}＝${b}${u}。${B}さんは${C}さんの半分なので、${C}さんは ${b}×2＝<b>${ans}${u}</b>。${chainHTML([bx(A + "さん", a + u), bx(`${B}さんの${k}倍`, (a - d) + u), bx(B + "さん", b + u), bx(C + "さん", ans + u)], [`−${d}`, `÷${k}`, "×2"], -1)}`);
    q.hints = [`さいごにわかっている${A}さんから、もどっていこう。`, `「${k}倍より${d}${u}多い」なら、${d}${u}をひくと${k}倍になる。`];
    return withAim(q, "「倍より多い」がある", "ジャンプと同じく、わかっている人からもどろう。「倍より多い」は、もどるときにどうする? 線分図でたしかめよう。");
  }

  /* ---------- 39 やりとり算(あげると差は2つ分かわる) ---------- */
  function yaritori(lv) {
    const G = "やりとり算", [A, B] = shuffle(NAMES), [nm, u] = pick(THINGS);
    if (lv === 1) {
      const x = ri(3, 15), d = 2 * x;
      if (Math.random() < 0.5) return build(G, 1, `${A}さんが${B}さんに${nm}を${x}${u}あげると、2人の${nm}は同じ数になりました。<br>はじめ、${A}さんは${B}さんより何${u}多く持っていましたか。`, d,
        [x, x + 1, 3 * x, x + 2, d + 2], u,
        `${A}さんは${x}${u}へって、${B}さんは${x}${u}ふえて、同じになった。だから、はじめの差は ${x}＋${x}＝<b>${d}${u}</b>。(あげた${x}${u}だけではない)`);
      return build(G, 1, `${A}さんは${B}さんより${nm}を${d}${u}多く持っています。${A}さんが${B}さんに何${u}あげると、2人は同じ数になりますか。`, x,
        [d, d + 2, x + 1, x - 1, 3 * x], u,
        `あげると、${A}さんはへって${B}さんはふえるので、差は「あげた数の2つ分」ちぢまる。${d}÷2＝<b>${x}${u}</b>。(${d}${u}あげると、こんどは${B}さんが${d}${u}多くなってしまう)`);
    }
    if (lv === 2) {
      const h = ri(10, 30), x = ri(2, 9), T = 2 * h, a = h + x;
      const q = build(G, 2, `${A}さんと${B}さんは、${nm}を合わせて${T}${u}持っています。${A}さんが${B}さんに${x}${u}あげると、2人は同じ数になりました。<br>はじめ、${A}さんは何${u}持っていましたか。`, a,
        [h, pick([h + 2 * x, T - x, 2 * x])], u,
        `あげても、2人の合計の${T}${u}は変わらない。同じ数になったときは1人 ${T}÷2＝${h}${u}。${A}さんは、あげる前は${x}${u}多かったので ${h}＋${x}＝<b>${a}${u}</b>。` +
        Q._e.tbl([["", `${A}さん`, `${B}さん`, "合計"], ["はじめ", `${a}${u}`, `${h - x}${u}`, `${T}${u}`], ["あげたあと", `${h}${u}`, `${h}${u}`, `${T}${u}`]], { head: true, side: true }) +
        `<div class="figcap">${A}さん → ${B}さん に${x}${u}あげても、合計はかわらない</div>`);
      q.hints = [`あげても、2人の合計の${T}${u}は変わらないね。同じ数になったとき、1人は何${u}?`, `同じ数になったのは、${A}さんが${x}${u}あげたあと。あげる前の${A}さんは、それより${x}${u}多い。`];
      return withAim(q, "合計がわかっている", "やりとりしても かわらない数に目をつけよう。あげたあとの2人を先に出してから、あげる前にもどろう。");
    }
    for (;;) {
      const k = pick([2, 3]), x = ri(2, 8), y = ri(2, 8), d1 = 2 * x + 2 * y, b1 = d1 / (k - 1), b = b1 + y, a = b + 2 * x;
      if (!Number.isInteger(b1) || a > 70) continue;
      return build(G, 3, `${A}さんと${B}さんが${nm}を持っています。${A}さんが${B}さんに${x}${u}あげると、2人は同じ数になります。また、${B}さんが${A}さんに${y}${u}あげると、${A}さんは${B}さんの${k}倍になります(どちらも、はじめの数から考えます)。<br>はじめ、${A}さんは何${u}持っていますか。`, a,
        [b, a + y, b1, a - x, k * b], u,
        `①はじめの差は ${x}×2＝${2 * x}${u}。②${B}さんが${y}${u}あげると、差は ${2 * x}＋${y}×2＝${d1}${u}にひろがる。そのとき${A}さんは${B}さんの${k}倍なので、差は${B}さんの${k - 1}つ分。${B}さんは(あげたあと) ${d1}÷${k - 1}＝${b1}${u}で、はじめは ${b1}＋${y}＝${b}${u}。${A}さんは ${b}＋${2 * x}＝<b>${a}${u}</b>。`);
    }
  }

  /* ---------- 40 ひもを切る(かさなった本数だけ切り口ができる) ---------- */
  function himoCuts(k, F, ds) {   // F cm ごとに k つにおったひもを、左はしから ds cm のところで切る
    const L = k * F, cuts = [];
    for (let i = 0; i < k; i++) ds.forEach(d => cuts.push(i % 2 ? (i + 1) * F - d : i * F + d));
    cuts.sort((a, b) => a - b); const pcs = []; let prev = 0; cuts.forEach(c => { pcs.push(c - prev); prev = c; }); pcs.push(L - prev);
    return { cuts, pcs };
  }
  function figHimo(k, F, ds, lab) {
    const s = 200 / F, p = 30, g = 16, x0 = 14, W = x0 + F * s + 24, H = p + (k - 1) * g + (lab ? 36 : 16);
    let path = `M${x0} ${p}`;
    for (let i = 0; i < k; i++) {
      const y = p + i * g, xe = i % 2 ? x0 : x0 + F * s;
      path += ` L${xe} ${y}`;
      if (i < k - 1) path += ` A${g / 2} ${g / 2} 0 0 ${i % 2 ? 0 : 1} ${xe} ${y + g}`;
    }
    let b = `<path d="${path}" fill="none" stroke="#c47a2c" stroke-width="4" stroke-linecap="round"/>`;
    ds.forEach(d => { const x = x0 + d * s; b += `<line x1="${x}" y1="${p - 12}" x2="${x}" y2="${p + (k - 1) * g + 10}" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 3"/><text x="${x}" y="${p - 14}" font-size="15" text-anchor="middle">✂</text>`; });
    if (lab) { const y = p + (k - 1) * g + 26, x = x0 + ds[0] * s; b += `<path d="M${x0} ${y - 5} V${y + 5} M${x0} ${y} H${x} M${x} ${y - 5} V${y + 5}" stroke="#1d2b4f" stroke-width="1.5" fill="none"/><text x="${(x0 + x) / 2}" y="${y - 4}" font-size="12" font-weight="700" text-anchor="middle" fill="#1d2b4f">${lab}</text>`; }
    return SV(W, H, b, Math.min(W * 1.25, 320));
  }
  function figHimoOpen(L, cuts, pcs) {
    const w = 300, s = w / L, p = 14; let b = `<line x1="${p}" y1="16" x2="${p + w}" y2="16" stroke="#c47a2c" stroke-width="4" stroke-linecap="round"/>`, x = 0;
    cuts.forEach(c => b += `<line x1="${p + c * s}" y1="6" x2="${p + c * s}" y2="26" stroke="#c0392b" stroke-width="2"/>`);
    pcs.forEach(v => { b += `<text x="${p + (x + v / 2) * s}" y="40" font-size="13" font-weight="700" text-anchor="middle" fill="#1d2b4f">${v}</text>`; x += v; });
    return SV(w + 2 * p, 46, b, 340);
  }
  // 4段の考え方: ホップ=まっすぐなひも(切った数＋1) / ステップ=おったひも(かさなり×切った数＋1、図あり)
  // ジャンプ(★2)=かさなりを自分で出す(くり返しおる)か、本数から切った数へもどる / シュート(★3)=広げて、どこが切れたかを考える
  function himo(lv) {
    const G = "ひもを切る", F = 12, DS = { 1: [6], 2: [4, 8], 3: [3, 6, 9] };
    if (lv === 2 && Math.random() < 0.5) {   // くり返しおる: 半分におるたびに、かさなる本数が2倍になる(図はなし。かさなりを自分で出す)
      const [m, c] = pick([[2, 1], [2, 2], [2, 3], [3, 1], [3, 2]]), L = 2 ** m, ans = L * c + 1;
      const q = build(G, 2, `1本のひもを半分におり、それをもう一度半分に${m === 3 ? "おり、さらにもう一度半分に" : ""}おりました。おったまま、おり目ではないところを${c}か所、はさみで切ります。<br>ひもは何本になりますか。`, ans,
        // まちがい: 「おった回数＝かさなり」(m×c＋1)と、＋1わすれ・かさなりを多く数える などの1つ。のこりは近い数
        [m * c + 1, pick([L * c, L * c + 2, (L + 1) * c, 2 * L * c + 1])], "本",
        `半分におると2本、もう一度半分におると 2×2＝4本${m === 3 ? "、さらにおると 4×2＝8本" : ""}かさなる。1か所切ると、かさなった${L}本が全部切れて、切り口が${L}こできる。${c}か所では ${L}×${c}＝${L * c}こ。ひもは「切り口の数＋1」本になるので ${L * c}＋1＝<b>${ans}本</b>。<div>${figHimo(L, F, DS[c])}</div><div class="figcap">${L}本かさなったひもを${c}か所で切ると、切り口は${L}×${c}こ</div>`);
      q.hints = ["1回半分におると、ひもは何本かさなる? もう一度おると?", `半分におるたびに、かさなる本数は2倍になるよ。1か所切ると、かさなった本数だけ切り口ができる。`];
      return withAim(q, "かさなりを自分で出す", "図がないので、半分におったひもをノートにかいてみよう。おるたびに、かさなりはどうかわる?");
    }
    if (lv === 2) {   // 逆: □本になった → 何か所切ったか(答えが おった数と同じにならないように c≠k)
      let k, c; do { k = pick([2, 3, 4]); c = ri(2, 5); } while (c === k);
      const P = k * c + 1;
      const q = build(G, 2, `1本のひもを、図のように${k}つにおって(${k}本がかさなっています)、何か所かをはさみで切ったら、ひもは${P}本になりました。<br>何か所切りましたか。`, c,
        [Math.round(P / k), P - 1, P - k, c + 1, c - 1], "か所",
        `1か所切るごとに、${k}本かさなっているので切り口が${k}こできる。ひもは「切り口の数＋1」本になるので、切り口は ${P}−1＝${P - 1}こ。${P - 1}÷${k}＝<b>${c}か所</b>。`, figHimo(k, F, []));
      q.hints = [`1か所切ると、切り口はいくつできる? ${k}本かさなっているよ。`, `${P}本になったなら、切り口は${P}より1つ少ない。1か所切るごとに、切り口は${k}こずつふえる。`];
      return withAim(q, "本数からもどって考える", "ステップのぎゃくの考え方。本数→切り口の数→切った数 のじゅんにもどろう。");
    }
    if (lv === 1) {
      const k = pick([2, 3]), c = pick([1, 2]), ans = k * c + 1;
      return build(G, lv, `1本のひもを、図のように${k}つにおりました(${k}本がかさなっています)。点線の${c}か所をはさみで切ると、ひもは何本になりますか。`, ans,
        [k * c, k + c, (k + 1) * c, k, c + 1, ans + 1], "本",
        `ひもは${k}本かさなっているので、1か所切るごとに切り口が${k}こできる。切り口は ${k}×${c}＝${k * c}こ。1本のひもは「切り口の数＋1」本に分かれるので ${k * c}＋1＝<b>${ans}本</b>。(「${k}つ折りだから${k * c}本」とまちがえやすい)`, figHimo(k, F, DS[c]));
    }
    for (;;) {
      const k = pick([2, 3]), F2 = pick([8, 10, 12, 14, 16]), d = ri(2, F2 - 2);
      // 2つおりで 3d≧2F だと、いちばん長いのが はしの d cm(問題の数と同じ)になる。3つおりで 3d＝2F だと、ヒント②の「はしから□cm」が答えと同じ数になる
      if (2 * d === F2 || (k === 2 && 3 * d >= 2 * F2) || (k === 3 && 3 * d === 2 * F2)) continue;
      const { cuts, pcs } = himoCuts(k, F2, [d]), L = k * F2, ans = Math.max(...pcs);
      const q = build(G, 3, `長さ${L}cmのひもを、図のように${k}つにおって(はしからはしまで${F2}cm)、左はしから${d}cmのところをはさみで切りました。<br>切れたひものうち、いちばん長いひもは何cmですか。`, ans,
        // まちがい: 広げずに考える(F−d)・1か所しか切れないと思う(全体−d)と、もう1つ(F・d・2d・F＋d・いちばん短いひも)。のこりは近い数
        [F2 - d, L - d, pick([F2, d, 2 * d, F2 + d, Math.min(...pcs)])], "cm",
        `ひもを広げて、どこが切れたかを考える。切れたのは、はしから ${cuts.join("cm、")}cm のところ。${figHimoOpen(L, cuts, pcs)}ひもの長さは ${pcs.join("cm、")}cm になるので、いちばん長いのは <b>${ans}cm</b>。`, figHimo(k, F2, [d], `${d}cm`));
      q.hints = ["ひもを広げた図をかいて、切れたところに印をつけよう。",
        k === 2 ? `2だん目は、右から左へもどっている。左はしから${d}cmのところは、広げると、はしから${2 * F2 - d}cmのところ。`
          : `2だん目は右から左へもどり、3だん目はまた左から右へ進む。2だん目の切れ目は、広げると はしから${2 * F2 - d}cmのところ。3だん目は?`];
      return withAim(q, "広げたときの長さ", "おったままでは長さがわからない。ひもを広げると、切れ目がどこにできるかを考えよう。");
    }
  }

  /* ---------- 41 本のページ(□ページ目から△ページ目までは △−□＋1) ---------- */
  function page(lv) {
    const G = "本のページ", who = pick(["ゆうとくん", "みおさん", "そらくん", "あかりさん"]);
    if (lv === 1) {
      const p = ri(4, 12), n = ri(3, 8), ans = (n - 1) * p + 1;
      return build(G, 1, `${who}は、本を1ページ目から、毎日${p}ページずつ読みます。<br>${n}日目は、何ページ目から読みはじめますか。`, ans,
        [n * p, (n - 1) * p, n * p + 1, (n - 1) * p - 1, ans + p], "ページ目",
        `${n - 1}日目までに ${p}×${n - 1}＝${(n - 1) * p}ページ読み終わっている。だから${n}日目は、そのつぎの <b>${ans}ページ目</b>から。`);
    }
    const p = ri(5, 9), n = ri(3, 7), s = (n - 1) * p + 1, e = n * p;   // 1日のページ数は1けた(2けたでわるわり算にしない)
    // 解説の表: 日ごとに読むページ。cols は [日, ページ, 黄色にするか]
    const dayTab = cols => `<table class="ttab"><tr><th>日</th>${cols.map(c => `<th>${c[0]}</th>`).join("")}</tr><tr><th>読むページ</th>${cols.map(c => `<td${c[2] ? ' class="hit"' : ""}>${c[1]}</td>`).join("")}</tr></table>`;
    const dot = ["…", "…"], head = [["1日目", `1〜${p}`], ["2日目", `${p + 1}〜${2 * p}`], ...(n > 3 ? [dot] : []), [`${n}日目`, `${s}〜${e}`], dot];
    if (lv === 2) {
      const D = ri(n + 3, 16), T = D * p;
      return withAim(hint2(build(G, 2, `${who}は、本を1ページ目から、毎日同じページ数ずつ読みます。${n}日目には、${s}ページ目から${e}ページ目までを読みました。<br>全部で${T}ページの本を読み終わるのは、何日目ですか。`, D,
        spreadW(D, [T % (e - s) ? 0 : T / (e - s), Math.ceil(T / (e - s)), D + 1, D - 1, n + D, Math.round(T / 10)]), "日目",
        `1日に読むのは ${e}−${s}＋1＝${p}ページ(${e}−${s}＝${e - s} ではない! ${s}ページ目も読んでいる)。${dayTab([...head, [`${D}日目`, `${T - p + 1}〜${T}`, true]])}${T}÷${p}＝<b>${D}日目</b>に読み終わる。`),
        `${n}日目に読んだのは何ページ? ${s}ページ目も読んでいるよ。`, `1日に読むページ数がわかったら、${T}ページを その数ずつに分けよう。`),
        "1日のページ数が書いていない", `読み終わる日を出すには、1日に読むページ数がいるね。${n}日目に読んだところから、まずそれを出そう。`);
    }
    const D = ri(n + 3, 15), r = ri(1, p - 1), T = D * p + r;
    const tail = last => dayTab([...head, [`${D}日目`, `${D * p - p + 1}〜${D * p}`], [`${D + 1}日目`, last, true]]);
    if (Math.random() < 0.5) {   // ステップと同じ「何日目に読み終わる」を、わりきれないページ数で聞く(のこりのページを読む日も1日いる)
      return withAim(hint2(build(G, 3, `${who}は、本を1ページ目から、毎日同じページ数ずつ読みます。${n}日目には、${s}ページ目から${e}ページ目までを読みました。<br>全部で${T}ページの本を読み終わるのは、何日目ですか。`, D + 1,
        spreadW(D + 1, [D, Math.ceil(T / (e - s)), Math.floor(T / (e - s)), D + 2]), "日目",
        `1日に読むのは ${e}−${s}＋1＝${p}ページ。${T}÷${p}＝${D}あまり${r}。${D}日目までに${D * p}ページ読んでも、まだ${r}ページのこっているので、それを読む日が もう1日いる。${tail(`${D * p + 1}〜${T}`)}${D}＋1＝<b>${D + 1}日目</b>に読み終わる。`),
        `1日に読むのは何ページ? ${s}ページ目から${e}ページ目までを数えよう。`,
        `${T}÷${p} はわりきれない。のこった はんぱのページを読む日も、1日に数えよう。`),
        "ページ数が、わりきれない", "1日分ずつ分けていくと、さいごに少しのこるね。のこったページは、いつ読むのかな?");
    }
    return withAim(hint2(build(G, 3, `${who}は、本を1ページ目から、毎日同じページ数ずつ読みます。${n}日目には、${s}ページ目から${e}ページ目までを読みました。この本は全部で${T}ページです。<br>さいごの日に読むのは何ページですか。`, r,
      spreadW(r, [p, p - r, T % (e - s) || 0, r + 1, D + 1, D]), "ページ",
      `1日に読むのは ${e}−${s}＋1＝${p}ページ。${T}÷${p}＝${D}あまり${r} なので、${D}日間で${D * p}ページ読み、のこりの <b>${r}ページ</b>を${D + 1}日目(さいごの日)に読む。${tail(`${D * p + 1}〜${T}<br>(${r}ページ)`)}`),
      `1日に読むのは何ページ? ${s}ページ目から${e}ページ目までを数えよう。`,
      `${T}ページを1日分ずつに分けると、さいごに はんぱが出る。その はんぱ(あまり)が、さいごの日に読む分だよ。`),
      "さいごの日だけ、ページ数がちがう", "まず、毎日読むページ数を出して、その数ずつ分けていこう。さいごの日に読むのは、どんな分かな?");
  }

  /* ---------- 42 記号入れ(×は先に計算する) ---------- */
  const OPS = ["＋", "−", "×"];
  function collapse(nums, ops) {   // ×を先に計算して、たし算・ひき算だけの式にする
    const t = [nums[0]], o = [];
    ops.forEach((op, i) => { if (op === "×") t[t.length - 1] *= nums[i + 1]; else { o.push(op); t.push(nums[i + 1]); } });
    return { t, o };
  }
  const evalP = (nums, ops) => { const { t, o } = collapse(nums, ops); return o.reduce((v, op, i) => op === "＋" ? v + t[i + 1] : v - t[i + 1], t[0]); };
  const evalL = (nums, ops) => ops.reduce((v, op, i) => op === "＋" ? v + nums[i + 1] : op === "−" ? v - nums[i + 1] : v * nums[i + 1], nums[0]);
  function kigou(lv) {
    const G = "記号入れ", k = lv + 1, combos = [];
    (function rec(a) { if (a.length === k) { combos.push(a); return; } OPS.forEach(o => rec([...a, o])); })([]);
    // ×を先に計算したあと、左から順に計算していく。とちゅうで0より小さくなる式は 答えにしない(3年生は まだ計算できない)
    const run = c => { const { t, o } = collapse(c.nums, c.ops); let v = t[0]; const st = []; for (let i = 0; i < o.length; i++) { const w = o[i] === "＋" ? v + t[i + 1] : v - t[i + 1]; st.push(`${v}${o[i]}${t[i + 1]}＝${w}`); v = w; if (v < 0) return null; } return { t, o, st }; };
    for (;;) {
      const nums = Array.from({ length: k + 1 }, () => ri(lv === 1 ? 1 : 2, 9)), val = combos.map(c => evalP(nums, c));
      const cand = combos.filter((c, i) => val[i] > 0 && val[i] <= 200 && val.filter(v => v === val[i]).length === 1 && (lv === 1 || c.includes("×"))
        && run({ nums, ops: c }) && collapse(nums, c).t.every(v => v <= 200));
      if (!cand.length) continue;
      // わな: 左から順に計算すると T になってしまう ほかの記号の組。シュートは 7割を わなつきにする
      const trapOf = c => combos.filter(x => x !== c && evalL(nums, x) === evalP(nums, c));
      const withTrap = cand.filter(c => trapOf(c).length);
      const wantTrap = lv === 3 && Math.random() < 0.7;
      if (wantTrap && !withTrap.length) continue;
      const ans = wantTrap ? pick(withTrap) : pick(cand), T = evalP(nums, ans), lab = c => c.join(" ");
      const trap = trapOf(ans);
      const rest = shuffle(combos.filter(c => c !== ans && !trap.includes(c))).sort((p, q) => Math.abs(evalP(nums, p) - T) - Math.abs(evalP(nums, q) - T));
      const { t, o, st } = run({ nums, ops: ans }), mid = t.map((v, i) => i ? `${o[i - 1]} ${v}` : v).join(" ");
      // 解説の図: ×でつながった かたまり(先に計算するところ)を 黄色(mk)でかこんだ式
      let mkExpr = "";
      for (let i = 0; i < nums.length;) { let j = i; while (j < ans.length && ans[j] === "×") j++;
        const g = nums.slice(i, j + 1).join(" × "); mkExpr += (i ? ` ${ans[i - 1]} ` : "") + (j > i ? `<span class="mk">${g}</span>` : g); i = j + 1; }
      const q = buildStr(G, lv, `□に「＋」「−」「×」のどれかを1つずつ入れて、式を正しくします(同じ記号を何回使ってもかまいません)。<div class="eq">${nums.map((v, i) => i ? `<span class="box">□</span>${v}` : v).join(" ")} ＝ ${T}</div>□に入る記号を、左から順にならべたものはどれですか。`,
        lab(ans), [...trap, ...rest].map(lab),
        `${ans.includes("×") ? "×を先に計算する(黄色のところ)。" : ""}<div class="eq">${mkExpr}${ans.includes("×") && o.length ? ` ＝ ${mid}` : ""} ＝ ${T}</div>${st.length > 1 ? `左から順に、${st.join("、")}。` : ""}答えは <b>${lab(ans)}</b>。${trap.length ? `(左から順に計算すると「${lab(trap[0])}」でも${T}になってしまうけれど、×を先に計算するきまりなので、まちがい)` : ""}`);
      if (lv > 1) q.hints = [`ぜんぶ「＋」にすると ${nums.join("＋")}＝${sum(nums)}。答えの${T}とくらべて、×で大きくしないと とどかないところをさがそう。`,
        trap.length ? "×は、＋や−より先に計算する。左から順に計算すると合って見える記号の組(わな)があるので、×のところを先に計算して たしかめよう。"
          : "×は、＋や−より先に計算する。記号を入れたら、×のところを先に計算して、答えと合うか たしかめよう。"];
      // ヒントボタン: ジャンプ(lv2)は □が3つ、シュート(lv3)は □が4つ(わなつきか どうかで分ける)
      if (lv === 2) return withAim(q, "□が3つで、入れ方が多い", "1つずつ全部ためすと たいへん。どこに×を入れると答えの大きさに近づくか、先に見当をつけてから ためそう。");
      if (lv === 3 && trap.length) return withAim(q, "□が4つ・わなもある", "答えが合っても安心しないで。×を先に計算するきまりを守って、もう一度たしかめよう。");
      if (lv === 3) return withAim(q, "□が4つで、入れ方がとても多い", "全部ためすと、とても時間がかかるね。×が入りそうな場所を先にしぼって、ためす組をへらそう。");
      return withAim(q, "記号を入れてためす", "記号を入れたら、式を計算して答えとくらべよう。大きすぎたら、小さすぎたら、どの記号をかえる?");
    }
  }

  /* ---------- 43 相関表(2回のテストの点数ごとの人数) ---------- */
  function soukan(lv) {
    const G = "相関表", n = lv === 3 ? 5 : 4, pts = Array.from({ length: n }, (_, i) => (lv === 3 ? 0 : 1) + i);
    for (;;) {
      const M = pts.map(() => pts.map(() => Math.random() < 0.25 ? 0 : ri(1, 4))), total = sum(M.flat());
      if (total < 18 || total > 40) continue;
      const cnt = f => sum(pts.flatMap((a, i) => pts.map((b, j) => f(a, b) ? M[i][j] : 0)));
      let ask, f, wr = [], hints = null, aim = null;
      if (lv === 1) {
        const v = pick(pts.slice(1, -1)), mode = ri(0, 2);
        if (mode === 0) { ask = `1回目が${v}点だった人は何人ですか。`; f = a => a === v; wr = [cnt((a, b) => b === v), M[v - pts[0]][v - pts[0]]]; }
        else if (mode === 1) { ask = `2回目が${v}点以上だった人は何人ですか。`; f = (a, b) => b >= v; wr = [cnt((a, b) => b > v), cnt(a => a >= v)]; }
        else { ask = `2回とも${v}点以上だった人は何人ですか。`; f = (a, b) => a >= v && b >= v; wr = [cnt((a, b) => a >= v || b >= v), cnt((a, b) => a > v && b > v)]; }
      } else if (lv === 2) {
        if (Math.random() < 0.6) { const s = ri(pts[0] * 2 + 2, pts[n - 1] * 2 - 2); ask = `2回の点数の合計が${s}点の人は何人ですか。`; f = (a, b) => a + b === s; wr = [cnt((a, b) => a + b === s + 1), cnt((a, b) => a + b === s - 1), cnt((a, b) => a + b >= s)]; }
        else { ask = `1回目と2回目の点数が同じだった人は何人ですか。`; f = (a, b) => a === b; wr = [cnt((a, b) => a !== b), cnt((a, b) => Math.abs(a - b) <= 1)]; }
      } else {
        if (Math.random() < 0.5) { ask = `1回目より2回目のほうが点数が高かった人は何人ですか。`; f = (a, b) => b > a; wr = [cnt((a, b) => a > b), cnt((a, b) => b >= a)];
          hints = ["表の中で、1回目と2回目が同じ点のマス(左上から右下へ、ななめにならぶ)をさがそう。",
            "2回目のほうが高いのは、そのななめの線より右上のマス。同じ点のマスは入れないよ。"];
          aim = ["どちらが高いかの条件", "条件に合うマスは、表の中で ひとかたまりになっているよ。どこが「さかいめ」かを見つけて、表を分けて考えよう。"]; }
        else { const s = ri(4, 6); ask = `2回の点数の合計が${s}点以上の人は何人ですか。`; f = (a, b) => a + b >= s; wr = [cnt((a, b) => a + b > s), cnt((a, b) => a + b === s), cnt((a, b) => a >= s / 2 && b >= s / 2)];
          hints = [`まず、2回の合計が ちょうど${s}点になるマスに しるしをつけよう(右上から左下へ、ななめにならぶよ)。`,
            `「${s}点以上」には、${s}点ちょうども入る。しるしのマスと、それより右下のマスの人数を全部たそう。`];
          aim = ["合計が「〜点以上」", "合計が大きくなるのは、表のどちらのほうかな? 条件に合うマスと合わないマスの「さかいめ」を見つけよう。"]; }
      }
      const ans = cnt(f);
      if (ans < 2 || ans === total) continue;
      const tab = hit => `<table class="ctab"><tr><th class="corner">1回目＼2回目</th>${pts.map(p => `<th>${p}点</th>`).join("")}</tr>${pts.map((a, i) => `<tr><th>${a}点</th>${pts.map((b, j) => `<td class="${hit && f(a, b) ? "hit" : ""}">${M[i][j] || ""}</td>`).join("")}</tr>`).join("")}</table>`;
      // まちがいは「となりの条件で数えた人数」から1〜2こ(のこりは numChoices が 答えの上と下に ちらす)
      const q = build(G, lv, `クラスの${total}人が、4点まんてんの小テストを2回受けました${pts[0] ? "(0点の人はいませんでした)" : ""}。表は、1回目(たて)と2回目(よこ)の点数ごとの人数です(空らんは0人)。${tab(false)}${ask}`, ans,
        shuffle([...new Set([...wr, total - ans])].filter(w => w > 0 && w !== ans)).slice(0, ri(1, 2)), "人",
        `条件に合うマス(色のついたマス)の人数をたす。${tab(true)}合わせて <b>${ans}人</b>。`);
      if (hints) q.hints = hints;
      // ヒントボタン: ゲームで使うのは lv3(ジャンプ)だけ(ホップ・ステップ・シュートは easy5.js)
      return aim ? withAim(q, ...aim) : q;
    }
  }

  /* ---------- 44 ぬり分け(となりはちがう色) ---------- */
  const KANA5 = "アイウエオ";
  const svText = (x, y, t, sz) => `<text x="${x}" y="${y}" font-size="${sz || 20}" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="#1d2b4f">${t}</text>`;
  const svRect = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="#1d2b4f" stroke-width="2.5"/>`;
  const NURI = {
    stripe: n => ({ n, adj: Array.from({ length: n - 1 }, (_, i) => [i, i + 1]), name: `${n}つのしま`,
      svg: SV(n * 48 + 8, 78, Array.from({ length: n }, (_, i) => svRect(4 + i * 48, 4, 48, 70) + svText(28 + i * 48, 39, KANA5[i])).join(""), Math.min(n * 58, 300)) }),
    ta: () => ({ n: 4, adj: [[0, 1], [0, 2], [1, 3], [2, 3]], note: "(かどの点だけでくっついているところは、同じ色でもかまいません)",
      svg: SV(118, 118, [[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y], i) => svRect(4 + x * 55, 4 + y * 55, 55, 55) + svText(31 + x * 55, 31 + y * 55, KANA5[i])).join(""), 140) }),
    T: () => ({ n: 4, adj: [[0, 1], [0, 2], [0, 3], [1, 2], [2, 3]],
      svg: SV(158, 108, svRect(4, 4, 150, 44) + svText(79, 26, KANA5[0]) + [1, 2, 3].map(i => svRect(4 + (i - 1) * 50, 48, 50, 56) + svText(29 + (i - 1) * 50, 76, KANA5[i])).join(""), 190) }),
    wheel: () => ({ n: 5, adj: [[0, 1], [1, 3], [3, 2], [2, 0], [4, 0], [4, 1], [4, 2], [4, 3]],
      svg: SV(148, 148, svRect(4, 4, 140, 140) + `<line x1="74" y1="4" x2="74" y2="144" stroke="#1d2b4f" stroke-width="2.5"/><line x1="4" y1="74" x2="144" y2="74" stroke="#1d2b4f" stroke-width="2.5"/><circle cx="74" cy="74" r="30" fill="#fff" stroke="#1d2b4f" stroke-width="2.5"/>` +
        svText(30, 30, KANA5[0]) + svText(118, 30, KANA5[1]) + svText(30, 118, KANA5[2]) + svText(118, 118, KANA5[3]) + svText(74, 74, KANA5[4]), 170) }),
  };
  function nuriCount(L, c, all) {
    let cnt = 0; const col = Array(L.n).fill(0);
    (function rec(i) {
      if (i === L.n) { if (!all || new Set(col).size === c) cnt++; return; }
      for (let x = 0; x < c; x++) { col[i] = x; if (L.adj.every(([a, b]) => !((a === i && b < i && col[b] === x) || (b === i && a < i && col[a] === x)))) rec(i + 1); }
    })(0);
    return cnt;
  }
  function nuri(lv) {
    // ★1(3問目): しま・T(かけ算でとける)。★2(4問目): 田の字・車輪・「全部の色を使う」(場合分け・ひき算のひとひねり)
    // 同じ★の中で答えが重ならないようにえらんだ(★1: 24・36・6・48・108、★2: 18・84・6・42・12)。同じ数ばかり答えになると、数でわかってしまう
    const G = "ぬり分け", SET = {
      1: [["stripe", 4, 3, false], ["stripe", 3, 4, false], ["T", 0, 3, false], ["T", 0, 4, false], ["stripe", 4, 4, false]],
      2: [["ta", 0, 3, false], ["ta", 0, 4, false], ["wheel", 0, 3, false], ["stripe", 5, 3, true], ["ta", 0, 3, true]],
      3: [["wheel", 0, 4, false], ["ta", 0, 3, true], ["stripe", 5, 3, true], ["stripe", 4, 3, true]],
    };
    const [kind, nn, c, all] = pick(SET[lv]), L = NURI[kind](nn), ans = nuriCount(L, c, all), names = ["赤", "青", "黄", "緑"].slice(0, c).join("・");
    const tot = nuriCount(L, c, false), x = Array(L.n - 1).fill(c - 1), ring = (c - 1) * (c - 2) * ((c - 2) + (c - 3) ** 2);
    const how = kind === "stripe" ? (!all ? `アは${c}通り。そのあとは、どこも「左どなりとちがう色」なので${c - 1}通りずつ。${[c, ...x].join("×")}＝${ans}`
        : L.n === 3 ? `3つとも全部ちがう色になるので ${c}×${c - 1}×${c - 2}＝${ans}`
        : `となりがちがう色になるぬり方は ${[c, ...x].join("×")}＝${tot}通り。そのうち2色しか使っていないもの(1つおきに同じ色)が ${c}×${c - 1}＝${c * (c - 1)}通りあるので、${tot}−${c * (c - 1)}＝${ans}`)
      : kind === "T" ? `アは${c}通り。イ・ウ・エはどれもアとくっついているので、アの色は使えない。イは${c - 1}通り、ウはアともイともちがうので${c - 2}通り、エはアともウともちがうので${c - 2}通り。${c}×${c - 1}×${c - 2}×${c - 2}＝${ans}`
      : kind === "ta" ? (all ? `まず、となりがちがう色になるぬり方を数える。アは${c}通り、イは${c - 1}通り。ウがイと同じ色ならエは${c - 1}通り、ウがイとちがう色(${c - 2}通り)ならエは${c - 2}通り。${c}×${c - 1}×(1×${c - 1}＋${c - 2}×${c - 2})＝${tot}通り。そのうち2色しか使っていないもの(アとエが同じ色、イとウが同じ色)が ${c}×${c - 1}＝${c * (c - 1)}通りあるので、${tot}−${c * (c - 1)}＝${ans}`
        : `アは${c}通り、イは${c - 1}通り。ウ(アのとなり)は「イと同じ色」か「イとちがう色」かで分ける。イと同じ色(1通り)なら、エはイ(＝ウ)とちがえばよいので${c - 1}通り。イとちがう色(${c - 2}通り)なら、エはイともウともちがうので${c - 2}通り。${c}×${c - 1}×(1×${c - 1}＋${c - 2}×${c - 2})＝${ans}`)
      : `まん中のオは${c}通り。まわりの4つはオの色が使えないので、のこりの${c - 1}色でぬる。アは${c - 1}通り、イは${c - 2}通り。ウ(アのとなり)が「イと同じ色」か「イとちがう色」かで分けると、まわりは ${c - 1}×${c - 2}×(1×${c - 2}＋${c - 3}×${c - 3})＝${ring}通り。${c}×${ring}＝${ans}`;
    const H = kind === "stripe" ? (!all ? ["アから順に、何色えらべるかを考えよう。アは何通り?", `アのあとは、左どなりとちがう色ならいいので${c - 1}通りずつ。2つとなりとは同じ色でもいいよ。`]
        : L.n === 3 ? [`3つの部分に${c}色を全部使うと、どんなぬり方になるかな。`, "3つとも全部ちがう色になる。アから順に、何色えらべるか考えよう。"]
        : ["まず、となりがちがう色になるぬり方を、全部で何通りか数えよう。", `その中には、2色しか使っていないもの(1つおきに同じ色)がまざっている。それをひこう。`])
      : kind === "T" ? ["ほかの全部と くっついている部分から先に色を決めよう。", "アは、イ・ウ・エの全部ととなり合う。アの色を決めたら、イ・ウ・エはのこりの色でぬる。"]
      : kind === "ta" ? (all ? ["まず、となりがちがう色になるぬり方を全部数えよう(アとエ、イとウは同じ色でもいい)。", "その中から、2色しか使っていないもの(アとエが同じ色、イとウが同じ色)をひこう。"]
        : ["アとエ、イとウは、かどの点だけでくっついているので 同じ色でもいいよ。", "アとイを決めたら、ウが「イと同じ色」か「イとちがう色」かで分けて数えよう。"])
      : ["まん中のオは、まわりの4つ全部ととなり合う。オの色から決めよう。", `まわりの4つは、のこりの${c - 1}色で、輪のようにつながっている。ウが「イと同じ色」か「ちがう色」かで分けよう。`];
    // 解説の図: 部分ごとに「何通り」かを書きこむ。全部の色を使うときは、ひく「2色だけのぬり方」のれい
    const tx = (x, y, t, sz, col) => `<text x="${x}" y="${y}" font-size="${sz}" font-weight="800" text-anchor="middle" dominant-baseline="central" fill="${col || "#1d2b4f"}">${t}</text>`;
    const lab2 = (cx, cy, i, lab) => tx(cx, cy - (lab ? 9 : 0), KANA5[i], 18) + (lab ? tx(cx, cy + 13, lab, 12, "#c0392b") : "");
    const cell = (x, y, w, h, i, lab, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill || "#fff"}" stroke="#1d2b4f" stroke-width="2.5"/>` + lab2(x + w / 2, y + h / 2, i, lab);
    const way = k => `${k}通り`, RB = ["#ff9a8f", "#8fb6ff"], cap = t => `<div class="figcap">${t}</div>`;
    const taGrid = (ox, oy, labs, fills) => [[0, 0], [1, 0], [0, 1], [1, 1]].map(([gx, gy], i) => cell(ox + gx * 60, oy + gy * 60, 60, 60, i, labs[i], fills && fills[i])).join("");
    let exFig;
    if (kind === "stripe") {
      const labs = !all ? [way(c), ...Array(L.n - 1).fill(way(c - 1))] : L.n === 3 ? [way(c), way(c - 1), way(c - 2)] : [];
      const fills = all && L.n > 3 ? Array.from({ length: L.n }, (_, i) => RB[i % 2]) : [];
      exFig = SV(L.n * 56 + 8, 72, Array.from({ length: L.n }, (_, i) => cell(4 + i * 56, 4, 56, 64, i, labs[i], fills[i])).join(""), Math.min(L.n * 62, 320)) +
        cap(all && L.n > 3 ? "このように 2色だけで ぬったもの(1つおきに同じ色)を ひく" : "左から じゅんに ぬるときの、えらべる色の数");
    } else if (kind === "T") {
      exFig = SV(188, 124, cell(4, 4, 180, 56, 0, way(c)) + [1, 2, 3].map(i => cell(4 + (i - 1) * 60, 60, 60, 60, i, way(i === 1 ? c - 1 : c - 2))).join(""), 200) +
        cap("アから じゅんに ぬるときの、えらべる色の数");
    } else if (kind === "ta") {
      exFig = all ? SV(128, 128, taGrid(4, 4, [], [RB[0], RB[1], RB[1], RB[0]]), 140) + cap("このように 2色だけで ぬったもの(アとエ、イとウが同じ色)を ひく")
        : SV(290, 150, tx(64, 12, "ウがイと同じ色", 13) + taGrid(4, 26, [way(c), way(c - 1), "イと同じ", way(c - 1)]) +
          tx(226, 12, "ウがイとちがう色", 13) + taGrid(166, 26, [way(c), way(c - 1), way(c - 2), way(c - 2)]), 320) + cap("ウの色で 2つに分けて数える");
    } else {
      const labs = [way(c - 1), way(c - 2), c === 3 ? "イと同じ" : "", c === 3 ? way(c - 2) : ""];
      exFig = SV(158, 158, [[4, 4], [79, 4], [4, 79], [79, 79]].map(([x, y]) => `<rect x="${x}" y="${y}" width="75" height="75" fill="#fff" stroke="#1d2b4f" stroke-width="2.5"/>`).join("") +
        `<circle cx="79" cy="79" r="32" fill="#fff" stroke="#1d2b4f" stroke-width="2.5"/>` +
        [[34, 34], [124, 34], [34, 124], [124, 124]].map(([x, y], i) => lab2(x, y, i, labs[i])).join("") + lab2(79, 79, 4, way(c)), 180) +
        cap(c === 3 ? "ウは、イと同じ色しか ぬれない" : "ウが イと同じ色か ちがう色かで 分けて数える");
    }
    const A = all ? ["色を全部使う 条件がある", "「全部使う」を そのまま数えるのは むずかしいよ。ぎゃくに、全部は使っていない ぬり方は どんなものかな?"]
      : kind === "stripe" ? ["書き出すと とても多い", "全部書き出すのは たいへん。ステップの樹形図のように、えだの分かれ方を見よう。どこでも 同じ数ずつ分かれるかな?"]
      : kind === "T" ? ["全部ととなり合う部分がある", "ぬる じゅん番が大事だよ。それぞれの部分が いくつの部分と となり合っているか 数えて、どこから ぬるか決めよう。"]
      : kind === "ta" ? ["場合によって えらべる色がかわる", "じゅんに かけ算するだけでは 数えられないところがあるよ。えらべる色の数が かわるところで、場合を分けて数えよう。"]
      : ["まん中が 全部ととなり合う", "いちばん多くの部分と となり合うところから ぬろう。そのあと、のこりの部分は どんなつながり方をしているかな?"];
    return withAim(zHinted(build(G, lv, `図の${L.n}つの部分を、${names}の${c}色でぬり分けます。となり合う部分は、ちがう色にします${L.note || ""}。${all ? `<b>${c}色を全部</b>使います。` : "使わない色があってもかまいません。"}<br>ぬり方は全部で何通りありますか。`, ans,
      zSpread(ans, [c ** L.n, c * (c - 1) ** (L.n - 1), all ? tot : ans * 2, ans + 6, ans - 6, c * (c - 1) * (c - 2)]), "通り",
      `ぬる順番を決めて、1か所ずつ「何色えらべるか」をかけ算する。${how}。全部で <b>${ans}通り</b>。<div>${exFig}</div>`, L.svg), H[0], H[1]), A[0], A[1]);
  }

  /* ---------- 45 数さがし(もれなく書き出す) ---------- */
  function kazusagashi(lv) {
    const G = "数さがし", dg = v => String(v).split("").map(Number);
    for (;;) {
      // alt: 条件を1つ見おとして数えたときの数(よくあるまちがい) / h: ヒント2つ
      let s, lo = 100, hi = 999, cond, txt, alt = () => [], h = null, aim = null;
      const H1 = "百の位を1から順に決めて、のこりの2つの位に入る数を書き出そう。";
      if (lv === 1) { s = ri(4, 14); lo = 10; hi = 99; cond = v => sum(dg(v)) === s; txt = `十の位の数と一の位の数をたすと${s}になる2けたの数`; }
      else if (lv === 2) {
        if (Math.random() < 0.5) { s = ri(4, 7); cond = v => !dg(v).includes(0) && sum(dg(v)) === s; txt = `0を使わない3けたの数のうち、3つの位の数をたすと${s}になる数`;
          alt = () => [cnt(v => sum(dg(v)) === s)];
          h = [H1, "0は使えないので、十の位も一の位も1から。百の位を決めたら、十の位を1から順に書き出そう。"];
          aim = ["百の位まである数", "けたがふえると、書き出す数も多くなって もれやすいね。書き出す順番を先に決めて、表にしていこう。"]; }
        else { s = ri(6, 14); lo = 10; hi = 99; cond = v => sum(dg(v)) === s && dg(v)[0] < dg(v)[1]; txt = `十の位の数と一の位の数をたすと${s}になり、一の位の数のほうが大きい2けたの数`;
          alt = () => [cnt(v => sum(dg(v)) === s), cnt(v => sum(dg(v)) === s && dg(v)[0] <= dg(v)[1])];
          h = ["十の位を1から順に決めて、一の位に入る数を書き出そう。", "一の位のほうが大きいものだけを数える。十の位と一の位が同じ数のものは入らないよ。"];
          aim = ["条件が2つある", "まず「たした数」の条件だけで全部書き出そう。そのあと、もう1つの条件に合わないものを消そう。"]; }
      } else if (Math.random() < 0.5) { s = ri(8, 17); cond = v => { const [a, b, c] = dg(v); return a < b && b < c && a + b + c === s; }; txt = `百の位 ＜ 十の位 ＜ 一の位 になっていて、3つの位の数をたすと${s}になる3けたの数`;
        alt = () => [cnt(v => { const [a, b, c] = dg(v); return a <= b && b <= c && a + b + c === s; })];
        h = [H1, "百の位＜十の位＜一の位 なので、十の位は 百の位より大きい数から書きはじめよう。同じ数字は使えないよ。"];
        aim = ["数字の大きさの順が決まっている", "大きさの順が決まっていると、ならべ方も しぼられるね。どんな数字の組なら合うかを考えながら、小さい順に書き出そう。"]; }
      else { s = ri(5, 8); cond = v => new Set(dg(v)).size === 3 && sum(dg(v)) === s; txt = `3つの位の数がすべてちがい、たすと${s}になる3けたの数`;
        alt = () => [cnt(v => sum(dg(v)) === s), cnt(v => new Set(dg(v)).size === 3 && !dg(v).includes(0) && sum(dg(v)) === s)];
        h = [H1, "0は百の位には入れられない(十の位・一の位ならOK)。同じ数字を2回使っていないかも見てね。"];
        aim = ["0と「すべてちがう」の条件", "条件が2つあるので、書き出したあとで1つずつ見なおそう。0は、百の位・十の位・一の位の どこなら使えるかな?"]; }
      function cnt(c) { let k = 0; for (let v = lo; v <= hi; v++) if (c(v)) k++; return k; }
      const list = []; for (let v = lo; v <= hi; v++) if (cond(v)) list.push(v);
      if (list.length < 3 || list.length > (lv === 3 ? 18 : 24)) continue;   // シュートの書き出しは18こまで
      const ans = list.length;
      // まちがいは「1つもらした・2回数えた」と「条件を1つ見おとした数」から1〜2こ。のこりは numChoices が ちらす
      // (いつも2こだと、答えより大きいまちがいが かならず入り、答えが「いちばん大きい数」に ならなくなる)
      // 解説の表: いちばん上の位ごとに、できる数をならべる(どこで もれたかを 見つけやすいように)
      const topOf = v => Math.floor(v / lo), TOP = lo === 100 ? "百の位" : "十の位";
      const byTop = `<table class="ttab"><tr><th>${TOP}</th><th>できる数</th><th>何こ</th></tr>${[...new Set(list.map(topOf))].map(d => { const g = list.filter(v => topOf(v) === d);
        return `<tr><th>${d}</th><td style="white-space:normal">${g.join("、")}</td><td>${g.length}こ</td></tr>`; }).join("")}</table>`;
      const q = build(G, lv, `${txt}は、全部で何こありますか。`, ans, shuffle([ans + 1, ans - 1, ...alt()].filter(w => w > 0 && w !== ans)).slice(0, ri(1, 2)), "こ",
        `${TOP}ごとに、小さい順に もれなく書き出す。${byTop}全部で <b>${ans}こ</b>。`);
      if (h) q.hints = h;
      // ヒントボタン: ゲームで使うのは lv2(ジャンプ)と lv3(シュート)
      return aim ? withAim(q, ...aim) : q;
    }
  }

  /* ---------- 46 図形の規則(●のならび方) ---------- */
  const DOTS = {
    L: { f: n => [...Array(n).keys()].map(i => [i, n - 1]).concat([...Array(n - 1).keys()].map(j => [0, j])), c: n => 2 * n - 1, step: 2, start: 1,
      how: (N, v) => `1番目は1こ。そのあと、たてとよこに1こずつ、2こずつふえる。${N}番目は 1＋2×${N - 1}＝<b>${v}こ</b>。` },
    plus: { f: n => { const c = n - 1, a = [[c, c]]; for (let k = 1; k < n; k++) a.push([c + k, c], [c - k, c], [c, c + k], [c, c - k]); return a; }, c: n => 4 * n - 3, step: 4, start: 1,
      how: (N, v) => `1番目は1こ。そのあと、上下左右に1こずつ、4こずつふえる。${N}番目は 1＋4×${N - 1}＝<b>${v}こ</b>。` },
    frame: { f: n => { const a = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) if (!i || !j || i === n || j === n) a.push([i, j]); return a; }, c: n => 4 * n, step: 4, start: 4,
      how: (N, v) => `□番目は、1辺に(□＋1)こならんだ正方形のまわり。かどを2回数えないように「(1辺の数−1)×4」で、${N}×4＝<b>${v}こ</b>。` },
    sq: { f: n => { const a = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) a.push([i, j]); return a; }, c: n => n * n,
      how: (N, v) => `□番目は、たて□こ・よこ□こ の正方形。${N}×${N}＝<b>${v}こ</b>。` },
    rect: { f: n => { const a = []; for (let i = 0; i <= n; i++) for (let j = 0; j < n; j++) a.push([i, j]); return a; }, c: n => n * (n + 1),
      how: (N, v) => `□番目は、たて□こ・よこ(□＋1)こ の長方形。${N}×${N + 1}＝<b>${v}こ</b>。` },
    tri: { f: n => { const a = []; for (let j = 0; j < n; j++) for (let i = 0; i <= j; i++) a.push([i, j]); return a; }, c: n => n * (n + 1) / 2,
      how: (N, v) => `□番目は、1だん目から1こずつふえる階だん。${Array.from({ length: N }, (_, i) => i + 1).join("＋")}＝<b>${v}こ</b>。` },
  };
  function figDotSeq(f, upto) {
    const s = 13, gap = 30, figs = []; let x = 10, H = 0, b = "";
    for (let k = 1; k <= upto; k++) { const d = f(k); figs.push({ d, w: (Math.max(...d.map(q => q[0])) + 1) * s, h: (Math.max(...d.map(q => q[1])) + 1) * s }); }
    figs.forEach(g => H = Math.max(H, g.h));
    figs.forEach((g, k) => {
      const oy = 6 + H - g.h;
      b += g.d.map(([i, j]) => `<circle cx="${x + i * s + s / 2}" cy="${oy + j * s + s / 2}" r="4.6" fill="#1d2b4f"/>`).join("");
      b += `<text x="${x + g.w / 2}" y="${H + 24}" font-size="13" font-weight="700" text-anchor="middle" fill="#5a6380">${k + 1}番目</text>`;
      x += g.w + gap;
    });
    return SV(x - gap + 10, H + 30, b, Math.min((x - gap + 10) * 1.45, 380));
  }
  // ★2・★3 は「ふえ方が だんだん大きくなる」ならび(正方形・長方形・三角の階だん)。q.kind に形を入れて、4問の形をそろえる
  const DOT_HOW = { sq: "□番目は、たて□こ・よこ□こ の正方形の形になっているよ。", rect: "□番目は、たて□こ・よこ(□＋1)こ の長方形の形になっているよ。", tri: "□番目は、1だん目に1こ、2だん目に2こ…と、□だんの階だんの形になっているよ。" };
  function zukeiKisoku(lv, kind) {
    const G = "図形の規則", NL = ["sq", "rect", "tri"], LIN = ["L", "plus", "frame"];
    if (lv === 3) {   // ぎゃくから: ●が v こになるのは何番目か
      const key = NL.includes(kind) ? kind : pick(NL), P = DOTS[key], N = ri(6, 10), v = P.c(N);
      // 解説の表: 1番目から N番目までの●の数(N番目に色)
      const ks = Array.from({ length: N }, (_, i) => i + 1), td = (k, t) => `<td${k === N ? ' class="hit"' : ""}>${t}</td>`;
      const tb = `<table class="ttab"><tr><th>番目</th>${ks.map(k => td(k, k)).join("")}</tr><tr><th>●の数</th>${ks.map(k => td(k, P.c(k))).join("")}</tr></table>`;
      const q = zHinted(build(G, 3, `図のように、●をきまりにしたがってならべていきます。<br>●が全部で${v}こになるのは、何番目ですか。`, N,
        zSpread(N, [N + 1, N - 1, Math.round(v / 2), Math.round(v / 4), N + 2, N - 2]), "番目",
        `何番目かをためして、${v}こになるところをさがす。${P.how(N, v).replace(/<\/?b>/g, "")} だから <b>${N}番目</b>。${tb}`, figDotSeq(P.f, 3)),
        `●の数を、1番目から順に書き出して(${P.c(1)}こ、${P.c(2)}こ、${P.c(3)}こ、…)、${v}こになるところをさがそう。`,
        key === "sq" ? `同じ数を2回かけて${v}になる数をさがそう(□×□＝${v})。` : key === "rect" ? `となりどうしの数をかけて${v}になるところをさがそう(□×(□＋1)＝${v})。` : `1から順にたしていって、${v}になるのは どこまでたしたときかな。`);
      q.kind = key; return withAim(q, "ぎゃくに聞かれている", "ジャンプのぎゃくだよ。□番目の●の数を出す きまりを使って、□に いろいろな数を入れて ためしてみよう。");
    }
    const key = lv === 1 ? (LIN.includes(kind) ? kind : pick(LIN)) : (NL.includes(kind) ? kind : pick(NL));
    const P = DOTS[key], N = lv === 1 ? ri(6, 12) : ri(7, 10), v = P.c(N);
    const wr = P.step ? [P.step * N, P.c(N - 1), P.c(N + 1), P.start + P.step * N, v + 1] : [P.c(N - 1), P.c(N + 1), N * 4, v + N, v - 1];
    // 解説の図(★2): N番目の図。たて・よこの数(三角は だんの数)を書きこむ
    let exFig = "";
    if (lv === 2) {
      const d = P.f(N), s = 13, px = 34, py = 8, W = (Math.max(...d.map(t => t[0])) + 1) * s, H = (Math.max(...d.map(t => t[1])) + 1) * s;
      const lb = (x, y, t, rot) => `<text x="${x}" y="${y}" font-size="13" font-weight="800" text-anchor="middle" fill="#c0392b"${rot ? ` transform="rotate(-90 ${x} ${y})"` : ""}>${t}</text>`;
      exFig = SV(px + W + 10, py + H + (key === "tri" ? 8 : 24), d.map(([i, j]) => `<circle cx="${px + i * s + s / 2}" cy="${py + j * s + s / 2}" r="4.2" fill="#1d2b4f"/>`).join("") +
        (key === "tri" ? lb(px - 12, py + H / 2, `${N}だん`, 1) : lb(px - 12, py + H / 2, `たて${N}こ`, 1) + lb(px + W / 2, py + H + 17, `よこ${key === "rect" ? N + 1 : N}こ`)),
        Math.min((px + W + 10) * 1.3, 260)) + `<div class="figcap">${N}番目の図</div>`;
    }
    const q = build(G, lv, `図のように、●をきまりにしたがってならべていきます。<br>${N}番目の図には、●が何こありますか。`, v, zSpread(v, wr), "こ",
      `1番目・2番目・3番目の数を書くと ${P.c(1)}、${P.c(2)}、${P.c(3)}…。${P.how(N, v)}<div>${exFig}</div>`, figDotSeq(P.f, lv === 1 ? 4 : 3));
    if (lv === 2) zHinted(q, "1番目・2番目・3番目の図は、たてと よこに何こずつ ならんでいるかな。図と数を見くらべよう。", DOT_HOW[key]);
    q.kind = key;
    return lv === 2 ? withAim(q, "ずっと先の番目を 聞かれている", `表をずっと のばすのは たいへん。番目の数と、図の${key === "tri" ? "だんの数" : "たて・よこの数"}を くらべて、きまりを ことばにしよう。`) : q;
  }

  /* ---------- ジャンルごとの「コツ」 ---------- */
  const TIPS = {
    "植木算": "木の数と「間の数」を区別する。まっすぐで両はしに植える→間＋1、池のまわり(輪)→間と同じ、両はしに植えない→間−1。",
    "規則性": "くり返しの「1セット」を見つけて、わり算(□セットとあまり)で考える。あまり0はセットのさいご。",
    "和差算": "線分図をかく。(合計＋差)÷2＝大きいほう、(合計−差)÷2＝小さいほう。",
    "つるかめ算": "「全部つる(安いほう)だったら」と考える。本当とのちがい÷1ぴき入れかえたときのちがい。",
    "年齢算": "年れいの「差」は何年たっても変わらない。差を「□つ分」と見る。",
    "方陣算": "1辺の数×4 だと、かどの4つを2回数えてしまう。外がわの数＝(1辺−1)×4。",
    "過不足算": "「あまり」と「たりない」をたすと全体の差。それを1人あたりの差でわると人数。",
    "数列": "□番目＝はじめの数＋ふえる数×(□−1)。和は(はじめ＋おわり)×こ数÷2。",
    "計算のくふう": "25×4＝100、125×8＝1000 をさがす。同じ数のかけ算はまとめる。",
    "逆算": "計算の順番を反対にたどる。＋は−、×は÷にして、外がわから1つずつほどく。",
    "図形の数": "大きさごとに分けて、もれなく・重ならないように数える。",
    "まわりの長さ": "でこぼこの辺は外がわへ動かして長方形にする。へこみの「たての辺」はふえる!",
    "場合の数": "樹形図(えだ分かれの図)をかく。ならべる→かけ算、えらぶだけ→ならべ方÷重なり。",
    "時間と時こく": "1時間＝60分。「ちょうどの時こく」で区切る。休けいは回数−1。",
    "魔方陣": "まず1列の和を求める。1つだけ空いている列からうめていく。",
    "消去算": "2つの買い方をたてにならべてくらべる。同じ部分を消して、ちがいだけを見る。",
    "立体": "色ぬりは、かど(3面)・辺(2面)・面のまん中(1面)・中(0面)に分けて数える。",
    "約束記号": "約束の式にそのまま数をあてはめる。かっこの中から順に。",
    "集合": "ベン図をかく。両方に入るものは2回数えないようにひく。",
    "虫食い算": "一の位から順に決める。くり上がりに気をつける。",
    "単位の計算": "1km＝1000m、1kg＝1000g、1L＝10dL＝1000mL、1時間＝60分。小さい単位にそろえてから計算する。",
    "四則計算": "×と÷が先、＋と−はあと。( )があれば( )の中がいちばん先。",
    "推理": "ヒントを表や図にかいて、ありえないものに×をつけていく。まよったら「もしも〜なら?」とためす。",
    "つみ木": "1だんずつ数える。真上から見た図に「そこに何個あるか」を書きこむとわかりやすい。",
    "円と球": "直径＝半径×2。ボールがならぶときは「直径の何個分か」を考える。",
    "サイコロ": "向かい合う面の目の和は7。たおすたびに、上・正面・右がどう変わるか書いていく。",
    "あまりの問題": "全員すわる→あまった人のぶん1つふやす。買える数→あまったお金では買えない。書き出して決まりを見つけよう。",
    "順番": "「□番目」と「人数」はちがう。○をかいて数えると安全。間の人数は、ひき算からさらに1ひく。",
    "展開図": "まっすぐならんだ3つの面の両はしは向かい合う。ジグザグのときは、1つずつ面をおり曲げて組み立てたところを思いうかべる。",
    "数のならび": "となりの数との「ちがい」を書く。ちがいにきまりがなければ「何倍か」や「1つおき」も見る。",
    "てんびん": "同じものを左右から消す。わかっているものにおきかえて、1しゅるいだけにする。",
    "道順": "かどに「そこまでの道順の数」を書きこむ。左からの数＋下からの数。通る点があるときは、前半と後半をかけ算。",
    "うそつき": "「もしも宝物が○にあったら」と1つずつためして、本当とうその数を表にする。",
    "キリのいい数": "一の位どうしで10になる組を先にたす。298は300−2のように、キリのいい数から考える。",
    "ぼうの数": "1つふえると何本ふえるかを見つける。全部数えずに「はじめの本数＋ふえる本数×(こ数−1)」。",
    "紙おり": "広げるときは、おり目を鏡にして反対がわにもあなができる。1回ずつもどして考える。",
    "いらない情報": "聞かれていることに使う数だけに線を引く。時こくや人数など、関係ない数はすてる。",
    "倍と半分": "わかっている人から逆にたどる。「半分」の逆は×2、「□倍」の逆は÷□。",
    "やりとり算": "あげると、あげた人はへり、もらった人はふえる。差は「あげた数の2つ分」かわる。合計はかわらない。",
    "ひもを切る": "かさなっている本数だけ切り口ができる。切ったあとの本数は「切り口の数＋1」。",
    "本のページ": "□ページ目から△ページ目までは △−□＋1 ページ(植木算と同じ)。",
    "記号入れ": "×は＋や−より先に計算する。答えに近い数を作れそうな×の場所からためす。",
    "相関表": "たてが1回目、よこが2回目。条件に合うマスに○をつけてから、その人数をたす。",
    "ぬり分け": "ぬる順番を決めて、1か所ずつ「何色えらべるか」をかけ算する。となりの多い場所から先にぬる。",
    "数さがし": "小さい順に、もれなく・重ならないように全部書き出す。",
    "図形の規則": "1番目・2番目・3番目の数を書いて、ふえ方を見る。たて×よこで数えられる形もある。",
  };

  const GENRES = {
    "植木算": uekizan, "順番": junban, "規則性": kisoku, "数列": suretsu, "和差算": wasa, "つるかめ算": tsurukame,
    "過不足算": kabusoku, "年齢算": nenrei, "消去算": shoukyo, "あまりの問題": amari, "方陣算": houjin,
    "四則計算": shisoku, "逆算": gyakusan, "計算のくふう": kufuu, "単位の計算": tani, "時間と時こく": jikan,
    "図形の数": zukeiKazu, "まわりの長さ": mawari, "円と球": enKyu, "つみ木": tsumiki, "立体": rittai, "サイコロ": saikoro,
    "場合の数": baai, "推理": suiri, "魔方陣": mahoujin, "約束記号": yakusoku, "集合": shugo, "虫食い算": mushikui,
    "展開図": tenkai, "数のならび": narabi, "てんびん": tenbin, "道順": michi, "うそつき": usotsuki, "キリのいい数": kiri,
    "ぼうの数": bou, "紙おり": kamiori, "いらない情報": iranai, "倍と半分": bai, "やりとり算": yaritori, "ひもを切る": himo,
    "本のページ": page, "記号入れ": kigou, "相関表": soukan, "ぬり分け": nuri, "数さがし": kazusagashi, "図形の規則": zukeiKisoku,
  };
  // 初めて見る問題でも「何をすればいいか」がわかるように、考え方を8つの「ワザ」に分ける(四則計算・単位の計算はワザなし)
  const WAZA = [
    { name: "キリのいい数を作る", icon: "🔟", desc: "10や100になる組み合わせを先にさがしてから計算する。", g: ["計算のくふう", "キリのいい数"] },
    { name: "逆から考える", icon: "⏪", desc: "さいごからさかのぼる。＋は−に、×は÷にもどす。", g: ["逆算", "倍と半分"] },
    { name: "全部書き出す", icon: "📝", desc: "小さい順に、もれなく書き出して数える。", g: ["場合の数", "あまりの問題", "数さがし", "本のページ", "道順"] },
    { name: "表に整理する", icon: "📋", desc: "わかっていることを表にならべて、くらべる。", g: ["推理", "消去算", "相関表", "てんびん", "魔方陣"] },
    { name: "規則を見つける", icon: "🔍", desc: "1番目・2番目…とならべて、ふえ方やくり返しを見る。", g: ["規則性", "数列", "数のならび", "ぼうの数", "図形の規則", "約束記号"] },
    { name: "いらない情報を捨てる", icon: "✂️", desc: "聞かれていることに使う数だけをえらぶ。", g: ["いらない情報", "時間と時こく"] },
    { name: "図を描く", icon: "✏️", desc: "線分図・○の図・見取り図をかいて考える。", g: ["植木算", "順番", "和差算", "年齢算", "過不足算", "方陣算", "まわりの長さ", "円と球", "つみ木", "サイコロ", "展開図", "紙おり", "集合", "やりとり算", "ひもを切る"] },
    { name: "場合を分けて試す", icon: "🧪", desc: "「もしも○なら?」と1つずつためす。", g: ["つるかめ算", "虫食い算", "うそつき", "記号入れ", "ぬり分け", "立体", "図形の数"] },
  ];
  const WAZA_OF = {}; WAZA.forEach(w => w.g.forEach(g => WAZA_OF[g] = w));
  // ゲームの4問(1=ホップ・2=ステップ・3=ジャンプ・4=シュート)を、どの問題から作るか。
  // e1・e2 = easy.js の かんたん・ふつう(図や絵つき) / e3・e4 = easy.js に足した その上の問題 / s1〜s3 = このファイルの★1〜★3。
  // 4問目(シュート)は、SAPIX 新4年の入室テストで 合格点をとるのに いるレベル。ジャンルごとに 問題を見て、1問ずつ 段差がつくように えらぶ。
  // e3・e4 は easy*.js の reg の levels に 3・4 を入れたもの。s4 は このファイルの関数の lv=4(S_MAX に 4 を書く)。
  // 4問目は ほぼ「ひとひねり」(逆から・場合分け・2つの条件・かさなり など)の問題。3問目は その手前の 塾の基本。(2026-12 に 全ジャンルを見なおした)
  const LV_SRC = {
    "": ["e1", "e2", "s1", "s2"],
    // 文章題
    植木算: ["e1", "e2", "s2", "s3"], 順番: ["e1", "e2", "s3", "e4"], 和差算: ["e1", "e2", "s1", "s2"], つるかめ算: ["e1", "e2", "s1", "s3"],
    過不足算: ["e1", "e2", "s1", "s3"], 年齢算: ["e1", "e2", "s1", "e4"], 消去算: ["e1", "e2", "s2", "s3"], 方陣算: ["e1", "e2", "s2", "s3"],
    やりとり算: ["e1", "e2", "s2", "e4"], 倍と半分: ["e1", "e2", "s2", "s3"], いらない情報: ["e1", "e2", "s2", "e4"], ひもを切る: ["e1", "e2", "s2", "s3"],
    // 数と計算
    規則性: ["e1", "e2", "s2", "s4"], 数列: ["e1", "e2", "e3", "s3"], あまりの問題: ["e1", "e2", "e3", "e4"], 四則計算: ["e1", "e2", "s2", "s3"],
    逆算: ["e1", "e2", "s2", "s3"], 計算のくふう: ["e1", "e2", "s1", "s2"], 単位の計算: ["e1", "e2", "s2", "s3"], 時間と時こく: ["e1", "e2", "e3", "s2"],
    キリのいい数: ["e1", "e2", "s2", "s4"], 数のならび: ["e2", "s1", "s2", "s3"], 約束記号: ["e1", "e2", "s2", "s3"], 本のページ: ["e1", "e2", "s2", "s3"],
    // 図形
    図形の数: ["e1", "e2", "s1", "s2"], まわりの長さ: ["e1", "e2", "s2", "s3"], 円と球: ["e1", "e2", "s2", "s3"], つみ木: ["e1", "e2", "s2", "s3"],
    立体: ["e1", "e2", "s2", "s3"], サイコロ: ["e1", "e2", "s2", "s3"], 展開図: ["e1", "e2", "s2", "s3"], 紙おり: ["e1", "e2", "s2", "e4"],
    ぼうの数: ["e1", "e2", "s1", "s2"], 図形の規則: ["e1", "e2", "s2", "s3"], ぬり分け: ["e1", "e2", "s1", "s2"],
    // 推理・場合の数
    場合の数: ["e1", "e2", "s1", "s2"], 推理: ["e1", "e2", "s2", "s3"], 魔方陣: ["e1", "e2", "s2", "s3"], 集合: ["e1", "e2", "s1", "s2"],
    虫食い算: ["e1", "e2", "s1", "s3"], てんびん: ["e1", "e2", "s2", "e4"], 道順: ["e1", "e2", "s2", "s3"], うそつき: ["e1", "e2", "s1", "s3"],
    記号入れ: ["e1", "e2", "s2", "s3"], 相関表: ["e1", "e2", "s3", "e4"], 数さがし: ["e1", "e2", "s2", "s3"],
  };
  const S_MAX = { 規則性: 4, キリのいい数: 4 };   // このファイルの関数が lv=4 まで作れるジャンル(ほかは lv=3 まで)
  const srcOf = (genre, level) => (LV_SRC[genre] || LV_SRC[""])[level - 1];
  const hasSrc = (genre, src) => src[0] === "s" ? !!GENRES[genre] && +src[1] <= (S_MAX[genre] || 3) : !!(EASY[genre] && EASY[genre].levels.includes(+src[1]));
  // kind: 型(easy*.js の kinds の名前)。塾の問題の関数にも わたす(2つ目の引数。使わない関数は むしする)
  function raw(genre, src, kind) {
    if (!hasSrc(genre, src)) throw new Error(`${genre} には ${src} の問題がない`);
    return src[0] === "s" ? GENRES[genre](+src[1], kind || null) : EASY[genre].fn(+src[1], kind || null);
  }
  const EASY = {};   // easy.js が { ジャンル名: { levels: [1, 2], fn(level, kind), kinds } } を登録する
  const Q = {
    GENRES: Object.keys(GENRES),
    TIPS, WAZA, EASY,
    _t: { fold, VNETS, roadCount, nuriCount, NURI, DOTS, himoCuts, raw, LV_SRC, srcOf },   // ブラウザでの検算用(raw: レベルをきめて1問作る)
    // easy.js で使う道具(図・選択肢)
    _h: { ri, pick, shuffle, fmt, sum, gcd, build, buildStr, withAim, numChoices, SV, iso, figBalls, figBal, figRoad, roadCount, chainHTML, gridHTML,
      NURI, nuriCount, DOTS, figDotSeq, svText, svRect, DIE, dieT, figMatch, figDots, figGrid, figCube, KANA5, fold, turnNet, figNet, figHimo, himoCuts },
    genresFor(level) { return Object.keys(GENRES).filter(g => hasSrc(g, srcOf(g, level))); },
    // 4問ぜんぶ作れるジャンル
    genres4() { return Object.keys(GENRES).filter(g => [1, 2, 3, 4].every(l => hasSrc(g, srcOf(g, l)))); },
    // その段を 塾の問題(このファイルの★)から作るか。ゲームは この段を先に作って、のこりの段を その「型」にそろえる
    isJuku(genre, level) { return srcOf(genre, level)[0] === "s"; },
    // 問題が どの「型」かを見分ける。ゲームは 上の段から作って、さいしょに見分けられた型に ほかの段をそろえる(見分けられなければ null)
    kindOf(genre, q) {
      if (q && q.kind) return q.kind;   // 型が 図にしか出ない問題は、作るときに q.kind をつけておく
      const K = EASY[genre] && EASY[genre].kinds; if (!K || !q) return null;
      const p = q.html.replace(/<rt>[\s\S]*?<\/rt>/g, "").replace(/<[^>]+>/g, "");
      for (const [re, k] of K) if (re.test(p)) return k;
      return null;
    },
    make(genre, level, kind) {
      const q = raw(genre, srcOf(genre, level), kind);
      q.level = level; q.tip = q.tip || TIPS[genre] || ""; q.waza = WAZA_OF[genre] || null;
      // まちがえたときのヒント(2だんかい)。問題に合わせたヒントがなければ、ワザとコツから作る
      if (!q.hints) q.hints = [q.waza ? `ワザ「${q.waza.name}」を使おう。${q.waza.desc}` : "問題文の数字に線を引いて、何を聞かれているかをたしかめよう。", q.tip || "式を1つずつ書いて、計算しなおしてみよう。"];
      let h = 5381; for (let i = 0; i < q.fig.length; i++) h = (h * 33 + q.fig.charCodeAt(i)) >>> 0;   // 図の形もふくめて「同じ問題」を見分ける
      q.key = genre + "|" + level + "|" + q.html.replace(/<[^>]+>/g, "") + "|" + h.toString(36) + "|" + q.choices[q.answer];
      // むずかしい漢字にふりがな(ruby.js)。選択肢は画面に出すときにつける
      const R = global.Ruby ? global.Ruby.apply : (s => s);
      // ヒントボタンのヒント(ポイントと考え方)。問題に合わせたものがなければ、どの問題にも言える考え方
      if (!q.aim) q.aim = ["何を聞かれているか", "わかっている数と、聞かれていることに線を引こう。図や表にすると考えやすいよ。"];
      q.html = R(q.html); q.explain = R(q.explain); q.hints = q.hints.map(R); q.aim = q.aim.map(R); q.tip = R(q.tip);
      return q;
    },
  };
  if (typeof module !== "undefined") module.exports = Q; else global.Q = Q;
})(typeof window !== "undefined" ? window : globalThis);
