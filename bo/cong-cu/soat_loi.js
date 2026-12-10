// SOÁT LỖI HÌNH — bắt buộc chạy cho mọi chương trước khi dựng video (luật: luat/HINH.md mục "Soát lỗi bắt buộc")
//   node cong-cu/soat_loi.js <thư mục chương> [cảnh đầu] [cảnh cuối]
// Làm 3 việc:
//   1. Soát mã canh.js: góc 3/4, chèo sai kiểu (tay 'cam' + mái chèo), ngồi ghế trên đò.
//   2. Vẽ từng cảnh ở 40 % và 90 %, đo khung thật của từng người (vẽ riêng lên tấm nháp):
//      đầu bị cắt mép trên · người lòi ra ngoài khung · hai người đứng cùng tầm mà cao thấp lệch (sai tỉ lệ) · lỗi chạy mã.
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
      window.SOAT.push({ x0, y0, x1, y1, chan: [p.x, p.y], s: s * Math.hypot(m.a, m.b), ten, dang: o && o.dang, goc: o && o.goc });
      return goc.call(this, t, x, y, s, o); };
  });
  const tam = path.join(CH, '_soat'); fs.rmSync(tam, { recursive: true, force: true }); fs.mkdirSync(tam); let nAnh = 0, nNguoi = 0;
  for (let i = a; i <= b; i++) for (const f of [0.4, 0.9]) { const m = moc[i], d = kt[i] - bd[i];
    const r = await pg.evaluate(([i, t, u, mm]) => { window.SOAT = []; const c = window.CANH[i]; if (c) c._m = mm; let e = null, img = null;
      try { img = window.veKhung(i, t, u, { text: '' }); } catch (x) { e = x.message; return { e }; }
      const cv = document.getElementById('c'), cat = window.SOAT.filter(p => p.x1 > p.x0).map((p, k) => {   // ảnh phóng to: khung người + 25 % hai bên + 80 px dưới chân
        const w = p.x1 - p.x0, x0 = Math.max(0, p.x0 - w * 0.25), y0 = Math.max(0, p.y0 - 20), x1 = Math.min(1920, p.x1 + w * 0.25), y1 = Math.min(1080, p.y1 + 80);
        const o = document.createElement('canvas'); o.width = 300; o.height = 380; const g = o.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, 300, 380);
        const k2 = Math.min(300 / (x1 - x0), 350 / (y1 - y0)); g.drawImage(cv, x0, y0, x1 - x0, y1 - y0, (300 - (x1 - x0) * k2) / 2, 0, (x1 - x0) * k2, (y1 - y0) * k2);
        g.fillStyle = '#ffd76a'; g.font = '700 20px sans-serif'; g.fillText(`cảnh ${i + 1} · ${Math.round(u * 100)}% · người ${k + 1}`, 8, 372); return o.toDataURL('image/jpeg', 0.85); });
      return { e, img, ds: window.SOAT, cat }; }, [i, d * f, f, { loiTu: m.bat_dau - bd[i], dai: d, lang: m.lang_truoc || 0 }]);
    const c = `cảnh ${i + 1} · ${Math.round(f * 100)}%`;
    if (r.e) { loi.push(`${c} · lỗi chạy mã: ${r.e}`); continue; }
    const anh = path.join(tam, `c${String(i + 1).padStart(3, '0')}-${Math.round(f * 100)}.jpg`); fs.writeFileSync(anh, Buffer.from(r.img.split(',')[1], 'base64')); nAnh++;
    const ds = r.ds.filter(p => p.x1 > p.x0);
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
  if (nNguoi) execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(tam, 'n%04d.jpg'), '-vf', `tile=8x${Math.ceil(nNguoi / 8)}:padding=4`, '-frames:v', '1', path.join(CH, 'soat-nguoi.jpg')]);
  const bc = [`Soát lỗi ${path.basename(CH)} · cảnh ${a + 1}-${b + 1} · ${nAnh} khung · ${nNguoi} ảnh người phóng to (soat-nguoi.jpg)`, loi.length ? `MÁY BẮT ${loi.length} LỖI:` : 'Máy không bắt lỗi nào — vẫn phải soi soat-nguoi.jpg bằng mắt theo bảng "Lỗi anh từng bắt".', ...loi, ...(canhBao.length ? ['CẦN KIỂM (không chặn):', ...canhBao] : [])];
  fs.writeFileSync(path.join(CH, 'soat-loi.txt'), bc.join('\n') + '\n', 'utf8'); console.log(bc.join('\n'));
  if (!process.env.GIU) fs.rmSync(tam, { recursive: true, force: true });
  process.exit(loi.length ? 1 : 0);
})();
