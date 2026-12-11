// SOÁT LỖI HÌNH — bắt buộc chạy cho mọi chương trước khi dựng video (luật: luat/HINH.md mục "Soát lỗi bắt buộc")
//   node cong-cu/soat_loi.js <thư mục chương> [cảnh đầu] [cảnh cuối]
// Làm 3 việc:
//   1. Soát mã canh.js: góc 3/4, chèo sai kiểu (tay 'cam' + mái chèo), ngồi ghế trên đò.
//   2. Vẽ từng cảnh ở 40 % và 90 %, đo khung thật của từng người (vẽ riêng lên tấm nháp):
//      đầu bị cắt mép trên · người lòi ra ngoài khung · hai người đứng cùng tầm mà cao thấp lệch (sai tỉ lệ) · lỗi chạy mã.
//      BẢNG MÀU (luat/BANG-MAU.md mục 5 + 7, khung 90 %): chưa gắn tông · độ sáng ngoài 0,15–0,55 (thường) / 0,10–0,35 (am) · đỏ tươi > 0,3 % · trắng tinh > 1 %
//      · hai vai sống khác nhau trong một cảnh mặc áo gần cùng màu · chương 00 cảnh 1 (khung đầu hook) không có điểm sáng rõ dưới đường chân trời.
//   3. Cắt ảnh phóng to quanh từng người (có cả khoảng dưới chân để xem lơ lửng) → <chương>/soat-nguoi.jpg để soi bằng mắt
//      theo bảng "Lỗi anh từng bắt" (tay thừa / nét thừa / vật che sai lớp / lơ lửng / thấy dưới nước).
// Ra: <chương>/soat-loi.txt (danh sách lỗi máy bắt, mỗi dòng: cảnh · % · lỗi) + soat-nguoi.jpg. Còn lỗi máy bắt → thoát mã 1.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url'), { execFileSync } = require('child_process');
(async () => {
  const CH = path.resolve(process.argv[2]), duAn = path.dirname(CH), loi = [], canhBao = [];
  // 1) soát mã
  const ma = fs.readFileSync(path.join(CH, 'canh.js'), 'utf8').split(/\r?\n/);
  ma.forEach((d, k) => { const n = `canh.js dòng ${k + 1}`;
    if (/goc\s*:\s*['"]thang['"]/.test(d) && !/tay\s*:\s*['"]cheo/.test(d) && !/VAI_MA\.THAM|VAI_MA\.MA|['\x22]MA_/.test(d)) canhBao.push(`${n} · người ở góc chính diện — chính diện để dành cho ma / thứ bất thường, người sống dùng 3/4 (MAY-QUAY.md)`);
    if (/t\s*[<>]=?\s*[\d.]+\s*\?\s*['"](dung|di|ngoi\w*|quy\w*|nam\w*|vaiDung)['"]/.test(d) && /dang/.test(d)) loi.push(`${n} · đổi dáng giật cục bằng t < … ? — dùng dnDoiDang / dnChuoi / hàm đã chốt (luat/DONG-TAC.md)`);
    if (/tay\s*:\s*[^,}]*t\s*[<>]=?\s*[\d.]+\s*\?/.test(d)) loi.push(`${n} · đổi tay giật cục bằng t < … ? — dùng dnTay (luat/DONG-TAC.md)`);
    if (/dang\s*:\s*['"](ngoiBet|nam|namNgua|namCo|quyKhan|quyLay|quy)['"]/.test(d) && !/dn(Chuoi|DoiDang|Lay|NgaLui)/.test(d)) canhBao.push(`${n} · dáng ngồi bệt / nằm / quỳ gọi thẳng — nếu nhân vật đổi tư thế trong cảnh thì phải qua dnChuoi / dnDoiDang / dnLay (luat/DONG-TAC.md)`);
    if ((/vat\s*:\s*[\w.]*nhang|nhangCam\(|THAP_HUONG\(/i.test(d)) && !/kieu\s*:\s*['"]huong['"]/.test(d) && !/^\s*(\/\/|const nhangCam|const THAP_HUONG)/.test(d)) loi.push(`${n} · cầm / thắp hương sai dáng — chỉ dùng { dang: 'dung', vat: VAT.nhang } + dnVai(t, t0, { lan: 3, kieu: 'huong' }) (luat/DONG-TAC.md, anh chốt: tay chắp kẹp hương giữa ngực)`);
    if (/tay\s*:\s*['"]cam['"]/.test(d) && /vat\s*:\s*[^,}]*(cheo|Cheo|maiCheo)/.test(d)) loi.push(`${n} · chèo bằng tay 'cam' + mái chèo (phải dùng tay: 'cheo')`); });
  // 2) vẽ + đo
  const moc = JSON.parse(fs.readFileSync(path.join(CH, 'giong', 'moc.json'), 'utf8'));
  const dGiong = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(CH, 'giong', 'giong.mp3')]).toString();
  const bd = moc.map((m, i) => (i === 0 ? 0 : Math.max(0, m.bat_dau - (m.lang_truoc || 0) - 0.1))), kt = moc.map((m, i) => (i + 1 < moc.length ? bd[i + 1] : dGiong));
  const a = +(process.argv[3] || 1) - 1, b = +(process.argv[4] || moc.length) - 1;
  const br = await chromium.launch({ args: ['--enable-gpu', '--use-angle=d3d11', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] }), pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }), loiJs = [];
  pg.on('pageerror', e => loiJs.push(e.message));
  await pg.goto(pathToFileURL(path.join(__dirname, 'dung', 'khung.html')).href); await pg.waitForFunction(() => window.san);
  for (const f of [path.join(duAn, '..', '..', 'kenh', 'nhan-vat.js'), path.join(duAn, 'bo-canh.js'), path.join(CH, 'canh.js')]) if (fs.existsSync(f)) await pg.addScriptTag({ content: fs.readFileSync(f, 'utf8') });
  await pg.evaluate(() => {   // bọc nguoi() (đo người không tính sào chèo): mỗi người vẽ thêm một lần lên tấm nháp cùng phép biến đổi → khung thật trên màn hình
    const nh = document.createElement('canvas'); nh.width = 1920; nh.height = 1080; const g = nh.getContext('2d', { willReadFrequently: true }), goc = nguoi;
    window.SOAT = [];
    nguoi = function (t, x, y, s, o) { const that = ctx, m = ctx.getTransform();
      try { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1920, 1080); g.setTransform(m); ctx = g; goc.call(this, t, x, y, s, o && o.tay === 'cheo' ? Object.assign({}, o, { sao: () => {} }) : o); } catch (e) {} finally { ctx = that; }
      const d = g.getImageData(0, 0, 1920, 1080).data; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let yy = 0; yy < 1080; yy += 2) for (let xx = 0; xx < 1920; xx += 2) if (d[(yy * 1920 + xx) * 4 + 3] > 40) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
      const p = m.transformPoint(new DOMPoint(x, y)), ten = (o && (o.ten || o.ma || o.id)) || '';
      window.SOAT.push({ x0, y0, x1, y1, chan: [p.x, p.y], s: s * Math.hypot(m.a, m.b), ten, dang: o && o.dang, goc: o && o.goc,
        ao: o && o.aoMau, ma: !!(o && o.daMau), ai: o ? JSON.stringify([o.mt, o.tocMau, o.gioi, o.tuoi, o.toc]) : '' });   // ai: nhận ra cùng một nhân vật (mặt + tóc)
      return goc.call(this, t, x, y, s, o); };
  });
  const daiTong = {};
  const tam = path.join(CH, '_soat'); fs.rmSync(tam, { recursive: true, force: true }); fs.mkdirSync(tam); let nAnh = 0, nNguoi = 0;
  for (let i = a; i <= b; i++) for (const f of [0.4, 0.9]) { const m = moc[i], d = kt[i] - bd[i];
    const r = await pg.evaluate(([i, t, u, mm]) => { window.SOAT = []; const c = window.CANH[i]; if (c) c._m = mm; let e = null, img = null;
      try { img = window.veKhung(i, t, u, { text: '' }); } catch (x) { e = x.message; return { e }; }
      const cv = document.getElementById('c'), nh = document.createElement('canvas'); nh.width = 192; nh.height = 108;
      const gn = nh.getContext('2d', { willReadFrequently: true }); gn.drawImage(cv, 0, 0, 192, 108); const px = gn.getImageData(0, 0, 192, 108).data;
      let V = 0, S = 0, nDo = 0, nTrang = 0; const N = px.length / 4;
      for (let k = 0; k < px.length; k += 4) { const r = px[k] / 255, g = px[k + 1] / 255, b = px[k + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), sa = mx ? (mx - mn) / mx : 0;
        V += mx; S += sa; if (px[k] >= 245 && px[k + 1] >= 245 && px[k + 2] >= 245) nTrang++;
        if (mx === r && sa > 0.65 && mx > 0.55 && (g - b) / Math.max(1e-6, mx - mn) < 0.25 && (b - g) / Math.max(1e-6, mx - mn) < 0.5) nDo++; }
      const mau = { v: V / N, s: S / N, doTuoi: nDo / N, trang: nTrang / N, tong: (c && c.tong) || window.TONG_CHUONG || 'tu_nhien', cungAo: c && c.cungAo };
      { const y0 = Math.round(1080 * 0.45), dd = cv.getContext('2d').getImageData(0, y0, 1920, 1080 - y0).data, ms = new Uint32Array(256);   // điểm sáng dưới chân trời (cho hook)
        for (let k = 0; k < dd.length; k += 4) ms[Math.max(dd[k], dd[k + 1], dd[k + 2])]++;
        let dem = 0, trung = 0; const nua = dd.length / 8; for (let v = 0; v < 256; v++) { dem += ms[v]; if (dem >= nua) { trung = v; break; } }
        const nguong = Math.max(130, Math.round(4.5 * trung)); let nS = 0; for (let v = nguong; v < 256; v++) nS += ms[v]; mau.diemSang = nS; }
      const cat = window.SOAT.filter(p => p.x1 > p.x0).map((p, k) => {   // ảnh phóng to: khung người + 25 % hai bên + 80 px dưới chân
        const w = p.x1 - p.x0, x0 = Math.max(0, p.x0 - w * 0.25), y0 = Math.max(0, p.y0 - 20), x1 = Math.min(1920, p.x1 + w * 0.25), y1 = Math.min(1080, p.y1 + 80);
        const o = document.createElement('canvas'); o.width = 300; o.height = 380; const g = o.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, 300, 380);
        const k2 = Math.min(300 / (x1 - x0), 350 / (y1 - y0)); g.drawImage(cv, x0, y0, x1 - x0, y1 - y0, (300 - (x1 - x0) * k2) / 2, 0, (x1 - x0) * k2, (y1 - y0) * k2);
        g.fillStyle = '#ffd76a'; g.font = '700 20px sans-serif'; g.fillText(`cảnh ${i + 1} · ${Math.round(u * 100)}% · người ${k + 1}`, 8, 372); return o.toDataURL('image/jpeg', 0.85); });
      return { e, img, ds: window.SOAT, cat, mau }; }, [i, d * f, f, { loiTu: m.bat_dau - bd[i], dai: d, lang: m.lang_truoc || 0 }]);
    const c = `cảnh ${i + 1} · ${Math.round(f * 100)}%`;
    if (r.e) { loi.push(`${c} · lỗi chạy mã: ${r.e}`); continue; }
    const anh = path.join(tam, `c${String(i + 1).padStart(3, '0')}-${Math.round(f * 100)}.jpg`); fs.writeFileSync(anh, Buffer.from(r.img.split(',')[1], 'base64')); nAnh++;
    if (f > 0.5) { const M = r.mau, pc = (x) => (x * 100).toFixed(1) + ' %'; daiTong[M.tong || '?'] = (daiTong[M.tong || '?'] || 0) + (kt[i] - bd[i]);
      if (!M.tong) loi.push(`${c} · bảng màu: chưa gắn tông (CANH[i].tong = 'am' — tông chính kênh, kèm mauAm(); tông cũ: lanh_toi / trung_tinh / lanh_sang / sepia / do_tram)`);
      else if (!['am', 'tu_nhien'].includes(M.tong)) loi.push(`${c} · bảng màu: tông '${M.tong}' không dùng nữa — mặc định 'tu_nhien', chỉ hook + twist dùng 'am' (luat/BANG-MAU.json)`);
      { const [lo, hi] = M.tong === 'am' ? [0.10, 0.35] : [0.15, 0.55]; if (M.v < lo || M.v > hi) loi.push(`${c} · bảng màu: độ sáng ${M.v.toFixed(2)} ngoài ${String(lo).replace('.', ',')}–${String(hi).replace('.', ',')}${M.tong === 'am' ? ' (tông am: tối gom viền, sáng gom quanh đèn)' : ' (đích 0,28)'}`); }
      if (M.doTuoi > 0.003) loi.push(`${c} · bảng màu: đỏ tươi ${pc(M.doTuoi)} khung (cấm, dùng đỏ đã rút màu #8A4A44)`);
      if (M.trang > 0.01) loi.push(`${c} · bảng màu: trắng tinh ${pc(M.trang)} khung (cấm; thu nhỏ quầng trăng / đèn, dùng trắng lạnh #DDE5E9)`); }
    const ds = r.ds.filter(p => p.x1 > p.x0);
    if (path.basename(CH) === 'chuong-00' && i === 0 && r.mau.diemSang < 1000) loi.push(`${c} · bảng màu: khung đầu hook không có điểm sáng rõ (${r.mau.diemSang} điểm sáng dưới chân trời, cần ≥ 1000) — thêm vệt trăng loáng nước loangTrang(t, x, yMặtNước) + mauAm(…, { lanh }) hoặc đèn thật (luat/BANG-MAU.md mục 5)`);
    if (f > 0.5) { const song = ds.filter(p => p.ao && !p.ma && p.x1 > 0 && p.x0 < 1920), hx = (h) => { const v = parseInt(String(h).replace('#', '').slice(0, 6), 16), f = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }, r = f(v >> 16 & 255), g = f(v >> 8 & 255), b = f(v & 255),   // mã màu → Lab (ΔE gần đúng mắt người)
        t = (x) => (x > 0.008856 ? Math.cbrt(x) : 7.787 * x + 16 / 116), X = t((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), Y = t(0.2126 * r + 0.7152 * g + 0.0722 * b), Z = t((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
      for (let p = 0; p < song.length; p++) for (let q = p + 1; q < song.length; q++) { const A = song[p], B = song[q]; if (A.ai === B.ai || !/^#?[0-9a-f]{6}/i.test(A.ao) || !/^#?[0-9a-f]{6}/i.test(B.ao)) continue;
        const [a1, a2, a3] = hx(A.ao), [b1, b2, b3] = hx(B.ao), kc = Math.hypot(a1 - b1, a2 - b2, a3 - b3);
        if (kc < 12) (r.mau.cungAo ? canhBao : loi).push(`${c} · bảng màu: hai vai khác nhau mặc áo gần cùng màu (${A.ao} / ${B.ao}, ΔE ${Math.round(kc)} < 12) — mỗi vai chính một họ màu áo (luat/BANG-MAU.md mục 3; đổi trong AO_PHIM của bo-canh.js)${r.mau.cungAo ? ' · cảnh ghi cungAo: ' + r.mau.cungAo : ''}`); } }
    ds.forEach((p, k) => { const w = p.x1 - p.x0, h = p.y1 - p.y0, ai = `người ${k + 1}${p.ten ? ' (' + p.ten + ')' : ''}`;
      if (p.y0 <= 0 && p.y1 < 1070) loi.push(`${c} · ${ai} · đầu bị cắt ở mép trên`);
      const ngoai = Math.max(0, -p.x0) + Math.max(0, p.x1 - 1920); if (w > 0 && ngoai / w > 0.3 && f > 0.5) loi.push(`${c} · ${ai} · lòi ra ngoài khung ${Math.round(ngoai / w * 100)}%`);
    });
    for (const u of r.cat) fs.writeFileSync(path.join(tam, `n${String(++nNguoi).padStart(4, '0')}.jpg`), Buffer.from(u.split(',')[1], 'base64'));
    // sai tỉ lệ: hai người cùng tầm (chân lệch < 3 % chiều cao) mà cao lệch > 25 %, cả hai thấy trọn người, cùng đứng
    for (let p = 0; p < ds.length; p++) for (let q = p + 1; q < ds.length; q++) { const A = ds[p], B = ds[q], ha = A.y1 - A.y0, hb = B.y1 - B.y0;
      if (A.y0 > 0 && B.y0 > 0 && A.y1 < 1075 && B.y1 < 1075 && Math.abs(A.y1 - B.y1) < 0.03 * Math.max(ha, hb) && Math.max(ha, hb) / Math.min(ha, hb) > 1.25 && A.dang === B.dang)
        loi.push(`${c} · người ${p + 1} và ${q + 1} đứng cùng tầm mà cao lệch ${Math.round((Math.max(ha, hb) / Math.min(ha, hb) - 1) * 100)}% (kiểm: có phải trẻ con không, không thì sai tỉ lệ)`); }
  }
  await br.close(); for (const e of new Set(loiJs)) loi.push(`lỗi trang: ${e}`);
  const tongDai = Object.values(daiTong).reduce((x, y) => x + y, 0) || 1, dongTong = 'Tông màu theo thời lượng: ' + Object.entries(daiTong).map(([k, v]) => `${k} ${Math.round(v / tongDai * 100)} %`).join(' · ') + ' (tông chính kênh: am)';
  if (nNguoi) execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(tam, 'n%04d.jpg'), '-vf', `tile=8x${Math.ceil(nNguoi / 8)}:padding=4`, '-frames:v', '1', path.join(CH, 'soat-nguoi.jpg')]);
  const bc = [`Soát lỗi ${path.basename(CH)} · cảnh ${a + 1}-${b + 1} · ${nAnh} khung · ${nNguoi} ảnh người phóng to (soat-nguoi.jpg)`, loi.length ? `MÁY BẮT ${loi.length} LỖI:` : 'Máy không bắt lỗi nào — vẫn phải soi soat-nguoi.jpg bằng mắt theo bảng "Lỗi anh từng bắt".', ...loi, ...(canhBao.length ? ['CẦN KIỂM (không chặn):', ...canhBao] : []), dongTong];
  fs.writeFileSync(path.join(CH, 'soat-loi.txt'), bc.join('\n') + '\n', 'utf8'); console.log(bc.join('\n'));
  if (!process.env.GIU) fs.rmSync(tam, { recursive: true, force: true });
  process.exit(loi.length ? 1 : 0);
})();
