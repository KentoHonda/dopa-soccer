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
    for (const w of wrongs) { if (out.length >= 4) break; if (ok(w)) { used.add(w); out.push(w); } }
    const step = ans >= 2000 ? 100 : ans >= 300 ? 10 : ans >= 80 ? 5 : ans >= 25 ? 2 : 1;
    const near = shuffle([ans + 1, ans - 1, ans + 2, ans - 2, ans + step, ans - step, ans + 2 * step, ans - 2 * step, ans + 3 * step]);
    for (const w of near) { if (out.length >= 5) break; if (ok(w)) { used.add(w); out.push(w); } }
    for (let k = 4; out.length < 5; k++) { const w = ans + k * step; if (ok(w)) { used.add(w); out.push(w); } }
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
  function uekizan(lv) {
    const G = "植木算";
    if (lv === 1) {
      const d = pick([2, 3, 4, 5, 6, 10]), n = ri(6, 20), L = d * n;
      return build(G, 1, `長さ${L}mのまっすぐな道の片側に、はしからはしまで${d}mおきに木を植えます。<br>木は全部で何本いりますか。`,
        n + 1, [n, n - 1, n + 2, 2 * (n + 1)], "本",
        `木と木の「間」の数は ${L}÷${d}＝${n}。はしからはしまで植えるときは「間の数＋1」なので、${n}＋1＝<b>${n + 1}本</b>。`);
    }
    if (lv === 2) {
      const v = ri(0, 4), d = pick([3, 4, 5, 6, 8]), n = ri(8, 25), L = d * n;
      if (v === 3) {
        const g = ri(2, 5), a = ri(3, 6), b = ri(7, 12), T = g * (a - 1), ans = g * (b - 1);
        return build(G, 2, `ある時計は、${a}時に${a}回かねを鳴らします。1回目から${a}回目まで鳴らし終わるのに${T}秒かかります。<br>同じ間かくで、${b}時に${b}回鳴らし終わるには何秒かかりますか。`,
          ans, [g * b, T * b / a, T * b, ans + g, ans - g], "秒",
          `${a}回鳴らすとき、かねとかねの「間」は${a - 1}こ。1つの間は ${T}÷${a - 1}＝${g}秒。${b}回では間が${b - 1}こなので ${g}×${b - 1}＝<b>${ans}秒</b>。`);
      }
      if (v === 4) {
        const g = ri(5, 15), a = ri(3, 5), b = ri(6, 10), T = g * (a - 1), ans = g * (b - 1);
        return build(G, 2, `1階から${a}階まで階だんで上ると${T}秒かかります。<br>同じ速さで、1階から${b}階まで上ると何秒かかりますか。`,
          ans, [T * b / a, g * b, T / a * b + g, ans + g, ans - g], "秒",
          `1階から${a}階までは「${a - 1}階分」上る。1階分は ${T}÷${a - 1}＝${g}秒。${b}階までは${b - 1}階分なので ${g}×${b - 1}＝<b>${ans}秒</b>。`);
      }
      if (v === 0) return build(G, 2, `まわりの長さが${L}mの池のまわりに、${d}mおきに木を植えます。<br>木は全部で何本いりますか。`,
        n, [n + 1, n - 1, n + 2], "本", `池のまわりのように「輪」になっているときは、木の数＝間の数。${L}÷${d}＝<b>${n}本</b>。`);
      if (v === 1) return build(G, 2, `長さ${L}mの道の片側に、${d}mおきに木を植えます。ただし、道の両はしには植えません。<br>木は全部で何本いりますか。`,
        n - 1, [n, n + 1, n - 2], "本", `間の数は ${L}÷${d}＝${n}。両はしに植えないときは「間の数−1」なので ${n}−1＝<b>${n - 1}本</b>。`);
      return build(G, 2, `長さ${L}mの道の<b>両側</b>に、はしからはしまで${d}mおきに木を植えます。<br>木は全部で何本いりますか。`,
        2 * (n + 1), [n + 1, 2 * n, 2 * n + 1, 2 * (n + 2)], "本", `片側は ${L}÷${d}＋1＝${n + 1}本。両側なので ${n + 1}×2＝<b>${2 * (n + 1)}本</b>。`);
    }
    if (Math.random() < 0.5) {
      const a = ri(12, 30), k = ri(5, 12), b = ri(1, 4), t = a * k - b * (k - 1);
      return build(G, 3, `長さ${a}cmの紙テープを${k}本、のりしろを${b}cmずつにして、まっすぐ1本につなぎます。<br>つないだテープ全体の長さは何cmですか。`,
        t, [a * k - b * k, a * k - b * (k + 1), a * k, a * k + b * (k - 1)], "cm",
        `のりしろは「テープの本数−1」の${k - 1}か所。${a}×${k}＝${a * k}、${b}×${k - 1}＝${b * (k - 1)}、${a * k}−${b * (k - 1)}＝<b>${t}cm</b>。`);
    }
    const p = ri(5, 10), t = ri(3, 8), r = ri(1, 3), T = t * (p - 1) + r * (p - 2);
    return build(G, 3, `1本の丸太を${p}本に切り分けます。1回切るのに${t}分かかり、1回切るごとに${r}分休みます(さいごに切ったあとは休みません)。<br>全部切り終わるまでに何分かかりますか。`,
      T, [t * p + r * (p - 1), t * (p - 1) + r * (p - 1), t * (p - 1), t * p + r * p], "分",
      `${p}本にするには ${p - 1}回切る。休けいは切る回数より1回少ない${p - 2}回。${t}×${p - 1}＋${r}×${p - 2}＝<b>${T}分</b>。`);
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
  function kisoku(lv) {
    const G = "規則性";
    if (lv <= 2 && Math.random() < 0.5) {
      const a = symPattern(), k = a.length, show = `<div class="seq">${a.concat(a).join(" ")} …</div>`, n = ri(25, 70), q = Math.floor(n / k), r = n % k;
      if (lv === 1) {
        const ans = a[(n - 1) % k];
        return buildStr(G, 1, `次のように、記号がある決まりでならんでいます。${show}はじめから数えて${n}番目の記号はどれですか。`, ans, SYM.filter(s => s !== ans),
          `「${a.join("")}」の${k}個のくり返し。${n}÷${k}＝${q}あまり${r}。${r === 0 ? "あまり0なので、くり返しの<b>さいご</b>" : `あまり${r}なので、くり返しの${r}番目`} → <b>${ans}</b>。`, "", arr => SYM.filter(s => arr.includes(s)));
      }
      const s = pick([...new Set(a)]), cnt = a.filter(v => v === s).length, part = a.slice(0, r).filter(v => v === s).length, ans = q * cnt + part;
      return build(G, 2, `次のように、記号がある決まりでならんでいます。${show}はじめから${n}番目までに、<b>${s}</b>は何個ありますか。`, ans,
        [q * cnt, (q + 1) * cnt, Math.floor(n / 3), ans + 1, ans - 1], "個",
        `「${a.join("")}」の${k}個のくり返しの中に${s}は${cnt}個。${n}÷${k}＝${q}あまり${r}。${cnt}×${q}＝${q * cnt}${r ? `、のこりの${r}個(${a.slice(0, r).join("")})の中に${part}個` : ""}。合計 <b>${ans}個</b>。`);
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
      return build(G, 2, `次のように、数がある決まりでならんでいます。<div class="seq">${show}</div>はじめから${n}番目までの数を全部たすといくつですか。`,
        ans, [q * cyc, (q + 1) * cyc, q * cyc + sum(arr.slice(0, r + 1)), q * cyc + sum(arr.slice(0, Math.max(0, r - 1)))], "",
        `1回のくり返し(${k}個)の和は ${cyc}。${n}÷${k}＝${q}あまり${r}。${cyc}×${q}＝${q * cyc}${r ? `、のこり${r}個の和は${sum(arr.slice(0, r))}` : ""}。合計 <b>${ans}</b>。`);
    }
    const sm = pick([4, 5, 6]), sd = ri(1, 20), w0 = ri(0, 6);
    let tm, td; do { tm = ri(sm + 1, 12); td = ri(1, MD[tm]); } while (doy(tm, td) - doy(sm, sd) < 30);
    const diff = doy(tm, td) - doy(sm, sd), ans = (w0 + diff) % 7, q = Math.floor(diff / 7), r = diff % 7;
    const wrong = [WD[(ans + 1) % 7], WD[(ans + 6) % 7], WD[(ans + 2) % 7], WD[(ans + 5) % 7], WD[(ans + 3) % 7]];
    const order = arr => arr.slice().sort((a, b) => ((WD.indexOf(a) + 6) % 7) - ((WD.indexOf(b) + 6) % 7));
    return buildStr(G, 3, `ある年の${sm}月${sd}日は${WD[w0]}曜日です。<br>この年の${tm}月${td}日は何曜日ですか。`,
      WD[ans] + "曜日", wrong.map(w => w + "曜日"),
      `${sm}月${sd}日から${tm}月${td}日までは${diff}日後(月の日数:30日の月と31日の月に注意)。${diff}÷7＝${q}あまり${r}。${WD[w0]}曜日から${r}つ進めて <b>${WD[ans]}曜日</b>。`,
      "", order);
  }

  /* ---------- 3 和差算・分配算 ---------- */
  function wasa(lv) {
    const G = "和差算";
    if (lv === 1) {
      const S = 10 * ri(8, 40), D = 10 * ri(2, 15), B = S + D, T = B + S;
      return build(G, 1, `兄と弟の持っているお金を合わせると${T}円です。兄は弟より${D}円多く持っています。<br>兄は何円持っていますか。`,
        B, [S, T + D, T - D, T / 2], "円", `(合計＋差)÷2＝大きいほう。(${T}＋${D})÷2＝<b>${B}円</b>。`);
    }
    if (lv === 2) {
      const c = ri(8, 40), x = ri(2, 12), y = ri(2, 12), B = c + x, A = B + y, T = A + B + c;
      return build(G, 2, `A、B、Cの3人がカードを持っています。AはBより${y}まい多く、BはCより${x}まい多く持っています。3人のカードを合わせると${T}まいです。<br>Cは何まい持っていますか。`,
        c, [B, A, (T - x - y) / 3, (T - x) / 3, Math.round(T / 3)], "まい",
        `いちばん少ないCにそろえる。BはCより${x}まい、AはCより${x}＋${y}＝${x + y}まい多い。${T}−${x}−${x + y}＝${3 * c}。これが C 3人分なので ${3 * c}÷3＝<b>${c}まい</b>。`);
    }
    const k = ri(2, 4), b = ri(8, 30), m = ri(2, 12), A = k * b + m, T = A + b;
    return build(G, 3, `AとBがビー玉を持っています。Aのビー玉の数は、Bのビー玉の数の${k}倍より${m}個多く、2人合わせると${T}個です。<br>Aは何個持っていますか。`,
      A, [b, (T - m) / k, k * b, T - b + m, (T + m) / (k + 1), A - m], "個",
      `Bを「1つ分」とすると、Aは「${k}つ分＋${m}個」。合計は「${k + 1}つ分＋${m}個」＝${T}個。1つ分＝(${T}−${m})÷${k + 1}＝${b}個。A＝${b}×${k}＋${m}＝<b>${A}個</b>。`);
  }

  /* ---------- 4 つるかめ算 ---------- */
  function tsurukame(lv) {
    const G = "つるかめ算";
    if (lv === 1) {
      const n = ri(10, 25), k = ri(2, n - 2), legs = 2 * (n - k) + 4 * k;
      return build(G, 1, `つるとかめが合わせて${n}ひきいます。足の数を合わせると${legs}本です。<br>かめは何びきいますか。`,
        k, [n - k, legs - 2 * n, legs / 4, k + 1], "ひき",
        `全部つるだとすると足は ${2 * n}本。本当は${legs - 2 * n}本多い。つる1羽をかめ1ぴきにかえると足は2本ふえるので、${legs - 2 * n}÷2＝<b>${k}ひき</b>。`);
    }
    if (lv === 2) {
      const [lo, hi, nm] = pick([[10, 50, "円玉"], [50, 100, "円玉"], [80, 120, "円切手"], [60, 90, "円切手"]]);
      const n = ri(12, 30), k = ri(3, n - 3), tot = lo * (n - k) + hi * k;
      return build(G, 2, `${lo}${nm}と${hi}${nm}が合わせて${n}まいあり、金額の合計は${tot}円です。<br>${hi}${nm}は何まいありますか。`,
        k, [n - k, (tot - lo * n) / lo, tot / hi, k + 1, k - 1], "まい",
        `全部${lo}${nm}だとすると ${lo}×${n}＝${lo * n}円。本当は${tot - lo * n}円多い。1まいを${hi}${nm}にかえると${hi - lo}円ふえるので、${tot - lo * n}÷${hi - lo}＝<b>${k}まい</b>。`);
    }
    let a, b, n, x, X;
    do { a = pick([20, 30, 40, 50]); b = pick([50, 60, 80, 100, 120]); n = ri(30, 100); x = ri(1, 8); X = a * (n - x) - b * x; } while (X <= 0);
    return build(G, 3, `コップを運ぶ仕事があります。1個ぶじに運ぶと${a}円もらえますが、わってしまうと、もらえないうえに${b}円はらいます。${n}個運んで、もらったお金は${fmt(X)}円でした。<br>わったコップは何個ですか。`,
      x, [(a * n - X) / b, (a * n - X) / a, x + 1, x - 1, n - x], "個",
      `全部ぶじなら ${a}×${n}＝${fmt(a * n)}円。本当との差は ${fmt(a * n - X)}円。1個わると「もらえない${a}円」と「はらう${b}円」で ${a + b}円へる。${a * n - X}÷${a + b}＝<b>${x}個</b>。`);
  }

  /* ---------- 5 年齢算 ---------- */
  function nenrei(lv) {
    const G = "年齢算";
    if (lv === 1) {
      let k, c, t, F; do { k = pick([2, 3]); c = ri(4, 10); t = ri(2, 12); F = k * (c + t) - t; } while (F < 28 || F > 50);
      return build(G, 1, `いま、お父さんは${F}才、子どもは${c}才です。<br>お父さんの年れいが子どもの年れいのちょうど${k}倍になるのは何年後ですか。`,
        t, [F - k * c, c + t, t + 1, t - 1, F - c], "年後",
        `2人の年れいの差 ${F - c}才は何年たっても変わらない。父が子の${k}倍のとき、差は子の${k - 1}つ分なので、そのときの子は ${F - c}÷${k - 1}＝${c + t}才。${c + t}−${c}＝<b>${t}年後</b>。`);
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
      return build(G, 2, `ご石を正方形の形にすきまなくならべたら、一番外側のご石は${m}個でした。<br>ご石は全部で何個ありますか。`,
        n * n, [(n - 1) * (n - 1), (n + 1) * (n + 1), (m / 4) * (m / 4), m * 2], "個",
        `外側${m}個 → 1辺は ${m}÷4＋1＝${n}個。全部で ${n}×${n}＝<b>${n * n}個</b>。`, figDots(4));
    }
    const n = ri(8, 18), w = pick([2, 3]), ans = n * n - (n - 2 * w) * (n - 2 * w);
    return build(G, 3, `ご石を、中がからっぽの正方形の形に<b>${w}列</b>(${w}重)にならべました。一番外側の1辺は${n}個です(図は1辺6個・2列の例)。<br>ご石は全部で何個ですか。`,
      ans, [4 * (n - 1) * w, n * n, n * n - (n - w) * (n - w), 4 * n * w, 4 * (n - 1) + 4 * (n - 3)], "個",
      `全体を「すきまなくならべた ${n}×${n}＝${n * n}個」と考え、中のからっぽ部分 1辺${n - 2 * w}個(${(n - 2 * w) ** 2}個)をひく。${n * n}−${(n - 2 * w) ** 2}＝<b>${ans}個</b>。`, figDots(6, 2));
  }

  /* ---------- 7 過不足算 ---------- */
  function kabusoku(lv) {
    const G = "過不足算";
    if (lv === 1) {
      let p, a, d, b, s, N, f; do { p = ri(5, 15); a = ri(2, 5); d = ri(1, 3); b = a + d; s = ri(1, 10); N = a * p + s; f = b * p - N; } while (f <= 0);
      return build(G, 1, `子どもにあめを配ります。1人に${a}個ずつ配ると${s}個あまり、${b}個ずつ配ると${f}個たりません。<br>子どもは何人いますか。`,
        p, [s + f, N, Math.abs(s - f), p + 1, p - 1], "人",
        `1人あたり${d}個ふやすと、全体では「あまり${s}個」＋「たりない${f}個」＝${s + f}個多く必要になる。${s + f}÷${d}＝<b>${p}人</b>。`);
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
    return build(G, 3, `長いすに子どもがすわります。1きゃくに${a}人ずつすわると${m}人がすわれません。1きゃくに${b}人ずつすわると、長いすがちょうど${e}きゃくあまります(だれもすわらない)。<br>子どもは何人いますか。`,
      P, [c, b * c, a * c, P + b, a * c - m], "人",
      `「${b}人ずつで${e}きゃくあまる」は「あと${b}×${e}＝${b * e}人すわれる(${b * e}人たりない)」と同じ。差は ${m}＋${b * e}＝${m + b * e}人で、1きゃくあたり${b - a}人の差だから長いすは ${m + b * e}÷${b - a}＝${c}きゃく。子どもは ${a}×${c}＋${m}＝<b>${P}人</b>。`);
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
    if (Math.random() < 0.5) {
      const n = ri(10, 30), ans = 5 * n + 2;
      return build(G, 3, `マッチぼうで、図のように正方形を<b>2だん</b>にならべていきます(図は横に3列のとき)。<br>横に${n}列ならべるには、マッチぼうは何本いりますか。`,
        ans, [8 * n, 6 * n + 2, 5 * n, 5 * n + 3, 7 * n + 1], "本",
        `横ぼうは「3列(上・中・下)×${n}本」＝${3 * n}本。たてぼうは「2だん×(${n}＋1)本」＝${2 * (n + 1)}本。合わせて <b>${ans}本</b>。(1列ふえるごとに5本ふえる)`, figMatch(3, 2));
    }
    const n = ri(15, 45), M = 3 * n + 1;
    return build(G, 3, `マッチぼうで、図のように正方形を横一列につなげてならべていきます(図は正方形3個)。<br>マッチぼうを${M}本全部使うと、正方形は何個できますか。`,
      n, [Math.floor(M / 4), Math.floor(M / 3), n + 1, n - 1, (M + 1) / 2], "個",
      `はじめの1本(左のたてぼう)のあと、正方形1個ふえるごとに3本ずつふえる。(${M}−1)÷3＝<b>${n}個</b>。`, figMatch(3, 1));
  }

  /* ---------- 9 計算のくふう ---------- */
  function kufuu(lv) {
    const G = "計算のくふう";
    if (lv === 1) {
      const v = ri(0, 2);
      if (v === 0) { const m = ri(6, 24), x = 4 * m, ans = 25 * x;
        return build(G, 1, `くふうして計算しましょう。<div class="eq">25×${x}</div>`, ans, [ans + 100, ans - 100, ans + 25, ans / 10], "",
          `${x}＝4×${m}。25×4＝100 を使うと 100×${m}＝<b>${fmt(ans)}</b>。`); }
      if (v === 1) { const n = ri(12, 48), ans = 99 * n;
        return build(G, 1, `くふうして計算しましょう。<div class="eq">99×${n}</div>`, ans, [100 * n, 100 * n - 100, ans + 10, ans - 10, ans + 1], "",
          `99＝100−1。100×${n}−1×${n}＝${100 * n}−${n}＝<b>${fmt(ans)}</b>。`); }
      const m = ri(2, 9), x = 8 * m, ans = 125 * x;
      return build(G, 1, `くふうして計算しましょう。<div class="eq">125×${x}</div>`, ans, [ans + 1000, ans - 1000, ans + 125, ans / 10], "",
        `${x}＝8×${m}。125×8＝1000 を使うと 1000×${m}＝<b>${fmt(ans)}</b>。`);
    }
    if (lv === 2) {
      const a = ri(12, 89), b = ri(11, 89), c = 100 - b;
      if (Math.random() < 0.5) {
        const ans = a * 100;
        return build(G, 2, `くふうして計算しましょう。<div class="eq">${a}×${b}＋${a}×${c}</div>`, ans, [ans + 100, ans - 100, a * b + c, ans + a, ans - a], "",
          `同じ${a}をまとめる。${a}×(${b}＋${c})＝${a}×100＝<b>${fmt(ans)}</b>。`);
      }
      const x = ri(13, 49), p = ri(30, 60), q = p - 10, ans = x * 10;
      return build(G, 2, `くふうして計算しましょう。<div class="eq">${x}×${p}−${x}×${q}</div>`, ans, [ans + x, ans - x, ans * 10, ans + 10, ans - 10], "",
        `同じ${x}をまとめる。${x}×(${p}−${q})＝${x}×10＝<b>${ans}</b>。`);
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
    if (lv === 1) {
      const x = ri(3, 30), a = ri(2, 20), b = ri(2, 9), c = (x + a) * b;
      return build(G, 1, `□にあてはまる数を求めましょう。<div class="eq">(□＋${a})×${b}＝${c}</div>`, x,
        [c / b + a, c - a, c * b - a, (c - a) / b, x + a], "",
        `□＋${a}＝${c}÷${b}＝${c / b}。□＝${c / b}−${a}＝<b>${x}</b>。`);
    }
    if (lv === 2) {
      let x, a, b, c; do { x = ri(4, 30); a = ri(2, 9); b = ri(1, 20); c = ri(2, 9); } while (x * a - b <= 0 || (x * a - b) % c);
      const d = (x * a - b) / c;
      return build(G, 2, `□にあてはまる数を求めましょう。<div class="eq">(□×${a}−${b})÷${c}＝${d}</div>`, x,
        [(d * c - b) / a, (d + b) * c / a, d * c + b, (d * c) / a, x + 1], "",
        `□×${a}−${b}＝${d}×${c}＝${d * c}。□×${a}＝${d * c}＋${b}＝${d * c + b}。□＝${d * c + b}÷${a}＝<b>${x}</b>。`);
    }
    let x, a, b, c; do { x = ri(4, 40); a = ri(2, 9); b = ri(1, 30); c = ri(2, 9); } while ((x * a + b) % c);
    const q = (x * a + b) / c, f = ri(5, 60), e = q + f;
    return build(G, 3, `□にあてはまる数を求めましょう。<div class="eq">${e}−(□×${a}＋${b})÷${c}＝${f}</div>`, x,
      [((e + f) * c - b) / a, (q * c - b) / a + 1, (q * c + b) / a, (q - b) / a, x + 1, x - 1], "",
      `まず (□×${a}＋${b})÷${c}＝${e}−${f}＝${q}。□×${a}＋${b}＝${q}×${c}＝${q * c}。□×${a}＝${q * c}−${b}＝${q * c - b}。□＝${q * c - b}÷${a}＝<b>${x}</b>。`);
  }

  /* ---------- 11 図形の数 ---------- */
  function zukeiKazu(lv) {
    const G = "図形の数";
    if (lv === 1 && Math.random() < 0.4) {
      const n = ri(5, 7), ans = C2(n), W = 240, H = 130, p = 10; let b = `<line x1="${p}" y1="${H - p}" x2="${W - p}" y2="${H - p}"/>`;
      for (let i = 0; i < n; i++) b += `<line x1="${W / 2}" y1="${p}" x2="${(p + i * (W - 2 * p) / (n - 1)).toFixed(1)}" y2="${H - p}"/>`;
      return build(G, 1, `下の図のように、1つの点から${n}本の直線を引き、その下に横の直線を1本引きました。<br>この図の中に、三角形は全部でいくつありますか。`,
        ans, [n - 1, n, C2(n - 1), (n - 1) * 2, ans + 1], "こ",
        `三角形は「横の直線の上から、はしの点を2つえらぶ」と1つ決まる。小さい三角形1つ分:${n - 1}こ、2つ分:${n - 2}こ、…。${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join("＋")}＝<b>${ans}こ</b>。`,
        SV(W, H, `<g stroke="#1d2b4f" stroke-width="2.2">${b}</g>`, 280));
    }
    if (lv === 1) {
      const n = ri(5, 10), ans = n * (n + 1) / 2;
      return build(G, 1, `下の図は、正方形が${n}個、横一列にならんだ図です。<br>この図の中に、長方形(正方形もふくむ)は全部でいくつありますか。`,
        ans, [n, n * (n + 1), n * (n - 1) / 2, 2 * n, ans + 1], "こ",
        `正方形1つ分:${n}こ、2つ分:${n - 1}こ、…、${n}つ分:1こ。${Array.from({ length: n }, (_, i) => n - i).join("＋")}＝<b>${ans}こ</b>。`, figGrid(1, n));
    }
    if (lv === 2) {
      const [r, c] = pick([[2, 3], [2, 4], [3, 3], [2, 5], [3, 4], [2, 6], [3, 5], [4, 4], [3, 6], [4, 5]]), ans = C2(r + 1) * C2(c + 1);
      return build(G, 2, `下の図のように、たて${r}列・横${c}列の正方形のマス目があります。<br>この図の中に、長方形(正方形もふくむ)は全部でいくつありますか。`,
        ans, [r * c, C2(r + 1) + C2(c + 1), (r + 1) * (c + 1), ans - r * c, r * c * 2], "こ",
        `長方形は「たての線から2本」と「横の線から2本」をえらぶと1つ決まる。たての線${c + 1}本から2本:${C2(c + 1)}通り、横の線${r + 1}本から2本:${C2(r + 1)}通り。${C2(c + 1)}×${C2(r + 1)}＝<b>${ans}こ</b>。`, figGrid(r, c));
    }
    const [r, c] = pick([[3, 3], [3, 4], [4, 4], [3, 5], [4, 5], [3, 6], [5, 5], [4, 6], [5, 6], [2, 7]]); let ans = 0; const parts = [];
    for (let k = 1; k <= Math.min(r, c); k++) { const v = (r - k + 1) * (c - k + 1); ans += v; parts.push(`${k}×${k}:${v}こ`); }
    return build(G, 3, `下の図のように、たて${r}列・横${c}列の正方形のマス目があります。<br>この図の中に、<b>正方形</b>は全部でいくつありますか。`,
      ans, [r * c, ans - (r - Math.min(r, c) + 1) * (c - Math.min(r, c) + 1), r * c + (r - 1) * (c - 1), ans + 1, C2(r + 1) * C2(c + 1)], "こ",
      `大きさごとに数える。${parts.join("、")}。合わせて <b>${ans}こ</b>。`, figGrid(r, c));
  }

  /* ---------- 12 まわりの長さ ---------- */
  function mawari(lv) {
    const G = "まわりの長さ";
    if (lv === 1) {
      const a = ri(2, 9), n = ri(3, 8), ans = 2 * (a * n + a);
      return build(G, 1, `1辺${a}cmの正方形を${n}まい、横一列にすきまなくならべて長方形を作りました。<br>この長方形のまわりの長さは何cmですか。`,
        ans, [4 * a * n, 2 * a * n, a * n + a, 2 * a * n + a], "cm",
        `横は ${a}×${n}＝${a * n}cm、たては${a}cm。(${a * n}＋${a})×2＝<b>${ans}cm</b>。(${a}×4×${n}にすると、くっついた辺まで数えてしまう)`);
    }
    if (lv === 2) {
      const k = ri(3, 6), w = ri(2, 5), h = ri(2, 5), ans = 2 * (k * w + k * h);
      return build(G, 2, `下の図のような階だんの形の図形があります。1だんの横の長さは${w}cm、高さは${h}cmで、${k}だんあります。<br>この図形のまわりの長さは何cmですか。`,
        ans, [k * (w + h), 2 * k * (w + h) + 2 * w, 2 * k * w + k * h, k * w + 2 * k * h, 4 * k * (w + h)], "cm",
        `でこぼこの辺を外側へうつすと、横${k * w}cm・たて${k * h}cmの長方形のまわりと同じ長さ。(${k * w}＋${k * h})×2＝<b>${ans}cm</b>。`, figStairs(k));
    }
    const A = ri(10, 16), B = ri(6, 12), u = ri(2, A - 6), v = ri(2, B - 3), ans = 2 * (A + B) + 2 * v;
    return build(G, 3, `たて${B}cm・横${A}cmの長方形から、図のように上の辺のまん中を、横${u}cm・たて${v}cmの長方形の形に切り取りました。<br>のこった図形のまわりの長さは何cmですか。`,
      ans, [2 * (A + B), 2 * (A + B) - 2 * u, 2 * (A + B) + 2 * u, 2 * (A + B) + 2 * u + 2 * v, 2 * (A + B) + v], "cm",
      `切り取った横${u}cmの部分は、へこみの底に同じ長さがあるので変わらない。ふえるのは、へこみの左右のたて${v}cm×2本。(${A}＋${B})×2＋${v}×2＝<b>${ans}cm</b>。`, figNotch(A, B, u, v));
  }

  /* ---------- 13 場合の数 ---------- */
  function baai(lv) {
    const G = "場合の数";
    if (lv === 1) {
      const v = ri(0, 2), n = v === 0 ? ri(4, 7) : ri(5, 12);
      if (v === 0) return build(G, 1, `${Array.from({ length: n }, (_, i) => i + 1).join("、")} の${n}まいのカードがあります。このうち2まいをならべて2けたの整数を作ります。<br>整数は全部で何通りできますか。`,
        n * (n - 1), [n * n, n * (n - 1) / 2, 2 * n, n + (n - 1)], "通り",
        `十の位は${n}通り、一の位は十の位で使ったカード以外の${n - 1}通り。${n}×${n - 1}＝<b>${n * (n - 1)}通り</b>。`);
      if (v === 1) return build(G, 1, `${n}人の中から、学級委員長と副委員長を1人ずつえらびます。<br>えらび方は全部で何通りありますか。`,
        n * (n - 1), [n * n, n * (n - 1) / 2, 2 * n, n + (n - 1)], "通り",
        `委員長は${n}通り、副委員長はのこりの${n - 1}通り。${n}×${n - 1}＝<b>${n * (n - 1)}通り</b>。(役がちがうので、AとBの入れかえは別のえらび方)`);
      return build(G, 1, `${n}人の中から、そうじ当番を2人えらびます。<br>えらび方は全部で何通りありますか。`,
        n * (n - 1) / 2, [n * (n - 1), n * n, 2 * n, n], "通り",
        `ならべ方なら ${n}×${n - 1}＝${n * (n - 1)}通り。でも当番2人は「AとB」と「BとA」が同じなので÷2。<b>${n * (n - 1) / 2}通り</b>。`);
    }
    if (lv === 2) {
      const m = ri(3, 6), cards = Array.from({ length: m + 1 }, (_, i) => i).join("、");
      if (Math.random() < 0.5) { const ans = m * m * (m - 1);
        return build(G, 2, `${cards} の${m + 1}まいのカードから3まいをならべて、3けたの整数を作ります。<br>整数は全部で何通りできますか。`,
          ans, [(m + 1) * m * (m - 1), m * (m - 1) * (m - 2), m * m * m, (m + 1) ** 3, ans / 2], "通り",
          `百の位に0はおけないので${m}通り。十の位は0をふくむのこり${m}通り、一の位はのこり${m - 1}通り。${m}×${m}×${m - 1}＝<b>${ans}通り</b>。`); }
      const ans = m * m;
      return build(G, 2, `${cards} の${m + 1}まいのカードから2まいをならべて、2けたの整数を作ります。<br>整数は全部で何通りできますか。`,
        ans, [(m + 1) * m, m * (m - 1), (m + 1) * (m + 1), ans + 1, 2 * m], "通り",
        `十の位に0はおけないので${m}通り、一の位は0をふくむのこり${m}通り。${m}×${m}＝<b>${ans}通り</b>。`);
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
    if (lv === 2) {
      const a = 5 * ri(2, 5), n = ri(3, 6), b = ri(3, 10), h = pick([9, 10, 13, 14]), st = h * 60, end = st + a * n + b * (n - 1);
      const w = [...new Set([st + a * n + b * n, st + a * n + b * (n - 2), st + a * n, end + 5, end - 5, end + 10, end - 10, end + 15, end + 60])].filter(t => t !== end).map(hm);
      return buildStr(G, 2, `1回${a}分の練習を${n}回します。練習と練習の間には${b}分ずつ休けいします。<br>${h}時ちょうどに始めると、終わるのは何時何分ですか。`,
        hm(end), w,
        `練習は ${a}×${n}＝${a * n}分。休けいは練習の回数より1回少ない${n - 1}回で ${b}×${n - 1}＝${b * (n - 1)}分。合計${a * n + b * (n - 1)}分なので <b>${hm(end)}</b>。`);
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
    for (let tries = 0; tries < 500; tries++) {
      const blanks = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, nBlank), q = blanks[0];
      const known = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => !blanks.includes(i)));
      const fullLine = LINES.some(L => L.every(i => known.has(i)));
      if (lv > 1 && !fullLine) continue;
      // 1つだけ空いている列から順にうめていき、何手で「?」がうまるかを数える
      let steps = 0, got = false; const k = new Set(known);
      for (let guard = 0; guard < 9 && !got; guard++) {
        const L = LINES.find(L => L.filter(i => !k.has(i)).length === 1); if (!L) break;
        const i = L.find(i => !k.has(i)); k.add(i); steps++; if (i === q) got = true;
      }
      if (!got) continue;
      if (lv === 3 && steps < 3) continue;
      if (lv === 2 && steps < 2) continue;
      const cells = [0, 1, 2].map(r => [0, 1, 2].map(c => { const i = r * 3 + c; return i === q ? "?" : known.has(i) ? String(sq[i]) : ""; }));
      const done = [0, 1, 2].map(r => [0, 1, 2].map(c => String(sq[r * 3 + c])));
      const others = blanks.slice(1).map(i => sq[i]);
      return build(G, lv, `たて・横・ななめに3つずつならんだ数の和が、どれも同じになるようにします${lv === 1 ? `(和は<b>${S}</b>)` : ""}。<br>「?」に入る数は何ですか。`,
        sq[q], [...others, S - sq[q], sq[q] + d, sq[q] - d], "",
        `${lv === 1 ? "" : `そろっている列から、1列の和は${S}。`}1つだけ空いているところから順にうめていくと、完成形はこうなる → ?＝<b>${sq[q]}</b>${gridHTML(done, "mgrid small")}`,
        gridHTML(cells));
    }
    return mahoujin(lv);
  }

  /* ---------- 16 消去算 ---------- */
  function shoukyo(lv) {
    const G = "消去算";
    const r = 10 * ri(8, 20), m = 10 * ri(3, 7);
    if (lv === 1) {
      const X = r + m, Y = r + 3 * m;
      return build(G, 1, `りんご1個とみかん1個を買うと${X}円、りんご1個とみかん3個を買うと${Y}円です。<br>みかん1個は何円ですか。`,
        m, [Y - X, r, (Y - X) / 3, X - m / 2, m + 10], "円",
        `2つをくらべると、ちがいは「みかん2個」で ${Y}−${X}＝${Y - X}円。みかん1個は ${Y - X}÷2＝<b>${m}円</b>。`);
    }
    if (lv === 2) {
      const X = 2 * r + 3 * m, Y = 2 * r + m;
      return build(G, 2, `りんご2個とみかん3個を買うと${X}円、りんご2個とみかん1個を買うと${Y}円です。<br>りんご1個は何円ですか。`,
        r, [m, X - Y, (Y - m) , Y / 2, r + 10, r - 10], "円",
        `ちがいは「みかん2個」で ${X}−${Y}＝${X - Y}円 → みかん1個${m}円。りんご2個は ${Y}−${m}＝${Y - m}円なので、りんご1個は <b>${r}円</b>。`);
    }
    const X = 3 * r + 2 * m, Y = r + 4 * m;
    return build(G, 3, `りんご3個とみかん2個を買うと${X}円、りんご1個とみかん4個を買うと${Y}円です。<br>りんご1個は何円ですか。`,
      r, [m, (X - Y) / 2, r + 10, r - 10, Y - m, 3 * Y - X], "円",
      `下の買い方を3倍すると「りんご3個とみかん12個で${3 * Y}円」。上とくらべると、みかん10個で ${3 * Y}−${X}＝${3 * Y - X}円 → みかん1個${m}円。りんご1個は ${Y}−${m}×4＝<b>${r}円</b>。`);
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
          ans, [ans - (a + m - 1) * (b + m - 1), ans + (a + m) * (b + m), (a + m - 1) * (b + m - 1), a * b * m, ans + 1], "個",
          `${parts.join("＋")}＝<b>${ans}個</b>。(だんごとに計算してたす)`);
      }
      if (Math.random() < 0.5) {
        for (let k = 1; k <= n; k++) { ans += k * (k + 1) / 2; parts.push(k * (k + 1) / 2); }
        return build(G, 1, `同じ大きさの立方体の積み木を、上から1だん目は1個、2だん目は1＋2＝3個、3だん目は1＋2＋3＝6個、…のように、三角の形のだんを${n}だん積みました。<br>積み木は全部で何個ですか。`,
          ans, [n * (n + 1) / 2, n * n, ans - parts[n - 1], ans + n + 1, n * (n + 1)], "個",
          `${n}だん目は 1＋2＋…＋${n}＝${parts[n - 1]}個。全部で ${parts.join("＋")}＝<b>${ans}個</b>。`);
      }
      for (let k = 1; k <= n; k++) { ans += k * k; parts.push(k * k); }
      return build(G, 1, `同じ大きさの立方体の積み木を、上から1だん目は1個、2だん目はたて2個×横2個、3だん目はたて3個×横3個、…のように、ピラミッドの形に${n}だん積みました。<br>積み木は全部で何個ですか。`,
        ans, [n * n, n * (n + 1) / 2, n * n * n, ans - n * n, ans + 1], "個",
        `${parts.join("＋")}＝<b>${ans}個</b>。`);
    }
    const n = ri(3, 6);
    if (lv === 2) {
      const cnt = paintCount(n, { x0: 1, x1: 1, y0: 1, y1: 1, z0: 1, z1: 1 }), f = pick([0, 1, 1, 2, 2]);
      const word = f === 0 ? "1つの面もぬられていない" : `ちょうど${f}つの面がぬられている`;
      return build(G, 2, `小さな立方体を${n * n * n}個使って、図のような大きな立方体(1辺に${n}個)を作り、<b>外側の6つの面すべて</b>に色をぬりました。<br>バラバラにしたとき、${word}小さな立方体は何個ですか。`,
        cnt[f], [cnt[0], cnt[1], cnt[2], cnt[3], (n - 1) ** 3, 6 * n * n].filter(v => v !== cnt[f]), "個",
        `3つの面:かどの8個。2つの面:辺12本に${n - 2}個ずつで${12 * (n - 2)}個。1つの面:6つの面のまん中に${n - 2}×${n - 2}個ずつで${6 * (n - 2) ** 2}個。0の面:中の${n - 2}×${n - 2}×${n - 2}＝${(n - 2) ** 3}個。答えは <b>${cnt[f]}個</b>。`, figCube(n));
    }
    const cnt = paintCount(n, { x0: 1, x1: 1, y0: 1, y1: 1, z0: 0, z1: 1 }), all = paintCount(n, { x0: 1, x1: 1, y0: 1, y1: 1, z0: 1, z1: 1 }), f = pick([0, 1, 2]);
    const word = f === 0 ? "1つの面もぬられていない" : `ちょうど${f}つの面がぬられている`;
    return build(G, 3, `小さな立方体を${n * n * n}個使って、図のような大きな立方体(1辺に${n}個)を作り、ゆかに置いたまま<b>ゆかについている底の面以外の5つの面</b>に色をぬりました。<br>バラバラにしたとき、${word}小さな立方体は何個ですか。`,
      cnt[f], [all[f], cnt[0], cnt[1], cnt[2], cnt[3]].filter(v => v !== cnt[f]), "個",
      `底がぬられていないので、いちばん下のだんは「ぬられた面」が1つ少なくなる。数えると 0面:${cnt[0]}個、1面:${cnt[1]}個、2面:${cnt[2]}個、3面:${cnt[3]}個(合計${n * n * n}個)。答えは <b>${cnt[f]}個</b>。`, figCube(n));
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
    if (lv === 2) {
      let x, y, z, m, ans; do { x = ri(2, 6); y = ri(2, 5); z = ri(2, 5); m = R.f(x, y); ans = m > 0 ? R.f(m, z) : -1; } while (ans <= 0 || ans > 2000 || m <= 0);
      return build(G, 2, `${intro}このとき、<b>(${x}◎${y})◎${z}</b> はいくつですか。`, ans, [R.f(x, R.f(y, z)), m, R.f(z, m), m * z, ans + z], "",
        `まずかっこの中:${x}◎${y}＝${m}。つぎに ${m}◎${z}＝<b>${ans}</b>。`);
    }
    let x, y, v; do { x = ri(2, 12); y = ri(2, 9); v = R.f(x, y); } while (v <= 0);
    return build(G, 3, `${intro}<b>□◎${y}＝${v}</b> のとき、□にあてはまる数は何ですか。`, x, [x + 1, x - 1, v - y, R.f(y, x) === v ? -1 : Math.round(v / y), v / (y + 1)], "",
      `□に数を入れてためす(□が1ふえると答えもふえる)。□＝${x} のとき ${x}◎${y}＝${v} でぴったり。答えは <b>${x}</b>。`);
  }

  /* ---------- 19 集合(ベン図) ---------- */
  function shugo(lv) {
    const G = "集合";
    if (lv <= 2) {
      let N, a, b, c, e; do { N = ri(30, 40); a = ri(12, 25); b = ri(10, 22); c = ri(3, Math.min(a, b) - 2); e = N - (a + b - c); } while (e < 1);
      if (lv === 1) return build(G, 1, `${N}人のクラスで、犬が好きな人は${a}人、ねこが好きな人は${b}人、両方とも好きな人は${c}人でした。<br>犬もねこも好きではない人は何人ですか。`,
        e, [N - a - b, N - (a + b + c), a + b - c, e + c, N - a], "人",
        `犬かねこの少なくとも一方が好きな人は ${a}＋${b}−${c}＝${a + b - c}人(両方好きな${c}人を2回数えないように)。${N}−${a + b - c}＝<b>${e}人</b>。`);
      return build(G, 2, `${N}人のクラスで、犬が好きな人は${a}人、ねこが好きな人は${b}人、どちらも好きではない人は${e}人でした。<br>犬もねこも両方好きな人は何人ですか。`,
        c, [a + b - N, N - e, a + b + e - N + 1, c + e, Math.abs(a - b)], "人",
        `どちらか一方でも好きな人は ${N}−${e}＝${N - e}人。犬好き＋ねこ好き＝${a + b}人とのちがいが「2回数えた人」＝両方好き。${a + b}−${N - e}＝<b>${c}人</b>。`);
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
      return build(G, lv, `下の筆算のア〜${KANA[nh - 1]}には、それぞれ0〜9のどれかの数字が1つ入ります。<br><b>${names}</b> はいくつですか。`,
        ans, [ans + 1, ans - 1, ans + 2, ans - 2, ans + 9], "",
        `${vals}。式は ${top}${op}${bot}＝${res}。${names}＝<b>${ans}</b>。<br>(一の位から順に、「くり上がり」に気をつけて決めていこう)`, tbl);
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
  function tani(lv) {
    const G = "単位の計算";
    if (lv === 1) {
      const v = ri(0, 3);
      if (v <= 1) {
        const [B, S] = v ? ["kg", "g"] : ["km", "m"], a = ri(1, 9), b = pick([ri(1, 9), ri(10, 99), ri(10, 99), ri(100, 999)]), ans = a * 1000 + b;
        return build(G, 1, `<b>${a}${B}${b}${S}</b> は何${S}ですか。`, ans, [Number(`${a}${b}`), a * 100 + b, a * 1000 + b * 10, a * 10000 + b, ans + 1000], S,
          `1${B}＝1000${S}。${a}${B}＝${fmt(a * 1000)}${S}。${fmt(a * 1000)}＋${b}＝<b>${fmt(ans)}${S}</b>。(0の数に気をつけよう)`);
      }
      if (v === 2) {
        const a = ri(1, 9), b = ri(1, 9), ans = a * 10 + b;
        return build(G, 1, `<b>${a}L${b}dL</b> は何dLですか。`, ans, [a + b, a * 100 + b, a * 1000 + b, b * 10 + a, ans + 10], "dL",
          `1L＝10dL。${a}L＝${a * 10}dL。${a * 10}＋${b}＝<b>${ans}dL</b>。`);
      }
      const a = ri(1, 3), b = ri(5, 55), ans = a * 60 + b;
      return build(G, 1, `<b>${a}時間${b}分</b> は何分ですか。`, ans, [a * 100 + b, a * 60, a + b, ans + 60, ans - 10], "分",
        `1時間＝60分。${a}時間＝${a * 60}分。${a * 60}＋${b}＝<b>${ans}分</b>。(1時間は100分ではないよ)`);
    }
    if (lv === 2) {
      const v = ri(0, 2);
      if (v <= 1) {
        const [B, S] = v ? ["kg", "g"] : ["km", "m"], a = ri(3, 9), c = ri(1, a - 1), b = ri(10, 400), d = ri(b + 50, 950), X = a * 1000 + b, Y = c * 1000 + d, ans = X - Y;
        return build(G, 2, `<b>${a}${B}${b}${S} − ${c}${B}${d}${S}</b> は何${S}ですか。`, ans, [(a - c) * 1000 + (d - b), ans + 1000, (a - c) * 100 + d - b, ans - 100, ans + 100], S,
          `${S}にそろえる。${a}${B}${b}${S}＝${fmt(X)}${S}、${c}${B}${d}${S}＝${fmt(Y)}${S}。${fmt(X)}−${fmt(Y)}＝<b>${fmt(ans)}${S}</b>。(${b}−${d}はひけないので、1${B}を1000${S}にくずす)`);
      }
      const a = ri(2, 4), b = 5 * ri(1, 8), c = 5 * ri(b / 5 + 1, 11), t = a * 60 + b - c, hm2 = x => `${Math.floor(x / 60)}時間${x % 60}分`;
      const bad = a * 100 + b - c, w = [`${Math.floor(bad / 100)}時間${bad % 100}分`, `${a - 1}時間${c - b}分`, `${a}時間${b + 60 - c}分`, hm2(t + 5), hm2(t - 5), hm2(t + 10), hm2(t - 10)];
      return buildStr(G, 2, `<b>${a}時間${b}分 − ${c}分</b> は何時間何分ですか。`, hm2(t), w,
        `${b}分から${c}分はひけないので、1時間を60分にくずす。${a}時間${b}分＝${a - 1}時間${b + 60}分。${b + 60}−${c}＝${b + 60 - c}分。答えは <b>${hm2(t)}</b>。`);
    }
    const v = ri(0, 2);
    if (v === 0) {
      let a, b, c, d, ans; do { a = ri(2, 5); b = ri(1, a - 1); c = ri(50, 900); d = ri(100, 990); ans = a * 1000 - (b * 1000 + c) - d; } while (ans < 50);
      return build(G, 3, `<b>${a}kg − ${b}kg${c}g − ${d}g</b> は何gですか。`, ans, [ans + 1000, a * 1000 - b * 1000 - c + d, ans + 100, ans - 100, a * 100 - (b * 100 + c) - d], "g",
        `gにそろえる。${fmt(a * 1000)}−${fmt(b * 1000 + c)}−${d}＝<b>${fmt(ans)}g</b>。`);
    }
    if (v === 1) {
      let a, b, c, ans; do { a = ri(1, 3); b = ri(1, 9); c = 10 * ri(3, 60); ans = a * 1000 - b * 100 - c; } while (ans <= 0);
      return build(G, 3, `<b>${a}L − ${b}dL − ${c}mL</b> は何mLですか。`, ans, [a * 1000 - b * 10 - c, a * 100 - b * 10 - c, a * 1000 - b - c, ans + 100, ans - 100], "mL",
        `1L＝1000mL、1dL＝100mL。${fmt(a * 1000)}−${b * 100}−${c}＝<b>${fmt(ans)}mL</b>。`);
    }
    let a, b, c, d, ans; do { a = ri(2, 4); b = ri(1, a - 1); c = 5 * ri(1, 11); d = 5 * ri(4, 11); ans = a * 60 - (b * 60 + c) - d; } while (ans <= 0);
    return build(G, 3, `<b>${a}時間 − ${b}時間${c}分 − ${d}分</b> は何分ですか。`, ans, [a * 100 - (b * 100 + c) - d, ans + 60, ans + 10, ans - 10, a * 60 - b * 60 - c + d], "分",
      `分にそろえる。${a}時間＝${a * 60}分、${b}時間${c}分＝${b * 60 + c}分。${a * 60}−${b * 60 + c}−${d}＝<b>${ans}分</b>。`);
  }

  /* ---------- 22 四則計算(計算の順じょ) ---------- */
  function shisoku(lv) {
    const G = "四則計算";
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
        return build(G, 2, `次の計算をしましょう。<div class="eq">(${a}＋${b})×${c}−${d}÷${e}</div>`, ans,
          [a + b * c - d / e, ((a + b) * c - d) / e, (a + b) * (c - d / e), (a + b) * c - d * e, ans + c], "",
          `( )の中が先: ${a}＋${b}＝${a + b}。つぎに×と÷: ${a + b}×${c}＝${(a + b) * c}、${d}÷${e}＝${d / e}。${(a + b) * c}−${d / e}＝<b>${ans}</b>。`);
      }
      const f = ri(2, 9), q = ri(2, 12), b = ri(6, 15), c = ri(3, 9), s = b * c - f * q; if (s < 4) continue;
      const d = ri(1, s - 1), e = s - d, a = q + ri(5, 60), ans = a - q;
      return build(G, 3, `次の計算をしましょう。<div class="eq">${a}−{${b}×${c}−(${d}＋${e})}÷${f}</div>`, ans,
        [a - (b * c - d + e) / f, (a - b * c + s) / f, a - b * c - s / f, ans + f, a - q * f, ans - 1], "",
        `内側から順に。( ): ${d}＋${e}＝${s}。{ }: ${b}×${c}−${s}＝${b * c}−${s}＝${f * q}。${f * q}÷${f}＝${q}。${a}−${q}＝<b>${ans}</b>。`);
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
    if (lv === 3 && Math.random() < 0.5) {
      const P = ["A", "B", "C", "D"], K = ["🐶", "🐱", "🐰", "🐦"], KN = ["いぬ", "ねこ", "うさぎ", "とり"], all = perms([0, 1, 2, 3]);
      for (;;) {
        const T = pick(all), cand = [];
        P.forEach((x, i) => {
          KN.forEach((k, j) => { if (T[i] !== j) cand.push({ t: `${x}さんのカードは${k}ではありません。`, f: o => o[i] !== j }); });
          const w = pick([0, 1, 2, 3].filter(j => j !== T[i])), pr = shuffle([T[i], w]);
          cand.push({ t: `${x}さんのカードは${KN[pr[0]]}か${KN[pr[1]]}です。`, f: o => o[i] === pr[0] || o[i] === pr[1] });
        });
        KN.forEach((k, j) => { const hi = T.indexOf(j), w = pick([0, 1, 2, 3].filter(i => i !== hi)), pr = shuffle([hi, w]); cand.push({ t: `${k}のカードを持っているのは${P[pr[0]]}さんか${P[pr[1]]}さんです。`, f: o => o[pr[0]] === j || o[pr[1]] === j }); });
        const used = narrow(all, cand, 5); if (!used || used.length < 3) continue;
        const lab = o => o.map((k, i) => P[i] + K[k]).join(" ");
        return buildStr(G, 3, `A・B・C・Dの4人が、${KN.map((k, j) => k + K[j]).join("・")}のカードを1まいずつ持っています(同じカードの人はいません)。次のことがわかっています。<ul class="hints">${used.map(u => `<li>${u.t}</li>`).join("")}</ul>4人のカードの組み合わせはどれですか。`,
          lab(T), nearMiss(all, T, used, lab),
          `表(たて:人、横:カード)をかいて、ありえないところに×をつける。どのたての列・横の行にも○は1つだけ。のこるのは <b>${T.map((k, i) => `${P[i]}さん:${KN[k]}`).join("、")}</b>。`);
      }
    }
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
      return buildStr(G, lv, `${P.join("・")}の${n}人がかけっこをしました(同じ順位の人はいません)。次のことがわかっています。<ul class="hints">${used.map(u => `<li>${u.t}</li>`).join("")}</ul>1位から順にならべると、どうなりますか。`,
        lab(T), nearMiss(all, T, used, lab),
        `1位〜${n}位の「席」をかいて、はっきりわかるヒントから入れていく。全部のヒントに合うのは <b>${lab(T)}</b> だけ(${T.map((x, i) => `${i + 1}位${x}`).join("、")})。`);
    }
  }

  /* ---------- 24 つみ木(だんごとに数える・見る向きをかえる) ---------- */
  function tsumiki(lv) {
    const G = "つみ木";
    if (lv === 1 || (lv === 2 && Math.random() < 0.4)) {
      const A = lv === 1 ? pick([2, 3]) : 3, B = lv === 1 ? (A === 2 ? pick([2, 3]) : 2) : 3, mx = lv === 1 ? 3 : 4, H = [];
      for (let x = 0; x < A; x++) { H[x] = []; for (let y = 0; y < B; y++) { const lim = Math.min(x ? H[x - 1][y] : mx, y ? H[x][y - 1] : mx); H[x][y] = ri(Math.max(1, lim - 1), lim); } }
      const cubes = [], layer = []; let tot = 0, hid = 0;
      for (let x = 0; x < A; x++) for (let y = 0; y < B; y++) for (let z = 0; z < H[x][y]; z++) {
        cubes.push({ x, y, z }); tot++; layer[z] = (layer[z] || 0) + 1;
        if (z + 1 < H[x][y] && x + 1 < A && H[x + 1][y] > z && y + 1 < B && H[x][y + 1] > z) hid++;
      }
      return build(G, lv, `同じ大きさの立方体の積み木を、図のように積みました。見えないところにも、積み木はすきまなくつまっています。<br>積み木は全部で何個ありますか。`,
        tot, [tot - hid, A * B, tot + 1, tot - 1, A * B * mx], "個",
        `1だんずつ数える。${layer.map((v, i) => `下から${i + 1}だん目:${v}個`).join("、")}。合わせて <b>${tot}個</b>。`, iso(cubes, 26));
    }
    if (lv === 2) {
      const R = 3, C = pick([3, 4]), H = Array.from({ length: R }, () => Array.from({ length: C }, () => ri(1, 4)));
      const cmax = [...Array(C).keys()].map(c => Math.max(...H.map(r => r[c]))), rmax = H.map(r => Math.max(...r));
      const front = Math.random() < 0.5, m = front ? cmax : rmax, ans = sum(m), tot = sum(H.flat());
      const tv = `<div class="tview"><div class="tv-row">${gridHTML(H.map(r => r.map(String)))}<b class="tv-r">◀右</b></div><b class="tv-f">▲正面</b></div>`;
      return build(G, 2, `図は、積み木を<b>真上から見た図</b>です。マスの数字は、そこに積んである積み木の数です(図の下がわが正面、右がわが右)。<br>この積み木を<b>${front ? "正面" : "右"}から見る</b>と、積み木の正方形の面は何個見えますか。`,
        ans, [tot, sum(front ? rmax : cmax), sum(front ? H[R - 1] : H.map(r => r[C - 1])), R * C, ans + 1], "個",
        `${front ? "正面" : "右"}から見ると、${front ? "たての列" : "横の行"}ごとに<b>いちばん高いところ</b>まで見える(低い積み木のうしろの高い積み木も見える)。${m.join("＋")}＝<b>${ans}個</b>。`, tv);
    }
    let F, S; do { F = [ri(1, 3), ri(1, 3), ri(1, 3)]; S = [ri(1, 3), ri(1, 3), ri(1, 3)]; } while (Math.max(...F) !== Math.max(...S) || Math.max(...F) < 2);
    const M = [0, 1, 2].map(r => [0, 1, 2].map(c => Math.min(F[c], S[r]))), mx = sum(M.flat());
    let mn = 0; for (let v = 1; v <= 3; v++) mn += v * Math.max(F.filter(a => a === v).length, S.filter(a => a === v).length);
    return build(G, 3, `たて3列・横3列のマス目の上に、同じ大きさの立方体の積み木を積みました。この積み木を<b>正面</b>と<b>右</b>から見ると、下の図のようになりました。<br>積み木は<b>最も多くて</b>何個ありますか。`,
      mx, [mn, sum(F) + sum(S), sum(F) * 3, mx - 1, mx + 1], "個",
      `真上から見たマス目に「そこに積めるいちばん多い数」を書く。正面の図のその列の高さと、右の図のその行の高さの<b>小さいほう</b>まで積める。${gridHTML(M.slice().reverse().map(r => r.map(String)), "mgrid small")}全部たして <b>${mx}個</b>。`, figViews(F, S));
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
      if (Math.random() < 0.5) return build(G, 2, `同じ大きさのボールを、図のように箱の中にぴったり入れました(たて${a}個・横${b}個)。箱の横の長さ(内がわ)は${W}cmです。<br>ボール1個の<b>半径</b>は何cmですか。`,
        r, [2 * r, W / a, r + 1, r - 1, W / (2 * a)], "cm",
        `横に${b}個ならんで${W}cmなので、直径は ${W}÷${b}＝${2 * r}cm。半径は直径の半分で <b>${r}cm</b>。`, figBalls(a, b));
      const ans = 2 * (W + H);
      return build(G, 2, `半径${r}cmのボールを、図のように箱の中にぴったり入れました(たて${a}個・横${b}個)。<br>箱のまわりの長さ(内がわ)は何cmですか。`,
        ans, [W + H, r * (a + b) * 2, ans + 4 * r, ans / 2 + 2 * r, 2 * ans], "cm",
        `直径は${2 * r}cm。横は ${2 * r}×${b}＝${W}cm、たては ${2 * r}×${a}＝${H}cm。(${W}＋${H})×2＝<b>${ans}cm</b>。`, figBalls(a, b));
    }
    const r = ri(2, 9), n = ri(4, 9), ans = r * (n + 1);
    return build(G, 3, `半径${r}cmの円を、図のように、となりの円の<b>中心を通るように</b>${n}個ならべました。<br>アからイまでの長さは何cmですか。`,
      ans, [2 * r * n, r * n, r * (n + 2), r * (n - 1), 2 * r * (n + 1)], "cm",
      `となりの円の中心どうしは、半径1つ分の${r}cmはなれている。中心から中心までが${n - 1}つ分で${r * (n - 1)}cm、両はしに半径1つずつ。${r}×${n - 1}＋${r}×2＝<b>${ans}cm</b>。`, figChain(n));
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
    if (lv === 2) {
      const n = ri(2, 4), t = ri(1, 6), ans = 7 * n - t, cubes = [];
      for (let z = 0; z < n; z++) cubes.push({ x: 0, y: 0, z, t: z === n - 1 ? [t] : null, col: DIE });
      return build(G, 2, `${note}<br>同じサイコロを${n}個、図のようにまっすぐ積みました。いちばん上の面の目は${t}です。<br>ゆかについている面と、サイコロどうしがくっついている面の目を、全部たすといくつですか。`,
        ans, [7 * n, 7 * (n - 1), 7 * (n - 1) + t, 7 * n + t, ans + 1], "",
        `下の${n - 1}個は、上の面と下の面(向かい合う面)が両方かくれているので1個につき7。いちばん上の1個は下の面だけで 7−${t}＝${7 - t}。7×${n - 1}＋${7 - t}＝<b>${ans}</b>。`, iso(cubes, 40, 110));
    }
    let d = dieT(); const d0 = d.slice(), path = Array.from({ length: ri(3, 4) }, () => pick(Object.keys(ROLL))), steps = [];
    path.forEach(m => { d = ROLL[m](d); steps.push(`${m}へ→上${d[0]}・正面${d[1]}・右${d[2]}`); });
    return buildStr(G, 3, `${note}<br>図のサイコロ${face}を、マス目の上で <b>${path.map(m => m + "へ").join("、")}</b> の順に1回ずつたおして転がします。<br>さいごに、上の面の目はいくつですか。`,
      String(d[0]), N6.filter(v => v !== d[0]).map(String),
      `たおすと、たおした向きの面が下になり、反対がわの面が上に来る。上・正面・右を書きながら進める。<br>${steps.join("<br>")}<br>答えは <b>${d[0]}</b>。`, iso([{ x: 0, y: 0, z: 0, t: d0, col: DIE }], 56, 150), ord);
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
  function junban(lv) {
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
    if (Math.random() < 0.5) {
      let N, a, b; do { N = ri(25, 45); a = ri(4, 15); b = ri(4, 15); } while (N - a - b < 2);
      const ans = N - a - b;
      return build(G, 3, `${N}人が1列にならんでいます。Aさんは前から${a}番目、Bさんは後ろから${b}番目で、BさんはAさんより後ろにいます。<br>AさんとBさんの間には何人いますか。`, ans, [ans + 1, ans - 1, ans + 2, N - a, N - b], "人",
        `Bさんは前から ${N}−${b}＋1＝${N - b + 1}番目。間の人数は ${N - b + 1}−${a}−1＝<b>${ans}人</b>。`);
    }
    const a = ri(3, 12), b = ri(3, 12), g = ri(3, 15), ans = a + g + b;
    return build(G, 3, `1列にならんでいます。Aさんは前から${a}番目、Bさんは後ろから${b}番目で、AさんとBさんの間には${g}人います(BさんのほうがAさんより後ろ)。<br>全部で何人ならんでいますか。`, ans, [ans - 1, ans + 1, ans - 2, a + b, ans + 2], "人",
      `前からAさんまでで${a}人、間に${g}人、Bさんから後ろのはしまでで${b}人。だれも重なっていないので ${a}＋${g}＋${b}＝<b>${ans}人</b>。`);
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
        return buildStr(G, lv, `下の図は、サイコロの展開図です。サイコロは、向かい合う面の目をたすと7になります。<br>「?」の面に入る目はいくつですか。`,
          String(ans), [1, 2, 3, 4, 5, 6].filter(v => v !== ans).map(String),
          `組み立てると、「?」の面と向かい合うのは ${lab[o]} の面(色をつけた面)。7−${lab[o]}＝<b>${ans}</b>。${figNet(cells, lab, [q, o])}${straight ? "まっすぐならんだ3つの面の両はしは向かい合う。" : "まっすぐでなくても、ジグザグに1つとばした面が向かい合うことがある。"}`,
          figNet(cells, lab), arr => arr.slice().sort((a, b) => a - b));
      }
      // むずかしい: 向かい合う面の和がどこも同じ(その和は書いていない)
      let S, v; do { S = ri(9, 20); const a = ri(1, S - 1), b = ri(1, S - 1), c = ri(1, S - 1); v = [a, S - a, b, S - b, c, S - c]; } while (new Set(v).size < 6);
      const k = pick([0, 1, 2].filter(t => t !== face[q] >> 1)), x = face.indexOf(2 * k), y = face.indexOf(2 * k + 1), ans = S - v[face[o]];
      lab[q] = "?"; lab[o] = String(v[face[o]]); lab[x] = String(v[2 * k]); lab[y] = String(v[2 * k + 1]);
      const near = [0, 1, 2, 3, 4, 5].filter(i => ![q, o, x, y].includes(i));
      return build(G, 3, `下の図は立方体の展開図で、面に数が書いてあります(書いていない面もあります)。組み立てたとき、<b>向かい合う面の数の和はどれも同じ</b>になります。<br>「?」の面の数はいくつですか。`,
        ans, [7 - v[face[o]], S - v[2 * k], S - v[2 * k + 1], v[2 * k] + v[2 * k + 1] + v[face[o]], ans + 1, near.length ? v[face[near[0]]] : ans + 2], "",
        `組み立てると ${lab[x]} と ${lab[y]} が向かい合うので、向かい合う面の和は ${lab[x]}＋${lab[y]}＝${S}。「?」と向かい合うのは ${lab[o]} の面なので ${S}−${lab[o]}＝<b>${ans}</b>。${figNet(cells, lab, [q, o, x, y])}`,
        figNet(cells, lab));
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
      () => { const a = ri(1, 4), m = pick([10, 5, 3]), s = []; for (let k = 0; k < 6; k++) s.push(k % 2 ? (a + (k - 1) / 2) * m : a + k / 2); return { s, lab: null, h: ["1つおきに見てみよう。", `1つおきに見ると「${a}、${a + 1}、${a + 2}…」と「${a * m}、${(a + 1) * m}…」の2つのならびがまざっている。`] }; },
    ],
    3: [
      () => { const a = ri(1, 3), b = ri(a, 4), s = [a, b]; for (let k = 2; k < 6; k++) s.push(s[k - 1] + s[k - 2]); return { s, lab: null, h: ["となりどうしの2つの数をたしてみよう。", "どの数も、すぐ前の2つの数をたした数になっている。"] }; },
      () => { const k0 = ri(1, 4), s = []; for (let k = 0; k < 6; k++) s.push((k0 + k) ** 2); return { s, lab: null, h: ["九九の中で、同じ数どうしをかけた答えをさがしてみよう。", `${k0}×${k0}、${k0 + 1}×${k0 + 1}、…と、同じ数を2回かけた数がならんでいる。`] }; },
      () => { const a = ri(1, 9), s = [a]; for (let k = 1; k < 6; k++) s.push(s[k - 1] + 2 ** (k - 1)); return { s, lab: [1, 2, 4, 8, 16].map(v => "+" + v), h: ["となりの数との「ちがい」を書いてみよう。", "ちがいは 1、2、4、8 …と、2倍ずつになっている。"] }; },
      () => { const a = ri(1, 5), c = ri(1, 5), s = [a]; for (let k = 1; k < 6; k++) s.push(k % 2 ? s[k - 1] * 2 : s[k - 1] + c); return { s, lab: [1, 2, 3, 4, 5].map(k => k % 2 ? "×2" : "+" + c), h: ["2つの計算を交ごにくり返しているかも。となりどうしをくらべよう。", `×2 と +${c} を交ごにくり返している。`] }; },
    ],
  };
  function narabi(lv) {
    const G = "数のならび", { s, lab, h } = pick(NARABI[lv])(), x = Math.random(), qi = x < 0.6 ? 5 : x < 0.8 ? 4 : 3, ans = s[qi];
    const a1 = s[qi - 1], a0 = s[qi - 2];
    const q = build(G, lv, `数が、あるきまりでならんでいます。<br>「?」に入る数はいくつですか。`, ans,
      [a1 + (a1 - a0), a1 * 2, ans + 1, ans - 1, a1 + 2 * (a1 - a0), ans + (a1 - a0)], "",
      `${h[1]}${chainHTML(s, lab, -1)}答えは <b>${ans}</b>。`, chainHTML(s, null, qi));
    q.hints = h; return q;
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
    if (lv === 2) {
      const wA = 10 * ri(4, 12), wB = 10 * ri(2, 9);
      if (Math.random() < 0.5) {
        const P = wA + wB, Q = 2 * wA;
        return build(G, 2, `2つのてんびんが、図のようにつりあっています。<br>${B}1個の重さは何gですか。`, wB, [P - Q / 4, Q - P, P / 2, Q / 2, wA, wB + 10], "g",
          `下のてんびんで ${A}2個が${Q}g なので、${A}1個は ${Q}÷2＝${Q / 2}g。上のてんびんの「${A}${B}」から${A}の${Q / 2}gを消すと、${B}は ${P}−${Q / 2}＝<b>${wB}g</b>。`,
          figBal([A, B], [P]) + figBal([A, A], [Q]));
      }
      const P = wA + wB, Q = wA + 2 * wB;
      return build(G, 2, `2つのてんびんが、図のようにつりあっています。<br>${B}1個の重さは何gですか。`, wB, [P / 2, Q / 3, wA, Q - wA, wB * 2, wB + 10], "g",
        `2つのてんびんをくらべると、同じ「${A}${B}」を消して、ちがうのは${B}1個だけ。${Q}−${P}＝<b>${wB}g</b>。`,
        figBal([A, B], [P]) + figBal([A, B, B], [Q]));
    }
    let a, b, c, d; do { a = ri(1, 3); b = ri(2, 4); c = ri(1, 3); d = ri(2, 4); } while (a >= b || c >= d || gcd(a, b) > 1 || gcd(c, d) > 1);
    const u = 5 * ri(1, 6), W = a * c * u, O = a * d * u, Aw = b * d * u;
    return build(G, 3, `2つのてんびんが、図のようにつりあっています。${C}1個の重さは${W}gです。<br>${A}1個の重さは何gですか。`, Aw,
      [O, W * b / a, W * d, b * O, Aw + u, Aw - u], "g",
      `${C}を使って順におきかえる。下のてんびん: ${B}${c}個＝${C}${d}個＝${W}×${d}＝${W * d}g なので、${B}1個は ${W * d}÷${c}＝${O}g。上のてんびん: ${A}${a}個＝${B}${b}個＝${O}×${b}＝${O * b}g なので、${A}1個は ${O * b}÷${a}＝<b>${Aw}g</b>。`,
      figBal(rep(A, a), rep(B, b)) + figBal(rep(B, c), rep(C, d)));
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
        const p = [ri(0, m), ri(0, n)];
        if ((!p[0] && !p[1]) || (p[0] === m && p[1] === n)) continue;
        if (mode === "via" && (!p[0] || !p[1] || p[0] === m || p[1] === n) && Math.random() < 0.7) continue;   // ふちより内がわの点を多めに
        mk = { p, t: mode };
      }
      const full = ways(m, n), N = roadCount(m, n, bl, mode === "avoid" ? mk.p : null);
      const a = mk ? ways(mk.p[0], mk.p[1]) : 0, b = mk ? ways(m - mk.p[0], n - mk.p[1]) : 0, ans = mode === "via" ? a * b : N[m][n];
      if ((mode === "block" || mode === "avoid") && (full - ans < 3 || ans === 0)) continue;   // 通れない所で道順が3通り以上へる問題だけ
      const rule = bl ? "(×の道は工事中で通れません)" : mode === "avoid" ? "(×のかどは工事中で通れません)" : "";
      const ask = mode === "via" ? `🤖から<b>青い●のかどを通って</b>🏁まで行く道順は、何通りありますか。` : `🤖から🏁まで行く道順は、全部で何通りありますか。`;
      const how = mode === "via" ? `🤖から●までが${a}通り、●から🏁までが${b}通り。●までのどの行き方にも、そのあと${b}通りずつ行き方があるので、かけ算で ${a}×${b}＝<b>${ans}通り</b>。(たし算の ${a}＋${b} ではない)`
        : `かどごとに「そこまで行く道順の数」を書きこむ。左から来る数と下から来る数をたしていく${bl ? "(×の道からは来られない)" : mode === "avoid" ? "(×のかどは0として考える)" : ""}。🏁のかどは <b>${ans}通り</b>。${figRoad(m, n, bl, N, mk)}`;
      const q = build(G, lv, `ロボット🤖は、道にそって<b>右</b>か<b>上</b>にだけ進めます${rule}。<br>${ask}`,
        ans, [full, m * n, m + n, a + b, 2 * ans, (m + 1) * (n + 1)], "通り", how, figRoad(m, n, bl, null, mk));
      q.hints = mode === "via" ? ["🤖から●まで と、●から🏁まで の2つに分けて考えよう。", "それぞれの道順の数を出したら、たすのではなく かけ算をする。"]
        : ["小さい道から考えよう。まず、🤖のすぐ右やすぐ上のかどまでは何通り?", "どのかども「左のかどの数＋下のかどの数」になる。かどに数を書きこんでいこう。"];
      return q;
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
      return q;
    }
  }

  /* ---------- 34 キリのいい数(組み合わせをさがす) ---------- */
  function kiri(lv) {
    const G = "キリのいい数", pair = T => { let x; do { x = ri(11, T - 11); } while (x % 10 === 0); return [x, T - x]; };
    if (lv <= 2) {
      const k = lv === 1 ? 2 : 3, Ts = Array.from({ length: k }, () => lv === 1 ? 10 * ri(3, 10) : pick([50, 100, 100, 150, 200])), P = Ts.map(pair), nums = P.flat();
      let ord; do { ord = shuffle(nums.map((_, i) => i)); } while (ord.some((v, i) => i && (ord[i - 1] >> 1) === (v >> 1)));
      const ans = sum(Ts);
      return build(G, lv, `<b>くふうして</b>計算しましょう(たすとキリのいい数になる組をさがそう)。<div class="eq">${ord.map(i => nums[i]).join("＋")}</div>`, ans,
        [ans + 10, ans - 10, ans + 100, ans - 100, ans + 1, ans + 20], "",
        `一の位どうしをたすと0になる組を先にたす。${P.map(([x, y], i) => `${x}＋${y}＝${Ts[i]}`).join("、")}。${Ts.join("＋")}＝<b>${ans}</b>。`);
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
    if (lv === 1) {
      const n = ri(4, 12), ans = 3 * n + 1;
      return build(G, 1, `ぼうで、図のように正方形を横につなげてならべます。正方形1個なら4本、2個なら7本、3個なら10本です。<br>正方形を${n}個つなげるには、ぼうは何本いりますか。`, ans, [4 * n, 3 * n, 4 * n - 1, 3 * n + 2, ans + 3], "本",
        `となりの正方形とぼうを1本ずつ共有するので、1個ふえるごとに<b>3本</b>ずつふえる。はじめの1本＋3本×${n}＝<b>${ans}本</b>。(4×${n}＝${4 * n} だと、共有するぼうを2回数えてしまう)`, figMatch(3, 1));
    }
    if (lv === 2) {
      const n = ri(4, 8), ans = n * (n + 3), yoko = n + n * (n + 1) / 2, tate = n * (n + 1) / 2 + n;
      return build(G, 2, `ぼうで、図のように正方形を階だんの形にならべます(図は3だん)。<br>${n}だんの階だんを作るには、ぼうは何本いりますか。`, ans,
        [4 * n * (n + 1) / 2, 3 * n * (n + 1) / 2 + 1, ans - n, ans + n, ans + 2], "本",
        `横とたてに分けて数える。横のぼう: いちばん下の線が${n}本、その上の線は ${Array.from({ length: n }, (_, i) => n - i).join("本、")}本 で、合わせて${yoko}本。たてのぼう: それぞれのだんで(正方形の数＋1)本なので ${Array.from({ length: n }, (_, i) => n - i + 1).join("＋")}＝${tate}本。${yoko}＋${tate}＝<b>${ans}本</b>。`, figStairSq(3));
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
    q.hints = ["1回ずつ、もどすように広げて考えよう。", "広げると、おり目の線をはさんで反対がわにも同じあなができる。"];
    return q;
  }

  /* ---------- 37 いらない情報(使う数だけえらぶ) ---------- */
  function iranai(lv) {
    const G = "いらない情報", who = pick(["ケンタくん", "ゆいさん", "そうたくん", "はるかさん"]);
    if (lv === 1 || Math.random() < 0.6) {
      for (;;) {
        const M = pick([500, 1000, 1000, 2000]), a = 10 * ri(8, 20), b = ri(2, 3), c = 10 * ri(5, 15), d = lv === 1 ? 1 : ri(2, 3);
        if (a * b + c * d >= M - 50) continue;
        const walk = ri(5, 20), ppl = ri(8, 30), day = ri(2, 28), other = a + 10 * ri(1, 5), ans = M - a * b - c * d;
        const ex = [`お店までは歩いて${walk}分かかりました。`, `お店には${ppl}人のお客さんがいました。`, `となりのお店では、同じジュースが1本${other}円でした。`, `その日は${day}日でした。`].slice(0, lv + 1);
        return build(G, lv, `${who}は${M}円持ってお店に行きました。${ex[0]}1本${a}円のジュースを${b}本と、1個${c}円のおかしを${d}個買いました。${ex.slice(1).join("")}<br>のこったお金は何円ですか。`, ans,
          [ans - walk, ans - ppl, M - a - c * d, M - a * b - c, M - other * b - c * d, ans - day], "円",
          `使う数は「${M}円」「${a}円を${b}本」「${c}円を${d}個」だけ。${ex.length > 1 ? "歩いた時間やお客さんの数などは" : "歩いた時間は"}答えに関係ない。${M}−${a}×${b}−${c}×${d}＝${M}−${a * b}−${c * d}＝<b>${ans}円</b>。`);
      }
    }
    for (;;) {
      const cls = Array.from({ length: ri(2, 4) }, () => ri(24, 35)), total = sum(cls), t = 5 * ri(14, 20), cap = pick([25, 30, 35, 40, 45]), hr = ri(1, 3), h0 = ri(8, 9), ans = Math.ceil(total / cap);
      if (total % cap === 0) continue;
      return build(G, lv, `3年生は${cls.map((c, i) => `${i + 1}組が${c}人`).join("、")}です。遠足の日、${h0}時に学校を出発して、バスに${hr}時間乗りました。動物園の入園りょうは1人${t}円です。バスは1台に${cap}人まで乗れます。<br>3年生全員がバスに乗るには、バスは何台いりますか。`, ans,
        [Math.floor(total / cap), ans + 1, Math.ceil(cls[0] / cap), hr, h0, cls.length], "台",
        `使う数は「${cls.join("人」「")}人」と「1台${cap}人」だけ(時こく・時間・入園りょうは使わない)。全員で${total}人。${total}÷${cap}＝${Math.floor(total / cap)}あまり${total % cap}。あまった${total % cap}人のためにもう1台いるので <b>${ans}台</b>。`);
    }
  }

  /* ---------- 38 倍と半分(わかっている人から逆にたどる) ---------- */
  const NAMES = ["ゆうと", "みお", "そら", "あかり", "れん", "ひな"];
  const THINGS = [["シール", "まい"], ["カード", "まい"], ["ビー玉", "こ"], ["あめ", "こ"], ["えんぴつ", "本"]];
  function bai(lv) {
    const G = "倍と半分", [A, B, C] = shuffle(NAMES), [nm, u] = pick(THINGS);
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
      return build(G, 2, `${A}さんの${nm}は${B}さんの<b>${k}倍</b>、${C}さんの${nm}は${B}さんの<b>半分</b>です。${C}さんの${nm}は${c}${u}です。<br>${A}さんの${nm}は何${u}ですか。`, ans,
        [k * c, c % 2 ? 0 : k * c / 2, b, ans + c, ans + k], u,
        `わかっている${C}さんから逆にたどる。${C}さんは${B}さんの半分なので、${B}さんは ${c}×2＝${b}${u}。${A}さんは${B}さんの${k}倍なので ${b}×${k}＝<b>${ans}${u}</b>。`);
    }
    const b = ri(4, 15), k = ri(2, 4), d = ri(2, 9), a = k * b + d, ans = 2 * b;
    return build(G, 3, `${A}さんの${nm}は、${B}さんの${k}倍より${d}${u}多く、${a}${u}です。${B}さんの${nm}は、${C}さんの半分です。<br>${C}さんの${nm}は何${u}ですか。`, ans,
      [(a + d) % k ? 0 : 2 * (a + d) / k, b, a % k ? 0 : 2 * a / k, (a - d) * 2, ans + 2], u,
      `さいごから逆にたどる。${A}さんの${a}${u}から、多い${d}${u}をひくと${B}さんの${k}倍: ${a}−${d}＝${a - d}${u}。${B}さんは ${a - d}÷${k}＝${b}${u}。${B}さんは${C}さんの半分なので、${C}さんは ${b}×2＝<b>${ans}${u}</b>。`);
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
      return build(G, 2, `${A}さんと${B}さんは、${nm}を合わせて${T}${u}持っています。${A}さんが${B}さんに${x}${u}あげると、2人は同じ数になりました。<br>はじめ、${A}さんは何${u}持っていましたか。`, a,
        [h, h - x, h + 2 * x, T - x, 2 * x], u,
        `あげても、2人の合計の${T}${u}は変わらない。同じ数になったときは1人 ${T}÷2＝${h}${u}。${A}さんは、あげる前は${x}${u}多かったので ${h}＋${x}＝<b>${a}${u}</b>。`);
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
  function himo(lv) {
    const G = "ひもを切る", F = 12, DS = { 1: [6], 2: [4, 8], 3: [3, 6, 9] };
    if (lv === 2 && Math.random() < 0.5) {
      const k = pick([2, 3, 4]), c = ri(2, 5), P = k * c + 1;
      return build(G, 2, `1本のひもを、図のように${k}つにおって(${k}本がかさなっています)、何か所かをはさみで切ったら、ひもは${P}本になりました。<br>何か所切りましたか。`, c,
        [Math.round(P / k), P - 1, P - k, c + 1, c - 1], "か所",
        `1か所切るごとに、${k}本かさなっているので切り口が${k}こできる。ひもは「切り口の数＋1」本になるので、切り口は ${P}−1＝${P - 1}こ。${P - 1}÷${k}＝<b>${c}か所</b>。`, figHimo(k, F, []));
    }
    if (lv <= 2) {
      const k = lv === 1 ? pick([2, 3]) : pick([3, 4]), c = lv === 1 ? pick([1, 2]) : pick([2, 3]), ans = k * c + 1;
      return build(G, lv, `1本のひもを、図のように${k}つにおりました(${k}本がかさなっています)。点線の${c}か所をはさみで切ると、ひもは何本になりますか。`, ans,
        [k * c, k + c, (k + 1) * c, k, c + 1, ans + 1], "本",
        `ひもは${k}本かさなっているので、1か所切るごとに切り口が${k}こできる。切り口は ${k}×${c}＝${k * c}こ。1本のひもは「切り口の数＋1」本に分かれるので ${k * c}＋1＝<b>${ans}本</b>。(「${k}つ折りだから${k * c}本」とまちがえやすい)`, figHimo(k, F, DS[c]));
    }
    for (;;) {
      const k = pick([2, 3]), F2 = pick([8, 10, 12, 14, 16]), d = ri(2, F2 - 2);
      if (2 * d === F2) continue;
      const { cuts, pcs } = himoCuts(k, F2, [d]), L = k * F2, ans = Math.max(...pcs);
      return build(G, 3, `長さ${L}cmのひもを、図のように${k}つにおって(はしからはしまで${F2}cm)、左はしから${d}cmのところをはさみで切りました。<br>切れたひものうち、いちばん長いひもは何cmですか。`, ans,
        [F2 - d, F2, d, 2 * d, L - d, F2 + d, Math.min(...pcs)], "cm",
        `ひもを広げて、どこが切れたかを考える。切れたのは、はしから ${cuts.join("cm、")}cm のところ。${figHimoOpen(L, cuts, pcs)}ひもの長さは ${pcs.join("cm、")}cm になるので、いちばん長いのは <b>${ans}cm</b>。`, figHimo(k, F2, [d], `${d}cm`));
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
    const p = ri(5, 12), n = ri(3, 7), s = (n - 1) * p + 1, e = n * p;
    if (lv === 2) {
      const D = ri(n + 3, 16), T = D * p;
      return build(G, 2, `${who}は、本を1ページ目から、毎日同じページ数ずつ読みます。${n}日目には、${s}ページ目から${e}ページ目までを読みました。<br>全部で${T}ページの本を読み終わるのは、何日目ですか。`, D,
        [T % (e - s) ? 0 : T / (e - s), D + 1, D - 1, n + D, Math.round(T / 10)], "日目",
        `1日に読むのは ${e}−${s}＋1＝${p}ページ(${e}−${s}＝${e - s} ではない! ${s}ページ目も読んでいる)。${T}÷${p}＝<b>${D}日目</b>に読み終わる。`);
    }
    const D = ri(n + 3, 15), r = ri(1, p - 1), T = D * p + r;
    return build(G, 3, `${who}は、本を1ページ目から、毎日同じページ数ずつ読みます。${n}日目には、${s}ページ目から${e}ページ目までを読みました。この本は全部で${T}ページです。<br>さいごの日に読むのは何ページですか。`, r,
      [p, p - r, T % (e - s) || 0, r + 1, D + 1], "ページ",
      `1日に読むのは ${e}−${s}＋1＝${p}ページ。${T}÷${p}＝${D}あまり${r} なので、${D}日間で${D * p}ページ読み、のこりの <b>${r}ページ</b>を${D + 1}日目(さいごの日)に読む。`);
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
    for (;;) {
      const nums = Array.from({ length: k + 1 }, () => ri(lv === 1 ? 1 : 2, 9)), val = combos.map(c => evalP(nums, c));
      const cand = combos.filter((c, i) => val[i] > 0 && val.filter(v => v === val[i]).length === 1 && (lv === 1 || c.includes("×")));
      if (!cand.length) continue;
      const ans = pick(cand), T = evalP(nums, ans), lab = c => c.join(" ");
      const trap = combos.filter(c => c !== ans && evalL(nums, c) === T);   // 左から順に計算すると T になってしまう組
      const rest = shuffle(combos.filter(c => c !== ans && !trap.includes(c))).sort((p, q) => Math.abs(evalP(nums, p) - T) - Math.abs(evalP(nums, q) - T));
      const { t, o } = collapse(nums, ans), expr = nums.map((v, i) => i ? `${ans[i - 1]} ${v}` : v).join(" "), mid = t.map((v, i) => i ? `${o[i - 1]} ${v}` : v).join(" ");
      return buildStr(G, lv, `□に「＋」「−」「×」のどれかを1つずつ入れて、式を正しくします(同じ記号を何回使ってもかまいません)。<div class="eq">${nums.map((v, i) => i ? `<span class="box">□</span>${v}` : v).join(" ")} ＝ ${T}</div>□に入る記号を、左から順にならべたものはどれですか。`,
        lab(ans), [...trap, ...rest].map(lab),
        `${expr}${ans.includes("×") && o.length ? ` ＝ ${mid}` : ""} ＝ ${T}。${ans.includes("×") ? "×は＋や−より先に計算する。" : ""}${trap.length ? "左から順に計算すると、ほかの記号でも合っているように見えてしまうので注意。" : ""}`);
    }
  }

  /* ---------- 43 相関表(2回のテストの点数ごとの人数) ---------- */
  function soukan(lv) {
    const G = "相関表", n = lv === 3 ? 5 : 4, pts = Array.from({ length: n }, (_, i) => (lv === 3 ? 0 : 1) + i);
    for (;;) {
      const M = pts.map(() => pts.map(() => Math.random() < 0.25 ? 0 : ri(1, 4))), total = sum(M.flat());
      if (total < 18 || total > 40) continue;
      const cnt = f => sum(pts.flatMap((a, i) => pts.map((b, j) => f(a, b) ? M[i][j] : 0)));
      let ask, f, wr = [];
      if (lv === 1) {
        const v = pick(pts.slice(1, -1)), mode = ri(0, 2);
        if (mode === 0) { ask = `1回目が${v}点だった人は何人ですか。`; f = a => a === v; wr = [cnt((a, b) => b === v), M[v - pts[0]][v - pts[0]]]; }
        else if (mode === 1) { ask = `2回目が${v}点以上だった人は何人ですか。`; f = (a, b) => b >= v; wr = [cnt((a, b) => b > v), cnt(a => a >= v)]; }
        else { ask = `2回とも${v}点以上だった人は何人ですか。`; f = (a, b) => a >= v && b >= v; wr = [cnt((a, b) => a >= v || b >= v), cnt((a, b) => a > v && b > v)]; }
      } else if (lv === 2) {
        if (Math.random() < 0.6) { const s = ri(pts[0] * 2 + 2, pts[n - 1] * 2 - 2); ask = `2回の点数の合計が${s}点の人は何人ですか。`; f = (a, b) => a + b === s; wr = [cnt((a, b) => a + b === s + 1), cnt((a, b) => a + b === s - 1), cnt((a, b) => a + b >= s)]; }
        else { ask = `1回目と2回目の点数が同じだった人は何人ですか。`; f = (a, b) => a === b; wr = [cnt((a, b) => a !== b), cnt((a, b) => Math.abs(a - b) <= 1)]; }
      } else {
        if (Math.random() < 0.5) { ask = `1回目より2回目のほうが点数が高かった人は何人ですか。`; f = (a, b) => b > a; wr = [cnt((a, b) => a > b), cnt((a, b) => b >= a)]; }
        else { const s = ri(4, 6); ask = `2回の点数の合計が${s}点以上の人は何人ですか。`; f = (a, b) => a + b >= s; wr = [cnt((a, b) => a + b > s), cnt((a, b) => a + b === s), cnt((a, b) => a >= s / 2 && b >= s / 2)]; }
      }
      const ans = cnt(f);
      if (ans < 2 || ans === total) continue;
      const tab = hit => `<table class="ctab"><tr><th class="corner">1回目＼2回目</th>${pts.map(p => `<th>${p}点</th>`).join("")}</tr>${pts.map((a, i) => `<tr><th>${a}点</th>${pts.map((b, j) => `<td class="${hit && f(a, b) ? "hit" : ""}">${M[i][j] || ""}</td>`).join("")}</tr>`).join("")}</table>`;
      return build(G, lv, `クラスの${total}人が、4点まんてんの小テストを2回受けました${pts[0] ? "(0点の人はいませんでした)" : ""}。表は、1回目(たて)と2回目(よこ)の点数ごとの人数です(空らんは0人)。${tab(false)}${ask}`, ans,
        [...wr, total - ans, ans + 1], "人",
        `条件に合うマス(色のついたマス)の人数をたす。${tab(true)}合わせて <b>${ans}人</b>。`);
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
    const G = "ぬり分け", SET = {
      1: [["stripe", 3, 3, false], ["stripe", 3, 3, true], ["stripe", 2, 4, false], ["stripe", 2, 3, false]],
      2: [["stripe", 4, 3, false], ["stripe", 5, 3, false], ["T", 0, 3, false], ["T", 0, 4, false], ["ta", 0, 3, false], ["stripe", 3, 4, false]],
      3: [["wheel", 0, 3, false], ["wheel", 0, 4, false], ["ta", 0, 3, true], ["stripe", 4, 3, true], ["stripe", 5, 3, true], ["ta", 0, 4, false]],
    };
    const [kind, nn, c, all] = pick(SET[lv]), L = NURI[kind](nn), ans = nuriCount(L, c, all), names = ["赤", "青", "黄", "緑"].slice(0, c).join("・");
    const tot = nuriCount(L, c, false), x = Array(L.n - 1).fill(c - 1), ring = (c - 1) * (c - 2) * ((c - 2) + (c - 3) ** 2);
    const how = kind === "stripe" ? (!all ? `アは${c}通り。そのあとは、どこも「左どなりとちがう色」なので${c - 1}通りずつ。${[c, ...x].join("×")}＝${ans}`
        : L.n === 3 ? `3つとも全部ちがう色になるので ${c}×${c - 1}×${c - 2}＝${ans}`
        : `となりがちがう色になるぬり方は ${[c, ...x].join("×")}＝${tot}通り。そのうち2色しか使っていないもの(1つおきに同じ色)が ${c}×${c - 1}＝${c * (c - 1)}通りあるので、${tot}−${c * (c - 1)}＝${ans}`)
      : kind === "T" ? `アは${c}通り。イ・ウ・エはどれもアとくっついているので、アの色は使えない。イは${c - 1}通り、ウはアともイともちがうので${c - 2}通り、エはアともウともちがうので${c - 2}通り。${c}×${c - 1}×${c - 2}×${c - 2}＝${ans}`
      : kind === "ta" ? (all ? `となりがちがう色になるぬり方は${tot}通り。そのうち2色しか使っていないもの(アとエが同じ色、イとウが同じ色)が ${c}×${c - 1}＝${c * (c - 1)}通りあるので、${tot}−${c * (c - 1)}＝${ans}`
        : `アは${c}通り、イは${c - 1}通り。ウ(アのとなり)は「イと同じ色」か「イとちがう色」かで分ける。イと同じ色(1通り)なら、エはイ(＝ウ)とちがえばよいので${c - 1}通り。イとちがう色(${c - 2}通り)なら、エはイともウともちがうので${c - 2}通り。${c}×${c - 1}×(1×${c - 1}＋${c - 2}×${c - 2})＝${ans}`)
      : `まん中のオは${c}通り。まわりの4つはオの色が使えないので、のこりの${c - 1}色でぬる。アは${c - 1}通り、イは${c - 2}通り。ウ(アのとなり)が「イと同じ色」か「イとちがう色」かで分けると、まわりは ${c - 1}×${c - 2}×(1×${c - 2}＋${c - 3}×${c - 3})＝${ring}通り。${c}×${ring}＝${ans}`;
    return build(G, lv, `図の${L.n}つの部分を、${names}の${c}色でぬり分けます。となり合う部分は、ちがう色にします${L.note || ""}。${all ? `<b>${c}色を全部</b>使います。` : "使わない色があってもかまいません。"}<br>ぬり方は全部で何通りありますか。`, ans,
      [c ** L.n, c * (c - 1) ** (L.n - 1), all ? tot : ans * 2, ans + 6, ans - 6, c * (c - 1) * (c - 2)], "通り",
      `ぬる順番を決めて、1か所ずつ「何色えらべるか」をかけ算する。${how}。全部で <b>${ans}通り</b>。`, L.svg);
  }

  /* ---------- 45 数さがし(もれなく書き出す) ---------- */
  function kazusagashi(lv) {
    const G = "数さがし", dg = v => String(v).split("").map(Number);
    for (;;) {
      let s, lo = 100, hi = 999, cond, txt;
      if (lv === 1) { s = ri(4, 14); lo = 10; hi = 99; cond = v => sum(dg(v)) === s; txt = `十の位の数と一の位の数をたすと${s}になる2けたの数`; }
      else if (lv === 2) {
        if (Math.random() < 0.5) { s = ri(4, 7); cond = v => !dg(v).includes(0) && sum(dg(v)) === s; txt = `0を使わない3けたの数のうち、3つの位の数をたすと${s}になる数`; }
        else { s = ri(6, 14); lo = 10; hi = 99; cond = v => sum(dg(v)) === s && dg(v)[0] < dg(v)[1]; txt = `十の位の数と一の位の数をたすと${s}になり、一の位の数のほうが大きい2けたの数`; }
      } else if (Math.random() < 0.5) { s = ri(8, 17); cond = v => { const [a, b, c] = dg(v); return a < b && b < c && a + b + c === s; }; txt = `百の位 ＜ 十の位 ＜ 一の位 になっていて、3つの位の数をたすと${s}になる3けたの数`; }
      else { s = ri(5, 8); cond = v => new Set(dg(v)).size === 3 && sum(dg(v)) === s; txt = `3つの位の数がすべてちがい、たすと${s}になる3けたの数`; }
      const list = []; for (let v = lo; v <= hi; v++) if (cond(v)) list.push(v);
      if (list.length < 3 || list.length > 24) continue;
      const ans = list.length;
      return build(G, lv, `${txt}は、全部で何こありますか。`, ans, [ans + 1, ans - 1, ans + 2, ans - 2, s], "こ",
        `小さい順に、もれなく書き出す: ${list.join("、")}。全部で <b>${ans}こ</b>。`);
    }
  }

  /* ---------- 46 図形の規則(●のならび方) ---------- */
  const DOTS = {
    L: { f: n => [...Array(n).keys()].map(i => [i, n - 1]).concat([...Array(n - 1).keys()].map(j => [0, j])), c: n => 2 * n - 1, step: 2, start: 1,
      how: (N, v) => `1番目は1こ。そのあと、たてとよこに1こずつ、2こずつふえる。${N}番目は 1＋2×${N - 1}＝${v}こ。` },
    plus: { f: n => { const c = n - 1, a = [[c, c]]; for (let k = 1; k < n; k++) a.push([c + k, c], [c - k, c], [c, c + k], [c, c - k]); return a; }, c: n => 4 * n - 3, step: 4, start: 1,
      how: (N, v) => `1番目は1こ。そのあと、上下左右に1こずつ、4こずつふえる。${N}番目は 1＋4×${N - 1}＝${v}こ。` },
    frame: { f: n => { const a = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) if (!i || !j || i === n || j === n) a.push([i, j]); return a; }, c: n => 4 * n, step: 4, start: 4,
      how: (N, v) => `□番目は、1辺に(□＋1)こならんだ正方形のまわり。かどを2回数えないように「(1辺の数−1)×4」で、${N}×4＝${v}こ。` },
    sq: { f: n => { const a = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) a.push([i, j]); return a; }, c: n => n * n,
      how: (N, v) => `□番目は、たて□こ・よこ□こ の正方形。${N}×${N}＝${v}こ。` },
    rect: { f: n => { const a = []; for (let i = 0; i <= n; i++) for (let j = 0; j < n; j++) a.push([i, j]); return a; }, c: n => n * (n + 1),
      how: (N, v) => `□番目は、たて□こ・よこ(□＋1)こ の長方形。${N}×${N + 1}＝${v}こ。` },
    tri: { f: n => { const a = []; for (let j = 0; j < n; j++) for (let i = 0; i <= j; i++) a.push([i, j]); return a; }, c: n => n * (n + 1) / 2,
      how: (N, v) => `□番目は、1だん目から1こずつふえる階だん。${Array.from({ length: N }, (_, i) => i + 1).join("＋")}＝${v}こ。` },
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
  function zukeiKisoku(lv) {
    const G = "図形の規則";
    if (lv === 3 && Math.random() < 0.6) {
      const key = pick(["sq", "rect", "tri"]), P = DOTS[key], N = ri(6, 10), v = P.c(N);
      return build(G, 3, `図のように、●をきまりにしたがってならべていきます。<br>●が全部で${v}こになるのは、何番目ですか。`, N,
        [N + 1, N - 1, Math.round(v / 2), Math.round(v / 4), N + 2], "番目",
        `何番目かをためして、${v}こになるところをさがす。${P.how(N, v)} だから <b>${N}番目</b>。`, figDotSeq(P.f, 3));
    }
    const key = lv === 1 ? pick(["L", "plus", "frame"]) : lv === 2 ? pick(["sq", "rect", "tri"]) : pick(["L", "plus", "frame"]);
    const P = DOTS[key], N = lv === 1 ? ri(6, 12) : lv === 2 ? ri(5, 9) : ri(20, 40), v = P.c(N);
    const wr = P.step ? [P.step * N, P.c(N - 1), P.c(N + 1), P.start + P.step * N, v + 1] : [P.c(N - 1), P.c(N + 1), N * 4, v + N, v - 1];
    return build(G, lv, `図のように、●をきまりにしたがってならべていきます。<br>${N}番目の図には、●が何こありますか。`, v, wr, "こ",
      `1番目・2番目・3番目の数を書くと ${P.c(1)}、${P.c(2)}、${P.c(3)}…。${P.how(N, v)}`, figDotSeq(P.f, lv === 1 ? 4 : 3));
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
  // ゲームのレベル: 1=かんたん・2=ふつう は easy.js のやさしい問題(図や絵つき)。3=むずかしい は、このファイルの★1の問題。
  // (このファイルの★2・★3の問題は、今は出していない。もっと上のレベルを作るときに使える)
  const EASY = {};   // easy.js が { ジャンル名: { levels: [1, 2], fn(level) } } を登録する
  const Q = {
    GENRES: Object.keys(GENRES),
    TIPS, WAZA, EASY,
    _t: { fold, VNETS, roadCount, nuriCount, NURI, DOTS, himoCuts },   // ブラウザでの検算用
    // easy.js で使う道具(図・選択肢)
    _h: { ri, pick, shuffle, fmt, sum, gcd, build, buildStr, numChoices, SV, iso, figBalls, figBal, figRoad, roadCount, chainHTML, gridHTML,
      NURI, nuriCount, DOTS, figDotSeq, svText, svRect, DIE, dieT, figMatch, figDots, figGrid, figCube, KANA5, fold, turnNet, figNet, figHimo, himoCuts },
    genresFor(level) { return level < 3 ? Object.keys(EASY).filter(g => EASY[g].levels.includes(level)) : Object.keys(GENRES); },
    // ジャンプ(★1)の問題が どの「型」かを見分ける。ホップ・ステップをこの型にそろえる(見分けられなければ null)
    kindOf(genre, q) {
      const K = EASY[genre] && EASY[genre].kinds; if (!K || !q) return null;
      const p = q.html.replace(/<rt>[\s\S]*?<\/rt>/g, "").replace(/<[^>]+>/g, "");
      for (const [re, k] of K) if (re.test(p)) return k;
      return null;
    },
    make(genre, level, kind) {
      const easy = level < 3, E = EASY[genre];
      if (easy && !(E && E.levels.includes(level))) throw new Error(`${genre} にはレベル${level}の問題がない`);
      const q = easy ? E.fn(level, kind || null) : GENRES[genre](1);
      q.level = level; q.tip = q.tip || TIPS[genre] || ""; q.waza = WAZA_OF[genre] || null;
      // まちがえたときのヒント(2だんかい)。問題に合わせたヒントがなければ、ワザとコツから作る
      if (!q.hints) q.hints = [q.waza ? `ワザ「${q.waza.name}」を使おう。${q.waza.desc}` : "問題文の数字に線を引いて、何を聞かれているかをたしかめよう。", q.tip || "式を1つずつ書いて、計算しなおしてみよう。"];
      let h = 5381; for (let i = 0; i < q.fig.length; i++) h = (h * 33 + q.fig.charCodeAt(i)) >>> 0;   // 図の形もふくめて「同じ問題」を見分ける
      q.key = genre + "|" + level + "|" + q.html.replace(/<[^>]+>/g, "") + "|" + h.toString(36) + "|" + q.choices[q.answer];
      // むずかしい漢字にふりがな(ruby.js)。選択肢は画面に出すときにつける
      const R = global.Ruby ? global.Ruby.apply : (s => s);
      q.html = R(q.html); q.explain = R(q.explain); q.hints = q.hints.map(R); q.tip = R(q.tip);
      return q;
    },
  };
  if (typeof module !== "undefined") module.exports = Q; else global.Q = Q;
})(typeof window !== "undefined" ? window : globalThis);
