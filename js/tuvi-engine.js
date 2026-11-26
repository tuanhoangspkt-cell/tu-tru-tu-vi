/**
 * ============================================================================
 * TỬ VI ĐẨU SỐ (PURPLE STAR ASTROLOGY) MULTI-SCHOOL ENGINE
 * ============================================================================
 * An sao chuẩn xác 110+ Chính & Phụ Tinh, Tuần/Triệt, Đại Hạn, Tiểu Hạn.
 * Tổng hợp 4 trường phái Tử Vi lớn:
 * 1. Nam Phái Tam Hợp & Cách Cục Cổ Truyền (Thái Thứ Lang / Toàn Thư)
 * 2. Trường Phái Cụ Thiên Lương (Tử Vi Nghiệm Lý - Vòng Thái Tuế & Mệnh Cục)
 * 3. Bắc Phái Khâm Thiên Môn & Tứ Hóa Phi Tinh (Lai Nhân Cung, Tự Hóa, 48 Phi Hóa)
 * 4. Trung Châu Phái (Vương Đình Chi - 60 Tinh Hệ & Đối Tinh)
 */

const TuViEngine = (() => {
  const {
    CAN, CHI, CAN_ELEMENT, CHI_ELEMENT,
    solarToLunar, getNapAm, getHourChiIndex
  } = LunarEngine;

  // 12 Cung chức năng theo chiều thuận kim đồng hồ (hoặc nghịch tùy giới tính, nhưng an 12 cung chuẩn Việt Nam là Nghịch chiều kim đồng hồ: Mệnh -> Phụ Mẫu -> Phúc Đức -> Điền Trạch -> Quan Lộc -> Nô Bộc -> Thiên Di -> Tật Ách -> Tài Bạch -> Tử Tức -> Phu Thê -> Huynh Đệ)
  // Lưu ý: Trong Tử Vi Việt Nam truyền thống, thứ tự 12 cung đi THUẬN chiều Địa Chi:
  // Mệnh -> Huynh Đệ -> Phu Thê -> Tử Tức -> Tài Bạch -> Tật Ách -> Thiên Di -> Nô Bộc -> Quan Lộc -> Điền Trạch -> Phúc Đức -> Phụ Mẫu (tức đi ngược chiều kim đồng hồ là Mệnh -> Phụ -> Phúc -> Điền -> Quan -> Nô -> Di -> Tật -> Tài -> Tử -> Phu -> Huynh)
  const PALACE_NAMES = [
    { key: 'menh',  name: 'MỆNH',     sub: 'Bản Mệnh • Tính Cách • Cốt Cách' },
    { key: 'phu',   name: 'PHỤ MẪU',  sub: 'Cha Mẹ • Cấp Trên • Học Vấn Đầu Đời' },
    { key: 'phuc',  name: 'PHÚC ĐỨC', sub: 'Phúc Phần Họ Hàng • Đời Sống Tinh Thần' },
    { key: 'dien',  name: 'ĐIỀN TRẠCH', sub: 'Nhà Cửa • Bất Động Sản • Nơi Làm Việc' },
    { key: 'quan',  name: 'QUAN LỘC', sub: 'Sự Nghiệp • Công Danh • Chức Vụ' },
    { key: 'no',    name: 'NÔ BỘC',   sub: 'Bạn Bè • Cộng Sự • Nhân Viên' },
    { key: 'di',    name: 'THIÊN DI', sub: 'Xuất Ngoại • Giao Tiếp Xã Hội • Thời Thế' },
    { key: 'tat',   name: 'TẬT ÁCH',  sub: 'Sức Khỏe • Cơ Địa • Tai Ách Tiềm Ẩn' },
    { key: 'tai',   name: 'TÀI BẠCH', sub: 'Tài Chính • Dòng Tiền • Phương Thức Kiếm Tiền' },
    { key: 'tu',    name: 'TỬ TỨC',   sub: 'Con Cái • Đệ Tử • Hậu Thế' },
    { key: 'the',   name: 'PHU THÊ',  sub: 'Hôn Nhân • Người Phối Ngẫu • Đối Tác Sâu' },
    { key: 'huynh', name: 'HUYNH ĐỆ', sub: 'Anh Chị Em • Đồng Nghiệp Thân Cận' }
  ];

  // Thông tin Ngũ Hành & Đặc tính của 14 Chính Tinh
  const CHINH_TINH_META = {
    'Tử Vi':      { element: 'Thổ', polarity: 'Âm',   type: 'Đế Tinh', desc: 'Tôn quý, lãnh đạo, uy nghiêm, bao dung, chủ về quyền lực và tổ chức.' },
    'Liêm Trinh': { element: 'Hỏa', polarity: 'Âm',   type: 'Quyền/Đào Hoa', desc: 'Thanh liêm, kỷ luật, quyết đoán, kiêm Thứ Đào Hoa tinh tế nhạy cảm.' },
    'Thiên Đồng': { element: 'Thủy', polarity: 'Dương', type: 'Phúc Tinh', desc: 'Phúc hậu, nhân từ, nghệ thuật, thích hưởng thụ, hay thay đổi làm mới.' },
    'Vũ Khúc':    { element: 'Kim', polarity: 'Âm',   type: 'Tài Tinh', desc: 'Tài tinh đệ nhất, thực tế, nghị lực, quyết đoán tài chính, hơi cô khắc.' },
    'Thái Dương': { element: 'Hỏa', polarity: 'Dương', type: 'Quý Tinh', desc: 'Quang minh chính đại, bác ái, danh tiếng, công danh, đại diện cho người nam/cha.' },
    'Thiên Cơ':   { element: 'Mộc', polarity: 'Âm',   type: 'Thiện/Trí Tinh', desc: 'Mưu lược, cơ biến, nghiên cứu, tham mưu, kỹ thuật, tâm linh.' },
    'Thiên Phủ':  { element: 'Thổ', polarity: 'Dương', type: 'Tài Khố Đế Tinh', desc: 'Kho tàng trời ban, bảo thủ an toàn, quản lý tài sản, bao dung phúc hậu.' },
    'Thái Âm':    { element: 'Thủy', polarity: 'Âm',   type: 'Phú Tinh', desc: 'Điền sản, tài chính, nghệ thuật, dịu dàng tinh tế, đại diện cho người nữ/mẹ.' },
    'Tham Lang':  { element: 'Thủy', polarity: 'Dương', type: 'Đào Hoa/Dục Vọng', desc: 'Đa tài đa nghệ, giao tế giỏi, khát vọng lớn, duyên tâm linh tôn giáo.' },
    'Cự Môn':     { element: 'Thủy', polarity: 'Âm',   type: 'Ám Tinh', desc: 'Hùng biện, ngôn từ sắc bén, phân tích sâu, hợp luật sư, giảng dạy, ngoại giao.' },
    'Thiên Tướng':{ element: 'Thủy', polarity: 'Dương', type: 'Ấn Tinh', desc: 'Ấn tín công danh, trọng nghĩa khí, phò tá đắc lực, ưa hình thức lịch lãm.' },
    'Thiên Lương':{ element: 'Mộc', polarity: 'Âm',   type: 'Ấm/Thọ Tinh', desc: 'Che chở, phúc thọ, y dược, giáo dục, giám sát, thanh cao nguyên tắc.' },
    'Thất Sát':   { element: 'Kim', polarity: 'Dương', type: 'Tướng Tinh', desc: 'Uy dũng sát phạt, tiên phong mở đường, độc lập kiên cường.' },
    'Phá Quân':   { element: 'Thủy', polarity: 'Âm',   type: 'Hao Tinh', desc: 'Phá cũ lập mới, táo bạo đột phá, hao tán trước thành tựu sau.' }
  };

  // Bảng Miếu (M), Vượng (V), Đắc (Đ), Bình (B), Hãm (H) của 14 Chính Tinh theo 12 Địa Chi (0=Tý .. 11=Hợi)
  const BRIGHTNESS_TABLE = {
    'Tử Vi':       ['B', 'Đ', 'M', 'B', 'V', 'M', 'M', 'Đ', 'M', 'B', 'V', 'B'],
    'Liêm Trinh':  ['V', 'Đ', 'V', 'H', 'Đ', 'H', 'V', 'Đ', 'V', 'H', 'Đ', 'H'],
    'Thiên Đồng':  ['V', 'H', 'M', 'Đ', 'H', 'Đ', 'H', 'H', 'M', 'H', 'H', 'M'],
    'Vũ Khúc':     ['V', 'M', 'Đ', 'H', 'M', 'B', 'V', 'M', 'Đ', 'V', 'M', 'B'],
    'Thái Dương':  ['H', 'H', 'V', 'M', 'V', 'V', 'M', 'Đ', 'B', 'H', 'H', 'H'],
    'Thiên Cơ':    ['Đ', 'H', 'Đ', 'M', 'M', 'V', 'Đ', 'H', 'Đ', 'M', 'M', 'B'],
    'Thiên Phủ':   ['M', 'M', 'M', 'B', 'M', 'Đ', 'V', 'M', 'Đ', 'B', 'M', 'Đ'],
    'Thái Âm':     ['M', 'M', 'H', 'H', 'H', 'H', 'H', 'B', 'Đ', 'V', 'V', 'M'],
    'Tham Lang':   ['V', 'M', 'B', 'H', 'V', 'H', 'V', 'M', 'B', 'H', 'V', 'H'],
    'Cự Môn':      ['V', 'H', 'M', 'M', 'H', 'H', 'V', 'H', 'Đ', 'M', 'H', 'V'],
    'Thiên Tướng': ['V', 'Đ', 'M', 'H', 'V', 'Đ', 'V', 'Đ', 'M', 'H', 'Đ', 'Đ'],
    'Thiên Lương': ['M', 'V', 'M', 'V', 'M', 'H', 'M', 'Đ', 'H', 'Đ', 'M', 'H'],
    'Thất Sát':    ['M', 'Đ', 'M', 'H', 'H', 'B', 'M', 'Đ', 'M', 'B', 'Đ', 'H'],
    'Phá Quân':    ['M', 'V', 'H', 'H', 'Đ', 'H', 'M', 'V', 'H', 'H', 'Đ', 'B']
  };

  // Bảng Tứ Hóa theo 10 Thiên Can: [Hóa Lộc, Hóa Quyền, Hóa Khoa, Hóa Kỵ]
  // Bản Toàn Thư / Nam Phái chuẩn Việt Nam
  const TU_HOA_NAM_PHAI = {
    'Giáp': ['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương'],
    'Ất':   ['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm'],
    'Bính': ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'],
    'Đinh': ['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn'],
    'Mậu':  ['Tham Lang', 'Thái Âm', 'Hữu Bật', 'Thiên Cơ'],
    'Kỷ':   ['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc'],
    'Canh': ['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'],
    'Tân':  ['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương'],
    'Nhâm': ['Thiên Lương', 'Tử Vi', 'Tả Phù', 'Vũ Khúc'],
    'Quý':  ['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang']
  };

  // Bản Bắc Phái / Trung Châu đối chiếu (Canh: Thái Dương - Vũ Khúc - Thiên Đồng - Thái Âm)
  const TU_HOA_BAC_PHAI_DIFF = {
    'Canh': ['Thái Dương', 'Vũ Khúc', 'Thiên Đồng', 'Thái Âm'],
    'Nhâm': ['Thiên Lương', 'Tử Vi', 'Thiên Phủ', 'Vũ Khúc']
  };

  /**
   * Tính Cục của lá số Tử Vi dựa theo Can Năm Sinh và Chi Cung Mệnh
   * Trả về { cucNum, cucName, cucElement }
   */
  function calculateCuc(yearCanIdx, menhChiIdx) {
    // Ngũ Hổ Độn tìm Thiên Can của cung Mệnh
    const startCanDan = ((yearCanIdx % 5) * 2 + 2) % 10;
    const offsetFromDan = (menhChiIdx - 2 + 12) % 12;
    const menhCanIdx = (startCanDan + offsetFromDan) % 10;

    // Nạp Âm của (menhCanIdx, menhChiIdx) cho biết Ngũ Hành Cục
    const napAm = getNapAm(menhCanIdx, menhChiIdx);
    const mapCuc = {
      'Thủy': { cucNum: 2, cucName: 'Thủy Nhị Cục', element: 'Thủy' },
      'Mộc':  { cucNum: 3, cucName: 'Mộc Tam Cục',  element: 'Mộc' },
      'Kim':  { cucNum: 4, cucName: 'Kim Tứ Cục',   element: 'Kim' },
      'Thổ':  { cucNum: 5, cucName: 'Thổ Ngũ Cục',  element: 'Thổ' },
      'Hỏa':  { cucNum: 6, cucName: 'Hỏa Lục Cục',  element: 'Hỏa' }
    };
    return {
      ...mapCuc[napAm.element],
      menhCanIdx,
      menhCan: CAN[menhCanIdx]
    };
  }

  /**
   * Tính vị trí sao Tử Vi (0=Tý .. 11=Hợi) từ Ngày Âm lịch (1..30) và Cục (2,3,4,5,6)
   * Thuật toán chuẩn:
   * Nếu ngày chia hết cho Cục -> thương số q, đếm thuận từ Dần(2) đi (q - 1) bước
   * Nếu không chia hết -> mượn x sao cho (day + x) chia hết cho Cục:
   *   Nếu x lẻ -> lùi x bước từ vị trí thương số
   *   Nếu x chẵn -> tiến x bước từ vị trí thương số
   */
  function getTuViChiIndex(lunarDay, cucNum) {
    const rem = lunarDay % cucNum;
    const x = rem === 0 ? 0 : (cucNum - rem);
    const q = (lunarDay + x) / cucNum;
    let basePos = (2 + q - 1) % 12; // Khởi từ Dần (2)
    if (x % 2 === 1) {
      basePos = (basePos - x + 12) % 12;
    } else if (x > 0) {
      basePos = (basePos + x) % 12;
    }
    return basePos;
  }

  /**
   * Lập lá số Tử Vi Đẩu Số hoàn chỉnh
   */
  function calculateTuVi(input) {
    const {
      name = 'Đương Số',
      gender = 'male',
      year, month, day, hour, minute = 0,
      viewYear = 2026,
      useTrueSolarTime = true,
      longitude = 105.85
    } = input;

    // 1. Đổi sang Chân Thái Dương Thời nếu chọn
    let cYear = year, cMonth = month, cDay = day, cHour = hour;
    const tst = LunarEngine.getTrueSolarTime(year, month, day, hour, minute, longitude, 7);
    if (useTrueSolarTime) {
      cHour = tst.trueHour;
      if (tst.dayShift !== 0) {
        const jdS = LunarEngine.jdFromDate(day, month, year) + tst.dayShift;
        const [nd, nm, ny] = LunarEngine.jdToDate(jdS);
        cDay = nd; cMonth = nm; cYear = ny;
      }
    }

    // Giờ Tý đêm (23h): Trong Tử Vi truyền thống, 23h-24h tính sang ngày Âm lịch hôm sau
    let solarDayForLunar = cDay, solarMonthForLunar = cMonth, solarYearForLunar = cYear;
    if (cHour === 23) {
      const jdNext = LunarEngine.jdFromDate(cDay, cMonth, cYear) + 1;
      [solarDayForLunar, solarMonthForLunar, solarYearForLunar] = LunarEngine.jdToDate(jdNext);
    }

    const lunar = solarToLunar(solarDayForLunar, solarMonthForLunar, solarYearForLunar, 7);
    // Nếu sinh vào tháng Nhuận: Quy tắc phổ biến là nửa đầu tháng nhuận (1-15) tính tháng chính, nửa sau (16-30) tính sang tháng kế tiếp (hoặc giữ tháng nhuận)
    const effectiveLunarMonth = (lunar.isLeap && lunar.day > 15)
      ? (lunar.month % 12) + 1
      : lunar.month;

    const yearCanIdx = (lunar.year + 6) % 10;
    const yearChiIdx = (lunar.year + 8) % 12;
    const yearCan = CAN[yearCanIdx];
    const yearChi = CHI[yearChiIdx];
    const hourChiIdx = getHourChiIndex(cHour);
    const hourChi = CHI[hourChiIdx];

    // 2. Xác định cung Mệnh & cung Thân
    // Từ cung Dần (2) coi là tháng 1, đếm thuận đến tháng sinh, từ đó đếm nghịch đến giờ sinh -> Cung Mệnh
    const menhChiIdx = (2 + (effectiveLunarMonth - 1) - hourChiIdx + 12) % 12;
    // Từ cung Dần (2) đếm thuận đến tháng sinh, rồi đếm thuận tiếp đến giờ sinh -> Cung Thân
    const thanChiIdx = (2 + (effectiveLunarMonth - 1) + hourChiIdx) % 12;

    // 3. Tính Cục và Can của 12 Cung (Ngũ Hổ Độn)
    const cucInfo = calculateCuc(yearCanIdx, menhChiIdx);
    const startCanDan = ((yearCanIdx % 5) * 2 + 2) % 10;

    // Khởi tạo mảng 12 Cung theo thứ tự Địa Chi (0=Tý .. 11=Hợi)
    const palaces = [];
    for (let chiIdx = 0; chiIdx < 12; chiIdx++) {
      // Khoảng cách nghịch từ Mệnh đến chiIdx xác định tên cung trong PALACE_NAMES
      const palaceOrder = (menhChiIdx - chiIdx + 12) % 12;
      const pDef = PALACE_NAMES[palaceOrder];
      const offsetFromDan = (chiIdx - 2 + 12) % 12;
      const canIdx = (startCanDan + offsetFromDan) % 10;

      palaces.push({
        chiIdx,
        chi: CHI[chiIdx],
        chiElement: CHI_ELEMENT[chiIdx],
        canIdx,
        can: CAN[canIdx],
        canElement: CAN_ELEMENT[canIdx],
        palaceOrder,
        key: pDef.key,
        name: pDef.name,
        sub: pDef.sub,
        isMenh: chiIdx === menhChiIdx,
        isThan: chiIdx === thanChiIdx,
        isLaiNhan: canIdx === yearCanIdx, // Lai Nhân Cung (Bắc Phái Khâm Thiên Môn)
        chinhTinh: [],
        phuTinhTot: [],
        phuTinhXau: [],
        tuHoa: [],
        vongThaiTue: '',
        vongLocTon: '',
        vongTruongSinh: '',
        tuanTriet: [],
        daiHan: 0,
        tieuHan: ''
      });
    }

    // Hàm tiện ích thêm sao vào cung
    const addChinhTinh = (chiIdx, starName) => {
      const idx = (chiIdx + 120) % 12;
      const meta = CHINH_TINH_META[starName];
      const brightness = BRIGHTNESS_TABLE[starName][idx];
      palaces[idx].chinhTinh.push({
        name: starName,
        element: meta.element,
        type: meta.type,
        brightness,
        desc: meta.desc,
        tuHoa: null
      });
    };

    const addPhuTinh = (chiIdx, starName, element, isGood, group = 'Phụ Tinh', brightness = '') => {
      const idx = (chiIdx + 120) % 12;
      const item = { name: starName, element, isGood, group, brightness, tuHoa: null };
      if (isGood) palaces[idx].phuTinhTot.push(item);
      else palaces[idx].phuTinhXau.push(item);
    };

    // 4. An 14 Chính Tinh
    // 4a. Vòng Tử Vi (6 sao): Tử Vi (0), Liêm Trinh (+4 nghịch = -4), Thiên Đồng (-7 = +5), Vũ Khúc (-8 = +4), Thái Dương (-9 = +3), Thiên Cơ (-11 = +1) -> nói cách khác đi nghịch: Tử Vi (0), Thiên Cơ (-1), cách 1 Thái Dương (-3), Vũ Khúc (-4), Thiên Đồng (-5), cách 2 Liêm Trinh (-8)
    const tuViPos = getTuViChiIndex(lunar.day, cucInfo.cucNum);
    addChinhTinh(tuViPos, 'Tử Vi');
    addChinhTinh(tuViPos - 1, 'Thiên Cơ');
    addChinhTinh(tuViPos - 3, 'Thái Dương');
    addChinhTinh(tuViPos - 4, 'Vũ Khúc');
    addChinhTinh(tuViPos - 5, 'Thiên Đồng');
    addChinhTinh(tuViPos - 8, 'Liêm Trinh');

    // 4b. Vòng Thiên Phủ (8 sao): Đối xứng với Tử Vi qua trục Dần(2) - Thân(8): thienPhuPos = (4 - tuViPos + 12) % 12
    // Đi thuận: Thiên Phủ (0), Thái Âm (+1), Tham Lang (+2), Cự Môn (+3), Thiên Tướng (+4), Thiên Lương (+5), Thất Sát (+6), cách 3 Phá Quân (+10)
    const thienPhuPos = (4 - tuViPos + 12) % 12;
    addChinhTinh(thienPhuPos, 'Thiên Phủ');
    addChinhTinh(thienPhuPos + 1, 'Thái Âm');
    addChinhTinh(thienPhuPos + 2, 'Tham Lang');
    addChinhTinh(thienPhuPos + 3, 'Cự Môn');
    addChinhTinh(thienPhuPos + 4, 'Thiên Tướng');
    addChinhTinh(thienPhuPos + 5, 'Thiên Lương');
    addChinhTinh(thienPhuPos + 6, 'Thất Sát');
    addChinhTinh(thienPhuPos + 10, 'Phá Quân');

    // 5. An Lục Cát Tinh (Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Thiên Khôi, Thiên Việt)
    // Tả Phù: Khởi từ Thìn(4) đếm thuận theo Tháng sinh
    const taPhuPos = (4 + effectiveLunarMonth - 1) % 12;
    // Hữu Bật: Khởi từ Tuất(10) đếm nghịch theo Tháng sinh
    const huuBatPos = (10 - (effectiveLunarMonth - 1) + 12) % 12;
    addPhuTinh(taPhuPos, 'Tả Phù', 'Thổ', true, 'Lục Cát');
    addPhuTinh(huuBatPos, 'Hữu Bật', 'Thủy', true, 'Lục Cát');

    // Văn Xương: Khởi từ Tuất(10) đếm nghịch theo Giờ sinh
    const vanXuongPos = (10 - hourChiIdx + 12) % 12;
    // Văn Khúc: Khởi từ Thìn(4) đếm thuận theo Giờ sinh
    const vanKhucPos = (4 + hourChiIdx) % 12;
    addPhuTinh(vanXuongPos, 'Văn Xương', 'Kim', true, 'Lục Cát');
    addPhuTinh(vanKhucPos, 'Văn Khúc', 'Thủy', true, 'Lục Cát');

    // Thiên Khôi - Thiên Việt theo Can năm sinh
    const khoiVietMap = {
      'Giáp': [1, 7], 'Mậu': [1, 7], 'Canh': [1, 7], // Sửu - Mùi
      'Ất':   [0, 8], 'Kỷ':  [0, 8],                 // Tý - Thân
      'Bính': [11, 9],'Đinh':[11, 9],                // Hợi - Dậu
      'Nhâm': [3, 5], 'Quý': [3, 5],                 // Mão - Tỵ
      'Tân':  [6, 2]                                 // Ngọ - Dần
    };
    const [khoiPos, vietPos] = khoiVietMap[yearCan];
    addPhuTinh(khoiPos, 'Thiên Khôi', 'Hỏa', true, 'Lục Cát');
    addPhuTinh(vietPos, 'Thiên Việt', 'Hỏa', true, 'Lục Cát');

    // 6. An Lộc Tồn, Kình Dương, Đà La, Quốc Ấn, Đường Phù & Vòng Bác Sĩ (12 sao)
    const locTonMap = {
      'Giáp': 2, 'Ất': 3, 'Bính': 5, 'Mậu': 5,
      'Đinh': 6, 'Kỷ': 6, 'Canh': 8, 'Tân': 9,
      'Nhâm': 11, 'Quý': 0
    };
    const locTonPos = locTonMap[yearCan];
    addPhuTinh(locTonPos, 'Lộc Tồn', 'Thổ', true, 'Lộc Mã');
    addPhuTinh(locTonPos + 1, 'Kình Dương', 'Kim', false, 'Lục Sát');
    addPhuTinh(locTonPos - 1, 'Đà La', 'Kim', false, 'Lục Sát');
    addPhuTinh(locTonPos + 8, 'Quốc Ấn', 'Thổ', true, 'Quyền Ấn');
    addPhuTinh(locTonPos + 7, 'Đường Phù', 'Mộc', true, 'Quyền Ấn');

    const isYangYear = yearCanIdx % 2 === 0;
    const isMale = gender === 'male';
    const isThuan = (isYangYear && isMale) || (!isYangYear && !isMale);

    const vongBacSi = [
      'Bác Sĩ', 'Lực Sĩ', 'Thanh Long', 'Tiểu Hao', 'Tướng Quân', 'Tấu Thư',
      'Phi Liêm', 'Hỷ Thần', 'Bệnh Phù', 'Đại Hao', 'Phục Binh', 'Quan Phủ'
    ];
    vongBacSi.forEach((star, i) => {
      const pos = isThuan ? (locTonPos + i) % 12 : (locTonPos - i + 12) % 12;
      palaces[pos].vongLocTon = star;
      if (['Thanh Long', 'Tấu Thư', 'Hỷ Thần', 'Tướng Quân'].includes(star)) {
        addPhuTinh(pos, star, 'Thủy', true, 'Bác Sĩ');
      } else if (['Tiểu Hao', 'Đại Hao', 'Phục Binh', 'Quan Phủ'].includes(star)) {
        addPhuTinh(pos, star, 'Hỏa', false, 'Bác Sĩ');
      }
    });

    // 7. An Lục Sát Tinh còn lại: Địa Không, Địa Kiếp, Hỏa Tinh, Linh Tinh
    // Địa Không: Khởi từ Hợi(11) đếm nghịch theo Giờ sinh
    const diaKhongPos = (11 - hourChiIdx + 12) % 12;
    // Địa Kiếp: Khởi từ Hợi(11) đếm thuận theo Giờ sinh
    const diaKiepPos = (11 + hourChiIdx) % 12;
    addPhuTinh(diaKhongPos, 'Địa Không', 'Hỏa', false, 'Lục Sát');
    addPhuTinh(diaKiepPos, 'Địa Kiếp', 'Hỏa', false, 'Lục Sát');

    // Hỏa Tinh & Linh Tinh theo Tam hợp Chi Năm và Âm Dương Nam Nữ
    let hoaStart = 2, linhStart = 10;
    if ([2, 6, 10].includes(yearChiIdx)) { // Dần Ngọ Tuất
      hoaStart = 1; linhStart = 3; // Sửu, Mão
    } else if ([8, 0, 4].includes(yearChiIdx)) { // Thân Tý Thìn
      hoaStart = 2; linhStart = 10; // Dần, Tuất
    } else if ([5, 9, 1].includes(yearChiIdx)) { // Tỵ Dậu Sửu
      hoaStart = 3; linhStart = 10; // Mão, Tuất
    } else { // Hợi Mão Mùi
      hoaStart = 9; linhStart = 10; // Dậu, Tuất
    }
    const hoaPos = isThuan ? (hoaStart + hourChiIdx) % 12 : (hoaStart - hourChiIdx + 12) % 12;
    const linhPos = isThuan ? (linhStart - hourChiIdx + 12) % 12 : (linhStart + hourChiIdx) % 12;
    addPhuTinh(hoaPos, 'Hỏa Tinh', 'Hỏa', false, 'Lục Sát');
    addPhuTinh(linhPos, 'Linh Tinh', 'Hỏa', false, 'Lục Sát');

    // 8. An Vòng Thái Tuế (12 sao) + Long Trì, Phượng Các, Giải Thần, Thiên Khốc, Thiên Hư, Hồng Loan, Thiên Hỷ, Đào Hoa, Thiên Mã, Cô Thần, Quả Tú
    const vongThaiTue = [
      'Thái Tuế', 'Thiếu Dương', 'Tang Môn', 'Thiếu Âm', 'Quan Phù', 'Tử Phù',
      'Tuế Phá', 'Long Đức', 'Bạch Hổ', 'Phúc Đức', 'Điếu Khách', 'Trực Phù'
    ];
    vongThaiTue.forEach((star, i) => {
      const pos = (yearChiIdx + i) % 12;
      palaces[pos].vongThaiTue = star;
      if (['Thái Tuế', 'Thiếu Dương', 'Thiếu Âm', 'Long Đức', 'Phúc Đức'].includes(star)) {
        addPhuTinh(pos, star, 'Hỏa', true, 'Thái Tuế');
      } else if (['Tang Môn', 'Quan Phù', 'Tuế Phá', 'Bạch Hổ', 'Điếu Khách'].includes(star)) {
        addPhuTinh(pos, star, 'Kim', false, 'Thái Tuế');
      }
    });

    // Thiên Không (Trước Thái Tuế 1 cung tức đồng cung Thiếu Dương)
    addPhuTinh(yearChiIdx + 1, 'Thiên Không', 'Hỏa', false, 'Không Vong');

    // Long Trì (Thìn + năm), Phượng Các (Tuất - năm), Giải Thần (đồng cung Phượng Các)
    addPhuTinh(4 + yearChiIdx, 'Long Trì', 'Thủy', true, 'Cát Tinh');
    addPhuTinh(10 - yearChiIdx, 'Phượng Các', 'Thổ', true, 'Cát Tinh');
    addPhuTinh(10 - yearChiIdx, 'Giải Thần', 'Mộc', true, 'Cát Tinh');

    // Thiên Khốc (Ngọ - năm), Thiên Hư (Ngọ + năm)
    addPhuTinh(6 - yearChiIdx, 'Thiên Khốc', 'Thủy', false, 'Hung Tinh');
    addPhuTinh(6 + yearChiIdx, 'Thiên Hư', 'Thủy', false, 'Hung Tinh');

    // Hồng Loan (Mão - năm), Thiên Hỷ (Đối cung Hồng Loan)
    const hongLoanPos = (3 - yearChiIdx + 12) % 12;
    addPhuTinh(hongLoanPos, 'Hồng Loan', 'Thủy', true, 'Đào Hoa');
    addPhuTinh(hongLoanPos + 6, 'Thiên Hỷ', 'Thủy', true, 'Đào Hoa');

    // Đào Hoa & Thiên Mã theo Tam hợp tuổi
    let daoHoaPos = 9, thienMaPos = 2;
    if ([8, 0, 4].includes(yearChiIdx)) { daoHoaPos = 9; thienMaPos = 2; }      // Thân Tý Thìn -> Dậu, Dần
    else if ([2, 6, 10].includes(yearChiIdx)) { daoHoaPos = 3; thienMaPos = 8; } // Dần Ngọ Tuất -> Mão, Thân
    else if ([5, 9, 1].includes(yearChiIdx)) { daoHoaPos = 6; thienMaPos = 11; } // Tỵ Dậu Sửu -> Ngọ, Hợi
    else { daoHoaPos = 0; thienMaPos = 5; }                                      // Hợi Mão Mùi -> Tý, Tỵ
    addPhuTinh(daoHoaPos, 'Đào Hoa', 'Mộc', true, 'Đào Hoa');
    addPhuTinh(thienMaPos, 'Thiên Mã', 'Hỏa', true, 'Lộc Mã');

    // Cô Thần - Quả Tú
    if ([11, 0, 1].includes(yearChiIdx)) { addPhuTinh(2, 'Cô Thần', 'Thổ', false); addPhuTinh(10, 'Quả Tú', 'Thổ', false); }
    else if ([2, 3, 4].includes(yearChiIdx)) { addPhuTinh(5, 'Cô Thần', 'Thổ', false); addPhuTinh(1, 'Quả Tú', 'Thổ', false); }
    else if ([5, 6, 7].includes(yearChiIdx)) { addPhuTinh(8, 'Cô Thần', 'Thổ', false); addPhuTinh(4, 'Quả Tú', 'Thổ', false); }
    else { addPhuTinh(11, 'Cô Thần', 'Thổ', false); addPhuTinh(7, 'Quả Tú', 'Thổ', false); }

    // 9. An Sao theo Tháng & Ngày: Thiên Hình, Thiên Riêu, Thiên Y, Tam Thai, Bát Tọa, Ân Quang, Thiên Quý, Thai Phụ, Phong Cáo
    addPhuTinh(9 + effectiveLunarMonth - 1, 'Thiên Hình', 'Hỏa', false, 'Hình Sát');
    addPhuTinh(1 + effectiveLunarMonth - 1, 'Thiên Riêu', 'Thủy', false, 'Đào Hoa');
    addPhuTinh(1 + effectiveLunarMonth - 1, 'Thiên Y', 'Thủy', true, 'Cát Tinh');

    // Tam Thai (Từ Tả Phù đếm thuận theo ngày sinh), Bát Tọa (Từ Hữu Bật đếm nghịch theo ngày sinh)
    addPhuTinh(taPhuPos + lunar.day - 1, 'Tam Thai', 'Thổ', true, 'Cát Tinh');
    addPhuTinh(huuBatPos - (lunar.day - 1), 'Bát Tọa', 'Mộc', true, 'Cát Tinh');

    // Ân Quang (Từ Văn Xương đếm thuận theo ngày sinh lùi 1), Thiên Quý (Từ Văn Khúc đếm nghịch theo ngày sinh lùi 1)
    addPhuTinh(vanXuongPos + lunar.day - 2, 'Ân Quang', 'Mộc', true, 'Cát Tinh');
    addPhuTinh(vanKhucPos - (lunar.day - 2), 'Thiên Quý', 'Thổ', true, 'Cát Tinh');

    // Thai Phụ (Ngọ + giờ), Phong Cáo (Dần + giờ)
    addPhuTinh(6 + hourChiIdx, 'Thai Phụ', 'Kim', true, 'Cát Tinh');
    addPhuTinh(2 + hourChiIdx, 'Phong Cáo', 'Thổ', true, 'Cát Tinh');

    // Thiên Tài (Mệnh + năm), Thiên Thọ (Thân + năm)
    addPhuTinh(menhChiIdx + yearChiIdx, 'Thiên Tài', 'Thổ', true, 'Cát Tinh');
    addPhuTinh(thanChiIdx + yearChiIdx, 'Thiên Thọ', 'Thổ', true, 'Cát Tinh');

    // 10. An Tứ Hóa Năm Sinh (Lộc, Quyền, Khoa, Kỵ)
    const tuHoaStars = TU_HOA_NAM_PHAI[yearCan];
    const tuHoaTypes = [
      { label: 'Hóa Lộc', short: 'Lộc', element: 'Mộc', isGood: true },
      { label: 'Hóa Quyền', short: 'Quyền', element: 'Mộc', isGood: true },
      { label: 'Hóa Khoa', short: 'Khoa', element: 'Thủy', isGood: true },
      { label: 'Hóa Kỵ', short: 'Kỵ', element: 'Thủy', isGood: false }
    ];

    palaces.forEach(p => {
      [...p.chinhTinh, ...p.phuTinhTot, ...p.phuTinhXau].forEach(s => {
        const thIdx = tuHoaStars.indexOf(s.name);
        if (thIdx !== -1) {
          const thDef = tuHoaTypes[thIdx];
          s.tuHoa = thDef.label;
          p.tuHoa.push({
            ...thDef,
            starName: s.name
          });
          if (thDef.isGood) {
            p.phuTinhTot.push({ name: thDef.label, element: thDef.element, isGood: true, group: 'Tứ Hóa' });
          } else {
            p.phuTinhXau.push({ name: thDef.label, element: thDef.element, isGood: false, group: 'Tứ Hóa' });
          }
        }
      });
    });

    // 11. An Tuần Trung Không Vong & Triệt Lộ Không Vong
    // Tuần Không theo Can Chi năm sinh:
    const tuanDiff = (yearChiIdx - yearCanIdx + 12) % 12;
    const tuan1 = (tuanDiff + 10) % 12;
    const tuan2 = (tuanDiff + 11) % 12;
    palaces[tuan1].tuanTriet.push('TUẦN');
    palaces[tuan2].tuanTriet.push('TUẦN');

    // Triệt Lộ theo Thiên Can năm sinh:
    // Giáp Kỷ: Thân(8) Dậu(9); Ất Canh: Ngọ(6) Mùi(7); Bính Tân: Thìn(4) Tỵ(5); Đinh Nhâm: Dần(2) Mão(3); Mậu Quý: Tý(0) Sửu(1)
    const trietMap = [
      [8, 9], [6, 7], [4, 5], [2, 3], [0, 1]
    ][yearCanIdx % 5];
    palaces[trietMap[0]].tuanTriet.push('TRIỆT');
    palaces[trietMap[1]].tuanTriet.push('TRIỆT');

    // 12. An Vòng Trường Sinh của Cục & Đại Hạn 10 Năm
    // Khởi Trường Sinh theo Cục: Thủy(2)->Thân(8), Mộc(3)->Hợi(11), Kim(4)->Tỵ(5), Thổ(5)->Thân(8), Hỏa(6)->Dần(2)
    const startTruongSinhCuc = { 2: 8, 3: 11, 4: 5, 5: 8, 6: 2 }[cucInfo.cucNum];
    LunarEngine.TRUONG_SINH_STAGES.forEach((stage, i) => {
      const pos = isThuan ? (startTruongSinhCuc + i) % 12 : (startTruongSinhCuc - i + 12) % 12;
      palaces[pos].vongTruongSinh = stage;
    });

    // Đại Hạn 10 năm khởi từ cung Mệnh bằng số Cục
    for (let i = 0; i < 12; i++) {
      const pos = isThuan ? (menhChiIdx + i) % 12 : (menhChiIdx - i + 12) % 12;
      palaces[pos].daiHan = cucInfo.cucNum + i * 10;
    }

    // 13. An Tiểu Hạn năm xem (viewYear, mặc định 2026 Bính Ngọ)
    // Khởi Tiểu Hạn tuổi (1 tuổi): Dần Ngọ Tuất tại Thìn(4), Thân Tý Thìn tại Tuất(10), Tỵ Dậu Sửu tại Mùi(7), Hợi Mão Mùi tại Sửu(1)
    // Nam thuận, Nữ nghịch
    let tieuHanStart = 4;
    if ([2, 6, 10].includes(yearChiIdx)) tieuHanStart = 4;
    else if ([8, 0, 4].includes(yearChiIdx)) tieuHanStart = 10;
    else if ([5, 9, 1].includes(yearChiIdx)) tieuHanStart = 7;
    else tieuHanStart = 1;

    for (let i = 0; i < 12; i++) {
      const chiAge = (yearChiIdx + i) % 12;
      const pos = isMale ? (tieuHanStart + i) % 12 : (tieuHanStart - i + 12) % 12;
      palaces[pos].tieuHan = CHI[chiAge];
    }

    // 14. Tính Ma Trận Phi Tinh Tứ Hóa 12 Cung (Bắc Phái Khâm Thiên Môn)
    const phiTinhMatrix = calculatePhiTinhMatrix(palaces);

    // 15. Luận giải chuyên sâu theo 4 Trường Phái Tử Vi
    const schools = analyzeTuViSchools({
      palaces,
      menhChiIdx,
      thanChiIdx,
      yearCanIdx,
      yearChiIdx,
      cucInfo,
      isThuan,
      phiTinhMatrix,
      viewYear,
      lunar
    });

    return {
      input: { ...input, cYear, cMonth, cDay, cHour },
      lunar,
      effectiveLunarMonth,
      yearCan,
      yearChi,
      hourChi,
      menhChiIdx,
      thanChiIdx,
      cucInfo,
      isThuan,
      napAmYear: getNapAm(yearCanIdx, yearChiIdx),
      palaces,
      phiTinhMatrix,
      schools
    };
  }

  /**
   * Tính Phi Tinh Tứ Hóa của cả 12 Cung (Bắc Phái Khâm Thiên Môn)
   * Mỗi cung dùng Thiên Can của cung đó phi Hóa Lộc, Hóa Quyền, Hóa Khoa, Hóa Kỵ tới cung chứa sao tương ứng.
   * Nếu phi vào chính cung đó -> Tự Hóa (Self-Transformation).
   * Nếu phi sang đối cung (cách 6 ô) -> Hóa Xung Chiếu (Xuất ngoại).
   */
  function calculatePhiTinhMatrix(palaces) {
    const matrix = {};

    palaces.forEach(srcPalace => {
      const can = srcPalace.can;
      const [locStar, quyenStar, khoaStar, kyStar] = TU_HOA_NAM_PHAI[can];
      const types = [
        { type: 'Lộc', star: locStar, color: '#22c55e', meaning: 'Khởi duyên, tài lộc, nhân duyên thuận lợi' },
        { type: 'Quyền', star: quyenStar, color: '#ef4444', meaning: 'Nắm quyền chủ động, mở rộng, quyết liệt' },
        { type: 'Khoa', star: khoaStar, color: '#38bdf8', meaning: 'Quý nhân, danh tiếng, giải nguy, học thuật' },
        { type: 'Kỵ', star: kyStar, color: '#a855f7', meaning: 'Chấp niệm, thu nạp hoặc áp lực ràng buộc' }
      ];

      const flows = types.map(t => {
        // Tìm cung chứa sao t.star
        const targetPalace = palaces.find(p =>
          p.chinhTinh.some(s => s.name === t.star) ||
          p.phuTinhTot.some(s => s.name === t.star) ||
          p.phuTinhXau.some(s => s.name === t.star)
        ) || srcPalace;

        const isSelf = targetPalace.chiIdx === srcPalace.chiIdx;
        const isOpposite = Math.abs(targetPalace.chiIdx - srcPalace.chiIdx) === 6;

        return {
          ...t,
          fromChiIdx: srcPalace.chiIdx,
          fromPalaceName: srcPalace.name,
          toChiIdx: targetPalace.chiIdx,
          toPalaceName: targetPalace.name,
          toChi: targetPalace.chi,
          isSelf,
          isOpposite
        };
      });

      matrix[srcPalace.chiIdx] = {
        chiIdx: srcPalace.chiIdx,
        palaceName: srcPalace.name,
        can,
        flows,
        tuHoaList: flows.filter(f => f.isSelf)
      };
    });

    return matrix;
  }

  /**
   * Tổng hợp phân tích 4 Trường Phái Tử Vi Đẩu Số
   */
  function analyzeTuViSchools(ctx) {
    const { palaces, menhChiIdx, thanChiIdx, yearCanIdx, yearChiIdx, cucInfo, phiTinhMatrix } = ctx;
    const menhPalace = palaces[menhChiIdx];
    const thanPalace = palaces[thanChiIdx];
    const taiPalace = palaces.find(p => p.key === 'tai') || palaces[(menhChiIdx + 4) % 12];
    const quanPalace = palaces.find(p => p.key === 'quan') || palaces[(menhChiIdx + 8) % 12];
    const diPalace = palaces.find(p => p.key === 'di') || palaces[(menhChiIdx + 6) % 12];

    // Tập hợp tất cả các sao trong Tam Hợp Mệnh - Tài - Quan + Thiên Di (Tam Phương Tứ Chính)
    const tamPhuongPalaces = [menhPalace, taiPalace, quanPalace, diPalace];
    const tamPhuongChinhTinh = new Set();
    const tamPhuongAllStars = new Set();
    tamPhuongPalaces.forEach(p => {
      p.chinhTinh.forEach(s => { tamPhuongChinhTinh.add(s.name); tamPhuongAllStars.add(s.name); });
      p.phuTinhTot.forEach(s => tamPhuongAllStars.add(s.name));
      p.phuTinhXau.forEach(s => tamPhuongAllStars.add(s.name));
    });

    // =========================================================================
    // TRƯỜNG PHÁI 1: NAM PHÁI TAM HỢP & CÁCH CỤC CỔ TRUYỀN
    // =========================================================================
    let mainGroup = '';
    if (['Tử Vi', 'Thiên Phủ', 'Vũ Khúc', 'Thiên Tướng'].some(s => tamPhuongChinhTinh.has(s)) &&
        !['Thất Sát', 'Phá Quân', 'Tham Lang'].some(s => menhPalace.chinhTinh.some(m => m.name === s))) {
      mainGroup = 'Bộ Tử Phủ Vũ Tướng (Cách Cục Quản Trị • Lãnh Đạo • Tài Chính Chính Thống)';
    } else if (['Thất Sát', 'Phá Quân', 'Liêm Trinh', 'Tham Lang'].some(s => tamPhuongChinhTinh.has(s))) {
      mainGroup = 'Bộ Sát Phá Liêm Tham (Cách Cục Tiên Phong • Hành Động • Đột Phá Khởi Nghiệp)';
    } else if (['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'].some(s => tamPhuongChinhTinh.has(s))) {
      mainGroup = 'Bộ Cơ Nguyệt Đồng Lương (Cách Cục Tham Mưu • Học Thuật • Quy Hoạch Chuyên Môn)';
    } else if (['Cự Môn', 'Thái Dương'].some(s => tamPhuongChinhTinh.has(s))) {
      mainGroup = 'Bộ Cự Nhật (Cách Cục Ngoại Giao • Truyền Thông • Học Thuật & Danh Tiếng)';
    } else {
      mainGroup = 'Mệnh Vô Chính Diệu (Linh Hoạt Thích Nghi • Đắc Tinh Đối Cung Chiếu)';
    }

    // Nhận diện Cách Cục Phú Quý / Đặc Biệt
    const cachCucDetected = [];
    if (menhPalace.chinhTinh.length === 0) {
      const hasKhong = menhPalace.tuanTriet.length > 0 || menhPalace.phuTinhXau.some(s => ['Thiên Không', 'Địa Không'].includes(s.name));
      cachCucDetected.push({
        name: hasKhong ? 'Mệnh Vô Chính Diệu Đắc Nhị/Tam Không' : 'Mệnh Vô Chính Diệu Đắc Nhật Nguyệt / Chính Tinh Chiếu',
        rank: hasKhong ? 'Thượng Cách' : 'Khá Tốt',
        desc: hasKhong
          ? 'Mệnh Vô Chính Diệu gặp Tuần/Triệt/Thiên Không ("Phi yểu tắc bần" được đảo ngược thành "Đắc Tam Không phú quý khả kỳ"), trí tuệ mẫn tiệp, nắm bắt thời thế xuất sắc.'
          : `Mệnh Vô Chính Diệu mượn chính tinh cung Thiên Di (${diPalace.chinhTinh.map(s => s.name).join(', ') || 'Chính tinh'}) xung chiếu, ra ngoài xã hội đắc thời đắc lực.`
      });
    }

    if (tamPhuongAllStars.has('Hóa Lộc') && tamPhuongAllStars.has('Hóa Quyền') && tamPhuongAllStars.has('Hóa Khoa')) {
      cachCucDetected.push({
        name: 'Tam Kỳ Gia Hội (Khoa - Quyền - Lộc hội chiếu)',
        rank: 'Đại Phú Quý Cách',
        desc: 'Tam Phương Tứ Chính hội đủ Hóa Lộc, Hóa Quyền, Hóa Khoa: Tài lộc dồi dào, quyền uy hiển hách, danh tiếng vang xa, gặp hung hóa cát.'
      });
    }

    if ((tamPhuongAllStars.has('Lộc Tồn') || tamPhuongAllStars.has('Hóa Lộc')) && tamPhuongAllStars.has('Thiên Mã')) {
      cachCucDetected.push({
        name: 'Lộc Mã Giao Trì',
        rank: 'Đại Phú Thương Nghiệp',
        desc: 'Lộc và Thiên Mã hội hợp trong Tam Phương Tứ Chính: Càng năng động di chuyển, giao thương quốc tế hoặc đổi mới càng phát tài lớn.'
      });
    }

    if (tamPhuongAllStars.has('Tả Phù') && tamPhuongAllStars.has('Hữu Bật')) {
      cachCucDetected.push({
        name: 'Tả Hữu Đồng Cung / Giáp Hội (Quân Thần Khánh Hội)',
        rank: 'Thượng Cách Phò Tá',
        desc: 'Được Tả Phù, Hữu Bật hội chiếu: Đi đâu cũng có cộng sự trung thành, bạn bè quý nhân trợ lực, quy mô tổ chức lớn.'
      });
    }

    if (tamPhuongAllStars.has('Văn Xương') && tamPhuongAllStars.has('Văn Khúc')) {
      cachCucDetected.push({
        name: 'Văn Tinh Ám Củng (Xương Khúc Gia Hội)',
        rank: 'Văn Chương Khoa Giáp',
        desc: 'Văn Xương, Văn Khúc hội hợp: Tư duy học thuật uyên bác, tài hoa nghệ thuật, ăn nói thuyết phục.'
      });
    }

    if (tamPhuongAllStars.has('Thiên Khôi') && tamPhuongAllStars.has('Thiên Việt')) {
      cachCucDetected.push({
        name: 'Tọa Quý Hướng Quý (Khôi Việt Gia Hội)',
        rank: 'Quý Nhân Đề Bạt',
        desc: 'Thiên Khôi - Thiên Việt hội chiếu Mệnh/Thân: Luôn gặp bậc trưởng thượng hoặc cơ hội vàng nâng đỡ đúng lúc chuyển mình.'
      });
    }

    if (tamPhuongChinhTinh.has('Tham Lang') && (tamPhuongAllStars.has('Hỏa Tinh') || tamPhuongAllStars.has('Linh Tinh'))) {
      cachCucDetected.push({
        name: 'Hỏa Tham / Linh Tham Tương Phùng',
        rank: 'Bộc Phát Phú Quý',
        desc: 'Tham Lang hội Hỏa Tinh hoặc Linh Tinh: Chủ về phát đạt bất ngờ, nắm bắt cơ hội đột phá nhanh nhạy trên thương trường.'
      });
    }

    if (cachCucDetected.length === 0) {
      cachCucDetected.push({
        name: `${menhPalace.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(' - ')} Tọa Thủ Cung ${menhPalace.chi}`,
        rank: 'Chính Cách Bản Mệnh',
        desc: `Cung Mệnh tọa tại ${menhPalace.chi}, phối hợp cùng Tài Bạch (${taiPalace.chinhTinh.map(s => s.name).join(', ') || 'Vô Chính Diệu'}) và Quan Lộc (${quanPalace.chinhTinh.map(s => s.name).join(', ') || 'Vô Chính Diệu'}) tạo nên thế chân vạc vững chắc.`
      });
    }

    const namPhai = {
      schoolName: 'Trường Phái Nam Phái Tam Hợp & Cách Cục Cổ Truyền (Thái Thứ Lang / Toàn Thư)',
      mainGroup,
      thanCu: `Thân cư **${thanPalace.name}** (${thanPalace.chi}): Sau tuổi 30-35, trọng tâm cuộc đời và động lực lớn nhất hướng về ${thanPalace.sub.toLowerCase()}.`,
      cachCucDetected
    };

    // =========================================================================
    // TRƯỜNG PHÁI 2: CỤ THIÊN LƯƠNG (TỬ VI NGHIỆM LÝ - VÒNG THÁI TUẾ & MỆNH CỤC)
    // =========================================================================
    // 1. Âm Dương Thuận / Nghịch Lý: Chi Năm Sinh và Chi Cung Mệnh cùng Âm/Dương là Thuận Lý, khác là Nghịch Lý
    const isThuanLy = (yearChiIdx % 2) === (menhChiIdx % 2);
    // 2. Quan hệ Ngũ Hành Bản Mệnh (Nạp Âm năm) và Cục
    const napAmElem = getNapAm(yearCanIdx, yearChiIdx).element;
    const cucElem = cucInfo.element;
    const elOrder = ['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy'];
    const relMC = (elOrder.indexOf(cucElem) - elOrder.indexOf(napAmElem) + 5) % 5;
    let menhCucRelation = '';
    if (relMC === 0) menhCucRelation = `Mệnh - Cục Tỷ Hòa (${napAmElem} đồng hành ${cucElem}): Hòa hợp với hoàn cảnh xã hội, dễ thích nghi và tự chủ.`;
    else if (relMC === 4) menhCucRelation = `Cục Sinh Mệnh (${cucElem} sinh ${napAmElem}): Hoàn cảnh thời thế ưu đãi, được môi trường nuôi dưỡng nâng đỡ rất lớn.`;
    else if (relMC === 1) menhCucRelation = `Mệnh Sinh Cục (${napAmElem} sinh ${cucElem}): Người giàu tâm huyết cống hiến cho xã hội, lao tâm tạo dựng giá trị trước rồi hưởng thành quả sau.`;
    else if (relMC === 2) menhCucRelation = `Mệnh Khắc Cục (${napAmElem} khắc ${cucElem}): Bản lĩnh tự lực cánh sinh mạnh mẽ, dùng ý chí làm chủ hoàn cảnh.`;
    else menhCucRelation = `Cục Khắc Mệnh (${cucElem} khắc ${napAmElem}): Môi trường thử thách tôi luyện bản lĩnh, càng trải qua va chạm càng trưởng thành sắc bén.`;

    // 3. Vị trí Mệnh trong Vòng Thái Tuế
    const menhThaiTueStar = menhPalace.vongThaiTue;
    let thaiTueGroupDesc = '';
    if (['Thái Tuế', 'Quan Phù', 'Bạch Hổ'].includes(menhThaiTueStar)) {
      thaiTueGroupDesc = `Mệnh thuộc tam hợp **Thái Tuế - Quan Phù - Bạch Hổ** (tọa ${menhThaiTueStar}): Theo cụ Thiên Lương, đây là bộ sao Chính Thống đắc Nhân Hòa, có lý tưởng rõ ràng, chính trực, nói có người nghe, dễ nắm vị trí chủ chốt.`;
    } else if (['Thiếu Dương', 'Tử Phù', 'Phúc Đức'].includes(menhThaiTueStar)) {
      thaiTueGroupDesc = `Mệnh thuộc tam hợp **Thiếu Dương - Tử Phù - Phúc Đức** (tọa ${menhThaiTueStar}): Bộ sao thông minh sáng suốt, nhạy bén vượt trội. Cụ Thiên Lương nhấn mạnh bộ này có Thiên Không đồng cung với Thiếu Dương nên cần giữ đạo đức khiêm cung, biết đủ ("Tri túc tiện túc") thì phúc lộc trường tồn.`;
    } else if (['Tang Môn', 'Tuế Phá', 'Điếu Khách'].includes(menhThaiTueStar)) {
      thaiTueGroupDesc = `Mệnh thuộc tam hợp **Tang Môn - Tuế Phá - Điếu Khách** (tọa ${menhThaiTueStar}): Bộ sao của người có tư duy phản biện độc lập, dám đổi mới, không ngại thử thách nghịch cảnh, tự tay vượt sóng gió để khẳng định mình.`;
    } else {
      thaiTueGroupDesc = `Mệnh thuộc tam hợp **Thiếu Âm - Long Đức - Trực Phù** (tọa ${menhThaiTueStar}): Bộ sao từ hòa, nhân hậu, biết nhường nhịn tích phúc, lấy nhu thắng cương nên hậu vận rất an lành bền vững.`;
    }

    const thienLuong = {
      schoolName: 'Trường Phái Cụ Thiên Lương (Tử Vi Nghiệm Lý - Thiên Thời • Địa Lợi • Nhân Hòa)',
      amDuongLy: isThuanLy
        ? 'Âm Dương Thuận Lý: Khí chất năm sinh và cung Mệnh đồng điệu, đường đời thuận dòng, ít mâu thuẫn nội tâm.'
        : 'Âm Dương Nghịch Lý: Khí chất vượt khuôn mẫu thông thường, giàu nghị lực vươn lên qua thử thách để làm nên điều khác biệt.',
      menhCucRelation,
      thaiTueGroupDesc
    };

    // =========================================================================
    // TRƯỜNG PHÁI 3: BẮC PHÁI KHÂM THIÊN MÔN & TỨ HÓA PHI TINH
    // =========================================================================
    const laiNhanPalace = palaces.find(p => p.isLaiNhan) || menhPalace;
    const menhPhi = phiTinhMatrix[menhChiIdx];
    const taiPhi = phiTinhMatrix[taiPalace.chiIdx];
    const quanPhi = phiTinhMatrix[quanPalace.chiIdx];

    const bacPhai = {
      schoolName: 'Trường Phái Bắc Phái Khâm Thiên Môn & Tứ Hóa Phi Tinh (Flying Stars)',
      laiNhan: `**Lai Nhân Cung** tọa tại cung **${laiNhanPalace.name}** (${laiNhanPalace.can} ${laiNhanPalace.chi}): Trong Khâm Thiên Môn, Lai Nhân Cung là "Cung Khởi Nguồn Tiên Thiên" phóng ra Tứ Hóa năm sinh. Mọi cát hung của Hóa Lộc, Hóa Quyền, Hóa Khoa, Hóa Kỵ năm sinh đều do cung ${laiNhanPalace.name} ban phát.`,
      menhPhiDesc: `Cung MỆNH (${menhPalace.can} ${menhPalace.chi}) phi: **Hóa Lộc** nhập **${menhPhi.flows[0].toPalaceName}** (${menhPhi.flows[0].star}), **Hóa Quyền** nhập **${menhPhi.flows[1].toPalaceName}** (${menhPhi.flows[1].star}), **Hóa Khoa** nhập **${menhPhi.flows[2].toPalaceName}** (${menhPhi.flows[2].star}), **Hóa Kỵ** nhập **${menhPhi.flows[3].toPalaceName}** (${menhPhi.flows[3].star}). (Tâm ý & năng lượng cuộc đời đặt nặng nhất tại nơi Mệnh phi Lộc và phi Kỵ!).`,
      taiQuanPhiDesc: `Cung TÀI BẠCH (${taiPalace.can}) phi Hóa Lộc nhập **${taiPhi.flows[0].toPalaceName}**, Cung QUAN LỘC (${quanPalace.can}) phi Hóa Lộc nhập **${quanPhi.flows[0].toPalaceName}** — chỉ rõ dòng chảy sinh lời và thành tựu sự nghiệp.`
    };

    // =========================================================================
    // TRƯỜNG PHÁI 4: TRUNG CHÂU PHÁI (VƯƠNG ĐÌNH CHI - 60 TINH HỆ)
    // =========================================================================
    const menhStarsStr = menhPalace.chinhTinh.map(s => s.name).join(' - ') || `Vô Chính Diệu (Đối cung ${diPalace.chinhTinh.map(s => s.name).join(' - ')})`;
    const trungChau = {
      schoolName: 'Trường Phái Trung Châu Phái (Vương Đình Chi - 60 Tinh Hệ & Đối Tinh)',
      tinhHe: `Tinh Hệ Chủ Đạo: **${menhStarsStr} tại ${menhPalace.chi}** đối chiếu **${diPalace.chinhTinh.map(s => s.name).join(' - ') || 'Vô Chính Diệu'} tại ${diPalace.chi}**`,
      analysis: `Theo Trung Châu Phái, mỗi tinh hệ đều có hai mặt "Trung hòa" hoặc "Thiên lệch". Tinh hệ tại ${menhPalace.chi} kết hợp cùng các cặp Đối Tinh (${Array.from(tamPhuongAllStars).filter(s => ['Tả Phù', 'Hữu Bật', 'Văn Xương', 'Văn Khúc', 'Thiên Khôi', 'Thiên Việt', 'Lộc Tồn', 'Thiên Mã'].includes(s)).join(', ') || 'các phụ tinh bản cung'}) tạo nên bản sắc vừa quyết đoán trong công việc vừa giàu chiều sâu nội tâm.`
    };

    return {
      namPhai,
      thienLuong,
      bacPhai,
      trungChau
    };
  }

  return {
    PALACE_NAMES,
    CHINH_TINH_META,
    BRIGHTNESS_TABLE,
    TU_HOA_NAM_PHAI,
    calculateTuVi
  };
})();
