/**
 * ============================================================================
 * ASTRONOMICAL, LUNAR-SOLAR & 24 TIẾT KHÍ ENGINE (UTC+7 VIETNAM STANDARD)
 * ============================================================================
 * Provides exact calculations for:
 * 1. Julian Day (JD) & Exact Solar Longitude (Kinh độ Mặt Trời) for 24 Tiết Khí (BaZi)
 * 2. Vietnamese Lunar Calendar (Âm lịch Việt Nam - Múi giờ UTC+7) for Tử Vi Đẩu Số
 * 3. True Solar Time (Chân Thái Dương Thời) via Equation of Time & Longitude offset
 * 4. Sexagenary Cycle (60 Hoa Giáp), Nạp Âm, Không Vong, 12 Vòng Trường Sinh
 */

const LunarEngine = (() => {
  const PI = Math.PI;

  // 10 Thiên Can
  const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  const CAN_HAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  const CAN_ELEMENT = ['Mộc', 'Mộc', 'Hỏa', 'Hỏa', 'Thổ', 'Thổ', 'Kim', 'Kim', 'Thủy', 'Thủy'];
  const CAN_POLARITY = [1, -1, 1, -1, 1, -1, 1, -1, 1, -1]; // 1: Dương, -1: Âm

  // 12 Địa Chi
  const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  const CHI_HAN = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  const CHI_ELEMENT = ['Thủy', 'Thổ', 'Mộc', 'Mộc', 'Thổ', 'Hỏa', 'Hỏa', 'Thổ', 'Kim', 'Kim', 'Thổ', 'Thủy'];
  const CHI_POLARITY = [1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1, -1];
  const CHI_ZODIAC = ['Chuột', 'Trâu', 'Hổ', 'Mèo', 'Rồng', 'Rắn', 'Ngựa', 'Dê', 'Khỉ', 'Gà', 'Chó', 'Lợn'];

  // Tàng Can trong 12 Địa Chi (Chính Khí, Trung Khí, Dư Khí) kèm trọng số
  const TANG_CAN = {
    'Tý':   [{ can: 'Quý', role: 'Chính Khí', weight: 100 }],
    'Sửu':  [{ can: 'Kỷ', role: 'Chính Khí', weight: 60 }, { can: 'Quý', role: 'Trung Khí', weight: 30 }, { can: 'Tân', role: 'Dư Khí', weight: 10 }],
    'Dần':  [{ can: 'Giáp', role: 'Chính Khí', weight: 60 }, { can: 'Bính', role: 'Trung Khí', weight: 30 }, { can: 'Mậu', role: 'Dư Khí', weight: 10 }],
    'Mão':  [{ can: 'Ất', role: 'Chính Khí', weight: 100 }],
    'Thìn': [{ can: 'Mậu', role: 'Chính Khí', weight: 60 }, { can: 'Ất', role: 'Trung Khí', weight: 30 }, { can: 'Quý', role: 'Dư Khí', weight: 10 }],
    'Tỵ':   [{ can: 'Bính', role: 'Chính Khí', weight: 60 }, { can: 'Canh', role: 'Trung Khí', weight: 30 }, { can: 'Mậu', role: 'Dư Khí', weight: 10 }],
    'Ngọ':  [{ can: 'Đinh', role: 'Chính Khí', weight: 70 }, { can: 'Kỷ', role: 'Trung Khí', weight: 30 }],
    'Mùi':  [{ can: 'Kỷ', role: 'Chính Khí', weight: 60 }, { can: 'Đinh', role: 'Trung Khí', weight: 30 }, { can: 'Ất', role: 'Dư Khí', weight: 10 }],
    'Thân': [{ can: 'Canh', role: 'Chính Khí', weight: 60 }, { can: 'Nhâm', role: 'Trung Khí', weight: 30 }, { can: 'Mậu', role: 'Dư Khí', weight: 10 }],
    'Dậu':  [{ can: 'Tân', role: 'Chính Khí', weight: 100 }],
    'Tuất': [{ can: 'Mậu', role: 'Chính Khí', weight: 60 }, { can: 'Tân', role: 'Trung Khí', weight: 30 }, { can: 'Đinh', role: 'Dư Khí', weight: 10 }],
    'Hợi':  [{ can: 'Nhâm', role: 'Chính Khí', weight: 70 }, { can: 'Giáp', role: 'Trung Khí', weight: 30 }]
  };

  // 60 Hoa Giáp Nạp Âm
  const NAP_AM_LIST = [
    { name: 'Hải Trung Kim', meaning: 'Vàng trong biển', element: 'Kim' },
    { name: 'Lô Trung Hỏa', meaning: 'Lửa trong lò', element: 'Hỏa' },
    { name: 'Đại Lâm Mộc', meaning: 'Gỗ rừng già', element: 'Mộc' },
    { name: 'Lộ Bàng Thổ', meaning: 'Đất ven đường', element: 'Thổ' },
    { name: 'Kiếm Phong Kim', meaning: 'Vàng mũi kiếm', element: 'Kim' },
    { name: 'Sơn Đầu Hỏa', meaning: 'Lửa đầu núi', element: 'Hỏa' },
    { name: 'Giản Hạ Thủy', meaning: 'Nước dưới khe', element: 'Thủy' },
    { name: 'Thành Đầu Thổ', meaning: 'Đất tường thành', element: 'Thổ' },
    { name: 'Bạch Lạp Kim', meaning: 'Vàng chân đèn', element: 'Kim' },
    { name: 'Dương Liễu Mộc', meaning: 'Gỗ cây liễu', element: 'Mộc' },
    { name: 'Tuyền Trung Thủy', meaning: 'Nước trong suối', element: 'Thủy' },
    { name: 'Ốc Thượng Thổ', meaning: 'Đất mái nhà', element: 'Thổ' },
    { name: 'Tích Lịch Hỏa', meaning: 'Lửa sấm sét', element: 'Hỏa' },
    { name: 'Tùng Bách Mộc', meaning: 'Gỗ tùng bách', element: 'Mộc' },
    { name: 'Trường Lưu Thủy', meaning: 'Nước chảy dài', element: 'Thủy' },
    { name: 'Sa Trung Kim', meaning: 'Vàng trong cát', element: 'Kim' },
    { name: 'Sơn Hạ Hỏa', meaning: 'Lửa chân núi', element: 'Hỏa' },
    { name: 'Bình Địa Mộc', meaning: 'Gỗ đồng bằng', element: 'Mộc' },
    { name: 'Bích Thượng Thổ', meaning: 'Đất trên vách', element: 'Thổ' },
    { name: 'Kim Bạc Kim', meaning: 'Vàng pha bạc', element: 'Kim' },
    { name: 'Phú Đăng Hỏa', meaning: 'Lửa đèn to', element: 'Hỏa' },
    { name: 'Thiên Hà Thủy', meaning: 'Nước ngân hà', element: 'Thủy' },
    { name: 'Đại Dịch Thổ', meaning: 'Đất khu lớn', element: 'Thổ' },
    { name: 'Thoa Xuyến Kim', meaning: 'Vàng trang sức', element: 'Kim' },
    { name: 'Tang Đố Mộc', meaning: 'Gỗ cây dâu', element: 'Mộc' },
    { name: 'Đại Khê Thủy', meaning: 'Nước khe lớn', element: 'Thủy' },
    { name: 'Sa Trung Thổ', meaning: 'Đất pha cát', element: 'Thổ' },
    { name: 'Thiên Thượng Hỏa', meaning: 'Lửa trên trời', element: 'Hỏa' },
    { name: 'Thạch Lựu Mộc', meaning: 'Gỗ cây lựu', element: 'Mộc' },
    { name: 'Đại Hải Thủy', meaning: 'Nước biển lớn', element: 'Thủy' }
  ];

  // 12 Vòng Trường Sinh
  const TRUONG_SINH_STAGES = [
    'Trường Sinh', 'Mộc Dục', 'Quan Đới', 'Lâm Quan', 'Đế Vượng',
    'Suy', 'Bệnh', 'Tử', 'Mộ', 'Tuyệt', 'Thai', 'Dưỡng'
  ];

  // 24 Tiết Khí (bắt đầu từ Xuân Phân = 0 độ kinh độ Mặt Trời)
  const SOLAR_TERMS = [
    { deg: 315, name: 'Lập Xuân', monthChi: 'Dần', isTiet: true, desc: 'Khởi đầu mùa Xuân - Dương khí thăng phát' },
    { deg: 330, name: 'Vũ Thủy', monthChi: 'Dần', isTiet: false, desc: 'Mưa ẩm đầu xuân, băng tuyết tan thành nước' },
    { deg: 345, name: 'Kinh Trập', monthChi: 'Mão', isTiet: true, desc: 'Sấm xuân vang rền, vạn vật bừng tỉnh' },
    { deg: 0,   name: 'Xuân Phân', monthChi: 'Mão', isTiet: false, desc: 'Giữa mùa Xuân, ngày đêm dài bằng nhau' },
    { deg: 15,  name: 'Thanh Minh', monthChi: 'Thìn', isTiet: true, desc: 'Trời trong sáng, khí đất giao hòa' },
    { deg: 30,  name: 'Cốc Vũ', monthChi: 'Thìn', isTiet: false, desc: 'Mưa rào nuôi dưỡng ngũ cốc sinh trưởng' },
    { deg: 45,  name: 'Lập Hạ', monthChi: 'Tỵ', isTiet: true, desc: 'Khởi đầu mùa Hạ - Hỏa khí bắt đầu vượng' },
    { deg: 60,  name: 'Tiểu Mãn', monthChi: 'Tỵ', isTiet: false, desc: 'Lúa chiêm bắt đầu chắc hạt, dương khí đầy' },
    { deg: 75,  name: 'Mang Chủng', monthChi: 'Ngọ', isTiet: true, desc: 'Ngũ cốc có râu chín, Hỏa khí cực thịnh' },
    { deg: 90,  name: 'Hạ Chí', monthChi: 'Ngọ', isTiet: false, desc: 'Đỉnh điểm mùa Hạ, Dương cực sinh Âm' },
    { deg: 105, name: 'Tiểu Thử', monthChi: 'Mùi', isTiet: true, desc: 'Nắng nóng bắt đầu gay gắt, Thổ khí táo nhiệt' },
    { deg: 120, name: 'Đại Thử', monthChi: 'Mùi', isTiet: false, desc: 'Nóng bức cực độ cùng độ ẩm cao' },
    { deg: 135, name: 'Lập Thu', monthChi: 'Thân', isTiet: true, desc: 'Khởi đầu mùa Thu - Kim khí thu liễm' },
    { deg: 150, name: 'Xử Thử', monthChi: 'Thân', isTiet: false, desc: 'Cơn nắng hạ chấm dứt, gió thu mát mẻ' },
    { deg: 165, name: 'Bạch Lộ', monthChi: 'Dậu', isTiet: true, desc: 'Sương trắng đọng trên lá, Kim khí tinh thuần' },
    { deg: 180, name: 'Thu Phân', monthChi: 'Dậu', isTiet: false, desc: 'Giữa mùa Thu, Âm Dương quân bình' },
    { deg: 195, name: 'Hàn Lộ', monthChi: 'Tuất', isTiet: true, desc: 'Sương lạnh giá, khí trời chuyển sang thu muộn' },
    { deg: 210, name: 'Sương Giáng', monthChi: 'Tuất', isTiet: false, desc: 'Sương muối bắt đầu rơi, chuẩn bị lập đông' },
    { deg: 225, name: 'Lập Đông', monthChi: 'Hợi', isTiet: true, desc: 'Khởi đầu mùa Đông - Thủy khí tàng trữ' },
    { deg: 240, name: 'Tiểu Tuyết', monthChi: 'Hợi', isTiet: false, desc: 'Tuyết nhỏ bắt đầu rơi, âm hàn tăng dần' },
    { deg: 255, name: 'Đại Tuyết', monthChi: 'Tý', isTiet: true, desc: 'Tuyết lớn, Thủy khí nắm lệnh cực vượng' },
    { deg: 270, name: 'Đông Chí', monthChi: 'Tý', isTiet: false, desc: 'Đỉnh điểm mùa Đông, Âm cực nhất Dương sinh' },
    { deg: 285, name: 'Tiểu Hàn', monthChi: 'Sửu', isTiet: true, desc: 'Rét nhẹ, đất đóng băng lạnh lẽo' },
    { deg: 300, name: 'Đại Hàn', monthChi: 'Sửu', isTiet: false, desc: 'Rét đậm nhất trong năm, khép lại vòng tuế vận' }
  ];

  // Danh sách các tỉnh thành để tính Chân Thái Dương Thời
  const CITIES = [
    { id: 'hanoi', name: 'Hà Nội & Miền Bắc (105.85°Đ)', lon: 105.85, tz: 7 },
    { id: 'haiphong', name: 'Hải Phòng / Quảng Ninh (106.68°Đ)', lon: 106.68, tz: 7 },
    { id: 'dienbien', name: 'Điện Biên / Tây Bắc (103.01°Đ)', lon: 103.01, tz: 7 },
    { id: 'nghean', name: 'Nghệ An / Thanh Hóa (105.68°Đ)', lon: 105.68, tz: 7 },
    { id: 'hue', name: 'Huế / Đà Nẵng / Miền Trung (108.20°Đ)', lon: 108.20, tz: 7 },
    { id: 'quynhon', name: 'Quy Nhơn / Nha Trang (109.19°Đ)', lon: 109.19, tz: 7 },
    { id: 'taynguyen', name: 'Đà Lạt / Tây Nguyên (108.45°Đ)', lon: 108.45, tz: 7 },
    { id: 'hcm', name: 'TP. Hồ Chí Minh & Đông Nam Bộ (106.66°Đ)', lon: 106.66, tz: 7 },
    { id: 'cantho', name: 'Cần Thơ & Miền Tây (105.78°Đ)', lon: 105.78, tz: 7 },
    { id: 'standard', name: 'Giờ Chuẩn Múi Giờ UTC+7 (105.00°Đ)', lon: 105.00, tz: 7 }
  ];

  function INT(d) {
    return Math.floor(d);
  }

  /**
   * Đổi ngày Dương lịch sang Julian Day Number (tại 0h UTC của ngày đó)
   */
  function jdFromDate(dd, mm, yy) {
    const a = INT((14 - mm) / 12);
    const y = yy + 4800 - a;
    const m = mm + 12 * a - 3;
    let jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) {
      jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    }
    return jd;
  }

  /**
   * Julian Day có cả giờ phút giây (tính theo UTC)
   */
  function exactJD(yy, mm, dd, hour = 12, minute = 0, tz = 7) {
    const baseJD = jdFromDate(dd, mm, yy) - 0.5; // 0h UTC
    const utcHours = hour + minute / 60 - tz;
    return baseJD + utcHours / 24.0;
  }

  /**
   * Đổi Julian Day Number (số nguyên) về [dd, mm, yy]
   */
  function jdToDate(jd) {
    let a, b, c;
    if (jd > 2299160) {
      a = jd + 32044;
      b = INT((4 * a + 3) / 146097);
      c = a - INT((b * 146097) / 4);
    } else {
      b = 0;
      c = jd + 32082;
    }
    const d = INT((4 * c + 3) / 1461);
    const e = c - INT((1461 * d) / 4);
    const m = INT((5 * e + 2) / 153);
    const day = e - INT((153 * m + 2) / 5) + 1;
    const month = m + 3 - 12 * INT(m / 10);
    const year = b * 100 + d - 4800 + INT(m / 10);
    return [day, month, year];
  }

  /**
   * Kinh độ Mặt Trời chính xác (0° - 360°) tại thời điểm jdn
   */
  function getSunLongitudeDegrees(jdn) {
    const T = (jdn - 2451545.0) / 36525;
    const T2 = T * T;
    const dr = PI / 180;
    const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL = DL + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    let L = L0 + DL;
    L = L - 0.00569 - 0.00478 * Math.sin(dr * (125.04 - 1934.136 * T));
    let deg = L % 360;
    if (deg < 0) deg += 360;
    return deg;
  }

  /**
   * Tính điểm Sóc (New Moon) thứ k kể từ 1/1/1900
   */
  function getNewMoonDay(k, timeZone = 7) {
    const T = k / 1236.85;
    const T2 = T * T;
    const T3 = T2 * T;
    const dr = PI / 180;
    let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 = Jd1 + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
    C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    let deltat;
    if (T < -11) {
      deltat = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3;
    } else {
      deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
    }
    const JdNew = Jd1 + C1 - deltat;
    return INT(JdNew + 0.5 + timeZone / 24);
  }

  function getSunLongitudeSector(jdn, timeZone = 7) {
    const deg = getSunLongitudeDegrees(jdn - 0.5 - timeZone / 24);
    return INT(deg / 30);
  }

  function getLunarMonth11(yy, timeZone = 7) {
    const off = jdFromDate(31, 12, yy) - 2415021;
    const k = INT(off / 29.530588853);
    let nm = getNewMoonDay(k, timeZone);
    const sunLong = getSunLongitudeSector(nm, timeZone);
    if (sunLong >= 9) {
      nm = getNewMoonDay(k - 1, timeZone);
    }
    return nm;
  }

  function getLeapMonthOffset(a11, timeZone = 7) {
    const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let last = 0;
    let i = 1;
    let arc = getSunLongitudeSector(getNewMoonDay(k + i, timeZone), timeZone);
    do {
      last = arc;
      i++;
      arc = getSunLongitudeSector(getNewMoonDay(k + i, timeZone), timeZone);
    } while (arc !== last && i < 14);
    return i - 1;
  }

  /**
   * Đổi Dương lịch sang Âm lịch Việt Nam (UTC+7)
   * Trả về { day, month, year, isLeap, jd }
   */
  function solarToLunar(dd, mm, yy, timeZone = 7) {
    const dayNumber = jdFromDate(dd, mm, yy);
    const k = INT((dayNumber - 2415021.076998695) / 29.530588853);
    let monthStart = getNewMoonDay(k + 1, timeZone);
    if (monthStart > dayNumber) {
      monthStart = getNewMoonDay(k, timeZone);
    }
    let a11 = getLunarMonth11(yy, timeZone);
    let b11 = a11;
    let lunarYear;
    if (a11 >= monthStart) {
      lunarYear = yy;
      a11 = getLunarMonth11(yy - 1, timeZone);
    } else {
      lunarYear = yy + 1;
      b11 = getLunarMonth11(yy + 1, timeZone);
    }
    const lunarDay = dayNumber - monthStart + 1;
    const diff = INT((monthStart - a11) / 29);
    let lunarLeap = false;
    let lunarMonth = diff + 11;
    if (b11 - a11 > 365) {
      const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
      if (diff >= leapMonthDiff) {
        lunarMonth = diff + 10;
        if (diff === leapMonthDiff) {
          lunarLeap = true;
        }
      }
    }
    if (lunarMonth > 12) {
      lunarMonth = lunarMonth - 12;
    }
    if (lunarMonth >= 11 && diff < 4) {
      lunarYear -= 1;
    }
    return {
      day: lunarDay,
      month: lunarMonth,
      year: lunarYear,
      isLeap: lunarLeap,
      jd: dayNumber
    };
  }

  /**
   * Đổi Âm lịch sang Dương lịch
   */
  function lunarToSolar(lunarDay, lunarMonth, lunarYear, lunarLeap = false, timeZone = 7) {
    let a11, b11;
    if (lunarMonth < 11) {
      a11 = getLunarMonth11(lunarYear - 1, timeZone);
      b11 = getLunarMonth11(lunarYear, timeZone);
    } else {
      a11 = getLunarMonth11(lunarYear, timeZone);
      b11 = getLunarMonth11(lunarYear + 1, timeZone);
    }
    const k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853);
    let off = lunarMonth - 11;
    if (off < 0) {
      off += 12;
    }
    if (b11 - a11 > 365) {
      const leapOff = getLeapMonthOffset(a11, timeZone);
      let leapMonth = leapOff - 2;
      if (leapMonth < 0) {
        leapMonth += 12;
      }
      if (lunarLeap && lunarMonth !== leapMonth) {
        return [0, 0, 0];
      } else if (lunarLeap || off >= leapOff) {
        off += 1;
      }
    }
    const monthStart = getNewMoonDay(k + off, timeZone);
    return jdToDate(monthStart + lunarDay - 1);
  }

  /**
   * Tính Chân Thái Dương Thời (True Solar Time)
   * Dựa trên kinh độ địa phương (so với 105°Đ của UTC+7) + Phương trình thời gian (Equation of Time)
   */
  function getTrueSolarTime(year, month, day, hour, minute, longitude = 105.85, tz = 7) {
    const standardMeridian = tz * 15; // 105° cho UTC+7
    // Chênh lệch kinh độ: mỗi độ = 4 phút
    const lonOffsetMin = (longitude - standardMeridian) * 4;

    // Phương trình thời gian (Equation of Time) theo ngày trong năm
    const jd0 = jdFromDate(1, 1, year);
    const jdNow = jdFromDate(day, month, year);
    const dayOfYear = jdNow - jd0 + 1;
    const B = (2 * PI * (dayOfYear - 81)) / 364;
    const eotMin = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);

    const totalOffsetMin = Math.round(lonOffsetMin + eotMin);
    let totalMin = hour * 60 + minute + totalOffsetMin;
    let dayShift = 0;
    if (totalMin < 0) {
      totalMin += 1440;
      dayShift = -1;
    } else if (totalMin >= 1440) {
      totalMin -= 1440;
      dayShift = 1;
    }
    const trueHour = Math.floor(totalMin / 60);
    const trueMinute = totalMin % 60;

    return {
      trueHour,
      trueMinute,
      dayShift,
      lonOffsetMin: Math.round(lonOffsetMin * 10) / 10,
      eotMin: Math.round(eotMin * 10) / 10,
      totalOffsetMin,
      formatted: `${String(trueHour).padStart(2, '0')}:${String(trueMinute).padStart(2, '0')}`
    };
  }

  /**
   * Tìm thời điểm chính xác (JD) khi Mặt Trời đạt kinh độ targetDeg gần thời điểm jdGuess
   */
  function findSolarTermJD(jdGuess, targetDeg) {
    let jd = jdGuess;
    for (let i = 0; i < 12; i++) {
      const curDeg = getSunLongitudeDegrees(jd);
      let diff = targetDeg - curDeg;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      if (Math.abs(diff) < 0.00005) break;
      jd += (diff / 360.0) * 365.2422;
    }
    return jd;
  }

  /**
   * Đổi JD chính xác (có phần thập phân) sang chuỗi ngày giờ địa phương (UTC+7)
   */
  function formatExactJD(jd, tz = 7) {
    const localJD = jd + 0.5 + tz / 24.0;
    const dayInt = Math.floor(localJD);
    const frac = localJD - dayInt;
    const [d, m, y] = jdToDate(dayInt);
    const totalMinutes = Math.round(frac * 1440);
    const hh = Math.floor(totalMinutes / 60) % 24;
    const mm = totalMinutes % 60;
    return {
      day: d, month: m, year: y, hour: hh, minute: mm,
      text: `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y} ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
    };
  }

  /**
   * Xác định Tiết Khí hiện tại, Tiết trước và Tiết sau (để tính tháng Bát Tự & Đại Vận)
   */
  function getSolarTermInfo(jdBirth) {
    const sunDeg = getSunLongitudeDegrees(jdBirth);
    // Dịch góc sao cho Lập Xuân (315°) là 0° của năm Mệnh Lý
    const shiftedDeg = (sunDeg - 315 + 360) % 360;
    const monthIndex = Math.floor(shiftedDeg / 30); // 0 = Dần (Lập Xuân -> Kinh Trập), ..., 11 = Sửu
    const termIndexIn24 = Math.floor(shiftedDeg / 15); // 0..23

    const currentTerm = SOLAR_TERMS[termIndexIn24];
    const prevTietIndex = monthIndex * 2; // Chỉ số Tiết đầu tháng
    const nextTietIndex = ( prevTietIndex + 2 ) % 24;

    const prevTietDef = SOLAR_TERMS[prevTietIndex];
    const nextTietDef = SOLAR_TERMS[nextTietIndex];

    // Khoảng cách độ tới Tiết trước và Tiết sau
    const degSincePrevTiet = shiftedDeg - monthIndex * 30;
    const degToNextTiet = 30 - degSincePrevTiet;

    const prevTietJD = findSolarTermJD(jdBirth - degSincePrevTiet * 1.014, prevTietDef.deg);
    const nextTietJD = findSolarTermJD(jdBirth + degToNextTiet * 1.014, nextTietDef.deg);

    return {
      sunDeg: Math.round(sunDeg * 100) / 100,
      monthIndex, // 0: Dần, 1: Mão, ..., 11: Sửu
      monthChiIndex: (monthIndex + 2) % 12, // 2: Dần, 3: Mão, ...
      currentTerm,
      prevTiet: {
        ...prevTietDef,
        jd: prevTietJD,
        daysDiff: Math.max(0.01, jdBirth - prevTietJD),
        formatted: formatExactJD(prevTietJD)
      },
      nextTiet: {
        ...nextTietDef,
        jd: nextTietJD,
        daysDiff: Math.max(0.01, nextTietJD - jdBirth),
        formatted: formatExactJD(nextTietJD)
      }
    };
  }

  /**
   * Tính Nạp Âm của một cặp Can Chi
   */
  function getNapAm(canIndex, chiIndex) {
    // Tìm vị trí trong 60 Hoa Giáp (0..59)
    for (let i = 0; i < 60; i++) {
      if (i % 10 === canIndex && i % 12 === chiIndex) {
        const pairIdx = Math.floor(i / 2);
        return {
          ...NAP_AM_LIST[pairIdx],
          hoaGiapIndex: i
        };
      }
    }
    return NAP_AM_LIST[0];
  }

  /**
   * Tính Tuần Không Vong của 1 trụ (Can, Chi)
   */
  function getKhongVong(canIndex, chiIndex) {
    // Hiệu số Chi - Can cho biết tuần Giáp nào
    const diff = (chiIndex - canIndex + 12) % 12;
    // Hai địa chi Không Vong là (diff - 2 + 12) % 12 và (diff - 1 + 12) % 12
    const kv1 = (diff + 10) % 12;
    const kv2 = (diff + 11) % 12;
    return [CHI[kv1], CHI[kv2]];
  }

  /**
   * Tính Vòng Trường Sinh của Thiên Can tại Địa Chi
   * Theo trường phái truyền thống Tử Bình (Ngũ Dương thuận, Ngũ Âm nghịch; Mậu Kỷ đồng cung với Bính Đinh)
   */
  function getTruongSinh(canIndex, chiIndex) {
    // Vị trí Trường Sinh của 10 Can:
    // Giáp(0): Hợi(11), Ất(1): Ngọ(6), Bính(2): Dần(2), Đinh(3): Dậu(9),
    // Mậu(4): Dần(2), Kỷ(5): Dậu(9), Canh(6): Tỵ(5), Tân(7): Tý(0),
    // Nhâm(8): Thân(8), Quý(9): Mão(3)
    const startChi = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3][canIndex];
    const isYang = CAN_POLARITY[canIndex] === 1;
    const offset = isYang
      ? (chiIndex - startChi + 12) % 12
      : (startChi - chiIndex + 12) % 12;
    return TRUONG_SINH_STAGES[offset];
  }

  /**
   * Tính Thập Thần của targetCanIndex so với dayMasterCanIndex (Nhật Chủ)
   */
  function getThapThan(dayMasterIdx, targetCanIdx) {
    const dmElem = Math.floor(dayMasterIdx / 2); // 0:Mộc, 1:Hỏa, 2:Thổ, 3:Kim, 4:Thủy
    const tgElem = Math.floor(targetCanIdx / 2);
    const samePolarity = (dayMasterIdx % 2) === (targetCanIdx % 2);
    const rel = (tgElem - dmElem + 5) % 5;

    if (rel === 0) return samePolarity ? { name: 'Tỷ Kiên', short: 'Tỷ', group: 'Tỷ Kiếp' } : { name: 'Kiếp Tài', short: 'Kiếp', group: 'Tỷ Kiếp' };
    if (rel === 1) return samePolarity ? { name: 'Thực Thần', short: 'Thực', group: 'Thực Thương' } : { name: 'Thương Quan', short: 'Thương', group: 'Thực Thương' };
    if (rel === 2) return samePolarity ? { name: 'Thiên Tài', short: 'T.Tài', group: 'Tài Tinh' } : { name: 'Chính Tài', short: 'C.Tài', group: 'Tài Tinh' };
    if (rel === 3) return samePolarity ? { name: 'Thất Sát', short: 'Sát', group: 'Quan Sát' } : { name: 'Chính Quan', short: 'Quan', group: 'Quan Sát' };
    return samePolarity ? { name: 'Thiên Ấn', short: 'Kiêu', group: 'Ấn Tinh' } : { name: 'Chính Ấn', short: 'Ấn', group: 'Ấn Tinh' };
  }

  /**
   * Chuyển Giờ (0-23) sang chỉ số Địa Chi giờ (0=Tý .. 11=Hợi)
   * Lưu ý: 23:00-23:59 là Giờ Tý Đêm (Dạ Tý / Tảo Tý tùy cấu hình)
   */
  function getHourChiIndex(hour) {
    if (hour === 23 || hour === 0) return 0; // Tý
    return Math.floor((hour + 1) / 2);
  }

  return {
    CAN, CAN_HAN, CAN_ELEMENT, CAN_POLARITY,
    CHI, CHI_HAN, CHI_ELEMENT, CHI_POLARITY, CHI_ZODIAC,
    TANG_CAN, NAP_AM_LIST, TRUONG_SINH_STAGES, SOLAR_TERMS, CITIES,
    jdFromDate, exactJD, jdToDate,
    solarToLunar, lunarToSolar,
    convertSolarToLunar: solarToLunar, convertLunarToSolar: lunarToSolar,
    getTrueSolarTime, getSolarTermInfo,
    getNapAm, getKhongVong, getTruongSinh, getThapThan, getHourChiIndex
  };
})();
