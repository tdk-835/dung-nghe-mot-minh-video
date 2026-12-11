// GẮN TIẾNG NƯỚC — dò cảnh trên sông/bến và cảnh có người chèo, ghi vào tieng.json (luat/TIENG.md mục "Tiếng nước")
//   node cong-cu/tieng_nuoc.js <thư mục dự án> [chương ...]      (không ghi chương = mọi chuong-NN có giong/moc.json)
// Cảnh sông: tiếng 'song' (sông đêm vỗ mạn, âm 0,05) phủ cả cảnh · cảnh chèo: thêm 'cheo' (sào gỗ khua nước, âm 0,14, 2,6 s một nhịp).
// Chạy lại được: xoá các mục 'song'/'cheo' cũ của chương đó rồi ghi mới. Sau đó: python cong-cu/tieng_dong.py <dự án>
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url'), { execFileSync } = require('child_process');
const AM_SONG = 0.09;   // nền sông (bus nền, lùi nhẹ khi có lời)
const SONG = ['songDem','doNgang','songNgang','songTren','benTren','doTren','maTren','manDo','longDo','trenDo','benCuGan','trenDoNgang','stNuoc','songChiTiet','doNgangCT','veSong','kdDo','stBenCu'];
(async () => { const DA = path.resolve(process.argv[2]);
  let ds = process.argv.slice(3).map(x => 'chuong-' + String(x).padStart(2, '0'));
  if (!ds.length) ds = fs.readdirSync(DA).filter(d => /^chuong-\d+$/.test(d) && fs.existsSync(path.join(DA, d, 'giong', 'moc.json'))).sort();
  const tj = path.join(DA, 'tieng.json'); let T = fs.existsSync(tj) ? JSON.parse(fs.readFileSync(tj, 'utf8')) : [];
  const br = await chromium.launch();
  for (const ch of ds) { const CH = path.join(DA, ch), so = +ch.split('-')[1];
    const moc = JSON.parse(fs.readFileSync(path.join(CH, 'giong', 'moc.json'), 'utf8'));
    const d = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(CH, 'giong', 'giong.mp3')]).toString();
    const pg = await br.newPage({ viewport: { width: 1920, height: 1080 } });
    await pg.goto(pathToFileURL(path.join(__dirname, 'dung', 'khung.html')).href); await pg.waitForFunction(() => window.san);
    for (const f of [path.join(DA, '..', '..', 'kenh', 'nhan-vat.js'), path.join(DA, 'bo-canh.js'), path.join(CH, 'canh.js')]) if (fs.existsSync(f)) await pg.addScriptTag({ content: fs.readFileSync(f, 'utf8') });
    const r = await pg.evaluate(([n, SONG]) => { let co = {};
      for (const k of SONG) if (typeof window[k] === 'function') { const g = window[k]; window[k] = function (...a) { co.song = 1; return g.apply(this, a); }; }
      if (typeof C === 'function') { const g = C; C = function (o, ...a) { if (o && /song|ben|do/.test(o.noi || '')) co.song = 1; return g.call(this, o, ...a); }; }
      const gn = nguoi; nguoi = function (t, x, y, s, o) { if (o && o.tay === 'cheo') co.cheo = 1; return gn.call(this, t, x, y, s, o); };
      const ra = []; for (let i = 0; i < n; i++) { co = {}; for (const u of [0.2, 0.6, 0.95]) { try { window.veKhung(i, 1 + u * 3, u, { text: '' }); } catch (e) {} } ra.push([!!co.song, !!co.cheo]); } return ra; }, [moc.length, SONG]);
    await pg.close();
    T = T.filter(x => !(['song', 'cheo'].includes(x.loai) && (x.chuong | 0) === so && x.ten.startsWith(`c${so}-`)));   // chỉ xoá mục máy gắn (c<N>-song/cheo-…); mục khai tay (c<N>b-…) giữ nguyên
    const bd = moc.map((m, i) => (i === 0 ? 0 : Math.max(0, m.bat_dau - (m.lang_truoc || 0) - 0.1))), kt = moc.map((m, i) => (i + 1 < moc.length ? bd[i + 1] : d));
    let n1 = 0, n2 = 0;
    // cảnh chèn cận (ván bến, tờ giấy, mặt nước…) nằm GIỮA hai cảnh sông = vẫn ở trên sông → nền sông không được hụt
    const tay = (i) => T.some(x => x.nen && (x.chuong | 0) === so && x.canh === i + 1 && !x.ten.startsWith(`c${so}-`));   // cảnh đã khai nền tay (chợ, làng…) thì không lấp sông
    for (let i = 1; i < r.length - 1; i++) if (!r[i][0] && !tay(i)) { let a = i - 1, b = i; while (b < r.length && !r[b][0] && !tay(b)) b++; if (b < r.length && r[a][0]) for (let j = i; j < b; j++) r[j][0] = true; i = b; }
    r.forEach(([song, cheo], i) => { const L = kt[i] - bd[i];   // trộn B: sông = NỀN liền cả cảnh (vào trước 0,5 s, gối cảnh sau 0,5 s); chèo = một dải nhịp đều cả cảnh
      if (song && !T.some(x => x.nen && (x.loai !== 'song' || !x.ten.startsWith(`c${so}-`)) && (x.chuong | 0) === so && x.canh === i + 1)) {   // cảnh đã khai nền khác (dem/tre/quan) thì không đè
        for (let o = 0; o < L - 0.3; o += 89) { const dd = Math.min(89, L - o); T.push({ ten: `c${so}-song-${i + 1}-${o}`, loai: 'song', nen: true, chuong: so, canh: i + 1, giay: +(o - 0.5).toFixed(2), dai: +(dd + 1).toFixed(2), am: AM_SONG }); n1++; } }
      if (cheo) for (let o = 0; o < L - 0.3; o += 89) { const dd = Math.min(89, L - o); T.push({ ten: `c${so}-cheo-${i + 1}-${o}`, loai: 'cheo', chuong: so, canh: i + 1, giay: o + 0.4, dai: +dd.toFixed(2), so: Math.max(1, Math.floor((dd - 0.4) / 2.6)), cach: 2.6, am: 0.14 }); n2++; } });
    console.log(`${ch}: cảnh sông ${r.filter(x => x[0]).length}, cảnh chèo ${r.filter(x => x[1]).length} → ${n1} tiếng sông, ${n2} tiếng chèo`); }
  await br.close(); fs.writeFileSync(tj + '.tam', JSON.stringify(T, null, 1)); fs.renameSync(tj + '.tam', tj); /* ghi tệp tạm rồi đổi tên: luồng khác đang trộn không đọc phải tệp dở */ console.log(`→ tieng.json · ${T.length} tiếng · tiếp: python cong-cu/tieng_dong.py <dự án>`); })();
