// SOÁT LIỀN MẠCH cả truyện (tầng 4.5 + 4.6 luat/SOAT.md) — chỉ đọc cảnh, không sửa gì, 0 credit
//   node cong-cu/soat_lien.js <dự án> [chuong-01 …]        (không ghi chương = mọi chương có canh.js + giong/moc.json)
// Vẽ từng cảnh ở 3 lúc (15 %, 50 %, 90 %), ghi lại MỌI lần gọi vai() / nguoi() / kdSang(): mã vai, áo, tóc, nón, đồ cầm, tay, góc, mặt, da, vị trí chân.
// LỖI (thoát mã 1):
//   · một vai đổi áo / tóc / nón giữa hai cảnh trong CÙNG chương (cố ý thì ghi CANH[i].doiDo = 'lý do' → CẦN KIỂM)
//   · ma đổi áo ở bất kỳ đâu trong truyện (một con ma một bộ áo — HINH.md)
//   · ma LÙI BẬC: đã lộ rõ mặt (mat 'matHoc' hoặc da #A9B3B7) rồi lần sau lại che (cố ý thì CANH[i].maLo = 'lý do' → CẦN KIỂM)
//   · vai dùng trong cảnh mà không có trong VAI.md · hai mã vai khác nhau mà mặt + tóc giống hệt (hai nhân vật trông như một)
// CẦN KIỂM (mở ảnh xem, ghi kết luận vào soat-lien-da-xem.txt):
//   · vai đổi áo / tóc / nón giữa hai chương (đúng nếu lời đổi ngày / dịp)
//   · đồ cầm tay chập chờn (có ở cảnh i, mất ở i+1, lại có ở i+2) · hai người đổi phía trái / phải giữa hai cảnh liền nhau (luật 180°)
//   · đổi ngày ↔ đêm giữa hai cảnh liền nhau mà chuyển cảnh không phải 'hoaCham' / 'den'
//   · chỗ ma lộ rõ mặt lần đầu (phải đúng câu twist)
// Ghi thêm mọi cử động (dnTay / dnDi / dnDoiDang / dnChuoi / dnQuay / dnGiatMinh / dnNgaLui / dnNhat / dnLay / dnVai) → <chương>/dong.json
//   [{ canh, ham, tu, den }] giây tính từ đầu cảnh — soat_video.py dùng để rút tờ cử động dong-XX.jpg (8 khung liền mỗi cử động).
// Ra: <dự án>/soat-lien.txt (+ bảng từng vai theo cảnh). kiem_soat.py đòi tệp này mới hơn mọi canh.js / bo-canh.js, không còn LỖI,
// và nếu có CẦN KIỂM thì có soat-lien-da-xem.txt mới hơn soat-lien.txt.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url'), { execFileSync } = require('child_process');
const MA_DA = ['#A9B3B7', '#6C4747'], LUC = [0.15, 0.5, 0.9];
(async () => {
  const DA = path.resolve(process.argv[2] || ''); if (!fs.existsSync(path.join(DA, 'bo-canh.js'))) { console.error('dùng: node cong-cu/soat_lien.js <dự án> [chuong-NN …]'); process.exit(2); }
  const chon = process.argv.slice(3), CH = fs.readdirSync(DA).filter(d => /^chuong-\d+$/.test(d) && (!chon.length || chon.includes(d)) && fs.existsSync(path.join(DA, d, 'canh.js')) && fs.existsSync(path.join(DA, d, 'giong', 'moc.json'))).sort();
  let nvKenh = null; for (let d = DA, k = 0; k < 6; k++, d = path.dirname(d)) { const f = path.join(d, 'kenh', 'nhan-vat.js'); if (fs.existsSync(f)) { nvKenh = f; break; } }
  const br = await chromium.launch({ args: ['--enable-gpu', '--use-angle=d3d11', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] });
  const CANH = [], loiTrang = [];   // CANH: mọi cảnh mọi chương theo thứ tự: { ch, i, text, chuyen, doiDo, maLo, ng: [...], sang: [...] }
  for (const ch of CH) {
    const D = path.join(DA, ch), moc = JSON.parse(fs.readFileSync(path.join(D, 'giong', 'moc.json'), 'utf8'));
    const dG = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(D, 'giong', 'giong.mp3')]).toString();
    const bd = moc.map((m, i) => (i === 0 ? 0 : Math.max(0, m.bat_dau - (m.lang_truoc || 0) - 0.1))), kt = moc.map((m, i) => (i + 1 < moc.length ? bd[i + 1] : dG));
    const DONG = []; const pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }); pg.on('pageerror', e => loiTrang.push(`${ch}: ${e.message}`));
    await pg.goto(pathToFileURL(path.join(__dirname, 'dung', 'khung.html')).href); await pg.waitForFunction(() => window.san);
    await pg.evaluate(() => {   // bọc vai() TRƯỚC khi nạp bộ cảnh (bộ cảnh có thể gọi vai() lúc khai)
      window.DN_KHONG_ANH = true; window.LIEN = []; window.LIEN_SANG = [];
      const goVai = vai; vai = function (ma, them) { const o = goVai(ma, them); try { o._vai = ma; } catch (e) {} return o; };
    });
    for (const f of [nvKenh, path.join(DA, 'bo-canh.js'), path.join(D, 'canh.js')]) if (f && fs.existsSync(f)) await pg.addScriptTag({ content: fs.readFileSync(f, 'utf8') + `\n//# sourceURL=${path.basename(f)}` });
    await pg.evaluate((MA_DA) => {
      const vatTen = new Map(); try { for (const [k, v] of Object.entries(VAT)) vatTen.set(v, k); } catch (e) {}
      const tenVat = (v) => (!v ? '' : vatTen.get(v) || (v.name && !/^(vat|anonymous)?$/.test(v.name) ? v.name : 'đồ tự vẽ'));
      const ghi = (kieu, o, x, y, s) => { if (!o || !o._vai) return; const m = ctx.getTransform(), p = m.transformPoint(new DOMPoint(x, y));
        const da = o.daMau ? String(o.daMau).toUpperCase() : '';
        window.LIEN.push({ kieu, vai: o._vai, ma: MA_DA.includes(da) && !o.song, ao: o.aoMau ? String(o.aoMau).toUpperCase() : '', toc: o.tocMau ? String(o.tocMau).toUpperCase() : '', mu: o.mu && !/^(khong|không|none)$/i.test(o.mu) ? o.mu : '',
          vat: tenVat(o.vat), vatTrai: tenVat(o.vatTrai), tay: o.tay || '', goc: typeof o.goc === 'number' ? 'số' : (o.goc || ''), flip: !!o.flip, mat: o.mat || '', da, x: p.x, s: s * Math.hypot(m.a, m.b),
          mt: JSON.stringify([o.mt, o.tocMau, o.toc, o.gioi, o.tuoi]) }); };
      const goNg = nguoi; nguoi = function (t, x, y, s, o) { ghi('nguoi', o, x, y, s); return goNg.apply(this, arguments); };
      if (typeof canMat === 'function') { try { const goCm = canMat; canMat = function (t, x, y, s, o) { ghi('canMat', o, x, y, s); return goCm.apply(this, arguments); }; } catch (e) { window.LIEN_KHONG_BOC = 'canMat'; } }
      window.LIEN_DONG = []; const W = { dnTay: (a) => [[a[1], a[1] + (a[4] ?? 0.6)]], dnDoiDang: (a) => [[a[1], a[1] + (a[4] ?? 1.1)]], dnQuay: (a) => [[a[1], a[1] + (a[4] ?? 0.8)]],
        dnDi: (a) => [[a[3], a[4]]], dnGiatMinh: (a) => [[a[1] - 0.1, a[1] + 1.2]], dnNgaLui: (a) => [[a[1], a[1] + 0.6 + ((a[2] || {}).lan ?? 3) * 0.55]], dnNhat: (a) => [[a[1], a[1] + 2.4]],
        dnLay: (a) => [[a[1], a[1] + ((a[2] || {}).nhip ?? 2.6)]], dnVai: (a) => [[a[1], a[1] + ((a[2] || {}).len ?? 0.8) + ((a[2] || {}).nhip ?? 1.7)]],
        dnChuoi: (a) => (Array.isArray(a[1]) ? a[1].slice(1).map(x => [x[0], x[0] + (x[2] ?? a[2] ?? 1.1)]) : []) };
      for (const [ten, f] of Object.entries(W)) { if (typeof window[ten] !== 'function') continue; const go = window[ten];
        try { window[ten] = function () { try { for (const w of f(arguments)) if (isFinite(w[0]) && isFinite(w[1]) && w[1] > w[0]) window.LIEN_DONG.push([ten, w[0], w[1]]); } catch (e) {} return go.apply(this, arguments); }; } catch (e) {} }
      if (typeof kdSang === 'function') { try { const goS = kdSang; kdSang = function (khoa) { window.LIEN_SANG.push(String(khoa)); return goS.apply(this, arguments); }; } catch (e) {} }
    }, MA_DA);
    for (let i = 0; i < moc.length; i++) {
      const c = { ch, i, text: moc[i].text || '', ng: [], sang: new Set() };
      for (const u of LUC) {
        const r = await pg.evaluate(([i, t, u, mm]) => { window.LIEN = []; window.LIEN_SANG = []; window.LIEN_DONG = []; const c = (window.CANH || [])[i]; if (c) c._m = mm;
          let e = null; try { window.veKhung(i, t, u, { text: '' }); } catch (x) { e = x.message; }
          return { e, ng: window.LIEN, sang: window.LIEN_SANG, dong: window.LIEN_DONG, meta: c ? { chuyen: c.chuyen || '', doiDo: c.doiDo || '', maLo: c.maLo || '' } : {} }; },
          [i, (kt[i] - bd[i]) * u, u, { loiTu: moc[i].bat_dau - bd[i], dai: kt[i] - bd[i], lang: moc[i].lang_truoc || 0 }]);
        if (r.e) loiTrang.push(`${ch} cảnh ${i + 1}: ${r.e}`);
        r.ng.forEach(n => { n.u = u; c.ng.push(n); }); r.sang.forEach(s => c.sang.add(s)); Object.assign(c, r.meta); (c.dongTho = c.dongTho || []).push(...(r.dong || []));
      }
      c.sang = [...c.sang]; CANH.push(c);
      { const dai = kt[i] - bd[i], ds = c.dongTho.map(([h, a, b]) => [h, Math.max(0, a), Math.min(dai, b)]).filter(([, a, b]) => b - a > 0.05).sort((x, y) => x[1] - y[1]), gop = [];   // gộp cử động chồng nhau
        for (const [h, a, b] of ds) { const g = gop[gop.length - 1]; if (g && a <= g.den + 0.15) { g.den = Math.max(g.den, b); if (!g.ham.includes(h)) g.ham.push(h); } else gop.push({ canh: i, ham: [h], tu: a, den: b }); }
        DONG.push(...gop.map(g => ({ canh: g.canh, ham: g.ham.join('+'), tu: +g.tu.toFixed(2), den: +g.den.toFixed(2) }))); delete c.dongTho; }
    }
    fs.writeFileSync(path.join(D, 'dong.json'), JSON.stringify(DONG, null, 0).replace(/\},\{/g, '},\n{') + '\n', 'utf8');
    await pg.close(); process.stdout.write(`  đã vẽ ${ch}: ${moc.length} cảnh\n`);
  }
  await br.close();

  // ---------------------------------------------------------------- phân tích
  const LOI = [], KIEM = [], ten = (c) => `${c.ch} cảnh ${c.i + 1}`, trich = (c) => `«${c.text.slice(0, 60)}${c.text.length > 60 ? '…' : ''}»`;
  const khoa = (n) => n.vai + (n.ma ? ' (ma)' : '');
  const nhom = (c) => { const m = new Map(); for (const n of c.ng) { const k = khoa(n); if (!m.has(k)) m.set(k, []); m.get(k).push(n); } return m; };
  const tap = (ds, f) => [...new Set(ds.map(f).filter(Boolean))];
  // 1. áo / tóc / nón theo vai
  const vet = new Map();   // khoá vai → lần xuất hiện cuối { c, ao, toc, mu }
  const bang = new Map();  // khoá vai → [ "ch cảnh: áo · đồ" ]
  for (const c of CANH) for (const [k, ds] of nhom(c)) {
    const ao = tap(ds, n => n.ao).join('/'), toc = tap(ds, n => n.toc).join('/'), mu = tap(ds, n => n.mu).join('/'), vat = tap(ds, n => n.vat || n.vatTrai).join('/');
    if (!bang.has(k)) bang.set(k, []); bang.get(k).push(`${c.ch.slice(-2)}·${c.i + 1}: áo ${ao || '-'}${mu ? ' nón ' + mu : ''}${vat ? ' cầm ' + vat : ''}${tap(ds, n => n.mat).includes('matHoc') || tap(ds, n => n.da).includes('#A9B3B7') && ds[0].ma ? ' LỘ MẶT' : ''}`);
    const tr = vet.get(k);
    if (tr) { const doi = []; if (ao && tr.ao && ao !== tr.ao) doi.push(`áo ${tr.ao} → ${ao}`); if (toc && tr.toc && toc !== tr.toc) doi.push(`tóc ${tr.toc} → ${toc}`); if (mu !== tr.mu) doi.push(`nón '${tr.mu || 'không'}' → '${mu || 'không'}'`);
      if (doi.length) { const s = `${k}: ${doi.join(', ')} — từ ${ten(tr.c)} sang ${ten(c)} ${trich(c)}`;
        if (ds[0].ma && doi.some(x => x.startsWith('áo'))) (c.doiDo ? KIEM : LOI).push(`MA ĐỔI ÁO · ${s}${c.doiDo ? ' · doiDo: ' + c.doiDo : ''} (một con ma một bộ áo — HINH.md)`);
        else if (tr.c.ch === c.ch && !c.doiDo) LOI.push(`ĐỔI ĐỒ GIỮA CẢNH · ${s} (cố ý thì ghi CANH[${c.i}].doiDo = 'lý do')`);
        else KIEM.push(`đổi đồ ${tr.c.ch === c.ch ? 'có lý do (' + c.doiDo + ')' : 'giữa hai chương'} · ${s}`); } }
    vet.set(k, { c, ao: ao || (tr && tr.ao), toc: toc || (tr && tr.toc), mu });
  }
  // 2. ma lộ mặt: chỉ tăng
  let daLo = null;
  for (const c of CANH) for (const n of c.ng.filter(n => n.ma)) {
    const lo = n.mat === 'matHoc' || n.da === '#A9B3B7';
    if (lo && !daLo) { daLo = c; KIEM.push(`MA LỘ RÕ MẶT LẦN ĐẦU ở ${ten(c)} ${trich(c)} — phải đúng câu twist (lật 2), không sớm hơn`); }
    if (!lo && daLo && (c !== daLo) && !c._baoLui) { c._baoLui = 1; (c.maLo ? KIEM : LOI).push(`MA LÙI BẬC ở ${ten(c)} ${trich(c)}: đã lộ rõ mặt từ ${ten(daLo)} mà lần này che / nhoè (${n.goc === 'lung' ? 'quay lưng' : 'mặt ' + (n.mat || 'binh') + ', da ' + (n.da || '?')})${c.maLo ? ' · maLo: ' + c.maLo : ' — sau twist giữ lộ mặt tới hết (HINH.md); cố ý thì ghi CANH[' + c.i + '].maLo'}`); }
  }
  // 3. diễn viên: vai có trong VAI.md · hai vai khác nhau mặt + tóc giống hệt
  const vaiMd = path.join(DA, 'VAI.md'), coVai = fs.existsSync(vaiMd) ? new Set([...fs.readFileSync(vaiMd, 'utf8').matchAll(/`([A-Z][A-Z0-9_]+)`/g)].map(m => m[1])) : null;
  const dung = new Map(); for (const c of CANH) for (const n of c.ng) { if (!dung.has(n.vai)) dung.set(n.vai, { c, mt: new Set() }); dung.get(n.vai).mt.add(n.mt); }
  if (!coVai) KIEM.push('dự án chưa có VAI.md (nhân vật → mã vai) — HINH.md: mỗi dự án phải có');
  else for (const [v, x] of dung) if (!coVai.has(v)) LOI.push(`vai ${v} dùng từ ${ten(x.c)} mà không có trong VAI.md — khai vào VAI.md (một mã vai một nhân vật)`);
  const ds = [...dung.entries()]; for (let p = 0; p < ds.length; p++) for (let q = p + 1; q < ds.length; q++) { const chung = [...ds[p][1].mt].filter(m => ds[q][1].mt.has(m));
    if (chung.length) LOI.push(`hai vai ${ds[p][0]} và ${ds[q][0]} có mặt + tóc giống hệt — hai nhân vật trông như một người (HINH.md)`); }
  // 4. đồ cầm tay chập chờn · 5. đổi phía trái/phải · 6. ngày ↔ đêm
  const dem = (s) => (s.some(k => /dem|toi|khuya|trang/i.test(k)) ? 'đêm' : s.some(k => /ngay|trua|chieu|sang|suong/i.test(k)) ? 'ngày' : '');
  for (let k = 0; k + 1 < CANH.length; k++) { const A = CANH[k], B = CANH[k + 1], C = CANH[k + 2]; if (A.ch !== B.ch) continue;
    const gA = nhom(A), gB = nhom(B), gC = C && C.ch === A.ch ? nhom(C) : null;
    for (const [v, ds] of gA) { const vA = tap(ds, n => n.vat).join('/'), b = gB.get(v), c = gC && gC.get(v);
      if (vA && b && c && !tap(b, n => n.vat).length && tap(c, n => n.vat).join('/') === vA) KIEM.push(`đồ chập chờn · ${v} cầm '${vA}' ở ${ten(A)}, mất ở ${ten(B)} ${trich(B)}, lại có ở ${ten(C)}`); }
    const hai = [...gA.keys()].filter(v => gB.has(v) && !v.includes('(ma)'));
    if (hai.length >= 2) { const xA = (v) => gA.get(v).reduce((s, n) => s + n.x, 0) / gA.get(v).length, xB = (v) => gB.get(v).reduce((s, n) => s + n.x, 0) / gB.get(v).length;
      for (let p = 0; p < hai.length; p++) for (let q = p + 1; q < hai.length; q++) { const u = hai[p], w = hai[q];
        if (Math.abs(xA(u) - xA(w)) > 120 && Math.abs(xB(u) - xB(w)) > 120 && Math.sign(xA(u) - xA(w)) !== Math.sign(xB(u) - xB(w))) KIEM.push(`đổi phía · ${u} và ${w} đổi chỗ trái / phải từ ${ten(A)} sang ${ten(B)} ${trich(B)} — luật 180°: thoại cắt qua lại giữ mỗi người một phía`); } }
    const dA = dem(A.sang), dB = dem(B.sang);
    if (dA && dB && dA !== dB && !['hoaCham', 'den'].includes(B.chuyen)) KIEM.push(`${dA} → ${dB} từ ${ten(A)} sang ${ten(B)} ${trich(B)} mà chuyển cảnh là '${B.chuyen || 'hoa'}' — trôi thời gian dùng 'hoaCham' / 'den' (MAY-QUAY.md), hoặc lời không đổi giờ thì cảnh sai giờ`);
  }
  for (const e of new Set(loiTrang)) LOI.push(`lỗi chạy mã: ${e}`);
  const bc = [`Soát liền mạch ${path.basename(DA)} · ${CH.length} chương · ${CANH.length} cảnh × ${LUC.length} lúc · ${dung.size} vai`,
    LOI.length ? `MÁY BẮT ${LOI.length} LỖI:` : 'Máy không bắt lỗi liền mạch nào.', ...LOI.map(x => ' - ' + x),
    ...(KIEM.length ? [`CẦN KIỂM ${KIEM.length} CHỖ (mở tờ soát video đúng cảnh, ghi kết luận từng dòng vào soat-lien-da-xem.txt):`, ...KIEM.map(x => ' - ' + x)] : []),
    '', 'BẢNG TỪNG VAI THEO CẢNH (chương·cảnh: áo · nón · đồ cầm):', ...[...bang.entries()].map(([k, d]) => `${k}\n   ${d.join('\n   ')}`)];
  fs.writeFileSync(path.join(DA, 'soat-lien.txt'), bc.join('\n') + '\n', 'utf8');
  console.log(bc.slice(0, 3 + LOI.length + (KIEM.length ? KIEM.length + 1 : 0)).join('\n') + `\n→ ${path.join(DA, 'soat-lien.txt')}`);
  process.exit(LOI.length ? 1 : 0);
})().catch(e => { console.error('⛔', e.message); process.exit(1); });
