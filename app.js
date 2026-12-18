/* Tính khoá Kim Khẩu Quyết – theo phép 起课法 (入式歌) trong Quyển Thượng.
   Phần 1: dữ liệu + lịch pháp + lập khoá (thuần JS, chạy được cả trong Node để kiểm tra).
   Phần 2: giao diện (chỉ chạy trong trình duyệt). */

const KKQ = (() => {
  const mod = (a, n) => ((a % n) + n) % n;

  const GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  const GAN_VI = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  const ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  const ZHI_VI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];

  // Ngũ hành: 0 Mộc, 1 Hoả, 2 Thổ, 3 Kim, 4 Thuỷ
  const EL_VI = ['Mộc', 'Hoả', 'Thổ', 'Kim', 'Thuỷ'];
  const EL_HAN = ['木', '火', '土', '金', '水'];
  const GAN_EL = (g) => Math.floor(g / 2);
  const ZHI_EL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];

  // Mười hai tướng (tên theo chi)
  const TUONG = [
    ['神后', 'Thần Hậu'], ['大吉', 'Đại Cát'], ['功曹', 'Công Tào'], ['太冲', 'Thái Xung'],
    ['天罡', 'Thiên Cương'], ['太乙', 'Thái Ất'], ['胜光', 'Thắng Quang'], ['小吉', 'Tiểu Cát'],
    ['传送', 'Truyền Tống'], ['从魁', 'Tòng Khôi'], ['河魁', 'Hà Khôi'], ['登明', 'Đăng Minh'],
  ];

  // Mười hai quý thần theo thứ tự cố định, kèm chi đại diện
  const THAN = [
    { han: '贵人', vi: 'Quý nhân', zhi: 1 }, { han: '腾蛇', vi: 'Đằng xà', zhi: 5 },
    { han: '朱雀', vi: 'Chu tước', zhi: 6 }, { han: '六合', vi: 'Lục hợp', zhi: 3 },
    { han: '勾陈', vi: 'Câu trần', zhi: 4 }, { han: '青龙', vi: 'Thanh long', zhi: 2 },
    { han: '天空', vi: 'Thiên không', zhi: 10 }, { han: '白虎', vi: 'Bạch hổ', zhi: 8 },
    { han: '太常', vi: 'Thái thường', zhi: 7 }, { han: '玄武', vi: 'Huyền vũ', zhi: 0 },
    { han: '太阴', vi: 'Thái âm', zhi: 9 }, { han: '天后', vi: 'Thiên hậu', zhi: 11 },
  ];

  // 甲戊庚牛羊，乙己鼠猴乡，丙丁猪鸡位，壬癸蛇兔藏，六辛逢马虎 (trước = ngày, sau = đêm)
  const QN_NGAY = [1, 0, 11, 11, 1, 0, 1, 6, 5, 5];
  const QN_DEM = [7, 8, 9, 9, 7, 8, 7, 2, 3, 3];

  const HUONG = ['Bắc', 'Đông Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Đông Nam',
    'Nam', 'Tây Nam', 'Tây Nam', 'Tây', 'Tây Bắc', 'Tây Bắc'];

  // 24 tiết khí, bắt đầu từ Xuân phân (hoàng kinh 0°), mỗi tiết 15°
  const TIET_KHI = [
    ['春分', 'Xuân phân'], ['清明', 'Thanh minh'], ['谷雨', 'Cốc vũ'], ['立夏', 'Lập hạ'],
    ['小满', 'Tiểu mãn'], ['芒种', 'Mang chủng'], ['夏至', 'Hạ chí'], ['小暑', 'Tiểu thử'],
    ['大暑', 'Đại thử'], ['立秋', 'Lập thu'], ['处暑', 'Xử thử'], ['白露', 'Bạch lộ'],
    ['秋分', 'Thu phân'], ['寒露', 'Hàn lộ'], ['霜降', 'Sương giáng'], ['立冬', 'Lập đông'],
    ['小雪', 'Tiểu tuyết'], ['大雪', 'Đại tuyết'], ['冬至', 'Đông chí'], ['小寒', 'Tiểu hàn'],
    ['大寒', 'Đại hàn'], ['立春', 'Lập xuân'], ['雨水', 'Vũ thuỷ'], ['惊蛰', 'Kinh trập'],
  ];

  const ganChi = (i) => ({ gan: mod(i, 10), zhi: mod(i, 12) });

  // ---------- Thiên văn: hoàng kinh biểu kiến của Mặt Trời (Meeus, độ chính xác ~0,01°) ----------
  const rad = Math.PI / 180;
  function sunLongitude(jdUT) {
    const jde = jdUT + 69 / 86400; // ΔT xấp xỉ
    const T = (jde - 2451545.0) / 36525;
    const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * rad;
    const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M)
      + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
    const omega = (125.04 - 1934.136 * T) * rad;
    return mod(L0 + C - 0.00569 - 0.00478 * Math.sin(omega), 360);
  }

  // Tìm thời điểm Mặt Trời đạt hoàng kinh `target`, gần jdGuess
  function findTermJD(target, jdGuess) {
    let jd = jdGuess;
    for (let i = 0; i < 20; i++) {
      const diff = mod(target - sunLongitude(jd) + 180, 360) - 180;
      jd += diff * 365.2422 / 360;
      if (Math.abs(diff) < 1e-7) break;
    }
    return jd;
  }

  const jdFromUTCms = (ms) => ms / 86400000 + 2440587.5;
  const utcMsFromJD = (jd) => (jd - 2440587.5) * 86400000;

  /* Tính toàn bộ phần lịch từ giờ địa phương.
     opts: { y, m, d, h, mi, tz (giờ), doiNgay23 (bool), cachDoiTuong: 'khi' | 'tiet' } */
  function lich(opts) {
    const { y, m, d, h, mi, tz } = opts;
    const utcMs = Date.UTC(y, m - 1, d, h, mi) - tz * 3600000;
    const jd = jdFromUTCms(utcMs);
    const L = sunLongitude(jd);

    // Trụ ngày (giờ Tý từ 23h có thể tính sang ngày hôm sau)
    const sangNgay = opts.doiNgay23 && h >= 23 ? 1 : 0;
    const jdn = Date.UTC(y, m - 1, d + sangNgay) / 86400000 + 2440588;
    const dayIdx = mod(jdn - 2451545 + 54, 60); // 01/01/2000 là ngày Mậu Ngọ
    const ngay = ganChi(dayIdx);

    // Trụ giờ (Ngũ tý nguyên độn)
    const hourZhi = mod(Math.floor((h + 1) / 2), 12);
    const gio = { gan: mod((ngay.gan % 5) * 2 + hourZhi, 10), zhi: hourZhi };

    // Trụ tháng: theo tiết (Lập xuân 315° là tháng Dần)
    const s = Math.floor(mod(L - 315, 360) / 30);
    // Trụ năm: đổi năm tại Lập xuân
    const namDuong = (m <= 2 && L >= 270 && L < 315) ? y - 1 : y;
    const nam = ganChi(namDuong - 4);
    const thang = { gan: mod((nam.gan % 5) * 2 + 2 + s, 10), zhi: mod(2 + s, 12) };

    // Nguyệt tướng: 过气换将 (sau trung khí, mốc 330°+30k) hoặc 交节换将 (sau tiết, mốc 315°+30k)
    const off = opts.cachDoiTuong === 'tiet' ? 315 : 330;
    const k = Math.floor(mod(L - off, 360) / 30);
    const nguyetTuong = mod(11 - k, 12);
    const lonTruoc = mod(off + 30 * k, 360);
    const lonSau = mod(lonTruoc + 30, 360);
    const jdTruoc = findTermJD(lonTruoc, jd - mod(L - lonTruoc, 360) * 365.2422 / 360);
    const jdSau = findTermJD(lonSau, jd + mod(lonSau - L, 360) * 365.2422 / 360);
    const tenKhi = (lon) => TIET_KHI[Math.round(lon / 15) % 24];

    // Tuần không & tứ đại không vong
    const tuanDau = dayIdx - (dayIdx % 10);
    const tuanDauZhi = mod(tuanDau, 12);
    const tuanKhong = [mod(tuanDauZhi + 10, 12), mod(tuanDauZhi + 11, 12)];
    let tuDaiKhong = null; // ngũ hành bị không
    if (tuanDau === 0 || tuanDau === 30) tuDaiKhong = 4; // 子午旬无水
    if (tuanDau === 50 || tuanDau === 20) tuDaiKhong = 3; // 寅申不见金

    return {
      jd, L, nam, thang, ngay, gio, dayIdx, nguyetTuong,
      tuanDau: ganChi(tuanDau), tuanKhong, tuDaiKhong,
      moc: {
        truoc: { jd: jdTruoc, ten: tenKhi(lonTruoc), tuong: nguyetTuong },
        sau: { jd: jdSau, ten: tenKhi(lonSau), tuong: mod(nguyetTuong - 1, 12) },
      },
    };
  }

  /* Lập khoá: { canNgay, chiGio, nguyetTuong, diaPhan, ban: 'ngay' | 'dem' } (đều là chỉ số) */
  function lapKhoa({ canNgay, chiGio, nguyetTuong, diaPhan, ban }) {
    const tuongThan = mod(diaPhan + nguyetTuong - chiGio, 12);
    const quyNhan = ban === 'ngay' ? QN_NGAY[canNgay] : QN_DEM[canNgay];
    const thuan = quyNhan === 11 || quyNhan <= 4; // Hợi → Thìn: thuận; Tỵ → Tuất: nghịch
    const k = thuan ? mod(diaPhan - quyNhan, 12) : mod(quyNhan - diaPhan, 12);
    const than = THAN[k];
    const canKhoi = (canNgay % 5) * 2;
    return {
      diaPhan, tuongThan, quyNhan, thuan, k, than,
      canKhoi,
      nhanNguyen: mod(canKhoi + diaPhan, 10),
      thanCan: mod(canKhoi + than.zhi, 10),
      tuongCan: mod(canKhoi + tuongThan, 10),
    };
  }

  // Quan hệ ngũ hành giữa vị trên (a) và vị dưới (b)
  function quanHe(a, b) {
    if (a === b) return 'tỷ hoà';
    if (mod(a + 1, 5) === b) return 'trên sinh dưới';
    if (mod(b + 1, 5) === a) return 'dưới sinh trên';
    if (mod(a + 2, 5) === b) return 'trên khắc dưới';
    return 'dưới khắc trên';
  }

  // Vượng tướng hưu tù tử theo lệnh tháng (nguyệt kiến)
  function vuongSuy(el, chiThang) {
    const mua = ZHI_EL[chiThang]; // tháng Thìn Tuất Sửu Mùi thuộc Thổ
    if (el === mua) return 'Vượng';
    if (el === mod(mua + 1, 5)) return 'Tướng';
    if (mod(el + 1, 5) === mua) return 'Hưu';
    if (mod(el + 2, 5) === mua) return 'Tù';
    return 'Tử';
  }

  return {
    mod, GAN, GAN_VI, ZHI, ZHI_VI, EL_VI, EL_HAN, GAN_EL, ZHI_EL, TUONG, THAN,
    QN_NGAY, QN_DEM, HUONG, TIET_KHI, sunLongitude, findTermJD, utcMsFromJD,
    lich, lapKhoa, quanHe, vuongSuy,
  };
})();

if (typeof module !== 'undefined') module.exports = KKQ;

/* ======================= GIAO DIỆN ======================= */
if (typeof document !== 'undefined') {
  const K = KKQ;
  const $ = (id) => document.getElementById(id);
  const gz = (g, z) => `${K.GAN[g]}${K.ZHI[z]}`;
  const gzVi = (g, z) => `${K.GAN_VI[g]} ${K.ZHI_VI[z]}`;
  const pad = (n) => String(n).padStart(2, '0');

  function fillSelect(sel, items) {
    sel.innerHTML = items.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
  }

  fillSelect($('diaPhan'), K.ZHI.map((z, i) => [i, `${K.ZHI_VI[i]} ${z} – ${K.HUONG[i]}`]));
  fillSelect($('canNgay'), K.GAN.map((g, i) => [i, `${K.GAN_VI[i]} ${g}`]));
  fillSelect($('chiGio'), K.ZHI.map((z, i) => [i, `${K.ZHI_VI[i]} ${z} (${pad(K.mod(2 * i - 1, 24))}h–${pad(2 * i + 1)}h)`]));
  fillSelect($('nguyetTuong'), K.ZHI.map((z, i) => [i, `${K.ZHI_VI[i]} ${z} – ${K.TUONG[i][1]} ${K.TUONG[i][0]}`]));
  const tzSel = $('tz');
  for (let t = -12; t <= 14; t++) {
    const o = document.createElement('option');
    o.value = t; o.textContent = `UTC${t >= 0 ? '+' : '−'}${Math.abs(t)}`
      + (t === 7 ? ' (Việt Nam)' : t === 8 ? ' (Trung Quốc)' : '');
    tzSel.appendChild(o);
  }
  tzSel.value = 7;

  function setNow() {
    // Giờ hiện tại theo múi giờ đang chọn (mặc định giờ Việt Nam UTC+7)
    const n = new Date(Date.now() + Number(tzSel.value) * 3600000);
    $('thoiGian').value = `${n.getUTCFullYear()}-${pad(n.getUTCMonth() + 1)}-${pad(n.getUTCDate())}T${pad(n.getUTCHours())}:${pad(n.getUTCMinutes())}`;
  }

  function fmtJD(jd, tz) {
    const dt = new Date(K.utcMsFromJD(jd) + tz * 3600000);
    return `${pad(dt.getUTCHours())}:${pad(dt.getUTCMinutes())} ngày ${pad(dt.getUTCDate())}/${pad(dt.getUTCMonth() + 1)}/${dt.getUTCFullYear()}`;
  }

  function isAuto() { return $('cheDo').value === 'auto'; }

  function syncMode() {
    const auto = isAuto();
    ['canNgay', 'chiGio', 'nguyetTuong'].forEach((id) => { $(id).disabled = auto; });
    $('thoiGianGroup').classList.toggle('dim', !auto);
    $('modeHint').textContent = auto
      ? 'Can ngày, chi giờ và nguyệt tướng được tính từ ngày giờ ở trên.'
      : 'Bạn tự chọn can ngày, chi giờ và nguyệt tướng; ô ngày giờ không được dùng.';
  }

  let lastText = '';

  function render() {
    const tz = Number(tzSel.value);
    const diaPhan = Number($('diaPhan').value);
    let L = null;
    let msg = '';

    if (isAuto()) {
      const v = $('thoiGian').value;
      const mt = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(v);
      if (!mt) {
        $('ketQua').hidden = true;
        $('loi').hidden = false;
        $('loi').textContent = 'Hãy nhập ngày giờ xem quẻ (hoặc bấm “Bây giờ”).';
        return;
      }
      L = K.lich({
        y: +mt[1], m: +mt[2], d: +mt[3], h: +mt[4], mi: +mt[5], tz,
        doiNgay23: $('doiNgay23').checked, cachDoiTuong: $('cachDoiTuong').value,
      });
      $('canNgay').value = L.ngay.gan;
      $('chiGio').value = L.gio.zhi;
      $('nguyetTuong').value = L.nguyetTuong;
    }
    $('loi').hidden = true;
    $('ketQua').hidden = false;

    const canNgay = Number($('canNgay').value);
    const chiGio = Number($('chiGio').value);
    const nguyetTuong = Number($('nguyetTuong').value);
    let ban = $('ban').value;
    const banTuDong = ban === 'auto';
    if (banTuDong) ban = chiGio >= 3 && chiGio <= 8 ? 'ngay' : 'dem';
    $('banHint').textContent = banTuDong
      ? `Tự động theo giờ: giờ ${K.ZHI_VI[chiGio]} → dùng quý nhân ${ban === 'ngay' ? 'ngày (昼贵)' : 'đêm (夜贵)'}.`
      : '';

    const r = K.lapKhoa({ canNgay, chiGio, nguyetTuong, diaPhan, ban });

    // --- Tứ trụ & mốc khí ---
    const tuTru = $('tuTru');
    if (L) {
      const cols = [['Năm', L.nam], ['Tháng', L.thang], ['Ngày', L.ngay], ['Giờ', L.gio]];
      tuTru.innerHTML = cols.map(([t, p]) => `<div class="tru"><span class="tru-lbl">${t}</span>`
        + `<span class="tru-han">${gz(p.gan, p.zhi)}</span><span class="tru-vi">${gzVi(p.gan, p.zhi)}</span></div>`).join('');
      const cach = $('cachDoiTuong').value === 'tiet' ? 'tiết' : 'trung khí';
      msg = `Nguyệt tướng <b>${K.ZHI_VI[L.nguyetTuong]} ${K.ZHI[L.nguyetTuong]} (${K.TUONG[L.nguyetTuong][1]})</b> `
        + `dùng từ ${L.moc.truoc.ten[1]} ${L.moc.truoc.ten[0]} (${fmtJD(L.moc.truoc.jd, tz)}) `
        + `đến ${L.moc.sau.ten[1]} ${L.moc.sau.ten[0]} (${fmtJD(L.moc.sau.jd, tz)}), đổi tướng theo ${cach}.`;
      const dk = L.tuDaiKhong;
      msg += `<br>Tuần ${gzVi(L.tuanDau.gan, L.tuanDau.zhi)}: tuần không <b>${L.tuanKhong.map((z) => `${K.ZHI_VI[z]} ${K.ZHI[z]}`).join(', ')}</b>`
        + (dk !== null ? `; tứ đại không vong: <b>${K.EL_VI[dk]}</b> (${dk === 4 ? 'Nhâm Quý Hợi Tý' : 'Canh Tân Thân Dậu'})` : '; không phạm tứ đại không vong') + '.';
      $('lichBox').hidden = false;
      $('lichInfo').innerHTML = msg;
    } else {
      $('lichBox').hidden = true;
    }

    // --- Khoá ---
    const tuanKhong = L ? L.tuanKhong : [];
    const dk = L ? L.tuDaiKhong : null;
    const tags = (el, zhi) => {
      const t = [];
      if (zhi !== undefined && tuanKhong.includes(zhi)) t.push('<span class="tag tag-k">Tuần không</span>');
      if (dk !== null && el === dk) t.push('<span class="tag tag-k">Tứ đại không</span>');
      if (L) t.push(`<span class="tag">${K.vuongSuy(el, L.thang.zhi)}</span>`);
      return t.join('');
    };
    const elNN = K.GAN_EL(r.nhanNguyen);
    const elQT = K.ZHI_EL[r.than.zhi];
    const elTT = K.ZHI_EL[r.tuongThan];
    const elDP = K.ZHI_EL[r.diaPhan];
    const rows = [
      { lbl: 'Nhân nguyên', sub: '人元 · 干', main: K.GAN[r.nhanNguyen], vi: K.GAN_VI[r.nhanNguyen], name: '', el: elNN, extra: tags(elNN) },
      { lbl: 'Quý thần', sub: '贵神 · 神', pre: K.GAN[r.thanCan], main: K.ZHI[r.than.zhi], vi: `${K.GAN_VI[r.thanCan]} ${K.ZHI_VI[r.than.zhi]}`, name: `${r.than.vi} ${r.than.han}`, el: elQT, extra: tags(elQT, r.than.zhi) },
      { lbl: 'Tướng thần', sub: '将神 · 将', pre: K.GAN[r.tuongCan], main: K.ZHI[r.tuongThan], vi: `${K.GAN_VI[r.tuongCan]} ${K.ZHI_VI[r.tuongThan]}`, name: `${K.TUONG[r.tuongThan][1]} ${K.TUONG[r.tuongThan][0]}`, el: elTT, extra: tags(elTT, r.tuongThan) },
      { lbl: 'Địa phân', sub: '地分 · 方', main: K.ZHI[r.diaPhan], vi: K.ZHI_VI[r.diaPhan], name: K.HUONG[r.diaPhan], el: elDP, extra: tags(elDP, r.diaPhan) },
    ];
    const rels = [K.quanHe(elNN, elQT), K.quanHe(elQT, elTT), K.quanHe(elTT, elDP)];
    let html = '';
    rows.forEach((w, i) => {
      html += `<div class="vi el-${w.el}">
        <div class="vi-lbl"><span>${4 - i}. ${w.lbl}</span><small>${w.sub}</small></div>
        <div class="vi-char"><span class="pre">${w.pre || ''}</span>${w.main}</div>
        <div class="vi-info"><div class="vi-name">${w.vi}${w.name ? ` · ${w.name}` : ''}</div>
          <div class="vi-tags"><span class="tag tag-el">${K.EL_VI[w.el]} ${K.EL_HAN[w.el]}</span>${w.extra}</div></div>
      </div>`;
      if (i < 3) html += `<div class="rel" aria-label="Quan hệ ngũ hành">${rels[i]}</div>`;
    });
    $('khoa').innerHTML = html;

    // --- Cách tính ---
    const qnLbl = `${K.ZHI_VI[r.quyNhan]} ${K.ZHI[r.quyNhan]}`;
    $('cachTinh').innerHTML = `
      <li><b>Tướng thần</b> = Địa phân + Nguyệt tướng − Giờ = ${r.diaPhan} + ${nguyetTuong} − ${chiGio}
        → ${K.mod(r.diaPhan + nguyetTuong - chiGio, 12)} = <b>${K.ZHI_VI[r.tuongThan]}</b>
        (đặt ${K.ZHI_VI[nguyetTuong]} lên giờ ${K.ZHI_VI[chiGio]}, đếm thuận đến ${K.ZHI_VI[r.diaPhan]}).</li>
      <li><b>Quý nhân</b> ngày ${K.GAN_VI[canNgay]}, dùng ${ban === 'ngay' ? 'quý nhân ngày' : 'quý nhân đêm'}: <b>${qnLbl}</b>,
        nằm ở ${r.thuan ? 'Hợi → Thìn nên đếm <b>thuận</b>' : 'Tỵ → Tuất nên đếm <b>nghịch</b>'}:
        k = ${r.thuan ? `(${r.diaPhan} − ${r.quyNhan})` : `(${r.quyNhan} − ${r.diaPhan})`} mod 12 = ${r.k}
        → <b>${r.than.vi}</b> (${K.ZHI_VI[r.than.zhi]}).</li>
      <li><b>Can khởi</b> (Ngũ tý nguyên độn) = 2 × (${canNgay} mod 5) = ${r.canKhoi} → ${K.GAN_VI[r.canKhoi]} Tý.
        Nhân nguyên = ${r.canKhoi} + ${r.diaPhan} → <b>${K.GAN_VI[r.nhanNguyen]}</b>;
        Thần can = ${r.canKhoi} + ${r.than.zhi} → ${K.GAN_VI[r.thanCan]};
        Tướng can = ${r.canKhoi} + ${r.tuongThan} → ${K.GAN_VI[r.tuongCan]}.</li>`;

    // --- Văn bản để sao chép ---
    const head = L ? `${gz(L.nam.gan, L.nam.zhi)} ${gz(L.thang.gan, L.thang.zhi)} ${gz(L.ngay.gan, L.ngay.zhi)} ${gz(L.gio.gan, L.gio.zhi)} ${K.ZHI[nguyetTuong]}将占`
      : `${K.GAN[canNgay]}日 ${K.ZHI[chiGio]}时 ${K.ZHI[nguyetTuong]}将占`;
    lastText = [head,
      `人元  ${K.GAN[r.nhanNguyen]}`,
      `贵神  ${K.GAN[r.thanCan]}${K.ZHI[r.than.zhi]}（${r.than.han}）`,
      `将神  ${K.GAN[r.tuongCan]}${K.ZHI[r.tuongThan]}（${K.TUONG[r.tuongThan][0]}）`,
      `地分  ${K.ZHI[r.diaPhan]}`].join('\n');
  }

  $('btnViDu').addEventListener('click', () => {
    $('cheDo').value = 'auto'; syncMode();
    $('thoiGian').value = '2014-09-07T13:30';
    tzSel.value = 8;
    $('diaPhan').value = 8;
    $('ban').value = 'ngay';
    $('cachDoiTuong').value = 'khi';
    $('doiNgay23').checked = true;
    render();
    $('khoa').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  // Lần đầu mở trang thì mở sẵn hướng dẫn
  try {
    if (!localStorage.getItem('kkq-daXemHuongDan')) {
      $('huongDan').open = true;
      localStorage.setItem('kkq-daXemHuongDan', '1');
    }
  } catch { $('huongDan').open = true; }

  $('btnNow').addEventListener('click', () => { setNow(); render(); });
  $('cheDo').addEventListener('change', () => { syncMode(); render(); });
  $('btnCopy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(lastText);
      $('copyMsg').textContent = 'Đã chép khoá.';
    } catch {
      $('copyMsg').textContent = 'Trình duyệt không cho chép tự động.';
    }
    setTimeout(() => { $('copyMsg').textContent = ''; }, 2500);
  });
  document.querySelectorAll('#form input, #form select').forEach((el) => {
    if (el.id !== 'cheDo') el.addEventListener('input', render);
    if (el.id !== 'cheDo') el.addEventListener('change', render);
  });

  setNow();
  syncMode();
  render();

  /* Tự cập nhật: GitHub Pages cho trình duyệt lưu trang 10 phút. Khi mở trang,
     tải lại index.html thẳng từ máy chủ (đồng thời làm mới bản lưu trong trình duyệt);
     nếu số phiên bản khác bản đang chạy thì tải lại trang một lần. */
  (async () => {
    try {
      const meta = document.querySelector('meta[name="phien-ban"]');
      const dangChay = meta ? meta.content : '';
      const res = await fetch(location.pathname, { cache: 'reload' });
      if (!res.ok) return;
      const m = /<meta name="phien-ban" content="([^"]*)"/.exec(await res.text());
      if (!m || m[1] === dangChay) return;
      const khoa = `kkq-da-tai-lai-${m[1]}`;
      if (sessionStorage.getItem(khoa)) return; // tránh tải lại liên tục
      sessionStorage.setItem(khoa, '1');
      location.reload();
    } catch { /* mất mạng hoặc mở file trên máy: bỏ qua */ }
  })();
}
