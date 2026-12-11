// BẢNG TỦ ĐỒ: node cong-cu/bang_quan_ao.js <thư mục kênh>  → kenh/bang-nhan-vat/tu-do-1.png … tu-do-N.png
// Trang KIỂU ÁO (mọi kiểu trong NV2_AO) + trang BỘ ĐỒ theo dịp / nghề / thời xưa (TU_DO trong do-nghe/nguoi-kenh.js).
// Mỗi ô: chính diện · 3/4 · nghiêng · quay lưng · 1 dáng ngồi/quỳ. Thêm trang tu-do-di-N.png: mọi bộ đồ lúc đi. Dùng trong truyện: vai('MA', TU_DO.CHU_RE) hoặc vai('MA', { ao: 'aoSo' }).
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const GOC = path.resolve(__dirname, '..'), { chromium } = require(path.join(GOC, 'node_modules', 'playwright'));
const kenh = path.resolve(process.argv[2] || '.'), f = path.join(kenh, 'kenh', 'nhan-vat.js');
// ô kiểu áo: [mã áo, tên, vai mẫu, thêm]  ·  ô bộ đồ: ['@MA_BO_DO', vai mẫu]
const TRANG = [
  ['KIỂU ÁO 1/3 — thường ngày', [['thun', 'áo thun', 'BAN_NHAN'], ['somi', 'sơ mi', 'TRUNG_NIEN_NAM'], ['ngu', 'sơ mi kẻ ô', 'THANH_NIEN_NU'], ['khoac', 'áo khoác', 'THANH_NIEN_NAM'], ['dongPhuc', 'đồng phục cộc tay', 'THIEU_NIEN_NAM'], ['blouse', 'áo blouse', 'BAC_SI']]],
  ['KIỂU ÁO 2/3 — truyền thống, nhà chùa', [['baBa', 'áo bà ba', 'TRUNG_NIEN_NU'], ['aoDai', 'áo dài / áo the', 'THIEU_NIEN_NU'], ['dam', 'váy đầm', 'BE_GAI'], ['lam', 'áo lam / áo tràng', 'NI_CO'], ['caSa', 'áo cà sa', 'NHA_SU'], ['aoGam', 'áo dài gấm (cưới, xưa)', 'TRUNG_NIEN_NAM', { aoMau: '#1D252F', quanMau: '#DEDCD4' }]]],
  ['KIỂU ÁO 3/3 — đồ tang, xưa, quân phục', [['aoSo', 'áo sô (đồ tang)', 'TRUNG_NIEN_NAM', { aoMau: '#C7C1B2', quanMau: '#C7C1B2' }], ['tuThan', 'áo tứ thân (xưa)', 'THANH_NIEN_NU', { aoMau: '#594734', ao2Mau: '#AD925B' }], ['aoToi', 'áo tơi lá (xưa)', 'THANH_NIEN_NAM', { aoMau: '#7D6B45' }], ['quanPhuc', 'quân phục / cảnh phục', 'THANH_NIEN_NAM', { aoMau: '#4E5746', quanMau: '#4E5746' }], ['vest', 'com-lê', 'THANH_NIEN_NAM', { aoMau: '#1D252F', quanMau: '#1D252F' }], ['vayCuoi', 'váy cưới', 'THANH_NIEN_NU', { aoMau: '#DEDCD4', toc: 'bui' }]]],
  ['ĐÁM TANG', [['@TANG_CON_TRAI_CHA', 'TRUNG_NIEN_NAM'], ['@TANG_CON_TRAI_ME', 'THANH_NIEN_NAM'], ['@TANG_CON_GAI', 'TRUNG_NIEN_NU'], ['@TANG_CHAU', 'THIEU_NIEN_NAM'], ['@TANG_CHAT', 'BE_TRAI'], ['@VIENG_TANG', 'TRUNG_NIEN_NAM']], 'quyKhan'],
  ['ĐÁM CƯỚI', [['@CO_DAU', 'THANH_NIEN_NU'], ['@CHU_RE', 'THANH_NIEN_NAM'], ['@KHACH_CUOI', 'TRUNG_NIEN_NU'], ['@CO_DAU_MOI', 'THANH_NIEN_NU'], ['@CHU_RE_MOI', 'THANH_NIEN_NAM']]],
  ['TẾT · GIỖ · ĐI CHÙA', [['@TET_NAM', 'ONG_GIA'], ['@TET_NU', 'BA_GIA'], ['@TET_CO_GAI', 'THANH_NIEN_NU'], ['@TET_BE', 'BE_GAI'], ['@ONG_DO', 'ONG_GIA'], ['@DI_CHUA', 'TRUNG_NIEN_NU']]],
  ['NGHỀ 1/2', [['@BO_DOI', 'THANH_NIEN_NAM'], ['@CONG_AN', 'TRUNG_NIEN_NAM'], ['@BAC_SI', 'THANH_NIEN_NAM'], ['@Y_TA', 'THANH_NIEN_NU'], ['@GIAO_VIEN', 'TRUNG_NIEN_NU'], ['@HOC_SINH', 'THIEU_NIEN_NAM']]],
  ['NGHỀ 2/2', [['@NONG_DAN', 'TRUNG_NIEN_NAM'], ['@LAI_DO', 'ONG_GIA'], ['@BAN_CHO', 'TRUNG_NIEN_NU'], ['@CONG_NHAN', 'THANH_NIEN_NAM'], ['@XE_OM', 'TRUNG_NIEN_NAM'], ['@NGUOI_MIEN_TAY', 'ONG_GIA']]],
  ['THỜI XƯA (truyện dân gian)', [['@GAI_QUE_XUA', 'THANH_NIEN_NU'], ['@TRAI_CAY_XUA', 'THANH_NIEN_NAM'], ['@LY_TRUONG', 'TRUNG_NIEN_NAM'], ['@DIA_CHU', 'ONG_GIA'], ['@DI_MUA_XUA', 'THANH_NIEN_NAM']]],
  ['VÙNG MIỀN — ngày thường', [['@BAC_NU_NGAY', 'THANH_NIEN_NU'], ['@BAC_NAM_NGAY', 'ONG_GIA'], ['@TRUNG_NU_NGAY', 'TRUNG_NIEN_NU'], ['@TRUNG_NAM_NGAY', 'TRUNG_NIEN_NAM'], ['@NAM_NU_NGAY', 'TRUNG_NIEN_NU'], ['@NAM_NAM_NGAY', 'THANH_NIEN_NAM']]],
  ['VÙNG MIỀN — đồ xưa, ngày hội', [['@BAC_NU_HOI', 'THANH_NIEN_NU'], ['@BAC_NAM_XUA', 'TRUNG_NIEN_NAM'], ['@TRUNG_NU', 'THANH_NIEN_NU'], ['@TRUNG_NAM_XUA', 'ONG_GIA'], ['@NAM_NU', 'TRUNG_NIEN_NU'], ['@NAM_NAM', 'THANH_NIEN_NAM']]],
  ['DÂN TỘC 1/2 — miền núi phía Bắc', [['@HMONG_NU', 'THANH_NIEN_NU'], ['@HMONG_NAM', 'THANH_NIEN_NAM'], ['@THAI_NU', 'THIEU_NIEN_NU'], ['@TAY_NU', 'TRUNG_NIEN_NU']]],
  ['DÂN TỘC 2/2 — Tây Nguyên · Khmer Nam Bộ', [['@TAY_NGUYEN_NU', 'THANH_NIEN_NU'], ['@TAY_NGUYEN_NAM', 'THANH_NIEN_NAM'], ['@KHMER_NU', 'TRUNG_NIEN_NU'], ['@KHMER_NAM', 'TRUNG_NIEN_NAM']]],
];
// TRANG DÁNG ĐI: mọi bộ đồ (TU_DO) lúc đi — chính diện · 3/4 · nghiêng 2 nhịp bước · quay lưng
for (const t of TRANG.filter(t => t[1][0][0][0] === '@')) TRANG.push(['DÁNG ĐI — ' + t[0], t[1], 'di']);
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1920, height: 1080 } }), loi = [];
  pg.on('pageerror', e => loi.push(e.message)); await pg.goto(pathToFileURL(path.join(GOC, 'cong-cu', 'dung', 'khung.html')).href); await pg.waitForFunction(() => window.san);
  if (fs.existsSync(f)) await pg.addScriptTag({ content: fs.readFileSync(f, 'utf8') });
  const ra = path.join(kenh, 'kenh', 'bang-nhan-vat'); fs.mkdirSync(ra, { recursive: true });
  for (const old of fs.readdirSync(ra)) if (/^(quan-ao|tu-do|tu-do-di)-\d+\.png$/.test(old)) fs.unlinkSync(path.join(ra, old));
  for (let p = 0; p < TRANG.length; p++) {
    const url = await pg.evaluate(([tieuDe, ds, dangCuoi, so, tong]) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0); const g = ctx.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, '#2b2e38'); g.addColorStop(1, '#15161c'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
      ctx.textAlign = 'left'; ctx.fillStyle = '#e8e6df'; ctx.font = '700 34px Oswald'; const td = 'TỦ ĐỒ — ' + tieuDe; ctx.fillText(td, 40, 50); const wT = ctx.measureText(td).width;
      ctx.font = '700 14px BeVietnam'; ctx.fillStyle = '#9aa0aa'; ctx.fillText(`trang ${so}/${tong}  ·  mỗi ô: ` + (dangCuoi === 'di' ? 'đi chính diện · đi 3/4 · đi nghiêng (2 nhịp bước) · đi quay lưng' : `chính diện · 3/4 · nghiêng · quay lưng · ${dangCuoi === 'quyKhan' ? 'quỳ khấn' : 'ngồi ghế'}`), 60 + wT, 46);
      const dan = dsVai(), GOCS = dangCuoi === 'di' ? [['thang', 'di', 0.4], ['3q', 'di', 1.1], ['nghieng', 'di', 1.1], ['nghieng', 'di', 1.1 + Math.PI], ['lung', 'di', 2.5]] : [['thang', 'dung'], ['3q', 'dung'], ['nghieng', 'dung'], ['lung', 'dung'], ['3q', dangCuoi]];
      ds.forEach((o0, i) => {
        const cx = 20 + (i % 3) * 630, cy = 78 + Math.floor(i / 3) * 500, W = 615, H = 488, boDo = o0[0][0] === '@';
        let ten, ma, mau, them, dong2;
        if (boDo) { const k = o0[0].slice(1), b = TU_DO[k]; ten = b.nhan; ma = 'TU_DO.' + k; mau = o0[1]; them = Object.assign({}, b); delete them.nhan; delete them.nhom;
          dong2 = [b.ao && 'áo ' + b.ao, b.mu && 'mũ/khăn ' + b.mu, b.vat === VAT.gayTre ? 'gậy tre' : b.vat === VAT.gayVong ? 'gậy vông' : null].filter(Boolean).join(' · ') + '   (mẫu trên ' + mau + ')'; }
        else { [ma, ten, mau, them] = o0; them = Object.assign({ ao: ma }, them || {}); const dung = Object.keys(dan).filter(k => dan[k].ao === ma); dong2 = 'vai đang mặc: ' + (dung.length ? dung.join(', ') : '(chưa vai nào — mẫu trên ' + mau + ')'); ma = "ao: '" + ma + "'"; }
        ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(cx, cy, W, H);
        ctx.textAlign = 'left'; ctx.fillStyle = '#e8e6df'; ctx.font = '700 22px BeVietnam'; ctx.fillText(ten, cx + 14, cy + 32); const wt = ctx.measureText(ten).width;
        ctx.fillStyle = '#d9b46a'; ctx.font = '700 15px BeVietnam'; ctx.fillText(ma, cx + 28 + wt, cy + 31);
        ctx.fillStyle = '#9aa0aa'; ctx.font = '600 13px BeVietnam'; ctx.fillText(dong2, cx + 14, cy + 54);
        const y0 = cy + H - 22, h = (NV2_TUOI[vai(mau).tuoi] || NV2_TUOI.tre).h;
        GOCS.forEach(([gc, d, pha], j) => { const x = cx + 62 + j * 114, s = 1.1, ngoi = d !== 'dung' && d !== 'di';
          const o = vai(mau, Object.assign({ goc: gc, dang: d, bong: 'trai', phase: pha ?? 1.1, tay: undefined, vat: null, vatTrai: null, mu: null }, them || {}, ngoi ? { tay: undefined, vat: null } : {}));
          if (d === 'ngoiGhe') gheGo(x, y0, s, gc, undefined, h);
          nguoi(0.7, x, y0, s, o);
          if (d === 'ngoiGhe') gheGo(x, y0, s, gc, undefined, h, 'truoc'); });
      });
      return document.getElementById('c').toDataURL('image/png'); }, [TRANG[p][0], TRANG[p][1], TRANG[p][2] || 'ngoiGhe', p + 1, TRANG.length]);
    const out = path.join(ra, (TRANG[p][2] === 'di' ? 'tu-do-di-' + (p + 1 - TRANG.findIndex(t => t[2] === 'di')) : 'tu-do-' + (p + 1)) + '.png'); fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); console.log('✓ ' + out);
  }
  await br.close(); if (loi.length) { console.error('LỖI JS:\n' + loi.join('\n')); process.exit(1); }
})();
