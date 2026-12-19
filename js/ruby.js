// むずかしい漢字に、ふりがな(ルビ)をつける。
// 3年生までに習う漢字(1〜3年の教育漢字 440字)はそのまま。それ以外の漢字は、下の「ことば」ごとに読みをつける。
// ・Ruby.apply(html) … HTML の文字の部分だけにルビをつける(タグ・<svg>・すでにある <ruby> はさわらない。2回よんでも同じ)
// ・Ruby.watch(root) … 画面に出た文字を見はって、むずかしい漢字にルビをつける(ボタンや見出しもふくむ)
// ・Ruby.hard(text) … ルビがついていない、むずかしい漢字の一覧(テスト用)
(function (global) {
  "use strict";
  const EASY = new Set((
    // 1年
    "一右雨円王音下火花貝学気九休玉金空月犬見五口校左三山子四糸字耳七車手十出女小上森人水正生青夕石赤千川先早草足村大男竹中虫町天田土二日入年白八百文木本名目立力林六" +
    // 2年
    "引羽雲園遠何科夏家歌画回会海絵外角楽活間丸岩顔汽記帰弓牛魚京強教近兄形計元言原戸古午後語工公広交光考行高黄合谷国黒今才細作算止市矢姉思紙寺自時室社弱首秋週春書少場色食心新親図数西声星晴切雪船線前組走多太体台地池知茶昼長鳥朝直通弟店点電刀冬当東答頭同道読内南肉馬売買麦半番父風分聞米歩母方北毎妹万明鳴毛門夜野友用曜来里理話" +
    // 3年
    "悪安暗医委意育員院飲運泳駅央横屋温化荷界開階寒感漢館岸起期客究急級宮球去橋業曲局銀区苦具君係軽血決研県庫湖向幸港号根祭皿仕死使始指歯詩次事持式実写者主守取酒受州拾終習集住重宿所暑助昭消商章勝乗植申身神真深進世整昔全相送想息速族他打対待代第題炭短談着注柱丁帳調追定庭笛鉄転都度投豆島湯登等動童農波配倍箱畑発反坂板皮悲美鼻筆氷表秒病品負部服福物平返勉放味命面問役薬由油有遊予羊洋葉陽様落流旅両緑礼列練路和" +
    "々").split(""));
  const KANJI = /[㐀-鿿]/;
  const isHard = ch => KANJI.test(ch) && !EASY.has(ch);

  // 「漢字(よみ)送りがな」の形で書く。長いことばから先にあてはめる(「の位」→くらい、「1位」→い など)。
  const WORDS = `
    個(こ) 枚(まい) 残(のこ) 差(さ) 約束(やくそく) 約数(やくすう) 約(やく) 選手(せんしゅ) 選(えら) 必(かなら)ず 必要(ひつよう)
    最初(さいしょ) 最後(さいご) 最大(さいだい) 最小(さいしょう) 最終(さいしゅう) 最強(さいきょう) 最高(さいこう) 最(もっと)も 置(お) 底(そこ) 低(ひく)
    以上(いじょう) 以下(いか) 以外(いがい) 以内(いない) 順番(じゅんばん) 順位(じゅんい) 道順(みちじゅん) 順序(じゅんじょ) 順(じゅん)
    規則性(きそくせい) 規則(きそく) 辺(へん) 直径(ちょっけい) 半径(はんけい) 面積(めんせき) 体積(たいせき) 積(つ)
    展開図(てんかいず) 魔方陣(まほうじん) 方陣算(ほうじんざん) 方陣(ほうじん) 推理(すいり) 相関表(そうかんひょう) 関係(かんけい)
    情報(じょうほう) 和差算(わさざん) 過不足算(かぶそくざん) 過不足(かぶそく) 不足(ふそく) 年齢算(ねんれいざん) 年齢(ねんれい)
    逆算(ぎゃくさん) 逆(ぎゃく) 四則(しそく) 単位(たんい) の位(くらい) 位(くらい)ごと 位置(いち) 位(い)
    宝(たから) 好(す) 副(ふく) 入園料(にゅうえんりょう) 料金(りょうきん) 料(りょう) 友達(ともだち) 例(たと)えば 例(れい)
    求(もと) 解説(かいせつ) 解答(かいとう) 正解(せいかい) 解(と) 確(たし)か 比(くら)べ 変(か)わ 変(か)え 増(ふ) 減(へ) 余(あま)
    割合(わりあい) 割(わ) 並(なら) 階段(かいだん) 値段(ねだん) 段(だん) 側面(そくめん) 片側(かたがわ) 側(がわ) 両端(りょうはし) 端(はし)
    一周(いっしゅう) 円周(えんしゅう) 周期(しゅうき) 周(まわ)り 周(しゅう) 囲(かこ) 縦(たて) 硬貨(こうか) 金額(きんがく) 量(りょう)
    距離(きょり) 時刻(じこく) 試合(しあい) 試(ため) 得点(とくてん) 失点(しってん) 優勝(ゆうしょう) 結果(けっか) 競走(きょうそう)
    参加(さんか) 席(せき) 条件(じょうけん) 信(しん)じ 偶数(ぐうすう) 奇数(きすう) 種類(しゅるい) 樹形図(じゅけいず) 枝(えだ)
    班(はん) 碁石(ごいし) 底面(ていめん) 頂点(ちょうてん) 方眼(ほうがん) 完成(かんせい) 折(お) 穴(あな) 冊(さつ) 満点(まんてん)
    平均(へいきん) 到着(とうちゃく) 交換(こうかん) 果物(くだもの) 野菜(やさい) 針(はり) 祖父(そふ) 祖母(そぼ) 孫(まご) 旗(はた)
    間隔(かんかく) 車輪(しゃりん) 座(すわ) 仲間(なかま) 記録(きろく) 説明(せつめい) 方法(ほうほう) 違(ちが) 残念(ざんねん)
    連続(れんぞく) 勝利(しょうり) 延長(えんちょう) 準々決勝(じゅんじゅんけっしょう) 準決勝(じゅんけっしょう) 終了(しゅうりょう)
    能力(のうりょく) 攻撃(こうげき) 守備(しゅび) 総合(そうごう) 戦力(せんりょく) 戦(たたか) 設定(せってい) 効果(こうか)
    替(か) 監督(かんとく) 応援(おうえん) 挑戦(ちょうせん) 敗退(はいたい) 連勝(れんしょう) 絶好調(ぜっこうちょう) 絶不調(ぜっふちょう) 好調(こうちょう) 不調(ふちょう) 復習(ふくしゅう) 覚醒(かくせい) 覚(おぼ) 達成(たっせい)
    区別(くべつ) 別(べつ) 輪(わ) 描(か) 矢印(やじるし) 印(しるし) 捨(す) 共有(きょうゆう) 共(とも) 鏡(かがみ)
    激(げき) 確定(かくてい) 再(さい) 図鑑(ずかん) 突破(とっぱ) 観客(かんきゃく) 伝説(でんせつ) 実況(じっきょう) 予告(よこく) 制(せい) 大丈夫(だいじょうぶ) 正答率(せいとうりつ) 率(りつ) 熱(あつ) 虹(にじ) 回戦(かいせん)
    佐藤(さとう) 鈴木(すずき) 伊藤(いとう) 渡辺(わたなべ) 加藤(かとう) 吉田(よしだ) 松本(まつもと) 井上(いのうえ) 清水(しみず) 斎藤(さいとう)
    藤田(ふじた) 岡田(おかだ) 近藤(こんどう) 陽翔(はると) 蓮(れん) 湊斗(みなと) 湊(みなと) 悠真(ゆうま) 大和(やまと) 颯太(そうた) 颯(はやて)
    樹(いつき) 陸(りく) 大翔(ひろと) 結翔(ゆいと) 翔(しょう) 健太(けんた) 蒼(あおい) 律(りつ) 朝陽(あさひ) 悠人(ゆうと) 一輝(かずき)
    拓海(たくみ) 航(わたる) 奏太(そうた) 瑛太(えいた) 陽向(ひなた) 大雅(たいが)
    世田谷(せたがや) 桜新町(さくらしんまち) 経堂(きょうどう) 三軒茶屋(さんげんぢゃや) 成城(せいじょう) 二子玉川(ふたこたまがわ) 用賀(ようが)
    千歳烏山(ちとせからすやま) 下北沢(しもきたざわ) 駒沢(こまざわ) 等々力(とどろき) 府中(ふちゅう) 江戸川(えどがわ) 足立(あだち) 調布(ちょうふ)
    杉並(すぎなみ) 札幌(さっぽろ) 仙台(せんだい) 名古屋(なごや) 神戸(こうべ) 博多(はかた) 鹿児島(かごしま) 金沢(かなざわ) 沖縄(おきなわ)
    静岡(しずおか) 少年団(しょうねんだん) 新潟(にいがた) 高松(たかまつ)
  `.trim().split(/\s+/);
  const PAIR = /([㐀-鿿々]+)\(([぀-ヿー]+)\)/g;
  const MAP = new Map();
  WORDS.forEach(w => MAP.set(w.replace(PAIR, "$1"), w.replace(PAIR, "<ruby>$1<rt>$2</rt></ruby>")));
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const RE = new RegExp([...MAP.keys()].sort((a, b) => b.length - a.length).map(esc).join("|"), "g");
  const SKIP = /(<svg[\s\S]*?<\/svg>|<ruby[\s\S]*?<\/ruby>|<textarea[\s\S]*?<\/textarea>|<[^>]*>)/;

  // 「世田谷」「大和」のように、3年までの漢字でも読みがとくべつなことばにもつける
  const onText = s => KANJI.test(s) ? s.replace(RE, m => MAP.get(m)) : s;
  function apply(html) {
    if (!html || typeof html !== "string" || !KANJI.test(html)) return html;
    return html.split(SKIP).map((part, i) => i % 2 ? part : onText(part)).join("");
  }
  // ルビがついていない むずかしい漢字(テスト用)
  function hard(html) {
    const text = String(html || "").replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<ruby[\s\S]*?<\/ruby>/g, " ").replace(/<[^>]*>/g, " ");
    return [...text].filter(isHard);
  }

  /* ---------- 画面の文字を見はる ---------- */
  const NO = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "SELECT", "OPTION", "RUBY", "RT", "RP", "TITLE", "CANVAS", "svg", "SVG"]);
  const blocked = el => { for (let e = el; e && e.nodeType === 1; e = e.parentNode) { if (NO.has(e.nodeName) || e.namespaceURI === "http://www.w3.org/2000/svg") return true; } return false; };
  const escHTML = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  function fixText(t) {
    const s = t.nodeValue, p = t.parentNode;
    if (!s || !p || !KANJI.test(s) || blocked(p)) return;
    const html = onText(escHTML(s));
    if (html === escHTML(s)) return;
    const box = document.createElement("span"); box.innerHTML = html;
    const frag = document.createDocumentFragment(); while (box.firstChild) frag.appendChild(box.firstChild);
    p.replaceChild(frag, t);
  }
  function walk(n) {
    if (n.nodeType === 3) return fixText(n);
    if (n.nodeType !== 1 || NO.has(n.nodeName) || n.namespaceURI === "http://www.w3.org/2000/svg") return;
    [...n.childNodes].forEach(walk);
  }
  function watch(root) {
    root = root || document.body; walk(root);
    new MutationObserver(ms => ms.forEach(m => m.type === "characterData" ? fixText(m.target) : m.addedNodes.forEach(walk)))
      .observe(root, { childList: true, subtree: true, characterData: true });
  }

  global.Ruby = { apply, hard, watch, isHard };
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => watch());
    else watch();
  }
})(window);
