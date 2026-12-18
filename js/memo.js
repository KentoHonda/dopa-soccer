// けいさんノート: 指や Apple Pencil で計算を書ける手書きメモ。
// 書いた線は点の列でおぼえておき、画面の向きや大きさが変わったら描き直す(「もどす」もこれで実現)。
(function () {
  "use strict";
  const cv = document.getElementById("memo-cv");
  if (!cv) return;
  const paper = cv.parentElement, ctx = cv.getContext("2d");
  const COLOR = { pen: "#1d2b4f", red: "#e8402e" };
  let strokes = [], cur = null, tool = "pen", activeId = null, penSeen = false;

  function style(s) {
    ctx.globalCompositeOperation = s.tool === "eraser" ? "destination-out" : "source-over";
    ctx.strokeStyle = COLOR[s.tool] || "#000";
    ctx.lineWidth = s.tool === "eraser" ? 28 : 3.2;
    ctx.lineCap = "round"; ctx.lineJoin = "round";
  }
  function drawStroke(s) {
    ctx.save(); style(s); ctx.beginPath();
    s.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (s.pts.length === 1) ctx.lineTo(s.pts[0][0] + 0.1, s.pts[0][1] + 0.1);   // 点だけでも見えるように
    ctx.stroke(); ctx.restore();
  }
  function segment(s, a, b) { ctx.save(); style(s); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.restore(); }
  function redraw() { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.restore(); strokes.forEach(drawStroke); }
  function fit() {
    const r = paper.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    if (r.width < 2 || r.height < 2) return;   // 画面にないとき
    const w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    ctx.setTransform(d, 0, 0, d, 0, 0); redraw();
  }
  if (window.ResizeObserver) new ResizeObserver(fit).observe(paper);
  window.addEventListener("resize", fit);

  const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener("pointerdown", e => {
    if (e.pointerType === "pen") penSeen = true;
    if (penSeen && e.pointerType === "touch") return;   // ペンを使ったあとは、手のひらが当たっても線にしない
    if (activeId !== null) return;                       // 2本目の指は無視
    activeId = e.pointerId;
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* 古いブラウザ */ }
    cur = { tool, pts: [at(e)] }; strokes.push(cur); drawStroke(cur);
    e.preventDefault();
  });
  cv.addEventListener("pointermove", e => {
    if (e.pointerId !== activeId || !cur) return;
    const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of (list.length ? list : [e])) { const p = at(ev), last = cur.pts[cur.pts.length - 1]; cur.pts.push(p); segment(cur, last, p); }
    e.preventDefault();
  });
  const end = e => {
    if (e.pointerId !== activeId) return;
    if (cur && e.type === "pointerup") {   // はなした位置まで線をつなぐ
      const p = at(e), last = cur.pts[cur.pts.length - 1];
      if (Math.abs(p[0] - last[0]) + Math.abs(p[1] - last[1]) > 0.5) { cur.pts.push(p); segment(cur, last, p); }
    }
    activeId = null; cur = null;
  };
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end); cv.addEventListener("lostpointercapture", end);

  // 道具ボタン
  const toolBtns = document.querySelectorAll(".mt[data-tool]");
  toolBtns.forEach(b => b.addEventListener("click", () => { tool = b.dataset.tool; toolBtns.forEach(x => x.classList.toggle("on", x === b)); }));
  const undo = document.getElementById("memo-undo"), clearBtn = document.getElementById("memo-clear");
  if (undo) undo.addEventListener("click", () => { strokes.pop(); redraw(); });
  if (clearBtn) clearBtn.addEventListener("click", () => { strokes = []; redraw(); });

  window.Memo = {
    // 新しい問題のたびに白紙にして、道具も「えんぴつ」にもどす(けしゴムのままだと書けないので)
    clear() {
      strokes = []; cur = null; activeId = null; tool = "pen";
      toolBtns.forEach(x => x.classList.toggle("on", x.dataset.tool === "pen"));
      fit(); redraw();
    },
    count: () => strokes.length,   // 動作確認用
  };
})();
