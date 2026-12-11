// SOÁT LỖI HÌNH — bắt buộc chạy cho mọi chương trước khi dựng video (luật: luat/HINH.md mục "Soát lỗi bắt buộc")
//   node cong-cu/soat_loi.js <thư mục chương> [cảnh đầu] [cảnh cuối] [--thua]   (--thua = chỉ 2 lúc như cũ, để thử nhanh; cổng kiem_soat chạy bản dày)
// Làm 3 việc:
//   1. Soát mã canh.js: góc 3/4, chèo sai kiểu (tay 'cam' + mái chèo), ngồi ghế trên đò.
//   2. Vẽ từng cảnh ở 9 lúc (10 · 20 · … · 90 %), đo khung thật của từng người (vẽ riêng lên tấm nháp) — đo hình ở cả 9 lúc, màu + ảnh phóng to ở 40 % và 90 %:
//      đầu bị cắt mép trên · người lòi ra ngoài khung > 30 % từ lúc 60 % (cố ý thì CANH[i].raKhung = 'lý do' → CẦN KIỂM) · hai người đứng cùng tầm mà cao thấp lệch (sai tỉ lệ) · lỗi chạy mã.
//      BẢNG MÀU (luat/BANG-MAU.md mục 5 + 7, khung 90 %): chưa gắn tông · độ sáng ngoài 0,15–0,55 (thường) / 0,10–0,35 (am) · đỏ tươi > 0,3 % · trắng tinh > 1 %
//      · hai vai sống khác nhau trong một cảnh mặc áo gần cùng màu · chương 00 cảnh 1 (khung đầu tiên, 40 %, 90 %) không có điểm sáng rõ dưới đường chân trời
//      · ống tay áo / áo vẽ tay trong canh.js không khớp áo vai nào đã vẽ trong chương · da lạnh cũ #B2BDC2 / #B7BBBE vẽ tay trong canh.js / bo-canh.js (dùng DA_SONG()).
//   3. Cắt ảnh phóng to quanh từng người (có cả khoảng dưới chân để xem lơ lửng) → <chương>/soat-nguoi.jpg để soi bằng mắt
//      theo bảng "Lỗi anh từng bắt" (tay thừa / nét thừa / vật che sai lớp / lơ lửng / thấy dưới nước).
// Ra: <chương>/soat-loi.txt (danh sách lỗi máy bắt, mỗi dòng: cảnh · % · lỗi) + soat-nguoi.jpg. Còn lỗi máy bắt → thoát mã 1.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url'), { execFileSync } = require('child_process');
(async () => {
  const CH = path.resolve(process.argv[2]), duAn = path.dirname(CH), loi = [], canhBao = [];
  // 1) soát mã
  const ma = fs.readFileSync(path.join(CH, 'canh.js'), 'utf8').split(/\r?\n/), tayAo = [];   // tayAo: màu áo / ống tay áo vẽ tay trong canh.js → phải khớp áo một vai đã vẽ trong chương
  for (const [ten, dong] of [['canh.js', ma], ['bo-canh.js', fs.existsSync(path.join(duAn, 'bo-canh.js')) ? fs.readFileSync(path.join(duAn, 'bo-canh.js'), 'utf8').split(/\r?\n/) : []]])   // da người sống vẽ tay phải ấm (luat/BANG-MAU.md mục 3)
    dong.forEach((d, k) => { const m = !/^\s*\/\//.test(d) && d.replace(/\/\/.*$/, '').match(/['"]#(B2BDC2|B7BBBE)['"]/i); if (m) loi.push(`${ten} dòng ${k + 1} · bảng màu: da lạnh cũ #${m[1].toUpperCase()} vẽ tay — da người sống dùng DA_SONG() (ngày #C9BDAD, đêm #D6BB9C); da ma dùng #A9B3B7`); });
  const hang = {}; ma.forEach(d => { for (const m of d.matchAll(/\b(AO_\w+)\s*=\s*['"](#[0-9a-f]{6})['"]/gi)) hang[m[1]] = m[2]; });
  ma.forEach((d, k) => { if (/^\s*\/\//.test(d)) return; const them = (h) => tayAo.push({ dong: k + 1, mau: h.toUpperCase() });
    for (const m of d.matchAll(/ongTayAo\(\s*(?:[^,()]+(?:\([^()]*\))?[^,()]*,\s*){5}(['"]#[0-9a-f]{6}['"]|\w+)/gi)) { const v = m[1].replace(/['"]/g, ''); if (v[0] === '#') them(v); else if (hang[v]) them(hang[v]); }
    for (const m of d.matchAll(/\bAO_\w+\s*=\s*['"](#[0-9a-f]{6})['"]/gi)) them(m[1]);
    for (const m of d.matchAll(/\bao\s*[:=]\s*(?:[\w.]+\s*\|\|\s*)?['"](#[0-9a-f]{6})['"]/gi)) them(m[1]);
    if (/ống\s*tay|tay\s*áo/i.test(d)) for (const m of d.matchAll(/fillStyle\s*=\s*['"](#[0-9a-f]{6})['"]/gi)) them(m[1]); });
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
  const AV = process.argv.filter(x => !x.startsWith('--')), THUA = process.argv.includes('--thua');
  const a = +(AV[3] || 1) - 1, b = +(AV[4] || moc.length) - 1;
  const br = await chromium.launch({ args: ['--enable-gpu', '--use-angle=d3d11', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] }), pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }), loiJs = [];
  pg.on('pageerror', e => loiJs.push(e.message));
  await pg.goto(pathToFileURL(path.join(__dirname, 'dung', 'khung.html')).href); await pg.waitForFunction(() => window.san);
  for (const f of [path.join(duAn, '..', '..', 'kenh', 'nhan-vat.js'), path.join(duAn, 'bo-canh.js'), path.join(CH, 'canh.js')]) if (fs.existsSync(f)) await pg.addScriptTag({ content: fs.readFileSync(f, 'utf8') });
  const BANG = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'luat', 'BANG-MAU.json'), 'utf8')), up = (h) => String(h).toUpperCase(), laMa = (h) => /^#[0-9a-f]{6}$/i.test(h || '');
  const [BANG_AO, BANG_DA] = await pg.evaluate((B) => {   // bảng màu áo / da được phép = tủ đồ + dàn diễn viên + BANG-MAU.json (đổi màu mới phải ghi vào đây, anh duyệt)
    const ao = new Set(), up = (h) => String(h).toUpperCase(), hx = (h) => /^#[0-9a-f]{6}$/i.test(h || '');
    const gom = (o) => { if (o && typeof o === 'object') for (const v of Object.values(o)) if (v && hx(v.aoMau)) ao.add(up(v.aoMau)); };
    try { gom(DAN_GOC); } catch (e) {} try { gom(DAN); } catch (e) {} try { gom(TU_DO); } catch (e) {}
    const nv = B.nhan_vat; Object.values(nv.vai || {}).forEach(v => Object.values(v).forEach(h => hx(h) && ao.add(up(h))));
    Object.keys(nv).filter(k => k.startsWith('ao_mau_phim')).forEach(k => Object.values(nv[k]).forEach(h => hx(h) && ao.add(up(h))));
    const da = [nv.da_goc, ...(nv.da_dao_dong || []), ...Object.values(nv.da_dem || {}), nv.da_ma, (nv.vai.ma || {}).tay, '#D0C6B8', '#C9BDAD', '#C1B3A2'].filter(hx).map(up);
    return [[...ao], [...new Set(da)]]; }, BANG);
  await pg.evaluate(() => {   // bọc nguoi() (đo người không tính sào chèo; tấm nháp rộng thêm LE mỗi bên để đo cả phần người lòi ra ngoài khung): mỗi người vẽ thêm một lần lên tấm nháp cùng phép biến đổi → khung thật trên màn hình
    const nh = document.createElement('canvas'); nh.width = 1920; nh.height = 1080; const g = nh.getContext('2d', { willReadFrequently: true }), goc = nguoi;
    const LE = 960, nh2 = document.createElement('canvas'); nh2.width = 1920 + 2 * LE; nh2.height = 1080; const g2 = nh2.getContext('2d', { willReadFrequently: true });
    window.SOAT = [];
    nguoi = function (t, x, y, s, o) { const that = ctx, m = ctx.getTransform();
      const ve = (gg, M) => { const that = ctx; try { gg.setTransform(1, 0, 0, 1, 0, 0); gg.clearRect(0, 0, gg.canvas.width, 1080); gg.setTransform(M); ctx = gg; goc.call(this, t, x, y, s, o && o.tay === 'cheo' ? Object.assign({}, o, { sao: () => {} }) : o); } catch (e) {} finally { ctx = that; } };
      ve(g, m);
      const d = g.getImageData(0, 0, 1920, 1080).data; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let yy = 0; yy < 1080; yy += 2) for (let xx = 0; xx < 1920; xx += 2) if (d[(yy * 1920 + xx) * 4 + 3] > 40) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
      let rx0 = x0, rx1 = x1; if (x1 >= x0 && (x0 <= 2 || x1 >= 1916)) { ve(g2, new DOMMatrix([m.a, m.b, m.c, m.d, m.e + LE, m.f])); const d2 = g2.getImageData(0, 0, 1920 + 2 * LE, 1080).data, RW = 1920 + 2 * LE; rx0 = 1e9; rx1 = -1e9;   // chạm mép khung: vẽ lại lên tấm nháp rộng để đo phần lòi ra ngoài
        for (let yy = 0; yy < 1080; yy += 4) for (let xx = 0; xx < RW; xx += 2) if (d2[(yy * RW + xx) * 4 + 3] > 40) { if (xx < rx0) rx0 = xx; if (xx > rx1) rx1 = xx; } rx0 -= LE; rx1 -= LE; }
      const mask = new Uint8Array(480 * 270), mrgb = new Uint8Array(480 * 270 * 3); for (let yy = 0; yy < 270; yy++) for (let xx = 0; xx < 480; xx++) { const k = ((yy * 4 + 2) * 1920 + xx * 4 + 2) * 4; if (d[k + 3] > 120) { mask[yy * 480 + xx] = 1; mrgb[(yy * 480 + xx) * 3] = d[k]; mrgb[(yy * 480 + xx) * 3 + 1] = d[k + 1]; mrgb[(yy * 480 + xx) * 3 + 2] = d[k + 2]; } }   // mặt nạ người (lưới 4 px) cho đo tách nền / độ chói
      const p = m.transformPoint(new DOMPoint(x, y)), ten = (o && (o.ten || o.ma || o.id)) || '';
      window.SOAT.push({ x0, y0, x1, y1, rx0, rx1, chan: [p.x, p.y], s: s * Math.hypot(m.a, m.b), ten, dang: o && o.dang, goc: o && o.goc,
        ao: o && o.aoMau, ma: !!(o && o.daMau), da: o && o.daMau, mask, mrgb, ai: o ? JSON.stringify([o.mt, o.tocMau, o.gioi, o.tuoi, o.toc]) : '' });   // ai: nhận ra cùng một nhân vật (mặt + tóc)
      return goc.call(this, t, x, y, s, o); };
  });
  const daiTong = {};
  const tam = path.join(CH, '_soat'); fs.rmSync(tam, { recursive: true, force: true }); fs.mkdirSync(tam); let nAnh = 0, nNguoi = 0;
  const laHook = path.basename(CH) === 'chuong-00', aoDaVe = new Set();   // aoDaVe: màu áo mọi người đã vẽ trong chương (cho soát ống tay áo)
  for (let i = a; i <= b; i++) { const CHINH = laHook && i === 0 ? [0.02, 0.4, 0.9] : [0.4, 0.9];   // hook: soát cả khung đầu tiên
   for (const f of (THUA ? CHINH : [...new Set([...CHINH, 0.1, 0.2, 0.3, 0.5, 0.6, 0.7, 0.8])].sort((x, y) => x - y))) { const m = moc[i], d = kt[i] - bd[i], phu = !CHINH.includes(f);   // phu: lúc đo thêm, chỉ đo hình (không màu, không ảnh)
    const r = await pg.evaluate(([i, t, u, mm, phu]) => { window.SOAT = []; const c = window.CANH[i]; if (c) c._m = mm; let e = null, img = null;
      try { window.DN_KHONG_ANH = phu; img = window.veKhung(i, t, u, { text: '' }); } catch (x) { e = x.message; return { e }; } finally { window.DN_KHONG_ANH = false; }
      if (phu) return { e, raKhung: c && c.raKhung, ds: window.SOAT.map(p => Object.assign({}, p, { mask: undefined, mrgb: undefined })) };
      const cv = document.getElementById('c'), nh = document.createElement('canvas'); nh.width = 192; nh.height = 108;
      const gn = nh.getContext('2d', { willReadFrequently: true }); gn.drawImage(cv, 0, 0, 192, 108); const px = gn.getImageData(0, 0, 192, 108).data;
      let V = 0, S = 0, nDo = 0, nTrang = 0; const N = px.length / 4;
      for (let k = 0; k < px.length; k += 4) { const r = px[k] / 255, g = px[k + 1] / 255, b = px[k + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), sa = mx ? (mx - mn) / mx : 0;
        V += mx; S += sa; if (px[k] >= 245 && px[k + 1] >= 245 && px[k + 2] >= 245) nTrang++;
        if (mx === r && sa > 0.65 && mx > 0.55 && (g - b) / Math.max(1e-6, mx - mn) < 0.25 && (b - g) / Math.max(1e-6, mx - mn) < 0.5) nDo++; }
      const DO = (() => {   // đo trên khung cuối: tách nền từng người, mảng chói ngoài người, mảng đen kịt
        const P = cv.getContext('2d').getImageData(0, 0, 1920, 1080).data, L = new Float32Array(480 * 270), A = new Float32Array(480 * 270), B = new Float32Array(480 * 270);
        const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }, t = (x) => (x > 0.008856 ? Math.cbrt(x) : 7.787 * x + 16 / 116);
        const lab = (r, g, b) => { r = lin(r); g = lin(g); b = lin(b); const X = t((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), Y = t(0.2126 * r + 0.7152 * g + 0.0722 * b), Z = t((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
        let nDen = 0; for (let yy = 0; yy < 270; yy++) for (let xx = 0; xx < 480; xx++) { const k = ((yy * 4 + 2) * 1920 + xx * 4 + 2) * 4, q = yy * 480 + xx, [l, a2, b2] = lab(P[k], P[k + 1], P[k + 2]);
          L[q] = l; A[q] = a2; B[q] = b2; if (Math.max(P[k], P[k + 1], P[k + 2]) < 12) nDen++; }
        const ngs = window.SOAT.filter(p => p.x1 > p.x0), hop = new Uint8Array(480 * 270); ngs.forEach(p => { for (let k = 0; k < hop.length; k++) if (p.mask[k]) hop[k] = 1; });
        const am = (h) => { if (!h || !/^#?[0-9a-f]{6}/i.test(h)) return true; const v = parseInt(String(h).replace('#', '').slice(0, 6), 16); return ((v >> 16) & 255) >= (v & 255); };
        const nguoi = ngs.map((p, k) => { let n = 0, sp = 0; const ds = [];
          for (let q = 0; q < p.mask.length; q++) if (p.mask[q]) { n++; sp += L[q]; ds.push(L[q]); }
          if (n < 300) return null; ds.sort((a, b) => a - b);
          const w = (p.x1 - p.x0) / 4, h = (p.y1 - p.y0) / 4, bx0 = Math.max(0, Math.floor(p.x0 / 4 - Math.max(5, 0.3 * w))), bx1 = Math.min(479, Math.ceil(p.x1 / 4 + Math.max(5, 0.3 * w))), by0 = Math.max(0, Math.floor(p.y0 / 4 - 0.1 * h)), by1 = Math.min(269, Math.ceil(p.y1 / 4 + 0.05 * h));
          let nb = 0, sb = 0; for (let yy = by0; yy <= by1; yy++) for (let xx = bx0; xx <= bx1; xx++) { const q = yy * 480 + xx; if (!hop[q]) { nb++; sb += L[q]; } }
          // viền bóng người: vòng ngoài (cách mép 2–4 ô = 8–16 px, không dính người khác) và vòng trong (sâu 3–6 ô, qua khỏi nét viền đen)
          const X0 = Math.max(0, Math.floor(p.x0 / 4) - 6), X1 = Math.min(479, Math.ceil(p.x1 / 4) + 6), Y0 = Math.max(0, Math.floor(p.y0 / 4) - 6), Y1 = Math.min(269, Math.ceil(p.y1 / 4) + 6), W = X1 - X0 + 1, H = Y1 - Y0 + 1;
          const kc = new Int16Array(W * H).fill(99); for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) if (!p.mask[(Y0 + yy) * 480 + X0 + xx]) kc[yy * W + xx] = 0;   // kc: khoảng cách (ô) từ trong người ra mép
          for (let lan = 0; lan < 8; lan++) for (let yy = 1; yy < H - 1; yy++) for (let xx = 1; xx < W - 1; xx++) { const q = yy * W + xx; if (kc[q]) kc[q] = Math.min(kc[q], kc[q - 1] + 1, kc[q + 1] + 1, kc[q - W] + 1, kc[q + W] + 1); }
          const ng = new Int16Array(W * H).fill(99); for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) if (p.mask[(Y0 + yy) * 480 + X0 + xx]) ng[yy * W + xx] = 0;   // ng: khoảng cách từ ngoài vào mép
          for (let lan = 0; lan < 5; lan++) for (let yy = 1; yy < H - 1; yy++) for (let xx = 1; xx < W - 1; xx++) { const q = yy * W + xx; if (ng[q]) ng[q] = Math.min(ng[q], ng[q - 1] + 1, ng[q + 1] + 1, ng[q - W] + 1, ng[q + W] + 1); }
          const vt = [[], [], []], vn = [[], [], []]; let nVt = 0, nThay = 0;
          for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) { const q = yy * W + xx, Q = (Y0 + yy) * 480 + X0 + xx;
            if (kc[q] >= 3 && kc[q] <= 6) { nVt++; const [l0, a0, b0] = lab(p.mrgb[Q * 3], p.mrgb[Q * 3 + 1], p.mrgb[Q * 3 + 2]);
              if (Math.hypot(l0 - L[Q], a0 - A[Q], b0 - B[Q]) < 30) { nThay++; vt[0].push(L[Q]); vt[1].push(A[Q]); vt[2].push(B[Q]); } }   // chỉ lấy chỗ người THẤY được (không bị nước / đồ vật che)
            else if (ng[q] >= 2 && ng[q] <= 4 && !hop[Q]) { vn[0].push(L[Q]); vn[1].push(A[Q]); vn[2].push(B[Q]); } }
          const giua1 = (a) => { if (!a.length) return null; a.sort((u, v) => u - v); return a[a.length >> 1]; }, giua = (v) => (v[0].length ? v.map(giua1) : null);
          const mIn = giua(vt), mOut = giua(vn), tach = mIn && mOut ? Math.hypot(mIn[0] - mOut[0], mIn[1] - mOut[1], mIn[2] - mOut[2]) : null;
          return { k, ten: p.ten, song: !p.da || !['#A9B3B7', '#6C4747'].includes(String(p.da).toUpperCase()), da: p.da, n, Lp: sp / n, p90: ds[Math.floor(ds.length * 0.9)], max: ds[ds.length - 1], Lb: nb ? sb / nb : null, vTrong: mIn && mIn[0], vNgoai: mOut && mOut[0], tach, thay: nVt ? nThay / nVt : 0 }; }).filter(Boolean);
        const song = nguoi.filter(x => x.song), dinh = song.length ? Math.max(...song.map(x => x.p90)) : null;
        const dinhMax = song.length ? Math.max(...song.map(x => x.max)) : null;
        let nChoi = 0, nChoiDuoi = 0, nTrang = 0, nHon = 0, nSan = 0; for (let q = 0; q < L.length; q++) if (!hop[q]) { if (dinh != null && L[q] > dinh + 8) { nChoi++; if (q >= 480 * 81) nChoiDuoi++; } if (L[q] > 85) nTrang++; if (dinhMax != null && L[q] > dinhMax) nHon++; if (dinh != null && q >= 480 * 108 && L[q] >= Math.max(dinh - 3, 72)) nSan++; }
        return { nguoi, dinh, dinhMax, dem: !!window.KD_DEM_TRE, choi: nChoi / L.length, choiDuoi: nChoiDuoi / L.length, trang85: nTrang / L.length, honNguoi: nHon / L.length, sanSang: nSan / L.length, den: nDen / L.length };
      })();
      const mau = { do: DO, v: V / N, s: S / N, doTuoi: nDo / N, trang: nTrang / N, tong: (c && c.tong) || window.TONG_CHUONG || 'tu_nhien', cungAo: c && c.cungAo, chimNen: c && c.chimNen };
      { const y0 = Math.round(1080 * 0.45), dd = cv.getContext('2d').getImageData(0, y0, 1920, 1080 - y0).data, ms = new Uint32Array(256);   // điểm sáng dưới chân trời (cho hook)
        for (let k = 0; k < dd.length; k += 4) ms[Math.max(dd[k], dd[k + 1], dd[k + 2])]++;
        let dem = 0, trung = 0; const nua = dd.length / 8; for (let v = 0; v < 256; v++) { dem += ms[v]; if (dem >= nua) { trung = v; break; } }
        const nguong = Math.max(130, Math.round(4.5 * trung)); let nS = 0; for (let v = nguong; v < 256; v++) nS += ms[v]; mau.diemSang = nS;
        const dk = cv.getContext('2d').getImageData(0, 0, 1920, 1080).data; let nK = 0; for (let k = 0; k < dk.length; k += 4) if (Math.max(dk[k], dk[k + 1], dk[k + 2]) >= nguong) nK++; mau.diemSangKhung = nK; }
      const cat = window.SOAT.filter(p => p.x1 > p.x0).map((p, k) => {   // ảnh phóng to: khung người + 25 % hai bên + 80 px dưới chân
        const w = p.x1 - p.x0, x0 = Math.max(0, p.x0 - w * 0.25), y0 = Math.max(0, p.y0 - 20), x1 = Math.min(1920, p.x1 + w * 0.25), y1 = Math.min(1080, p.y1 + 80);
        const o = document.createElement('canvas'); o.width = 300; o.height = 380; const g = o.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, 300, 380);
        const k2 = Math.min(300 / (x1 - x0), 350 / (y1 - y0)); g.drawImage(cv, x0, y0, x1 - x0, y1 - y0, (300 - (x1 - x0) * k2) / 2, 0, (x1 - x0) * k2, (y1 - y0) * k2);
        g.fillStyle = '#ffd76a'; g.font = '700 20px sans-serif'; g.fillText(`cảnh ${i + 1} · ${Math.round(u * 100)}% · người ${k + 1}`, 8, 372); return o.toDataURL('image/jpeg', 0.85); });
      return { e, img, raKhung: c && c.raKhung, ds: window.SOAT.map(p => Object.assign({}, p, { mask: undefined })), cat, mau }; }, [i, d * f, f, { loiTu: m.bat_dau - bd[i], dai: d, lang: m.lang_truoc || 0 }, phu]);
    const c = `cảnh ${i + 1} · ${Math.round(f * 100)}%`;
    if (r.e) { loi.push(`${c} · lỗi chạy mã: ${r.e}`); continue; }
    if (!phu) { const anh = path.join(tam, `c${String(i + 1).padStart(3, '0')}-${Math.round(f * 100)}.jpg`); fs.writeFileSync(anh, Buffer.from(r.img.split(',')[1], 'base64')); } nAnh++;
    if (!phu && f > 0.5) { const M = r.mau, pc = (x) => (x * 100).toFixed(1) + ' %'; daiTong[M.tong || '?'] = (daiTong[M.tong || '?'] || 0) + (kt[i] - bd[i]);
      if (!M.tong) loi.push(`${c} · bảng màu: chưa gắn tông (CANH[i].tong = 'am' — tông chính kênh, kèm mauAm(); tông cũ: lanh_toi / trung_tinh / lanh_sang / sepia / do_tram)`);
      else if (!['am', 'tu_nhien'].includes(M.tong)) loi.push(`${c} · bảng màu: tông '${M.tong}' không dùng nữa — mặc định 'tu_nhien', chỉ hook + twist dùng 'am' (luat/BANG-MAU.json)`);
      { const [lo, hi] = M.tong === 'am' ? [0.10, 0.35] : [0.15, 0.55]; if (M.v < lo || M.v > hi) loi.push(`${c} · bảng màu: độ sáng ${M.v.toFixed(2)} ngoài ${String(lo).replace('.', ',')}–${String(hi).replace('.', ',')}${M.tong === 'am' ? ' (tông am: tối gom viền, sáng gom quanh đèn)' : ' (đích 0,28)'}`); }
      if (M.doTuoi > 0.003) loi.push(`${c} · bảng màu: đỏ tươi ${pc(M.doTuoi)} khung (cấm, dùng đỏ đã rút màu #8A4A44)`);
      if (M.trang > 0.01) loi.push(`${c} · bảng màu: trắng tinh ${pc(M.trang)} khung (cấm; thu nhỏ quầng trăng / đèn, dùng trắng lạnh #DDE5E9)`); }
    if (process.env.DO_DO && !phu && f > 0.5) console.error('DO ' + JSON.stringify({ ch: path.basename(CH), c: i + 1, tong: r.mau.tong, den: +r.mau.do.den.toFixed(3), choi: +r.mau.do.choi.toFixed(3), choiDuoi: +r.mau.do.choiDuoi.toFixed(3), t85: +r.mau.do.trang85.toFixed(3), hon: +r.mau.do.honNguoi.toFixed(3), san: +r.mau.do.sanSang.toFixed(3), dem: r.mau.do.dem, dinh: r.mau.do.dinh && +r.mau.do.dinh.toFixed(1), ng: r.mau.do.nguoi.map(x => [x.ten, x.song ? 1 : 0, x.da || '', Math.round(x.Lp), Math.round(x.p90), x.Lb == null ? null : Math.round(x.Lb), x.n, x.vTrong == null ? null : Math.round(x.vTrong), x.vNgoai == null ? null : Math.round(x.vNgoai), Math.round(x.max), x.tach == null ? null : Math.round(x.tach), +x.thay.toFixed(2)]) }));
    if (!phu && f > 0.5) { const D = r.mau.do, daBao = new Set();   // 6 điều chặn màu đo trên khung thật (luat/BANG-MAU.md mục 7 bước 4)
      for (const p of r.ds.filter(p => p.x1 > p.x0 && p.x1 > 0 && p.x0 < 1920)) {
        if (laMa(p.ao) && !BANG_AO.includes(up(p.ao)) && !daBao.has(p.ao)) { daBao.add(p.ao); loi.push(`${c} · bảng màu: áo ${up(p.ao)} không có trong bảng màu áo — chỉ dùng màu trong tủ đồ / dàn diễn viên / BANG-MAU.json (màu mới phải anh duyệt rồi ghi vào nhan_vat.ao_mau_phim_<phim>)`); }
        if (laMa(p.da) && !BANG_DA.includes(up(p.da)) && !daBao.has(p.da)) { daBao.add(p.da); loi.push(`${c} · bảng màu: da ${up(p.da)} lạ — người sống để máy tự tô (không truyền daMau), ma dùng #A9B3B7 / tay ma #6C4747`); } }
      for (const x of D.nguoi) if (x.song && x.n >= 1500 && x.thay >= 0.5 && x.tach != null && x.tach < 5)
        (r.mau.chimNen ? canhBao : loi).push(`${c} · người ${x.k + 1} · bảng màu: người chìm vào nền (màu trong viền người và nền sát bên chỉ cách ΔE ${x.tach.toFixed(1)} < 5) — nâng áo một bậc / đổi nền / đặt nguồn sáng sau lưng; cố ý cho chìm thì ghi chimNen: 'lý do' vào cảnh${r.mau.chimNen ? ' · cảnh ghi chimNen: ' + r.mau.chimNen : ''}`);
      if (r.mau.tong !== 'am' && D.trang85 > 0.05) loi.push(`${c} · bảng màu: mảng chói trắng ${(D.trang85 * 100).toFixed(1)} % khung ngoài người (> 5 %) — nền chói hơn người; hạ sáng sàn / tường / trời`);
      if (r.mau.tong !== 'am' && D.sanSang > 0.08) loi.push(`${c} · bảng màu: sàn / đất / nước sáng ngang hoặc hơn người trên ${(D.sanSang * 100).toFixed(0)} % khung (> 8 %) — người phải là chỗ sáng nhất; hạ sáng nền dưới hoặc nâng người`);
      if (D.den > 0.25) loi.push(`${c} · bảng màu: mảng đen kịt ${(D.den * 100).toFixed(0)} % khung (> 25 %) — trời / nước đêm phải lam thẫm có chi tiết (#0E1626, #121A1E)`); }
    const ds = r.ds.filter(p => p.x1 > p.x0); ds.forEach(p => p.ao && /^#[0-9a-f]{6}$/i.test(p.ao) && aoDaVe.add(p.ao.toUpperCase()));
    if (!phu && path.basename(CH) === 'chuong-00' && i === 0 && r.mau.diemSang < 1000) loi.push(`${c} · bảng màu: khung đầu hook không có điểm sáng rõ (${r.mau.diemSang} điểm sáng dưới chân trời, cần ≥ 1000) — thêm vệt trăng loáng nước loangTrang(t, x, yMặtNước) + mauAm(…, { lanh }) hoặc đèn thật (luat/BANG-MAU.md mục 5)`);
    if (!phu && f > 0.5) { const song = ds.filter(p => p.ao && !p.ma && p.x1 > 0 && p.x0 < 1920), hx = (h) => { const v = parseInt(String(h).replace('#', '').slice(0, 6), 16), f = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }, r = f(v >> 16 & 255), g = f(v >> 8 & 255), b = f(v & 255),   // mã màu → Lab (ΔE gần đúng mắt người)
        t = (x) => (x > 0.008856 ? Math.cbrt(x) : 7.787 * x + 16 / 116), X = t((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), Y = t(0.2126 * r + 0.7152 * g + 0.0722 * b), Z = t((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
      for (let p = 0; p < song.length; p++) for (let q = p + 1; q < song.length; q++) { const A = song[p], B = song[q]; if (A.ai === B.ai || !/^#?[0-9a-f]{6}/i.test(A.ao) || !/^#?[0-9a-f]{6}/i.test(B.ao)) continue;
        const [a1, a2, a3] = hx(A.ao), [b1, b2, b3] = hx(B.ao), kc = Math.hypot(a1 - b1, a2 - b2, a3 - b3);
        if (kc < 12) (r.mau.cungAo ? canhBao : loi).push(`${c} · bảng màu: hai vai khác nhau mặc áo gần cùng màu (${A.ao} / ${B.ao}, ΔE ${Math.round(kc)} < 12) — mỗi vai chính một họ màu áo (luat/BANG-MAU.md mục 3; đổi trong AO_PHIM của bo-canh.js)${r.mau.cungAo ? ' · cảnh ghi cungAo: ' + r.mau.cungAo : ''}`); } }
    ds.forEach((p, k) => { const w = p.x1 - p.x0, h = p.y1 - p.y0, ai = `người ${k + 1}${p.ten ? ' (' + p.ten + ')' : ''}`;
      if (p.y0 <= 0 && p.y1 < 1070) loi.push(`${c} · ${ai} · đầu bị cắt ở mép trên`);
      const rw = p.rx1 - p.rx0, ngoai = Math.max(0, -p.rx0) + Math.max(0, p.rx1 - 1920); if (rw > 0 && ngoai / rw > 0.3 && f > 0.5) (r.raKhung ? canhBao : loi).push(`${c} · ${ai} · lòi ra ngoài khung ${Math.round(ngoai / rw * 100)}%${r.raKhung ? ' · cảnh ghi raKhung: ' + r.raKhung : ' (cố ý — qua vai / đi ra khỏi khung — thì ghi CANH[i].raKhung = \'lý do\')'}`);
    });
    for (const u of r.cat || []) fs.writeFileSync(path.join(tam, `n${String(++nNguoi).padStart(4, '0')}.jpg`), Buffer.from(u.split(',')[1], 'base64'));
    // sai tỉ lệ: hai người cùng tầm (chân lệch < 3 % chiều cao) mà cao lệch > 25 %, cả hai thấy trọn người, cùng đứng
    for (let p = 0; p < ds.length; p++) for (let q = p + 1; q < ds.length; q++) { const A = ds[p], B = ds[q], ha = A.y1 - A.y0, hb = B.y1 - B.y0;
      if (A.y0 > 0 && B.y0 > 0 && A.y1 < 1075 && B.y1 < 1075 && Math.abs(A.y1 - B.y1) < 0.03 * Math.max(ha, hb) && Math.max(ha, hb) / Math.min(ha, hb) > 1.25 && A.dang === B.dang)
        loi.push(`${c} · người ${p + 1} và ${q + 1} đứng cùng tầm mà cao lệch ${Math.round((Math.max(ha, hb) / Math.min(ha, hb) - 1) * 100)}% (kiểm: có phải trẻ con không, không thì sai tỉ lệ)`); }
  }
  }
  await br.close(); for (const e of new Set(loiJs)) loi.push(`lỗi trang: ${e}`);
  { const gop = new Map(), ra = [];   // gộp lỗi trùng của một cảnh ở nhiều lúc thành một dòng: « cảnh 3 · 20 % · 30 % · 40 % · … »
    for (const x of loi) { const m = x.match(/^cảnh (\d+) · (\d+)% · (.*)$/s); if (!m) { ra.push(x); continue; } const k = m[1] + '|' + m[3].replace(/\d+(?:\.\d+)?(?=\s*(?:%|<))/g, '#');
      if (gop.has(k)) { if (!gop.get(k).luc.includes(m[2])) gop.get(k).luc.push(m[2]); } else { const g = { luc: [m[2]], m, i: ra.length }; gop.set(k, g); ra.push(g); } }
    loi.length = 0; for (const x of ra) loi.push(typeof x === 'string' ? x : `cảnh ${x.m[1]} · ${x.luc.join(' · ')}% · ${x.m[3]}`); }
  { const du = a === 0 && b === moc.length - 1;   // ống tay áo / áo vẽ tay trong canh.js phải đúng màu áo một vai đã vẽ trong chương (luat/BANG-MAU.md mục 3)
    for (const o of tayAo) if (!aoDaVe.has(o.mau)) (du ? loi : canhBao).push(`canh.js dòng ${o.dong} · bảng màu: áo / ống tay áo vẽ tay màu ${o.mau} không khớp áo vai nào đã vẽ trong chương (${[...aoDaVe].join(' ') || 'chưa vẽ ai'}) — đổi cho đúng màu áo của vai (AO_PHIM trong bo-canh.js)${du ? '' : ' · chỉ soát một đoạn cảnh nên chưa chắc'}`); }
  const tongDai = Object.values(daiTong).reduce((x, y) => x + y, 0) || 1, dongTong = 'Tông màu theo thời lượng: ' + Object.entries(daiTong).map(([k, v]) => `${k} ${Math.round(v / tongDai * 100)} %`).join(' · ') + ' (tông chính kênh: am)';
  if (nNguoi) execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(tam, 'n%04d.jpg'), '-vf', `tile=8x${Math.ceil(nNguoi / 8)}:padding=4`, '-frames:v', '1', path.join(CH, 'soat-nguoi.jpg')]);
  const bc = [`Soát lỗi ${path.basename(CH)} · cảnh ${a + 1}-${b + 1} · ${nAnh} khung · ${nNguoi} ảnh người phóng to (soat-nguoi.jpg)`, loi.length ? `MÁY BẮT ${loi.length} LỖI:` : 'Máy không bắt lỗi nào — vẫn phải soi soat-nguoi.jpg bằng mắt theo bảng "Lỗi anh từng bắt".', ...loi, ...(canhBao.length ? ['CẦN KIỂM (không chặn):', ...canhBao] : []), dongTong];
  fs.writeFileSync(path.join(CH, 'soat-loi.txt'), bc.join('\n') + '\n', 'utf8'); console.log(bc.join('\n'));
  if (!process.env.GIU) fs.rmSync(tam, { recursive: true, force: true });
  process.exit(loi.length ? 1 : 0);
})();
