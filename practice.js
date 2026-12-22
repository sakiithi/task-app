// 🦋 即興 と 🎯 本番練習（💃ダンス →「🩰 練習」）。dance.html が choreo.js のあとに読み込む
// ・即興  'dance:improv'  = { log:{ 'YYYY-MM-DD': 秒 }, words:{ カテゴリid:[ことば] }, pairs:[[A,B]], set:{ mode, count, sec, cats:[id], beep } }
//   見本のことば・対の組は保存しない（自分で変えたときだけ words / pairs を保存する）
// ・本番練習 'dance:perform' = { works:[{ id, title, date:'YYYY-MM-DD'|'', place, video, memo, created,
//       parts:[{ id, name, lv(0😵/1🙂/2😎), last:'YYYY-MM-DD' }], log:[{ id, date, min, memo }] }] }

/* ───────── 🦋 即興 ───────── */
const IM_KEY = 'dance:improv';
const IM_CATS = [
  { id: 'step', e: '👣', n: '歩く・ステップ', w: ['ウォーク', 'ジャズウォーク', 'シャッセ', 'パドブレ', 'ボックス', 'クロスウォーク', 'キャットステップ', 'ヒール＆トゥ'] },
  { id: 'leg', e: '🦵', n: '脚の動き', w: ['キック', 'バットマン', 'ロンデジャンブ', 'デヴェロッペ', 'パッセ', 'フレックス', 'かかとツイスト', 'ひざのアクセント'] },
  { id: 'turn', e: '🌀', n: 'ターン', w: ['ピルエット', 'シェネ', 'ピケターン', 'ペンシルターン', 'アティテュードターン', 'ジャズターン', 'インサイドターン', 'バッテンターン'] },
  { id: 'jump', e: '🐇', n: 'ジャンプ', w: ['グランジュテ', 'ソテ', 'シソンヌ', 'ストラドルジャンプ', 'タックジャンプ', 'キャブリオール', 'スプリットリープ'] },
  { id: 'iso', e: '🫧', n: '上半身・アイソレ', w: ['ボディロール', 'ヘッドアイソレ', 'チェストアイソレ', 'リブケージ', 'ショルダーロール', 'ウェーブ', 'コントラクション', '溺れる'] },
  { id: 'accent', e: '✨', n: 'ジャズっぽいアクセント', w: ['ジャズハンズ', 'ヒップアクセント', 'ショルダーシミー', 'スナップ', 'ストップ＆ゴー', 'キック＆ポーズ', 'ピタッと止める'] },
  { id: 'level', e: '🎚', n: '高さを変える', w: ['ルルヴェ', 'プリエ', 'レベルチェンジ', '低いまま移動', '高いところから落ちる', 'フロアへ降りる', '一気に立ち上がる'] },
  { id: 'floor', e: '🌙', n: 'フロア', w: ['ニースライド', 'バックロール', 'フロアスピン', 'シットスピン', '床ハイキック', 'ブリッジ', 'ローリング'] },
  { id: 'pose', e: '🦩', n: 'ポーズ・ライン', w: ['アラベスク', 'アティテュード', 'ジャズポーズ', '溺れるポーズ', 'ラインを伸ばす', 'フリーズ', 'シルエット'] },
  { id: 'arm', e: '💫', n: '腕', w: ['ポールドブラ', 'アームウェーブ', '色んな円', 'ジャズアーム', 'オポジション', '手首のアクセント', '腕で空間を切る'] },
  { id: 'spot', e: '📍', n: 'その場ステップ', w: ['ステップタッチ', 'ボールチェンジ', 'キックボールチェンジ', 'ヒール＆トゥ', 'クロスステップ', 'バウンス', 'ツーステップ', 'その場ジャンプ', 'サイドタッチ', 'ニーアップ', 'ポニー', '小さめグレープバイン'] },
  { id: 'funk', e: '🔥', n: 'ジャズファンク', w: ['ヒットで止める', '腰を落としてグルーヴ', '鋭い首のアイソレ', 'ポーズでキメ', '肩でリズム', 'ウェーブからヒット', '手首のスナップ', '胸のポップ', 'ダウンのノリ', 'アップのノリ', 'ボディロールからキメ', '指さしでキメ', 'ヒールで踏む', 'シャープに腕を切る'] },
  { id: 'face', e: '😊', n: '表情・キャラ', w: ['とびきり笑顔', 'ノリノリ', '余裕のかっこよさ', '客席を見渡す', 'ウインク', 'ドヤ顔', 'びっくり顔', '目線で誘う', 'いたずらっぽく', '王様の気分', '子どものように無邪気に', 'クールに無表情', '歌詞の主人公になる', '照れる'] },
  { id: 'mature', e: '🌹', n: '大人っぽさ', w: ['髪をかき上げる', '肩ごしに目線', '腕を体に沿わせる', 'ゆっくりヒップ', '鎖骨をなぞる', '首すじに手', 'ゆっくり振り向く', '指先で誘う', '腰で8の字', 'スローモーション', 'あごを引いて見下ろす', '背中で見せる'] },
  { id: 'hype', e: '🙌', n: '盛り上げ・絡み', w: ['手を振る', '拍手', '隣と目を合わせる', '隣とハイタッチ', '指さしで応援', '両手を上げて盛り上げる', '手まねき', '投げキッス', 'ガッツポーズ', 'ジャンプで喜ぶ', 'カメラに向かってピース', '一緒に口ずさむ'] },
];
// あとから足したカテゴリ（前に保存した設定のときは「知らないカテゴリ」として自動でオンにする）
const IM_OLD = ['step', 'leg', 'turn', 'jump', 'iso', 'accent', 'level', 'floor', 'pose', 'arm'];
const IM_PAIRS = [['シングル', 'トリプル'], ['出す', '引く'], ['止める', '止まる'], ['禁止', '許可'], ['王', '奴隷'], ['待つ', '動き出す'], ['刻む', '刻まない'],
  ['動', '静'], ['ルーズ', 'タイト'], ['極端', '中道'], ['歴史', '未来'], ['維持', '反転'], ['アームス', '身体']];
const IM_MODES = [['cards', '🃏 カード'], ['auf', '🌗 アウフヘーベン'], ['flow', '🌊 流れる'], ['rain', '☔ 雨']];
const imLoad = () => load(IM_KEY, {}) || {};
const imSave = d => store(IM_KEY, d);
function imSet() {
  const saved = imLoad().set || {}, s = Object.assign({ mode: 'cards', count: 2, sec: 8, unit: 'sec', x8: 2, bpm: 120, cats: IM_CATS.map(c => c.id), beep: true }, saved);
  if (saved.cats) { const seen = saved.seen || IM_OLD; s.cats = s.cats.concat(IM_CATS.map(c => c.id).filter(id => !seen.includes(id) && !s.cats.includes(id))); }
  return s;
}
const imWords = id => { const w = (imLoad().words || {})[id]; return Array.isArray(w) ? w : IM_CATS.find(c => c.id === id).w; };
const imPairs = () => Array.isArray(imLoad().pairs) ? imLoad().pairs : IM_PAIRS;
function imPutSet(patch) { const d = imLoad(); d.set = Object.assign(imSet(), patch, { seen: IM_CATS.map(c => c.id) }); imSave(d); }
const im = { on: false, t0: 0, next: 0, raf: 0, spawnAt: 0, lock: null, seg: 0, beat: -1, taps: [] };
// 切りかえの長さ（ミリ秒）。カードとアウフヘーベンは「×8」も選べる（BPMから計算）
const imX8 = s => s.unit === 'x8' && (s.mode === 'cards' || s.mode === 'auf');
const imBeatMs = s => 60000 / Math.min(220, Math.max(50, +s.bpm || 120));
const imPeriod = s => imX8(s) ? imBeatMs(s) * 8 * s.x8 : s.sec * 1000;
const imFmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function imRender() {
  const s = imSet(), d = imLoad(), log = d.log || {}, td = log[today()] || 0;
  const total = Object.values(log).reduce((a, b) => a + b, 0), days = Object.keys(log).length;
  $('#pImprov').innerHTML = `<section class="card mini">
    <h3>🦋 即興 <small class="muted" style="font-size:12px">今日 ${Math.round(td / 60)}分 ・ これまで ${days}日 ${Math.round(total / 60)}分</small></h3>
    <div class="imchips">${IM_MODES.map(([k, l]) => `<button class="${s.mode === k ? 'on' : ''}" data-imode="${k}">${l}</button>`).join('')}</div>
    <div class="imrow">${s.mode === 'cards' ? `<span>枚数</span>${[1, 2, 3, 4].map(n => `<button class="${s.count === n ? 'on' : ''}" data-icount="${n}">${n}</button>`).join('')}` : ''}
      <button class="${s.beep ? 'on' : ''}" data-ibeep="1">🔔</button></div>
    <div class="imrow">${s.mode === 'cards' || s.mode === 'auf' ? `<span>切りかえ</span><button class="${imX8(s) ? '' : 'on'}" data-iunit="sec">⏱ 秒</button><button class="${imX8(s) ? 'on' : ''}" data-iunit="x8">🎵 ×8</button>` : '<span>はやさ</span>'}</div>
    <div class="imrow">${imX8(s)
      ? `${[1, 2, 4].map(n => `<button class="${s.x8 === n ? 'on' : ''}" data-ix8="${n}">${n}×8</button>`).join('')}<span>BPM</span><input class="tin imbpm" id="imBpm" type="number" inputmode="numeric" min="50" max="220" value="${Math.round(s.bpm)}"><button data-itap="1">👆 タップで測る</button><small class="muted" id="imTapInfo"></small>`
      : [5, 8, 10, 15, 20, 30, 45, 60].map(n => `<button class="${s.sec === n ? 'on' : ''}" data-isec="${n}">${n}秒</button>`).join('')}</div>
    ${imX8(s) ? '<p class="muted" style="font-size:12px;margin:6px 0 0">曲の1カウント目で ▶︎ を押してね。切りかわる前の 5・6・7・8 で合図の音</p>' : ''}
    ${s.mode !== 'auf' ? `<div class="imcats">${IM_CATS.map(c => `<button class="${s.cats.includes(c.id) ? 'on' : ''}" data-icat="${c.id}">${c.e} ${c.n}</button>`).join('')}</div>` : ''}
  </section>
  <div class="imstage m-${s.mode}" id="imStage"><div class="imidle">${s.mode === 'auf' ? '🌗 対になることばを行ったり来たり' : '🦋 ことばに合わせて、自由に踊ろう'}<br><small>曲は Apple Music などで流してね</small></div></div>
  <div class="imcount" id="imCount"></div>
  <div class="imbar"><span id="imTime">${im.on ? imFmt((performance.now() - im.t0) / 1000) : '0:00'}</span><button class="play" data-ich="go">${im.on ? '⏸ ストップ' : '▶︎ はじめる'}</button><button class="pill" data-ich="edit">✏️ ことば</button></div>`;
  if (im.on) imShow();
}
let imAC = null;
function imBeep(f = 990, v = .2) {
  if (!imSet().beep) return;
  try {
    imAC = imAC || new (window.AudioContext || window.webkitAudioContext)();
    const o = imAC.createOscillator(), g = imAC.createGain(); o.frequency.value = f; g.gain.value = .0001;
    o.connect(g); g.connect(imAC.destination); const t = imAC.currentTime;
    g.gain.exponentialRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .15); o.start(t); o.stop(t + .16);
  } catch (e) {}
}
function imPool() {
  const s = imSet(), out = [];
  IM_CATS.filter(c => s.cats.includes(c.id)).forEach(c => imWords(c.id).forEach(w => out.push({ w, c })));
  return out.length ? out : IM_CATS.flatMap(c => imWords(c.id).map(w => ({ w, c })));
}
const imPick = (arr, n) => { const a = arr.slice(), o = []; while (a.length && o.length < n) o.push(a.splice(Math.floor(Math.random() * a.length), 1)[0]); return o; };
let imLast = '';
function imShow() {
  const s = imSet(), st = $('#imStage'); if (!st) return;
  if (s.mode === 'cards') {
    let pick, guard = 0;
    do { pick = imPick(imPool(), s.count); guard++; } while (pick.map(x => x.w).join() === imLast && guard < 5);
    imLast = pick.map(x => x.w).join();
    st.innerHTML = `<div class="imcards n${pick.length}">${pick.map(x => `<div class="imcard"><small>${x.c.e} ${esc(x.c.n)}</small><b>${esc(x.w)}</b></div>`).join('')}</div><div class="improg"><i id="imProg"></i></div>`;
  } else if (s.mode === 'auf') {
    const [a, b] = imPick(imPairs(), 1)[0];
    st.innerHTML = `<div class="imauf"><div class="a">${esc(a)}</div><div class="x">⇅</div><div class="b">${esc(b)}</div></div><div class="improg"><i id="imProg"></i></div>`;
  } else if (!st.querySelector('.imfly')) st.innerHTML = '<div class="imfly"></div>';
}
function imSpawn() {
  const s = imSet(), box = document.querySelector('#imStage .imfly'); if (!box) return;
  const [x] = imPick(imPool(), 1), el = document.createElement('div');
  el.className = 'imword ' + s.mode;
  el.innerHTML = `<small>${x.c.e}</small>${esc(x.w)}`;
  const dur = Math.max(3, s.sec * .7);
  if (s.mode === 'flow') el.style.top = (8 + Math.floor(Math.random() * 4) * 22) + '%';
  else el.style.left = (5 + Math.random() * 60) + '%';
  el.style.animationDuration = dur + 's';
  box.appendChild(el);
  setTimeout(() => el.remove(), dur * 1000 + 200);
}
function imTick() {
  if (!im.on) return;
  if (view !== 'practice' || chMode !== 'improv') { imStop(); return; }
  const now = performance.now(), s = imSet();
  const tEl = $('#imTime'); if (tEl) tEl.textContent = imFmt((now - im.t0) / 1000);
  if (s.mode === 'cards' || s.mode === 'auf') {
    const per = imPeriod(s);
    if (now >= im.next) { im.seg = im.next && now - im.next < 200 ? im.next : now; im.next = im.seg + per; im.beat = -1; imShow(); imBeep(); }
    const p = $('#imProg'); if (p) p.style.width = Math.max(0, (im.next - now) / per * 100) + '%';
    const ce = $('#imCount');
    if (imX8(s)) {
      const bm = imBeatMs(s), b = Math.floor((now - im.seg) / bm), tot = s.x8 * 8;
      if (b !== im.beat && b < tot) { im.beat = b; if (b >= tot - 4) imBeep(660, .12); }
      if (ce) ce.textContent = `${(b % 8) + 1} / 8${s.x8 > 1 ? `　・　${Math.floor(b / 8) + 1}つめの8（${s.x8}×8）` : ''}`;
    } else if (ce) ce.textContent = '';
  } else if (now >= im.spawnAt) { im.spawnAt = now + Math.max(1200, s.sec * 1000 / 3); imSpawn(); }
  im.raf = requestAnimationFrame(imTick);
}
async function imStart() {
  im.on = true; im.t0 = performance.now(); im.next = 0; im.spawnAt = 0;
  try { imAC = imAC || new (window.AudioContext || window.webkitAudioContext)(); imAC.resume(); } catch (e) {}
  try { if (navigator.wakeLock) im.lock = await navigator.wakeLock.request('screen'); } catch (e) {}
  imRender(); imTick();
}
function imStop() {
  if (!im.on) return;
  im.on = false; cancelAnimationFrame(im.raf);
  try { im.lock && im.lock.release(); } catch (e) {} im.lock = null;
  const sec = Math.round((performance.now() - im.t0) / 1000);
  if (sec >= 20) { const d = imLoad(); d.log = d.log || {}; d.log[today()] = (d.log[today()] || 0) + sec; imSave(d); toast(`🦋 ${imFmt(sec)} 踊ったよ！`); }
  if (view === 'practice' && chMode === 'improv') imRender();
}
function imEditSheet() {
  const pairs = imPairs();
  chSheet(`<h3>✏️ 即興のことば</h3><p class="muted" style="font-size:12px">✕で消す・下の欄から足す（「、」で区切るといっぺんに）。オリジナルの動きも入れてね</p>
    ${IM_CATS.map(c => `<div class="lbl">${c.e} ${c.n}</div><div class="imedit">${imWords(c.id).map((w, i) => `<span>${esc(w)}<button data-iwdel="${c.id}" data-i="${i}" aria-label="消す">✕</button></span>`).join('')}</div>
      <div class="imadd"><input class="tin" data-iwnew="${c.id}" placeholder="＋ 足す"><button class="pill" data-iwadd="${c.id}">＋</button></div>`).join('')}
    <div class="lbl">🌗 アウフヘーベン（対になることば）</div><div class="imedit">${pairs.map((p, i) => `<span>${esc(p[0])} ⇄ ${esc(p[1])}<button data-ipdel="${i}" aria-label="消す">✕</button></span>`).join('')}</div>
    <div class="imadd"><input class="tin" id="ipNew" placeholder="例：重い と 軽い"><button class="pill" data-ipadd="1">＋</button></div>
    <button class="big" data-ch="close" style="margin-top:14px">とじる</button>`);
}

/* ───────── 🎯 本番練習 ───────── */
const PF_KEY = 'dance:perform';
const PF_LV = [['😵', 'まだ'], ['🙂', 'だいたい'], ['😎', '完ぺき']];
const pfLoad = () => Object.assign({ works: [] }, load(PF_KEY, {}));
const pfSave = d => store(PF_KEY, d);
let pfCur = null, pfShowPast = false;
const pfDays = w => w.date ? Math.round((parseKey(w.date) - parseKey(today())) / 864e5) : null;
const pfMastery = w => w.parts.length ? w.parts.reduce((a, p) => a + p.lv, 0) / (w.parts.length * 2) : 0;
const pfLastDays = w => { const l = (w.log || []).map(x => x.date).sort().pop(); return l ? Math.round((parseKey(today()) - parseKey(l)) / 864e5) : null; };
function pfCount(w) {
  const n = pfDays(w);
  return n === null ? '日にち未定' : n > 0 ? `本番まで あと${n}日` : n === 0 ? '🎉 今日が本番！' : '本番おわり';
}
function pfRender() {
  const d = pfLoad(), w = d.works.find(x => x.id === pfCur);
  if (w) return pfDetail(d, w);
  pfCur = null;
  const up = d.works.filter(x => pfDays(x) === null || pfDays(x) >= 0).sort((a, b) => (a.date || '9') < (b.date || '9') ? -1 : 1);
  const past = d.works.filter(x => pfDays(x) !== null && pfDays(x) < 0).sort((a, b) => a.date < b.date ? 1 : -1);
  const card = x => { const m = pfMastery(x), ld = pfLastDays(x), n = pfDays(x);
    return `<button class="chwork" data-pfopen="${x.id}"><b>${esc(x.title)}</b><small>${x.date ? shortDate(x.date) + ' ・ ' : ''}${x.place ? esc(x.place) + ' ・ ' : ''}<span class="${n !== null && n <= 7 && n >= 0 ? 'pfhot' : ''}">${pfCount(x)}</span></small>
      <div class="chbar"><i style="width:${Math.round(m * 100)}%"></i></div><small>覚えた度 ${Math.round(m * 100)}% ・ ${ld === null ? 'まだ練習してない' : ld === 0 ? '今日練習した✨' : `最後の練習 ${ld}日前`}</small></button>`; };
  $('#pPerform').innerHTML = `<section class="card mini"><h3>🎯 本番練習 <button class="link" data-pf="new">＋ 登録</button></h3>
    ${up.length ? up.map(card).join('') : '<p class="muted">仕事や作品で覚えなきゃいけない振りを登録すると、本番までのカウントダウンと、覚えた度・練習の記録がつけられるよ</p>'}
    ${past.length ? `<button class="pmore" data-pf="past">${pfShowPast ? '▲ とじる' : `▼ これまでの本番（${past.length}）`}</button>${pfShowPast ? past.map(card).join('') : ''}` : ''}</section>`;
}
// ⏱ 練習タイマー：作品ごとの練習メニュー w.plan（なければ見本。見本は開いただけでは保存しない）と、日ごとのテーマ w.themes
const PF_PLAN = [
  ['ウォームアップ＋首ストレッチ', 10, '首は回さず、ゆっくり左右と前後だけ。肩回しと足首で体を温める'],
  ['曲を流してマーキング', 5, '曲の流れを確認。サビとキメの位置を体で覚える'],
  ['決め部分の反復', 15, 'サビ → 音のキメ → 始まりと終わりのポーズ を5分ずつ'],
  ['カードで即興', 15, '🦋 即興の画面で、カードのことばに合わせて踊る'],
  ['移動しながら踊る＋リアクション', 10, '歩きながらグルーヴ。横向き・後ろ向きでも笑顔'],
  ['通しを1回撮る', 10, '撮って見返して、直すのは1か所だけ'],
  ['クールダウン', 5, '首と腰をやさしく伸ばして、気づきをメモ']
].map(([name, min, tip], i) => ({ id: 'pfp' + i, name, min, tip }));
const pfPlan = w => Array.isArray(w.plan) && w.plan.length ? w.plan : PF_PLAN;
const pfTheme = w => (w.themes || {})[today()] || '';
const pt = { wid: null, on: false, i: 0, left: 0, end: 0, used: 0, t: 0, lock: null };
let ptAC = null;
function ptBeep(n) {
  try {
    ptAC = ptAC || new (window.AudioContext || window.webkitAudioContext)();
    for (let k = 0; k < n; k++) {
      const o = ptAC.createOscillator(), g = ptAC.createGain(), t = ptAC.currentTime + k * .25; o.frequency.value = 880; g.gain.value = .0001;
      o.connect(g); g.connect(ptAC.destination); g.gain.exponentialRampToValueAtTime(.25, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .2); o.start(t); o.stop(t + .21);
    }
  } catch (e) {}
  try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {}
}
function ptReset(w, i = 0) { const pl = pfPlan(w); pt.wid = w.id; pt.i = Math.max(0, Math.min(pl.length - 1, i)); pt.left = pl[pt.i].min * 60; pt.end = 0; }
function ptWork() { return pfLoad().works.find(x => x.id === pt.wid); }
function ptDraw() {
  const w = ptWork(), box = $('#ptBox'); if (!w || !box || pfCur !== pt.wid) return;
  const pl = pfPlan(w), st = pl[pt.i] || pl[0], total = st.min * 60, left = Math.max(0, Math.ceil(pt.left));
  box.innerHTML = `<div class="ptn">ステップ ${pt.i + 1} / ${pl.length}${pt.used >= 60 ? ` ・ ここまで ${Math.floor(pt.used / 60)}分` : ''}</div>
    <div class="ptt">${esc(st.name)}</div>
    <div class="ptc">${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</div>
    ${st.tip ? `<div class="pttip">${esc(st.tip)}</div>` : ''}
    ${/即興/.test(st.name) ? '<button class="pill" data-pt="improv" style="margin-top:6px">🦋 即興の画面へ</button>' : ''}
    <div class="chbar" style="margin:10px 0"><i style="width:${Math.round((1 - left / total) * 100)}%"></i></div>
    <div class="ptctl"><button class="pill" data-pt="prev" aria-label="前のステップ">◀</button><button class="play" data-pt="go">${pt.on ? '⏸ 一時停止' : pt.used ? '▶︎ 再開' : '▶︎ スタート'}</button><button class="pill" data-pt="next" aria-label="次のステップ">▶</button></div>
    ${pt.used ? '<button class="link" data-pt="end" style="margin-top:8px">■ 今日の練習をおわる（時間をきろく）</button>' : ''}
    <div class="ptlist">${pl.map((x, k) => `<button class="${k === pt.i ? 'now' : k < pt.i ? 'done' : ''}" data-ptgo="${k}"><span>${k + 1}. ${esc(x.name)}</span><small>${x.min}分</small></button>`).join('')}</div>`;
}
function ptTick() {
  if (!pt.on) return;
  const now = Date.now(); pt.used += (now - pt.t) / 1000; pt.t = now; pt.left = (pt.end - now) / 1000;
  if (pt.left <= 0) {
    const w = ptWork(); if (!w) { ptPause(); return; }
    const pl = pfPlan(w);
    if (pt.i < pl.length - 1) { ptBeep(2); pt.i++; pt.left = pl[pt.i].min * 60; pt.end = now + pt.left * 1000; toast(`⏱ 次は「${pl[pt.i].name}」`); }
    else { ptBeep(3); ptFinish(true); return; }
  }
  ptDraw();
}
async function ptStart() {
  try { ptAC = ptAC || new (window.AudioContext || window.webkitAudioContext)(); ptAC.resume(); } catch (e) {}
  try { if (navigator.wakeLock && !pt.lock) pt.lock = await navigator.wakeLock.request('screen'); } catch (e) {}
  pt.on = true; pt.t = Date.now(); pt.end = pt.t + pt.left * 1000; clearInterval(pt.tk); pt.tk = setInterval(ptTick, 500); ptDraw();
}
function ptPause() { if (pt.on) { ptTick(); pt.on = false; } clearInterval(pt.tk); try { pt.lock && pt.lock.release(); } catch (e) {} pt.lock = null; ptDraw(); }
function ptFinish(all) {
  ptPause();
  const min = Math.round(pt.used / 60), d = pfLoad(), w = d.works.find(x => x.id === pt.wid);
  if (w && min >= 1) { w.log = w.log || []; w.log.push({ id: uid(), date: today(), min, memo: all ? '⏱ タイマーで全部やった✨' : '⏱ タイマー' }); pfSave(d); confetti(); toast(`🎯 ${min}分 練習したよ！`); }
  pt.used = 0; if (w) ptReset(w); pfRender();
}
function pfPlanSheet(w) {
  const pl = pfPlan(w);
  chSheet(`<h3>⏱ 練習メニュー</h3><p class="muted" style="font-size:12px">名前・分・ヒントを書きかえ。↑↓で並べかえ、✕で消す</p>
    ${pl.map((x, i) => `<div class="ptedit"><div class="imadd"><input class="tin" data-ptn="${i}" value="${esc(x.name)}"><input class="tin" type="number" min="1" max="120" inputmode="numeric" data-ptm="${i}" value="${x.min}" style="flex:none;width:64px"><span style="align-self:center">分</span></div>
      <div class="imadd"><input class="tin" data-ptp="${i}" value="${esc(x.tip || '')}" placeholder="ヒント（なくてもOK）"><button class="pill" data-ptmv="${i}" data-d="-1" aria-label="上へ">↑</button><button class="pill" data-ptmv="${i}" data-d="1" aria-label="下へ">↓</button><button class="pill" data-ptdel="${i}" aria-label="消す">✕</button></div></div>`).join('')}
    <div class="rowbtns" style="margin-top:10px"><button class="pill" data-pf="ptadd">＋ ステップを足す</button><button class="pill" data-pf="ptreset">見本にもどす</button></div>
    <div class="lbl">📅 日ごとのテーマ（1行に「12/23 テーマ」）</div>
    <textarea class="tin w" rows="5" id="ptThemes" placeholder="12/23 曲の構成を覚える">${esc(Object.keys(w.themes || {}).sort().map(k => `${+k.slice(5, 7)}/${+k.slice(8)} ${w.themes[k]}`).join('\n'))}</textarea>
    <button class="big" data-ch="close" style="margin-top:14px">とじる</button>`);
}
function pfPlanEdit(fn) {
  const d = pfLoad(), w = d.works.find(x => x.id === pfCur); if (!w) return null;
  if (!Array.isArray(w.plan) || !w.plan.length) w.plan = PF_PLAN.map(x => Object.assign({}, x, { id: uid() }));
  fn(w); pfSave(d); return w;
}
function pfMenu(w) {
  // 今日の練習：覚えた度が低い → しばらくやってない順に3つ
  return w.parts.slice().sort((a, b) => (a.lv - b.lv) || ((a.last || '') < (b.last || '') ? -1 : 1)).filter(p => p.lv < 2).slice(0, 3);
}
function pfDetail(d, w) {
  const n = pfDays(w), m = pfMastery(w), menu = pfMenu(w), log = (w.log || []).slice().sort((a, b) => a.date < b.date ? 1 : -1);
  const total = log.reduce((a, x) => a + (x.min || 0), 0), pdays = new Set(log.map(x => x.date)).size;
  $('#pPerform').innerHTML = `<div class="chtop"><button class="pill" data-pf="back">← 一覧</button><div class="chtitle"><b>${esc(w.title)}</b><small>${w.date ? shortDate(w.date) : '日にち未定'}${w.place ? ' ・ ' + esc(w.place) : ''}</small></div><button class="pill" data-pf="edit">✏️</button></div>
  <section class="card pfcount"><div class="big">${n === null ? '📅' : n > 0 ? n : n === 0 ? '🎉' : '✨'}</div><div>${n === null ? '本番の日を入れてね' : n > 0 ? '本番まで あと' + n + '日' : n === 0 ? '今日が本番！がんばって！' : 'おつかれさま！'}</div>
    <div class="chbar big" style="margin-top:10px"><i style="width:${Math.round(m * 100)}%"></i></div><small>覚えた度 ${Math.round(m * 100)}% ・ 練習 ${pdays}日 ${total}分</small></section>
  ${w.video || w.memo ? `<section class="card mini">${w.video ? `<div class="lbl" style="margin-top:0">🎥 振りの動画</div><div style="font-size:14px;word-break:break-all">${/^https?:/.test(w.video) ? `<a href="${esc(w.video)}" target="_blank" rel="noopener">${esc(w.video)}</a>` : esc(w.video)}</div>` : ''}${w.memo ? `<div class="lbl">📝 メモ</div><div style="font-size:14px;white-space:pre-wrap">${esc(w.memo)}</div>` : ''}</section>` : ''}
  <section class="card mini pt"><h3>⏱ 練習タイマー <button class="link" data-pf="plan">✏️ メニュー</button></h3>
    ${pfTheme(w) ? `<div class="pttheme">📅 今日のテーマ：${esc(pfTheme(w))}</div>` : ''}
    <div id="ptBox"></div></section>
  <section class="card mini"><h3>🧩 パートと覚えた度 <button class="link" data-pf="parts">✏️ パート</button></h3>
    ${w.parts.length ? w.parts.map(p => `<button class="pfpart l${p.lv}" data-pflv="${p.id}"><span class="e">${PF_LV[p.lv][0]}</span><span class="t">${esc(p.name)}<small>${PF_LV[p.lv][1]}${p.last ? ' ・ ' + (p.last === today() ? '今日やった' : shortDate(p.last)) : ''}</small></span></button>`).join('')
      : '<p class="muted">「✏️ パート」から、イントロ・Aメロ・サビ…みたいに分けて入れてね</p>'}
    ${w.parts.length ? '<p class="muted" style="font-size:12px;margin-top:6px">タップで 😵まだ → 🙂だいたい → 😎完ぺき</p>' : ''}</section>
  <section class="card mini"><h3>📌 今日の練習メニュー</h3>
    ${menu.length ? menu.map(p => `<div class="pfmenu">${PF_LV[p.lv][0]} <b>${esc(p.name)}</b> を3回</div>`).join('') : w.parts.length ? '<p class="muted">ぜんぶ😎！通しで仕上げよう✨</p>' : '<p class="muted">パートを入れると、苦手なところから出すよ</p>'}
    <div class="lbl">練習した時間</div><div class="chseg">${[10, 20, 30, 60].map(x => `<button data-pfmin="${x}">${x}分</button>`).join('')}</div>
    <input class="tin w" id="pfMemo" placeholder="ひとこと（例：サビの向きを直した）" style="margin-top:8px">
  </section>
  ${log.length ? `<section class="card mini"><h3>📖 練習のきろく</h3>${log.slice(0, 12).map(x => `<div class="pflog"><b>${shortDate(x.date)}</b><span>${x.min}分</span><small>${esc(x.memo || '')}</small><button data-pflogdel="${x.id}" aria-label="消す">✕</button></div>`).join('')}</section>` : ''}`;
  if (pt.wid === w.id && !pt.on && !pt.used) ptReset(w, pt.i);
  if (pt.wid !== w.id) { if (pt.on || pt.used) { $('#ptBox').innerHTML = '<p class="muted">ほかの本番のタイマーが動いているよ</p>'; return; } ptReset(w); }
  ptDraw();
}
function pfSheet(w) {
  chSheet(`<h3>${w ? '✏️ 本番の設定' : '🎯 本番を登録'}</h3>
    <span class="lbl">作品・仕事の名前</span><input class="tin w" id="pfTitle" value="${esc(w ? w.title : '')}" placeholder="例：〇〇公演 ナンバー3">
    <div class="grid2f"><div><span class="lbl">本番の日</span><input class="tin w" type="date" id="pfDate" value="${w ? w.date || '' : ''}"></div>
      <div><span class="lbl">場所</span><input class="tin w" id="pfPlace" value="${esc(w ? w.place || '' : '')}" placeholder="例：〇〇ホール"></div></div>
    <span class="lbl">振りの動画（どこにあるか・リンク）</span><input class="tin w" id="pfVideo" value="${esc(w ? w.video || '' : '')}" placeholder="例：写真アプリ「〇〇」アルバム / URL">
    ${w ? '' : `<span class="lbl">パート（「、」で区切る）</span><input class="tin w" id="pfParts" placeholder="例：イントロ、Aメロ、Bメロ、サビ、間奏、ラスト">`}
    <span class="lbl">メモ</span><textarea class="tin w" rows="2" id="pfMemoAll" placeholder="例：衣装チェンジあり・立ち位置は下手">${esc(w ? w.memo || '' : '')}</textarea>
    <button class="big" data-pf="save" style="margin-top:14px">${w ? '保存' : '登録する'}</button>
    ${w ? '<button class="danger" data-pf="del">この本番を削除</button>' : ''}`);
}
function pfPartsSheet(w) {
  chSheet(`<h3>🧩 パート</h3><p class="muted" style="font-size:12px">名前を書きかえ・✕で消す・下から足す（「、」区切りでまとめて）</p>
    ${w.parts.map((p, i) => `<div class="imadd"><input class="tin" data-pfpn="${i}" value="${esc(p.name)}"><button class="pill" data-pfpdel="${i}">✕</button></div>`).join('')}
    <div class="imadd"><input class="tin" id="pfPnew" placeholder="＋ 足す"><button class="pill" data-pf="padd">＋</button></div>
    <div class="rowbtns" style="margin-top:8px"><button class="pill" data-pf="preset">イントロ〜ラストを入れる</button></div>
    <button class="big" data-ch="close" style="margin-top:14px">とじる</button>`);
}

/* ───────── 操作 ───────── */
document.getElementById('pImprov').addEventListener('click', e => {
  const t = e.target, s = imSet();
  const md = t.closest('[data-imode]'); if (md) { imPutSet({ mode: md.dataset.imode }); imLast = ''; if (im.on) { im.next = 0; im.spawnAt = 0; } imRender(); return; }
  const ct = t.closest('[data-icount]'); if (ct) { imPutSet({ count: +ct.dataset.icount }); if (im.on) im.next = 0; imRender(); return; }
  const sc = t.closest('[data-isec]'); if (sc) { imPutSet({ sec: +sc.dataset.isec }); imRender(); return; }
  const un = t.closest('[data-iunit]'); if (un) { imPutSet({ unit: un.dataset.iunit }); if (im.on) im.next = 0; imRender(); return; }
  const x8 = t.closest('[data-ix8]'); if (x8) { imPutSet({ x8: +x8.dataset.ix8 }); if (im.on) im.next = 0; imRender(); return; }
  if (t.closest('[data-itap]')) {
    const now = performance.now(); if (im.taps.length && now - im.taps[im.taps.length - 1] > 2000) im.taps = [];
    im.taps.push(now); im.taps = im.taps.slice(-9);
    const info = $('#imTapInfo');
    if (im.taps.length >= 4) {
      const avg = (im.taps[im.taps.length - 1] - im.taps[0]) / (im.taps.length - 1), bpm = Math.round(60000 / avg);
      if (bpm >= 50 && bpm <= 220) { imPutSet({ bpm }); const inp = $('#imBpm'); if (inp) inp.value = bpm; if (info) info.textContent = `${im.taps.length}回 ✓`; }
    } else if (info) info.textContent = `あと${4 - im.taps.length}回`;
    return;
  }
  if (t.closest('[data-ibeep]')) { imPutSet({ beep: !s.beep }); imRender(); return; }
  const ca = t.closest('[data-icat]');
  if (ca) { const id = ca.dataset.icat, cats = s.cats.includes(id) ? s.cats.filter(x => x !== id) : s.cats.concat(id); imPutSet({ cats: cats.length ? cats : [id] }); imRender(); return; }
  const a = t.closest('[data-ich]'); if (!a) return;
  if (a.dataset.ich === 'go') { if (im.on) imStop(); else imStart(); }
  if (a.dataset.ich === 'edit') imEditSheet();
});
document.getElementById('pImprov').addEventListener('change', e => {
  if (e.target.id !== 'imBpm') return;
  const v = Math.round(+e.target.value); if (v >= 50 && v <= 220) { imPutSet({ bpm: v }); if (im.on) im.next = 0; } else e.target.value = Math.round(imSet().bpm);
});
document.getElementById('pPerform').addEventListener('click', e => {
  const t = e.target, d = pfLoad(), w = d.works.find(x => x.id === pfCur);
  const op = t.closest('[data-pfopen]'); if (op) { pfCur = op.dataset.pfopen; pfRender(); window.scrollTo(0, 0); return; }
  const lv = t.closest('[data-pflv]');
  if (lv && w) { const p = w.parts.find(x => x.id === lv.dataset.pflv); p.lv = (p.lv + 1) % 3; pfSave(d); try { navigator.vibrate && navigator.vibrate(12); } catch (er) {} if (p.lv === 2) toast(`😎 ${p.name} 完ぺき！`); pfRender(); return; }
  const mn = t.closest('[data-pfmin]');
  if (mn && w) {
    const memo = ($('#pfMemo') || {}).value || '';
    w.log = w.log || []; w.log.push({ id: uid(), date: today(), min: +mn.dataset.pfmin, memo: memo.trim() });
    pfMenu(w).forEach(p => { p.last = today(); });   // 今日のメニューのパートは「今日やった」に
    pfSave(d); confetti(); toast(`🎯 ${mn.dataset.pfmin}分 練習したよ！`); pfRender(); return;
  }
  const pg = t.closest('[data-ptgo]');
  if (pg && w && pt.wid === w.id) { const was = pt.on; if (was) ptPause(); pt.i = +pg.dataset.ptgo; pt.left = pfPlan(w)[pt.i].min * 60; ptDraw(); if (was) ptStart(); return; }
  const pa = t.closest('[data-pt]');
  if (pa && w && pt.wid === w.id) {
    const a2 = pa.dataset.pt, pl = pfPlan(w);
    if (a2 === 'go') { if (pt.on) ptPause(); else ptStart(); }
    if (a2 === 'prev' || a2 === 'next') { const was = pt.on; if (was) ptPause(); pt.i = Math.max(0, Math.min(pl.length - 1, pt.i + (a2 === 'next' ? 1 : -1))); pt.left = pl[pt.i].min * 60; ptDraw(); if (was) ptStart(); }
    if (a2 === 'end') ptFinish(false);
    if (a2 === 'improv') { chMode = 'improv'; chRender(); window.scrollTo(0, 0); toast('⏱ タイマーはそのまま動いてるよ'); }
    return;
  }
  const ld = t.closest('[data-pflogdel]'); if (ld && w) { w.log = w.log.filter(x => x.id !== ld.dataset.pflogdel); pfSave(d); pfRender(); return; }
  const a = t.closest('[data-pf]'); if (!a) return;
  const act = a.dataset.pf;
  if (act === 'new') pfSheet(null);
  if (act === 'back') { pfCur = null; pfRender(); }
  if (act === 'past') { pfShowPast = !pfShowPast; pfRender(); }
  if (act === 'edit' && w) pfSheet(w);
  if (act === 'parts' && w) pfPartsSheet(w);
  if (act === 'plan' && w) pfPlanSheet(w);
});
// シート（即興のことば・本番の設定・パート）は choreo.js の #chSheet を使う
$('#chSheet').addEventListener('click', e => {
  const t = e.target;
  const wd = t.closest('[data-iwdel]');
  if (wd) { const d = imLoad(), id = wd.dataset.iwdel, l = imWords(id).slice(); l.splice(+wd.dataset.i, 1); d.words = Object.assign({}, d.words, { [id]: l }); imSave(d); imEditSheet(); return; }
  const wa = t.closest('[data-iwadd]');
  if (wa) {
    const id = wa.dataset.iwadd, inp = document.querySelector(`[data-iwnew="${id}"]`), v = inp.value.trim(); if (!v) return;
    const d = imLoad(); d.words = Object.assign({}, d.words, { [id]: imWords(id).concat(v.split(/[、,，]/).map(x => x.trim()).filter(Boolean)) }); imSave(d); imEditSheet();
    const ni = document.querySelector(`[data-iwnew="${id}"]`); if (ni) ni.focus(); return;
  }
  const pd = t.closest('[data-ipdel]'); if (pd) { const d = imLoad(), l = imPairs().slice(); l.splice(+pd.dataset.ipdel, 1); d.pairs = l; imSave(d); imEditSheet(); return; }
  if (t.closest('[data-ipadd]')) {
    const v = $('#ipNew').value.trim(), m = v.split(/\s*(?:と|⇄|↔|\/|・)\s*/); if (m.length < 2 || !m[0] || !m[1]) { toast('「重い と 軽い」みたいに書いてね'); return; }
    const d = imLoad(); d.pairs = imPairs().concat([[m[0], m[1]]]); imSave(d); imEditSheet(); return;
  }
  const pdel = t.closest('[data-pfpdel]');
  const d = pfLoad(), w = d.works.find(x => x.id === pfCur);
  if (pdel && w) { w.parts.splice(+pdel.dataset.pfpdel, 1); pfSave(d); pfPartsSheet(w); return; }
  const pmv = t.closest('[data-ptmv]');
  if (pmv && w) { const i = +pmv.dataset.ptmv, j = i + +pmv.dataset.d; const nw = pfPlanEdit(x => { if (j >= 0 && j < x.plan.length) [x.plan[i], x.plan[j]] = [x.plan[j], x.plan[i]]; }); if (nw) pfPlanSheet(nw); return; }
  const pdl = t.closest('[data-ptdel]');
  if (pdl && w) { const nw = pfPlanEdit(x => { if (x.plan.length > 1) x.plan.splice(+pdl.dataset.ptdel, 1); }); if (nw) pfPlanSheet(nw); return; }
  const a = t.closest('[data-pf]'); if (!a) return;
  const act = a.dataset.pf;
  if (act === 'padd' && w) { const v = $('#pfPnew').value.trim(); if (!v) return; v.split(/[、,，]/).map(x => x.trim()).filter(Boolean).forEach(name => w.parts.push({ id: uid(), name, lv: 0 })); pfSave(d); pfPartsSheet(w); const ni = $('#pfPnew'); if (ni) ni.focus(); }
  if (act === 'ptadd' && w) { const nw = pfPlanEdit(x => x.plan.push({ id: uid(), name: '新しいステップ', min: 5, tip: '' })); if (nw) pfPlanSheet(nw); }
  if (act === 'ptreset' && w && confirm('練習メニューを見本にもどす？')) { delete w.plan; pfSave(d); pfPlanSheet(w); }
  if (act === 'preset' && w) { ['イントロ', 'Aメロ', 'Bメロ', 'サビ', '間奏', 'ラスト'].forEach(name => { if (!w.parts.some(p => p.name === name)) w.parts.push({ id: uid(), name, lv: 0 }); }); pfSave(d); pfPartsSheet(w); }
  if (act === 'save') {
    const title = $('#pfTitle').value.trim(); if (!title) { toast('名前を入れてね'); return; }
    const data = { title, date: $('#pfDate').value, place: $('#pfPlace').value.trim(), video: $('#pfVideo').value.trim(), memo: $('#pfMemoAll').value.trim() };
    if (w) Object.assign(w, data);
    else {
      const parts = (($('#pfParts') || {}).value || '').split(/[、,，]/).map(x => x.trim()).filter(Boolean).map(name => ({ id: uid(), name, lv: 0 }));
      const nw = Object.assign({ id: uid(), created: Date.now(), parts, log: [] }, data); d.works.push(nw); pfCur = nw.id;
    }
    pfSave(d); chClose(); pfRender(); toast(w ? '保存したよ' : '🎯 登録したよ！');
  }
  if (act === 'del' && w && confirm(`「${w.title}」を削除する？（練習のきろくも消えるよ）`)) { d.works = d.works.filter(x => x !== w); pfSave(d); pfCur = null; chClose(); pfRender(); }
});
$('#chSheet').addEventListener('input', e => {
  const ds = e.target.dataset || {};
  if (ds.ptn != null || ds.ptm != null || ds.ptp != null) {
    pfPlanEdit(w => { const s2 = w.plan[+(ds.ptn ?? ds.ptm ?? ds.ptp)]; if (!s2) return;
      if (ds.ptn != null) s2.name = e.target.value; if (ds.ptp != null) s2.tip = e.target.value;
      if (ds.ptm != null) { const m = Math.round(+e.target.value); if (m >= 1 && m <= 180) s2.min = m; } });
    return;
  }
  if (e.target.id === 'ptThemes') {
    const d = pfLoad(), w = d.works.find(x => x.id === pfCur); if (!w) return;
    const y = (w.date || today()).slice(0, 4), out = {};
    e.target.value.split('\n').forEach(line => { const m = line.trim().match(/^(\d{1,2})[\/／月](\d{1,2})日?\s*(.+)$/); if (m) out[`${y}-${String(m[1]).padStart(2, '0')}-${String(m[2]).padStart(2, '0')}`] = m[3].trim(); });
    w.themes = out; pfSave(d); return;
  }
  const i = ds.pfpn; if (i == null) return;
  const d = pfLoad(), w = d.works.find(x => x.id === pfCur); if (!w) return;
  w.parts[+i].name = e.target.value; pfSave(d);
});
// シートを閉じたら、今のモードを描きなおす
$('#chSheet').addEventListener('click', e => { if (e.target === $('#chSheet') || e.target.closest('[data-ch="close"]')) setTimeout(() => { if (chMode === 'improv') imRender(); if (chMode === 'perform') pfRender(); }, 0); });
