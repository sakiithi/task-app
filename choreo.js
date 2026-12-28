// 🎨 振り作り（💃ダンス →「🩰 練習」→ 🎨 振り作り）
// データは 'dance:choreo' = { works:[作品], ideas:[{ id, text, at }] }
//   作品 = { id, title, artist, bpm, offset(1カウント目が始まる秒), pieceId(ダンスの曲とつなぐ), created,
//            sections:[{ id, name, n(何×8) }], cards:[{ id, sec(セクションid), text, memo, st(0💭/1✏️/2✅), wk(教える週 0=なし) }] }
// カードは「1枚＝1つの8カウント」。セクションの n を減らしても、はみ出したカードは消さずに残す（増やすと戻る）
const CH_KEY = 'dance:choreo';
const CH_ST = [['💭', 'アイデア'], ['✏️', '仮'], ['✅', '完成']];
const CH_SECS = ['イントロ', 'Aメロ', 'Bメロ', 'サビ', '間奏', 'Cメロ', 'ラスサビ', 'アウトロ'];
const chLoad = () => Object.assign({ works: [], ideas: [] }, load(CH_KEY, {}));
const chSave = d => store(CH_KEY, d);
let chCur = null, chSel = 0, chMode = 'choreo';
// カードの並べ方：'v'＝縦（1×8ずつの行に直接書く・ノートみたいに）／'h'＝横（カード）。dance:choreoView に覚える
let chView = (() => { try { return localStorage.getItem('dance:choreoView') || 'v'; } catch (e) { return 'v'; } })();

// セクションの順に、表示するカードを並べる（足りないカードはここで作って保存する）
function chCards(w, d) {
  const out = [];
  let made = false;
  w.sections.forEach(s => {
    const mine = w.cards.filter(c => c.sec === s.id);
    for (let i = 0; i < s.n; i++) {
      if (!mine[i]) { const c = { id: uid(), sec: s.id, text: '', memo: '', st: 0, wk: 0 }; w.cards.push(c); mine.push(c); made = true; }
      out.push(Object.assign({ secName: s.name, k: i + 1, n: s.n }, mine[i]));
    }
  });
  if (made && d) chSave(d);
  return out;
}
const spb = w => 60 / (w.bpm || 120);                 // 1拍の秒
// 📌 印（marks）：「このカードの1は曲の何秒目」。2つ以上あると、印と印のあいだはぴったり合わせて進む
function chMarks(w) { return (w.marks || []).filter(m => m && isFinite(m.i) && isFinite(m.t)).slice().sort((a, b) => a.i - b.i); }
function chT2B(w, t) {   // 曲の時刻 → 拍
  const m = chMarks(w), sp = spb(w);
  if (!m.length) return (t - (w.offset || 0)) / sp;
  const seg = k => (m[k + 1].t - m[k].t) / ((m[k + 1].i - m[k].i) * 8);
  if (m.length === 1) return m[0].i * 8 + (t - m[0].t) / sp;
  if (t <= m[0].t) return m[0].i * 8 + (t - m[0].t) / seg(0);
  for (let k = 0; k < m.length - 1; k++) if (t <= m[k + 1].t) return m[k].i * 8 + (t - m[k].t) / seg(k);
  const L = m.length - 1; return m[L].i * 8 + (t - m[L].t) / seg(L - 1);
}
function chB2T(w, b) {   // 拍 → 曲の時刻
  const m = chMarks(w), sp = spb(w);
  if (!m.length) return (w.offset || 0) + b * sp;
  const seg = k => (m[k + 1].t - m[k].t) / ((m[k + 1].i - m[k].i) * 8);
  if (m.length === 1) return m[0].t + (b - m[0].i * 8) * sp;
  if (b <= m[0].i * 8) return m[0].t + (b - m[0].i * 8) * seg(0);
  for (let k = 0; k < m.length - 1; k++) if (b <= m[k + 1].i * 8) return m[k].t + (b - m[k].i * 8) * seg(k);
  const L = m.length - 1; return m[L].t + (b - m[L].i * 8) * seg(L - 1);
}
function chAddMark(w, i, t) {   // 前後の印と順番がくいちがうものは消してから足す
  w.marks = chMarks(w).filter(m => m.i !== i && !(m.i < i && m.t >= t) && !(m.i > i && m.t <= t));
  w.marks.push({ i, t: Math.round(t * 100) / 100 }); w.marks.sort((a, b) => a.i - b.i);
}
const cardStart = (w, i) => chB2T(w, i * 8);
const mmss = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
// 「1週目：イントロ1〜Aメロ4（5×8）」
function chWeekRange(w, wk, cards) {
  cards = cards || chCards(w);
  const l = cards.filter(c => c.wk === wk);
  if (!l.length) return '';
  const a = l[0], b = l[l.length - 1];
  return `${a.secName}${a.k}〜${b.secName}${b.k}（${l.length}×8）`;
}
// レッスンノートから：その曲につながる振り
const chWorkForPiece = pieceId => chLoad().works.find(w => w.pieceId && w.pieceId === pieceId) || null;

// ---------- 画面 ----------
function chRender() {
  document.querySelectorAll('#pmodes button').forEach(b => b.classList.toggle('on', b.dataset.pm === chMode));
  $('#pChoreo').hidden = chMode !== 'choreo';
  $('#pImprov').hidden = chMode !== 'improv';
  $('#pPerform').hidden = chMode !== 'perform';
  // 🦋 即興・🎯 本番練習は practice.js
  if (chMode === 'improv') { if (typeof imRender === 'function') imRender(); return; }
  if (chMode === 'perform') { if (typeof pfRender === 'function') pfRender(); return; }
  const d = chLoad(), w = d.works.find(x => x.id === chCur);
  if (!w) { chCur = null; chList(d); } else chEditor(d, w);
}
function chList(d) {
  const works = d.works.slice().sort((a, b) => (b.created || 0) - (a.created || 0));
  $('#pChoreo').innerHTML = `<section class="card mini"><h3>🎨 振り作り <button class="link" data-ch="new">＋ 新しい振り</button></h3>
    ${works.length ? works.map(w => {
      const cs = chCards(w), done = cs.filter(c => c.st === 2).length;
      return `<button class="chwork" data-chopen="${w.id}"><b>${esc(w.title || '名前なし')}</b><small>${w.artist ? esc(w.artist) + ' ・ ' : ''}BPM ${w.bpm || '—'} ・ ${cs.length}×8</small>
        <div class="chbar"><i style="width:${cs.length ? Math.round(done / cs.length * 100) : 0}%"></i></div><small>✅ 完成 ${done}/${cs.length}</small></button>`;
    }).join('') : '<p class="muted">曲を「イントロ・Aメロ・サビ…」に分けて、8カウントずつカードで振りを作れるよ。「＋ 新しい振り」から始めてね</p>'}
  </section>${chIdeasHtml(d)}`;
}
function chEditor(d, w) {
  const cs = chCards(w, d);
  if (chSel >= cs.length) chSel = Math.max(0, cs.length - 1);
  const cnt = [0, 1, 2].map(s => cs.filter(c => c.st === s).length);
  const weeks = [1, 2, 3].map(k => ({ k, r: chWeekRange(w, k, cs) })).filter(x => x.r);
  $('#pChoreo').innerHTML = `
  <div class="chtop"><button class="pill" data-ch="back">← 一覧</button><div class="chtitle"><b>${esc(w.title || '名前なし')}</b><small>${w.artist ? esc(w.artist) + ' ・ ' : ''}BPM ${w.bpm || '—'}</small></div><button class="pill" data-ch="edit">✏️</button></div>
  <section class="card mini">
    <h3>🧩 構成 <small class="muted" style="font-size:12px">${cs.length}×8 ・ 約${mmss(cs.length * 8 * spb(w))}</small></h3>
    <div class="chsecs">${w.sections.map(s => `<button data-chsec="${s.id}">${esc(s.name)} <small>×${s.n}</small></button>`).join('')}<button class="add" data-ch="addsec">＋ 足す</button></div>
  </section>
  <div class="chcount" id="chCount"><span id="chNum">${chP.playing ? '' : '♪'}</span><small id="chWhere">${cs[chSel] ? `${esc(cs[chSel].secName)} ${cs[chSel].k}/${cs[chSel].n}` : ''}</small></div>
  <div class="chviews"><button class="${chView === 'v' ? 'on' : ''}" data-chview="v">↕ 縦（ノート）</button><button class="${chView === 'h' ? 'on' : ''}" data-chview="h">↔ 横（カード）</button></div>
  ${chView === 'v' ? chListHtml(w, cs) : `<div class="chstrip" id="chStrip">${cs.map((c, i) => `<button class="chcard s${c.st}${i === chSel ? ' sel' : ''}" data-chcard="${i}">
      <div class="h"><b>${esc(c.secName)} ${c.k}/${c.n}</b><small>${chMarks(w).some(m => m.i === i) ? '📌' : ''}${mmss(cardStart(w, i))}</small></div>
      <div class="t${c.text ? '' : ' ph'}">${c.text ? esc(c.text) : 'タップして振りを書く'}</div>
      <div class="f"><span>${CH_ST[c.st][0]} ${CH_ST[c.st][1]}</span>${c.wk ? `<span class="wk">${c.wk}週目</span>` : ''}${c.memo ? '<span>📝</span>' : ''}</div></button>`).join('')}</div>
  <p class="muted" style="font-size:12px;text-align:center;margin:-4px 0 10px">タップで選ぶ ・ もう一度タップで書く</p>`}
  <section class="card mini chplayer">
    <div class="chmodes"><button class="${chP.mode === 'clock' ? 'on' : ''}" data-chpm="clock">⏱ カウントだけ</button><button class="${chP.mode === 'file' ? 'on' : ''}" data-chpm="file">📂 曲ファイル</button></div>
    <p class="muted" style="font-size:12px;margin:8px 0">${chP.mode === 'clock' ? 'Apple Music で曲を流して、選んだカードの「5・6・7・8」に合わせて ▶ を押してね' : chP.audio ? '🎵 ' + esc(chP.fileName) : '曲のファイルを選ぶと、ここで再生してカードがぴったり進むよ（保存はしない）'}</p>
    ${chP.mode === 'file' ? `<label class="pill" style="display:inline-block;cursor:pointer;margin-bottom:8px">📂 曲を選ぶ<input type="file" id="chFile" hidden></label>` : ''}
    ${chP.mode === 'file' && chP.audio ? chTransportHtml() : ''}
    <div class="chctl"><button class="play" data-ch="play">${chP.playing ? '⏸' : '▶︎'}</button>
      <button class="${chP.loop ? 'on' : ''}" data-ch="loop">🔁 この8</button>
      <button class="${chP.rate !== 1 ? 'on' : ''}" data-ch="rate">${chP.rate === 1 ? '1倍' : '0.75倍'}</button>
      <button class="${chP.click ? 'on' : ''}" data-ch="click">🔔 音</button>
      <button data-ch="tap">👆 BPM</button></div>
    <div id="chTapRes">${chTapHtml()}</div>
    ${chP.mode === 'file' && chP.audio ? `<div class="chsync">
      <div class="lbl" style="margin-top:10px">🔗 カードに印をつけて合わせる（おすすめ）</div>
      <p class="muted" style="font-size:12px;margin:0 0 6px">「🔗 印をつける」をオン → 上のバーや ⏪⏩ で、カードの「1」の音のところまで動かして止める → そのカードをタップで📌。流しながらタップしてもOK。各パートの頭など何か所かつけると、印と印のあいだはぴったり進むよ（オンのあいだは、カードは勝手に進まない）</p>
      <div class="chctl"><button class="${chP.link ? 'on' : ''}" data-ch="link">🔗 印をつける${chP.link ? '：オン' : ''}</button>${chMarks(w).length ? `<span class="muted" style="font-size:12px;font-weight:700">📌 ${chMarks(w).length}こ</span><button data-ch="unmark">印を全部消す</button>` : ''}</div>
      <div class="lbl" style="margin-top:10px">🎯 テンポと1で合わせる</div>
      <p class="muted" style="font-size:12px;margin:0 0 6px">① 曲を流しながら「👆 BPM」を拍に合わせて8回以上たたく → 出てきたテンポを選ぶ　② 流しながら、カードの「1」のところで「🎯 いまが1」　③ まだずれたら ± で少しずつ直す</p>
      <div class="chctl"><button class="${chP.playing ? 'on' : ''}" data-ch="one">🎯 いまが1</button></div>
      <div class="chnudge"><span>テンポ <b>${w.bpm || '—'}</b></span><button data-ch="bpmn" data-v="-0.1">−0.1</button><button data-ch="bpmn" data-v="0.1">＋0.1</button></div>
      <div class="chnudge"><span>${chMarks(w).length ? 'ぜんぶの印' : `1カウント目 <b>${(+w.offset || 0).toFixed(2)}秒</b>`}</span><button data-ch="offn" data-v="-0.05">早く</button><button data-ch="offn" data-v="0.05">遅く</button></div>
    </div>` : ''}
  </section>
  <section class="card mini"><h3>📊 進み具合</h3>
    <div class="chbar big"><i style="width:${cs.length ? Math.round(cnt[2] / cs.length * 100) : 0}%"></i></div>
    <div class="muted" style="font-size:13px;font-weight:700">✅ 完成 ${cnt[2]} ・ ✏️ 仮 ${cnt[1]} ・ 💭 アイデア ${cnt[0]}</div>
    ${weeks.length ? `<div class="lbl">📅 教える範囲</div>${weeks.map(x => `<div style="font-size:14px;font-weight:700;padding:2px 0">${x.k}週目：${esc(x.r)}</div>`).join('')}` : '<p class="muted" style="font-size:12px;margin-top:6px">カードで「何週目に教えるか」を選ぶと、ここにまとまるよ</p>'}
  </section>${chIdeasHtml(d)}`;
  if (chView === 'h') chScrollTo(chSel, false);
  document.querySelectorAll('#chList .chta').forEach(chGrow);
}
function chIdeasHtml(d) {
  return `<section class="card mini"><h3>💡 アイデアのストック</h3>
    <form class="chidea" id="chIdeaForm" autocomplete="off"><input class="tin" id="chIdeaIn" placeholder="思いついた動き（例：床から立つとき背中ロール）"><button class="pill go">＋</button></form>
    ${d.ideas.length ? d.ideas.slice().reverse().map(x => `<div class="chidrow"><span>${esc(x.text)}</span>${chCur ? `<button data-chidin="${x.id}">＋カードへ</button>` : ''}<button data-chiddel="${x.id}" aria-label="消す">✕</button></div>`).join('') : '<p class="muted" style="font-size:12px">キーボードのマイクで話して入れるのもおすすめ</p>'}</section>`;
}
// 縦：セクションの見出しの下に、1×8ずつの行。その場で書ける（書いたらすぐ保存）
function chListHtml(w, cs) {
  let last = null, h = `<div class="chlist${chP.link ? ' linking' : ''}" id="chList">`;
  cs.forEach((c, i) => {
    if (c.sec !== last) { last = c.sec; h += `<div class="chsech">${esc(c.secName)} <small>×${c.n}</small></div>`; }
    h += `<div class="chrow s${c.st}${i === chSel ? ' sel' : ''}" data-chrow="${i}">
      <div class="no"><b>${c.k}</b><small>${chMarks(w).some(m => m.i === i) ? '📌' : ''}${mmss(cardStart(w, i))}</small></div>
      <textarea class="chta" data-chi="${i}" rows="1" placeholder="${c.k}×8目の振り">${esc(c.text)}</textarea>
      <div class="side"><button class="stb" data-chcycle="${i}" aria-label="状態">${CH_ST[c.st][0]}</button><button class="more" data-chmore="${i}" aria-label="くわしく">…</button></div>
      ${c.wk || c.memo ? `<div class="tags">${c.wk ? `<span class="wk">${c.wk}週目</span>` : ''}${c.memo ? `<span>📝 ${esc(c.memo.slice(0, 30))}</span>` : ''}</div>` : ''}
    </div>`;
  });
  return h + '</div><p class="muted" style="font-size:12px;text-align:center;margin:6px 0 10px">そのまま書ける ・ 💭✏️✅ をタップで状態 ・ … でメモ・教える週</p>';
}
const chGrow = ta => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
function chMarkSel(i, scroll) {
  if (chView === 'v') {
    document.querySelectorAll('#chList .chrow').forEach(el => el.classList.toggle('sel', +el.dataset.chrow === i));
    const el = document.querySelector(`#chList .chrow[data-chrow="${i}"]`);
    if (el && scroll) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } else {
    document.querySelectorAll('#chStrip .chcard').forEach((el, k) => el.classList.toggle('sel', k === i));
    if (scroll) chScrollTo(i, true);
  }
}
function chScrollTo(i, smooth) {
  const st = $('#chStrip'), el = st && st.children[i];
  if (!el) return;
  st.scrollTo({ left: el.offsetLeft - (st.clientWidth - el.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'auto' });
}

// ---------- シート（作品・構成・カード） ----------
function chSheet(html) { $('#chSheetBody').innerHTML = html; $('#chSheet').hidden = false; }
const chClose = () => { $('#chSheet').hidden = true; };
function chWorkSheet(w) {
  const ps = load('dance:pieces', []).filter(p => !p.doneAt).slice(-8);
  chSheet(`<h3>${w ? '✏️ 振りの設定' : '🎨 新しい振り'}</h3>
    ${!w && ps.length ? `<span class="lbl">振り付けの曲から選ぶ</span><div class="chsecs">${ps.map(p => `<button type="button" data-chpiece="${p.id}">🎵 ${esc(p.title)}</button>`).join('')}</div>` : ''}
    <span class="lbl">曲名</span><input class="tin w" id="cwTitle" value="${esc(w ? w.title : '')}" placeholder="例：Feeling Good">
    <span class="lbl">アーティスト</span><input class="tin w" id="cwArtist" value="${esc(w ? w.artist || '' : '')}" placeholder="例：Michael Bublé">
    <div class="grid2f"><div><span class="lbl">BPM</span><input class="tin w" type="number" inputmode="decimal" id="cwBpm" value="${w && w.bpm ? w.bpm : ''}" placeholder="例：120"></div>
      <div><span class="lbl">1カウント目（秒）</span><input class="tin w" type="number" inputmode="decimal" step="0.1" id="cwOff" value="${w && w.offset ? w.offset : ''}" placeholder="0"></div></div>
    <p class="muted" style="font-size:12px;text-align:left">BPMがわからなければ、あとで「👆 BPM」を曲に合わせて8回くらいタップすると測れるよ。「1カウント目」は曲ファイルで使う（イントロの最初の1が何秒目か）</p>
    <input type="hidden" id="cwPiece" value="${w && w.pieceId ? w.pieceId : ''}">
    <button class="big" data-ch="savework" style="margin-top:14px">${w ? '保存' : '作る'}</button>
    ${w ? '<button class="danger" data-ch="delwork">この振りを削除</button>' : ''}`);
}
function chSecSheet(w, s) {
  chSheet(`<h3>🧩 ${s ? 'セクション' : 'セクションを足す'}</h3>
    <span class="lbl">名前</span><div class="chsecs">${CH_SECS.map(n => `<button type="button" data-chsecname="${n}">${n}</button>`).join('')}</div>
    <input class="tin w" id="csnName" value="${esc(s ? s.name : CH_SECS[Math.min(w.sections.length, CH_SECS.length - 1)])}" style="margin-top:8px">
    <span class="lbl">何×8？</span><div class="stepper"><button type="button" data-chn="-1">−</button><b id="csnN">${s ? s.n : 4}</b><button type="button" data-chn="1">＋</button><span class="muted">×8</span></div>
    ${s ? `<div class="rowbtns" style="margin-top:12px"><button class="pill" data-chmv="-1">← 前へ</button><button class="pill" data-chmv="1">後ろへ →</button></div>` : ''}
    <input type="hidden" id="csnId" value="${s ? s.id : ''}">
    <button class="big" data-ch="savesec" style="margin-top:14px">保存</button>
    ${s ? '<button class="danger" data-ch="delsec">このセクションを消す</button>' : ''}`);
}
function chCardSheet(w, i) {
  const d = chLoad(), cs = chCards(w), c = cs[i];
  if (!c) return;
  const others = cs.filter((x, j) => j !== i && x.text);
  chSheet(`<h3>${esc(c.secName)} ${c.k}/${c.n} <small class="muted" style="font-size:12px">${mmss(cardStart(w, i))}〜</small></h3>
    <span class="lbl">振り</span><textarea class="tin w" rows="4" data-chf="text" placeholder="例：1-2 ボックス／3 ターン／5-8 アームウェーブ">${esc(c.text)}</textarea>
    <span class="lbl">メモ（ポイント・注意・教え方）</span><textarea class="tin w" rows="2" data-chf="memo" placeholder="例：3のターンは左回り。初級はシングルで">${esc(c.memo)}</textarea>
    <span class="lbl">状態</span><div class="chseg">${CH_ST.map((x, k) => `<button type="button" class="${c.st === k ? 'on' : ''}" data-chst="${k}">${x[0]} ${x[1]}</button>`).join('')}</div>
    <span class="lbl">教える週</span><div class="chseg">${['なし', '1週目', '2週目', '3週目'].map((x, k) => `<button type="button" class="${(c.wk || 0) === k ? 'on' : ''}" data-chwk="${k}">${x}</button>`).join('')}</div>
    ${others.length ? `<span class="lbl">📋 ほかのカードからコピー（くり返しのサビなど）</span><div class="chsecs">${others.map(x => `<button type="button" data-chcopy="${x.id}">${esc(x.secName)} ${x.k}</button>`).join('')}</div>` : ''}
    ${d.ideas.length ? `<span class="lbl">💡 アイデアを入れる</span><div class="chsecs">${d.ideas.slice(-8).reverse().map(x => `<button type="button" data-chidea="${x.id}">${esc(x.text.slice(0, 18))}</button>`).join('')}</div>` : ''}
    <div class="rowbtns" style="margin-top:14px"><button class="pill" data-chgo="-1">← 前の8</button><button class="pill" data-chgo="1">次の8 →</button></div>
    <button class="big" data-ch="close" style="margin-top:12px">とじる</button>`);
}
function chUpdCard(i, patch) {
  const d = chLoad(), w = d.works.find(x => x.id === chCur); if (!w) return;
  const cs = chCards(w, d), c = w.cards.find(x => x.id === cs[i].id);
  Object.assign(c, patch); chSave(d);
}

// ---------- 再生とカウント ----------
// clock：BPMの時計で進める（Apple Music を横で流す）／ file：選んだ曲ファイルの再生位置で進める
const chP = { mode: 'clock', playing: false, audio: null, fileName: '', url: null, loop: false, rate: 1, click: true, t0: 0, b0: 0, lastBeat: null, loopIdx: 0, taps: [], tapBpm: null, tapA: null };
// たたいたテンポの候補（そのまま・半分・倍）
function chTapHtml() {
  if (!chP.tapBpm) return '';
  const r1 = x => Math.round(x * 10) / 10, v = chP.tapBpm;
  return `<div class="chtapres"><span>👆 ${chP.taps.length}回 → どれにする？</span>${[[v, 'これ'], [r1(v / 2), '半分'], [r1(v * 2), '倍']].map(([b, l]) => `<button data-ch="tapbpm" data-v="${b}"><b>${b}</b><small>${l}</small></button>`).join('')}</div>`;
}
// 拍の時刻をたたいた順に並べて、まっすぐな線を引く（テンポと、拍の位置がわかる）
// 曲の操作（止める・その場から・早送り・巻きもどし・バー）
const mmssd = s => { s = Math.max(0, s || 0); const m = Math.floor(s / 60), r = s - m * 60; return `${m}:${r < 10 ? '0' : ''}${r.toFixed(1)}`; };
function chTransportHtml() {
  const a = chP.audio, dur = isFinite(a.duration) ? a.duration : 0, cur = a.currentTime || 0;
  return `<div class="chseek"><input type="range" id="chSeek" min="0" max="${dur.toFixed(2)}" step="0.05" value="${cur.toFixed(2)}"><span id="chTime">${mmssd(cur)} / ${mmss(dur)}</span></div>
    <div class="chctl chtr"><button data-ch="seek" data-v="-8b">⏪ 8</button><button data-ch="seek" data-v="-2">−2秒</button><button class="mid" data-ch="resume">${chP.playing ? '⏸ 止める' : '⏯ ここから'}</button><button data-ch="seek" data-v="2">＋2秒</button><button data-ch="seek" data-v="8b">8 ⏩</button></div>
    <div class="chctl chtr fine"><button data-ch="seek" data-v="-0.1">−0.1秒</button><span class="muted">止めて細かく</span><button data-ch="seek" data-v="0.1">＋0.1秒</button></div>`;
}
function chShowPos(w, scroll) {   // 曲の今の場所を、バー・時間・カードに出す
  const a = chP.audio; if (!a || !w) return;
  const sk = $('#chSeek'); if (sk && document.activeElement !== sk) { if (isFinite(a.duration) && +sk.max !== +a.duration.toFixed(2)) sk.max = a.duration.toFixed(2); sk.value = a.currentTime; }
  const tl = $('#chTime'); if (tl) tl.textContent = `${mmssd(a.currentTime)} / ${mmss(a.duration)}`;
  if (scroll) {
    const n = chCards(w).length, idx = Math.floor(chT2B(w, a.currentTime) / 8);
    if (idx >= 0 && idx < n && idx !== chSel) { chSel = idx; chP.loopIdx = idx; chMarkSel(idx, true); }
  }
}
function chSeekTo(w, t) {
  const a = chP.audio; if (!a) return;
  const dur = isFinite(a.duration) ? a.duration : t;
  a.currentTime = Math.min(Math.max(0, t), dur); chP.lastBeat = null;
  chShowPos(w, true);
}
function chTapFit() {
  const t = chP.taps, n = t.length; if (n < 4) return;
  const mx = (n - 1) / 2, my = t.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0; t.forEach((y, i) => { sxy += (i - mx) * (y - my); sxx += (i - mx) * (i - mx); });
  const sl = sxy / sxx; if (!(sl > 0.15 && sl < 2)) return;
  chP.tapBpm = Math.round(600 / sl) / 10; chP.tapA = my - sl * mx;
}
let chAC = null;
function chBeep(accent) {
  if (!chP.click) return;
  try {
    chAC = chAC || new (window.AudioContext || window.webkitAudioContext)();
    const o = chAC.createOscillator(), g = chAC.createGain();
    o.frequency.value = accent ? 1320 : 880; g.gain.value = .0001;
    o.connect(g); g.connect(chAC.destination);
    const t = chAC.currentTime; g.gain.exponentialRampToValueAtTime(accent ? .35 : .18, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + .08);
    o.start(t); o.stop(t + .09);
  } catch (e) {}
}
function chBeatNow(w) {
  if (chP.mode === 'file' && chP.audio) return chT2B(w, chP.audio.currentTime);
  return chP.b0 + (performance.now() - chP.t0) / 1000 / spb(w) * chP.rate;
}
function chPlay() {
  const d = chLoad(), w = d.works.find(x => x.id === chCur); if (!w) return;
  if (chP.playing) { chStop(); return; }
  try { chAC = chAC || new (window.AudioContext || window.webkitAudioContext)(); chAC.resume(); } catch (e) {}
  chP.loopIdx = chSel;
  const from = chSel * 8 - 4;   // 「5・6・7・8」から入る
  if (chP.mode === 'file') {
    if (!chP.audio) { toast('先に「📂 曲を選ぶ」で曲のファイルを選んでね'); return; }
    chP.audio.playbackRate = chP.rate;
    chP.audio.currentTime = Math.max(0, chB2T(w, from));
    chP.audio.play().catch(() => toast('再生できなかった…'));
  } else { chP.b0 = from; chP.t0 = performance.now(); }
  chP.playing = true; chP.lastBeat = null;
  chRender(); requestAnimationFrame(chTick);
}
function chStop() { chP.playing = false; if (chP.audio) chP.audio.pause(); chRender(); }
function chTick() {
  if (!chP.playing) return;
  const w = chLoad().works.find(x => x.id === chCur);
  if (!w || view !== 'practice' || chMode !== 'choreo') { chStop(); return; }
  const n = chCards(w).length;
  if (chP.mode === 'file' && chP.audio) chShowPos(w, false);
  let b = chBeatNow(w);
  let idx = Math.floor(b / 8);
  if (chP.loop && idx > chP.loopIdx) {   // この8だけくり返す
    const from = chP.loopIdx * 8;
    if (chP.mode === 'file' && chP.audio) chP.audio.currentTime = Math.max(0, chB2T(w, from));
    else { chP.b0 = from; chP.t0 = performance.now(); }
    b = from; idx = chP.loopIdx; chP.lastBeat = from - 1;
  }
  if (idx >= n) { chStop(); toast('🎉 さいごまでいったよ'); return; }
  const bi = Math.floor(b);
  if (bi !== chP.lastBeat) {
    chP.lastBeat = bi;
    const count = ((bi % 8) + 8) % 8 + 1;
    chBeep(count === 1);
    const num = $('#chNum'); if (num) num.textContent = b < 0 ? count : count;
    const cnt = $('#chCount'); if (cnt) { cnt.classList.toggle('lead', b < 0); cnt.classList.remove('pop'); void cnt.offsetWidth; cnt.classList.add('pop'); }
    if (idx >= 0 && idx !== chSel && !chP.link) {
      chSel = idx;
      chMarkSel(idx, true);
      const cs = chCards(w), wh = $('#chWhere'); if (wh && cs[idx]) wh.textContent = `${cs[idx].secName} ${cs[idx].k}/${cs[idx].n}`;
    }
  }
  requestAnimationFrame(chTick);
}

// ---------- 操作 ----------
document.getElementById('vPractice').addEventListener('click', e => {
  const t = e.target, d = chLoad(), w = d.works.find(x => x.id === chCur);
  const pm = t.closest('[data-pm]'); if (pm) { if (chP.playing) chStop(); chMode = pm.dataset.pm; chRender(); return; }
  const op = t.closest('[data-chopen]'); if (op) { chCur = op.dataset.chopen; chSel = 0; chRender(); window.scrollTo(0, 0); return; }
  const lk = chP.link && w && (t.closest('[data-chcard]') || t.closest('[data-chrow]'));
  if (lk) {
    const i = +(lk.dataset.chcard ?? lk.dataset.chrow), cs = chCards(w, d);
    if (!(chP.mode === 'file' && chP.audio)) { toast('先に「📂 曲を選ぶ」で曲を選んでね'); return; }
    chAddMark(w, i, chP.audio.currentTime); chSave(d);
    toast(`📌 ${cs[i].secName} ${cs[i].k} を ${mmss(chP.audio.currentTime)} に合わせたよ`);
    const sm = lk.querySelector('small'); if (sm && !sm.textContent.includes('📌')) sm.textContent = '📌' + sm.textContent;
    return;
  }
  const cc = t.closest('[data-chcard]');
  if (cc && w) { const i = +cc.dataset.chcard; if (i === chSel && !chP.playing) chCardSheet(w, i); else { chSel = i; chP.loopIdx = i; chRender(); } return; }
  const vw = t.closest('[data-chview]'); if (vw) { chView = vw.dataset.chview; try { localStorage.setItem('dance:choreoView', chView); } catch (er) {} chRender(); return; }
  const cy = t.closest('[data-chcycle]');
  if (cy && w) { const i = +cy.dataset.chcycle, c = chCards(w)[i], st = (c.st + 1) % 3; chUpdCard(i, { st }); const row = cy.closest('.chrow'); row.classList.remove('s0', 's1', 's2'); row.classList.add('s' + st); cy.textContent = CH_ST[st][0]; chSel = i; chMarkSel(i, false); return; }
  const mo = t.closest('[data-chmore]'); if (mo && w) { chSel = +mo.dataset.chmore; chCardSheet(w, chSel); return; }
  const rw = t.closest('[data-chrow]'); if (rw && !t.closest('textarea')) { chSel = +rw.dataset.chrow; chP.loopIdx = chSel; chMarkSel(chSel, false); return; }
  const sc = t.closest('[data-chsec]'); if (sc && w) { chSecSheet(w, w.sections.find(s => s.id === sc.dataset.chsec)); return; }
  const pmode = t.closest('[data-chpm]'); if (pmode) { if (chP.playing) chStop(); chP.mode = pmode.dataset.chpm; chRender(); return; }
  const idel = t.closest('[data-chiddel]'); if (idel) { d.ideas = d.ideas.filter(x => x.id !== idel.dataset.chiddel); chSave(d); chRender(); return; }
  const iin = t.closest('[data-chidin]');
  if (iin && w) { const x = d.ideas.find(y => y.id === iin.dataset.chidin), cs = chCards(w, d), c = w.cards.find(y => y.id === cs[chSel].id); c.text = (c.text ? c.text + '\n' : '') + x.text; chSave(d); toast(`💡 ${cs[chSel].secName} ${cs[chSel].k} に入れたよ`); chRender(); return; }
  const a = t.closest('[data-ch]'); if (!a) return;
  const act = a.dataset.ch;
  if (act === 'new') chWorkSheet(null);
  if (act === 'back') { if (chP.playing) chStop(); chCur = null; chRender(); }
  if (act === 'edit' && w) chWorkSheet(w);
  if (act === 'addsec' && w) chSecSheet(w, null);
  if (act === 'play') chPlay();
  if (act === 'loop') { chP.loop = !chP.loop; chP.loopIdx = chSel; chRender(); if (chP.playing) requestAnimationFrame(chTick); }
  if (act === 'rate') { chP.rate = chP.rate === 1 ? .75 : 1; if (chP.audio) chP.audio.playbackRate = chP.rate; if (chP.playing && chP.mode === 'clock' && w) { chP.b0 = chBeatNow(w); chP.t0 = performance.now(); } chRender(); if (chP.playing) requestAnimationFrame(chTick); }
  if (act === 'click') { chP.click = !chP.click; chRender(); if (chP.playing) requestAnimationFrame(chTick); }
  if (act === 'tap' && w) {
    // 曲ファイルを流しているときは曲の中の時刻、それ以外は時計の時刻
    const useSong = chP.mode === 'file' && chP.audio && !chP.audio.paused, now = useSong ? chP.audio.currentTime : performance.now() / 1000;
    const last = chP.taps[chP.taps.length - 1];
    if (last == null || now - last > 2.5 || now < last || chP.tapSong !== useSong) { chP.taps = []; chP.tapBpm = null; chP.tapA = null; }
    chP.tapSong = useSong; chP.taps.push(now);
    if (chP.taps.length >= 4) chTapFit();
    if (!useSong) chP.tapA = null;
    a.textContent = `👆 ${chP.taps.length}`;
    const box = $('#chTapRes'); if (box) box.innerHTML = chTapHtml();
  }
  if (act === 'tapbpm' && w) {
    const v = +a.dataset.v, sp = 60 / v, old = +w.offset || 0;
    w.bpm = v;
    // 曲に合わせてたたいたときは、拍の位置にも合わせる（いまの「1」にいちばん近い拍へ）
    if (chP.tapA != null && Math.abs(v - chP.tapBpm) < 0.05) {
      let off = chP.tapA + Math.round((old - chP.tapA) / sp) * sp;
      if (off < 0) off += Math.ceil(-off / sp) * sp;
      w.offset = Math.round(off * 100) / 100; chP.phaseOk = w.id;
    }
    chSave(d); chP.taps = []; chP.tapBpm = null; chP.tapA = null;
    toast(`テンポ ${v} にしたよ`); chRender(); if (chP.playing) requestAnimationFrame(chTick);
  }
  if (act === 'one' && w) {
    if (!(chP.mode === 'file' && chP.audio && !chP.audio.paused)) { toast('曲を流しながら、カードの「1」で押してね'); return; }
    if (chMarks(w).length) { const t = chP.audio.currentTime, i = Math.max(0, Math.round(chT2B(w, t) / 8)); chAddMark(w, i, t); chSave(d); chP.lastBeat = null; toast(`📌 ${i + 1}こ目の8をここに合わせたよ`); chRender(); requestAnimationFrame(chTick); return; }
    const t = chP.audio.currentTime, sp = spb(w), off0 = +w.offset || 0;
    // テンポを曲に合わせてたたいたあとは、拍の位置はそのままで「どの拍が1か」だけ決める（押すのが少しずれても大丈夫）
    const tt = chP.phaseOk === w.id ? off0 + Math.round((t - off0) / sp) * sp : t;
    const m = Math.round((tt - off0) / sp / 8) * 8;
    let off = tt - m * sp; if (off < 0) off += Math.ceil(-off / (8 * sp)) * 8 * sp;
    w.offset = Math.round(off * 100) / 100; chSave(d); chP.lastBeat = null;
    toast(`ここを「1」にしたよ（${w.offset.toFixed(2)}秒）`); chRender(); requestAnimationFrame(chTick);
  }
  if (act === 'resume' && w) {
    if (!chP.audio) return;
    if (chP.playing) { chStop(); return; }
    try { chAC = chAC || new (window.AudioContext || window.webkitAudioContext)(); chAC.resume(); } catch (er) {}
    chP.audio.playbackRate = chP.rate; chP.audio.play().catch(() => toast('再生できなかった…'));
    chP.playing = true; chP.lastBeat = null; chP.loopIdx = chSel; chRender(); requestAnimationFrame(chTick);
  }
  if (act === 'seek' && w && chP.audio) {
    const v = a.dataset.v, t = chP.audio.currentTime;
    if (v.endsWith('b')) { const db = parseFloat(v) , b = chT2B(w, t); chSeekTo(w, chB2T(w, (Math.round(b / 8) * 8) + db)); }
    else chSeekTo(w, t + parseFloat(v));
  }
  if (act === 'link') { chP.link = !chP.link; const L = $('#chList'); if (L) L.classList.toggle('linking', chP.link); chRender(); if (chP.playing) requestAnimationFrame(chTick); if (chP.link) toast('▶ で流して、カードの「1」でタップ'); }
  if (act === 'unmark' && w) { if (!confirm('📌 印を全部消す？')) return; w.marks = []; chSave(d); chRender(); }
  if (act === 'bpmn' && w) { w.bpm = Math.max(30, Math.round(((+w.bpm || 120) + +a.dataset.v) * 10) / 10); chSave(d); chRender(); if (chP.playing) requestAnimationFrame(chTick); }
  if (act === 'offn' && w) { const v = +a.dataset.v; if (chMarks(w).length) w.marks = chMarks(w).map(m => ({ i: m.i, t: Math.max(0, Math.round((m.t + v) * 100) / 100) })); else w.offset = Math.max(0, Math.round(((+w.offset || 0) + v) * 100) / 100); chSave(d); chRender(); if (chP.playing) requestAnimationFrame(chTick); }
});
document.getElementById('vPractice').addEventListener('change', e => {
  if (e.target.id !== 'chFile') return;
  const f = e.target.files && e.target.files[0]; if (!f) return;
  e.target.value = '';
  chLoadFile(f);
});
// どんなファイルでも選べる。名前に「.wav」などがなくても、ファイルの頭を見て音の種類を当てる
async function chSniffType(f) {
  if (f.type && /^(audio|video)\//.test(f.type)) return f.type;
  try {
    const b = new Uint8Array(await f.slice(0, 16).arrayBuffer()), s = (i, n) => String.fromCharCode(...b.slice(i, i + n));
    if (s(0, 4) === 'RIFF' && s(8, 4) === 'WAVE') return 'audio/wav';
    if (s(4, 4) === 'ftyp') return 'audio/mp4';
    if (s(0, 3) === 'ID3' || (b[0] === 0xFF && (b[1] & 0xE0) === 0xE0)) return 'audio/mpeg';
    if (s(0, 4) === 'FORM' && /AIF/.test(s(8, 4))) return 'audio/aiff';
    if (s(0, 4) === 'OggS') return 'audio/ogg';
    if (s(0, 4) === 'fLaC') return 'audio/flac';
    if (s(0, 4) === 'caff') return 'audio/x-caf';
  } catch {}
  return '';
}
async function chLoadFile(f) {
  const type = await chSniffType(f);
  if (chP.url) URL.revokeObjectURL(chP.url);
  chP.url = URL.createObjectURL(type && type !== f.type ? new Blob([f], { type }) : f);
  chP.audio = new Audio(chP.url); chP.audio.preload = 'auto'; chP.fileName = f.name;
  chP.audio.addEventListener('loadedmetadata', () => { const w = chLoad().works.find(x => x.id === chCur); chShowPos(w, false); }, { once: true });
  chP.audio.addEventListener('ended', () => { if (chP.playing) chStop(); });
  chP.audio.addEventListener('error', () => toast('この曲ファイルは鳴らせなかったよ（ほかの形で保存してみてね）'), { once: true });
  chRender();
}
document.getElementById('vPractice').addEventListener('input', e => {
  if (e.target.id === 'chSeek') { const w = chLoad().works.find(x => x.id === chCur); chSeekTo(w, +e.target.value); return; }
  const ta = e.target; if (!ta.matches || !ta.matches('.chta')) return;
  chGrow(ta); chUpdCard(+ta.dataset.chi, { text: ta.value });
});
document.getElementById('vPractice').addEventListener('focusin', e => {
  const ta = e.target; if (!ta.matches || !ta.matches('.chta')) return;
  chSel = +ta.dataset.chi; chP.loopIdx = chSel; chMarkSel(chSel, false);
});
// 書いておわったら、印（📝・状態）を描きなおす（書いている最中は描きなおさない）
document.getElementById('vPractice').addEventListener('focusout', e => {
  const ta = e.target; if (!ta.matches || !ta.matches('.chta')) return;
  setTimeout(() => { if (!(document.activeElement && document.activeElement.matches && document.activeElement.matches('.chta'))) { const y = window.scrollY; chRender(); window.scrollTo(0, y); } }, 150);
});
document.getElementById('vPractice').addEventListener('submit', e => {
  if (e.target.id !== 'chIdeaForm') return;
  e.preventDefault();
  const v = $('#chIdeaIn').value.trim(); if (!v) return;
  const d = chLoad(); d.ideas.push({ id: uid(), text: v, at: Date.now() }); chSave(d);
  chRender(); const i = $('#chIdeaIn'); if (i) i.focus();
});
// シートの中
$('#chSheet').addEventListener('click', e => {
  const t = e.target;
  if (t === $('#chSheet')) { chClose(); chRender(); return; }
  const d = chLoad(), w = d.works.find(x => x.id === chCur);
  const pc = t.closest('[data-chpiece]');
  if (pc) { const p = load('dance:pieces', []).find(x => x.id === pc.dataset.chpiece); if (p) { $('#cwTitle').value = p.title || ''; $('#cwArtist').value = p.artist || ''; if (p.bpm) $('#cwBpm').value = p.bpm; $('#cwPiece').value = p.id; } return; }
  const sn = t.closest('[data-chsecname]'); if (sn) { $('#csnName').value = sn.dataset.chsecname; return; }
  const nn = t.closest('[data-chn]'); if (nn) { const b = $('#csnN'); b.textContent = Math.max(1, Math.min(32, +b.textContent + +nn.dataset.chn)); return; }
  const mv = t.closest('[data-chmv]');
  if (mv && w) { const i = w.sections.findIndex(s => s.id === $('#csnId').value), j = i + +mv.dataset.chmv; if (j >= 0 && j < w.sections.length) { const [s] = w.sections.splice(i, 1); w.sections.splice(j, 0, s); chSave(d); chRender(); toast('動かしたよ'); } return; }
  const stb = t.closest('[data-chst]'); if (stb) { chUpdCard(chSel, { st: +stb.dataset.chst }); chCardSheet(chLoad().works.find(x => x.id === chCur), chSel); return; }
  const wkb = t.closest('[data-chwk]'); if (wkb) { chUpdCard(chSel, { wk: +wkb.dataset.chwk }); chCardSheet(chLoad().works.find(x => x.id === chCur), chSel); return; }
  const cp = t.closest('[data-chcopy]');
  if (cp && w) { const src = w.cards.find(x => x.id === cp.dataset.chcopy); chUpdCard(chSel, { text: src.text, memo: src.memo }); chCardSheet(chLoad().works.find(x => x.id === chCur), chSel); toast('コピーしたよ'); return; }
  const idb = t.closest('[data-chidea]');
  if (idb && w) { const x = d.ideas.find(y => y.id === idb.dataset.chidea), c = chCards(w)[chSel]; chUpdCard(chSel, { text: (c.text ? c.text + '\n' : '') + x.text }); chCardSheet(chLoad().works.find(y => y.id === chCur), chSel); return; }
  const go = t.closest('[data-chgo]');
  if (go && w) { const n = chCards(w).length; chSel = Math.max(0, Math.min(n - 1, chSel + +go.dataset.chgo)); chCardSheet(w, chSel); return; }
  const a = t.closest('[data-ch]'); if (!a) return;
  const act = a.dataset.ch;
  if (act === 'close') { chClose(); chRender(); }
  if (act === 'savework') {
    const title = $('#cwTitle').value.trim(); if (!title) { toast('曲名を入れてね'); return; }
    const data = { title, artist: $('#cwArtist').value.trim(), bpm: parseFloat($('#cwBpm').value) || 0, offset: parseFloat($('#cwOff').value) || 0, pieceId: $('#cwPiece').value || null };
    if (w) Object.assign(w, data);
    else {
      const nw = Object.assign({ id: uid(), created: Date.now(), cards: [], sections: [['イントロ', 1], ['Aメロ', 4], ['Bメロ', 4], ['サビ', 4]].map(([name, n]) => ({ id: uid(), name, n })) }, data);
      d.works.push(nw); chCur = nw.id; chSel = 0;
    }
    chSave(d); chClose(); chRender(); toast(w ? '保存したよ' : '🎨 作ったよ！構成をタップして直してね');
  }
  if (act === 'delwork' && w && confirm(`「${w.title}」の振りを削除する？`)) { d.works = d.works.filter(x => x !== w); chSave(d); chCur = null; chClose(); chRender(); }
  if (act === 'savesec' && w) {
    const id = $('#csnId').value, name = $('#csnName').value.trim() || 'セクション', n = +$('#csnN').textContent;
    if (id) Object.assign(w.sections.find(s => s.id === id), { name, n }); else w.sections.push({ id: uid(), name, n });
    chSave(d); chClose(); chRender();
  }
  if (act === 'delsec' && w) {
    const id = $('#csnId').value, s = w.sections.find(x => x.id === id), has = w.cards.some(c => c.sec === id && (c.text || c.memo));
    if (has && !confirm(`「${s.name}」には書いた振りがあるよ。消してもいい？`)) return;
    w.sections = w.sections.filter(x => x.id !== id); w.cards = w.cards.filter(c => c.sec !== id);
    chSave(d); chClose(); chRender();
  }
});
$('#chSheet').addEventListener('input', e => {
  const f = e.target.dataset && e.target.dataset.chf; if (!f) return;
  chUpdCard(chSel, { [f]: e.target.value });
});
// レッスンノートなどから「🎨 振りを開く」「🎨 振りを作る」（曲の名前・BPMを引きつぐ）
document.addEventListener('click', e => {
  const b = e.target.closest('[data-choreo]');
  if (b) { chOpenWork(b.dataset.choreo); return; }
  const n = e.target.closest('[data-chnew]');
  if (n) {
    const p = load('dance:pieces', []).find(x => x.id === n.dataset.chnew); if (!p) return;
    const d = chLoad(), w = { id: uid(), created: Date.now(), title: p.title || '', artist: p.artist || '', bpm: +p.bpm || 0, offset: 0, pieceId: p.id, cards: [],
      sections: [['イントロ', 1], ['Aメロ', 4], ['Bメロ', 4], ['サビ', 4]].map(([name, k]) => ({ id: uid(), name, n: k })) };
    d.works.push(w); chSave(d); chOpenWork(w.id); toast('🎨 作ったよ！構成をタップして直してね');
  }
});
function chOpenWork(id) {
  if (!$('#note').hidden) closeNote();
  chMode = 'choreo'; chCur = id; chSel = 0;
  setView('practice'); window.scrollTo(0, 0);
}
