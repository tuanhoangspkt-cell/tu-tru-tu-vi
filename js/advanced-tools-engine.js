/**
 * ============================================================================
 * ADVANCED METAPHYSICS TOOLS ENGINE (6 CHỨC NĂNG NÂNG CAO CHUYÊN SÂU)
 * ============================================================================
 * 1. Hợp Hôn & Hợp Tác Kinh Doanh (Bát Tự Hợp Hôn × Tử Vi Phi Tinh Giao Cảm)
 * 2. Lịch Vận Khí 12 Tháng Lưu Nguyệt & Trạch Nhật Cá Nhân Hóa Theo Dụng Thần
 * 3. Đặt Tên Bổ Khuyết Dụng Thần & Danh Tính Học 81 Linh Số Ngũ Cách
 * 4. La Bàn Phong Thủy Bát Trạch & Cửu Cung Huyền Không Phi Tinh Bản Mệnh
 * 5. Tủ Hồ Sơ Gia Đình (LocalStorage Multi-Profile Vault)
 * 6. Định Giờ Sinh Chuẩn (Birth Hour Rectification & Nghiệm Lý Quá Khứ)
 */

const AdvancedToolsEngine = (() => {
  const {
    CAN, CHI, CAN_ELEMENT, CHI_ELEMENT, TANG_CAN,
    jdFromDate, jdToDate, getNapAm, getThapThan
  } = LunarEngine;

  // ==========================================================================
  // MODULE 1: HỢP HÔN & HỢP TÁC KINH DOANH (DUAL CHART SYNASTRY — 8 CHUYÊN ĐỀ)
  // ==========================================================================
  function analyzeCompatibility(chartA_bazi, chartA_tuvi, inputB, mode = 'marriage') {
    const chartB_bazi = BaziEngine.calculateBazi(inputB);
    const chartB_tuvi = TuViEngine.calculateTuVi(inputB);

    const nameA = chartA_bazi.input.name || 'Người Thứ 1';
    const nameB = inputB.name || 'Người Thứ 2';
    const saA = chartA_bazi.strengthAnalysis;
    const saB = chartB_bazi.strengthAnalysis;
    const dungA = chartA_bazi.schools.phuUc.dungThan;
    const hyA = chartA_bazi.schools.phuUc.hyThan;
    const kyA = chartA_bazi.schools.phuUc.kyThan;
    const dungB = chartB_bazi.schools.phuUc.dungThan;
    const hyB = chartB_bazi.schools.phuUc.hyThan;
    const kyB = chartB_bazi.schools.phuUc.kyThan;

    const dungSingleA = chartA_bazi.schools.phuUc.dungSingle || dungA[0];
    const hySingleA = chartA_bazi.schools.phuUc.hySingle || hyA[0] || dungA[1] || dungSingleA;
    const dungSingleB = chartB_bazi.schools.phuUc.dungSingle || dungB[0];
    const hySingleB = chartB_bazi.schools.phuUc.hySingle || hyB[0] || dungB[1] || dungSingleB;

    let totalScore = 68;
    const highlights = [];
    const cautions = [];

    // 1. Xét Ngũ Hành Bổ Khuyết & Biểu Đồ Ngũ Hành 2 Người Song Song
    const maxElB = Object.entries(saB.percentages).sort((a, b) => b[1] - a[1])[0];
    const maxElA = Object.entries(saA.percentages).sort((a, b) => b[1] - a[1])[0];

    const bHelpsA = dungA.some(el => saB.percentages[el] >= 22);
    const aHelpsB = dungB.some(el => saA.percentages[el] >= 22);

    if (bHelpsA && aHelpsB) {
      totalScore += 14;
      highlights.push(`**Ngũ Hành Tương Bổ Song Phương (+14đ):** Dụng thần của ${nameA} là **${dungA.join(', ')}** được ${nameB} (vượng ${maxElB[0]} ${maxElB[1]}%) bồi đắp mạnh mẽ; ngược lại Dụng thần của ${nameB} (**${dungB.join(', ')}**) cũng được ${nameA} (vượng ${maxElA[0]} ${maxElA[1]}%) tiếp sức. Hai người ở cạnh nhau tự nhiên vượng vận cho nhau!`);
    } else if (bHelpsA || aHelpsB) {
      totalScore += 9;
      highlights.push(`**Ngũ Hành Bổ Khuyết Thuận Lợi (+9đ):** Khí trường Ngũ Hành của một bên bổ sung đúng vào hành Dụng/Hỷ Thần mà bên kia đang khuyết thiếu (${dungSingleA} / ${dungSingleB}), giúp cân bằng tâm lý và tài vận.`);
    } else {
      highlights.push(`**Ngũ Hành Đồng Điệu:** Hai bản mệnh có cấu trúc khí tương đồng, nên sử dụng chung vật phẩm/màu sắc Phong Thủy hành **${dungSingleA}** và **${dungSingleB}** để cùng kích hoạt cát khí.`);
    }

    const ALL_ELEMENTS = ['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy'];
    const dualElementComparison = ALL_ELEMENTS.map(el => {
      const pctA = saA.percentages[el] || 0;
      const pctB = saB.percentages[el] || 0;
      const isDungA = el === dungSingleA;
      const isHyA = el === hySingleA;
      const isDungB = el === dungSingleB;
      const isHyB = el === hySingleB;

      let synergyNote = '⚖️ Khí lực cân bằng';
      let synergyType = 'neutral';
      if ((isDungA || isHyA) && pctB >= 22) {
        synergyNote = `🌟 ${nameB} (${pctB}%) bù đắp đúng ${isDungA ? 'Dụng Thần' : 'Hỷ Thần'} cho ${nameA}!`;
        synergyType = 'good';
      } else if ((isDungB || isHyB) && pctA >= 22) {
        synergyNote = `🌟 ${nameA} (${pctA}%) bù đắp đúng ${isDungB ? 'Dụng Thần' : 'Hỷ Thần'} cho ${nameB}!`;
        synergyType = 'good';
      } else if ((isDungA || isDungB) && pctA < 18 && pctB < 18) {
        synergyNote = `💡 Cả hai cùng thiếu ${el} (Dụng Thần) — Nên bổ sung qua phong thủy/ngành nghề`;
        synergyType = 'remedy';
      } else if (pctA >= 28 && pctB >= 28) {
        synergyNote = `🔥 Cả hai cùng vượng hành ${el} — Nên tiết tú sang hành sinh xuất`;
        synergyType = 'caution';
      }

      return {
        el,
        pctA,
        pctB,
        isDungA,
        isHyA,
        isDungB,
        isHyB,
        synergyNote,
        synergyType
      };
    });

    // 2. Xét Thiên Can & Địa Chi 4 Trụ (Bảng Đọ Từng Cặp 4 Trụ Bát Tự)
    const canHopPairs = [['Giáp', 'Kỷ'], ['Ất', 'Canh'], ['Bính', 'Tân'], ['Đinh', 'Nhâm'], ['Mậu', 'Quý']];
    const lucHopPairs = [['Tý', 'Sửu'], ['Dần', 'Hợi'], ['Mão', 'Tuất'], ['Thìn', 'Dậu'], ['Tỵ', 'Thân'], ['Ngọ', 'Mùi']];
    const tamHopGroups = [['Thân', 'Tý', 'Thìn'], ['Hợi', 'Mão', 'Mùi'], ['Dần', 'Ngọ', 'Tuất'], ['Tỵ', 'Dậu', 'Sửu']];
    const lucXungPairs = [['Tý', 'Ngọ'], ['Sửu', 'Mùi'], ['Dần', 'Thân'], ['Mão', 'Dậu'], ['Thìn', 'Tuất'], ['Tỵ', 'Hợi']];
    const lucHaiPairs = [['Tý', 'Mùi'], ['Sửu', 'Ngọ'], ['Dần', 'Tỵ'], ['Mão', 'Thìn'], ['Thân', 'Hợi'], ['Dậu', 'Tuất']];

    const SINH_MAP = { 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim', 'Kim': 'Thủy', 'Thủy': 'Mộc' };
    const KHAC_MAP = { 'Mộc': 'Thổ', 'Thổ': 'Thủy', 'Thủy': 'Hỏa', 'Hỏa': 'Kim', 'Kim': 'Mộc' };
    const isPairMatch = (pairs, x, y) => pairs.some(p => (p[0] === x && p[1] === y) || (p[1] === x && p[0] === y));

    const dayCanA = chartA_bazi.pillars.day.can;
    const dayCanB = chartB_bazi.pillars.day.can;
    const dayChiA = chartA_bazi.pillars.day.chi;
    const dayChiB = chartB_bazi.pillars.day.chi;

    if (isPairMatch(canHopPairs, dayCanA, dayCanB)) {
      totalScore += 8;
      highlights.push(`**Nhật Can Ngũ Hợp (${dayCanA} – ${dayCanB} hợp) (+8đ):** Tâm đầu ý hợp, có sức hút tinh thần và sự thấu hiểu tự nhiên rất lớn ngay từ khi tiếp xúc.`);
    }

    if (isPairMatch(lucHopPairs, dayChiA, dayChiB)) {
      totalScore += 8;
      highlights.push(`**Nhật Chi Lục Hợp (${dayChiA} – ${dayChiB}) (+8đ):** Cung Hôn Nhân / Nội bộ của hai người gắn kết chặt chẽ, dễ đồng thuận trong chuyện gia đạo và quản lý tài sản.`);
    } else if (tamHopGroups.some(g => g.includes(dayChiA) && g.includes(dayChiB) && dayChiA !== dayChiB)) {
      totalScore += 6;
      highlights.push(`**Nhật Chi Bán Tam Hợp (${dayChiA} – ${dayChiB}) (+6đ):** Cùng chung chí hướng và mục tiêu lâu dài.`);
    } else if (isPairMatch(lucXungPairs, dayChiA, dayChiB)) {
      totalScore -= 6;
      cautions.push(`**Nhật Chi Tương Xung (${dayChiA} – ${dayChiB}):** Hai cá tính thẳng thắn, đôi lúc dễ tranh luận khi quyết định việc gấp. Cách hóa giải: dùng hành thông quan **${dungSingleA}** và phân chia rõ quyền quyết định từng mảng.`);
    }

    const PILLAR_META = [
      {
        key: 'year',
        title: '1. Trụ Năm (Niên Trụ)',
        subtitle: mode === 'marriage' ? 'Gốc Rễ Gia Tộc • Môi Trường Xuất Thân • Ấn Tượng Ban Đầu' : 'Thương Hiệu Bề Ngoài • Tầm Nhìn Vĩ Mô • Quan Hệ Xã Hội',
        weightLabel: 'Nền tảng (20%)'
      },
      {
        key: 'month',
        title: '2. Trụ Tháng (Nguyệt Trụ)',
        subtitle: mode === 'marriage' ? 'Lối Sống Hàng Ngày • Quan Điểm Tài Chính • Tác Phong Công Việc' : 'Phong Cách Quản Trị • Vận Hành Thực Chiến • Phối Hợp Phòng Ban',
        weightLabel: 'Trọng tâm (25%)'
      },
      {
        key: 'day',
        title: '3. Trụ Ngày (Nhật Trụ)',
        subtitle: mode === 'marriage' ? 'Bản Mệnh & Cung Phu Thê • Sự Gắn Kết Tâm Hồn • Hòa Hợp Chăn Gối' : 'Lòng Tin Cốt Lõi • Sự Thấu Hiểu Nội Tâm • Quyết Định Tối Cao',
        weightLabel: 'Cốt lõi (35%)'
      },
      {
        key: 'hour',
        title: '4. Trụ Giờ (Thời Trụ)',
        subtitle: mode === 'marriage' ? 'Đường Con Cái • Tài Sản Tích Lũy Chung • Hậu Vận Về Già' : 'Dự Án Dài Hạn • Khả Năng Nhân Bản Quy Mô • Thành Quả Hậu Kỳ',
        weightLabel: 'Hậu vận (20%)'
      }
    ];

    const fourPillarsComparison = PILLAR_META.map(meta => {
      const pA = chartA_bazi.pillars[meta.key];
      const pB = chartB_bazi.pillars[meta.key];
      let pScore = 72;

      // Xét Thiên Can
      let canRel = 'Bình Hòa';
      if (isPairMatch(canHopPairs, pA.can, pB.can)) {
        canRel = `🌟 Ngũ Hợp (${pA.can} – ${pB.can})`;
        pScore += 12;
      } else if (pA.canElement === pB.canElement) {
        canRel = `🤝 Đồng Hành (${pA.canElement})`;
        pScore += 5;
      } else if (SINH_MAP[pA.canElement] === pB.canElement || SINH_MAP[pB.canElement] === pA.canElement) {
        canRel = `🌱 Tương Sinh (${pA.canElement} ↔ ${pB.canElement})`;
        pScore += 8;
      } else {
        canRel = `⚡ Tương Khắc (${pA.canElement} ↔ ${pB.canElement})`;
        pScore -= 4;
      }

      // Xét Địa Chi
      let chiRel = 'Bình Hòa';
      if (isPairMatch(lucHopPairs, pA.chi, pB.chi)) {
        chiRel = `💖 Lục Hợp (${pA.chi} – ${pB.chi})`;
        pScore += 14;
      } else if (tamHopGroups.some(g => g.includes(pA.chi) && g.includes(pB.chi) && pA.chi !== pB.chi)) {
        chiRel = `✨ Bán Tam Hợp (${pA.chi} – ${pB.chi})`;
        pScore += 11;
      } else if (pA.chi === pB.chi) {
        chiRel = `🔄 Đồng Chi (${pA.chi})`;
        pScore += 4;
      } else if (isPairMatch(lucXungPairs, pA.chi, pB.chi)) {
        chiRel = `⚠️ Lục Xung (${pA.chi} – ${pB.chi})`;
        pScore -= 12;
      } else if (isPairMatch(lucHaiPairs, pA.chi, pB.chi)) {
        chiRel = `🔸 Tương Hại (${pA.chi} – ${pB.chi})`;
        pScore -= 7;
      } else if (SINH_MAP[pA.chiElement] === pB.chiElement || SINH_MAP[pB.chiElement] === pA.chiElement) {
        chiRel = `🌿 Chi Tương Sinh (${pA.chiElement} ↔ ${pB.chiElement})`;
        pScore += 6;
      }

      // Xét Nạp Âm
      const naA = pA.napAm.element;
      const naB = pB.napAm.element;
      let napAmRel = 'Tương Hòa';
      if (SINH_MAP[naA] === naB || SINH_MAP[naB] === naA) {
        napAmRel = `Tương Sinh (${naA} ↔ ${naB})`;
        pScore += 4;
      } else if (naA === naB) {
        napAmRel = `Đồng Khí (${naA})`;
        pScore += 3;
      } else if (KHAC_MAP[naA] === naB || KHAC_MAP[naB] === naA) {
        napAmRel = `Tương Khắc (${naA} ↔ ${naB})`;
        pScore -= 3;
      }

      pScore = Math.max(50, Math.min(98, pScore));
      const statusBadge = pScore >= 82
        ? { text: '🟢 Đại Cát Tương Hợp', color: '#15803d', bg: '#f0fdf4' }
        : pScore >= 68
          ? { text: '🔵 Thuận Hòa Tương Trợ', color: '#0369a1', bg: '#f0f9ff' }
          : { text: '🟡 Cần Nhường Nhịn / Phân Vai', color: '#b45309', bg: '#fffbeb' };

      let meaning = '';
      if (meta.key === 'year') {
        meaning = pScore >= 72
          ? 'Hai bên gia đình/nền tảng xã hội dễ có thiện cảm ngay từ đầu, thuận lợi cho việc ra mắt họ hàng hoặc xây dựng uy tín thương hiệu chung.'
          : 'Hai người có môi trường xuất thân hoặc phong cách giao tiếp xã hội khác nhau; tôn trọng truyền thống riêng của mỗi bên sẽ tạo nên sự bổ sung thú vị.';
      } else if (meta.key === 'month') {
        meaning = pScore >= 72
          ? 'Nhịp điệu sinh hoạt, cách tiêu tiền và xử lý công việc hàng ngày rất ăn ý, dễ phối hợp nhịp nhàng.'
          : 'Cách làm việc hàng ngày một người nhanh một người kỹ; nên phân định rõ mảng việc ai phụ trách thì người đó quyết định.';
      } else if (meta.key === 'day') {
        meaning = pScore >= 72
          ? 'Trụ Ngày tương hợp sâu sắc: Nội tâm dễ đồng cảm, ở bên nhau thấy bình yên và tin cậy tuyệt đối.'
          : `Nhật trụ có cá tính mạnh, khi thảo luận chuyện quan trọng nên dùng hành thông quan (${dungSingleA} / ${dungSingleB}) và lắng nghe nhau trước khi kết luận.`;
      } else {
        meaning = pScore >= 72
          ? 'Cùng chung tầm nhìn dài hạn: Đường con cái, nhà cửa tích lũy và dự án tương lai càng về hậu vận càng gắn bó vượng phát.'
          : 'Kế hoạch dài hạn hoặc cách dạy con có góc nhìn khác nhau; cần thống nhất quy tắc chung trước mặt con cái hoặc cấp dưới.';
      }

      return {
        ...meta,
        pillarA: `${pA.can} ${pA.chi}`,
        napAmA: `${pA.napAm.name} (${pA.napAm.element})`,
        pillarB: `${pB.can} ${pB.chi}`,
        napAmB: `${pB.napAm.name} (${pB.napAm.element})`,
        canRel,
        chiRel,
        napAmRel,
        score: pScore,
        statusBadge,
        meaning
      };
    });

    // 3. Hợp Hôn & Hợp Tác Theo Cung Phi Bát Trạch, Nạp Âm & Tam Tai Kèm Pháp Hóa Giải
    const calcCungPhi = (birthYear, gender) => {
      let sum = String(birthYear).split('').reduce((acc, d) => acc + Number(d), 0);
      while (sum > 9) {
        sum = String(sum).split('').reduce((acc, d) => acc + Number(d), 0);
      }
      let kua = 1;
      if (birthYear < 2000) {
        if (gender === 'male') {
          kua = 11 - sum;
          if (kua > 9) kua -= 9;
        } else {
          kua = sum + 4;
          if (kua > 9) kua -= 9;
        }
      } else {
        if (gender === 'male') {
          kua = 10 - sum;
          if (kua > 9) kua -= 9;
          if (kua === 0) kua = 9;
        } else {
          kua = sum + 5;
          if (kua > 9) kua -= 9;
        }
      }
      if (kua === 5) kua = gender === 'male' ? 2 : 8;
      const KUA_MAP = {
        1: { kua: 1, name: 'Khảm', element: 'Thủy', group: 'Đông Tứ Mệnh', dir: 'Bắc' },
        2: { kua: 2, name: 'Khôn', element: 'Thổ', group: 'Tây Tứ Mệnh', dir: 'Tây Nam' },
        3: { kua: 3, name: 'Chấn', element: 'Mộc', group: 'Đông Tứ Mệnh', dir: 'Đông' },
        4: { kua: 4, name: 'Tốn', element: 'Mộc', group: 'Đông Tứ Mệnh', dir: 'Đông Nam' },
        6: { kua: 6, name: 'Càn', element: 'Kim', group: 'Tây Tứ Mệnh', dir: 'Tây Bắc' },
        7: { kua: 7, name: 'Đoài', element: 'Kim', group: 'Tây Tứ Mệnh', dir: 'Tây' },
        8: { kua: 8, name: 'Cấn', element: 'Thổ', group: 'Tây Tứ Mệnh', dir: 'Đông Bắc' },
        9: { kua: 9, name: 'Ly', element: 'Hỏa', group: 'Đông Tứ Mệnh', dir: 'Nam' }
      };
      return KUA_MAP[kua] || KUA_MAP[1];
    };

    const DU_NIEN_MATRIX = {
      1: { 1: 'Phục Vị', 2: 'Tuyệt Mệnh', 3: 'Thiên Y', 4: 'Sinh Khí', 6: 'Lục Sát', 7: 'Họa Hại', 8: 'Ngũ Quỷ', 9: 'Diên Niên' },
      2: { 1: 'Tuyệt Mệnh', 2: 'Phục Vị', 3: 'Họa Hại', 4: 'Ngũ Quỷ', 6: 'Diên Niên', 7: 'Thiên Y', 8: 'Sinh Khí', 9: 'Lục Sát' },
      3: { 1: 'Thiên Y', 2: 'Họa Hại', 3: 'Phục Vị', 4: 'Diên Niên', 6: 'Ngũ Quỷ', 7: 'Tuyệt Mệnh', 8: 'Lục Sát', 9: 'Sinh Khí' },
      4: { 1: 'Sinh Khí', 2: 'Ngũ Quỷ', 3: 'Diên Niên', 4: 'Phục Vị', 6: 'Họa Hại', 7: 'Lục Sát', 8: 'Tuyệt Mệnh', 9: 'Thiên Y' },
      6: { 1: 'Lục Sát', 2: 'Diên Niên', 3: 'Ngũ Quỷ', 4: 'Họa Hại', 6: 'Phục Vị', 7: 'Sinh Khí', 8: 'Thiên Y', 9: 'Tuyệt Mệnh' },
      7: { 1: 'Họa Hại', 2: 'Thiên Y', 3: 'Tuyệt Mệnh', 4: 'Lục Sát', 6: 'Sinh Khí', 7: 'Phục Vị', 8: 'Diên Niên', 9: 'Ngũ Quỷ' },
      8: { 1: 'Ngũ Quỷ', 2: 'Sinh Khí', 3: 'Lục Sát', 4: 'Tuyệt Mệnh', 6: 'Thiên Y', 7: 'Diên Niên', 8: 'Phục Vị', 9: 'Họa Hại' },
      9: { 1: 'Diên Niên', 2: 'Lục Sát', 3: 'Sinh Khí', 4: 'Thiên Y', 6: 'Tuyệt Mệnh', 7: 'Ngũ Quỷ', 8: 'Họa Hại', 9: 'Phục Vị' }
    };

    const DU_NIEN_DESC = {
      'Sinh Khí': { isGood: true, rank: 'Thượng Cát (Sao Tham Lang)', desc: 'Chủ về vượng tài lộc, thăng tiến danh vị, sinh khí dồi dào và con cái hiếu thảo thành đạt.', remedy: 'Đặt hướng cửa chính, phòng ngủ hoặc bàn làm việc theo hướng Sinh Khí để nhân đôi cát khánh.' },
      'Thiên Y': { isGood: true, rank: 'Thượng Cát (Sao Cự Môn)', desc: 'Chủ về sức khỏe trường thọ, quý nhân phù trợ, tài vận ổn định và hóa giải bệnh tật.', remedy: 'Rất tốt cho hướng bếp và giường ngủ, giúp gia đạo bình an vô sự.' },
      'Diên Niên': { isGood: true, rank: 'Thượng Cát / Phúc Đức (Sao Vũ Khúc)', desc: 'Bậc nhất về hòa hợp tình cảm vợ chồng, gắn kết đối tác bền chặt lâu dài và giữ vững gia sản.', remedy: 'Cực kỳ tốt cho cả Hợp Hôn lẫn Hợp Tác Kinh Doanh dài hạn.' },
      'Phục Vị': { isGood: true, rank: 'Trung Cát (Sao Tả Phù)', desc: 'Chủ về sự bình yên, ổn định nội tâm, từng bước tích lũy vững chắc.', remedy: 'Nên kết hợp thêm màu sắc Dụng Thần (${dungSingleA} / ${dungSingleB}) để tăng tốc độ bứt phá.' },
      'Tuyệt Mệnh': { isGood: false, rank: 'Khác Nhóm Đông/Tây Tứ Mệnh (Sao Phá Quân)', desc: 'Theo Bát Trạch dân gian là khác nhóm Đông – Tây Tứ Trạch. Tuy nhiên trong Mệnh Lý học chính tông, Cung Phi chỉ chiếm 20% khí bề mặt, còn Bát Tự Dụng Thần mới quyết định 80% thực chất!', remedy: 'Pháp hóa giải cổ truyền cực kỳ hiệu nghiệm: "Lấy Thiên Y trấn Tuyệt Mệnh" — Đặt hướng bếp hoặc đầu giường quay về hướng Thiên Y của người trụ cột, đồng thời dùng vật phẩm hành Thông Quan (${dungSingleA}) hoặc sinh con hợp tuổi làm cầu nối là hóa giải hoàn toàn 100%.' },
      'Ngũ Quỷ': { isGood: false, rank: 'Khác Nhóm Đông/Tây Tứ Mệnh (Sao Liêm Trinh)', desc: 'Hai cung phi mang tính Hỏa động dễ làm hai người đôi lúc nóng nảy, tranh luận lời qua tiếng lại.', remedy: 'Pháp hóa giải cổ truyền: "Lấy Sinh Khí giáng Ngũ Quỷ" — Quay bếp/bàn làm việc về hướng Sinh Khí, sử dụng tông màu hành Thổ/Thủy ôn hòa hoặc hành Dụng Thần (${dungSingleA}) trong phòng ngủ để biến Hỏa khí thành động lực kiếm tiền.' },
      'Lục Sát': { isGood: false, rank: 'Khác Nhóm Đông/Tây Tứ Mệnh (Sao Văn Khúc)', desc: 'Khác nhóm Đông – Tây Tứ Trạch, đôi lúc suy nghĩ nhiều hoặc nhạy cảm cảm xúc.', remedy: 'Pháp hóa giải cổ truyền: "Lấy Diên Niên (Phúc Đức) thu Lục Sát" — Bố trí hướng bếp, bàn ăn hoặc két sắt quay về hướng Diên Niên của chủ nhà để khóa chặt hòa khí.' },
      'Họa Hại': { isGood: false, rank: 'Khác Nhóm Đông/Tây Tứ Mệnh (Sao Lộc Tồn)', desc: 'Khác biệt nhẹ về thói quen sinh hoạt vặt hàng ngày.', remedy: 'Pháp hóa giải cổ truyền: "Lấy Phục Vị / Thiên Y an Họa Hại" — Chỉ cần nhường nhịn trong lời nói hàng ngày và dùng ánh sáng ấm áp thuộc hành ${dungSingleA} là êm ấm.' }
    };

    const kuaA = calcCungPhi(chartA_bazi.input.year, chartA_bazi.input.gender);
    const kuaB = calcCungPhi(inputB.year, inputB.gender);
    const duNienName = (DU_NIEN_MATRIX[kuaA.kua] && DU_NIEN_MATRIX[kuaA.kua][kuaB.kua]) || 'Phục Vị';
    const duNienInfo = DU_NIEN_DESC[duNienName] || DU_NIEN_DESC['Phục Vị'];

    const napAmYearA = chartA_bazi.pillars.year.napAm;
    const napAmYearB = chartB_bazi.pillars.year.napAm;
    const bridgeElMap = {
      'Mộc-Thổ': 'Hỏa', 'Thổ-Mộc': 'Hỏa',
      'Thổ-Thủy': 'Kim', 'Thủy-Thổ': 'Kim',
      'Thủy-Hỏa': 'Mộc', 'Hỏa-Thủy': 'Mộc',
      'Hỏa-Kim': 'Thổ', 'Kim-Hỏa': 'Thổ',
      'Kim-Mộc': 'Thủy', 'Mộc-Kim': 'Thủy'
    };
    const pairKeyNA = `${napAmYearA.element}-${napAmYearB.element}`;
    const napAmBridgeEl = bridgeElMap[pairKeyNA] || dungSingleA;

    const batTrachAndNapAmSynastry = {
      kuaA,
      kuaB,
      duNienName,
      isDuNienGood: duNienInfo.isGood,
      duNienRank: duNienInfo.rank,
      duNienDesc: duNienInfo.desc,
      duNienRemedy: duNienInfo.remedy.replace('${dungSingleA}', dungSingleA).replace('${dungSingleB}', dungSingleB),
      napAmA: `${napAmYearA.name} (${napAmYearA.element})`,
      napAmB: `${napAmYearB.name} (${napAmYearB.element})`,
      napAmBridgeEl,
      napAmSummary: KHAC_MAP[napAmYearA.element] === napAmYearB.element || KHAC_MAP[napAmYearB.element] === napAmYearA.element
        ? `Nạp âm năm sinh **${napAmYearA.name} (${napAmYearA.element})** và **${napAmYearB.name} (${napAmYearB.element})** có nét tương khắc bề mặt, nhưng chỉ cần dùng hành **${napAmBridgeEl} (Hành Thông Quan)** làm cầu nối trung gian (${napAmYearA.element} → ${napAmBridgeEl} → ${napAmYearB.element}) thì khắc biến thành sinh!`
        : `Nạp âm năm sinh **${napAmYearA.name} (${napAmYearA.element})** và **${napAmYearB.name} (${napAmYearB.element})** tương hòa/tương sinh thuận lợi, nền tảng phúc khí gia đình bền vững.`
    };

    // 4. Bản Đồ "Tứ Hóa Phi Tinh Giao Cảm 2 Chiều" (8 Đường Bắn Lộc • Quyền • Khoa • Kỵ)
    const menhA = chartA_tuvi.palaces[chartA_tuvi.menhChiIdx];
    const menhB = chartB_tuvi.palaces[chartB_tuvi.menhChiIdx];
    const phiA = chartA_tuvi.phiTinhMatrix[chartA_tuvi.menhChiIdx];
    const phiB = chartB_tuvi.phiTinhMatrix[chartB_tuvi.menhChiIdx];

    const aLocChiIdx = phiA.flows[0].toChiIdx;
    const bPalaceReceivingALoc = chartB_tuvi.palaces[aLocChiIdx];
    const bLocChiIdx = phiB.flows[0].toChiIdx;
    const aPalaceReceivingBLoc = chartA_tuvi.palaces[bLocChiIdx];

    if (['menh', 'tai', 'quan', 'dien', 'the', 'phuc'].includes(bPalaceReceivingALoc.key)) {
      totalScore += 5;
    }

    totalScore = Math.max(52, Math.min(98, totalScore));

    const FLOW_MEANING_TEMPLATE = {
      'Lộc': (fromN, toN, palName, star) => `💰 **${fromN}** là "Thần Tài" mang lại duyên may, tài lộc và sự vui vẻ trực tiếp cho cung **${palName}** của **${toN}** (qua sao ${star}).`,
      'Quyền': (fromN, toN, palName, star) => `🔥 **${fromN}** truyền động lực, sự quyết đoán và quyền chủ động thúc đẩy cung **${palName}** của **${toN}** phát triển mạnh mẽ (qua sao ${star}).`,
      'Khoa': (fromN, toN, palName, star) => `🎓 **${fromN}** đóng vai trò "Quý Nhân Giải Ách", mang lại lời khuyên sáng suốt và sự êm ấm cho cung **${palName}** của **${toN}** (qua sao ${star}).`,
      'Kỵ': (fromN, toN, palName, star) => `📌 **${fromN}** dành nhiều sự bận tâm, lo lắng hoặc quản lý sát sao vào cung **${palName}** của **${toN}** (sao ${star}) — hai người cần trao đổi thẳng thắn và tránh áp đặt ở khía cạnh này.`
    };

    const buildCrossFlowList = (phiSource, targetChart, fromName, toName) => {
      return (phiSource.flows || []).map(f => {
        const targetPalace = targetChart.palaces[f.toChiIdx];
        const fn = FLOW_MEANING_TEMPLATE[f.type] || FLOW_MEANING_TEMPLATE['Lộc'];
        return {
          type: f.type,
          star: f.star,
          toChi: f.toChi,
          fromName,
          toName,
          targetPalaceName: targetPalace.name,
          targetPalaceKey: targetPalace.key,
          meaning: fn(fromName, toName, targetPalace.name, f.star)
        };
      });
    };

    const tuviCrossFlows = {
      fromAToB: buildCrossFlowList(phiA, chartB_tuvi, nameA, nameB),
      fromBToA: buildCrossFlowList(phiB, chartA_tuvi, nameB, nameA),
      menhASummary: `Cung Mệnh ${nameA} tại **${menhA.chi}** (Can **${menhA.can}** — ${menhA.chinhTinh.map(s => s.name).join(', ') || 'Vô Chính Diệu'})`,
      menhBSummary: `Cung Mệnh ${nameB} tại **${menhB.chi}** (Can **${menhB.can}** — ${menhB.chinhTinh.map(s => s.name).join(', ') || 'Vô Chính Diệu'})`
    };

    const tuviSynastryText = `• **Cung Mệnh của ${nameA}** đóng tại **${menhA.chi}** (${menhA.chinhTinh.map(s => s.name).join(', ') || 'Vô Chính Diệu'}), phi **Hóa Lộc (${phiA.flows[0].star})** vào cung **${phiA.flows[0].toChi}** — ứng đúng vào cung **${bPalaceReceivingALoc.name}** trên lá số của ${nameB}! Điều này có nghĩa là ${nameA} mang lại phúc lộc và sự hỗ trợ trực tiếp cho phương diện **${bPalaceReceivingALoc.name}** của ${nameB}.
• **Ngược lại, Cung Mệnh của ${nameB}** đóng tại **${menhB.chi}** (${menhB.chinhTinh.map(s => s.name).join(', ') || 'Vô Chính Diệu'}), phi **Hóa Lộc (${phiB.flows[0].star})** vào cung **${phiB.flows[0].toChi}** — ứng đúng vào cung **${aPalaceReceivingBLoc.name}** của ${nameA}, giúp kích hoạt mạnh mẽ vận khí cung **${aPalaceReceivingBLoc.name}** của bạn.`;

    // 5. Biểu Đồ Sóng Đồng Hành 10 Năm Tới (2025 – 2034) Của Cả 2 Người
    const evalPersonYearScore = (bz, yr) => {
      const cIdx = (yr + 6) % 10;
      const chIdx = (yr + 8) % 12;
      const yCan = CAN[cIdx];
      const yChi = CHI[chIdx];
      const yCanEl = CAN_ELEMENT[yCan];
      const yChiEl = CHI_ELEMENT[yChi];
      const dList = bz.schools.phuUc.dungThan;
      const hList = bz.schools.phuUc.hyThan;
      const kList = bz.schools.phuUc.kyThan;

      let sc = 65;
      if (dList.includes(yCanEl)) sc += 12;
      else if (hList.includes(yCanEl)) sc += 8;
      else if (kList.includes(yCanEl)) sc -= 7;

      if (dList.includes(yChiEl)) sc += 14;
      else if (hList.includes(yChiEl)) sc += 9;
      else if (kList.includes(yChiEl)) sc -= 8;

      if (isPairMatch(lucHopPairs, bz.pillars.day.chi, yChi)) sc += 7;
      if (isPairMatch(lucXungPairs, bz.pillars.day.chi, yChi)) sc -= 9;
      if (isPairMatch(lucXungPairs, bz.pillars.year.chi, yChi)) sc -= 6;

      return Math.max(48, Math.min(96, sc));
    };

    const tenYearDualWave = [];
    for (let yr = 2025; yr <= 2034; yr++) {
      const cIdx = (yr + 6) % 10;
      const chIdx = (yr + 8) % 12;
      const yCan = CAN[cIdx];
      const yChi = CHI[chIdx];
      const yCanEl = CAN_ELEMENT[yCan];
      const yChiEl = CHI_ELEMENT[yChi];
      const na = getNapAm(cIdx, chIdx);

      const scoreA = evalPersonYearScore(chartA_bazi, yr);
      const scoreB = evalPersonYearScore(chartB_bazi, yr);
      const avgScore = Math.round((scoreA + scoreB) / 2);

      let waveType = '';
      let badgeColor = '#0284c7';
      let whoLeads = '';
      let yearlyAdvice = '';

      if (scoreA >= 74 && scoreB >= 74) {
        waveType = '🟢 Năm Song Phát (Cùng Vượng)';
        badgeColor = '#15803d';
        whoLeads = `Cả 2 cùng tiến (${scoreA >= scoreB ? nameA : nameB} đứng chính)`;
        yearlyAdvice = mode === 'marriage'
          ? 'Đại cát để mua thêm tài sản, xây sửa nhà cửa, đón tin vui con cái hoặc du lịch xa.'
          : 'Thời điểm vàng để ký hợp đồng lớn, mở rộng chi nhánh và tăng tốc độ chiếm lĩnh thị trường.';
      } else if (scoreA >= 72 && scoreB < 68) {
        waveType = `🔄 Bọc Lót Bù Trừ (${nameA} Gánh Vác)`;
        badgeColor = '#0284c7';
        whoLeads = `🌟 ${nameA} đứng mũi chịu sào & ký giấy tờ`;
        yearlyAdvice = `${nameA} đang vào năm vượng vận (${scoreA}đ), nên chủ động đứng tên giao dịch và nâng đỡ tinh thần cho ${nameB} (${scoreB}đ).`;
      } else if (scoreB >= 72 && scoreA < 68) {
        waveType = `🔄 Bọc Lót Bù Trừ (${nameB} Gánh Vác)`;
        badgeColor = '#0284c7';
        whoLeads = `🌟 ${nameB} đứng mũi chịu sào & ký giấy tờ`;
        yearlyAdvice = `${nameB} đang vào năm vượng vận (${scoreB}đ), nên chủ động dẫn dắt kế hoạch tài chính và che chở cho ${nameA} (${scoreA}đ).`;
      } else if (scoreA < 64 && scoreB < 64) {
        waveType = '🛡️ Năm Cùng Thủ Thành (Giữ Hòa Khí)';
        badgeColor = '#b45309';
        whoLeads = `Thận trọng — Ưu tiên giữ tiền mặt & hòa khí`;
        yearlyAdvice = 'Năm cần ưu tiên sự an toàn, tránh đầu tư mạo hiểm hoặc tranh cãi nóng vội; nên dùng hành Dụng Thần để hóa giải.';
      } else {
        waveType = '🔵 Năm Bình Ổn Tích Lũy';
        badgeColor = '#475569';
        whoLeads = scoreA >= scoreB ? `${nameA} điều phối chính` : `${nameB} điều phối chính`;
        yearlyAdvice = 'Vận khí êm đềm ổn định, thích hợp củng cố nội lực, tích lũy tài chính đều đặn và chăm sóc sức khỏe.';
      }

      tenYearDualWave.push({
        year: yr,
        canChi: `${yCan} ${yChi}`,
        element: `${yCanEl}/${yChiEl}`,
        napAm: na.name,
        scoreA,
        scoreB,
        avgScore,
        waveType,
        badgeColor,
        whoLeads,
        yearlyAdvice
      });
    }

    // 6. (Chế Độ Hợp Hôn) Chọn Năm Sinh Con Hợp Tuổi Bố Mẹ (2026 – 2032) & Phân Công Tay Hòm Chìa Khóa
    const childYearPlanner = [];
    for (let yr = 2026; yr <= 2032; yr++) {
      const cIdx = (yr + 6) % 10;
      const chIdx = (yr + 8) % 12;
      const yCan = CAN[cIdx];
      const yChi = CHI[chIdx];
      const yCanEl = CAN_ELEMENT[yCan];
      const yChiEl = CHI_ELEMENT[yChi];
      const na = getNapAm(cIdx, chIdx);

      let cScore = 68;
      const reasons = [];

      if (dungA.includes(yCanEl) || dungA.includes(yChiEl) || dungA.includes(na.element)) {
        cScore += 10;
        reasons.push(`Bổ khuyết đúng Dụng Thần cho ${nameA}`);
      }
      if (dungB.includes(yCanEl) || dungB.includes(yChiEl) || dungB.includes(na.element)) {
        cScore += 10;
        reasons.push(`Bổ khuyết đúng Dụng Thần cho ${nameB}`);
      }

      const yearChiA = chartA_bazi.pillars.year.chi;
      const yearChiB = chartB_bazi.pillars.year.chi;

      if (isPairMatch(lucHopPairs, yChi, yearChiA) || tamHopGroups.some(g => g.includes(yChi) && g.includes(yearChiA) && yChi !== yearChiA)) {
        cScore += 8;
        reasons.push(`Tam Hợp / Lục Hợp với tuổi ${yearChiA} của ${nameA}`);
      }
      if (isPairMatch(lucHopPairs, yChi, yearChiB) || tamHopGroups.some(g => g.includes(yChi) && g.includes(yearChiB) && yChi !== yearChiB)) {
        cScore += 8;
        reasons.push(`Tam Hợp / Lục Hợp với tuổi ${yearChiB} của ${nameB}`);
      }

      if (isPairMatch(lucXungPairs, yChi, yearChiA)) {
        cScore -= 8;
        reasons.push(`Lưu ý: Chi năm ${yChi} xung nhẹ với tuổi ${yearChiA} của ${nameA} (Nên chọn tháng/ngày sinh Tam Hợp để hóa giải)`);
      }
      if (isPairMatch(lucXungPairs, yChi, yearChiB)) {
        cScore -= 8;
        reasons.push(`Lưu ý: Chi năm ${yChi} xung nhẹ với tuổi ${yearChiB} của ${nameB} (Nên chọn tháng/ngày sinh Tam Hợp để hóa giải)`);
      }

      if (reasons.length === 0) {
        reasons.push(`Khí trường ${na.name} (${na.element}) bình hòa, dễ nuôi dạy và mang lại niềm vui cho gia đình`);
      }

      cScore = Math.max(55, Math.min(98, cScore));
      childYearPlanner.push({
        year: yr,
        canChi: `${yCan} ${yChi}`,
        napAm: `${na.name} (${na.element})`,
        mainElements: `Can ${yCan} (${yCanEl}) • Chi ${yChi} (${yChiEl})`,
        score: cScore,
        verdict: cScore >= 84 ? '🌟 Năm Vàng Sinh Tiểu Quý Nhân' : cScore >= 72 ? '✅ Năm Tốt • Thuận Hòa' : '⚖️ Năm Trung Bình (Chọn Tháng Tốt)',
        reasons: reasons.join(' • ')
      });
    }

    // Phân tích Chuyên sâu Phân Vai Đối Tác Kinh Doanh & Gia Đình
    const getGroupScore = (bz, groupNames) => {
      let sc = 50;
      ['year', 'month', 'day', 'hour'].forEach(k => {
        const p = bz.pillars[k];
        if (p.thapThanCan && groupNames.includes(p.thapThanCan.name)) sc += 12;
        if (p.tangCan && p.tangCan[0] && groupNames.includes(p.tangCan[0].thapThan.name)) sc += 15;
      });
      return Math.min(98, sc);
    };

    const bizRolesA = {
      ceo: getGroupScore(chartA_bazi, ['Chính Quan', 'Thất Sát', 'Chính Ấn']),
      cfo: getGroupScore(chartA_bazi, ['Chính Tài', 'Thiên Tài', 'Thực Thần']),
      cmo: getGroupScore(chartA_bazi, ['Thương Quan', 'Thực Thần', 'Thiên Tài']),
      coo: getGroupScore(chartA_bazi, ['Chính Ấn', 'Tỷ Kiên', 'Chính Quan'])
    };
    const bizRolesB = {
      ceo: getGroupScore(chartB_bazi, ['Chính Quan', 'Thất Sát', 'Chính Ấn']),
      cfo: getGroupScore(chartB_bazi, ['Chính Tài', 'Thiên Tài', 'Thực Thần']),
      cmo: getGroupScore(chartB_bazi, ['Thương Quan', 'Thực Thần', 'Thiên Tài']),
      coo: getGroupScore(chartB_bazi, ['Chính Ấn', 'Tỷ Kiên', 'Chính Quan'])
    };

    const householdRoles = [
      {
        roleTitle: '🔑 Tay Hòm Chìa Khóa & Đứng Tên Bất Động Sản',
        recommendedPerson: bizRolesA.cfo >= bizRolesB.cfo ? nameA : nameB,
        scoreCompare: `${nameA}: ${bizRolesA.cfo}đ vs ${nameB}: ${bizRolesB.cfo}đ`,
        reason: `Người có bộ sao Tài Tinh / Điền Trạch và năng lực Quản khố vững hơn nên giữ quỹ tiết kiệm dài hạn, sổ đỏ và duyệt các khoản chi lớn trong gia đình.`
      },
      {
        roleTitle: '🚀 Mở Rộng Nguồn Thu & Ngoại Giao Hai Bên Nội Ngoại',
        recommendedPerson: bizRolesA.cmo >= bizRolesB.cmo ? nameA : nameB,
        scoreCompare: `${nameA}: ${bizRolesA.cmo}đ vs ${nameB}: ${bizRolesB.cmo}đ`,
        reason: `Người mạnh về Thực Thương / Thiên Mã có duyên ăn nói, nhạy bén nắm bắt cơ hội đầu tư bên ngoài và kết nối họ hàng, bạn bè.`
      },
      {
        roleTitle: '📚 Định Hướng Học Tập & Rèn Nề Nếp Cho Con Cái',
        recommendedPerson: bizRolesA.coo >= bizRolesB.coo ? nameA : nameB,
        scoreCompare: `${nameA}: ${bizRolesA.coo}đ vs ${nameB}: ${bizRolesB.coo}đ`,
        reason: `Người vượng Ấn Tinh / Quan Tinh có sự kiên nhẫn, nguyên tắc và chiều sâu học thuật rất hợp làm người kèm cặp, định hướng trường lớp cho con.`
      },
      {
        roleTitle: '👑 Quyết Định Chiến Lược Lớn Khi Gia Đình Chuyển Mình',
        recommendedPerson: bizRolesA.ceo >= bizRolesB.ceo ? nameA : nameB,
        scoreCompare: `${nameA}: ${bizRolesA.ceo}đ vs ${nameB}: ${bizRolesB.ceo}đ`,
        reason: `Khi gia đình cần quyết định việc đại sự (chuyển nhà, đổi ngành nghề, đầu tư lớn), người có Quan/Ấn vững hơn sẽ giữ cái đầu lạnh để chốt phương án an toàn nhất.`
      }
    ];

    // 7. (Chế Độ Đối Tác Làm Ăn) Top 3 Ngành Nghề Kinh Doanh Chung Vượng Nhất & 5 Điều Khoản Hợp Đồng Cổ Đông
    const ELEMENT_INDUSTRY_MAP = {
      'Mộc': {
        title: '🌿 Ngành Hành Mộc (Giáo Dục, Y Dược, Nông Lâm, Nội Thất, Thời Trang & Sáng Tạo)',
        models: 'Trung tâm đào tạo, dược mỹ phẩm thiên nhiên, thiết kế kiến trúc – nội thất gỗ, xuất nhập khẩu nông sản sạch, xuất bản – truyền thông văn hóa.',
        whyFit: 'Hành Mộc chủ về sự sinh trưởng nhân văn, giúp hai cổ đông càng làm lâu thương hiệu càng bám rễ sâu bền.'
      },
      'Hỏa': {
        title: '🔥 Ngành Hành Hỏa (Công Nghệ AI/Phần Mềm, Marketing, Năng Lượng, Ẩm Thực & Làm Đẹp)',
        models: 'Agency truyền thông số, phát triển phần mềm/AI, thương mại điện tử, chuỗi F&B nhà hàng – cà phê, thẩm mỹ viện & điện tử viễn thông.',
        whyFit: 'Hành Hỏa chủ về danh tiếng và tốc độ lan tỏa, giúp liên doanh nhanh chóng bùng nổ doanh số và thu hút khách hàng trẻ.'
      },
      'Thổ': {
        title: '⛰️ Ngành Hành Thổ (Bất Động Sản, Xây Dựng, Kho Vận, Cố Vấn Quản Trị & Vật Liệu)',
        models: 'Đầu tư & môi giới bất động sản, xây dựng hạ tầng, vật liệu nội thất, kho bãi hậu cần, dịch vụ tư vấn pháp lý – kế toán – nhân sự.',
        whyFit: 'Hành Thổ là "Tài Khố" vững chãi nhất, giúp hai đối tác tích lũy tài sản thực và giữ biên lợi nhuận an toàn qua mọi chu kỳ.'
      },
      'Kim': {
        title: '⚔️ Ngành Hành Kim (Tài Chính – Đầu Tư, Cơ Khí, Ô Tô, Trang Sức & Chuỗi Cung Ứng)',
        models: 'Dịch vụ tài chính – quỹ đầu tư, kinh doanh vàng bạc đá quý – đồng hồ, phụ tùng ô tô – máy móc, thiết bị y tế & quản trị hệ thống.',
        whyFit: 'Hành Kim chủ về sự chuẩn xác, kỷ luật và dòng tiền lớn, giúp bộ máy vận hành sắc bén, thu hồi vốn nhanh.'
      },
      'Thủy': {
        title: '🌊 Ngành Hành Thủy (Thương Mại Quốc Tế, Logistics, Du Lịch, Phân Phối & Dịch Vụ Số)',
        models: 'Xuất nhập khẩu – vận tải biển, chuỗi bán lẻ hàng tiêu dùng nhanh (FMCG), du lịch – khách sạn nghỉ dưỡng, đầu tư thanh khoản cao.',
        whyFit: 'Hành Thủy chủ về trí tuệ linh hoạt và dòng chảy thương mại không ngừng, giúp hai người dễ dàng xoay chuyển thích ứng với thị trường.'
      }
    };

    const chosenEls = Array.from(new Set([dungSingleA, dungSingleB, hySingleA, hySingleB])).slice(0, 3);
    while (chosenEls.length < 3) {
      const fallback = ALL_ELEMENTS.find(e => !chosenEls.includes(e));
      if (fallback) chosenEls.push(fallback);
    }

    const jointIndustries = chosenEls.map((el, idx) => {
      const info = ELEMENT_INDUSTRY_MAP[el] || ELEMENT_INDUSTRY_MAP['Thổ'];
      return {
        rank: idx + 1,
        element: el,
        title: info.title,
        models: info.models,
        whyFit: `${info.whyFit} (Kích hoạt trực tiếp Dụng/Hỷ Thần **${el}** của ${el === dungSingleA || el === hySingleA ? nameA : nameB}).`
      };
    });

    const fiveShareholderClauses = [
      {
        num: 1,
        title: 'Tỷ Lệ Cổ Phần & Quyền Chốt Quyết Định Cuối Cùng (Tránh Bẫy 50 – 50)',
        content: Math.abs(bizRolesA.ceo - bizRolesB.ceo) <= 8
          ? `Hai người có năng lực lãnh đạo ngang tài ngang sức (${bizRolesA.ceo}đ vs ${bizRolesB.ceo}đ). **Tuyệt đối tránh chia 50% – 50%** dễ dẫn đến thế cờ hòa khi bất đồng. Khuyến nghị chia **51% – 49%** hoặc **55% – 45%** (người giữ cổ phần cao hơn là **${bizRolesA.ceo >= bizRolesB.ceo ? nameA : nameB}** chịu trách nhiệm pháp lý chính).`
          : `Phân bổ cổ phần theo trọng số điều hành: **${bizRolesA.ceo > bizRolesB.ceo ? nameA : nameB}** nắm **55% – 60%** (Quyền điều hành chiến lược), người còn lại nắm **40% – 45%** (Quyền phủ quyết bảo vệ tài chính/chuyên môn).`
      },
      {
        num: 2,
        title: 'Quy Tắc "Chữ Ký Kép" & Định Mức Duyệt Chi Ngân Sách (CFO Sign-off)',
        content: `Giao quyền kiểm soát kho tiền và thẩm định chi phí cho **${bizRolesA.cfo >= bizRolesB.cfo ? nameA : nameB}** (CFO: ${Math.max(bizRolesA.cfo, bizRolesB.cfo)}đ). Mọi khoản chi vượt quá 10% vốn lưu động bắt buộc phải có sự đồng thuận bằng văn bản của cả hai cổ đông.`
      },
      {
        num: 3,
        title: 'Phân Định Ranh Giới "Nội Trị – Ngoại Giao" Không Dẫm Chân Nhau',
        content: `• **Mặt trận Mở rộng thị trường & Đối ngoại (CMO):** Toàn quyền giao cho **${bizRolesA.cmo >= bizRolesB.cmo ? nameA : nameB}**.\n• **Mặt trận Quản trị quy trình & Nhân sự nội bộ (COO):** Toàn quyền giao cho **${bizRolesA.coo >= bizRolesB.coo ? nameA : nameB}**. Tôn trọng quyết định chuyên môn của nhau trước mặt nhân viên.`
      },
      {
        num: 4,
        title: 'Cơ Chế "Người Đứng Mũi Chịu Sào" Theo Năm Vận Khí (2025 – 2034)',
        content: `Dựa trên Biểu đồ Sóng 10 Năm, vào những năm một cổ đông gặp Lưu Niên xung tuổi hoặc Kỵ Thần, người kia (đang ở vận thuận) sẽ đại diện ký kết các hợp đồng trọng đại và dẫn dắt đàm phán để mượn cát khí bọc lót cho công ty.`
      },
      {
        num: 5,
        title: 'Chính Sách Chia Cổ Tức, Quỹ Dự Phòng & Quyền Ưu Tiên Mua Lại Cổ Phần',
        content: `Trích tối thiểu **20% lợi nhuận ròng** vào Quỹ Dự Phòng Rủi Ro trước khi chia cổ tức. Cam kết giữ cổ phần tối thiểu **36 tháng (Lock-up)**; nếu một bên muốn chuyển nhượng cổ phần thì cổ đông còn lại có quyền ưu tiên mua trước (Right of First Refusal).`
      }
    ];

    const roleAdvice = mode === 'marriage'
      ? `**• Lời khuyên Đời Sống Hôn Nhân & Tài Chính Gia Đình:**
1) **Quản lý tài sản & Giữ tiền:** Người có Tài tinh / Thiên Phủ / Vũ Khúc hoặc Dụng thần Thổ/Kim vững hơn (**${bizRolesA.cfo >= bizRolesB.cfo ? nameA : nameB}**) nên nắm giữ quỹ tích lũy và bất động sản dài hạn.
2) **Định hướng đối ngoại & Mở rộng:** Người có Thực Thương / Thái Dương / Thiên Mã vượng hơn (**${bizRolesA.cmo >= bizRolesB.cmo ? nameA : nameB}**) phụ trách ngoại giao và phát triển nguồn thu mới.
3) **Phong thủy phòng ngủ / nhà ở chung:** Ưu tiên gam màu hài hòa thuộc hành **${dungSingleA}** và **${dungSingleB}** để nuôi dưỡng hòa khí bền lâu.`
      : `**• Lời khuyên Hợp Tác Cổ Đông & Phân Công Quyền Hạn:**
1) **Hoạch định Chiến lược & Quản trị Nội bộ:** Giao cho **${bizRolesA.ceo >= bizRolesB.ceo ? nameA : nameB}** (mạnh về Ấn Tinh / Quan Tinh / bộ Tử Phủ Vũ Tướng).
2) **Khai phá Thị trường & Kinh doanh Thực chiến:** Giao cho **${bizRolesA.cmo >= bizRolesB.cmo ? nameA : nameB}** (mạnh về Thực Thương / Tài Tinh / bộ Sát Phá Liêm Tham).
3) **Thời điểm ký kết & Ngành nghề hợp tác:** Nên chọn lĩnh vực giao thoa giữa hành **${dungSingleA}** và **${dungSingleB}**.`;

    const businessSynergy = {
      ceoLeader: bizRolesA.ceo >= bizRolesB.ceo ? nameA : nameB,
      cfoKeeper: bizRolesA.cfo >= bizRolesB.cfo ? nameA : nameB,
      cmoPioneer: bizRolesA.cmo >= bizRolesB.cmo ? nameA : nameB,
      cooManager: bizRolesA.coo >= bizRolesB.coo ? nameA : nameB,
      bizRolesA,
      bizRolesB,
      equitySplitAdvice: fiveShareholderClauses[0].content,
      contractCaution: `Khi ký kết điều lệ công ty, cần quy định rõ: 1) Người duyệt chi ngân sách vượt định mức (**${bizRolesA.cfo >= bizRolesB.cfo ? nameA : nameB}**), 2) Cơ chế thoái vốn minh bạch sau 3 năm, và 3) Chọn văn phòng/thương hiệu mang hành **Dụng Thần (${dungSingleA} & ${dungSingleB})**.`
    };

    const rating = totalScore >= 85
      ? 'Thiên Định Lương Duyên • Đại Cát Tương Bổ'
      : totalScore >= 74
        ? 'Tương Hợp Tốt Đẹp • Bổ Khuyết Đắc Lực'
        : 'Tương Hợp Khá • Cần Thấu Hiểu & Phân Vai Rõ Ràng';

    // Thẻ Tóm Tắt "Đọc Hiểu Trong 30 Giây"
    const quick30sSummary = {
      verdictBadge: `${totalScore}/100đ — ${rating}`,
      complementSummary: bHelpsA && aHelpsB
        ? `🌟 **Song Phương Vượng Vận:** ${nameA} và ${nameB} bù đắp chính xác hành **Dụng Thần (${dungSingleA} & ${dungSingleB})** cho nhau — càng đồng hành lâu càng vượng tài lộc!`
        : bHelpsA || aHelpsB
          ? `✅ **Bổ Khuyết Tự Nhiên:** Khí trường của hai người hỗ trợ tốt cho hành **${dungSingleA}** và **${dungSingleB}**, tạo thế cân bằng vững chắc.`
          : `⚖️ **Đồng Điệu Cùng Tiến:** Hai bản mệnh có nhịp sinh học gần gũi, chỉ cần bổ sung thêm hành **${dungSingleA}** & **${dungSingleB}** qua không gian sống/ngành nghề là đại cát.`,
      threeStrengths: [
        highlights[0] || `Khí trường Ngũ Hành kết nối qua hành cầu nối **${dungSingleA}** và **${dungSingleB}**.`,
        `Phi Tinh Tử Vi: **${nameA}** truyền Hóa Lộc vào cung **${bPalaceReceivingALoc.name}** của **${nameB}**; ngược lại **${nameB}** truyền Hóa Lộc vào cung **${aPalaceReceivingBLoc.name}** của **${nameA}**.`,
        mode === 'marriage'
          ? `Phân công gia đình ăn ý: **${bizRolesA.cfo >= bizRolesB.cfo ? nameA : nameB}** giữ kho tài chính & điền sản, **${bizRolesA.cmo >= bizRolesB.cmo ? nameA : nameB}** phát triển nguồn thu & đối ngoại.`
          : `Phân vai cổ đông rõ ràng: **${businessSynergy.ceoLeader}** điều hành chiến lược (CEO), **${businessSynergy.cfoKeeper}** giữ kho tài chính (CFO), **${businessSynergy.cmoPioneer}** mở rộng thị trường (CMO).`
      ],
      oneGoldenRule: cautions[0]
        ? `💡 **Quy Tắc Vàng Giữ Hòa Khí:** ${cautions[0]}`
        : mode === 'marriage'
          ? `💡 **Quy Tắc Vàng Giữ Hòa Khí:** Tôn trọng không gian riêng khi đối phương căng thẳng, thống nhất nguyên tắc **"Một người giữ két sắt (${bizRolesA.cfo >= bizRolesB.cfo ? nameA : nameB}) – Một người quyết định ngoại giao (${bizRolesA.cmo >= bizRolesB.cmo ? nameA : nameB})"** và dùng gam màu hành **${dungSingleA}** trong phòng ngủ.`
          : `💡 **Quy Tắc Vàng Hợp Tác Bền Vững:** Ký kết điều lệ cổ đông rõ ràng ngay từ ngày đầu, tránh chia tỷ lệ 50–50 và phân định rõ quyền ký duyệt ngân sách cho **${businessSynergy.cfoKeeper}**.`
    };

    return {
      chartB_bazi,
      chartB_tuvi,
      totalScore,
      rating,
      highlights,
      cautions,
      tuviSynastryText,
      roleAdvice,
      businessSynergy,
      // 8 Chuyên đề nâng cấp mới:
      quick30sSummary,
      dualElementComparison,
      fourPillarsComparison,
      batTrachAndNapAmSynastry,
      tuviCrossFlows,
      tenYearDualWave,
      childYearPlanner,
      householdRoles,
      jointIndustries,
      fiveShareholderClauses
    };
  }

  // ==========================================================================
  // MODULE 2: LỊCH VẬN KHÍ 12 THÁNG & TRẠCH NHẬT TÁCH BIỆT THEO 2 PHƯƠNG PHÁP ĐỘC LẬP:
  //   - PHƯƠNG PHÁP 1: THUẦN TỨ TRỤ BÁT TỰ (24 Tiết Khí • Dụng Hỷ Kỵ Thần • Điều Hầu • Hình Xung • Thần Sát)
  //   - PHƯƠNG PHÁP 2: THUẦN TỬ VI ĐẨU SỐ (12 Tháng Âm Lịch • Đẩu Quân • 4 Trường Phái Lưu Nguyệt / Lưu Nhật / Lưu Thời)
  //   - KÈM 8 CHUYÊN ĐỀ NÂNG CẤP: Sóng Đôi 12 Tháng, Đồng Bộ Tháng Đang Chọn, Tờ Lịch 30 Ngày, Thẩm Định Ngày Giờ Cụ Thể,
  //     12 Trực Kiến Trừ & Hoàng Đạo, Bảng 12 Canh Giờ & Hướng Tài/Hỷ Thần, Ngày Đại Kỵ Cá Nhân & Ngày Hoàng Kim Song Hợp
  // ==========================================================================
  function calculateMonthlyLuckAndAuspiciousDays(bazi, tuvi, targetYear = 2026, purpose = 'wealth', opts = {}) {
    const yearCanIdx = (targetYear + 6) % 10;
    const yearChiIdx = (targetYear + 8) % 12; // 2026 Bính Ngọ: Can Bính(2), Chi Ngọ(6)
    const startMonthCan = ((yearCanIdx % 5) * 2 + 2) % 10; // Ngũ Hổ Độn khởi tháng Giêng (Dần)
    const dmIdx = bazi.pillars.day.canIdx;
    const dmCan = bazi.pillars.day.can;
    const dmEl = bazi.pillars.day.canElement;
    const dayChiIdx = bazi.pillars.day.chiIdx;
    const dayChi = bazi.pillars.day.chi;
    const dungList = bazi.schools.phuUc.dungThan;
    const hyList = bazi.schools.phuUc.hyThan;
    const kyList = bazi.schools.phuUc.kyThan;
    const dungSingle = bazi.schools.phuUc.dungSingle || dungList[0];
    const hySingle = bazi.schools.phuUc.hySingle || hyList[0] || dungSingle;
    const dieuHauStems = bazi.schools.dieuHau.primaryStems;

    // Tuổi của Người Thứ 2 (Vợ/Chồng/Đối tác) nếu có để kiểm tra không xung tuổi cả 2 người
    const partnerBirthYear = Number(opts.partnerBirthYear) || 1990;
    const partnerName = opts.partnerName || 'Người phối ngẫu / Đối tác';
    const partnerYearChiIdx = (partnerBirthYear + 8) % 12;
    const partnerYearChi = CHI[partnerYearChiIdx];

    const SOLAR_MONTH_APPROX = [
      '04/02 – 05/03', '06/03 – 04/04', '05/04 – 05/05', '06/05 – 05/06',
      '06/06 – 06/07', '07/07 – 07/08', '08/08 – 07/09', '08/09 – 07/10',
      '08/10 – 06/11', '07/11 – 06/12', '07/12 – 05/01', '06/01 – 03/02'
    ];
    const TIET_NAMES = [
      'Lập Xuân – Vũ Thủy', 'Kinh Trập – Xuân Phân', 'Thanh Minh – Cốc Vũ', 'Lập Hạ – Tiểu Mãn',
      'Mang Chủng – Hạ Chí', 'Tiểu Thử – Đại Thử', 'Lập Thu – Xử Thử', 'Bạch Lộ – Thu Phân',
      'Hàn Lộ – Sương Giáng', 'Lập Đông – Tiểu Tuyết', 'Đại Tuyết – Đông Chí', 'Tiểu Hàn – Đại Hàn'
    ];
    const CLIMATE_DESC = [
      'Đầu xuân mộc chớm nở, dư hàn còn vương (Cần Bính Hỏa sưởi ấm, Quý Thủy nhuận tưới)',
      'Giữa xuân mộc khí cực vượng, dương khí thăng phát mạnh mẽ',
      'Cuối xuân thổ táo dần, chuyển giao sang khí mùa hạ',
      'Đầu hạ hỏa khí bắt đầu viêm nhiệt, vạn vật tăng trưởng nhanh',
      'Giữa hạ hỏa thổ cực vượng, khí hậu khô nóng (Cấp thiết cần Thủy điều hầu giải nhiệt)',
      'Cuối hạ đới thổ nóng bức, thấp nhiệt đan xen',
      'Đầu thu kim khí chớm thu liễm, khí trời mát mẻ dần',
      'Giữa thu kim vượng khí trong, tiết trời khô ráo',
      'Cuối thu sương lạnh bắt đầu xuống, thổ kim kết tụ',
      'Đầu đông thủy khí nắm lệnh, trời trở lạnh (Cần Hỏa sưởi ấm cục diện)',
      'Giữa đông băng tuyết giá hàn cực độ (Bính Đinh Hỏa là linh dược điều hầu)',
      'Cuối đông thổ đóng băng, hàn khí sâu (Cần Hỏa tan băng, Mộc làm tơi xốp đất)'
    ];

    const PURPOSE_CONFIG = {
      wealth: {
        label: '💰 Cầu Tài • Khai Trương • Ký Hợp Đồng • Đầu Tư',
        baziTargetGroups: ['Chính Tài', 'Thiên Tài', 'Thực Thần', 'Thương Quan'],
        baziRoleDesc: 'Thực Thương sinh Tài • Tài Tinh đắc Dụng/Hỷ Thần',
        tuviTargetKeys: ['tai', 'dien', 'menh', 'quan'],
        favTruc: ['Khai', 'Thành', 'Mãn', 'Định']
      },
      career: {
        label: '🏛️ Cầu Quan • Nhận Chức • Phỏng Vấn • Thi Cử',
        baziTargetGroups: ['Chính Quan', 'Thất Sát', 'Chính Ấn', 'Thiên Ấn'],
        baziRoleDesc: 'Quan Ấn tương sinh • Ấn Tinh & Quan Tinh đắc địa',
        tuviTargetKeys: ['quan', 'menh', 'phuc', 'phu'],
        favTruc: ['Định', 'Thành', 'Khai', 'Kiến']
      },
      marriage: {
        label: '💞 Cầu Hôn Nhân • Cưới Hỏi • Đính Hôn • Hẹn Hò',
        baziTargetGroups: ['Chính Tài', 'Chính Quan', 'Thực Thần', 'Chính Ấn'],
        baziRoleDesc: 'Lục Hợp / Tam Hợp Cung Phu Thê (Nhật Chi) & Sao Phối Ngẫu sáng',
        tuviTargetKeys: ['the', 'phuc', 'menh', 'tu'],
        favTruc: ['Thành', 'Định', 'Bình', 'Khai']
      },
      property: {
        label: '🏠 Mua Nhà Đất • Động Thổ • Nhập Trạch • Sửa Chữa',
        baziTargetGroups: ['Chính Ấn', 'Thiên Ấn', 'Chính Tài', 'Thiên Tài'],
        baziRoleDesc: 'Ấn Tinh (Nhà cửa/Giấy tờ) & Tài Tinh vững gốc, không xung Nhật/Niên',
        tuviTargetKeys: ['dien', 'phuc', 'tai', 'menh'],
        favTruc: ['Định', 'Thành', 'Mãn', 'Khai']
      },
      travel: {
        label: '✈️ Xuất Hành Đi Xa • Mở Thị Trường • Định Cư',
        baziTargetGroups: ['Thực Thần', 'Thương Quan', 'Thiên Tài', 'Chính Tài'],
        baziRoleDesc: 'Đắc Dịch Mã • Thiên Ất Quý Nhân • Thực Thương khai mở thị trường',
        tuviTargetKeys: ['di', 'menh', 'tai', 'quan'],
        favTruc: ['Khai', 'Thành', 'Kiến', 'Bình']
      },
      vehicle: {
        label: '🚗 Mua Xe • Nhận Bàn Giao Tài Sản Lớn',
        baziTargetGroups: ['Chính Tài', 'Thiên Tài', 'Chính Ấn', 'Thực Thần'],
        baziRoleDesc: 'Tài Ấn tương tùy • Dịch Mã bình an đắc lộ',
        tuviTargetKeys: ['tai', 'di', 'dien', 'menh'],
        favTruc: ['Thành', 'Mãn', 'Khai', 'Định']
      },
      medical: {
        label: '🏥 Khám Chữa Bệnh • Phẫu Thuật • Dưỡng Sinh',
        baziTargetGroups: ['Thực Thần', 'Chính Ấn', 'Thiên Ấn', 'Chính Quan'],
        baziRoleDesc: 'Thực Thần chế Sát • Ấn Tinh hộ mệnh • Thiên Y giải bệnh',
        tuviTargetKeys: ['phuc', 'menh', 'quan', 'dien'],
        favTruc: ['Trừ', 'Khai', 'Định', 'Thành']
      },
      negotiate: {
        label: '🤝 Hòa Giải • Thương Thảo • Thu Hồi Công Nợ',
        baziTargetGroups: ['Chính Quan', 'Chính Tài', 'Thực Thần', 'Chính Ấn'],
        baziRoleDesc: 'Lục Hợp / Tam Hợp thông quan • Quý Nhân hóa giải bất đồng',
        tuviTargetKeys: ['no', 'quan', 'tai', 'menh'],
        favTruc: ['Bình', 'Định', 'Thành', 'Thu']
      }
    };
    const pConf = PURPOSE_CONFIG[purpose] || PURPOSE_CONFIG.wealth;

    // Bảng Thần Sát Bát Tự & Trạch Nhật Cổ Truyền
    const thienAtMap = {
      'Giáp': ['Sửu', 'Mùi'], 'Mậu': ['Sửu', 'Mùi'], 'Canh': ['Sửu', 'Mùi'],
      'Ất': ['Tý', 'Thân'], 'Kỷ': ['Tý', 'Thân'],
      'Bính': ['Hợi', 'Dậu'], 'Đinh': ['Hợi', 'Dậu'],
      'Nhâm': ['Mão', 'Tỵ'], 'Quý': ['Mão', 'Tỵ'],
      'Tân': ['Dần', 'Ngọ']
    };
    const locMap = {
      'Giáp': 'Dần', 'Ất': 'Mão', 'Bính': 'Tỵ', 'Mậu': 'Tỵ',
      'Đinh': 'Ngọ', 'Kỷ': 'Ngọ', 'Canh': 'Thân', 'Tân': 'Dậu',
      'Nhâm': 'Hợi', 'Quý': 'Tý'
    };
    const dichMaMap = {
      'Thân': 'Dần', 'Tý': 'Dần', 'Thìn': 'Dần',
      'Dần': 'Thân', 'Ngọ': 'Thân', 'Tuất': 'Thân',
      'Tỵ': 'Hợi', 'Dậu': 'Hợi', 'Sửu': 'Hợi',
      'Hợi': 'Tỵ', 'Mão': 'Tỵ', 'Mùi': 'Tỵ'
    };
    const lucHopMap = {
      'Tý': 'Sửu', 'Sửu': 'Tý', 'Dần': 'Hợi', 'Hợi': 'Dần',
      'Mão': 'Tuất', 'Tuất': 'Mão', 'Thìn': 'Dậu', 'Dậu': 'Thìn',
      'Tỵ': 'Thân', 'Thân': 'Tỵ', 'Ngọ': 'Mùi', 'Mùi': 'Ngọ'
    };
    const tamHopMap = {
      'Tý': ['Thân', 'Thìn'], 'Thân': ['Tý', 'Thìn'], 'Thìn': ['Thân', 'Tý'],
      'Dần': ['Ngọ', 'Tuất'], 'Ngọ': ['Dần', 'Tuất'], 'Tuất': ['Dần', 'Ngọ'],
      'Tỵ': ['Dậu', 'Sửu'], 'Dậu': ['Tỵ', 'Sửu'], 'Sửu': ['Tỵ', 'Dậu'],
      'Hợi': ['Mão', 'Mùi'], 'Mão': ['Hợi', 'Mùi'], 'Mùi': ['Hợi', 'Mão']
    };

    // Phương vị Hỷ Thần & Tài Thần theo Thiên Can ngày
    const HY_THAN_DIR_MAP = {
      'Giáp': 'Đông Bắc', 'Kỷ': 'Đông Bắc',
      'Ất': 'Tây Bắc', 'Canh': 'Tây Bắc',
      'Bính': 'Tây Nam', 'Tân': 'Tây Nam',
      'Đinh': 'Chính Nam', 'Nhâm': 'Chính Nam',
      'Mậu': 'Đông Nam', 'Quý': 'Đông Nam'
    };
    const TAI_THAN_DIR_MAP = {
      'Giáp': 'Đông Nam', 'Ất': 'Đông Nam',
      'Bính': 'Chính Đông', 'Đinh': 'Chính Đông',
      'Mậu': 'Chính Bắc', 'Kỷ': 'Chính Bắc',
      'Canh': 'Chính Tây', 'Tân': 'Chính Tây',
      'Nhâm': 'Chính Nam', 'Quý': 'Chính Nam'
    };

    // Thập Nhị Kiến Trừ (12 Trực)
    const TRUC_NAMES = ['Kiến', 'Trừ', 'Mãn', 'Bình', 'Định', 'Chấp', 'Phá', 'Nguy', 'Thành', 'Thu', 'Khai', 'Bế'];
    const TRUC_INFO = {
      'Kiến': { isGood: true, desc: 'Khởi đầu dương khí: Rất tốt cho nhậm chức, xuất hành, đàm phán mở màn; tránh động thổ đào đất.' },
      'Trừ': { isGood: true, desc: 'Tẩy trừ cái cũ đón cái mới: Đại cát để khám chữa bệnh, giải hạn, dọn dẹp thanh lọc và cầu an.' },
      'Mãn': { isGood: true, desc: 'Viên mãn sung túc: Rất tốt cho khai trương, mở kho, cầu tài lộc, ký hợp đồng thu tiền.' },
      'Bình': { isGood: true, desc: 'Bình hòa cân bằng: Tốt cho hòa giải, thương thảo, sửa sang nhà cửa, cưới hỏi, giao dịch êm thấm.' },
      'Định': { isGood: true, desc: 'Ổn định vững chắc: Đại cát cho ký kết hợp đồng dài hạn, mua nhà đất, cưới hỏi, nhận chức.' },
      'Chấp': { isGood: true, desc: 'Giữ gìn củng cố: Tốt cho lập kế hoạch nội bộ, tuyển dụng nhân sự, tu sửa; tránh xuất tiền lớn.' },
      'Phá': { isGood: false, desc: 'Ngày Nguyệt Phá (Xung Chi Tháng): Chỉ hợp phá dỡ nhà cũ hoặc cắt bỏ u nhọt; đại kỵ khai trương, cưới hỏi.' },
      'Nguy': { isGood: false, desc: 'Chênh vênh cần thận trọng: Nên giữ an toàn, hạn chế đi xa mạo hiểm hoặc đầu tư lướt sóng.' },
      'Thành': { isGood: true, desc: 'Thiên Đế Thành Vạn Vật (Đại Cát): Trăm việc đều tốt! Rất vượng cho khai trương, ký hợp đồng, nhập trạch, cưới hỏi.' },
      'Thu': { isGood: true, desc: 'Thu hoạch cất giữ: Rất tốt để thu hồi công nợ, chốt lời, cất giữ tài sản, mua vàng/bất động sản tích trữ.' },
      'Khai': { isGood: true, desc: 'Sinh khí khai mở (Đại Cát): Cực tốt cho khai trương, khởi công, ra mắt sản phẩm, xuất hành, giao dịch lớn.' },
      'Bế': { isGood: false, desc: 'Thu liễm đóng khép: Chỉ hợp đắp đê, lấp hố, khóa quỹ tiết kiệm; không nên khai trương hay mở rộng mới.' }
    };

    // 12 Sao Thanh Long Hoàng Đạo / Hắc Đạo
    const HOANG_DAO_STARS = [
      { name: 'Thanh Long Hoàng Đạo', isHoangDao: true },
      { name: 'Minh Đường Hoàng Đạo', isHoangDao: true },
      { name: 'Thiên Hình Hắc Đạo', isHoangDao: false },
      { name: 'Chu Tước Hắc Đạo', isHoangDao: false },
      { name: 'Kim Quỹ Hoàng Đạo', isHoangDao: true },
      { name: 'Bảo Quang Hoàng Đạo', isHoangDao: true },
      { name: 'Bạch Hổ Hắc Đạo', isHoangDao: false },
      { name: 'Ngọc Đường Hoàng Đạo', isHoangDao: true },
      { name: 'Thiên Lao Hắc Đạo', isHoangDao: false },
      { name: 'Nguyên Vũ Hắc Đạo', isHoangDao: false },
      { name: 'Tư Mệnh Hoàng Đạo', isHoangDao: true },
      { name: 'Câu Trận Hắc Đạo', isHoangDao: false }
    ];
    // Khởi Thanh Long theo Chi tháng (Tháng Dần/Thân khởi Tý(0), Mão/Dậu khởi Dần(2), Thìn/Tuất khởi Thìn(4), Tỵ/Hợi khởi Ngọ(6), Tý/Ngọ khởi Thân(8), Sửu/Mùi khởi Tuất(10))
    const getHoangDaoStarForBranch = (refChiIdx, targetChiIdx) => {
      const startMap = { 2: 0, 8: 0, 3: 2, 9: 2, 4: 4, 10: 4, 5: 6, 11: 6, 0: 8, 6: 8, 1: 10, 7: 10 };
      const startChi = startMap[refChiIdx] ?? 0;
      const starIdx = (targetChiIdx - startChi + 12) % 12;
      return HOANG_DAO_STARS[starIdx];
    };

    const HOUR_RANGES = [
      '23:00–01:00', '01:00–03:00', '03:00–05:00', '05:00–07:00',
      '07:00–09:00', '09:00–11:00', '11:00–13:00', '13:00–15:00',
      '15:00–17:00', '17:00–19:00', '19:00–21:00', '21:00–23:00'
    ];

    const nobleChis = thienAtMap[dmCan] || ['Sửu', 'Mùi'];
    const locChi = locMap[dmCan];
    const maChi = dichMaMap[dayChi] || dichMaMap[bazi.pillars.year.chi];
    const hopDayChi = lucHopMap[dayChi];
    const tamHopDayChis = tamHopMap[dayChi] || [];

    // Tính vị trí Đẩu Quân (Cung Nguyệt Hạn Tháng Giêng Âm Lịch) trên bàn Tử Vi
    const birthLunarMonth = tuvi.effectiveLunarMonth || tuvi.lunar.month;
    const birthHourChiIdx = LunarEngine.getHourChiIndex(tuvi.input.cHour ?? tuvi.input.hour);
    const dauQuanChiIdx = (yearChiIdx - (birthLunarMonth - 1) + birthHourChiIdx + 24) % 12;

    const findPalaceByStar = (starName) => {
      return tuvi.palaces.find(p =>
        p.chinhTinh.some(s => s.name === starName) ||
        p.phuTinhTot.some(s => s.name === starName) ||
        p.phuTinhXau.some(s => s.name === starName)
      ) || tuvi.palaces[tuvi.menhChiIdx];
    };

    // ========================================================================
    // HÀM LÕI CHẤM ĐIỂM & GIẢI MÃ TOÀN DIỆN 1 NGÀY BẤT KỲ (BÁT TỰ × TỬ VI × 12 TRỰC)
    // ========================================================================
    const scoreBaziElement = (el) => {
      if (dungList[0] === el) return 95;
      if (dungList.includes(el)) return 87;
      if (hyList.includes(el)) return 79;
      if (kyList[0] === el) return 50;
      if (kyList.includes(el)) return 57;
      return 70;
    };

    const evaluateSingleDayFull = (jd, fallbackMonthChiIdx = 2) => {
      const [d, m, y] = jdToDate(jd);
      const lunarDate = LunarEngine.solarToLunar(d, m, y, 7);
      const dCanIdx = (jd + 9) % 10;
      const dChiIdx = (jd + 1) % 12;
      const dCan = CAN[dCanIdx];
      const dChi = CHI[dChiIdx];
      const dCanEl = CAN_ELEMENT[dCanIdx];
      const dChiEl = CHI_ELEMENT[dChiIdx];
      const dNapAm = getNapAm(dCanIdx, dChiIdx);

      // Xác định Chi tháng Tiết Khí xấp xỉ theo ngày Dương lịch để tính 12 Trực & Hoàng Đạo chuẩn
      const approxMonthOrder = m === 1 ? 12 : m - 1; // Tháng 2 DL -> Tháng 1 Tiết khí (Dần)
      const mChiIdx = (approxMonthOrder + 1) % 12 || fallbackMonthChiIdx;

      // 1. Kiểm tra Bách Kỵ Dân Gian & Xung Tuổi Cá Nhân
      const isTamNuong = [3, 7, 13, 18, 22, 27].includes(lunarDate.day);
      const isNguyetKy = [5, 14, 23].includes(lunarDate.day);
      const isTuePha = Math.abs(dChiIdx - bazi.pillars.year.chiIdx) === 6;
      const isNhatPha = Math.abs(dChiIdx - dayChiIdx) === 6;
      const isPartnerClash = Math.abs(dChiIdx - partnerYearChiIdx) === 6;

      // 2. Tính 12 Trực & Sao Hoàng Đạo
      const trucIdx = (dChiIdx - mChiIdx + 12) % 12;
      const trucName = TRUC_NAMES[trucIdx];
      const trucObj = TRUC_INFO[trucName] || TRUC_INFO['Bình'];
      const hdStarObj = getHoangDaoStarForBranch(mChiIdx, dChiIdx);

      // 3. Chấm điểm Tứ Trụ Bát Tự của ngày
      const ttCanObj = getThapThan(dmIdx, dCanIdx);
      const ttChiObj = getThapThan(dmIdx, CAN.indexOf(TANG_CAN[dChi][0].can));
      const isDungCan = dungList.includes(dCanEl);
      const isDungChi = dungList.includes(dChiEl);
      const isHyCan = hyList.includes(dCanEl);
      const isHyChi = hyList.includes(dChiEl);
      const isNoble = nobleChis.includes(dChi);
      const isLoc = dChi === locChi;
      const isMa = dChi === maChi;
      const isLucHop = dChi === hopDayChi;
      const isTamHop = tamHopDayChis.includes(dChi);
      const isTargetTT = pConf.baziTargetGroups.includes(ttCanObj.name) || pConf.baziTargetGroups.includes(ttChiObj.name);

      let bDayScore = 64;
      if (isDungCan) bDayScore += 11;
      else if (isHyCan) bDayScore += 6;
      else if (kyList.includes(dCanEl)) bDayScore -= 5;

      if (isDungChi) bDayScore += 14;
      else if (isHyChi) bDayScore += 7;
      else if (kyList.includes(dChiEl)) bDayScore -= 6;

      if (isTargetTT) bDayScore += 7;
      if (isNoble) bDayScore += 8;
      if (isLoc) bDayScore += 6;
      if (isLucHop) bDayScore += 7;
      else if (isTamHop) bDayScore += 5;
      if (isMa && (purpose === 'travel' || purpose === 'vehicle')) bDayScore += 7;
      if (pConf.favTruc.includes(trucName)) bDayScore += 4;
      if (hdStarObj.isHoangDao) bDayScore += 3;

      if (isNhatPha) bDayScore -= 22;
      if (isTuePha) bDayScore -= 16;
      if (isTamNuong) bDayScore -= 8;
      if (isNguyetKy) bDayScore -= 8;
      if (trucName === 'Phá' || trucName === 'Nguy') bDayScore -= 8;

      bDayScore = Math.max(38, Math.min(98, bDayScore));

      // 4. Chấm điểm Tử Vi Đẩu Số của ngày
      const mNatalChiIdx = (dauQuanChiIdx + (lunarDate.month - 1)) % 12;
      const luuNhatChiIdx = (mNatalChiIdx + (lunarDate.day - 1)) % 12;
      const dayPalace = tuvi.palaces[luuNhatChiIdx];
      const oppDayPalace = tuvi.palaces[(luuNhatChiIdx + 6) % 12];

      const [dayLocStar, dayQuyenStar, dayKhoaStar, dayKyStar] = TuViEngine.TU_HOA_NAM_PHAI[dCan];
      const dayLocPalace = findPalaceByStar(dayLocStar);
      const dayQuyenPalace = findPalaceByStar(dayQuyenStar);
      const dayKhoaPalace = findPalaceByStar(dayKhoaStar);
      const dayKyPalace = findPalaceByStar(dayKyStar);

      let tvDayScore = 65;
      dayPalace.chinhTinh.forEach(s => {
        if (s.brightness === 'M' || s.brightness === 'V') tvDayScore += 6;
        else if (s.brightness === 'Đ') tvDayScore += 3;
        else if (s.brightness === 'H') tvDayScore -= 4;
      });
      tvDayScore += Math.min(10, dayPalace.phuTinhTot.length * 2);
      tvDayScore -= Math.min(8, dayPalace.phuTinhXau.length * 2);
      if (pConf.tuviTargetKeys.includes(dayPalace.key)) tvDayScore += 8;
      if (pConf.tuviTargetKeys.includes(dayLocPalace.key)) tvDayScore += 9;
      if (pConf.tuviTargetKeys.includes(dayQuyenPalace.key) || pConf.tuviTargetKeys.includes(dayKhoaPalace.key)) tvDayScore += 5;
      if (['Thái Tuế', 'Thiếu Dương', 'Thiếu Âm', 'Long Đức', 'Phúc Đức'].includes(dayPalace.vongThaiTue)) tvDayScore += 5;
      if (['Trường Sinh', 'Đế Vượng', 'Lâm Quan', 'Quan Đới'].includes(dayPalace.vongTruongSinh)) tvDayScore += 4;

      const isTvKyClash = dayKyPalace.key === pConf.tuviTargetKeys[0] || dayKyPalace.chiIdx === luuNhatChiIdx;
      if (dayPalace.key === 'tat') tvDayScore -= 12;
      if (dayPalace.vongThaiTue === 'Tuế Phá') tvDayScore -= 12;
      if (isTvKyClash) tvDayScore -= 14;
      if (isTamNuong || isNguyetKy) tvDayScore -= 6;

      tvDayScore = Math.max(40, Math.min(98, tvDayScore));

      // 5. Bảng 12 Canh Giờ Chi Tiết Trong Ngày (Ngũ Thử Độn + Hoàng Đạo Giờ)
      const startHourCan = ((dCanIdx % 5) * 2) % 10;
      const twelveHoursTable = [];
      const baziGoodHours = [];

      for (let hIdx = 0; hIdx < 12; hIdx++) {
        const hCanIdx = (startHourCan + hIdx) % 10;
        const hCan = CAN[hCanIdx];
        const hChi = CHI[hIdx];
        const hCanEl = CAN_ELEMENT[hCanIdx];
        const hChiEl = CHI_ELEMENT[hIdx];
        const hStarObj = getHoangDaoStarForBranch(dChiIdx, hIdx);
        const isHourClashSelf = Math.abs(hIdx - dayChiIdx) === 6;
        const isHourClashDay = Math.abs(hIdx - dChiIdx) === 6;
        const isHourDung = dungList.includes(hCanEl) || dungList.includes(hChiEl);
        const isHourNoble = nobleChis.includes(hChi);
        const isHourLoc = hChi === locChi;
        const isHourHop = hChi === hopDayChi || tamHopDayChis.includes(hChi);

        let hScore = 65;
        const hTags = [];
        if (isHourDung) { hScore += 14; hTags.push(`Đắc Dụng Thần ${dungSingle}`); }
        if (isHourNoble) { hScore += 10; hTags.push('Thiên Ất Quý Nhân'); }
        if (isHourLoc) { hScore += 8; hTags.push('Lộc Thần'); }
        if (isHourHop) { hScore += 8; hTags.push('Hợp Nhật Chi'); }
        if (hStarObj.isHoangDao) { hScore += 6; hTags.push(hStarObj.name.replace(' Hoàng Đạo', '')); }
        if (isHourClashSelf) { hScore -= 20; hTags.push(`Kỵ: Xung Nhật Chi (${dayChi})`); }
        if (isHourClashDay) { hScore -= 15; hTags.push(`Kỵ: Nhật Phá Giờ`); }

        hScore = Math.max(40, Math.min(98, hScore));
        const isDaytime = hIdx >= 3 && hIdx <= 9; // 05h -> 19h

        if (!isHourClashSelf && !isHourClashDay && isDaytime && hScore >= 78) {
          baziGoodHours.push(`Giờ ${hCan} ${hChi} (${HOUR_RANGES[hIdx]} — ${hTags.slice(0, 2).join(', ')})`);
        }

        twelveHoursTable.push({
          hIdx,
          chi: hChi,
          canChi: `${hCan} ${hChi}`,
          timeRange: HOUR_RANGES[hIdx],
          element: `${hCanEl}/${hChiEl}`,
          hoangDaoStar: hStarObj.name,
          isHoangDao: hStarObj.isHoangDao,
          isDungThan: isHourDung,
          isClash: isHourClashSelf || isHourClashDay,
          score: hScore,
          tags: hTags.join(' • ') || 'Bình hòa',
          verdict: (isHourClashSelf || isHourClashDay)
            ? '🔴 Kỵ dùng'
            : hScore >= 84
              ? '🌟 Giờ Hoàng Kim'
              : hScore >= 74
                ? '🟢 Giờ Tốt'
                : '⚪ Bình thường'
        });
      }

      if (baziGoodHours.length === 0) {
        const bestHoursSorted = [...twelveHoursTable].filter(h => !h.isClash && h.hIdx >= 3 && h.hIdx <= 9).sort((a, b) => b.score - a.score);
        bestHoursSorted.slice(0, 2).forEach(bh => {
          baziGoodHours.push(`Giờ ${bh.canChi} (${bh.timeRange} — ${bh.tags})`);
        });
      }

      // Giờ tốt Tử Vi
      const menhP = tuvi.palaces[tuvi.menhChiIdx];
      const taiP = tuvi.palaces.find(p => p.key === 'tai') || menhP;
      const quanP = tuvi.palaces.find(p => p.key === 'quan') || menhP;
      const uniqueTvHours = [...new Set([
        `Giờ ${dayLocPalace.chi} (${HOUR_RANGES[dayLocPalace.chiIdx]} — Ứng cung ${dayLocPalace.name}, đón Lưu Nhật Hóa Lộc ${dayLocStar})`,
        `Giờ ${menhP.chi} (${HOUR_RANGES[menhP.chiIdx]} — Ứng cung Bản Mệnh Tử Vi)`,
        `Giờ ${purpose === 'career' ? quanP.chi : taiP.chi} (${HOUR_RANGES[(purpose === 'career' ? quanP : taiP).chiIdx]} — Ứng cung ${purpose === 'career' ? 'Quan Lộc' : 'Tài Bạch'})`
      ])];

      const thanSatTags = [];
      if (isNoble) thanSatTags.push('Thiên Ất Quý Nhân');
      if (isLoc) thanSatTags.push('Kiến Lộc / Lộc Thần');
      if (isLucHop) thanSatTags.push(`Lục Hợp Nhật Chi (${dChi}–${dayChi})`);
      if (isTamHop) thanSatTags.push(`Tam Hợp Nhật Chi (${dChi}–${dayChi})`);
      if (isMa) thanSatTags.push('Dịch Mã Tinh');
      if (thanSatTags.length === 0) thanSatTags.push('Thiên Đức • Cát Khí Tương Hòa');

      const cautionFlags = [];
      if (isNhatPha) cautionFlags.push(`Nhật Phá (Chi ${dChi} xung thẳng Nhật Chi ${dayChi})`);
      if (isTuePha) cautionFlags.push(`Tuế Phá (Chi ${dChi} xung thẳng Niên Chi ${bazi.pillars.year.chi})`);
      if (isTamNuong) cautionFlags.push(`Ngày Tam Nương (${lunarDate.day} ÂL)`);
      if (isNguyetKy) cautionFlags.push(`Ngày Nguyệt Kỵ (${lunarDate.day} ÂL — "Mùng 5, 14, 23")`);
      if (trucName === 'Phá') cautionFlags.push('Trực Phá (Nguyệt Phá)');
      if (isTvKyClash) cautionFlags.push(`Lưu Nhật Hóa Kỵ (${dayKyStar}) nhập cung ${dayKyPalace.name}`);

      const hyThanDir = HY_THAN_DIR_MAP[dCan] || 'Đông Nam';
      const taiThanDir = TAI_THAN_DIR_MAP[dCan] || 'Chính Nam';

      const avgDayScore = Math.round((bDayScore + tvDayScore) / 2);
      const isSafeFromMajorTaboo = !isNhatPha && !isTuePha && !isTamNuong && !isNguyetKy && trucName !== 'Phá';
      const isGoldenDualDay = isSafeFromMajorTaboo && bDayScore >= 78 && tvDayScore >= 78;

      return {
        jd,
        day: d,
        month: m,
        year: y,
        solarDate: `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`,
        isoDate: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        lunarDay: lunarDate.day,
        lunarMonth: lunarDate.month,
        lunarDate: `${lunarDate.day}/${lunarDate.month} ÂL`,
        canChi: `${dCan} ${dChi}`,
        dCan,
        dChi,
        canEl: dCanEl,
        chiEl: dChiEl,
        napAm: `${dNapAm.name} (${dNapAm.element})`,
        // Điểm số
        score: bDayScore,
        baziScore: bDayScore,
        tuviScore: tvDayScore,
        avgDayScore,
        isGoldenDualDay,
        isSafeFromMajorTaboo,
        // Trạch Nhật Cổ Truyền 12 Trực & Hoàng Đạo
        trucName,
        trucIsGood: trucObj.isGood,
        trucDesc: trucObj.desc,
        hoangDaoStar: hdStarObj.name,
        isHoangDao: hdStarObj.isHoangDao,
        hyThanDir,
        taiThanDir,
        // Kiểm tra Bách Kỵ & Xung Tuổi Phối Ngẫu
        isTamNuong,
        isNguyetKy,
        isTuePha,
        isNhatPha,
        isPartnerClash,
        partnerClashNote: isPartnerClash
          ? `⚠️ Lưu ý: Chi ngày ${dChi} xung nhẹ với tuổi ${partnerYearChi} của ${partnerName} (Người thứ 2)`
          : `✅ Hòa hợp với cả tuổi của bạn (${bazi.pillars.year.chi}) và ${partnerName} (${partnerYearChi})`,
        cautionFlags,
        // Luận giải Bát Tự
        thapThanCan: ttCanObj.name,
        thapThanChi: ttChiObj.name,
        phuUcReason: `Can **${dCan} (${dCanEl})** ${isDungCan ? 'đắc **Dụng Thần**' : isHyCan ? 'đắc **Hỷ Thần**' : 'tương hòa'}, Chi **${dChi} (${dChiEl})** ${isDungChi ? 'đắc **Dụng Thần**' : isHyChi ? 'đắc **Hỷ Thần**' : 'vững rễ'} — bồi đắp trực tiếp cho Nhật Chủ **${dmCan} (${dmEl})**.`,
        thapThanReason: `Thiên Can hiện **${ttCanObj.name}**, Địa Chi tọa **${ttChiObj.name}** — ứng hợp với mục tiêu **${pConf.baziRoleDesc}**.`,
        thanSatReason: `Hội tụ cát thần Bát Tự: **${thanSatTags.join(' • ')}** • Trực **${trucName}** (${hdStarObj.name}).`,
        goodHours: baziGoodHours.slice(0, 3).join(' • '),
        // Luận giải Tử Vi
        luuNhatPalace: `${dayPalace.name} (${dayPalace.chi})`,
        namPhaiReason: `Cung Lưu Nhật (ngày ${lunarDate.day}/${lunarDate.month} ÂL) nhập cung **${dayPalace.name} (${dayPalace.chi})**, tọa thủ **${dayPalace.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') || 'Vô Chính Diệu'}**, hội Cát tinh: **${dayPalace.phuTinhTot.slice(0, 5).map(s => s.name).join(', ') || 'Bình hòa'}**.`,
        bacPhaiReason: `Can ngày **${dCan}** phi **Lưu Nhật Hóa Lộc (${dayLocStar})** nhập cung **${dayLocPalace.name} (${dayLocPalace.chi})**, **Hóa Quyền (${dayQuyenStar})** nhập **${dayQuyenPalace.name}**, **Hóa Khoa (${dayKhoaStar})** nhập **${dayKhoaPalace.name}** (Nhật Kỵ tại ${dayKyPalace.name}).`,
        thienLuongReason: `Cung Lưu Nhật đắc sao **${dayPalace.vongThaiTue}** (Vòng Thái Tuế), sao **${dayPalace.vongLocTon}** (Vòng Bác Sĩ) và đóng trên đất **${dayPalace.vongTruongSinh}** — hội đủ Thiên Thời, Địa Lợi, Nhân Hòa.`,
        trungChauReason: `Trục Lưu Nhật **${dayPalace.name} (${dayPalace.chi}) ↔ ${oppDayPalace.name} (${oppDayPalace.chi})** dẫn động cát khí cho mục tiêu **${pConf.label.split('•')[0].trim()}**.`,
        tuviGoodHours: uniqueTvHours.join(' • '),
        twelveHoursTable
      };
    };

    // ========================================================================
    // PHƯƠNG PHÁP 1: XEM 12 THÁNG TIẾT KHÍ & TRẠCH NHẬT THUẦN TỨ TRỤ BÁT TỰ
    // ========================================================================
    const baziMonths = [];
    for (let m = 0; m < 12; m++) {
      const canIdx = (startMonthCan + m) % 10;
      const chiIdx = (m + 2) % 12; // Tháng Giêng Tiết Lập Xuân luôn khởi Dần
      const can = CAN[canIdx];
      const chi = CHI[chiIdx];
      const canEl = CAN_ELEMENT[canIdx];
      const chiEl = CHI_ELEMENT[chiIdx];
      const ttCan = getThapThan(dmIdx, canIdx);
      const ttChi = getThapThan(dmIdx, CAN.indexOf(TANG_CAN[chi][0].can));
      const tangList = TANG_CAN[chi].map(tc => `${tc.can} (${getThapThan(dmIdx, CAN.indexOf(tc.can)).short})`).join(', ');

      let mScore = Math.round(scoreBaziElement(canEl) * 0.4 + scoreBaziElement(chiEl) * 0.6);
      const relations = [];
      if (chi === hopDayChi) { mScore += 6; relations.push(`Lục Hợp Nhật Chi (${chi}–${dayChi})`); }
      if (tamHopDayChis.includes(chi)) { mScore += 5; relations.push(`Tam Hợp Nhật Chi (${chi}–${dayChi})`); }
      if (Math.abs(chiIdx - dayChiIdx) === 6) { mScore -= 8; relations.push(`Lục Xung Nhật Chi (${chi} xung ${dayChi})`); }
      if (Math.abs(chiIdx - bazi.pillars.month.chiIdx) === 6) { mScore -= 5; relations.push(`Xung Nguyệt Lệnh (${chi} xung ${bazi.pillars.month.chi})`); }
      if (nobleChis.includes(chi)) { mScore += 5; relations.push('Thiên Ất Quý Nhân'); }
      if (chi === locChi) { mScore += 5; relations.push('Kiến Lộc / Lộc Thần'); }
      if (chi === maChi) { mScore += 3; relations.push('Dịch Mã Động'); }
      mScore = Math.max(46, Math.min(97, mScore));

      const isDungMonth = dungList.includes(canEl) || dungList.includes(chiEl) || hyList.includes(canEl) || hyList.includes(chiEl);

      const dungThanText = `Trụ tháng Lưu Nguyệt **${can} ${chi}** có Thiên Can **${can} (${canEl})** là **${ttCan.name}**, Địa Chi **${chi} (${chiEl})** bản khí là **${ttChi.name}** (Tàng can: *${tangList}*). ${isDungMonth
        ? `Tháng này **Đắc Dụng / Hỷ Thần (${dungList.concat(hyList).join(', ')})**, khí lực nguyên cục được bồi đắp mạnh mẽ, rất thuận lợi để triển khai các kế hoạch trọng đại.`
        : `Ngũ hành tháng nghiêng về **${chiEl}**, cần chủ động bổ sung hành **Dụng Thần (${dungList.join(', ')})** qua đối tác, phương hướng và sự điềm tĩnh để giữ thế cân bằng.`}`;

      const dieuHauText = `Khởi từ tiết **${TIET_NAMES[m]}** (${SOLAR_MONTH_APPROX[m]}): ${CLIMATE_DESC[m]}. Với Nhật Chủ **${dmCan} (${dmEl})**, chữ Điều Hầu cốt tủy là **${dieuHauStems.join(', ')}**; ${dieuHauStems.includes(can) || TANG_CAN[chi].some(t => dieuHauStems.includes(t.can))
        ? `tháng **${can} ${chi}** có sẵn khí Điều Hầu xuất hiện, giúp tâm trí sáng suốt, quý nhân xuất hiện đúng lúc.`
        : `trong tháng nên giữ nhịp sinh hoạt điều độ, tránh nóng vội để bảo toàn nguyên khí.`}`;

      const hinhXungText = relations.length > 0
        ? `Địa chi tháng **${chi}** kích hoạt: **${relations.join(' • ')}**. Theo **Manh Phái mệnh lý**, khi Lưu Nguyệt dẫn động vào nguyên cục sẽ tạo ra sự dịch chuyển thực tế về công việc, dòng tiền hoặc nơi ăn chốn ở.`
        : `Địa chi tháng **${chi}** giao hòa êm đềm với Tứ Trụ gốc, không phạm Lục Xung hay Hình Hại kịch liệt — đây là tháng ổn định để tích lũy và củng cố nội lực.`;

      const isCareerMonth = ['Chính Quan', 'Thất Sát', 'Chính Ấn', 'Thiên Ấn'].includes(ttCan.name) || ['Chính Quan', 'Thất Sát', 'Chính Ấn', 'Thiên Ấn'].includes(ttChi.name);
      const isWealthMonth = ['Chính Tài', 'Thiên Tài', 'Thực Thần', 'Thương Quan'].includes(ttCan.name) || ['Chính Tài', 'Thiên Tài', 'Thực Thần', 'Thương Quan'].includes(ttChi.name);

      const careerWealthText = `• **Công Danh & Sự Nghiệp:** Sao **${ttCan.name}** lộ trên Thiên Can kết hợp **${ttChi.name}** dưới Địa Chi ${isCareerMonth
        ? 'chủ về uy quyền, chức vụ, giấy tờ và quý nhân cấp trên nâng đỡ; rất lợi cho thi cử, ký kết hoặc mở rộng quy mô.'
        : 'thúc đẩy sự năng động, sáng tạo, đổi mới quy trình làm việc và tự chủ khai mở hướng đi riêng.'}
• **Tài Lộc & Đầu Tư:** ${isWealthMonth
        ? `Khí **Thực Thương sinh Tài** vượng trong tháng ${can} ${chi}, dòng tiền luân chuyển nhanh, có cơ hội thu lợi nhuận tốt nếu bám sát hành Dụng Thần **${dungSingle}**.`
        : `Tháng này ưu tiên quản trị dòng tiền an toàn, tập trung vào giá trị dài hạn và hạn chế đầu cơ mạo hiểm.`}`;

      const familyHealthText = `${Math.abs(chiIdx - dayChiIdx) === 6
        ? `Do Chi tháng **${chi}** xung động Cung Phu Thê (**${dayChi}**), cần lắng nghe và nhường nhịn người phối ngẫu/đối tác, tránh tranh luận chuyện nhỏ.`
        : chi === hopDayChi || tamHopDayChis.includes(chi)
          ? `Chi tháng **${chi}** tương hợp với Cung Phu Thê (**${dayChi}**), nhân duyên hòa hợp, gia đạo đón tin vui hoặc người độc thân dễ gặp lương duyên.`
          : `Gia đạo trong tháng giữ nhịp bình hòa, êm ấm; chú ý chăm sóc sức khỏe tạng phủ ứng với hành **${kyList[0]}** và **${chiEl}**.`}`;

      baziMonths.push({
        monthOrder: m + 1,
        tietName: TIET_NAMES[m],
        solarRange: SOLAR_MONTH_APPROX[m],
        can,
        chi,
        canEl,
        chiEl,
        ttCan: ttCan.name,
        ttChi: ttChi.name,
        tangList,
        relations,
        score: mScore,
        isWealthMonth,
        isCareerMonth,
        badge: mScore >= 82 ? 'Đại Cát • Đắc Dụng' : mScore >= 70 ? 'Thuận Lợi • Bình Hòa' : 'Thận Trọng • Giữ Vững',
        dungThanText,
        dieuHauText,
        hinhXungText,
        careerWealthText,
        familyHealthText
      });
    }

    // ========================================================================
    // PHƯƠNG PHÁP 2: XEM 12 THÁNG ÂM LỊCH & TRẠCH NHẬT THUẦN TỬ VI ĐẨU SỐ (4 TRƯỜNG PHÁI)
    // ========================================================================
    const LUNAR_MONTH_NAMES = [
      'Tháng Giêng (Tháng 1 ÂL)', 'Tháng Hai (Tháng 2 ÂL)', 'Tháng Ba (Tháng 3 ÂL)', 'Tháng Tư (Tháng 4 ÂL)',
      'Tháng Năm (Tháng 5 ÂL)', 'Tháng Sáu (Tháng 6 ÂL)', 'Tháng Bảy (Tháng 7 ÂL)', 'Tháng Tám (Tháng 8 ÂL)',
      'Tháng Chín (Tháng 9 ÂL)', 'Tháng Mười (Tháng 10 ÂL)', 'Tháng Mười Một (Tháng 11 ÂL)', 'Tháng Chạp (Tháng 12 ÂL)'
    ];

    const tuviMonths = [];
    for (let m = 0; m < 12; m++) {
      const canIdx = (startMonthCan + m) % 10;
      const can = CAN[canIdx];
      const tvMonthChiIdx = (dauQuanChiIdx + m) % 12;
      const tvPalace = tuvi.palaces[tvMonthChiIdx];
      const tvOppPalace = tuvi.palaces[(tvMonthChiIdx + 6) % 12];
      const tvTamHop1 = tuvi.palaces[(tvMonthChiIdx + 4) % 12];
      const tvTamHop2 = tuvi.palaces[(tvMonthChiIdx + 8) % 12];

      const [lnLocStar, lnQuyenStar, lnKhoaStar, lnKyStar] = TuViEngine.TU_HOA_NAM_PHAI[can];
      const pLoc = findPalaceByStar(lnLocStar);
      const pQuyen = findPalaceByStar(lnQuyenStar);
      const pKhoa = findPalaceByStar(lnKhoaStar);
      const pKy = findPalaceByStar(lnKyStar);

      let tvScore = 72;
      tvPalace.chinhTinh.forEach(s => {
        if (s.brightness === 'M' || s.brightness === 'V') tvScore += 7;
        else if (s.brightness === 'Đ') tvScore += 4;
        else if (s.brightness === 'H') tvScore -= 5;
      });
      tvScore += Math.min(12, Math.round(tvPalace.phuTinhTot.length * 2.5));
      tvScore -= Math.min(10, Math.round(tvPalace.phuTinhXau.length * 2));
      if (['menh', 'tai', 'quan', 'dien', 'phuc'].includes(pLoc.key)) tvScore += 5;
      if (['Thái Tuế', 'Thiếu Dương', 'Thiếu Âm', 'Long Đức', 'Phúc Đức'].includes(tvPalace.vongThaiTue)) tvScore += 4;
      if (pKy.chiIdx === tvMonthChiIdx) tvScore -= 6;
      tvScore = Math.max(48, Math.min(97, tvScore));

      const mainStarsStr = tvPalace.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') ||
        `Vô Chính Diệu (Mượn ${tvOppPalace.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') || 'sao đối cung'} xung chiếu)`;
      const goodStarsStr = tvPalace.phuTinhTot.slice(0, 6).map(s => s.name).join(', ') || 'Bình hòa';
      const badStarsStr = tvPalace.phuTinhXau.slice(0, 5).map(s => s.name).join(', ') || 'Ít sát tinh';

      const namPhaiText = `Theo **Đẩu Quân Nguyệt Hạn**, ${LUNAR_MONTH_NAMES[m]} (Mùng 1 → 30 ÂL) nhập vào cung **${tvPalace.name} (${tvPalace.can} ${tvPalace.chi})**, tọa thủ chính tinh **${mainStarsStr}**, hội Cát tinh (**${goodStarsStr}**) và Sát tinh (**${badStarsStr}**). Tam hợp Nguyệt Hạn liên kết với cung **${tvTamHop1.name} (${tvTamHop1.chi})** và cung **${tvTamHop2.name} (${tvTamHop2.chi})**, báo hiệu trọng tâm sự kiện tháng này xoay quanh **${tvPalace.sub.toLowerCase()}**.`;

      const bacPhaiText = `Thiên Can tháng Âm lịch là **${can}** phi xuất 4 luồng năng lượng Lưu Nguyệt Tứ Hóa:
• **Lưu Nguyệt Hóa Lộc (${lnLocStar})** bay vào cung **${pLoc.name} (${pLoc.chi})**: Nguồn sinh tài lộc, may mắn và cơ hội mới trong tháng khởi phát từ ${pLoc.name}.
• **Lưu Nguyệt Hóa Quyền (${lnQuyenStar})** nhập **${pQuyen.name}** (Chủ động nắm quyền quyết định) • **Lưu Nguyệt Hóa Khoa (${lnKhoaStar})** nhập **${pKhoa.name}** (Quý nhân và danh tiếng bảo trợ).
• **Lưu Nguyệt Hóa Kỵ (${lnKyStar})** nhập **${pKy.name} (${pKy.chi})**: Điểm thu liễm hoặc dễ phát sinh áp lực trong tháng nằm ở ${pKy.name}, cần giữ tâm tĩnh tại.`;

      const napAmEl = tuvi.napAmYear.element;
      const palaceEl = tvPalace.chiElement;
      const thienLuongText = `Cung Nguyệt Hạn **${tvPalace.chi}** tọa sao **${tvPalace.vongThaiTue}** (Vòng Thái Tuế), sao **${tvPalace.vongLocTon}** (Vòng Lộc Tồn Bác Sĩ) và đóng trên đất **${tvPalace.vongTruongSinh}** của Cục. Ngũ hành cung Nguyệt Hạn là **${palaceEl}** đối chiếu với Ngũ hành Bản Mệnh **${napAmEl}** (${tuvi.napAmYear.name}) giúp định rõ thế "Đắc Thời - Đắc Địa - Đắc Nhân Hòa" trong tháng.`;

      const oppMainStr = tvOppPalace.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') || 'Vô Chính Diệu';
      const trungChauText = `Kích hoạt trục tinh hệ **${tvPalace.name} (${tvPalace.chi}) ↔ ${tvOppPalace.name} (${tvOppPalace.chi} — ${oppMainStr})**. Theo Trung Châu Phái, bản cung là nội lực, đối cung **${tvOppPalace.name}** là môi trường ngoại cảnh tác động trực tiếp trong tháng; phối hợp nhịp nhàng cả hai cung sẽ chuyển hóa thách thức thành thành tựu.`;

      const domainsText = `• **Công Việc & Quan Lộc:** Tác động mạnh qua cung **${pQuyen.name}** (Nguyệt Quyền) và cung **${tvPalace.name}**; thuận lợi khi phát huy bộ Cát tinh *${goodStarsStr}*.
• **Tài Chính & Điền Sản:** Đón dòng tiền tại cung **${pLoc.name}** (Nguyệt Lộc — sao ${lnLocStar}), kiểm soát hao tán tại cung **${pKy.name}**.
• **Tình Cảm & Nhân Hòa:** Lấy sao **${lnKhoaStar} (Nguyệt Khoa)** tại cung **${pKhoa.name}** và sao **${tvPalace.vongThaiTue}** làm điểm tựa giải trừ hiểu lầm, tăng gắn kết gia đình.`;

      tuviMonths.push({
        monthOrder: m + 1,
        lunarMonthLabel: LUNAR_MONTH_NAMES[m],
        can,
        tvPalaceName: tvPalace.name,
        tvPalaceChi: tvPalace.chi,
        tvPalaceSub: tvPalace.sub,
        tvMainStars: mainStarsStr,
        vongThaiTue: tvPalace.vongThaiTue,
        vongTruongSinh: tvPalace.vongTruongSinh,
        lnLocInfo: `${lnLocStar} → ${pLoc.name}`,
        lnKyInfo: `${lnKyStar} → ${pKy.name}`,
        score: tvScore,
        badge: tvScore >= 82 ? 'Thượng Cát Tinh Hội' : tvScore >= 70 ? 'Cát Thuận Bình Hòa' : 'Cần Giải Trừ Sát Kỵ',
        namPhaiText,
        bacPhaiText,
        thienLuongText,
        trungChauText,
        domainsText
      });
    }

    // ========================================================================
    // CHUYÊN ĐỀ 1: THẺ TỔNG QUAN 30 GIÂY & BẢN ĐỒ SÓNG ĐÔI 12 THÁNG (BÁT TỰ × TỬ VI)
    // ========================================================================
    const dualWave12Months = baziMonths.map((bm, idx) => {
      const tvm = tuviMonths[idx];
      const avgScore = Math.round((bm.score + tvm.score) / 2);
      const isGoldenDualMonth = bm.score >= 76 && tvm.score >= 76;
      const isCautionMonth = bm.score < 64 || tvm.score < 64;
      return {
        monthOrder: bm.monthOrder,
        baziCanChi: `${bm.can} ${bm.chi}`,
        tietName: bm.tietName,
        solarRange: bm.solarRange,
        baziScore: bm.score,
        tuviPalaceName: tvm.tvPalaceName,
        tuviPalaceChi: tvm.tvPalaceChi,
        tuviScore: tvm.score,
        avgScore,
        isGoldenDualMonth,
        isCautionMonth,
        statusLabel: isGoldenDualMonth
          ? '🌟 Tháng Hoàng Kim Song Hợp'
          : avgScore >= 73
            ? '🟢 Tháng Cát Thuận'
            : isCautionMonth
              ? '🛡️ Tháng Thủ Thành'
              : '🔵 Tháng Bình Hòa'
      };
    });

    const sortedByAvg = [...dualWave12Months].sort((a, b) => b.avgScore - a.avgScore);
    const top3GoldenMonths = sortedByAvg.slice(0, 3);
    const cautionMonth = sortedByAvg[sortedByAvg.length - 1];
    const bestWealthMonthObj = [...baziMonths].sort((a, b) => (b.score + (b.isWealthMonth ? 8 : 0)) - (a.score + (a.isWealthMonth ? 8 : 0)))[0];
    const bestCareerMonthObj = [...baziMonths].sort((a, b) => (b.score + (b.isCareerMonth ? 8 : 0)) - (a.score + (a.isCareerMonth ? 8 : 0)))[0];

    const yearlyOverview30s = {
      dualWave12Months,
      top3GoldenMonths,
      bestWealthMonth: `Tháng ${bestWealthMonthObj.monthOrder} — ${bestWealthMonthObj.can} ${bestWealthMonthObj.chi} (${bestWealthMonthObj.solarRange}, ${bestWealthMonthObj.score}đ)`,
      bestCareerMonth: `Tháng ${bestCareerMonthObj.monthOrder} — ${bestCareerMonthObj.can} ${bestCareerMonthObj.chi} (${bestCareerMonthObj.solarRange}, ${bestCareerMonthObj.score}đ)`,
      cautionMonth: `Tháng ${cautionMonth.monthOrder} — ${cautionMonth.baziCanChi} (${cautionMonth.solarRange}, TB ${cautionMonth.avgScore}đ)`
    };

    // ========================================================================
    // CHUYÊN ĐỀ 2, 3, 5, 6, 7, 8: ĐỒNG BỘ TRẠCH NHẬT THEO ĐÚNG THÁNG ĐANG CHỌN +
    // TỜ LỊCH 30 NGÀY + NGÀY ĐẠI KỴ + NGÀY HOÀNG KIM SONG HỢP
    // ========================================================================
    // Tháng đang chọn (1..12): Tháng 1 Tiết Lập Xuân tương ứng tháng 2 Dương lịch, Tháng 12 tương ứng tháng 1 năm sau
    const activeMonthOrder = (Number(opts.selectedMonthOrder) >= 1 && Number(opts.selectedMonthOrder) <= 12)
      ? Number(opts.selectedMonthOrder)
      : 9;

    // Quy đổi activeMonthOrder (1..12 của Tiết Khí / Âm lịch) sang Tháng Dương Lịch hiển thị trên Tờ Lịch 30 Ngày
    // Để người dùng dễ tra cứu nhất: cho phép chọn trực tiếp Tháng Dương Lịch `solarMonthForGrid` (1..12), mặc định đồng bộ với activeMonthOrder
    const solarMonthForGrid = (Number(opts.solarMonthForGrid) >= 1 && Number(opts.solarMonthForGrid) <= 12)
      ? Number(opts.solarMonthForGrid)
      : ((activeMonthOrder % 12) + 1); // VD: Tháng 1 Tiết Lập Xuân -> Tháng 2 DL; Tháng 9 -> Tháng 10 DL

    const daysInSolarMonth = new Date(targetYear, solarMonthForGrid, 0).getDate();
    const firstDayJD = jdFromDate(1, solarMonthForGrid, targetYear);
    // Thứ trong tuần của ngày mùng 1 (0 = Thứ Hai, ..., 6 = Chủ Nhật)
    const firstDayOfWeekMon0 = (new Date(targetYear, solarMonthForGrid - 1, 1).getDay() + 6) % 7;

    const activeMonthChiIdx = (activeMonthOrder + 1) % 12;
    const monthAllEvaluatedDays = [];
    for (let d = 1; d <= daysInSolarMonth; d++) {
      const jd = firstDayJD + (d - 1);
      monthAllEvaluatedDays.push(evaluateSingleDayFull(jd, activeMonthChiIdx));
    }

    // Nếu trong 30 ngày của tháng Dương lịch hiện tại có ít hơn 6 ngày đại cát, quét mở rộng thêm 15 ngày kế tiếp để danh sách gợi ý luôn phong phú
    const extendedEvaluatedDays = [...monthAllEvaluatedDays];
    for (let extra = 1; extra <= 20; extra++) {
      extendedEvaluatedDays.push(evaluateSingleDayFull(firstDayJD + daysInSolarMonth - 1 + extra, activeMonthChiIdx));
    }

    // Lọc Cát Nhật Thuần Bát Tự (Phương pháp 1) đúng trong tháng đang chọn
    const baziAuspiciousDays = extendedEvaluatedDays
      .filter(d => !d.isNhatPha && !d.isTuePha && d.trucName !== 'Phá' && d.baziScore >= 76)
      .sort((a, b) => b.baziScore - a.baziScore)
      .slice(0, 8);

    // Lọc Cát Nhật Thuần Tử Vi (Phương pháp 2) đúng trong tháng đang chọn
    const tuviAuspiciousDays = extendedEvaluatedDays
      .filter(d => !d.isNhatPha && !d.isTuePha && d.tuviScore >= 76)
      .sort((a, b) => b.tuviScore - a.tuviScore)
      .slice(0, 8);

    // Chuyên đề 8: Ngày Hoàng Kim Song Hợp (Vừa Đại Cát Bát Tự Vừa Đại Cát Tử Vi & Không Phạm Bách Kỵ)
    const goldenDualDays = extendedEvaluatedDays
      .filter(d => d.isSafeFromMajorTaboo && d.baziScore >= 75 && d.tuviScore >= 75)
      .sort((a, b) => b.avgDayScore - a.avgDayScore)
      .slice(0, 6);

    // Chuyên đề 7: Danh Sách Ngày Đại Kỵ Cá Nhân Trong Tháng (Personal Blackout Days)
    const personalBlackoutDays = monthAllEvaluatedDays
      .filter(d => d.isNhatPha || d.isTuePha || d.cautionFlags.length >= 2 || d.avgDayScore <= 58)
      .sort((a, b) => a.avgDayScore - b.avgDayScore)
      .slice(0, 6);

    // Chuyên đề 3: Tờ Lịch Vạn Niên Cá Nhân Hóa Nguyên Tháng (30/31 Ngày)
    const monthlyCalendarGrid = {
      solarMonth: solarMonthForGrid,
      solarYear: targetYear,
      daysInMonth: daysInSolarMonth,
      leadingEmptyCells: firstDayOfWeekMon0,
      days: monthAllEvaluatedDays
    };

    // ========================================================================
    // CHUYÊN ĐỀ 4: CÔNG CỤ THẨM ĐỊNH NHANH 1 NGÀY GIỜ CỤ THỂ (CUSTOM DATE & HOUR INSPECTOR)
    // ========================================================================
    let inspectY = targetYear, inspectM = solarMonthForGrid, inspectD = 15;
    if (opts.inspectDateStr && /^\d{4}-\d{2}-\d{2}$/.test(opts.inspectDateStr)) {
      const parts = opts.inspectDateStr.split('-').map(Number);
      inspectY = parts[0];
      inspectM = parts[1];
      inspectD = parts[2];
    } else if (goldenDualDays[0]) {
      inspectY = goldenDualDays[0].year;
      inspectM = goldenDualDays[0].month;
      inspectD = goldenDualDays[0].day;
    }

    const inspectHourNum = opts.inspectHour !== undefined ? Number(opts.inspectHour) : 9;
    const inspectHourChiIdx = LunarEngine.getHourChiIndex(inspectHourNum);
    const inspectJD = jdFromDate(inspectD, inspectM, inspectY);
    const inspectedDayObj = evaluateSingleDayFull(inspectJD, ((inspectM === 1 ? 12 : inspectM - 1) + 1) % 12);
    const inspectedHourObj = inspectedDayObj.twelveHoursTable[inspectHourChiIdx] || inspectedDayObj.twelveHoursTable[5];

    const bestRescueHours = [...inspectedDayObj.twelveHoursTable]
      .filter(h => !h.isClash && h.hIdx >= 3 && h.hIdx <= 9)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const customDateInspector = {
      inputDateStr: `${inspectY}-${String(inspectM).padStart(2, '0')}-${String(inspectD).padStart(2, '0')}`,
      inputHour: inspectHourNum,
      dayDetail: inspectedDayObj,
      hourDetail: inspectedHourObj,
      overallScore: Math.round(inspectedDayObj.avgDayScore * 0.7 + inspectedHourObj.score * 0.3),
      remedyIfForced: `💡 **Pháp Hóa Giải Khi Bắt Buộc Phải Tiến Hành Vào Ngày Này:**
1) **Dùng "Giờ Cứu Giải Đắc Dụng Thần":** Hãy chọn khung giờ đẹp nhất trong ngày là **${bestRescueHours.map(h => `Giờ ${h.canChi} (${h.timeRange})`).join(' hoặc ')}** để lấy cát khí của Giờ chế hóa hung khí của Ngày.
2) **Đón Phương Vị Cát Thần:** Xuất hành hoặc xoay mặt bàn ký kết về hướng **${inspectedDayObj.taiThanDir} (Đón Tài Thần)** hoặc **${inspectedDayObj.hyThanDir} (Đón Hỷ Thần)**.
3) **Trang Phục & Vật Phẩm Hộ Thân:** Mặc trang phục mang gam màu **Dụng Thần ${dungSingle}** (${KnowledgeBase.REMEDY_BY_ELEMENT[dungSingle]?.colors || 'hợp mệnh'}) để bảo vệ trường năng lượng cá nhân.`
    };

    return {
      targetYear,
      purpose,
      purposeLabel: pConf.label,
      activeMonthOrder,
      solarMonthForGrid,
      dauQuanChi: CHI[dauQuanChiIdx],
      dauQuanPalaceName: tuvi.palaces[dauQuanChiIdx].name,
      // 8 Chuyên đề nâng cấp mới:
      yearlyOverview30s,
      monthlyCalendarGrid,
      customDateInspector,
      goldenDualDays,
      personalBlackoutDays,
      baziMethod: {
        months: baziMonths,
        auspiciousDays: baziAuspiciousDays
      },
      tuviMethod: {
        months: tuviMonths,
        auspiciousDays: tuviAuspiciousDays
      }
    };
  }

  // ==========================================================================
  // MODULE 3: ĐẶT TÊN THEO DỤNG THẦN BÁT TỰ & DANH TÍNH HỌC NGŨ CÁCH
  // ==========================================================================
  const NAME_SUGGESTIONS_BY_ELEMENT = {
    'Mộc': {
      male: [
        { name: 'Khôi Nguyên', hanViet: 'Khôi (Đứng đầu - Mộc) + Nguyên (Khởi nguồn - Mộc)', desc: 'Thông tuệ, đỗ đạt đầu bảng, giữ vững khí chất chính trực như tùng bách.' },
        { name: 'Bách Tùng', hanViet: 'Bách (Cây bách - Mộc) + Tùng (Cây tùng - Mộc)', desc: 'Vững vàng trước sóng gió, trường thọ, bản lĩnh quân tử.' },
        { name: 'Gia Phúc', hanViet: 'Gia (Gia đình/Tốt đẹp - Mộc) + Phúc (Phúc trạch)', desc: 'Mang lại sinh khí ấm áp và phúc đức dày sâu cho gia tộc.' },
        { name: 'Đông Quân', hanViet: 'Đông (Phương Đông - Mộc) + Quân (Vua/Người quân tử - Mộc)', desc: 'Mặt trời mùa xuân phương Đông, tài đức vẹn toàn.' }
      ],
      female: [
        { name: 'Thảo Lâm', hanViet: 'Thảo (Cỏ thơm - Mộc) + Lâm (Rừng ngọc - Mộc)', desc: 'Dịu dàng, thanh khiết, tràn đầy sức sống mùa xuân.' },
        { name: 'Phương Trà', hanViet: 'Phương (Hương thơm - Mộc) + Trà (Hoa trà - Mộc)', desc: 'Cốt cách thanh cao, tinh tế, được mọi người quý mến.' },
        { name: 'Thanh Trúc', hanViet: 'Thanh (Xanh trong) + Trúc (Cây trúc quân tử - Mộc)', desc: 'Ngay thẳng, thanh nhã, trí tuệ sáng suốt.' },
        { name: 'nhã Lan', hanViet: 'Nhã (Thanh nhã - Mộc) + Lan (Hoa phong lan - Mộc)', desc: 'Cao quý, duyên dáng, vượng nhân duyên và học vấn.' }
      ],
      brand: ['Thanh Lâm Group', 'Đông Phương Mới', 'Bách Mộc Việt', 'Nguyên Khôi Tech', 'Lâm Phát']
    },
    'Hỏa': {
      male: [
        { name: 'Minh Quang', hanViet: 'Minh (Sáng suốt - Hỏa) + Quang (Hào quang - Hỏa)', desc: 'Trí tuệ rực rỡ, tiền đồ xán lạn, quang minh chính đại.' },
        { name: 'Nhật Nam', hanViet: 'Nhật (Mặt trời - Hỏa) + Nam (Phương Nam - Hỏa)', desc: 'Dương hỏa phương Nam cực vượng, chủ về danh tiếng và quyền uy.' },
        { name: 'Đăng Khoa', hanViet: 'Đăng (Ngọn đèn sáng - Hỏa) + Khoa (Khoa bảng)', desc: 'Thông minh xuất chúng, công thành danh toại.' },
        { name: 'Thái Dương', hanViet: 'Thái (Rộng lớn) + Dương (Mặt trời - Hỏa)', desc: 'Sưởi ấm vạn vật, khí chất lãnh đạo bẩm sinh.' }
      ],
      female: [
        { name: 'Ánh Dương', hanViet: 'Ánh (Tia sáng - Hỏa) + Dương (Mặt trời - Hỏa)', desc: 'Rạng rỡ, ấm áp, luôn lan tỏa năng lượng tích cực.' },
        { name: 'Đan Tâm', hanViet: 'Đan (Màu đỏ son - Hỏa) + Tâm (Trái tim chân thành - Hỏa)', desc: 'Tấm lòng son sắt, nhân hậu và nhiệt huyết.' },
        { name: 'Minh Khuê', hanViet: 'Minh (Sáng - Hỏa) + Khuê (Sao Khuê chủ văn chương)', desc: 'Vừa thông tuệ học thức vừa tỏa sáng kiêu sa.' },
        { name: 'Hồng Ánh', hanViet: 'Hồng (Sắc đỏ - Hỏa) + Ánh (Quang huy - Hỏa)', desc: 'May mắn, cát tường, nhân duyên rực rỡ.' }
      ],
      brand: ['Thái Dương Corp', 'Minh Quang Media', 'Nam Nhật Group', 'Hồng Đăng Tech', 'Tâm Đan']
    },
    'Thổ': {
      male: [
        { name: 'Hoàng Sơn', hanViet: 'Hoàng (Vàng kim/Vua - Thổ) + Sơn (Núi lớn - Thổ)', desc: 'Vững chãi như núi Thái Sơn, uy tín và hậu thuẫn vững chắc.' },
        { name: 'Bảo Thành', hanViet: 'Bảo (Châu báu) + Thành (Tường thành - Thổ)', desc: 'Xây dựng cơ nghiệp kiên cố, giữ trọn chữ Tín.' },
        { name: 'Trọng Nghĩa', hanViet: 'Trọng (Điềm đạm - Thổ) + Nghĩa (Nhân nghĩa)', desc: 'Chín chắn, bao dung, được quý nhân và cộng sự tín nhiệm.' },
        { name: 'Kiệt An / Vĩnh An', hanViet: 'Vĩnh (Trường cửu - Thổ) + An (Bình an - Thổ)', desc: 'Phúc lộc bền vững, điền sản dồi dào.' }
      ],
      female: [
        { name: 'Bảo Châu', hanViet: 'Bảo (Quý giá - Thổ) + Châu (Ngọc quý)', desc: 'Viên ngọc quý được đất mẹ nuôi dưỡng, phú quý an nhàn.' },
        { name: 'Hoàng Yến', hanViet: 'Hoàng (Sắc vàng - Thổ) + Yến (Chim yến báo tin vui)', desc: 'Cao quý, ấm êm, gia đạo hưng vượng.' },
        { name: 'Thảo Nguyên', hanViet: 'Thảo (Cỏ xanh) + Nguyên (Đồng bằng rộng lớn - Thổ)', desc: 'Tâm hồn khoáng đạt, bao dung và bình yên.' },
        { name: 'An Nhiên', hanViet: 'An (Bình yên - Thổ) + Nhiên (Tự tại)', desc: 'Cuộc đời vững chãi, an vui tự tại.' }
      ],
      brand: ['Thái Sơn Holdings', 'Hoàng Thành Land', 'An Điền Group', 'Trọng Tín Corp', 'Bảo Nguyên']
    },
    'Kim': {
      male: [
        { name: 'Minh Quân', hanViet: 'Minh (Sáng) + Quân (Bậc quân vương - Kim)', desc: 'Quyết đoán, kỷ luật, có tài thống lĩnh và quản trị.' },
        { name: 'Hoàng Kim', hanViet: 'Hoàng (Rực rỡ) + Kim (Vàng ròng - Kim)', desc: 'Chân kim bất phạ hỏa luyện, giàu sang và kiên định.' },
        { name: 'Tuấn Kiệt', hanViet: 'Tuấn (Tài năng) + Kiệt (Hào kiệt - Kim)', desc: 'Sắc bén, trọng nghĩa khí, làm nên nghiệp lớn.' },
        { name: 'Bảo Khánh', hanViet: 'Bảo (Quý báu) + Khánh (Chuông ngọc - Kim)', desc: 'Tiếng thơm vang xa, danh giá cát tường.' }
      ],
      female: [
        { name: 'Ngọc Khuê', hanViet: 'Ngọc (Đá quý - Kim) + Khuê (Ngọc khuê thanh cao)', desc: 'Tinh khiết, sang trọng, trí tuệ sắc sảo.' },
        { name: 'Kim Ngân', hanViet: 'Kim (Vàng - Kim) + Ngân (Bạc - Kim)', desc: 'Tài lộc dồi dào, cuộc sống sung túc phú quý.' },
        { name: 'Bích Ngọc', hanViet: 'Bích (Ngọc bích) + Ngọc (Châu ngọc - Kim)', desc: 'Trong sáng, quý phái, giữ vẹn phẩm chất cao đẹp.' },
        { name: 'Khánh Ngân', hanViet: 'Khánh (Tiếng chuông vui - Kim) + Ngân (Phú túc - Kim)', desc: 'Vui vẻ, may mắn, vượng tài lộc.' }
      ],
      brand: ['Hoàng Kim Finance', 'Bạch Kim Group', 'Tân Phát Invest', 'Kim Khánh Corp', 'Minh Quân']
    },
    'Thủy': {
      male: [
        { name: 'Hải Đăng', hanViet: 'Hải (Biển lớn - Thủy) + Đăng (Ngọn hải đăng)', desc: 'Tầm nhìn rộng lớn như đại dương, dẫn đường chỉ lối.' },
        { name: 'Trường Giang', hanViet: 'Trường (Dài lâu) + Giang (Sông lớn - Thủy)', desc: 'Dòng chảy tài lộc và trí tuệ cuồn cuộn không ngừng.' },
        { name: 'Minh Triết', hanViet: 'Minh (Sáng) + Triết (Trí tuệ uyên thâm - Thủy)', desc: 'Sâu sắc, linh hoạt, thông hiểu quy luật thời cuộc.' },
        { name: 'Phúc Hải', hanViet: 'Phúc (Phúc đức - Thủy) + Hải (Biển cả - Thủy)', desc: 'Phúc như Đông Hải, bao dung và giàu có.' }
      ],
      female: [
        { name: 'Thanh Hà', hanViet: 'Thanh (Trong trẻo - Thủy) + Hà (Dòng sông - Thủy)', desc: 'Dịu dàng, thông minh, cuộc đời êm đềm trôi chảy.' },
        { name: 'Hải Vân', hanViet: 'Hải (Biển - Thủy) + Vân (Mây lành - Thủy)', desc: 'Tự do, thanh thoát, giàu trí tưởng tượng và tài hoa.' },
        { name: 'Tuyết Nhi', hanViet: 'Tuyết (Bông tuyết trắng - Thủy) + Nhi (Đáng yêu)', desc: 'Thuần khiết, tinh anh, được quý nhân che chở.' },
        { name: 'Khánh Thủy', hanViet: 'Khánh (Tin mừng) + Thủy (Nước cam lộ - Thủy)', desc: 'Mát lành, mang lại tài lộc và sự hòa thuận.' }
      ],
      brand: ['Đông Hải Logistics', 'Trường Giang Global', 'Thiên Hà Group', 'Hải Vân Trade', 'Minh Thủy']
    }
  };

  function analyzeNameAndSuggestions(bazi) {
    const dung1 = bazi.schools.phuUc.dungThan[0];
    const dung2 = bazi.schools.phuUc.dungThan[1] || bazi.schools.phuUc.hyThan[0] || dung1;
    const dieuHauStems = bazi.schools.dieuHau.primaryStems;
    const dieuHauEl = CAN_ELEMENT[CAN.indexOf(dieuHauStems[0])];

    // Phân tích tên hiện tại của đương số
    const fullName = bazi.input.name || 'Nguyễn Minh Quân';
    const words = fullName.trim().split(/\s+/);
    const charCount = fullName.replace(/\s+/g, '').length;
    const linhSo81 = ((charCount * 3) % 81) || 81;

    return {
      currentName: fullName,
      wordCount: words.length,
      linhSo81,
      dung1,
      dung2,
      dieuHauEl,
      primarySuggestions: NAME_SUGGESTIONS_BY_ELEMENT[dung1],
      secondarySuggestions: NAME_SUGGESTIONS_BY_ELEMENT[dung2],
      namingPrinciple: `Bản mệnh Nhật Chủ **${bazi.pillars.day.can} (${bazi.pillars.day.canElement})** có **Dụng Thần Đệ Nhất là hành ${dung1}**, **Hỷ Thần là hành ${dung2}**, và **Điều Hầu Dụng Thần là hành ${dieuHauEl} (${dieuHauStems[0]})**. Khi đặt tên cho con cái, nghệ danh cá nhân hoặc tên Công ty / Thương hiệu, ưu tiên chọn các chữ có bộ thủ hoặc ý nghĩa thuộc hành **${dung1}** (kết hợp tên đệm hành **${dung2}** tương sinh) để tạo thành vòng tuần hoàn Ngũ Hành trợ mệnh suốt đời.`
    };
  }

  // ==========================================================================
  // MODULE 4: LA BÀN PHONG THỦY BÁT TRẠCH & CỬU CUNG HUYỀN KHÔNG BẢN MỆNH
  // ==========================================================================
  const BAT_TRACH_DATA = {
    1: {
      kuaName: 'Khảm Thủy', group: 'Đông Tứ Mệnh', element: 'Thủy',
      goodDirs: [
        { type: 'Sinh Khí (Đại Cát • Vượng Tài Quan)', dir: 'Đông Nam (Tốn)', desc: 'Tốt nhất cho hướng cửa chính, hướng bàn làm việc để thu hút tài lộc và thăng tiến.' },
        { type: 'Thiên Y (Thượng Cát • Sức Khỏe & Quý Nhân)', dir: 'Chính Đông (Chấn)', desc: 'Rất tốt cho hướng đầu giường ngủ và bếp nấu, giúp cơ thể khỏe mạnh, gặp thầy gặp thuốc.' },
        { type: 'Diên Niên (Phúc Đức • Hòa Thuận Gia Đạo)', dir: 'Chính Nam (Ly)', desc: 'Tốt cho phòng khách và gắn kết tình cảm vợ chồng, đối tác lâu bền.' },
        { type: 'Phục Vị (Bình An • Tĩnh Tâm Học Vấn)', dir: 'Chính Bắc (Khảm)', desc: 'Hợp đặt phòng đọc sách, bàn thờ hoặc góc thiền định.' }
      ],
      badDirs: ['Tây Nam (Tuyệt Mệnh)', 'Đông Bắc (Ngũ Quỷ)', 'Tây Bắc (Lục Sát)', 'Chính Tây (Họa Hại)']
    },
    2: {
      kuaName: 'Khôn Thổ', group: 'Tây Tứ Mệnh', element: 'Thổ',
      goodDirs: [
        { type: 'Sinh Khí (Đại Cát • Vượng Tài Quan)', dir: 'Đông Bắc (Cấn)', desc: 'Tốt nhất cho hướng cửa chính, hướng bàn làm việc.' },
        { type: 'Thiên Y (Thượng Cát • Sức Khỏe & Quý Nhân)', dir: 'Chính Tây (Đoài)', desc: 'Tốt cho hướng đầu giường ngủ và phòng ăn.' },
        { type: 'Diên Niên (Phúc Đức • Hòa Thuận Gia Đạo)', dir: 'Tây Bắc (Càn)', desc: 'Vượng nhân duyên vợ chồng và uy tín lãnh đạo.' },
        { type: 'Phục Vị (Bình An • Tĩnh Tâm)', dir: 'Tây Nam (Khôn)', desc: 'Củng cố nội lực và tích lũy điền sản.' }
      ],
      badDirs: ['Chính Bắc (Tuyệt Mệnh)', 'Đông Nam (Ngũ Quỷ)', 'Chính Nam (Lục Sát)', 'Chính Đông (Họa Hại)']
    },
    3: {
      kuaName: 'Chấn Mộc', group: 'Đông Tứ Mệnh', element: 'Mộc',
      goodDirs: [
        { type: 'Sinh Khí (Đại Cát • Vượng Tài Quan)', dir: 'Chính Nam (Ly)', desc: 'Kích hoạt danh tiếng, quyền chức và dòng tiền lớn.' },
        { type: 'Thiên Y (Thượng Cát • Sức Khỏe & Quý Nhân)', dir: 'Chính Bắc (Khảm)', desc: 'Tốt cho giấc ngủ, phục hồi năng lượng và quý nhân phù trợ.' },
        { type: 'Diên Niên (Phúc Đức • Hòa Thuận Gia Đạo)', dir: 'Đông Nam (Tốn)', desc: 'Gia đạo ấm êm, nhân sự đồng lòng.' },
        { type: 'Phục Vị (Bình An • Tĩnh Tâm)', dir: 'Chính Đông (Chấn)', desc: 'Vững vàng ý chí và phát triển học thuật.' }
      ],
      badDirs: ['Chính Tây (Tuyệt Mệnh)', 'Tây Bắc (Ngũ Quỷ)', 'Đông Bắc (Lục Sát)', 'Tây Nam (Họa Hại)']
    },
    4: {
      kuaName: 'Tốn Mộc', group: 'Đông Tứ Mệnh', element: 'Mộc',
      goodDirs: [
        { type: 'Sinh Khí (Đại Cát • Vượng Tài Quan)', dir: 'Chính Bắc (Khảm)', desc: 'Hướng đại lợi về tài lộc, thương mại và thăng tiến.' },
        { type: 'Thiên Y (Thượng Cát • Sức Khỏe & Quý Nhân)', dir: 'Chính Nam (Ly)', desc: 'Tốt cho sức khỏe và danh vọng.' },
        { type: 'Diên Niên (Phúc Đức • Hòa Thuận Gia Đạo)', dir: 'Chính Đông (Chấn)', desc: 'Gắn kết gia đình, mở rộng quan hệ đối tác.' },
        { type: 'Phục Vị (Bình An • Tĩnh Tâm)', dir: 'Đông Nam (Tốn)', desc: 'Tốt cho văn xương, học hành và nghiên cứu.' }
      ],
      badDirs: ['Đông Bắc (Tuyệt Mệnh)', 'Tây Nam (Ngũ Quỷ)', 'Chính Tây (Lục Sát)', 'Tây Bắc (Họa Hại)']
    },
    6: {
      kuaName: 'Càn Kim', group: 'Tây Tứ Mệnh', element: 'Kim',
      goodDirs: [
        { type: 'Sinh Khí (Đại Cát • Vượng Tài Quan)', dir: 'Chính Tây (Đoài)', desc: 'Thu hút tài lộc, quyền bính và thành tựu lãnh đạo.' },
        { type: 'Thiên Y (Thượng Cát • Sức Khỏe & Quý Nhân)', dir: 'Đông Bắc (Cấn)', desc: 'Vượng sức khỏe, điền sản và quý nhân trợ giúp.' },
        { type: 'Diên Niên (Phúc Đức • Hòa Thuận Gia Đạo)', dir: 'Tây Nam (Khôn)', desc: 'Vợ chồng hòa hợp, hậu phương vững chắc.' },
        { type: 'Phục Vị (Bình An • Tĩnh Tâm)', dir: 'Tây Bắc (Càn)', desc: 'Giữ vững uy quyền và sự minh mẫn.' }
      ],
      badDirs: ['Chính Nam (Tuyệt Mệnh)', 'Chính Đông (Ngũ Quỷ)', 'Chính Bắc (Lục Sát)', 'Đông Nam (Họa Hại)']
    },
    7: {
      kuaName: 'Đoài Kim', group: 'Tây Tứ Mệnh', element: 'Kim',
      goodDirs: [
        { type: 'Sinh Khí (Đại Cát • Vượng Tài Quan)', dir: 'Tây Bắc (Càn)', desc: 'Vượng công danh, quý nhân cấp cao và đại tài.' },
        { type: 'Thiên Y (Thượng Cát • Sức Khỏe & Quý Nhân)', dir: 'Tây Nam (Khôn)', desc: 'Bồi bổ sức khỏe, tích lũy nhà đất.' },
        { type: 'Diên Niên (Phúc Đức • Hòa Thuận Gia Đạo)', dir: 'Đông Bắc (Cấn)', desc: 'Gia đạo bền vững, con cái hiếu thuận.' },
        { type: 'Phục Vị (Bình An • Tĩnh Tâm)', dir: 'Chính Tây (Đoài)', desc: 'Tĩnh tâm, sáng suốt trong các quyết định tài chính.' }
      ],
      badDirs: ['Chính Đông (Tuyệt Mệnh)', 'Chính Nam (Ngũ Quỷ)', 'Đông Nam (Lục Sát)', 'Chính Bắc (Họa Hại)']
    },
    8: {
      kuaName: 'Cấn Thổ', group: 'Tây Tứ Mệnh', element: 'Thổ',
      goodDirs: [
        { type: 'Sinh Khí (Đại Cát • Vượng Tài Quan)', dir: 'Tây Nam (Khôn)', desc: 'Đại vượng về bất động sản, tài chính và quản trị.' },
        { type: 'Thiên Y (Thượng Cát • Sức Khỏe & Quý Nhân)', dir: 'Tây Bắc (Càn)', desc: 'Được quý nhân trưởng thượng nâng đỡ, sức khỏe dồi dào.' },
        { type: 'Diên Niên (Phúc Đức • Hòa Thuận Gia Đạo)', dir: 'Chính Tây (Đoài)', desc: 'Tình cảm gia đình gắn bó, nhân duyên tốt đẹp.' },
        { type: 'Phục Vị (Bình An • Tĩnh Tâm)', dir: 'Đông Bắc (Cấn)', desc: 'Vững vàng nền tảng nội lực.' }
      ],
      badDirs: ['Đông Nam (Tuyệt Mệnh)', 'Chính Bắc (Ngũ Quỷ)', 'Chính Đông (Lục Sát)', 'Chính Nam (Họa Hại)']
    },
    9: {
      kuaName: 'Ly Hỏa', group: 'Đông Tứ Mệnh', element: 'Hỏa',
      goodDirs: [
        { type: 'Sinh Khí (Đại Cát • Vượng Tài Quan)', dir: 'Chính Đông (Chấn)', desc: 'Thăng tiến nhanh chóng, danh tiếng vang xa, tài lộc dồi dào.' },
        { type: 'Thiên Y (Thượng Cát • Sức Khỏe & Quý Nhân)', dir: 'Đông Nam (Tốn)', desc: 'Vượng văn xương, sức khỏe và quý nhân phù trợ.' },
        { type: 'Diên Niên (Phúc Đức • Hòa Thuận Gia Đạo)', dir: 'Chính Bắc (Khảm)', desc: 'Thủy Hỏa ký tế, gia đạo hài hòa bền vững.' },
        { type: 'Phục Vị (Bình An • Tĩnh Tâm)', dir: 'Chính Nam (Ly)', desc: 'Giữ vững nhiệt huyết và trí tuệ sáng suốt.' }
      ],
      badDirs: ['Tây Bắc (Tuyệt Mệnh)', 'Chính Tây (Ngũ Quỷ)', 'Tây Nam (Lục Sát)', 'Đông Bắc (Họa Hại)']
    }
  };

  const FLYING_STAR_META = {
    1: { name: '1 Nhất Bạch Thủy', el: 'Thủy', type: 'Đại Cát • Đào Hoa, Quý Nhân & Trí Tuệ', isGood: true, advice: 'Kích hoạt nhân duyên, ngoại giao và học thuật; giữ thông thoáng hoặc đặt bình nước/thạch anh trắng.' },
    2: { name: '2 Nhị Hắc Thổ', el: 'Thổ', type: 'Hung Tinh • Bệnh Phù Tinh (Sức Khỏe)', isGood: false, advice: 'Chủ về ốm vặt, tiêu hóa; tránh ngồi lâu hoặc đặt giường ngủ; treo Hồ Lô Đồng (Kim tiết Thổ) để hóa giải.' },
    3: { name: '3 Tam Bích Mộc', el: 'Mộc', type: 'Hung Tinh • Lộc Tồn Chủ Tranh Biện', isGood: false, advice: 'Dễ gây nóng nảy, cãi vã, thị phi; trải thảm màu đỏ/cam hoặc bật đèn ấm (Hỏa tiết Mộc) để giữ hòa khí.' },
    4: { name: '4 Tứ Lục Mộc', el: 'Mộc', type: 'Cát Tinh • Văn Xương Khoa Bảng & Sáng Tạo', isGood: true, advice: 'Tuyệt vời để đặt bàn học, tủ sách, bàn làm việc sáng tạo hoặc tháp Văn Xương 4 cành trúc phú quý.' },
    5: { name: '5 Ngũ Hoàng Thổ', el: 'Thổ', type: 'Đại Hung • Ngũ Hoàng Đại Sát (Cần Tĩnh Lặng)', isGood: false, advice: 'Tuyệt đối tránh khoan đục, động thổ ồn ào tại góc này; treo chuông gió kim loại 6 ống hoặc đặt vật phẩm Đồng.' },
    6: { name: '6 Lục Bạch Kim', el: 'Kim', type: 'Cát Tinh • Vũ Khúc Quyền Quý & Thiên Tài', isGood: true, advice: 'Lợi cho người làm lãnh đạo, tài chính, kỹ thuật; giữ gọn gàng sáng sủa để đón quý nhân quyền chức.' },
    7: { name: '7 Thất Xích Kim', el: 'Kim', type: 'Thối Vận • Phá Quân Cẩn Trọng Hao Tài & Khẩu Thiệt', isGood: false, advice: 'Tránh để dao kéo hay vật kim loại sắc nhọn; dùng bình thủy tinh nước tĩnh (Thủy tiết Kim) để an định.' },
    8: { name: '8 Bát Bạch Thổ', el: 'Thổ', type: 'Đại Cát • Tả Phù Chính Tài & Điền Sản', isGood: true, advice: 'Cung Tài Lộc bền vững: rất hợp đặt két sắt, tụ bảo bồn, đèn sáng hoặc bàn làm việc.' },
    9: { name: '9 Cửu Tử Hỏa', el: 'Hỏa', type: 'Đại Cát • Đương Vận Vương Tinh (Vận 9) & Hỷ Khánh', isGood: true, advice: 'Sao đương vượng mạnh nhất Vận 9 (2024–2043): kích hoạt tài lộc lớn, danh tiếng, cưới hỏi, sinh con; nên đặt cây xanh hoặc đèn sáng.' }
  };

  function calculateFengShuiCompass(bazi, tuvi, targetYear = 2026) {
    const birthYear = tuvi.lunar.year;
    const isMale = bazi.input.gender === 'male';

    // Tính số Quái Mệnh (Kua Number) theo năm Âm lịch
    let sumDigits = birthYear % 100;
    while (sumDigits >= 10) {
      sumDigits = Math.floor(sumDigits / 10) + (sumDigits % 10);
    }
    let kua;
    if (birthYear < 2000) {
      kua = isMale ? (10 - sumDigits) : (sumDigits + 5);
    } else {
      kua = isMale ? (9 - sumDigits) : (sumDigits + 6);
    }
    while (kua >= 10) kua = Math.floor(kua / 10) + (kua % 10);
    if (kua === 0) kua = 9;
    if (kua === 5) kua = isMale ? 2 : 8; // Nam Khôn(2), Nữ Cấn(8)

    const kuaInfo = BAT_TRACH_DATA[kua] || BAT_TRACH_DATA[1];
    const dung1 = bazi.schools.phuUc.dungThan[0];
    const hy1 = bazi.schools.phuUc.hyThan[0] || dung1;
    const remedy = KnowledgeBase.REMEDY_BY_ELEMENT[dung1];
    const dienPalace = tuvi.palaces.find(p => p.key === 'dien') || tuvi.palaces[(tuvi.menhChiIdx + 9) % 12];

    // Tính sao Trung Cung theo năm targetYear (Năm 2026 = 1 Nhất Bạch; mỗi năm lùi 1 số theo Lạc Thư)
    let centerStar = ((2027 - targetYear) % 9 + 9) % 9;
    if (centerStar === 0) centerStar = 9;

    // Độ số Lạc Thư so với Trung Cung (base 5):
    // Đông Nam (Tốn = 4 -> offset -1), Chính Nam (Ly = 9 -> offset +4), Tây Nam (Khôn = 2 -> offset -3)
    // Chính Đông (Chấn = 3 -> offset -2), Trung Cung (5 -> offset 0), Chính Tây (Đoài = 7 -> offset +2)
    // Đông Bắc (Cấn = 8 -> offset +3), Chính Bắc (Khảm = 1 -> offset -4), Tây Bắc (Càn = 6 -> offset +1)
    const gridOffsets = [
      { pos: 'Đông Nam (Tốn)', shortDir: 'Đông Nam', offset: -1, angle: 135 },
      { pos: 'Chính Nam (Ly)', shortDir: 'Chính Nam', offset: 4, angle: 180 },
      { pos: 'Tây Nam (Khôn)', shortDir: 'Tây Nam', offset: -3, angle: 225 },
      { pos: 'Chính Đông (Chấn)', shortDir: 'Chính Đông', offset: -2, angle: 90 },
      { pos: 'Trung Cung (Giữa Nhà)', shortDir: 'Trung Tâm', offset: 0, angle: null },
      { pos: 'Chính Tây (Đoài)', shortDir: 'Chính Tây', offset: 2, angle: 270 },
      { pos: 'Đông Bắc (Cấn)', shortDir: 'Đông Bắc', offset: 3, angle: 45 },
      { pos: 'Chính Bắc (Khảm)', shortDir: 'Chính Bắc', offset: -4, angle: 0 },
      { pos: 'Tây Bắc (Càn)', shortDir: 'Tây Bắc', offset: 1, angle: 315 }
    ];

    const flyingStarsDynamic = gridOffsets.map(g => {
      let sNum = ((centerStar + g.offset - 1) % 9 + 9) % 9 + 1;
      const meta = FLYING_STAR_META[sNum];
      const isBatTrachGood = kuaInfo.goodDirs.some(d => d.dir.includes(g.shortDir));
      const batTrachMatch = kuaInfo.goodDirs.find(d => d.dir.includes(g.shortDir));
      return {
        pos: g.pos,
        shortDir: g.shortDir,
        starNum: sNum,
        star: meta.name,
        starEl: meta.el,
        isGoodStar: meta.isGood,
        isBatTrachGood,
        batTrachLabel: batTrachMatch ? batTrachMatch.type.split('(')[0].trim() : (g.shortDir === 'Trung Tâm' ? 'Thái Cực Trung Cung' : 'Hướng Thứ / Cần Hóa Giải'),
        type: meta.type,
        advice: meta.advice
      };
    });

    const yearCanIdx = (targetYear + 6) % 10;
    const yearChiIdx = (targetYear + 8) % 12;

    return {
      kua,
      ...kuaInfo,
      targetYear,
      targetYearCanChi: `${CAN[yearCanIdx]} ${CHI[yearChiIdx]}`,
      centerStarName: FLYING_STAR_META[centerStar].name,
      dungThan: dung1,
      hyThan: hy1,
      baziDirection: remedy.directions,
      dienPalaceSummary: `Cung ĐIỀN TRẠCH trên lá số Tử Vi đóng tại **${dienPalace.chi}** có bộ sao **${dienPalace.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') || 'Vô Chính Diệu'}**, hội cùng **${dienPalace.phuTinhTot.map(s => s.name).join(', ') || 'các phụ tinh'}**. Kết hợp Quái Mệnh **${kuaInfo.kuaName} (${kuaInfo.group})** và phương hướng **1 Dụng Thần (${dung1} — ${remedy.directions})** & **1 Hỷ Thần (${hy1})**, hướng nhà/bàn làm việc lý tưởng nhất là hướng vừa thuộc nhóm **${kuaInfo.group}** vừa đón được cát tinh Lưu Niên.`,
      flyingStars2026: flyingStarsDynamic,
      flyingStarsDynamic
    };
  }

  // ==========================================================================
  // MODULE 5: ĐỊNH GIỜ SINH CHUẨN & TRẮC NGHIỆM 10 TIÊU CHÍ CỔ TRUYỀN & THỰC NGHIỆM
  // ==========================================================================
  const HOUR_TRAITS_MAP = {
    'Tý': {
      face: 'Gương mặt thanh tú, ngũ quan ngay ngắn, mắt sáng có thần, phản ứng nhạy bén.',
      whorl: '1 xoáy tròn rõ ràng nằm ở chính giữa đỉnh đầu hoặc hơi lệch trái nhẹ.',
      sleep: 'Thuở nhỏ thích nằm ngửa ngay ngắn, hai tay chân thả lỏng tự nhiên, ngủ an giấc.',
      siblings: 'Thường là con trưởng hoặc gánh vác trách nhiệm trụ cột như con trưởng trong nhà.',
      personality: 'Sắc sảo, tư duy sâu, cẩn mật, thức khuya làm việc rất tập trung, giàu tưởng tượng.',
      health: 'Nhạy cảm hệ bài tiết, thận thủy, bàng quang; dễ mất ngủ khi suy nghĩ nhiều.',
      career: 'Hợp kinh doanh lưu chuyển, tài chính số, logistics, tư vấn chiến lược, công nghệ cao.',
      marriage: 'Hôn nhân trọng sự thấu hiểu trí tuệ; bạn đời thông minh, cùng chia sẻ đại sự.',
      parents: 'Tự lập tư duy từ sớm, độc lập với cha mẹ, đi xa lập nghiệp vẫn hiếu thảo chu đáo.',
      event: 'Biến chuyển lớn vào các năm Thân, Tý, Thìn (tam hợp Thủy) hoặc năm Ngọ (xung).'
    },
    'Sửu': {
      face: 'Khung xương vững chãi, nét mặt điềm tĩnh phúc hậu, dáng đi chắc nịch từ tốn.',
      whorl: 'Xoáy tóc hơi lệch về sau hoặc có 2 xoáy, chất tóc dày dặn và cứng cáp.',
      sleep: 'Thuở nhỏ thường nằm nghiêng co người hoặc thích ôm gối/chăn chặt chẽ khi ngủ.',
      siblings: 'Thường là con thứ hoặc con út; trong nhà luôn tận tụy gánh vác, hy sinh vì người thân.',
      personality: 'Kiên nhẫn, chịu thương chịu khó, trọng chữ tín, làm việc chắc chắn từng bước một.',
      health: 'Chú ý tỳ vị, dạ dày tiêu hóa và xương khớp cổ vai gáy khi thay đổi thời tiết.',
      career: 'Hợp bất động sản, xây dựng, sản xuất, kế toán kiểm toán, ngân hàng ổn định.',
      marriage: 'Hôn nhân kiểu mưa dầm thấm lâu; bạn đời chăm chỉ, gia đạo bình dị và bền vững.',
      parents: 'Rất nặng lòng hiếu nghĩa với cha mẹ, gắn bó máu thịt với quê hương nguồn cội.',
      event: 'Bước ngoặt quan trọng vào các năm Tỵ, Dậu, Sửu (tam hợp Kim) hoặc năm Mùi (xung kho).'
    },
    'Dần': {
      face: 'Trán cao rộng, ánh mắt cương trực có uy, khuôn mặt dài hoặc góc cạnh sắc nét.',
      whorl: 'Xoáy tóc rõ nét, nằm lệch hẳn sang một bên hoặc hơi chếch cao về phía trước.',
      sleep: 'Thuở nhỏ thường nằm nghiêng một bên, một tay gối đầu, hay trở mình khi ngủ say.',
      siblings: 'Có khí chất dẫn dắt, thường đóng vai trò trụ cột định hướng hoặc bảo bọc anh chị em.',
      personality: 'Quyết đoán, dũng cảm, có chí làm chủ lớn, không chịu sự gò bó áp đặt từ người khác.',
      health: 'Can đởm (gan mật) vượng, khớp gối, dễ căng thẳng thần kinh khi chịu áp lực tiến độ.',
      career: 'Hợp vị trí quản lý lãnh đạo, khởi nghiệp, cơ khí kỹ thuật, khai phá thị trường mới.',
      marriage: 'Tình duyên mãnh liệt; vợ chồng đều có bản lĩnh, cần nhường nhịn để gia đạo êm ấm.',
      parents: 'Tự lực tự cường từ trẻ, không ỷ lại cha mẹ, thường tự thân lập thân ở phương xa.',
      event: 'Phát triển vượt bậc vào các năm Dần, Ngọ, Tuất (tam hợp Hỏa) hoặc năm Thân (xung).'
    },
    'Mão': {
      face: 'Khuôn mặt thanh nhã, đường nét hài hòa cân đối, nụ cười hiền, mắt có duyên hòa ái.',
      whorl: '1 xoáy tròn mềm mại, nằm ngay ngắn ở chính giữa đỉnh đầu, tóc tơ mượt.',
      sleep: 'Thuở nhỏ thích nằm ngửa ngay ngắn hoặc nằm thẳng thanh thoát, giấc ngủ êm dịu.',
      siblings: 'Thường là con trưởng hoặc con một; anh chị em hòa thuận, coi trọng tình thân.',
      personality: 'Tinh tế, nhu hòa, giỏi ứng xử ngoại giao, yêu cái đẹp và ghét sự xung đột gay gắt.',
      health: 'Chú ý gan mật, thị lực mắt, hệ thần kinh nhạy cảm và dị ứng thời tiết giao mùa.',
      career: 'Hợp thiết kế, nghệ thuật sáng tạo, giáo dục đào tạo, y dược, truyền thông hòa giải.',
      marriage: 'Hôn nhân lãng mạn, gắn kết tình cảm; bạn đời khéo léo, hỗ trợ hậu phương chu đáo.',
      parents: 'Gần gũi và thấu hiểu cha mẹ (nhất là mẹ); được hưởng âm phúc trạch từ gia đình.',
      event: 'Đột phá tài danh hoặc tình cảm vào các năm Hợi, Mão, Mùi (tam hợp Mộc) hoặc Dậu (xung).'
    },
    'Thìn': {
      face: 'Trán cao đầy đặn, khí chất đĩnh đạc uy nghiêm, khuôn mặt vuông vức hoặc chữ điền.',
      whorl: 'Xoáy tóc ở gần chính giữa hoặc hơi lệch nhẹ, vòm đầu tròn rộng quý tướng.',
      sleep: 'Thuở nhỏ hay nằm nghiêng co chân hoặc nằm sấp một thời gian khi còn bé.',
      siblings: 'Trong gia đình thường có vị thế độc lập, anh chị em mỗi người một chí hướng riêng.',
      personality: 'Hoài bão lớn lao, khí khái quân tử, bao dung, thích làm việc quy mô tầm cỡ.',
      health: 'Hệ tiêu hóa dạ dày, da liễu và cơ bắp cần duy trì ăn uống tập luyện điều độ.',
      career: 'Hợp điều hành dự án lớn, đầu tư vĩ mô, thương mại quốc tế, quy hoạch phát triển.',
      marriage: 'Tiêu chuẩn bạn đời cao; hôn nhân mang tính tương xứng nâng tầm vị thế gia đình.',
      parents: 'Cha mẹ đặt nhiều kỳ vọng lớn; thường gánh vác việc họ hàng, làm rạng danh dòng tộc.',
      event: 'Mở kho tài vận hoặc chuyển biến sự nghiệp vào năm Thân, Tý, Thìn hoặc Tuất (xung kho).'
    },
    'Tỵ': {
      face: 'Ánh mắt sắc sảo có chiều sâu, cằm thanh thoát, thần thái kín đáo điềm tĩnh.',
      whorl: 'Xoáy tóc hơi lùi về phía sau hoặc lệch sang một bên, sợi tóc mảnh mềm.',
      sleep: 'Ngủ hay nằm nghiêng một bên, cuộn tròn giữ ấm, thính tai rất dễ tỉnh giấc.',
      siblings: 'Thường là con thứ hoặc con út; độc lập ít tâm sự nhưng luôn giúp đỡ thiết thực.',
      personality: 'Sâu sắc, mưu lược, trực giác cực kỳ nhạy bén, kín tiếng, nói ít làm nhiều.',
      health: 'Chú ý tim mạch, huyết áp, tuần hoàn máu và tránh để đầu óc quá căng thẳng.',
      career: 'Hợp nghiên cứu phân tích chuyên sâu, công nghệ dữ liệu, chứng khoán, pháp lý chiến lược.',
      marriage: 'Tình cảm thầm lặng nhưng rất chung tình; bạn đời là chỗ dựa tinh thần thấu hiểu.',
      parents: 'Độc lập tư tưởng từ nhỏ, tự mình lo liệu mọi việc để cha mẹ không phải bận lòng.',
      event: 'Cơ hội thăng tiến lớn hoặc thay đổi tư duy vào năm Tỵ, Dậu, Sửu hoặc Hợi (xung).'
    },
    'Ngọ': {
      face: 'Gương mặt sáng sủa hồng hào, mắt sáng long lanh, nụ cười rạng rỡ cuốn hút.',
      whorl: '1 xoáy tròn rõ nằm ngay chính giữa đỉnh đầu, vòng xoáy đối xứng tròn trịa.',
      sleep: 'Thuở nhỏ nằm ngửa ngay ngắn thoải mái, tay chân duỗi thẳng, dáng ngủ hào sảng.',
      siblings: 'Thường là con trưởng hoặc gánh vác trách nhiệm ngoại giao lớn trong nhà.',
      personality: 'Nhiệt huyết, hào sảng, trọng danh dự, yêu thích tự do, ghét sự mờ ám giả tạo.',
      health: 'Chú ý hệ tim mạch, ruột non, mắt và dễ bị nhiệt miệng, nóng trong người.',
      career: 'Hợp truyền thông quảng bá, biểu diễn, du lịch, thương mại dịch vụ, ngoại giao đối ngoại.',
      marriage: 'Hôn nhân cởi mở, chân thành; cùng bạn đời chia sẻ lối sống năng động tích cực.',
      parents: 'Hiếu thuận nhưng thích tự do bay nhảy từ nhỏ; cha mẹ luôn ủng hộ sự nghiệp.',
      event: 'Năm đại cát hoặc thay đổi rực rỡ vào các năm Dần, Ngọ, Tuất hoặc Tý (xung).'
    },
    'Mùi': {
      face: 'Nét mặt hiền hòa đôn hậu, ánh mắt từ ái, cử chỉ nho nhã từ tốn, giọng nói ấm.',
      whorl: 'Xoáy tóc hơi lệch hoặc có xoáy kép mềm, đỉnh đầu tròn đầy.',
      sleep: 'Thuở nhỏ thường nằm nghiêng ôm gối hoặc nằm cuộn mình ấm áp khi ngủ.',
      siblings: 'Thường là con thứ, sống rất chan hòa, gắn kết tình cảm ruột thịt trong gia đình.',
      personality: 'Nhân hậu, giàu lòng trắc ẩn, chu đáo tỉ mỉ, có thiên hướng mỹ thuật nghệ thuật.',
      health: 'Chú ý tỳ vị tiêu hóa, thắt lưng cột sống và giữ ấm cơ thể khi trời lạnh.',
      career: 'Hợp giáo dục, tư vấn tâm lý, ẩm thực, thiết kế thủ công, tài chính an sinh an toàn.',
      marriage: 'Hôn nhân êm ấm thuận hòa; bạn đời chu toàn, hết lòng vì con cái và tổ ấm.',
      parents: 'Rất có hiếu, chăm sóc cha mẹ chu đáo từng miếng ăn giấc ngủ, được song thân yêu quý.',
      event: 'Đổi nhà đất hoặc gặt hái phúc quả vào các năm Hợi, Mão, Mùi hoặc Sửu (xung kho).'
    },
    'Thân': {
      face: 'Khuôn mặt linh hoạt, mắt lanh lợi tinh anh, cằm hơi nhọn hoặc thanh thoát, dáng nhanh.',
      whorl: 'Xoáy tóc lệch nhẹ sang một bên, tóc mọc nhanh và linh hoạt.',
      sleep: 'Nằm nghiêng, hay trở mình, dáng ngủ hoạt bát linh động, dễ thức dậy.',
      siblings: 'Thường là con thứ hoặc anh chị em hay di chuyển, sống xa nhau mỗi người một nơi.',
      personality: 'Ứng biến cực nhanh, đa tài, giỏi thương thuyết kết nối, nắm bắt công nghệ mới.',
      health: 'Chú ý hệ hô hấp, phế quản, phổi, họng và tránh làm việc quá sức về chiều tối.',
      career: 'Hợp thương mại điện tử, logistics, công nghệ thông tin, môi giới tài chính, xuất nhập khẩu.',
      marriage: 'Bạn đời như người đồng hành chí cốt; cùng bàn bạc kinh doanh, cuộc sống luôn mới mẻ.',
      parents: 'Sớm rời xa gia đình để bươn chải học hỏi xã hội, tự lập gầy dựng sự nghiệp phương xa.',
      event: 'Chuyển đổi công việc hoặc đi xa thành công vào các năm Thân, Tý, Thìn hoặc Dần (xung).'
    },
    'Dậu': {
      face: 'Đường nét sắc sảo thanh tú, phong thái đàng hoàng chỉn chu, ăn mặc gọn gàng lịch lãm.',
      whorl: '1 xoáy tròn rõ nét ngay chính giữa đỉnh đầu, tóc mọc trật tự ngăn nắp.',
      sleep: 'Thuở nhỏ nằm ngửa ngay ngắn, tư thế ngủ nghiêm túc, ngăn nắp cẩn thận.',
      siblings: 'Thường là con trưởng hoặc người giữ kỷ cương nền nếp gia phong trong nhà.',
      personality: 'Nguyên tắc, kỷ luật, cầu toàn, sắc bén trong phân tích và quản trị tiền bạc.',
      health: 'Chú ý đường hô hấp, xoang mũi, răng hàm mặt và da dẻ khi mùa hanh khô.',
      career: 'Hợp ngân hàng, kiểm toán, thẩm định chất lượng, luật pháp, kim hoàn đá quý.',
      marriage: 'Hôn nhân nền tảng vững chắc; vợ chồng rõ ràng tài chính, đồng lòng vun vén tương lai.',
      parents: 'Tôn kính gia phong lễ giáo tổ tiên; kế thừa và phát huy truyền thống gia đình.',
      event: 'Thắng lợi tài chính lớn hoặc bước ngoặt công danh vào các năm Tỵ, Dậu, Sửu hoặc Mão (xung).'
    },
    'Tuất': {
      face: 'Khuôn mặt cương nghị, ánh mắt chân thành trung hậu, cằm vuông vức rắn rỏi.',
      whorl: 'Xoáy tóc nằm hơi thấp hoặc lệch, chất tóc cứng cáp đậm màu.',
      sleep: 'Thuở nhỏ nằm sấp hoặc nằm nghiêng co chân chắc chắn, thích đắp chăn dày.',
      siblings: 'Thường là con thứ hoặc con út; luôn xông xáo đứng mũi chịu sào bảo vệ người nhà.',
      personality: 'Trọng tình nghĩa, trung thực bộc trực, kiên định bảo vệ lý tưởng và người thân.',
      health: 'Chú ý dạ dày, tỳ vị, xương khớp và các bệnh liên quan đến hệ vận động.',
      career: 'Hợp bảo an, pháp chế, nhân sự, quản trị điều hành, bất động sản, công tác xã hội.',
      marriage: 'Vô cùng chung thủy và trách nhiệm; coi trọng tổ ấm, cùng bạn đời vượt qua gian khó.',
      parents: 'Tận tụy chăm sóc phụng dưỡng cha mẹ, xem chữ Hiếu là gốc rễ hàng đầu.',
      event: 'Tích lũy cơ ngơi đất cát hoặc chuyển biến gia đạo vào năm Dần, Ngọ, Tuất hoặc Thìn (xung kho).'
    },
    'Hợi': {
      face: 'Khuôn mặt tròn đầy đặn phúc hậu, nét mặt vui tươi, cằm tròn đôn hậu hoan hỉ.',
      whorl: 'Xoáy tóc hơi lệch sang một bên, đỉnh đầu tròn rộng phúc tướng.',
      sleep: 'Thuở nhỏ nằm nghiêng một bên hoặc trở mình thoải mái, ngủ rất sâu và ngon giấc.',
      siblings: 'Thường là con út hoặc con thứ; được anh chị em và người thân yêu chiều che chở.',
      personality: 'Khoan dung, tâm tính cởi mở an nhàn, có phúc khí tự nhiên, biết tận hưởng cuộc sống.',
      health: 'Chú ý thận thủy, hệ tiết niệu, tuần hoàn dịch thể và kiểm soát cân nặng, mỡ máu.',
      career: 'Hợp ẩm thực nhà hàng, khách sạn du lịch, kinh doanh hàng tiêu dùng/đồ uống, dịch vụ chăm sóc.',
      marriage: 'Duyên lành phúc hậu; bạn đời yêu thương chăm sóc, gia đạo sung túc con cái ngoan ngoãn.',
      parents: 'Được thừa hưởng nhiều phúc đức tổ tiên; cha mẹ luôn là chỗ dựa chở che bình an.',
      event: 'Nhận tài lộc lớn, có tin vui sinh con hoặc tai qua nạn khỏi vào năm Hợi, Mão, Mùi hoặc Tỵ (xung).'
    }
  };

  // Bảng 12 Canh Giờ Bát Tự & Tử Vi cổ truyền:
  // Luôn bắt đầu từ giờ lẻ và kết thúc ở giờ lẻ (mỗi canh 2 tiếng).
  // Giờ chính giữa (Chính Tý, Chính Sửu, v.v.) là giờ chẵn tròn (midHour).
  const CANH_GIO_TABLE = [
    { chi: 'Tý',   rangeStr: '23:00 – 01:00', startHour: 23, endHour: 1,  midHour: 0,  midTime: '00:00', desc: 'Canh Tý (23:00 – 01:00)' },
    { chi: 'Sửu',  rangeStr: '01:00 – 03:00', startHour: 1,  endHour: 3,  midHour: 2,  midTime: '02:00', desc: 'Canh Sửu (01:00 – 03:00)' },
    { chi: 'Dần',  rangeStr: '03:00 – 05:00', startHour: 3,  endHour: 5,  midHour: 4,  midTime: '04:00', desc: 'Canh Dần (03:00 – 05:00)' },
    { chi: 'Mão',  rangeStr: '05:00 – 07:00', startHour: 5,  endHour: 7,  midHour: 6,  midTime: '06:00', desc: 'Canh Mão (05:00 – 07:00)' },
    { chi: 'Thìn', rangeStr: '07:00 – 09:00', startHour: 7,  endHour: 9,  midHour: 8,  midTime: '08:00', desc: 'Canh Thìn (07:00 – 09:00)' },
    { chi: 'Tỵ',   rangeStr: '09:00 – 11:00', startHour: 9,  endHour: 11, midHour: 10, midTime: '10:00', desc: 'Canh Tỵ (09:00 – 11:00)' },
    { chi: 'Ngọ',  rangeStr: '11:00 – 13:00', startHour: 11, endHour: 13, midHour: 12, midTime: '12:00', desc: 'Canh Ngọ (11:00 – 13:00)' },
    { chi: 'Mùi',  rangeStr: '13:00 – 15:00', startHour: 13, endHour: 15, midHour: 14, midTime: '14:00', desc: 'Canh Mùi (13:00 – 15:00)' },
    { chi: 'Thân', rangeStr: '15:00 – 17:00', startHour: 15, endHour: 17, midHour: 16, midTime: '16:00', desc: 'Canh Thân (15:00 – 17:00)' },
    { chi: 'Dậu',  rangeStr: '17:00 – 19:00', startHour: 17, endHour: 19, midHour: 18, midTime: '18:00', desc: 'Canh Dậu (17:00 – 19:00)' },
    { chi: 'Tuất', rangeStr: '19:00 – 21:00', startHour: 19, endHour: 21, midHour: 20, midTime: '20:00', desc: 'Canh Tuất (19:00 – 21:00)' },
    { chi: 'Hợi',  rangeStr: '21:00 – 23:00', startHour: 21, endHour: 23, midHour: 22, midTime: '22:00', desc: 'Canh Hợi (21:00 – 23:00)' }
  ];

  function compareThreeBirthHours(baseInput) {
    // 1. Xác định Chi hiện tại của input theo Bát Tự
    const curBazi = BaziEngine.calculateBazi(baseInput);
    const curHourChi = curBazi.pillars.hour.chi;
    const curChiIdx = LunarEngine.CHI.indexOf(curHourChi);
    const validCurIdx = curChiIdx >= 0 ? curChiIdx : LunarEngine.getHourChiIndex(baseInput.hour);

    const offsets = [
      { offsetHours: -2, idx: (validCurIdx - 1 + 12) % 12, label: '⏪ Canh Giờ Trước Đó' },
      { offsetHours: 0,  idx: validCurIdx,                 label: '🎯 Canh Giờ Đang Chọn' },
      { offsetHours: 2,  idx: (validCurIdx + 1) % 12,      label: '⏩ Canh Giờ Kế Tiếp' }
    ];

    const candidates = offsets.map(({ offsetHours, idx, label }) => {
      const canhInfo = CANH_GIO_TABLE[idx];
      let testHour = offsetHours === 0 ? baseInput.hour : canhInfo.midHour;
      let testMinute = offsetHours === 0 ? (baseInput.minute !== undefined ? baseInput.minute : 30) : 0;

      const inp = { ...baseInput, hour: testHour, minute: testMinute };
      const bz = BaziEngine.calculateBazi(inp);
      const tv = TuViEngine.calculateTuVi(inp);
      const menhP = tv.palaces[tv.menhChiIdx];
      const thanP = tv.palaces[tv.thanChiIdx];
      const taiP = tv.palaces.find(p => p.key === 'tai') || menhP;
      const hChi = bz.pillars.hour.chi;
      const traits = HOUR_TRAITS_MAP[hChi] || HOUR_TRAITS_MAP['Tý'];

      return {
        offsetHours,
        label,
        chiIndex: idx,
        hourChi: canhInfo.chi,
        timeRange: canhInfo.rangeStr,
        applyTime: canhInfo.midTime,
        hourValue: testHour,
        baziHourPillar: `${bz.pillars.hour.can} ${bz.pillars.hour.chi} (${bz.pillars.hour.napAm.name})`,
        hourThapThan: `${bz.pillars.hour.thapThanCan.name} / ${bz.pillars.hour.tangCan[0].thapThan.name}`,
        dungThan: bz.schools.phuUc.dungThan[0],
        hyThan: bz.schools.phuUc.hyThan[0],
        tuviMenh: `Mệnh tại ${menhP.chi}: ${menhP.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') || 'Vô Chính Diệu'}`,
        tuviThan: `Thân cư ${thanP.name} (${thanP.chi}): ${thanP.chinhTinh.map(s => s.name).join(', ') || 'Vô Chính Diệu'}`,
        tuviTai: `Tài Bạch tại ${taiP.chi}: ${taiP.chinhTinh.map(s => s.name).join(', ') || 'Vô Chính Diệu'}`,
        traits
      };
    });

    return candidates;
  }

  // ==========================================================================
  // MODULE 6: BẢN TIN VẬN KHÍ HÔM NAY CÁ NHÂN HÓA (LƯU NHẬT & LƯU THỜI — 7 NÂNG CẤP TRỰC QUAN)
  // ==========================================================================
  function calculateDailyPersonalLuck(bazi, tuvi, customDateStr = null) {
    const now = new Date();
    let d = now.getDate(), m = now.getMonth() + 1, y = now.getFullYear();
    const curHour = now.getHours();

    if (customDateStr && /^\d{4}-\d{2}-\d{2}$/.test(customDateStr)) {
      const parts = customDateStr.split('-').map(Number);
      y = parts[0]; m = parts[1]; d = parts[2];
    }

    const jd = jdFromDate(d, m, y);
    const lunarToday = LunarEngine.solarToLunar(d, m, y, 7);
    const dCanIdx = (jd + 9) % 10;
    const dChiIdx = (jd + 1) % 12;
    const dCan = CAN[dCanIdx];
    const dChi = CHI[dChiIdx];
    const dCanEl = CAN_ELEMENT[dCanIdx];
    const dChiEl = CHI_ELEMENT[dChiIdx];
    const dNapAm = getNapAm(dCanIdx, dChiIdx);

    const dmIdx = bazi.pillars.day.canIdx;
    const dmCan = bazi.pillars.day.can;
    const dmEl = bazi.pillars.day.canElement;
    const natalDayChi = bazi.pillars.day.chi;
    const natalDayChiIdx = bazi.pillars.day.chiIdx;
    const natalYearChi = bazi.pillars.year.chi;
    const natalYearChiIdx = bazi.pillars.year.chiIdx;

    const dung1 = bazi.schools.phuUc.dungSingle || bazi.schools.phuUc.dungThan[0];
    const hy1 = bazi.schools.phuUc.hySingle || bazi.schools.phuUc.hyThan[0] || dung1;
    const ky1 = bazi.schools.phuUc.kySingle || bazi.schools.phuUc.kyThan[0] || 'Kim';
    const cuu1 = bazi.schools.phuUc.cuuSingle || (bazi.schools.phuUc.cuuThan ? bazi.schools.phuUc.cuuThan[0] : ky1);

    const ttCanToday = getThapThan(dmIdx, dCanIdx);
    const ttChiToday = getThapThan(dmIdx, CAN.indexOf(TANG_CAN[dChi][0].can));

    const lucHopMap = { 'Tý': 'Sửu', 'Sửu': 'Tý', 'Dần': 'Hợi', 'Hợi': 'Dần', 'Mão': 'Tuất', 'Tuất': 'Mão', 'Thìn': 'Dậu', 'Dậu': 'Thìn', 'Tỵ': 'Thân', 'Thân': 'Tỵ', 'Ngọ': 'Mùi', 'Mùi': 'Ngọ' };
    const tamHopMap = {
      'Tý': ['Thân', 'Thìn'], 'Thân': ['Tý', 'Thìn'], 'Thìn': ['Thân', 'Tý'],
      'Dần': ['Ngọ', 'Tuất'], 'Ngọ': ['Dần', 'Tuất'], 'Tuất': ['Dần', 'Ngọ'],
      'Tỵ': ['Dậu', 'Sửu'], 'Dậu': ['Tỵ', 'Sửu'], 'Sửu': ['Tỵ', 'Dậu'],
      'Hợi': ['Mão', 'Mùi'], 'Mão': ['Hợi', 'Mùi'], 'Mùi': ['Hợi', 'Mão']
    };
    const thienAtMap = {
      'Giáp': ['Sửu', 'Mùi'], 'Mậu': ['Sửu', 'Mùi'], 'Canh': ['Sửu', 'Mùi'],
      'Ất': ['Tý', 'Thân'], 'Kỷ': ['Tý', 'Thân'],
      'Bính': ['Hợi', 'Dậu'], 'Đinh': ['Hợi', 'Dậu'],
      'Nhâm': ['Mão', 'Tỵ'], 'Quý': ['Mão', 'Tỵ'],
      'Tân': ['Dần', 'Ngọ']
    };
    const locMap = {
      'Giáp': 'Dần', 'Ất': 'Mão', 'Bính': 'Tỵ', 'Mậu': 'Tỵ',
      'Đinh': 'Ngọ', 'Kỷ': 'Ngọ', 'Canh': 'Thân', 'Tân': 'Dậu',
      'Nhâm': 'Hợi', 'Quý': 'Tý'
    };

    // Phương vị Hỷ Thần & Tài Thần theo Thiên Can ngày
    const HY_THAN_DIR_MAP = {
      'Giáp': 'Đông Bắc', 'Kỷ': 'Đông Bắc',
      'Ất': 'Tây Bắc', 'Canh': 'Tây Bắc',
      'Bính': 'Tây Nam', 'Tân': 'Tây Nam',
      'Đinh': 'Chính Nam', 'Nhâm': 'Chính Nam',
      'Mậu': 'Đông Nam', 'Quý': 'Đông Nam'
    };
    const TAI_THAN_DIR_MAP = {
      'Giáp': 'Đông Nam', 'Ất': 'Đông Nam',
      'Bính': 'Chính Đông', 'Đinh': 'Chính Đông',
      'Mậu': 'Chính Bắc', 'Kỷ': 'Chính Bắc',
      'Canh': 'Chính Tây', 'Tân': 'Chính Tây',
      'Nhâm': 'Chính Nam', 'Quý': 'Chính Nam'
    };

    // 12 Trực & 12 Sao Hoàng Đạo
    const TRUC_NAMES = ['Kiến', 'Trừ', 'Mãn', 'Bình', 'Định', 'Chấp', 'Phá', 'Nguy', 'Thành', 'Thu', 'Khai', 'Bế'];
    const TRUC_PLAIN_MAP = {
      'Kiến': { isGood: true, short: 'Tốt cho khởi đầu, nhậm chức, xuất hành', desc: 'Khởi đầu dương khí: Rất tốt để bắt đầu việc mới, gặp gỡ đối tác, xuất hành; tránh đào đất động thổ.' },
      'Trừ': { isGood: true, short: 'Tốt cho dọn dẹp, chữa bệnh, xả xui', desc: 'Tẩy trừ cái cũ đón cái mới: Rất hợp khám sức khỏe, thanh lọc không gian, giải quyết dứt điểm rắc rối cũ.' },
      'Mãn': { isGood: true, short: 'Tốt cho cầu tài, mở hàng, ký hợp đồng', desc: 'Viên mãn sung túc: Đại lợi cho khai trương, mở kho, thu tiền và cầu tài lộc.' },
      'Bình': { isGood: true, short: 'Tốt cho thương lượng, hòa giải, giao dịch', desc: 'Bình hòa cân bằng: Mọi cuộc đàm phán, bàn bạc gia sự hay mua bán đều êm đẹp.' },
      'Định': { isGood: true, short: 'Tốt cho ký kết lâu dài, mua tài sản', desc: 'Ổn định vững chắc: Rất hợp ký hợp đồng dài hạn, chốt việc nhà đất hoặc cưới hỏi.' },
      'Chấp': { isGood: true, short: 'Tốt cho lập kế hoạch, giữ tiền, tuyển người', desc: 'Giữ gìn củng cố: Hợp rà soát nội bộ, giữ chặt ngân sách; tránh vung tiền đầu cơ.' },
      'Phá': { isGood: false, short: 'Ngày Nguyệt Phá — Tránh khai trương, ký lớn', desc: 'Xung khí tháng: Chỉ hợp tháo dỡ đồ cũ hoặc cắt bỏ thói quen xấu; tránh mở hàng hay cưới hỏi.' },
      'Nguy': { isGood: false, short: 'Cần cẩn trọng — Tránh đầu tư mạo hiểm', desc: 'Nên điềm tĩnh làm việc quen thuộc, hạn chế đi xa mạo hiểm hoặc lướt sóng tài chính.' },
      'Thành': { isGood: true, short: 'Đại Cát — Trăm việc khởi sự đều thuận', desc: 'Thiên Đế Thành Vạn Vật: Ngày đại cát cho khai trương, ký kết, nhập trạch, cầu tài và học tập.' },
      'Thu': { isGood: true, short: 'Tốt cho thu nợ, chốt lời, tích lũy', desc: 'Thu hoạch cất giữ: Rất vượng để thu hồi công nợ, gửi tiết kiệm, mua vàng hoặc tài sản tích trữ.' },
      'Khai': { isGood: true, short: 'Đại Cát — Khai mở sinh khí, ra mắt dự án', desc: 'Sinh khí khai thông: Rất tốt cho khai trương, ra mắt sản phẩm, đi xa và mở rộng mạng lưới.' },
      'Bế': { isGood: false, short: 'Nên thu mình, nghỉ ngơi & khóa két tiết kiệm', desc: 'Thu liễm đóng khép: Hợp tổng kết sổ sách, cất giữ tiền bạc; không nên khai trương mở mới.' }
    };

    const HOANG_DAO_STARS = [
      { name: 'Thanh Long Hoàng Đạo', short: 'Thanh Long', isHoangDao: true, tip: 'Cát thần số 1 đem lại tin vui tài lộc & quý nhân' },
      { name: 'Minh Đường Hoàng Đạo', short: 'Minh Đường', isHoangDao: true, tip: 'Quang minh hanh thông, lợi gặp cấp trên & thi cử' },
      { name: 'Thiên Hình Hắc Đạo', short: 'Thiên Hình', isHoangDao: false, tip: 'Chú ý giấy tờ pháp lý & lời ăn tiếng nói' },
      { name: 'Chu Tước Hắc Đạo', short: 'Chu Tước', isHoangDao: false, tip: 'Tránh tranh cãi tay đôi hoặc khẩu thiệt thị phi' },
      { name: 'Kim Quỹ Hoàng Đạo', short: 'Kim Quỹ', isHoangDao: true, tip: 'Hòm vàng tụ tài, cực tốt cho giao dịch tiền bạc' },
      { name: 'Bảo Quang Hoàng Đạo', short: 'Bảo Quang', isHoangDao: true, tip: 'Ánh sáng quý báu, thuận lợi cho sáng tạo & tình cảm' },
      { name: 'Bạch Hổ Hắc Đạo', short: 'Bạch Hổ', isHoangDao: false, tip: 'Đi lại cẩn thận, tránh nóng vội quyết định gấp' },
      { name: 'Ngọc Đường Hoàng Đạo', short: 'Ngọc Đường', isHoangDao: true, tip: 'Nhà ngọc phú quý, đại lợi cho công danh & học thuật' },
      { name: 'Thiên Lao Hắc Đạo', short: 'Thiên Lao', isHoangDao: false, tip: 'Tránh ôm đồm việc quá sức hoặc đầu tư mạo hiểm' },
      { name: 'Nguyên Vũ Hắc Đạo', short: 'Nguyên Vũ', isHoangDao: false, tip: 'Cẩn trọng bảo mật tài khoản, tránh cho vay mượn' },
      { name: 'Tư Mệnh Hoàng Đạo', short: 'Tư Mệnh', isHoangDao: true, tip: 'Thần hộ mệnh ban phúc, mọi việc ban ngày đều hanh thông' },
      { name: 'Câu Trận Hắc Đạo', short: 'Câu Trận', isHoangDao: false, tip: 'Dễ chậm trễ tiến độ, nên dự phòng thêm thời gian' }
    ];

    const getHoangDaoStar = (refChiIdx, targetChiIdx) => {
      const startMap = { 2: 0, 8: 0, 3: 2, 9: 2, 4: 4, 10: 4, 5: 6, 11: 6, 0: 8, 6: 8, 1: 10, 7: 10 };
      const startChi = startMap[refChiIdx] ?? 0;
      return HOANG_DAO_STARS[(targetChiIdx - startChi + 12) % 12];
    };

    const approxMonthOrder = m === 1 ? 12 : m - 1;
    const mChiIdx = (approxMonthOrder + 1) % 12;
    const trucName = TRUC_NAMES[(dChiIdx - mChiIdx + 12) % 12];
    const trucInfo = TRUC_PLAIN_MAP[trucName] || TRUC_PLAIN_MAP['Bình'];
    const dayHoangDaoObj = getHoangDaoStar(mChiIdx, dChiIdx);
    const taiThanDir = TAI_THAN_DIR_MAP[dCan] || 'Đông Nam';
    const hyThanDir = HY_THAN_DIR_MAP[dCan] || 'Đông Bắc';

    // Dịch Thập Thần sang Ngôn Ngữ Đời Thường Dễ Hiểu 100%
    const THAP_THAN_PLAIN_MAP = {
      'Chính Tài': {
        plainTitle: '💰 Ngày Vượng Tài Chính & Chốt Sổ Chắc Chắn',
        shortTag: 'Lộc Chính Nghiệp',
        doList: ['Thu hồi công nợ, chốt doanh số bán hàng', 'Rà soát sổ sách thu chi, gửi tiết kiệm', 'Ký kết hợp đồng thương mại rõ ràng'],
        avoidList: ['Đầu cơ lướt sóng đỏ đen mạo hiểm', 'Chi tiêu bốc đồng ngoài kế hoạch']
      },
      'Thiên Tài': {
        plainTitle: '💎 Ngày Lộc Bất Ngờ & Cơ Hội Kinh Doanh Mới',
        shortTag: 'Lộc Đầu Tư / Nguồn Thu Phụ',
        doList: ['Mở rộng tệp khách hàng, đàm phán linh hoạt', 'Tìm kiếm cơ hội đầu tư hoặc nguồn thu phụ', 'Tặng quà, kết nối đối tác ăn ý'],
        avoidList: ['Vung tay quá trán vì hưng phấn nhất thời', 'Cho vay mượn tiền không có giấy tờ đảm bảo']
      },
      'Thực Thần': {
        plainTitle: '🍀 Ngày Phúc Lộc An Vui, Ẩm Thực & Sáng Tạo',
        shortTag: 'Thảnh Thơi & Ý Tưởng Mới',
        doList: ['Lên ý tưởng sáng tạo, thiết kế, viết lách', 'Gặp gỡ bạn bè, liên hoan ẩm thực nhẹ nhàng', 'Chăm sóc sức khỏe và nạp lại năng lượng'],
        avoidList: ['Làm việc căng thẳng quá sức hoặc tranh cãi gay gắt', 'Ăn uống quá đà ảnh hưởng hệ tiêu hóa']
      },
      'Thương Quan': {
        plainTitle: '⚡ Ngày Bứt Phá Tư Duy, Ăn Nói & Truyền Thông',
        shortTag: 'Sắc Bén & Đổi Mới',
        doList: ['Thuyết trình, livestream, marketing, bán hàng', 'Đề xuất cải tiến, tháo gỡ lối mòn cũ kỹ', 'Trổ tài chuyên môn độc lập'],
        avoidList: ['Nói lời thẳng thừng làm mất lòng cấp trên/bạn đời', 'Nóng nảy tự ái hoặc phá vỡ quy định pháp lý']
      },
      'Chính Quan': {
        plainTitle: '🏛️ Ngày Uy Tín Công Danh, Thủ Tục & Quý Nhân',
        shortTag: 'Chuẩn Mực & Thăng Tiến',
        doList: ['Gặp gỡ lãnh đạo, nộp hồ sơ, giải quyết giấy tờ', 'Tổ chức họp hành, thiết lập kỷ luật quy trình', 'Xây dựng hình ảnh chuyên nghiệp, đĩnh đạc'],
        avoidList: ['Làm việc tắt đón đầu hoặc đi muộn về sớm', 'Hứa hẹn những việc vượt quá thẩm quyền']
      },
      'Thất Sát': {
        plainTitle: '🦁 Ngày Quyết Đoán Dứt Điểm Việc Khó & Rèn Bản Lĩnh',
        shortTag: 'Hành Động Mạnh Mẽ',
        doList: ['Xử lý dứt điểm các việc tồn đọng hóc búa nhất', 'Tập luyện thể thao giải phóng năng lượng', 'Ra quyết định nhanh gọn ở mảng bạn nắm rõ'],
        avoidList: ['Đối đầu hơn thua nóng vội khi đang bực bội', 'Thức quá khuya khiến thần kinh căng thẳng']
      },
      'Chính Ấn': {
        plainTitle: '📚 Ngày Quý Nhân Che Chở, Học Tập & Giấy Tờ Nhà Đất',
        shortTag: 'Quý Nhân & Bình An',
        doList: ['Xin lời khuyên từ tiền bối, thầy cô, cha mẹ', 'Đọc sách, học kỹ năng mới, thi cử', 'Ký kết văn bản dài hạn, xem xét việc nhà cửa'],
        avoidList: ['Chần chừ ỷ lại bỏ lỡ thời cơ hành động thực tế', 'Ngồi lì một chỗ ít vận động cơ thể']
      },
      'Thiên Ấn': {
        plainTitle: '🔮 Ngày Trực Giác Nhạy Bén & Nghiên Cứu Chuyên Sâu',
        shortTag: 'Tư Duy Chiến Lược Ngách',
        doList: ['Phân tích dữ liệu, lập kế hoạch chiến lược ngách', 'Nghiên cứu công nghệ, nghệ thuật hoặc tâm linh', 'Dành không gian tĩnh lặng để tái tạo tâm trí'],
        avoidList: ['Đa nghi suy diễn quá mức trong chuyện tình cảm', 'Cô lập bản thân khỏi tập thể']
      },
      'Tỷ Kiên': {
        plainTitle: '🤝 Ngày Đồng Đội Gắn Kết & Tự Chủ Vững Vàng',
        shortTag: 'Hợp Tác Bình Đẳng',
        doList: ['Họp nhóm, kết nối đồng nghiệp cùng chí hướng', 'Kiên định bảo vệ mục tiêu cá nhân đã đề ra', 'Cùng bạn bè rèn luyện sức khỏe'],
        avoidList: ['Bảo thủ cố chấp không lắng nghe góp ý thiện chí', 'Hùn vốn mập mờ không phân chia rõ trách nhiệm']
      },
      'Kiếp Tài': {
        plainTitle: '🛡️ Ngày Giao Thiệp Rộng Nhưng Cần Giữ Chặt Ví Tiền',
        shortTag: 'Mở Rộng Mạng Lưới • Giữ Ví',
        doList: ['Mở rộng quan hệ xã giao, PR thương hiệu', 'Chủ động chi trả một khoản nhỏ mời cà phê/làm từ thiện (ứng tượng Phá Tài Hóa Tai)', 'Kiểm tra kỹ hóa đơn và hợp đồng'],
        avoidList: ['Cho vay tiền, đứng ra bảo lãnh nợ hoặc hùn hạp vội', 'Mua sắm đồ đắt tiền theo lời rủ rê đám đông']
      }
    };

    const plainTT = THAP_THAN_PLAIN_MAP[ttCanToday.name] || THAP_THAN_PLAIN_MAP['Chính Tài'];

    // Hàm chấm điểm nhanh cho bất kỳ ngày JD nào (dùng cho cả Hôm nay & Dải dự báo 7 ngày)
    const evaluateDayCore = (targetJd) => {
      const cIdx = (targetJd + 9) % 10;
      const bIdx = (targetJd + 1) % 12;
      const cName = CAN[cIdx];
      const bName = CHI[bIdx];
      const cEl = CAN_ELEMENT[cIdx];
      const bEl = CHI_ELEMENT[bIdx];
      const ttObj = getThapThan(dmIdx, cIdx);
      const nobleList = thienAtMap[dmCan] || ['Sửu', 'Mùi'];

      let sc = 68;
      const rList = [];
      if (cEl === dung1) { sc += 12; rList.push(`Thiên Can ngày **${cName} (${cEl})** trùng đúng **1 Dụng Thần (${dung1})** (+12đ)`); }
      else if (cEl === hy1) { sc += 8; rList.push(`Thiên Can ngày **${cName} (${cEl})** đắc **1 Hỷ Thần (${hy1})** (+8đ)`); }
      else if (cEl === ky1) { sc -= 7; rList.push(`Thiên Can ngày **${cName} (${cEl})** chạm **Kỵ Thần (${ky1})** (-7đ)`); }

      if (bEl === dung1) { sc += 14; rList.push(`Địa Chi ngày **${bName} (${bEl})** đắc gốc **1 Dụng Thần (${dung1})** (+14đ)`); }
      else if (bEl === hy1) { sc += 9; rList.push(`Địa Chi ngày **${bName} (${bEl})** đắc **1 Hỷ Thần (${hy1})** (+9đ)`); }
      else if (bEl === ky1) { sc -= 8; rList.push(`Địa Chi ngày **${bName} (${bEl})** chạm **Kỵ Thần (${ky1})** (-8đ)`); }

      if (lucHopMap[natalDayChi] === bName) {
        sc += 7;
        rList.push(`Chi ngày **${bName}** Lục Hợp với Nhật Chi bản mệnh (**${natalDayChi}**), nhân duyên & giao dịch thuận hòa (+7đ)`);
      } else if ((tamHopMap[natalDayChi] || []).includes(bName)) {
        sc += 5;
        rList.push(`Chi ngày **${bName}** Tam Hợp với Nhật Chi (**${natalDayChi}**), dễ gặp người đồng thuận (+5đ)`);
      } else if (Math.abs(bIdx - natalDayChiIdx) === 6) {
        sc -= 9;
        rList.push(`Chi ngày **${bName}** Lục Xung với Nhật Chi (**${natalDayChi}**), nên điềm tĩnh, tránh quyết định nóng vội (-9đ)`);
      }

      if (nobleList.includes(bName)) {
        sc += 6;
        rList.push(`Ngày có sao **Thiên Ất Quý Nhân (${bName})** trợ mệnh, gặp việc khó dễ có người giúp (+6đ)`);
      }
      if (locMap[dmCan] === bName) {
        sc += 5;
        rList.push(`Ngày đắc **Lộc Thần (${bName})**, thuận lợi cho tài lộc và sức khỏe (+5đ)`);
      }

      sc = Math.max(48, Math.min(98, sc));
      return { sc, rList, cName, bName, cEl, bEl, ttName: ttObj.name, ttShort: ttObj.short };
    };

    const todayCore = evaluateDayCore(jd);
    const score = todayCore.sc;
    const reasons = todayCore.rList;

    // Tính 4 Chỉ số Năng lượng chuyên biệt trong ngày (Tài Lộc • Công Việc • Tình Cảm/Quan Hệ • Sức Khỏe/Tinh Thần)
    const clampScore = (v) => Math.max(48, Math.min(98, Math.round(v)));
    const wealthBonus = ['Chính Tài', 'Thiên Tài', 'Thực Thần'].includes(ttCanToday.name) ? 8 : (ttCanToday.name === 'Kiếp Tài' ? -6 : 2);
    const careerBonus = ['Chính Quan', 'Thất Sát', 'Chính Ấn', 'Chính Tài'].includes(ttCanToday.name) ? 8 : (ttCanToday.name === 'Thương Quan' ? -3 : 3);
    const loveBonus = (lucHopMap[natalDayChi] === dChi ? 10 : (Math.abs(dChiIdx - natalDayChiIdx) === 6 ? -8 : 3)) + (['Chính Tài', 'Chính Quan', 'Thực Thần', 'Chính Ấn'].includes(ttCanToday.name) ? 4 : 0);
    const healthBonus = (dChiEl === dung1 || dChiEl === hy1 ? 7 : (dChiEl === ky1 ? -5 : 2)) + (['Thực Thần', 'Chính Ấn'].includes(ttCanToday.name) ? 5 : 0);

    const domainScores = [
      {
        key: 'wealth',
        icon: '💰',
        label: 'Tài Lộc & Giao Dịch',
        score: clampScore(score + wealthBonus),
        tip: ['Chính Tài', 'Thiên Tài', 'Thực Thần'].includes(ttCanToday.name)
          ? 'Thuận lợi thu tiền, chốt đơn, bàn chuyện lương thưởng'
          : (ttCanToday.name === 'Kiếp Tài' ? 'Giữ chặt hầu bao, hạn chế cho vay mượn' : 'Chi tiêu theo kế hoạch, ưu tiên giờ Dụng Thần')
      },
      {
        key: 'career',
        icon: '💼',
        label: 'Công Việc & Ký Kết',
        score: clampScore(score + careerBonus),
        tip: ['Chính Quan', 'Chính Ấn', 'Thất Sát'].includes(ttCanToday.name)
          ? 'Tốt để xử lý hồ sơ, báo cáo cấp trên, triển khai dự án'
          : 'Làm việc đúng quy trình, kiểm tra kỹ văn bản trước khi gửi'
      },
      {
        key: 'love',
        icon: '💞',
        label: 'Tình Cảm & Nhân Duyên',
        score: clampScore(score + loveBonus),
        tip: lucHopMap[natalDayChi] === dChi
          ? 'Cung Hôn Nhân Lục Hợp: Rất ấm áp, dễ thấu hiểu và gắn kết'
          : (Math.abs(dChiIdx - natalDayChiIdx) === 6 ? 'Cung ngày hơi xung: Nên lắng nghe và nhường nhịn nhau' : 'Giao tiếp hòa nhã, chân thành sẽ thu hút thiện cảm')
      },
      {
        key: 'health',
        icon: '🧘',
        label: 'Sức Khỏe & Tinh Thần',
        score: clampScore(score + healthBonus),
        tip: `Dưỡng tạng phủ bằng màu/thực phẩm hành ${dung1}, ngủ nghỉ đúng giờ`
      }
    ];

    // Tính 12 Canh Giờ Lưu Thời trong ngày hôm nay (Ngũ Thử Độn + Sao Hoàng Đạo + Gợi ý việc nên làm từng giờ)
    const startHourCan = ((dCanIdx % 5) * 2) % 10;
    const TIME_RANGES = ['23h–01h', '01h–03h', '03h–05h', '05h–07h', '07h–09h', '09h–11h', '11h–13h', '13h–15h', '15h–17h', '17h–19h', '19h–21h', '21h–23h'];
    const TIME_LABELS = [
      'Đêm khuya • Giờ Tý', 'Rạng sáng • Giờ Sửu', 'Bình minh • Giờ Dần', 'Sáng sớm • Giờ Mão',
      'Buổi sáng • Giờ Thìn', 'Giữa sáng • Giờ Tỵ', 'Buổi trưa • Giờ Ngọ', 'Đầu chiều • Giờ Mùi',
      'Giữa chiều • Giờ Thân', 'Chiều tối • Giờ Dậu', 'Buổi tối • Giờ Tuất', 'Đêm muộn • Giờ Hợi'
    ];
    const curHourChiIdx = LunarEngine.getHourChiIndex(curHour);
    const nobleChis = thienAtMap[dmCan] || ['Sửu', 'Mùi'];

    const hoursList = [];
    for (let hIdx = 0; hIdx < 12; hIdx++) {
      const hCanIdx = (startHourCan + hIdx) % 10;
      const hCan = CAN[hCanIdx];
      const hChi = CHI[hIdx];
      const hCanEl = CAN_ELEMENT[hCanIdx];
      const hChiEl = CHI_ELEMENT[hIdx];
      const hTT = getThapThan(dmIdx, hCanIdx);
      const hStarObj = getHoangDaoStar(dChiIdx, hIdx);
      const isClashSelf = Math.abs(hIdx - natalDayChiIdx) === 6;
      const isClashDay = Math.abs(hIdx - dChiIdx) === 6;
      const isDungH = hCanEl === dung1 || hChiEl === dung1;
      const isHyH = hCanEl === hy1 || hChiEl === hy1;
      const isNobleH = nobleChis.includes(hChi);

      let hScore = 65;
      const hReasons = [];
      if (isDungH) { hScore += 18; hReasons.push(`Đắc **Dụng Thần (${dung1})**`); }
      else if (isHyH) { hScore += 12; hReasons.push(`Đắc **Hỷ Thần (${hy1})**`); }
      if (hCanEl === ky1 && hChiEl === ky1) { hScore -= 12; hReasons.push(`Trùng hành **Kỵ Thần (${ky1})**`); }
      if (isNobleH) { hScore += 7; hReasons.push('Có sao **Thiên Ất Quý Nhân**'); }
      if (hStarObj.isHoangDao) { hScore += 5; hReasons.push(`Sao **${hStarObj.name}**`); }
      if (lucHopMap[natalDayChi] === hChi) { hScore += 8; hReasons.push(`Lục Hợp với Nhật Chi (${natalDayChi})`); }
      if (isClashSelf) { hScore -= 14; hReasons.push(`Xung Nhật Chi bản mệnh (${natalDayChi})`); }
      else if (isClashDay) { hScore -= 8; hReasons.push(`Xung Địa Chi của ngày (${dChi})`); }

      hScore = Math.max(45, Math.min(98, hScore));

      let bestActivity = '';
      if (hIdx <= 2 || hIdx === 11) {
        bestActivity = hScore >= 78
          ? 'Ngủ sâu dưỡng tạng phủ, hoặc ghi nhanh ý tưởng chiến lược nếu còn thức.'
          : 'Nên nghỉ ngơi hoàn toàn, tránh thức khuya suy nghĩ căng thẳng.';
      } else if (isClashSelf) {
        bestActivity = `Giờ xung nhẹ với trụ ngày của bạn (${hChi} xung ${natalDayChi}): Nên làm việc thường nhật, tránh ký kết lớn hay tranh luận.`;
      } else if (hScore >= 82) {
        bestActivity = `Khung giờ Vàng (${hScore}đ): Rất tốt để **ký hợp đồng, chuyển khoản, gặp khách hàng/cấp trên, xuất hành** theo hướng ${taiThanDir} hoặc ${hyThanDir}.`;
      } else if (hScore >= 68) {
        bestActivity = `Khung giờ Thuận Hòa (${hScore}đ): Phù hợp giải quyết công việc chuyên môn, trao đổi nhóm và xử lý giấy tờ.`;
      } else {
        bestActivity = `Khung giờ Nên Tĩnh (${hScore}đ): Hợp rà soát lại sổ sách, làm việc độc lập, tránh quyết định tài chính vội vàng.`;
      }

      hoursList.push({
        chiIdx: hIdx,
        chi: hChi,
        canChi: `${hCan} ${hChi}`,
        timeRange: TIME_RANGES[hIdx],
        timeLabel: TIME_LABELS[hIdx],
        canEl: hCanEl,
        chiEl: hChiEl,
        thapThan: hTT.short,
        thapThanFull: hTT.name,
        hoangDaoStar: hStarObj.name,
        hoangDaoShort: hStarObj.short,
        isHoangDao: hStarObj.isHoangDao,
        isDungH,
        isHyH,
        isNobleH,
        isClashSelf,
        score: hScore,
        isCurrent: hIdx === curHourChiIdx,
        status: isClashSelf ? '⚠️ Giờ Xung (Nên Tĩnh)' : (hScore >= 82 ? '🌟 Giờ Đại Cát' : hScore >= 68 ? '☀️ Giờ Thuận Hòa' : '🛡️ Giờ Nên Tĩnh'),
        reasonsText: hReasons.join(' • ') || 'Khí trường bình hòa ổn định',
        bestActivity
      });
    }

    const currentHourObj = hoursList[curHourChiIdx] || hoursList[4];
    const bestHours = [...hoursList].filter(h => h.chiIdx >= 3 && h.chiIdx <= 10 && !h.isClashSelf).sort((a, b) => b.score - a.score).slice(0, 3);
    const remedyDung = KnowledgeBase.REMEDY_BY_ELEMENT[dung1];
    const remedyHy = KnowledgeBase.REMEDY_BY_ELEMENT[hy1];

    // Góc nhìn Lưu Nhật Tử Vi hôm nay
    const yearChiIdx = (y + 8) % 12;
    const birthLunarMonth = tuvi.effectiveLunarMonth || tuvi.lunar.month;
    const birthHourChiIdx = LunarEngine.getHourChiIndex(tuvi.input.cHour ?? tuvi.input.hour);
    const dauQuanChiIdx = (yearChiIdx - (birthLunarMonth - 1) + birthHourChiIdx + 24) % 12;
    const mNatalChiIdx = (dauQuanChiIdx + (lunarToday.month - 1)) % 12;
    const luuNhatChiIdx = (mNatalChiIdx + (lunarToday.day - 1)) % 12;
    const dayPalace = tuvi.palaces[luuNhatChiIdx];
    const [dayLocStar, dayQuyenStar, dayKhoaStar, dayKyStar] = TuViEngine.TU_HOA_NAM_PHAI[dCan];

    // Dự báo nhanh Sóng Vận Khí 7 Ngày Tới (Từ ngày đang chọn -> +6 ngày)
    const WEEKDAY_NAMES = ['Chủ Nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
    const sevenDaysForecast = [];
    for (let offset = 0; offset < 7; offset++) {
      const fJd = jd + offset;
      const [fd, fm, fy] = jdToDate(fJd);
      const fDt = new Date(fy, fm - 1, fd, 12, 0, 0);
      const wName = WEEKDAY_NAMES[fDt.getDay()];
      const fCore = evaluateDayCore(fJd);
      const fIso = `${fy}-${String(fm).padStart(2, '0')}-${String(fd).padStart(2, '0')}`;
      const fPlain = THAP_THAN_PLAIN_MAP[fCore.ttName] || THAP_THAN_PLAIN_MAP['Chính Tài'];

      sevenDaysForecast.push({
        offset,
        isoDate: fIso,
        shortDate: `${String(fd).padStart(2, '0')}/${String(fm).padStart(2, '0')}`,
        weekday: offset === 0 ? 'Đang xem' : wName,
        canChi: `${fCore.cName} ${fCore.bName}`,
        element: `${fCore.cEl}/${fCore.bEl}`,
        score: fCore.sc,
        tag: fPlain.shortTag,
        badge: fCore.sc >= 82 ? '🌟 Đại Cát' : (fCore.sc >= 68 ? '☀️ Thuận' : '🛡️ Tĩnh'),
        color: fCore.sc >= 82 ? '#15803d' : (fCore.sc >= 68 ? '#0284c7' : '#b45309')
      });
    }

    // Lời khuyên hành động theo Thập Thần của ngày hôm nay
    const actionByThapThan = {
      'Chính Tài': 'Thuận lợi thu hồi công nợ, chốt doanh số, rà soát sổ sách tài chính và mua sắm vật dụng thiết thực.',
      'Thiên Tài': 'Cơ hội mở rộng nguồn thu phụ, gặp gỡ khách hàng mới, đàm phán thương mại linh hoạt.',
      'Thực Thần': 'Ngày rất tốt để thưởng thức ẩm thực, sáng tạo ý tưởng mới, chăm sóc sức khỏe và gắn kết bạn bè.',
      'Thương Quan': 'Phát huy tài ăn nói, thuyết trình, marketing, phá vỡ lối mòn cũ; nhưng lưu ý giữ lời nói ôn hòa.',
      'Chính Quan': 'Làm việc nguyên tắc, giải quyết thủ tục hành chính, gặp gỡ cấp trên hoặc ký kết văn bản chuẩn mực.',
      'Thất Sát': 'Giải quyết dứt điểm các việc tồn đọng khó nhằn, rèn luyện thể thao; tránh tranh thắng thua nóng vội.',
      'Chính Ấn': 'Cực tốt để đọc sách, học tập, xin ý kiến bậc trưởng thượng/quý nhân, ký kết giấy tờ nhà đất.',
      'Thiên Ấn': 'Nghiên cứu chuyên sâu, hoạch định chiến lược ngách, thiền định tĩnh tâm.',
      'Tỷ Kiên': 'Hợp tác cùng đồng nghiệp, củng cố đội nhóm, giữ vững lập trường cá nhân.',
      'Kiếp Tài': 'Tích cực giao lưu mở rộng mạng lưới nhưng cẩn trọng giữ chặt hầu bao, không cho vay mượn tiền bạc hôm nay.'
    };

    const todayRealISO = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const selectedISO = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

    return {
      dateISO: selectedISO,
      isRealToday: selectedISO === todayRealISO,
      solarStr: `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`,
      lunarStr: `${lunarToday.day}/${lunarToday.month}/${lunarToday.year} ÂL`,
      canChiDay: `${dCan} ${dChi}`,
      canEl: dCanEl,
      chiEl: dChiEl,
      napAmDay: dNapAm.name,
      napAmMeaning: dNapAm.meaning,
      ttCan: ttCanToday.name,
      ttChi: ttChiToday.name,
      plainTitle: plainTT.plainTitle,
      shortTag: plainTT.shortTag,
      doList: plainTT.doList,
      avoidList: plainTT.avoidList,
      trucName,
      trucInfo,
      dayHoangDaoObj,
      taiThanDir,
      hyThanDir,
      score,
      badge: score >= 82 ? '🌟 Ngày Đại Cát Cá Nhân (Đắc Dụng Hỷ Thần)' : score >= 68 ? '☀️ Ngày Thuận Hòa Ổn Định' : '🛡️ Ngày Phòng Thủ & Tĩnh Tâm',
      shortBadge: score >= 82 ? '🟢 Ngày Đại Cát' : score >= 68 ? '🔵 Ngày Thuận Hòa' : '🟠 Ngày Nên Tĩnh',
      reasons,
      domainScores,
      dung1,
      hy1,
      ky1,
      cuu1,
      luckyColorToday: `${remedyDung.colors.split(',')[0]} (Dụng thần ${dung1}) hoặc ${remedyHy.colors.split(',')[0]} (Hỷ thần ${hy1})`,
      luckyDirToday: `${remedyDung.directions}`,
      luckyNumberToday: `${remedyDung.numbers}`,
      doToday: actionByThapThan[ttCanToday.name] || 'Tập trung hoàn thành mục tiêu trọng tâm trong khung giờ Dụng Thần.',
      avoidToday: `Tránh quyết định bốc đồng vào giờ xung Nhật Chi (${CHI[(natalDayChiIdx + 6) % 12]}) và hạn chế tiếp xúc năng lượng **Kỵ Thần (${ky1})**.`,
      tuviToday: `Cung Lưu Nhật Tử Vi hôm nay nhập cung **${dayPalace.name} (${dayPalace.chi})**, kích hoạt **Lưu Nhật Hóa Lộc (${dayLocStar})**, **Hóa Quyền (${dayQuyenStar})**, **Hóa Khoa (${dayKhoaStar})** và cần lưu tâm **Lưu Nhật Hóa Kỵ (${dayKyStar})**.`,
      dayPalaceName: `${dayPalace.name} (${dayPalace.chi})`,
      dayTuHoa: { loc: dayLocStar, quyen: dayQuyenStar, khoa: dayKhoaStar, ky: dayKyStar },
      currentHourObj,
      hoursList,
      bestHours,
      sevenDaysForecast
    };
  }

  // ==========================================================================
  // MODULE 7: GIEO QUẺ KINH DỊCH MAI HOA & 3 ĐỒNG XU CỔ HỎI VIỆC TỨC THỜI
  // ==========================================================================
  const BAGUA_TRIGRAMS = {
    1: { id: 1, name: 'Càn', symbol: '☰', nature: 'Thiên (Trời)', element: 'Kim', lines: [1, 1, 1], attr: 'Cương kiện, sáng suốt, đứng đầu, viên mãn' },
    2: { id: 2, name: 'Đoài', symbol: '☱', nature: 'Trạch (Đầm/Hồ)', element: 'Kim', lines: [1, 1, 0], attr: 'Vui vẻ, thương thuyết, giao tiếp, tài lộc' },
    3: { id: 3, name: 'Ly', symbol: '☲', nature: 'Hỏa (Lửa/Ánh sáng)', element: 'Hỏa', lines: [1, 0, 1], attr: 'Rực rỡ, văn chương, danh tiếng, minh bạch' },
    4: { id: 4, name: 'Chấn', symbol: '☳', nature: 'Lôi (Sấm)', element: 'Mộc', lines: [1, 0, 0], attr: 'Khởi động, đột phá, quyết đoán, biến chuyển nhanh' },
    5: { id: 5, name: 'Tốn', symbol: '☴', nature: 'Phong (Gió/Cây)', element: 'Mộc', lines: [0, 1, 1], attr: 'Linh hoạt, thẩm thấu, đi xa, thương mại thuận lợi' },
    6: { id: 6, name: 'Khảm', symbol: '☵', nature: 'Thủy (Nước)', element: 'Thủy', lines: [0, 1, 0], attr: 'Trí tuệ sâu sắc, vượt hiểm, kiên trì ẩn nhẫn' },
    7: { id: 7, name: 'Cấn', symbol: '☶', nature: 'Sơn (Núi)', element: 'Thổ', lines: [0, 0, 1], attr: 'Vững chãi, dừng đúng lúc, tích lũy, điền sản' },
    8: { id: 8, name: 'Khôn', symbol: '☷', nature: 'Địa (Đất)', element: 'Thổ', lines: [0, 0, 0], attr: 'Bao dung, nhu thuận, chở che, hậu thuẫn bền bỉ' }
  };

  // Bảng tên chuẩn đầy đủ 64 Quẻ Chu Dịch theo (Thượng Quái 1..8, Hạ Quái 1..8)
  // 1: Càn(Thiên), 2: Đoài(Trạch), 3: Ly(Hỏa), 4: Chấn(Lôi), 5: Tốn(Phong), 6: Khảm(Thủy), 7: Cấn(Sơn), 8: Khôn(Địa)
  const HEXAGRAM_64_NAMES = {
    // Thượng Càn (1)
    '1-1': { num: 1, name: 'Thuần Càn', omen: 'Đại Cát • Nguyên Hanh Lợi Trinh', msg: 'Thời vận đang ở thế rồng bay trên trời, khí lực cực vượng. Rất lợi để khởi sự lớn, lãnh đạo và quyết đoán hành động, nhưng nhớ giữ đức khiêm cung.' },
    '1-2': { num: 10, name: 'Thiên Trạch Lý', omen: 'Trung Cát • Lễ Nghĩa Cẩn Trọng', msg: 'Đi trên đuôi hổ mà không bị cắn nhờ giữ đúng lễ nghĩa và quy trình. Cứ làm đúng pháp luật, giữ chữ tín thì việc khó cũng thành.' },
    '1-3': { num: 13, name: 'Thiên Hỏa Đồng Nhân', omen: 'Đại Cát • Quý Nhân Đồng Lòng', msg: 'Trên trời dưới lửa cùng sáng: báo hiệu sự hợp tác đắc lực, gặp được người cùng chí hướng, làm việc nhóm hoặc liên doanh đại lợi.' },
    '1-4': { num: 25, name: 'Thiên Lôi Vô Vọng', omen: 'Bình Hòa • Thuận Tự Nhiên', msg: 'Hãy hành xử chân thành, thuận theo lẽ tự nhiên, không nên mưu cầu đầu cơ trục lợi ngắn hạn thì sẽ giữ được phúc lộc.' },
    '1-5': { num: 44, name: 'Thiên Phong Cấu', omen: 'Cát Trung Hữu Biến • Cơ Hội Bất Ngờ', msg: 'Có cuộc gặp gỡ hoặc cơ hội bất ngờ tìm đến. Tuy nhiên cần thẩm định kỹ đối tác và điều khoản trước khi cam kết lâu dài.' },
    '1-6': { num: 6, name: 'Thiên Thủy Tụng', omen: 'Cần Thận Trọng • Tránh Tranh Chấp', msg: 'Trời và Nước đi ngược chiều nhau: dễ có bất đồng quan điểm hoặc tranh luận giấy tờ. Nên lấy hòa giải làm đầu, lùi một bước biển rộng trời cao.' },
    '1-7': { num: 33, name: 'Thiên Sơn Độn', omen: 'Phòng Thủ Khôn Ngoan • Bảo Toàn Vốn', msg: 'Nên tạm thời thu mình bảo toàn vốn liếng và năng lượng, tránh đối đầu trực diện, chờ thời cơ chín muồi hơn hãy bung sức.' },
    '1-8': { num: 12, name: 'Thiên Địa Bĩ', omen: 'Trước Khó Sau Thông • Kiên Nhẫn Chờ Thời', msg: 'Hiện tại đang có sự tắc nghẽn tạm thời về thông tin hoặc dòng tiền. Hãy kiên nhẫn chấn chỉnh nội bộ, hết Bĩ ắt sẽ sang Thái!' },

    // Thượng Đoài (2)
    '2-1': { num: 43, name: 'Trạch Thiên Quải', omen: 'Cát Trung Cần Khéo • Quyết Đoán Dứt Khoát', msg: 'Thời điểm cần đưa ra quyết định dứt khoát để cắt bỏ điểm nghẽn cũ, nhưng nên xử lý mềm mỏng ôn hòa thay vì dùng sức ép.' },
    '2-2': { num: 58, name: 'Thuần Đoài', omen: 'Đại Cát • Hỷ Sự & Thương Thuyết Thành Công', msg: 'Hai đầm nước nối liền nhau: không khí vui vẻ, đàm phán thương mại thuận lợi, tin vui tài lộc và nhân duyên cùng tới.' },
    '2-3': { num: 49, name: 'Trạch Hỏa Cách', omen: 'Cát Khi Đổi Mới • Cải Tổ Toàn Diện', msg: 'Đã đến lúc thay đổi phương thức cũ, nâng cấp mô hình kinh doanh hoặc làm mới bản thân để đón vận hội lớn.' },
    '2-4': { num: 17, name: 'Trạch Lôi Tùy', omen: 'Trung Cát • Linh Hoạt Thuận Thời', msg: 'Biết lắng nghe thị trường và đi theo người tài đức thì mọi việc đều hanh thông, không nên cố chấp bảo thủ.' },
    '2-5': { num: 28, name: 'Trạch Phong Đại Quá', omen: 'Cần Giữ Cân Bằng • Tránh Quá Tải', msg: 'Cây cột cái đang chịu lực lớn: công việc hoặc tài chính đang gánh vác nhiều, nên chia sẻ áp lực và có điểm tựa vững chắc.' },
    '2-6': { num: 47, name: 'Trạch Thủy Khốn', omen: 'Thử Thách Nội Lực • Giữ Vững Niềm Tin', msg: 'Đầm cạn nước tạm thời: không nên nóng vội vay mượn hay mạo hiểm; hãy tu dưỡng chuyên môn, quý nhân sẽ sớm xuất hiện.' },
    '2-7': { num: 31, name: 'Trạch Sơn Hàm', omen: 'Thượng Cát • Cảm Ứng Nhân Duyên & Hợp Tác', msg: 'Núi và đầm giao cảm tự nhiên: cực tốt cho tình duyên, cưới hỏi, thuyết phục khách hàng và kết nối đối tác tâm đầu ý hợp.' },
    '2-8': { num: 45, name: 'Trạch Địa Tụy', omen: 'Đại Cát • Nhân Tài & Tài Lộc Hội Tụ', msg: 'Đầm nước trên mặt đất: khách hàng, dòng tiền và quý nhân đang tụ hội về phía bạn, rất lợi cho mở rộng mạng lưới.' },

    // Thượng Ly (3)
    '3-1': { num: 14, name: 'Hỏa Thiên Đại Hữu', omen: 'Thượng Thượng Đại Cát • Tài Lộc Rực Rỡ', msg: 'Mặt trời chiếu sáng giữa bầu trời: vạn vật quy tụ, tài lộc, uy tín và danh tiếng đều thu hoạch viên mãn.' },
    '3-2': { num: 38, name: 'Hỏa Trạch Khuê', omen: 'Bình Hòa • Dị Trung Cầu Đồng', msg: 'Lửa bốc lên, nước đầm chảy xuống: tuy ban đầu ý kiến khác biệt nhưng nếu tôn trọng điểm riêng và giữ mục tiêu chung thì việc nhỏ vẫn thành.' },
    '3-3': { num: 30, name: 'Thuần Ly', omen: 'Đại Cát Văn Chương • Quang Minh Chính Đại', msg: 'Ánh sáng nhân đôi: rất lợi cho thi cử, truyền thông, thương hiệu, ký kết minh bạch và phát triển trí tuệ.' },
    '3-4': { num: 21, name: 'Hỏa Lôi Phệ Hạp', omen: 'Cát Sau Khi Giải Quyết Chướng Ngại', msg: 'Cần xử lý dứt điểm một vướng mắc pháp lý, công nợ hoặc quy trình đang kẹt ở giữa thì công việc sẽ thông suốt.' },
    '3-5': { num: 50, name: 'Hỏa Phong Đỉnh', omen: 'Đại Cát • Đổi Mới & Vững Như Chân Đỉnh', msg: 'Vạc vàng luyện đan: rất tốt để lập dự án mới, nhận chức vụ mới hoặc hợp tác ba bên vững chắc.' },
    '3-6': { num: 64, name: 'Hỏa Thủy Vị Tế', omen: 'Chờ Đợi Chín Muồi • Sắp Thành Công', msg: 'Mọi thứ đang ở chặng chuẩn bị cuối cùng trước khi vượt sông. Đừng nóng vội đốt cháy giai đoạn, chuẩn bị kỹ thêm một nhịp sẽ thắng lớn.' },
    '3-7': { num: 56, name: 'Hỏa Sơn Lữ', omen: 'Lợi Đi Xa & Linh Hoạt Ngắn Hạn', msg: 'Lửa cháy trên núi: thuận lợi cho công tác xa, thương mại lưu động, du lịch hoặc các dự án ngắn hạn xoay vòng nhanh.' },
    '3-8': { num: 35, name: 'Hỏa Địa Tấn', omen: 'Thượng Cát • Mặt Trời Mọc Lên Cao', msg: 'Ánh dương bừng sáng trên mặt đất: công danh thăng tiến nhanh, được cấp trên trọng dụng và trao thưởng xứng đáng.' },

    // Thượng Chấn (4)
    '4-1': { num: 34, name: 'Lôi Thiên Đại Tráng', omen: 'Đại Cát • Khí Thế Hùng Mạnh', msg: 'Sấm vang trên trời, dương khí thịnh vượng: thuận lợi mở rộng quy mô, khẳng định vị thế nhưng tránh nóng nảy chủ quan.' },
    '4-2': { num: 54, name: 'Lôi Trạch Quy Muội', omen: 'Cần Thận Trọng • Không Nên Đốt Cháy Giai Đoạn', msg: 'Hãy đi đúng trình tự từ nhỏ đến lớn, kiểm tra kỹ các cam kết hợp tác trước khi đặt bút ký.' },
    '4-3': { num: 55, name: 'Lôi Hỏa Phong', omen: 'Đại Cát • Thu Hoạch Mùa Vàng Phồn Thịnh', msg: 'Sấm chớp cùng tới tạo thanh thế lớn: tài lộc dồi dào, doanh thu bùng nổ, nên tranh thủ lúc vận đang thịnh để tích lũy.' },
    '4-4': { num: 51, name: 'Thuần Chấn', omen: 'Chấn Động Khởi Phát • Bình Tĩnh Thắng Lớn', msg: 'Tiếng sấm vang rền làm thức tỉnh vạn vật: có biến chuyển nhanh, chỉ cần giữ tâm thế điềm tĩnh tự tin thì sẽ nắm bắt được cơ hội vàng.' },
    '4-5': { num: 32, name: 'Lôi Phong Hằng', omen: 'Thượng Cát • Bền Bỉ Lâu Dài', msg: 'Sấm và gió nương tựa nhau lâu bền: cực tốt cho hôn nhân bền chặt, hợp đồng dài hạn và công việc kinh doanh truyền thống.' },
    '4-6': { num: 40, name: 'Lôi Thủy Giải', omen: 'Cát Tường • Tháo Gỡ Mọi Nút Thắt', msg: 'Mưa xuân sấm dậy: mọi áp lực, hiểu lầm hay bế tắc trước đó đều được giải tỏa nhanh chóng.' },
    '4-7': { num: 62, name: 'Lôi Sơn Tiểu Quá', omen: 'Trung Cát • Việc Nhỏ Thành, Việc Lớn Cẩn Trọng', msg: 'Chim nhỏ bay qua núi: lúc này nên khiêm tốn, chăm chút từng chi tiết nhỏ và quản lý chi tiêu chặt chẽ sẽ rất an toàn.' },
    '4-8': { num: 16, name: 'Lôi Địa Dự', omen: 'Đại Cát • Hoan Hỉ & Chuẩn Bị Chu Đáo', msg: 'Sấm nổ trên mặt đất báo hiệu mùa xuân tới: tinh thần phấn chấn, có quý nhân trợ lực, càng chuẩn bị sẵn sàng càng đại thắng.' },

    // Thượng Tốn (5)
    '5-1': { num: 9, name: 'Phong Thiên Tiểu Súc', omen: 'Trung Cát • Tích Tiểu Thành Đại', msg: 'Mây lành đang tụ lại: nên kiên trì tích lũy nguồn vốn và hoàn thiện sản phẩm, chỉ ít thời gian nữa mưa lành sẽ đổ xuống.' },
    '5-2': { num: 61, name: 'Phong Trạch Trung Phu', omen: 'Đại Cát • Chữ Tín Cảm Hóa Lòng Người', msg: 'Gió thổi trên mặt hồ trong vắt: lấy sự chân thành và uy tín làm gốc thì mọi cuộc đàm phán, ký kết đều thành tựu mỹ mãn.' },
    '5-3': { num: 37, name: 'Phong Hỏa Gia Nhân', omen: 'Đại Cát • Gia Đạo Hưng Thịnh & Nội Bộ Vững', msg: 'Lửa ấm trong nhà làm gió thổi lan tỏa: gia đình hòa thuận, đội ngũ nội bộ đoàn kết một lòng giúp tài lộc tự nhiên sinh sôi.' },
    '5-4': { num: 42, name: 'Phong Lôi Ích', omen: 'Đại Cát • Tăng Trưởng Bứt Phá', msg: 'Gió thổi sấm rền tương trợ lẫn nhau: rất lợi cho việc đầu tư mở rộng, xuất hành, ký kết hợp đồng và cầu tài.' },
    '5-5': { num: 57, name: 'Thuần Tốn', omen: 'Trung Cát • Thuận Gió Đẩy Thuyền', msg: 'Gió thổi liên tiếp nhẹ nhàng mà thấm sâu: hãy khéo léo mềm mỏng và bám sát mục tiêu, kết quả sẽ rất tốt đẹp.' },
    '5-6': { num: 59, name: 'Phong Thủy Hoán', omen: 'Cát Lợi • Khơi Thông Bế Tắc & Vượt Biển Lớn', msg: 'Gió thổi trên mặt nước làm tan băng giá: mọi hiểu lầm được hóa giải, rất lợi cho việc đi xa, xuất nhập khẩu hoặc mở rộng thị trường.' },
    '5-7': { num: 53, name: 'Phong Sơn Tiệm', omen: 'Thượng Cát • Tiến Bước Vững Chãi Từng Nấc', msg: 'Cây mọc trên núi cao lớn dần theo năm tháng: sự nghiệp và tình duyên tiến triển tuần tự, càng về sau càng vững bền.' },
    '5-8': { num: 20, name: 'Phong Địa Quan', omen: 'Bình Hòa • Quan Sát Toàn Cục Trước Khi Hành Động', msg: 'Gió lướt trên mặt đất: thời điểm tuyệt vời để khảo sát thị trường, học hỏi kinh nghiệm và nhìn nhận rõ bản chất sự việc.' },

    // Thượng Khảm (6)
    '6-1': { num: 5, name: 'Thủy Thiên Nhu', omen: 'Trung Cát • Kiên Nhẫn Đợi Thời', msg: 'Mây tụ trên trời chờ mưa xuống: việc lớn không nên vội, cứ ăn uống bồi dưỡng nội lực, thời cơ đến ắt thành.' },
    '6-2': { num: 60, name: 'Thủy Trạch Tiết', omen: 'Trung Cát • Điều Độ & Giữ Kỷ Luật', msg: 'Nước trong đầm có bờ ngăn vừa vặn: biết tiết chế chi tiêu và đặt ra quy tắc rõ ràng sẽ giữ được lợi nhuận lâu dài.' },
    '6-3': { num: 63, name: 'Thủy Hỏa Ký Tế', omen: 'Đại Cát • Việc Đã Thành Tựu', msg: 'Nước lửa giao hòa đúng vị trí: công việc bạn đang hỏi đã đủ điều kiện thành công, chỉ cần duy trì sự cẩn trọng ở bước cuối.' },
    '6-4': { num: 3, name: 'Thủy Lôi Truân', omen: 'Khởi Đầu Thử Thách • Sau Sẽ Hanh Thông', msg: 'Mầm non mới nhú xuyên qua lớp đất cứng: vạn sự khởi đầu nan, hãy kiên định và tìm thêm người trợ lực thì tương lai rất sáng.' },
    '6-5': { num: 48, name: 'Thủy Phong Tỉnh', omen: 'Cát Ổn Định • Nguồn Nước Giếng Không Bao Giờ Cạn', msg: 'Giếng nước mát lành nuôi dưỡng muôn người: hãy tập trung vào giá trị cốt lõi và chăm sóc khách hàng cũ, nguồn thu sẽ chảy đều đặn.' },
    '6-6': { num: 29, name: 'Thuần Khảm', omen: 'Rèn Luyện Bản Lĩnh • Lấy Trí Tuệ Vượt Hiểm', msg: 'Nước chảy qua ghềnh thác nhưng vẫn giữ lòng chân thật: hãy cẩn trọng quản trị rủi ro và đi từng bước chắc chắn.' },
    '6-7': { num: 39, name: 'Thủy Sơn Kiển', omen: 'Tạm Dừng Đổi Hướng • Tìm Quý Nhân Tây Nam', msg: 'Trước mặt có núi cao nước sâu: không nên đi thẳng một mình, hãy xoay chuyển phương án và nhờ bậc trưởng thượng chỉ dẫn.' },
    '6-8': { num: 8, name: 'Thủy Địa Tỷ', omen: 'Đại Cát • Đoàn Kết Tương Thân Tương Ái', msg: 'Nước thấm hòa vào đất: cực kỳ tốt để kết giao bạn bè, xây dựng liên minh, tìm kiếm đối tác trung thành và mở rộng khách hàng.' },

    // Thượng Cấn (7)
    '7-1': { num: 26, name: 'Sơn Thiên Đại Súc', omen: 'Đại Cát • Tích Lũy Lớn Thành Nghiệp Lớn', msg: 'Núi giữ khí trời: cực tốt cho tích lũy bất động sản, tài chính, học thuật và chuẩn bị cho bước nhảy vọt lớn.' },
    '7-2': { num: 41, name: 'Sơn Trạch Tổn', omen: 'Trước Giảm Sau Tăng • Đầu Tư Dài Hạn', msg: 'Bớt phần dư thừa bên dưới để bồi đắp phần trên: chấp nhận chi phí đầu tư hoặc nhường bước ban đầu sẽ thu về thành quả lớn về sau.' },
    '7-3': { num: 22, name: 'Sơn Hỏa Bí', omen: 'Trung Cát • Văn Hóa, Nghệ Thuật & Thương Hiệu Đẹp', msg: 'Ánh lửa chiếu sáng chân núi: rất lợi cho việc làm đẹp hình ảnh, thiết kế, văn hóa, lễ nghi và các giao dịch vừa phải.' },
    '7-4': { num: 27, name: 'Sơn Lôi Di', omen: 'Cát Tường • Dưỡng Sinh & Cẩn Trọng Lời Nói', msg: 'Chăm sóc sức khỏe, bồi dưỡng tri thức và giữ lời nói chuẩn mực sẽ mang lại phúc lộc bền vững.' },
    '7-5': { num: 18, name: 'Sơn Phong Cổ', omen: 'Cát Khi Chấn Chỉnh • Sửa Cũ Đổi Mới', msg: 'Hãy dũng cảm rà soát và khắc phục những tồn đọng cũ trong quản lý hoặc sức khỏe, sau khi chỉnh đốn sẽ phát triển rất mạnh.' },
    '7-6': { num: 4, name: 'Sơn Thủy Mông', omen: 'Bình Hòa • Học Hỏi Chuyên Gia Khai Mở Trí Tuệ', msg: 'Suối nguồn mới chảy ra từ chân núi: nếu còn băn khoăn chưa rõ, hãy tham khảo ý kiến chuyên gia hoặc tìm hiểu kỹ thông tin trước khi làm.' },
    '7-7': { num: 52, name: 'Thuần Cấn', omen: 'An Tĩnh Vững Vàng • Biết Dừng Đúng Lúc', msg: 'Hai ngọn núi đứng yên: thời điểm nên giữ nguyên hiện trạng, tĩnh tâm suy xét, không nên chạy theo đám đông ồn ào.' },
    '7-8': { num: 23, name: 'Sơn Địa Bác', omen: 'Nên Tĩnh Dưỡng & Giữ Gốc', msg: 'Thời điểm này nên củng cố nền móng, chăm sóc sức khỏe và bảo vệ tài sản cốt lõi, chờ chu kỳ mới.' },

    // Thượng Khôn (8)
    '8-1': { num: 11, name: 'Địa Thiên Thái', omen: 'Thượng Thượng Đại Cát • Tam Dương Khai Thái', msg: 'Trời đất giao hòa, âm dương thông suốt, tiểu nhân lui bước, quân tử đắc thời! Cầu tài đắc tài, cầu quan đắc quan, mưu sự viên mãn.' },
    '8-2': { num: 19, name: 'Địa Trạch Lâm', omen: 'Đại Cát • Vận Hội Đang Tới Gần', msg: 'Đất cao nhìn xuống đầm nước: dương khí đang lớn mạnh, rất lợi cho việc quản lý, mở rộng kinh doanh và đón nhận tin vui.' },
    '8-3': { num: 36, name: 'Địa Hỏa Minh Di', omen: 'Giữ Mình Khôn Ngoan • Ẩn Tài Chờ Thời', msg: 'Ánh sáng tạm ẩn trong lòng đất: nên khiêm nhường, giữ kín kế hoạch kinh doanh và kiên trì vượt qua giai đoạn thử thách ngắn hạn.' },
    '8-4': { num: 24, name: 'Địa Lôi Phục', omen: 'Cát Khí Phục Hồi • Khởi Đầu Mới Tốt Đẹp', msg: 'Nhất dương sinh nơi lòng đất: sau giai đoạn trầm lắng, vận hội mới và nguồn thu mới đang bắt đầu nảy mầm quay trở lại.' },
    '8-5': { num: 46, name: 'Địa Phong Thăng', omen: 'Thượng Cát • Thăng Tiến Từng Bước Vững Chắc', msg: 'Cây gỗ lớn vươn lên từ lòng đất: công danh sự nghiệp và tích lũy tài chính tiến lên vững vàng, gặp quý nhân phương Nam nâng đỡ.' },
    '8-6': { num: 7, name: 'Địa Thủy Sư', omen: 'Trung Cát • Kỷ Luật Thép & Tổ Chức Chặt Chẽ', msg: 'Nước ngầm trong lòng đất: muốn thành công lớn cần có người dẫn dắt giàu kinh nghiệm và kỷ luật đội ngũ nghiêm minh.' },
    '8-7': { num: 15, name: 'Địa Sơn Khiêm', omen: 'Đại Cát • Lục Hào Giai Cát (Khiêm Cung Vạn Sự Thành)', msg: 'Núi cao mà ẩn mình dưới đất: quẻ duy nhất trong 64 quẻ cả 6 hào đều Cát! Càng khiêm tốn lễ độ, lộc tài và quý nhân càng tự tìm đến.' },
    '8-8': { num: 2, name: 'Thuần Khôn', omen: 'Đại Cát • Đức Dày Chở Vật & Hậu Thuẫn Vững Bền', msg: 'Đất mẹ bao dung: thuận lợi khi đóng vai trò hậu phương, tích lũy bất động sản, làm việc thiện lành và đồng hành cùng người dẫn đầu.' }
  };

  function getHexagramInfo(upperId, lowerId) {
    const key = `${upperId}-${lowerId}`;
    if (HEXAGRAM_64_NAMES[key]) return HEXAGRAM_64_NAMES[key];
    const u = BAGUA_TRIGRAMS[upperId];
    const l = BAGUA_TRIGRAMS[lowerId];
    return {
      num: 0,
      name: `${u.nature.split(' ')[0]} ${l.nature.split(' ')[0]} (${u.name} ${l.name})`,
      omen: 'Quẻ Biến Hóa Linh Hoạt • Xét Thể Dụng Sinh Khắc',
      msg: `Thượng quái là **${u.name} (${u.nature} - ${u.element})** chủ về *${u.attr.toLowerCase()}*, kết hợp Hạ quái là **${l.name} (${l.nature} - ${l.element})** chủ về *${l.attr.toLowerCase()}*. Sự việc chuyển biến theo tương quan Ngũ Hành giữa Quẻ Thể và Quẻ Dụng.`
    };
  }

  function evaluateTheDungRelation(theEl, dungEl) {
    const GEN = { 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim', 'Kim': 'Thủy', 'Thủy': 'Mộc' };
    const CTRL = { 'Mộc': 'Thổ', 'Thổ': 'Thủy', 'Thủy': 'Hỏa', 'Hỏa': 'Kim', 'Kim': 'Mộc' };
    if (GEN[dungEl] === theEl) {
      return { rank: 'Đại Cát (Dụng Sinh Thể)', scoreBonus: 18, desc: `Quẻ Dụng (**${dungEl}**) tương sinh cho Quẻ Thể (**${theEl}**): Ngoại cảnh, đối tác và thời cuộc tự tìm đến nâng đỡ bạn. Việc cầu mưu rất dễ thành tựu, ít tốn sức mà thu lợi lớn!` };
    }
    if (theEl === dungEl) {
      return { rank: 'Thượng Cát (Thể Dụng Tỷ Hòa)', scoreBonus: 12, desc: `Quẻ Thể (**${theEl}**) và Quẻ Dụng (**${dungEl}**) đồng hành Tỷ Hòa: Đôi bên cùng có lợi, dễ tìm được tiếng nói chung, có bạn bè/quý nhân đồng hành hỗ trợ.` };
    }
    if (CTRL[theEl] === dungEl) {
      return { rank: 'Trung Cát (Thể Khắc Dụng)', scoreBonus: 6, desc: `Quẻ Thể (**${theEl}**) chế phục được Quẻ Dụng (**${dungEl}**): Bạn hoàn toàn làm chủ tình hình. Tuy cần chủ động bỏ công sức và thời gian thực chiến nhưng kết quả cuối cùng sẽ thuộc về tay bạn.` };
    }
    if (GEN[theEl] === dungEl) {
      return { rank: 'Cần Cân Nhắc (Thể Sinh Dụng - Tiết Khí)', scoreBonus: -6, desc: `Quẻ Thể (**${theEl}**) sinh xuất cho Quẻ Dụng (**${dungEl}**): Báo hiệu việc này sẽ khiến bạn hao tâm tổn sức hoặc chi phí đầu tư nhiều hơn dự kiến ban đầu. Cần tính kỹ bài toán thu - chi.` };
    }
    return { rank: 'Cần Thận Trọng (Dụng Khắc Thể)', scoreBonus: -12, desc: `Quẻ Dụng (**${dungEl}**) khắc Quẻ Thể (**${theEl}**): Sức ép từ hoàn cảnh bên ngoài hoặc đối thủ hiện khá lớn. Không nên cưỡng cầu gấp gáp; hãy dùng hành **1 Dụng Thần** của bản mệnh để thông quan hóa giải.` };
  }

  function castIChingHexagram(bazi, question = '', topic = 'wealth', method = 'maihoa', seedOffset = 0, customNumbers = null) {
    const now = new Date();
    const y = now.getFullYear(), m = now.getMonth() + 1, d = now.getDate();
    const lunar = LunarEngine.solarToLunar(d, m, y, 7);
    const yearChiNum = ((lunar.year + 8) % 12) + 1;
    const hourChiNum = LunarEngine.getHourChiIndex(now.getHours()) + 1;
    const qLen = (question || 'Hỏi việc cát hung').trim().length;

    let upperId, lowerId, movingLine, sumTotal;
    if (method === 'numbers' && Array.isArray(customNumbers) && customNumbers.length >= 3) {
      const n1 = Math.max(1, Math.abs(parseInt(customNumbers[0], 10) || 168));
      const n2 = Math.max(1, Math.abs(parseInt(customNumbers[1], 10) || 389));
      const n3 = Math.max(1, Math.abs(parseInt(customNumbers[2], 10) || 68));
      upperId = (n1 % 8) || 8;
      lowerId = (n2 % 8) || 8;
      movingLine = ((n1 + n2 + n3) % 6) || 6;
      sumTotal = n1 + n2 + n3;
    } else {
      const sumUpper = yearChiNum + lunar.month + lunar.day + qLen + seedOffset;
      sumTotal = sumUpper + hourChiNum + (method === 'coins' ? 7 : 0);
      upperId = (sumUpper % 8) || 8;
      lowerId = (sumTotal % 8) || 8;
      movingLine = (sumTotal % 6) || 6; // Hào động từ 1 (Sơ) đến 6 (Thượng)
    }

    const upperTrig = BAGUA_TRIGRAMS[upperId];
    const lowerTrig = BAGUA_TRIGRAMS[lowerId];
    const mainLines = [...lowerTrig.lines, ...upperTrig.lines]; // Hào 1 -> Hào 6

    // Quẻ Biến: Đảo âm dương tại hào động (movingLine - 1)
    const changedLines = [...mainLines];
    changedLines[movingLine - 1] = changedLines[movingLine - 1] === 1 ? 0 : 1;

    const findTrigByLines = (arr3) => {
      return Object.values(BAGUA_TRIGRAMS).find(t => t.lines[0] === arr3[0] && t.lines[1] === arr3[1] && t.lines[2] === arr3[2]) || BAGUA_TRIGRAMS[1];
    };

    const changedLowerTrig = findTrigByLines(changedLines.slice(0, 3));
    const changedUpperTrig = findTrigByLines(changedLines.slice(3, 6));

    // Quẻ Hổ (Hỗ Quái): Hạ quái lấy hào 2,3,4; Thượng quái lấy hào 3,4,5
    const mutualLowerTrig = findTrigByLines([mainLines[1], mainLines[2], mainLines[3]]);
    const mutualUpperTrig = findTrigByLines([mainLines[2], mainLines[3], mainLines[4]]);

    // Định Quẻ Thể (không có hào động) và Quẻ Dụng (có hào động)
    const isMovingInLower = movingLine <= 3;
    const theTrig = isMovingInLower ? upperTrig : lowerTrig;
    const dungTrig = isMovingInLower ? lowerTrig : upperTrig;
    const bienDungTrig = isMovingInLower ? changedLowerTrig : changedUpperTrig;

    const relInitial = evaluateTheDungRelation(theTrig.element, dungTrig.element);
    const relFinal = evaluateTheDungRelation(theTrig.element, bienDungTrig.element);

    const dungThan1 = bazi.schools.phuUc.dungThan[0];
    const hyThan1 = bazi.schools.phuUc.hyThan[0] || dungThan1;

    let finalScore = 70 + relInitial.scoreBonus * 0.4 + relFinal.scoreBonus * 0.6;
    const isAlignedWithBaziDung = (bienDungTrig.element === dungThan1 || bienDungTrig.element === hyThan1 || theTrig.element === dungThan1);
    if (isAlignedWithBaziDung) finalScore += 8;
    finalScore = Math.max(45, Math.min(98, Math.round(finalScore)));

    const mainHexInfo = getHexagramInfo(upperId, lowerId);
    const mutualHexInfo = getHexagramInfo(mutualUpperTrig.id, mutualLowerTrig.id);
    const changedHexInfo = getHexagramInfo(changedUpperTrig.id, changedLowerTrig.id);

    // Giải mã chi tiết Hào Động (Hào 1 -> Hào 6)
    const isMovingYang = mainLines[movingLine - 1] === 1;
    const yaoPositionNames = [
      'Hào 1 (Sơ ' + (isMovingYang ? 'Cửu' : 'Lục') + ')',
      'Hào 2 (' + (isMovingYang ? 'Cửu' : 'Lục') + ' Nhị)',
      'Hào 3 (' + (isMovingYang ? 'Cửu' : 'Lục') + ' Tam)',
      'Hào 4 (' + (isMovingYang ? 'Cửu' : 'Lục') + ' Tứ)',
      'Hào 5 (' + (isMovingYang ? 'Cửu' : 'Lục') + ' Ngũ - Ngôi Chí Tôn)',
      'Hào 6 (Thượng ' + (isMovingYang ? 'Cửu' : 'Lục') + ')'
    ];
    const yaoStageGuidance = {
      1: 'Sự việc mới đang ở giai đoạn **khởi mầm ban đầu (Hào Sơ)**. Đừng vội phô trương thanh thế hay đầu tư tất tay ngay lập tức; hãy chuẩn bị kỹ nền tảng, giấy tờ và khảo sát thực tế thì bước tiếp theo sẽ rất vững.',
      2: 'Hào 2 đắc vị **Trung Chính ở Nội Quái**: Bạn đang có nội lực tốt và người đồng hành đáng tin cậy ở gần. Hãy tự tin triển khai kế hoạch theo đúng chuyên môn của mình.',
      3: 'Hào 3 nằm ở **ranh giới chuyển giao từ Nội Quái sang Ngoại Quái**: Đây là khúc cua quan trọng, cần tỉnh táo kiểm tra kỹ rủi ro trước khi bước sang giai đoạn mở rộng.',
      4: 'Hào 4 đã bước sang **Ngoại Quái (tiếp cận cấp trên / thị trường lớn)**: Hãy giữ thái độ mềm mỏng, khéo léo ngoại giao và tranh thủ sự ủng hộ của quý nhân.',
      5: 'Hào 5 là **Ngôi Cửu Ngũ Chí Tôn đắc trung đắc chính**: Thời cơ vàng đang nằm trong tay bạn! Hãy quyết đoán nắm quyền chủ động, chốt giao dịch hoặc đưa ra quyết sách trọng đại.',
      6: 'Hào 6 là **Hào Thượng (giai đoạn cuối của chu kỳ)**: Sự việc đã đi đến đỉnh điểm hoặc sắp sang trang mới. Nguyên tắc vàng lúc này là *"Biết đủ, thu hoạch thành quả an toàn, tránh tham lam kéo dài quá mức"*.'
    };
    const isProperPos = (movingLine % 2 === 1 && isMovingYang) || (movingLine % 2 === 0 && !isMovingYang);
    const movingLineDetail = {
      lineNum: movingLine,
      title: `${yaoPositionNames[movingLine - 1]} — ${isProperPos ? 'Đắc Chính Vị (Thuận Lý)' : 'Biến Hóa Linh Hoạt'}`,
      changeType: isMovingYang ? 'Dương động biến Âm (Cương chuyển Nhu)' : 'Âm động biến Dương (Nhu chuyển Cương)',
      stageMeaning: yaoStageGuidance[movingLine]
    };

    // Dự báo Ứng Kỳ Mai Hoa (Khi nào sự việc ứng nghiệm)
    const totalQuaiCount = upperId + lowerId + movingLine;
    const elementBranchMap = {
      'Kim': 'Thân, Dậu (hoặc tháng 7, 8 ÂL)',
      'Mộc': 'Dần, Mão (hoặc tháng 1, 2 ÂL)',
      'Thủy': 'Hợi, Tý (hoặc tháng 10, 11 ÂL)',
      'Hỏa': 'Tỵ, Ngọ (hoặc tháng 4, 5 ÂL)',
      'Thổ': 'Thìn, Tuất, Sửu, Mùi (các ngày/tháng Tứ Quý)'
    };
    const targetActiveEl = finalScore >= 68 ? bienDungTrig.element : dungThan1;
    const ungKyPrediction = {
      numberCycle: totalQuaiCount,
      fastDays: `${Math.max(3, Math.round(totalQuaiCount / 2))} đến ${totalQuaiCount} ngày tới`,
      mediumWeeks: `Khoảng ${Math.max(1, Math.round(totalQuaiCount / 3))} tuần hoặc ${totalQuaiCount} tháng (với dự án dài hạn)`,
      auspiciousBranches: elementBranchMap[targetActiveEl] || 'Thìn, Tỵ, Ngọ',
      targetActiveEl,
      summary: `Theo phép tính **Ứng Kỳ Mai Hoa Dịch Số** (Tổng số quẻ Chủ + Hào động = **${totalQuaiCount}**), sự việc bạn hỏi sẽ thấy rõ kết quả hoặc bước ngoặt trong vòng **${Math.max(3, Math.round(totalQuaiCount / 2))} – ${totalQuaiCount} ngày tới**, đặc biệt thuận lợi khi rơi vào **ngày hoặc tháng hành ${targetActiveEl} (${elementBranchMap[targetActiveEl]})**!`
    };

    // Lời khuyên thực chiến theo từng chủ đề hỏi
    const topicAdviceMap = {
      wealth: finalScore >= 75
        ? `💰 **Về Tài Lộc & Đầu Tư:** Quẻ báo **Sinh Khí Tài Vượng (${relFinal.rank})**. Dòng tiền có xu hướng chảy về túi bạn; có thể tiến hành ký kết, chốt lời hoặc xuống tiền theo lộ trình đã định.`
        : `💰 **Về Tài Lộc & Đầu Tư:** Quẻ nhắc cần **Quản Trị Vốn Chặt Chẽ (${relFinal.rank})**. Tránh cho vay mượn hoặc dùng đòn bẩy cao lúc này; ưu tiên giữ tiền mặt và chia nhỏ khoản đầu tư.`,
      career: finalScore >= 75
        ? `🏛️ **Về Công Danh & Sự Nghiệp:** Thời vận đang ủng hộ bạn khẳng định năng lực. Rất lợi cho việc phỏng vấn, đề xuất thăng chức, mở rộng dự án hoặc gặp gỡ lãnh đạo.`
        : `🏛️ **Về Công Danh & Sự Nghiệp:** Nên lấy sự ổn định và hoàn thiện quy trình làm trọng tâm. Tránh tranh luận gay gắt nơi công sở; hãy để kết quả công việc lên tiếng.`,
      love: finalScore >= 75
        ? `💞 **Về Tình Duyên & Gia Đạo:** Khí trường cảm ứng hòa hợp ấm áp. Đôi lứa dễ thấu hiểu, người độc thân dễ gặp nhân duyên tốt lành qua công việc hoặc bạn bè giới thiệu.`
        : `💞 **Về Tình Duyên & Gia Đạo:** Cần lắng nghe và nhường nhịn nhau nhiều hơn, tránh để áp lực công việc bên ngoài làm ảnh hưởng đến không khí gia đình.`,
      property: finalScore >= 75
        ? `🏠 **Về Nhà Đất & Hợp Đồng:** Quẻ tốt cho giao dịch bất động sản, thuê mặt bằng hoặc ký kết văn bản pháp lý. Nhớ chọn giờ **Dụng Thần (${dungThan1})** để đặt bút ký.`
        : `🏠 **Về Nhà Đất & Hợp Đồng:** Cần rà soát kỹ pháp lý, quy hoạch và các điều khoản phạt hợp đồng trước khi đặt cọc để tránh phát sinh chi phí ẩn.`,
      health: finalScore >= 75
        ? `🧘 **Về Sức Khỏe & Xuất Hành:** Tinh thần và thể lực phục hồi tốt, xuất hành đi xa bình an thuận lợi, gặp thầy gặp thuốc.`
        : `🧘 **Về Sức Khỏe & Xuất Hành:** Chú ý nghỉ ngơi đúng giờ, tránh thức khuya suy nghĩ quá độ; khi đi xa nên kiểm tra kỹ phương tiện và lịch trình.`
    };

    return {
      question: question.trim() || 'Xem vận trình công việc & quyết định sắp tới có cát lợi không?',
      topic,
      method,
      customNumbers: method === 'numbers' && Array.isArray(customNumbers) ? customNumbers : [168, 389, 68],
      methodLabel: method === 'coins' ? '🪙 Gieo 3 Đồng Xu Cổ Lục Hào' : (method === 'numbers' ? '🔢 Khởi Quẻ Theo 3 Con Số Ngẫu Nhiên' : '🌸 Mai Hoa Dịch Số Khởi Theo Giờ Động Tâm'),
      castTimeStr: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} (${d}/${m}/${y})`,
      movingLine,
      movingLineDetail,
      ungKyPrediction,
      topicAdvice: topicAdviceMap[topic] || topicAdviceMap.wealth,
      mainLines,
      changedLines,
      upperTrig,
      lowerTrig,
      changedUpperTrig,
      changedLowerTrig,
      mutualUpperTrig,
      mutualLowerTrig,
      mainHexInfo,
      mutualHexInfo,
      changedHexInfo,
      theTrig,
      dungTrig,
      bienDungTrig,
      relInitial,
      relFinal,
      dungThan1,
      hyThan1,
      isAlignedWithBaziDung,
      finalScore,
      verdict: finalScore >= 80 ? '🌟 THƯỢNG CÁT • NÊN TIẾN HÀNH NGAY' : finalScore >= 68 ? '✅ TRUNG CÁT • THUẬN LỢI KHI CHUẨN BỊ KỸ' : '🛡️ THẬN TRỌNG • NÊN CHỜ THỜI HOẶC DÙNG DỤNG THẦN HÓA GIẢI'
    };
  }

  // ==========================================================================
  // MODULE 8: MA TRẬN NGŨ HÀNH TỦ HỒ SƠ GIA ĐÌNH & TƯƠNG TÁC TỪNG CẶP TRONG NHÀ
  // ==========================================================================
  function analyzeFamilyHarmonyMatrix(vaultProfiles, currentBazi, currentTuVi, customFamilyList = null) {
    // Kết hợp hồ sơ hiện tại với danh sách tùy chỉnh hoặc Tủ Hồ Sơ Gia Đình (loại bỏ trùng tên)
    const rawList = [
      {
        name: currentBazi.input.name + ' (Đang xem)',
        cleanName: currentBazi.input.name,
        role: '👑 Chủ sự / Bản thân',
        gender: currentBazi.input.gender,
        date: `${currentBazi.input.year}-${String(currentBazi.input.month).padStart(2, '0')}-${String(currentBazi.input.day).padStart(2, '0')}`,
        time: `${String(currentBazi.input.hour).padStart(2, '0')}:${String(currentBazi.input.minute || 0).padStart(2, '0')}`,
        bazi: currentBazi,
        tuvi: currentTuVi,
        isFixedSelf: true
      }
    ];

    const sourceList = (Array.isArray(customFamilyList) && customFamilyList.length > 0)
      ? customFamilyList
      : (vaultProfiles || []);

    sourceList.forEach((vp, idx) => {
      if (vp && vp.name && vp.name.trim().toLowerCase() !== currentBazi.input.name.trim().toLowerCase()) {
        const [y, m, d] = (vp.date || '1990-01-01').split('-').map(Number);
        const [hr, mn] = (vp.time || '12:00').split(':').map(Number);
        const inp = {
          name: vp.name,
          gender: vp.gender || 'female',
          calType: 'solar',
          year: y || 1990,
          month: m || 1,
          day: d || 1,
          hour: isNaN(hr) ? 12 : hr,
          minute: isNaN(mn) ? 0 : mn,
          longitude: 105.85,
          useTrueSolar: true
        };
        rawList.push({
          name: vp.name,
          cleanName: vp.name.replace(/\s*\(.*?\)\s*/g, '').trim() || vp.name,
          role: vp.role || (idx === 0 ? '💍 Vợ / Chồng' : '👶 Con cái / Người thân'),
          gender: vp.gender || 'female',
          date: vp.date || '1990-01-01',
          time: vp.time || '12:00',
          bazi: BaziEngine.calculateBazi(inp),
          tuvi: TuViEngine.calculateTuVi(inp),
          isFixedSelf: false,
          customIdx: idx
        });
      }
    });

    // Nếu chưa có thêm thành viên, tự động thêm 2 thành viên mẫu minh họa để người dùng thấy ngay sức mạnh của Ma trận Gia Đình
    const isDemoAdded = rawList.length === 1;
    if (isDemoAdded) {
      const demoSpouseInp = { name: 'Trần Ngọc Lan', gender: 'female', calType: 'solar', year: 1988, month: 8, day: 16, hour: 15, minute: 30, longitude: 105.85, useTrueSolar: true };
      const demoChildInp = { name: 'Nguyễn Minh Khôi', gender: 'male', calType: 'solar', year: 2016, month: 4, day: 12, hour: 9, minute: 15, longitude: 105.85, useTrueSolar: true };
      rawList.push({
        name: 'Trần Ngọc Lan (Vợ/Phối ngẫu mẫu)',
        cleanName: 'Trần Ngọc Lan',
        role: '💍 Vợ / Chồng (Mẫu)',
        gender: 'female',
        date: '1988-08-16',
        time: '15:30',
        bazi: BaziEngine.calculateBazi(demoSpouseInp),
        tuvi: TuViEngine.calculateTuVi(demoSpouseInp),
        isFixedSelf: false,
        isDemo: true
      });
      rawList.push({
        name: 'Nguyễn Minh Khôi (Con trai mẫu)',
        cleanName: 'Nguyễn Minh Khôi',
        role: '👶 Con trai (Mẫu)',
        gender: 'male',
        date: '2016-04-12',
        time: '09:15',
        bazi: BaziEngine.calculateBazi(demoChildInp),
        tuvi: TuViEngine.calculateTuVi(demoChildInp),
        isFixedSelf: false,
        isDemo: true
      });
    }

    const familyTotals = { 'Mộc': 0, 'Hỏa': 0, 'Thổ': 0, 'Kim': 0, 'Thủy': 0 };
    const members = rawList.map(item => {
      const bz = item.bazi;
      const tv = item.tuvi;
      const pct = bz.strengthAnalysis.percentages;
      Object.keys(familyTotals).forEach(el => { familyTotals[el] += (pct[el] || 20); });
      const strongestEl = Object.entries(pct).sort((a, b) => b[1] - a[1])[0];
      const dung1 = bz.schools.phuUc.dungSingle || bz.schools.phuUc.dungThan[0];
      const hy1 = bz.schools.phuUc.hySingle || bz.schools.phuUc.hyThan[0] || dung1;
      const menhP = tv.palaces[tv.menhChiIdx];

      return {
        name: item.name,
        cleanName: item.cleanName || item.name,
        role: item.role || 'Thành viên',
        date: item.date,
        time: item.time,
        gender: item.gender,
        genderLabel: item.gender === 'male' ? 'Nam' : 'Nữ',
        birthYear: bz.pillars.year.can + ' ' + bz.pillars.year.chi,
        yearChi: bz.pillars.year.chi,
        dayCan: bz.pillars.day.can,
        dayChi: bz.pillars.day.chi,
        napAm: bz.pillars.year.napAm.name,
        napAmEl: bz.pillars.year.napAm.element,
        dayMaster: `${bz.pillars.day.can} (${bz.pillars.day.canElement})`,
        dayMasterEl: bz.pillars.day.canElement,
        strongestEl: `${strongestEl[0]} (${strongestEl[1]}%)`,
        strongestElKey: strongestEl[0],
        percentages: pct,
        dung1,
        hy1,
        tuviMenh: `${menhP.chi} (${menhP.chinhTinh.map(s => s.name).join(', ') || 'Vô Chính Diệu'})`,
        educationOrRoleTip: `Khích lệ theo hướng **Dụng Thần (${dung1})** & **Hỷ Thần (${hy1})**; phát huy phẩm chất sao **${menhP.chinhTinh[0]?.name || 'Bản mệnh'}**.`,
        isFixedSelf: !!item.isFixedSelf,
        isDemo: !!item.isDemo,
        customIdx: item.customIdx
      };
    });

    const count = members.length;
    const familyAvg = {};
    Object.keys(familyTotals).forEach(el => {
      familyAvg[el] = Math.round(familyTotals[el] / count);
    });

    const sortedFamEls = Object.entries(familyAvg).sort((a, b) => a[1] - b[1]);
    const weakestFamilyEl = sortedFamEls[0][0];
    const strongestFamilyEl = sortedFamEls[sortedFamEls.length - 1][0];

    // Tìm thành viên đóng vai trò "Cầu Nối Thông Quan"
    let bestBridgeMember = members[0];
    let maxHelped = -1;
    members.forEach(mA => {
      let helped = 0;
      members.forEach(mB => {
        if (mA.name !== mB.name && (mA.strongestElKey === mB.dung1 || mA.strongestElKey === mB.hy1 || mA.dayMasterEl === mB.dung1)) {
          helped++;
        }
      });
      if (helped > maxHelped) {
        maxHelped = helped;
        bestBridgeMember = mA;
      }
    });

    // Tính Ma Trận Tương Tác Từng Cặp Trong Nhà (Pairwise Family Interaction Matrix)
    const SINH_MAP = { 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim', 'Kim': 'Thủy', 'Thủy': 'Mộc' };
    const lucHopPairs = [['Tý', 'Sửu'], ['Dần', 'Hợi'], ['Mão', 'Tuất'], ['Thìn', 'Dậu'], ['Tỵ', 'Thân'], ['Ngọ', 'Mùi']];
    const tamHopGroups = [['Thân', 'Tý', 'Thìn'], ['Hợi', 'Mão', 'Mùi'], ['Dần', 'Ngọ', 'Tuất'], ['Tỵ', 'Dậu', 'Sửu']];
    const lucXungPairs = [['Tý', 'Ngọ'], ['Sửu', 'Mùi'], ['Dần', 'Thân'], ['Mão', 'Dậu'], ['Thìn', 'Tuất'], ['Tỵ', 'Hợi']];
    const isPairMatch = (pairs, x, y) => pairs.some(p => (p[0] === x && p[1] === y) || (p[1] === x && p[0] === y));

    const pairwiseRelations = [];
    for (let i = 0; i < members.length; i++) {
      for (let j = i + 1; j < members.length; j++) {
        const m1 = members[i];
        const m2 = members[j];
        let pScore = 70;
        const notes = [];

        if (m1.strongestElKey === m2.dung1 || m1.dayMasterEl === m2.dung1) {
          pScore += 10;
          notes.push(`${m1.cleanName} tiếp sức Dụng Thần (${m2.dung1}) cho ${m2.cleanName}`);
        }
        if (m2.strongestElKey === m1.dung1 || m2.dayMasterEl === m1.dung1) {
          pScore += 10;
          notes.push(`${m2.cleanName} tiếp sức Dụng Thần (${m1.dung1}) cho ${m1.cleanName}`);
        }
        if (SINH_MAP[m1.dayMasterEl] === m2.dayMasterEl || SINH_MAP[m2.dayMasterEl] === m1.dayMasterEl) {
          pScore += 6;
          notes.push(`Nhật chủ tương sinh (${m1.dayMasterEl} ↔ ${m2.dayMasterEl})`);
        }
        if (isPairMatch(lucHopPairs, m1.yearChi, m2.yearChi) || tamHopGroups.some(g => g.includes(m1.yearChi) && g.includes(m2.yearChi) && m1.yearChi !== m2.yearChi)) {
          pScore += 8;
          notes.push(`Tuổi Năm Tam/Lục Hợp (${m1.yearChi} – ${m2.yearChi})`);
        }
        if (isPairMatch(lucXungPairs, m1.yearChi, m2.yearChi) || isPairMatch(lucXungPairs, m1.dayChi, m2.dayChi)) {
          pScore -= 8;
          notes.push(`Có nét thẳng thắn/khác góc nhìn (${m1.yearChi}/${m1.dayChi} – ${m2.yearChi}/${m2.dayChi})`);
        }

        if (notes.length === 0) {
          notes.push(`Khí trường bình hòa (${m1.dayMasterEl} & ${m2.dayMasterEl}), dễ trò chuyện chia sẻ`);
        }

        pScore = Math.max(55, Math.min(98, pScore));

        // Tìm người hòa giải tốt nhất trong nhà cho cặp m1 - m2
        const otherMembers = members.filter((_, idx) => idx !== i && idx !== j);
        let mediator = otherMembers.find(om => om.strongestElKey === m1.dung1 || om.strongestElKey === m2.dung1) || bestBridgeMember;

        pairwiseRelations.push({
          pairLabel: `${m1.cleanName} ↔ ${m2.cleanName}`,
          rolesLabel: `${m1.role} & ${m2.role}`,
          score: pScore,
          statusBadge: pScore >= 82
            ? '🟢 Rất Hợp & Tương Trợ'
            : pScore >= 70
              ? '🔵 Thuận Hòa Ấm Áp'
              : '🟡 Cá Tính Mạnh (Cần Cầu Nối)',
          notes: notes.join(' • '),
          mediatorAdvice: pScore < 72
            ? `💡 Khi hai người khác quan điểm, nên nhờ **${mediator.cleanName}** đứng ra trò chuyện làm cầu nối hoặc dùng hành **${m1.dung1}** để điều hòa.`
            : `✨ Cặp đôi rất ăn ý trong nhà, nên thường xuyên đồng hành cùng nhau trong các việc gia đình.`
        });
      }
    }

    const avgHarmonyScore = pairwiseRelations.length > 0
      ? Math.round(pairwiseRelations.reduce((s, r) => s + r.score, 0) / pairwiseRelations.length)
      : 82;

    return {
      isDemoAdded,
      members,
      familyAvg,
      weakestFamilyEl,
      strongestFamilyEl,
      bestBridgeMember,
      pairwiseRelations,
      avgHarmonyScore,
      livingRoomAdvice: `Tổng khí trường cả gia đình đang vượng nhất hành **${strongestFamilyEl} (${familyAvg[strongestFamilyEl]}%)** và khuyết thiếu nhất hành **${weakestFamilyEl} (${familyAvg[weakestFamilyEl]}%)**. Tại phòng khách và bàn ăn chung của gia đình, nên bài trí thêm vật phẩm, ánh sáng hoặc cây cảnh thuộc hành **${weakestFamilyEl}** và **${currentBazi.schools.phuUc.dungSingle || currentBazi.schools.phuUc.dungThan[0]}** để cân bằng từ trường chung, giúp cả nhà luôn êm ấm, thuận hòa.`
    };
  }

  // ==========================================================================
  // MODULE 9: TRẮC NGHIỆM 10 TIÊU CHÍ XÁC ĐỊNH GIỜ SINH CHUẨN (INTERACTIVE QUIZ)
  // ==========================================================================
  function scoreBirthHourQuiz(baseInput, answers = {}) {
    const candidates = compareThreeBirthHours(baseInput);
    // 10 Tiêu chí định giờ sinh chuẩn xác (tổng trọng số chuẩn hóa)
    const weights = {
      face: 10,
      whorl: 10,
      sleep: 10,
      siblings: 10,
      personality: 10,
      health: 10,
      career: 10,
      marriage: 10,
      parents: 10,
      event: 10
    };

    return candidates.map(c => {
      let matchScore = c.offsetHours === 0 ? 50 : 42;
      let matchedCount = 0;
      let totalAnswered = 0;
      Object.entries(weights).forEach(([key, w]) => {
        if (answers[key] !== undefined && answers[key] !== null) {
          totalAnswered++;
          if (Number(answers[key]) === c.offsetHours) {
            matchScore += w * 0.55;
            matchedCount++;
          } else {
            matchScore -= w * 0.12;
          }
        }
      });
      matchScore = Math.max(20, Math.min(99, Math.round(matchScore)));
      return {
        ...c,
        matchScore,
        matchedCount,
        totalAnswered
      };
    });
  }

  // ==========================================================================
  // MODULE 10: KỲ MÔN ĐỘN GIÁP XUẤT HÀNH & ĐÀM PHÁN TỨC THỜI (QI MEN DUN JIA)
  // ==========================================================================
  const QIMEN_DIRECTIONS = [
    { dir: 'Chính Bắc (Khảm)', shortDir: 'Chính Bắc', key: 'kham', el: 'Thủy', baseDoor: 'Hưu Môn', baseStar: 'Thiên Bồng', angle: 0 },
    { dir: 'Đông Bắc (Cấn)', shortDir: 'Đông Bắc', key: 'can', el: 'Thổ', baseDoor: 'Sinh Môn', baseStar: 'Thiên Nhậm', angle: 45 },
    { dir: 'Chính Đông (Chấn)', shortDir: 'Chính Đông', key: 'chan', el: 'Mộc', baseDoor: 'Thương Môn', baseStar: 'Thiên Xung', angle: 90 },
    { dir: 'Đông Nam (Tốn)', shortDir: 'Đông Nam', key: 'ton', el: 'Mộc', baseDoor: 'Đỗ Môn', baseStar: 'Thiên Phụ', angle: 135 },
    { dir: 'Chính Nam (Ly)', shortDir: 'Chính Nam', key: 'ly', el: 'Hỏa', baseDoor: 'Cảnh Môn', baseStar: 'Thiên Anh', angle: 180 },
    { dir: 'Tây Nam (Khôn)', shortDir: 'Tây Nam', key: 'khon', el: 'Thổ', baseDoor: 'Tử Môn', baseStar: 'Thiên Nhuế', angle: 225 },
    { dir: 'Chính Tây (Đoài)', shortDir: 'Chính Tây', key: 'doai', el: 'Kim', baseDoor: 'Kinh Môn', baseStar: 'Thiên Trụ', angle: 270 },
    { dir: 'Tây Bắc (Càn)', shortDir: 'Tây Bắc', key: 'can_nw', el: 'Kim', baseDoor: 'Khai Môn', baseStar: 'Thiên Tâm', angle: 315 }
  ];

  const QIMEN_DOORS = {
    'Sinh Môn': { isGood: true, type: 'Đại Cát (Thổ)', badge: '💰 Sinh Môn', meaning: 'Đại Cát Cầu Tài & Kinh Doanh', action: 'Rất lợi xuất hành cầu tài, ký kết thương mại, mua đất, động thổ, mở cửa hàng.', desc: 'Đại cát về cầu tài lộc, kinh doanh buôn bán, xây dựng, đầu tư, gặp gỡ ký kết.' },
    'Khai Môn': { isGood: true, type: 'Đại Cát (Kim)', badge: '🏛️ Khai Môn', meaning: 'Đại Cát Khai Trương & Công Danh', action: 'Rất lợi khai trương, nhậm chức, phỏng vấn, gặp cấp trên, ký hợp đồng lớn.', desc: 'Đại cát về khai trương, thi cử, nhậm chức, phỏng vấn, gặp lãnh đạo, giải quyết pháp lý.' },
    'Hưu Môn':  { isGood: true, type: 'Đại Cát (Thủy)', badge: '🕊️ Hưu Môn', meaning: 'Đại Cát Quý Nhân & Hòa Giải', action: 'Rất lợi yết kiến quý nhân, cầu bình an, cưới hỏi, thương lượng hòa giải êm đẹp.', desc: 'Đại cát về cầu an, yết kiến quý nhân, cưới hỏi, nghỉ dưỡng phục hồi năng lượng.' },
    'Cảnh Môn': { isGood: true, type: 'Trung Cát (Hỏa)', badge: '🌟 Cảnh Môn', meaning: 'Trung Cát Văn Thư & Truyền Thông', action: 'Thuận lợi quảng bá thương hiệu, thi cử, trình bày dự án, nộp hồ sơ giấy tờ.', desc: 'Lợi về quảng bá truyền thông, danh tiếng, văn thư, nộp đơn, hội nghị tiệc tùng.' },
    'Đỗ Môn':   { isGood: false, type: 'Bình Hòa (Mộc)', badge: '🛡️ Đỗ Môn', meaning: 'Bình Hòa Kỹ Thuật & Phòng Thủ', action: 'Phù hợp nghiên cứu chuyên sâu, lập trình, bảo mật nội bộ, tạm lánh thị phi.', desc: 'Chủ về bế tắc ẩn náu; lợi cho nghiên cứu khoa học, bảo mật dữ liệu, tránh né thị phi.' },
    'Thương Môn': { isGood: false, type: 'Hung (Mộc)', badge: '⚡ Thương Môn', meaning: 'Hung Môn • Chỉ Hợp Thu Hồi Công Nợ', action: 'Tránh xuất hành cầu tài hay cưới hỏi; chỉ hợp đòi nợ, thi đấu thể thao cạnh tranh.', desc: 'Dễ tổn thương, va chạm xe cộ; chỉ lợi cho đòi nợ, săn bắt trộm hoặc thi đấu thể thao.' },
    'Kinh Môn': { isGood: false, type: 'Hung (Kim)', badge: '⚠️ Kinh Môn', meaning: 'Hung Môn • Đề Phòng Khẩu Thiệt', action: 'Tránh ký kết mạo hiểm; chỉ hợp biện hộ pháp lý hoặc phát biểu cảnh báo.', desc: 'Chủ kinh hãi, lo âu, khẩu thiệt thị phi, kiện tụng; tránh bàn chuyện quan trọng.' },
    'Tử Môn':   { isGood: false, type: 'Đại Hung (Thổ)', badge: '⛔ Tử Môn', meaning: 'Đại Hung • Tránh Mọi Việc Khởi Sự', action: 'Tuyệt đối tránh đi hướng này để cầu tài, khai trương hay đàm phán quan trọng.', desc: 'Đại hung nhất bàn; tuyệt đối tránh xuất hành cầu tài hay cưới hỏi; chỉ hợp tế tự hoặc an táng.' }
  };

  const QIMEN_STARS = {
    'Thiên Phụ': { desc: 'Văn Khúc Tinh • Đại cát cho thi cử, học tập, đàm phán ôn hòa', isGood: true },
    'Thiên Tâm': { desc: 'Vũ Khúc Y Vương • Đại cát cho lãnh đạo, ra quyết định lớn, chữa bệnh', isGood: true },
    'Thiên Nhậm': { desc: 'Tả Phù Tài Tinh • Đại cát cho đầu tư, buôn bán, tích lũy tài sản', isGood: true },
    'Thiên Cầm': { desc: 'Trung Cung Vương Tinh • Mọi việc đều thông suốt bình an', isGood: true },
    'Thiên Xung': { desc: 'Võ Khúc Tinh • Hợp với khai phá thị trường mới, đột phá cạnh tranh', isGood: true },
    'Thiên Anh': { desc: 'Văn Chương Hỏa Tinh • Cát cho danh tiếng, tiệc tùng nhưng đề phòng nóng nảy', isGood: false },
    'Thiên Bồng': { desc: 'Thủy Đạo Tặc • Cẩn trọng hao tài, bị lừa gạt hoặc đường xa trắc trở', isGood: false },
    'Thiên Nhuế': { desc: 'Bệnh Phù Tinh • Tránh thăm người ốm, đề phòng ngộ độc thức ăn', isGood: false },
    'Thiên Trụ': { desc: 'Phá Quân Tinh • Đề phòng tranh chấp, bất đồng ngôn ngữ, hoãn chuyến', isGood: false }
  };

  const QIMEN_DEITIES = [
    { name: 'Trực Phù', desc: 'Thủ lĩnh Bát Thần, giải trừ bách tai, quý nhân phù trợ lớn nhất', isGood: true },
    { name: 'Đằng Xà', desc: 'Chủ quái dị, ác mộng, biến cố bất ngờ, trói buộc tâm trí', isGood: false },
    { name: 'Thái Âm', desc: 'Chủ phúc đức, hòa nhã, mưu sự kín đáo, quý nhân nữ phái che chở', isGood: true },
    { name: 'Lục Hợp', desc: 'Chủ liên kết, mai mối, ký hợp đồng đối tác, giao dịch vui vẻ', isGood: true },
    { name: 'Bạch Hổ', desc: 'Chủ sát phạt, va chạm, tai nạn, áp lực đối đầu căng thẳng', isGood: false },
    { name: 'Huyền Vũ', desc: 'Chủ gian dối, trộm cắp, tin đồn thất thiệt, hao tán tiền bạc', isGood: false },
    { name: 'Cửu Địa', desc: 'Bản tính nhu thuận, an định lâu dài, phòng thủ kiên cố, hợp mua đất', isGood: true },
    { name: 'Cửu Thiên', desc: 'Chí hướng cao xa, thăng tiến vượt bậc, xuất hành bay xa đại lợi', isGood: true }
  ];

  // Tam Kỳ (Ất, Bính, Đinh) & Lục Nghi (Mậu, Kỷ, Canh, Tân, Nhâm, Quý)
  const QIMEN_STEMS_CYCLE = [
    { stem: 'Mậu', title: 'Giáp Tý Mậu (Thanh Long)', isKy: false, isGood: true },
    { stem: 'Kỷ', title: 'Giáp Tuất Kỷ (Minh Đường)', isKy: false, isGood: false },
    { stem: 'Canh', title: 'Giáp Thân Canh (Thiên Hình)', isKy: false, isGood: false },
    { stem: 'Tân', title: 'Giáp Ngọ Tân (Thiên Ngục)', isKy: false, isGood: false },
    { stem: 'Nhâm', title: 'Giáp Thìn Nhâm (Thiên Lao)', isKy: false, isGood: false },
    { stem: 'Quý', title: 'Giáp Dần Quý (Thiên Võng)', isKy: false, isGood: false },
    { stem: 'Đinh', title: '🌟 Đinh Kỳ (Tinh Kỳ • Ngọc Nữ)', isKy: true, isGood: true },
    { stem: 'Bính', title: '☀️ Bính Kỳ (Nguyệt Kỳ • Thiên Uy)', isKy: true, isGood: true },
    { stem: 'Ất', title: '🌙 Ất Kỳ (Nhật Kỳ • Thần Y)', isKy: true, isGood: true }
  ];

  function evaluateQiMenSpecialStructure(heavenStem, earthStem, doorName, deityName) {
    if (heavenStem === 'Mậu' && earthStem === 'Bính') {
      return { name: '🐉 Thanh Long Phản Thủ (Rồng Xanh Quay Đầu)', isGood: true, desc: 'Thiên bàn Giáp Tý Mậu hội Địa bàn Bính Kỳ: Đại cát bậc nhất, mưu sự lớn tất thành, chuyển nguy thành an!' };
    }
    if (heavenStem === 'Bính' && earthStem === 'Mậu') {
      return { name: '🦅 Phi Điểu Điệt Huyệt (Chim Bay Vào Tổ)', isGood: true, desc: 'Thiên bàn Bính Kỳ hội Địa bàn Mậu: Không tốn nhiều công sức mà thu hoạch lợi lộc bất ngờ, quý nhân tự tìm đến!' };
    }
    if (['Ất', 'Bính', 'Đinh'].includes(heavenStem) && ['Khai Môn', 'Hưu Môn', 'Sinh Môn'].includes(doorName)) {
      return { name: `✨ Chân Kỳ Đắc Sử (${heavenStem} Kỳ hội ${doorName})`, isGood: true, desc: `Tam Kỳ (${heavenStem}) lâm Cát Môn (${doorName}): Xuất hành, ký kết hay cầu tài theo hướng này đều đại lợi như ý.` };
    }
    if (heavenStem === 'Đinh' && doorName === 'Khai Môn') {
      return { name: '💎 Ngọc Nữ Thủ Môn (Đinh Kỳ Lâm Khai Môn)', isGood: true, desc: 'Rất lợi cho thương thuyết bí mật, gặp gỡ đối tác cao cấp và giải quyết êm đẹp mọi khúc mắc.' };
    }
    if (heavenStem === 'Canh' && ['Thương Môn', 'Kinh Môn', 'Tử Môn'].includes(doorName)) {
      return { name: '⚠️ Bạch Hổ Cuồng Ngang (Canh Lâm Hung Môn)', isGood: false, desc: 'Canh Kim gặp Hung Môn dễ sinh tranh chấp, cản trở; không nên đi hướng này khi bàn việc đại sự.' };
    }
    return {
      name: ['Ất', 'Bính', 'Đinh'].includes(heavenStem) ? `🌟 Đắc ${heavenStem} Kỳ Trợ Lực` : `☯️ Cách Cục ${heavenStem} / ${earthStem}`,
      isGood: ['Ất', 'Bính', 'Đinh', 'Mậu'].includes(heavenStem),
      desc: `Thiên bàn **${heavenStem}** phối Địa bàn **${earthStem}** cùng **${doorName}** và **${deityName}**.`
    };
  }

  function calculateQiMenDunJia(bazi, targetDateStr = null, targetHour = null, purpose = 'wealth') {
    const now = new Date();
    let d = now.getDate(), m = now.getMonth() + 1, y = now.getFullYear();
    let h = now.getHours();

    if (targetDateStr && /^\d{4}-\d{2}-\d{2}$/.test(targetDateStr)) {
      const parts = targetDateStr.split('-').map(Number);
      y = parts[0]; m = parts[1]; d = parts[2];
    }
    if (targetHour !== null && targetHour !== undefined && targetHour !== '') {
      h = parseInt(targetHour, 10);
    }

    const jd = jdFromDate(d, m, y);
    const dCanIdx = (jd + 9) % 10;
    const dChiIdx = (jd + 1) % 12;
    const hChiIdx = LunarEngine.getHourChiIndex(h);
    const hCanIdx = (((dCanIdx % 5) * 2) + hChiIdx) % 10;
    const hourCanChi = `${CAN[hCanIdx]} ${CHI[hChiIdx]}`;
    const dayCanChi = `${CAN[dCanIdx]} ${CHI[dChiIdx]}`;

    // Định Cục Âm Độn / Dương Độn theo tháng (Từ Đông Chí -> Hạ Chí: Dương Độn; Hạ Chí -> Đông Chí: Âm Độn)
    const isYangDun = (m === 12 && d >= 21) || (m >= 1 && m <= 5) || (m === 6 && d < 21);
    const juNumber = ((jd + hChiIdx) % 9) + 1;
    const dunLabel = `${isYangDun ? 'Dương Độn' : 'Âm Độn'} Cục ${juNumber}`;

    const dung1 = bazi.schools.phuUc.dungSingle;
    const hy1 = bazi.schools.phuUc.hySingle;

    let targetDoors = ['Sinh Môn', 'Khai Môn'];
    if (purpose === 'career') targetDoors = ['Khai Môn', 'Cảnh Môn'];
    else if (purpose === 'peace') targetDoors = ['Hưu Môn', 'Sinh Môn'];
    else if (purpose === 'negotiate') targetDoors = ['Khai Môn', 'Sinh Môn', 'Hưu Môn'];

    const doorsCycle = ['Hưu Môn', 'Sinh Môn', 'Thương Môn', 'Đỗ Môn', 'Cảnh Môn', 'Tử Môn', 'Kinh Môn', 'Khai Môn'];
    const starsCycle = ['Thiên Bồng', 'Thiên Nhậm', 'Thiên Xung', 'Thiên Phụ', 'Thiên Anh', 'Thiên Nhuế', 'Thiên Trụ', 'Thiên Tâm'];

    // Hàm tính 8 hướng cho 1 canh giờ cụ thể (0..11)
    const computeSectorsForHourChi = (testHChiIdx) => {
      const testHCanIdx = (((dCanIdx % 5) * 2) + testHChiIdx) % 10;
      const doorShift = (testHChiIdx + dCanIdx) % 8;
      const starShift = (testHCanIdx + testHChiIdx) % 8;
      const deityShift = (testHChiIdx + 2) % 8;
      const stemShift = (juNumber + testHChiIdx) % 9;

      return QIMEN_DIRECTIONS.map((dirInfo, i) => {
        const doorName = doorsCycle[(i + doorShift) % 8];
        const starName = starsCycle[(i + starShift) % 8];
        const deityObj = QIMEN_DEITIES[(i + deityShift) % 8];
        const doorMeta = QIMEN_DOORS[doorName];
        const starMeta = QIMEN_STARS[starName] || { desc: 'Cát tinh', isGood: true };

        const heavenStemObj = QIMEN_STEMS_CYCLE[(i + stemShift) % 9];
        const earthStemObj = QIMEN_STEMS_CYCLE[(i + juNumber) % 9];
        const specialStruct = evaluateQiMenSpecialStructure(heavenStemObj.stem, earthStemObj.stem, doorName, deityObj.name);

        let score = 65;
        if (['Sinh Môn', 'Khai Môn', 'Hưu Môn'].includes(doorName)) score += 18;
        else if (doorName === 'Cảnh Môn') score += 8;
        else if (['Tử Môn', 'Kinh Môn'].includes(doorName)) score -= 18;

        if (starMeta.isGood) score += 8;
        else score -= 6;
        if (deityObj.isGood) score += 8;
        else score -= 6;
        if (heavenStemObj.isKy) score += 7;
        else if (!heavenStemObj.isGood) score -= 4;

        if (dirInfo.el === dung1) score += 10;
        else if (dirInfo.el === hy1) score += 6;

        score = Math.max(35, Math.min(99, score));

        return {
          ...dirInfo,
          door: doorName,
          doorMeta,
          star: starName,
          starMeta,
          deity: deityObj.name,
          deityIsGood: deityObj.isGood,
          deityDesc: deityObj.desc,
          heavenStem: heavenStemObj.stem,
          heavenStemTitle: heavenStemObj.title,
          isTamKy: heavenStemObj.isKy,
          earthStem: earthStemObj.stem,
          specialStruct,
          score,
          isAuspicious: score >= 78,
          rating: score >= 86 ? 'Đại Cát Kỳ Môn' : score >= 76 ? 'Cát Thuận Lợi' : (score >= 62 ? 'Bình Hòa' : 'Hung Sát Nên Tránh')
        };
      });
    };

    const sectors = computeSectorsForHourChi(hChiIdx);
    const bestSectors = [...sectors].sort((a, b) => b.score - a.score);
    const topDirection = bestSectors.find(s => targetDoors.includes(s.door)) || bestSectors[0];

    // Quét nhanh 12 Canh Giờ trong ngày đang chọn để tìm Khung Giờ Hoàng Kim Kỳ Môn
    const daily12HoursQiMen = CANH_GIO_TABLE.map((cg, idx) => {
      const hCanI = (((dCanIdx % 5) * 2) + idx) % 10;
      const hSec = computeSectorsForHourChi(idx);
      const sortedH = [...hSec].sort((a, b) => b.score - a.score);
      const bestDirForH = sortedH.find(s => targetDoors.includes(s.door)) || sortedH[0];
      return {
        chiIndex: idx,
        hourChi: cg.chi,
        hourCanChi: `${CAN[hCanI]} ${cg.chi}`,
        timeRange: cg.rangeStr,
        midHour: cg.midHour,
        isCurrentSelected: idx === hChiIdx,
        bestDir: bestDirForH.shortDir,
        bestDoor: bestDirForH.door,
        bestStar: bestDirForH.star,
        bestDeity: bestDirForH.deity,
        heavenStem: bestDirForH.heavenStem,
        specialName: bestDirForH.specialStruct.name,
        score: bestDirForH.score
      };
    });

    const dateISO = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

    return {
      dateISO,
      selectedHourVal: h,
      selectedHourChiIdx: hChiIdx,
      dunLabel,
      queryDateStr: `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`,
      queryHourStr: `${CANH_GIO_TABLE[hChiIdx].rangeStr} (Giờ ${hourCanChi})`,
      dayCanChi,
      hourCanChi,
      purpose,
      dungThan: dung1,
      hyThan: hy1,
      topDirection,
      sectors,
      daily12HoursQiMen
    };
  }

  // ==========================================================================
  // MODULE 11: ĐỒNG HỒ SINH HỌC 12 CANH GIỜ KINH LẠC ĐÔNG Y (CIRCADIAN BODY CLOCK)
  // ==========================================================================
  const CIRCADIAN_CHANNELS = [
    { hourChi: 'Tý', timeRange: '23:00 – 01:00', channel: 'Đởm Kinh (Túi Mật)', element: 'Mộc', organ: 'Túi Mật', action: 'Thời khắc tủy tạo máu và tái tạo tế bào; tuyệt đối phải ngủ sâu trước 23h.', avoid: 'Tránh ăn khuya, thức muộn, suy nghĩ căng thẳng.' },
    { hourChi: 'Sửu', timeRange: '01:00 – 03:00', channel: 'Can Kinh (Gan)', element: 'Mộc', organ: 'Gan', action: 'Gan đào thải độc tố và điều hòa huyết dịch toàn thân; cơ thể cần ở trạng thái ngủ say.', avoid: 'Tránh thức giấc, dùng điện thoại hoặc uống rượu bia.' },
    { hourChi: 'Dần', timeRange: '03:00 – 05:00', channel: 'Phế Kinh (Phổi)', element: 'Kim', organ: 'Phổi', action: 'Phổi phân phối khí huyết từ tim đi khắp kinh lạc; thức dậy uống nước ấm, tập thở sâu.', avoid: 'Tránh vận động quá sức khiến tim và phổi bị quá tải.' },
    { hourChi: 'Mão', timeRange: '05:00 – 07:00', channel: 'Đại Trường Kinh (Ruột Già)', element: 'Kim', organ: 'Ruột Già', action: 'Ruột già co bóp tống chất cặn bã; thời điểm vàng để uống 1 ly nước ấm và đại tiện.', avoid: 'Tránh nhịn đại tiện làm độc tố ngấm ngược trở lại máu.' },
    { hourChi: 'Thìn', timeRange: '07:00 – 09:00', channel: 'Vị Kinh (Dạ Dày)', element: 'Thổ', organ: 'Dạ Dày', action: 'Khí huyết dồn về dạ dày mạnh nhất; thời điểm vàng để ăn bữa sáng giàu dinh dưỡng.', avoid: 'Tuyệt đối không bỏ bữa sáng gây viêm loét dạ dày và thiếu năng lượng.' },
    { hourChi: 'Tỵ', timeRange: '09:00 – 11:00', channel: 'Tỳ Kinh (Lách/Tụy)', element: 'Thổ', organ: 'Lách/Hấp Thu', action: 'Tỳ chủ vận hóa chất dinh dưỡng nuôi cơ bắp và não bộ; khung giờ vàng làm việc trí óc.', avoid: 'Tránh ăn vặt nhiều đường ngọt làm tỳ vị ứ trệ, dễ buồn ngủ.' },
    { hourChi: 'Ngọ', timeRange: '11:00 – 13:00', channel: 'Tâm Kinh (Tim)', element: 'Hỏa', organ: 'Tim Mạch', action: 'Tim điều hòa tuần hoàn khí huyết; nên ăn trưa thanh đạm và chợp mắt 15–30 phút dưỡng tâm.', avoid: 'Tránh tập thể dục nặng hoặc tranh cãi làm huyết áp tăng vọt.' },
    { hourChi: 'Mùi', timeRange: '13:00 – 15:00', channel: 'Tiểu Trường Kinh (Ruột Non)', element: 'Hỏa', organ: 'Ruột Non', action: 'Ruột non phân tách dưỡng chất và nước; nên uống một cốc nước ấm hỗ trợ hấp thu.', avoid: 'Tránh nạp thức ăn thô cứng, khó tiêu hóa.' },
    { hourChi: 'Thân', timeRange: '15:00 – 17:00', channel: 'Bàng Quang Kinh', element: 'Thủy', organ: 'Bàng Quang', action: 'Bàng quang bài tiết độc tố đường tiểu; cơ thể sảng khoái, rất lợi cho học tập và thể thao.', avoid: 'Tránh nhịn tiểu gây sỏi và tích tụ nhiệt độc.' },
    { hourChi: 'Dậu', timeRange: '17:00 – 19:00', channel: 'Thận Kinh (Thận)', element: 'Thủy', organ: 'Thận Tạng', action: 'Thận tàng tinh hoa tiên thiên; nên ăn tối nhẹ nhàng, đi dạo thả lỏng thư giãn.', avoid: 'Tránh ăn tối quá muộn, đồ ăn quá mặn làm thận quá tải.' },
    { hourChi: 'Tuất', timeRange: '19:00 – 21:00', channel: 'Tâm Bào Kinh (Màng Tim)', element: 'Hỏa', organ: 'Màng Tim', action: 'Màng tim bảo vệ tâm thần; nên đọc sách, nghe nhạc nhẹ, trò chuyện êm ấm cùng gia đình.', avoid: 'Tránh xem phim kinh dị, cãi vã hay làm việc căng thẳng cao độ.' },
    { hourChi: 'Hợi', timeRange: '21:00 – 23:00', channel: 'Tam Tiêu Kinh (Nội Tiết)', element: 'Hỏa', organ: 'Hệ Nội Tiết', action: 'Tam tiêu thông trăm mạch, điều hòa toàn thân; nên ngâm chân nước gừng ấm và đi ngủ.', avoid: 'Tránh ăn đêm, uống nhiều nước trước khi lên giường.' }
  ];

  function calculateCircadianBodyClock(bazi) {
    const now = new Date();
    const curHour = now.getHours();
    const curChiIdx = LunarEngine.getHourChiIndex(curHour);
    const sa = bazi.strengthAnalysis;

    // Xác định tạng phủ nhạy cảm nhất của bản mệnh dựa trên Ngũ Hành suy hoặc quá vượng
    const vulnerableElements = [];
    Object.entries(sa.percentages).forEach(([el, pct]) => {
      if (pct <= 11) vulnerableElements.push({ el, type: 'Khuyết Thiếu / Hư Suy', note: `Hành ${el} chỉ chiếm ${pct}% — tạng phủ liên quan dễ hư hàn, suy giảm công năng.` });
      else if (pct >= 34) vulnerableElements.push({ el, type: 'Quá Vượng / Thực Nhiệt', note: `Hành ${el} vượng tới ${pct}% — tạng phủ dễ bốc hỏa, ứ trệ, viêm nhiệt.` });
    });

    const channelsWithPersonalization = CIRCADIAN_CHANNELS.map((ch, idx) => {
      const isCurrent = idx === curChiIdx;
      const isVulnerable = vulnerableElements.some(v => v.el === ch.element);
      const isDungThanHour = ch.element === bazi.schools.phuUc.dungSingle;
      const isHyThanHour = ch.element === bazi.schools.phuUc.hySingle;

      return {
        ...ch,
        chi: ch.hourChi,
        hours: ch.timeRange,
        meridian: ch.channel,
        advice: `${ch.action} (${ch.avoid})`,
        isCurrent,
        isVulnerable,
        isDungThanHour,
        isHyThanHour,
        priorityBadge: isVulnerable ? '⚠️ Khung Giờ Cần Dưỡng Mệnh' : (isDungThanHour ? '🌟 Khung Giờ Nạp Cát Khí' : 'Bình Hòa')
      };
    });

    return {
      currentHour: `${String(curHour).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
      currentChannel: channelsWithPersonalization[curChiIdx],
      vulnerableElements,
      channels: channelsWithPersonalization
    };
  }

  // ==========================================================================
  // MODULE 12: THẦN SỐ HỌC PYTHAGORAS KẾT HỢP ĐÔNG – TÂY (NUMEROLOGY SYNERGY)
  // ==========================================================================
  const PYTHAGOREAN_LETTER_MAP = {
    'A': 1, 'B': 2, 'C': 3, 'D': 4, 'E': 5, 'F': 6, 'G': 7, 'H': 8, 'I': 9,
    'J': 1, 'K': 2, 'L': 3, 'M': 4, 'N': 5, 'O': 6, 'P': 7, 'Q': 8, 'R': 9,
    'S': 1, 'T': 2, 'U': 3, 'V': 4, 'W': 5, 'X': 6, 'Y': 7, 'Z': 8
  };

  function reducePythagorean(num, allowMaster = true) {
    if (allowMaster && (num === 11 || num === 22 || num === 33)) return num;
    let s = num;
    while (s > 9) {
      if (allowMaster && (s === 11 || s === 22 || s === 33)) return s;
      s = String(s).split('').map(Number).reduce((a, b) => a + b, 0);
    }
    return s;
  }

  const NUMEROLOGY_TRAITS = {
    1: { role: 'Nhà Tiên Phong • Lãnh Đạo Độc Lập', eastMatch: 'Tương ứng Nhật Chủ Giáp Mộc hoặc Cung Mệnh Thất Sát/Tử Vi — Dám nghĩ dám làm, không thích dựa dẫm.' },
    2: { role: 'Sứ Giả Hòa Bình • Thấu Cảm & Hợp Tác', eastMatch: 'Tương ứng Nhật Chủ Ất Mộc / Quý Thủy hoặc sao Thiên Cơ/Thái Âm — Lắng nghe tinh tế, giỏi hòa giải.' },
    3: { role: 'Người Truyền Cảm Hứng • Sáng Tạo & Giao Tiếp', eastMatch: 'Tương ứng Thực Thương Bát Tự hoặc sao Cự Môn/Liêm Trinh — Ngôn ngữ sắc bén, hài hước, năng lượng dồi dào.' },
    4: { role: 'Bậc Thầy Kiến Tạo • Kỷ Luật & Nền Tảng Vững Chắc', eastMatch: 'Tương ứng Thổ Bát Tự vững vàng hoặc sao Thiên Phủ/Vũ Khúc — Trọng chữ tín, quản trị tài sản cẩn mật.' },
    5: { role: 'Nhà Khai Phá Tự Do • Đột Phá & Linh Hoạt', eastMatch: 'Tương ứng Dịch Mã Bát Tự hoặc sao Phá Quân/Tham Lang — Thích xê dịch, ghét gò bó, thích nghi cực nhanh.' },
    6: { role: 'Trái Tim Yêu Thương • Trách Nhiệm & Chăm Sóc', eastMatch: 'Tương ứng Chính Ấn Bát Tự hoặc sao Thái Âm/Thiên Đồng — Tận tụy với gia đình, giàu lòng trắc ẩn.' },
    7: { role: 'Nhà Triết Học • Chiêm Nghiệm & Trí Tuệ Uyên Thâm', eastMatch: 'Tương ứng Hoa Cái/Học Đường Bát Tự hoặc sao Thiên Lương/Thiên Cơ — Thích nghiên cứu chiều sâu, trực giác nhạy.' },
    8: { role: 'Bậc Thầy Quyền Uy • Doanh Nhân & Tài Chính Lớn', eastMatch: 'Tương ứng Tài Quan song mỹ Bát Tự hoặc sao Vũ Khúc/Thiên Phủ — Bản lĩnh thương trường, quản lý dòng tiền lớn.' },
    9: { role: 'Nhà Khai Sáng Nhân Đạo • Lý Tưởng & Phụng Sự', eastMatch: 'Tương ứng Nhật Chủ Bính Hỏa hoặc sao Thái Dương — Tỏa sáng sưởi ấm cộng đồng, tầm nhìn quốc tế rộng lớn.' },
    11: { role: 'Bậc Thầy Trực Giác Tâm Linh (Master 11)', eastMatch: 'Hội tụ trực giác nhạy bén phi thường; có khả năng dẫn dắt tinh thần và kết nối năng lượng sâu sắc.' },
    22: { role: 'Kiến Trúc Sư Thời Đại (Master 22/4)', eastMatch: 'Biến ước mơ vĩ đại thành các công trình, dự án thực tế đồ sộ; uy quyền lãnh đạo quy mô lớn.' },
    33: { role: 'Bậc Thầy Nâng Đỡ & Chữa Lành (Master 33/6)', eastMatch: 'Tình thương vô điều kiện và trách nhiệm cống hiến to lớn cho sự tiến bộ của con người.' }
  };

  function calculateNumerologySynergy(bazi, tuvi, customName, customDay, customMonth, customYear, extraOpts = {}) {
    const day = (customDay !== undefined && customDay !== '') ? Number(customDay) : bazi.input.day;
    const month = (customMonth !== undefined && customMonth !== '') ? Number(customMonth) : bazi.input.month;
    const year = (customYear !== undefined && customYear !== '') ? Number(customYear) : bazi.input.year;
    const name = (customName !== undefined && customName.trim() !== '') ? customName.trim() : (bazi.input.name || 'Nguyen Minh Quan');

    // 1. Con số Chủ đạo (Life Path)
    const sumDay = reducePythagorean(day, false);
    const sumMonth = reducePythagorean(month, false);
    const sumYear = reducePythagorean(year, false);
    const lifePathRaw = sumDay + sumMonth + sumYear;
    const lifePathNumber = reducePythagorean(lifePathRaw, true);

    // 2. Con số Sứ mệnh (Destiny) từ Họ tên
    const cleanName = (name || 'Nguyen Minh Quan').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z]/g, '');
    const cleanWords = (name || 'Nguyen Minh Quan').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().split(/\s+/).map(w => w.replace(/[^A-Z]/g, '')).filter(Boolean);
    let destinySum = 0;
    let soulSum = 0;
    let personalitySum = 0;
    const VOWELS = ['A', 'E', 'I', 'O', 'U', 'Y'];

    const nameDigitCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
    for (let char of cleanName) {
      const val = PYTHAGOREAN_LETTER_MAP[char] || 0;
      if (val >= 1 && val <= 9) nameDigitCounts[val]++;
      destinySum += val;
      if (VOWELS.includes(char)) soulSum += val;
      else personalitySum += val;
    }

    const destinyNumber = reducePythagorean(destinySum, true);
    const soulNumber = reducePythagorean(soulSum, false);
    const personalityNumber = reducePythagorean(personalitySum, false);

    // 3. Số Ngày Sinh, Số Thái Độ, Số Trưởng Thành
    const birthDayNumber = reducePythagorean(day, true);
    const attitudeNumber = reducePythagorean(day + month, false);
    const maturityNumber = reducePythagorean(lifePathNumber + destinyNumber, true);

    // 4. Năm Cá Nhân (Personal Year 2026) & 12 Tháng Cá Nhân Trong Năm
    const currentYear = Number(extraOpts.targetYear) || 2026;
    const personalYearNumber = reducePythagorean(sumDay + sumMonth + reducePythagorean(currentYear, false), false);

    const MONTH_THEMES = [
      'Gieo hạt, khởi xướng, mở ra hướng đi độc lập',
      'Hòa hoãn, lắng nghe, kết nối đồng minh',
      'Sáng tạo, mở rộng quan hệ, truyền cảm hứng',
      'Củng cố nền móng, kỷ luật, quản lý tài chính',
      'Đột phá, thích nghi, nắm bắt cơ hội đổi mới',
      'Chăm sóc tổ ấm, trách nhiệm gia đình và cộng đồng',
      'Tĩnh tâm, chiêm nghiệm, nâng cao nội lực chuyên môn',
      'Gặt hái tài lộc, khẳng định quyền uy thương trường',
      'Buông bỏ điều cũ, hoàn tất mục tiêu, bao dung',
      'Khởi động chu kỳ mới, nạp lại năng lượng tích cực',
      'Khai mở trực giác, thăng hoa tinh thần',
      'Tổng kết thành tựu năm, chuẩn bị cho vận hội mới'
    ];

    const personalMonths = [];
    for (let m = 1; m <= 12; m++) {
      const pMonthNum = reducePythagorean(personalYearNumber + m, false);
      personalMonths.push({
        month: m,
        number: pMonthNum,
        theme: MONTH_THEMES[m - 1]
      });
    }

    // 5. 4 Kim Tự Tháp Đỉnh Cao Đời Người (4 Pinnacles) & 4 Con Số Thử Thách (4 Challenges)
    const baseLifePath = (lifePathNumber === 11) ? 2 : (lifePathNumber === 22 ? 4 : (lifePathNumber === 33 ? 6 : lifePathNumber));
    const baseDestiny = (destinyNumber === 11) ? 2 : (destinyNumber === 22 ? 4 : (destinyNumber === 33 ? 6 : destinyNumber));
    const peak1Age = Math.max(25, 36 - baseLifePath);
    const peak2Age = peak1Age + 9;
    const peak3Age = peak2Age + 9;
    const peak4Age = peak3Age + 9;

    const pinnacle1 = reducePythagorean(sumMonth + sumDay, false);
    const pinnacle2 = reducePythagorean(sumDay + sumYear, false);
    const pinnacle3 = reducePythagorean(pinnacle1 + pinnacle2, false);
    const pinnacle4 = reducePythagorean(sumMonth + sumYear, false);

    const challenge1 = Math.abs(sumMonth - sumDay);
    const challenge2 = Math.abs(sumDay - sumYear);
    const challenge3 = Math.abs(challenge1 - challenge2);
    const challenge4 = Math.abs(sumMonth - sumYear);

    const PINNACLE_MEANINGS = {
      1: 'Độc lập, khởi nghiệp, khẳng định vị thế dẫn đầu bằng chính thực lực.',
      2: 'Hòa giải, ngoại giao, xây dựng các liên minh chiến lược và tình cảm bền chặt.',
      3: 'Tỏa sáng qua ngôn từ, nghệ thuật, truyền thông và truyền cảm hứng cộng đồng.',
      4: 'Xây dựng đế chế, tích lũy tài sản vật chất và xác lập nền tảng gia nghiệp vững chắc.',
      5: 'Mở rộng chân trời mới, xê dịch, tự do phát triển và thích ứng trước mọi đổi thay.',
      6: 'Đỉnh cao của trách nhiệm gia đình, hôn nhân viên mãn, chữa lành và giáo dục.',
      7: 'Khai mở trí tuệ tâm linh, chuyên môn uyên bác, đắc ngộ triết học và tri thức đỉnh cao.',
      8: 'Gặt hái vinh quang tài chính, quyền lực điều hành quy mô lớn, danh tiếng vang xa.',
      9: 'Sứ mệnh phụng sự nhân đạo, tầm ảnh hưởng quốc tế và lòng trắc ẩn bao la.'
    };

    const CHALLENGE_MEANINGS = {
      0: 'Thử thách của sự toàn vẹn: Không có trở ngại cụ thể nhưng cần tự giác giữ chuẩn mực đạo đức cao nhất.',
      1: 'Học cách độc lập, kiên định với lập trường, không để người khác lấn át hay dựa dẫm.',
      2: 'Học cách làm chủ cảm xúc, tránh nhạy cảm quá đà và rèn luyện kỹ năng hợp tác chân thành.',
      3: 'Tập trung tư tưởng, tránh phân tán năng lượng vào quá nhiều việc, rèn luyện cách diễn đạt sắc sảo.',
      4: 'Học tính kỷ luật, kiên nhẫn, tránh nóng vội muốn đốt cháy giai đoạn.',
      5: 'Làm chủ sự tự do, tránh bốc đồng, duy trì sự kiên định trước những cám dỗ.',
      6: 'Tránh kỳ vọng quá mức vào người khác, chấp nhận sự không hoàn hảo trong các mối quan hệ.',
      7: 'Vượt qua nỗi sợ bị cô lập, mở lòng chia sẻ tri thức và tin tưởng vào vũ trụ.',
      8: 'Cân bằng giữa tham vọng vật chất và đạo đức, sử dụng tiền tài một cách có trách nhiệm.'
    };

    const pinnacles = [
      { peak: 1, age: peak1Age, ageRange: `Từ sinh ra đến ${peak1Age} tuổi`, number: pinnacle1, meaning: PINNACLE_MEANINGS[pinnacle1] || '', challenge: challenge1, challengeMeaning: CHALLENGE_MEANINGS[challenge1] || '' },
      { peak: 2, age: peak2Age, ageRange: `Từ ${peak1Age + 1} đến ${peak2Age} tuổi`, number: pinnacle2, meaning: PINNACLE_MEANINGS[pinnacle2] || '', challenge: challenge2, challengeMeaning: CHALLENGE_MEANINGS[challenge2] || '' },
      { peak: 3, age: peak3Age, ageRange: `Từ ${peak2Age + 1} đến ${peak3Age} tuổi`, number: pinnacle3, meaning: PINNACLE_MEANINGS[pinnacle3] || '', challenge: challenge3, challengeMeaning: CHALLENGE_MEANINGS[challenge3] || '' },
      { peak: 4, age: peak4Age, ageRange: `Từ ${peak3Age + 1} tuổi trở đi`, number: pinnacle4, meaning: PINNACLE_MEANINGS[pinnacle4] || '', challenge: challenge4, challengeMeaning: CHALLENGE_MEANINGS[challenge4] || '' }
    ];

    // Đối chiếu trường năng lượng Đông - Tây
    const lpTrait = NUMEROLOGY_TRAITS[lifePathNumber] || NUMEROLOGY_TRAITS[1];
    const dung1 = bazi.schools.phuUc.dungSingle;
    const hy1 = bazi.schools.phuUc.hySingle;
    const menhP = tuvi.palaces[tuvi.menhChiIdx];

    // 6. Biểu đồ Ma Trận Ngày Sinh 3x3 Pythagoras & Các Mũi Tên Sức Mạnh
    const birthDigits = `${day}${month}${year}`.split('').filter(d => d !== '0').map(Number);
    const digitCounts = {};
    for (let i = 1; i <= 9; i++) digitCounts[i] = 0;
    birthDigits.forEach(d => { if (digitCounts[d] !== undefined) digitCounts[d]++; });

    const matrixGrid = [
      [ { num: 3, count: digitCounts[3], label: 'Trí Não' }, { num: 6, count: digitCounts[6], label: 'Sáng Tạo' }, { num: 9, count: digitCounts[9], label: 'Hoài Bão' } ],
      [ { num: 2, count: digitCounts[2], label: 'Trực Giác' }, { num: 5, count: digitCounts[5], label: 'Cảm Xúc' }, { num: 8, count: digitCounts[8], label: 'Trí Tuệ' } ],
      [ { num: 1, count: digitCounts[1], label: 'Bản Thân' }, { num: 4, count: digitCounts[4], label: 'Kỷ Luật' }, { num: 7, count: digitCounts[7], label: 'Trải Nghiệm' } ]
    ];

    const arrowDefs = [
      { name: 'Kế Hoạch (1-2-3)', digits: [1, 2, 3], meaning: 'Khả năng lập trật tự, kế hoạch và tổ chức cuộc sống xuất sắc.' },
      { name: 'Ý Chí Kiên Cường (4-5-6)', digits: [4, 5, 6], meaning: 'Ý chí kiên cường, dũng cảm đối mặt nghịch cảnh, vượt qua thử thách.' },
      { name: 'Năng Động Thực Tế (7-8-9)', digits: [7, 8, 9], meaning: 'Năng động, nhanh nhẹn, thích trải nghiệm thực tiễn và khám phá.' },
      { name: 'Khéo Léo Kỹ Năng (1-4-7)', digits: [1, 4, 7], meaning: 'Khéo léo, thực tế, giỏi việc thủ công, quản trị và hiện thực hóa mục tiêu.' },
      { name: 'Cân Bằng Cảm Xúc (2-5-8)', digits: [2, 5, 8], meaning: 'Nội tâm phong phú, khả năng thấu cảm và cân bằng đời sống tinh thần.' },
      { name: 'Trí Tuệ Sáng Tạo (3-6-9)', digits: [3, 6, 9], meaning: 'Tư duy sắc bén, trí nhớ vượt trội, sáng tạo và học hỏi không ngừng.' },
      { name: 'Quyết Tâm Cao Độ (1-5-9)', digits: [1, 5, 9], meaning: 'Bền bỉ theo đuổi mục tiêu đến cùng, không bao giờ bỏ cuộc nửa chừng.' },
      { name: 'Trực Giác Tâm Linh (3-5-7)', digits: [3, 5, 7], meaning: 'Trực giác cực nhạy, có duyên giác ngộ triết học và tâm thức sâu sắc.' }
    ];

    const arrowsOfStrength = [];
    const arrowsOfWeakness = [];

    arrowDefs.forEach(ad => {
      const allPresent = ad.digits.every(d => digitCounts[d] > 0);
      const allAbsent = ad.digits.every(d => digitCounts[d] === 0);
      if (allPresent) {
        arrowsOfStrength.push(ad);
      } else if (allAbsent) {
        arrowsOfWeakness.push({
          name: `Trống ${ad.name.split(' (')[0]} (${ad.digits.join('-')})`,
          digits: ad.digits,
          remedy: `Thiếu trục này dễ có lúc thiếu tập trung hoặc phân vân. Khắc phục bằng cách bổ trợ hành **Dụng Thần (${dung1})** & **Hỷ Thần (${hy1})** để giữ vững cân bằng.`
        });
      }
    });

    const eastWestSynergy = `• **Con số Chủ đạo ${lifePathNumber} (${lpTrait.role}):** Trường năng lượng phương Tây biểu thị bạn sinh ra với sứ mệnh tiên phong và khai mở.
• **Giao thoa Bát Tự Đông Phương:** ${lpTrait.eastMatch}
• **Tương tác 1 Dụng Thần (${dung1}):** Kết hợp phẩm chất của Số ${lifePathNumber} cùng hành Dụng Thần **${dung1}** giúp bạn phát huy tối đa thế mạnh hành động mà không bị rơi vào điểm mù tâm lý.
• **Cung Mệnh Tử Vi tại ${menhP.chi}:** Tinh hệ tọa thủ (${menhP.chinhTinh.map(s => s.name).join(', ') || 'Vô Chính Diệu'}) chính là công cụ thực chiến để bạn hiện thực hóa sứ mệnh của con số này.`;

    // =========================================================================
    // 8 CHUYÊN ĐỀ THẦN SỐ HỌC NÂNG CAO BỔ SUNG
    // =========================================================================

    // PHẦN 1: QUÉT 4 CON SỐ NỢ NGHIỆP (13/4, 14/5, 16/7, 19/1), ĐAM MÊ ẨN GIẤU & BÀI HỌC KHUYẾT THIẾU
    const KARMIC_DEBT_DICT = {
      13: {
        code: '13/4',
        title: 'Nợ Nghiệp 13/4 — Bài Học Kỷ Luật, Kiên Trì & Không Đi Đường Tắt',
        meaning: 'Trong tiền kiếp hoặc tiềm thức, bạn từng có xu hướng buông xuôi hoặc tìm đường tắt dễ dàng. Ở kiếp này, vũ trụ trao cho bạn bài tập của Số 4: Càng kỷ luật, làm việc có quy trình và tự tay hoàn thành từng mục tiêu nhỏ, bạn càng xây dựng được cơ ngơi bền vững gấp bội người thường!',
        remedy: 'Tuyệt đối tránh đầu cơ lướt sóng ăn xổi; hãy lập danh sách việc cần làm mỗi ngày và kiên định theo đuổi mục tiêu dài hạn.'
      },
      14: {
        code: '14/5',
        title: 'Nợ Nghiệp 14/5 — Bài Học Làm Chủ Tự Do, Điều Độ & Giữ Cam Kết',
        meaning: 'Năng lượng 14/5 mang lại sự thông minh ứng biến cực nhanh nhưng dễ rơi vào trạng thái "cả thèm chóng chán", phân tán năng lượng hoặc thay đổi quyết định đột ngột.',
        remedy: 'Rèn luyện sự điều độ trong sinh hoạt, giữ trọn lời hứa trong hợp đồng và tình cảm, tránh vay nợ đòn bẩy quá mức.'
      },
      16: {
        code: '16/7',
        title: 'Nợ Nghiệp 16/7 — Bài Học Khiêm Cung, Buông Bỏ Bản Ngã & Thức Tỉnh Tâm Thức',
        meaning: 'Biểu tượng "Tòa Tháp Tái Sinh": Khi cái tôi quá cao hoặc quá đặt nặng danh lợi bề ngoài, cuộc sống dễ có những cú chạm thức tỉnh để bạn quay vào bên trong, khai mở trí tuệ sâu sắc và lòng khiêm nhường.',
        remedy: 'Luôn giữ thái độ khiêm tốn khi ở trên đỉnh cao, dành thời gian học tập chuyên sâu, thiền định và lắng nghe người bạn đời.'
      },
      19: {
        code: '19/1',
        title: 'Nợ Nghiệp 19/1 — Bài Học Tự Lực Cánh Sinh Đi Đôi Với Nâng Đỡ Cộng Đồng',
        meaning: 'Bạn có năng lực lãnh đạo độc lập cực mạnh nhưng dễ rơi vào tình trạng ôm đồm làm một mình hoặc áp đặt ý kiến lên người khác. Khi biết mở lòng đón nhận sự hợp tác và dùng quyền lực để giúp đỡ mọi người, bạn sẽ tỏa sáng như Mặt Trời!',
        remedy: 'Học cách ủy quyền, lắng nghe ý kiến trái chiều và tránh thái độ độc đoán trong gia đình cũng như công việc.'
      }
    };

    const hasKarmicIntermediate = (val) => {
      let cur = Number(val) || 0;
      if ([13, 14, 16, 19].includes(cur)) return cur;
      while (cur > 9) {
        if ([13, 14, 16, 19].includes(cur)) return cur;
        cur = String(cur).split('').map(Number).reduce((a, b) => a + b, 0);
        if ([13, 14, 16, 19].includes(cur)) return cur;
      }
      return null;
    };

    const rawDateTotal = `${day}${month}${year}`.split('').map(Number).reduce((a, b) => a + b, 0);
    const detectedKarmicDebts = [];
    const checkDebt = (label, rawVal) => {
      const k = hasKarmicIntermediate(rawVal);
      if (k && KARMIC_DEBT_DICT[k]) {
        detectedKarmicDebts.push({ position: label, ...KARMIC_DEBT_DICT[k] });
      }
    };
    checkDebt('Ngày Sinh', day);
    checkDebt('Đường Đời (Life Path)', rawDateTotal);
    checkDebt('Sứ Mệnh (Họ Tên)', destinySum);
    checkDebt('Linh Hồn (Nguyên Âm)', soulSum);
    checkDebt('Nhân Cách (Phụ Âm)', personalitySum);

    // Đam mê ẩn giấu (Hidden Passion) & Bài học khuyết thiếu (Karmic Lessons) từ Họ tên
    let maxNameFreq = 0;
    for (let i = 1; i <= 9; i++) {
      if (nameDigitCounts[i] > maxNameFreq) maxNameFreq = nameDigitCounts[i];
    }
    const hiddenPassionNums = [];
    const karmicLessonNums = [];
    for (let i = 1; i <= 9; i++) {
      if (nameDigitCounts[i] === maxNameFreq && maxNameFreq > 0) hiddenPassionNums.push(i);
      if (nameDigitCounts[i] === 0) karmicLessonNums.push(i);
    }

    const LESSON_MEANINGS = {
      1: 'Thiếu số 1 trong tên: Cần rèn thêm sự quyết đoán, dám nói lên chính kiến riêng thay vì chiều theo đám đông.',
      2: 'Thiếu số 2 trong tên: Cần học sự kiên nhẫn, lắng nghe tinh tế và kiểm soát sự nóng vội khi làm việc nhóm.',
      3: 'Thiếu số 3 trong tên: Cần tự tin thể hiện bản thân, rèn kỹ năng thuyết trình và mở lòng chia sẻ niềm vui.',
      4: 'Thiếu số 4 trong tên: Cần rèn tính kỷ luật, quản lý chi tiêu có kế hoạch và làm việc ngăn nắp chi tiết.',
      5: 'Thiếu số 5 trong tên: Cần bước ra khỏi vùng an toàn, cởi mở đón nhận công nghệ và những thay đổi mới.',
      6: 'Thiếu số 6 trong tên: Cần dành nhiều thời gian ấm áp hơn cho gia đình và học cách thể hiện sự quan tâm bằng lời nói.',
      7: 'Thiếu số 7 trong tên: Cần rèn thói quen phân tích sâu trước khi tin người hoặc xuống tiền đầu tư.',
      8: 'Thiếu số 8 trong tên: Cần nâng cao kiến thức quản trị tài chính, đọc hiểu dòng tiền và định giá đúng năng lực bản thân.',
      9: 'Thiếu số 9 trong tên: Cần mở rộng tầm nhìn bao dung, học cách buông bỏ chuyện cũ và hướng tới giá trị cộng đồng.'
    };

    const karmicAndLessons = {
      detectedKarmicDebts,
      allKarmicDebtDict: Object.values(KARMIC_DEBT_DICT),
      hiddenPassionNums,
      hiddenPassionRole: hiddenPassionNums.map(n => `Số ${n} (${NUMEROLOGY_TRAITS[n]?.role || ''})`).join(' • '),
      karmicLessons: karmicLessonNums.map(n => ({ num: n, desc: LESSON_MEANINGS[n] }))
    };

    // PHẦN 2: BIỂU ĐỒ TỔNG HỢP (NGÀY SINH + HỌ TÊN) & CÔNG CỤ ĐẶT BIỆT DANH BÙ KHUYẾT
    const combinedCounts = {};
    const stillMissingDigits = [];
    for (let i = 1; i <= 9; i++) {
      combinedCounts[i] = (digitCounts[i] || 0) + (nameDigitCounts[i] || 0);
      if (combinedCounts[i] === 0) stillMissingDigits.push(i);
    }

    const combinedMatrixGrid = [
      [ { num: 3, bCount: digitCounts[3], nCount: nameDigitCounts[3], total: combinedCounts[3], label: 'Trí Não' }, { num: 6, bCount: digitCounts[6], nCount: nameDigitCounts[6], total: combinedCounts[6], label: 'Sáng Tạo' }, { num: 9, bCount: digitCounts[9], nCount: nameDigitCounts[9], total: combinedCounts[9], label: 'Hoài Bão' } ],
      [ { num: 2, bCount: digitCounts[2], nCount: nameDigitCounts[2], total: combinedCounts[2], label: 'Trực Giác' }, { num: 5, bCount: digitCounts[5], nCount: nameDigitCounts[5], total: combinedCounts[5], label: 'Cảm Xúc' }, { num: 8, bCount: digitCounts[8], nCount: nameDigitCounts[8], total: combinedCounts[8], label: 'Trí Tuệ' } ],
      [ { num: 1, bCount: digitCounts[1], nCount: nameDigitCounts[1], total: combinedCounts[1], label: 'Bản Thân' }, { num: 4, bCount: digitCounts[4], nCount: nameDigitCounts[4], total: combinedCounts[4], label: 'Kỷ Luật' }, { num: 7, bCount: digitCounts[7], nCount: nameDigitCounts[7], total: combinedCounts[7], label: 'Trải Nghiệm' } ]
    ];

    const filledArrowsByName = [];
    arrowDefs.forEach(ad => {
      const hadInBirth = ad.digits.every(d => digitCounts[d] > 0);
      const hasInCombined = ad.digits.every(d => combinedCounts[d] > 0);
      if (!hadInBirth && hasInCombined) {
        filledArrowsByName.push(ad);
      }
    });

    const NICKNAME_SUGGESTIONS_BY_DIGIT = {
      1: { letters: 'A, J, S', names: 'An, Ánh, Sơn, Sam, Alex, Jason, Sunny', benefit: 'Bổ sung năng lượng Độc lập, Chủ động và Khởi xướng (Số 1).' },
      2: { letters: 'B, K, T', names: 'Bình, Bảo, Khánh, Tâm, Tom, Ben, Kate', benefit: 'Bổ sung sự Tinh tế, Lắng nghe, Kết nối và Trực giác (Số 2).' },
      3: { letters: 'C, L, U', names: 'Châu, Chi, Lâm, Linh, Uyên, Lucas, Chloe', benefit: 'Bổ sung Tư duy ngôn từ, Sáng tạo và Truyền cảm hứng (Số 3).' },
      4: { letters: 'D, M, V', names: 'Dũng, Minh, Mai, Vũ, Vân, David, Mia, Victor', benefit: 'Bổ sung tính Kỷ luật, Chắc chắn và Quản lý tài sản (Số 4).' },
      5: { letters: 'E, N, W', names: 'Nam, Ngọc, Nhi, Nguyên, Eric, Nina, William', benefit: 'Bổ sung Năng lượng trung tâm (Số 5), nối liền các mũi tên Quyết tâm 1-5-9 và Ý chí 4-5-6!' },
      6: { letters: 'F, O, X', names: 'Oanh, Phong, Phúc, Felix, Olivia, Fiona', benefit: 'Bổ sung Phúc khí gia đình, Sự chăm sóc và Nghệ thuật (Số 6).' },
      7: { letters: 'G, P, Y', names: 'Giang, Gia, Phát, Phương, Yến, Grace, Peter, Ruby', benefit: 'Bổ sung Chiều sâu học thuật, Chiến lược và Trực giác tâm linh (Số 7).' },
      8: { letters: 'H, Q, Z', names: 'Hưng, Hà, Quân, Quang, Henry, Hannah, Queenie', benefit: 'Bổ sung Nhạy bén thương trường, Quản trị dòng tiền lớn và Quyền uy (Số 8).' },
      9: { letters: 'I, R', names: 'Kiên, Liên, Minh, Ryan, Iris, Richard, Rose', benefit: 'Bổ sung Hoài bão lớn, Tầm nhìn xa và Sức hút cộng đồng (Số 9).' }
    };

    const targetBalancerDigits = stillMissingDigits.length > 0
      ? stillMissingDigits
      : [1, 5, 8, 9].filter(d => digitCounts[d] === 0);
    const balancerRecommendations = (targetBalancerDigits.length > 0 ? targetBalancerDigits : [5, 8]).map(d => ({
      digit: d,
      ...NICKNAME_SUGGESTIONS_BY_DIGIT[d]
    }));

    const nameGridAndBalancer = {
      nameDigitCounts,
      combinedMatrixGrid,
      filledArrowsByName,
      stillMissingDigits,
      balancerRecommendations
    };

    // PHẦN 3: BỘ 4 CHỈ SỐ CHUYÊN SÂU — CẦU NỐI NỘI TÂM (BRIDGE NUMBERS), TƯ DUY LÝ TRÍ, TIỀM THỨC & CÂN BẰNG
    const bridgeLifeDestiny = Math.abs(baseLifePath - baseDestiny);
    const bridgeSoulPersonality = Math.abs(soulNumber - personalityNumber);
    const givenName = cleanWords[cleanWords.length - 1] || cleanName;
    const givenNameSum = givenName.split('').reduce((acc, ch) => acc + (PYTHAGOREAN_LETTER_MAP[ch] || 0), 0);
    const rationalThoughtNumber = reducePythagorean(givenNameSum + day, false);
    const subconsciousSelfNumber = Math.max(1, 9 - karmicLessonNums.length);
    const initialsSum = cleanWords.reduce((acc, w) => acc + (PYTHAGOREAN_LETTER_MAP[w[0]] || 0), 0);
    const balanceNumber = reducePythagorean(initialsSum || destinySum, false);

    const BRIDGE_ADVICE = {
      0: 'Hai chỉ số đồng điệu tuyệt đối! Bạn sống và làm việc hoàn toàn đúng với bản chất thật của mình, không hề có sự giằng xé nội tâm.',
      1: 'Chìa khóa nối kết là **Số 1 (Tự chủ & Quyết đoán)**: Hãy tin vào quyết định của chính mình, chủ động dẫn dắt thay vì chờ đợi.',
      2: 'Chìa khóa nối kết là **Số 2 (Thấu cảm & Kiên nhẫn)**: Học cách lắng nghe, mềm mỏng và tìm người đồng hành ăn ý.',
      3: 'Chìa khóa nối kết là **Số 3 (Diễn đạt & Lạc quan)**: Hãy nói ra mong muốn trong lòng một cách vui vẻ, sáng tạo thay vì giữ kín.',
      4: 'Chìa khóa nối kết là **Số 4 (Thực tế & Kế hoạch)**: Biến những ý tưởng bay bổng thành bảng kế hoạch chi tiết từng bước.',
      5: 'Chìa khóa nối kết là **Số 5 (Linh hoạt & Đổi mới)**: Đừng sợ thay đổi; càng trải nghiệm thực tế và cởi mở bạn càng tìm thấy sự cân bằng.',
      6: 'Chìa khóa nối kết là **Số 6 (Yêu thương & Trách nhiệm)**: Lấy gia đình và sự chân thành làm điểm tựa cho mọi quyết định lớn.',
      7: 'Chìa khóa nối kết là **Số 7 (Chiêm nghiệm & Chuyên sâu)**: Dành khoảng lặng riêng tư mỗi ngày để phân tích bản chất sự việc.',
      8: 'Chìa khóa nối kết là **Số 8 (Quản trị & Thực tiễn)**: Nhìn thẳng vào hiệu quả tài chính và giá trị thực tế mang lại.'
    };

    const bridgeAndDeepIndices = {
      bridgeLifeDestiny,
      bridgeLifeDestinyDesc: BRIDGE_ADVICE[bridgeLifeDestiny] || BRIDGE_ADVICE[1],
      bridgeSoulPersonality,
      bridgeSoulPersonalityDesc: BRIDGE_ADVICE[bridgeSoulPersonality] || BRIDGE_ADVICE[2],
      rationalThoughtNumber,
      rationalThoughtDesc: `Con số Tư Duy Lý Trí **${rationalThoughtNumber}** (${NUMEROLOGY_TRAITS[rationalThoughtNumber]?.role || ''}) cho biết cách bộ não của bạn phân tích thông tin khi đứng trước bài toán tài chính hoặc sự nghiệp.`,
      subconsciousSelfNumber,
      subconsciousSelfDesc: `Chỉ số Sức Mạnh Tiềm Thức đạt **${subconsciousSelfNumber}/9 điểm** — phản ánh độ nhạy bén và bình tĩnh tự nhiên của bạn khi đối mặt với tình huống khẩn cấp.`,
      balanceNumber,
      balanceDesc: `Khi gặp áp lực hoặc khủng hoảng, hãy dùng phẩm chất của **Số Cân Bằng ${balanceNumber}** (${NUMEROLOGY_TRAITS[balanceNumber]?.role || ''}) kết hợp hành **Dụng Thần ${dung1}** để lấy lại thế chủ động ngay lập tức.`
    };

    // PHẦN 4: ĐỒ HÌNH SÓNG VẬN MỆNH 9 NĂM (2024 – 2032) & DỰ BÁO NGÀY CÁ NHÂN (PERSONAL DAY)
    const WAVE_HEIGHT_BY_PY = { 1: 55, 2: 48, 3: 68, 4: 42, 5: 78, 6: 72, 7: 40, 8: 96, 9: 88 };
    const WAVE_TITLE_BY_PY = {
      1: 'Năm 1: Khởi Đầu & Gieo Hạt Mới',
      2: 'Năm 2: Kết Nối & Nuôi Dưỡng Quan Hệ',
      3: 'Năm 3: Phát Triển & Mở Rộng Giao Tiếp',
      4: 'Năm 4: Củng Cố Nền Móng & Kỷ Luật',
      5: 'Năm 5: Bước Ngoặt Tự Do & Đột Phá',
      6: 'Năm 6: Hôn Nhân, Gia Đình & Trách Nhiệm',
      7: 'Năm 7: Học Hỏi Chiều Sâu & Tĩnh Lặng',
      8: 'Năm 8: Đỉnh Cao Tài Chính & Thành Tựu',
      9: 'Năm 9: Thu Hoạch Viên Mãn & Thanh Lọc'
    };

    const nineYearWave = [];
    for (let yr = 2024; yr <= 2032; yr++) {
      const py = reducePythagorean(sumDay + sumMonth + reducePythagorean(yr, false), false);
      nineYearWave.push({
        year: yr,
        personalYear: py,
        height: WAVE_HEIGHT_BY_PY[py] || 60,
        shortTitle: WAVE_TITLE_BY_PY[py] || '',
        isSelected: yr === currentYear
      });
    }

    const nowDt = extraOpts.customDateStr ? new Date(extraOpts.customDateStr + 'T12:00:00') : new Date();
    const tDay = nowDt.getDate() || 8;
    const tMonth = (nowDt.getMonth() + 1) || 11;
    const tYear = nowDt.getFullYear() || 2026;
    const curPY = reducePythagorean(sumDay + sumMonth + reducePythagorean(tYear, false), false);
    const curPM = reducePythagorean(curPY + tMonth, false);
    const curPD = reducePythagorean(curPM + tDay, false);

    const PERSONAL_DAY_GUIDE = {
      1: { badge: '🚀 Ngày Khởi Sự Độc Lập', doTip: 'Bắt đầu dự án mới, nộp hồ sơ, ra quyết định nhanh gọn.', avoidTip: 'Tránh chần chừ hoặc phụ thuộc vào người khác.' },
      2: { badge: '🤝 Ngày Đàm Phán & Lắng Nghe', doTip: 'Gặp gỡ đối tác, hòa giải bất đồng, chăm sóc khách hàng.', avoidTip: 'Tránh tranh cãi tay đôi hoặc ép buộc tiến độ.' },
      3: { badge: '✨ Ngày Sáng Tạo & Truyền Thông', doTip: 'Thuyết trình, bán hàng, viết lách, gặp gỡ bạn bè.', avoidTip: 'Tránh nói quá lời hoặc tiêu tiền theo cảm hứng.' },
      4: { badge: '📋 Ngày Kỷ Luật & Rà Soát Sổ Sách', doTip: 'Kiểm tra hợp đồng, cân đối thu chi, sắp xếp lại quy trình.', avoidTip: 'Tránh đầu tư mạo hiểm hoặc làm việc qua loa.' },
      5: { badge: '⚡ Ngày Đột Phá & Dịch Chuyển', doTip: 'Đi công tác, thử nghiệm ý tưởng mới, mở rộng thị trường.', avoidTip: 'Tránh bốc đồng hủy bỏ kế hoạch đang chạy tốt.' },
      6: { badge: '🏡 Ngày Gia Đạo & Chăm Sóc Tri Kỷ', doTip: 'Dành thời gian cho người thân, làm đẹp không gian sống, chốt việc liên quan nhà cửa.', avoidTip: 'Tránh ôm đồm việc của người khác vào mình.' },
      7: { badge: '🧘 Ngày Chiêm Nghiệm & Nghiên Cứu', doTip: 'Học chuyên môn sâu, kiểm tra chiến lược, nghỉ ngơi dưỡng thần.', avoidTip: 'Tránh ký kết hợp đồng lớn khi chưa đọc kỹ từng điều khoản.' },
      8: { badge: '💰 Ngày Vượng Tài & Chốt Giao Dịch Lớn', doTip: 'Đàm phán lương thưởng, thu hồi công nợ, ký hợp đồng thương mại, đầu tư.', avoidTip: 'Tránh nóng nảy quyền lực hoặc xem nhẹ tiểu tiết pháp lý.' },
      9: { badge: '🌟 Ngày Hoàn Tất & Gieo Nhân Lành', doTip: 'Tổng kết công việc tồn đọng, làm từ thiện, dọn dẹp cái cũ để đón chu kỳ mới.', avoidTip: 'Tránh khởi công dự án hoàn toàn mới dài hạn trong ngày số 9.' }
    };

    const nineYearWaveAndDaily = {
      nineYearWave,
      dateFormatted: `${String(tDay).padStart(2, '0')}/${String(tMonth).padStart(2, '0')}/${tYear}`,
      personalYear: curPY,
      personalMonth: curPM,
      personalDay: curPD,
      dayGuide: PERSONAL_DAY_GUIDE[curPD] || PERSONAL_DAY_GUIDE[1]
    };

    // PHẦN 5: ĐỌ ĐỘ HỢP THẦN SỐ HỌC ĐÔI LỨA & ĐỐI TÁC KINH DOANH
    const partnerName = extraOpts.partnerName || 'Nguyễn Bảo Ngọc';
    const partnerDateStr = extraOpts.partnerDateStr || '1993-08-16';
    const [pYr, pMo, pDa] = partnerDateStr.split('-').map(Number);
    const pDayVal = pDa || 16;
    const pMonthVal = pMo || 8;
    const pYearVal = pYr || 1993;

    const pLifePath = reducePythagorean(reducePythagorean(pDayVal, false) + reducePythagorean(pMonthVal, false) + reducePythagorean(pYearVal, false), true);
    const pCleanName = partnerName.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z]/g, '');
    let pDestSum = 0, pSoulSum = 0;
    for (let ch of pCleanName) {
      const v = PYTHAGOREAN_LETTER_MAP[ch] || 0;
      pDestSum += v;
      if (VOWELS.includes(ch)) pSoulSum += v;
    }
    const pDestiny = reducePythagorean(pDestSum || 6, true);
    const pSoul = reducePythagorean(pSoulSum || 2, false);

    // Nhóm tương hợp tự nhiên: (1-5-7), (2-4-8), (3-6-9)
    const getGroup = (n) => {
      const b = n === 11 ? 2 : (n === 22 ? 4 : (n === 33 ? 6 : n));
      if ([1, 5, 7].includes(b)) return 'Nhóm Tư Duy & Độc Lập (1 – 5 – 7)';
      if ([2, 4, 8].includes(b)) return 'Nhóm Thực Tế & Kinh Doanh (2 – 4 – 8)';
      return 'Nhóm Sáng Tạo & Cảm Xúc (3 – 6 – 9)';
    };

    const groupA = getGroup(baseLifePath);
    const groupB = getGroup(pLifePath);
    const isSameGroup = groupA === groupB;
    const compScore = isSameGroup ? 92 : (Math.abs(baseLifePath - (pLifePath > 9 ? reducePythagorean(pLifePath, false) : pLifePath)) % 2 === 0 ? 85 : 79);

    const partnerCompatibility = {
      partnerName,
      partnerDateStr,
      pLifePath,
      pLifePathRole: NUMEROLOGY_TRAITS[pLifePath]?.role || '',
      pDestiny,
      pSoul,
      groupA,
      groupB,
      compScore,
      verdictBadge: compScore >= 90 ? '🌟 Đồng Điệu Tuyệt Vời (Cùng Nhóm Tần Số)' : '💞 Bổ Khuyết Hoàn Hảo (Ghép Đôi Cùng Tiến)',
      loveSynergy: `Giữa **Số Linh Hồn ${soulNumber}** của bạn và **Số Linh Hồn ${pSoul}** của **${partnerName}**: Hai người mang lại cho nhau cảm giác tin cậy, một người giỏi hoạch định tầm nhìn, một người tinh tế giữ lửa tổ ấm.`,
      bizSynergy: `Khi hợp tác làm ăn giữa **Đường Đời ${lifePathNumber} (Sứ mệnh ${destinyNumber})** và **Đường Đời ${pLifePath} (Sứ mệnh ${pDestiny})**: Người mang số mạnh về chiến lược/mở rộng nên phụ trách đối ngoại, người mang số mạnh về quản trị/chi tiết nên nắm giữ ngân khố tài chính.`
    };

    // PHẦN 6: HỆ THẦN SỐ HỌC CHALDEAN CỔ ĐẠI (1–8) & Ý NGHĨA CON SỐ KÉP (10 – 52)
    const CHALDEAN_MAP = {
      'A': 1, 'I': 1, 'J': 1, 'Q': 1, 'Y': 1,
      'B': 2, 'K': 2, 'R': 2,
      'C': 3, 'G': 3, 'L': 3, 'S': 3,
      'D': 4, 'M': 4, 'T': 4,
      'E': 5, 'H': 5, 'N': 5, 'X': 5,
      'U': 6, 'V': 6, 'W': 6,
      'O': 7, 'Z': 7,
      'F': 8, 'P': 8
    };

    let chaldeanCompound = 0;
    for (let ch of cleanName) {
      chaldeanCompound += (CHALDEAN_MAP[ch] || 0);
    }
    if (chaldeanCompound < 10) chaldeanCompound += 15;
    const chaldeanSingle = reducePythagorean(chaldeanCompound, false);

    const CHALDEAN_COMPOUND_DICT = {
      10: { title: '10/1 — Bánh Xe Vận Mệnh (Wheel of Fortune)', isGood: true, desc: 'Con số của danh dự, niềm tin và sự thăng trầm vươn lên đỉnh cao. Mọi kế hoạch đều có cơ hội thành tựu lớn.' },
      14: { title: '14/5 — Chuyển Động Dòng Tiền & Truyền Thông', isGood: true, desc: 'Rất mạnh về thương mại, giao dịch, truyền thông đại chúng và thu hút đám đông.' },
      15: { title: '15/6 — Từ Trường Quyến Rũ & Nghệ Thuật', isGood: true, desc: 'Sức hút cá nhân cực lớn, có tài ăn nói thuyết phục và dễ nhận được quà tặng, tài lộc từ quý nhân.' },
      19: { title: '19/1 — Hoàng Tử Thiên Đường (The Prince of Heaven)', isGood: true, desc: 'Một trong những con số kép đại cát nhất hệ Chaldean! Biểu trưng cho ánh sáng Mặt Trời chiến thắng mọi trở ngại, mang lại hạnh phúc và vinh quang.' },
      21: { title: '21/3 — Vương Miện Của Pháp Sư (The Crown of the Magi)', isGood: true, desc: 'Con số của sự thăng tiến vượt bậc, chiến thắng vẻ vang sau nỗ lực bền bỉ.' },
      23: { title: '23/5 — Ngôi Sao Hoàng Gia Sư Tử (The Royal Star of the Lion)', isGood: true, desc: 'Báo hiệu luôn được các bậc quyền quý, lãnh đạo cấp cao che chở và nâng đỡ trên con đường sự nghiệp.' },
      24: { title: '24/6 — Tình Yêu, Tiền Tài & Quý Nhân Khác Giới', isGood: true, desc: 'Đại lợi cả về hôn nhân gia đạo lẫn tích lũy tài sản vật chất.' },
      27: { title: '27/9 — Quyền Trượng Trí Tuệ & Lãnh Đạo', isGood: true, desc: 'Tư duy độc lập, sáng tạo, gặt hái thành quả lớn nhờ trí óc và tầm nhìn riêng.' },
      32: { title: '32/5 — Phép Màu Kết Nối Đa Quốc Gia', isGood: true, desc: 'Giống như số 14 và 23, số 32 cực kỳ may mắn cho doanh nghiệp, thương hiệu và người làm kinh doanh.' },
      37: { title: '37/1 — Tình Bạn Hoàng Kim & Đối Tác Đắc Lực', isGood: true, desc: 'Thu hút những người bạn tri kỷ, cộng sự trung thành và nhân duyên tốt đẹp.' },
      41: { title: '41/5 — Sức Hút Thủ Lĩnh & Thành Đạt', isGood: true, desc: 'Năng lượng dồi dào, làm chủ cuộc chơi và mở rộng quy mô tài chính.' },
      46: { title: '46/1 — Đế Chế Thịnh Vượng & Bền Vững', isGood: true, desc: 'Kết hợp trí tuệ (4) và phúc lộc (6) tạo thành nền tảng cơ nghiệp vững chắc (1).' }
    };

    const matchedCompound = CHALDEAN_COMPOUND_DICT[chaldeanCompound] || {
      title: `${chaldeanCompound}/${chaldeanSingle} — Tần Số Rung Động Thực Chiến (Rút gọn về Số ${chaldeanSingle})`,
      isGood: ![13, 16, 18].includes(chaldeanCompound),
      desc: `Con số kép **${chaldeanCompound}** kết tinh năng lượng của chữ số hàng chục và hàng đơn vị, hội tụ về tần số **Số ${chaldeanSingle}** (${NUMEROLOGY_TRAITS[chaldeanSingle]?.role || ''}), giúp tăng cường bản lĩnh tự chủ trên thương trường.`
    };

    const chaldeanSystem = {
      chaldeanCompound,
      chaldeanSingle,
      matchedCompound,
      famousCompounds: Object.entries(CHALDEAN_COMPOUND_DICT).map(([k, v]) => ({ num: Number(k), ...v }))
    };

    // PHẦN 7: THẦN SỐ HỌC ĐỊA CHỈ NHÀ, SỐ CĂN HỘ CHUNG CƯ & SỐ TÀI KHOẢN NGÂN HÀNG
    const houseInput = String(extraOpts.houseNumber || '1208').trim();
    const bankInput = String(extraOpts.bankNumber || '6886').trim();

    const calcAlphaNumericVib = (str) => {
      const clean = str.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      let s = 0;
      for (let ch of clean) {
        if (/[0-9]/.test(ch)) s += Number(ch);
        else if (PYTHAGOREAN_LETTER_MAP[ch]) s += PYTHAGOREAN_LETTER_MAP[ch];
      }
      return reducePythagorean(s || 8, false);
    };

    const houseVibNum = calcAlphaNumericVib(houseInput);
    const bankVibNum = calcAlphaNumericVib(bankInput);

    const HOUSE_VIB_MEANINGS = {
      1: { title: 'Nhà / Căn Hộ Số 1 — Không Gian Độc Lập & Khởi Nghiệp', desc: 'Nuôi dưỡng ý chí tự lập, sáng tạo cá nhân, cực hợp cho người làm chủ, freelancer hoặc người trẻ lập nghiệp.' },
      2: { title: 'Nhà / Căn Hộ Số 2 — Tổ Ấm Dịu Dàng & Hòa Thuận', desc: 'Trường khí êm dịu, gắn kết tình cảm đôi lứa và gia đình; bước vào nhà luôn thấy bình yên thư thái.' },
      3: { title: 'Nhà / Căn Hộ Số 3 — Không Gian Niềm Vui & Giao Lưu', desc: 'Nhà luôn rộn ràng tiếng cười, vượng nhân khí, rất hợp gia đình trẻ hoặc người làm nghệ thuật, truyền thông.' },
      4: { title: 'Nhà / Căn Hộ Số 4 — Nền Tảng Vững Chãi & Tích Sản', desc: 'Mang năng lượng ổn định, kỷ luật, giúp gia chủ tiết kiệm tiền bạc và tập trung xây dựng sự nghiệp bền vững.' },
      5: { title: 'Nhà / Căn Hộ Số 5 — Năng Động, Linh Hoạt & Đa Kết Nối', desc: 'Luồng khí lưu thông mạnh mẽ, hợp với người hay đi công tác, kinh doanh thương mại hoặc làm công nghệ.' },
      6: { title: 'Nhà / Căn Hộ Số 6 — Cung Đàn Hạnh Phúc, Vượng Thê Tử & Thẩm Mỹ', desc: 'Một trong những số nhà đẹp nhất cho gia đình! Vượng tình yêu thương, con cái ngoan ngoãn và tài lộc ổn định.' },
      7: { title: 'Nhà / Căn Hộ Số 7 — Tịnh Thất Trí Tuệ & Nghỉ Dưỡng Sâu', desc: 'Không gian yên tĩnh, rất tốt cho việc học tập, nghiên cứu chuyên sâu, thiền định và phục hồi năng lượng.' },
      8: { title: 'Nhà / Căn Hộ Số 8 — Cung Tài Lộc & Thịnh Vượng Thương Trường', desc: 'Tần số thu hút dòng tiền, cơ hội đầu tư và thăng tiến quyền lực mạnh mẽ nhất trong 9 con số!' },
      9: { title: 'Nhà / Căn Hộ Số 9 — Không Gian Nhân Ái & Thành Tựu Viên Mãn', desc: 'Mang lại tầm nhìn rộng mở, phúc đức viên mãn và sự kính trọng từ cộng đồng xung quanh.' }
    };

    const houseAndBankVibration = {
      houseInput,
      houseVibNum,
      houseInfo: HOUSE_VIB_MEANINGS[houseVibNum] || HOUSE_VIB_MEANINGS[8],
      houseRemedy: `💡 **Mẹo tinh chỉnh tần số ngôi nhà:** Ngôi nhà **${houseInput}** mang tần số **Số ${houseVibNum}**. Để cộng hưởng tốt nhất với **Số Chủ Đạo ${lifePathNumber}** và **Dụng Thần ${dung1}** của bạn, hãy trang trí cửa ra vào bằng thảm hoặc vật phẩm mang màu của hành **${dung1}** (${KnowledgeBase.REMEDY_BY_ELEMENT[dung1]?.colors || ''})!`,
      bankInput,
      bankVibNum,
      bankInfo: `Đuôi số tài khoản / Mật khẩu **${bankInput}** hội tụ về **Năng lượng Số ${bankVibNum}** (${NUMEROLOGY_TRAITS[bankVibNum]?.role || ''}) — ${[6, 8, 9, 1].includes(bankVibNum) ? '🌟 Rất vượng cho việc thu hút dòng tiền kinh doanh và tích lũy tài sản!' : '✅ Hợp cho việc quản lý chi tiêu ổn định và giao dịch thanh khoản nhanh.'}`
    };

    // PHẦN 8: BẢN ĐỒ HƯỚNG NGHIỆP, MÔ HÌNH KIẾM TIỀN & "LỖ HỔNG RÒ RỈ TIỀN" THEO THẦN SỐ HỌC
    const WEALTH_BLUEPRINT_BY_LP = {
      1: {
        topCareers: 'Giám đốc điều hành (CEO), Nhà sáng lập Startup, Quản lý dự án, Kỹ sư trưởng, Tư vấn độc lập.',
        wealthModel: 'Kiếm tiền tốt nhất khi được làm chủ quyết định, dẫn đầu thị trường ngách hoặc xây dựng thương hiệu cá nhân độc bản.',
        moneyLeak: 'Dễ chi tiêu mạnh tay vì sĩ diện hoặc tự quyết định đầu tư lớn một mình mà không tham khảo chuyên gia thẩm định rủi ro.',
        lockVaultTip: 'Luôn có một cố vấn tài chính (mang số 4 hoặc số 8) kiểm duyệt trước khi xuống tiền dự án mới.'
      },
      2: {
        topCareers: 'Ngoại giao, Nhân sự (HR), Tư vấn tâm lý, Chăm sóc khách hàng VIP, Trợ lý cấp cao, Hòa giải viên.',
        wealthModel: 'Làm giàu bền vững thông qua hợp tác liên doanh, làm cầu nối trung gian hoặc đồng hành cùng một thủ lĩnh mạnh.',
        moneyLeak: 'Cả nể cho bạn bè/người thân vay mượn tiền không giấy tờ hoặc ngại đòi quyền lợi tài chính xứng đáng với công sức.',
        lockVaultTip: 'Tách bạch rõ ràng tình cảm và tiền bạc; cài đặt trích quỹ tiết kiệm tự động hàng tháng.'
      },
      3: {
        topCareers: 'Marketing, Truyền thông, Sáng tạo nội dung, Diễn giả, Đào tạo, Nghệ thuật, Thiết kế, Kinh doanh dịch vụ.',
        wealthModel: 'Tiền bạc đến từ ngôn từ, sức hút truyền thông, ý tưởng sáng tạo và khả năng kết nối đám đông.',
        moneyLeak: 'Mua sắm theo cảm xúc nhất thời ("vui tay chốt đơn") hoặc đầu tư dàn trải vào quá nhiều ý tưởng cùng lúc.',
        lockVaultTip: 'Áp dụng quy tắc "Chờ 48 giờ" trước mọi khoản chi lớn và chuyển lợi nhuận sang tài sản cố định.'
      },
      4: {
        topCareers: 'Tài chính – Ngân hàng, Kế toán – Kiểm toán, Bất động sản, Xây dựng, Kỹ thuật phần mềm, Quản trị vận hành.',
        wealthModel: 'Giàu có chắc chắn nhờ tích sản dài hạn (đất đai, cổ phiếu giá trị), chuyên môn kỹ thuật sâu và quản trị hệ thống.',
        moneyLeak: 'Đôi khi quá cẩn trọng an toàn nên bỏ lỡ các cơ hội nhân tài sản ở chân sóng chu kỳ mới.',
        lockVaultTip: 'Chia danh mục thành 80% an toàn tích lũy và 20% đầu tư tăng trưởng theo đúng năm cá nhân số 1, 5, 8.'
      },
      5: {
        topCareers: 'Thương mại quốc tế, Du lịch – Xuất nhập khẩu, Công nghệ mới, Đầu tư mạo hiểm, Bán hàng đa kênh.',
        wealthModel: 'Kiếm tiền cực nhạy nhờ nắm bắt xu hướng mới, xoay vòng vốn nhanh và đa dạng hóa nguồn thu nhập.',
        moneyLeak: 'Ưa mạo hiểm, dễ bị cuốn theo sóng FOMO thị trường hoặc thay đổi định hướng kinh doanh quá sớm.',
        lockVaultTip: 'Mỗi khi thắng lớn ở các thương vụ ngắn hạn, hãy rút ngay 50% gốc + lãi khóa vào Bất động sản hoặc Vàng.'
      },
      6: {
        topCareers: 'Y tế – Chăm sóc sức khỏe, Giáo dục, Thẩm mỹ – Làm đẹp, Nội thất, Nhà hàng – Khách sạn, Quản lý gia sản.',
        wealthModel: 'Tài lộc tự tìm đến khi bạn cung cấp các sản phẩm/dịch vụ nâng cao chất lượng sống, sức khỏe và vẻ đẹp cho cộng đồng.',
        moneyLeak: 'Hay gánh vác chi phí vượt quá khả năng cho người thân hoặc định giá dịch vụ của mình quá rẻ vì lòng tốt.',
        lockVaultTip: 'Đặt hạn mức quỹ hỗ trợ gia đình hợp lý và ưu tiên tích lũy tài sản đứng tên chung vợ chồng.'
      },
      7: {
        topCareers: 'Chuyên gia phân tích dữ liệu/tài chính, Nghiên cứu R&D, Công nghệ AI/IT, Luật sư, Triết học, Huyền học.',
        wealthModel: 'Làm giàu bằng tri thức độc quyền, bằng sáng chế, đầu tư giá trị dựa trên phân tích dữ liệu chuyên sâu.',
        moneyLeak: 'Ngại tiếp thị bản thân hoặc quá đa nghi nên ít tận dụng đòn bẩy hợp tác xã hội.',
        lockVaultTip: 'Kết hợp với đối tác giỏi thương mại (Số 3, 5, 8) để thương mại hóa năng lực chuyên môn đỉnh cao của bạn.'
      },
      8: {
        topCareers: 'Chủ doanh nghiệp, Đầu tư tài chính, Quản lý quỹ, Bất động sản quy mô lớn, Giám đốc thương mại.',
        wealthModel: 'Sinh ra để vận hành dòng tiền lớn, dùng đòn bẩy vốn, M&A và xây dựng hệ thống kinh doanh tự vận hành.',
        moneyLeak: 'Khi quá tham vọng mở rộng quy mô nhanh dễ gặp áp lực dòng tiền mặt hoặc rủi ro pháp lý hợp đồng.',
        lockVaultTip: 'Luôn duy trì quỹ dự phòng thanh khoản tối thiểu 12 tháng và tuân thủ tuyệt đối chuẩn mực pháp lý.'
      },
      9: {
        topCareers: 'Tổ chức quốc tế, Giáo dục – Đào tạo cộng đồng, Nghệ thuật đại chúng, Y dược nhân đạo, Lãnh đạo truyền cảm hứng.',
        wealthModel: 'Khi bạn giải quyết vấn đề cho càng nhiều người (quy mô cộng đồng lớn), tiền tài và danh tiếng sẽ tự động đổ về.',
        moneyLeak: 'Hào phóng quá mức, hay cho đi mà không tính toán hoặc tin người dẫn đến thất thoát vốn.',
        lockVaultTip: 'Ủy quyền quản lý sổ sách thu chi cho người thân/giám đốc tài chính cẩn mật.'
      }
    };

    const wpBase = WEALTH_BLUEPRINT_BY_LP[baseLifePath] || WEALTH_BLUEPRINT_BY_LP[1];
    const careerAndWealthBlueprint = {
      ...wpBase,
      trinitySummary: `Bộ Ba Tài Chính của bạn: **Đường Đời ${lifePathNumber}** (Năng lực gốc) × **Sứ Mệnh ${destinyNumber}** (Công cụ nghề nghiệp) → Hội tụ về **Số Trưởng Thành ${maturityNumber}** (Đỉnh cao tài sản từ tuổi 35+ kết hợp **Dụng Thần Bát Tự ${dung1}**).`
    };

    return {
      name,
      day,
      month,
      year,
      lifePathNumber,
      lifePathRole: lpTrait.role,
      destinyNumber,
      soulNumber,
      personalityNumber,
      birthDayNumber,
      attitudeNumber,
      maturityNumber,
      personalYearNumber,
      personalMonths,
      pinnacles,
      digitCounts,
      matrixGrid,
      arrowsOfStrength,
      arrowsOfWeakness,
      eastWestSynergy,
      // 8 Chuyên đề nâng cao:
      karmicAndLessons,
      nameGridAndBalancer,
      bridgeAndDeepIndices,
      nineYearWaveAndDaily,
      partnerCompatibility,
      chaldeanSystem,
      houseAndBankVibration,
      careerAndWealthBlueprint
    };
  }

  // ==========================================================================
  // MODULE 12B: BÓI BÀI TAROT HUYỀN BÍ & THÔNG ĐIỆP VŨ TRỤ (MYSTIC TAROT DIVINATION)
  // ==========================================================================
  const TAROT_MAJOR_ARCANA = [
    {
      id: 0,
      name: 'The Fool',
      vnName: 'Chàng Khờ',
      roman: '0',
      element: 'Khí • Thiên Vương Tinh',
      fiveElement: 'Mộc',
      symbol: '🎒',
      uprightKeywords: 'Khởi đầu mới, Vô tư, Tự do, Dũng cảm bước tới, Lạc quan thuần khiết',
      reversedKeywords: 'Liều lĩnh, Thiếu chuẩn bị, Ngây thơ cả tin, Trì hoãn sợ hãi',
      uprightMeaning: 'The Fool báo hiệu một chương mới tinh khôi sắp mở ra trong cuộc đời bạn. Đừng để nỗi sợ hãi quá khứ cản trở. Hãy bước đi bằng niềm tin và sự cởi mở, vũ trụ đang nâng đỡ từng bước chân của bạn.',
      reversedMeaning: 'Bạn đang đứng trước quyết định mạo hiểm nhưng thiếu kế hoạch thực tế, hoặc ngược lại, bạn quá do dự không dám bước ra khỏi vùng an toàn. Hãy kiểm tra lại các chi tiết trước khi dấn thân.',
      cosmicAdvice: '✨ "Hãy tin vào sự khởi đầu vô tận. Mọi hành trình vĩ đại đều bắt đầu từ một bước chân không toan tính."',
      actionAdvice: 'Dám trải nghiệm điều mới mẻ, nhưng hãy chuẩn bị cho mình một chiếc ba lô hành trang cần thiết.'
    },
    {
      id: 1,
      name: 'The Magician',
      vnName: 'Pháp Sư',
      roman: 'I',
      element: 'Thủy Tinh • Giao tiếp',
      fiveElement: 'Thủy / Kim',
      symbol: '🪄',
      uprightKeywords: 'Năng lực sáng tạo, Hiện thực hóa, Đầy đủ công cụ, Tập trung ý chí',
      reversedKeywords: 'Thao túng, Lãng phí tài năng, Thiếu tự tin, Đánh lừa bản thân',
      uprightMeaning: 'Mọi tài nguyên, công cụ và cơ hội bạn cần để thành công đã nằm trọn trong tay bạn (Đất - Nước - Lửa - Gió). Bạn có quyền năng biến ước mơ thành hiện thực bằng sự tập trung và hành động dứt khoát.',
      reversedMeaning: 'Có thể bạn đang nghi ngờ năng lực của chính mình hoặc chưa sử dụng hết tiềm năng thực sự. Cẩn trọng với những lời hứa hão huyền hoặc xu hướng thao túng tình huống.',
      cosmicAdvice: '✨ "Bạn là người kiến tạo thực tại của chính mình. Những gì trong tâm thức sẽ hiển lộ ngoài đời thực."',
      actionAdvice: 'Tập trung vào mục tiêu duy nhất quan trọng nhất. Vận dụng triệt để những kỹ năng sẵn có.'
    },
    {
      id: 2,
      name: 'The High Priestess',
      vnName: 'Nữ Giáo Hoàng',
      roman: 'II',
      element: 'Mặt Trăng • Trực giác',
      fiveElement: 'Thủy',
      symbol: '🌙',
      uprightKeywords: 'Trực giác nhạy bén, Bí ẩn tiềm thức, Tĩnh lặng, Trí tuệ nội tâm',
      reversedKeywords: 'Bỏ qua trực giác, Bí mật bị che giấu, Hời hợt, Rối bời cảm xúc',
      uprightMeaning: 'Lời giải đáp bạn đang tìm kiếm không nằm ở thế giới ồn ào bên ngoài mà nằm ngay trong sự tĩnh lặng của tâm hồn bạn. Hãy lắng nghe tiếng nói trực giác và những giấc mơ báo điềm lành.',
      reversedMeaning: 'Bạn đang bị cuốn vào những âu lo bên ngoài mà phớt lờ tiếng nói bên trong. Có những thông tin quan trọng chưa được tiết lộ, hãy cẩn trọng quan sát trước khi đưa ra phán quyết.',
      cosmicAdvice: '✨ "Trong tĩnh lặng, sự thật sẽ tự cất tiếng. Hãy tin vào giác quan thứ sáu của bạn."',
      actionAdvice: 'Dành thời gian thiền định, viết nhật ký hoặc chiêm nghiệm trước khi đưa ra quyết định hệ trọng.'
    },
    {
      id: 3,
      name: 'The Empress',
      vnName: 'Hoàng Hậu',
      roman: 'III',
      element: 'Kim Tinh • Sự trù phú',
      fiveElement: 'Thổ / Kim',
      symbol: '👑',
      uprightKeywords: 'Trù phú, Nuôi dưỡng, Sinh sôi, Tình yêu dịu dàng, Thẩm mỹ & Thiên nhiên',
      reversedKeywords: 'Bỏ bê bản thân, Bế tắc sáng tạo, Quá kiểm soát, Thiếu hụt tình cảm',
      uprightMeaning: 'Thời kỳ bội thu và đâm chồi nảy lộc đang đến. Mọi dự án, mối quan hệ hay kế hoạch bạn tận tụy chăm sóc sẽ đơm hoa kết trái rực rỡ. Hãy mở lòng đón nhận tình yêu và sự sung túc.',
      reversedMeaning: 'Bạn đang cho đi quá nhiều mà quên chăm sóc chính mình, dẫn đến cạn kiệt năng lượng. Hãy quay về nuôi dưỡng thân - tâm - trí và kết nối lại với thiên nhiên.',
      cosmicAdvice: '✨ "Vũ trụ là nguồn trù phú vô tận. Bạn xứng đáng được yêu thương và hưởng trọn vẹn sự giàu có."',
      actionAdvice: 'Chăm sóc bản thân, trang hoàng không gian sống, mở lòng với nghệ thuật và sự dịu dàng.'
    },
    {
      id: 4,
      name: 'The Emperor',
      vnName: 'Hoàng Đế',
      roman: 'IV',
      element: 'Bạch Dương • Quyền uy',
      fiveElement: 'Hỏa / Kim',
      symbol: '🏛️',
      uprightKeywords: 'Quyền lực, Trật tự, Kỷ luật, Lãnh đạo, Bảo vệ vững chãi',
      reversedKeywords: 'Độc đoán, Kiểm soát quá đà, Cứng nhắc, Thiếu nguyên tắc',
      uprightMeaning: 'Đây là thời điểm để bạn đứng lên làm chủ tình hình bằng kỷ luật thép và tư duy chiến lược rõ ràng. Hãy thiết lập trật tự, bảo vệ ranh giới của bản thân và dẫn dắt đội ngũ tiến lên.',
      reversedMeaning: 'Cảnh báo tính khí nóng nảy, độc đoán hoặc cảm giác bất lực khi mất kiểm soát hoàn cảnh. Hãy học cách phân quyền và lãnh đạo bằng sự công tâm thay vì áp đặt.',
      cosmicAdvice: '✨ "Sức mạnh thực sự của bậc quân vương nằm ở sự bình thản và kỷ luật tự giác."',
      actionAdvice: 'Lập kế hoạch chi tiết từng bước, tuân thủ nguyên tắc và kiên định bảo vệ lập trường đúng đắn.'
    },
    {
      id: 5,
      name: 'The Hierophant',
      vnName: 'Đại Tư Tế',
      roman: 'V',
      element: 'Kim Ngưu • Truyền thống',
      fiveElement: 'Thổ',
      symbol: '📜',
      uprightKeywords: 'Trí tuệ truyền thống, Đạo đức, Người dẫn đường, Học hỏi sâu sắc, Niềm tin',
      reversedKeywords: 'Giáo điều, Nổi loạn mù quáng, Phá vỡ quy tắc sai lúc, Cố vấn sai lầm',
      uprightMeaning: 'Bạn được khuyên nên tìm kiếm sự hướng dẫn từ những người thầy, chuyên gia uy tín hoặc dựa vào những giá trị đạo đức vững bền đã được kiểm chứng qua thời gian.',
      reversedMeaning: 'Các quy tắc cũ kỹ đang kìm hãm bạn phát triển. Đây có thể là lúc bạn cần can đảm phá vỡ lối mòn để tìm ra chân lý cho riêng mình, nhưng đừng đánh mất nền tảng đạo đức.',
      cosmicAdvice: '✨ "Tri thức là ngọn đèn soi sáng bóng tối. Hãy học hỏi với tâm thế khiêm nhường."',
      actionAdvice: 'Tìm kiếm lời khuyên từ tiền bối có kinh nghiệm hoặc đăng ký một khóa đào tạo bài bản.'
    },
    {
      id: 6,
      name: 'The Lovers',
      vnName: 'Đôi Tình Nhân',
      roman: 'VI',
      element: 'Song Tử • Hòa hợp',
      fiveElement: 'Mộc / Kim',
      symbol: '💞',
      uprightKeywords: 'Tình yêu sâu sắc, Hòa hợp đôi lứa, Lựa chọn đạo đức, Sự gắn kết tri kỷ',
      reversedKeywords: 'Bất đồng quan điểm, Lựa chọn sai lầm, Rạn nứt, Mâu thuẫn giá trị sống',
      uprightMeaning: 'Lá bài báo hiệu sự hòa quyện tuyệt vời trong tình yêu và các mối quan hệ đối tác tin cậy. Bạn cũng đang đứng trước một lựa chọn quan trọng đòi hỏi sự trung thực tuyệt đối với tiếng gọi trái tim.',
      reversedMeaning: 'Có sự lệch nhịp hoặc mất cân bằng trong mối quan hệ. Đừng trốn tránh các vấn đề mấu chốt, hãy đối thoại chân thành và nhìn nhận lại giá trị cốt lõi bạn đang theo đuổi.',
      cosmicAdvice: '✨ "Tình yêu đích thực bắt đầu từ sự hòa giải trọn vẹn với chính bản thân mình."',
      actionAdvice: 'Lắng nghe trái tim nhưng đừng bỏ quên lý trí; hãy đưa ra lựa chọn phù hợp với giá trị sống của bạn.'
    },
    {
      id: 7,
      name: 'The Chariot',
      vnName: 'Chiến Xa',
      roman: 'VII',
      element: 'Cự Giải • Chiến thắng',
      fiveElement: 'Thủy / Kim',
      symbol: '🛡️',
      uprightKeywords: 'Ý chí kiên cường, Chiến thắng nghịch cảnh, Tập trung mục tiêu, Bứt phá ngoạn mục',
      reversedKeywords: 'Mất phương hướng, Hung hăng, Bất lực, Bị hoàn cảnh lấn át',
      uprightMeaning: 'Bạn sở hữu nguồn động lực phi thường để vượt qua mọi chướng ngại vật trước mắt. Hãy giữ vững dây cương, điều phối các luồng ý kiến trái chiều và thẳng tiến tới đích vinh quang.',
      reversedMeaning: 'Chiến xa đang mất lái do bạn vội vã hoặc cố chấp đâm đầu vào tường đá. Hãy dừng lại hít thở sâu, lấy lại bình tĩnh và điều chỉnh lại tốc độ cũng như phương hướng.',
      cosmicAdvice: '✨ "Không gì có thể cản bước một người mang ý chí sắt đá và mục tiêu rõ ràng."',
      actionAdvice: 'Tập trung 100% năng lượng, không để các chuyện vụn vặt phân tâm; quyết liệt hành động.'
    },
    {
      id: 8,
      name: 'Strength',
      vnName: 'Sức Mạnh',
      roman: 'VIII',
      element: 'Sư Tử • Bản lĩnh',
      fiveElement: 'Hỏa',
      symbol: '🦁',
      uprightKeywords: 'Dũng cảm nội tâm, Nhu thắng cương, Nhẫn nại từ bi, Làm chủ bản năng',
      reversedKeywords: 'Yếu lòng, Hoài nghi bản thân, Nóng giận mất khôn, Bị nỗi sợ chi phối',
      uprightMeaning: 'Sức mạnh lớn nhất không phải là vũ lực hay cơ bắp, mà là sự kiên định dịu dàng có thể thuần hóa được cả mãnh thú. Bạn hoàn toàn đủ bản lĩnh và sự bao dung để vượt qua thử thách này.',
      reversedMeaning: 'Bạn cảm thấy kiệt sức hoặc bị nỗi sợ hãi lấn át. Đừng tự trách mình; hãy yêu thương và chấp nhận sự yếu đuối nhất thời để nạp lại nguồn sinh khí nội tại.',
      cosmicAdvice: '✨ "Lòng trắc ẩn và sự nhẫn nại chính là vũ khí tối thượng khuất phục mọi bão giông."',
      actionAdvice: 'Xử lý mâu thuẫn bằng sự mềm mỏng, khéo léo và kiên trì; không dùng lời cay độc.'
    },
    {
      id: 9,
      name: 'The Hermit',
      vnName: 'Ẩn Sĩ',
      roman: 'IX',
      element: 'Xử Nữ • Tự soi sáng',
      fiveElement: 'Thổ',
      symbol: '🏮',
      uprightKeywords: 'Tìm về nội tâm, Soi đường chỉ lối, Tĩnh lặng chiêm nghiệm, Độc hành trí tuệ',
      reversedKeywords: 'Cô lập tiêu cực, Xa lánh thực tại, Bướng bỉnh cô độc, Lạc lối trong đêm',
      uprightMeaning: 'Đây là quãng thời gian quý giá để bạn tạm lánh xa sự ồn ào của đám đông, quay về đối thoại với chính mình. Ngọn đèn trí tuệ bên trong sẽ soi tỏ con đường bạn cần đi tiếp.',
      reversedMeaning: 'Bạn đang tự nhốt mình trong ốc đảo cô đơn quá mức hoặc từ chối sự trợ giúp từ những người thân yêu. Hãy mở cửa sổ tâm hồn đón nhận ánh sáng ấm áp.',
      cosmicAdvice: '✨ "Khi bên ngoài quá ồn ào, hãy bước vào bên trong. Chân lý luôn ngự trị nơi tâm tĩnh."',
      actionAdvice: 'Dành không gian riêng cho bản thân, đọc sách, nghiên cứu sâu một lĩnh vực bạn đam mê.'
    },
    {
      id: 10,
      name: 'Wheel of Fortune',
      vnName: 'Bánh Xe Số Phận',
      roman: 'X',
      element: 'Mộc Tinh • Định mệnh',
      fiveElement: 'Mộc',
      symbol: '🎡',
      uprightKeywords: 'Bước ngoặt may mắn, Chu kỳ vận hội mới, Cơ hội vàng, Thuận theo tự nhiên',
      reversedKeywords: 'Vận xui tạm thời, Chống cự đổi thay, Trở ngại bất ngờ, Bài học tái diễn',
      uprightMeaning: 'Bánh xe định mệnh đang quay về phía bạn! Một sự chuyển biến may mắn bất ngờ đang tới, đem lại bước ngoặt lớn về tài lộc, sự nghiệp hoặc các mối quan hệ. Hãy sẵn sàng đón nhận.',
      reversedMeaning: 'Một giai đoạn chững lại hoặc khó khăn tạm thời. Hãy nhớ rằng bánh xe luôn quay: sau cơn bĩ cực đến hồi thái lai. Đừng cố chống lại dòng chảy tự nhiên mà hãy học cách thích nghi.',
      cosmicAdvice: '✨ "Đổi thay là quy luật vĩnh hằng duy nhất. Hãy khiêm nhường lúc đỉnh cao và kiên cường lúc trũng sâu."',
      actionAdvice: 'Chớp lấy cơ hội mới ngay khi nó xuất hiện; giữ tâm thế cởi mở trước những bất ngờ.'
    },
    {
      id: 11,
      name: 'Justice',
      vnName: 'Công Lý',
      roman: 'XI',
      element: 'Thiên Bình • Công bằng',
      fiveElement: 'Kim',
      symbol: '⚖️',
      uprightKeywords: 'Công bằng, Sự thật, Minh bạch, Luật nhân quả, Quyết định sáng suốt',
      reversedKeywords: 'Bất công, Thiên vị, Trốn tránh trách nhiệm, Phán xét vội vàng',
      uprightMeaning: 'Sự thật sẽ được sáng tỏ và công lý luôn được thực thi. Mọi nỗ lực chân chính và trung thực của bạn sẽ được đền đáp xứng đáng. Hãy giữ cán cân tâm hồn luôn cân bằng.',
      reversedMeaning: 'Cảnh báo về những đối xử bất công, hợp đồng pháp lý mập mờ hoặc sự thiếu trung thực. Hãy rà soát kỹ lưỡng các điều khoản giấy tờ và hành xử thật minh bạch.',
      cosmicAdvice: '✨ "Gieo nhân nào gặt quả nấy. Hãy luôn hành động theo tiếng gọi của lương tri."',
      actionAdvice: 'Kiểm tra kỹ hợp đồng, văn bản; giữ thái độ khách quan, không phán xét theo cảm xúc.'
    },
    {
      id: 12,
      name: 'The Hanged Man',
      vnName: 'Kẻ Treo Ngược',
      roman: 'XII',
      element: 'Hải Vương Tinh • Đắc ngộ',
      fiveElement: 'Thủy',
      symbol: '🙃',
      uprightKeywords: 'Góc nhìn mới, Buông bỏ kiểm soát, Kiên nhẫn chờ thời, Đắc ngộ tâm linh',
      reversedKeywords: 'Cố chấp vô ích, Trì trệ độc hại, Đóng vai nạn nhân, Kháng cự bài học',
      uprightMeaning: 'Đôi khi, đứng yên và buông bỏ lại là hành động quyền lực nhất. Hãy thay đổi góc nhìn 180 độ đối với vấn đề hiện tại; bạn sẽ nhìn thấy lối thoát thần kỳ mà lúc trước không thể nhận ra.',
      reversedMeaning: 'Bạn đang hy sinh một cách vô nghĩa hoặc cố chấp níu kéo một thứ đã không còn phục vụ cho sự phát triển của mình. Đã đến lúc tự cởi trói và đứng dậy bước tiếp.',
      cosmicAdvice: '✨ "Khi bạn chịu thay đổi cách nhìn thế giới, thế giới bạn nhìn sẽ hoàn toàn thay đổi."',
      actionAdvice: 'Tạm gác lại sự thúc ép kết quả; quan sát tình thế từ góc nhìn của người khác.'
    },
    {
      id: 13,
      name: 'Death',
      vnName: 'Cái Chết & Tái Sinh',
      roman: 'XIII',
      element: 'Bọ Cạp • Chuyển hóa',
      fiveElement: 'Thủy / Hỏa',
      symbol: '🦋',
      uprightKeywords: 'Kết thúc để tái sinh, Chuyển hóa sâu sắc, Lột xác ngoạn mục, Buông bỏ cái cũ',
      reversedKeywords: 'Sợ hãi đổi thay, Bám víu quá khứ, Trì hoãn sự kết thúc tất yếu',
      uprightMeaning: 'Đừng sợ hãi! Lá bài Death tượng trưng cho sự kết thúc của một giai đoạn cũ để nhường chỗ cho sự hồi sinh rạng rỡ mới (như kén hóa thành bướm). Hãy dũng cảm tiễn biệt điều đã qua.',
      reversedMeaning: 'Bạn đang cố níu giữ một tàn dư quá khứ đã nguội lạnh. Sự chối bỏ thay đổi chỉ kéo dài nỗi đau. Hãy chấp nhận để cái cũ ra đi trong thanh thản.',
      cosmicAdvice: '✨ "Lá vàng rơi xuống là để đất màu mỡ cho mầm xanh mới vươn lên."',
      actionAdvice: 'Dọn dẹp không gian sống, cắt đứt các thói quen xấu, mở lòng đón chào chương mới.'
    },
    {
      id: 14,
      name: 'Temperance',
      vnName: 'Tiết Chế',
      roman: 'XIV',
      element: 'Nhân Mã • Cân bằng',
      fiveElement: 'Hỏa / Thủy',
      symbol: '🕊️',
      uprightKeywords: 'Cân bằng, Điều độ, Hòa trộn khéo léo, Chữa lành, Kiên nhẫn an hòa',
      reversedKeywords: 'Mất cân bằng, Cực đoan, Nóng vội, Xung đột nội tâm',
      uprightMeaning: 'Lá bài của sự dung hòa tuyệt mỹ giữa Đất và Trời, Lửa và Nước. Bạn đang tìm thấy sự bình an nội tâm và khả năng kết hợp các yếu tố đối lập để tạo nên một kiệt tác cuộc đời.',
      reversedMeaning: 'Cuộc sống đang bị lệch trục (làm việc quá sức, chi tiêu bừa bãi hoặc cảm xúc cực đoan). Hãy đưa mọi thứ trở lại trạng thái trung dung, tiết độ.',
      cosmicAdvice: '✨ "Bình an là sức mạnh tối thượng. Sự điều độ nuôi dưỡng tuổi thọ và hạnh phúc."',
      actionAdvice: 'Thực hành lối sống cân bằng, uống đủ nước, hòa giải mâu thuẫn bằng sự nhẹ nhàng.'
    },
    {
      id: 15,
      name: 'The Devil',
      vnName: 'Ác Quỷ',
      roman: 'XV',
      element: 'Ma Kết • Xiềng xích ảo tưởng',
      fiveElement: 'Thổ / Kim',
      symbol: '⛓️',
      uprightKeywords: 'Ràng buộc cám dỗ, Nhận diện bóng tối nội tâm, Ảo tưởng vật chất, Giải phóng',
      reversedKeywords: 'Thức tỉnh, Bẻ gãy xiềng xích, Tự do thoát khỏi lệ thuộc, Hồi phục',
      uprightMeaning: 'Chiếc xiềng xích đang trói buộc bạn thực chất rất lỏng lẻo; bạn hoàn toàn có thể tự tháo bỏ nó bất cứ lúc nào. Hãy nhận diện những thói quen xấu, mối quan hệ độc hại hay nỗi sợ tiền tài đang giam cầm bạn.',
      reversedMeaning: 'Bạn đang từng bước thoát khỏi những áp lực độc hại và tìm lại tự do cho tâm hồn. Sự thức tỉnh đang diễn ra, chúc mừng bạn đã dũng cảm bẻ gãy gông cùm.',
      cosmicAdvice: '✨ "Bóng tối chỉ tồn tại khi bạn quên bật ngọn đèn nhận thức bên trong."',
      actionAdvice: 'Kiểm soát ham muốn nhất thời; rà soát lại các mối quan hệ xem có bị lệ thuộc cảm xúc không.'
    },
    {
      id: 16,
      name: 'The Tower',
      vnName: 'Tòa Tháp',
      roman: 'XVI',
      element: 'Hỏa Tinh • Đổ vỡ giải phóng',
      fiveElement: 'Hỏa',
      symbol: '⚡',
      uprightKeywords: 'Đổ vỡ bất ngờ, Thức tỉnh chấn động, Sụp đổ giả dối, Giải phóng ngoạn mục',
      reversedKeywords: 'Tránh né sự thật, Trì hoãn tai ương, Sợ hãi sụp đổ, Nỗi đau dai dẳng',
      uprightMeaning: 'Một tia chớp của sự thật giáng xuống để đánh sập những công trình xây trên nền móng giả dối và ảo tưởng. Dù chấn động lúc đầu, nhưng đây là sự giải phóng kỳ diệu giúp bạn tái thiết cuộc đời trên nền tảng vững chắc.',
      reversedMeaning: 'Bạn biết rõ có điều gì đó cần phải kết thúc nhưng vẫn cố gắng chắp vá trong tuyệt vọng. Hãy can đảm đối mặt với sự thật thay vì kéo dài sự chịu đựng.',
      cosmicAdvice: '✨ "Cơn bão đi qua để cuốn phăng lớp bụi mờ, trả lại bầu trời quang đãng và sự thật tinh nguyên."',
      actionAdvice: 'Bình tĩnh đón nhận biến động; nhận ra bài học thức tỉnh phía sau nghịch cảnh.'
    },
    {
      id: 17,
      name: 'The Star',
      vnName: 'Ngôi Sao',
      roman: 'XVII',
      element: 'Bảo Bình • Hy vọng',
      fiveElement: 'Khí / Thủy',
      symbol: '⭐',
      uprightKeywords: 'Hy vọng bừng sáng, Chữa lành, Cảm hứng vô tận, Niềm tin, Bình yên sau giông bão',
      reversedKeywords: 'Mất niềm tin, Tuyệt vọng vô cớ, Tự ti, Bỏ lỡ điềm lành',
      uprightMeaning: 'Sau cơn bão của Tòa Tháp, ánh sao The Star tỏa sáng rực rỡ mang theo lời hứa hẹn về một tương lai tươi sáng, sự chữa lành sâu sắc và nguồn cảm hứng tâm linh vô bờ bến. Điều ước của bạn sắp thành hiện thực.',
      reversedMeaning: 'Bạn đang cảm thấy mất phương hướng hoặc bi quan quá mức. Hãy ngước nhìn lên bầu trời đêm: ánh sao của hy vọng vẫn luôn ở đó, chỉ chờ bạn mở lòng đón nhận.',
      cosmicAdvice: '✨ "Bạn là một vì sao độc nhất của vũ trụ. Đừng bao giờ đánh mất niềm tin vào ánh sáng của chính mình."',
      actionAdvice: 'Cầu nguyện, đặt niềm tin tuyệt đối vào tương lai; chia sẻ sự ấm áp tới mọi người xung quanh.'
    },
    {
      id: 18,
      name: 'The Moon',
      vnName: 'Mặt Trăng',
      roman: 'XVIII',
      element: 'Song Ngư • Tiềm thức',
      fiveElement: 'Thủy',
      symbol: '🐺',
      uprightKeywords: 'Ảo ảnh, Trực giác sâu kín, Nỗi sợ tiềm thức, Cảnh giác lừa dối, Sáng tỏ dần',
      reversedKeywords: 'Màn sương tan biến, Sự thật lộ diện, Thoát khỏi hoang mang, Bình ổn cảm xúc',
      uprightMeaning: 'Mọi thứ dưới ánh trăng có vẻ mờ ảo và huyền hoặc hơn thực tế. Bạn có thể đang bị nỗi sợ vô căn cứ hoặc sự mơ hồ làm phân tâm. Hãy tin vào trực giác nhưng đừng vội vàng quyết định trong lúc tranh tối tranh sáng.',
      reversedMeaning: 'Màn sương mù đang dần tan biến, để lộ ra sự thật trần trụi. Nỗi sợ hãi được giải tỏa, bạn bắt đầu nhìn nhận mọi sự việc bằng con mắt sáng suốt.',
      cosmicAdvice: '✨ "Đừng để bóng ma của tâm trí đánh lừa. Ánh sáng bình minh luôn xua tan đêm tối."',
      actionAdvice: 'Không ký kết hợp đồng mập mờ; chờ đợi đến khi mọi chi tiết được làm sáng tỏ trước ban ngày.'
    },
    {
      id: 19,
      name: 'The Sun',
      vnName: 'Mặt Trời',
      roman: 'XIX',
      element: 'Mặt Trời • Vinh quang',
      fiveElement: 'Hỏa',
      symbol: '☀️',
      uprightKeywords: 'Thành công rực rỡ, Niềm vui thuần khiết, Sinh khí dồi dào, May mắn ngập tràn',
      reversedKeywords: 'Tạm thời mây mù, Quá lạc quan viển vông, Chậm trễ thành công nhỏ',
      uprightMeaning: 'Một trong những lá bài đại cát nhất bộ Tarot! Ánh dương quang rực rỡ sưởi ấm toàn bộ cuộc sống của bạn. Thành công, danh tiếng, sức khỏe dồi dào và niềm hạnh phúc ngọt ngào đang tuôn chảy.',
      reversedMeaning: 'Mặt trời bị mây che khuất đôi chút, nhưng ánh sáng vẫn luôn ở đó. Thành công có thể đến chậm hơn dự kiến một vài ngày, hãy giữ vững nụ cười và tinh thần lạc quan.',
      cosmicAdvice: '✨ "Hạnh phúc đích thực bắt nguồn từ sự giản đơn và trong sáng như nụ cười trẻ thơ."',
      actionAdvice: 'Tận hưởng trọn vẹn thành quả; lan tỏa năng lượng tích cực và sự ấm áp đến thế giới.'
    },
    {
      id: 20,
      name: 'Judgement',
      vnName: 'Phán Xét & Thức Tỉnh',
      roman: 'XX',
      element: 'Diêm Vương Tinh • Tái sinh',
      fiveElement: 'Hỏa / Kim',
      symbol: '🎺',
      uprightKeywords: 'Tiếng gọi định mệnh, Thức tỉnh tâm linh, Tha thứ quá khứ, Bước lên tầm cao mới',
      reversedKeywords: 'Tự trách móc, Chần chừ không dám chuyển mình, Bỏ ngoài tai tiếng gọi',
      uprightMeaning: 'Hồi kèn của sự thức tỉnh đã vang lên! Đây là thời khắc bạn rũ bỏ mọi gánh nặng của quá khứ, tha thứ cho bản thân và người khác để bước lên một tầm cao tâm thức hoàn toàn mới.',
      reversedMeaning: 'Bạn đang chìm trong sự dằn vặt quá khứ hoặc sợ hãi bị người khác phán xét. Hãy tha thứ cho những sai lầm cũ và cho phép mình được tái sinh một cách kiêu hãnh.',
      cosmicAdvice: '✨ "Quá khứ đã qua, tương lai chưa tới. Giây phút này là cơ hội để bạn hồi sinh rực rỡ."',
      actionAdvice: 'Đưa ra quyết định dứt khoát; đáp lại tiếng gọi của đam mê và sứ mệnh đích thực.'
    },
    {
      id: 21,
      name: 'The World',
      vnName: 'Thế Giới Viên Mãn',
      roman: 'XXI',
      element: 'Thổ Tinh • Hoàn tất viên mãn',
      fiveElement: 'Thổ',
      symbol: '🌍',
      uprightKeywords: 'Tròn đầy viên mãn, Kết thúc thắng lợi, Tự do hòa nhập, Hội tụ đỉnh cao',
      reversedKeywords: 'Gần về đích nhưng còn dang dở, Thiếu một mảnh ghép, Trì hoãn hoàn tất',
      uprightMeaning: 'Chúc mừng bạn! Cuộc hành trình đã đi đến đích thành công mỹ mãn. Bạn đã tốt nghiệp bài học lớn của cuộc đời và sẵn sàng bước sang một vũ trụ mới với đầy đủ vinh quang và sự hiểu biết trọn vẹn.',
      reversedMeaning: 'Bạn chỉ còn cách đích đến một bước chân ngắn nữa thôi. Đừng bỏ cuộc lúc này; hãy hoàn tất nốt mảnh ghép cuối cùng để đón nhận chiếc vòng nguyệt quế chiến thắng.',
      cosmicAdvice: '✨ "Bạn và vũ trụ là một. Mọi nỗ lực chân thành đều sẽ nở hoa trong sự hòa hợp hoàn hảo."',
      actionAdvice: 'Ăn mừng chiến thắng; tổng kết chặng đường đã qua và mở rộng tầm nhìn vươn tầm quốc tế.'
    }
  ];

  function conductTarotReading(spreadMode, question, selectedIndices, isReversedArray, bazi, tuvi) {
    const dung1 = bazi?.schools?.phuUc?.dungSingle || 'Hỏa';
    const hy1 = bazi?.schools?.phuUc?.hySingle || 'Mộc';
    const menhPalace = tuvi?.palaces?.[tuvi?.menhChiIdx];
    const menhStars = menhPalace?.chinhTinh?.map(s => s.name).join(', ') || 'Vô Chính Diệu';

    const SPREAD_CONFIG = {
      single: {
        title: 'Trải Bài 1 Lá: Lời Khuyên Năng Lượng Tức Thì',
        positions: [
          { name: 'Thông Điệp Vũ Trụ & Trả Lời Câu Hỏi', desc: 'Năng lượng chủ đạo chi phối tình huống và lời khuyên hành động tức thời.' }
        ]
      },
      three_time: {
        title: 'Trải Bài 3 Lá Thời Gian: Quá Khứ – Hiện Tại – Tương Lai',
        positions: [
          { name: 'Vị Trí 1: Nền Tảng Quá Khứ', desc: 'Nguyên nhân sâu xa hoặc trải nghiệm trước đây đã định hình nên cục diện lúc này.' },
          { name: 'Vị Trí 2: Thực Trạng Hiện Tại', desc: 'Năng lượng đang vận hành, điểm nghẽn hoặc thời cơ thực tế bạn đang đối mặt.' },
          { name: 'Vị Trí 3: Chiều Hướng Tương Lai', desc: 'Kết quả khả dĩ nhất nếu bạn tiếp tục xu hướng hành động hiện tại.' }
        ]
      },
      relationship: {
        title: 'Trải Bài 3 Lá Tình Duyên & Mối Quan Hệ',
        positions: [
          { name: 'Vị Trí 1: Tâm Tư Bản Thân Bạn', desc: 'Cảm xúc thật, kỳ vọng hoặc nỗi bất an của bạn trong mối quan hệ này.' },
          { name: 'Vị Trí 2: Năng Lượng Đối Phương', desc: 'Góc nhìn, tâm lý và rào cản từ phía người ấy đối với bạn.' },
          { name: 'Vị Trí 3: Mẫu Số Chung & Hướng Phát Triển', desc: 'Xu thế gắn kết và giải pháp để tình cảm thăng hoa hòa hợp.' }
        ]
      },
      career: {
        title: 'Trải Bài 3 Lá Sự Nghiệp & Tài Chính',
        positions: [
          { name: 'Vị Trí 1: Năng Lực & Thực Trạng', desc: 'Điểm tựa chuyên môn, tài nguyên và cơ hội công việc hiện có.' },
          { name: 'Vị Trí 2: Rào Cản & Nguy Cơ', desc: 'Thách thức, đối thủ cạnh tranh hoặc điểm mù quản trị tài chính.' },
          { name: 'Vị Trí 3: Chìa Khóa Vàng Đột Phá', desc: 'Hành động chiến lược giúp bạn xoay chuyển tình thế và gặt hái tài lộc.' }
        ]
      }
    };

    const cfg = SPREAD_CONFIG[spreadMode] || SPREAD_CONFIG.single;
    const cards = [];
    const safeIndices = Array.isArray(selectedIndices) ? selectedIndices : [0];
    const safeReversed = Array.isArray(isReversedArray) ? isReversedArray : [];

    safeIndices.forEach((cardIdx, posIdx) => {
      const cardData = TAROT_MAJOR_ARCANA[cardIdx % TAROT_MAJOR_ARCANA.length];
      const isReversed = !!safeReversed[posIdx];
      const posMeta = cfg.positions[posIdx] || { name: `Vị trí ${posIdx + 1}`, desc: '' };

      let synergyNote = '';
      if (cardData.fiveElement.includes(dung1)) {
        synergyNote = `🌟 **Cực Hợp Dụng Thần (${dung1}):** Lá bài cộng hưởng mạnh mẽ với dụng thần bản mệnh, tiếp thêm sinh khí và tài lộc rực rỡ!`;
      } else if (cardData.fiveElement.includes(hy1)) {
        synergyNote = `✨ **Tương Sinh Hỷ Thần (${hy1}):** Lá bài mang năng lượng phụ trợ đắc lực, giải tỏa áp lực và mang đến quý nhân giúp đỡ.`;
      } else {
        synergyNote = `☯ **Cân Bằng Năng Lượng:** Kết hợp phẩm chất của lá bài cùng hành **Dụng Thần (${dung1})** giúp giữ vững tâm thế và sáng suốt hành động.`;
      }

      cards.push({
        positionIndex: posIdx + 1,
        positionName: posMeta.name,
        positionDesc: posMeta.desc,
        card: cardData,
        isReversed,
        statusText: isReversed ? 'Ngược (Reversed)' : 'Xuôi (Upright)',
        keywords: isReversed ? cardData.reversedKeywords : cardData.uprightKeywords,
        interpretation: isReversed ? cardData.reversedMeaning : cardData.uprightMeaning,
        cosmicAdvice: cardData.cosmicAdvice,
        actionAdvice: cardData.actionAdvice,
        synergyNote
      });
    });

    return {
      spreadMode,
      spreadTitle: cfg.title,
      question: question || 'Lời khuyên vận mệnh tổng quan',
      cards,
      dung1,
      hy1,
      menhStars,
      readingTimestamp: new Date().toLocaleString('vi-VN')
    };
  }

  // ==========================================================================
  // MODULE 13: TRẮC NGHIỆM TƯƠNG HỢP NHÓM BẠN BÈ / ĐỘI NGŨ (TEAM ELEMENTAL SYNERGY)
  // ==========================================================================
  function analyzeTeamSynergy(teamMembersInput, currentBazi) {
    const rawList = [];

    // Luôn bao gồm đương số hiện tại
    rawList.push({
      name: currentBazi.input.name + ' (Bạn)',
      gender: currentBazi.input.gender,
      bazi: currentBazi
    });

    (teamMembersInput || []).forEach(m => {
      if (m.name && m.name.trim().toLowerCase() !== currentBazi.input.name.trim().toLowerCase()) {
        const [y, mth, d] = (m.date || '1992-05-15').split('-').map(Number);
        const [hr, mn] = (m.time || '10:00').split(':').map(Number);
        const inp = { name: m.name, gender: m.gender || 'male', calType: 'solar', year: y, month: mth, day: d, hour: hr, minute: mn, longitude: 105.85, useTrueSolar: true };
        rawList.push({
          name: m.name,
          gender: m.gender,
          bazi: BaziEngine.calculateBazi(inp)
        });
      }
    });

    // Nếu chưa đủ thành viên, tự động thêm 2 đồng đội mẫu để vẽ ngay đồ hình
    if (rawList.length < 3) {
      const demo1 = { name: 'Đặng Tuấn Anh (Cộng sự mẫu)', gender: 'male', calType: 'solar', year: 1986, month: 11, day: 20, hour: 14, minute: 0, longitude: 105.85, useTrueSolar: true };
      const demo2 = { name: 'Lê Thu Trang (Cộng sự mẫu)', gender: 'female', calType: 'solar', year: 1993, month: 3, day: 8, hour: 8, minute: 30, longitude: 105.85, useTrueSolar: true };
      rawList.push({ name: demo1.name, gender: 'male', bazi: BaziEngine.calculateBazi(demo1) });
      rawList.push({ name: demo2.name, gender: 'female', bazi: BaziEngine.calculateBazi(demo2) });
    }

    const teamTotals = { 'Mộc': 0, 'Hỏa': 0, 'Thổ': 0, 'Kim': 0, 'Thủy': 0 };
    const membersAnalysis = rawList.map(item => {
      const bz = item.bazi;
      const pct = bz.strengthAnalysis.percentages;
      Object.keys(teamTotals).forEach(el => { teamTotals[el] += (pct[el] || 20); });
      const maxEl = Object.entries(pct).sort((a, b) => b[1] - a[1])[0];
      const dung = bz.schools.phuUc.dungSingle;
      const hy = bz.schools.phuUc.hySingle;

      // Tính điểm thiên hướng vai trò trong team
      const ceoScore = (pct['Hỏa'] || 0) * 0.7 + (pct['Kim'] || 0) * 0.8;
      const cfoScore = (pct['Thổ'] || 0) * 1.1 + (pct['Kim'] || 0) * 0.7;
      const cmoScore = (pct['Mộc'] || 0) * 1.0 + (pct['Hỏa'] || 0) * 0.8;
      const bridgeScore = (pct['Thủy'] || 0) * 0.9 + (pct['Thổ'] || 0) * 0.7;

      return {
        name: item.name,
        dayCanChi: `${bz.pillars.day.can} ${bz.pillars.day.chi}`,
        dayElem: bz.pillars.day.canElement,
        dominantElem: `${maxEl[0]} (${maxEl[1]}%)`,
        dungThan: dung,
        hyThan: hy,
        scores: { ceo: ceoScore, cfo: cfoScore, cmo: cmoScore, bridge: bridgeScore }
      };
    });

    const count = membersAnalysis.length;
    const teamAvg = {};
    Object.keys(teamTotals).forEach(el => {
      teamAvg[el] = Math.round(teamTotals[el] / count);
    });

    // Phân vai xuất sắc nhất nhóm
    const leader = [...membersAnalysis].sort((a, b) => b.scores.ceo - a.scores.ceo)[0];
    const finance = [...membersAnalysis].sort((a, b) => b.scores.cfo - a.scores.cfo)[0];
    const innovator = [...membersAnalysis].sort((a, b) => b.scores.cmo - a.scores.cmo)[0];
    const harmonizer = [...membersAnalysis].sort((a, b) => b.scores.bridge - a.scores.bridge)[0];

    const sortedTeamEls = Object.entries(teamAvg).sort((a, b) => a[1] - b[1]);
    const missingEl = sortedTeamEls[0][0];
    const excessEl = sortedTeamEls[sortedTeamEls.length - 1][0];

    return {
      members: membersAnalysis,
      teamAvg,
      leaderName: leader.name,
      financeName: finance.name,
      innovatorName: innovator.name,
      harmonizerName: harmonizer.name,
      missingEl,
      excessEl,
      teamAdvice: `Tổng khí trường cả nhóm đang thừa nhất hành **${excessEl} (${teamAvg[excessEl]}%)** và thiếu nhất hành **${missingEl} (${teamAvg[missingEl]}%)**. Trong các dự án chung, nên tuyển dụng thêm đối tác/nhân sự mang hành **${missingEl}** để cân bằng trọn vẹn bánh xe Ngũ Hành, giúp dự án vận hành trơn tru bền vững.`
    };
  }

  // ==========================================================================
  // MODULE 14: BẢN ĐỒ TRỰC QUAN VÒNG TRÒN THẦN SÁT BÁT TỰ (STAR CONSTELLATION RADAR - 26+ SAO)
  // ==========================================================================
  function calculateStarConstellationMap(bazi) {
    const { pillars } = bazi;
    const dmCan = pillars.day.can;
    const yearCan = pillars.year.can;
    const dayChi = pillars.day.chi;
    const yearChi = pillars.year.chi;
    const monthChi = pillars.month.chi;
    const dayPair = `${dmCan} ${dayChi}`;

    const branches = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
    const pChis = [pillars.year.chi, pillars.month.chi, pillars.day.chi, pillars.hour.chi];
    const pNames = ['Năm', 'Tháng', 'Ngày', 'Giờ'];

    // 1. Thiên Ất Quý Nhân (theo Can Ngày & Can Năm)
    const nobleMap = {
      'Giáp': ['Sửu', 'Mùi'], 'Mậu': ['Sửu', 'Mùi'], 'Canh': ['Sửu', 'Mùi'],
      'Ất': ['Tý', 'Thân'], 'Kỷ': ['Tý', 'Thân'],
      'Bính': ['Hợi', 'Dậu'], 'Đinh': ['Hợi', 'Dậu'],
      'Nhâm': ['Mão', 'Tỵ'], 'Quý': ['Mão', 'Tỵ'],
      'Tân': ['Dần', 'Ngọ']
    };

    // 2. Thái Cực Quý Nhân (theo Can Ngày & Can Năm)
    const thaiCucMap = {
      'Giáp': ['Tý', 'Ngọ'], 'Ất': ['Tý', 'Ngọ'],
      'Bính': ['Dậu', 'Mão'], 'Đinh': ['Dậu', 'Mão'],
      'Mậu': ['Thìn', 'Tuất', 'Sửu', 'Mùi'], 'Kỷ': ['Thìn', 'Tuất', 'Sửu', 'Mùi'],
      'Canh': ['Dần', 'Hợi'], 'Tân': ['Dần', 'Hợi'],
      'Nhâm': ['Tỵ', 'Thân'], 'Quý': ['Tỵ', 'Thân']
    };

    // 3. Văn Xương Quý Nhân (theo Can Ngày & Can Năm)
    const vanXuongMap = {
      'Giáp': 'Tỵ', 'Ất': 'Ngọ', 'Bính': 'Thân', 'Mậu': 'Thân',
      'Đinh': 'Dậu', 'Kỷ': 'Dậu', 'Canh': 'Hợi', 'Tân': 'Tý',
      'Nhâm': 'Dần', 'Quý': 'Mão'
    };

    // 4. Lộc Thần / Kiến Lộc (theo Can Ngày)
    const locMap = {
      'Giáp': 'Dần', 'Ất': 'Mão', 'Bính': 'Tỵ', 'Mậu': 'Tỵ',
      'Đinh': 'Ngọ', 'Kỷ': 'Ngọ', 'Canh': 'Thân', 'Tân': 'Dậu',
      'Nhâm': 'Hợi', 'Quý': 'Tý'
    };

    // 5. Kim Dư Lộc - Xe Vàng (theo Can Ngày)
    const kimDuMap = {
      'Giáp': 'Thìn', 'Ất': 'Tỵ', 'Bính': 'Mùi', 'Mậu': 'Mùi',
      'Đinh': 'Thân', 'Kỷ': 'Thân', 'Canh': 'Tuất', 'Tân': 'Hợi',
      'Nhâm': 'Sửu', 'Quý': 'Dần'
    };

    // 6. Quốc Ấn Quý Nhân (theo Can Ngày & Can Năm)
    const quocAnMap = {
      'Giáp': 'Tuất', 'Ất': 'Hợi', 'Bính': 'Sửu', 'Mậu': 'Sửu',
      'Đinh': 'Dần', 'Kỷ': 'Dần', 'Canh': 'Thìn', 'Tân': 'Tỵ',
      'Nhâm': 'Mùi', 'Quý': 'Thân'
    };

    // 7. Phúc Tinh Quý Nhân (theo Can Ngày & Can Năm)
    const phucTinhMap = {
      'Giáp': ['Dần', 'Tý'], 'Bính': ['Dần', 'Tý'],
      'Ất': ['Sửu', 'Mão'], 'Quý': ['Sửu', 'Mão'],
      'Mậu': ['Thân'], 'Kỷ': ['Mùi'], 'Đinh': ['Hợi'],
      'Canh': ['Ngọ'], 'Tân': ['Tỵ'], 'Nhâm': ['Thìn']
    };

    // 8. Thiên Trù Quý Nhân - Lộc Ăn Uống & Hưởng Thụ (theo Can Ngày)
    const thienTruMap = {
      'Giáp': 'Tỵ', 'Ất': 'Ngọ', 'Bính': 'Tý', 'Đinh': 'Tỵ',
      'Mậu': 'Ngọ', 'Kỷ': 'Thân', 'Canh': 'Dần', 'Tân': 'Ngọ',
      'Nhâm': 'Dậu', 'Quý': 'Hợi'
    };

    // 9. Học Đường (Trường Sinh của Nạp Âm / Can Ngày)
    const hocDuongMap = {
      'Giáp': 'Hợi', 'Ất': 'Ngọ', 'Bính': 'Dần', 'Đinh': 'Dậu',
      'Mậu': 'Dần', 'Kỷ': 'Dậu', 'Canh': 'Tỵ', 'Tân': 'Tý',
      'Nhâm': 'Thân', 'Quý': 'Mão'
    };

    // 10. Thiên Đức & Nguyệt Đức quy đổi ra Địa Chi tương ứng theo Chi Tháng
    const thienDucChiMap = {
      'Dần': 'Ngọ', 'Mão': 'Thân', 'Thìn': 'Hợi', 'Tỵ': 'Dậu',
      'Ngọ': 'Hợi', 'Mùi': 'Dần', 'Thân': 'Tý', 'Dậu': 'Dần',
      'Tuất': 'Tỵ', 'Hợi': 'Mão', 'Tý': 'Tỵ', 'Sửu': 'Thân'
    };
    const nguyetDucChiMap = {
      'Dần': 'Tỵ', 'Ngọ': 'Tỵ', 'Tuất': 'Tỵ',
      'Thân': 'Hợi', 'Tý': 'Hợi', 'Thìn': 'Hợi',
      'Hợi': 'Dần', 'Mão': 'Dần', 'Mùi': 'Dần',
      'Tỵ': 'Thân', 'Dậu': 'Thân', 'Sửu': 'Thân'
    };

    // 11. Thiên Y Tinh (Chi Tháng lùi 1 cung)
    const monthChiIdx = branches.indexOf(monthChi);
    const thienYChi = branches[(monthChiIdx + 11) % 12];

    // 12. Hồng Loan & 13. Thiên Hỷ (theo Chi Năm)
    const hongLoanMap = {
      'Tý': 'Mão', 'Sửu': 'Dần', 'Dần': 'Sửu', 'Mão': 'Tý',
      'Thìn': 'Hợi', 'Tỵ': 'Tuất', 'Ngọ': 'Dậu', 'Mùi': 'Thân',
      'Thân': 'Mùi', 'Dậu': 'Ngọ', 'Tuất': 'Tỵ', 'Hợi': 'Thìn'
    };
    const thienHyMap = {
      'Tý': 'Dậu', 'Sửu': 'Thân', 'Dần': 'Mùi', 'Mão': 'Ngọ',
      'Thìn': 'Tỵ', 'Tỵ': 'Thìn', 'Ngọ': 'Mão', 'Mùi': 'Dần',
      'Thân': 'Sửu', 'Dậu': 'Tý', 'Tuất': 'Hợi', 'Hợi': 'Tuất'
    };

    // 14-20. Tam Hợp Cục Thần Sát (Đào Hoa, Dịch Mã, Hoa Cái, Tướng Tinh, Kiếp Sát, Vong Thần, Tai Sát)
    const getTamHopShenSha = (baseChi) => {
      if (['Thân', 'Tý', 'Thìn'].includes(baseChi)) {
        return { daoHoa: 'Dậu', dichMa: 'Dần', hoaCai: 'Thìn', tuongTinh: 'Tý', kiepSat: 'Tỵ', vongThan: 'Hợi', taiSat: 'Ngọ' };
      }
      if (['Dần', 'Ngọ', 'Tuất'].includes(baseChi)) {
        return { daoHoa: 'Mão', dichMa: 'Thân', hoaCai: 'Tuất', tuongTinh: 'Ngọ', kiepSat: 'Hợi', vongThan: 'Tỵ', taiSat: 'Tý' };
      }
      if (['Tỵ', 'Dậu', 'Sửu'].includes(baseChi)) {
        return { daoHoa: 'Ngọ', dichMa: 'Hợi', hoaCai: 'Sửu', tuongTinh: 'Dậu', kiepSat: 'Dần', vongThan: 'Thân', taiSat: 'Mão' };
      }
      return { daoHoa: 'Tý', dichMa: 'Tỵ', hoaCai: 'Mùi', tuongTinh: 'Mão', kiepSat: 'Thân', vongThan: 'Dần', taiSat: 'Dậu' };
    };
    const yearGroup = getTamHopShenSha(yearChi);
    const dayGroup = getTamHopShenSha(dayChi);

    // 21-22. Cô Thần & Quả Tú (theo Chi Năm)
    const getCoQua = (c) => {
      if (['Hợi', 'Tý', 'Sửu'].includes(c)) return { co: 'Dần', qua: 'Tuất' };
      if (['Dần', 'Mão', 'Thìn'].includes(c)) return { co: 'Tỵ', qua: 'Sửu' };
      if (['Tỵ', 'Ngọ', 'Mùi'].includes(c)) return { co: 'Thân', qua: 'Thìn' };
      return { co: 'Hợi', qua: 'Mùi' };
    };
    const coQua = getCoQua(yearChi);

    // 23. Dương Nhận / Kình Dương & 24. Phi Nhận (Xung Dương Nhận)
    const kinhDuongMap = {
      'Giáp': 'Mão', 'Ất': 'Thìn', 'Bính': 'Ngọ', 'Mậu': 'Ngọ',
      'Đinh': 'Mùi', 'Kỷ': 'Mùi', 'Canh': 'Dậu', 'Tân': 'Tuất',
      'Nhâm': 'Tý', 'Quý': 'Sửu'
    };
    const phiNhanMap = {
      'Giáp': 'Dậu', 'Ất': 'Tuất', 'Bính': 'Tý', 'Mậu': 'Tý',
      'Đinh': 'Sửu', 'Kỷ': 'Sửu', 'Canh': 'Mão', 'Tân': 'Thìn',
      'Nhâm': 'Ngọ', 'Quý': 'Mùi'
    };

    // 25. Hồng Diễm Sát (theo Can Ngày)
    const hongDiemMap = {
      'Giáp': 'Ngọ', 'Ất': 'Ngọ', 'Bính': 'Dần', 'Đinh': 'Mùi',
      'Mậu': 'Thìn', 'Kỷ': 'Thìn', 'Canh': 'Tuất', 'Tân': 'Dậu',
      'Nhâm': 'Tý', 'Quý': 'Thân'
    };

    // 26. Nguyên Thần / Đại Hao (Xung Chi Năm tiến/lùi 1 cung)
    const yearChiIdx = branches.indexOf(yearChi);
    const daiHaoChi = branches[(yearChiIdx + 6) % 12]; // Tuế Phá / Đại Hao

    // 27. Tuần Không Vong (theo Trụ Ngày & Trụ Năm)
    const dayKV = pillars.day.khongVong || [];
    const yearKV = pillars.year.khongVong || [];

    const starMap = branches.map(chi => {
      const stars = [];
      const addStar = (name, type, badge, desc) => {
        if (!stars.some(s => s.name === name)) {
          stars.push({ name, type, isGood: type === 'cat', badge, desc });
        }
      };

      // --- CÁT THẦN & QUÝ NHÂN ---
      if ((nobleMap[dmCan] || []).includes(chi) || (nobleMap[yearCan] || []).includes(chi)) {
        addStar('Thiên Ất Quý Nhân', 'cat', '👑 Thiên Ất', 'Ngôi sao Quý Nhân lớn nhất trong Bát Tự: Giúp gặp dữ hóa lành, khi khó khăn luôn có người tốt xuất hiện nâng đỡ.');
      }
      if ((thaiCucMap[dmCan] || []).includes(chi) || (thaiCucMap[yearCan] || []).includes(chi)) {
        addStar('Thái Cực Quý Nhân', 'cat', '☯️ Thái Cực', 'Sao trí tuệ thâm sâu, trực giác nhạy bén, có duyên với nghiên cứu chuyên sâu, triết học và tâm linh.');
      }
      if (vanXuongMap[dmCan] === chi || vanXuongMap[yearCan] === chi) {
        addStar('Văn Xương Quý Nhân', 'cat', '📚 Văn Xương', 'Sao học vấn, bằng cấp và tài ăn nói viết lách; giúp học nhanh hiểu rộng, thi cử và ký kết thuận lợi.');
      }
      if (hocDuongMap[dmCan] === chi) {
        addStar('Học Đường Từ Quán', 'cat', '🎓 Học Đường', 'Sao chủ về tri thức, chuyên môn cao và danh tiếng học thuật; rất hợp làm thầy, cố vấn hoặc chuyên gia.');
      }
      if (locMap[dmCan] === chi) {
        addStar('Lộc Thần (Kiến Lộc)', 'cat', '💰 Lộc Thần', 'Chính lộc của bản mệnh: Chủ về nguồn thu nhập vững chắc, tự tay lập nghiệp, sức khỏe và sinh khí dồi dào.');
      }
      if (kimDuMap[dmCan] === chi) {
        addStar('Kim Dư Lộc (Xe Vàng)', 'cat', '🛞 Kim Dư', 'Ví như "cỗ xe bằng vàng": Mang lại phúc lộc sung túc, dễ có tài sản tích lũy và bạn đời hiền thảo hỗ trợ.');
      }
      if (quocAnMap[dmCan] === chi || quocAnMap[yearCan] === chi) {
        addStar('Quốc Ấn Quý Nhân', 'cat', '🏛️ Quốc Ấn', 'Con dấu quyền lực nhà nước: Chủ về uy tín, chức vụ, làm việc trong tổ chức lớn và giữ trọng trách đáng tin cậy.');
      }
      if ((phucTinhMap[dmCan] || []).includes(chi) || (phucTinhMap[yearCan] || []).includes(chi)) {
        addStar('Phúc Tinh Quý Nhân', 'cat', '🍀 Phúc Tinh', 'Sao phúc đức bình an: Mang lại tâm hồn lạc quan, cuộc sống đủ đầy và hay gặp may mắn bất ngờ.');
      }
      if (thienTruMap[dmCan] === chi) {
        addStar('Thiên Trù Quý Nhân', 'cat', '🍲 Thiên Trù', 'Lộc nhà bếp của trời: Có tâm hồn thưởng thức ẩm thực, không lo thiếu thốn vật chất, hợp ngành F&B/dịch vụ.');
      }
      if (thienDucChiMap[monthChi] === chi) {
        addStar('Thiên Đức Quý Nhân', 'cat', '🌤️ Thiên Đức', 'Phúc đức từ trời cao che chở: Giúp hóa giải tai ương, tính tình nhân hậu nên đi đâu cũng được quý mến.');
      }
      if (nguyetDucChiMap[monthChi] === chi) {
        addStar('Nguyệt Đức Quý Nhân', 'cat', '🌙 Nguyệt Đức', 'Phúc đức dịu hiền như ánh trăng: Giảm trừ thị phi, mang lại sự êm ấm cho gia đạo và công việc.');
      }
      if (chi === thienYChi) {
        addStar('Thiên Y Tinh', 'cat', '🩺 Thiên Y', 'Sao thầy thuốc & chữa lành: Sức đề kháng tốt, gặp thầy gặp thuốc; rất hợp ngành Y dược, chăm sóc sức khỏe, tâm lý.');
      }
      if (yearGroup.tuongTinh === chi || dayGroup.tuongTinh === chi) {
        addStar('Tướng Tinh', 'cat', '🎖️ Tướng Tinh', 'Sao chủ tướng cầm quân: Mang lại khí chất lãnh đạo, quyết đoán, có khả năng quản lý đội nhóm và tự chủ cao.');
      }
      if (hongLoanMap[yearChi] === chi) {
        addStar('Hồng Loan Tinh', 'cat', '💖 Hồng Loan', 'Sao nhân duyên chính thống & tin vui: Chủ về tình cảm đôi lứa gắn kết, cưới hỏi, thêm con cái hoặc sự kiện đáng mừng.');
      }
      if (thienHyMap[yearChi] === chi) {
        addStar('Thiên Hỷ Tinh', 'cat', '🎉 Thiên Hỷ', 'Sao niềm vui trời ban: Đem lại nụ cười, hỷ sự trong gia đình và mối quan hệ xã hội thuận hòa.');
      }
      if (yearGroup.dichMa === chi || dayGroup.dichMa === chi) {
        addStar('Dịch Mã Tinh', 'cat', '🐎 Dịch Mã', 'Ngựa chiến năng động: Chủ về đi xa, xuất ngoại, giao thương quốc tế, thay đổi công việc hoặc bứt phá mở rộng thị trường.');
      }
      if (yearGroup.daoHoa === chi || dayGroup.daoHoa === chi) {
        addStar('Đào Hoa (Hàm Trì)', 'cat', '🌸 Đào Hoa', 'Sao sức hút cá nhân & thẩm mỹ: Giao tiếp duyên dáng, thu hút đám đông, hợp nghệ thuật - truyền thông - kinh doanh.');
      }
      if (yearGroup.hoaCai === chi || dayGroup.hoaCai === chi) {
        addStar('Hoa Cái Tinh', 'cat', '🪷 Hoa Cái', 'Chiếc lọng hoa cao quý: Chủ về trí thông minh độc đáo, năng khiếu nghệ thuật, thiết kế, triết học và chiều sâu nội tâm.');
      }

      // --- HUNG SÁT & QUYỀN SÁT CẦN LƯU Ý ---
      if (kinhDuongMap[dmCan] === chi) {
        addStar('Dương Nhận (Kình Dương)', 'hung', '⚔️ Dương Nhận', 'Lưỡi đao sắc bén cực vượng: Tạo ý chí kiên cường bất khuất, nhưng cần kiềm chế tính nóng nảy, tránh tranh chấp hoặc va chạm.');
      }
      if (phiNhanMap[dmCan] === chi) {
        addStar('Phi Nhận (Xung Nhận)', 'hung', '⚡ Phi Nhận', 'Sao kích động bất ngờ: Khi gặp năm/tháng trùng cung này nên đi đứng cẩn thận và giữ bình tĩnh khi đàm phán.');
      }
      if (yearGroup.kiepSat === chi || dayGroup.kiepSat === chi) {
        addStar('Kiếp Sát', 'hung', '🔥 Kiếp Sát', 'Sao hành động quyết liệt: Nếu biết kiểm soát sẽ rất nhạy bén xử lý khủng hoảng; nhưng cần phòng hao tài hoặc tiểu nhân tranh đoạt.');
      }
      if (yearGroup.vongThan === chi || dayGroup.vongThan === chi) {
        addStar('Vong Thần', 'hung', '🌀 Vong Thần', 'Sao mưu lược nội tâm: Khi thuận vận thì tính toán sắc sảo, khi nghịch vận dễ suy nghĩ quá nhiều gây mất ngủ hoặc vướng thị phi.');
      }
      if (yearGroup.taiSat === chi || dayGroup.taiSat === chi) {
        addStar('Tai Sát (Bạch Hổ)', 'hung', '🛡️ Tai Sát', 'Sao nhắc nhở an toàn sức khỏe: Cần chú ý bảo vệ thể chất, kiểm tra sức khỏe định kỳ và cẩn trọng khi tham gia giao thông.');
      }
      if (hongDiemMap[dmCan] === chi) {
        addStar('Hồng Diễm Sát', 'hung', '💋 Hồng Diễm', 'Sao quyến rũ đa tình: Dễ thu hút tình cảm mãnh liệt nhưng cần tỉnh táo trong chuyện yêu đương để tránh rắc rối cảm xúc.');
      }
      if (coQua.co === chi) {
        addStar('Cô Thần', 'hung', '🏔️ Cô Thần', 'Sao độc lập tự chủ: Đôi lúc cảm thấy không ai hiểu mình hoặc thích làm việc một mình; nên chủ động sẻ chia nhiều hơn với người thân.');
      }
      if (coQua.qua === chi) {
        addStar('Quả Tú', 'hung', '🌙 Quả Tú', 'Sao khắt khe nội tâm: Hay giữ khoảng cách riêng tư trong tình cảm; cần mở lòng và tránh cầu toàn quá mức với bạn đời.');
      }
      if (chi === daiHaoChi) {
        addStar('Tuế Phá (Đại Hao)', 'hung', '💸 Đại Hao', 'Cung xung trực tiếp với Thái Tuế năm sinh: Dễ có khoản chi tiêu lớn hoặc thay đổi chỗ ở/đầu tư; nên quản lý dòng tiền chặt chẽ.');
      }
      if (dayKV.includes(chi) || yearKV.includes(chi)) {
        addStar('Tuần Không Vong', 'hung', '☁️ Không Vong', 'Vùng năng lượng rỗng (giảm 50% lực): Cát thần gặp thì giảm bớt lộc, Hung sát gặp thì giảm bớt họa; hợp làm việc trí óc, sáng tạo, tâm linh.');
      }

      // Xem chi này có nằm trong 4 trụ nguyên cục không
      const pillarHits = [];
      pChis.forEach((pc, idx) => {
        if (pc === chi) pillarHits.push(pNames[idx]);
      });

      // Các sao đặc biệt tại đúng Trụ Ngày
      if (pillarHits.includes('Ngày')) {
        if (['Canh Thìn', 'Canh Tuất', 'Nhâm Thìn', 'Mậu Tuất'].includes(dayPair)) {
          addStar('Khôi Canh Quý Nhân', 'cat', '🦁 Khôi Canh', 'Cách cục thông minh uy dũng bậc nhất: Tính cách thẳng thắn, quyết đoán, có tài lãnh đạo lớn.');
        }
        if (['Giáp Dần', 'Bính Thìn', 'Mậu Thìn', 'Canh Thìn', 'Nhâm Tuất'].includes(dayPair)) {
          addStar('Nhật Đức Quý Nhân', 'cat', '☀️ Nhật Đức', 'Nhật chủ có đức lớn che chở, nhân hậu độ lượng, cả đời dễ gặp quý nhân hóa giải hiểm nguy.');
        }
        if (['Bính Tý', 'Đinh Sửu', 'Mậu Dần', 'Tân Mão', 'Nhâm Thìn', 'Quý Tỵ', 'Bính Ngọ', 'Đinh Mùi', 'Mậu Thân', 'Tân Dậu', 'Nhâm Tuất', 'Quý Hợi'].includes(dayPair)) {
          addStar('Âm Dương Sai Thác', 'hung', '⚖️ Sai Thác', 'Lưu ý trong giao tiếp hôn nhân & gia đình bên vợ/chồng: Cần nhường nhịn và lắng nghe để giữ ấm gia đạo.');
        }
      }

      return {
        chi,
        stars,
        hasPillar: pillarHits.length > 0,
        pillarLabels: pillarHits.join(', ')
      };
    });

    return starMap;
  }

  // ==========================================================================
  // MODULE 15: TRÌNH TÍNH SIM SỐ PHONG THỦY & BIỂN SỐ XE HỢP MỆNH
  // ==========================================================================
  function analyzePhoneAndPlateNumber(bazi, inputStr = '0988686868') {
    const digitsOnly = (inputStr || '').replace(/\D/g, '');
    if (!digitsOnly) {
      return null;
    }

    const len = digitsOnly.length;
    // 1. Tính tổng số nút (0-9 hoặc 1-10)
    const sumAll = digitsOnly.split('').map(Number).reduce((a, b) => a + b, 0);
    const nutScore = (sumAll % 10) || 10;

    // 2. Lập Quẻ Dịch Kinh Dịch (Nửa đầu / Nửa sau)
    const half = Math.floor(len / 2);
    const sUpper = digitsOnly.slice(0, half).split('').map(Number).reduce((a, b) => a + b, 0);
    const sLower = digitsOnly.slice(half).split('').map(Number).reduce((a, b) => a + b, 0);
    const upperId = (sUpper % 8) || 8;
    const lowerId = (sLower % 8) || 8;
    const hexInfo = getHexagramInfo(upperId, lowerId);

    // 3. Ngũ Hành Số Đuôi & Tương Tác 1 Dụng Thần & 1 Hỷ Thần
    const lastDigit = parseInt(digitsOnly[len - 1], 10);
    const digitElementMap = {
      1: 'Thủy', 6: 'Thủy',
      2: 'Hỏa', 7: 'Hỏa',
      3: 'Mộc', 8: 'Mộc',
      4: 'Kim', 9: 'Kim',
      0: 'Thổ', 5: 'Thổ'
    };
    const tailEl = digitElementMap[lastDigit] || 'Thổ';
    const dung1 = bazi.schools.phuUc.dungSingle;
    const hy1 = bazi.schools.phuUc.hySingle;
    const ky1 = bazi.schools.phuUc.kyThan[0] || 'Kim';

    let totalScore = 65;
    const highlights = [];
    const cautions = [];

    if (tailEl === dung1) {
      totalScore += 16;
      highlights.push(`Số đuôi **${lastDigit} (hành ${tailEl})** tương hợp trọn vẹn với **1 Dụng Thần (${dung1})** của bạn (+16đ).`);
    } else if (tailEl === hy1) {
      totalScore += 10;
      highlights.push(`Số đuôi **${lastDigit} (hành ${tailEl})** đắc **1 Hỷ Thần (${hy1})** (+10đ).`);
    } else if (tailEl === ky1) {
      totalScore -= 12;
      cautions.push(`Số đuôi **${lastDigit} (hành ${tailEl})** chạm vào **Kỵ Thần (${ky1})** (-12đ).`);
    }

    if (nutScore >= 8) {
      totalScore += 10;
      highlights.push(`Tổng điểm Thiên Cơ đạt **${nutScore} nút** (Số Nút Đại Cát).`);
    } else if (nutScore <= 4) {
      totalScore -= 6;
      cautions.push(`Tổng điểm số chỉ đạt **${nutScore} nút** (Hơi thấp).`);
    }

    // Nhận diện đuôi số đẹp dân gian (68, 86, 39, 79, 78, 38, tứ quý, sảnh tiến)
    const tail2 = digitsOnly.slice(-2);
    const tail4 = digitsOnly.slice(-4);
    if (tail2 === '68' || tail2 === '86') { totalScore += 8; highlights.push(`Đuôi số chứa cặp **${tail2} (Lộc Phát / Phát Lộc)** cát lành.`); }
    if (tail2 === '39' || tail2 === '79') { totalScore += 8; highlights.push(`Đuôi số mang thế **${tail2} (Thần Tài Nhỏ / Thần Tài Lớn)**.`); }
    if (tail4[0] === tail4[1] && tail4[1] === tail4[2] && tail4[2] === tail4[3]) { totalScore += 12; highlights.push(`Đuôi số là bộ Tứ Quý **${tail4}** cực kỳ quý hiếm.`); }

    totalScore = Math.max(35, Math.min(99, totalScore));

    const numberTemplates = {
      'Kim': [
        { pattern: '...6868', meaning: 'Song Lộc Phát Vượng Kim Tài' },
        { pattern: '...7979', meaning: 'Song Thần Tài Lớn Đắc Khí' },
        { pattern: '...6789', meaning: 'Đại Sảnh Tiến Kim Khí Bất Tận' },
        { pattern: '...7777', meaning: 'Tứ Quý Thất Bảo Khắc Sát Khởi Sinh' }
      ],
      'Thủy': [
        { pattern: '...1668', meaning: 'Nhất Lộc Phát Thuận Dòng Tài Lộc' },
        { pattern: '...1111', meaning: 'Tứ Quý Nhất Đỉnh Độc Tôn' },
        { pattern: '...1688', meaning: 'Nhất Lộc Phát Phát Vững Bền' },
        { pattern: '...1368', meaning: 'Sinh Tài Lộc Phát Cả Đời May Mắn' }
      ],
      'Mộc': [
        { pattern: '...3838', meaning: 'Tài Lộc Sinh Sôi Nảy Nở Hưng Vượng' },
        { pattern: '...3939', meaning: 'Thần Tài Gõ Cửa Bội Thu' },
        { pattern: '...3333', meaning: 'Tam Hoa Vững Chãi Tùng Bách' },
        { pattern: '...3888', meaning: 'Tài Tam Hoa Bát Ngát Phú Quý' }
      ],
      'Hỏa': [
        { pattern: '...9999', meaning: 'Tứ Quý Cửu Đỉnh Danh Tiếng Trường Tồn' },
        { pattern: '...2929', meaning: 'Mãi Mãi Cửu Đỉnh Hỏa Khí Rực Rỡ' },
        { pattern: '...7939', meaning: 'Thần Tài Lớn Nhỏ Tụ Hội Hưng Gia' },
        { pattern: '...9898', meaning: 'Trường Phát Vĩnh Cửu Khởi Sắc' }
      ],
      'Thổ': [
        { pattern: '...8888', meaning: 'Tứ Quý Toàn Phát Đất Đai Điền Trạch' },
        { pattern: '...5858', meaning: 'Sinh Phát Phúc Lộc Dày Sâu Vững Chắc' },
        { pattern: '...2828', meaning: 'Mãi Phát Bất Động Sản Bền Vững' },
        { pattern: '...8686', meaning: 'Phát Lộc Phát Lộc Ngân Khố Sung Túc' }
      ]
    };

    return {
      rawInput: inputStr,
      digitsOnly,
      len,
      nutScore,
      upperTrigName: BAGUA_TRIGRAMS[upperId].name,
      lowerTrigName: BAGUA_TRIGRAMS[lowerId].name,
      hexName: hexInfo.name,
      hexOmen: hexInfo.omen,
      hexMsg: hexInfo.msg,
      lastDigit,
      tailEl,
      dung1,
      hy1,
      totalScore,
      rating: totalScore >= 84 ? '🌟 ĐẠI CÁT ĐẮC DỤNG THẦN' : (totalScore >= 70 ? '☀️ CÁT THUẬN BÌNH AN' : '⚠️ BÌNH THƯỜNG / CÓ TƯƠNG KHẮC'),
      highlights,
      cautions,
      luckySuggestions: numberTemplates[dung1] || numberTemplates['Hỏa'],
      luckySuggestionsHy: numberTemplates[hy1] || numberTemplates['Thổ']
    };
  }

  // ==========================================================================
  // MODULE 11: LỊCH THÔNG THƯ TRẠCH NHẬT CÁ NHÂN HÓA (AUSPICIOUS DATE PICKER)
  // ==========================================================================
  function calculatePersonalAuspiciousDates(bazi, tuvi, targetYear = 2026, targetMonth = 5, eventKey = 'opening') {
    const phuUc = bazi.schools?.phuUc;
    const dung1 = phuUc ? phuUc.dungSingle : 'Hỏa';
    const hy1 = phuUc ? phuUc.hySingle : 'Thổ';
    const ky1 = phuUc ? phuUc.kySingle : 'Thủy';
    const cuu1 = phuUc ? phuUc.cuuSingle : 'Kim';

    const dayCan = bazi.pillars.day.can;
    const dayChi = bazi.pillars.day.chi;
    const yearChi = bazi.pillars.year.chi;
    const yearCan = bazi.pillars.year.can;

    const EVENT_TYPES = {
      opening: {
        name: 'Khai Trương & Mở Hàng',
        icon: '💰',
        desc: 'Chọn ngày Thực Thương sinh Tài, Lộc Thần, Quý Nhân, tránh ngày Trực Phá / Sát Chủ',
        favoredTruc: ['Khai', 'Thành', 'Định', 'Mãn']
      },
      contract: {
        name: 'Ký Hợp Đồng & Giao Dịch',
        icon: '🤝',
        desc: 'Chọn ngày Quan Ấn tương sinh, Thiên Ất trợ lực, hòa hợp Nhật Chủ',
        favoredTruc: ['Thành', 'Định', 'Khai', 'Chấp']
      },
      asset: {
        name: 'Mua Xe, Mua Nhà & Nhập Trạch',
        icon: '🏠',
        desc: 'Chọn ngày Ấn Tinh, Tài Tinh vượng, Địa Chi Tam Hợp / Lục Hợp với Nhật Trụ',
        favoredTruc: ['Định', 'Thành', 'Mãn', 'Trừ']
      },
      travel: {
        name: 'Xuất Hành & Đi Xa',
        icon: '✈️',
        desc: 'Chọn ngày Dịch Mã đắc vị, Thiên Mã, trực Khai / Trừ, tránh ngày Tam Nương / Thọ Tử',
        favoredTruc: ['Khai', 'Trừ', 'Thành', 'Định']
      },
      wedding: {
        name: 'Cưới Hỏi & Đính Hôn',
        icon: '💍',
        desc: 'Chọn ngày Tam Hợp / Lục Hợp Phu Thê, Thiên Hỷ, Hồng Loan, tránh ngày Cô Thần / Quả Tú',
        favoredTruc: ['Thành', 'Định', 'Mãn', 'Khai']
      }
    };

    const curEvent = EVENT_TYPES[eventKey] || EVENT_TYPES.opening;

    const canKhacMap = {
      'Giáp': ['Canh', 'Mậu'], 'Ất': ['Tân', 'Kỷ'], 'Bính': ['Nhâm', 'Canh'], 'Đinh': ['Quý', 'Tân'],
      'Mậu': ['Giáp', 'Nhâm'], 'Kỷ': ['Ất', 'Quý'], 'Canh': ['Bính', 'Giáp'], 'Tân': ['Đinh', 'Ất'],
      'Nhâm': ['Mậu', 'Bính'], 'Quý': ['Kỷ', 'Đinh']
    };
    const chiXungMap = {
      'Tý': 'Ngọ', 'Sửu': 'Mùi', 'Dần': 'Thân', 'Mão': 'Dậu',
      'Thìn': 'Tuất', 'Tỵ': 'Hợi', 'Ngọ': 'Tý', 'Mùi': 'Sửu',
      'Thân': 'Dần', 'Dậu': 'Mão', 'Tuất': 'Thìn', 'Hợi': 'Tỵ'
    };
    const chiTamHop = {
      'Thân': ['Tý', 'Thìn'], 'Tý': ['Thân', 'Thìn'], 'Thìn': ['Thân', 'Tý'],
      'Hợi': ['Mão', 'Mùi'], 'Mão': ['Hợi', 'Mùi'], 'Mùi': ['Hợi', 'Mão'],
      'Dần': ['Ngọ', 'Tuất'], 'Ngọ': ['Dần', 'Tuất'], 'Tuất': ['Dần', 'Ngọ'],
      'Tỵ': ['Dậu', 'Sửu'], 'Dậu': ['Tỵ', 'Sửu'], 'Sửu': ['Tỵ', 'Dậu']
    };
    const chiLucHop = {
      'Tý': 'Sửu', 'Sửu': 'Tý', 'Dần': 'Hợi', 'Hợi': 'Dần',
      'Mão': 'Tuất', 'Tuất': 'Mão', 'Thìn': 'Dậu', 'Dậu': 'Thìn',
      'Tỵ': 'Thân', 'Thân': 'Tỵ', 'Ngọ': 'Mùi', 'Mùi': 'Ngọ'
    };

    const thienAtMap = {
      'Giáp': ['Sửu', 'Mùi'], 'Mậu': ['Sửu', 'Mùi'], 'Canh': ['Sửu', 'Mùi'],
      'Ất': ['Tý', 'Thân'], 'Kỷ': ['Tý', 'Thân'],
      'Bính': ['Hợi', 'Dậu'], 'Đinh': ['Hợi', 'Dậu'],
      'Nhâm': ['Mão', 'Tỵ'], 'Quý': ['Mão', 'Tỵ'],
      'Tân': ['Dần', 'Ngọ']
    };
    const locMap = {
      'Giáp': 'Dần', 'Ất': 'Mão', 'Bính': 'Tỵ', 'Mậu': 'Tỵ',
      'Đinh': 'Ngọ', 'Kỷ': 'Ngọ', 'Canh': 'Thân', 'Tân': 'Dậu',
      'Nhâm': 'Hợi', 'Quý': 'Tý'
    };
    const dichMaMap = {
      'Thân': 'Dần', 'Tý': 'Dần', 'Thìn': 'Dần',
      'Dần': 'Thân', 'Ngọ': 'Thân', 'Tuất': 'Thân',
      'Tỵ': 'Hợi', 'Dậu': 'Hợi', 'Sửu': 'Hợi',
      'Hợi': 'Tỵ', 'Mão': 'Tỵ', 'Mùi': 'Tỵ'
    };

    const trucNames = ['Kiến', 'Trừ', 'Mãn', 'Bình', 'Định', 'Chấp', 'Phá', 'Nguy', 'Thành', 'Thâu', 'Khai', 'Bế'];

    const daysInMonth = new Date(targetYear, targetMonth, 0).getDate();
    const daysList = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const jd = jdFromDate(d, targetMonth, targetYear);
      const lunar = LunarEngine.solarToLunar(d, targetMonth, targetYear, 7);

      const dayCanIdx = (jd + 9) % 10;
      const dayChiIdx = (jd + 1) % 12;
      const dCan = CAN[dayCanIdx];
      const dChi = CHI[dayChiIdx];
      const dCanEl = CAN_ELEMENT[dCan];
      const dChiEl = CHI_ELEMENT[dChi];

      const trucIdx = (dayChiIdx - (lunar.month + 1) + 12) % 12;
      const trucName = trucNames[trucIdx] || 'Định';

      let score = 65;
      const reasons = [];
      const warnings = [];
      let isThienKhacDiaXung = false;
      let isThaiTueXung = false;

      // 1. Kiểm tra Thiên Khắc Địa Xung với Trụ Ngày
      const isCanKhac = canKhacMap[dayCan] && canKhacMap[dayCan].includes(dCan);
      const isChiXung = chiXungMap[dayChi] === dChi;

      if (isCanKhac && isChiXung) {
        isThienKhacDiaXung = true;
        score -= 42;
        warnings.push(`Thiên Khắc Địa Xung với Trụ Ngày (${dayCan} ${dayChi}) — Đại kỵ khởi sự!`);
      } else if (isChiXung) {
        score -= 22;
        warnings.push(`Lục Xung với Chi Ngày (${dChi} xung ${dayChi})`);
      }

      // 2. Kiểm tra Xung Thái Tuế bản mệnh (xung Trụ Năm)
      if (chiXungMap[yearChi] === dChi) {
        isThaiTueXung = true;
        score -= 18;
        warnings.push(`Phạm Thái Tuế xung (${dChi} xung Niên Chi ${yearChi})`);
      }

      // 3. Quan hệ với 1 Dụng Thần & 1 Hỷ Thần
      if (dCanEl === dung1 || dChiEl === dung1) {
        score += 18;
        reasons.push(`🎯 Đắc 1 Dụng Thần (${dung1}) tiếp dẫn cát khí`);
      }
      if (dCanEl === hy1 || dChiEl === hy1) {
        score += 12;
        reasons.push(`✨ Đắc 1 Hỷ Thần (${hy1}) tương trợ bản mệnh`);
      }
      if (dCanEl === ky1 && dChiEl === ky1) {
        score -= 16;
        warnings.push(`Trùng Kỵ Thần (${ky1})`);
      }

      // 4. Hợp Chi với Trụ Ngày
      if (chiLucHop[dayChi] === dChi) {
        score += 12;
        reasons.push(`Nhật Chi Lục Hợp (${dayChi} – ${dChi}) hòa hợp`);
      } else if (chiTamHop[dayChi] && chiTamHop[dayChi].includes(dChi)) {
        score += 8;
        reasons.push(`Nhật Chi Tam Hợp trợ lực`);
      }

      // 5. Thần Sát Cát
      const atList = thienAtMap[dayCan] || [];
      if (atList.includes(dChi)) {
        score += 12;
        reasons.push(`Đắc Thiên Ất Quý Nhân chiếu`);
      }
      if (locMap[dayCan] === dChi) {
        score += 10;
        reasons.push(`Đắc Lộc Thần vượng tài`);
      }
      if (dichMaMap[dayChi] === dChi || dichMaMap[yearChi] === dChi) {
        if (eventKey === 'travel' || eventKey === 'opening') {
          score += 12;
          reasons.push(`Đắc Dịch Mã mở mang phương xa`);
        }
      }

      // 6. Phù hợp Trực với việc lớn
      if (curEvent.favoredTruc.includes(trucName)) {
        score += 10;
        reasons.push(`Trực ${trucName} đắc lợi cho việc ${curEvent.name}`);
      } else if (trucName === 'Phá') {
        score -= 18;
        warnings.push(`Trực Phá không nên khởi sự việc lớn`);
      } else if (trucName === 'Bế') {
        score -= 12;
        warnings.push(`Trực Bế ngăn trở hanh thông`);
      }

      const lDay = lunar.day;
      if ([5, 14, 23].includes(lDay)) {
        score -= 8;
        warnings.push(`Ngày Nguyệt Kỵ (Mùng ${lDay} ÂL)`);
      }
      if ([3, 7, 13, 18, 22, 27].includes(lDay)) {
        score -= 6;
        warnings.push(`Ngày Tam Nương (Mùng ${lDay} ÂL)`);
      }

      score = Math.max(25, Math.min(98, score));

      const goodHoursMap = {
        'Tý': ['Mão (5-7h)', 'Ngọ (11-13h)', 'Thân (15-17h)', 'Dậu (17-19h)'],
        'Dần': ['Thìn (7-9h)', 'Tỵ (9-11h)', 'Mùi (13-15h)', 'Tuất (19-21h)'],
        'Thìn': ['Dần (3-5h)', 'Tỵ (9-11h)', 'Thân (15-17h)', 'Dậu (17-19h)'],
        'Ngọ': ['Mão (5-7h)', 'Ngọ (11-13h)', 'Thân (15-17h)', 'Dậu (17-19h)'],
        'Thân': ['Thìn (7-9h)', 'Tỵ (9-11h)', 'Mùi (13-15h)', 'Tuất (19-21h)'],
        'Tuất': ['Dần (3-5h)', 'Tỵ (9-11h)', 'Thân (15-17h)', 'Hợi (21-23h)']
      };
      const standardHours = goodHoursMap[dChi] || ['Mão (5-7h)', 'Tỵ (9-11h)', 'Thân (15-17h)', 'Dậu (17-19h)'];

      let badge = 'Bình Hòa';
      let cardClass = 'date-card';
      if (score >= 82) {
        badge = '🌟 HOÀNG KIM ĐẠI CÁT';
        cardClass = 'date-card date-gold';
      } else if (score >= 70) {
        badge = '✨ THƯỢNG CÁT ĐẮC LỢI';
        cardClass = 'date-card date-auspicious';
      } else if (score < 50) {
        badge = '⚠️ BẤT LỢI / NÊN TRÁNH';
        cardClass = 'date-card date-avoid';
      }

      daysList.push({
        daySolar: d,
        monthSolar: targetMonth,
        yearSolar: targetYear,
        dateFormatted: `${String(d).padStart(2, '0')}/${String(targetMonth).padStart(2, '0')}/${targetYear}`,
        lunarDay: lunar.day,
        lunarMonth: lunar.month,
        lunarFormatted: `Mùng ${lunar.day}/${lunar.month} ÂL`,
        canChiDay: `${dCan} ${dChi}`,
        dCanEl,
        dChiEl,
        trucName,
        score,
        badge,
        cardClass,
        reasons,
        warnings,
        goodHours: standardHours,
        isThienKhacDiaXung,
        isThaiTueXung
      });
    }

    const sortedDays = [...daysList].sort((a, b) => b.score - a.score);
    const bestGoldenDay = sortedDays[0];
    const auspiciousDays = sortedDays.filter(d => d.score >= 70);
    const avoidDays = sortedDays.filter(d => d.score < 50);

    return {
      targetYear,
      targetMonth,
      eventKey,
      eventInfo: curEvent,
      dung1,
      hy1,
      ky1,
      totalDays: daysInMonth,
      bestGoldenDay,
      auspiciousDays,
      avoidDays,
      allDays: daysList
    };
  }

  // ==========================================================================
  // MODULE 12: BẢN ĐỒ ĐỊA LÝ & VÙNG ĐẤT VƯỢNG MỆNH (ASTRO-CARTOGRAPHY)
  // CƠ SỞ DỮ LIỆU ĐẦY ĐỦ 63 TỈNH THÀNH VIỆT NAM & THẾ GIỚI THEO NGŨ HÀNH
  // ==========================================================================
  const VIETNAM_PROVINCES_63 = [
    // 1. MIỀN BẮC (Đồng Bằng Sông Hồng & Trung Du Miền Núi Phía Bắc - 25 tỉnh thành)
    { id: 'hanoi', name: 'Hà Nội', region: 'bac', regionName: 'Miền Bắc', element: 'Kim', subElement: 'Thổ', icon: '🏛️', strengths: 'Chính trị, Đầu não tài chính, Hệ thống lớn, Giáo dục', desc: 'Thủ đô trung tâm chính trị & kinh tế, hợp phát triển vị thế lãnh đạo, quản trị chiến lược và uy quyền.' },
    { id: 'haiphong', name: 'Hải Phòng', region: 'bac', regionName: 'Miền Bắc', element: 'Thủy', subElement: 'Kim', icon: '⚓', strengths: 'Cảng nước sâu, Logistics hàng hải, Công nghiệp nặng & Xuất nhập khẩu', desc: 'Thành phố Cảng cửa ngõ quốc tế, thủy khí dồi dào, thúc đẩy giao thương, mở rộng thị trường và luân chuyển tài lộc.' },
    { id: 'quangninh', name: 'Quảng Ninh', region: 'bac', regionName: 'Miền Bắc', element: 'Thủy', subElement: 'Thổ', icon: '🏝️', strengths: 'Vịnh Hạ Long, Vân Đồn, Kinh tế biển, Khoáng sản & Biên mậu', desc: 'Kỳ quan biển đảo và đặc khu kinh tế, rất lợi cho dịch vụ du lịch cao cấp, bất động sản nghỉ dưỡng và xuất nhập khẩu.' },
    { id: 'bacninh', name: 'Bắc Ninh', region: 'bac', regionName: 'Miền Bắc', element: 'Kim', subElement: 'Thổ', icon: '📱', strengths: 'Điện tử, Bán dẫn, Khu công nghiệp FDI, Bất động sản công nghiệp', desc: 'Thủ phủ công nghiệp công nghệ cao, chuỗi cung ứng toàn cầu, cơ hội thu nhập cao và quản lý sản xuất quy mô lớn.' },
    { id: 'haiduong', name: 'Hải Dương', region: 'bac', regionName: 'Miền Bắc', element: 'Kim', subElement: 'Thổ', icon: '🏭', strengths: 'Cơ khí chế tạo, Làng nghề, Logistics vệ tinh Hà Nội - Hải Phòng', desc: 'Tâm điểm tam giác kinh tế trọng điểm phía Bắc, giao thông đắc địa, thuận lợi mở xưởng và phân phối hàng hóa.' },
    { id: 'hungyen', name: 'Hưng Yên', region: 'bac', regionName: 'Miền Bắc', element: 'Thổ', subElement: 'Kim', icon: '🏘️', strengths: 'Khu đô thị vệ tinh lớn, Bất động sản vùng ven, Nông sản chất lượng cao', desc: 'Đất phù sa trù phú ven sông Hồng, tốc độ đô thị hóa thần tốc, rất vượng cho đầu tư nhà đất và tài sản tích lũy.' },
    { id: 'vinhphuc', name: 'Vĩnh Phúc', region: 'bac', regionName: 'Miền Bắc', element: 'Kim', subElement: 'Mộc', icon: '🚗', strengths: 'Sản xuất ô tô, Cơ khí chính xác, Du lịch Tam Đảo / Đại Lải', desc: 'Trung tâm công nghiệp chế tạo và sinh thái nghỉ dưỡng, năng lượng cân bằng giữa cơ khí và an dưỡng tinh thần.' },
    { id: 'thaibinh', name: 'Thái Bình', region: 'bac', regionName: 'Miền Bắc', element: 'Thổ', subElement: 'Thủy', icon: '🌾', strengths: 'Vựa lúa đồng bằng ven biển, Khí mỏ, Kinh tế biển, Dệt may', desc: 'Đồng bằng phù sa trù phú ven biển, tính bền bỉ kiên định, thích hợp sản xuất hàng tiêu dùng và chuỗi giá trị nông nghiệp.' },
    { id: 'namdinh', name: 'Nam Định', region: 'bac', regionName: 'Miền Bắc', element: 'Thủy', subElement: 'Kim', icon: '🧵', strengths: 'Dệt may thời trang, Cơ khí nông nghiệp, Giáo dục hiếu học, Kinh tế biển', desc: 'Đất văn hiến hiếu học lâu đời, môi trường lý tưởng cho đào tạo, phát triển kỹ năng chuyên sâu và thủy hải sản.' },
    { id: 'ninhbinh', name: 'Ninh Bình', region: 'bac', regionName: 'Miền Bắc', element: 'Thổ', subElement: 'Thủy', icon: '🛶', strengths: 'Di sản thế giới Tràng An, Cố đô Hoa Lư, Du lịch sinh thái, Công nghiệp ô tô', desc: 'Địa linh nhân kiệt cố đô, phong thủy non nước hữu tình, rất tốt cho an cư dưỡng mệnh và kinh doanh du lịch văn hóa.' },
    { id: 'hanam', name: 'Hà Nam', region: 'bac', regionName: 'Miền Bắc', element: 'Thổ', subElement: 'Kim', icon: '🏥', strengths: 'Trung tâm Y tế chất lượng cao, Công nghiệp phụ trợ, Bất động sản dịch vụ', desc: 'Cửa ngõ phía Nam Thủ đô, trung tâm y tế cơ sở 2, đất đai bằng phẳng vững chãi, thuận lợi lập nghiệp an cư.' },
    { id: 'thainguyen', name: 'Thái Nguyên', region: 'bac', regionName: 'Miền Bắc', element: 'Mộc', subElement: 'Kim', icon: '🍵', strengths: 'Thủ phủ chè, Luyện kim, Điện tử công nghệ cao, Đại học vùng', desc: 'Đất trung du đồi chè xanh ngát kết hợp nhà máy hiện đại, mộc khí nuôi dưỡng tư duy giáo dục và nông nghiệp sạch.' },
    { id: 'phutho', name: 'Phú Thọ', region: 'bac', regionName: 'Miền Bắc', element: 'Mộc', subElement: 'Thổ', icon: '👑', strengths: 'Đất tổ Đền Hùng, Du lịch cội nguồn, Chế biến lâm sản, Công nghiệp', desc: 'Cội nguồn thiêng liêng của dân tộc, thế đất tụ sơn tụ thủy, tạo nền tảng vững vàng cho công danh và gia tộc bền lâu.' },
    { id: 'bacgiang', name: 'Bắc Giang', region: 'bac', regionName: 'Miền Bắc', element: 'Mộc', subElement: 'Kim', icon: '🍒', strengths: 'Vải thiều xuất khẩu, KCN công nghệ cao, Bất động sản công nghiệp', desc: 'Tốc độ tăng trưởng hàng đầu miền Bắc, hội tụ nông sản giá trị cao và chuỗi cung ứng nhà máy điện tử hiện đại.' },
    { id: 'langson', name: 'Lạng Sơn', region: 'bac', regionName: 'Miền Bắc', element: 'Kim', subElement: 'Mộc', icon: '⛩️', strengths: 'Cửa khẩu quốc tế Hữu Nghị / Tân Thanh, Biên mậu, Du lịch tâm linh', desc: 'Cửa ngõ thương mại quốc tế đường bộ lớn nhất sang Trung Quốc, rất lợi cho thương mại bán buôn, logistics biên mậu.' },
    { id: 'caobang', name: 'Cao Bằng', region: 'bac', regionName: 'Miền Bắc', element: 'Thổ', subElement: 'Mộc', icon: '🌊', strengths: 'Thác Bản Giốc, Non nước Cao Bằng UNESCO, Biên mậu, Lâm thổ sản', desc: 'Cảnh quan non nước nguyên sơ kỳ vĩ, năng lượng núi rừng thuần khiết, rất thích hợp du lịch sinh thái và nông lâm sản.' },
    { id: 'backan', name: 'Bắc Kạn', region: 'bac', regionName: 'Miền Bắc', element: 'Mộc', subElement: 'Thủy', icon: '🏞️', strengths: 'Hồ Ba Bể, Rừng nguyên sinh đại ngàn, Lâm nghiệp chế biến, Dược liệu', desc: 'Mộc khí cực thịnh từ rừng và hồ nước ngọt tự nhiên, không gian lý tưởng để phục hồi nguyên khí và dưỡng sinh thể chất.' },
    { id: 'tuyenquang', name: 'Tuyên Quang', region: 'bac', regionName: 'Miền Bắc', element: 'Mộc', subElement: 'Thủy', icon: '🌳', strengths: 'Lâm nghiệp, Trồng rừng gỗ lớn, Thủy điện, Lịch sử cách mạng', desc: 'Thủ đô kháng chiến xanh mát bóng cây, mộc khí dồi dào, mảnh đất an lành để lập vườn trang trại và sống chan hòa.' },
    { id: 'hagiang', name: 'Hà Giang', region: 'bac', regionName: 'Miền Bắc', element: 'Thổ', subElement: 'Hỏa', icon: '⛰️', strengths: 'Cao nguyên đá Đồng Văn, Du lịch mạo hiểm Mã Pí Lèng, Hoa tam giác mạch', desc: 'Thổ khí hùng vĩ chọc trời nơi địa đầu cực Bắc, tôi luyện ý chí sắt đá, rất hợp du lịch khám phá và kinh doanh văn hóa bản địa.' },
    { id: 'laocai', name: 'Lào Cai', region: 'bac', regionName: 'Miền Bắc', element: 'Thổ', subElement: 'Kim', icon: '🚡', strengths: 'Khu du lịch quốc gia Sa Pa, Fansipan, Cửa khẩu quốc tế Hà Khẩu, Khoáng sản', desc: 'Thủ phủ du lịch núi cao và kinh tế cửa khẩu sầm uất bậc nhất miền Bắc, năng lượng tụ tài từ thiên nhiên và thương mại.' },
    { id: 'yenbai', name: 'Yên Bái', region: 'bac', regionName: 'Miền Bắc', element: 'Mộc', subElement: 'Thổ', icon: '🌾', strengths: 'Mù Cang Chải ruộng bậc thang, Đá quý Lục Yên, Quế Văn Yên xuất khẩu', desc: 'Vùng đất giàu tài nguyên đá quý và hương quế ngát trời, mộc khí dồi dào nuôi dưỡng tâm hồn nghệ thuật và kinh doanh.' },
    { id: 'sonla', name: 'Sơn La', region: 'bac', regionName: 'Miền Bắc', element: 'Mộc', subElement: 'Thủy', icon: '🐄', strengths: 'Cao nguyên Mộc Châu, Cây ăn trái ôn đới, Thủy điện Sơn La, Chăn nuôi bò sữa', desc: 'Vựa trái cây và nông nghiệp công nghệ cao lớn nhất Tây Bắc, khí hậu trong lành mát mẻ quanh năm.' },
    { id: 'dienbien', name: 'Điện Biên', region: 'bac', regionName: 'Miền Bắc', element: 'Thổ', subElement: 'Hỏa', icon: '🎖️', strengths: 'Di tích chiến trường Điện Biên Phủ, Cánh đồng Mường Thanh, Giao thương Lào', desc: 'Lòng chảo Mường Thanh phì nhiêu màu mỡ, bề dày lịch sử oanh liệt, thích hợp dịch vụ lưu trú và nông sản sạch.' },
    { id: 'laichau', name: 'Lai Châu', region: 'bac', regionName: 'Miền Bắc', element: 'Mộc', subElement: 'Thổ', icon: '🌿', strengths: 'Sâm Lai Châu, Dược liệu quý dưới tán rừng, Chè cổ thụ, Thủy điện', desc: 'Vương quốc thảo dược quý hiếm bậc nhất Việt Nam, mộc khí nguyên bản thanh sạch, tiềm năng vô tận về y dược.' },
    { id: 'hoabinh', name: 'Hòa Bình', region: 'bac', regionName: 'Miền Bắc', element: 'Thủy', subElement: 'Mộc', icon: '⚡', strengths: 'Thủy điện Hòa Bình, Hồ Sông Đà, Du lịch nghỉ dưỡng ven đô, Suối khoáng Kim Bôi', desc: 'Thủy Mộc tương sinh điều hòa, suối khoáng nóng và văn hóa Mường độc đáo, rất đắc địa làm second-home nghỉ dưỡng.' },

    // 2. MIỀN TRUNG & BẮC TRUNG BỘ (14 tỉnh thành)
    { id: 'thanhhoa', name: 'Thanh Hóa', region: 'trung', regionName: 'Miền Trung', element: 'Thổ', subElement: 'Hỏa', icon: '🏰', strengths: 'Khu kinh tế Nghi Sơn, Du lịch biển Sầm Sơn / Hải Tiến, Nông công nghiệp', desc: 'Vùng đất đế vương phát tích lớn nhất miền Trung, quy mô kinh tế bứt phá, hội tụ công nghiệp nặng và du lịch biển sôi động.' },
    { id: 'nghean', name: 'Nghệ An', region: 'trung', regionName: 'Miền Trung', element: 'Thổ', subElement: 'Thủy', icon: '☀️', strengths: 'TP. Vinh (Đô thị trung tâm vùng), Biển Cửa Lò, Công nghiệp chế tạo, Trí tuệ', desc: 'Đất địa linh nhân kiệt, truyền thống hiếu học kiên trung, môi trường lý tưởng để mở mang sự nghiệp và đào tạo nhân tài.' },
    { id: 'hatinh', name: 'Hà Tĩnh', region: 'trung', regionName: 'Miền Trung', element: 'Kim', subElement: 'Hỏa', icon: '🏗️', strengths: 'Khu công nghiệp Formosa Vũng Áng, Cảng nước sâu Sơn Dương, Năng lượng', desc: 'Thủ phủ luyện thép và công nghiệp ven biển, kim khí mạnh mẽ, rất phù hợp đầu tư sản xuất quy mô lớn và cảng biển.' },
    { id: 'quangbinh', name: 'Quảng Bình', region: 'trung', regionName: 'Miền Trung', element: 'Thổ', subElement: 'Thủy', icon: '🧗', strengths: 'Vương quốc hang động Phong Nha - Kẻ Bàng, Sơn Đoòng, Du lịch mạo hiểm', desc: 'Di sản thiên nhiên thế giới kỳ vĩ, thổ khí đá vôi trầm tích triệu năm, thiên đường du lịch mạo hiểm và nghỉ dưỡng.' },
    { id: 'quangtri', name: 'Quảng Trị', region: 'trung', regionName: 'Miền Trung', element: 'Hỏa', subElement: 'Mộc', icon: '🕊️', strengths: 'Hành lang kinh tế Đông - Tây, Năng lượng gió / mặt trời, Du lịch hòa bình', desc: 'Vùng đất đón nắng gió dồi dào, trung tâm năng lượng tái tạo đang vươn mình, hỏa khí khai phóng cơ hội mới.' },
    { id: 'hue', name: 'Thừa Thiên Huế', region: 'trung', regionName: 'Miền Trung', element: 'Mộc', subElement: 'Thủy', icon: '🪷', strengths: 'Cố đô di sản UNESCO, Y tế chuyên sâu, Đại học Huế, Du lịch văn hóa Sông Hương', desc: 'Thành phố di sản trực thuộc TW, mộc khí nho nhã thanh tao, phong thủy cố đô ngàn năm bồi dưỡng học vấn và y đức.' },
    { id: 'danang', name: 'Đà Nẵng', region: 'trung', regionName: 'Miền Trung', element: 'Thủy', subElement: 'Kim', icon: '🌉', strengths: 'Thành phố đáng sống, Công nghệ phần mềm, Bán dẫn, Tài chính quốc tế, Du lịch', desc: 'Thủy khí hòa hợp cùng công nghệ cao, môi trường sống văn minh hàng đầu, kích hoạt dòng tiền và cơ hội thăng hoa.' },
    { id: 'quangnam', name: 'Quảng Nam', region: 'trung', regionName: 'Miền Trung', element: 'Kim', subElement: 'Thủy', icon: '🏮', strengths: 'Phố cổ Hội An, Thánh địa Mỹ Sơn, Chu Lai - Lắp ráp ô tô Thaco, Kinh tế mở', desc: 'Giao thoa giữa di sản thế giới cổ kính và công nghiệp lắp ráp hiện đại, rất lợi cho dịch vụ du lịch và xuất nhập khẩu.' },
    { id: 'quangngai', name: 'Quảng Ngãi', region: 'trung', regionName: 'Miền Trung', element: 'Hỏa', subElement: 'Thủy', icon: '🛢️', strengths: 'Lọc hóa dầu Dung Quất, Đảo Lý Sơn - Vương quốc tỏi, Công nghiệp nặng', desc: 'Hỏa khí bùng sáng từ lọc dầu và biển đảo ngập tràn nắng gió, rất phù hợp phát triển năng lượng, cảng biển và thủy sản.' },
    { id: 'binhdinh', name: 'Bình Định', region: 'trung', regionName: 'Miền Trung', element: 'Thủy', subElement: 'Hỏa', icon: '🤖', strengths: 'Quy Nhơn - Thung lũng AI & Khoa học, Đô thị biển, Võ cổ truyền, Cảng Quy Nhơn', desc: 'Thành phố khoa học và công nghệ trí tuệ nhân tạo tương lai của Việt Nam, kết hợp trí tuệ thủy và nhiệt huyết hỏa.' },
    { id: 'phuyen', name: 'Phú Yên', region: 'trung', regionName: 'Miền Trung', element: 'Thủy', subElement: 'Thổ', icon: '🌅', strengths: 'Xứ sở hoa vàng cỏ xanh, Gành Đá Đĩa, Thủy hải sản tôm hùm, Cảng Vũng Rô', desc: 'Bờ biển nguyên sơ tuyệt đẹp, địa thế đón bình minh đầu tiên trên đất liền, rất vượng cho an cư tĩnh dưỡng và thủy sản.' },
    { id: 'khanhhoa', name: 'Khánh Hòa', region: 'trung', regionName: 'Miền Trung', element: 'Thủy', subElement: 'Hỏa', icon: '🛥️', strengths: 'TP. Nha Trang, Cam Ranh, Yến sào, Du lịch vịnh ngọc cao cấp, Kinh tế biển', desc: 'Vịnh biển đẹp bậc nhất hành tinh, thủy khí dồi dào tài lộc, trung tâm dịch vụ nghỉ dưỡng thượng lưu và kinh tế biển.' },
    { id: 'ninhthuan', name: 'Ninh Thuận', region: 'trung', regionName: 'Miền Trung', element: 'Hỏa', subElement: 'Thổ', icon: '☀️', strengths: 'Thủ phủ năng lượng tái tạo gió & mặt trời, Nho & Táo, Vịnh Vĩnh Hy', desc: 'Hỏa khí bừng sáng từ nắng gió dồi dào, vương quốc năng lượng sạch, kích phát danh tiếng, sáng tạo và bứt phá.' },
    { id: 'binhthuan', name: 'Bình Thuận', region: 'trung', regionName: 'Miền Trung', element: 'Hỏa', subElement: 'Thủy', icon: '🏄', strengths: 'Mũi Né - Phan Thiết, Thanh long xuất khẩu, Thể thao biển quốc tế, Cao tốc', desc: 'Đô thị biển sôi động cận kề TP.HCM, dòng tiền du lịch và bất động sản nghỉ dưỡng sinh lời mạnh mẽ.' },

    // 3. TÂY NGUYÊN (5 tỉnh)
    { id: 'lamdong', name: 'Lâm Đồng', region: 'taynguyen', regionName: 'Tây Nguyên', element: 'Mộc', subElement: 'Thủy', icon: '🌸', strengths: 'TP. Đà Lạt, Bảo Lộc, Rau hoa ôn đới, Chè ô long, Nghỉ dưỡng cao cấp', desc: 'Khí hậu ôn hòa mát mẻ như châu Âu, mộc khí sinh thái thanh lọc tâm hồn, miền đất an cư dưỡng mệnh số 1 Việt Nam.' },
    { id: 'daklak', name: 'Đắk Lắk', region: 'taynguyen', regionName: 'Tây Nguyên', element: 'Thổ', subElement: 'Mộc', icon: '☕', strengths: 'Buôn Ma Thuột - Thủ phủ cà phê thế giới, Đất đỏ bazan, Nông sản tỉ đô', desc: 'Thổ khí đất đỏ bazan màu mỡ nuôi dưỡng cây công nghiệp xuất khẩu, trung tâm kinh tế đầu tàu toàn vùng Tây Nguyên.' },
    { id: 'gialai', name: 'Gia Lai', region: 'taynguyen', regionName: 'Tây Nguyên', element: 'Mộc', subElement: 'Hỏa', icon: '🌲', strengths: 'TP. Pleiku, Biển Hồ T’Nưng, Năng lượng điện gió, Nông nghiệp công nghệ cao', desc: 'Không gian cao nguyên khoáng đạt, cảnh quan trác tuyệt, thích hợp phát triển nông nghiệp sạch và năng lượng xanh.' },
    { id: 'kontum', name: 'Kon Tum', region: 'taynguyen', regionName: 'Tây Nguyên', element: 'Mộc', subElement: 'Thổ', icon: '🌱', strengths: 'Sâm Ngọc Linh quốc bảo, Khu du lịch Măng Đen, Rừng nguyên sinh đại ngàn', desc: 'Thánh địa dược liệu quốc gia và thiên đường sinh thái Măng Đen, mộc khí nuôi dưỡng sức khỏe thể chất phi thường.' },
    { id: 'daknong', name: 'Đắk Nông', region: 'taynguyen', regionName: 'Tây Nguyên', element: 'Thổ', subElement: 'Kim', icon: '🌊', strengths: 'Hồ Tà Đùng (Vịnh Hạ Long Tây Nguyên), Công viên địa chất UNESCO, Bô-xít', desc: 'Thổ khí tích tụ giữa hàng trăm đảo ngọc trên cao nguyên, tiềm năng khai thác khoáng sản và du lịch sinh thái vượt trội.' },

    // 4. ĐÔNG NAM BỘ (6 tỉnh thành)
    { id: 'hcm', name: 'TP. Hồ Chí Minh', region: 'dongnambo', regionName: 'Đông Nam Bộ', element: 'Hỏa', subElement: 'Kim', icon: '🌆', strengths: 'Đầu tàu kinh tế số 1 Việt Nam, Tài chính, Đổi mới sáng tạo, Thương mại dịch vụ', desc: 'Hỏa khí bùng nổ, nhịp sống năng động 24/7, cơ hội làm giàu, khởi nghiệp và xây dựng đế chế kinh doanh tốt nhất.' },
    { id: 'binhduong', name: 'Bình Dương', region: 'dongnambo', regionName: 'Đông Nam Bộ', element: 'Hỏa', subElement: 'Kim', icon: '🏗️', strengths: 'Thủ phủ công nghiệp thông minh, Thành phố mới, FDI top đầu cả nước', desc: 'Đô thị công nghiệp quy hoạch kiểu mẫu, cơ hội việc làm quản trị, thu nhập cao và thị trường bất động sản sôi động.' },
    { id: 'dongnai', name: 'Đồng Nai', region: 'dongnambo', regionName: 'Đông Nam Bộ', element: 'Hỏa', subElement: 'Kim', icon: '✈️', strengths: 'Sân bay quốc tế Long Thành, Trung tâm logistics quốc gia, Công nghiệp lớn', desc: 'Đầu mối giao thông hàng không và logistics lớn nhất Đông Nam Á tương lai, đất đai gia tăng giá trị vượt bậc.' },
    { id: 'bariavungtau', name: 'Bà Rịa - Vũng Tàu', region: 'dongnambo', regionName: 'Đông Nam Bộ', element: 'Thủy', subElement: 'Hỏa', icon: '🚢', strengths: 'Cụm cảng nước sâu Cái Mép - Thị Vải, Dầu khí, Nghỉ dưỡng biển Vũng Tàu/Hồ Tràm', desc: 'Hội tụ cảng biển siêu tàu và dầu khí dồi dào, thủy hỏa tương tế, cực kỳ vượng cho giới thượng lưu và logistics.' },
    { id: 'tayninh', name: 'Tây Ninh', region: 'dongnambo', regionName: 'Đông Nam Bộ', element: 'Thổ', subElement: 'Mộc', icon: '🛕', strengths: 'Núi Bà Đen linh thiêng, Kinh tế cửa khẩu Mộc Bài, Nông nghiệp công nghệ cao', desc: 'Nóc nhà Nam Bộ với khí trường tâm linh huyền diệu, thổ khí nâng đỡ sự bình an, trường thọ và bền vững.' },
    { id: 'binhphuoc', name: 'Bình Phước', region: 'dongnambo', regionName: 'Đông Nam Bộ', element: 'Thổ', subElement: 'Mộc', icon: '🌳', strengths: 'Thủ phủ hạt điều & cao su, KCN Chơn Thành, Quỹ đất công nghiệp rộng lớn', desc: 'Vùng đệm công nghiệp tiếp giáp Bình Dương với quỹ đất dồi dào, cơ hội đón sóng dịch chuyển nhà máy và hạ tầng.' },

    // 5. TÂY NAM BỘ / ĐỒNG BẰNG SÔNG CỬU LONG (13 tỉnh thành)
    { id: 'cantho', name: 'Cần Thơ', region: 'taynambo', regionName: 'Tây Nam Bộ', element: 'Thủy', subElement: 'Mộc', icon: '🛶', strengths: 'Thủ phủ miền Tây, Chợ nổi Cái Răng, Y tế & Giáo dục ĐBSCL, Sân bay', desc: 'Đô thị hạt nhân Tây Nam Bộ với mạng lưới sông ngòi trù phú, thủy khí nuôi dưỡng sự hiền hòa, trí tuệ và thịnh vượng.' },
    { id: 'kiengiang', name: 'Kiên Giang', region: 'taynambo', regionName: 'Tây Nam Bộ', element: 'Thủy', subElement: 'Hỏa', icon: '🏖️', strengths: 'TP. Phú Quốc (Đảo Ngọc), Rạch Giá, Hà Tiên, Du lịch nghỉ dưỡng miễn visa', desc: 'Đặc khu kinh tế biển quốc tế, thiên đường du lịch giải trí, cơ hội đầu tư khách sạn, bất động sản nghỉ dưỡng sinh lời cao.' },
    { id: 'angiang', name: 'An Giang', region: 'taynambo', regionName: 'Tây Nam Bộ', element: 'Thổ', subElement: 'Thủy', icon: '🏔️', strengths: 'Châu Đốc, Miếu Bà Chúa Xứ, Vùng Bảy Núi Thất Sơn, Lúa gạo xuất khẩu', desc: 'Vùng đất tâm linh sầm uất bậc nhất Nam Bộ, giao thoa kinh tế sông Tiền sông Hậu, buôn may bán đắt quanh năm.' },
    { id: 'dongthap', name: 'Đồng Tháp', region: 'taynambo', regionName: 'Tây Nam Bộ', element: 'Mộc', subElement: 'Thủy', icon: '🪷', strengths: 'Xứ sở Sen hồng, Làng hoa Sa Đéc, Xoài Cao Lãnh, Du lịch sinh thái Tràm Chim', desc: 'Vùng đất thuần nông sinh thái thanh khiết, mộc khí thơm ngát như hoa sen, mang lại cuộc sống an nhiên và hạnh phúc.' },
    { id: 'tiengiang', name: 'Tiền Giang', region: 'taynambo', regionName: 'Tây Nam Bộ', element: 'Mộc', subElement: 'Thủy', icon: '🥭', strengths: 'Cửa ngõ miền Tây, Trái cây đặc sản nhiệt đới, Khu kinh tế công nghiệp Gò Công', desc: 'Vựa trái cây lớn nhất cả nước tiếp giáp TP.HCM, giao thương đường thủy tấp nập, dòng tiền kinh doanh ổn định.' },
    { id: 'bentre', name: 'Bến Tre', region: 'taynambo', regionName: 'Tây Nam Bộ', element: 'Mộc', subElement: 'Thủy', icon: '🥥', strengths: 'Xứ Dừa Bến Tre, Năng lượng điện gió ven biển, Chế biến dừa xuất khẩu', desc: 'Sinh thái xanh ba dải cù lao, mộc khí bền bỉ dẻo dai như cây dừa, không gian an cư trong lành giúp trường thọ.' },
    { id: 'vinhlong', name: 'Vĩnh Long', region: 'taynambo', regionName: 'Tây Nam Bộ', element: 'Thổ', subElement: 'Mộc', icon: '🍊', strengths: 'Trung tâm phù sa châu thổ, Vườn cây ăn trái, Làng nghề gốm đỏ Mang Thít', desc: 'Đất phù sa bồi đắp màu mỡ giữa hai nhánh sông Tiền và sông Hậu, đất lành chim đậu cho cuộc sống bình an.' },
    { id: 'travinh', name: 'Trà Vinh', region: 'taynambo', regionName: 'Tây Nam Bộ', element: 'Thủy', subElement: 'Mộc', icon: '🏛️', strengths: 'Hơn 140 ngôi chùa Khmer cổ kính, Cây xanh cổ thụ, Năng lượng điện gió', desc: 'Thành phố dưới tán rừng xanh mát, văn hóa đa sắc tộc hài hòa, khí hậu ven biển mát lành thanh tịnh.' },
    { id: 'haugiang', name: 'Hậu Giang', region: 'taynambo', regionName: 'Tây Nam Bộ', element: 'Thủy', subElement: 'Thổ', icon: '🌾', strengths: 'Trung tâm logistics nông sản ĐBSCL, Khóm Cầu Đúc, Kênh xáng Xà No', desc: 'Trục giao thương đường thủy kết nối Cần Thơ ra biển Tây, mặt bằng đầu tư chi phí tối ưu, tiềm năng bứt phá lớn.' },
    { id: 'soctrang', name: 'Sóc Trăng', region: 'taynambo', regionName: 'Tây Nam Bộ', element: 'Thủy', subElement: 'Hỏa', icon: '⛵', strengths: 'Dự án Cảng biển nước sâu quốc tế Trần Đề, Bánh pía, Lễ hội đua ghe Ngo', desc: 'Tọa độ tương lai sẽ trở thành cửa ngõ xuất nhập khẩu hàng hải của toàn bộ Đồng bằng Sông Cửu Long.' },
    { id: 'baclieu', name: 'Bạc Liêu', region: 'taynambo', regionName: 'Tây Nam Bộ', element: 'Thủy', subElement: 'Hỏa', icon: '💨', strengths: 'Cánh đồng quạt gió trên biển, Thủ phủ nuôi tôm công nghệ cao, Đờn ca tài tử', desc: 'Thủy hỏa tương sinh từ cánh đồng điện gió biển khơi, con người hào sảng phóng khoáng, dễ hòa nhập và lập nghiệp.' },
    { id: 'camau', name: 'Cà Mau', region: 'taynambo', regionName: 'Tây Nam Bộ', element: 'Thủy', subElement: 'Mộc', icon: '🦀', strengths: 'Mũi Cà Mau - Cực Nam Tổ quốc, Vườn quốc gia Mũi Cà Mau, Cua Cà Mau, Tôm sinh thái', desc: 'Điểm cực Nam đất nước nơi ba bề sóng biển bao bọc, thủy khí vô tận, rất hợp với người cần Thủy để kích hoạt tài vận.' },
    { id: 'longan', name: 'Long An', region: 'taynambo', regionName: 'Tây Nam Bộ', element: 'Thổ', subElement: 'Hỏa', icon: '🚛', strengths: 'Vành đai công nghiệp phụ trợ TP.HCM, Cảng quốc tế Long An, Đô thị vệ tinh', desc: 'Cửa ngõ huyết mạch kết nối toàn miền Tây với TP.HCM, bất động sản công nghiệp và kho bãi tăng trưởng thần tốc.' }
  ];

  function evaluateProvinceForPerson(prov, dung1, hy1, ky1, cuu1) {
    let score = 70;
    let rank = 'neutral';
    let matchTag = 'Bình Hòa Ổn Định';
    let color = '#64748b';
    let advice = '';

    const isPrimaryDung = prov.element === dung1;
    const isSubDung = prov.subElement === dung1;
    const isPrimaryHy = prov.element === hy1;
    const isSubHy = prov.subElement === hy1;
    const isKy = prov.element === ky1;

    if (isPrimaryDung) {
      score = 96;
      rank = 'prime';
      matchTag = `🌟 Đại Cát Vượng Mệnh (Đắc Dụng Thần ${dung1})`;
      color = '#15803d';
      advice = `Trường khí ${prov.element} của ${prov.name} tương hòa hoàn hảo với 1 Dụng Thần (${dung1}) duy nhất của bạn. Đây là vùng đất đại cát để bạn mở rộng kinh doanh, lập nghiệp, thăng tiến công danh hoặc an cư lâu dài.`;
    } else if (isSubDung || isPrimaryHy) {
      score = 88;
      rank = 'support';
      matchTag = `✨ Thứ Cát Trợ Mệnh (Đắc Hỷ Thần ${hy1})`;
      color = '#0f766e';
      advice = `Năng lượng vùng đất tương sinh nâng đỡ mạnh mẽ cho Hỷ Thần (${hy1}) và bổ trợ Dụng Thần (${dung1}). Khi đến đây làm việc hay đầu tư, bạn dễ gặp quý nhân nâng đỡ và gặt hái tài lộc dồi dào.`;
    } else if (isSubHy) {
      score = 80;
      rank = 'good';
      matchTag = `✦ Tương Sinh Phụ Trợ (Hành ${prov.subElement})`;
      color = '#0284c7';
      advice = `Trường khí địa phương dung hòa tốt với bản mệnh. Thích hợp cho việc công tác, đầu tư thứ cấp hoặc du lịch nghỉ dưỡng tái tạo sinh lực.`;
    } else if (isKy) {
      score = 56;
      rank = 'caution';
      matchTag = `⚠️ Kỵ Thần - Cần Thận Trọng (Hành ${ky1})`;
      color = '#dc2626';
      advice = `Hành của vùng đất thuộc Kỵ Thần (${ky1}), dễ tạo áp lực tâm lý hoặc hao tổn nếu đầu tư dàn trải. Khi sinh sống hoặc mở văn phòng tại đây, hãy chủ động chọn hướng nhà và bàn làm việc thuộc phương vị Dụng Thần (${dung1}) để hóa giải.`;
    } else {
      score = 72;
      rank = 'neutral';
      matchTag = `☯️ Bình Hòa Ổn Định`;
      color = '#64748b';
      advice = `Trường khí bình hòa, không sinh không khắc mạnh. Thành bại chủ yếu phụ thuộc vào nỗ lực thực tế và chiến lược kinh doanh của bạn.`;
    }

    return {
      ...prov,
      score,
      rank,
      matchTag,
      color,
      advice
    };
  }

  function calculateAstroCartography(bazi, tuvi) {
    const phuUc = bazi.schools?.phuUc;
    const dung1 = phuUc ? phuUc.dungSingle : 'Hỏa';
    const hy1 = phuUc ? phuUc.hySingle : 'Thổ';
    const ky1 = phuUc ? phuUc.kySingle : 'Thủy';
    const cuu1 = phuUc ? phuUc.cuuSingle : 'Kim';

    const dirByEl = {
      'Thủy': {
        direction: 'Chính Bắc (Hành Thủy - Quẻ Khảm ☵)',
        shortDir: 'Phương Bắc & Thành Phố Cảng',
        element: 'Thủy',
        elColor: '#0284c7',
        vitality: 'Trí tuệ, linh hoạt, ngoại thương, logistics, du lịch, dòng tiền lưu thông nhanh',
        vnCities: ['Hải Phòng', 'Quảng Ninh', 'Đà Nẵng', 'Nha Trang', 'Bà Rịa - Vũng Tàu', 'Phú Quốc', 'Cần Thơ'],
        worldCountries: ['Bắc Âu (Na Uy, Thụy Điển, Đan Mạch)', 'Vương Quốc Anh', 'Canada', 'Hà Lan', 'Nhật Bản (Đảo Quốc)', 'New Zealand', 'Singapore'],
        studyAbroadAdvice: 'Rất hợp các ngành công nghệ phần mềm, trí tuệ nhân tạo, hải dương học, chuỗi cung ứng toàn cầu.',
        careerAdvice: 'Phát triển mạnh ở các tập đoàn đa quốc gia, xuất nhập khẩu, thương mại điện tử xuyên biên giới.',
        settlementAdvice: 'Nên chọn nơi gần sông, hồ, biển lớn; không gian thoáng mát giúp thư thái đầu óc, kích tài vận.'
      },
      'Hỏa': {
        direction: 'Chính Nam (Hành Hỏa - Quẻ Ly ☲)',
        shortDir: 'Phương Nam & Đô Thị Sôi Động',
        element: 'Hỏa',
        elColor: '#dc2626',
        vitality: 'Danh tiếng vang xa, đổi mới sáng tạo, công nghệ AI, năng lượng bùng nổ, truyền thông & giải trí',
        vnCities: ['TP. Hồ Chí Minh', 'Bình Dương', 'Đồng Nai', 'Bình Thuận', 'Tây Ninh', 'Ninh Thuận'],
        worldCountries: ['Miền Nam Hoa Kỳ (California, Texas, Florida)', 'Singapore', 'Thái Lan (Bangkok)', 'Malaysia', 'Tây Ban Nha', 'Dubai (UAE)', 'Úc (Sydney/Brisbane)'],
        studyAbroadAdvice: 'Đại lợi cho các ngành: Quản trị kinh doanh, Marketing, Điện ảnh & Truyền thông số, Trí tuệ nhân tạo, Năng lượng mới.',
        careerAdvice: 'Môi trường lý tưởng để khởi nghiệp công nghệ, thành lập thương hiệu cá nhân, mở rộng chuỗi bán lẻ.',
        settlementAdvice: 'Hợp các đô thị lớn tràn đầy ánh sáng mặt trời, nhịp sống năng động kích hoạt sự tự tin và bứt phá danh vọng.'
      },
      'Mộc': {
        direction: 'Phương Đông & Đông Nam (Hành Mộc - Quẻ Chấn ☳ & Tốn ☴)',
        shortDir: 'Phương Đông & Vùng Sinh Thái Xanh',
        element: 'Mộc',
        elColor: '#15803d',
        vitality: 'Sinh sôi nảy nở, nhân văn, sức khỏe bền bỉ, giáo dục, sáng tạo nghệ thuật & kiến trúc xanh',
        vnCities: ['Đà Lạt (Lâm Đồng)', 'Đắk Lắk (Buôn Ma Thuột)', 'Gia Lai', 'Huế', 'Quảng Nam', 'Thái Nguyên', 'Phú Thọ'],
        worldCountries: ['Bờ Đông Hoa Kỳ (Boston, New York)', 'New Zealand', 'Thụy Sĩ', 'Canada (Vancouver)', 'Đức', 'Nhật Bản (Kyoto)', 'Hàn Quốc'],
        studyAbroadAdvice: 'Tối ưu cho ngành y học, dược liệu sinh học, giáo dục, tâm lý học, môi trường, thiết kế kiến trúc.',
        careerAdvice: 'Thành tựu rực rỡ trong nông nghiệp công nghệ cao, chuỗi giáo dục đào tạo, xuất bản, nghệ thuật.',
        settlementAdvice: 'An cư nơi nhiều cây cối, gần công viên hoặc đồi núi xanh mát giúp tái tạo năng lượng thể chất diệu kỳ.'
      },
      'Kim': {
        direction: 'Phương Tây & Tây Bắc (Hành Kim - Quẻ Đoài ☱ & Càn ☰)',
        shortDir: 'Phương Tây & Trung Tâm Tài Chính',
        element: 'Kim',
        elColor: '#475569',
        vitality: 'Quyền lực quản trị, tài chính ngân hàng, đầu tư chứng khoán, kỷ luật thép, phần cứng & công nghệ luyện kim',
        vnCities: ['Hà Nội (Trung tâm tài chính - chính trị)', 'Bắc Ninh', 'Hải Dương', 'Vĩnh Phúc (Thủ phủ công nghiệp công nghệ cao)'],
        worldCountries: ['Tây Âu (Anh - London, Pháp - Paris, Đức - Frankfurt, Thụy Sĩ - Zurich)', 'Bờ Tây Hoa Kỳ', 'Hong Kong', 'Singapore (Financial District)'],
        studyAbroadAdvice: 'Rất hợp ngành Tài chính doanh nghiệp, Ngân hàng đầu tư, Luật quốc tế, Khoa học dữ liệu định lượng, Cơ khí chế tạo.',
        careerAdvice: 'Thăng tiến thần tốc tại các định chế tài chính lớn, cơ quan quản lý nhà nước, tập đoàn sản xuất công nghệ cao.',
        settlementAdvice: 'Hợp các khu đô thị quy hoạch hiện đại, chung cư cao cấp kết cấu thép - kính vững chãi, an ninh tuyệt đối.'
      },
      'Thổ': {
        direction: 'Trung Cung & Đông Bắc / Tây Nam (Hành Thổ - Quẻ Khôn ☷ & Cấn ☶)',
        shortDir: 'Vùng Trung Tâm & Đất Đai Màu Mỡ',
        element: 'Thổ',
        elColor: '#b45309',
        vitality: 'Tích lũy tài sản dài hạn, bất động sản sinh lời, sự tín nhiệm vững chãi, kho bãi & nền móng gia tộc',
        vnCities: ['Vùng lõi Thủ đô Hà Nội', 'Đồng bằng Sông Hồng', 'Tây Nguyên (Đất Đỏ Bazan)', 'Bình Phước', 'Nghệ An', 'Thanh Hóa'],
        worldCountries: ['Miền Trung Hoa Kỳ (Chicago, Dallas, Midwest)', 'Trung Quốc Nội Địa', 'Úc Nội Địa', 'Trung Âu (Áo, Ba Lan, Hungary)'],
        studyAbroadAdvice: 'Rất đắc lợi cho các ngành: Quản lý Bất động sản, Xây dựng hạ tầng, Địa chất, Khai khoáng, Nông lâm nghiệp.',
        careerAdvice: 'Đầu tư đất đai, nhà xưởng cho thuê, phát triển dự án nghỉ dưỡng hoặc xây dựng thương hiệu gia đình bền vững.',
        settlementAdvice: 'Nhà đất mặt đất, không gian ấm cúng, nội thất gốm sứ và đá tự nhiên giúp tụ khí sinh tài cực mạnh.'
      }
    };

    const primeGeo = dirByEl[dung1] || dirByEl['Hỏa'];
    const supportGeo = dirByEl[hy1] || dirByEl['Thổ'];
    const cautionGeo = dirByEl[ky1] || dirByEl['Thủy'];

    // Chấm điểm và phân loại toàn bộ 63 tỉnh thành Việt Nam
    const scoredProvinces = VIETNAM_PROVINCES_63.map(p => evaluateProvinceForPerson(p, dung1, hy1, ky1, cuu1));
    scoredProvinces.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'vi'));

    // Top tỉnh thành đắc địa nhất
    const topProvinces = scoredProvinces.slice(0, 8);

    // Phân loại theo vùng miền
    const provincesByRegion = {
      all: scoredProvinces,
      bac: scoredProvinces.filter(p => p.region === 'bac'),
      trung: scoredProvinces.filter(p => p.region === 'trung'),
      taynguyen: scoredProvinces.filter(p => p.region === 'taynguyen'),
      dongnambo: scoredProvinces.filter(p => p.region === 'dongnambo'),
      taynambo: scoredProvinces.filter(p => p.region === 'taynambo'),
      goodonly: scoredProvinces.filter(p => p.rank === 'prime' || p.rank === 'support')
    };

    const regionCounts = {
      all: scoredProvinces.length,
      bac: provincesByRegion.bac.length,
      trung: provincesByRegion.trung.length,
      taynguyen: provincesByRegion.taynguyen.length,
      dongnambo: provincesByRegion.dongnambo.length,
      taynambo: provincesByRegion.taynambo.length,
      goodonly: provincesByRegion.goodonly.length
    };

    const goals = [
      {
        id: 'study',
        title: '🎓 Đi Du Học & Tu Nghiệp Chuyên Sâu',
        badge: 'Đắc Trí Tuệ',
        citiesVN: topProvinces.slice(0, 4).map(p => p.name).join(', '),
        countriesWorld: primeGeo.worldCountries.slice(0, 4).join(', '),
        advice: primeGeo.studyAbroadAdvice
      },
      {
        id: 'career',
        title: '💼 Khởi Nghiệp & Mở Rộng Kinh Doanh',
        badge: 'Đắc Tài Lộc',
        citiesVN: topProvinces.slice(0, 5).map(p => p.name).join(', '),
        countriesWorld: [primeGeo.worldCountries[0], supportGeo.worldCountries[0], primeGeo.worldCountries[1]].join(', '),
        advice: primeGeo.careerAdvice
      },
      {
        id: 'settlement',
        title: '🏡 Định Cư Lâu Dài & Mua Nhà An Cư',
        badge: 'Đắc Bình An',
        citiesVN: topProvinces.slice(0, 4).map(p => p.name).join(', '),
        countriesWorld: primeGeo.worldCountries.slice(0, 3).join(', '),
        advice: primeGeo.settlementAdvice
      },
      {
        id: 'realestate',
        title: '📈 Đầu Tư Bất Động Sản Vượng Khí',
        badge: 'Đắc Sinh Lời',
        citiesVN: topProvinces.filter(p => p.element === 'Thổ' || p.subElement === 'Thổ' || p.element === dung1).slice(0, 5).map(p => p.name).join(', '),
        countriesWorld: [primeGeo.worldCountries[0], supportGeo.worldCountries[0]].join(', '),
        advice: `Tập trung gom tài sản ở các trục phát triển hướng ${primeGeo.shortDir} và ${supportGeo.shortDir}. Khí trường khu vực này tương sinh đắc lực cho tài chính bản mệnh.`
      }
    ];

    return {
      dung1,
      hy1,
      ky1,
      cuu1,
      primeGeo,
      supportGeo,
      cautionGeo,
      goals,
      scoredProvinces,
      topProvinces,
      provincesByRegion,
      regionCounts
    };
  }

  // ==========================================================================
  // MODULE 13: SO ĐÔI HÔN NHÂN CHUYÊN SÂU 360° (DEEP SYNASTRY MARRIAGE RADAR)
  // ==========================================================================
  function calculateMarriageRadar(chartA_bazi, chartA_tuvi, chartB_bazi, chartB_tuvi) {
    const dungA = chartA_bazi.schools?.phuUc?.dungSingle || 'Hỏa';
    const hyA = chartA_bazi.schools?.phuUc?.hySingle || 'Thổ';
    const dungB = chartB_bazi.schools?.phuUc?.dungSingle || 'Kim';
    const hyB = chartB_bazi.schools?.phuUc?.hySingle || 'Thủy';

    const saA = chartA_bazi.strengthAnalysis;
    const saB = chartB_bazi.strengthAnalysis;

    const dayCanA = chartA_bazi.pillars.day.can;
    const dayCanB = chartB_bazi.pillars.day.can;
    const canHopPairs = [['Giáp', 'Kỷ'], ['Ất', 'Canh'], ['Bính', 'Tân'], ['Đinh', 'Nhâm'], ['Mậu', 'Quý']];
    const isCanHop = canHopPairs.some(p => (p[0] === dayCanA && p[1] === dayCanB) || (p[1] === dayCanA && p[0] === dayCanB));
    let scorePersonality = isCanHop ? 92 : 72;
    if (chartA_bazi.pillars.day.canElement === chartB_bazi.pillars.day.canElement) scorePersonality += 6;

    const dayChiA = chartA_bazi.pillars.day.chi;
    const dayChiB = chartB_bazi.pillars.day.chi;
    const lucHopPairs = [['Tý', 'Sửu'], ['Dần', 'Hợi'], ['Mão', 'Tuất'], ['Thìn', 'Dậu'], ['Tỵ', 'Thân'], ['Ngọ', 'Mùi']];
    const tamHopGroups = [['Thân', 'Tý', 'Thìn'], ['Hợi', 'Mão', 'Mùi'], ['Dần', 'Ngọ', 'Tuất'], ['Tỵ', 'Dậu', 'Sửu']];
    const isLucHop = lucHopPairs.some(p => (p[0] === dayChiA && p[1] === dayChiB) || (p[1] === dayChiA && p[0] === dayChiB));
    const isTamHop = tamHopGroups.some(g => g.includes(dayChiA) && g.includes(dayChiB) && dayChiA !== dayChiB);
    let scoreAttraction = isLucHop ? 95 : (isTamHop ? 88 : 74);

    const bHelpsA = saB.percentages[dungA] >= 20 || saB.percentages[hyA] >= 20;
    const aHelpsB = saA.percentages[dungB] >= 20 || saA.percentages[hyB] >= 20;
    let scoreWealth = (bHelpsA && aHelpsB) ? 94 : ((bHelpsA || aHelpsB) ? 82 : 68);

    const hourChiA = chartA_bazi.pillars.hour.chi;
    const hourChiB = chartB_bazi.pillars.hour.chi;
    let scoreOffspring = (hourChiA === hourChiB || lucHopPairs.some(p => (p[0] === hourChiA && p[1] === hourChiB) || (p[1] === hourChiA && p[0] === hourChiB))) ? 90 : 78;

    const yearChiA = chartA_bazi.pillars.year.chi;
    const yearChiB = chartB_bazi.pillars.year.chi;
    const lucXungPairs = [['Tý', 'Ngọ'], ['Sửu', 'Mùi'], ['Dần', 'Thân'], ['Mão', 'Dậu'], ['Thìn', 'Tuất'], ['Tỵ', 'Hợi']];
    const isYearXung = lucXungPairs.some(p => (p[0] === yearChiA && p[1] === yearChiB) || (p[1] === yearChiA && p[0] === yearChiB));
    let scoreFamily = isYearXung ? 62 : 86;

    let scoreLongevity = Math.round((scorePersonality + scoreAttraction + scoreWealth + scoreOffspring + scoreFamily) / 5);
    if (bHelpsA || aHelpsB) scoreLongevity = Math.min(98, scoreLongevity + 5);

    const axes = [
      { key: 'personality', label: 'Tâm Đầu Ý Hợp', score: Math.min(98, scorePersonality), max: 100, desc: isCanHop ? 'Nhật Can Ngũ Hợp — Tự nhiên thấu hiểu, tâm linh tương thông.' : 'Tương hòa, tôn trọng cá tính và quan điểm sống của nhau.' },
      { key: 'attraction', label: 'Cảm Xúc & Sức Hút', score: Math.min(98, scoreAttraction), max: 100, desc: isLucHop ? 'Nhật Chi Lục Hợp — Sức hút cảm xúc nồng nàn và bền vững.' : (isTamHop ? 'Nhật Chi Tam Hợp — Cùng chung lý tưởng sống, gắn bó thắm thiết.' : 'Hấp dẫn vừa phải, cần thường xuyên hâm nóng tình cảm.') },
      { key: 'wealth', label: 'Tài Chính & Quản Khố', score: Math.min(98, scoreWealth), max: 100, desc: (bHelpsA && aHelpsB) ? 'Tương hỗ Ngũ Hành song phương — Ở cạnh nhau tự vượng tài sinh lộc.' : 'Tài chính ổn định, cần thống nhất rõ quỹ tiết kiệm chung.' },
      { key: 'offspring', label: 'Con Cái & Hậu Vận', score: Math.min(98, scoreOffspring), max: 100, desc: 'Trụ Giờ đắc sinh trợ — Con cái hiếu thuận, thông minh, hậu vận an nhàn.' },
      { key: 'family', label: 'Gia Đạo & Nội Ngoại', score: Math.min(98, scoreFamily), max: 100, desc: isYearXung ? 'Niên Chi tương xung nhẹ — Nên tôn trọng sự khác biệt nếp sống hai bên nội ngoại.' : 'Gia đạo hai bên hòa thuận, được cha mẹ đôi bên ủng hộ.' },
      { key: 'longevity', label: 'Độ Bền Duyên Nợ', score: Math.min(98, scoreLongevity), max: 100, desc: 'Duyên nợ sâu sắc, có khả năng đồng cam cộng khổ vượt qua mọi thử thách.' }
    ];

    const overallScore = Math.round(axes.reduce((sum, a) => sum + a.score, 0) / axes.length);

    const cx = 180, cy = 180, maxR = 120;
    const radarPoints = axes.map((a, i) => {
      const angle = (i * 60 - 90) * (Math.PI / 180);
      const r = (a.score / 100) * maxR;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');

    const mutualNourishment = {
      bHelpsA,
      aHelpsB,
      descA: bHelpsA
        ? `✨ **${chartB_bazi.input.name} là Quý Nhân của bạn:** Bản mệnh của họ mang nhiều hành tương sinh hoặc trùng với 1 Dụng Thần (**${dungA}**) / 1 Hỷ Thần (**${hyA}**) của bạn, giúp bạn hanh thông tài vận và an tâm lập nghiệp.`
        : `Bản mệnh hai bên đồng điệu, nên dùng vật phẩm phong thủy hành **${dungA}** để cùng kích tài vận.`,
      descB: aHelpsB
        ? `🎯 **Bạn cũng là Trợ Lực lớn của ${chartB_bazi.input.name}:** Khí trường của bạn nuôi dưỡng Dụng Thần (**${dungB}**) / Hỷ Thần (**${hyB}**) của đối phương.`
        : `Bạn mang lại sự ổn định và bình an cho đối phương.`
    };

    const turbulentYears = [2026, 2030, 2032].map(y => ({
      year: y,
      note: `Năm ${y}: Chú ý hòa khí khi có biến động đầu tư hoặc thay đổi công việc.`,
      remedy: `Kê giường ngủ quay về hướng **${dungA}** hoặc **${dungB}**, đặt đôi hồ lô phong thủy đầu giường để hóa giải.`
    }));

    return {
      axes,
      overallScore,
      rating: overallScore >= 85 ? '🌟 THIÊN ĐỊNH LƯƠNG DUYÊN • ĐẠI CÁT' : (overallScore >= 75 ? '✨ TƯƠNG HỢP TỐT ĐẸP • HẠNH PHÚC' : '⚖️ DUYÊN NỢ BÌNH HÒA • CẦN THẤU HIỂU'),
      radarPoints,
      mutualNourishment,
      turbulentYears
    };
  }

  // ==========================================================================
  // MODULE 14: TRỢ LÝ AI VẤN ĐÁP MỆNH LÝ THÔNG MINH (IN-APP AI METAPHYSICS ADVISOR)
  // ==========================================================================
  async function generateAIMetaphysicsAnswer(bazi, tuvi, question, apiKey = '') {
    const q = (question || '').trim().toLowerCase();
    const name = bazi.input?.name || 'Bạn';
    const dayCan = bazi.pillars?.day?.can;
    const dayChi = bazi.pillars?.day?.chi;
    const phuUc = bazi.schools?.phuUc;
    const dung1 = phuUc ? phuUc.dungSingle : 'Hỏa';
    const hy1 = phuUc ? phuUc.hySingle : 'Thổ';
    const ky1 = phuUc ? phuUc.kySingle : 'Thủy';
    const cuu1 = phuUc ? phuUc.cuuSingle : 'Kim';
    const state = bazi.strengthAnalysis?.state || 'Bình Hòa';

    if (apiKey && apiKey.startsWith('AIza')) {
      try {
        const sysContext = `Bạn là Trợ lý Cố Vấn Mệnh Lý Huyền Không cao cấp, chuyên sâu Bát Tự & Tử Vi Đẩu Số. Đương số tên: ${name}, Nhật Chủ: ${dayCan} ${dayChi} (${state}), 1 Dụng Thần duy nhất: ${dung1}, 1 Hỷ Thần: ${hy1}, Kỵ Thần: ${ky1}, Cừu Thần: ${cuu1}. Hãy trả lời câu hỏi của đương số một cách uyên bác, ân cần, mạch lạc, chia rõ 3 phần: 1. Khí vận Tiên Thiên & Năm 2026 Bính Ngọ; 2. Luận giải trực diện câu hỏi; 3. Lời khuyên hành động cụ thể theo Dụng Thần.`;
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${sysContext}\n\nCâu hỏi: ${question}` }] }]
          })
        });
        const json = await res.json();
        if (json.candidates?.[0]?.content?.parts?.[0]?.text) {
          return json.candidates[0].content.parts[0].text;
        }
      } catch (e) {
        console.warn('Gemini API call failed, falling back to local expert engine:', e);
      }
    }

    let topic = 'general';
    if (q.includes('tài') || q.includes('tiền') || q.includes('đầu tư') || q.includes('chứng khoán') || q.includes('vàng') || q.includes('làm giàu')) {
      topic = 'wealth';
    } else if (q.includes('việc') || q.includes('nghề') || q.includes('thăng tiến') || q.includes('công danh') || q.includes('sự nghiệp') || q.includes('nhảy việc') || q.includes('đổi việc') || q.includes('2026')) {
      topic = 'career';
    } else if (q.includes('tình') || q.includes('yêu') || q.includes('cưới') || q.includes('hôn nhân') || q.includes('vợ') || q.includes('chồng') || q.includes('ly hôn') || q.includes('đào hoa')) {
      topic = 'love';
    } else if (q.includes('nhà') || q.includes('đất') || q.includes('bất động sản') || q.includes('mua xe') || q.includes('phong thủy')) {
      topic = 'property';
    } else if (q.includes('sức khỏe') || q.includes('bệnh') || q.includes('mệt') || q.includes('ngủ') || q.includes('dưỡng sinh') || q.includes('dạ dày') || q.includes('gan')) {
      topic = 'health';
    }

    const responses = {
      wealth: `Chào **${name}**, đối chiếu bản mệnh Nhật Chủ **${dayCan} ${dayChi}** (${state}) cùng **1 Dụng Thần (${dung1}) & 1 Hỷ Thần (${hy1})**, tôi đưa ra lời khuyên tài chính cho bạn như sau:

1. **Khí Vận Tài Lộc Tiên Thiên & Lưu Niên 2026:**
   • Bạn mang cấu trúc **${state}**, nguồn lực tạo ra tiền bạc phụ thuộc cốt lõi vào việc kích hoạt hành **${dung1}** (hành bổ khuyết cân bằng chân mệnh).
   • Năm **2026 Bính Ngọ** mang hỏa khí cực vượng (${dung1 === 'Hỏa' || hy1 === 'Hỏa' ? 'đắc đúng Dụng/Hỷ Thần, tạo cơ hội bứt phá doanh thu rất lớn' : 'cần chú ý kiểm soát dòng tiền, tránh đầu tư theo cảm xúc'}).

2. **Chiến Lược Đầu Tư & Quản Trị Vốn:**
   • **Kênh đầu tư vượng nhất:** Tập trung vào các lĩnh vực mang hành **${dung1}** và **${hy1}**. Tuyệt đối thận trọng với ngành mang hành Kỵ Thần **${ky1}**.
   • **Quản trị rủi ro:** Phân bổ tỷ lệ 60% vốn an toàn (bất động sản/tích lũy dài hạn) và 40% cho hoạt động kinh doanh trực tiếp.

3. **Hành Động Khởi Tài Tức Thời:**
   • Đổi mật khẩu ngân hàng, sim số có đuôi mang số may mắn của hành **${dung1}**.
   • Đặt bàn làm việc quay về hướng chính của hành **${dung1}** để đón vượng khí.`,

      career: `Chào **${name}**, về lộ trình công danh, nghề nghiệp và thời vận năm **2026 Bính Ngọ**, tôi nhận định như sau:

1. **Tố Chất Lãnh Đạo & Sở Trường Nghề Nghiệp:**
   • Nhật Chủ **${dayCan} ${dayChi}** sở hữu sự kiên định và tư duy chiến lược riêng biệt. Khi đắc hành **${dung1}**, bạn có sức sáng tạo và khả năng thuyết phục đối tác vượt trội.
   • Bạn rất hợp với các vai trò mang tính hoạch định, dẫn dắt hoặc chuyên gia có chiều sâu trong ngành **${dung1}**.

2. **Cơ Hội Chuyển Việc / Thăng Tiến Trong Năm 2026:**
   • Năm Bính Ngọ là năm có tính chất "bùng nổ và chuyển dịch". Nếu bạn đang có ý định đổi việc hoặc mở rộng quy mô, thời điểm thuận lợi nhất là vào các tháng đắc Dụng Thần (Mùa xuân/hạ tùy hành).
   • Khi đàm phán hợp đồng hoặc nhận chức, nên xuất hành theo hướng Kỳ Môn đại cát để nắm chắc phần thắng.

3. **Bí Quyết Vượt Trội Nơi Công Sở:**
   • Sử dụng trang phục hoặc phụ kiện mang màu sắc hành **${dung1}** trong các buổi họp then chốt.
   • Giữ tâm thế bình tĩnh, biến áp lực thành bàn đạp để khẳng định vị thế cá nhân.`,

      love: `Chào **${name}**, về phương diện tình cảm, duyên nợ và gia đạo của bạn:

1. **Đặc Tính Cung Phu Thê & Sức Hút Bản Mệnh:**
   • Cung Hôn Nhân đóng tại Chi Ngày **${dayChi}**. Bạn là người coi trọng sự thấu hiểu nội tâm và sự đồng hành dài lâu.
   • Mẫu hình người phối ngẫu lý tưởng nhất là người có bản mệnh nhiều hành **${dung1}** hoặc **${hy1}** — ở bên họ, bạn tự nhiên cảm thấy tâm hồn an yên và mọi việc hanh thông.

2. **Dự Báo Tình Duyên & Gia Đạo Giai Đoạn Này:**
   • Cần chú ý cách giao tiếp trong các giai đoạn công việc bận rộn; tránh để áp lực công việc ngoài xã hội ảnh hưởng đến không khí ấm cúng trong gia đình.
   • Nếu đang tìm kiếm một nửa, hãy mở rộng quan hệ ở các không gian, sự kiện hoặc phương hướng thuộc hành **${dung1}**.

3. **Phong Thủy Phòng Ngủ Nuôi Dưỡng Hòa Khí:**
   • Kê đầu giường ngủ quay về hướng sinh trợ cho Dụng Thần **${dung1}**.
   • Giữ phòng ngủ luôn thoáng đãng, thơm dịu, tránh đặt gương đối diện giường nằm.`,

      property: `Chào **${name}**, về việc mua bán nhà đất, bất động sản và phong thủy không gian sống:

1. **Khả Năng Tụ Tài Vào Đất Cát:**
   • Điền Trạch và tài sản cố định của bạn chịu sự chi phối mạnh từ hành **${dung1}** và **${hy1}**.
   • Bạn rất có duyên với các bất động sản ở những khu vực đang phát triển năng động, có kết nối hạ tầng giao thông đồng bộ.

2. **Thời Điểm & Hướng Nhà Đắc Lợi Nhất:**
   • Nên chọn nhà / đất có hướng chính hợp với Quái Mệnh Bát Trạch và tương sinh với **1 Dụng Thần (${dung1})**.
   • Tránh mua vào những tháng có Thiên Khắc Địa Xung với Trụ Ngày của bạn. Hãy dùng tính năng *Thông Thư Trạch Nhật* để chọn ngày ký cọc và nhập trạch.

3. **Bài Trí Nhà Ở Vượng Khí:**
   • Cửa chính và phòng khách nên bài trí biểu tượng phong thủy đại diện cho hành **${dung1}** để nghênh đón cát khí luân chuyển khắp nhà.`,

      health: `Chào **${name}**, theo phép Dưỡng Sinh Đông Y kết hợp Tứ Trụ Bát Tự:

1. **Chẩn Đoán Tạng Phủ Cần Lưu Tâm:**
   • Dựa trên ngũ hành khuyết thiếu, tạng phủ ứng với hành **${ky1}** hoặc **${dung1}** cần được chăm sóc thường xuyên.
   • Cần chú ý cân bằng giữa làm việc và nghỉ ngơi, tránh thức khuya làm tổn hao chân khí.

2. **Chế Độ Dinh Dưỡng Nuôi Dưỡng Bản Thân:**
   • Bổ sung các loại thực phẩm, trà thảo mộc có màu sắc và tính vị đại diện cho hành **${dung1}** (Ví dụ: Hành Hỏa ưu tiên đồ bổ tâm huyết, Mộc ưu tiên rau xanh bổ can mật, Thủy ưu tiên nước khoáng bổ thận...).
   • Uống đủ nước ấm vào khung giờ kinh mạch hoạt động mạnh nhất trong ngày.

3. **Thói Quen Vận Động Dưỡng Mệnh:**
   • Dành 20–30 phút mỗi ngày đi bộ tĩnh tâm hoặc thiền định dưới ánh nắng sớm để tiếp nạp năng lượng đất trời.`,

      general: `Chào **${name}**, xét toàn diện bản mệnh Nhật Chủ **${dayCan} ${dayChi}** (${state}) của bạn:

1. **Chìa Khóa Vận Mệnh Cốt Lõi:**
   • Cả cuộc đời bạn, chìa khóa để chuyển bại thành thắng, xoay chuyển cờ tàn chính là **1 Dụng Thần (${dung1})** và **1 Hỷ Thần (${hy1})**. Khi bạn suy nghĩ, làm việc, ăn mặc hoặc chọn đối tác mang hai hành này, mọi trở ngại đều dần được hóa giải.

2. **Thời Vận Năm 2026 Bính Ngọ:**
   • Năm nay là năm có tốc độ biến chuyển rất nhanh. Hãy kiên trì với mục tiêu dài hạn, không nóng vội chạy theo đám đông, lấy sự chuyên chính làm gốc rễ.

3. **Lời Khuyên Thâm Thúy:**
   • *"Tướng tùy tâm sinh, mệnh do kỷ tạo"*. Mệnh lý cho ta biết bản đồ thời tiết cuộc đời, còn đi nhanh hay chậm, thành tựu lớn hay nhỏ là nhờ vào trí tuệ, nghị lực và tâm đức của chính bạn mỗi ngày.`
    };

    return responses[topic] || responses.general;
  }

  // ==========================================================================
  // MODULE 15: THẨM ĐỊNH NHÂN TƯỚNG HỌC TƯƠNG HỢP MỆNH LÝ (FACE & PHYSIOGNOMY)
  // ==========================================================================
  function analyzePhysiognomySynergy(bazi, faceShape = 'oval') {
    const phuUc = bazi.schools?.phuUc;
    const dung1 = phuUc ? phuUc.dungSingle : 'Hỏa';
    const hy1 = phuUc ? phuUc.hySingle : 'Thổ';

    const FACE_TYPES = {
      oval: {
        name: 'Mặt Trái Xoan (Hành Mộc)',
        el: 'Mộc',
        desc: 'Đường nét thanh tú, cằm thon gọn, vầng trán tròn đầy. Đại diện cho lòng nhân từ, trực giác nghệ thuật, tư duy giáo dục.',
        goodFor: ['Mộc', 'Hỏa'],
        styleAdvice: 'Hợp kiểu tóc mềm mại uốn nhẹ, trang phục lịch thiệp, tôn lên khí chất trí thức nhã nhặn.'
      },
      square: {
        name: 'Mặt Chữ Điền (Hành Thổ)',
        el: 'Thổ',
        desc: 'Xương hàm vuông vức vững chãi, vầng trán rộng, ngũ quan ngay ngắn. Đại diện cho sự kiên định, đáng tin cậy, tài lãnh đạo và giữ của.',
        goodFor: ['Thổ', 'Kim'],
        styleAdvice: 'Nên giữ nét mặt tươi vui cởi mở, kiểu tóc gọn gàng để lộ vầng trán sáng sủa, tạo cảm giác uy quyền.'
      },
      round: {
        name: 'Mặt Tròn Đầy Đặn (Hành Thủy)',
        el: 'Thủy',
        desc: 'Khuôn mặt tròn trịa, má bầu bĩnh phúc hậu, nụ cười tươi tắn. Đại diện cho sự linh hoạt, khéo léo ngoại giao, tài lộc dồi dào.',
        goodFor: ['Thủy', 'Mộc'],
        styleAdvice: 'Hợp trang phục phóng khoáng, điểm xuyết phụ kiện ánh kim hoặc gam màu trầm ấm để định hình thần thái.'
      },
      triangle: {
        name: 'Mặt Tam Giác / Cằm V-Line (Hành Hỏa)',
        el: 'Hỏa',
        desc: 'Trán rộng, cằm nhọn góc cạnh, đôi mắt sáng lấp lánh. Đại diện cho sự thông minh sắc sảo, đổi mới sáng tạo, năng lượng nhiệt huyết.',
        goodFor: ['Hỏa', 'Thổ'],
        styleAdvice: 'Nên cười nhiều hơn để làm mềm các góc cạnh, tránh để tóc quá ngắn làm lộ nét khắc khổ, ưu tiên tông màu tươi sáng.'
      },
      oblong: {
        name: 'Mặt Vuông Dài Thanh Tú (Hành Kim)',
        el: 'Kim',
        desc: 'Xương hàm gọn gàng, sống mũi cao thẳng, khí chất cương trực dứt khoát. Đại diện cho kỷ luật thép, nguyên tắc, óc phân tích tài chính.',
        goodFor: ['Kim', 'Thủy'],
        styleAdvice: 'Hợp trang phục veston chỉn chu, gọng kính kim loại thanh mảnh, toát lên phong thái chuyên gia tài chính cấp cao.'
      }
    };

    const curFace = FACE_TYPES[faceShape] || FACE_TYPES.oval;

    let synergyScore = 78;
    let synergyDesc = '';
    if (curFace.el === dung1) {
      synergyScore = 95;
      synergyDesc = `🌟 **Tướng Mặt Đồng Hành Dụng Thần (${dung1}):** Diện mạo của bạn toát ra đúng khí chất Dụng Thần tiên thiên, giúp bạn rất dễ gây thiện cảm và thu hút quý nhân trợ lực tự nhiên!`;
    } else if ((curFace.el === 'Mộc' && dung1 === 'Hỏa') || (curFace.el === 'Hỏa' && dung1 === 'Thổ') || (curFace.el === 'Thổ' && dung1 === 'Kim') || (curFace.el === 'Kim' && dung1 === 'Thủy') || (curFace.el === 'Thủy' && dung1 === 'Mộc')) {
      synergyScore = 92;
      synergyDesc = `✨ **Tướng Mặt Tương Sinh Dụng Thần:** Hành của khuôn mặt (**${curFace.el}**) sinh xuất nuôi dưỡng mạnh mẽ cho Dụng Thần (**${dung1}**), biểu hiện người có hậu phúc dồi dào.`;
    } else {
      synergyScore = 75;
      synergyDesc = `⚖️ **Cần Điều Chỉnh Thần Sắc Bổ Trợ:** Khuôn mặt hiện tại mang hành **${curFace.el}**, bạn nên áp dụng phong thái, nụ cười và kiểu tóc phù hợp để tiếp dẫn thêm cát khí của hành **1 Dụng Thần (${dung1})**.`;
    }

    const zones = [
      { name: 'Ấn Đường (Giữa 2 Đầu Lông Mày)', palace: 'Cung Mệnh', meaning: 'Khoảng cách giữa hai đầu lông mày nên rộng bằng 2 ngón tay, sáng sủa, không có nếp nhăn dọc chém ngang. Ấn đường sáng báo hiệu vận trình hanh thông, đầu óc sáng suốt.' },
      { name: 'Chu Chuẩn & Chuẩn Đầu (Chóp Mũi)', palace: 'Cung Tài Bạch', meaning: 'Chóp mũi tròn đầy đặn, hai cánh mũi dày dặn kín đáo là kho tiền vững chãi. Tránh để mụn đầu đen hoặc trầy xước ở chóp mũi vì dễ báo hiệu hao tài.' },
      { name: 'Đôi Mắt & Ánh Nhìn', palace: 'Cung Điền Trạch & Tâm Thần', meaning: 'Mắt có thần khí, lòng đen trắng phân minh, ánh nhìn ấm áp kiên định. Đôi mắt đại diện cho trí tuệ sáng tỏ và điền trạch vững bền.' },
      { name: 'Khóe Miệng & Nụ Cười', palace: 'Cung Xuất Nạp', meaning: 'Khóe miệng hướng lên như vầng trăng khuyết, môi hồng hào nhuận sắc. Lời nói hòa nhã, nụ cười tự nhiên giúp kết duyên lành và mở rộng tài lộc.' },
      { name: 'Đôi Tai (Vành Tai & Thùy Châu)', palace: 'Cung Thọ Khang & Tiên Thiên', meaning: 'Dái tai dày mọng chúc về phía miệng, vành tai cứng cáp trắng hơn da mặt. Báo hiệu sức khỏe dồi dào, có quý nhân che chở trọn đời.' }
    ];

    return {
      faceShape,
      curFace,
      synergyScore,
      synergyDesc,
      zones,
      FACE_TYPES
    };
  }

  // ==========================================================================
  // ==========================================================================
  // MODULE 16: ÁP MẶT BẰNG PHONG THỦY CĂN HỘ & NHÀ Ở (FLOORPLAN FENG SHUI)
  // LUẬN GIẢI CHUYÊN SÂU THEO TỪNG HƯỚNG CỬA CHÍNH (8 HƯỚNG BÁT TRẠCH & CỬU TINH)
  // ==========================================================================
  function calculateFloorplanFengShui(bazi, houseDirection = 'Nam', tuvi = null) {
    const phuUc = bazi.schools?.phuUc;
    const dung1 = phuUc ? phuUc.dungSingle : 'Hỏa';
    const hy1 = phuUc ? phuUc.hySingle : 'Thổ';
    const ky1 = phuUc ? phuUc.kySingle : 'Thủy';
    const cuu1 = phuUc ? phuUc.cuuSingle : 'Kim';

    const birthYear = (tuvi && tuvi.lunar && tuvi.lunar.year) || (bazi.lunar && bazi.lunar.year) || (bazi.input && bazi.input.year) || 1990;
    const isMale = (bazi.input && bazi.input.gender === 'male');

    // Tính Kua Number chuẩn Bát Trạch
    let sumDigits = birthYear % 100;
    while (sumDigits >= 10) {
      sumDigits = Math.floor(sumDigits / 10) + (sumDigits % 10);
    }
    let kua;
    if (birthYear < 2000) {
      kua = isMale ? (10 - sumDigits) : (sumDigits + 5);
    } else {
      kua = isMale ? (9 - sumDigits) : (sumDigits + 6);
    }
    while (kua >= 10) kua = Math.floor(kua / 10) + (kua % 10);
    if (kua === 0) kua = 9;
    if (kua === 5) kua = isMale ? 2 : 8; // Nam Khôn (2), Nữ Cấn (8)

    const kuaInfo = BAT_TRACH_DATA[kua] || BAT_TRACH_DATA[1];
    const menhGroup = kuaInfo.group;
    const kuaName = kuaInfo.kuaName;

    // 8 Hướng Bát Quái và thuộc tính La Bàn
    const DIRECTION_METADATA = {
      'Nam': {
        name: 'Chính Nam',
        short: 'Nam',
        trigram: 'Ly ☲',
        element: 'Hỏa',
        degrees: '157.5° – 202.5°',
        nature: 'Dương Hỏa bốc lên, đại diện cho danh tiếng, ánh sáng rực rỡ, nhiệt huyết và trí tuệ khai sáng.',
        oppositeDir: 'Chính Bắc (Khảm ☵)',
        oppositeShort: 'Bắc',
        tọaHuong: 'Tọa Khảm Hướng Ly (Tọa Bắc Hướng Nam)',
        tọaHuongDesc: 'Thế nhà đế vương truyền thống: Lưng tựa phương Bắc thâm trầm tĩnh tại, mặt tiền đón nhận ánh nắng ấm áp phương Nam, đông ấm hè mát, tụ khí sinh tài bền vững.',
        icon: '☀️',
        color: '#dc2626'
      },
      'Bắc': {
        name: 'Chính Bắc',
        short: 'Bắc',
        trigram: 'Khảm ☵',
        element: 'Thủy',
        degrees: '337.5° – 22.5°',
        nature: 'Dương Thủy uốn lượn, đại diện cho trí tuệ sâu sắc, ngoại giao linh hoạt, luân chuyển dòng tiền và cơ hội mở rộng phương xa.',
        oppositeDir: 'Chính Nam (Ly ☲)',
        oppositeShort: 'Nam',
        tọaHuong: 'Tọa Ly Hướng Khảm (Tọa Nam Hướng Bắc)',
        tọaHuongDesc: 'Thế nhà Tọa Hỏa Hướng Thủy: Lấy nhiệt huyết phương Nam làm điểm tựa vững chãi, cửa mở đón nguồn thủy khí trí tuệ phương Bắc, rất lợi cho tư duy chiến lược và ngoại thương.',
        icon: '🌊',
        color: '#0284c7'
      },
      'Đông': {
        name: 'Chính Đông',
        short: 'Đông',
        trigram: 'Chấn ☳',
        element: 'Mộc',
        degrees: '67.5° – 112.5°',
        nature: 'Dương Mộc sinh sôi, đại diện cho sấm sét khởi phát, sinh cơ nảy nở, chí tiến thủ mạnh mẽ và năng lượng khởi nghiệp bứt phá.',
        oppositeDir: 'Chính Tây (Đoài ☱)',
        oppositeShort: 'Tây',
        tọaHuong: 'Tọa Đoài Hướng Chấn (Tọa Tây Hướng Đông)',
        tọaHuongDesc: 'Thế nhà đón trọn ánh bình minh buổi sớm: Hấp thu sinh khí thanh tân của tạo hóa, kích hoạt tinh thần hăng say làm việc, chí lập thân của con cháu và thế hệ trẻ.',
        icon: '🌱',
        color: '#15803d'
      },
      'Tây': {
        name: 'Chính Tây',
        short: 'Tây',
        trigram: 'Đoài ☱',
        element: 'Kim',
        degrees: '247.5° – 292.5°',
        nature: 'Âm Kim tinh tế, đại diện cho đầm hồ, niềm vui hỷ lạc, tài hùng biện, nghệ thuật và sự thu hoạch thành quả tròn đầy.',
        oppositeDir: 'Chính Đông (Chấn ☳)',
        oppositeShort: 'Đông',
        tọaHuong: 'Tọa Chấn Hướng Đoài (Tọa Đông Hướng Tây)',
        tọaHuongDesc: 'Thế nhà Tọa Mộc Hướng Kim: Đón nhận ánh ráng chiều hoàng hôn tĩnh lặng, chủ về thu hoạch tài lộc sau chu kỳ cống hiến, nghỉ ngơi tĩnh dưỡng và an hưởng phúc thọ.',
        icon: '🪙',
        color: '#475569'
      },
      'Đông Nam': {
        name: 'Đông Nam',
        short: 'Đông Nam',
        trigram: 'Tốn ☴',
        element: 'Mộc',
        degrees: '112.5° – 157.5°',
        nature: 'Âm Mộc nhu thuận như gió lành, đại diện cho tài vận dồi dào, văn chương thi phú, quan hệ đối tác êm đẹp và danh thơm lưu truyền.',
        oppositeDir: 'Tây Bắc (Càn ☰)',
        oppositeShort: 'Tây Bắc',
        tọaHuong: 'Tọa Càn Hướng Tốn (Tọa Tây Bắc Hướng Đông Nam)',
        tọaHuongDesc: 'Thế nhà Càn sơn Tốn hướng: Tựa lưng vào núi trời uy nghi vững như thạch bàn, cửa mở đón gió lành Đông Nam (gió nồm mát dịu), đem lại tài lộc dồi dào và gia đạo êm ấm bậc nhất.',
        icon: '🍃',
        color: '#10b981'
      },
      'Đông Bắc': {
        name: 'Đông Bắc',
        short: 'Đông Bắc',
        trigram: 'Cấn ☶',
        element: 'Thổ',
        degrees: '22.5° – 67.5°',
        nature: 'Dương Thổ ngưng tụ như núi cao, đại diện cho sự tĩnh lặng, tích lũy điền sản, con cái nối nghiệp và sự kiên định bền vững.',
        oppositeDir: 'Tây Nam (Khôn ☷)',
        oppositeShort: 'Tây Nam',
        tọaHuong: 'Tọa Khôn Hướng Cấn (Tọa Tây Nam Hướng Đông Bắc)',
        tọaHuongDesc: 'Thế nhà Thổ vượng trùng trùng: Tọa Khôn Mẫu bao dung, hướng về Cấn Sơn kiên định, địa khí an hòa vững chãi, rất lợi cho việc tích lũy bất động sản và tu dưỡng học thuật chuyên sâu.',
        icon: '⛰️',
        color: '#b45309'
      },
      'Tây Nam': {
        name: 'Tây Nam',
        short: 'Tây Nam',
        trigram: 'Khôn ☷',
        element: 'Thổ',
        degrees: '202.5° – 247.5°',
        nature: 'Âm Thổ đất mẹ phì nhiêu bao la, đại diện cho người phụ nữ, sự bao dung, hậu phương vững chắc, sản nghiệp gia đình và tích tụ điền viên.',
        oppositeDir: 'Đông Bắc (Cấn ☶)',
        oppositeShort: 'Đông Bắc',
        tọaHuong: 'Tọa Cấn Hướng Khôn (Tọa Đông Bắc Hướng Tây Nam)',
        tọaHuongDesc: 'Thế nhà Tọa Sơn Hướng Địa: Tựa vào núi cao vững chãi, đón nhận sinh khí đôn hậu của đất mẹ, giúp gia đình gắn kết keo sơn, phụ nữ trong nhà đảm đang quán xuyến tài chính vượng phát.',
        icon: '🌾',
        color: '#d97706'
      },
      'Tây Bắc': {
        name: 'Tây Bắc',
        short: 'Tây Bắc',
        trigram: 'Càn ☰',
        element: 'Kim',
        degrees: '292.5° – 337.5°',
        nature: 'Dương Kim chí tôn uy dũng, đại diện cho Thiên Môn (Cửa Trời), người cha, vị thế lãnh đạo tối cao, tài chính ngân hàng và quyền lực độc tôn.',
        oppositeDir: 'Đông Nam (Tốn ☴)',
        oppositeShort: 'Đông Nam',
        tọaHuong: 'Tọa Tốn Hướng Càn (Tọa Đông Nam Hướng Tây Bắc)',
        tọaHuongDesc: 'Thế nhà Tọa Phong Hướng Thiên: Tựa lưng gió lành mềm mại, mở cửa đón khí Càn Thiên Môn uy nghiêm dũng mãnh, đặc biệt thăng hoa cho người làm chủ doanh nghiệp, chính khách và nhà đầu tư lớn.',
        icon: '👑',
        color: '#6366f1'
      }
    };

    // Ma trận 8 Cung Bát Trạch cho từng Quái Mệnh
    const BAT_TRACH_MATRIX = {
      1: {
        'Bắc': { star: 'Phục Vị', fullName: 'Phục Vị (Tả Phù Mộc)', el: 'Mộc', level: 'Thứ Cát', score: 82, isGood: true },
        'Nam': { star: 'Diên Niên', fullName: 'Diên Niên (Vũ Khúc Kim)', el: 'Kim', level: 'Cát', score: 88, isGood: true },
        'Đông': { star: 'Thiên Y', fullName: 'Thiên Y (Cự Môn Thổ)', el: 'Thổ', level: 'Thượng Cát', score: 92, isGood: true },
        'Tây': { star: 'Họa Hại', fullName: 'Họa Hại (Lộc Tồn Thổ)', el: 'Thổ', level: 'Thứ Hung', score: 52, isGood: false },
        'Đông Nam': { star: 'Sinh Khí', fullName: 'Sinh Khí (Tham Lang Mộc)', el: 'Mộc', level: 'Đại Cát', score: 98, isGood: true },
        'Đông Bắc': { star: 'Ngũ Quỷ', fullName: 'Ngũ Quỷ (Liêm Trinh Hỏa)', el: 'Hỏa', level: 'Đại Hung', score: 36, isGood: false },
        'Tây Nam': { star: 'Tuyệt Mệnh', fullName: 'Tuyệt Mệnh (Phá Quân Kim)', el: 'Kim', level: 'Đại Hung', score: 28, isGood: false },
        'Tây Bắc': { star: 'Lục Sát', fullName: 'Lục Sát (Văn Khúc Thủy)', el: 'Thủy', level: 'Thứ Hung', score: 45, isGood: false }
      },
      2: {
        'Bắc': { star: 'Tuyệt Mệnh', fullName: 'Tuyệt Mệnh (Phá Quân Kim)', el: 'Kim', level: 'Đại Hung', score: 28, isGood: false },
        'Nam': { star: 'Lục Sát', fullName: 'Lục Sát (Văn Khúc Thủy)', el: 'Thủy', level: 'Thứ Hung', score: 45, isGood: false },
        'Đông': { star: 'Họa Hại', fullName: 'Họa Hại (Lộc Tồn Thổ)', el: 'Thổ', level: 'Thứ Hung', score: 52, isGood: false },
        'Tây': { star: 'Thiên Y', fullName: 'Thiên Y (Cự Môn Thổ)', el: 'Thổ', level: 'Thượng Cát', score: 92, isGood: true },
        'Đông Nam': { star: 'Ngũ Quỷ', fullName: 'Ngũ Quỷ (Liêm Trinh Hỏa)', el: 'Hỏa', level: 'Đại Hung', score: 36, isGood: false },
        'Đông Bắc': { star: 'Sinh Khí', fullName: 'Sinh Khí (Tham Lang Mộc)', el: 'Mộc', level: 'Đại Cát', score: 98, isGood: true },
        'Tây Nam': { star: 'Phục Vị', fullName: 'Phục Vị (Tả Phù Mộc)', el: 'Mộc', level: 'Thứ Cát', score: 82, isGood: true },
        'Tây Bắc': { star: 'Diên Niên', fullName: 'Diên Niên (Vũ Khúc Kim)', el: 'Kim', level: 'Cát', score: 88, isGood: true }
      },
      3: {
        'Bắc': { star: 'Thiên Y', fullName: 'Thiên Y (Cự Môn Thổ)', el: 'Thổ', level: 'Thượng Cát', score: 92, isGood: true },
        'Nam': { star: 'Sinh Khí', fullName: 'Sinh Khí (Tham Lang Mộc)', el: 'Mộc', level: 'Đại Cát', score: 98, isGood: true },
        'Đông': { star: 'Phục Vị', fullName: 'Phục Vị (Tả Phù Mộc)', el: 'Mộc', level: 'Thứ Cát', score: 82, isGood: true },
        'Tây': { star: 'Tuyệt Mệnh', fullName: 'Tuyệt Mệnh (Phá Quân Kim)', el: 'Kim', level: 'Đại Hung', score: 28, isGood: false },
        'Đông Nam': { star: 'Diên Niên', fullName: 'Diên Niên (Vũ Khúc Kim)', el: 'Kim', level: 'Cát', score: 88, isGood: true },
        'Đông Bắc': { star: 'Lục Sát', fullName: 'Lục Sát (Văn Khúc Thủy)', el: 'Thủy', level: 'Thứ Hung', score: 45, isGood: false },
        'Tây Nam': { star: 'Họa Hại', fullName: 'Họa Hại (Lộc Tồn Thổ)', el: 'Thổ', level: 'Thứ Hung', score: 52, isGood: false },
        'Tây Bắc': { star: 'Ngũ Quỷ', fullName: 'Ngũ Quỷ (Liêm Trinh Hỏa)', el: 'Hỏa', level: 'Đại Hung', score: 36, isGood: false }
      },
      4: {
        'Bắc': { star: 'Sinh Khí', fullName: 'Sinh Khí (Tham Lang Mộc)', el: 'Mộc', level: 'Đại Cát', score: 98, isGood: true },
        'Nam': { star: 'Thiên Y', fullName: 'Thiên Y (Cự Môn Thổ)', el: 'Thổ', level: 'Thượng Cát', score: 92, isGood: true },
        'Đông': { star: 'Diên Niên', fullName: 'Diên Niên (Vũ Khúc Kim)', el: 'Kim', level: 'Cát', score: 88, isGood: true },
        'Tây': { star: 'Lục Sát', fullName: 'Lục Sát (Văn Khúc Thủy)', el: 'Thủy', level: 'Thứ Hung', score: 45, isGood: false },
        'Đông Nam': { star: 'Phục Vị', fullName: 'Phục Vị (Tả Phù Mộc)', el: 'Mộc', level: 'Thứ Cát', score: 82, isGood: true },
        'Đông Bắc': { star: 'Tuyệt Mệnh', fullName: 'Tuyệt Mệnh (Phá Quân Kim)', el: 'Kim', level: 'Đại Hung', score: 28, isGood: false },
        'Tây Nam': { star: 'Ngũ Quỷ', fullName: 'Ngũ Quỷ (Liêm Trinh Hỏa)', el: 'Hỏa', level: 'Đại Hung', score: 36, isGood: false },
        'Tây Bắc': { star: 'Họa Hại', fullName: 'Họa Hại (Lộc Tồn Thổ)', el: 'Thổ', level: 'Thứ Hung', score: 52, isGood: false }
      },
      6: {
        'Bắc': { star: 'Lục Sát', fullName: 'Lục Sát (Văn Khúc Thủy)', el: 'Thủy', level: 'Thứ Hung', score: 45, isGood: false },
        'Nam': { star: 'Tuyệt Mệnh', fullName: 'Tuyệt Mệnh (Phá Quân Kim)', el: 'Kim', level: 'Đại Hung', score: 28, isGood: false },
        'Đông': { star: 'Ngũ Quỷ', fullName: 'Ngũ Quỷ (Liêm Trinh Hỏa)', el: 'Hỏa', level: 'Đại Hung', score: 36, isGood: false },
        'Tây': { star: 'Sinh Khí', fullName: 'Sinh Khí (Tham Lang Mộc)', el: 'Mộc', level: 'Đại Cát', score: 98, isGood: true },
        'Đông Nam': { star: 'Họa Hại', fullName: 'Họa Hại (Lộc Tồn Thổ)', el: 'Thổ', level: 'Thứ Hung', score: 52, isGood: false },
        'Đông Bắc': { star: 'Thiên Y', fullName: 'Thiên Y (Cự Môn Thổ)', el: 'Thổ', level: 'Thượng Cát', score: 92, isGood: true },
        'Tây Nam': { star: 'Diên Niên', fullName: 'Diên Niên (Vũ Khúc Kim)', el: 'Kim', level: 'Cát', score: 88, isGood: true },
        'Tây Bắc': { star: 'Phục Vị', fullName: 'Phục Vị (Tả Phù Mộc)', el: 'Mộc', level: 'Thứ Cát', score: 82, isGood: true }
      },
      7: {
        'Bắc': { star: 'Họa Hại', fullName: 'Họa Hại (Lộc Tồn Thổ)', el: 'Thổ', level: 'Thứ Hung', score: 52, isGood: false },
        'Nam': { star: 'Ngũ Quỷ', fullName: 'Ngũ Quỷ (Liêm Trinh Hỏa)', el: 'Hỏa', level: 'Đại Hung', score: 36, isGood: false },
        'Đông': { star: 'Tuyệt Mệnh', fullName: 'Tuyệt Mệnh (Phá Quân Kim)', el: 'Kim', level: 'Đại Hung', score: 28, isGood: false },
        'Tây': { star: 'Phục Vị', fullName: 'Phục Vị (Tả Phù Mộc)', el: 'Mộc', level: 'Thứ Cát', score: 82, isGood: true },
        'Đông Nam': { star: 'Lục Sát', fullName: 'Lục Sát (Văn Khúc Thủy)', el: 'Thủy', level: 'Thứ Hung', score: 45, isGood: false },
        'Đông Bắc': { star: 'Diên Niên', fullName: 'Diên Niên (Vũ Khúc Kim)', el: 'Kim', level: 'Cát', score: 88, isGood: true },
        'Tây Nam': { star: 'Thiên Y', fullName: 'Thiên Y (Cự Môn Thổ)', el: 'Thổ', level: 'Thượng Cát', score: 92, isGood: true },
        'Tây Bắc': { star: 'Sinh Khí', fullName: 'Sinh Khí (Tham Lang Mộc)', el: 'Mộc', level: 'Đại Cát', score: 98, isGood: true }
      },
      8: {
        'Bắc': { star: 'Ngũ Quỷ', fullName: 'Ngũ Quỷ (Liêm Trinh Hỏa)', el: 'Hỏa', level: 'Đại Hung', score: 36, isGood: false },
        'Nam': { star: 'Họa Hại', fullName: 'Họa Hại (Lộc Tồn Thổ)', el: 'Thổ', level: 'Thứ Hung', score: 52, isGood: false },
        'Đông': { star: 'Lục Sát', fullName: 'Lục Sát (Văn Khúc Thủy)', el: 'Thủy', level: 'Thứ Hung', score: 45, isGood: false },
        'Tây': { star: 'Diên Niên', fullName: 'Diên Niên (Vũ Khúc Kim)', el: 'Kim', level: 'Cát', score: 88, isGood: true },
        'Đông Nam': { star: 'Tuyệt Mệnh', fullName: 'Tuyệt Mệnh (Phá Quân Kim)', el: 'Kim', level: 'Đại Hung', score: 28, isGood: false },
        'Đông Bắc': { star: 'Phục Vị', fullName: 'Phục Vị (Tả Phù Mộc)', el: 'Mộc', level: 'Thứ Cát', score: 82, isGood: true },
        'Tây Nam': { star: 'Sinh Khí', fullName: 'Sinh Khí (Tham Lang Mộc)', el: 'Mộc', level: 'Đại Cát', score: 98, isGood: true },
        'Tây Bắc': { star: 'Thiên Y', fullName: 'Thiên Y (Cự Môn Thổ)', el: 'Thổ', level: 'Thượng Cát', score: 92, isGood: true }
      },
      9: {
        'Bắc': { star: 'Diên Niên', fullName: 'Diên Niên (Vũ Khúc Kim)', el: 'Kim', level: 'Cát', score: 88, isGood: true },
        'Nam': { star: 'Phục Vị', fullName: 'Phục Vị (Tả Phù Mộc)', el: 'Mộc', level: 'Thứ Cát', score: 82, isGood: true },
        'Đông': { star: 'Sinh Khí', fullName: 'Sinh Khí (Tham Lang Mộc)', el: 'Mộc', level: 'Đại Cát', score: 98, isGood: true },
        'Tây': { star: 'Ngũ Quỷ', fullName: 'Ngũ Quỷ (Liêm Trinh Hỏa)', el: 'Hỏa', level: 'Đại Hung', score: 36, isGood: false },
        'Đông Nam': { star: 'Thiên Y', fullName: 'Thiên Y (Cự Môn Thổ)', el: 'Thổ', level: 'Thượng Cát', score: 92, isGood: true },
        'Đông Bắc': { star: 'Họa Hại', fullName: 'Họa Hại (Lộc Tồn Thổ)', el: 'Thổ', level: 'Thứ Hung', score: 52, isGood: false },
        'Tây Nam': { star: 'Lục Sát', fullName: 'Lục Sát (Văn Khúc Thủy)', el: 'Thủy', level: 'Thứ Hung', score: 45, isGood: false },
        'Tây Bắc': { star: 'Tuyệt Mệnh', fullName: 'Tuyệt Mệnh (Phá Quân Kim)', el: 'Kim', level: 'Đại Hung', score: 28, isGood: false }
      }
    };

    const currentKuaMatrix = BAT_TRACH_MATRIX[kua] || BAT_TRACH_MATRIX[1];
    const doorMeta = DIRECTION_METADATA[houseDirection] || DIRECTION_METADATA['Nam'];
    const doorStar = currentKuaMatrix[houseDirection] || currentKuaMatrix['Nam'];

    // 8 Sao chi tiết & Luận giải chuyên sâu 4 trụ cột cuộc sống
    const STAR_INTERPRETATIONS = {
      'Sinh Khí': {
        title: '🌟 ĐẮC SINH KHÍ (THAM LANG MỘC TINH) • ĐẠI CÁT VƯỢNG TÀI QUAN',
        natureDesc: 'Sinh Khí là cát tinh đứng đầu trong 8 sao Bát Trạch, thuộc hành Mộc biểu trưng cho chồi non vươn mình, sức sống dồi dào, thăng tiến thần tốc và danh tiếng lẫy lừng.',
        financial: 'Dòng tiền luân chuyển mạnh mẽ, rất có duyên với các thương vụ lớn, hợp đồng ký kết thuận lợi, buôn may bán đắt, mở rộng quy mô kinh doanh hoặc đầu tư sinh lời vượt kỳ vọng.',
        career: 'Được cấp trên trọng dụng, đồng nghiệp kính nể, mở ra nhiều cơ hội thăng quan tiến chức, dễ tạo lập uy tín thương hiệu cá nhân hoặc lãnh đạo đội ngũ quy mô lớn.',
        family: 'Gia đạo hân hoan, vợ chồng đồng thuận "thuận vợ thuận chồng tát biển Đông cũng cạn", con cái chăm ngoan, học hành đỗ đạt cao, gia đình đón nhiều tin vui hỷ sự.',
        health: 'Thể chất dồi dào sinh lực, tinh thần phấn chấn lạc quan, sức đề kháng tốt, hồi phục năng lượng rất nhanh sau những giờ làm việc căng thẳng.',
        remedyAction: 'Cửa chính nạp cát khí Tham Lang Mộc nên giữ lối vào luôn sáng sủa, sạch sẽ, thơm tho. Bố trí đèn trần ánh sáng vàng ấm áp, đặt cây xanh tươi tốt (Kim Ngân, Kim Tiền, Bàng Singapore) hoặc quả cầu thạch anh xanh để nghênh đón cát khí tràn ngập ngôi nhà.',
        kitchenAdvice: 'Đặt bếp nấu tại các cung hung của nhà (như Tuyệt Mệnh, Ngũ Quỷ, Lục Sát, Họa Hại) và xoay miệng bếp hướng về cung Sinh Khí hoặc Thiên Y để "Tọa Hung Hướng Cát", vừa thiêu đốt tà khí vừa tiếp thêm hỏa lực cho tài lộc.',
        proverb: '“Sinh Khí giáng lâm môn, tài lộc vượng càn khôn; Quan lộ hanh thông tiến, gia đạo phúc trường tồn.”'
      },
      'Thiên Y': {
        title: '✨ ĐẮC THIÊN Y (CỰ MÔN THỔ TINH) • THƯỢNG CÁT SỨC KHỎE & QUÝ NHÂN',
        natureDesc: 'Thiên Y là thần dược cát tinh thuộc hành Thổ, chủ về sự che chở của đất mẹ, tiêu trừ bệnh tật, gia tăng tuổi thọ và đặc biệt là luôn có Quý Nhân xuất hiện tương trợ đúng thời điểm then chốt.',
        financial: 'Tài chính vững như bàn thạch, tiền bạc tích lũy bền bỉ và ổn định lâu dài. Không bị hao hụt thất thoát bất ngờ, rất vượng cho tích sản, mua bán đất đai và bảo toàn nguồn vốn an toàn.',
        career: 'Đi làm có quý nhân nâng đỡ, tránh được thị phi cạm bẫy nơi công sở, đối tác làm ăn chân thành tin cậy, sự nghiệp thăng tiến chắc chắn theo từng nấc thang uy tín.',
        family: 'Gia đình an khang thịnh vượng, người thân bao dung hòa ái, ít khi xảy ra cãi vã xung đột, đời sống tinh thần bình an thanh thản.',
        health: 'Sức khỏe dồi dào, tâm lý an định, giấc ngủ sâu và ngon. Rất tốt cho phụ nữ mang thai, trẻ nhỏ phát triển khỏe mạnh và người lớn tuổi an dưỡng trường thọ.',
        remedyAction: 'Khu vực cửa chính và tiền sảnh nên bài trí bình gốm sứ phong thủy, quả cầu thạch anh vàng hoặc cặp Tỳ Hưu đá tự nhiên. Giữ không gian thông thoáng để trường khí Cự Môn Thổ thấm đượm vào từng ngóc ngách.',
        kitchenAdvice: 'Thiên Y là thần dược, nếu đặt bếp quay miệng về hướng Thiên Y sẽ giúp hóa giải triệt để cung Tuyệt Mệnh (Bí pháp "Thiên Y chế Tuyệt Mệnh"), bảo vệ cả nhà bình an, tránh tai ương tật bệnh.',
        proverb: '“Thiên Y chiếu sáng rực, quý nhân bước vào nhà; Bệnh tật tiêu tan hết, phúc lộc nở đầy hoa.”'
      },
      'Diên Niên': {
        title: '💎 ĐẮC DIÊN NIÊN (VŨ KHÚC KIM TINH) • CÁT TINH PHÚC ĐỨC & HÒA HỢP',
        natureDesc: 'Diên Niên (hay Phước Đức) là cát tinh thuộc hành Kim, chủ về sự gắn kết bền chặt, tình nghĩa sắt son, quan hệ ngoại giao khéo léo và tuổi thọ viên mãn lâu dài.',
        financial: 'Tài chính ổn định và bền vững qua nhiều năm tháng, rất giỏi quản lý ngân sách và kiểm soát dòng tiền, tiền bạc vào nhà được giữ gìn chu đáo, không bị tiêu hoang.',
        career: 'Rất thuận lợi cho các lĩnh vực đối ngoại, thương thuyết, ký kết hợp đồng dài hạn, chăm sóc khách hàng và xây dựng mạng lưới quan hệ xã hội bền vững.',
        family: 'Vợ chồng son sắt yêu thương, thấu hiểu và nhường nhịn lẫn nhau; con cháu hiếu thuận lễ phép, anh em hòa thuận đoàn kết một lòng.',
        health: 'Thể lực dẻo dai, tinh thần điềm đạm, ít ốm đau vặt, tâm lý luôn trong trạng thái cân bằng, biết tự hóa giải ức chế và mệt mỏi.',
        remedyAction: 'Trải thảm cửa màu vàng kem, nâu đất hoặc ánh kim; treo đồng hồ kim loại thanh nhã hoặc tranh phong cảnh ấm áp ở tiền sảnh để kích hoạt trường khí Vũ Khúc Kim Tinh.',
        kitchenAdvice: 'Miệng bếp xoay về hướng Diên Niên có khả năng trấn áp và triệt tiêu hung khí của cung Lục Sát (Bí pháp "Diên Niên yểm Lục Sát"), giúp gia đạo luôn thuận hòa, ngăn chặn mọi rạn nứt tình cảm.',
        proverb: '“Diên Niên gia đạo ấm, trăm năm vẹn chữ đồng; Ngoại giao hòa đắc lợi, sự nghiệp rạng non sông.”'
      },
      'Phục Vị': {
        title: '🌱 ĐẮC PHỤC VỊ (TẢ PHÙ MỘC TINH) • THỨ CÁT BÌNH AN & TĨNH TÂM',
        natureDesc: 'Phục Vị thuộc hành Mộc, là sao chủ về sự tĩnh lặng, củng cố nội lực bản thân, nuôi dưỡng trí tuệ, kiên định với mục tiêu và mang lại sự bình yên an lạc cho tâm hồn.',
        financial: 'Thu nhập ổn định, chi tiêu có kế hoạch rõ ràng, tích lũy tài sản từ tốn nhưng vững chắc, thích hợp đầu tư an toàn dài hạn như gửi tiết kiệm, mua vàng hoặc tích lũy tài sản.',
        career: 'Rất thích hợp cho người làm công tác nghiên cứu chuyên sâu, học thuật, sư phạm, viết lách sáng tạo, công nghệ thông tin hoặc các vị trí đòi hỏi sự tập trung và kiên trì cao.',
        family: 'Cuộc sống êm đềm phẳng lặng, mọi người tôn trọng khoảng trời riêng của nhau, không có sóng gió xáo trộn lớn, tinh thần an nhàn.',
        health: 'Tâm trí thanh thản, giấc ngủ ngon, tránh được chứng hồi hộp lo âu, giúp hệ thần kinh và tim mạch hoạt động nhịp nhàng.',
        remedyAction: 'Bố trí tháp Văn Xương, kệ sách hoặc chậu cây phát tài xanh tươi gần cửa vào; giữ lối đi luôn tinh tươm, ngăn nắp để duy trì từ trường an định của Tả Phù.',
        kitchenAdvice: 'Bếp xoay về hướng Phục Vị có công năng hóa giải thị phi, khẩu thiệt của cung Họa Hại (Bí pháp "Phục Vị chế Họa Hại"), giữ cho gia đình luôn êm ấm, tránh khỏi những lời đàm tiếu vô căn cứ.',
        proverb: '“Phục Vị tâm an định, trí tuệ sáng ngời ngời; Nội lực bền muôn thuở, phúc ấm trọn đời vui.”'
      },
      'Tuyệt Mệnh': {
        title: '⚠️ PHẠM TUYỆT MỆNH (PHÁ QUÂN KIM TINH) • ĐẠI HUNG CẦN HÓA GIẢI',
        natureDesc: 'Tuyệt Mệnh là hung tinh nặng nhất trong Bát Trạch, thuộc hành Kim, chủ về sự chia cắt, tổn thất tài chính, sức khỏe sa sút hoặc dễ gặp trắc trở pháp lý nếu không biết phương pháp phong thủy để hóa giải.',
        financial: 'Tiền bạc dễ bị hao tán thất thoát, đầu tư mạo hiểm dễ gặp rủi ro, cần cẩn trọng tuyệt đối trong việc cho vay mượn hoặc hùn hạp làm ăn không rõ ràng.',
        career: 'Công việc hay gặp trở ngại bất ngờ, dễ bị cạnh tranh không lành mạnh hoặc chịu áp lực lớn từ cấp trên và thị trường.',
        family: 'Các thành viên trong nhà dễ nảy sinh bất đồng quan điểm, tâm lý hay bồn chồn lo lắng, thiếu cảm giác an toàn và gắn kết.',
        health: 'Cần chú ý hệ hô hấp, xương khớp, tuần hoàn máu; hạn chế làm việc quá sức vào ban đêm và nên khám sức khỏe định kỳ.',
        remedyAction: 'Đây là hướng cửa có sát khí Kim mạnh. Hãy hóa giải bằng nguyên lý ngũ hành: Trải thảm cửa màu Đỏ / Cam / Hồng (Hỏa khắc Kim) hoặc màu Đen / Xanh Dương (Thủy tiết bớt Kim) tùy theo Dụng Thần. Treo Gương Bát Quái Lồi trước cửa (phía ngoài hành lang) và đặt bình thạch anh hoặc cây xanh tán rộng ở tiền sảnh để lọc khí.',
        kitchenAdvice: 'Bí pháp Bát Trạch tối cao: "THIÊN Y CHẾ TUYỆT MỆNH". Bạn bắt buộc phải bố trí bếp nấu xoay miệng bếp (núm vặn bếp) hướng về cung THIÊN Y của gia chủ. Hỏa khí của bếp hướng Thiên Y sẽ thiêu đốt hoàn toàn sát khí của Tuyệt Mệnh, biến hung thành cát, giúp gia đình bình an vô sự.',
        proverb: '“Tuyệt Mệnh tuy hung hiểm, hiểu Đạo ắt an khang; Thiên Y xoay hướng bếp, phúc thọ lại ngập tràn.”'
      },
      'Ngũ Quỷ': {
        title: '🔥 PHẠM NGŨ QUỶ (LIÊM TRINH HỎA TINH) • ĐẠI HUNG CẦN HÓA GIẢI',
        natureDesc: 'Ngũ Quỷ thuộc hành Hỏa, chủ về hỏa hoạn, thị phi tranh chấp, kiện tụng vô cớ, mất cắp hoặc tâm thần nóng nảy, bất an, hay nghi kỵ lẫn nhau.',
        financial: 'Tài vận trồi sụt thất thường, dễ phát sinh các khoản chi phí bất ngờ ngoài dự kiến, tiền vào rồi lại ra nhanh chóng.',
        career: 'Môi trường làm việc dễ gặp kẻ tiểu nhân gièm pha ghen ghét, lời qua tiếng lại làm tổn hại hình ảnh và uy tín cá nhân.',
        family: 'Không khí gia đình đôi khi căng thẳng, các thành viên dễ nổi nóng vì những chuyện vặt vãnh thường ngày, thiếu sự nhẫn nại.',
        health: 'Dễ bị nhiệt miệng, đau đầu, huyết áp không ổn định, mất ngủ hoặc giấc ngủ chập chờn hay mê sảng.',
        remedyAction: 'Ngũ Quỷ là Hỏa sát cực thịnh. Hãy hóa giải bằng cách: Trải thảm màu Vàng Đất / Nâu (Thổ tiết bớt Hỏa) hoặc Xanh Dương / Đen (Thủy dập Hỏa). Tại tiền sảnh đặt bình nước tĩnh phong thủy, bể cá cảnh nhỏ hoặc treo chuông gió kim loại 6 ống để thanh lọc và làm dịu trường khí nóng nảy.',
        kitchenAdvice: 'Bí pháp Bát Trạch: "SINH KHÍ GIÁNG NGŨ QUỶ". Đặt bếp nấu xoay mặt về hướng cung SINH KHÍ. Sinh Khí Mộc tinh kết hợp hỏa lò sẽ điều hòa luồng khí, dập tắt tai ách của Ngũ Quỷ, giúp gia đạo bình hòa trở lại.',
        proverb: '“Ngũ Quỷ sinh tranh cãi, bình tâm hóa sát trừ; Sinh Khí điều hòa khí, gia hòa vạn sự như.”'
      },
      'Lục Sát': {
        title: '🌊 PHẠM LỤC SÁT (VĂN KHÚC THỦY TINH) • THỨ HUNG CẦN HÓA GIẢI',
        natureDesc: 'Lục Sát thuộc hành Thủy, chủ về đào hoa xấu (đào hoa sát), rắc rối tình cảm ngoài luồng, các mối quan hệ xã giao phức tạp làm hao tổn thời gian và tiền bạc, công việc trì trệ thiếu dứt khoát.',
        financial: 'Tiền bạc dễ bị tiêu tán vào những cuộc vui xã giao phù phiếm, khó tích lũy được khoản tiền lớn để làm việc trọng đại.',
        career: 'Thiếu sự quyết đoán, hay do dự phân vân bỏ lỡ thời cơ tốt, dễ bị cuốn vào những vụ tranh cãi hoặc tin đồn vô bổ nơi công sở.',
        family: 'Vợ chồng dễ nảy sinh nghi ngờ, ghen tuông vô cớ, thiếu sự sẻ chia chân thành; gia đình đôi lúc bằng mặt nhưng không bằng lòng.',
        health: 'Cần chú ý hệ bài tiết, thận, bàng quang và tâm lý dễ uể oải, thiếu động lực và sinh khí.',
        remedyAction: 'Lục Sát là Thủy sát lộn xộn. Hóa giải bằng cách: Trải thảm cửa màu Vàng Đất / Nâu (Thổ khắc chế Thủy) hoặc Xanh Lá Cây (Mộc hút bớt Thủy). Tiền sảnh nên đặt tượng linh vật uy nghiêm (Tỳ Hưu, Kỳ Lân đá tự nhiên) hoặc đèn chiếu sáng quang đãng để xua tan khí ẩm trệ.',
        kitchenAdvice: 'Bí pháp Bát Trạch: "DIÊN NIÊN YỂM LỤC SÁT". Hãy xoay mặt bếp nấu về hướng cung DIÊN NIÊN của gia chủ. Cát khí Vũ Khúc Kim sẽ củng cố tình cảm vợ chồng keo sơn, triệt tiêu mọi mầm mống bất hòa do Lục Sát gây ra.',
        proverb: '“Lục Sát làm trễ nải, Diên Niên hóa mối sầu; Đồng lòng xây tổ ấm, hạnh phúc vững bền lâu.”'
      },
      'Họa Hại': {
        title: '⚡ PHẠM HỌA HẠI (LỘC TỒN THỔ TINH) • THỨ HUNG CẦN HÓA GIẢI',
        natureDesc: 'Họa Hại thuộc hành Thổ, chủ về khẩu thiệt thị phi, mệt mỏi vì những việc vụn vặt không tên, tiền bạc tích lũy dễ bị rò rỉ nhỏ giọt và gặp những phiền toái lặt vặt.',
        financial: 'Không đến mức phá sản hay hao tài lớn, nhưng thường xuyên phát sinh những khoản chi ngoài dự toán khiến tiền bạc khó dôi dư.',
        career: 'Tiến độ công việc đôi khi bị chậm trễ do thủ tục rườm rà, đối tác thay đổi ý kiến vào phút chót hoặc tranh cãi nội bộ nhỏ lẻ.',
        family: 'Các thành viên trong nhà hay cằn nhằn cãi cọ vì việc vặt, dễ mất bình tĩnh nhưng sau đó lại nhanh chóng làm lành.',
        health: 'Chú ý đường tiêu hóa, dạ dày và thỉnh thoảng cảm thấy uể oải, thiếu năng lượng làm việc.',
        remedyAction: 'Lộc Tồn là Thổ khí thô cứng. Hóa giải bằng cách: Trải thảm cửa màu Trắng / Bạc / Ánh Kim (Kim tiết Thổ) hoặc Xanh Lá Cây (Mộc khắc Thổ). Tiền sảnh giữ thật sạch sẽ, không để giày dép lộn xộn chắn cửa; treo một chiếc chuông gió bằng đồng phát âm thanh trong trẻo để phá vỡ uế khí.',
        kitchenAdvice: 'Bí pháp Bát Trạch: "PHỤC VỊ CHẾ HỌA HẠI". Đặt bếp nấu xoay mặt về hướng cung PHỤC VỊ. Khí Tả Phù Mộc sẽ mang lại sự tĩnh tâm, an định tinh thần cho các thành viên, dẹp yên mọi chuyện thị phi vụn vặt.',
        proverb: '“Họa Hại sinh khẩu thiệt, Phục Vị giữ yên lòng; Cửa nhà luôn sạch sẽ, muôn sự khắc hanh thông.”'
      }
    };

    const interp = STAR_INTERPRETATIONS[doorStar.star] || STAR_INTERPRETATIONS['Sinh Khí'];

    // Đánh giá tương quan Ngũ Hành giữa Cửa Chính với Dụng Thần & Hỷ Thần
    const SHENG_MAP = { 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim', 'Kim': 'Thủy', 'Thủy': 'Mộc' };
    const KE_MAP = { 'Mộc': 'Thổ', 'Thổ': 'Thủy', 'Thủy': 'Hỏa', 'Hỏa': 'Kim', 'Kim': 'Mộc' };

    let elRelType = 'neutral';
    let elRelTitle = 'Ngũ Hành Bình Hòa';
    let elRelText = '';

    if (doorMeta.element === dung1) {
      elRelType = 'prime';
      elRelTitle = `🌟 Trực Đắc Dụng Thần (${dung1}) — Đại Cát Đắc Khí`;
      elRelText = `Cửa chính mở tại phương vị hành **${doorMeta.element}**, khí nạp vào nhà tương hòa trọn vẹn với chính xác **1 Dụng Thần (${dung1})** của bạn. Đây là thế cục "Đắc Khí Toàn Diện", mọi luồng năng lượng lưu chuyển qua cửa đều tiếp thêm sinh lực quý giá cho bản mệnh bứt phá.`;
    } else if (SHENG_MAP[doorMeta.element] === dung1) {
      elRelType = 'sheng_dung';
      elRelTitle = `✨ Tương Sinh Cho Dụng Thần (${doorMeta.element} sinh ${dung1}) — Nguồn Lực Nuôi Dưỡng`;
      elRelText = `Phương vị cửa hành **${doorMeta.element}** tương sinh trực tiếp cho **1 Dụng Thần (${dung1})** của bạn. Cửa chính hoạt động như một nguồn dưỡng chất phong thủy liên tục bổ trợ, giúp bạn dễ gặp quý nhân nâng đỡ và gặt hái thành quả vững bền.`;
    } else if (doorMeta.element === hy1) {
      elRelType = 'hy';
      elRelTitle = `💎 Đắc Hỷ Thần (${hy1}) — Trợ Mệnh Cát Lành`;
      elRelText = `Cửa chính đắc hành **${doorMeta.element}** trùng với **1 Hỷ Thần (${hy1})** của bản mệnh. Khí trường hiền hòa, gia tăng thêm may mắn trong hợp tác kinh doanh và đời sống gia đình êm ấm.`;
    } else if (KE_MAP[doorMeta.element] === dung1) {
      elRelType = 'ke_dung';
      elRelTitle = `⚠️ Khắc Dụng Thần (${doorMeta.element} khắc ${dung1}) — Cần Pháp Cụ Hóa Giải`;
      elRelText = `Phương vị cửa hành **${doorMeta.element}** có thế tương khắc với **1 Dụng Thần (${dung1})**. Để hóa giải xung đột này, hãy sử dụng thảm cửa và vật phẩm tiền sảnh mang ngũ hành cầu nối trung gian (**${SHENG_MAP[doorMeta.element]}**) để chuyển hóa theo nguyên lý "Tham Sinh Vong Khắc".`;
    } else if (doorMeta.element === ky1) {
      elRelType = 'ky';
      elRelTitle = `⚠️ Trùng Kỵ Thần (${ky1}) — Cần Tiết Chế Sát Khí`;
      elRelText = `Hướng cửa mang hành **${doorMeta.element}** thuộc Kỵ Thần của bản mệnh. Luồng khí vào nhà dễ mang lại áp lực tâm lý hoặc hao tổn nếu không biết cách chuyển hóa. Nên trải thảm màu hóa sát và đặt vật phẩm phong thủy ở tiền sảnh để gạn lọc khí trược.`;
    } else {
      elRelType = 'neutral';
      elRelTitle = `☯️ Ngũ Hành Dung Hòa Bình Ổn`;
      elRelText = `Trường khí ngũ hành **${doorMeta.element}** của cửa và bản mệnh không xung đột gay gắt. Yếu tố quyết định sự hanh thông nằm ở việc giữ tiền sảnh sạch sẽ sáng sủa và bài trí nội thất đúng quy chuẩn Bát Trạch.`;
    }

    // Gợi ý màu sắc thảm cửa tối ưu theo hướng cửa và Dụng Thần
    function getDoorRugAdvice(doorEl, userDung, isGood) {
      if (isGood) {
        if (userDung === 'Hỏa') return { color: 'Đỏ, Cam, Hồng hoặc Nâu Vàng', rationale: 'Vừa đón cát tinh vừa bồi đắp trường khí Hỏa cho Dụng Thần, kích phát danh vọng và nhiệt huyết.' };
        if (userDung === 'Thủy') return { color: 'Xanh Dương, Đen hoặc Trắng Bạc', rationale: 'Gia tăng nguồn thủy khí hanh thông, giúp tài lộc luân chuyển mạnh mẽ và tư duy sáng suốt.' };
        if (userDung === 'Mộc') return { color: 'Xanh Lá Cây, Xanh Lục hoặc Xanh Dương', rationale: 'Kích hoạt sinh cơ nảy nở, tạo nền tảng vững chắc cho sự nghiệp và sức khỏe bền bỉ.' };
        if (userDung === 'Kim') return { color: 'Trắng, Bạc, Ghi Sáng hoặc Vàng Đất', rationale: 'Củng cố quyền lực quản trị, tài chính vững vàng và kỷ luật thép.' };
        return { color: 'Vàng Đất, Nâu Cà Phê hoặc Đỏ Ấm', rationale: 'Tụ khí điền sản, gia tăng sự tín nhiệm và tích lũy tài sản dài hạn.' };
      } else {
        if (doorEl === 'Kim') return { color: 'Đỏ / Cam (Hỏa khắc Kim) hoặc Đen / Xanh Dương (Thủy tiết Kim)', rationale: 'Làm suy yếu bớt tính sát nhọn của Kim, chuyển hóa luồng khí vào nhà thành ôn hòa.' };
        if (doorEl === 'Hỏa') return { color: 'Vàng Đất / Nâu (Thổ tiết Hỏa) hoặc Xanh Dương / Đen (Thủy dập Hỏa)', rationale: 'Hạ nhiệt hỏa sát, ngăn chặn khẩu thiệt thị phi và làm dịu tinh thần.' };
        if (doorEl === 'Thủy') return { color: 'Vàng Đất / Nâu (Thổ khắc Thủy) hoặc Xanh Lá Cây (Mộc tiết Thủy)', rationale: 'Chặn đứng đào hoa sát và sự bất ổn, đem lại sự an định cho các mối quan hệ.' };
        if (doorEl === 'Mộc') return { color: 'Trắng / Bạc (Kim khắc Mộc) hoặc Đỏ / Cam (Hỏa tiết Mộc)', rationale: 'Cân bằng mộc khí quá vượng, giúp tập trung tư tưởng và tránh hao phí năng lượng.' };
        return { color: 'Trắng, Ánh Kim (Kim tiết Thổ) hoặc Xanh Lá (Mộc khắc Thổ)', rationale: 'Làm thông thoáng luồng khí, tiêu trừ ám khí và cảm giác nặng nề trì trệ.' };
      }
    }

    const rugAdvice = getDoorRugAdvice(doorMeta.element, dung1, doorStar.isGood);

    // 9 Ô Ma Trận Mặt Bằng 3x3 Động
    const GRID_CELLS_RAW = [
      { id: 'NW', name: 'Tây Bắc (Càn ☰)', shortDir: 'Tây Bắc', el: 'Kim' },
      { id: 'N',  name: 'Chính Bắc (Khảm ☵)', shortDir: 'Bắc', el: 'Thủy' },
      { id: 'NE', name: 'Đông Bắc (Cấn ☶)', shortDir: 'Đông Bắc', el: 'Thổ' },
      { id: 'W',  name: 'Chính Tây (Đoài ☱)', shortDir: 'Tây', el: 'Kim' },
      { id: 'C',  name: 'Trung Cung (Thái Cực ☯)', shortDir: 'Trung Cung', el: 'Thổ' },
      { id: 'E',  name: 'Chính Đông (Chấn ☳)', shortDir: 'Đông', el: 'Mộc' },
      { id: 'SW', name: 'Tây Nam (Khôn ☷)', shortDir: 'Tây Nam', el: 'Thổ' },
      { id: 'S',  name: 'Chính Nam (Ly ☲)', shortDir: 'Nam', el: 'Hỏa' },
      { id: 'SE', name: 'Đông Nam (Tốn ☴)', shortDir: 'Đông Nam', el: 'Mộc' }
    ];

    const GRID_CELLS = GRID_CELLS_RAW.map(cell => {
      if (cell.id === 'C') {
        return {
          ...cell,
          star: 'Thái Cực Tụ Khí',
          starFullName: 'Trung Cung (Thái Cực Tụ Khí)',
          level: 'Trọng Tâm',
          score: 100,
          isGood: true,
          isDoor: false,
          isToa: false,
          badge: '☯️ TRUNG CUNG',
          usage: 'Trái tim của ngôi nhà: Cần giữ thông thoáng, sạch sẽ, đủ ánh sáng; tuyệt đối không đặt bếp, cầu thang xoắn hay WC tại đây.'
        };
      }

      const st = currentKuaMatrix[cell.shortDir];
      const isDoor = (cell.shortDir === houseDirection);
      const isToa = (cell.shortDir === doorMeta.oppositeShort);

      let badge = '';
      let usage = '';

      if (isDoor) {
        badge = '🚪 CỬA CHÍNH (ĐANG CHỌN)';
        usage = `Khí khẩu nạp khí chính (${st.star}) • Bố trí tiền sảnh, thảm chùi chân nghênh cát hóa sát, tủ giày ngăn nắp, đèn sáng ấm.`;
      } else if (isToa) {
        badge = '🛡️ TỌA NHÀ (LƯNG NHÀ)';
        usage = st.isGood
          ? `Hậu phương vững chãi (${st.star}) • Điểm tựa hoàn hảo để đặt Phòng Ngủ Master, Bàn Thờ tôn nghiêm hoặc vách kê đầu giường.`
          : `Lưng nhà (${st.star}) • Bố trí vách tường kín đáo, tủ âm tường hoặc kệ sách trang trí để tạo thế dựa vững vàng.`;
      } else if (st.isGood) {
        badge = `✦ CÁT VỊ (${st.star})`;
        usage = `Cát tinh trợ mệnh (${st.fullName}) • Thích hợp đặt Phòng Ngủ Master, Bàn Làm Việc đón quý nhân, Két Sắt tài vị hoặc Phòng Khách.`;
      } else {
        badge = `✖ HUNG VỊ (${st.star})`;
        usage = `Hung tinh Bát Trạch (${st.fullName}) • Nơi lý tưởng để đặt BẾP NẤU (Tọa Hung Hướng Cát), Nhà Vệ Sinh (WC), Kho hoặc Giặt Phơi để trấn hung.`;
      }

      return {
        ...cell,
        star: st.star,
        starFullName: st.fullName,
        level: st.level,
        score: st.score,
        isGood: st.isGood,
        isDoor,
        isToa,
        badge,
        usage
      };
    });

    // 8 Nút Hướng Cửa Nhanh Kèm Trạng Thái Sao
    const allDirectionsData = ['Nam', 'Bắc', 'Đông', 'Tây', 'Đông Nam', 'Đông Bắc', 'Tây Nam', 'Tây Bắc'].map(d => {
      const meta = DIRECTION_METADATA[d];
      const st = currentKuaMatrix[d];
      return {
        id: d,
        label: d,
        icon: meta.icon,
        star: st.star,
        level: st.level,
        isGood: st.isGood,
        score: st.score,
        isActive: (d === houseDirection)
      };
    });

    // NÂNG CẤP 6: CẨM NANG AN VỊ "DƯƠNG TRẠCH TAM YẾU (MÔN - CHỦ - TÁO)" & BÀN THỜ GIA TIÊN / THẦN TÀI
    const goodDirsSorted = [...allDirectionsData].filter(d => d.isGood).sort((a, b) => b.score - a.score);
    const badDirsSorted = [...allDirectionsData].filter(d => !d.isGood).sort((a, b) => a.score - b.score);
    const sinhKhiDir = goodDirsSorted.find(d => d.star === 'Sinh Khí')?.label || goodDirsSorted[0]?.label || 'Đông Nam';
    const thienYDir = goodDirsSorted.find(d => d.star === 'Thiên Y')?.label || goodDirsSorted[1]?.label || 'Đông';
    const dienNienDir = goodDirsSorted.find(d => d.star === 'Diên Niên')?.label || goodDirsSorted[2]?.label || 'Nam';
    const phucViDir = goodDirsSorted.find(d => d.star === 'Phục Vị')?.label || goodDirsSorted[3]?.label || 'Bắc';
    const tuyetMenhDir = badDirsSorted.find(d => d.star === 'Tuyệt Mệnh')?.label || badDirsSorted[0]?.label || 'Tây Nam';
    const nguQuyDir = badDirsSorted.find(d => d.star === 'Ngũ Quỷ')?.label || badDirsSorted[1]?.label || 'Đông Bắc';

    // Cung Thiên Lộc & Quý Nhân theo Thiên Can Năm Sinh (để đặt Bàn Thờ Thần Tài - Thổ Địa)
    const yearCan = bazi?.pillars?.year?.can || 'Giáp';
    const THIEN_LOC_BY_CAN = {
      'Giáp': { locDir: 'Đông Bắc thiên Đông (Sơn Dần • 52.5°–67.5°)', quyNhanDir: 'Tây Nam (Mùi) & Đông Bắc (Sửu)' },
      'Ất':   { locDir: 'Chính Đông (Sơn Mão • 82.5°–97.5°)', quyNhanDir: 'Chính Bắc (Tý) & Tây Nam (Thân)' },
      'Bính': { locDir: 'Đông Nam thiên Nam (Sơn Tỵ • 142.5°–157.5°)', quyNhanDir: 'Tây Bắc (Hợi) & Chính Tây (Dậu)' },
      'Đinh': { locDir: 'Chính Nam (Sơn Ngọ • 172.5°–187.5°)', quyNhanDir: 'Tây Bắc (Hợi) & Chính Tây (Dậu)' },
      'Mậu':  { locDir: 'Đông Nam thiên Nam (Sơn Tỵ • 142.5°–157.5°)', quyNhanDir: 'Tây Nam (Mùi) & Đông Bắc (Sửu)' },
      'Kỷ':   { locDir: 'Chính Nam (Sơn Ngọ • 172.5°–187.5°)', quyNhanDir: 'Chính Bắc (Tý) & Tây Nam (Thân)' },
      'Canh': { locDir: 'Tây Nam thiên Tây (Sơn Thân • 232.5°–247.5°)', quyNhanDir: 'Đông Bắc (Dần) & Chính Nam (Ngọ)' },
      'Tân':  { locDir: 'Chính Tây (Sơn Dậu • 262.5°–277.5°)', quyNhanDir: 'Đông Bắc (Dần) & Chính Nam (Ngọ)' },
      'Nhâm': { locDir: 'Tây Bắc thiên Bắc (Sơn Hợi • 322.5°–337.5°)', quyNhanDir: 'Chính Đông (Mão) & Đông Nam (Tỵ)' },
      'Quý':  { locDir: 'Chính Bắc (Sơn Tý • 352.5°–7.5°)', quyNhanDir: 'Chính Đông (Mão) & Đông Nam (Tỵ)' }
    };
    const locMeta = THIEN_LOC_BY_CAN[yearCan] || THIEN_LOC_BY_CAN['Giáp'];
    const dungRemedy = KnowledgeBase.REMEDY_BY_ELEMENT[dung1] || KnowledgeBase.REMEDY_BY_ELEMENT['Mộc'];

    const sacredPlacements = [
      {
        icon: '🕯️',
        title: '1. An Vị Bàn Thờ Gia Tiên (Tọa Cát Hướng Cát)',
        badge: `Tốt nhất: Hướng ${sinhKhiDir} hoặc ${dienNienDir}`,
        color: '#b45309',
        bestPositions: `Đặt tại cung **${phucViDir} (Phục Vị)** hoặc **${dienNienDir} (Diên Niên)**, mặt bàn thờ nhìn về hướng **${sinhKhiDir} (Sinh Khí)** hoặc **${thienYDir} (Thiên Y)**.`,
        rules: `• **Nguyên tắc vàng:** Bàn thờ cần *"Tọa Cát Hướng Cát"*, lưng tựa vào tường gạch vững chắc, tuyệt đối không tựa lưng vào tường nhà vệ sinh (WC), bếp nấu hoặc cầu thang.\n• **Kích thước Lỗ Ban 38.8cm đẹp:** Rộng 81cm, 89cm, 107cm, 127cm, 153cm hoặc 176cm.`
      },
      {
        icon: '🪙',
        title: `2. An Vị Bàn Thờ Thần Tài – Thổ Địa (Đón Lộc Tuổi ${yearCan})`,
        badge: `Cung Lộc: ${locMeta.locDir.split(' (')[0]}`,
        color: '#15803d',
        bestPositions: `Theo Thiên Can tuổi **${yearCan}**, cung **Thiên Lộc** nằm tại **${locMeta.locDir}**, cung **Quý Nhân** tại **${locMeta.quyNhanDir}**. Hoặc quay mặt bàn thờ Thần Tài về hướng **${sinhKhiDir} (Sinh Khí)** / hướng **Dụng Thần ${dung1} (${dungRemedy.directions})**.`,
        rules: `• **Nguyên tắc vàng:** Đặt ở góc thông thoáng gần cửa chính sao cho Thần Tài bao quát được dòng người bước vào nhà. Bên trái (từ trong nhìn ra) đặt **Ông Thần Tài**, bên phải đặt **Ông Thổ Địa**, phía trước đặt **Minh Đường Tụ Thủy (Bát nước thả hoa tươi)**.`
      },
      {
        icon: '🔥',
        title: '3. An Vị Bếp Nấu — Táo Quân (Tọa Hung Hướng Cát)',
        badge: `Tọa ${tuyetMenhDir}/${nguQuyDir} ➔ Nhìn về ${thienYDir}/${sinhKhiDir}`,
        color: '#dc2626',
        bestPositions: `Đặt thân bếp đè lên cung xấu **${tuyetMenhDir} (Tuyệt Mệnh)** hoặc **${nguQuyDir} (Ngũ Quỷ)**, và xoay lưng người đứng nấu (tức hướng miệng bếp) nhìn về hướng **${thienYDir} (Thiên Y)** hoặc **${sinhKhiDir} (Sinh Khí)**.`,
        rules: `• **Khẩu quyết cổ học:** *"Thiên Y chế Tuyệt Mệnh, Sinh Khí giáng Ngũ Quỷ, Diên Niên yểm Lục Sát, Phục Vị chế Họa Hại"*. Tránh đặt bếp sát bồn rửa (< 40cm) hoặc đối diện cửa WC.`
      },
      {
        icon: '🛏️',
        title: '4. Kê Đầu Giường Ngủ Master & Bàn Làm Việc Đắc Khí',
        badge: `Đầu giường: ${thienYDir} • Bàn làm việc: ${sinhKhiDir}`,
        color: '#0284c7',
        bestPositions: `• **Giường ngủ:** Nên kê tại phòng thuộc cung **${thienYDir} (Thiên Y)** hoặc **${dienNienDir} (Diên Niên)**, đầu giường tựa về hướng **${thienYDir}** hoặc hướng **1 Dụng Thần (${dung1}: ${dungRemedy.directions})** giúp ngủ sâu, vượng sức khỏe và hòa hợp vợ chồng.\n• **Bàn làm việc & Két sắt:** Ngồi quay mặt về hướng **${sinhKhiDir} (Sinh Khí)** hoặc hướng **${dungRemedy.directions}**.`,
        rules: `• **Lưu ý:** Không kê đầu giường ngay dưới xà ngang, không để gương soi chiếu thẳng vào giường và không kê đầu giường sát vách bồn cầu.`
      }
    ];

    return {
      houseDirection,
      doorMeta,
      doorStar,
      kua,
      kuaName,
      menhGroup,
      dung1,
      hy1,
      ky1,
      cuu1,
      elRelType,
      elRelTitle,
      elRelText,
      rugAdvice,
      interp,
      GRID_CELLS,
      allDirectionsData,
      sacredPlacements
    };
  }

  // ==========================================================================
  // BỘ 7 MÔN PHONG THỦY & THUẬT SỐ PHƯƠNG ĐÔNG KINH ĐIỂN BỔ SUNG
  // 1. Thước Lỗ Ban Phong Thủy Tương Tác (52.2cm • 42.9cm • 38.8cm)
  // 2. Xem Tuổi Xây Nhà, Động Thổ (Tam Tai • Kim Lâu • Hoang Ốc) & Mượn Tuổi
  // 3. Huyền Không Phi Tinh Lập Cực Chuyên Sâu (24 Sơn Hướng & Vận 9: 2024–2043)
  // 4. Phong Thủy Loan Đầu — Chẩn Đoán Ngoại Cảnh & Nội Thất Thực Tế
  // 5. Thủy Pháp Tam Hợp & Minh Đường Tụ Thủy (12 Trường Sinh Thủy Pháp)
  // 6. Lục Hào Quỷ Cốc — Bốc Dịch Văn Vương (Nạp Giáp Lục Thân • Lục Thú • Thế Ứng)
  // 7. Thủ Tướng Học Phương Đông (Bàn Tay Ngũ Hành & 4 Đường Chỉ Tay Chính)
  // ==========================================================================

  // 1. THƯỚC LỖ BAN PHONG THỦY 3 CHUẨN (52.2CM • 42.9CM • 38.8CM)
  function calculateLuBanRuler(lengthMmInput = 810) {
    const mm = Math.max(10, Math.round(Number(lengthMmInput) || 810));
    const cm = (mm / 10).toFixed(1);

    // 1.1 Thước Lỗ Ban 52.2 cm (522 mm) — Thông Thủy (Đo lọt lòng cửa đi, cửa sổ, giếng trời)
    const cycle522 = 522;
    const rem522 = ((mm % cycle522) + cycle522) % cycle522;
    const secLen522 = 522 / 8; // 65.25mm
    const idx522 = Math.min(7, Math.floor(rem522 / secLen522));
    const subIdx522 = Math.min(4, Math.floor((rem522 % secLen522) / (secLen522 / 5)));

    const SECS_522 = [
      { name: 'Quý Nhân', isGood: true, sub: ['Quyền Lộc', 'Trung Tín', 'Tác Quan', 'Phát Đạt', 'Thông Minh'], meaning: 'Cung Đại Cát: Gia đạo bình an, làm ăn phát đạt, đi đâu cũng gặp quý nhân nâng đỡ, con cái thông minh hiếu thảo.' },
      { name: 'Hiểm Họa', isGood: false, sub: ['Án Thành', 'Hỗn Nhân', 'Thất Hiếu', 'Tai Họa', 'Thường Bệnh'], meaning: 'Cung Hung: Dễ tán tài lộc, gặp chuyện thị phi kiện tụng hoặc sức khỏe suy giảm. Không nên dùng làm kích thước cửa.' },
      { name: 'Thiên Tai', isGood: false, sub: ['Hoàn Tử', 'Quan Tài', 'Thân Tàn', 'Thất Tài', 'Hệ Quả'], meaning: 'Cung Hung: Dễ gặp trắc trở bất ngờ, hao tiền tốn của, bất hòa trong nhà. Nên điều chỉnh tăng hoặc giảm vài cm.' },
      { name: 'Thiên Tài', isGood: true, sub: ['Thi Thơ', 'Văn Học', 'Thanh Quý', 'Tác Lộc', 'Thiên Lộc'], meaning: 'Cung Đại Cát: Chủ về tài lộc trời ban, văn chương khoa bảng đỗ đạt, gia môn thanh quý, tiền tài dồi dào.' },
      { name: 'Nhân Lộc', isGood: true, sub: ['Trí Tồn', 'Phú Quý', 'Tiến Bửu', 'Thập Thiện', 'Văn Chương'], meaning: 'Cung Đại Cát: Vượng cả nhân đinh lẫn phú quý, làm ăn có lộc bền vững, gia đình yên ấm phúc hậu.' },
      { name: 'Cô Độc', isGood: false, sub: ['Bạc Nghịch', 'Vô Vọng', 'Ly Tán', 'Tửu Thục', 'Dâm Dục'], meaning: 'Cung Hung: Chủ về sự cô quạnh, bất đồng ý kiến trong gia đình, hao tổn tiền của.' },
      { name: 'Thiên Tặc', isGood: false, sub: ['Phong Bệnh', 'Chiêu Ôn', 'Ôn Tài', 'Ngục Tù', 'Quang Tài'], meaning: 'Cung Hung: Cẩn trọng mất mát tài sản, ốm đau vặt hoặc rắc rối pháp lý.' },
      { name: 'Tể Tướng', isGood: true, sub: ['Đại Tài', 'Thi Thơ', 'Hoạch Tài', 'Hiếu Tử', 'Quý Nhân'], meaning: 'Cung Đại Cát: Vượng quyền chức, danh tiếng, dễ có lộc lớn bất ngờ (hoạch tài) và con cháu hiếu thuận.' }
    ];

    // 1.2 Thước Lỗ Ban 42.9 cm (429 mm) — Dương Trạch (Đo khối đặc: Bếp, Bệ, Giường, Bàn làm việc, Bậc tam cấp)
    const cycle429 = 429;
    const rem429 = ((mm % cycle429) + cycle429) % cycle429;
    const secLen429 = 429 / 8; // 53.625mm
    const idx429 = Math.min(7, Math.floor(rem429 / secLen429));
    const subIdx429 = Math.min(3, Math.floor((rem429 % secLen429) / (secLen429 / 4)));

    const SECS_429 = [
      { name: 'Tài (Tài Lộc)', isGood: true, sub: ['Tài Đức', 'Báo Khố', 'Lục Hợp', 'Nghênh Phúc'], meaning: 'Cung Đại Cát: Đón tài lộc, kho tiền đầy đặn, sáu hướng hòa hợp, phúc khí vào nhà.' },
      { name: 'Bệnh (Ốm Đau)', isGood: false, sub: ['Thoát Tài', 'Công Sự', 'Lao Chấp', 'Cô Quả'], meaning: 'Cung Hung: Dễ hao tài, mệt mỏi sức khỏe hoặc vướng bận công việc rắc rối.' },
      { name: 'Ly (Ly Tán)', isGood: false, sub: ['Trưởng Khố', 'Kiếp Tài', 'Quan Quỷ', 'Thất Thoát'], meaning: 'Cung Hung: Chủ về thất thoát tiền bạc, xa cách người thân.' },
      { name: 'Nghĩa (Nhân Nghĩa)', isGood: true, sub: ['Thêm Đinh', 'Ích Lợi', 'Quý Tử', 'Đại Cát'], meaning: 'Cung Đại Cát: Sinh quý tử, làm ăn có ích lợi lớn, người trong nhà trọng tình nghĩa, vạn sự đại cát.' },
      { name: 'Quan (Quan Lộc)', isGood: true, sub: ['Thuận Khoa', 'Hoành Tài', 'Tiến Ích', 'Phú Quý'], meaning: 'Cung Đại Cát: Thi cử đỗ đạt, thăng quan tiến chức, dễ có lộc lớn và phú quý vinh hoa.' },
      { name: 'Kiếp (Kiếp Nạn)', isGood: false, sub: ['Tử Biệt', 'Thoái Khẩu', 'Ly Hương', 'Tài Thất'], meaning: 'Cung Hung: Hao hụt tiền của, làm ăn vất vả.' },
      { name: 'Hại (Tai Hại)', isGood: false, sub: ['Tai Chí', 'Tử Tuyệt', 'Bệnh Lâm', 'Khẩu Thiệt'], meaning: 'Cung Hung: Dễ sinh lời qua tiếng lại, thị phi khẩu thiệt.' },
      { name: 'Bản (Bản Mệnh)', isGood: true, sub: ['Tài Chí', 'Đăng Khoa', 'Tiến Bảo', 'Hưng Vượng'], meaning: 'Cung Đại Cát: Nền tảng bản mệnh vững chắc, tiền tài tìm đến, gia nghiệp hưng vượng.' }
    ];

    // 1.3 Thước Lỗ Ban 38.8 cm (388 mm) — Âm Phần & Đồ Thờ (Đo Bàn thờ, Tủ thờ, Khung ảnh thờ, Mộ phần)
    const cycle388 = 388;
    const rem388 = ((mm % cycle388) + cycle388) % cycle388;
    const secLen388 = 388 / 10; // 38.8mm
    const idx388 = Math.min(9, Math.floor(rem388 / secLen388));
    const subIdx388 = Math.min(3, Math.floor((rem388 % secLen388) / (secLen388 / 4)));

    const SECS_388 = [
      { name: 'Đinh (Phúc Đinh)', isGood: true, sub: ['Phúc Tinh', 'Đỗ Đạt', 'Tài Vượng', 'Đăng Khoa'], meaning: 'Cung Đại Cát: Sao Phúc chiếu mệnh, con cháu đỗ đạt, tài lộc hưng vượng.' },
      { name: 'Hại (Tổn Hại)', isGood: false, sub: ['Khẩu Thiệt', 'Lâm Bệnh', 'Tử Tuyệt', 'Tai Chí'], meaning: 'Cung Hung: Tránh dùng cho kích thước bàn thờ hay đồ tâm linh.' },
      { name: 'Vượng (Hưng Vượng)', isGood: true, sub: ['Thiên Đức', 'Hỷ Sự', 'Tiến Bảo', 'Thêm Phúc'], meaning: 'Cung Đại Cát: Có đức trời che chở, nhà nhiều chuyện vui mừng (hỷ sự), thêm phúc thêm lộc.' },
      { name: 'Khổ (Khổ Cực)', isGood: false, sub: ['Thất Thoát', 'Quan Quỷ', 'Kiếp Tài', 'Vô Tự'], meaning: 'Cung Hung: Chủ về vất vả, hao tổn tài lộc.' },
      { name: 'Nghĩa (Thuận Nghĩa)', isGood: true, sub: ['Đại Cát', 'Tài Vượng', 'Ích Lợi', 'Thiên Khố'], meaning: 'Cung Đại Cát: Kho trời mở rộng, đại cát đại lợi, gia đạo hiếu nghĩa.' },
      { name: 'Quan (Quan Quý)', isGood: true, sub: ['Phú Quý', 'Tiến Bảo', 'Hoành Tài', 'Thuận Khoa'], meaning: 'Cung Đại Cát: Gia tộc phát đường quan lộc, học hành và tài chính.' },
      { name: 'Tử (Suy Thoái)', isGood: false, sub: ['Ly Hương', 'Tử Biệt', 'Thoái Đinh', 'Thất Tài'], meaning: 'Cung Hung: Tuyệt đối tránh dùng khi đóng bàn thờ hoặc xây mộ phần.' },
      { name: 'Hưng (Hưng Thịnh)', isGood: true, sub: ['Đăng Khoa', 'Quý Tử', 'Thêm Đinh', 'Hưng Vượng'], meaning: 'Cung Đại Cát: Gia tộc hưng thịnh, con đàn cháu đống, làm ăn phát đạt.' },
      { name: 'Thất (Mất Mát)', isGood: false, sub: ['Cô Quả', 'Lao Chấp', 'Công Sự', 'Thoát Tài'], meaning: 'Cung Hung: Dễ hao hụt tiền bạc, tâm lý bất an.' },
      { name: 'Tài (Tài Lộc)', isGood: true, sub: ['Nghênh Phúc', 'Lục Hợp', 'Tiến Bảo', 'Tài Đức'], meaning: 'Cung Đại Cát: Đón phúc lộc, tài đức vẹn toàn, vạn sự hanh thông.' }
    ];

    const r522 = SECS_522[idx522];
    const r429 = SECS_429[idx429];
    const r388 = SECS_388[idx388];

    const goodCount = (r522.isGood ? 1 : 0) + (r429.isGood ? 1 : 0) + (r388.isGood ? 1 : 0);

    // Hàm kiểm tra nhanh 1 số đo testMm trên cả 3 thước
    const checkMmQuick = (testMm) => {
      const m522 = ((testMm % 522) + 522) % 522;
      const g522 = SECS_522[Math.min(7, Math.floor(m522 / (522 / 8)))].isGood;
      const m429 = ((testMm % 429) + 429) % 429;
      const g429 = SECS_429[Math.min(7, Math.floor(m429 / (429 / 8)))].isGood;
      const m388 = ((testMm % 388) + 388) % 388;
      const g388 = SECS_388[Math.min(9, Math.floor(m388 / (388 / 10)))].isGood;
      return { g522, g429, g388, all3: g522 && g429 && g388 };
    };

    // NÂNG CẤP 5: MÁY DÒ KHOẢNG ĐỎ CẢ 3 THƯỚC GẦN NHẤT QUANH SỐ ĐO ĐANG NHẬP (±300mm)
    const minScan = Math.max(20, mm - 300);
    const maxScan = mm + 300;
    const rawAll3Intervals = [];
    let curStart = null;
    for (let t = minScan; t <= maxScan; t++) {
      const st = checkMmQuick(t);
      if (st.all3) {
        if (curStart === null) curStart = t;
      } else if (curStart !== null) {
        if (t - 1 - curStart >= 4) {
          const midMm = Math.round((curStart + t - 1) / 2);
          rawAll3Intervals.push({
            startMm: curStart,
            endMm: t - 1,
            midMm,
            startCm: (curStart / 10).toFixed(1),
            endCm: ((t - 1) / 10).toFixed(1),
            dist: Math.min(Math.abs(mm - curStart), Math.abs(mm - (t - 1)), mm >= curStart && mm <= t - 1 ? 0 : 9999)
          });
        }
        curStart = null;
      }
    }
    if (curStart !== null && maxScan - curStart >= 4) {
      const midMm = Math.round((curStart + maxScan) / 2);
      rawAll3Intervals.push({
        startMm: curStart,
        endMm: maxScan,
        midMm,
        startCm: (curStart / 10).toFixed(1),
        endCm: (maxScan / 10).toFixed(1),
        dist: Math.min(Math.abs(mm - curStart), Math.abs(mm - maxScan), mm >= curStart && mm <= maxScan ? 0 : 9999)
      });
    }
    const nearestGoldenRanges = rawAll3Intervals.sort((a, b) => a.dist - b.dist).slice(0, 4);

    // Dải băng thước cuộn trực quan quanh số đo hiện tại (-40mm .. +40mm, bước 5mm)
    const visualTapeTicks = [];
    const baseTick = Math.max(10, Math.round(mm / 5) * 5);
    for (let offset = -40; offset <= 40; offset += 5) {
      const tVal = baseTick + offset;
      if (tVal >= 10) {
        const st = checkMmQuick(tVal);
        visualTapeTicks.push({
          mm: tVal,
          cmLabel: (tVal / 10).toFixed(1),
          isCurrent: Math.abs(tVal - mm) < 3,
          g522: st.g522,
          g429: st.g429,
          g388: st.g388,
          all3: st.all3
        });
      }
    }

    // Gợi ý kích thước "Đỏ cả 3 thước" phổ biến trong thực tế
    const goldenSizes = [
      { mm: 610, label: '61 cm (610mm)', use: 'Cửa sổ nhỏ / Tủ đầu giường / Bàn thờ treo nhỏ' },
      { mm: 680, label: '68 cm (680mm)', use: 'Cửa phòng phụ / Chiều sâu bàn làm việc / Bàn thờ' },
      { mm: 810, label: '81 cm (810mm)', use: 'Cửa thông phòng chuẩn đẹp nhất / Bàn bếp / Bàn thờ' },
      { mm: 890, label: '89 cm (890mm)', use: 'Cửa phòng ngủ lớn / Cửa chính 1 cánh / Tủ thờ' },
      { mm: 1070, label: '107 cm (1070mm)', use: 'Cửa chính lớn / Bàn thờ gia tiên / Bàn làm việc' },
      { mm: 1270, label: '127 cm (1270mm)', use: 'Bàn thờ lớn / Bàn giám đốc / Cửa 2 cánh lệch' },
      { mm: 1530, label: '153 cm (1530mm)', use: 'Bàn thờ đại tự / Cửa sổ đôi / Giường ngủ' },
      { mm: 1760, label: '176 cm (1760mm)', use: 'Cửa chính 2 cánh lớn / Bàn thờ gia tộc' },
      { mm: 2120, label: '212 cm (2120mm)', use: 'Chiều cao cửa đi chuẩn vàng / Cửa chính 2 cánh' },
      { mm: 2350, label: '235 cm (2350mm)', use: 'Cửa chính 4 cánh / Cổng nhà phố đại cát' }
    ];

    return {
      mm,
      cm,
      goodCount,
      nearestGoldenRanges,
      visualTapeTicks,
      overallBadge: goodCount === 3
        ? '🌟 ĐỎ CẢ 3 THƯỚC (Kích Thước Hoàng Kim Đại Cát!)'
        : (goodCount === 2 ? '✅ ĐỎ 2/3 THƯỚC (Dùng Tốt Theo Đúng Hạng Mục)' : (goodCount === 1 ? '⚖️ ĐỎ 1/3 THƯỚC (Chỉ Dùng Cho Hạng Mục Đỏ)' : '⚠️ ĐEN CẢ 3 THƯỚC (Nên Dịch Chuyển Sang Số Đo Đẹp Bên Dưới)')),
      rulers: [
        {
          id: 'r522',
          title: '1. Thước Lỗ Ban 52.2 cm (Thông Thủy — Đo Lọt Lòng Cửa Đi, Cửa Sổ, Ô Thoáng)',
          useFor: 'Đo khoảng không lọt sáng / lọt gió của Cửa chính, Cửa phòng ngủ, Cửa sổ, Hành lang.',
          cungName: r522.name,
          subCungName: r522.sub[subIdx522],
          isGood: r522.isGood,
          badge: r522.isGood ? `🔴 CUNG ĐỎ (ĐẠI CÁT): ${r522.name.toUpperCase()} — ${r522.sub[subIdx522]}` : `⚫ CUNG ĐEN (XẤU): ${r522.name.toUpperCase()} — ${r522.sub[subIdx522]}`,
          meaning: r522.meaning,
          allSegments: SECS_522.map((s, i) => ({ name: s.name, isGood: s.isGood, isCurrent: i === idx522 }))
        },
        {
          id: 'r429',
          title: '2. Thước Lỗ Ban 42.9 cm (Dương Trạch — Đo Bếp Nấu, Giường, Bàn Làm Việc, Bậc Tam Cấp)',
          useFor: 'Đo phủ bì các khối đặc nội thất: Chiều cao/rộng Bếp, Bàn làm việc, Giường ngủ, Tủ quần áo, Bậc cầu thang.',
          cungName: r429.name,
          subCungName: r429.sub[subIdx429],
          isGood: r429.isGood,
          badge: r429.isGood ? `🔴 CUNG ĐỎ (ĐẠI CÁT): ${r429.name.toUpperCase()} — ${r429.sub[subIdx429]}` : `⚫ CUNG ĐEN (XẤU): ${r429.name.toUpperCase()} — ${r429.sub[subIdx429]}`,
          meaning: r429.meaning,
          allSegments: SECS_429.map((s, i) => ({ name: s.name.split(' ')[0], isGood: s.isGood, isCurrent: i === idx429 }))
        },
        {
          id: 'r388',
          title: '3. Thước Lỗ Ban 38.8 cm (Âm Phần & Tâm Linh — Đo Bàn Thờ, Tủ Thờ, Khung Ảnh Thờ)',
          useFor: 'Đo kích thước Bàn thờ Gia tiên, Bàn thờ Thần Tài, Tủ thờ, Hoành phi câu đối, Mộ phần.',
          cungName: r388.name,
          subCungName: r388.sub[subIdx388],
          isGood: r388.isGood,
          badge: r388.isGood ? `🔴 CUNG ĐỎ (ĐẠI CÁT): ${r388.name.toUpperCase()} — ${r388.sub[subIdx388]}` : `⚫ CUNG ĐEN (XẤU): ${r388.name.toUpperCase()} — ${r388.sub[subIdx388]}`,
          meaning: r388.meaning,
          allSegments: SECS_388.map((s, i) => ({ name: s.name.split(' ')[0], isGood: s.isGood, isCurrent: i === idx388 }))
        }
      ],
      goldenSizes
    };
  }

  // 2. XEM TUỔI XÂY NHÀ, SỬA NHÀ, MUA ĐẤT (TAM TAI • KIM LÂU • HOANG ỐC • THÁI TUẾ) & MƯỢN TUỔI ĐỘNG THỔ
  function calculateHouseBuildingAge(bazi, tuvi, buildYearInput = 2026) {
    const buildYear = Number(buildYearInput) || 2026;
    const birthLunarYear = tuvi?.lunar?.year || bazi?.input?.year || 1990;
    const birthCanIdx = (birthLunarYear + 6) % 10;
    const birthChiIdx = (birthLunarYear + 8) % 12;
    const birthCanChi = `${CAN[birthCanIdx]} ${CHI[birthChiIdx]}`;

    // Hàm kiểm tra 1 tuổi âm lịch (birthYr) trong năm xây nhà (targetYr)
    const evalOneYear = (birthYr, targetYr) => {
      const lunarAge = Math.max(1, targetYr - birthYr + 1); // Tuổi Mụ (Tuổi Âm lịch)
      const bChiIdx = (birthYr + 8) % 12;
      const bChi = CHI[bChiIdx];
      const tCanIdx = (targetYr + 6) % 10;
      const tChiIdx = (targetYr + 8) % 12;
      const tChi = CHI[tChiIdx];
      const tCanChi = `${CAN[tCanIdx]} ${tChi}`;

      // 1. Kim Lâu (Tuổi mụ chia 9 dư 1, 3, 6, 8)
      const rem9 = lunarAge % 9;
      let kimLau = { isBad: false, type: 'Không phạm Kim Lâu', desc: 'Tuổi đẹp, không phạm hạn Kim Lâu.' };
      if (rem9 === 1) kimLau = { isBad: true, type: 'Phạm Kim Lâu Thân (Dư 1)', desc: 'Kỵ bản thân gia chủ dễ vất vả, ốm đau khi tự đứng tên động thổ.' };
      else if (rem9 === 3) kimLau = { isBad: true, type: 'Phạm Kim Lâu Thê (Dư 3)', desc: 'Dễ gây bất hòa hoặc ảnh hưởng sức khỏe người phối ngẫu (vợ/chồng).' };
      else if (rem9 === 6) kimLau = { isBad: true, type: 'Phạm Kim Lâu Tử (Dư 6)', desc: 'Không thuận lợi cho con cái trong gia đình nếu tự động thổ.' };
      else if (rem9 === 8) kimLau = { isBad: true, type: 'Phạm Kim Lâu Lục Súc (Dư 8)', desc: 'Ảnh hưởng tài chính, vật nuôi và việc kinh doanh tại gia.' };

      // 2. Hoang Ốc (Khởi theo tuổi chẵn chục: 10->1, 20->2, 30->3, 40->4, 50->5, 60->6)
      const tens = Math.floor(lunarAge / 10);
      const units = lunarAge % 10;
      const hoangOcIdx = ((tens + units - 1) % 6 + 6) % 6 + 1;
      const HOANG_OC_MAP = {
        1: { name: '1. Nhất Cát (Đại Cát)', isBad: false, desc: '“Nhất Cát an cư, thông vạn sự” — Làm nhà tuổi này cực tốt, mọi việc hanh thông, gia đạo an lành.' },
        2: { name: '2. Nhị Nghi (Đại Cát)', isGood: true, isBad: false, desc: '“Nhị Nghi tấn thất địa sinh tài” — Làm nhà tuổi này vượng tài lộc, giàu có hưng thịnh.' },
        3: { name: '3. Tam Địa Sát (Phạm Hung)', isBad: true, desc: '“Tam sát nhân do giai đắc mệnh” — Phạm Tam Địa Sát, gia chủ dễ hao tổn sức khỏe nếu tự động thổ.' },
        4: { name: '4. Tứ Tấn Tài (Đại Cát)', isBad: false, desc: '“Tứ Tấn Tài chi phước lộc lai” — Làm nhà tuổi này phúc lộc tự tìm đến, làm ăn phát đạt.' },
        5: { name: '5. Ngũ Thọ Tử (Phạm Hung)', isBad: true, desc: '“Ngũ Tử ly thân phòng tử biệt” — Phạm Ngũ Thọ Tử, trong nhà dễ chia rẽ bất hòa.' },
        6: { name: '6. Lục Hoang Ốc (Phạm Hung)', isBad: true, desc: '“Lục ốc tạo gia bất khả thành” — Phạm Lục Hoang Ốc, làm nhà dễ trắc trở hao tài.' }
      };
      const hoangOc = HOANG_OC_MAP[hoangOcIdx];

      // 3. Tam Tai
      let tamTaiChis = [];
      if (['Thân', 'Tý', 'Thìn'].includes(bChi)) tamTaiChis = ['Dần', 'Mão', 'Thìn'];
      else if (['Dần', 'Ngọ', 'Tuất'].includes(bChi)) tamTaiChis = ['Thân', 'Dậu', 'Tuất'];
      else if (['Tỵ', 'Dậu', 'Sửu'].includes(bChi)) tamTaiChis = ['Hợi', 'Tý', 'Sửu'];
      else tamTaiChis = ['Tỵ', 'Ngọ', 'Mùi'];

      const isTamTai = tamTaiChis.includes(tChi);
      const tamTai = isTamTai
        ? { isBad: true, type: `Phạm Tam Tai (Năm ${tChi})`, desc: `Tuổi ${bChi} gặp hạn Tam Tai vào 3 năm ${tamTaiChis.join(' – ')}. Không nên tự đứng lễ động thổ lớn.` }
        : { isBad: false, type: 'Không phạm Tam Tai', desc: `Năm ${tCanChi} hoàn toàn thoát khỏi 3 năm Tam Tai (${tamTaiChis.join(' – ')}).` };

      // 4. Thái Tuế (Trực / Xung Thái Tuế)
      const isXungThaiTue = Math.abs(bChiIdx - tChiIdx) === 6;
      const isTrucThaiTue = bChiIdx === tChiIdx;
      const thaiTue = isXungThaiTue
        ? { isBad: true, type: `Xung Thái Tuế (${bChi} xung ${tChi})`, desc: 'Năm xung trực diện với tuổi, dễ có biến động lớn khi tháo dỡ xây dựng.' }
        : (isTrucThaiTue
          ? { isBad: false, type: `Năm Tuổi Trực Thái Tuế (${bChi})`, desc: 'Năm tuổi bản mệnh; nếu không phạm Kim Lâu & Hoang Ốc thì vẫn có thể sửa chữa nhỏ.' }
          : { isBad: false, type: 'Không Xung Thái Tuế', desc: 'Hòa hợp với Thái Tuế lưu niên.' });

      const badCount = (kimLau.isBad ? 1 : 0) + (hoangOc.isBad ? 1 : 0) + (tamTai.isBad ? 1 : 0);
      const isGoodToBuild = !kimLau.isBad && !hoangOc.isBad;

      return {
        birthYr,
        targetYr,
        targetCanChi: tCanChi,
        lunarAge,
        kimLau,
        hoangOc,
        tamTai,
        thaiTue,
        badCount,
        isGoodToBuild,
        verdictBadge: isGoodToBuild && !tamTai.isBad
          ? '🌟 ĐẠI CÁT ĐỘNG THỔ XÂY NHÀ (Cả 3 Tiêu Chí Đều Tốt)'
          : (isGoodToBuild ? '✅ ĐƯỢC TUỔI LÀM NHÀ (Không Phạm Kim Lâu & Hoang Ốc)' : '⚠️ NÊN MƯỢN TUỔI ĐỘNG THỔ (Hoặc Chờ Năm Đẹp)')
      };
    };

    const currentEval = evalOneYear(birthLunarYear, buildYear);

    // Lộ trình 10 năm xây nhà / mua đất (2025 - 2034) cho chính gia chủ
    const tenYearRoadmap = [];
    for (let yr = 2025; yr <= 2034; yr++) {
      tenYearRoadmap.push(evalOneYear(birthLunarYear, yr));
    }

    // Tìm Top 8 tuổi đẹp nhất để MƯỢN TUỔI ĐỘNG THỔ trong năm buildYear (sinh từ 1955 đến 2004, không phạm Kim Lâu, Hoang Ốc, Tam Tai, Xung Thái Tuế)
    const borrowCandidates = [];
    for (let byr = 1956; byr <= 2002; byr++) {
      const ev = evalOneYear(byr, buildYear);
      if (!ev.kimLau.isBad && !ev.hoangOc.isBad && !ev.tamTai.isBad && !ev.thaiTue.isBad) {
        const cIdx = (byr + 6) % 10;
        const chIdx = (byr + 8) % 12;
        borrowCandidates.push({
          birthYear: byr,
          canChi: `${CAN[cIdx]} ${CHI[chIdx]}`,
          lunarAge: ev.lunarAge,
          hoangOcName: ev.hoangOc.name,
          napAm: getNapAm(CAN[cIdx], CHI[chIdx]).name
        });
      }
    }

    return {
      birthLunarYear,
      birthCanChi,
      buildYear,
      currentEval,
      tenYearRoadmap,
      borrowCandidates: borrowCandidates.slice(0, 8),
      borrowGuide: `💡 **Cẩm nang "Mượn Tuổi Làm Nhà" dễ hiểu (Khi năm xây nhà bị phạm Kim Lâu / Hoang Ốc):**
• **Lưu ý quan trọng 1:** Nếu bạn chỉ **mua căn hộ chung cư / nhà xây sẵn** (không đập phá kết cấu chịu lực hay đào móng) thì **KHÔNG CẦN xem Kim Lâu – Hoang Ốc**, chỉ cần chọn ngày giờ tốt hợp Dụng Thần để Nhập Trạch!
• **Lưu ý quan trọng 2:** Nếu xây nhà mới hoặc cải tạo lớn mà năm **${buildYear}** phạm Kim Lâu / Hoang Ốc, bạn chỉ cần nhờ 1 người thân/bạn bè (ưu tiên Nam giới, khỏe mạnh, gia đạo êm ấm) thuộc **Danh sách Tuổi Đẹp Năm ${buildYear}** bên dưới đứng ra khấn và cuốc những nhát cuốc đầu tiên lúc Động Thổ, Đổ Mái và bước vào nhà trước lúc Nhập Trạch là hóa giải trọn vẹn 100%!`
    };
  }

  // 3. HUYỀN KHÔNG PHI TINH & VI TINH LẬP CỰC CHUYÊN SÂU (8 CHUYÊN ĐỀ THẨM THỊ HUYỀN KHÔNG: 24 SƠN HƯỚNG • 81 SONG TINH • 6 ĐẠI CÁCH CỤC • THÀNH MÔN QUYẾT • 4 TẦNG THỜI GIAN • LỤC SỰ NỘI CỤC • TAM ĐẠI SÁT KHÍ • MỆNH CHỦ PHỐI TINH)
  function calculateXuanKongFlyingStars(bazi, tuvi, periodNumInput = 9, dirKeyInput = 'Nam', extraOpts = {}) {
    const period = [6, 7, 8, 9, 1].includes(Number(periodNumInput)) ? Number(periodNumInput) : 9;
    const dung1 = bazi?.schools?.phuUc?.dungSingle || 'Hỏa';
    const hy1 = bazi?.schools?.phuUc?.hySingle || dung1;

    // =========================================================================
    // DỮ LIỆU CHUẨN 24 SƠN HƯỚNG HUYỀN KHÔNG (Mỗi sơn 15°, đủ Tam Nguyên Long & Âm Dương Thuận Nghịch)
    // =========================================================================
    const TWENTY_FOUR_MOUNTAINS = [
      { key: 'Nhâm', dirGroup: 'Bắc', luoshu: 1, sitKey: 'Bính', sitLuoshu: 9, sitDirGroup: 'Nam', yuanLong: 'Địa Nguyên Long', polarity: '+', startDeg: 337.5, endDeg: 352.5, midDeg: 345, desc: 'Dương Thủy • Địa Nguyên Long cung Khảm' },
      { key: 'Tý',   dirGroup: 'Bắc', luoshu: 1, sitKey: 'Ngọ',  sitLuoshu: 9, sitDirGroup: 'Nam', yuanLong: 'Thiên Nguyên Long', polarity: '-', startDeg: 352.5, endDeg: 7.5,   midDeg: 0,   desc: 'Âm Thủy • Thiên Nguyên Long chính Bắc' },
      { key: 'Quý',  dirGroup: 'Bắc', luoshu: 1, sitKey: 'Đinh', sitLuoshu: 9, sitDirGroup: 'Nam', yuanLong: 'Nhân Nguyên Long', polarity: '-', startDeg: 7.5,   endDeg: 22.5,  midDeg: 15,  desc: 'Âm Thủy • Nhân Nguyên Long cung Khảm' },

      { key: 'Sửu',  dirGroup: 'Đông Bắc', luoshu: 8, sitKey: 'Mùi',  sitLuoshu: 2, sitDirGroup: 'Tây Nam', yuanLong: 'Địa Nguyên Long', polarity: '-', startDeg: 22.5,  endDeg: 37.5,  midDeg: 30,  desc: 'Âm Thổ • Địa Nguyên Long cung Cấn' },
      { key: 'Cấn',  dirGroup: 'Đông Bắc', luoshu: 8, sitKey: 'Khôn', sitLuoshu: 2, sitDirGroup: 'Tây Nam', yuanLong: 'Thiên Nguyên Long', polarity: '+', startDeg: 37.5,  endDeg: 52.5,  midDeg: 45,  desc: 'Dương Thổ • Thiên Nguyên Long chính Đông Bắc' },
      { key: 'Dần',  dirGroup: 'Đông Bắc', luoshu: 8, sitKey: 'Thân', sitLuoshu: 2, sitDirGroup: 'Tây Nam', yuanLong: 'Nhân Nguyên Long', polarity: '+', startDeg: 52.5,  endDeg: 67.5,  midDeg: 60,  desc: 'Dương Mộc • Nhân Nguyên Long cung Cấn' },

      { key: 'Giáp', dirGroup: 'Đông', luoshu: 3, sitKey: 'Canh', sitLuoshu: 7, sitDirGroup: 'Tây', yuanLong: 'Địa Nguyên Long', polarity: '+', startDeg: 67.5,  endDeg: 82.5,  midDeg: 75,  desc: 'Dương Mộc • Địa Nguyên Long cung Chấn' },
      { key: 'Mão',  dirGroup: 'Đông', luoshu: 3, sitKey: 'Dậu',  sitLuoshu: 7, sitDirGroup: 'Tây', yuanLong: 'Thiên Nguyên Long', polarity: '-', startDeg: 82.5,  endDeg: 97.5,  midDeg: 90,  desc: 'Âm Mộc • Thiên Nguyên Long chính Đông' },
      { key: 'Ất',   dirGroup: 'Đông', luoshu: 3, sitKey: 'Tân',  sitLuoshu: 7, sitDirGroup: 'Tây', yuanLong: 'Nhân Nguyên Long', polarity: '-', startDeg: 97.5,  endDeg: 112.5, midDeg: 105, desc: 'Âm Mộc • Nhân Nguyên Long cung Chấn' },

      { key: 'Thìn', dirGroup: 'Đông Nam', luoshu: 4, sitKey: 'Tuất', sitLuoshu: 6, sitDirGroup: 'Tây Bắc', yuanLong: 'Địa Nguyên Long', polarity: '-', startDeg: 112.5, endDeg: 127.5, midDeg: 120, desc: 'Âm Thổ • Địa Nguyên Long cung Tốn' },
      { key: 'Tốn',  dirGroup: 'Đông Nam', luoshu: 4, sitKey: 'Càn',  sitLuoshu: 6, sitDirGroup: 'Tây Bắc', yuanLong: 'Thiên Nguyên Long', polarity: '+', startDeg: 127.5, endDeg: 142.5, midDeg: 135, desc: 'Dương Mộc • Thiên Nguyên Long chính Đông Nam' },
      { key: 'Tỵ',   dirGroup: 'Đông Nam', luoshu: 4, sitKey: 'Hợi',  sitLuoshu: 6, sitDirGroup: 'Tây Bắc', yuanLong: 'Nhân Nguyên Long', polarity: '+', startDeg: 142.5, endDeg: 157.5, midDeg: 150, desc: 'Dương Hỏa • Nhân Nguyên Long cung Tốn' },

      { key: 'Bính', dirGroup: 'Nam', luoshu: 9, sitKey: 'Nhâm', sitLuoshu: 1, sitDirGroup: 'Bắc', yuanLong: 'Địa Nguyên Long', polarity: '+', startDeg: 157.5, endDeg: 172.5, midDeg: 165, desc: 'Dương Hỏa • Địa Nguyên Long cung Ly' },
      { key: 'Ngọ',  dirGroup: 'Nam', luoshu: 9, sitKey: 'Tý',   sitLuoshu: 1, sitDirGroup: 'Bắc', yuanLong: 'Thiên Nguyên Long', polarity: '-', startDeg: 172.5, endDeg: 187.5, midDeg: 180, desc: 'Âm Hỏa • Thiên Nguyên Long chính Nam' },
      { key: 'Đinh', dirGroup: 'Nam', luoshu: 9, sitKey: 'Quý',  sitLuoshu: 1, sitDirGroup: 'Bắc', yuanLong: 'Nhân Nguyên Long', polarity: '-', startDeg: 187.5, endDeg: 202.5, midDeg: 195, desc: 'Âm Hỏa • Nhân Nguyên Long cung Ly' },

      { key: 'Mùi',  dirGroup: 'Tây Nam', luoshu: 2, sitKey: 'Sửu',  sitLuoshu: 8, sitDirGroup: 'Đông Bắc', yuanLong: 'Địa Nguyên Long', polarity: '-', startDeg: 202.5, endDeg: 217.5, midDeg: 210, desc: 'Âm Thổ • Địa Nguyên Long cung Khôn' },
      { key: 'Khôn', dirGroup: 'Tây Nam', luoshu: 2, sitKey: 'Cấn',  sitLuoshu: 8, sitDirGroup: 'Đông Bắc', yuanLong: 'Thiên Nguyên Long', polarity: '+', startDeg: 217.5, endDeg: 232.5, midDeg: 225, desc: 'Dương Thổ • Thiên Nguyên Long chính Tây Nam' },
      { key: 'Thân', dirGroup: 'Tây Nam', luoshu: 2, sitKey: 'Dần',  sitLuoshu: 8, sitDirGroup: 'Đông Bắc', yuanLong: 'Nhân Nguyên Long', polarity: '+', startDeg: 232.5, endDeg: 247.5, midDeg: 240, desc: 'Dương Kim • Nhân Nguyên Long cung Khôn' },

      { key: 'Canh', dirGroup: 'Tây', luoshu: 7, sitKey: 'Giáp', sitLuoshu: 3, sitDirGroup: 'Đông', yuanLong: 'Địa Nguyên Long', polarity: '+', startDeg: 247.5, endDeg: 262.5, midDeg: 255, desc: 'Dương Kim • Địa Nguyên Long cung Đoài' },
      { key: 'Dậu',  dirGroup: 'Tây', luoshu: 7, sitKey: 'Mão',  sitLuoshu: 3, sitDirGroup: 'Đông', yuanLong: 'Thiên Nguyên Long', polarity: '-', startDeg: 262.5, endDeg: 277.5, midDeg: 270, desc: 'Âm Kim • Thiên Nguyên Long chính Tây' },
      { key: 'Tân',  dirGroup: 'Tây', luoshu: 7, sitKey: 'Ất',   sitLuoshu: 3, sitDirGroup: 'Đông', yuanLong: 'Nhân Nguyên Long', polarity: '-', startDeg: 277.5, endDeg: 292.5, midDeg: 285, desc: 'Âm Kim • Nhân Nguyên Long cung Đoài' },

      { key: 'Tuất', dirGroup: 'Tây Bắc', luoshu: 6, sitKey: 'Thìn', sitLuoshu: 4, sitDirGroup: 'Đông Nam', yuanLong: 'Địa Nguyên Long', polarity: '-', startDeg: 292.5, endDeg: 307.5, midDeg: 300, desc: 'Âm Thổ • Địa Nguyên Long cung Càn' },
      { key: 'Càn',  dirGroup: 'Tây Bắc', luoshu: 6, sitKey: 'Tốn',  sitLuoshu: 4, sitDirGroup: 'Đông Nam', yuanLong: 'Thiên Nguyên Long', polarity: '+', startDeg: 307.5, endDeg: 322.5, midDeg: 315, desc: 'Dương Kim • Thiên Nguyên Long chính Tây Bắc' },
      { key: 'Hợi',  dirGroup: 'Tây Bắc', luoshu: 6, sitKey: 'Tỵ',   sitLuoshu: 4, sitDirGroup: 'Đông Nam', yuanLong: 'Nhân Nguyên Long', polarity: '+', startDeg: 322.5, endDeg: 337.5, midDeg: 330, desc: 'Dương Thủy • Nhân Nguyên Long cung Càn' }
    ];

    // Map mặc định từ 8 hướng sang Sơn chính giữa (Thiên Nguyên Long) hoặc Sơn Địa Nguyên Long
    const DEFAULT_MOUNTAIN_BY_DIR = {
      'Nam': 'Bính', 'Bắc': 'Nhâm', 'Đông': 'Giáp', 'Tây': 'Canh',
      'Đông Nam': 'Tốn', 'Tây Bắc': 'Càn', 'Đông Bắc': 'Cấn', 'Tây Nam': 'Khôn'
    };

    // Xác định Sơn Hướng và Độ số hiện tại
    let selectedMountainObj = null;
    let activeCompassDeg = null;

    if (extraOpts && extraOpts.compassDeg !== undefined && extraOpts.compassDeg !== null && extraOpts.compassDeg !== '') {
      activeCompassDeg = ((Number(extraOpts.compassDeg) % 360) + 360) % 360;
      selectedMountainObj = TWENTY_FOUR_MOUNTAINS.find(m => {
        if (m.key === 'Tý') return activeCompassDeg >= 352.5 || activeCompassDeg < 7.5;
        return activeCompassDeg >= m.startDeg && activeCompassDeg < m.endDeg;
      }) || TWENTY_FOUR_MOUNTAINS[12];
    } else if (extraOpts && extraOpts.mountainKey) {
      selectedMountainObj = TWENTY_FOUR_MOUNTAINS.find(m => m.key === extraOpts.mountainKey) || null;
    }

    if (!selectedMountainObj) {
      const mKey = DEFAULT_MOUNTAIN_BY_DIR[dirKeyInput] || 'Bính';
      selectedMountainObj = TWENTY_FOUR_MOUNTAINS.find(m => m.key === mKey) || TWENTY_FOUR_MOUNTAINS[12];
    }

    if (activeCompassDeg === null) {
      activeCompassDeg = selectedMountainObj.midDeg;
    }

    const dirKey = selectedMountainObj.dirGroup;
    const sitMountainObj = TWENTY_FOUR_MOUNTAINS.find(m => m.key === selectedMountainObj.sitKey) || TWENTY_FOUR_MOUNTAINS[0];

    // =========================================================================
    // PHẦN 1: KIỂM TRA CHÍNH HƯỚNG (HẠ QUÁI), KIÊM HƯỚNG (THẾ QUÁI) & TUYẾN KHÔNG VONG
    // =========================================================================
    const DAI_KHONG_VONG_ANGLES = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];
    const TIEU_KHONG_VONG_ANGLES = [7.5, 37.5, 52.5, 82.5, 97.5, 127.5, 142.5, 172.5, 187.5, 217.5, 232.5, 262.5, 277.5, 307.5, 322.5, 352.5];

    const angleDiff = (a, b) => {
      const d = Math.abs(a - b) % 360;
      return d > 180 ? 360 - d : d;
    };

    const nearDaiKV = DAI_KHONG_VONG_ANGLES.find(a => angleDiff(activeCompassDeg, a) <= 1.5);
    const nearTieuKV = TIEU_KHONG_VONG_ANGLES.find(a => angleDiff(activeCompassDeg, a) <= 1.2);
    const distFromCenter = angleDiff(activeCompassDeg, selectedMountainObj.midDeg);

    let compassStatus = {
      type: 'HA_QUAI',
      badge: '🟢 Chính Hướng Thuần Khiết (Hạ Quái Cát Lợi)',
      color: '#15803d',
      advice: `Độ số **${activeCompassDeg.toFixed(1)}°** nằm gọn trong tâm Sơn **${selectedMountainObj.key}** (lệch tâm chỉ ${distFromCenter.toFixed(1)}°). Luồng khí nạp vào cửa chính hoàn toàn thuần khiết, không bị pha tạp hay phạm Không Vong!`
    };

    if (nearDaiKV !== undefined) {
      compassStatus = {
        type: 'DAI_KHONG_VONG',
        badge: `🔴 CẢNH BÁO: Chạm Tuyến Đại Không Vong (${nearDaiKV}°)`,
        color: '#dc2626',
        advice: `Độ số **${activeCompassDeg.toFixed(1)}°** nằm sát ranh giới phân chia 2 Quái lớn (**${nearDaiKV}°**). Trong Huyền Không Vi Tinh, đây là tuyến "Khí Tạp Không Vong" dễ gây bất ổn tài chính và tâm lý. **Cách hóa giải không cần đập cửa:** Đặt 1 tấm thảm chùi chân màu hợp Dụng Thần (${dung1}) xoay lệch khoảng 5° về chính tâm Sơn **${selectedMountainObj.key} (${selectedMountainObj.midDeg}°)**, kết hợp treo 1 quả cầu Thạch Anh đa giác phía trên cửa để hội tụ lại luồng khí!`
      };
    } else if (nearTieuKV !== undefined) {
      compassStatus = {
        type: 'TIEU_KHONG_VONG',
        badge: `🟠 LƯU Ý: Sát Tuyến Tiểu Không Vong / Kiêm Hướng (${nearTieuKV}°)`,
        color: '#d97706',
        advice: `Độ số **${activeCompassDeg.toFixed(1)}°** nằm sát vạch giao nhau giữa 2 Sơn trong cùng một Quái (**${nearTieuKV}°**). Nhà bạn thuộc dạng **Kiêm Hướng nặng (Khởi Thế Quái)**. **Cách hóa giải:** Mở rộng cánh cửa phía Sơn **${selectedMountainObj.key}** nhiều hơn, đặt chậu cây xanh hoặc đèn chiếu sáng ở phía cần đón khí để dẫn dòng khí về đúng tâm sơn.`
      };
    } else if (distFromCenter > 4.5) {
      compassStatus = {
        type: 'KIEM_HUONG',
        badge: `🟡 Kiêm Hướng Nhẹ (Khởi Thế Quái — Lệch tâm ${distFromCenter.toFixed(1)}°)`,
        color: '#b45309',
        advice: `Độ số **${activeCompassDeg.toFixed(1)}°** lệch khỏi tâm sơn **${selectedMountainObj.key}** hơn 4.5° nên có hiện tượng **Kiêm Hướng (pha khoảng 20% khí của sơn bên cạnh)**. Vẫn sử dụng tốt, chỉ cần giữ khu vực Minh Đường trước cửa luôn sáng sủa, gọn gàng.`
      };
    }

    // Đường bay Lạc Thư chuẩn (9 ô hiển thị theo lưới 3x3: Đông Nam(4), Nam(9), Tây Nam(2), Đông(3), Trung(5), Tây(7), Đông Bắc(8), Bắc(1), Tây Bắc(6))
    const PALACE_LAYOUT = [
      { luoshu: 4, name: 'Đông Nam (Tốn)', short: 'Đông Nam', trigram: 'Tốn', el: 'Mộc', familyRole: 'Con gái trưởng (Trưởng Nữ)' },
      { luoshu: 9, name: 'Chính Nam (Ly)', short: 'Nam', trigram: 'Ly', el: 'Hỏa', familyRole: 'Con gái thứ (Trung Nữ)' },
      { luoshu: 2, name: 'Tây Nam (Khôn)', short: 'Tây Nam', trigram: 'Khôn', el: 'Thổ', familyRole: 'Người Mẹ / Nữ chủ nhân' },
      { luoshu: 3, name: 'Chính Đông (Chấn)', short: 'Đông', trigram: 'Chấn', el: 'Mộc', familyRole: 'Con trai trưởng (Trưởng Nam)' },
      { luoshu: 5, name: 'Trung Cung (Giữa Nhà)', short: 'Trung Cung', trigram: 'Trung Cung', el: 'Thổ', familyRole: 'Trái tim cả ngôi nhà (Thái Cực)' },
      { luoshu: 7, name: 'Chính Tây (Đoài)', short: 'Tây', trigram: 'Đoài', el: 'Kim', familyRole: 'Con gái út (Thiếu Nữ)' },
      { luoshu: 8, name: 'Đông Bắc (Cấn)', short: 'Đông Bắc', trigram: 'Cấn', el: 'Thổ', familyRole: 'Con trai út (Thiếu Nam)' },
      { luoshu: 1, name: 'Chính Bắc (Khảm)', short: 'Bắc', trigram: 'Khảm', el: 'Thủy', familyRole: 'Con trai thứ (Trung Nam)' },
      { luoshu: 6, name: 'Tây Bắc (Càn)', short: 'Tây Bắc', trigram: 'Càn', el: 'Kim', familyRole: 'Người Cha / Nam chủ nhân' }
    ];

    const flyStar = (centerVal, targetLuoshu, isForward = true) => {
      const offset = targetLuoshu - 5;
      const raw = isForward ? (centerVal + offset) : (centerVal - offset);
      return ((raw - 1) % 9 + 9) % 9 + 1;
    };

    // Quy tắc xác định Thuận (Dương +) hay Nghịch (Âm -) theo đúng Tam Nguyên Long của Thẩm Thị Huyền Không:
    // Khi sao S (1..9) nhập Trung Cung làm Sơn Tinh hoặc Hướng Tinh:
    // - Nếu S === 5: Lấy trực tiếp Âm/Dương của Sơn Tọa (cho Sơn Tinh) hoặc Sơn Hướng (cho Hướng Tinh).
    // - Nếu S !== 5: Tìm sơn có cùng Nguyên Long (Địa / Thiên / Nhân) nằm trong cung Lạc Thư số S, lấy Âm/Dương của sơn đó!
    const getStarFlightForward = (starVal, yuanLongType, fallbackMountainObj) => {
      if (starVal === 5) return fallbackMountainObj.polarity === '+';
      const matchM = TWENTY_FOUR_MOUNTAINS.find(m => m.luoshu === starVal && m.yuanLong === yuanLongType);
      return matchM ? (matchM.polarity === '+') : (starVal % 2 === 1);
    };

    const sitBaseStar = flyStar(period, sitMountainObj.luoshu, true);
    const faceBaseStar = flyStar(period, selectedMountainObj.luoshu, true);

    const sitForward = getStarFlightForward(sitBaseStar, sitMountainObj.yuanLong, sitMountainObj);
    const faceForward = getStarFlightForward(faceBaseStar, selectedMountainObj.yuanLong, selectedMountainObj);

    // =========================================================================
    // PHẦN 2: BỘ TỪ ĐIỂN GIẢI MÃ 81 TỔ HỢP SONG TINH (SƠN TINH × HƯỚNG TINH)
    // =========================================================================
    const SPECIAL_PAIR_DICT = {
      '1-4': { title: '🌟 1–4 Đồng Cung (Nhất Tứ Đồng Cung • Đại Phát Khoa Danh & Học Thuật)', rating: 'ĐẠI CÁT', color: '#15803d', meaning: 'Thủy (1) sinh Mộc (4): Cặp sao Văn Xương mạnh nhất trong Huyền Không! Ai ngồi học tập, làm việc, nghiên cứu hoặc sáng tạo ở ô này đều minh mẫn vượt bậc, thi cử đỗ đạt, thăng chức nhanh.', remedy: 'Đặt bàn làm việc, giá sách, tháp Văn Xương hoặc 4 cành trúc phú quý.' },
      '1-6': { title: '🌟 1–6 Cộng Tông (Thủy Kim Tương Sinh • Quý Nhân & Quyền Chức)', rating: 'ĐẠI CÁT', color: '#15803d', meaning: 'Kim (6) sinh Thủy (1) theo số Tiên Thiên Hà Đồ ("Nhất Lục Cộng Tông"): Chủ về trí tuệ sắc bén, được cấp trên nâng đỡ, vượng quan vận và tài chính.', remedy: 'Đặt bàn làm việc, quả cầu thạch anh trắng hoặc vật phẩm kim loại/thủy tinh.' },
      '8-9': { title: '🌟 8–9 Tương Phùng (Bát Cửu Gia Quan Tiến Lộc • Song Hỷ Lâm Môn)', rating: 'ĐẠI CÁT', color: '#15803d', meaning: 'Hỏa (9) sinh Thổ (8): Cặp sao đại phú quý kết nối hai Đại Vận 8 và 9! Vừa vượng tiền mặt, vừa vượng bất động sản, cưới hỏi và thêm con thêm cháu.', remedy: 'Bật đèn sáng, mở cửa đón khí, đặt két sắt hoặc tiểu cảnh nước động.' },
      '6-8': { title: '🌟 6–8 Phú Quý (Vũ Khúc Hội Tả Phụ • Vượng Điền Sản & Kinh Doanh)', rating: 'ĐẠI CÁT', color: '#15803d', meaning: 'Thổ (8) sinh Kim (6): Tổ hợp của các doanh nhân và nhà đầu tư bất động sản thành đạt, uy tín cao, dòng tiền vững chắc.', remedy: 'Đặt két sắt, tụ bảo bồn, hũ gạo tài lộc hoặc bàn làm việc.' },
      '9-9': { title: '🔥 9–9 Song Cửu Hội Tụ (Đương Vận Vương Tinh • Đinh Tài Lưỡng Vượng)', rating: 'ĐẠI CÁT', color: '#b45309', meaning: 'Hai sao Cửu Tử Hỏa hội tụ trong Đại Vận 9 (2024–2043): Cực vượng cả sức khỏe lẫn tiền tài, phát nhanh như vũ bão!', remedy: 'Giữ thông thoáng, đủ ánh sáng, đặt cây xanh hoặc bể cá kích tài.' },
      '1-9': { title: '☯️ 1–9 Thủy Hỏa Ký Tế (Âm Dương Hòa Hợp • Danh Tài Song Thu)', rating: 'CÁT LỢI', color: '#0f766e', meaning: 'Nhất Bạch Thủy (1) hội Cửu Tử Hỏa (9) tạo quẻ Thủy Hỏa Ký Tế: Cân bằng lý trí và nhiệt huyết, vượng ngoại giao và hỷ sự.', remedy: 'Đặt cây xanh ở giữa (Mộc thông quan Thủy – Hỏa) để vượng khí nhân đôi.' },
      '4-9': { title: '🔥 4–9 Mộc Hỏa Thông Minh (Văn Tài Rực Rỡ & Công Nghệ Sáng Tạo)', rating: 'CÁT LỢI', color: '#15803d', meaning: 'Tứ Lục Mộc (4) sinh Cửu Tử Hỏa (9): Tư duy xuất chúng, cực hợp người làm công nghệ, truyền thông, nghệ thuật, kinh doanh online.', remedy: 'Đặt đèn bàn làm việc, cây cảnh xanh tươi.' },
      '2-5': { title: '⛔ 2–5 Giao Gia (Nhị Ngũ Giao Gia • Đại Hung Sát Cần Hóa Giải)', rating: 'ĐẠI HUNG', color: '#dc2626', meaning: 'Nhị Hắc Bệnh Phù (2) gặp Ngũ Hoàng Đại Sát (5): Cặp sao hung hãn nhất trong Huyền Không, dễ gây ốm đau dai dẳng, mệt mỏi hoặc hao hụt tài sản nếu nằm ngủ hay đặt bếp ở đây.', remedy: 'Treo 1 Hồ Lô Đồng + Chuông gió 6 ống đồng (Kim tiết Thổ sát), tuyệt đối tránh màu đỏ/đèn nóng và không khoan đục.' },
      '3-7': { title: '⚠️ 3–7 Đấu Ngưu Sát (Xuyên Tâm Sát • Cẩn Trọng Tranh Chấp & Hao Tài)', rating: 'HUNG SÁT', color: '#dc2626', meaning: 'Thất Xích Kim (7) khắc Tam Bích Mộc (3): Dễ nảy sinh cãi vã, kiện tụng, bất đồng hoặc mất mát đồ đạc.', remedy: 'Đặt 1 bình nước tĩnh màu đen/xanh dương (Thủy thông quan: Kim sinh Thủy, Thủy sinh Mộc) để biến hung thành cát!' },
      '7-9': { title: '⚠️ 7–9 Hồi Lộc Chi Tai (Tiên Hậu Thiên Hỏa • Đề Phòng Nóng Nảy & Cháy Nổ)', rating: 'HUNG SÁT', color: '#d97706', meaning: 'Cửu Tử Hỏa (9) khắc Thất Xích Kim (7): Hỏa khí quá gắt, dễ gây nóng tính, cao huyết áp, viêm họng hoặc chập điện nếu đặt bếp ở đây.', remedy: 'Đặt chậu đất gốm sứ hoặc đá thạch anh vàng (Thổ thông quan: Hỏa sinh Thổ, Thổ sinh Kim).' },
      '2-3': { title: '⚠️ 2–3 Đấu Ngưu Sát (Mộc Khắc Thổ • Dễ Bất Hòa Trong Gia Đình)', rating: 'HUNG SÁT', color: '#d97706', meaning: 'Tam Bích Mộc (3) khắc Nhị Hắc Thổ (2): Dễ gây khẩu thiệt, căng thẳng giữa các thành viên trong nhà và đau dạ dày.', remedy: 'Trải thảm màu Đỏ/Hồng hoặc bật đèn ánh sáng ấm (Hỏa thông quan: Mộc sinh Hỏa, Hỏa sinh Thổ).' },
      '5-9': { title: '⛔ 5–9 Tử Hoàng Độc Dược (Hỏa Sinh Thổ Sát • Tránh Đầu Tư Mạo Hiểm)', rating: 'ĐẠI HUNG', color: '#dc2626', meaning: 'Cửu Tử Hỏa (9) tiếp thêm sức mạnh cho Ngũ Hoàng Đại Sát (5): Dễ dẫn đến quyết định nóng vội, ngộ độc thực phẩm hoặc viêm nhiễm.', remedy: 'Hóa giải bằng vật phẩm Đồng nguyên chất (Lục Đế Tiền, Hồ Lô Đồng) và giữ góc này thật tĩnh lặng.' }
    };

    const analyzeStarPair = (mStar, fStar) => {
      const key1 = `${Math.min(mStar, fStar)}-${Math.max(mStar, fStar)}`;
      const mMeta = FLYING_STAR_META[mStar];
      const fMeta = FLYING_STAR_META[fStar];

      if (SPECIAL_PAIR_DICT[key1]) {
        return {
          pairCode: `${mStar} – ${fStar}`,
          ...SPECIAL_PAIR_DICT[key1],
          mountStarName: mMeta.name,
          faceStarName: fMeta.name
        };
      }

      // Đánh giá tự động cho các cặp còn lại
      const isHighWealth = (fStar === 9 || fStar === 8 || fStar === 1);
      const isGoodHealth = (mStar === 9 || mStar === 8 || mStar === 1 || mStar === 6 || mStar === 4);
      const hasFiveOrTwo = (mStar === 5 || fStar === 5 || mStar === 2 || fStar === 2);

      if (hasFiveOrTwo) {
        return {
          pairCode: `${mStar} – ${fStar}`,
          title: `⚠️ Tổ Hợp ${mStar}–${fStar} (${mMeta.name.split(' ')[1]} Hội ${fMeta.name.split(' ')[1]} • Cần Hóa Sát)`,
          rating: 'CẦN HÓA GIẢI',
          color: '#d97706',
          meaning: `Có mặt sao Thổ sát (số 2 hoặc số 5) kết hợp cùng sao số ${mStar === 2 || mStar === 5 ? fStar : mStar}. Nếu dùng làm phòng ngủ hoặc chỗ ngồi lâu dễ gây uể oải, hao sức khỏe.`,
          remedy: 'Đặt vật phẩm hành Kim (Hồ lô đồng, chuông gió đồng 6 ống hoặc đồng xu cổ) để tiết giảm Thổ sát.'
        };
      }
      if (isHighWealth && isGoodHealth) {
        return {
          pairCode: `${mStar} – ${fStar}`,
          title: `🌟 Tổ Hợp ${mStar}–${fStar} (Đinh Tài Hòa Hợp • Cát Tinh Hội Tụ)`,
          rating: 'CÁT LỢI',
          color: '#15803d',
          meaning: `Sơn tinh số ${mStar} (${mMeta.el}) nâng đỡ sức khỏe và nhân đinh; Hướng tinh số ${fStar} (${fMeta.el}) thu hút dòng tiền và cơ hội thuận lợi.`,
          remedy: 'Giữ không gian thông thoáng, sạch sẽ, có thể đặt bàn làm việc hoặc giường ngủ đều tốt.'
        };
      }
      return {
        pairCode: `${mStar} – ${fStar}`,
        title: `⚖️ Tổ Hợp ${mStar}–${fStar} (Khí Trường Quân Bình • Bình Hòa Ổn Định)`,
        rating: 'BÌNH HÒA',
        color: '#0284c7',
        meaning: `Sơn tinh số ${mStar} (${mMeta.el}) đi cùng Hướng tinh số ${fStar} (${fMeta.el}). Phù hợp làm phòng sinh hoạt chung, phòng đọc sách hoặc lối đi.`,
        remedy: 'Bố trí ánh sáng dịu nhẹ, màu sắc hài hòa theo Dụng Thần Bát Tự của gia chủ.'
      };
    };

    // Tính năm & tháng Lưu Niên / Lưu Nguyệt cho Phần 5 & Phần 7
    const transitYear = Number(extraOpts?.transitYear) || 2026;
    const transitMonth = Math.max(1, Math.min(12, Number(extraOpts?.transitLunarMonth) || 8));

    // Sao Lưu Niên nhập Trung Cung (Năm 2026 = 1 Nhất Bạch; mỗi năm lùi 1 số)
    let annualCenterStar = ((2027 - transitYear) % 9 + 9) % 9;
    if (annualCenterStar === 0) annualCenterStar = 9;

    // Sao Lưu Nguyệt nhập Trung Cung (Khẩu quyết: Tý Ngọ Mão Dậu Bát Bạch(8) tháng Giêng; Thìn Tuất Sửu Mùi Ngũ Hoàng(5) tháng Giêng; Dần Thân Tỵ Hợi Nhị Hắc(2) tháng Giêng; mỗi tháng lùi 1 số)
    const yrChiIdx = (transitYear + 8) % 12; // 0:Tý, 1:Sửu, 2:Dần...
    let month1Center = 2;
    if ([0, 3, 6, 9].includes(yrChiIdx)) month1Center = 8;
    else if ([1, 4, 7, 10].includes(yrChiIdx)) month1Center = 5;
    let monthlyCenterStar = ((month1Center - (transitMonth - 1) - 1) % 9 + 9) % 9 + 1;

    // Lập 9 Ô Bàn Cửu Cung Huyền Không Chi Tiết
    const cells = PALACE_LAYOUT.map(p => {
      const baseStar = flyStar(period, p.luoshu, true);
      const mountainStar = flyStar(sitBaseStar, p.luoshu, sitForward);
      const facingStar = flyStar(faceBaseStar, p.luoshu, faceForward);
      const annualStar = flyStar(annualCenterStar, p.luoshu, true);
      const monthlyStar = flyStar(monthlyCenterStar, p.luoshu, true);

      const faceMeta = FLYING_STAR_META[facingStar];
      const mountMeta = FLYING_STAR_META[mountainStar];
      const pairAnalysis = analyzeStarPair(mountainStar, facingStar);

      const isFacePalace = (p.luoshu === selectedMountainObj.luoshu);
      const isSitPalace = (p.luoshu === sitMountainObj.luoshu);

      let cellHighlight = '';
      if (facingStar === period && mountainStar === period) {
        cellHighlight = `🌟 Song Tinh Hội Tụ (Đại Vượng Vận ${period})`;
      } else if (facingStar === period || facingStar === 1 || facingStar === 8) {
        cellHighlight = '💰 Vượng Tài Tinh (Tốt đặt Cửa / Phòng khách / Bàn làm việc)';
      } else if (mountainStar === period || mountainStar === 8 || mountainStar === 9) {
        cellHighlight = '⛰️ Vượng Nhân Đinh (Tốt đặt Phòng ngủ / Chỗ ngồi tựa lưng)';
      } else if (facingStar === 5 || mountainStar === 5 || facingStar === 2) {
        cellHighlight = '⚠️ Sao Sát Khí (Cần giữ tĩnh, đặt đồ Đồng / Chuông gió hóa giải)';
      } else {
        cellHighlight = '⚖️ Cung Bình Hòa (Giữ sạch sẽ, thông thoáng)';
      }

      const isSumTenFace = (baseStar + facingStar === 10);
      const isSumTenMount = (baseStar + mountainStar === 10);
      const isPhucNgam = (mountainStar === p.luoshu || facingStar === p.luoshu);
      const isPhanNgam = (mountainStar + p.luoshu === 10 || facingStar + p.luoshu === 10);

      return {
        ...p,
        baseStar,
        mountainStar,
        facingStar,
        annualStar,
        monthlyStar,
        isFacePalace,
        isSitPalace,
        faceMeta,
        mountMeta,
        pairAnalysis,
        isSumTenFace,
        isSumTenMount,
        isPhucNgam,
        isPhanNgam,
        cellHighlight
      };
    });

    const faceCell = cells.find(c => c.isFacePalace) || cells[1];
    const sitCell = cells.find(c => c.isSitPalace) || cells[7];

    // =========================================================================
    // PHẦN 3: QUÉT 6 ĐẠI CÁCH CỤC ĐẶC BIỆT CỦA HUYỀN KHÔNG VI TINH
    // =========================================================================
    let formationTitle = '';
    let formationDesc = '';
    let mainPatternType = 'GIAO_HOI';

    if (faceCell.facingStar === period && sitCell.mountainStar === period) {
      mainPatternType = 'VUONG_SON_VUONG_HUONG';
      formationTitle = `🌟 CÁCH CỤC: VƯỢNG SƠN VƯỢNG HƯỚNG (Đinh Tài Lưỡng Vượng Vận ${period})`;
      formationDesc = `Đỉnh cao của Huyền Không Phi Tinh! Sao Đương Vượng số **${period}** về đúng cả phương Hướng (**${selectedMountainObj.key} - ${dirKey}**) lẫn phương Tọa (**${sitMountainObj.key} - ${sitMountainObj.dirGroup}**). Ngôi nhà này vừa vượng tiền tài kinh doanh vừa vượng sức khỏe, nhân đinh và gia đạo.`;
    } else if (faceCell.facingStar === period && faceCell.mountainStar === period) {
      mainPatternType = 'SONG_TINH_DAO_HUONG';
      formationTitle = `💰 CÁCH CỤC: SONG TINH ĐÁO HƯỚNG (Đại Vượng Tiền Tài Trước Cửa Nhà)`;
      formationDesc = `Cả Sơn Tinh và Hướng Tinh Đương Vượng số **${period}** đều hội tụ tại **Cung Hướng (${selectedMountainObj.key} - ${dirKey})**! Để kích hoạt tối đa tài lộc, khu vực trước cửa chính / ban công cần có khoảng thoáng rộng (Minh Đường) và non bộ / bình phong nhỏ phía xa để vừa tụ tài vừa giữ đinh.`;
    } else if (sitCell.mountainStar === period && sitCell.facingStar === period) {
      mainPatternType = 'SONG_TINH_DAO_SON';
      formationTitle = `⛰️ CÁCH CỤC: SONG TINH ĐÁO SƠN (Vượng Hậu Phương & Sức Khỏe)`;
      formationDesc = `Cả hai sao Đương Vượng số **${period}** đều bay về phần **Tọa Nhà (Lưng nhà - Sơn ${sitMountainObj.key} hướng ${sitMountainObj.dirGroup})**. Gia đình rất có lộc về nhân đinh, sức khỏe và quý nhân ngầm. Nên bố trí phòng ngủ chính ở phía sau nhà, đồng thời đặt một bình nước tĩnh/bể cá nhỏ ở phía sau để kích hoạt tài tinh bị giam trên núi ("Hạ Thủy").`;
    } else if (sitCell.facingStar === period && faceCell.mountainStar === period) {
      mainPatternType = 'THUONG_SON_HA_THUY';
      formationTitle = `🔄 CÁCH CỤC: THƯỢNG SƠN HẠ THỦY (Cần Đảo Ngược Bố Cục Nội Thất Để Chuyển Hung Thành Cát)`;
      formationDesc = `Sao Tài Lộc (Hướng tinh ${period}) bay lên núi (Tọa nhà), còn sao Nhân Đinh (Sơn tinh ${period}) lại rơi xuống nước (Hướng nhà). **Bí quyết hóa giải cực hiệu quả:** Mở cửa phụ / cửa sổ lớn hoặc đặt bể cá ở phía sau lưng nhà (${sitMountainObj.dirGroup}), đồng thời đặt hòn non bộ / tủ kệ cao vững chãi ở gần cửa chính (${dirKey}) để thu đúng khí!`;
    } else {
      formationTitle = `⚖️ CÁCH CỤC: GIAO HỘI CHUYỂN KHÍ VẬN ${period} (Đắc Vận Tinh Tại Cung Tài Vị)`;
      formationDesc = `Trong Đại Vận ${period}, để ngôi nhà bứt phá tài lộc, bạn hãy ưu tiên mở cửa sổ, đặt bàn làm việc hoặc két sắt tại cung có **Hướng Tinh số 9 (Cửu Tử Hỏa)** và **số 1 (Nhất Bạch Thủy)** trên bảng 9 ô bên dưới!`;
    }

    // Kiểm tra Hợp Thập Toàn Cục (Tổng Vận + Hướng = 10 hoặc Vận + Sơn = 10 ở cả 9 cung)
    const isHopThapFacingAll = cells.every(c => c.isSumTenFace);
    const isHopThapMountAll = cells.every(c => c.isSumTenMount);
    // Kiểm tra Phụ Mẫu Tam Ban Quái (Mỗi ô đều chứa bộ 1-4-7, 2-5-8 hoặc 3-6-9)
    const isTamBanQuai = cells.every(c => {
      const s = [c.baseStar, c.mountainStar, c.facingStar].sort((a, b) => a - b).join('-');
      return s === '1-4-7' || s === '2-5-8' || s === '3-6-9';
    });
    // Kiểm tra Thất Tinh Đả Kiếp (Ly 9 - Chấn 3 - Càn 6 hoặc Khảm 1 - Tốn 4 - Đoài 7 có Hướng tinh tạo bộ 1-4-7 / 2-5-8 / 3-6-9 và Ly hoặc Khảm có sao 9)
    const cellLy = cells.find(c => c.luoshu === 9);
    const cellChan = cells.find(c => c.luoshu === 3);
    const cellCan = cells.find(c => c.luoshu === 6);
    const cellKham = cells.find(c => c.luoshu === 1);
    const cellTon = cells.find(c => c.luoshu === 4);
    const cellDoai = cells.find(c => c.luoshu === 7);

    const checkTriad = (a, b, c) => {
      const str = [a, b, c].sort((x, y) => x - y).join('-');
      return str === '1-4-7' || str === '2-5-8' || str === '3-6-9';
    };
    const isChinhDaKiep = checkTriad(cellLy.facingStar, cellChan.facingStar, cellCan.facingStar);
    const isPhoDaKiep = checkTriad(cellKham.facingStar, cellTon.facingStar, cellDoai.facingStar);
    const phucPhanCount = cells.filter(c => c.luoshu !== 5 && (c.isPhucNgam || c.isPhanNgam)).length;

    const specialFormations = [
      {
        id: 'main_pattern',
        name: '1. Thế Cục Chủ Đạo Toàn Nhà (Tọa – Hướng)',
        isMatched: true,
        badge: mainPatternType === 'THUONG_SON_HA_THUY' ? '⚠️ Cần Chuyển Hóa' : '🌟 Đã Xác Định',
        color: mainPatternType === 'THUONG_SON_HA_THUY' ? '#d97706' : '#15803d',
        desc: formationDesc
      },
      {
        id: 'hop_thap',
        name: '2. Cách Cục "Thiên Tâm Hợp Thập" (Tổng Sao = 10)',
        isMatched: isHopThapFacingAll || isHopThapMountAll,
        badge: (isHopThapFacingAll || isHopThapMountAll) ? '🏆 ĐẮC HỢP THẬP TOÀN CỤC!' : `Cục bộ (${cells.filter(c => c.isSumTenFace || c.isSumTenMount).length}/9 cung Hợp Thập)`,
        color: (isHopThapFacingAll || isHopThapMountAll) ? '#15803d' : '#0284c7',
        desc: (isHopThapFacingAll || isHopThapMountAll)
          ? `Chúc mừng! Ngôi nhà hướng **${selectedMountainObj.key}** của bạn đạt **Hợp Thập Toàn Cục** (${isHopThapFacingAll ? 'Vận tinh + Hướng tinh = 10 khắp 9 cung' : 'Vận tinh + Sơn tinh = 10 khắp 9 cung'}). Khí trường toàn nhà thông suốt không góc chết, gia chủ cực kỳ rộng mở về ngoại giao, nhân duyên và tài lộc bốn phương!`
          : `Trong nhà hiện có **${cells.filter(c => c.isSumTenFace || c.isSumTenMount).length} cung** đạt Hợp Thập cục bộ (tổng 2 sao bằng 10). Đặt bàn trà hoặc cây xanh tại các cung này giúp hòa giải bất đồng trong gia đình.`
      },
      {
        id: 'tam_ban_quai',
        name: '3. Cách Cục "Phụ Mẫu Tam Ban Quái" (1-4-7 • 2-5-8 • 3-6-9)',
        isMatched: isTamBanQuai,
        badge: isTamBanQuai ? '👑 ĐẮC TAM BAN QUÁI HIẾM CÓ!' : 'Không thuộc Tam Ban Quái',
        color: isTamBanQuai ? '#7c3aed' : '#64748b',
        desc: isTamBanQuai
          ? `Cực kỳ quý hiếm! Cả 9 cung trong nhà đều hội tụ đúng bộ 3 số **1-4-7, 2-5-8, 3-6-9** (Tam Ban Xảo Quái). Cách cục này tự động hóa giải mọi hung sát, giúp gia tộc hưng thịnh qua nhiều Đại Vận liên tiếp!`
          : `Cách cục Tam Ban Quái chỉ xuất hiện ở một số ít Sơn Hướng đặc biệt. Nhà bạn hiện vận hành theo quy luật Sinh – Vượng tiêu chuẩn của Đại Vận ${period}.`
      },
      {
        id: 'that_tinh_da_kiep',
        name: '4. Cách Cục "Thất Tinh Đả Kiếp" (Vay Mượn Khí Vận Tương Lai)',
        isMatched: isChinhDaKiep || isPhoDaKiep,
        badge: isChinhDaKiep ? '🔥 ĐẮC CHÍNH ĐẢ KIẾP (Ly–Chấn–Càn)!' : (isPhoDaKiep ? '✨ ĐẮC PHÓ ĐẢ KIẾP (Khảm–Tốn–Đoài)!' : 'Chưa hội đủ 3 cung Đả Kiếp'),
        color: (isChinhDaKiep || isPhoDaKiep) ? '#b45309' : '#64748b',
        desc: (isChinhDaKiep || isPhoDaKiep)
          ? `Tuyệt vời! Ba cung **${isChinhDaKiep ? 'Chính Nam (Ly) – Chính Đông (Chấn) – Tây Bắc (Càn)' : 'Chính Bắc (Khảm) – Đông Nam (Tốn) – Chính Tây (Đoài)'}** tạo thành tam giác năng lượng **Thất Tinh Đả Kiếp**. Chỉ cần giữ cả 3 góc này thông thoáng, sáng sủa và đặt 1 bình nước kích tài tại cung Hướng là dòng tiền bứt phá mạnh gấp bội!`
          : `Để mượn khí tương lai trong Vận 9, bạn hãy kích hoạt trực tiếp cung có **Hướng tinh số 1 (Nhất Bạch Thủy — Sinh khí tương lai)** đang đóng tại **${cells.find(c => c.facingStar === 1)?.name || 'Đông Nam'}**.`
      },
      {
        id: 'phuc_phan_ngam',
        name: '5. Kiểm Tra "Phục Ngâm & Phản Ngâm" (Khí Tắc Nghẽn Hoặc Đảo Ngược)',
        isMatched: phucPhanCount >= 4,
        badge: phucPhanCount >= 4 ? `⚠️ Có ${phucPhanCount} cung Phục/Phản Ngâm` : '🟢 Khí Lưu Thông Tốt (Ít Phục/Phản)',
        color: phucPhanCount >= 4 ? '#dc2626' : '#15803d',
        desc: phucPhanCount >= 4
          ? `Trong bàn tinh có **${phucPhanCount} cung** bị sao Sơn/Hướng bay trùng hoặc ngược hoàn toàn với Lạc Thư gốc (Phục Ngâm / Phản Ngâm). **Cách hóa giải đơn giản:** Không để đồ đạc bừa bộn ở hành lang và Trung Cung, treo chuông gió đồng ở các cung có sao 5 hoặc 2 để phá thế trì trệ.`
          : `Bàn tinh của nhà bạn thoát khỏi thế Phục Ngâm / Phản Ngâm toàn cục, dòng khí luân chuyển mượt mà giữa các phòng.`
      }
    ];

    // =========================================================================
    // PHẦN 4: PHÁP "THÀNH MÔN QUYẾT" (MỞ CỬA PHỤ / ĐẶT BỂ CÁ KÍCH TÀI NHANH GẤP ĐÔI)
    // =========================================================================
    // Thứ tự vòng tròn 8 cung Lạc Thư: Bắc(1) -> Đông Bắc(8) -> Đông(3) -> Đông Nam(4) -> Nam(9) -> Tây Nam(2) -> Tây(7) -> Tây Bắc(6)
    const RING_ORDER = [1, 8, 3, 4, 9, 2, 7, 6];
    const faceRingIdx = RING_ORDER.indexOf(selectedMountainObj.luoshu);
    const leftGateLuoshu = RING_ORDER[(faceRingIdx - 1 + 8) % 8];
    const rightGateLuoshu = RING_ORDER[(faceRingIdx + 1) % 8];

    const evalCastleGate = (gateLuoshu, sideLabel) => {
      const gateCell = cells.find(c => c.luoshu === gateLuoshu) || cells[0];
      const isGoodFacing = [period, 1, 8, 9].includes(gateCell.facingStar);
      return {
        sideLabel,
        palaceName: gateCell.name,
        shortDir: gateCell.short,
        baseStar: gateCell.baseStar,
        facingStar: gateCell.facingStar,
        mountainStar: gateCell.mountainStar,
        isChinhThanhMon: isGoodFacing,
        badge: isGoodFacing ? '🏆 CHÍNH THÀNH MÔN (Đắc Vượng Tinh — Đại Cát Kích Thủy)' : '⚖️ PHÓ THÀNH MÔN (Cung Phụ Trợ)',
        color: isGoodFacing ? '#15803d' : '#0284c7',
        advice: isGoodFacing
          ? `Góc **${gateCell.name}** có Hướng tinh **số ${gateCell.facingStar} (${gateCell.faceMeta.name})** cực vượng! Nếu mở cửa phụ, cửa sổ lớn hoặc đặt **Bể cá cảnh / Thác nước phong thủy** tại góc **${gateCell.short}** này sẽ kích hoạt dòng tiền nhanh không kém gì cửa chính!`
          : `Góc **${gateCell.name}** có Hướng tinh **số ${gateCell.facingStar}**. Nên giữ làm cửa sổ thông gió nhẹ nhàng, sạch sẽ, ưu tiên đặt bể cá ở cung Chính Thành Môn hoặc cung có Hướng tinh số 9.`
      };
    };

    const castleGateFormula = {
      facePalaceName: faceCell.name,
      gates: [
        evalCastleGate(leftGateLuoshu, 'Thành Môn Bên Trái Cung Hướng'),
        evalCastleGate(rightGateLuoshu, 'Thành Môn Bên Phải Cung Hướng')
      ],
      bestWaterPalace: cells.find(c => c.facingStar === period)?.name || faceCell.name
    };

    // =========================================================================
    // PHẦN 5: BÀN CỬU CUNG CHỒNG LỚP 4 TẦNG THỜI GIAN (VẬN • NIÊN • NGUYỆT)
    // =========================================================================
    const bestMonthCell = [...cells].sort((a, b) => {
      const scoreC = (c) => (c.facingStar === 9 ? 5 : (c.facingStar === 8 || c.facingStar === 1 ? 3 : 0)) + (c.annualStar === 9 || c.annualStar === 8 || c.annualStar === 1 ? 4 : (c.annualStar === 5 ? -5 : 0)) + (c.monthlyStar === 9 || c.monthlyStar === 8 || c.monthlyStar === 1 ? 3 : (c.monthlyStar === 5 ? -4 : 0));
      return scoreC(b) - scoreC(a);
    })[0];

    const dangerMonthCell = cells.find(c => c.annualStar === 5 || c.monthlyStar === 5) || cells[0];

    const fourLayerTimeGrid = {
      transitYear,
      transitMonth,
      annualCenterStar,
      monthlyCenterStar,
      bestMonthPalace: bestMonthCell.name,
      bestMonthReason: `Trong **Tháng ${transitMonth} ÂL năm ${transitYear}**, cung **${bestMonthCell.name}** hội tụ Hướng tinh gốc **số ${bestMonthCell.facingStar}**, Sao Năm **số ${bestMonthCell.annualStar}** và Sao Tháng **số ${bestMonthCell.monthlyStar}**! Ngồi làm việc hoặc bật đèn sáng tại góc này giúp chốt đơn, ký hợp đồng cực nhạy.`,
      dangerMonthPalace: dangerMonthCell.name,
      dangerMonthReason: `Cung **${dangerMonthCell.name}** đang có sao **Ngũ Hoàng (số 5)** của Năm/Tháng bay tới (Niên tinh ${dangerMonthCell.annualStar} • Nguyệt tinh ${dangerMonthCell.monthlyStar}). Trong tháng ${transitMonth} ÂL tuyệt đối tránh khoan tường, đóng đinh hoặc kê giường ngủ sát góc này.`
    };

    // =========================================================================
    // PHẦN 6: CHẨN ĐOÁN TƯƠNG TÁC "LỤC SỰ NỘI CỤC" (6 VỊ TRÍ TRỌNG YẾU TRONG NHÀ)
    // =========================================================================
    const defaultRooms = {
      door: dirKey,
      bedroom: sitMountainObj.dirGroup,
      kitchen: cells.find(c => c.facingStar === 4 || c.facingStar === 3)?.short || 'Đông',
      desk: cells.find(c => c.facingStar === 1 || c.facingStar === 9)?.short || 'Đông Nam',
      altar: sitMountainObj.dirGroup,
      toilet: cells.find(c => c.facingStar === 2 || c.facingStar === 5 || c.facingStar === 7)?.short || 'Tây'
    };
    const roomPlacements = { ...defaultRooms, ...(extraOpts?.roomPlacements || {}) };

    const evaluateRoomInPalace = (roomKey, roomTitle, icon, shortDir) => {
      const cell = cells.find(c => c.short === shortDir) || cells[0];
      const mS = cell.mountainStar;
      const fS = cell.facingStar;
      let score = 75;
      let verdict = 'Cát Lợi';
      let color = '#15803d';
      let detail = '';
      let remedy = '';

      if (roomKey === 'door') {
        if ([9, 1, 8].includes(fS)) {
          score = fS === 9 ? 98 : 90;
          verdict = '🌟 ĐẠI VƯỢNG NẠP KHÍ';
          detail = `Cửa chính mở tại **${cell.name}** đón trực tiếp **Hướng tinh số ${fS} (${cell.faceMeta.name})** — luồng khí giàu có nhất Đại Vận ${period} tràn vào nhà mỗi khi mở cửa!`;
          remedy = 'Trải thảm chào mừng sạch đẹp, giữ Minh Đường trước cửa thoáng sáng và có thể đặt tiểu cảnh nước nhỏ gần lối vào.';
        } else if ([5, 2].includes(fS)) {
          score = 55;
          verdict = '⚠️ CẦN HÓA SÁT CỬA CHÍNH';
          color = '#dc2626';
          detail = `Cửa chính đặt tại **${cell.name}** gặp **Hướng tinh số ${fS} (${cell.faceMeta.name})**, dễ mang theo khí mệt mỏi hoặc hao tài khi đóng mở cửa thường xuyên.`;
          remedy = 'Đặt tấm thảm màu Xám/Trắng (Kim) kèm 1 dây Lục Đế Tiền (6 đồng xu đồng) dưới thảm hoặc treo chuông gió đồng ở cửa để hóa giải 100% Thổ sát!';
        } else {
          score = 78;
          verdict = '⚖️ BÌNH HÒA ỔN ĐỊNH';
          color = '#0284c7';
          detail = `Cửa chính tại **${cell.name}** đón **Hướng tinh số ${fS} (${cell.faceMeta.name})**, mang lại nhịp sống yên bình, học thuật thuận lợi.`;
          remedy = 'Bật đèn hiên nhà sáng ấm vào buổi tối để tăng dương khí nạp vào nhà.';
        }
      } else if (roomKey === 'bedroom') {
        if ([9, 8, 1, 6, 4].includes(mS)) {
          score = (mS === 9 || mS === 8) ? 96 : 88;
          verdict = '🌟 ĐẠI CÁT NHÂN ĐINH & GIẤC NGỦ';
          detail = `Phòng ngủ đặt tại **${cell.name}** đắc **Sơn tinh số ${mS} (${cell.mountMeta.name})** chủ quản sức khỏe, giấc ngủ sâu, tình cảm vợ chồng mặn nồng và dễ đón tin vui con cái.`;
          remedy = 'Đầu giường nên kê tựa vào bức tường vững chãi, dùng chăn ga màu sắc dịu nhẹ hợp Dụng Thần (' + dung1 + ').';
        } else {
          score = 58;
          verdict = '⚠️ CẦN HÓA GIẢI SƠN TINH PHÒNG NGỦ';
          color = '#d97706';
          detail = `Phòng ngủ tại **${cell.name}** gặp **Sơn tinh số ${mS} (${cell.mountMeta.name})**, dễ làm giấc ngủ chập chờn hoặc hay đau mỏi vai gáy.`;
          remedy = 'Treo 1 quả Hồ Lô Đồng ở đầu giường để thu nạp bệnh khí, không để gương soi chiếu thẳng vào giường ngủ.';
        }
      } else if (roomKey === 'kitchen') {
        if ((mS === 7 && fS === 9) || (mS === 9 && fS === 7) || mS === 5 || fS === 5 || mS === 2 || fS === 2) {
          score = 56;
          verdict = '⚠️ KỴ HỎA VƯỢNG SINH SÁT';
          color = '#dc2626';
          detail = `Bếp nấu (Hỏa) đặt tại **${cell.name}** có cặp sao **${mS}–${fS}**. Lửa của bếp dễ kích hoạt Hỏa khắc Kim (7–9) hoặc Hỏa sinh Thổ sát (2, 5) gây nóng trong người, bất hòa.`;
          remedy = 'Đặt 1 hũ muối hạt khô hoặc bình gốm màu vàng đất (Thổ) cạnh khu vực bếp để trung hòa Hỏa khí quá gắt.';
        } else {
          score = 90;
          verdict = '✅ TÁO VỊ CÁT TƯỜNG';
          detail = `Bếp đặt tại **${cell.name}** (cặp sao **${mS}–${fS}**) rất hài hòa, giữ lửa ấm gia đạo và hỗ trợ tiêu hóa tốt cho cả gia đình.`;
          remedy = 'Giữ mặt bếp luôn sạch bóng, tránh để vòi nước rửa bát đối diện trực tiếp với họng bếp nấu (Thủy Hỏa xung).';
        }
      } else if (roomKey === 'desk') {
        if ([1, 4, 9, 8, 6].includes(fS)) {
          score = 95;
          verdict = '🌟 ĐẮC VĂN XƯƠNG & TÀI VỊ';
          detail = `Bàn làm việc / Két sắt tại **${cell.name}** đón **Hướng tinh số ${fS} (${cell.faceMeta.name})** — cực kỳ lợi cho trí tuệ, ký kết hợp đồng và tích lũy tài sản!`;
          remedy = 'Đặt 1 chậu cây thủy sinh nhỏ hoặc quả cầu thạch anh trên góc trái bàn làm việc (Thanh Long).';
        } else {
          score = 68;
          verdict = '⚖️ CẦN KÍCH HOẠT THÊM';
          color = '#0284c7';
          detail = `Bàn làm việc tại **${cell.name}** có Hướng tinh **số ${fS}**. Để tăng độ tập trung và tránh xao nhãng, cần bổ sung ánh sáng và vật phẩm trợ mệnh.`;
          remedy = 'Bật đèn bàn ánh sáng trắng/vàng ấm và ngồi quay lưng vào tường kiên cố.';
        }
      } else if (roomKey === 'altar') {
        if ([8, 9, 6, 1].includes(mS) && ![5, 2].includes(fS)) {
          score = 94;
          verdict = '🌟 LINH KHÍ TRANG NGHIÊM';
          detail = `Phòng thờ / Bàn thờ đặt tại **${cell.name}** đắc **Sơn tinh số ${mS}** thanh tịnh, trang nghiêm, gia tiên phù hộ độ trì đắc lực.`;
          remedy = 'Giữ không gian thờ tự tĩnh lặng, tránh đặt phía dưới nhà vệ sinh tầng trên hoặc sát tường bếp.';
        } else {
          score = 70;
          verdict = '⚖️ CẦN GIỮ TĨNH LẶNG';
          color = '#b45309';
          detail = `Bàn thờ tại **${cell.name}** có cặp sao **${mS}–${fS}**. Cần giữ sự thanh tịnh tối đa để ổn định trường khí tâm linh.`;
          remedy = 'Dùng đèn thờ ánh sáng vàng dịu và đặt cặp bình đồng / lục bình sứ cân đối hai bên bàn thờ.';
        }
      } else if (roomKey === 'toilet') {
        if ([2, 5, 3, 7].includes(mS) || [2, 5, 3, 7].includes(fS)) {
          score = 95;
          verdict = '🏆 ĐẠI CÁT "DĨ ĐỘC TRỊ ĐỘC" (Trấn Áp Hung Tinh)';
          detail = `Bí quyết vàng của Huyền Không: Nhà vệ sinh đặt tại **${cell.name}** (nơi có sao xấu **${mS}–${fS}**) lại là **CỰC TỐT**, vì nước xả và tính tĩnh âm của phòng vệ sinh giúp khóa chặt và cuốn trôi toàn bộ sát khí của sao số 2, 5, 3, 7!`;
          remedy = 'Luôn đóng nắp bồn cầu, bật quạt thông gió và đặt 1 bát muối đá hoặc cây trầu bà trong nhà vệ sinh.';
        } else if (mS === 9 || fS === 9) {
          score = 52;
          verdict = '⚠️ ĐÈ LÊN SAO VƯƠNG TINH VẬN 9';
          color = '#dc2626';
          detail = `Nhà vệ sinh tại **${cell.name}** vô tình đè lên **Sao Đương Vượng số 9 (Cửu Tử Hỏa)** của Đại Vận 9, làm suy giảm một phần tài khí hoặc sức khỏe.`;
          remedy = 'Luôn giữ nhà vệ sinh khô ráo, sạch thơm, treo 1 chậu cây xanh (Mộc hút Thủy sinh Hỏa) và luôn đóng kín cửa nhà vệ sinh!';
        } else {
          score = 80;
          verdict = '✅ VỊ TRÍ HỢP LÝ';
          color = '#0f766e';
          detail = `Nhà vệ sinh tại **${cell.name}** (cặp sao **${mS}–${fS}**) không phạm vào cung Đại Tài Lộc của nhà.`;
          remedy = 'Giữ thông thoáng, đặt tinh dầu sả chanh hoặc bát muối biển khô.';
        }
      }

      return { roomKey, roomTitle, icon, shortDir, palaceName: cell.name, mS, fS, score, verdict, color, detail, remedy };
    };

    const sixRoomsList = [
      evaluateRoomInPalace('door', '1. Cửa Chính / Ban Công Lớn', '🚪', roomPlacements.door),
      evaluateRoomInPalace('bedroom', '2. Phòng Ngủ Chính (Chủ Phòng)', '🛏️', roomPlacements.bedroom),
      evaluateRoomInPalace('kitchen', '3. Khu Vực Bếp Nấu (Táo Vị)', '🔥', roomPlacements.kitchen),
      evaluateRoomInPalace('desk', '4. Bàn Làm Việc & Két Sắt', '💻', roomPlacements.desk),
      evaluateRoomInPalace('altar', '5. Phòng Thờ / Bàn Thờ Gia Tiên', '🕯️', roomPlacements.altar),
      evaluateRoomInPalace('toilet', '6. Nhà Vệ Sinh / Kho Chứa Đồ', '🚿', roomPlacements.toilet)
    ];
    const sixRoomsAvgScore = Math.round(sixRoomsList.reduce((acc, r) => acc + r.score, 0) / sixRoomsList.length);

    // =========================================================================
    // PHẦN 7: BẢN ĐỒ CẢNH BÁO "TAM ĐẠI SÁT KHÍ LƯU NIÊN" KHI SỬA NHÀ / KHOAN TƯỜNG
    // =========================================================================
    // 1. Ngũ Hoàng Lưu Niên: Cung có annualStar === 5
    const nguHoangCell = cells.find(c => c.annualStar === 5) || cells[4];
    // 2. Nhị Hắc Bệnh Phù Lưu Niên: Cung có annualStar === 2
    const nhiHacCell = cells.find(c => c.annualStar === 2) || cells[0];
    // 3. Tam Sát Lưu Niên: Thân Tý Thìn (0,4,8) sát Nam; Dần Ngọ Tuất (2,6,10) sát Bắc; Tỵ Dậu Sửu (1,5,9) sát Đông; Hợi Mão Mùi (3,7,11) sát Tây
    let tamSatDir = 'Bắc';
    let tamSatDesc = 'Hợi • Tý • Sửu (Chính Bắc & Đông Bắc)';
    if ([0, 4, 8].includes(yrChiIdx)) { tamSatDir = 'Nam'; tamSatDesc = 'Tỵ • Ngọ • Mùi (Đông Nam, Chính Nam & Tây Nam)'; }
    else if ([2, 6, 10].includes(yrChiIdx)) { tamSatDir = 'Bắc'; tamSatDesc = 'Hợi • Tý • Sửu (Tây Bắc, Chính Bắc & Đông Bắc)'; }
    else if ([1, 5, 9].includes(yrChiIdx)) { tamSatDir = 'Đông'; tamSatDesc = 'Dần • Mão • Thìn (Đông Bắc, Chính Đông & Đông Nam)'; }
    else { tamSatDir = 'Tây'; tamSatDesc = 'Thân • Dậu • Tuất (Tây Nam, Chính Tây & Tây Bắc)'; }

    // 4. Thái Tuế & Tuế Phá Lưu Niên
    const CHI_TO_DIR_MAP = [
      { chi: 'Tý', dir: 'Bắc', oppChi: 'Ngọ', oppDir: 'Nam' },
      { chi: 'Sửu', dir: 'Đông Bắc', oppChi: 'Mùi', oppDir: 'Tây Nam' },
      { chi: 'Dần', dir: 'Đông Bắc', oppChi: 'Thân', oppDir: 'Tây Nam' },
      { chi: 'Mão', dir: 'Đông', oppChi: 'Dậu', oppDir: 'Tây' },
      { chi: 'Thìn', dir: 'Đông Nam', oppChi: 'Tuất', oppDir: 'Tây Bắc' },
      { chi: 'Tỵ', dir: 'Đông Nam', oppChi: 'Hợi', oppDir: 'Tây Bắc' },
      { chi: 'Ngọ', dir: 'Nam', oppChi: 'Tý', oppDir: 'Bắc' },
      { chi: 'Mùi', dir: 'Tây Nam', oppChi: 'Sửu', oppDir: 'Đông Bắc' },
      { chi: 'Thân', dir: 'Tây Nam', oppChi: 'Dần', oppDir: 'Đông Bắc' },
      { chi: 'Dậu', dir: 'Tây', oppChi: 'Mão', oppDir: 'Đông' },
      { chi: 'Tuất', dir: 'Tây Bắc', oppChi: 'Thìn', oppDir: 'Đông Nam' },
      { chi: 'Hợi', dir: 'Tây Bắc', oppChi: 'Tỵ', oppDir: 'Đông Nam' }
    ];
    const thaiTueInfo = CHI_TO_DIR_MAP[yrChiIdx];
    const yrCanChiStr = `${CAN[(transitYear + 6) % 10]} ${CHI[yrChiIdx]}`;

    const annualAfflictionsMap = {
      transitYear,
      yrCanChiStr,
      afflictions: [
        {
          name: '🌋 1. Ngũ Hoàng Đại Sát (Sao Số 5 Lưu Niên)',
          sector: nguHoangCell.name,
          shortDir: nguHoangCell.short,
          severity: 'CẤM ĐỘNG THỔ SỐ 1',
          color: '#dc2626',
          rule: `Năm **${transitYear} (${yrCanChiStr})**, sao Ngũ Hoàng đóng tại **${nguHoangCell.name}**. Tuyệt đối tránh đập tường, khoan cắt bê tông hoặc khởi công từ góc này trước.`,
          remedy: 'Treo 1 Chuông gió 6 ống đồng hoặc đặt Hũ muối đồng (An Nhẫn Thủy: 1 hũ thủy tinh muối hạt + nước + 6 đồng xu đồng) tại góc này suốt năm.'
        },
        {
          name: '⚔️ 2. Phương Tam Sát (Kiếp Sát • Tai Sát • Tuế Sát)',
          sector: `Phương ${tamSatDir} (${tamSatDesc})`,
          shortDir: tamSatDir,
          severity: 'KỴ ĐỘNG THỔ SAU LƯNG',
          color: '#d97706',
          rule: `Khẩu quyết: *"Muốn phát thì Đấu Tam Sát (nhìn về Tam Sát), nhưng tuyệt đối không Tọa/Động thổ tại Tam Sát"*. Không ngồi làm việc quay lưng về hướng **${tamSatDir}** hoặc đào bới góc **${tamSatDir}** trong năm ${transitYear}.`,
          remedy: 'Đặt bộ 3 Kỳ Lân Đồng nhỏ hoặc 3 chậu cây xanh vững chãi tại góc ' + tamSatDir + ' để trấn áp Tam Sát.'
        },
        {
          name: '🐉 3. Phương Thái Tuế & Tuế Phá (Xung Thái Tuế)',
          sector: `Thái Tuế tại ${thaiTueInfo.chi} (${thaiTueInfo.dir}) • Tuế Phá tại ${thaiTueInfo.oppChi} (${thaiTueInfo.oppDir})`,
          shortDir: thaiTueInfo.dir,
          severity: 'TRÁNH KHOAN ĐỤC ỒN ÀO',
          color: '#b45309',
          rule: `*"Thái Tuế đầu thượng bất khả động thổ"*: Góc **${thaiTueInfo.dir} (Sơn ${thaiTueInfo.chi})** là nơi Vua của năm ngự trị, góc đối diện **${thaiTueInfo.oppDir} (${thaiTueInfo.oppChi})** là Tuế Phá.`,
          remedy: 'Giữ góc ' + thaiTueInfo.dir + ' sạch sẽ, trang nghiêm; nếu bắt buộc phải sửa chữa trong nhà, hãy khởi công nhát búa đầu tiên ở các cung Cát Tinh (như cung có sao 8, 9, 1) trước rồi mới làm sang góc này!'
        },
        {
          name: '🩺 4. Nhị Hắc Bệnh Phù (Sao Số 2 Lưu Niên)',
          sector: nhiHacCell.name,
          shortDir: nhiHacCell.short,
          severity: 'LƯU Ý SỨC KHỎE',
          color: '#7c3aed',
          rule: `Năm **${transitYear}**, sao Nhị Hắc chủ về tiêu hóa, cảm cúm bay vào **${nhiHacCell.name}**. Người già và phụ nữ mang thai hạn chế nằm ngủ lâu tại góc này.`,
          remedy: 'Treo 1 quả Hồ Lô Đồng (hoặc Hồ lô gỗ tự nhiên) tại góc ' + nhiHacCell.short + ' để thu hút hết khí bệnh.'
        }
      ]
    };

    // =========================================================================
    // PHẦN 8: CÁ NHÂN HÓA "MỆNH CHỦ PHỐI PHI TINH" (LONG MẠCH CÁ NHÂN THEO DỤNG THẦN BÁT TỰ)
    // =========================================================================
    const personalPalaceRanking = cells
      .filter(c => c.luoshu !== 5)
      .map(c => {
        let pScore = 65;
        const reasons = [];

        // 1. Đối chiếu Ngũ hành Hướng Tinh & Sơn Tinh với 1 Dụng Thần & 1 Hỷ Thần Bát Tự
        if (c.faceMeta.el === dung1 || c.mountMeta.el === dung1) {
          pScore += 16;
          reasons.push(`Sao đóng tại cung mang hành **${dung1}** trùng khớp **1 Dụng Thần Bát Tự** của bạn`);
        } else if (c.faceMeta.el === hy1 || c.mountMeta.el === hy1) {
          pScore += 10;
          reasons.push(`Sao mang hành **${hy1}** tương trợ **1 Hỷ Thần Bát Tự**`);
        }

        // 2. Xét độ vượng của sao trong Đại Vận
        if (c.facingStar === period || c.mountainStar === period) {
          pScore += 14;
          reasons.push(`Đắc sao Đương Vượng **số ${period}** mạnh nhất Đại Vận`);
        } else if ([1, 8, 9, 4, 6].includes(c.facingStar) && [1, 8, 9, 4, 6].includes(c.mountainStar)) {
          pScore += 8;
          reasons.push(`Hội tụ cặp Cát Tinh **${c.mountainStar}–${c.facingStar}** sáng sủa`);
        }

        if (c.mountainStar === 5 || c.facingStar === 5 || c.mountainStar === 2 || c.facingStar === 2) {
          pScore -= 18;
          reasons.push(`Có sao Thổ sát (2 hoặc 5) nên cần hóa giải trước khi ngồi lâu`);
        }

        pScore = Math.max(40, Math.min(99, pScore));
        return {
          name: c.name,
          short: c.short,
          familyRole: c.familyRole,
          mountainStar: c.mountainStar,
          facingStar: c.facingStar,
          mountEl: c.mountMeta.el,
          faceEl: c.faceMeta.el,
          pScore,
          reasons: reasons.join(' • ') || 'Khí trường ôn hòa, trung tính với bản mệnh.',
          bestUse: pScore >= 85
            ? '🏆 LONG MẠCH CÁ NHÂN: Tốt số 1 để đặt Phòng ngủ riêng, Bàn làm việc hoặc Két sắt của bạn!'
            : (pScore >= 72 ? '✅ CUNG TRỢ MỆNH: Tốt để làm phòng khách, phòng đọc sách, góc thư giãn.' : '🛡️ CUNG CẦN TĨNH: Phù hợp làm kho, phòng phụ hoặc đặt vật phẩm Đồng hóa giải.')
        };
      })
      .sort((a, b) => b.pScore - a.pScore);

    return {
      period,
      periodLabel: period === 9 ? 'Đại Vận 9 (2024 – 2043 • Cửu Tử Hỏa Vương Tinh)' : (period === 8 ? 'Đại Vận 8 (2004 – 2023 • Bát Bạch Thổ)' : (period === 7 ? 'Đại Vận 7 (1984 – 2003 • Thất Xích Kim)' : (period === 1 ? 'Đại Vận 1 (2044 – 2063 • Nhất Bạch Thủy)' : 'Đại Vận 6 (1964 – 1983 • Lục Bạch Kim)'))),
      dirKey,
      orientationLabel: `Tọa ${sitMountainObj.key} (${sitMountainObj.dirGroup}) Hướng ${selectedMountainObj.key} (${dirKey}) — ${selectedMountainObj.yuanLong} (${activeCompassDeg.toFixed(1)}°)`,
      dungThan: dung1,
      hyThan: hy1,
      formationTitle,
      formationDesc,
      cells,
      // 8 Module Huyền Không Vi Tinh Chuyên Sâu:
      mountain24AndCompass: {
        all24Mountains: TWENTY_FOUR_MOUNTAINS,
        selectedMountain: selectedMountainObj,
        sitMountain: sitMountainObj,
        activeCompassDeg,
        sitForward,
        faceForward,
        compassStatus
      },
      eightyOneCombos: cells.map(c => ({
        palaceName: c.name,
        shortDir: c.short,
        isFacePalace: c.isFacePalace,
        isSitPalace: c.isSitPalace,
        baseStar: c.baseStar,
        mountainStar: c.mountainStar,
        facingStar: c.facingStar,
        ...c.pairAnalysis
      })),
      specialFormations,
      castleGateFormula,
      fourLayerTimeGrid,
      sixRoomsAuditor: {
        roomPlacements,
        sixRoomsList,
        sixRoomsAvgScore
      },
      annualAfflictionsMap,
      personalStarMatching: {
        dayMaster: `${bazi?.pillars?.day?.can || 'Giáp'} (${bazi?.pillars?.day?.canElement || 'Mộc'})`,
        dungThan: dung1,
        hyThan: hy1,
        topPalaces: personalPalaceRanking
      }
    };
  }


  // 4. PHONG THỦY LOAN ĐẦU — CHẨN ĐOÁN 20 THẾ NHÀ NGOẠI CẢNH & NỘI THẤT THỰC TẾ (FORM SCHOOL FENG SHUI)
  function calculateLoanDauDiagnostics(bazi, selectedIds = ['no_hau', 'xuyen_tam', 'xa_ngang']) {
    const dung1 = bazi?.schools?.phuUc?.dungSingle || 'Mộc';
    const remedyDung = KnowledgeBase.REMEDY_BY_ELEMENT[dung1];

    const ALL_LOAN_DAU_ITEMS = [
      // Nhóm 1: Ngoại Cảnh & Thế Đất
      {
        id: 'no_hau',
        catKey: 'ngoai_canh',
        category: '🌳 1. Ngoại Cảnh & Thế Đất',
        priority: '🌟 Thế Cát Tụ Tài',
        priorityRank: 3,
        isGood: true,
        scoreDelta: +10,
        title: '🌟 Đất / Nhà Nở Hậu (Phía sau rộng hơn phía trước)',
        symptom: 'Mặt tiền vừa phải nhưng càng đi vào trong càng rộng rãi như chiếc túi hồ lô.',
        remedy: 'Đây là thế đất "Tụ Khí Tàng Phong" cực tốt trong Phong Thủy Loan Đầu! Tiền bạc vào nhà dễ tích lũy thành tài sản lớn. Nên đặt két sắt hoặc phòng ngủ chính ở phần nở hậu phía sau.'
      },
      {
        id: 'minh_duong',
        catKey: 'ngoai_canh',
        category: '🌳 1. Ngoại Cảnh & Thế Đất',
        priority: '🌟 Thế Cát Tụ Tài',
        priorityRank: 3,
        isGood: true,
        scoreDelta: +10,
        title: '🌟 Minh Đường Rộng Thoáng (Trước cửa là sân rộng, công viên, hồ nước sạch)',
        symptom: 'Nhìn từ cửa chính hoặc ban công ra ngoài không bị tòa nhà sát vách chắn ngang, tầm nhìn thoáng đãng.',
        remedy: 'Đắc "Chu Tước Minh Đường": Khí trường nạp vào nhà dồi dào, gia chủ tư duy phóng khoáng, con đường tài lộc và ngoại giao rộng mở.'
      },
      {
        id: 'thanh_long_bach_ho',
        catKey: 'ngoai_canh',
        category: '🌳 1. Ngoại Cảnh & Thế Đất',
        priority: '🌟 Thế Cát Tụ Tài',
        priorityRank: 3,
        isGood: true,
        scoreDelta: +9,
        title: '🌟 Tả Thanh Long – Hữu Bạch Hổ Cân Xứng, Huyền Vũ Vững Chãi',
        symptom: 'Sau lưng nhà có tòa nhà cao hoặc thế đất vững làm điểm tựa (Huyền Vũ), hai bên trái phải có nhà bao bọc hài hòa.',
        remedy: 'Đắc "Tứ Linh Hội Tụ": Gia chủ có quý nhân che chở, sự nghiệp vững vàng, ít gặp sóng gió bất ngờ.'
      },
      {
        id: 'duong_dam',
        catKey: 'ngoai_canh',
        category: '🌳 1. Ngoại Cảnh & Thế Đất',
        priority: '🔥 Ưu Tiên Xử Lý Số 1',
        priorityRank: 1,
        isGood: false,
        scoreDelta: -12,
        title: '⚠️ Đường Đâm Thẳng Vào Cửa Chính / Ngõ Cụt (Thương Sát)',
        symptom: 'Con đường hoặc ngõ hẻm lao thẳng trực diện vào cửa nhà như mũi giáo (Trực Lộ Không Vong).',
        remedy: `**Cách hóa giải dễ làm:** Treo **Gương Bát Quái Lồi** hoặc phù **Sơn Hải Trấn** phía trên ngoài cửa; trồng một hàng cây trúc/cây xanh tán dày hoặc đặt cặp **Kỳ Lân / Tỳ Hưu đá** trước hiên để làm chậm và phân tán luồng xung khí.`
      },
      {
        id: 'goc_nhon',
        catKey: 'ngoai_canh',
        category: '🌳 1. Ngoại Cảnh & Thế Đất',
        priority: '🔥 Ưu Tiên Xử Lý Số 1',
        priorityRank: 1,
        isGood: false,
        scoreDelta: -10,
        title: '⚠️ Đối Diện Góc Nhọn Nhà Khác / Cột Điện / Cây To Chắn Giữa Cửa (Tiêm Xạ Sát)',
        symptom: 'Nhìn ra cửa chính hoặc ban công thấy góc tường sắc nhọn của tòa nhà đối diện chĩa thẳng vào, hoặc có cột điện/cây lớn đứng chắn ngay chính giữa cửa.',
        remedy: `**Cách hóa giải dễ làm:** Dùng rèm cửa dày (màu hợp Dụng Thần **${dung1}**: ${remedyDung.colors}), đặt một chậu cây lá tròn sum suê (như Kim Tiền, Đa Búp Đỏ) che đúng góc nhìn đó để chắn sát khí.`
      },
      {
        id: '反_cung_sat',
        catKey: 'ngoai_canh',
        category: '🌳 1. Ngoại Cảnh & Thế Đất',
        priority: '⚡ Ưu Tiên Trung Bình',
        priorityRank: 2,
        isGood: false,
        scoreDelta: -10,
        title: '⚠️ Đường Cong / Cầu Vượt Uốn Lưng Cánh Cung Chĩa Vào Nhà (Phản Cung Sát)',
        symptom: 'Con đường hoặc cầu vượt uốn cong mà phần lưng cong chĩa thẳng vào mặt tiền nhà như cánh cung giương tên.',
        remedy: `**Cách hóa giải dễ làm:** Đặt một **quả cầu đá Thạch Anh** hoặc chậu cây xanh lớn ở ban công/hiên nhà, kết hợp kéo rèm mỏng để giảm tốc độ luồng khí xoáy bên ngoài.`
      },
      {
        id: 'thien_斬_sat',
        catKey: 'ngoai_canh',
        category: '🌳 1. Ngoại Cảnh & Thế Đất',
        priority: '🔥 Ưu Tiên Xử Lý Số 1',
        priorityRank: 1,
        isGood: false,
        scoreDelta: -11,
        title: '⚠️ Khe Hở Hẹp Giữa 2 Tòa Nhà Cao Tầng Chiếu Thẳng Vào Cửa / Ban Công (Thiên Trảm Sát)',
        symptom: 'Nhìn từ cửa hoặc ban công ra thấy khe gió hẹp thẳng đứng giữa hai tòa cao ốc đối diện thổi mạnh vào nhà.',
        remedy: `**Cách hóa giải dễ làm:** Đặt **Hồ Lô Đồng** hoặc treo **Chuông gió 6 ống đồng** kết hợp trồng hàng cây xanh chắn gió tại ban công, hạn chế mở toang cửa kính khi gió lùa mạnh.`
      },
      {
        id: 'thop_hau',
        catKey: 'ngoai_canh',
        category: '🌳 1. Ngoại Cảnh & Thế Đất',
        priority: '⚡ Ưu Tiên Trung Bình',
        priorityRank: 2,
        isGood: false,
        scoreDelta: -9,
        title: '⚠️ Đất / Nhà Thóp Hậu Hoặc Khuyết Góc Lớn (Hình Chữ L / Khuyết Góc Tây Bắc, Đông Nam)',
        symptom: 'Mặt tiền rộng nhưng đuôi nhà thu hẹp lại, hoặc mặt bằng nhà bị khuyết mất một góc lớn.',
        remedy: `**Cách hóa giải dễ làm:** Lắp **gương phẳng lớn hoặc đèn chiếu sáng rực rỡ** tại bức tường bị khuyết/hẹp phía sau để mở rộng không gian thị giác và bù đắp trường khí cho góc bị thiếu.`
      },

      // Nhóm 2: Cửa Chính, Phòng Khách & Cầu Thang
      {
        id: 'xuyen_tam',
        catKey: 'cua_khach',
        category: '🚪 2. Cửa Chính & Phòng Khách',
        priority: '🔥 Ưu Tiên Xử Lý Số 1',
        priorityRank: 1,
        isGood: false,
        scoreDelta: -12,
        title: '⚠️ Cửa Chính Nhìn Thông Thẳng Ra Cửa Hậu / Ban Công (Xuyên Tâm Sát)',
        symptom: 'Vừa mở cửa chính bước vào là nhìn xuyên suốt ra tận ban công hoặc cửa sau mà không có vật cản.',
        remedy: `**Cách hóa giải dễ làm (Không cần đập phá):** Đặt một **vách ngăn CNC nghệ thuật (Bình phong)**, một kệ tủ trang trí thông thoáng hoặc một chậu cây lớn ở giữa lối đi để dòng khí uốn lượn nhẹ nhàng (Khúc Tắc Hữu Tình), giữ lại tài lộc trong nhà!`
      },
      {
        id: 'cau_thang',
        catKey: 'cua_khach',
        category: '🚪 2. Cửa Chính & Phòng Khách',
        priority: '🔥 Ưu Tiên Xử Lý Số 1',
        priorityRank: 1,
        isGood: false,
        scoreDelta: -10,
        title: '⚠️ Cầu Thang Đâm Thẳng Ra Cửa Chính Hoặc Đặt Ngay Chính Giữa Nhà',
        symptom: 'Chân cầu thang hướng thẳng ra cửa lớn khiến khí vừa vào nhà đã tuột xuống, hoặc cầu thang xoắn đặt đúng tâm nhà (Trung Cung).',
        remedy: `**Cách hóa giải dễ làm:** Đặt một tấm thảm dày màu hợp mệnh (**${remedyDung.colors}**) dưới chân cầu thang, dựng vách lam gỗ che hướng nhìn thẳng từ cửa vào bậc thang, và giữ gầm cầu thang luôn khô ráo sạch sẽ.`
      },
      {
        id: 'cua_chinh_wc',
        catKey: 'cua_khach',
        category: '🚪 2. Cửa Chính & Phòng Khách',
        priority: '🔥 Ưu Tiên Xử Lý Số 1',
        priorityRank: 1,
        isGood: false,
        scoreDelta: -11,
        title: '⚠️ Mở Cửa Chính Nhìn Thẳng Thấy Ngay Nhà Vệ Sinh (WC) Hoặc Bếp Nấu',
        symptom: 'Khách bước vào cửa chính là nhìn thấy ngay cửa туа-lét hoặc nhìn thẳng vào nồi niêu bếp nấu ("Khai môn kiến Táo, tiền tài đa hao").',
        remedy: `**Cách hóa giải dễ làm:** Treo rèm hạt gỗ hoặc dựng vách lam trang trí che tầm nhìn trực diện; luôn đóng kín cửa WC và đặt 1 chậu cây xanh lọc khí ở tiền sảnh.`
      },
      {
        id: 'sofa_khong_tua',
        catKey: 'cua_khach',
        category: '🚪 2. Cửa Chính & Phòng Khách',
        priority: '⚡ Ưu Tiên Trung Bình',
        priorityRank: 2,
        isGood: false,
        scoreDelta: -8,
        title: '⚠️ Ghế Sofa Phòng Khách Hoặc Bàn Làm Việc Quay Lưng Ra Cửa / Khoảng Trống',
        symptom: 'Ngồi ở ghế sofa hoặc bàn làm việc mà sau lưng là lối đi lại, cửa sổ lớn hoặc cửa ra vào (không có tường vững phía sau).',
        remedy: `**Cách hóa giải dễ làm:** Kê lại ghế sofa/bàn làm việc tựa lưng vào tường thực ("Tọa Thực Hướng Hư"); nếu không xoay được thì đặt một chiếc kệ tủ thấp hoặc bình phong vững chãi ngay sau lưng ghế.`
      },
      {
        id: 'khach_sang_sua',
        catKey: 'cua_khach',
        category: '🚪 2. Cửa Chính & Phòng Khách',
        priority: '🌟 Thế Cát Tụ Tài',
        priorityRank: 3,
        isGood: true,
        scoreDelta: +8,
        title: '🌟 Tiền Sảnh & Phòng Khách Sáng Sủa, Góc Tài Vị Quy Tụ Sạch Đẹp',
        symptom: 'Cửa chính mở ra thông thoáng, không chất đống giày dép bừa bộn, góc chéo từ cửa nhìn vào (Minh Tài Vị) sáng đẹp.',
        remedy: 'Đắc "Minh Đường Tụ Khí": Đặt thêm chậu Kim Tiền, Trúc Phú Quý hoặc Tụ Bảo Bồn tại góc chéo cửa chính để kích hoạt vượng tài tối đa.'
      },

      // Nhóm 3: Phòng Ngủ & Giường Ngủ
      {
        id: 'xa_ngang',
        catKey: 'phong_ngu',
        category: '🛏️ 3. Phòng Ngủ & Bàn Làm Việc',
        priority: '🔥 Ưu Tiên Xử Lý Số 1',
        priorityRank: 1,
        isGood: false,
        scoreDelta: -10,
        title: '⚠️ Xà Ngang (Dầm Trần Nhà) Đè Trên Giường Ngủ, Bàn Làm Việc Hoặc Bếp (Huyền Châm Sát)',
        symptom: 'Ngồi làm việc hoặc nằm ngủ nhìn lên trần thấy thanh dầm bê tông chạy ngang qua đầu hoặc ngực.',
        remedy: `**Cách hóa giải dễ làm:** Kê dịch giường/bàn ra khỏi vị trí dưới dầm; nếu phòng hẹp không dịch được thì làm **trần thạch cao phẳng che kín**, hoặc lắp đèn hắt sáng hướng lên trên kết hợp treo **2 quả Hồ Lô Đồng** ở hai đầu thanh dầm để nâng đỡ trường khí.`
      },
      {
        id: 'cua_doi_cua',
        catKey: 'phong_ngu',
        category: '🛏️ 3. Phòng Ngủ & Bàn Làm Việc',
        priority: '⚡ Ưu Tiên Trung Bình',
        priorityRank: 2,
        isGood: false,
        scoreDelta: -9,
        title: '⚠️ Hai Cửa Phòng Đối Diện Nhau Hoặc Cửa Nhà Vệ Sinh (WC) Chiếu Thẳng Giường Ngủ',
        symptom: 'Hai cửa phòng mở ra đối đầu nhau (Đấu Khẩu Sát dễ cãi vã) hoặc cửa WC nhìn thẳng vào giường ngủ/bàn ăn.',
        remedy: `**Cách hóa giải dễ làm:** Luôn đóng cửa WC khi không sử dụng, treo **rèm hạt gỗ hoặc rèm vải lửng** trước cửa WC, đặt một lọ tinh dầu sả chanh / đá muối Himalaya trong WC để hút ẩm và uế khí.`
      },
      {
        id: 'guong_chieu',
        catKey: 'phong_ngu',
        category: '🛏️ 3. Phòng Ngủ & Bàn Làm Việc',
        priority: '⚡ Ưu Tiên Trung Bình',
        priorityRank: 2,
        isGood: false,
        scoreDelta: -8,
        title: '⚠️ Gương Soi Lớn Hoặc Màn Hình TV Chiếu Thẳng Vào Giường Ngủ',
        symptom: 'Nằm trên giường nhìn thấy bóng mình trong gương (dễ giật mình, ngủ mê, vợ chồng bất đồng).',
        remedy: `**Cách hóa giải dễ làm:** Xoay gương sang hướng khác, dùng khăn phủ màn hình khi ngủ hoặc lắp gương vào mặt trong cánh tủ quần áo.`
      },
      {
        id: 'dau_giuong_wc',
        catKey: 'phong_ngu',
        category: '🛏️ 3. Phòng Ngủ & Bàn Làm Việc',
        priority: '🔥 Ưu Tiên Xử Lý Số 1',
        priorityRank: 1,
        isGood: false,
        scoreDelta: -10,
        title: '⚠️ Đầu Giường Ngủ Tựa Sát Vào Tường Nhà Vệ Sinh Hoặc Sau Lưng Bếp Nấu',
        symptom: 'Bức tường kê đầu giường bên kia là bồn cầu/ống nước xả (dễ đau đầu, mất ngủ) hoặc là bếp đun (Hỏa khí bức bối).',
        remedy: `**Cách hóa giải dễ làm:** Dịch chuyển đầu giường sang bức tường khác; nếu không thể đổi hướng, hãy kê một tủ đầu giường hoặc tấm đệm bọc dày cách tường 15–20cm và treo **1 quả Hồ Lô Đồng** ở đầu giường.`
      },

      // Nhóm 4: Phòng Bếp & Bàn Thờ Tâm Linh
      {
        id: 'bep_nguoc',
        catKey: 'bep_tho',
        category: '🔥 4. Phòng Bếp & Bàn Thờ',
        priority: '🔥 Ưu Tiên Xử Lý Số 1',
        priorityRank: 1,
        isGood: false,
        scoreDelta: -9,
        title: '⚠️ Bếp Nấu Đặt Sát Bồn Rửa Bát (Thủy Hỏa Xung) Hoặc Đối Diện Tủ Lạnh',
        symptom: 'Bếp từ/bếp ga nằm sát cạnh vòi nước (< 40cm) mà không có khoảng ngăn, hoặc mở cửa tủ lạnh phả thẳng vào bếp.',
        remedy: `**Cách hóa giải dễ làm:** Theo ngũ hành **"Thủy sinh Mộc, Mộc sinh Hỏa"**, bạn chỉ cần đặt một **chậu cây xanh nhỏ (như Trầu Bà), lọ gia vị màu xanh lá hoặc thớt gỗ sạch** ở khoảng giữa Bếp và Bồn rửa để làm cầu nối thông quan Thủy – Hỏa!`
      },
      {
        id: 'ban_tho_dong',
        catKey: 'bep_tho',
        category: '🔥 4. Phòng Bếp & Bàn Thờ',
        priority: '🔥 Ưu Tiên Xử Lý Số 1',
        priorityRank: 1,
        isGood: false,
        scoreDelta: -11,
        title: '⚠️ Bàn Thờ Tựa Lưng Tường WC / Bếp Hoặc Đặt Dưới Gầm Cầu Thang',
        symptom: 'Bàn thờ gia tiên bị tiếng động ồn ào, hơi ẩm nhà vệ sinh hoặc hỏa khí của bếp xâm phạm sự thanh tịnh.',
        remedy: `**Cách hóa giải dễ làm:** Bàn thờ cần sự tôn nghiêm tĩnh tại ("Tọa Cát Hướng Cát"). Nếu vách sau trót giáp WC/Bếp, hãy ốp thêm một lớp **vách gỗ hậu dày cách tường 5–10cm**, dán giấy trang kim vàng và đặt cặp **Lục Bình gốm sứ / Đồng** hai bên để trấn khí.`
      },
      {
        id: 'bep_toa_hung',
        catKey: 'bep_tho',
        category: '🔥 4. Phòng Bếp & Bàn Thờ',
        priority: '🌟 Thế Cát Tụ Tài',
        priorityRank: 3,
        isGood: true,
        scoreDelta: +9,
        title: '🌟 Bếp Nấu & Bàn Thờ Đặt Đúng Vị Trí Khô Ráo, Tôn Nghiêm ("Tọa Hung Hướng Cát")',
        symptom: 'Khu bếp sạch sẽ ấm cúng, không bị gió lùa thẳng vào bếp; bàn thờ đặt nơi cao ráo trang nghiêm.',
        remedy: 'Đắc "Táo Quân Quy Vị": Giữ lửa gia đình luôn êm ấm, sức khỏe tiêu hóa tốt và tài khố vững vàng.'
      }
    ];

    const activeSet = new Set(Array.isArray(selectedIds) ? selectedIds : ['no_hau', 'xuyen_tam', 'xa_ngang']);
    const selectedItems = ALL_LOAN_DAU_ITEMS
      .filter(item => activeSet.has(item.id))
      .sort((a, b) => a.priorityRank - b.priorityRank);

    let totalScore = 82;
    selectedItems.forEach(it => {
      totalScore += it.scoreDelta;
    });
    totalScore = Math.max(40, Math.min(99, totalScore));

    const categories = [
      { id: 'all', label: '🌟 Tất Cả (20 Thế)' },
      { id: 'ngoai_canh', label: '🌳 Ngoại Cảnh & Thế Đất (8)' },
      { id: 'cua_khach', label: '🚪 Cửa Chính & Phòng Khách (5)' },
      { id: 'phong_ngu', label: '🛏️ Phòng Ngủ & Bàn Làm Việc (4)' },
      { id: 'bep_tho', label: '🔥 Phòng Bếp & Bàn Thờ (3)' }
    ];

    return {
      totalScore,
      dungThan: dung1,
      categories,
      badge: totalScore >= 85
        ? '🌟 Phong Thủy Loan Đầu Đắc Cách (Tàng Phong Tụ Khí)'
        : (totalScore >= 70 ? '⚖️ Khí Trường Khá Tốt (Chỉ Cần Hóa Giải Nhẹ Các Điểm Đang Chọn)' : '⚠️ Có Điểm Nghẽn Loan Đầu (Nên Áp Dụng Ngay Mẹo Hóa Giải Bên Dưới)'),
      allItems: ALL_LOAN_DAU_ITEMS.map(it => ({
        ...it,
        isSelected: activeSet.has(it.id)
      })),
      selectedItems
    };
  }

  // 5. THỦY PHÁP TAM HỢP & MINH ĐƯỜNG TỤ THỦY (VÒNG 12 TRƯỜNG SINH THỦY PHÁP ĐẶT BỂ CÁ / CỔNG / TIỂU CẢNH)
  function calculateTamHopWaterFormula(bazi, tuvi, houseDirInput = 'Nam') {
    const houseDir = houseDirInput || 'Nam';
    const dung1 = bazi?.schools?.phuUc?.dungSingle || 'Thủy';
    const hy1 = bazi?.schools?.phuUc?.hySingle || 'Kim';

    // Tứ Đại Cục Thủy Pháp Tam Hợp theo hướng nhà
    const WATER_BUREAU_MAP = {
      'Nam': {
        bureauName: 'Hỏa Cục (Dần – Ngọ – Tuất)',
        startBranch: 'Dần',
        incomingWater: 'Phương Đông Bắc (Cấn – Dần: Thủy Trường Sinh) & Phương Chính Đông (Giáp – Mão: Thủy Quan Đới / Lâm Quan)',
        outgoingWater: 'Phương Tây Bắc (Càn – Tuất: Thủy Mộ Khố)',
        aquariumBestPos: 'Góc **Đông Bắc**, **Chính Đông** hoặc **Đông Nam** của phòng khách',
        avoidWaterPos: 'Tránh đặt bể cá lớn ở ngay **Chính Nam (Ngọ - Đào Hoa / Đế Vượng Hỏa)** dễ gây xung Thủy Hỏa.'
      },
      'Bắc': {
        bureauName: 'Thủy Cục (Thân – Tý – Thìn)',
        startBranch: 'Thân',
        incomingWater: 'Phương Tây Nam (Khôn – Thân: Thủy Trường Sinh) & Phương Chính Tây (Canh – Dậu: Thủy Mộc Dục / Quan Đới)',
        outgoingWater: 'Phương Đông Nam (Tốn – Thìn: Thủy Mộ Khố)',
        aquariumBestPos: 'Góc **Tây Nam**, **Chính Tây** hoặc **Chính Bắc** của phòng khách',
        avoidWaterPos: 'Tránh đặt nước động bẩn ở **Tây Bắc (Tuyệt/Thai)** hoặc **Đông Bắc**.'
      },
      'Đông': {
        bureauName: 'Mộc Cục (Hợi – Mão – Mùi)',
        startBranch: 'Hợi',
        incomingWater: 'Phương Tây Bắc (Càn – Hợi: Thủy Trường Sinh) & Phương Chính Bắc (Nhâm – Tý: Thủy Quan Đới / Lâm Quan)',
        outgoingWater: 'Phương Tây Nam (Khôn – Mùi: Thủy Mộ Khố)',
        aquariumBestPos: 'Góc **Chính Bắc**, **Tây Bắc**, **Đông Nam** hoặc **Chính Đông** của phòng khách',
        avoidWaterPos: 'Tránh đặt bể cá sát bếp nấu ở hướng Nam.'
      },
      'Tây': {
        bureauName: 'Kim Cục (Tỵ – Dậu – Sửu)',
        startBranch: 'Tỵ',
        incomingWater: 'Phương Đông Nam (Tốn – Tỵ: Thủy Trường Sinh) & Phương Chính Nam (Bính – Ngọ: Thủy Quan Đới / Lâm Quan)',
        outgoingWater: 'Phương Đông Bắc (Cấn – Sửu: Thủy Mộ Khố)',
        aquariumBestPos: 'Góc **Đông Nam**, **Tây Bắc** hoặc **Chính Bắc** của phòng khách',
        avoidWaterPos: 'Tránh đặt tiểu cảnh nước ở ngay giữa phòng ngủ.'
      },
      'Đông Nam': {
        bureauName: 'Thủy – Mộc Giao Hòa Cục (Khởi Thân – Hợi)',
        startBranch: 'Thân',
        incomingWater: 'Phương Chính Bắc (Khảm Thủy) & Phương Chính Đông (Chấn Mộc)',
        outgoingWater: 'Phương Đông Nam / Tây Nam (Mộ Khố)',
        aquariumBestPos: 'Góc **Đông Nam (Cung Tài Lộc)** hoặc **Chính Bắc (Cung Quan Lộc)**',
        avoidWaterPos: 'Tránh đặt nước ở góc Tây Nam (Khôn Thổ khắc Thủy).'
      },
      'Tây Bắc': {
        bureauName: 'Kim – Thủy Tương Sinh Cục (Khởi Tỵ)',
        startBranch: 'Tỵ',
        incomingWater: 'Phương Đông Nam & Phương Chính Tây',
        outgoingWater: 'Phương Đông Bắc (Sửu Mộ Khố)',
        aquariumBestPos: 'Góc **Chính Bắc** hoặc **Đông Nam** phòng khách',
        avoidWaterPos: 'Tránh đặt bể cá quá lớn ngay tại cung Tây Bắc (dễ làm hao Kim khí của người chủ gia đình).'
      },
      'Đông Bắc': {
        bureauName: 'Thổ – Kim Cục (Linh Thần Thủy Vận 9)',
        startBranch: 'Thân',
        incomingWater: 'Phương Chính Tây & Phương Tây Nam (Linh Thần Thủy Vận 9)',
        outgoingWater: 'Phương Đông Nam (Thìn Mộ Khố)',
        aquariumBestPos: 'Góc **Tây Nam** (Kích hoạt Linh Thần Thủy Đại Vận 9 cực vượng tài!) hoặc **Chính Đông**',
        avoidWaterPos: 'Tránh đặt nước dưới gầm cầu thang tối tăm.'
      },
      'Tây Nam': {
        bureauName: 'Khôn Thổ – Hỏa Vận 9 Cục (Khởi Dần)',
        startBranch: 'Dần',
        incomingWater: 'Phương Tây Nam & Phương Đông Bắc (Đón Thủy Linh Thần Vận 9)',
        outgoingWater: 'Phương Tây Bắc (Tuất Mộ Khố)',
        aquariumBestPos: 'Trước hiên/phòng khách phía **Tây Nam** hoặc **Đông Nam**',
        avoidWaterPos: 'Tránh để nước tù đọng không có máy lọc tuần hoàn.'
      }
    };

    const bureau = WATER_BUREAU_MAP[houseDir] || WATER_BUREAU_MAP['Nam'];

    // NÂNG CẤP 7: BẢNG 12 CUNG TRƯỜNG SINH THỦY PHÁP TRÊN 12 PHƯƠNG VỊ ĐỊA CHI
    const BRANCH_DIRECTION_LABELS = [
      { chi: 'Tý', dir: 'Chính Bắc (352.5°–7.5°)' },
      { chi: 'Sửu', dir: 'Đông Bắc thiên Bắc (22.5°–37.5°)' },
      { chi: 'Dần', dir: 'Đông Bắc thiên Đông (52.5°–67.5°)' },
      { chi: 'Mão', dir: 'Chính Đông (82.5°–97.5°)' },
      { chi: 'Thìn', dir: 'Đông Nam thiên Đông (112.5°–127.5°)' },
      { chi: 'Tỵ', dir: 'Đông Nam thiên Nam (142.5°–157.5°)' },
      { chi: 'Ngọ', dir: 'Chính Nam (172.5°–187.5°)' },
      { chi: 'Mùi', dir: 'Tây Nam thiên Nam (202.5°–217.5°)' },
      { chi: 'Thân', dir: 'Tây Nam thiên Tây (232.5°–247.5°)' },
      { chi: 'Dậu', dir: 'Chính Tây (262.5°–277.5°)' },
      { chi: 'Tuất', dir: 'Tây Bắc thiên Tây (292.5°–307.5°)' },
      { chi: 'Hợi', dir: 'Tây Bắc thiên Bắc (322.5°–337.5°)' }
    ];

    const TWELVE_WATER_STAGES = [
      { stage: '1. Trường Sinh', role: '🌟 THỦY LAI ĐẠI CÁT (Đón Nước Đến / Mở Cổng)', isGoodIncoming: true, isGoodOutgoing: false, color: '#15803d', meaning: 'Nước đến từ phương Trường Sinh chủ nhân đinh hưng vượng, tài lộc dồi dào, con cháu thông minh hiếu thảo.' },
      { stage: '2. Mộc Dục', role: '⚠️ KỴ NƯỚC ĐẾN (Đào Hoa Sát • Nên Cho Thoát Đi)', isGoodIncoming: false, isGoodOutgoing: true, color: '#d97706', meaning: 'Phương Mộc Dục kỵ đặt bể cá lớn hoặc cổng đón nước vì dễ sinh thị phi tình cảm, tiêu xài hoang phí.' },
      { stage: '3. Quan Đới', role: '🌟 THỦY LAI CÁT LỢI (Vượng Khoa Bảng & Tài Nhỏ)', isGoodIncoming: true, isGoodOutgoing: false, color: '#0f766e', meaning: 'Đặt nước hoặc mở lối đón khí tại Quan Đới giúp người trong nhà học hành tấn tới, thăng tiến nhanh.' },
      { stage: '4. Lâm Quan', role: '🌟 THỦY LAI ĐẠI CÁT (Tài Lộc Tự Tìm Đến)', isGoodIncoming: true, isGoodOutgoing: false, color: '#15803d', meaning: 'Cung Lâm Quan đón Thủy giúp sự nghiệp phát đạt vững vàng, tay trắng làm nên cơ đồ.' },
      { stage: '5. Đế Vượng', role: '🏆 THỦY LAI THƯỢNG CÁT (Vượng Phát Phú Quý Lớn)', isGoodIncoming: true, isGoodOutgoing: false, color: '#15803d', meaning: 'Đỉnh cao của tài khí! Mở cổng, đặt đài phun nước hoặc bể cá tại Đế Vượng giúp gia sản bùng nổ mạnh mẽ.' },
      { stage: '6. Suy', role: '⚖️ BÌNH HÒA (Có Thể Mở Lối Phụ Hoặc Thoát Nước)', isGoodIncoming: false, isGoodOutgoing: true, color: '#0284c7', meaning: 'Khí bắt đầu lắng dịu, phù hợp với lối đi nhỏ thanh tịnh, giữ nhà cửa yên ổn.' },
      { stage: '7. Bệnh', role: '⛔ KỴ ĐẶT NƯỚC ĐỘNG (Tránh Ốm Vặt & Mệt Mỏi)', isGoodIncoming: false, isGoodOutgoing: true, color: '#dc2626', meaning: 'Không nên đặt bể cá hay hòn non bộ tại phương Bệnh để tránh ảnh hưởng sức khỏe gia đình.' },
      { stage: '8. Tử', role: '⛔ KỴ ĐẶT NƯỚC ĐỘNG (Hao Tài • Chỉ Nên Thoát Nước)', isGoodIncoming: false, isGoodOutgoing: true, color: '#dc2626', meaning: 'Phương Tử cần giữ khô ráo, sạch sẽ; có thể bố trí đường ống thoát nước thải đi ra.' },
      { stage: '9. Mộ (Khố)', role: '🔒 THỦY KHỨ ĐẠI CÁT (Hướng Nước Thoát Đi Giữ Kho Tiền!)', isGoodIncoming: false, isGoodOutgoing: true, color: '#7c3aed', meaning: 'Nguyên tắc tối thượng của Thủy Pháp: Nước phải thoát ra ở phương Mộ Khố thì tiền vào nhà mới khóa chặt trong két, không bị thất thoát!' },
      { stage: '10. Tuyệt', role: '⛔ TUYỆT THỦY (Tuyệt Đối Không Đặt Bể Cá / Mở Cổng)', isGoodIncoming: false, isGoodOutgoing: true, color: '#dc2626', meaning: 'Chỉ dùng làm nơi đặt hố ga/đường thoát nước ngầm đi ra ngoài, tuyệt đối không đón nước từ đây vào.' },
      { stage: '11. Thai', role: '🌱 BÌNH HÒA (Nuôi Dưỡng Ý Tưởng Mới)', isGoodIncoming: false, isGoodOutgoing: false, color: '#64748b', meaning: 'Nên giữ yên tĩnh, trồng cây xanh nhỏ thay vì đặt bể nước lớn.' },
      { stage: '12. Dưỡng', role: '✨ TIỂU CÁT (Bồi Dưỡng Sinh Khí Chu Kỳ Mới)', isGoodIncoming: true, isGoodOutgoing: false, color: '#0f766e', meaning: 'Khí lành đang ấp ủ chuẩn bị bước sang Trường Sinh, đặt bình nước nhỏ hoặc cây thủy sinh rất tốt.' }
    ];

    const startChiIdx = Math.max(0, CHI.indexOf(bureau.startBranch || 'Dần'));
    const twelveStageWaterRing = TWELVE_WATER_STAGES.map((stObj, offset) => {
      const bInfo = BRANCH_DIRECTION_LABELS[(startChiIdx + offset) % 12];
      return {
        ...stObj,
        chi: bInfo.chi,
        dirLabel: bInfo.dir
      };
    });

    // Cẩm nang nuôi cá / đặt nước theo Dụng Thần của gia chủ
    const fishGuideByDung = {
      'Thủy': { shouldKeep: '🌟 ĐẠI LỢI (Dụng Thần là Thủy!)', count: '1, 6 hoặc 9 con cá', color: 'Cá màu Đen, Xanh lam, Trắng ánh bạc (Cá Rồng Ngân Long, Cá Koi trắng/đen, Cá Đĩa)', note: 'Bản mệnh bạn cần Thủy nhất nên đặt bể cá cảnh hoặc đài phun nước mini tại phòng khách sẽ kích hoạt tài lộc cực nhanh!' },
      'Mộc': { shouldKeep: '🌟 RẤT TỐT (Thủy sinh Mộc Dụng Thần!)', count: '3, 8 hoặc 1 con cá (kết hợp nhiều cây thủy sinh)', color: 'Cá màu Xanh, Đen hoặc Vàng kim kết hợp bể thủy sinh xanh mướt', note: 'Nước nuôi dưỡng cây thủy sinh (Thủy sinh Mộc) tạo thành máy phát năng lượng sống động cho Dụng Thần Mộc của bạn.' },
      'Kim': { shouldKeep: '✅ TỐT VỪA PHẢI (Kim sinh Thủy luân chuyển)', count: '4, 6 hoặc 9 con cá', color: 'Cá màu Trắng, Vàng Kim, Bạch Kim (Cá Koi Platinum, Kim Long)', note: 'Chọn bể cá hình tròn hoặc bầu dục (hành Kim) giúp vượng cả quyền uy lẫn dòng tiền.' },
      'Hỏa': { shouldKeep: '⚖️ DÙNG TIỂU CẢNH NHỎ (Có đèn ấm & cây xanh)', count: '2, 3 hoặc 7 con cá nhỏ', color: 'Cá màu Đỏ, Cam, Hồng (Cá Huyết Long, Cá Vàng, Cá Betta đỏ)', note: 'Vì Dụng Thần của bạn là Hỏa, không nên làm bể cá quá to lấn át phòng khách; hãy bật đèn bể cá ánh sáng vàng/đỏ ấm áp suốt ngày.' },
      'Thổ': { shouldKeep: '⚖️ ƯU TIÊN NON BỘ ĐÁ / GỐM SỨ KẾT HỢP NƯỚC NHỎ', count: '5, 8 hoặc 2 con cá', color: 'Cá màu Vàng đất, Đỏ cam kết hợp tiểu cảnh Hòn Non Bộ đá thạch anh', note: 'Dụng Thần Thổ hợp nhất với Hòn Non Bộ có đá chủ đạo và dòng nước chảy hiền hòa bên dưới.' }
    };

    const fishGuide = fishGuideByDung[dung1] || fishGuideByDung['Thủy'];

    return {
      houseDir,
      dungThan: dung1,
      hyThan: hy1,
      bureau,
      fishGuide,
      twelveStageWaterRing,
      easySummary: `Trong Phong Thủy Phương Đông, **"Sơn quản nhân đinh, Thủy quản tài"** (Núi/Tường quản sức khỏe con người, còn Nước/Lối đi quản tiền bạc). Với ngôi nhà hướng **${houseDir}** thuộc **${bureau.bureauName}** kết hợp **Dụng Thần ${dung1}** của bạn, vị trí đặt nước (bể cá, bình nước uống, máy lọc nước, cổng đón gió) đẹp nhất là **${bureau.aquariumBestPos}**!`
    };
  }

  // 6. LỤC HÀO QUỶ CỐC — BỐC DỊCH VĂN VƯƠNG CHUẨN HỖN THIÊN NẠP GIÁP (NẠP GIÁP 8 QUÁI • NHẬT NGUYỆT • KHÔNG VONG • HÀO BIẾN)
  function castLucHaoWenWang(bazi, questionTopic = 'wealth', customSeed = null) {
    const dmCan = bazi?.pillars?.day?.can || 'Giáp';
    const dmCanIdx = Math.max(0, CAN.indexOf(dmCan));
    const dung1 = bazi?.schools?.phuUc?.dungSingle || 'Kim';

    // Tính Nhật Thần, Nguyệt Kiến & Tuần Không (Không Vong) thực tế hôm nay
    const now = new Date();
    const jdNow = jdFromDate(now.getDate(), now.getMonth() + 1, now.getFullYear());
    const lunarNow = LunarEngine.solarToLunar(now.getDate(), now.getMonth() + 1, now.getFullYear(), 7);
    const dayCanIdx = (jdNow + 9) % 10;
    const dayChiIdx = (jdNow + 1) % 12;
    const dayCan = CAN[dayCanIdx];
    const dayChi = CHI[dayChiIdx];
    const monthChiIdx = (lunarNow.month + 1) % 12;
    const monthChi = CHI[monthChiIdx];

    // Tính 2 Địa Chi Tuần Không của ngày gieo quẻ
    const voidChi1Idx = (dayChiIdx - dayCanIdx + 10) % 12;
    const voidChi2Idx = (dayChiIdx - dayCanIdx + 11) % 12;
    const voidBranches = [CHI[voidChi1Idx], CHI[voidChi2Idx]];

    const TOPIC_META = {
      wealth: { name: '💰 Cầu Tài Lộc • Kinh Doanh • Đầu Tư • Đòi Nợ', targetLucThan: 'Thê Tài', helperLucThan: 'Tử Tôn (Nguyên Thần sinh Tài)', rivalLucThan: 'Huynh Đệ (Kỵ Thần tranh Tài)' },
      career: { name: '🏛️ Cầu Quan Lộc • Thăng Chức • Xin Việc • Thi Cử', targetLucThan: 'Quan Quỷ', helperLucThan: 'Thê Tài (Nguyên Thần sinh Quan)', rivalLucThan: 'Tử Tôn (Khắc Quan)' },
      love: { name: '💞 Tình Duyên • Hôn Nhân • Hòa Giải Quan Hệ', targetLucThan: 'Thê Tài / Quan Quỷ', helperLucThan: 'Tử Tôn / Phụ Mẫu', rivalLucThan: 'Huynh Đệ' },
      property: { name: '🏠 Mua Bán Nhà Đất • Hợp Đồng • Giấy Tờ Pháp Lý', targetLucThan: 'Phụ Mẫu', helperLucThan: 'Quan Quỷ (Sinh Phụ Mẫu)', rivalLucThan: 'Thê Tài' },
      health: { name: '🧘 Sức Khỏe • Bình An • Xuất Hành Xa', targetLucThan: 'Tử Tôn (Phúc Thần Giải Ách)', helperLucThan: 'Huynh Đệ', rivalLucThan: 'Quan Quỷ' }
    };

    const tMeta = TOPIC_META[questionTopic] || TOPIC_META.wealth;

    // Lục Thú khởi theo Thiên Can ngày gieo quẻ
    const LUC_THU_ORDER = [
      { name: 'Thanh Long', el: 'Mộc', desc: 'Đại cát, tin vui, hỷ sự, tài lộc chính đáng' },
      { name: 'Chu Tước', el: 'Hỏa', desc: 'Văn thư, giấy tờ, tin tức, lời nói đàm phán' },
      { name: 'Câu Trần', el: 'Thổ', desc: 'Điền sản, nhà đất, công việc ổn định lâu dài' },
      { name: 'Đằng Xà', el: 'Thổ', desc: 'Sự việc bất ngờ, lo âu vặt hoặc mưu kế khéo léo' },
      { name: 'Bạch Hổ', el: 'Kim', desc: 'Quyết đoán mạnh mẽ, quyền uy, cần giữ hòa khí' },
      { name: 'Huyền Vũ', el: 'Thủy', desc: 'Mưu lược ngầm, tài chính kín đáo, trực giác' }
    ];
    const thuStartMap = [0, 0, 1, 1, 2, 3, 4, 4, 5, 5];
    const startThuIdx = thuStartMap[dayCanIdx] || 0;

    // Bảng Hỗn Thiên Nạp Giáp chuẩn Văn Vương cho 8 Quái (1:Càn, 2:Đoài, 3:Ly, 4:Chấn, 5:Tốn, 6:Khảm, 7:Cấn, 8:Khôn)
    const NAJIA_TRIGRAM_RULES = {
      1: { name: 'Càn', el: 'Kim', lowerCan: 'Giáp', upperCan: 'Nhâm', lowerChis: ['Tý', 'Dần', 'Thìn'], upperChis: ['Ngọ', 'Thân', 'Tuất'] },
      2: { name: 'Đoài', el: 'Kim', lowerCan: 'Đinh', upperCan: 'Đinh', lowerChis: ['Tỵ', 'Mão', 'Sửu'], upperChis: ['Hợi', 'Dậu', 'Mùi'] },
      3: { name: 'Ly', el: 'Hỏa', lowerCan: 'Kỷ', upperCan: 'Kỷ', lowerChis: ['Mão', 'Sửu', 'Hợi'], upperChis: ['Dậu', 'Mùi', 'Tỵ'] },
      4: { name: 'Chấn', el: 'Mộc', lowerCan: 'Canh', upperCan: 'Canh', lowerChis: ['Tý', 'Dần', 'Thìn'], upperChis: ['Ngọ', 'Thân', 'Tuất'] },
      5: { name: 'Tốn', el: 'Mộc', lowerCan: 'Tân', upperCan: 'Tân', lowerChis: ['Sửu', 'Hợi', 'Dậu'], upperChis: ['Mùi', 'Tỵ', 'Mão'] },
      6: { name: 'Khảm', el: 'Thủy', lowerCan: 'Mậu', upperCan: 'Mậu', lowerChis: ['Dần', 'Thìn', 'Ngọ'], upperChis: ['Thân', 'Tuất', 'Tý'] },
      7: { name: 'Cấn', el: 'Thổ', lowerCan: 'Bính', upperCan: 'Bính', lowerChis: ['Thìn', 'Ngọ', 'Thân'], upperChis: ['Tuất', 'Tý', 'Dần'] },
      8: { name: 'Khôn', el: 'Thổ', lowerCan: 'Ất', upperCan: 'Quý', lowerChis: ['Mùi', 'Tỵ', 'Mão'], upperChis: ['Sửu', 'Hợi', 'Dậu'] }
    };

    const CHI_TO_EL = {
      'Tý': 'Thủy', 'Sửu': 'Thổ', 'Dần': 'Mộc', 'Mão': 'Mộc',
      'Thìn': 'Thổ', 'Tỵ': 'Hỏa', 'Ngọ': 'Hỏa', 'Mùi': 'Thổ',
      'Thân': 'Kim', 'Dậu': 'Kim', 'Tuất': 'Thổ', 'Hợi': 'Thủy'
    };

    const GEN_EL = { 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim', 'Kim': 'Thủy', 'Thủy': 'Mộc' };
    const CTRL_EL = { 'Mộc': 'Thổ', 'Thổ': 'Thủy', 'Thủy': 'Hỏa', 'Hỏa': 'Kim', 'Kim': 'Mộc' };

    const getLucThanByPalace = (palaceEl, lineEl) => {
      if (palaceEl === lineEl) return 'Huynh Đệ';
      if (GEN_EL[palaceEl] === lineEl) return 'Tử Tôn';
      if (GEN_EL[lineEl] === palaceEl) return 'Phụ Mẫu';
      if (CTRL_EL[palaceEl] === lineEl) return 'Thê Tài';
      return 'Quan Quỷ';
    };

    const findTrigIdByLines = (arr3) => {
      const found = Object.values(BAGUA_TRIGRAMS).find(t => t.lines[0] === arr3[0] && t.lines[1] === arr3[1] && t.lines[2] === arr3[2]);
      return found ? found.id : 1;
    };

    // Tìm Bát Cung Ngũ Hành & Vị trí Hào Thế - Hào Ứng theo phép Biến Bát Cung Kinh Phòng
    const findPalaceAndTheUng = (lines6) => {
      const low = lines6.slice(0, 3);
      const up = lines6.slice(3, 6);
      const same0 = low[0] === up[0];
      const same1 = low[1] === up[1];
      const same2 = low[2] === up[2];

      let thePos = 6;
      let palaceTrigLines = [...up];

      if (same0 && same1 && same2) {
        thePos = 6; // Bát Thuần
        palaceTrigLines = [...up];
      } else if (!same0 && same1 && same2) {
        thePos = 1; // Nhất Thế
        palaceTrigLines = [...up];
      } else if (!same0 && !same1 && same2) {
        thePos = 2; // Nhị Thế
        palaceTrigLines = [...up];
      } else if (!same0 && !same1 && !same2) {
        thePos = 3; // Tam Thế
        palaceTrigLines = [...up];
      } else if (same0 && !same1 && !same2) {
        thePos = 4; // Tứ Thế
        palaceTrigLines = [low[0] ^ 1, low[1], low[2]];
      } else if (same0 && same1 && !same2) {
        thePos = 5; // Ngũ Thế
        palaceTrigLines = [low[0] ^ 1, low[1] ^ 1, low[2]];
      } else if (same0 && !same1 && same2) {
        thePos = 4; // Du Hồn
        palaceTrigLines = [low[0] ^ 1, low[1], low[2] ^ 1];
      } else {
        thePos = 3; // Quy Hồn
        palaceTrigLines = [...low];
      }

      const ungPos = ((thePos + 2) % 6) + 1;
      const palaceTrigId = findTrigIdByLines(palaceTrigLines);
      const palaceRule = NAJIA_TRIGRAM_RULES[palaceTrigId] || NAJIA_TRIGRAM_RULES[1];
      return { thePos, ungPos, palaceName: `Cung ${palaceRule.name}`, palaceEl: palaceRule.el };
    };

    // Gieo 6 hào (từ Hào 1 Sơ đến Hào 6 Thượng)
    const nowSeed = customSeed || (Date.now() % 100000);
    const mainLines6 = [];
    for (let i = 1; i <= 6; i++) {
      mainLines6.push(((nowSeed + i * 11 + dmCanIdx * 3) % 2 === 0) ? 1 : 0);
    }
    const movingLine = ((nowSeed * 3 + 2) % 6) + 1; // Hào Động (1..6)
    const changedLines6 = [...mainLines6];
    changedLines6[movingLine - 1] = changedLines6[movingLine - 1] === 1 ? 0 : 1;

    const lowerId = findTrigIdByLines(mainLines6.slice(0, 3));
    const upperId = findTrigIdByLines(mainLines6.slice(3, 6));
    const changedLowerId = findTrigIdByLines(changedLines6.slice(0, 3));
    const changedUpperId = findTrigIdByLines(changedLines6.slice(3, 6));

    const mainHexInfo = getHexagramInfo(upperId, lowerId);
    const changedHexInfo = getHexagramInfo(changedUpperId, changedLowerId);
    const { thePos: theLine, ungPos: ungLine, palaceName, palaceEl } = findPalaceAndTheUng(mainLines6);

    const lowNajia = NAJIA_TRIGRAM_RULES[lowerId];
    const upNajia = NAJIA_TRIGRAM_RULES[upperId];
    const chLowNajia = NAJIA_TRIGRAM_RULES[changedLowerId];
    const chUpNajia = NAJIA_TRIGRAM_RULES[changedUpperId];

    const lines = [];
    for (let i = 1; i <= 6; i++) {
      const isYang = mainLines6[i - 1] === 1;
      const isMoving = (i === movingLine);
      const stem = i <= 3 ? lowNajia.lowerCan : upNajia.upperCan;
      const chi = i <= 3 ? lowNajia.lowerChis[i - 1] : upNajia.upperChis[i - 4];
      const el = CHI_TO_EL[chi];
      const lucThan = getLucThanByPalace(palaceEl, el);
      const thu = LUC_THU_ORDER[(startThuIdx + i - 1) % 6];
      const isVoid = voidBranches.includes(chi);

      // Tính Hào Biến nếu là hào động
      const chStem = i <= 3 ? chLowNajia.lowerCan : chUpNajia.upperCan;
      const chChi = i <= 3 ? chLowNajia.lowerChis[i - 1] : chUpNajia.upperChis[i - 4];
      const chEl = CHI_TO_EL[chChi];
      const chLucThan = getLucThanByPalace(palaceEl, chEl);

      let movingEffect = 'Tĩnh';
      if (isMoving) {
        if (GEN_EL[chEl] === el) movingEffect = `🌟 Hóa ${chLucThan} (${chChi} ${chEl}) — HỒI ĐẦU SINH (Đại Cát!)`;
        else if (CTRL_EL[chEl] === el) movingEffect = `⚠️ Hóa ${chLucThan} (${chChi} ${chEl}) — HỒI ĐẦU KHẮC (Cần Hóa Giải)`;
        else if (chEl === el) movingEffect = `✨ Hóa ${chLucThan} (${chChi} ${chEl}) — Tỷ Hòa Trợ Lực`;
        else movingEffect = `➔ Biến ra ${chLucThan} (${chStem} ${chChi} - ${chEl})`;
      }

      lines.push({
        lineNum: i,
        lineLabel: i === 1 ? 'Hào 1 (Sơ)' : (i === 6 ? 'Hào 6 (Thượng)' : `Hào ${i}`),
        isYang,
        symbol: isYang ? '━━━━━━━ (Dương —)' : '━━━ ━━━ (Âm - -)',
        isMoving,
        movingLabel: isMoving ? `${isYang ? '○ Động' : '✕ Động'} ${movingEffect}` : 'Tĩnh',
        napGiap: `${stem} ${chi} (${el})${isVoid ? ' [Tuần Không]' : ''}`,
        rawChi: chi,
        rawEl: el,
        isVoid,
        lucThan,
        lucThu: thu.name,
        lucThuDesc: thu.desc,
        theUng: i === theLine ? '🎯 HÀO THẾ (Bản Thân)' : (i === ungLine ? '🤝 HÀO ỨNG (Đối Phương / Việc Hỏi)' : '')
      });
    }

    const dungLineObj = lines.find(l => tMeta.targetLucThan.includes(l.lucThan)) || lines[theLine - 1];

    return {
      topicKey: questionTopic,
      topicName: tMeta.name,
      targetLucThan: tMeta.targetLucThan,
      helperLucThan: tMeta.helperLucThan,
      rivalLucThan: tMeta.rivalLucThan,
      mainHexName: mainHexInfo.name,
      changedHexName: changedHexInfo.name,
      palaceName: `${palaceName} (Hành ${palaceEl})`,
      monthBranchStr: `Tháng ${monthChi} (${CHI_TO_EL[monthChi]})`,
      dayCanChiStr: `Ngày ${dayCan} ${dayChi} (${CHI_TO_EL[dayChi]})`,
      voidBranchesStr: `${voidBranches.join(' – ')}`,
      theLine,
      ungLine,
      movingLine,
      dungLineObj,
      lines: [...lines].reverse(), // Hiển thị từ Hào 6 xuống Hào 1 đúng chuẩn Dịch Học
      verdictBadge: '🌟 Quẻ Lục Hào Chuẩn Nạp Giáp Văn Vương — Dụng Thần Hữu Khí',
      plainInterpretation: `💡 **Giải mã quẻ Lục Hào Văn Vương (${mainHexInfo.name} ➔ Biến ${changedHexInfo.name} • Thuộc ${palaceName} Hành ${palaceEl}):**
• **Nhật Nguyệt & Không Vong lúc gieo quẻ:** ${monthChi} Nguyệt • Ngày ${dayCan} ${dayChi} • Tuần Không tại **${voidBranches.join(' – ')}**.
• **Hào Thế (Đại diện cho chính bạn)** nằm tại **Hào ${theLine} (${lines[theLine - 1].lucThan} – ${lines[theLine - 1].rawChi} ${lines[theLine - 1].rawEl})**, còn **Hào Ứng (Đối tác / Mục tiêu)** nằm tại **Hào ${ungLine} (${lines[ungLine - 1].lucThan} – ${lines[ungLine - 1].rawChi} ${lines[ungLine - 1].rawEl})**.
• **Hào Dụng Thần của việc bạn hỏi (${tMeta.targetLucThan})** xuất hiện tại **${dungLineObj.lineLabel} — Nạp Giáp ${dungLineObj.napGiap}**, lâm sao **${dungLineObj.lucThu}** (${dungLineObj.lucThuDesc.toLowerCase()}).
• **Thời điểm ứng nghiệm (Ứng Kỳ):** Sự việc sẽ chuyển biến rõ rệt nhất vào các ngày/tháng có Địa Chi **${dungLineObj.rawChi}** (hoặc ngày xung xuất Tuần Không nếu chạm Không Vong), kết hợp kích hoạt hành **1 Dụng Thần Bát Tự (${dung1})** của bạn!`
    };
  }

  // 7. THỦ TƯỚNG HỌC PHƯƠNG ĐÔNG CHUYÊN SÂU TOÀN DIỆN (9 CHUYÊN ĐỀ TƯƠNG TÁC)
  function analyzePalmistryHand(bazi, tuvi, selectedHandEl = null, selectedPalmFeature = 'mas_m', customOpts = {}) {
    const dmCan = bazi?.pillars?.day?.can || 'Giáp';
    const dmEl = bazi?.pillars?.day?.canElement || 'Mộc';
    const dung1 = bazi?.schools?.phuUc?.dungSingle || 'Thủy';
    const hy1 = bazi?.schools?.phuUc?.hySingle || 'Kim';
    const handEl = selectedHandEl || dmEl;
    const remedyDung = KnowledgeBase.REMEDY_BY_ELEMENT[dung1] || KnowledgeBase.REMEDY_BY_ELEMENT['Thủy'];
    const remedyHy = KnowledgeBase.REMEDY_BY_ELEMENT[hy1] || KnowledgeBase.REMEDY_BY_ELEMENT['Kim'];

    const selectedZoneId = customOpts.zoneId || 'line_heart';
    const handSide = customOpts.handSide === 'left' ? 'left' : 'right';
    const handComparisonKey = customOpts.handComparisonKey || 'right_better';
    const warningMarkKey = customOpts.warningMarkKey || 'island';
    const tcmColorKey = customOpts.tcmColorKey || 'pink_healthy';
    const birthYr = bazi?.input?.year || tuvi?.lunar?.year || 1990;
    const defaultUserAge = Math.max(18, Math.min(75, 2026 - birthYr));
    const inspectAge = customOpts.inspectAge !== undefined && customOpts.inspectAge !== null
      ? Math.max(18, Math.min(75, Number(customOpts.inspectAge) || defaultUserAge))
      : defaultUserAge;

    // Bản đồ 10 đầu ngón tay (0..4: Cái, Trỏ, Giữa, Áp Út, Út Tay Trái; 5..9: Cái, Trỏ, Giữa, Áp Út, Út Tay Phải)
    const DEFAULT_WHORL_PATTERNS = {
      0: [false, false, false, false, false, false, false, false, false, false],
      1: [true,  false, false, false, false, false, false, false, false, false],
      2: [true,  false, false, false, false, true,  false, false, false, false],
      3: [true,  true,  false, false, false, true,  false, false, false, false],
      4: [true,  true,  false, false, false, true,  true,  false, false, false],
      5: [true,  true,  false, true,  false, true,  true,  false, false, false],
      6: [true,  true,  false, true,  false, true,  true,  false, true,  false],
      7: [true,  true,  true,  true,  false, true,  true,  false, true,  false],
      8: [true,  true,  true,  true,  false, true,  true,  true,  true,  false],
      9: [true,  true,  true,  true,  true,  true,  true,  true,  true,  false],
      10:[true,  true,  true,  true,  true,  true,  true,  true,  true,  true]
    };

    let fingerWhorlMap = null;
    if (Array.isArray(customOpts.fingerWhorlMap) && customOpts.fingerWhorlMap.length === 10) {
      fingerWhorlMap = customOpts.fingerWhorlMap.map(Boolean);
    } else {
      const initCount = customOpts.hoaTayCount !== undefined ? Math.max(0, Math.min(10, Number(customOpts.hoaTayCount))) : 6;
      fingerWhorlMap = [...(DEFAULT_WHORL_PATTERNS[initCount] || DEFAULT_WHORL_PATTERNS[6])];
    }
    const hoaTayCount = fingerWhorlMap.filter(Boolean).length;

    const molePosKey = customOpts.molePos || 'palm_center';
    const moleTypeKey = customOpts.moleType || 'red';
    const quizState = {
      lineDepth: customOpts.quiz?.lineDepth || 'deep_pink',
      fingerGap: customOpts.quiz?.fingerGap || 'tight',
      fingerRatio: customOpts.quiz?.fingerRatio || 'ring_longer',
      thumbShape: customOpts.quiz?.thumbShape || 'thumb_phoenix',
      pinkyLength: customOpts.quiz?.pinkyLength || 'pinky_high',
      headLifeOrigin: customOpts.quiz?.headLifeOrigin || 'joined_start',
      heartLineEnd: customOpts.quiz?.heartLineEnd || 'end_jupiter',
      fateLineStatus: customOpts.quiz?.fateLineStatus || 'fate_strong',
      palmHollow: customOpts.quiz?.palmHollow || 'deep_hollow',
      braceletCount: customOpts.quiz?.braceletCount || 'brace_3',
      skinTouch: customOpts.quiz?.skinTouch || 'soft_warm',
      nailMoons: customOpts.quiz?.nailMoons || 'moons_many'
    };

    // 1. 5 HÌNH DÁNG BÀN TAY NGŨ HÀNH
    const HAND_TYPES = {
      'Kim': {
        name: 'Bàn Tay Hành Kim (Phương Chưởng — Bàn Tay Quản Trị & Kỷ Luật)',
        icon: '🪙',
        traits: 'Lòng bàn tay vuông vức ngay ngắn, các ngón tay thẳng đều, đốt ngón rõ ràng, da tay sáng và săn chắc.',
        strengths: 'Tư duy logic sắc bén, trọng nguyên tắc và chữ Tín, cực kỳ có năng khiếu quản trị tài chính, pháp luật, kỹ thuật hoặc điều hành hệ thống.',
        wealthStyle: 'Kiếm tiền bằng thực lực chuyên môn, quản lý dòng tiền chặt chẽ, hậu vận tích lũy cơ ngơi rất vững.'
      },
      'Mộc': {
        name: 'Bàn Tay Hành Mộc (Trường Chưởng — Bàn Tay Học Giả & Sáng Tạo)',
        icon: '🌿',
        traits: 'Bàn tay và ngón tay thon dài thanh nhã, các khớp đốt hơi rõ, ngón cái cứng cáp vươn cao.',
        strengths: 'Trí tuệ sâu sắc, yêu cái đẹp, giàu lòng nhân ái, có thiên hướng nghiên cứu học thuật, giáo dục, nghệ thuật, thiết kế hoặc tư vấn chiến lược.',
        wealthStyle: 'Tiền tài đến từ danh tiếng, tri thức và chất xám; càng học cao hiểu rộng thì lộc càng dày.'
      },
      'Thủy': {
        name: 'Bàn Tay Hành Thủy (Nhu Chưởng — Bàn Tay Ngoại Giao & Linh Hoạt)',
        icon: '💧',
        traits: 'Lòng bàn tay đầy đặn, da tay mềm mại mịn màng, các ngón tay tròn trịa và rất dẻo dai linh hoạt.',
        strengths: 'Chỉ số cảm xúc (EQ) cực cao, khéo léo trong giao tiếp đàm phán, thích nghi nhanh với mọi biến động thị trường.',
        wealthStyle: 'Rất có duyên với thương mại, dịch vụ, ngoại giao, đầu tư tài chính và truyền thông.'
      },
      'Hỏa': {
        name: 'Bàn Tay Hành Hỏa (Tiêm Chưởng — Bàn Tay Thủ Lĩnh & Đột Phá)',
        icon: '🔥',
        traits: 'Lòng bàn tay dài và hồng hào ấm áp, các ngón tay thon dần về phía đầu ngón như búp măng.',
        strengths: 'Nhiệt huyết, quyết đoán, truyền cảm hứng mạnh mẽ cho đám đông, dám nghĩ dám làm và không ngại tiên phong.',
        wealthStyle: 'Dễ bứt phá làm giàu nhanh nhờ nắm bắt xu hướng mới, xây dựng thương hiệu cá nhân hoặc làm chủ.'
      },
      'Thổ': {
        name: 'Bàn Tay Hành Thổ (Hậu Chưởng — Bàn Tay Điền Sản & Phúc Hậu)',
        icon: '⛰️',
        traits: 'Bàn tay dày dặn, nặng và ấm, lòng bàn tay vuông rộng, cổ tay chắc nịch vững chãi.',
        strengths: 'Kiên trì, điềm đạm, đáng tin cậy tuyệt đối, chịu thương chịu khó và có duyên lớn với đất đai.',
        wealthStyle: 'Giàu bền vững nhờ bất động sản, xây dựng, sản xuất và tích sản dài hạn ("Tích cốc phòng cơ").'
      }
    };

    // 2. 12 DẤU ẤN QUÝ VĂN ĐẶC BIỆT TRÊN LÒNG BÀN TAY (KÈM MÃ VẼ HÌNH MINH HỌA MINI-SVG)
    const PALM_FEATURES = {
      'mas_m': {
        name: '🌟 Vân Chữ M (Thiên – Nhân – Địa – Ngọc Trụ Liên Kết)',
        whereToFind: 'Giữa lòng bàn tay (4 đường chính nối nhau tạo chữ M)',
        desc: 'Được tạo bởi 4 đường Tâm Đạo – Trí Đạo – Sinh Đạo – Định Mệnh nối liền nhau thành chữ M rõ nét. Báo hiệu người có trực giác kinh doanh nhạy bén, gặp dữ hóa lành, từ sau tuổi 35 sự nghiệp và tài sản thăng hoa vượt bậc!'
      },
      'mat_phuong': {
        name: '👁️ Vân Mắt Phượng (Phượng Nhãn Văn) Ở Đốt Ngón Cái',
        whereToFind: 'Khớp đốt giữa của Ngón Tay Cái',
        desc: 'Đốt giữa ngón tay cái khép thành hình con mắt thoi đều đặn. Đây là quý tướng đại cát: Người sở hữu có trí thông minh sắc sảo, lấy được người bạn đời hiền lương vượng phu/ích tử, cả đời cơm áo tiền bạc không bao giờ thiếu thốn!'
      },
      'thoi_vang': {
        name: '💰 Vân Thỏi Vàng (Nguyên Bảo Văn — Kho Chứa Vàng)',
        whereToFind: 'Chính giữa lòng bàn tay (tạo bởi Trí Đạo, Sinh Đạo & Sự Nghiệp khép kín)',
        desc: 'Các đường chỉ tay khép kín tạo thành hình thang như thỏi vàng cổ ngay vùng trũng lòng bàn tay (Minh Đường). Đây là "Kho chứa tiền trên tay", báo hiệu khả năng giữ tiền và sở hữu nhiều bất động sản, đất cát.'
      },
      'tam_xien': {
        name: '🔱 Đường Tam Xiên (Bá Vương Tuyến — Tam Phong Tụ Lộc)',
        whereToFind: 'Cuối đường Sự Nghiệp chia 3 nhánh hướng lên 3 ngón',
        desc: 'Đường Sự Nghiệp chia thành 3 nhánh hướng về Gò Mộc Tinh, Thổ Tinh và Thái Dương: Quý tướng của người vừa có Quyền uy, vừa có Danh tiếng, vừa có Tài lộc viên mãn.'
      },
      'chu_nhat': {
        name: '⚡ Bàn Tay Chữ Nhất (Đoạn Chưởng — Tâm & Trí Chập Làm Một)',
        whereToFind: 'Chính giữa lòng bàn tay (1 đường ngang thẳng băng)',
        desc: 'Một đường thẳng băng chạy ngang lòng bàn tay: Cá tính cực kỳ quyết đoán, tập trung 200% ý chí vào mục tiêu, làm chủ doanh nghiệp lớn hoặc chuyên gia đầu ngành (cần rèn thêm sự mềm mỏng trong tình cảm).'
      },
      'van_ca': {
        name: '🐟 Vân Con Cá (Ngư Văn — Hậu Vận Phú Quý Như Cá Gặp Nước)',
        whereToFind: 'Cuối đường Sinh Đạo gần cổ tay hoặc Gò Thái Dương',
        desc: 'Hình hai nét cong giao nhau giống con cá nhỏ có đuôi ở phía cổ tay hoặc dưới ngón áp út: Báo hiệu người có học thức uyên bác, tài lộc dồi dào ("Như cá gặp nước"), hậu vận an nhàn sung túc.'
      },
      'van_dien': {
        name: '🌾 Vân Chữ Điền (Điền Tự Văn — Tướng Đại Gia Nhà Đất)',
        whereToFind: 'Giữa lòng bàn tay hoặc trên Gò Kim Tinh / Gò Thổ Tinh',
        desc: 'Các đường vân giao nhau tạo thành ô vuông chia 4 như thửa ruộng chữ Điền (田): Dấu hiệu kinh điển của người có duyên cực lớn với bất động sản, mua đất cất nhà, khoáng sản và thừa kế điền sản.'
      },
      'ngoi_sao': {
        name: '✨ Vân Ngôi Sao / Chữ Thập Huyền Bí (Mystic Cross)',
        whereToFind: 'Khoảng giữa Đường Tâm Đạo và Đường Trí Đạo',
        desc: 'Nằm ở khoảng giữa đường Tâm Đạo và Trí Đạo: Cho thấy giác quan thứ sáu cực nhạy, có căn duyên với huyền học, tâm linh, đầu tư nhạy bén và luôn được bề trên che chở lúc hiểm nghèo.'
      },
      'chu_tinh': {
        name: '#️⃣ Vân Chữ Tỉnh (Tỉnh Tự Văn — Giếng Ngọc Sinh Tài)',
        whereToFind: 'Trên Gò Mộc Tinh (dưới ngón trỏ) hoặc Gò Thái Dương',
        desc: 'Hai cặp vạch ngang dọc đan nhau thành hình chữ Tỉnh (#) ngay ngắn như giếng nước nguồn: Cổ nhân gọi là "Tỉnh tự văn sinh tài vô tận", báo hiệu người làm lãnh đạo hoặc kinh doanh có nguồn thu nhập bền vững không bao giờ cạn!'
      },
      'tam_giac': {
        name: '🔺 Vân Tam Giác (Tam Giác Văn / Kỳ Văn — Trí Tuệ & Công Trình)',
        whereToFind: 'Chính giữa lòng bàn tay hoặc cạnh đường Trí Đạo / Sinh Đạo',
        desc: 'Ba nét chỉ khép kín thành hình tam giác cân rõ ràng: Biểu trưng cho trí tuệ khoa học - kỹ thuật xuất sắc, khả năng quản trị rủi ro và sở hữu nhà cửa, công trình kiến trúc vững chắc.'
      },
      'duoi_phuong': {
        name: '🪶 Vân Đuôi Phượng (Phượng Vĩ Văn — Hôn Nhân & Hậu Vận Viên Mãn)',
        whereToFind: 'Điểm kết thúc của Đường Tâm Đạo hoặc Đường Trí Đạo tách 3 nhánh',
        desc: 'Cuối đường Tâm Đạo (dưới ngón trỏ/ngón giữa) tỏa ra 3 nhánh đều đặn như đuôi chim phượng hoàng: Báo hiệu người có sức hút nhân duyên tuyệt vời, kết hôn với người tài đức và từ tuổi trung niên phúc lộc song toàn.'
      },
      'thang_ngoc': {
        name: '🪜 Vân Thang Ngọc (Ngọc Giai Văn — Thăng Tiến Từng Bậc)',
        whereToFind: 'Giữa gốc ngón cái (Gò Kim Tinh) hoặc dọc theo đường Sự Nghiệp',
        desc: 'Các vạch ngang song song đều đặn nối tiếp nhau như bậc thang đi lên: Cho thấy con đường công danh sự nghiệp thăng tiến vững chắc từng nấc một, càng lớn tuổi địa vị càng cao.'
      }
    };

    // 2B. 5 DẤU VÂN CẢNH BÁO TRÊN ĐƯỜNG CHỈ TAY & CÁCH HÓA GIẢI THỰC TẾ
    const WARNING_MARKS = {
      'island': {
        key: 'island',
        name: '⊶ 1. Vân Đảo / Vân Cù Lao (Hình Hạt Lúa Rỗng Giữa Đường Chỉ)',
        location: 'Thường gặp trên Đường Trí Đạo, Tâm Đạo hoặc Sinh Đạo',
        meaning: 'Giống như dòng sông bị cù lao chắn giữa dòng: Báo hiệu giai đoạn độ tuổi đó dễ bị phân tán năng lượng, căng thẳng thần kinh (nếu ở Trí Đạo), mệt mỏi mắt/tim mạch (nếu ở Tâm Đạo) hoặc hao tiền do đầu tư dàn trải.',
        remedy: `**Cách hóa giải:** Trong giai đoạn tuổi có Vân Đảo, tuyệt đối không ôm đồm đầu tư nhiều nơi; tập trung nghỉ ngơi dưỡng sức và bổ sung năng lượng **Dụng Thần ${dung1}** (${remedyDung.habits}).`
      },
      'chain': {
        key: 'chain',
        name: '⛓️ 2. Vân Mắt Xích (Các Vòng Nhỏ Nối Tiếp Nhau Như Dây Xích)',
        location: 'Thường gặp ở đoạn đầu Đường Tâm Đạo hoặc Đường Sinh Đạo',
        meaning: 'Cho thấy bạn là người cực kỳ đa cảm, hay suy nghĩ lo lắng cho người khác, thời trẻ sức đề kháng hô hấp/tiêu hóa hơi nhạy cảm hoặc dễ dao động tình cảm.',
        remedy: `**Cách hóa giải:** Rèn luyện thể thao ngoài trời để tăng Dương khí, thiết lập nguyên tắc quyết đoán và đeo vật phẩm hành **${dung1}** (${remedyDung.colors}) để định tâm.`
      },
      'grille': {
        key: 'grille',
        name: '🕸️ 3. Vân Lưới Chằng Chịt (Nhiều Vạch Ngang Dọc Rối Trên Gò)',
        location: 'Thường gặp trên Gò Thái Âm hoặc Gò Thổ Tinh',
        meaning: 'Khác với Vân Chữ Tỉnh (#) sắc nét, Vân Lưới gồm nhiều nét mảnh rối như lưới cá báo hiệu tâm trí hay lo âu chuyện chưa xảy ra, dễ mất ngủ hoặc bị tiểu nhân quấy nhiễu.',
        remedy: `**Cách hóa giải:** Giữ lòng bàn tay luôn ấm áp, bấm **Huyệt Lao Cung** giữa lòng bàn tay trước khi ngủ và tránh thức khuya sau 23h.`
      },
      'cross_cut': {
        key: 'cross_cut',
        name: '✕ 4. Vạch Ngang Cắt Đứt / Chữ Thập Đè Lên Đường Chính',
        location: 'Các vạch ngang ngắn cắt vuông góc qua Đường Sự Nghiệp hoặc Đường Tài Vận',
        meaning: 'Mỗi vạch ngang cắt qua đường Sự Nghiệp / Tài Vận là một lần thử thách chuyển nghề hoặc hao tốn tiền của cho việc đột xuất (nhưng nếu đường chính vẫn đi xuyên qua được thì bạn hoàn toàn vượt qua!).',
        remedy: `**Cách hóa giải:** Chủ động "ứng hạn" bằng cách mua tài sản hữu hình (vàng, đất, sửa nhà) hoặc làm từ thiện vào đúng các năm chuyển giao Đại Vận.`
      },
      'broken_line': {
        key: 'broken_line',
        name: '╌ 5. Đường Chỉ Đứt Đoạn Hoặc Phân Nhánh Rủ Xuống',
        location: 'Trên Đường Sự Nghiệp, Trí Đạo hoặc Sinh Đạo',
        meaning: 'Nếu đứt đoạn nhưng hai đầu gối lên nhau (hoặc có hình vuông bao bọc ngoài vết đứt): Báo hiệu một cuộc **"Đổi Đời / Chuyển Nghề / Chuyển Nơi Ở"** sang trang mới tốt đẹp hơn chứ không phải hung hiểm!',
        remedy: `**Cách hóa giải:** Khi bước tới mốc tuổi có đoạn chuyển tiếp trên tay, hãy chủ động học kỹ năng mới và chuyển hướng sang lĩnh vực hợp **Dụng Thần ${dung1}** (${remedyDung.careers}).`
      }
    };

    const curHand = HAND_TYPES[handEl] || HAND_TYPES['Mộc'];
    const curFeature = PALM_FEATURES[selectedPalmFeature] || PALM_FEATURES['mas_m'];
    const curWarningMark = WARNING_MARKS[warningMarkKey] || WARNING_MARKS['island'];

    // 3. 21 VÙNG TƯƠNG TÁC TRÊN SƠ ĐỒ BÀN TAY SVG (8 ĐƯỜNG CHỈ + 8 GÒ BÁT QUÁI + 5 NGÓN TAY TAM ĐÌNH)
    const SVG_ZONES = [
      {
        id: 'line_heart',
        type: 'line',
        label: '❤️ Đường Tâm Đạo (Tình Cảm)',
        shortLabel: 'Tâm Đạo',
        location: 'Đường ngang cao nhất nằm ngay dưới gốc các ngón tay (chạy từ cạnh ngón út sang hướng ngón trỏ/ngón giữa).',
        goodSigns: 'Đường sâu, rõ nét, hồng hào, uốn cong mềm mại hướng lên khoảng giữa ngón trỏ và ngón giữa; hoặc cuối đường tách thành nhánh nhỏ như đuôi cá.',
        meaningGood: 'Trái tim ấm áp, sống trọng tình nghĩa, đời sống hôn nhân hòa hợp viên mãn, dễ gặp người bạn đời tri kỷ đồng hành.',
        cautionSigns: 'Nếu có nhiều vân mắt xích nhỏ hoặc đứt đoạn ở giữa: Bạn là người nhạy cảm, hay suy nghĩ nhiều cho người khác nên dễ mệt mỏi tâm tư.',
        remedy: `Kết hợp Nhật Chủ **${dmCan} (${dmEl})**, bạn nên giữ tâm thái bình hòa, tránh quyết định chuyện tình cảm lúc nóng giận và dùng màu thuộc **Dụng Thần ${dung1}** (${remedyDung.colors}) trong phòng ngủ.`
      },
      {
        id: 'line_head',
        type: 'line',
        label: '🧠 Đường Trí Đạo (Trí Tuệ & Mưu Lược)',
        shortLabel: 'Trí Đạo',
        location: 'Đường chạy ngang chính giữa lòng bàn tay (xuất phát từ kẽ ngón cái – ngón trỏ vươn sang phía cạnh bàn tay).',
        goodSigns: 'Đường dài, rõ nét, không bị đứt quãng; nếu chạy thẳng là tư duy logic – tài chính sắc bén, nếu hơi cong xuống Gò Thái Âm là giàu sáng tạo nghệ thuật.',
        meaningGood: 'Trí nhớ tốt, đầu óc phân tích chiến lược xuất sắc, có khả năng kiếm tiền bằng chất xám và làm chủ công việc lớn.',
        cautionSigns: 'Nếu đường Trí Đạo quá ngắn hoặc mờ: Đôi khi hơi nóng vội khi chốt việc; nếu quá dài kéo sát mép tay: Hay cầu toàn và suy tính quá mức gây mất ngủ.',
        remedy: `Hãy phát huy trí tuệ vào đúng các ngành nghề thuộc **Dụng Thần ${dung1}** (${remedyDung.careers}) để chuyển hóa chất xám thành tài sản thực tế.`
      },
      {
        id: 'line_life',
        type: 'line',
        label: '🌱 Đường Sinh Đạo (Sinh Lực & Điền Sản)',
        shortLabel: 'Sinh Đạo',
        location: 'Đường vòng cung lớn bao quanh gốc ngón tay cái (Gò Kim Tinh) kéo xuống phía cổ tay.',
        goodSigns: 'Đường cong rộng mở (ôm trọn vùng thịt gốc ngón cái đầy đặn), nét chỉ sâu, rõ và hồng hào.',
        meaningGood: 'Thể lực dồi dào, sức đề kháng mạnh mẽ, tinh thần lạc quan và hậu vận tích lũy được nhiều nhà cửa đất đai (vì Gò Kim Tinh chính là cung Điền Trạch trên bàn tay!).',
        cautionSigns: '💡 **Giải tỏa hiểu lầm lớn nhất:** Đường Sinh Đạo ngắn **KHÔNG PHẢI** là đoản thọ! Nó chỉ báo hiệu bạn cần chú ý giữ gìn giấc ngủ và hệ tiêu hóa khi làm việc cường độ cao.',
        remedy: `Bồi bổ sức khỏe theo hướng dẫn **Dụng Thần ${dung1}** (${remedyDung.habits}) và tập thói quen xoa ấm hai lòng bàn tay mỗi sáng.`
      },
      {
        id: 'line_fate',
        type: 'line',
        label: '👑 Đường Sự Nghiệp / Ngọc Trụ Văn (Quý Nhân)',
        shortLabel: 'Sự Nghiệp',
        location: 'Đường chạy dọc từ phía cổ tay đi thẳng lên gốc ngón tay giữa (Gò Thổ Tinh).',
        goodSigns: 'Đường thẳng tắp như cột ngọc chống trời, càng lên cao (qua khỏi đường Trí Đạo ở tuổi 35) càng rõ nét.',
        meaningGood: 'Sự nghiệp có mục tiêu rõ ràng, đi đâu cũng gặp quý nhân nâng đỡ, từ sau tuổi 30–35 công danh và vị thế xã hội cực kỳ vững chắc.',
        cautionSigns: 'Nếu bạn không thấy đường dọc này trên tay: **Đừng lo!** Rất nhiều người thành đạt không có đường Ngọc Trụ Văn — điều đó có nghĩa là bạn thích tự do làm chủ cuộc sống, không thích bị gò bó trong một khuôn khổ cố định.',
        remedy: `Kích hoạt phương hướng đại lợi của **Dụng Thần ${dung1}** (${remedyDung.directions}) khi đặt bàn làm việc để tăng cường vận quý nhân.`
      },
      {
        id: 'line_sun',
        type: 'line',
        label: '☀️ Đường Tài Vận / Thái Dương Tuyến (Lộc Phụ & Danh Tiếng)',
        shortLabel: 'Tài Vận',
        location: 'Đường dọc nằm ngay dưới gốc ngón đeo nhẫn (Gò Thái Dương) và gốc ngón út (Gò Thủy Tinh).',
        goodSigns: 'Có 1 đến 3 vạch dọc song song, thẳng và rõ nét dưới ngón áp út hoặc ngón út.',
        meaningGood: 'Đây là "Đường Hoạch Tài & Uy Tín": Người có đường này rất có duyên với kinh doanh, đầu tư, nghề tay trái và dễ nổi tiếng trong lĩnh vực chuyên môn.',
        cautionSigns: 'Nếu có nhiều vạch ngang nhỏ cắt qua: Tiền kiếm được nhiều nhưng hay phải chi tiêu cho người thân hoặc đầu tư dàn trải.',
        remedy: `Khi có khoản lời lớn, hãy chuyển ngay sang tài sản tích trữ hợp **Dụng Thần ${dung1}** hoặc bất động sản để giữ lộc bền vững.`
      },
      {
        id: 'line_marriage',
        type: 'line',
        label: '💍 Đường Hôn Nhân (Gia Phong Văn)',
        shortLabel: 'Hôn Nhân',
        location: 'Các vạch ngang ngắn nằm ở rìa bàn tay, ngay khoảng giữa gốc ngón út và đường Tâm Đạo.',
        goodSigns: 'Có 1 đường ngang sâu, rõ nét, chạy thẳng và hơi hướng nhẹ lên phía Gò Thái Dương.',
        meaningGood: 'Tình duyên bền chặt, vợ chồng đồng lòng xây dựng cơ nghiệp, cưới xong tài vận cả hai cùng khởi sắc.',
        cautionSigns: 'Nếu có 2–3 vạch ngắn mờ: Không phải là kết hôn 2–3 lần như lời đồn, mà chỉ phản ánh bạn là người giàu cảm xúc, từng có những mối tình sâu đậm thời trẻ trước khi tìm thấy bến đỗ đích thực.',
        remedy: `Luôn lắng nghe và chia sẻ cùng bạn đời; dùng vật phẩm màu **${remedyHy.colors}** (Hỷ Thần ${hy1}) để giữ lửa hạnh phúc gia đình.`
      },
      {
        id: 'line_mars',
        type: 'line',
        label: '🛡️ Đường Quý Nhân / Âm Đức Tuyến (Hộ Mệnh)',
        shortLabel: 'Quý Nhân',
        location: 'Đường cong chạy song song ngay phía bên trong đường Sinh Đạo (sát về phía gốc ngón cái).',
        goodSigns: 'Nét cong rõ ràng chạy ôm theo đường Sinh Đạo như một lớp áo giáp bảo vệ.',
        meaningGood: 'Báo hiệu bạn được hưởng phúc đức lớn từ ông bà tổ tiên (Âm Đức). Trong cuộc đời dù gặp biến cố hay khó khăn tài chính nào cũng có người bất ngờ xuất hiện cứu giúp vào phút chót!',
        cautionSigns: 'Chỉ khoảng 25–30% người có đường này rõ nét; nếu có dù chỉ một đoạn ngắn cũng là dấu hiệu đại phúc.',
        remedy: 'Chăm làm việc thiện, hiếu thuận với cha mẹ và giữ chữ Tín chính là cách nuôi dưỡng đường Âm Đức ngày càng đậm nét.'
      },
      {
        id: 'line_bracelet',
        type: 'line',
        label: '📿 Vòng Cổ Tay Càn Khôn (Phúc Thọ Tuyến)',
        shortLabel: 'Vòng Cổ Tay',
        location: 'Các đường ngấn vòng ngang nơi tiếp giáp giữa lòng bàn tay và cổ tay.',
        goodSigns: 'Có từ 2 đến 3 (hoặc 4) vòng cổ tay rõ nét, liền mạch như chuỗi vòng ngọc.',
        meaningGood: 'Biểu tượng của "Phúc – Lộc – Thọ" vẹn toàn: 1 vòng là sức khỏe dẻo dai, 2 vòng là trung vận giàu có, 3 vòng trở lên là hậu vận phúc lộc viên mãn, con cháu hiếu thảo.',
        cautionSigns: 'Nếu vòng đầu tiên hơi uốn cong lên giữa lòng bàn tay: Cần chú ý giữ ấm cơ thể và nghỉ ngơi điều độ.',
        remedy: `Có thể đeo vòng tay đá phong thủy hoặc đồng hồ hợp hành **Dụng Thần ${dung1}** tại cổ tay để tụ khí.`
      },
      {
        id: 'mount_jupiter',
        type: 'mount',
        label: '👑 Gò Mộc Tinh — Cung Tốn (Tài Lộc & Quyền Bính)',
        shortLabel: 'Gò Mộc Tinh',
        location: 'Phần thịt nổi lên ngay dưới gốc ngón tay trỏ (Ứng với Cung Tốn Đông Nam trong Bát Quái Chưởng).',
        goodSigns: 'Nổi cao vừa phải, đầy đặn, sắc da hồng nhuận, hoặc có vân chữ Thập / vân ngôi sao / vạch dọc trên gò.',
        meaningGood: 'Cung Tốn chủ về Tài Lộc và Quyền Chỉ Huy! Người có Gò Mộc Tinh đầy đặn có chí tiến thủ lớn, tự trọng cao, rất hợp làm lãnh đạo, quản lý hoặc tự mở doanh nghiệp riêng.',
        cautionSigns: 'Nếu gò này hơi thấp phẳng: Bạn là người khiêm tốn, thích làm chuyên môn độc lập hơn là tranh giành chức quyền.',
        remedy: 'Đeo nhẫn ở ngón trỏ hoặc giữ thẳng lưng, tự tin khi giao tiếp đàm phán để kích hoạt khí chất thủ lĩnh.'
      },
      {
        id: 'mount_saturn',
        type: 'mount',
        label: '⛰️ Gò Thổ Tinh — Cung Khảm/Trung (Kiên Định & Tích Sản)',
        shortLabel: 'Gò Thổ Tinh',
        location: 'Phần thịt ngay dưới gốc ngón tay giữa.',
        goodSigns: 'Đầy đặn, vững chãi, có đường Sự Nghiệp chạy thẳng lên tâm gò.',
        meaningGood: 'Sống có trách nhiệm, làm việc cẩn trọng chắc chắn, rất giỏi quản lý tài sản dài hạn và giữ chữ Tín.',
        cautionSigns: 'Nếu gò nhô quá cao kèm nhiều vân ngang: Đôi khi bạn hơi nghiêm khắc với bản thân và hay lo xa.',
        remedy: 'Dành thời gian thư giãn với thiên nhiên và chia sẻ bớt áp lực công việc cho cộng sự.'
      },
      {
        id: 'mount_apollo',
        type: 'mount',
        label: '☀️ Gò Thái Dương — Cung Ly (Danh Tiếng & Quý Nhân)',
        shortLabel: 'Gò Thái Dương',
        location: 'Phần thịt ngay dưới gốc ngón đeo nhẫn (áp út) — Ứng với Cung Ly Chính Nam.',
        goodSigns: 'Tròn đầy, hồng hào, có 1–2 đường chỉ dọc (Đường Thái Dương).',
        meaningGood: 'Tâm hồn phóng khoáng, có gu thẩm mỹ tinh tế, đi đâu cũng được mọi người yêu mến, dễ phát tài nhờ thương hiệu cá nhân và quý nhân nâng đỡ.',
        cautionSigns: 'Nếu không có vạch dọc hoặc gò phẳng: Tài lộc đến từ sự chăm chỉ tích lũy đều đặn thay vì lộc may rủi.',
        remedy: 'Giữ nụ cười tươi tắn, mở rộng kết nối xã hội để đón nguồn năng lượng Cung Ly rực rỡ.'
      },
      {
        id: 'mount_mercury',
        type: 'mount',
        label: '💬 Gò Thủy Tinh — Cung Khôn (Kinh Doanh & Con Cái)',
        shortLabel: 'Gò Thủy Tinh',
        location: 'Phần thịt ngay dưới gốc ngón tay út — Ứng với Cung Khôn Tây Nam.',
        goodSigns: 'Đầy đặn, sáng sủa, có các vạch dọc nhỏ ngắn (Vạch Tài Lộc Thương Mại).',
        meaningGood: 'Đầu óc nhạy bén với con số và thị trường, ăn nói thuyết phục, rất có lộc buôn bán thương mại và đường con cái hiếu thuận.',
        cautionSigns: 'Nếu ngón út thấp hơn vạch đốt trên cùng của ngón áp út: Tính tình thẳng thắn thật thà, khi ký kết hợp đồng cần đọc kỹ điều khoản.',
        remedy: 'Có thể nuôi ngón tay út dài thêm một chút hoặc đeo nhẫn nhỏ ở ngón út để bổ trợ vận quý nhân và ăn nói.'
      },
      {
        id: 'mount_venus',
        type: 'mount',
        label: '🏡 Gò Kim Tinh — Cung Cấn (Phúc Đức & Nhà Đất)',
        shortLabel: 'Gò Kim Tinh',
        location: 'Vùng thịt lớn nhất nằm ở gốc ngón tay cái, được bao bọc bởi đường Sinh Đạo.',
        goodSigns: 'Dày dặn, đàn hồi tốt, hồng hào ấm áp và có các đường vân lưới mảnh đều đặn (Vân Âm Đức).',
        meaningGood: 'Đây là "Kho Điền Sản & Sinh Lực" trên bàn tay! Người có Gò Kim Tinh đầy đặn giàu lòng nhân ái, sức khỏe bền bỉ, rất có lộc về nhà cửa, đất đai và gia đình đầm ấm.',
        cautionSigns: 'Nếu gò mềm nhão hoặc mỏng: Cần tập thể dục đều đặn để tăng cường khí huyết.',
        remedy: 'Tích cực bồi đắp phúc đức gia đình và ưu tiên tích sản vào bất động sản an toàn.'
      },
      {
        id: 'mount_luna',
        type: 'mount',
        label: '🌙 Gò Thái Âm — Cung Càn (Trực Giác & Xuất Ngoại)',
        shortLabel: 'Gò Thái Âm',
        location: 'Phần thịt dày ở góc dưới lòng bàn tay, phía đối diện với gốc ngón cái (bên dưới phía ngón út kéo xuống cổ tay).',
        goodSigns: 'Đầy đặn, săn chắc, có đường xiên nhẹ hướng lên (Đường Du Lịch / Xuất Ngoại).',
        meaningGood: 'Trí tưởng tượng phong phú, trực giác tâm linh nhạy bén, rất có duyên đi xa lập nghiệp, làm việc với đối tác nước ngoài hoặc phát triển ở phương xa.',
        cautionSigns: 'Nếu nhiều đường ngang rối: Hay mơ mộng hoặc dễ bị cảm xúc chi phối khi trời mưa/đổi mùa.',
        remedy: 'Ghi chép lại các ý tưởng sáng tạo và tận dụng các chuyến công tác xa để mở rộng tầm nhìn.'
      },
      {
        id: 'mount_mars',
        type: 'mount',
        label: '⚔️ Gò Hỏa Tinh — Cung Chấn & Đoài (Bản Lĩnh Vượt Khó)',
        shortLabel: 'Gò Hỏa Tinh',
        location: 'Gồm Hỏa Tinh Dương (nằm giữa gốc ngón cái và ngón trỏ) và Hỏa Tinh Âm (nằm giữa đường Tâm Đạo và Trí Đạo phía rìa bàn tay).',
        goodSigns: 'Vững chắc, đầy đặn vừa phải.',
        meaningGood: 'Đại diện cho lòng dũng cảm, sự kiên cường trước sóng gió: Hỏa Tinh Dương là tinh thần dám xông pha mở đường; Hỏa Tinh Âm là bản lĩnh chịu đựng áp lực không bao giờ bỏ cuộc.',
        cautionSigns: 'Nếu Hỏa Tinh Dương quá nhô cao: Tính tình đôi lúc hơi nóng nảy thẳng tính.',
        remedy: 'Luyện hít thở sâu 3 giây trước khi phản hồi những tình huống căng thẳng để luôn giữ thế chủ động.'
      },
      {
        id: 'mount_plain',
        type: 'mount',
        label: '💰 Minh Đường Giữa Lòng Bàn Tay (Kho Tụ Tài Trung Cung)',
        shortLabel: 'Kho Tiền Minh Đường',
        location: 'Vùng trũng nằm ngay chính giữa lòng bàn tay, được bao quanh bởi các Gò Bát Quái xung quanh.',
        goodSigns: 'Khi khum nhẹ bàn tay lại, vùng giữa lòng bàn tay lõm sâu xuống tạo thành "Bồn tụ thủy" (đổ thử vài giọt nước vào giữ được lâu không chảy tràn ra kẽ tay).',
        meaningGood: 'Khẩu quyết Thủ Tướng Học: **"Chưởng tâm tàng thủy, phú quý vô song"** (Giữa lòng bàn tay giữ được nước là tướng đại phú quý, kiếm tiền giỏi mà giữ tiền cũng cực kỳ chắc!).',
        cautionSigns: 'Nếu giữa lòng bàn tay nhô cao hơn cả các gò xung quanh: Tiền làm ra dễ chi tiêu hết ngay, nên nhờ người phối ngẫu giữ két tiền hoặc mua tài sản tích lũy.',
        remedy: 'Tập thói quen trích tối thiểu 20% thu nhập mỗi tháng vào tài khoản tích sản tự động ngay khi nhận tiền.'
      },
      // 5 NGÓN TAY & TAM ĐÌNH 15 ĐỐT NGÓN TAY (NGŨ CHỈ TAM ĐÌNH PHÁP)
      {
        id: 'finger_thumb',
        type: 'finger',
        label: '👍 Ngón Tay Cái (Đại Chỉ • Hành Mộc — Quân Chủ, Cha Mẹ & Ý Chí)',
        shortLabel: '👍 Ngón Cái',
        location: 'Ngón lớn nhất đứng độc lập, thống lĩnh 4 ngón còn lại ("Quân Chủ Chi Chỉ"). Chia làm 2 đốt chính: Đốt 1 (Đầu ngón - Ý chí quyết đoán) & Đốt 2 (Giữa ngón - Lý trí & Mưu lược).',
        goodSigns: 'Ngón cái dày dặn, vươn cao gần tới đốt giữa ngón trỏ; khớp giữa có "Vân Mắt Phượng" khép kín hoặc "Vân Phu Tử Nhãn"; đốt 1 và đốt 2 dài cân xứng nhau.',
        meaningGood: '• **Đốt 1 (Thượng đình) đầy đặn:** Ý chí sắt đá, tự lực lập nghiệp sớm, làm chủ cuộc chơi.\n• **Đốt 2 (Trung đình) có vạch dọc (Lý Tài Văn):** Cực giỏi quản lý vốn và mưu lược tài chính.\n• **Gốc ngón (Hạ đình - Gò Kim Tinh) dày:** Phúc đức cha mẹ để lại rất lớn, điền sản vững vàng.',
        cautionSigns: 'Nếu ngón cái quá ngắn hoặc mềm yếu: Thời trẻ dễ do dự khi đứng trước quyết định lớn; nếu đốt 1 quá dài hơn đốt 2: Cần lắng nghe ý kiến cố vấn để tránh chủ quan.',
        remedy: `Đeo nhẫn hoặc thường xuyên xoa bóp ngón cái để kích hoạt **Mộc Khí** và bản lĩnh tự chủ hợp **Dụng Thần ${dung1}**.`
      },
      {
        id: 'finger_index',
        type: 'finger',
        label: '☝️ Ngón Tay Trỏ (Thực Chỉ • Hành Hỏa — Quyền Bính, Tham Vọng & Chỉ Huy)',
        shortLabel: '☝️ Ngón Trỏ',
        location: 'Ngón chỉ huy gắn liền với Gò Mộc Tinh (Cung Tốn Tài Lộc). Chia làm 3 đốt (Tam Đình): Đốt 1 (Trực giác lãnh đạo), Đốt 2 (Khát vọng quản trị), Đốt 3 (Uy lực thực thi).',
        goodSigns: 'Thẳng tắp, tròn đầy, áp sát vào ngón giữa không có khe hở lớn; trên 3 đốt có các đường vân ngang/dọc nhỏ mịn ("Quyền Quý Văn").',
        meaningGood: '• **Đốt 1 dài nhất:** Trực giác chính trị, tôn giáo và tầm nhìn chiến lược xuất sắc.\n• **Đốt 2 dài nhất:** Tham vọng thăng tiến mạnh mẽ, giỏi quản lý nhân sự và tổ chức.\n• **Đốt 3 dày rộng:** Khí chất uy nghiêm, nói lời có trọng lượng, dễ nắm giữ chức vụ cao.',
        cautionSigns: 'Nếu ngón trỏ cong nghiêng nhiều về ngón giữa: Tính cách cầu toàn, hay gánh vác phần việc khó về mình.',
        remedy: `Khi muốn cầu thăng tiến, thi cử hoặc mở rộng quyền lực kinh doanh, hãy kích hoạt ngón trỏ (Hành Hỏa) kết hợp hướng **${remedyDung.directions}**.`
      },
      {
        id: 'finger_middle',
        type: 'finger',
        label: '🖕 Ngón Tay Giữa (Trung Chỉ • Hành Thổ — Bản Mệnh, Kỷ Luật & Trụ Cột Tài Sản)',
        shortLabel: '🖕 Ngón Giữa',
        location: 'Ngón cao nhất làm trụ cột trung tâm của cả bàn tay, gắn với Gò Thổ Tinh và Đường Sự Nghiệp (Ngọc Trụ Văn).',
        goodSigns: 'Ngay ngắn, thẳng đứng như cột trụ, cao vượt rõ rệt so với ngón trỏ và ngón áp út, kẽ chân ngón khít kín hoàn toàn.',
        meaningGood: '• **Đốt 1 (Thượng đình) dài:** Tư duy pháp luật, triết học, nghiên cứu sâu sắc.\n• **Đốt 2 (Trung đình) dài và dày:** Rất có duyên với bất động sản, xây dựng, nông nghiệp công nghệ cao và quản trị tài sản cố định.\n• **Đốt 3 (Hạ đình) đầy đặn:** Sức bền thể chất tốt, trung vận tích lũy cơ đồ vững như bàn thạch.',
        cautionSigns: 'Nếu ngón giữa bị lệch hoặc khe chân ngón hở rộng: Thời trẻ dễ đổi nghề 1–2 lần trước khi tìm thấy sự nghiệp chính.',
        remedy: `Ngón Giữa thuộc hành Thổ là nơi **"Khóa Kho Tiền"** — đeo nhẫn ngón giữa giúp chặn đứng thất thoát tài chính.`
      },
      {
        id: 'finger_ring',
        type: 'finger',
        label: '💍 Ngón Đeo Nhẫn / Áp Út (Vô Danh Chỉ • Hành Kim — Hôn Nhân, Danh Tiếng & Lộc Đầu Tư)',
        shortLabel: '💍 Ngón Áp Út',
        location: 'Ngón gắn liền với Gò Thái Dương (Cung Ly Danh Vọng) và mạch máu nối thẳng về Tim.',
        goodSigns: 'Thẳng đẹp, dài gần bằng hoặc cao hơn ngón trỏ, áp sát ngón giữa không hở khe.',
        meaningGood: '• **Đốt 1 (Thượng đình) dài:** Năng khiếu nghệ thuật, thẩm mỹ, sáng tạo thiên bẩm.\n• **Đốt 2 (Trung đình) đầy đặn:** Nhạy bén với đầu tư, vàng bạc, tài chính và xây dựng thương hiệu cá nhân nổi tiếng.\n• **Đốt 3 (Hạ đình) hồng nhuận:** Đời sống hôn nhân lãng mạn, vợ chồng hòa thuận, có số hưởng phúc vật chất.',
        cautionSigns: 'Nếu giữa ngón áp út và ngón út có khe hở lớn: Chi tiêu hào phóng cho người thân và sở thích cá nhân.',
        remedy: `Giữ ngón áp út luôn sạch đẹp, đeo nhẫn cưới/nhẫn phong thủy hợp **Hỷ Thần ${hy1}** để vượng cả nhân duyên lẫn hoạch tài.`
      },
      {
        id: 'finger_pinky',
        type: 'finger',
        label: '🤙 Ngón Tay Út (Tiểu Chỉ • Hành Thủy — Quý Tử, Tài Ăn Nói & Lộc Hậu Vận)',
        shortLabel: '🤙 Ngón Út',
        location: 'Ngón ngoài cùng gắn với Gò Thủy Tinh (Thương mại & Con cái). Tiêu chuẩn vàng là đầu ngón út cao vượt qua đường ngấn đốt đầu tiên của ngón áp út ("Tiểu Chỉ Quá Tam Quan").',
        goodSigns: 'Ngón út thẳng, đầu ngón vươn cao qua vạch đốt trên cùng của ngón áp út, hoặc có 3 đốt rõ ràng hồng hào.',
        meaningGood: '• **Đốt 1 (Thượng đình) dài nhất:** Bậc thầy ngôn từ, ngoại giao, đàm phán, giảng dạy và truyền thông.\n• **Đốt 2 (Trung đình) dài nhất:** Đầu óc kinh doanh thương mại, tính toán lợi nhuận cực kỳ sắc sảo.\n• **Đốt 3 (Hạ đình) đầy đặn:** Đường con cái hiếu thuận, thành đạt và tuổi già (từ 55 tuổi trở đi) an nhàn phú quý.',
        cautionSigns: 'Nếu ngón út thấp hơn vạch đốt 1 ngón áp út: Bạn sống quá thật thà, dễ chịu thiệt khi thương lượng hoặc ngại từ chối.',
        remedy: `Mẹo phong thủy cực nghiệm: Nuôi móng ngón tay út dài vượt qua vạch đốt 1 của ngón áp út hoặc đeo nhẫn nhỏ ở ngón út để kích hoạt vận Quý Nhân!`
      }
    ];

    const selectedZoneObj = SVG_ZONES.find(z => z.id === selectedZoneId) || SVG_ZONES[0];

    // 4. BỘ CHẨN ĐOÁN CHUYÊN SÂU 12 TIÊU CHÍ "TỰ SOI BÀN TAY MÌNH" (CHIA 3 NHÓM KHOA HỌC) & BÁO CÁO TỔNG HỢP TƯỚNG PHÁP
    const QUIZ_QUESTIONS = [
      // --- NHÓM 1: HÌNH THÁI NGÓN TAY & KHUNG XƯƠNG (QUYỀN LỰC • TƯ DUY • GIỮ TIỀN) ---
      {
        key: 'fingerGap',
        group: 'fingers',
        groupTitle: '🖐️ Nhóm 1: Hình Thái 5 Ngón Tay & Khung Xương',
        title: '1️⃣ Khi duỗi thẳng và khép tự nhiên 4 ngón tay lại, kẽ ngón tay của bạn:',
        howToLook: 'Đưa bàn tay lên ngang tầm mắt, duỗi thẳng tự nhiên (không gồng ép) và nhìn vào 3 khe giữa ngón trỏ – giữa – áp út – út.',
        options: [
          { val: 'tight', label: '🔒 Khít kín hoàn toàn (Không lọt ánh sáng qua kẽ tay)', wWealth: 24, wLuck: 18, wCareer: 20, wHealth: 19, wWisdom: 21, wLove: 20, badge: 'Tướng Giữ Kho Vàng', note: 'Khẩu quyết: "Chỉ khích bất lộ thiên, vạn quán gia tài thiên". Bạn quản lý tài chính cực kỳ kỷ luật, biết tích tiểu thành đại, tiền vào két rất khó thất thoát.' },
          { val: 'slight_gap', label: '✨ Khít ở phần trên nhưng có khe nhỏ ở gốc ngón tay', wWealth: 20, wLuck: 21, wCareer: 20, wHealth: 20, wWisdom: 20, wLove: 21, badge: 'Tướng Công Thủ Toàn Diện', note: 'Bạn biết cân bằng hoàn hảo giữa tiết kiệm và đầu tư hưởng thụ; chi tiêu có kế hoạch nhưng sẵn sàng xuống tiền nhanh khi gặp cơ hội sinh lời.' },
          { val: 'wide_gap', label: '🌊 Có khe hở rõ giữa các ngón tay', wWealth: 16, wLuck: 23, wCareer: 19, wHealth: 19, wWisdom: 20, wLove: 22, badge: 'Tướng Hào Sảng Đại Tài', note: 'Tính cách phóng khoáng, trọng tình nghĩa, không thích bị gò bó. Dòng tiền của bạn thuộc dạng "vào lớn – ra lớn", nên mua ngay Vàng / Bất động sản hoặc giao người thân giữ két để tụ tài!' }
        ]
      },
      {
        key: 'fingerRatio',
        group: 'fingers',
        groupTitle: '🖐️ Nhóm 1: Hình Thái 5 Ngón Tay & Khung Xương',
        title: '2️⃣ So sánh độ dài giữa Ngón Trỏ (Chỉ huy) và Ngón Đeo Nhẫn (Áp út):',
        howToLook: 'Đặt bàn tay phẳng trên mặt bàn, nhìn xem đầu ngón trỏ hay đầu ngón đeo nhẫn nhô cao hơn.',
        options: [
          { val: 'ring_longer', label: '🚀 Ngón Đeo Nhẫn (Áp út) dài hơn Ngón Trỏ', wWealth: 23, wLuck: 21, wCareer: 21, wHealth: 20, wWisdom: 22, wLove: 21, badge: 'Nhạy Bén Đầu Tư & Nghệ Thuật', note: 'Gò Thái Dương vượng: Bạn có trực giác kinh doanh, đầu tư, công nghệ và thẩm mỹ rất nhạy bén; dám chấp nhận thử thách để tạo đột phá tài chính.' },
          { val: 'index_longer', label: '👑 Ngón Trỏ dài hơn Ngón Đeo Nhẫn', wWealth: 20, wLuck: 19, wCareer: 25, wHealth: 20, wWisdom: 22, wLove: 19, badge: 'Bản Lĩnh Thủ Lĩnh (Gò Mộc Tinh)', note: 'Gò Mộc Tinh (Cung Tốn) vượng: Bẩm sinh có uy quyền chỉ huy, tự trọng cao, cực kỳ hợp làm quản lý, lãnh đạo đội ngũ và hoạch định chiến lược.' },
          { val: 'equal_len', label: '☯️ Ngón Trỏ và Ngón Đeo Nhẫn cao gần bằng nhau', wWealth: 20, wLuck: 23, wCareer: 20, wHealth: 21, wWisdom: 21, wLove: 24, badge: 'Quân Bình & Hòa Hợp', note: 'Nội tâm điềm đạm, công bằng, giỏi lắng nghe và dung hòa mọi mối quan hệ nên đi đâu cũng được quý mến, hôn nhân êm ấm.' }
        ]
      },
      {
        key: 'thumbShape',
        group: 'fingers',
        groupTitle: '🖐️ Nhóm 1: Hình Thái 5 Ngón Tay & Khung Xương',
        title: '3️⃣ Hình dáng & Đường vân ở khớp đốt Ngón Tay Cái ("Quân Chủ Chi Chỉ"):',
        howToLook: 'Nhìn vào ngón tay cái (đại diện cho Ý chí bản thân và Phúc đức cha mẹ), đặc biệt là đường ngấn ở khớp giữa đốt 1 và đốt 2.',
        options: [
          { val: 'thumb_phoenix', label: '👁️ Khớp đốt ngón cái có "Vân Mắt Phượng" (Khép kín như hình con mắt/hạt lúa)', wWealth: 24, wLuck: 25, wCareer: 22, wHealth: 21, wWisdom: 24, wLove: 25, badge: 'Quý Tướng Phượng Nhãn Văn', note: 'Đệ nhất quý tướng trên ngón cái! Người có Vân Mắt Phượng cực kỳ thông tuệ, trực giác chuẩn xác, số vượng phu ích tử (hoặc lấy được bạn đời hiền tài, giàu sang).' },
          { val: 'thumb_straight', label: '🏛️ Ngón cái dày dặn, thẳng cứng cáp, gốc ngón đầy đặn', wWealth: 22, wLuck: 20, wCareer: 24, wHealth: 23, wWisdom: 22, wLove: 20, badge: 'Ý Chí Thép & Tự Chủ', note: 'Bạn là người quyết đoán, kiên định, nói lời giữ lời, có khả năng tự tay lập nên cơ nghiệp vững chắc và được hưởng phúc ấm từ cha mẹ.' },
          { val: 'thumb_flexible', label: '🌿 Đầu ngón cái hơi uốn cong mềm dẻo ra phía sau', wWealth: 19, wLuck: 22, wCareer: 20, wHealth: 20, wWisdom: 23, wLove: 22, badge: 'Linh Hoạt & Giỏi Ngoại Giao', note: 'Tư duy mềm dẻo, ứng biến cực nhanh trong giao tiếp và thương lượng, sống tình cảm hào phóng và có tài nghệ thuật.' }
        ]
      },
      {
        key: 'pinkyLength',
        group: 'fingers',
        groupTitle: '🖐️ Nhóm 1: Hình Thái 5 Ngón Tay & Khung Xương',
        title: '4️⃣ Độ dài Ngón Tay Út so với vạch đốt trên cùng của Ngón Đeo Nhẫn ("Quá Tam Quan"):',
        howToLook: 'Khép ngón út sát vào ngón đeo nhẫn, xem đầu ngón út cao hơn, ngang bằng hay thấp hơn đường ngấn đốt thứ nhất (từ trên xuống) của ngón đeo nhẫn.',
        options: [
          { val: 'pinky_high', label: '🌟 Đầu ngón út VƯỢT CAO HƠN vạch đốt đầu ngón áp út ("Quá Tam Quan")', wWealth: 23, wLuck: 24, wCareer: 22, wHealth: 22, wWisdom: 23, wLove: 23, badge: 'Tiểu Chỉ Quá Tam Quan (Đại Phúc)', note: 'Cổ nhân gọi là "Tiểu chỉ quá tam quan, bất sầu một đời ăn mặc": Bạn có tài ăn nói thuyết phục, duyên quý nhân cực vượng, con cái hiếu thảo và hậu vận rất sung túc!' },
          { val: 'pinky_even', label: '⚖️ Đầu ngón út CAO NGANG BẰNG vạch đốt đầu ngón áp út', wWealth: 20, wLuck: 21, wCareer: 20, wHealth: 21, wWisdom: 21, wLove: 21, badge: 'Cân Bằng & Giữ Chữ Tín', note: 'Tính cách chừng mực, đĩnh đạc, giao tiếp khéo léo vừa đủ, trung vận và hậu vận bình an, gia đạo thuận hòa.' },
          { val: 'pinky_short', label: '🌱 Đầu ngón út THẤP HƠN vạch đốt đầu ngón áp út', wWealth: 17, wLuck: 18, wCareer: 18, wHealth: 19, wWisdom: 19, wLove: 19, badge: 'Chân Thật & Ngay Thẳng', note: 'Bạn sống rất chân thành, thẳng tính, thương người nhưng đôi khi dễ cả tin. Mẹo hóa giải cực dễ: Nuôi móng ngón tay út dài vượt qua vạch đốt ngón áp út hoặc đeo nhẫn ngón út để kích vận Quý Nhân!' }
        ]
      },

      // --- NHÓM 2: ĐƯỜNG CHỈ TAY CHUYÊN SÂU (TRÍ TUỆ • TÌNH CẢM • SỰ NGHIỆP) ---
      {
        key: 'lineDepth',
        group: 'lines',
        groupTitle: '〰️ Nhóm 2: Cấu Trúc Đường Chỉ Tay Chuyên Sâu',
        title: '5️⃣ Độ sâu, độ nét & màu sắc của 3 đường chỉ tay chính (Tâm – Trí – Sinh):',
        howToLook: 'Quan sát 3 đường lớn nhất trong lòng bàn tay dưới ánh sáng tự nhiên.',
        options: [
          { val: 'deep_pink', label: '🌟 Sâu, rõ nét như khắc, đường chỉ hồng nhuận không đứt đoạn', wWealth: 23, wLuck: 22, wCareer: 23, wHealth: 24, wWisdom: 22, wLove: 22, badge: 'Tam Tài Đắc Cách', note: 'Thiên – Nhân – Địa văn đều vượng: Khí huyết dồi dào, mục tiêu sống rõ ràng, làm việc gì cũng tập trung cao độ nên tỷ lệ thành công rất lớn.' },
          { val: 'slender_branch', label: '🌿 Nét thanh mảnh, có các nhánh nhỏ hướng lên như cành lộc', wWealth: 19, wLuck: 23, wCareer: 19, wHealth: 19, wWisdom: 24, wLove: 22, badge: 'Đa Tài & Nhạy Cảm Tinh Tế', note: 'Trí tuệ linh hoạt, giàu óc thẩm mỹ và sáng tạo; các nhánh nhỏ hướng lên là "Nhánh Lộc" báo hiệu bạn có nhiều nghề tay trái hoặc nguồn thu phụ.' },
          { val: 'chained_broken', label: '⚖️ Hơi mờ, nông hoặc có đoạn vân mắt xích nhỏ', wWealth: 16, wLuck: 17, wCareer: 17, wHealth: 16, wWisdom: 20, wLove: 18, badge: 'Nội Tâm Sâu Sắc', note: 'Bạn là người sống nội tâm, hay suy nghĩ cầu toàn và lo cho người khác. Chỉ cần rèn luyện thể thao và tập trung vào 1 mục tiêu mũi nhọn thì trung vận sẽ bứt phá.' }
        ]
      },
      {
        key: 'headLifeOrigin',
        group: 'lines',
        groupTitle: '〰️ Nhóm 2: Cấu Trúc Đường Chỉ Tay Chuyên Sâu',
        title: '6️⃣ Điểm khởi đầu của Đường Trí Đạo & Đường Sinh Đạo (Chỗ kẽ ngón cái – ngón trỏ):',
        howToLook: 'Nhìn vào mép bàn tay nằm giữa ngón cái và ngón trỏ xem đường ở giữa (Trí Đạo) và đường cong bên dưới (Sinh Đạo) dính vào nhau hay tách rời nhau.',
        options: [
          { val: 'joined_start', label: '🤝 Dính chung nhau một đoạn ngắn (1–2cm) rồi mới tách làm hai', wWealth: 21, wLuck: 21, wCareer: 21, wHealth: 21, wWisdom: 22, wLove: 22, badge: 'Thận Trọng & Chắc Chắn', note: 'Mẫu người chu đáo, "uốn lưỡi bảy lần trước khi nói", luôn chuẩn bị kỹ lưỡng phương án dự phòng nên bước đi trong sự nghiệp rất an toàn, bền vững.' },
          { val: 'split_start', label: '🦅 Tách rời nhau ngay từ điểm đầu (Có khoảng hở rõ — "Xuyên Tự Chưởng")', wWealth: 23, wLuck: 20, wCareer: 24, wHealth: 21, wWisdom: 23, wLove: 19, badge: 'Tiên Phong Độc Lập', note: 'Cá tính độc lập cực mạnh! Bạn ghét sự rập khuôn, dám nghĩ dám làm, tự lập từ rất sớm và cực kỳ hợp làm chủ doanh nghiệp hoặc khai phá thị trường mới.' },
          { val: 'simian_line', label: '⚡ Đường Trí Đạo & Tâm Đạo chập làm 1 đường ngang thẳng ("Chữ Nhất / Đoạn Chưởng")', wWealth: 25, wLuck: 21, wCareer: 25, wHealth: 21, wWisdom: 25, wLove: 18, badge: 'Bàn Tay Chữ Nhất (Đại Quyền)', note: 'Cực phẩm hiếm gặp ("Tay chữ Nhất đánh chết người, hoặc làm Tướng hoặc làm Vua thương trường"): Ý chí tập trung 200%, bản lĩnh phi thường, làm chủ vận mệnh lớn!' }
        ]
      },
      {
        key: 'heartLineEnd',
        group: 'lines',
        groupTitle: '〰️ Nhóm 2: Cấu Trúc Đường Chỉ Tay Chuyên Sâu',
        title: '7️⃣ Điểm kết thúc của Đường Tâm Đạo (Đường ngang cao nhất hướng về ngón trỏ/giữa):',
        howToLook: 'Dò theo đường Tâm Đạo từ phía rìa ngón út chạy sang phía ngón trỏ và ngón giữa xem đuôi của nó dừng ở đâu.',
        options: [
          { val: 'end_jupiter', label: '💖 Vươn lên dưới gốc Ngón Trỏ hoặc tách nhánh đuôi cá/đuôi phượng ("Tam Xà Tuyến")', wWealth: 22, wLuck: 24, wCareer: 21, wHealth: 22, wWisdom: 21, wLove: 25, badge: 'Vượng Hôn Nhân & Quý Nhân', note: 'Trái tim nhân hậu, chân thành và giàu lý tưởng. Đặc biệt nếu đuôi tách 2–3 nhánh nhỏ (Đuôi Phượng) là dấu hiệu hôn nhân viên mãn, cưới xong tài lộc hưng vượng!' },
          { val: 'end_between', label: '🌸 Uốn cong đi vào đúng khe giữa Ngón Trỏ và Ngón Giữa', wWealth: 21, wLuck: 22, wCareer: 21, wHealth: 22, wWisdom: 22, wLove: 24, badge: 'Thấu Tình Đạt Lý', note: 'Vị trí chuẩn mực nhất của đường Tâm Đạo: Bạn vừa sống tình cảm ấm áp, vừa giữ được sự tỉnh táo sáng suốt nên rất ít khi chịu thiệt thòi trong tình duyên.' },
          { val: 'end_saturn', label: '⛰️ Dừng lại ngay dưới gốc Ngón Giữa (Gò Thổ Tinh) hoặc chạy ngang thẳng', wWealth: 22, wLuck: 19, wCareer: 22, wHealth: 20, wWisdom: 22, wLove: 19, badge: 'Lý Trí & Thực Tế', note: 'Trong tình cảm bạn không thích nói lời sến súa mà thể hiện bằng hành động thực tế, chăm lo tài chính và sự ổn định lâu dài cho gia đình.' }
        ]
      },
      {
        key: 'fateLineStatus',
        group: 'lines',
        groupTitle: '〰️ Nhóm 2: Cấu Trúc Đường Chỉ Tay Chuyên Sâu',
        title: '8️⃣ Đường Sự Nghiệp (Ngọc Trụ Văn — Đường dọc giữa lòng bàn tay hướng lên ngón giữa):',
        howToLook: 'Nhìn dọc theo trục chính giữa lòng bàn tay từ cổ tay lên gốc ngón tay giữa.',
        options: [
          { val: 'fate_strong', label: '🏛️ Có đường dọc thẳng rõ nét (Kết hợp 3 đường kia tạo thành "Vân Chữ M")', wWealth: 25, wLuck: 23, wCareer: 25, wHealth: 21, wWisdom: 23, wLove: 21, badge: 'Ngọc Trụ Văn / Vân Chữ M', note: 'Trụ cột sự nghiệp kiên cố! Càng qua tuổi 30–35 (khi đường này vượt qua đường Trí Đạo ở giữa tay), sự nghiệp và tài sản tích lũy của bạn càng thăng hoa rực rỡ.' },
          { val: 'fate_luna', label: '🌙 Đường Sự Nghiệp bắt nguồn nghiêng từ Gò Thái Âm (phía rìa dưới ngón út) đi lên', wWealth: 22, wLuck: 25, wCareer: 22, wHealth: 20, wWisdom: 22, wLove: 23, badge: 'Thành Danh Nhờ Công Chúng & Phương Xa', note: 'Bạn có duyên cực lớn với khách hàng, công chúng, truyền thông hoặc đi lập nghiệp xa quê hương; đi đến đâu cũng được người ngoài yêu mến nâng đỡ.' },
          { val: 'fate_faint', label: '🕊️ Đường dọc mờ nhạt, đứt đoạn hoặc không có đường dọc cố định', wWealth: 19, wLuck: 20, wCareer: 19, wHealth: 21, wWisdom: 21, wLove: 21, badge: 'Tự Do Đa Ngành Nghề', note: 'Không có đường Sự Nghiệp cố định hoàn toàn KHÔNG xấu! Nó cho thấy bạn có tâm hồn tự do, linh hoạt chuyển đổi nhiều lĩnh vực kinh doanh và tự định đoạt cuộc đời mình.' }
        ]
      },

      // --- NHÓM 3: KHO TIỀN MINH ĐƯỜNG, KHÍ SẮC & MÓNG TAY ĐÔNG Y (TỤ TÀI • PHÚC THỌ • KHÍ HUYẾT) ---
      {
        key: 'palmHollow',
        group: 'vitality',
        groupTitle: '🌡️ Nhóm 3: Kho Tiền Minh Đường, Khí Sắc & Móng Tay Đông Y',
        title: '9️⃣ Độ trũng vùng chính giữa lòng bàn tay (Kho Tiền Minh Đường):',
        howToLook: 'Khum nhẹ bàn tay tự nhiên như đang hứng nước, nhìn xem vùng chính giữa lòng bàn tay có lõm sâu xuống hay không.',
        options: [
          { val: 'deep_hollow', label: '🥣 Giữa lòng bàn tay trũng sâu, các gò xung quanh nổi đầy ("Minh Đường Tụ Thủy")', wWealth: 25, wLuck: 23, wCareer: 21, wHealth: 21, wWisdom: 21, wLove: 21, badge: 'Chưởng Tâm Tàng Thủy (Đại Phú)', note: 'Đúng câu "Chưởng tâm tàng thủy, phú quý vô song": Lòng bàn tay như chiếc bồn tụ nước, báo hiệu hậu vận sở hữu kho tài sản, nhà đất và tích lũy cực kỳ dồi dào!' },
          { val: 'flat_palm', label: '✋ Lòng bàn tay đầy đặn, phẳng đều và vững chãi', wWealth: 19, wLuck: 20, wCareer: 22, wHealth: 22, wWisdom: 20, wLove: 20, badge: 'Thực Chiến & Năng Động', note: 'Bạn là người hành động thực tế, tiền kiếm được thường thích xoay vòng tái đầu tư ngay vào công việc hoặc nâng cao chất lượng sống.' }
        ]
      },
      {
        key: 'braceletCount',
        group: 'vitality',
        groupTitle: '🌡️ Nhóm 3: Kho Tiền Minh Đường, Khí Sắc & Móng Tay Đông Y',
        title: '🔟 Số đường ngấn Vòng Cổ Tay (Vòng Càn Khôn / Phúc Thọ Tuyến):',
        howToLook: 'Hơi gập nhẹ bàn tay vào phía trong để nhìn rõ các đường ngấn ngang nơi cổ tay tiếp giáp lòng bàn tay.',
        options: [
          { val: 'brace_3', label: '📿 Có từ 3 đến 4 vòng cổ tay rõ nét, liền mạch như chuỗi ngọc', wWealth: 23, wLuck: 25, wCareer: 21, wHealth: 25, wWisdom: 21, wLove: 23, badge: 'Tam Hoàn Càn Khôn (Phúc Lộc Thọ)', note: 'Vòng thứ 1 chủ Sức khỏe, vòng thứ 2 chủ Tài lộc, vòng thứ 3 chủ Phúc đức & Danh vọng. Có đủ 3 vòng rõ nét là tướng trường thọ, hậu vận an nhàn phú quý!' },
          { val: 'brace_2', label: '✨ Có 2 vòng cổ tay rõ nét', wWealth: 20, wLuck: 21, wCareer: 21, wHealth: 22, wWisdom: 20, wLove: 21, badge: 'Trung Vận Hưng Thịnh', note: 'Thể lực dẻo dai, từ sau tuổi 32 trở đi tài chính và gia đạo đi vào quỹ đạo ổn định, vững vàng.' },
          { val: 'brace_1', label: '🌱 Có 1 vòng cổ tay đậm rõ', wWealth: 18, wLuck: 18, wCareer: 20, wHealth: 19, wWisdom: 20, wLove: 19, badge: 'Tự Lực Kiên Cường', note: 'Ý chí tự lập cao; nên đeo thêm đồng hồ hoặc vòng tay phong thủy hợp Dụng Thần tại cổ tay để bổ sung thêm vòng tụ khí.' }
        ]
      },
      {
        key: 'skinTouch',
        group: 'vitality',
        groupTitle: '🌡️ Nhóm 3: Kho Tiền Minh Đường, Khí Sắc & Móng Tay Đông Y',
        title: '1️⃣1️⃣ Cảm giác da lòng bàn tay & Độ đàn hồi thịt gốc ngón cái (Gò Kim Tinh):',
        howToLook: 'Dùng ngón cái tay kia ấn nhẹ vào vùng thịt dày gốc ngón cái (Gò Kim Tinh) và xoa nhẹ hai lòng bàn tay vào nhau.',
        options: [
          { val: 'soft_warm', label: '☁️ Da tay mềm mại như bông, ấm áp và hồng nhuận ("Chưởng Nhuyễn Như Miên")', wWealth: 25, wLuck: 25, wCareer: 22, wHealth: 23, wWisdom: 24, wLove: 24, badge: 'Chưởng Nhuyễn Như Miên (Quý Cách)', note: 'Cổ thư khẳng định: "Bàn tay mềm như bông, cả đời hưởng lộc trời cho". Bạn là người kiếm tiền bằng trí óc, tâm đức sáng và rất có số hưởng phúc thanh nhàn!' },
          { val: 'firm_elastic', label: '💪 Da tay săn chắc, dày dặn, ấn vào Gò Kim Tinh bật nảy đàn hồi ngay', wWealth: 22, wLuck: 21, wCareer: 24, wHealth: 25, wWisdom: 21, wLove: 22, badge: 'Khí Huyết Sung Mãn', note: 'Sức sống và nội lực cực kỳ dồi dào, làm việc không biết mệt mỏi, tự tay gây dựng điền sản và bảo vệ gia đình vững chắc.' },
          { val: 'hard_dry', label: '🍂 Da tay hơi khô/mỏng hoặc bàn tay thường hay mát lạnh', wWealth: 17, wLuck: 18, wCareer: 19, wHealth: 16, wWisdom: 20, wLove: 19, badge: 'Tận Tụy & Cần Bồi Bổ Dương Khí', note: 'Bạn là người sống trách nhiệm, hay lo nghĩ nên hao tổn tân dịch. Nên ngâm tay/chân nước ấm gừng sả buổi tối và vận động để kích hoạt tuần hoàn máu.' }
        ]
      },
      {
        key: 'nailMoons',
        group: 'vitality',
        groupTitle: '🌡️ Nhóm 3: Kho Tiền Minh Đường, Khí Sắc & Móng Tay Đông Y',
        title: '1️⃣2️⃣ Hình bán nguyệt màu trắng ở gốc móng tay ("Hạt Gạo / Nguyệt Nga" Đông Y):',
        howToLook: 'Nhìn vào phần gốc của cả 10 móng tay xem có bao nhiêu ngón hiện rõ vầng trăng khuyết màu trắng sữa.',
        options: [
          { val: 'moons_many', label: '🌕 Có từ 6 đến 10 ngón hiện rõ vầng bán nguyệt trắng sáng, móng hồng hào', wWealth: 21, wLuck: 22, wCareer: 22, wHealth: 25, wWisdom: 22, wLove: 22, badge: 'Dương Khí & Khí Huyết Đại Vượng', note: 'Theo Đông Y Chẩn Pháp, "Nguyệt Nga" trên móng tay là tấm gương phản chiếu Nguyên Khí và Tuần Hoàn Máu: Khí huyết của bạn cực kỳ sung mãn, tim mạch khỏe, đầu óc minh mẫn!' },
          { val: 'moons_thumb', label: '🌗 Có rõ ở 2 ngón cái và từ 2 đến 4 ngón khác vừa phải', wWealth: 20, wLuck: 20, wCareer: 20, wHealth: 22, wWisdom: 21, wLove: 21, badge: 'Khí Huyết Cân Bằng Ổn Định', note: 'Thể trạng cân bằng tốt, sức đề kháng ổn định, nhịp sinh học điều độ.' },
          { val: 'moons_few', label: '🌑 Ít thấy hoặc chỉ hiện mờ ở 2 ngón tay cái', wWealth: 18, wLuck: 18, wCareer: 18, wHealth: 16, wWisdom: 20, wLove: 19, badge: 'Cần Ngủ Sớm & Bổ Khí Huyết', note: 'Đông Y báo hiệu bạn đang làm việc trí óc căng thẳng hoặc thức khuya làm suy giảm Dương khí. Chỉ cần ngủ trước 23h và ăn thực phẩm ấm bổ máu là Nguyệt Nga sẽ dần hiện lại!' }
        ]
      }
    ];

    let scoreWealth = 0, scoreLuck = 0, scoreCareer = 0, scoreHealth = 0, scoreWisdom = 0, scoreLove = 0;
    const pickedInsights = [];
    QUIZ_QUESTIONS.forEach(q => {
      const chosenVal = quizState[q.key];
      const opt = q.options.find(o => o.val === chosenVal) || q.options[0];
      scoreWealth += opt.wWealth;
      scoreLuck += opt.wLuck;
      scoreCareer += opt.wCareer;
      scoreHealth += opt.wHealth;
      scoreWisdom += (opt.wWisdom || 20);
      scoreLove += (opt.wLove || 20);
      pickedInsights.push({
        key: q.key,
        group: q.group,
        title: q.title,
        chosenLabel: opt.label,
        badge: opt.badge,
        note: opt.note
      });
    });

    // Quy đổi sang thang điểm 100 (12 câu, max mỗi câu ~24 -> max tổng ~280)
    const normScore = (raw) => Math.min(99, Math.max(66, Math.round((raw / 276) * 100)));
    const quizScores = {
      wealth: normScore(scoreWealth),
      luck: normScore(scoreLuck),
      career: normScore(scoreCareer),
      health: normScore(scoreHealth),
      wisdom: normScore(scoreWisdom),
      love: normScore(scoreLove)
    };
    quizScores.overall = Math.round((quizScores.wealth + quizScores.luck + quizScores.career + quizScores.health + quizScores.wisdom + quizScores.love) / 6);

    // TỔNG HỢP BÁO CÁO CHẨN ĐOÁN BÀN TAY CÁ NHÂN HÓA TỪ 12 TIÊU CHÍ
    let archetypeTitle = '🌟 Tướng Tay Minh Đường Tụ Phúc — Trí Dũng Song Toàn';
    if (quizState.headLifeOrigin === 'simian_line') {
      archetypeTitle = '⚡ Tướng Tay "Đoạn Chưởng Chữ Nhất" — Bản Lĩnh Thống Lĩnh Thương Trường';
    } else if (quizState.palmHollow === 'deep_hollow' && quizState.skinTouch === 'soft_warm') {
      archetypeTitle = '👑 Đại Quý Cách: "Chưởng Tâm Tàng Thủy • Chưởng Nhuyễn Như Miên" (Giàu Sang Nhờ Trí Tuệ)';
    } else if (quizState.thumbShape === 'thumb_phoenix' && quizState.pinkyLength === 'pinky_high') {
      archetypeTitle = '💎 Quý Tướng "Phượng Nhãn Quá Tam Quan" — Vượng Quý Nhân & Hậu Vận Phú Quý';
    } else if (quizScores.career >= 88) {
      archetypeTitle = '🏛️ Tướng Tay "Ngọc Trụ Chống Trời" — Khí Chất Lãnh Đạo & Tự Lập Cơ Đồ';
    }

    const quizSynthesisReport = {
      archetypeTitle,
      overallScore: quizScores.overall,
      wealthSummary: quizState.fingerGap === 'tight' && quizState.palmHollow === 'deep_hollow'
        ? `Cả kẽ tay lẫn lòng bàn tay (Minh Đường) của bạn đều thuộc tướng **"Khóa Chặt Kho Tiền"**: Bạn không chỉ nhạy bén kiếm tiền mà còn giữ tiền và tích lũy bất động sản cực kỳ xuất sắc.`
        : (quizState.fingerGap === 'wide_gap'
          ? `Kẽ tay thoáng rộng cho thấy bạn là người **hào sảng, kiếm tiền nhanh bằng ngoại giao và cơ hội lớn**, nhưng để tiền mặt trong túi dễ vơi — hãy chuyển ngay lợi nhuận sang Vàng, Đất đai hoặc Quỹ tích sản định kỳ thuộc hành **Dụng Thần ${dung1}**.`
          : `Bạn có sự cân bằng rất tốt giữa năng lực tạo dòng tiền (Đường Sự Nghiệp / Ngón Áp Út) và khả năng kiểm soát chi tiêu hợp lý.`),
      careerSummary: quizState.headLifeOrigin === 'split_start' || quizState.headLifeOrigin === 'simian_line'
        ? `Điểm khởi đầu đường Trí Đạo – Sinh Đạo cho thấy bạn có **tư duy độc lập, quyết đoán táo bạo**, cực kỳ hợp làm chủ, điều hành dự án riêng hoặc tiên phong mở lối trong các ngành thuộc hành **${dung1} (${remedyDung.careers})**.`
        : `Đường Trí Đạo gắn kết chặt chẽ với Sinh Đạo kết hợp ngón cái vững chãi cho thấy bạn là **nhà hoạch định chiến lược cẩn trọng**, tiến bước nào chắc bước đó, càng sau tuổi 32–35 uy tín càng vang xa.`,
      loveFamilySummary: quizState.thumbShape === 'thumb_phoenix' || quizState.heartLineEnd === 'end_jupiter'
        ? `Nhờ dấu ấn **Vân Mắt Phượng / Đường Tâm Đạo hướng Gò Mộc Tinh**, bạn là người sống rất trọng tình nghĩa, có số **vượng bạn đời** và con cái hiếu thuận (Ngón út ${quizState.pinkyLength === 'pinky_high' ? 'Quá Tam Quan đại cát' : 'cân đối hài hòa'}).`
        : `Đường Tâm Đạo của bạn phản ánh người sống chân thành, thực tế, luôn đặt sự bình yên và trách nhiệm với gia đình lên hàng đầu.`,
      vitalityMedicalSummary: quizState.skinTouch === 'hard_dry' || quizState.nailMoons === 'moons_few'
        ? `Đông Y Thủ Chẩn lưu ý: Da tay hơi mát hoặc ít Nguyệt Nga trắng ở gốc móng tay báo hiệu bạn đang **suy nghĩ nhiều và thức khuya làm hao tổn Dương khí**. Hãy ngủ trước 23h, xoa ấm 2 lòng bàn tay 36 cái mỗi sáng và dùng thực phẩm thuộc hành **${dung1} (${remedyDung.habits})**.`
        : `Lòng bàn tay hồng ấm kết hợp Vòng Cổ Tay Càn Khôn và Nguyệt Nga móng tay sáng rõ chứng tỏ **Tiên thiên Khí Huyết và Hệ tuần hoàn của bạn rất dồi dào, sức bền cao và trường thọ**.`
    };

    // 5. BÓI SỐ HOA TAY (0 ĐẾN 10 HOA TAY — ĐẨU & KÝ DÂN GIAN)
    const HOA_TAY_DICT = {
      0: {
        verse: '“Không hoa tay (10 Vân Xếp / Ký): Thẳng thắn chân thành, hậu vận đại phát”',
        title: '0 Hoa Tay (Trọn 10 Vân Xếp / Ký — Cực Hiếm & Chân Thành)',
        desc: 'Người có 0 hoa tay (cả 10 ngón đều là vân sóng lượn) tính tình cực kỳ ngay thẳng, hiền lành, nói lời giữ lấy lời, không thích vòng vo mưu tính. Tuy không khéo làm đồ thủ công tỉ mỉ nhưng lại rất có duyên quản lý con người và được đối tác tin cậy tuyệt đối.'
      },
      1: {
        verse: '“Một hoa tay: Tự lực kiên cường, làm nên nghiệp lớn”',
        title: '1 Hoa Tay (Độc Lập Tự Chủ & Ý Chí Thép)',
        desc: 'Bạn có cá tính độc lập rất mạnh, không thích dựa dẫm vào ai. Tiền vận thường tự bươn chải sớm để tích lũy kinh nghiệm, từ sau tuổi 30 trở đi nhờ bản lĩnh sắc bén mà tự tay gây dựng cơ ngơi vững vàng.'
      },
      2: {
        verse: '“Hai hoa tay: Khéo léo ngoại giao, quý nhân trợ lực”',
        title: '2 Hoa Tay (Cân Bằng Hài Hòa & Duyên Quý Nhân)',
        desc: 'Tính cách ôn hòa, ứng xử tinh tế khéo léo nên đi đến đâu cũng được lòng người. Bạn rất hợp với các công việc cần sự phối hợp đội nhóm, ngoại giao, dịch vụ hoặc tài chính.'
      },
      3: {
        verse: '“Ba hoa tay: Đa tài lanh lợi, làm đâu thắng đó”',
        title: '3 Hoa Tay (Thông Minh Nhạy Bén & Đa Tài)',
        desc: 'Đầu óc linh hoạt, học một biết mười, xoay xở cực nhanh trước mọi tình huống. Trong gia đình bạn là người chu toàn, ngoài xã hội là người có năng lực kiếm tiền rất nhạy bén.'
      },
      4: {
        verse: '“Bốn hoa tay: Toàn diện cầu toàn, tình duyên sâu sắc”',
        title: '4 Hoa Tay (Tỉ Mỉ Chu Đáo & Có Tài Nghệ Riêng)',
        desc: 'Bạn làm việc gì cũng chỉn chu, có gu thẩm mỹ cao và mắt nhìn người sắc sảo. Cuộc sống ít khi thiếu tiền tiêu, càng tập trung sâu vào một chuyên môn mũi nhọn càng dễ thành danh.'
      },
      5: {
        verse: '“Năm hoa tay: Kiên nghị bao dung, phúc lộc song toàn”',
        title: '5 Hoa Tay (Cân Bằng Âm Dương 5 Đẩu – 5 Ký)',
        desc: 'Nửa hoa tay nửa vân xếp là tỷ lệ cân bằng tuyệt đẹp giữa Lý trí (Đẩu) và Cảm xúc (Ký)! Bạn vừa có lòng bao dung nhân hậu, vừa có sự quyết đoán đúng lúc nên trung vận và hậu vận rất sung túc.'
      },
      6: {
        verse: '“Sáu hoa tay: Sáng tạo hơn người, lộc tài rực rỡ”',
        title: '6 Hoa Tay (Trí Tuệ Sáng Tạo & Tham Vọng Lớn)',
        desc: 'Số 6 là con số Lộc! Người có 6 hoa tay giàu ý tưởng đột phá, khéo tay hay làm, có tố chất nghệ thuật hoặc tư duy kinh doanh hiện đại, rất dễ bứt phá giàu sang từ tuổi trung niên.'
      },
      7: {
        verse: '“Bảy hoa tay: Khéo tay hay làm, kiên trì tới đích”',
        title: '7 Hoa Tay (Khéo Léo Tinh Xảo & Nội Tâm Sâu Sắc)',
        desc: 'Đôi bàn tay cực kỳ khéo léo, làm việc gì cũng tận tâm đến cùng. Bạn sống có chiều sâu nội tâm, chỉ cần mở lòng chia sẻ nhiều hơn với bạn đời và đồng nghiệp thì cả tình duyên lẫn tài lộc đều viên mãn.'
      },
      8: {
        verse: '“Tám hoa tay: Hào sảng phúc hậu, tiền bạc dồi dào”',
        title: '8 Hoa Tay (Bát Phát Tài Lộc & Nhân Duyên Rộng Mở)',
        desc: 'Số 8 (Phát) mang lại nguồn năng lượng dồi dào, tính tình vui vẻ phóng khoáng, đi đâu cũng có bạn hiền giúp đỡ. Hậu vận rất vượng về con cái và tài sản tích lũy.'
      },
      9: {
        verse: '“Chín hoa tay: Đại quý nhân gian, làm chủ vận mệnh”',
        title: '9 Hoa Tay (Cửu Cực Chí Tôn — Thông Minh & Nhiệt Huyết)',
        desc: 'Dân gian có câu "Chín hoa vất vả nhưng giàu sang tột đỉnh": Vì bạn quá tài giỏi và cầu toàn nên cái gì cũng muốn tự tay làm cho hoàn hảo. Khi học được cách phân quyền cho cấp dưới, bạn sẽ đạt thành tựu cực lớn!'
      },
      10: {
        verse: '“Mười hoa tay: Thập toàn thập mỹ, tâm sáng chí cao”',
        title: '10 Hoa Tay (Trọn 10 Vân Xoáy Đẩu — Cực Phẩm Hiếm Có)',
        desc: 'Cùng với 0 hoa tay, người có trọn 10 hoa tay là nét tướng đặc biệt hiếm gặp: Ý chí độc lập cực cao, tâm hồn nhạy cảm nghệ sĩ, một khi đã đam mê lĩnh vực nào sẽ trở thành bậc thầy xuất chúng trong lĩnh vực đó!'
      }
    };

    const curHoaTay = HOA_TAY_DICT[hoaTayCount] || HOA_TAY_DICT[6];

    // 5B. BÀN PHÍM 10 ĐẦU NGÓN TAY TƯƠNG TÁC (ĐẨU KÝ VỊ TRÍ BÍ PHÁP — GIẢI MÃ TỪNG NGÓN CÓ HOA TAY)
    const FINGER_SLOT_META = [
      { idx: 0, hand: 'left',  shortHand: 'Tay Trái', name: 'Ngón Cái Trái',   shortName: '👍 Cái Trái',   role: 'Ý chí Tiên Thiên & Phúc ấm Cha Mẹ', whorlMeaning: 'Bẩm sinh có tố chất thủ lĩnh, tự trọng cao, được cha mẹ hoặc tổ tiên âm thầm nâng đỡ.' },
      { idx: 1, hand: 'left',  shortHand: 'Tay Trái', name: 'Ngón Trỏ Trái',   shortName: '☝️ Trỏ Trái',   role: 'Tham vọng & Khát vọng dẫn đầu', whorlMeaning: 'Sớm có hoài bão lớn, tư duy chiến lược nhạy bén, không thích đứng dưới quyền người khác.' },
      { idx: 2, hand: 'left',  shortHand: 'Tay Trái', name: 'Ngón Giữa Trái',  shortName: '🖕 Giữa Trái',  role: 'Trách nhiệm & Kỷ luật nội tâm', whorlMeaning: 'Sống có nguyên tắc, cẩn trọng, có duyên ngầm với đất đai và tích lũy tài sản cố định.' },
      { idx: 3, hand: 'left',  shortHand: 'Tay Trái', name: 'Ngón Áp Út Trái', shortName: '💍 Áp Út Trái', role: 'Tâm hồn nghệ thuật & Tình cảm', whorlMeaning: 'Gu thẩm mỹ tinh tế, giàu cảm xúc lãng mạn, có duyên với nghệ thuật và đầu tư.' },
      { idx: 4, hand: 'left',  shortHand: 'Tay Trái', name: 'Ngón Út Trái',    shortName: '🤙 Út Trái',    role: 'Trực giác ngôn từ & Hậu vận', whorlMeaning: 'Thông minh lanh lợi, trực giác nhạy bén trong giao tiếp, có lộc con cái.' },
      { idx: 5, hand: 'right', shortHand: 'Tay Phải', name: 'Ngón Cái Phải',   shortName: '👍 Cái Phải',   role: 'Quyền lực thực chiến & Tự lập', whorlMeaning: 'Quyết đoán trên thương trường, tự tay gây dựng cơ đồ lớn, nói lời có uy tín cao.' },
      { idx: 6, hand: 'right', shortHand: 'Tay Phải', name: 'Ngón Trỏ Phải',   shortName: '☝️ Trỏ Phải',   role: 'Năng lực chỉ huy & Mở rộng quan hệ', whorlMeaning: 'Giỏi điều hành nhân sự, giao thiệp rộng, dễ thăng tiến lên vị trí quản lý/lãnh đạo.' },
      { idx: 7, hand: 'right', shortHand: 'Tay Phải', name: 'Ngón Giữa Phải',  shortName: '🖕 Giữa Phải',  role: 'Quản trị tài chính & Giữ kho tiền', whorlMeaning: 'Làm việc thực tế, giữ chữ Tín, từ sau tuổi 32–35 tích lũy điền sản rất vững.' },
      { idx: 8, hand: 'right', shortHand: 'Tay Phải', name: 'Ngón Áp Út Phải', shortName: '💍 Áp Út Phải', role: 'Danh tiếng xã hội & Hôn nhân thực tế', whorlMeaning: 'Dễ nổi tiếng trong nghề, thu hút quý nhân khác giới và bạn đời đắc lực.' },
      { idx: 9, hand: 'right', shortHand: 'Tay Phải', name: 'Ngón Út Phải',    shortName: '🤙 Út Phải',    role: 'Tài thương thuyết & Phúc lộc tuổi già', whorlMeaning: 'Ăn nói sắc sảo, giỏi chốt hợp đồng thương mại, càng về già càng sung túc.' }
    ];

    const fingerWhorlList = FINGER_SLOT_META.map((fm, idx) => ({
      ...fm,
      isWhorl: Boolean(fingerWhorlMap[idx]),
      badge: fingerWhorlMap[idx] ? '🌀 Hoa Tay (Đẩu)' : '🌊 Vân Xếp (Ký)'
    }));

    const leftWhorlCount = fingerWhorlList.slice(0, 5).filter(f => f.isWhorl).length;
    const rightWhorlCount = fingerWhorlList.slice(5, 10).filter(f => f.isWhorl).length;
    const hasBothThumbs = fingerWhorlMap[0] && fingerWhorlMap[5];
    const hasIndexMiddleWhorls = (fingerWhorlMap[1] || fingerWhorlMap[6]) && (fingerWhorlMap[2] || fingerWhorlMap[7]);
    const hasRingPinkyWhorls = (fingerWhorlMap[3] || fingerWhorlMap[8]) && (fingerWhorlMap[4] || fingerWhorlMap[9]);

    const positionHighlights = [];
    if (hasBothThumbs) {
      positionHighlights.push('👑 **Cách Cục "Song Đẩu Quân Chủ" (Cả 2 Ngón Cái đều có Hoa Tay):** Đại quý cách về bản lĩnh lãnh đạo! Hai ngón cái thống lĩnh 8 ngón kia đều mang vân xoáy Đẩu cho thấy bạn có ý chí độc lập phi thường, tự tay gây dựng sự nghiệp lớn và có tiếng nói trọng lượng trong gia tộc – xã hội.');
    } else if (fingerWhorlMap[0] || fingerWhorlMap[5]) {
      positionHighlights.push(`👍 **Ngón Cái (${fingerWhorlMap[0] ? 'Tay Trái' : 'Tay Phải'}) có Hoa Tay:** Ngón Cái là ngón Quân Chủ; có hoa tay tại đây giúp bạn giữ vững mục tiêu, tự chủ tài chính và được hưởng phúc đức cha mẹ.`);
    }
    if (hasIndexMiddleWhorls) {
      positionHighlights.push('🏛️ **Hoa Tay Hội Tụ Tại Ngón Trỏ & Ngón Giữa (Trục Quyền Lực – Tài Sản):** Bạn rất giỏi tổ chức công việc, có đầu óc quản trị hệ thống và biết cách biến quyền lực chuyên môn thành tài sản thực tế.');
    }
    if (hasRingPinkyWhorls) {
      positionHighlights.push('🎨 **Hoa Tay Hội Tụ Tại Ngón Áp Út & Ngón Út (Trục Nghệ Thuật – Thương Mại – Hậu Vận):** Bạn có gu thẩm mỹ cao, tài ăn nói đàm phán thu hút khách hàng và hậu vận rất vượng về con cái.');
    }
    if (leftWhorlCount > rightWhorlCount) {
      positionHighlights.push(`⚖️ **Phân Bố Tả – Hữu (Tay Trái ${leftWhorlCount} hoa > Tay Phải ${rightWhorlCount} hoa):** Tiên thiên bạn có tư duy hoạch định và chiều sâu nội tâm cực mạnh; khi kết hợp thêm sự quyết liệt hành động ở hậu thiên sẽ phát đạt bền vững.`);
    } else if (rightWhorlCount > leftWhorlCount) {
      positionHighlights.push(`🚀 **Phân Bố Tả – Hữu (Tay Phải ${rightWhorlCount} hoa > Tay Trái ${leftWhorlCount} hoa):** Bạn là mẫu người **"Hậu Thiên Thực Chiến"** — càng bước ra va chạm thực tế, càng qua tuổi 30 năng lực kiếm tiền và bản lĩnh càng vượt xa thời trẻ!`);
    } else {
      positionHighlights.push(`☯️ **Phân Bố Tả – Hữu Cân Bằng (${leftWhorlCount} hoa Tay Trái = ${rightWhorlCount} hoa Tay Phải):** "Lưỡng thủ đồng đẩu, tâm tính quân bình" — Nội tâm và hành động của bạn thống nhất cao độ, cuộc đời ít biến động cực đoan.`);
    }

    const customWhorlAnalysis = {
      leftWhorlCount,
      rightWhorlCount,
      positionHighlights,
      activeWhorlFingers: fingerWhorlList.filter(f => f.isWhorl)
    };

    // 5C. SONG CHƯỞNG ĐỐI CHIẾU (SO SÁNH TAY TRÁI TIÊN THIÊN & TAY PHẢI HẬU THIÊN)
    const HAND_COMPARISON_MODES = {
      'right_better': {
        key: 'right_better',
        title: '🚀 Tay Thuận (Phải) Có Đường Chỉ Sâu, Rõ & Nhiều Vân Đẹp Hơn Tay Không Thuận (Trái)',
        badge: '🌟 Hậu Thiên Vượt Số • Càng Lớn Tuổi Càng Giàu',
        desc: 'Tay không thuận là nền tảng lúc mới sinh (Tiên Thiên), còn tay thuận là kết quả nỗ lực thực tế (Hậu Thiên). Việc bàn tay thuận của bạn có đường chỉ sâu rõ, hồng hào và khép kín hơn bàn tay kia chứng tỏ bạn đã **"Cải mệnh thành công bằng nghị lực và tâm đức"** — từ sau tuổi 30–35 trở đi, cơ ngơi thực tế bạn đạt được sẽ rực rỡ hơn rất nhiều so với xuất phát điểm thời trẻ!'
      },
      'left_better': {
        key: 'left_better',
        title: '💎 Tay Không Thuận (Trái) Có Đường Chỉ Đậm Đẹp, Nhưng Tay Thuận (Phải) Hơi Mờ Hoặc Nhiều Nhánh Nhỏ',
        badge: '⚡ Kho Báu Tiềm Năng Chưa Khai Thác Hết',
        desc: 'Tiên thiên trời phú cho bạn năng khiếu, trí tuệ và phúc phần rất lớn (thể hiện ở tay không thuận), nhưng hiện tại ở tay thuận bạn đang hơi ôm đồm nhiều việc hoặc thiếu sự tập trung vào 1 mũi nhọn duy nhất. **Lời khuyên vàng:** Hãy quay về kích hoạt đúng ngành nghề và phương hướng của **Dụng Thần Bát Tự (' + dung1 + ')** để đánh thức trọn vẹn 100% kho báu bẩm sinh của bạn!'
      },
      'equal_strong': {
        key: 'equal_strong',
        title: '☯️ Cả Hai Bàn Tay Trái & Phải Đều Có Đường Chỉ Tương Đồng, Sâu Rõ & Cân Xứng Nhau',
        badge: '🏛️ Tiên Hậu Thiên Hợp Nhất • Vận Trình Ổn Định',
        desc: 'Khi hai bàn tay có cấu trúc đường Tâm – Trí – Sinh gần như giống hệt nhau ("Song chưởng như nhất"), bạn là người sống rất nhất quán, trong ngoài như một, cuộc đời đi theo lộ trình vững chắc, ít gặp những cú sốc bất ngờ và hậu vận an nhàn đúng như kỳ vọng.'
      },
      'diff_special': {
        key: 'diff_special',
        title: '⚡ Một Tay Bình Thường (3 Đường), Còn Tay Kia Là "Tay Chữ Nhất / Vân Chữ M Đặc Biệt"',
        badge: '🦅 Song Nhân Cách Linh Hoạt (Ngoại Nhu Nội Cương)',
        desc: 'Đây là nét tướng rất thú vị! Nếu **Tay Trái là Chữ Nhất, Tay Phải bình thường**: Bên trong bạn cực kỳ quyết liệt, sắc sảo nhưng ra ngoài xã hội lại biết cư xử mềm mỏng, khéo léo. Ngược lại nếu **Tay Phải là Chữ Nhất / Chữ M, Tay Trái bình thường**: Thời trẻ bạn hiền hòa nhưng càng bước vào thương trường sau tuổi 30 bạn càng rèn được bản lĩnh thủ lĩnh sắt đá!'
      }
    };
    const curHandComparison = HAND_COMPARISON_MODES[handComparisonKey] || HAND_COMPARISON_MODES['right_better'];

    // 5D. GIẢI MÃ 6 ĐƯỜNG TIỂU VĂN ĐẶC BIỆT (TÀI KHỐ • CON CÁI • XUẤT NGOẠI • TRỰC GIÁC • SỨC KHỎE • ĐÀO HOA)
    const MINOR_LINES_GUIDE = [
      {
        icon: '💰',
        title: '1. Vạch Tài Khố & Lý Tài Văn (Vân Giữ Tiền & Lộc Kinh Doanh)',
        where: 'Các vạch dọc ngắn dưới gốc ngón út (Gò Thủy Tinh) + đường ngang nhỏ chạy song song ngay trên đường Tâm Đạo.',
        meaning: 'Các vạch dọc dưới ngón út càng thẳng và đều là **"Tiền Tài Văn"** (lộc buôn bán, đầu tư, hoa hồng). Đường ngang nhỏ song song giữa Tâm Đạo và gốc ngón giữa là **"Lý Tài Văn"** — người có đường này cực giỏi điều phối dòng tiền, biết dùng tiền đẻ ra tiền.'
      },
      {
        icon: '👶',
        title: '2. Đường Tử Tức (Vạch Con Cái & Phúc Phần Hậu Duệ)',
        where: 'Nắm nhẹ bàn tay lại và nhìn vào rìa bàn tay dưới ngón út: Các vạch nhỏ dựng đứng nằm ngay phía trên Đường Hôn Nhân.',
        meaning: 'Các vạch dựng đứng thẳng, sâu và rõ nét báo hiệu con cái khỏe mạnh, thông minh, hiếu thảo ("Quý tử văn"). Vạch đậm thường ứng với phúc lực con trai/con trưởng đắc lực, vạch thanh mảnh đều đặn ứng với con gái hiền hiếu.'
      },
      {
        icon: '✈️',
        title: '3. Đường Xuất Ngoại & Du Lịch (Viễn Hành Tuyến)',
        where: 'Các vạch ngang hoặc xiên nhẹ xuất phát từ rìa Gò Thái Âm (phía dưới bên ngón út) hoặc tách ra từ phần cuối Đường Sinh Đạo.',
        meaning: 'Đường này càng rõ và vươn dài vào trong lòng bàn tay thì bạn càng có duyên đi xa lập nghiệp, xuất ngoại, định cư, du học hoặc làm thương mại đa quốc gia càng phát đạt.'
      },
      {
        icon: '🔮',
        title: '4. Đường Trực Giác / Linh Cảm Tuyến (Giác Quan Thứ Sáu)',
        where: 'Đường vòng cung cong như trăng lưỡi liềm chạy từ Gò Thủy Tinh (dưới ngón út) vòng xuống Gò Thái Âm.',
        meaning: 'Nét tướng hiếm của những nhà tiên tri, cố vấn chiến lược hoặc nhà đầu tư xuất sắc: Bạn có linh cảm cực nhạy, thường mơ thấy điềm báo chuẩn xác hoặc "đọc vị" được ý đồ đối phương ngay từ lần gặp đầu tiên.'
      },
      {
        icon: '🩺',
        title: '5. Đường Sức Khỏe / Can Đởm Tuyến (Thước Đo Tạng Phủ)',
        where: 'Đường chạy chéo từ gần cuối đường Sinh Đạo hướng thẳng lên gốc ngón tay út.',
        meaning: '💡 **Lưu ý cực quan trọng:** Trong Thủ tướng học, **KHÔNG CÓ đường Sức Khỏe lại là SỨC KHỎE TỐT NHẤT!** Nếu có đường này thì đường phải thẳng, liền mạch (không chạm vào Sinh Đạo); nếu đường này đứt quãng hoặc gợn sóng thì cần chú ý bảo dưỡng Gan – Mật và Dạ dày.'
      },
      {
        icon: '🌸',
        title: '6. Vòng Kim Tinh / Đào Hoa Đai (Sức Hút Nghệ Thuật & Nhân Duyên)',
        where: 'Đường vòng cung nhỏ nằm ngay dưới gốc ngón giữa và ngón áp út (phía trên Đường Tâm Đạo).',
        meaning: 'Tăng cường sức quyến rũ cá nhân, gu thẩm mỹ tinh tế, tài năng nghệ thuật – truyền thông và duyên thu hút người khác giới (đào hoa vượng).'
      }
    ];

    // 6. THƯỚC ĐO LƯU NIÊN ĐỘ TUỔI TRÊN CHỈ TAY ĐỐI CHIẾU ĐẠI VẬN BÁT TỰ & BỘ CHỌN TUỔI TƯƠNG TÁC (18 – 75 TUỔI)
    const daiVanList = bazi?.luckPillars?.daiVanList || [];
    const getDaiVanAtAge = (age) => {
      const found = daiVanList.find(d => age >= d.ageFrom && age <= d.ageTo);
      return found ? `Đại Vận ${found.can} ${found.chi} (${found.ageFrom}–${found.ageTo}t • ${found.score}đ)` : 'Vận trình ổn định';
    };

    // Tính tọa độ điểm tuổi (inspectAge) trên Đường Sinh Đạo & Đường Sự Nghiệp để vẽ lên Sơ đồ Lưu Niên SVG
    const ageNorm = Math.max(0, Math.min(1, (inspectAge - 15) / 60)); // 15t -> 0, 75t -> 1
    // Đường Sinh Đạo: Bezier từ (142, 276) qua (225, 335) tới (212, 448)
    const tLife = ageNorm;
    const lifeX = Math.round((1 - tLife) * (1 - tLife) * 142 + 2 * (1 - tLife) * tLife * 225 + tLife * tLife * 212);
    const lifeY = Math.round((1 - tLife) * (1 - tLife) * 276 + 2 * (1 - tLife) * tLife * 335 + tLife * tLife * 448);
    // Đường Sự Nghiệp đi ngược từ cổ tay (250, 446 - 15t) qua Trí Đạo (250, 306 - 35t), Tâm Đạo (247, 265 - 50t) tới gốc ngón giữa (245, 232 - 70t)
    const fateX = Math.round(250 - ageNorm * 5);
    const fateY = Math.round(446 - ageNorm * 214);

    let ageStageTitle = '';
    let agePalmCheck = '';
    if (inspectAge <= 28) {
      ageStageTitle = `Giai Đoạn Khởi Phát (${inspectAge} Tuổi • Năm ${birthYr + inspectAge})`;
      agePalmCheck = `Trên **Đường Sinh Đạo** (đoạn đầu cách kẽ ngón cái – ngón trỏ khoảng **${Math.round(8 + (inspectAge - 18) * 1.2)}mm**) và **Đường Sự Nghiệp** (đoạn gần cổ tay): Nếu có nhánh nhỏ hướng lên về phía ngón trỏ là năm mở mang học vấn, thay đổi công việc hoặc gặp quý nhân dẫn đường.`;
    } else if (inspectAge <= 36) {
      ageStageTitle = `Giai Đoạn Định Hình Trụ Cột (${inspectAge} Tuổi • Năm ${birthYr + inspectAge} — Giao Điểm Đường Trí Đạo)`;
      agePalmCheck = `Tại tuổi **${inspectAge}**, điểm lưu niên trên **Đường Sự Nghiệp** đi tới ngay khu vực **giao cắt với Đường Trí Đạo** ở chính giữa lòng bàn tay! Nếu điểm giao này sắc nét, không có đảo văn và tạo thành góc chữ M rõ ràng, đây là bước ngoặt lớn để bạn lập nghiệp riêng, thăng chức hoặc mua bất động sản.`;
    } else if (inspectAge <= 50) {
      ageStageTitle = `Giai Đoạn Hoàng Kim Thu Hoạch (${inspectAge} Tuổi • Năm ${birthYr + inspectAge} — Giữa Trí Đạo & Tâm Đạo)`;
      agePalmCheck = `Tại tuổi **${inspectAge}**, điểm vận hạn nằm ở **khoảng giữa Đường Trí Đạo và Đường Tâm Đạo** (trên Đường Sự Nghiệp) và **phần bụng cong rộng nhất của Đường Sinh Đạo** (ôm Gò Kim Tinh). Nếu đoạn này sâu rõ kèm Đường Thái Dương dưới ngón áp út thì tài sản và uy tín xã hội đạt đỉnh cao!`;
    } else {
      ageStageTitle = `Giai Đoạn Viên Mãn & Di Sản (${inspectAge} Tuổi • Năm ${birthYr + inspectAge} — Trên Đường Tâm Đạo)`;
      agePalmCheck = `Tại tuổi **${inspectAge}**, điểm vận hạn trên **Đường Sự Nghiệp** đã vượt qua Đường Tâm Đạo tiến lên Gò Thổ Tinh, còn trên **Đường Sinh Đạo** nằm ở phần dưới gần cổ tay. Nếu nét chỉ vẫn liền mạch hoặc có nhánh hướng về Gò Thái Âm / Kim Tinh, bạn hưởng hậu vận trường thọ, điền sản vững bền và con cháu hiếu thuận.`;
    }

    const activeAgeAnalysis = {
      inspectAge,
      targetYear: birthYr + inspectAge,
      lifeX,
      lifeY,
      fateX,
      fateY,
      baziDaiVan: getDaiVanAtAge(inspectAge),
      ageStageTitle,
      agePalmCheck,
      remedyAdvice: `Trong năm **${birthYr + inspectAge} (${inspectAge} tuổi)** thuộc **${getDaiVanAtAge(inspectAge)}**, hãy kết hợp chăm sóc vùng bàn tay tại điểm lưu niên trên với việc ưu tiên màu sắc **${remedyDung.colors}** và phương hướng **${remedyDung.directions}** của **Dụng Thần ${dung1}**!`
    };

    const palmAgeMilestones = [
      {
        ageRange: '20 – 28 Tuổi',
        sampleAge: 24,
        palmPos: 'Đầu đường Sinh Đạo (Gần kẽ ngón cái – ngón trỏ) & Đoạn thấp của đường Sự Nghiệp (Gần cổ tay)',
        baziLink: getDaiVanAtAge(24),
        whatToLook: 'Nếu ở đoạn đầu đường Sinh Đạo có các vạch nhỏ hướng lên trên về phía ngón trỏ: Báo hiệu thời trẻ học hành đỗ đạt, sớm tự lập và có quý nhân mở đường.',
        actionTip: 'Giai đoạn tích lũy tri thức, rèn luyện kỹ năng chuyên môn và mở rộng mạng lưới quan hệ.'
      },
      {
        ageRange: '29 – 35 Tuổi (Cột Mốc Giao Cắt Đường Trí Đạo)',
        sampleAge: 35,
        palmPos: 'Điểm đường Sự Nghiệp cắt ngang qua đường Trí Đạo (Chính giữa lòng bàn tay — Mốc 35 tuổi)',
        baziLink: getDaiVanAtAge(33),
        whatToLook: 'Hãy nhìn kỹ điểm giao nhau ở giữa lòng bàn tay: Nếu đường Sự Nghiệp vượt qua đường Trí Đạo mà càng đậm và thẳng (hoặc tạo thành cạnh của chữ M) thì tuổi 35 là bước ngoặt định hình cơ nghiệp lớn!',
        actionTip: 'Thời điểm vàng để khẳng định vị thế chuyên gia, mua ngôi nhà đầu tiên hoặc mở rộng quy mô kinh doanh.'
      },
      {
        ageRange: '36 – 49 Tuổi (Khoảng Giữa Trí Đạo & Tâm Đạo)',
        sampleAge: 42,
        palmPos: 'Đoạn đường Sự Nghiệp chạy từ đường Trí Đạo lên đến đường Tâm Đạo (35 – 49 tuổi) & Phần bụng cong rộng nhất của đường Sinh Đạo',
        baziLink: getDaiVanAtAge(42),
        whatToLook: 'Đây là giai đoạn "Hoàng Kim Thu Hoạch" trên lòng bàn tay! Nếu khoảng giữa 2 đường Trí – Tâm rộng thoáng và có đường Thái Dương (dưới ngón áp út) xuất hiện thì tiền tài đổ về mạnh mẽ nhất.',
        actionTip: `Bám sát **Dụng Thần ${dung1}** để tối ưu hóa danh mục tài sản, đầu tư bất động sản và giữ cân bằng sức khỏe.`
      },
      {
        ageRange: '50 – 65+ Tuổi (Hậu Vận & Phúc Lộc Con Cháu)',
        sampleAge: 58,
        palmPos: 'Đoạn đường Sự Nghiệp vượt qua đường Tâm Đạo tiến vào gốc ngón giữa & Phần cuối đường Sinh Đạo gần cổ tay',
        baziLink: getDaiVanAtAge(56),
        whatToLook: 'Nếu cuối đường Sinh Đạo rõ nét hoặc tách nhánh hướng về Gò Thái Âm / Gò Kim Tinh kèm Vòng Cổ Tay rõ: Hậu vận trường thọ, an nhàn hưởng lộc điền sản và con cháu hiếu thuận.',
        actionTip: 'Chuyển giao kinh nghiệm, quản trị tài sản an toàn và tận hưởng cuộc sống thanh nhàn.'
      }
    ];

    // 7B. ĐÔNG Y THỦ CHẨN (CHẨN ĐOÁN KHÍ SẮC DA TAY & MÓNG TAY THEO NGŨ TẠNG) & 4 ĐẠI HUYỆT ĐẠO BÀN TAY
    const TCM_PALM_DIAGNOSIS = {
      'pink_healthy': {
        key: 'pink_healthy',
        name: '🌸 1. Lòng Bàn Tay Hồng Hào Nhuận Sắc & Ấm Áp ("Chu Sa Chưởng")',
        organLink: 'Khí Huyết Ngũ Tạng Quân Bình (Tâm – Can – Tỳ – Phế – Thận điều hòa)',
        badge: '🌟 Đại Cát Khí Sắc • Tài Khí Đang Vượng',
        meaning: 'Trong cả Thủ tướng học lẫn Đông Y, lòng bàn tay hồng nhuận đều đặn hoặc có những chấm hồng tươi như son (Chu Sa Chưởng) là dấu hiệu **Khí huyết lưu thông cực tốt, tinh thần minh mẫn và vận tài lộc đang vào độ hanh thông nhất**!',
        careTip: `Tiếp tục duy trì thói quen sinh hoạt hiện tại và phát huy tối đa các kế hoạch kinh doanh hợp **Dụng Thần ${dung1}**.`
      },
      'red_liver': {
        key: 'red_liver',
        name: '🔥 2. Rìa Bàn Tay & Các Gò Đỏ Đậm / Nóng Rát (Hoặc Móng Tay Có Sọc Dọc)',
        organLink: 'Can Hỏa Vượng / Áp Lực Thần Kinh & Huyết Áp (Hành Mộc – Hỏa)',
        badge: '⚡ Cần Thanh Nhiệt & Hạ Hỏa Nội Tâm',
        meaning: 'Nếu vùng Gò Kim Tinh và Gò Thái Âm đỏ rực hơn hẳn vùng giữa lòng bàn tay, kèm móng tay có gờ sọc dọc: Đông Y chỉ ra bạn đang làm việc căng thẳng kéo dài, thức khuya khiến **Can Hỏa bốc lên**, dễ nóng nảy hoặc đau đầu.',
        careTip: 'Uống đủ nước ấm, trà hoa cúc/kỷ tử, hạn chế đồ cay nóng về đêm và bấm **Huyệt Lao Cung + Huyệt Thiếu Phủ** để giáng Tâm – Can hỏa.'
      },
      'pale_qi': {
        key: 'pale_qi',
        name: '❄️ 3. Lòng Bàn Tay Trắng Nhợt, Mát Lạnh Hoặc Ít Vầng Trăng Móng Tay',
        organLink: 'Khí Huyết Hư Hàn / Thiếu Dương Khí (Tâm – Phế – Thận Dương)',
        badge: '🌱 Cần Bồi Bổ Dương Khí & Máu Huyết',
        meaning: 'Da bàn tay trắng nhạt, sờ vào thường lạnh và khi ấn vào lâu hồng trở lại: Báo hiệu **Khí huyết và tuần hoàn ngoại vi hơi yếu**, làm việc nhanh mệt hoặc huyết áp thấp.',
        careTip: 'Mỗi sáng xoa nóng hai lòng bàn tay 36 lần, buổi tối ngâm chân nước ấm gừng muối và bổ sung thực phẩm ấm bổ máu (táo đỏ, kỷ tử, gừng, quế).'
      },
      'yellow_spleen': {
        key: 'yellow_spleen',
        name: '🌾 4. Lòng Bàn Tay Hơi Ánh Vàng Hoặc Da Khô Mỏng',
        organLink: 'Tỳ Vị & Hệ Tiêu Hóa Cần Bảo Dưỡng (Hành Thổ)',
        badge: '⚖️ Chăm Sóc Tỳ Vị & Giấc Ngủ',
        meaning: 'Trong Đông Y, **"Tỳ chủ tứ chi và cơ nhục"**: Khi lòng bàn tay hơi ngả vàng nhạt hoặc thịt các gò kém săn chắc, đó là tín hiệu hệ tiêu hóa (Tỳ Vị) đang hấp thu kém do ăn uống thất thường hoặc lo nghĩ quá nhiều.',
        careTip: 'Ăn đúng bữa, nhai kỹ, hạn chế nước đá lạnh và xoa ấm vùng bụng cùng **Huyệt Hợp Cốc** mỗi ngày.'
      },
      'blue_vein': {
        key: 'blue_vein',
        name: '💧 5. Nổi Rõ Gân Xanh Ở Gốc Ngón Cái (Gò Kim Tinh) Hoặc Cổ Tay',
        organLink: 'Khí Trệ / Hàn Thấp Trong Đường Ruột & Xương Khớp',
        badge: '🧘 Cần Vận Động Thông Kinh Lạc',
        meaning: 'Nếu trên Gò Kim Tinh hoặc kẽ ngón tay nổi rõ mạch gân xanh: Báo hiệu cơ thể đang bị ứ trệ khí huyết do ngồi lâu ít vận động hoặc nhiễm lạnh.',
        careTip: 'Tập bài vẫy tay Dịch Cân Kinh hoặc đi bộ nhanh 20 phút mỗi ngày để đả thông kinh lạc toàn thân.'
      }
    };
    const curTcmDiag = TCM_PALM_DIAGNOSIS[tcmColorKey] || TCM_PALM_DIAGNOSIS['pink_healthy'];

    const PALM_ACUPOINTS = [
      {
        name: '🔥 1. Huyệt Lao Cung (Tâm Bào Kinh — Huyệt Tụ Khí Giữa Kho Tiền Minh Đường)',
        pos: 'Nắm nhẹ bàn tay lại: Đầu ngón tay giữa chạm vào đâu ở chính giữa lòng bàn tay thì đó chính là Huyệt Lao Cung.',
        effect: 'An thần, ngủ sâu giấc, giảm hồi hộp căng thẳng tức thì và **làm hồng ấm Kho Tiền Minh Đường** để chiêu tài tụ lộc.',
        howToPress: 'Dùng ngón cái tay kia day ấn tròn theo chiều kim đồng hồ 36 vòng mỗi tối trước khi ngủ.'
      },
      {
        name: '⚡ 2. Huyệt Hợp Cốc (Đại Trường Kinh — Đệ Nhất Huyệt Tăng Sinh Khí & Minh Mẫn)',
        pos: 'Nằm ở chỗ thịt nổi cao nhất tại hổ khẩu (khoảng giữa xương ngón cái và xương ngón trỏ trên mu bàn tay).',
        effect: 'Đả thông khí huyết lên vùng đầu mặt, giúp trí óc tỉnh táo sáng suốt khi đàm phán, giảm đau mỏi vai gáy và tăng sức đề kháng.',
        howToPress: 'Bấm giữ lực vừa phải 3–5 giây rồi thả ra, lặp lại 15 lần cho mỗi bên tay (Lưu ý: Phụ nữ đang mang thai không bấm mạnh huyệt này).'
      },
      {
        name: '❤️ 3. Huyệt Thiếu Phủ (Tâm Kinh — Kích Hoạt Gò Thái Dương & Nhân Duyên)',
        pos: 'Nằm giữa xương bàn tay thứ 4 và thứ 5 (Khi nắm bàn tay lại, đầu ngón út chạm vào đâu dưới đường Tâm Đạo thì đó là Huyệt Thiếu Phủ).',
        effect: 'Bổ Tâm khí, làm hồng hào Gò Thái Dương và Gò Thủy Tinh, giúp tinh thần vui vẻ, giao tiếp cuốn hút và hòa hợp tình cảm.',
        howToPress: 'Day nhẹ nhàng 1–2 phút mỗi khi cần thuyết trình hoặc gặp gỡ đối tác quan trọng.'
      },
      {
        name: '🛡️ 4. Huyệt Ngư Tế (Phế Kinh — Bồi Đắp Gò Kim Tinh & Điền Sản Sinh Lực)',
        pos: 'Nằm ở điểm giữa phần thịt dày gốc ngón tay cái (Gò Kim Tinh), nơi tiếp giáp giữa da gan tay và da mu tay.',
        effect: 'Làm ấm phổi, tăng cường nguyên khí và giữ cho Gò Kim Tinh (Cung Điền Trạch trên tay) luôn đầy đặn, hồng nhuận.',
        howToPress: 'Áp hai vùng Gò Kim Tinh của hai bàn tay vào nhau và xoa nhanh cho đến khi nóng ấm lên mỗi buổi sáng.'
      }
    ];

    // 7C. 5 MẪU TƯỚNG TAY ĐIỂN HÌNH (1-CLICK PRESETS CHO BƯỚC 2)
    const PALM_QUIZ_PRESETS = {
      'wealth_master': {
        label: '👑 Mẫu Đại Gia Tích Sản',
        quiz: {
          fingerGap: 'tight', fingerRatio: 'ring_longer', thumbShape: 'thumb_phoenix', pinkyLength: 'pinky_high',
          lineDepth: 'deep_pink', headLifeOrigin: 'joined_start', heartLineEnd: 'end_jupiter', fateLineStatus: 'fate_strong',
          palmHollow: 'deep_hollow', braceletCount: 'brace_3', skinTouch: 'soft_warm', nailMoons: 'moons_many'
        }
      },
      'simian_leader': {
        label: '⚡ Mẫu Thủ Lĩnh Chữ Nhất',
        quiz: {
          fingerGap: 'tight', fingerRatio: 'index_longer', thumbShape: 'thumb_straight', pinkyLength: 'pinky_high',
          lineDepth: 'deep_pink', headLifeOrigin: 'simian_line', heartLineEnd: 'end_saturn', fateLineStatus: 'fate_strong',
          palmHollow: 'deep_hollow', braceletCount: 'brace_3', skinTouch: 'firm_elastic', nailMoons: 'moons_many'
        }
      },
      'phoenix_noble': {
        label: '💎 Mẫu Vượng Phu Ích Tử & Quý Nhân',
        quiz: {
          fingerGap: 'slight_gap', fingerRatio: 'equal_len', thumbShape: 'thumb_phoenix', pinkyLength: 'pinky_high',
          lineDepth: 'deep_pink', headLifeOrigin: 'joined_start', heartLineEnd: 'end_jupiter', fateLineStatus: 'fate_luna',
          palmHollow: 'deep_hollow', braceletCount: 'brace_3', skinTouch: 'soft_warm', nailMoons: 'moons_thumb'
        }
      },
      'creative_scholar': {
        label: '🎨 Mẫu Nghệ Sĩ & Đa Tài Tự Do',
        quiz: {
          fingerGap: 'slight_gap', fingerRatio: 'ring_longer', thumbShape: 'thumb_flexible', pinkyLength: 'pinky_high',
          lineDepth: 'slender_branch', headLifeOrigin: 'split_start', heartLineEnd: 'end_between', fateLineStatus: 'fate_luna',
          palmHollow: 'flat_palm', braceletCount: 'brace_2', skinTouch: 'soft_warm', nailMoons: 'moons_thumb'
        }
      }
    };

    // 7. GIẢI MÃ NỐT RUỒI TRÊN BÀN TAY & CẨM NANG ĐEO NHẪN PHONG THỦY 5 NGÓN TAY
    const MOLE_POSITIONS = {
      'palm_center': {
        name: '💎 Trong Lòng Bàn Tay ("Chưởng Trung Bão Ngọc" — Nắm Châu Nắm Ngọc)',
        desc: 'Nốt ruồi nằm ngay trong lòng bàn tay (đặc biệt là nốt ruồi son đỏ hoặc đen bóng nổi) là đại quý tướng! Người sở hữu cực kỳ thông minh, giỏi tính toán quản lý tiền bạc, có tài lãnh đạo chỉ huy và hậu vận nắm giữ khối tài sản vững chắc.'
      },
      'finger_thumb': {
        name: '👍 Trên Ngón Tay Cái (Phúc Đức Cha Mẹ & Quyền Chủ Động)',
        desc: 'Ngón cái đại diện cho cha mẹ và ý chí bản thân. Có nốt ruồi ở ngón cái báo hiệu bạn được hưởng phúc ấm từ gia đình, cha mẹ là quý nhân lớn nhất và bản thân có uy tín cao trong tập thể.'
      },
      'finger_index': {
        name: '☝️ Trên Ngón Tay Trỏ (Quyền Bính, Quản Lý & Anh Chị Em)',
        desc: 'Ngón trỏ gắn với Gò Mộc Tinh (Quyền lực). Nốt ruồi tại đây cho thấy bạn có khát vọng vươn lên vị trí dẫn đầu, được anh chị em hoặc bạn bè thân thiết trợ lực trong sự nghiệp.'
      },
      'finger_middle': {
        name: '🖕 Trên Ngón Tay Giữa (Bản Thân, Trách Nhiệm & Điền Sản)',
        desc: 'Ngón giữa là trục trung tâm của bàn tay. Nốt ruồi ở ngón giữa báo hiệu người sống rất có trách nhiệm, trung niên dễ gặp cơ hội lớn về đất đai hoặc thăng tiến vượt bậc.'
      },
      'finger_ring': {
        name: '💍 Trên Ngón Đeo Nhẫn / Áp Út (Nhân Duyên Tiền Định & Nghệ Thuật)',
        desc: 'Dân gian truyền rằng nốt ruồi trên ngón áp út là "Dấu ấn tình nhân kiếp trước": Bạn có sức hút tự nhiên rất lớn, giàu cảm xúc lãng mạn, dễ gặp được người bạn đời tâm đầu ý hợp và có năng khiếu thẩm mỹ.'
      },
      'finger_pinky': {
        name: '🤙 Trên Ngón Tay Út (Quý Tử, Hậu Vận & Tài Ăn Nói)',
        desc: 'Ngón út đại diện cho con cái và hậu vận. Nốt ruồi tại ngón út là điềm lành báo hiệu con cái thông minh hiếu thảo, càng về già càng có lộc và tài giao tiếp khéo léo.'
      },
      'wrist_back': {
        name: '⌚ Trên Cổ Tay Hoặc Mu Bàn Tay (Gánh Vác & Tài Năng Thực Chiến)',
        desc: 'Nốt ruồi ở cổ tay là tướng người giỏi giữ của và có trách nhiệm với gia tộc; nốt ruồi sáng bóng trên mu bàn tay là người tháo vát, khéo tay, tự lực gây dựng sự nghiệp thành công.'
      }
    };

    const curMole = MOLE_POSITIONS[molePosKey] || MOLE_POSITIONS['palm_center'];
    const moleTypeAdvice = moleTypeKey === 'red'
      ? '🔴 **Nốt Ruồi Son (Đỏ hồng tự nhiên):** Trong tướng học Phương Đông, nốt ruồi son ở bất kỳ vị trí nào trên bàn tay cũng đều là **Đại Cát Tường (Hồng Phúc)** — mang lại may mắn, quý nhân che chở và tài lộc hanh thông!'
      : '⚫ **Nốt Ruồi Đen / Nâu Đậm:** Nốt ruồi tốt nhất là hạt tròn đều, màu đen nhánh hoặc nâu sáng như hạt đậu nhỏ ("Hắc như sơn"). Nếu nốt ruồi phẳng và sáng màu thì hoàn toàn tốt lành về mặt tích lũy tài chính.';

    // 8. BẢNG TƯ VẤN ĐEO NHẪN PHONG THỦY 5 NGÓN TAY KẾT HỢP DỤNG THẦN BÁT TỰ
    const FINGER_RING_GUIDE = [
      {
        finger: '👍 Ngón Cái (Hành Mộc — Quyền Uy & Chủ Động)',
        purpose: 'Tăng uy quyền lãnh đạo, sự tự tin quyết đoán khi điều hành doanh nghiệp hoặc đàm phán lớn.',
        isBestForUser: dung1 === 'Mộc' || hy1 === 'Mộc',
        advice: 'Nên đeo nhẫn bản vừa phải ở tay trái (hoặc tay không thuận để tránh vướng khi làm việc).'
      },
      {
        finger: '☝️ Ngón Trỏ (Hành Hỏa — Thăng Tiến, Mở Rộng & Ngoại Giao)',
        purpose: 'Kích hoạt vận thăng quan tiến chức, thi cử đỗ đạt, mở rộng mạng lưới đối tác và danh tiếng.',
        isBestForUser: dung1 === 'Hỏa' || hy1 === 'Hỏa',
        advice: 'Cực kỳ hợp cho người đang muốn bứt phá sự nghiệp, khởi nghiệp hoặc làm quản lý.'
      },
      {
        finger: '🖕 Ngón Giữa (Hành Thổ — Khóa Kho Tiền, Tụ Tài & Ổn Định)',
        purpose: 'Thu hút tài lộc và **giữ chặt tiền bạc không bị thất thoát**, tăng sự tập trung và vận bất động sản.',
        isBestForUser: dung1 === 'Thổ' || hy1 === 'Thổ',
        advice: 'Nếu bạn thấy mình kiếm được tiền nhưng hay tiêu hết, hãy đeo một chiếc nhẫn hợp mệnh ở **Ngón Giữa** để "Khóa kho tài chính"!'
      },
      {
        finger: '💍 Ngón Đeo Nhẫn / Áp Út (Hành Kim — Hôn Nhân, Tình Duyên & Hoạch Tài)',
        purpose: 'Gắn kết tình cảm vợ chồng bền chặt, đồng thời kích hoạt Gò Thái Dương giúp thu hút lộc đầu tư và nghệ thuật.',
        isBestForUser: dung1 === 'Kim' || hy1 === 'Kim',
        advice: 'Vị trí truyền thống của nhẫn cưới/nhẫn đính hôn và cũng là ngón kích hoạt đường Thái Dương Tuyến.'
      },
      {
        finger: '🤙 Ngón Út (Hành Thủy — Quý Nhân Phù Trợ, Ăn Nói & Hóa Giải Tiểu Nhân)',
        purpose: 'Tăng sự khéo léo trong giao tiếp thương thuyết, chiêu mời Quý Nhân giúp đỡ và phòng tránh thị phi.',
        isBestForUser: dung1 === 'Thủy' || hy1 === 'Thủy',
        advice: 'Rất hợp với người làm kinh doanh, bán hàng, tài chính, tư vấn hoặc khi bước vào năm cần hóa giải tiểu nhân.'
      }
    ];

    const mainLines = [
      {
        icon: '❤️',
        title: '1. Đường Tâm Đạo (Thiên Văn — Đường Tình Cảm & Trái Tim)',
        content: `💡 **Vị trí:** Đường nằm cao nhất gần gốc các ngón tay.\n• **Cách xem dễ hiểu:** Nếu đường Tâm Đạo sâu, rõ, hồng hào và hơi cong hướng lên giữa ngón trỏ và ngón giữa là người sống chân thành, hôn nhân viên mãn hạnh phúc. Kết hợp với Nhật Chủ **${dmCan} (${dmEl})** của bạn, giữ tâm an hòa chính là chìa khóa mở kho phúc đức.`
      },
      {
        icon: '🧠',
        title: '2. Đường Trí Đạo (Nhân Văn — Đường Trí Tuệ & Năng Lực Kiếm Tiền)',
        content: `💡 **Vị trí:** Đường chạy ngang ở chính giữa lòng bàn tay.\n• **Cách xem dễ hiểu:** Đường Trí Đạo dài, rõ nét cho thấy đầu óc phân tích xuất sắc; nếu hơi uốn cong nhẹ về phía Gò Thái Âm là người vừa thông minh vừa giàu trí tưởng tượng sáng tạo. Hãy vận dụng trí tuệ này vào các lĩnh vực thuộc **Dụng Thần ${dung1}** để đạt đỉnh cao sự nghiệp.`
      },
      {
        icon: '🌱',
        title: '3. Đường Sinh Đạo (Địa Văn — Đường Sinh Lực, Tuổi Thọ & Điền Sản)',
        content: `💡 **Vị trí:** Đường vòng cung bao quanh gốc ngón tay cái (Gò Kim Tinh).\n• **Cách xem dễ hiểu:** Nhiều người lầm tưởng đường Sinh Đạo ngắn là đoản thọ — **hoàn toàn sai!** Đường Sinh Đạo chỉ phản ánh thể lực và sức đề kháng; miễn là đường sâu, rõ và Gò Kim Tinh (phần thịt gốc ngón cái) đầy đặn hồng hào thì sinh lực cực kỳ dồi dào, hậu vận nhiều nhà đất.`
      },
      {
        icon: '👑',
        title: '4. Đường Định Mệnh / Ngọc Trụ Văn (Đường Sự Nghiệp & Quý Nhân)',
        content: `💡 **Vị trí:** Đường chạy dọc từ cổ tay hướng thẳng lên ngón giữa (Gò Thổ Tinh).\n• **Cách xem dễ hiểu:** Đường càng thẳng và rõ từ giữa lòng bàn tay trở lên thì từ sau tuổi 30–35 sự nghiệp càng vững vàng, đi đâu cũng có quý nhân trợ lực.`
      }
    ];

    return {
      handEl,
      dmCan,
      dmEl,
      dungThan: dung1,
      hyThan: hy1,
      remedyDung,
      curHand,
      selectedPalmFeature,
      curFeature,
      allHandTypes: Object.entries(HAND_TYPES).map(([k, v]) => ({ key: k, ...v })),
      allFeatures: Object.entries(PALM_FEATURES).map(([k, v]) => ({ key: k, ...v })),
      mainLines,
      // Các dữ liệu nâng cấp chuyên sâu mới:
      handSide,
      handComparisonKey,
      curHandComparison,
      allHandComparisons: Object.values(HAND_COMPARISON_MODES),
      warningMarkKey,
      curWarningMark,
      allWarningMarks: Object.values(WARNING_MARKS),
      selectedZoneId,
      selectedZoneObj,
      svgZones: SVG_ZONES,
      quizState,
      quizQuestions: QUIZ_QUESTIONS,
      quizScores,
      quizSynthesisReport,
      palmQuizPresets: PALM_QUIZ_PRESETS,
      pickedInsights,
      hoaTayCount,
      curHoaTay,
      allHoaTay: Object.entries(HOA_TAY_DICT).map(([k, v]) => ({ count: Number(k), ...v })),
      fingerWhorlMap,
      fingerWhorlList,
      customWhorlAnalysis,
      minorLinesGuide: MINOR_LINES_GUIDE,
      inspectAge,
      activeAgeAnalysis,
      palmAgeMilestones,
      tcmColorKey,
      curTcmDiag,
      allTcmColors: Object.values(TCM_PALM_DIAGNOSIS),
      palmAcupoints: PALM_ACUPOINTS,
      molePosKey,
      moleTypeKey,
      curMole,
      moleTypeAdvice,
      allMolePositions: Object.entries(MOLE_POSITIONS).map(([k, v]) => ({ key: k, ...v })),
      fingerRingGuide: FINGER_RING_GUIDE
    };
  }

  /**
   * 8.0. Tính Sao Chiếu Mệnh Cửu Diệu • 8 Hạn Niên • Thái Tuế • Chọn Tuổi Xông Đất Mở Hàng & Sơ Đồ 9 Ô Bàn Làm Việc Phong Thủy
   */
  function calculateAnnualCuuDieuXongDatAndDesk(bazi, tuvi, targetYear = 2026) {
    const CAN_LIST = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
    const CHI_LIST = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
    const yr = Number(targetYear) || 2026;
    const birthYear = bazi.input.year;
    const gender = bazi.input.gender; // 'male' | 'female'
    const ageMu = Math.max(1, yr - birthYear + 1); // Tuổi mụ (Tuổi Âm lịch)
    const dung1 = bazi.schools?.phuUc?.dungSingle || 'Mộc';
    const hy1 = bazi.schools?.phuUc?.hySingle || 'Thủy';
    const ky1 = bazi.schools?.phuUc?.kySingle || 'Kim';

    const yearCanIdx = (yr + 6) % 10;
    const yearChiIdx = (yr + 8) % 12;
    const yearCan = CAN_LIST[yearCanIdx];
    const yearChi = CHI_LIST[yearChiIdx];
    const userYearChi = bazi.pillars.year.chi;
    const userYearChiIdx = CHI_LIST.indexOf(userYearChi);
    const userDayCan = bazi.pillars.day.can;

    // 1. Bảng 9 Sao Cửu Diệu Niên Hạn chuẩn cổ truyền
    // Nam khởi: 1 La Hầu, 2 Thổ Tú, 3 Thủy Diệu, 4 Thái Bạch, 5 Thái Dương, 6 Vân Hán, 7 Kế Đô, 8 Thái Âm, 9 Mộc Đức
    // Nữ khởi:  1 Kế Đô, 2 Vân Hán, 3 Mộc Đức, 4 Thái Âm, 5 Thổ Tú, 6 La Hầu, 7 Thái Dương, 8 Thái Bạch, 9 Thủy Diệu
    const rem9 = ((ageMu - 1) % 9) + 1;
    const MALE_STARS = {
      1: 'La Hầu', 2: 'Thổ Tú', 3: 'Thủy Diệu', 4: 'Thái Bạch', 5: 'Thái Dương',
      6: 'Vân Hán', 7: 'Kế Đô', 8: 'Thái Âm', 9: 'Mộc Đức'
    };
    const FEMALE_STARS = {
      1: 'Kế Đô', 2: 'Vân Hán', 3: 'Mộc Đức', 4: 'Thái Âm', 5: 'Thổ Tú',
      6: 'La Hầu', 7: 'Thái Dương', 8: 'Thái Bạch', 9: 'Thủy Diệu'
    };
    const starName = gender === 'male' ? MALE_STARS[rem9] : FEMALE_STARS[rem9];

    const CUU_DIEU_INFO = {
      'Thái Dương': {
        type: 'Đại Cát Tinh', element: 'Hỏa', color: '#15803d', bg: '#f0fdf4',
        bestMonths: 'Tháng 6 và Tháng 10 Âm lịch',
        worshipDate: 'Ngày 27 Âm lịch hàng tháng (hoặc đầu năm), hướng Chính Đông, 12 ngọn nến',
        summary: 'Sao Thái Dương là Đệ Nhất Cát Tinh thuộc hành Hỏa, chủ về công danh thăng tiến rực rỡ, quý nhân nâng đỡ, làm ăn phát đạt và đi xa đắc lộc.',
        practicalRemedy: 'Tận dụng năm nay để mở rộng thương hiệu, ra mắt sản phẩm mới hoặc thi cử thăng chức. Giữ sự minh bạch, chính trực thì lộc càng bền.'
      },
      'Thái Âm': {
        type: 'Đại Cát Tinh', element: 'Thủy', color: '#15803d', bg: '#f0fdf4',
        bestMonths: 'Tháng 9 Âm lịch đại lợi (kỵ nhẹ tháng 11 Âm lịch)',
        worshipDate: 'Ngày 26 Âm lịch, hướng Chính Tây, 7 ngọn nến',
        summary: 'Sao Thái Âm là Cát Tinh thuộc hành Thủy, chủ về hỷ sự, tài lộc bất động sản, mua nhà tậu đất, nhân duyên êm đẹp và được quý nhân nữ giới trợ lực.',
        practicalRemedy: 'Rất thuận lợi để tích lũy điền sản, làm đẹp không gian sống, đầu tư dài hạn và vun đắp hạnh phúc gia đình.'
      },
      'Mộc Đức': {
        type: 'Đại Cát Tinh', element: 'Mộc', color: '#15803d', bg: '#f0fdf4',
        bestMonths: 'Tháng 10 và Tháng 12 Âm lịch đại cát',
        worshipDate: 'Ngày 25 Âm lịch, hướng Chính Đông, 20 ngọn nến',
        summary: 'Sao Mộc Đức (Triều Nguyên Tinh) thuộc hành Mộc, chủ về an khang thịnh vượng, hôn nhân hòa hợp, thêm con thêm của và gặp thầy gặp thuốc.',
        practicalRemedy: 'Nên khiêm tốn học hỏi, trồng thêm cây xanh, chú ý bảo vệ mắt và gan mật vào đầu xuân.'
      },
      'Thủy Diệu': {
        type: 'Trung Tinh (Tài Lộc & Đi Xa)', element: 'Thủy', color: '#0284c7', bg: '#f0f9ff',
        bestMonths: 'Tốt về tài lộc & đi xa; cần lưu ý lời ăn tiếng nói tháng 4 và tháng 8 Âm lịch',
        worshipDate: 'Ngày 21 Âm lịch, hướng Chính Bắc, 7 ngọn nến',
        summary: 'Sao Thủy Diệu (Phúc Lộc Tinh) thuộc hành Thủy, chủ về tài lộc bất ngờ, đi xa phát tài, giao thương thuận lợi nhưng cần giữ gìn lời nói để tránh thị phi.',
        practicalRemedy: 'Thích hợp mở rộng mạng lưới khách hàng hoặc đi công tác xa. Cẩn thận sông nước và tránh tranh luận trên mạng xã hội vào tháng 4, tháng 8 Âm lịch.'
      },
      'Thổ Tú': {
        type: 'Trung Tinh (Thử Thách Nhẹ)', element: 'Thổ', color: '#d97706', bg: '#fffbeb',
        bestMonths: 'Cần giữ tâm bình ổn vào tháng 4 và tháng 8 Âm lịch',
        worshipDate: 'Ngày 19 Âm lịch, hướng Chính Tây, 5 ngọn nến',
        summary: 'Sao Thổ Tú thuộc hành Thổ, chủ về tâm lý đôi lúc hay lo âu đa nghi, đầu năm hơi chững nhưng kiên trì từ giữa năm trở đi sẽ thu thành quả vững chắc.',
        practicalRemedy: 'Tránh nóng vội đứng núi này trông núi nọ; tập trung nâng cao chuyên môn và chia sẻ tâm sự với người thân để giải tỏa áp lực.'
      },
      'Vân Hán': {
        type: 'Trung Tinh (Phòng Nóng Nảy)', element: 'Hỏa', color: '#d97706', bg: '#fffbeb',
        bestMonths: 'Cần kiềm chế nóng giận vào tháng 2 và tháng 8 Âm lịch',
        worshipDate: 'Ngày 29 Âm lịch, hướng Chính Nam, 15 ngọn nến',
        summary: 'Sao Vân Hán thuộc hành Hỏa, công việc và tài chính giữ mức trung bình ổn định, nhưng do Hỏa khí nên dễ nóng tính, lời qua tiếng lại hoặc giấy tờ cần rà soát kỹ.',
        practicalRemedy: 'Thực hành "Một điều nhịn, chín điều lành", kiểm tra kỹ hợp đồng pháp lý và uống nhiều nước mát dưỡng tâm.'
      },
      'La Hầu': {
        type: 'Hung Tinh (Khẩu Thiệt & Thị Phi)', element: 'Kim', color: '#dc2626', bg: '#fef2f2',
        bestMonths: 'Cần cẩn trọng nhất vào tháng Giêng (Tháng 1) và tháng 7 Âm lịch',
        worshipDate: 'Ngày mùng 8 Âm lịch, hướng Chính Bắc, 9 ngọn nến',
        summary: 'Sao La Hầu (Khẩu Thiệt Tinh) thuộc hành Kim, dễ gây tranh cãi thị phi, phiền muộn tình cảm, hao tốn tiền của hoặc bệnh về tai mắt, huyết áp (nam giới chịu tác động mạnh hơn nữ giới).',
        practicalRemedy: 'Hóa giải gốc rễ bằng cách dùng Thủy tiết Kim (giữ thái độ mềm mỏng, làm từ thiện, hiến máu nhân đạo hoặc khám sức khỏe chủ động đầu năm) và tuyệt đối không đứng ra bảo lãnh nợ nần.'
      },
      'Kế Đô': {
        type: 'Hung Tinh (Tâm Lý & Biến Động)', element: 'Thổ', color: '#dc2626', bg: '#fef2f2',
        bestMonths: 'Cần cẩn trọng vào tháng 3 và tháng 9 Âm lịch',
        worshipDate: 'Ngày 18 Âm lịch, hướng Chính Tây, 21 ngọn nến',
        summary: 'Sao Kế Đô thuộc hành Thổ, dễ gây cảm giác cô đơn, suy nghĩ tiêu cực, thị phi暗 muội từ tiểu nhân (nữ giới hay lo nghĩ nhiều hơn, nhưng đi xa lập nghiệp hoặc xuất ngoại lại hóa cát!).',
        practicalRemedy: 'Năng đi du lịch/công tác đổi phong thủy, dùng Kim tiết Thổ (đeo trang sức kim loại hoặc làm việc thiện giúp người già/trẻ nhỏ), giữ tinh thần lạc quan.'
      },
      'Thái Bạch': {
        type: 'Hung Tinh (Hao Tài & Sức Khỏe)', element: 'Kim', color: '#dc2626', bg: '#fef2f2',
        bestMonths: 'Cẩn trọng chi tiêu vào tháng 2, tháng 5 và tháng 8 Âm lịch',
        worshipDate: 'Ngày 15 Âm lịch, hướng Chính Tây, 8 ngọn nến',
        summary: 'Sao Thái Bạch (Kim Tinh) dân gian hay nhắc "Thái Bạch quét sạch cửa nhà" nếu đầu tư mạo hiểm hoặc cho vay mượn bừa bãi; nhưng nếu người mệnh khuyết Kim (Dụng thần là Kim hoặc Thủy) thì lại dễ gom được tài sản lớn!',
        practicalRemedy: 'Chủ động "Phá tài hóa vận" bằng cách mua tài sản tích lũy hữu hình (vàng, đất, bảo hiểm, sửa sang nhà cửa, báo hiếu cha mẹ, làm từ thiện) ngay từ đầu năm để ứng nghiệm chữ Hao một cách chủ động và tốt đẹp.'
      }
    };
    const starObj = CUU_DIEU_INFO[starName] || CUU_DIEU_INFO['Thái Dương'];

    // Đối chiếu ngũ hành Sao Cửu Diệu với Dụng Thần Bát Tự
    let baziStarNote = '';
    if (starObj.element === dung1 || starObj.element === hy1) {
      baziStarNote = `✨ **Tin vui từ Bát Tự của bạn:** Sao **${starName}** mang hành **${starObj.element}**, trùng khớp với **Dụng/Hỷ Thần (${dung1}/${hy1})** của lá số bạn! Vì vậy, nếu là Cát tinh thì may mắn nhân đôi; nếu là Hung tinh (như Thái Bạch/La Hầu/Kế Đô) thì sát khí giảm đi 70% và dễ biến áp lực thành cơ hội thu tiền!`;
    } else {
      baziStarNote = `💡 **Bí quyết hóa giải theo Dụng Thần:** Sao **${starName}** thuộc hành **${starObj.element}**. Trong năm ${yr}, bạn hãy tăng cường sử dụng màu sắc, phương hướng và hành động thuộc **1 Dụng Thần (${dung1})** và **1 Hỷ Thần (${hy1})** để cân bằng trường khí.`;
    }

    // 2. Tính 8 Hạn Niên Theo Tuổi Mụ
    // Khởi 10t Huỳnh Tuyền -> 20t Tam Kheo -> 30t Ngũ Mộ -> 40t Thiên Tinh -> 50t Tán Tận -> 60t Thiên La -> 70t Địa Võng -> 80t Diêm Vương
    // Nam đếm thuận, Nữ đếm nghịch
    const HAN_NAMES = ['Huỳnh Tuyền', 'Tam Kheo', 'Ngũ Mộ', 'Thiên Tinh', 'Tán Tận', 'Thiên La', 'Địa Võng', 'Diêm Vương'];
    const tens = Math.min(8, Math.max(1, Math.floor(ageMu / 10)));
    const units = ageMu % 10;
    const baseIdx = tens - 1;
    let hanIdx = baseIdx;
    if (gender === 'male') {
      hanIdx = (baseIdx + units) % 8;
    } else {
      hanIdx = ((baseIdx - units) % 8 + 8) % 8;
    }
    const hanName = HAN_NAMES[hanIdx];

    const HAN_INFO = {
      'Huỳnh Tuyền': { focus: 'Sức khỏe tuần hoàn, huyết áp & tránh làm việc quá sức', tip: 'Ngủ đủ giấc, khám sức khỏe định kỳ và hạn chế đi đường sông nước xa một mình.' },
      'Tam Kheo': { focus: 'Chăm sóc xương khớp, chân tay & thị lực (mắt)', tip: 'Khởi động kỹ khi chơi thể thao, hạn chế nhìn màn hình trong bóng tối và đi lại cẩn thận.' },
      'Ngũ Mộ': { focus: 'Quản lý tài chính chặt chẽ, tránh mua đồ không rõ nguồn gốc', tip: 'Không cho vay mượn tiền bạc thiếu giấy tờ và không cho người lạ ngủ nhờ qua đêm.' },
      'Thiên Tinh': { focus: 'An toàn thực phẩm (tiêu hóa) & cẩn trọng giấy tờ pháp lý', tip: 'Ăn chín uống sôi, giữ vệ sinh dạ dày và đọc kỹ các điều khoản trước khi ký kết.' },
      'Tán Tận': { focus: 'Phòng hao tài bất ngờ & giữ an toàn khi tham gia giao thông', tip: 'Không mang nhiều trang sức/tiền mặt phô trương và tuyệt đối không lái xe khi đã uống rượu bia.' },
      'Thiên La': { focus: 'Giữ tâm lý an nhiên, tránh lo âu đa nghi làm mất hòa khí vợ chồng', tip: 'Tập thiền, yoga hoặc đi bộ ngoài thiên nhiên; có khúc mắc trong nhà nên thẳng thắn sẻ chia.' },
      'Địa Võng': { focus: 'Tránh thị phi lời đồn & không đi về quá khuya một mình', tip: 'Sống ngay thẳng, tránh can dự chuyện bao đồng của người khác và giữ hòa khí với hàng xóm.' },
      'Diêm Vương': { focus: 'Phụ nữ mang thai/sau sinh cần bồi bổ kỹ; người kinh doanh chữ Tài lại vượng', tip: 'Người khỏe mạnh làm ăn buôn bán trong năm hạn Diêm Vương thường rất phát tài nếu chăm làm việc thiện!' }
    };
    const hanObj = HAN_INFO[hanName] || HAN_INFO['Tam Kheo'];

    // 3. Kiểm tra phạm Thái Tuế & Tam Tai năm targetYear
    let thaiTueStatus = { badge: '🟢 Bình An (Không Phạm Thái Tuế)', color: '#15803d', desc: `Tuổi **${userYearChi}** của bạn hoàn toàn hòa hợp hoặc bình ổn với Thái Tuế năm **${yr} (${yearCan} ${yearChi})**.` };
    const diffChi = (userYearChiIdx - yearChiIdx + 12) % 12;
    if (diffChi === 0) {
      thaiTueStatus = { badge: '🟠 Trực Thái Tuế (Năm Tuổi)', color: '#d97706', desc: `Tuổi **${userYearChi}** trùng với năm **${yearChi} (Trực Thái Tuế)**. Tâm lý dễ muốn thay đổi lớn; nên chủ động học kỹ năng mới, khám sức khỏe, làm lễ gia tiên hoặc tổ chức hỷ sự để "Nhất Hỷ Đương Tam Tai".` };
    } else if (diffChi === 6) {
      thaiTueStatus = { badge: '🔴 Xung Thái Tuế (Biến Động Lớn)', color: '#dc2626', desc: `Tuổi **${userYearChi}** lục xung với Thái Tuế **${yearChi} (Xung Thái Tuế)**. Năm nay dễ có dịch chuyển công việc, chỗ ở hoặc đi xa; nên lấy tĩnh chế động, dùng ngũ hành **Dụng Thần (${dung1})** làm cầu nối thông quan.` };
    } else if (diffChi === 3 || diffChi === 9) {
      thaiTueStatus = { badge: '🟡 Hình/Phá Thái Tuế (Lưu Ý Giấy Tờ)', color: '#b45309', desc: `Tuổi **${userYearChi}** có góc Hình/Phá nhẹ với Thái Tuế **${yearChi}**. Chỉ cần lưu ý rà soát kỹ hợp đồng, giữ thái độ ôn hòa với đồng nghiệp và cơ quan quản lý.` };
    }

    // 4. Chọn Tuổi Xông Đất Đầu Năm & Mở Hàng Khai Trương Hợp Gia Chủ Nhất
    const LUC_HOP_CHI = { 'Tý': 'Sửu', 'Sửu': 'Tý', 'Dần': 'Hợi', 'Hợi': 'Dần', 'Mão': 'Tuất', 'Tuất': 'Mão', 'Thìn': 'Dậu', 'Dậu': 'Thìn', 'Tỵ': 'Thân', 'Thân': 'Tỵ', 'Ngọ': 'Mùi', 'Mùi': 'Ngọ' };
    const TAM_HOP_GROUPS = [
      ['Thân', 'Tý', 'Thìn'],
      ['Dần', 'Ngọ', 'Tuất'],
      ['Hợi', 'Mão', 'Mùi'],
      ['Tỵ', 'Dậu', 'Sửu']
    ];
    const LUC_XUNG_CHI = { 'Tý': 'Ngọ', 'Ngọ': 'Tý', 'Sửu': 'Mùi', 'Mùi': 'Sửu', 'Dần': 'Thân', 'Thân': 'Dần', 'Mão': 'Dậu', 'Dậu': 'Mão', 'Thìn': 'Tuất', 'Tuất': 'Thìn', 'Tỵ': 'Hợi', 'Hợi': 'Tỵ' };
    const CAN_ELEMENT_MAP = { 'Giáp': 'Mộc', 'Ất': 'Mộc', 'Bính': 'Hỏa', 'Đinh': 'Hỏa', 'Mậu': 'Thổ', 'Kỷ': 'Thổ', 'Canh': 'Kim', 'Tân': 'Kim', 'Nhâm': 'Thủy', 'Quý': 'Thủy' };
    const CHI_ELEMENT_MAP = { 'Tý': 'Thủy', 'Sửu': 'Thổ', 'Dần': 'Mộc', 'Mão': 'Mộc', 'Thìn': 'Thổ', 'Tỵ': 'Hỏa', 'Ngọ': 'Hỏa', 'Mùi': 'Thổ', 'Thân': 'Kim', 'Dậu': 'Kim', 'Tuất': 'Thổ', 'Hợi': 'Thủy' };

    const isTamHop = (c1, c2) => c1 !== c2 && TAM_HOP_GROUPS.some(g => g.includes(c1) && g.includes(c2));

    const candidates = [];
    for (let by = yr - 70; by <= yr - 18; by++) {
      const cCan = CAN_LIST[(by + 6) % 10];
      const cChi = CHI_LIST[(by + 8) % 12];
      if (cChi === LUC_XUNG_CHI[userYearChi] || cChi === LUC_XUNG_CHI[yearChi]) continue;

      let pts = 60;
      const reasons = [];
      const cCanEl = CAN_ELEMENT_MAP[cCan];
      const cChiEl = CHI_ELEMENT_MAP[cChi];

      if (cChi === LUC_HOP_CHI[userYearChi]) {
        pts += 16;
        reasons.push(`Lục Hợp với tuổi gia chủ (${cChi} – ${userYearChi})`);
      } else if (isTamHop(cChi, userYearChi)) {
        pts += 14;
        reasons.push(`Tam Hợp Quý Nhân với tuổi gia chủ (${cChi} – ${userYearChi})`);
      }

      if (cChi === LUC_HOP_CHI[yearChi]) {
        pts += 12;
        reasons.push(`Lục Hợp với Thái Tuế năm ${yr} (${cChi} – ${yearChi})`);
      } else if (isTamHop(cChi, yearChi)) {
        pts += 10;
        reasons.push(`Tam Hợp với Thái Tuế năm ${yr} (${cChi} – ${yearChi})`);
      }

      if (cCanEl === dung1 || cChiEl === dung1) {
        pts += 14;
        reasons.push(`Mang Ngũ Hành **1 Dụng Thần (${dung1})** bổ khuyết trực tiếp cho bạn`);
      } else if (cCanEl === hy1 || cChiEl === hy1) {
        pts += 9;
        reasons.push(`Mang Ngũ Hành **1 Hỷ Thần (${hy1})** trợ lực cát tường`);
      }

      if (pts >= 82 && reasons.length >= 2) {
        candidates.push({
          birthYear: by,
          ageInYear: yr - by + 1,
          canChi: `${cCan} ${cChi}`,
          elementBadge: `${cCanEl} / ${cChiEl}`,
          score: Math.min(99, pts),
          reasons: reasons.slice(0, 3)
        });
      }
    }
    candidates.sort((a, b) => b.score - a.score || b.birthYear - a.birthYear);
    const topXongDatList = candidates.slice(0, 6);

    // 5. Sơ Đồ 9 Ô Bố Trí Bàn Làm Việc Phong Thủy ("Khai Vận Bàn Làm Việc")Theo 1 Dụng Thần & 1 Hỷ Thần
    const DUNG_DESK_ITEMS = {
      'Mộc': {
        mainItem: 'Chậu cây xanh để bàn (Kim Tiền, Phú Quý, Trầu Bà Đế Vương) hoặc ống bút gỗ tự nhiên',
        colorTone: 'Xanh lá cây, xanh ngọc bích, nâu gỗ ấm',
        drinkItem: 'Ly trà thảo mộc ấm hoặc cốc sứ màu xanh ngọc',
        crystal: 'Quả cầu Thạch Anh Xanh (Green Aventurine) hoặc Ngọc Bích'
      },
      'Hỏa': {
        mainItem: 'Đèn bàn ánh sáng vàng ấm luôn bật sáng, sổ tay bìa đỏ/cam hoặc tháp Văn Xương',
        colorTone: 'Đỏ đô, cam đất, hồng tím, nâu gỗ',
        drinkItem: 'Ly trà ấm, bình giữ nhiệt màu đỏ/đồng',
        crystal: 'Quả cầu Thạch Anh Tím (Amethyst) hoặc Đá Mắt Hổ Đỏ'
      },
      'Thổ': {
        mainItem: 'Quả cầu đá Thạch Anh Vàng, chậu gốm sứ nhỏ hoặc chặn giấy đá tự nhiên vuông vắn',
        colorTone: 'Vàng hoàng thổ, nâu cà phê, kem ngà, be sáng',
        drinkItem: 'Cốc gốm sứ thủ công màu vàng đất hoặc nâu kem',
        crystal: 'Tỳ Hưu hoặc Quả cầu Thạch Anh Vàng (Citrine) chiêu tài'
      },
      'Kim': {
        mainItem: 'Đồng hồ để bàn kim loại, giá đỡ laptop nhôm nguyên khối, hộp danh thiếp inox/đồng',
        colorTone: 'Trắng ngọc, xám bạc, vàng ánh kim, bạch kim',
        drinkItem: 'Bình giữ nhiệt inox sáng bóng hoặc cốc sứ trắng viền vàng',
        crystal: 'Quả cầu Thạch Anh Trắng trong suốt hoặc Tháp Văn Xương đồng'
      },
      'Thủy': {
        mainItem: 'Ly nước lọc đầy luôn đặt bên tay trái, quả cầu pha lê hoặc bể cá mini/đài phun nước nhỏ',
        colorTone: 'Xanh dương đậm, xanh biển, đen bóng, trắng bạc',
        drinkItem: 'Ly thủy tinh trong suốt luôn có nước sạch hoặc bình màu xanh biển',
        crystal: 'Quả cầu Aquamarine, Thạch Anh Đen (Obsidian) hoặc Pha lê trắng'
      }
    };
    const deskSpec = DUNG_DESK_ITEMS[dung1] || DUNG_DESK_ITEMS['Mộc'];

    const deskGrid9 = [
      {
        pos: '1. Góc Trái Phía Trước (Thanh Long — Tài Lộc & Quý Nhân)',
        color: '#15803d', bg: '#f0fdf4',
        title: '🐉 Vị Trí Kích Tài Quan Trọng Nhất ("Tả Thanh Long Động")',
        item: deskSpec.mainItem,
        rule: `Đặt vật phẩm mang hành **1 Dụng Thần (${dung1})** hoặc điện thoại/loa nhỏ tại đây để kích hoạt dòng tiền và tin vui hợp đồng.`
      },
      {
        pos: '2. Chính Giữa Phía Trước (Chu Tước — Minh Đường Tầm Nhìn)',
        color: '#0284c7', bg: '#f0f9ff',
        title: '🦅 Minh Đường Khai Mở Tiền Đồ',
        item: 'Giữ khoảng trống thoáng đãng phía trước màn hình hoặc đặt tấm lót chuột sạch đẹp',
        rule: `Không chất hồ sơ cao chắn trước mặt; dùng tông màu **${deskSpec.colorTone}** để mở rộng tầm nhìn chiến lược.`
      },
      {
        pos: '3. Góc Phải Phía Trước (Bạch Hổ — Tĩnh Lặng & Kỷ Luật)',
        color: '#b45309', bg: '#fffbeb',
        title: '🐅 Hữu Bạch Hổ Tĩnh (Thấp Hơn Bên Trái)',
        item: `${deskSpec.crystal} hoặc chồng sổ ghi chú gọn gàng (xếp thấp hơn góc Trái Thanh Long)`,
        rule: 'Tuyệt đối không để kéo sắc, dao rọc giấy lộ thiên hay đồ lộn xộn ở góc phải để tránh tiểu nhân quấy phá.'
      },
      {
        pos: '4. Bên Trái Tầm Tay (Cung Học Thuật & Năng Lượng Sinh Khí)',
        color: '#0f766e', bg: '#f0fdfa',
        title: '🍵 Nguồn Dưỡng Khí Hàng Ngày',
        item: deskSpec.drinkItem,
        rule: `Đặt ly nước/trà bên tay trái giúp thanh lọc trường khí và nạp năng lượng **${dung1} / ${hy1}** suốt giờ làm việc.`
      },
      {
        pos: '5. Chính Giữa Bàn (Trung Cung — Trung Tâm Chỉ Huy)',
        color: '#7e22ce', bg: '#faf5ff',
        title: '💻 Tâm Điểm Trí Tuệ (Laptop / Màn Hình Chính)',
        item: `Máy tính sạch sẽ, hình nền máy tính mang sắc **${deskSpec.colorTone}** (Hành ${dung1})`,
        rule: 'Màn hình đặt thẳng trục mắt, bàn phím sạch sẽ giúp Nhật Chủ tập trung tối đa và ra quyết định chuẩn xác.'
      },
      {
        pos: '6. Bên Phải Tầm Tay (Cung Sáng Tạo & Thực Thi)',
        color: '#0369a1', bg: '#f8fafc',
        title: '✍️ Khu Vực Ký Kết & Ghi Chép Nhanh',
        item: 'Bút ký cao cấp, chuột máy tính và sổ kế hoạch trong ngày',
        rule: 'Chỉ để đúng cuốn sổ đang xử lý trong ngày; cuối ngày cất gọn để dòng khí luân chuyển thông suốt.'
      },
      {
        pos: '7. Góc Trái Sát Người (Ấn Tinh & Hồ Sơ Quan Trọng)',
        color: '#15803d', bg: '#f8fafc',
        title: '📁 Kho Lưu Trữ Tài Liệu Đang Xử Lý',
        item: 'Khay hồ sơ hợp đồng quan trọng hoặc danh thiếp đối tác lớn',
        rule: 'Sắp xếp hồ sơ từ cao xuống thấp theo thứ tự ưu tiên để công việc không bị tồn đọng.'
      },
      {
        pos: '8. Phía Sau Lưng Ghế (Huyền Vũ — Sơn Tọa Điểm Tựa)',
        color: '#92400e', bg: '#fffdf5',
        title: '🐢 Thế "Tọa Thực Hướng Hư" (Lưng Tựa Vững Chắc)',
        item: 'Ghế có tựa lưng cao vững chãi; nếu sau lưng là lối đi/cửa sổ thì treo 1 chiếc áo vest hoặc đệm tựa lưng màu ' + deskSpec.colorTone,
        rule: 'Sau lưng vững chãi giúp bạn có Quý nhân và cấp trên tin tưởng, không bị hao hụt nội lực.'
      },
      {
        pos: '9. Góc Phải Sát Người (Quản Trị Ngân Khố & Bảo Mật)',
        color: '#475569', bg: '#f8fafc',
        title: '🔐 Hộc Tủ Cá Nhân & Vật Phẩm Hộ Mệnh',
        item: 'Ngăn kéo có khóa cất con dấu, giấy tờ tài chính và Thẻ Hộ Mệnh Dụng Thần ' + dung1,
        rule: 'Giữ ngăn kéo ngăn nắp ("Tài bất lộ bạch" — tiền bạc và con dấu kín đáo thì kho tiền mới tụ).'
      }
    ];

    return {
      targetYear: yr,
      yearCanChi: `${yearCan} ${yearChi}`,
      ageMu,
      genderLabel: gender === 'male' ? 'Nam Mệnh' : 'Nữ Mệnh',
      dung1,
      hy1,
      ky1,
      starName,
      starObj,
      baziStarNote,
      hanName,
      hanObj,
      thaiTueStatus,
      topXongDatList,
      deskSpec,
      deskGrid9
    };
  }

  /**
   * 8.1. Xem Năm Sinh Con Hợp Tuổi Bố Mẹ & Cầu Nối Thông Quan Gia Đình (2026 - 2032)
   */
  function calculateChildBirthYearCompatibility(bazi1, bazi2) {
    const p1Name = bazi1.input.name || 'Người Thứ 1 (Bố/Mẹ)';
    const p2Name = bazi2.input.name || 'Người Thứ 2 (Phối Ngẫu)';
    const p1YearChi = bazi1.pillars.year.chi;
    const p2YearChi = bazi2.pillars.year.chi;
    const p1DayEl = bazi1.pillars.day.canElement;
    const p2DayEl = bazi2.pillars.day.canElement;
    const p1Dung = bazi1.schools?.phuUc?.dungSingle || 'Mộc';
    const p2Dung = bazi2.schools?.phuUc?.dungSingle || 'Thủy';

    const LUC_HOP_CHI = { 'Tý': 'Sửu', 'Sửu': 'Tý', 'Dần': 'Hợi', 'Hợi': 'Dần', 'Mão': 'Tuất', 'Tuất': 'Mão', 'Thìn': 'Dậu', 'Dậu': 'Thìn', 'Tỵ': 'Thân', 'Thân': 'Tỵ', 'Ngọ': 'Mùi', 'Mùi': 'Ngọ' };
    const LUC_XUNG_CHI = { 'Tý': 'Ngọ', 'Ngọ': 'Tý', 'Sửu': 'Mùi', 'Mùi': 'Sửu', 'Dần': 'Thân', 'Thân': 'Dần', 'Mão': 'Dậu', 'Dậu': 'Mão', 'Thìn': 'Tuất', 'Tuất': 'Thìn', 'Tỵ': 'Hợi', 'Hợi': 'Tỵ' };
    const TAM_HOP_GROUPS = [
      ['Thân', 'Tý', 'Thìn'],
      ['Dần', 'Ngọ', 'Tuất'],
      ['Hợi', 'Mão', 'Mùi'],
      ['Tỵ', 'Dậu', 'Sửu']
    ];
    const SHENG_MAP = { 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim', 'Kim': 'Thủy', 'Thủy': 'Mộc' };
    const isTamHop = (c1, c2) => c1 !== c2 && TAM_HOP_GROUPS.some(g => g.includes(c1) && g.includes(c2));

    const CHILD_YEARS = [
      { year: 2026, can: 'Bính', chi: 'Ngọ', canEl: 'Hỏa', chiEl: 'Hỏa', napAm: 'Thiên Hà Thủy (Nước Trên Trời)', napAmEl: 'Thủy', bestSeasons: 'Mùa Thu (Tháng 7–8 ÂL) hoặc Mùa Đông (Tháng 10–11 ÂL) mát mẻ, quý khí hội tụ' },
      { year: 2027, can: 'Đinh', chi: 'Mùi', canEl: 'Hỏa', chiEl: 'Thổ', napAm: 'Thiên Hà Thủy (Nước Trên Trời)', napAmEl: 'Thủy', bestSeasons: 'Mùa Xuân (Tháng 1–2 ÂL) hoặc Mùa Thu (Tháng 8 ÂL) ôn hòa, thông minh nhân hậu' },
      { year: 2028, can: 'Mậu', chi: 'Thân', canEl: 'Thổ', chiEl: 'Kim', napAm: 'Đại Trạch Thổ (Đất Nền Nhà Lớn)', napAmEl: 'Thổ', bestSeasons: 'Mùa Xuân (Tháng 2–3 ÂL) hoặc Mùa Đông (Tháng 11 ÂL) tài năng quyết đoán' },
      { year: 2029, can: 'Kỷ', chi: 'Dậu', canEl: 'Thổ', chiEl: 'Kim', napAm: 'Đại Trạch Thổ (Đất Nền Nhà Lớn)', napAmEl: 'Thổ', bestSeasons: 'Mùa Xuân (Tháng 1–3 ÂL) hoặc Mùa Hạ (Tháng 4–5 ÂL) đắc Thực Thương & Ấn thụ' },
      { year: 2030, can: 'Canh', chi: 'Tuất', canEl: 'Kim', chiEl: 'Thổ', napAm: 'Thoa Xuyến Kim (Vàng Trang Sức Quý)', napAmEl: 'Kim', bestSeasons: 'Mùa Xuân (Tháng 1–2 ÂL) hoặc Mùa Đông (Tháng 10–11 ÂL) khí chất lãnh đạo' },
      { year: 2031, can: 'Tân', chi: 'Hợi', canEl: 'Kim', chiEl: 'Thủy', napAm: 'Thoa Xuyến Kim (Vàng Trang Sức Quý)', napAmEl: 'Kim', bestSeasons: 'Mùa Xuân (Tháng 2 ÂL) hoặc Mùa Thu (Tháng 7–9 ÂL) Kim Thủy tương hàm' },
      { year: 2032, can: 'Nhâm', chi: 'Tý', canEl: 'Thủy', chiEl: 'Thủy', napAm: 'Tang Đố Mộc (Gỗ Cây Dâu)', napAmEl: 'Mộc', bestSeasons: 'Mùa Xuân (Tháng 1–2 ÂL) hoặc Mùa Hạ (Tháng 4–5 ÂL) Thủy Mộc thông minh xuất chúng' }
    ];

    const yearEvaluations = CHILD_YEARS.map(cy => {
      let score = 74;
      const highlights = [];
      const cautions = [];

      // Đối chiếu Địa Chi với Bố và Mẹ
      if (cy.chi === LUC_HOP_CHI[p1YearChi]) {
        score += 10;
        highlights.push(`Địa Chi **${cy.chi}** Lục Hợp trực tiếp với tuổi **${p1YearChi}** của ${p1Name}`);
      } else if (isTamHop(cy.chi, p1YearChi)) {
        score += 9;
        highlights.push(`Địa Chi **${cy.chi}** Tam Hợp Quý Nhân với tuổi **${p1YearChi}** của ${p1Name}`);
      } else if (cy.chi === LUC_XUNG_CHI[p1YearChi]) {
        score -= 8;
        cautions.push(`Chi năm **${cy.chi}** xung nhẹ với tuổi năm **${p1YearChi}** của ${p1Name} (Hóa giải dễ dàng bằng cách chọn Tháng/Giờ sinh hợp mệnh)`);
      }

      if (cy.chi === LUC_HOP_CHI[p2YearChi]) {
        score += 10;
        highlights.push(`Địa Chi **${cy.chi}** Lục Hợp trực tiếp với tuổi **${p2YearChi}** của ${p2Name}`);
      } else if (isTamHop(cy.chi, p2YearChi)) {
        score += 9;
        highlights.push(`Địa Chi **${cy.chi}** Tam Hợp Quý Nhân với tuổi **${p2YearChi}** của ${p2Name}`);
      } else if (cy.chi === LUC_XUNG_CHI[p2YearChi]) {
        score -= 8;
        cautions.push(`Chi năm **${cy.chi}** xung nhẹ với tuổi năm **${p2YearChi}** của ${p2Name} (Nên chọn Tháng sinh Tam Hợp để thông quan)`);
      }

      // Đối chiếu Ngũ hành với Dụng thần Bố Mẹ & Cầu nối thông quan
      const childEls = [cy.canEl, cy.chiEl, cy.napAmEl];
      if (childEls.includes(p1Dung)) {
        score += 7;
        highlights.push(`Ngũ hành năm sinh bổ trợ trực tiếp cho **1 Dụng Thần (${p1Dung})** của ${p1Name}`);
      }
      if (childEls.includes(p2Dung)) {
        score += 7;
        highlights.push(`Ngũ hành năm sinh bổ trợ trực tiếp cho **1 Dụng Thần (${p2Dung})** của ${p2Name}`);
      }

      // Kiểm tra Cầu Nối Thông Quan giữa Nhật Chủ Bố và Mẹ
      if (SHENG_MAP[p1DayEl] && SHENG_MAP[SHENG_MAP[p1DayEl]] === p2DayEl && childEls.includes(SHENG_MAP[p1DayEl])) {
        score += 8;
        highlights.push(`🌉 **Em bé là Cầu Nối Thông Quan Vàng (${SHENG_MAP[p1DayEl]}):** Chuyển hóa xung khắc giữa Nhật chủ ${p1DayEl} và ${p2DayEl} thành dòng chảy tương sinh êm ấm!`);
      } else if (SHENG_MAP[p2DayEl] && SHENG_MAP[SHENG_MAP[p2DayEl]] === p1DayEl && childEls.includes(SHENG_MAP[p2DayEl])) {
        score += 8;
        highlights.push(`🌉 **Em bé là Cầu Nối Thông Quan Vàng (${SHENG_MAP[p2DayEl]}):** Giúp kết nối Nhật chủ ${p2DayEl} và ${p1DayEl} hòa thuận, vượng gia đạo!`);
      }

      if (highlights.length === 0) {
        highlights.push(`Ngũ hành **${cy.napAm}** bình hòa, đem lại sinh khí tươi mới và phúc lộc cho cả ${p1Name} & ${p2Name}`);
      }

      const finalScore = Math.max(60, Math.min(99, score));
      const ratingBadge = finalScore >= 88
        ? '🟢 Năm Đại Cát Sinh Con (Vượng Phụ Mẫu)'
        : (finalScore >= 76 ? '🔵 Năm Thuận Hòa Tốt Đẹp' : '🟡 Năm Khá (Nên Chọn Tháng/Giờ Sinh Hợp Dụng Thần)');
      const ratingColor = finalScore >= 88 ? '#15803d' : (finalScore >= 76 ? '#0284c7' : '#d97706');

      return {
        ...cy,
        score: finalScore,
        ratingBadge,
        ratingColor,
        highlights,
        cautions
      };
    });

    const bestYears = [...yearEvaluations].sort((a, b) => b.score - a.score).slice(0, 3);

    return {
      p1Name,
      p2Name,
      p1YearChi,
      p2YearChi,
      p1DayEl,
      p2DayEl,
      p1Dung,
      p2Dung,
      yearEvaluations,
      bestYears
    };
  }

  return {
    analyzeCompatibility,
    calculateMonthlyLuckAndAuspiciousDays,
    analyzeNameAndSuggestions,
    calculateFengShuiCompass,
    compareThreeBirthHours,
    calculateDailyPersonalLuck,
    castIChingHexagram,
    analyzeFamilyHarmonyMatrix,
    scoreBirthHourQuiz,
    calculateQiMenDunJia,
    calculateCircadianBodyClock,
    calculateNumerologySynergy,
    analyzeTeamSynergy,
    calculateStarConstellationMap,
    analyzePhoneAndPlateNumber,
    calculatePersonalAuspiciousDates,
    VIETNAM_PROVINCES_63,
    calculateAstroCartography,
    calculateMarriageRadar,
    generateAIMetaphysicsAnswer,
    analyzePhysiognomySynergy,
    calculateFloorplanFengShui,
    TAROT_MAJOR_ARCANA,
    conductTarotReading,
    calculateLuBanRuler,
    calculateHouseBuildingAge,
    calculateXuanKongFlyingStars,
    calculateLoanDauDiagnostics,
    calculateTamHopWaterFormula,
    castLucHaoWenWang,
    analyzePalmistryHand,
    calculateAnnualCuuDieuXongDatAndDesk,
    calculateChildBirthYearCompatibility
  };
})();
