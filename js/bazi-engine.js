/**
 * ============================================================================
 * BAZI (TỨ TRỤ BÁT TỰ) MULTI-SCHOOL ENGINE
 * ============================================================================
 * Tổng hợp 6 trường phái Bát Tự lớn:
 * 1. Vượng Suy / Phù Ức & Bệnh Dược Pháp (Trích Thiên Tủy)
 * 2. Cách Cục Pháp Cổ Điển (Tử Bình Chân Thuyên / Uyên Hải Tử Bình)
 * 3. Điều Hầu Dụng Thần Pháp (Cùng Thông Bảo Giám / Lan Giang Võng)
 * 4. Manh Phái Mệnh Lý (Đoàn Kiến Nghiệp / Hạ Trọng Kỳ - Chủ Khách, Thể Dụng, Tác Công)
 * 5. Tân Phái Mệnh Lý (Lý Hàm Thần - Bách Thần Luận, Nội Ngoại Môi Trường)
 * 6. Cổ Pháp Nạp Âm Tam Mệnh (Lý Hư Trung / Tam Mệnh Thông Hội)
 */

const BaziEngine = (() => {
  const {
    CAN, CAN_HAN, CAN_ELEMENT, CAN_POLARITY,
    CHI, CHI_HAN, CHI_ELEMENT, CHI_POLARITY, CHI_ZODIAC,
    TANG_CAN, exactJD, jdFromDate, getSolarTermInfo,
    getNapAm, getKhongVong, getTruongSinh, getThapThan, getHourChiIndex
  } = LunarEngine;

  const ELEMENTS = ['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy'];
  const ELEMENT_COLORS = {
    'Mộc': '#15803d',
    'Hỏa': '#dc2626',
    'Thổ': '#b45309',
    'Kim': '#475569',
    'Thủy': '#0284c7'
  };

  // Bảng Tra Điều Hầu Dụng Thần (Cùng Thông Bảo Giám) theo 10 Nhật Can x 4 Mùa / 12 Tháng (Diễn giải dễ hiểu cho người mới)
  const DIEU_HAU_TABLE = {
    'Giáp': {
      spring: { climate: 'Cây lớn mùa Xuân đang vươn chồi, đầu xuân tiết trời còn se lạnh', primary: ['Bính', 'Quý', 'Canh'], desc: 'Ví như cây đại thụ mùa Xuân: đầu xuân còn hơi lạnh nên rất cần ánh nắng Mặt Trời (Bính Hỏa) sưởi ấm và nước mưa (Quý Thủy) tưới gốc; cuối xuân cây đã cứng cáp thì cần bàn tay rèn giũa (Canh Kim) để đẽo gọt thành gỗ quý làm trụ cột lớn.' },
      summer: { climate: 'Mùa Hạ nắng lửa gay gắt, cây cối dễ khô khát cần nước mát', primary: ['Quý', 'Đinh', 'Canh'], desc: 'Cây lớn giữa mùa Hè nắng gắt dễ bị khô lá, vì vậy quý giá nhất là có nguồn nước mát (Quý Thủy) tưới tắm và mạch nguồn (Canh Kim) tiếp nước. Có Thủy làm mát thì tâm trí sáng suốt, tài lộc dồi dào.' },
      autumn: { climate: 'Mùa Thu khí Kim sắc bén, gỗ đã già cần rèn đúc thành tài', primary: ['Canh', 'Đinh', 'Bính'], desc: 'Gỗ mùa Thu đã chắc khỏe, gặp thép sắc (Canh Kim) và ngọn lửa rèn (Đinh Hỏa) sẽ chế tác thành gỗ quý làm trụ cột lớn, chủ về làm nên công danh sự nghiệp hiển hách.' },
      winter: { climate: 'Mùa Đông mưa lạnh giá buốt, rễ cây cần lửa ấm bảo vệ', primary: ['Canh', 'Đinh', 'Bính', 'Mậu'], desc: 'Mùa Đông nước lạnh đóng băng, cây đại thụ cần nhất ngọn lửa ấm áp (Bính/Đinh Hỏa) sưởi ấm và đất dày (Mậu Thổ) giữ gốc vững vàng thì mới phát triển thịnh vượng.' }
    },
    'Ất': {
      spring: { climate: 'Hoa cỏ mùa Xuân cần nắng ấm và sương sớm để khoe sắc', primary: ['Bính', 'Quý'], desc: 'Ất Mộc ví như hoa cỏ, dây leo mềm mại mùa Xuân: đẹp nhất là đón ánh nắng ấm (Bính Hỏa) và giọt sương mai (Quý Thủy) tưới tắm để trăm hoa đua nở. Tránh Kim quá mạnh làm tổn thương cành lá.' },
      summer: { climate: 'Mùa Hạ nắng gắt, hoa cỏ cần mưa rào giải nhiệt', primary: ['Quý', 'Bính'], desc: 'Hoa cỏ giữa trưa Hè nắng nóng cần nhất những cơn mưa rào mát lành (Quý Thủy) cứu khô. Có Thủy tưới mát thì cuộc đời nhẹ nhàng, gặp dữ hóa lành, tài danh thuận lợi.' },
      autumn: { climate: 'Mùa Thu gió heo may, hoa cỏ kết hạt thu hoạch', primary: ['Bính', 'Quý', 'Kỷ'], desc: 'Mùa Thu hoa cỏ cần đất màu mỡ (Kỷ Thổ) bồi gốc, nắng ấm (Bính Hỏa) chiếu sáng và nước (Quý Thủy) giữ ẩm để kết trái ngọt, mang lại cuộc sống sung túc.' },
      winter: { climate: 'Mùa Đông lạnh giá, thảo mộc cần ánh nắng mặt trời', primary: ['Bính', 'Mậu'], desc: 'Giữa mùa Đông lạnh buốt, hoa cỏ chỉ cần gặp ánh nắng mặt trời (Bính Hỏa) sưởi ấm và bờ đất (Mậu Thổ) che chở là lập tức hồi sinh rực rỡ, đón quý nhân phù trợ.' }
    },
    'Bính': {
      spring: { climate: 'Mặt Trời mùa Xuân ấm áp chiếu rọi muôn nơi', primary: ['Nhâm', 'Canh'], desc: 'Bính Hỏa là ánh Mặt Trời mùa Xuân: đẹp nhất khi chiếu xuống mặt biển/sông lớn (Nhâm Thủy) tạo nên cảnh "Nhật chiếu giang hà" (Mặt trời rọi bóng nước) — tượng trưng cho danh tiếng vang xa và phú quý.' },
      summer: { climate: 'Mặt Trời mùa Hạ chói chang, cần nước mát điều hòa', primary: ['Nhâm', 'Canh'], desc: 'Mùa Hè nắng lửa quá gắt, rất cần dòng nước lớn (Nhâm Thủy) và nguồn sinh nước (Canh Kim) để làm dịu bớt sức nóng, giúp tính tình điềm đạm và quyết định sáng suốt.' },
      autumn: { climate: 'Nắng Thu dịu nhẹ, cần mặt hồ phản chiếu ánh sáng', primary: ['Nhâm', 'Giáp'], desc: 'Nắng mùa Thu bắt đầu dịu dần, có mặt nước (Nhâm Thủy) phản chiếu hào quang và cây gỗ (Giáp Mộc) tiếp thêm nhiên liệu sẽ giúp sự nghiệp luôn tỏa sáng bền bỉ.' },
      winter: { climate: 'Ánh nắng mùa Đông quý giá xua tan giá lạnh', primary: ['Giáp', 'Mậu', 'Nhâm'], desc: 'Mặt Trời mùa Đông được mọi người mong đợi: có thêm Giáp Mộc tiếp sức và Mậu Thổ ngăn bớt khí lạnh sẽ giúp bạn trở thành tâm điểm thu hút sự kính trọng.' }
    },
    'Đinh': {
      spring: { climate: 'Ngọn lửa mùa Xuân cần củi khô để cháy sáng bền lâu', primary: ['Canh', 'Giáp'], desc: 'Đinh Hỏa ví như ngọn đèn/lửa lò luyện: mùa Xuân cây gỗ (Giáp Mộc) còn tươi nên cần Canh Kim chẻ nhỏ thành củi khô thì ngọn lửa trí tuệ và tài lộc mới cháy rực rỡ lâu dài.' },
      summer: { climate: 'Lửa mùa Hạ cần cả nguồn củi lẫn nước điều tiết', primary: ['Nhâm', 'Quý', 'Giáp', 'Canh'], desc: 'Mùa Hạ nhiệt độ cao nhưng Đinh Hỏa là ngọn lửa tinh luyện, vẫn cần Giáp Mộc tiếp nhiên liệu và Nhâm/Quý Thủy làm mát vừa độ để giữ năng lượng ổn định.' },
      autumn: { climate: 'Đêm Thu sao sáng, lửa quý rèn vàng ngọc thành bảo vật', primary: ['Giáp', 'Canh', 'Bính'], desc: 'Mùa Thu Kim vượng chính là lúc ngọn lửa Đinh Hỏa phát huy giá trị lớn nhất ("Lửa rèn vàng thép"): có Giáp Mộc tiếp củi để luyện Canh Kim thì công danh phú quý song toàn.' },
      winter: { climate: 'Ngọn đèn đêm Đông ấm áp giữa trời lạnh', primary: ['Giáp', 'Canh'], desc: 'Giữa đêm Đông giá lạnh, ngọn lửa Đinh Hỏa cực kỳ cần Giáp Mộc làm củi khô che chở và tiếp sức để giữ vững ngọn lửa nhiệt huyết, tài lộc.' }
    },
    'Mậu': {
      spring: { climate: 'Đất núi mùa Xuân cần nắng ấm, mưa xuân và cây rừng', primary: ['Bính', 'Giáp', 'Quý'], desc: 'Mậu Thổ là ngọn núi lớn: mùa Xuân cần Mặt Trời (Bính Hỏa) sưởi ấm đất lạnh, mưa xuân (Quý Thủy) làm đất màu mỡ và cây lớn (Giáp Mộc) mọc trên núi thì thành núi báu giàu có.' },
      summer: { climate: 'Đất núi mùa Hạ khô nóng, cần mưa lớn làm mát', primary: ['Nhâm', 'Giáp', 'Bính'], desc: 'Mùa Hè đất đá khô nóng, cấp thiết nhất là có dòng nước lớn (Nhâm Thủy) tưới mát và cây cối (Giáp Mộc) che bóng râm, giúp công việc làm ăn thông suốt, tiền bạc dồi dào.' },
      autumn: { climate: 'Núi mùa Thu sản sinh khoáng sản, cần nắng ấm bồi đắp', primary: ['Bính', 'Quý', 'Giáp'], desc: 'Mùa Thu đất núi đã rút nhiều sức lực để sinh ra vàng ngọc (Kim), vì vậy cần ánh nắng (Bính Hỏa) bồi bổ lại nguyên khí và nước (Quý Thủy) giữ độ ẩm hài hòa.' },
      winter: { climate: 'Đất núi mùa Đông đóng băng, cần Mặt Trời sưởi ấm', primary: ['Bính', 'Giáp'], desc: 'Đất mùa Đông giá lạnh đóng băng, quý nhất là gặp ánh Mặt Trời (Bính Hỏa) chiếu ấm và cây lớn (Giáp Mộc) vươn lên — có đủ hai yếu tố này thì dễ đỗ đạt, thăng chức lớn.' }
    },
    'Kỷ': {
      spring: { climate: 'Đất ruộng vườn mùa Xuân màu mỡ nuôi dưỡng mầm non', primary: ['Bính', 'Quý', 'Giáp'], desc: 'Kỷ Thổ ví như đất phù sa ruộng vườn: mùa Xuân chỉ cần có nắng ấm (Bính Hỏa) và mưa xuân (Quý Thủy) vừa đủ là cây trái tốt tươi, cuộc đời an nhàn sung túc.' },
      summer: { climate: 'Ruộng đồng mùa Hạ nắng hạn, mong chờ cơn mưa rào', primary: ['Quý', 'Bính'], desc: 'Ruộng vườn mùa Hè nắng gắt dễ nứt nẻ, gặp được cơn mưa rào (Quý Thủy) thấm đẫm kết hợp nắng ấm (Bính Hỏa) là tượng "Lúa tốt đầy đồng", làm ăn phát đạt.' },
      autumn: { climate: 'Mùa Thu thu hoạch mùa màng, cần nắng và nước điều hòa', primary: ['Bính', 'Quý'], desc: 'Mùa Thu là mùa gặt hái: có Bính Hỏa giữ ấm đất và Quý Thủy tưới nhuần sẽ giúp bạn tích lũy tài sản bền vững.' },
      winter: { climate: 'Ruộng vườn mùa Đông ẩm lạnh, cần nắng ấm làm khô ráo', primary: ['Bính', 'Giáp', 'Mậu'], desc: 'Mùa Đông mưa nhiều làm đất ruộng ẩm lạnh, rất cần ánh Mặt Trời (Bính Hỏa) sưởi ấm và bờ đê (Mậu Thổ) ngăn bớt nước lạnh để giữ vững cơ ngơi.' }
    },
    'Canh': {
      spring: { climate: 'Thép quý mùa Xuân cần lửa hồng rèn đúc', primary: ['Đinh', 'Giáp', 'Bính'], desc: 'Canh Kim là khối thép/khoáng sản quý: mùa Xuân cần ngọn lửa lò (Đinh Hỏa) và củi gỗ (Giáp Mộc) tôi luyện để rèn thành thanh kiếm báu sắc bén.' },
      summer: { climate: 'Kim loại mùa Hạ bị lửa nung nóng, cần nước làm nguội', primary: ['Nhâm', 'Mậu', 'Đinh'], desc: 'Mùa Hè lửa quá nóng làm kim loại dễ chảy nhão, rất cần dòng nước mát (Nhâm Thủy) để tôi thép (làm nguội sau khi rèn), giúp bản lĩnh kiên cường và trí tuệ sắc sảo.' },
      autumn: { climate: 'Thép ròng mùa Thu cứng cáp, gặp lửa rèn sẽ thành báu vật', primary: ['Đinh', 'Giáp'], desc: 'Mùa Thu là mùa vượng nhất của Canh Kim: khối thép đang cực kỳ cứng cáp, bắt buộc phải có ngọn lửa (Đinh Hỏa) và củi (Giáp Mộc) rèn giũa mới biến thành quyền lực và danh vọng lớn.' },
      winter: { climate: 'Kim loại mùa Đông lạnh buốt, cần lửa sưởi ấm', primary: ['Đinh', 'Giáp', 'Bính'], desc: 'Mùa Đông nước lạnh ("Kim hàn Thủy lãnh"), rất cần Bính/Đinh Hỏa sưởi ấm để kích hoạt sức sống, giúp giao tiếp ấm áp và thu hút tài lộc.' }
    },
    'Tân': {
      spring: { climate: 'Châu ngọc mùa Xuân cần nước trong rửa sáng lấp lánh', primary: ['Kỷ', 'Nhâm'], desc: 'Tân Kim là vàng bạc, ngọc quý đã chế tác: không thích lửa nung mà thích nhất dòng nước trong (Nhâm Thủy) rửa sạch bụi trần ("Kim bạch Thủy thanh") để tỏa sáng vẻ thông minh, quý phái.' },
      summer: { climate: 'Trang sức ngọc quý mùa Hạ sợ nắng lửa, cần nước mát bảo vệ', primary: ['Nhâm', 'Quý', 'Kỷ'], desc: 'Mùa Hè lửa nóng dễ làm mờ ánh ngọc, vì vậy cần nhất dòng nước mát (Nhâm/Quý Thủy) che chở để giữ trọn vẻ lấp lánh và sự bình an, thuận lợi.' },
      autumn: { climate: 'Ngọc quý mùa Thu tinh khiết, gặp nước trong càng rạng rỡ', primary: ['Nhâm', 'Giáp'], desc: 'Mùa Thu Tân Kim đang độ sáng đẹp nhất, chỉ cần có dòng nước trong (Nhâm Thủy) rửa ngọc là tài hoa phát tiết rực rỡ; tránh đất dày (Mậu Thổ) vùi lấp ánh ngọc.' },
      winter: { climate: 'Ngọc quý mùa Đông lạnh giá, cần ánh nắng ấm chiếu vào', primary: ['Bính', 'Nhâm'], desc: 'Mùa Đông nước lạnh đóng băng, viên ngọc quý cần có ánh nắng ấm (Bính Hỏa) chiếu vào để tỏa hào quang ấm áp, mang lại hôn nhân và tài chính viên mãn.' }
    },
    'Nhâm': {
      spring: { climate: 'Nước sông lớn mùa Xuân băng tan chảy mạnh', primary: ['Canh', 'Bính', 'Mậu'], desc: 'Nhâm Thủy là dòng sông lớn / đại dương: mùa Xuân nước chảy mạnh cần bờ đê kiên cố (Mậu Thổ) định hướng dòng chảy, nguồn nước (Canh Kim) tiếp sức và nắng ấm (Bính Hỏa) chiếu sáng.' },
      summer: { climate: 'Nước sông mùa Hạ dễ bốc hơi, cần mạch nguồn tiếp nước', primary: ['Quý', 'Canh', 'Tân'], desc: 'Mùa Hè nắng gắt làm nước sông vơi cạn, rất cần mạch kim loại (Canh/Tân Kim) sinh thêm nước và mưa (Quý Thủy) bổ sung để giữ nguồn lực tài chính không bị khô kiệt.' },
      autumn: { climate: 'Sông lớn mùa Thu nước dâng đầy, cần bờ đê trị thủy', primary: ['Mậu', 'Đinh', 'Giáp'], desc: 'Mùa Thu Kim sinh Thủy khiến nước sông dâng cao cuồn cuộn, cần có bờ đê (Mậu Thổ) ngăn lũ hoặc cây lớn (Giáp Mộc) chuyển hóa sức nước thành tài năng, của cải.' },
      winter: { climate: 'Đại dương mùa Đông lạnh giá, cần Mặt Trời làm tan băng', primary: ['Mậu', 'Bính'], desc: 'Mùa Đông nước quá vượng và lạnh, cần bờ đê (Mậu Thổ) giữ trật tự và ánh Mặt Trời (Bính Hỏa) sưởi ấm mặt nước thì mới biến sức mạnh thành tiền tài lớn.' }
    },
    'Quý': {
      spring: { climate: 'Mưa xuân & sương sớm dịu dàng nuôi dưỡng muôn loài', primary: ['Tân', 'Bính'], desc: 'Quý Thủy là mưa xuân, sương sớm: mùa Xuân cần mây trắng phát nguồn (Tân Kim) và nắng ấm (Bính Hỏa) giao hòa để tạo thành mưa cam lộ nuôi dưỡng vạn vật, phúc lộc tự đến.' },
      summer: { climate: 'Mưa mùa Hạ dễ bốc hơi nhanh, cần nguồn Kim tiếp sức', primary: ['Tân', 'Canh', 'Nhâm'], desc: 'Mùa Hè nắng nóng làm sương mưa dễ khô cạn, rất cần nguồn Kim (Canh/Tân Kim) và dòng sông lớn (Nhâm Thủy) hỗ trợ để luôn dồi dào sức khỏe và đồng minh.' },
      autumn: { climate: 'Sương thu trong vắt, nguồn nước dồi dào', primary: ['Đinh', 'Giáp', 'Bính'], desc: 'Mùa Thu Kim vượng sinh Thủy dồi dào, có thêm ánh lửa ấm (Bính/Đinh Hỏa) và cây cối (Giáp Mộc) sẽ giúp bạn gặt hái tài lộc và danh tiếng.' },
      winter: { climate: 'Mưa tuyết mùa Đông giá lạnh, cần nắng ấm hóa thành nước mát', primary: ['Bính', 'Tân', 'Mậu'], desc: 'Mùa Đông mưa sương kết thành băng tuyết lạnh giá, chỉ cần gặp ánh Mặt Trời (Bính Hỏa) sưởi ấm là băng tan thành dòng nước mát nuôi cây, công việc và tình cảm đều ấm áp hanh thông.' }
    }
  };

  /**
   * Khởi tạo lá số Bát Tự từ ngày giờ Dương lịch
   */
  function calculateBazi(input = {}) {
    let {
      name = 'Đương Số',
      gender = 'male', // 'male' | 'female'
      year = 1990, month = 10, day = 24, hour = 10, minute = 0,
      useTrueSolarTime = true,
      longitude = 105.85,
      nightZiMode = 'early_late' // 'early_late' (Dạ Tý đổi can giờ không đổi trụ ngày) hoặc 'next_day'
    } = input;
    year = Number(year) || 1990;
    month = Number(month) || 10;
    day = Number(day) || 24;
    hour = isNaN(Number(hour)) ? 10 : Number(hour);
    minute = isNaN(Number(minute)) ? 0 : Number(minute);

    // 1. Tính Chân Thái Dương Thời nếu bật
    let calcYear = year, calcMonth = month, calcDay = day, calcHour = hour, calcMinute = minute;
    const tst = LunarEngine.getTrueSolarTime(year, month, day, hour, minute, longitude, 7);
    if (useTrueSolarTime) {
      calcHour = tst.trueHour;
      calcMinute = tst.trueMinute;
      if (tst.dayShift !== 0) {
        const jdShifted = jdFromDate(day, month, year) + tst.dayShift;
        const [nd, nm, ny] = LunarEngine.jdToDate(jdShifted);
        calcDay = nd;
        calcMonth = nm;
        calcYear = ny;
      }
    }

    const jdBirth = exactJD(calcYear, calcMonth, calcDay, calcHour, calcMinute, 7);
    const solarTermInfo = getSolarTermInfo(jdBirth);

    // 2. Tính Trụ Năm (Dựa vào tiết Lập Xuân!)
    // Nếu sinh vào tháng 1-2 Dương lịch nhưng Kinh độ Mặt Trời chưa tới Lập Xuân (315°) và đang ở Tiểu Hàn/Đại Hàn (285°-315°) -> thuộc năm trước
    let baziYear = calcYear;
    if (calcMonth <= 2 && solarTermInfo.monthIndex >= 10) {
      baziYear = calcYear - 1;
    } else if (calcMonth === 12 && solarTermInfo.monthIndex === 0) {
      baziYear = calcYear + 1;
    }
    const yearCanIdx = (baziYear + 6) % 10;
    const yearChiIdx = (baziYear + 8) % 12;

    // 3. Tính Trụ Tháng (Dựa vào 12 Tiết và Ngũ Hổ Độn)
    const monthChiIdx = solarTermInfo.monthChiIndex; // 2=Dần .. 1=Sửu
    // Ngũ Hổ Độn: Giáp Kỷ chi niên Bính tác thủ (Năm Giáp/Kỷ tháng Giêng khởi Bính Dần)
    const startMonthCan = ((yearCanIdx % 5) * 2 + 2) % 10;
    const monthCanIdx = (startMonthCan + solarTermInfo.monthIndex) % 10;

    // 4. Tính Trụ Ngày & Trụ Giờ
    let dayJD = jdFromDate(calcDay, calcMonth, calcYear);
    if (calcHour === 23 && nightZiMode === 'next_day') {
      dayJD += 1;
    }
    const dayCanIdx = (dayJD + 9) % 10;
    const dayChiIdx = (dayJD + 1) % 12;

    const hourChiIdx = getHourChiIndex(calcHour);
    // Ngũ Thử Độn: Giáp Kỷ hoàn gia Giáp (Ngày Giáp/Kỷ giờ Tý khởi Giáp Tý)
    // Nếu Dạ Tý (23:00-23:59) theo phái Cổ pháp: dùng Can của ngày hôm sau để độn giờ Tý
    const baseDayCanForHour = (calcHour === 23 && nightZiMode === 'early_late')
      ? (dayCanIdx + 1) % 10
      : dayCanIdx;
    const startHourCan = (baseDayCanForHour % 5) * 2;
    const hourCanIdx = (startHourCan + hourChiIdx) % 10;

    // Xây dựng 4 Trụ chi tiết
    const buildPillar = (key, label, subLabel, canIdx, chiIdx) => {
      const can = CAN[canIdx];
      const chi = CHI[chiIdx];
      const tangCanRaw = TANG_CAN[chi];
      const tangCan = tangCanRaw.map(tc => {
        const tcIdx = CAN.indexOf(tc.can);
        return {
          ...tc,
          canIdx: tcIdx,
          element: CAN_ELEMENT[tcIdx],
          thapThan: getThapThan(dayCanIdx, tcIdx)
        };
      });

      return {
        key,
        label,
        subLabel,
        canIdx,
        chiIdx,
        can,
        chi,
        canHan: CAN_HAN[canIdx],
        chiHan: CHI_HAN[chiIdx],
        canElement: CAN_ELEMENT[canIdx],
        chiElement: CHI_ELEMENT[chiIdx],
        canPolarity: CAN_POLARITY[canIdx] === 1 ? 'Dương' : 'Âm',
        chiPolarity: CHI_POLARITY[chiIdx] === 1 ? 'Dương' : 'Âm',
        thapThanCan: key === 'day'
          ? { name: gender === 'male' ? 'Nguyên Nam' : 'Nguyên Nữ', short: 'Nhật Chủ', group: 'Bản Mệnh' }
          : getThapThan(dayCanIdx, canIdx),
        tangCan,
        truongSinhDay: getTruongSinh(dayCanIdx, chiIdx), // Vòng Trường Sinh theo Nhật Chủ
        truongSinhSelf: getTruongSinh(canIdx, chiIdx),   // Tự tọa Trường Sinh
        napAm: getNapAm(canIdx, chiIdx),
        khongVong: getKhongVong(canIdx, chiIdx),
        thanSat: []
      };
    };

    const pillars = {
      year:  buildPillar('year',  'Trụ Năm (Niên Trụ)', 'Tổ Tiên • Gốc Rễ (1-16 tuổi)', yearCanIdx, yearChiIdx),
      month: buildPillar('month', 'Trụ Tháng (Nguyệt Lệnh)', 'Cha Mẹ • Sự Nghiệp (17-32 tuổi)', monthCanIdx, monthChiIdx),
      day:   buildPillar('day',   'Trụ Ngày (Nhật Nguyên)', 'Bản Thân • Phối Ngẫu (33-48 tuổi)', dayCanIdx, dayChiIdx),
      hour:  buildPillar('hour',  'Trụ Giờ (Thời Trụ)', 'Con Cái • Hậu Vận (49+ tuổi)', hourCanIdx, hourChiIdx)
    };

    // 5. Tính Thai Nguyên, Mệnh Cung, Thân Cung
    const thaiNguyenCanIdx = (monthCanIdx + 1) % 10;
    const thaiNguyenChiIdx = (monthChiIdx + 3) % 12;
    const thaiNguyen = buildPillar('thai', 'Thai Nguyên', 'Tiên Thiên Khí Bẩm', thaiNguyenCanIdx, thaiNguyenChiIdx);

    // Mệnh Cung Bát Tự: (14 - monthIndex(Dần=1..Sửu=12) - hourOrder(Mão=1..Dần=12))
    const menhCungChiIdx = (26 - monthChiIdx - hourChiIdx + 24) % 12;
    const menhCungOffsetFromDan = (menhCungChiIdx - 2 + 12) % 12;
    const menhCungCanIdx = (startMonthCan + menhCungOffsetFromDan) % 10;
    const menhCung = buildPillar('menh', 'Mệnh Cung', 'Nơi An Thân Lập Mệnh', menhCungCanIdx, menhCungChiIdx);

    // Thân Cung Bát Tự
    const thanCungChiIdx = (monthChiIdx + hourChiIdx - 2 + 12) % 12;
    const thanCungOffsetFromDan = (thanCungChiIdx - 2 + 12) % 12;
    const thanCungCanIdx = (startMonthCan + thanCungOffsetFromDan) % 10;
    const thanCung = buildPillar('than', 'Thân Cung', 'Hậu Thiên Hành Động', thanCungCanIdx, thanCungChiIdx);

    // 6. An Thần Sát (25+ Thần Sát cổ truyền) cho từng trụ
    populateThanSat(pillars);

    // 7. Phân tích Hình - Xung - Hội - Hợp - Hại - Phá
    const interactions = analyzeInteractions(pillars);

    // 8. Định lượng Ngũ Hành & Vượng Suy (Đắc Lệnh, Đắc Địa, Đắc Thế, Đắc Khí)
    const strengthAnalysis = analyzeStrengthAndElements(pillars);

    // 9. Phân tích 6 Trường Phái Bát Tự Chuyên Sâu
    const schools = analyzeSixSchools(pillars, strengthAnalysis, interactions, solarTermInfo, gender);

    // 10. Tính Đại Vận & Lưu Niên 90 năm
    const luckPillars = calculateLuckPillars(pillars, solarTermInfo, gender, calcYear, schools.phuUc);

    return {
      input: { ...input, calcYear, calcMonth, calcDay, calcHour, calcMinute },
      tst,
      solarTermInfo,
      baziYear,
      pillars,
      extraPillars: { thaiNguyen, menhCung, thanCung },
      interactions,
      strengthAnalysis,
      schools,
      luckPillars
    };
  }

  /**
   * An 25+ Thần Sát vào 4 Trụ
   */
  function populateThanSat(pillars) {
    const pList = [pillars.year, pillars.month, pillars.day, pillars.hour];
    const dayCan = pillars.day.can;
    const yearCan = pillars.year.can;
    const dayChi = pillars.day.chi;
    const yearChi = pillars.year.chi;
    const monthChi = pillars.month.chi;
    const dayPair = `${dayCan} ${dayChi}`;

    // Thiên Ất Quý Nhân theo Can Ngày & Can Năm
    const thienAtMap = {
      'Giáp': ['Sửu', 'Mùi'], 'Mậu': ['Sửu', 'Mùi'], 'Canh': ['Sửu', 'Mùi'],
      'Ất': ['Tý', 'Thân'], 'Kỷ': ['Tý', 'Thân'],
      'Bính': ['Hợi', 'Dậu'], 'Đinh': ['Hợi', 'Dậu'],
      'Nhâm': ['Mão', 'Tỵ'], 'Quý': ['Mão', 'Tỵ'],
      'Tân': ['Dần', 'Ngọ']
    };

    // Thái Cực Quý Nhân
    const thaiCucMap = {
      'Giáp': ['Tý', 'Ngọ'], 'Ất': ['Tý', 'Ngọ'],
      'Bính': ['Dậu', 'Mão'], 'Đinh': ['Dậu', 'Mão'],
      'Mậu': ['Thìn', 'Tuất', 'Sửu', 'Mùi'], 'Kỷ': ['Thìn', 'Tuất', 'Sửu', 'Mùi'],
      'Canh': ['Dần', 'Hợi'], 'Tân': ['Dần', 'Hợi'],
      'Nhâm': ['Tỵ', 'Thân'], 'Quý': ['Tỵ', 'Thân']
    };

    // Văn Xương Quý Nhân
    const vanXuongMap = {
      'Giáp': 'Tỵ', 'Ất': 'Ngọ', 'Bính': 'Thân', 'Mậu': 'Thân',
      'Đinh': 'Dậu', 'Kỷ': 'Dậu', 'Canh': 'Hợi', 'Tân': 'Tý',
      'Nhâm': 'Dần', 'Quý': 'Mão'
    };

    // Lộc Thần (Kiến Lộc)
    const locThanMap = {
      'Giáp': 'Dần', 'Ất': 'Mão', 'Bính': 'Tỵ', 'Mậu': 'Tỵ',
      'Đinh': 'Ngọ', 'Kỷ': 'Ngọ', 'Canh': 'Thân', 'Tân': 'Dậu',
      'Nhâm': 'Hợi', 'Quý': 'Tý'
    };

    // Dương Nhận
    const duongNhanMap = {
      'Giáp': 'Mão', 'Ất': 'Thìn', 'Bính': 'Ngọ', 'Mậu': 'Ngọ',
      'Đinh': 'Mùi', 'Kỷ': 'Mùi', 'Canh': 'Dậu', 'Tân': 'Tuất',
      'Nhâm': 'Tý', 'Quý': 'Sửu'
    };

    // Kim Dư Lộc (Xe vàng)
    const kimDuMap = {
      'Giáp': 'Thìn', 'Ất': 'Tỵ', 'Bính': 'Mùi', 'Mậu': 'Mùi',
      'Đinh': 'Thân', 'Kỷ': 'Thân', 'Canh': 'Tuất', 'Tân': 'Hợi',
      'Nhâm': 'Sửu', 'Quý': 'Dần'
    };

    // Hồng Diễm Sát
    const hongDiemMap = {
      'Giáp': 'Ngọ', 'Ất': 'Ngọ', 'Bính': 'Dần', 'Đinh': 'Mùi',
      'Mậu': 'Thìn', 'Kỷ': 'Thìn', 'Canh': 'Tuất', 'Tân': 'Dậu',
      'Nhâm': 'Tý', 'Quý': 'Thân'
    };

    // Tam Hợp cục cho Đào Hoa, Dịch Mã, Hoa Cái, Tướng Tinh, Kiếp Sát, Vong Thần
    const getTamHopShenSha = (baseChi) => {
      if (['Thân', 'Tý', 'Thìn'].includes(baseChi)) {
        return { daoHoa: 'Dậu', dichMa: 'Dần', hoaCai: 'Thìn', tuongTinh: 'Tý', kiepSat: 'Tỵ', vongThan: 'Hợi' };
      }
      if (['Dần', 'Ngọ', 'Tuất'].includes(baseChi)) {
        return { daoHoa: 'Mão', dichMa: 'Thân', hoaCai: 'Tuất', tuongTinh: 'Ngọ', kiepSat: 'Hợi', vongThan: 'Tỵ' };
      }
      if (['Tỵ', 'Dậu', 'Sửu'].includes(baseChi)) {
        return { daoHoa: 'Ngọ', dichMa: 'Hợi', hoaCai: 'Sửu', tuongTinh: 'Dậu', kiepSat: 'Dần', vongThan: 'Thân' };
      }
      return { daoHoa: 'Tý', dichMa: 'Tỵ', hoaCai: 'Mùi', tuongTinh: 'Mão', kiepSat: 'Thân', vongThan: 'Dần' };
    };

    // Cô Thần - Quả Tú theo Chi Năm
    const getCoQua = (chi) => {
      if (['Hợi', 'Tý', 'Sửu'].includes(chi)) return { co: 'Dần', qua: 'Tuất' };
      if (['Dần', 'Mão', 'Thìn'].includes(chi)) return { co: 'Tỵ', qua: 'Sửu' };
      if (['Tỵ', 'Ngọ', 'Mùi'].includes(chi)) return { co: 'Thân', qua: 'Thìn' };
      return { co: 'Hợi', qua: 'Mùi' };
    };

    // Thiên Đức & Nguyệt Đức theo Chi Tháng
    const thienDucMap = {
      'Dần': 'Đinh', 'Mão': 'Thân', 'Thìn': 'Nhâm', 'Tỵ': 'Tân',
      'Ngọ': 'Hợi', 'Mùi': 'Giáp', 'Thân': 'Quý', 'Dậu': 'Dần',
      'Tuất': 'Bính', 'Hợi': 'Ất', 'Tý': 'Tỵ', 'Sửu': 'Canh'
    };
    const nguyetDucMap = {
      'Dần': 'Bính', 'Ngọ': 'Bính', 'Tuất': 'Bính',
      'Thân': 'Nhâm', 'Tý': 'Nhâm', 'Thìn': 'Nhâm',
      'Hợi': 'Giáp', 'Mão': 'Giáp', 'Mùi': 'Giáp',
      'Tỵ': 'Canh', 'Dậu': 'Canh', 'Sửu': 'Canh'
    };

    // Thiên Y (Tháng sinh lùi 1 chi)
    const thienYChi = CHI[(pillars.month.chiIdx + 11) % 12];

    const yearGroup = getTamHopShenSha(yearChi);
    const dayGroup = getTamHopShenSha(dayChi);
    const coQua = getCoQua(yearChi);
    const dayKV = pillars.day.khongVong;
    const yearKV = pillars.year.khongVong;

    pList.forEach(p => {
      const list = [];
      const add = (name, type, desc) => {
        if (!list.some(x => x.name === name)) list.push({ name, type, desc });
      };

      // Quý nhân & Cát thần
      if (thienAtMap[dayCan]?.includes(p.chi) || thienAtMap[yearCan]?.includes(p.chi)) {
        add('Thiên Ất Quý Nhân', 'cat', 'Đệ nhất Cát Thần giải nạn, phùng hung hóa cát, gặp người nâng đỡ');
      }
      if (thaiCucMap[dayCan]?.includes(p.chi) || thaiCucMap[yearCan]?.includes(p.chi)) {
        add('Thái Cực Quý Nhân', 'cat', 'Thông minh hiếu học, có duyên sâu với huyền học, triết lý, tâm linh');
      }
      if (thienDucMap[monthChi] === p.can || thienDucMap[monthChi] === p.chi) {
        add('Thiên Đức Quý Nhân', 'cat', 'Đức độ trời ban, che chở tai ương, nhân hậu phúc hậu');
      }
      if (nguyetDucMap[monthChi] === p.can) {
        add('Nguyệt Đức Quý Nhân', 'cat', 'Ánh trăng từ hòa, hóa giải sát khí, mang lại bình an phúc lộc');
      }
      if (vanXuongMap[dayCan] === p.chi || vanXuongMap[yearCan] === p.chi) {
        add('Văn Xương Quý Nhân', 'cat', 'Tài hoa học vấn, tư duy sắc sảo, lợi khoa cử văn chương');
      }
      if (locThanMap[dayCan] === p.chi) {
        add('Lộc Thần (Kiến Lộc)', 'cat', 'Tài lộc tự thân vững chắc, sức khỏe dồi dào, tự lập hưng gia');
      }
      if (kimDuMap[dayCan] === p.chi) {
        add('Kim Dư Lộc', 'cat', 'Xe vàng chở lộc, phú quý thanh nhàn, lợi hôn nhân & tài sản');
      }
      if (p.chi === thienYChi) {
        add('Thiên Y Tinh', 'cat', 'Sao y dược & chữa lành, hợp ngành y, tâm lý, dưỡng sinh');
      }
      if (yearGroup.tuongTinh === p.chi || dayGroup.tuongTinh === p.chi) {
        add('Tướng Tinh', 'cat', 'Uy quyền lãnh đạo, nắm giữ trọng trách, bản lĩnh quyết đoán');
      }

      // Trung tính / Đặc thù
      if (yearGroup.dichMa === p.chi || dayGroup.dichMa === p.chi) {
        add('Dịch Mã', 'trung', 'Năng động bôn ba, xuất ngoại, di chuyển, thay đổi bứt phá');
      }
      if (yearGroup.daoHoa === p.chi || dayGroup.daoHoa === p.chi) {
        add('Đào Hoa (Hàm Trì)', 'trung', 'Duyên dáng thu hút, nghệ thuật thẩm mỹ, nhân duyên phong phú');
      }
      if (yearGroup.hoaCai === p.chi || dayGroup.hoaCai === p.chi) {
        add('Hoa Cái', 'trung', 'Trí tuệ siêu việt, nghệ thuật - triết học - tôn giáo, nội tâm thanh cao');
      }

      // Hung sát / Quyền sát
      if (duongNhanMap[dayCan] === p.chi) {
        add('Dương Nhận', 'hung', 'Cực cương cực liệt, uy vũ sát phạt, hợp võ nghiệp/kinh doanh lớn nếu có Thất Sát chế');
      }
      if (yearGroup.kiepSat === p.chi || dayGroup.kiepSat === p.chi) {
        add('Kiếp Sát', 'hung', 'Quyết liệt nhạy bén nhưng dễ gặp biến cố bất ngờ nếu là Kỵ thần');
      }
      if (yearGroup.vongThan === p.chi || dayGroup.vongThan === p.chi) {
        add('Vong Thần', 'hung', 'Mưu lược sâu sắc khi đắc dụng, hao tâm tổn trí khi thất thế');
      }
      if (hongDiemMap[dayCan] === p.chi) {
        add('Hồng Diễm Sát', 'trung', 'Sức hút tình cảm mãnh liệt, lãng mạn đa tình');
      }
      if (coQua.co === p.chi) {
        add('Cô Thần', 'hung', 'Tính cách độc lập, đôi khi cô độc nội tâm');
      }
      if (coQua.qua === p.chi) {
        add('Quả Tú', 'hung', 'Thích không gian riêng tư, khắt khe trong tình cảm');
      }
      if ((p.key !== 'day' && dayKV.includes(p.chi)) || (p.key !== 'year' && yearKV.includes(p.chi))) {
        add('Không Vong', 'trung', 'Hư ảo hóa thực, giảm lực Cát/Hung, hợp sáng tạo tâm linh & học thuật');
      }

      // Đặc biệt tại Trụ Ngày
      if (p.key === 'day') {
        if (['Canh Thìn', 'Canh Tuất', 'Nhâm Thìn', 'Mậu Tuất'].includes(dayPair)) {
          add('Khôi Canh Quý Nhân', 'cat', 'Thông minh tuyệt đỉnh, cương nghị uy quyền, đại phú đại quý khi hành vận vượng');
        }
        if (['Giáp Dần', 'Bính Thìn', 'Mậu Thìn', 'Canh Thìn', 'Nhâm Tuất'].includes(dayPair)) {
          add('Nhật Đức', 'cat', 'Nhật chủ đắc đức, từ tâm phúc hậu, gặp dữ hóa lành');
        }
        if (['Giáp Thìn', 'Ất Tỵ', 'Bính Thân', 'Đinh Hợi', 'Mậu Tuất', 'Kỷ Sửu', 'Canh Thìn', 'Tân Tỵ', 'Nhâm Thân', 'Quý Hợi'].includes(dayPair)) {
          add('Thập Ác Đại Bại', 'hung', 'Không giữ lộc tổ tiên, phải tự tay lập nghiệp mới bền');
        }
        if (['Bính Tý', 'Đinh Sửu', 'Mậu Dần', 'Tân Mão', 'Nhâm Thìn', 'Quý Tỵ', 'Bính Ngọ', 'Đinh Mùi', 'Mậu Thân', 'Tân Dậu', 'Nhâm Tuất', 'Quý Hợi'].includes(dayPair)) {
          add('Âm Dương Sai Thác', 'hung', 'Dễ có sóng gió giao tiếp với nhà hôn phối, nên kết hôn muộn hoặc nhường nhịn');
        }
      }

      p.thanSat = list;
    });
  }

  /**
   * Phân tích Hình - Xung - Hội - Hợp - Hại - Phá giữa Thiên Can và Địa Chi (Kèm giải thích dễ hiểu cho người mới)
   */
  function analyzeInteractions(pillars) {
    const pArr = [
      { key: 'year', name: 'Năm', role: 'Ông bà/Xã hội', can: pillars.year.can, chi: pillars.year.chi },
      { key: 'month', name: 'Tháng', role: 'Cha mẹ/Sự nghiệp', can: pillars.month.can, chi: pillars.month.chi },
      { key: 'day', name: 'Ngày', role: 'Bản thân/Hôn nhân', can: pillars.day.can, chi: pillars.day.chi },
      { key: 'hour', name: 'Giờ', role: 'Con cái/Hậu vận', can: pillars.hour.can, chi: pillars.hour.chi }
    ];

    const canRelations = [];
    const chiRelations = [];

    // 1. Thiên Can Ngũ Hợp & Tương Xung
    const canHopPairs = [
      { pair: ['Giáp', 'Kỷ'], hoa: 'Thổ', name: 'Giáp Kỷ hợp hóa Thổ (Trung Chính Chi Hợp)', plain: 'Trọng chữ Tín, sống nguyên tắc, nhân hậu và dễ tạo thiện cảm tin cậy.' },
      { pair: ['Ất', 'Canh'], hoa: 'Kim', name: 'Ất Canh hợp hóa Kim (Nhân Nghĩa Chi Hợp)', plain: 'Trọng nghĩa khí, cương nhu hài hòa, quyết đoán mà vẫn khéo léo.' },
      { pair: ['Bính', 'Tân'], hoa: 'Thủy', name: 'Bính Tân hợp hóa Thủy (Uy Chế Chi Hợp)', plain: 'Có uy quyền, sắc sảo, trí tuệ linh hoạt và sức thu hút lớn.' },
      { pair: ['Đinh', 'Nhâm'], hoa: 'Mộc', name: 'Đinh Nhâm hợp hóa Mộc (Nhân Thọ Chi Hợp)', plain: 'Giàu lòng nhân ái, tình cảm dạt dào, có duyên nghệ thuật và phúc thọ.' },
      { pair: ['Mậu', 'Quý'], hoa: 'Hỏa', name: 'Mậu Quý hợp hóa Hỏa (Lễ Trí Chi Hợp)', plain: 'Thông minh, lịch thiệp, giỏi ngoại giao và kết nối các nguồn lực.' }
    ];
    const canXungPairs = [
      { pair: ['Giáp', 'Canh'], name: 'Giáp Canh tương xung (Kim khắc Mộc)', plain: 'Tính cách thẳng thắn, thích đổi mới bứt phá; cần kiềm chế sự nóng vội.' },
      { pair: ['Ất', 'Tân'], name: 'Ất Tân tương xung (Kim khắc Mộc)', plain: 'Nhạy bén, hay phản biện để tìm giải pháp mới; nên giữ sự mềm mỏng.' },
      { pair: ['Bính', 'Nhâm'], name: 'Bính Nhâm tương xung (Thủy Hỏa giao chiến)', plain: 'Năng lượng dồi dào, tư duy nhanh nhạy nhưng đôi lúc cảm xúc thay đổi nhanh.' },
      { pair: ['Đinh', 'Quý'], name: 'Đinh Quý tương xung (Thủy khắc Hỏa)', plain: 'Trực giác sắc bén, suy nghĩ sâu sắc; cần tránh lo nghĩ nội tâm quá mức.' }
    ];

    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) {
        const c1 = pArr[i].can, c2 = pArr[j].can;
        const relContext = `Liên kết giữa Trụ ${pArr[i].name} (${pArr[i].role}) và Trụ ${pArr[j].name} (${pArr[j].role})`;
        canHopPairs.forEach(hp => {
          if ((hp.pair[0] === c1 && hp.pair[1] === c2) || (hp.pair[0] === c2 && hp.pair[1] === c1)) {
            canRelations.push({
              type: 'Hợp',
              pillars: [pArr[i].name, pArr[j].name],
              isAdjacent: j - i === 1,
              title: `${pArr[i].name} - ${pArr[j].name}: ${hp.name}`,
              plainDesc: `🤝 ${relContext} gắn kết hòa hợp: ${hp.plain}`,
              element: hp.hoa
            });
          }
        });
        canXungPairs.forEach(xp => {
          if ((xp.pair[0] === c1 && xp.pair[1] === c2) || (xp.pair[0] === c2 && xp.pair[1] === c1)) {
            canRelations.push({
              type: 'Xung',
              pillars: [pArr[i].name, pArr[j].name],
              isAdjacent: j - i === 1,
              title: `${pArr[i].name} - ${pArr[j].name}: ${xp.name}`,
              plainDesc: `⚡ ${relContext} có sự va chạm thúc đẩy đổi mới: ${xp.plain}`
            });
          }
        });
      }
    }

    // 2. Địa Chi Tam Hội & Tam Hợp
    const allChis = pArr.map(x => x.chi);
    const tamHoiDefs = [
      { chis: ['Dần', 'Mão', 'Thìn'], element: 'Mộc', name: 'Tam Hội Dần Mão Thìn phương Đông Mộc cục' },
      { chis: ['Tỵ', 'Ngọ', 'Mùi'], element: 'Hỏa', name: 'Tam Hội Tỵ Ngọ Mùi phương Nam Hỏa cục' },
      { chis: ['Thân', 'Dậu', 'Tuất'], element: 'Kim', name: 'Tam Hội Thân Dậu Tuất phương Tây Kim cục' },
      { chis: ['Hợi', 'Tý', 'Sửu'], element: 'Thủy', name: 'Tam Hội Hợi Tý Sửu phương Bắc Thủy cục' }
    ];
    tamHoiDefs.forEach(th => {
      if (th.chis.every(c => allChis.includes(c))) {
        chiRelations.push({
          type: 'Tam Hội',
          title: th.name,
          plainDesc: `🌟 Hội tụ sức mạnh tập thể cực lớn của hành ${th.element} ngay trong lá số, giỏi quy tụ đồng đội và làm việc lớn.`,
          element: th.element,
          severity: 'high'
        });
      }
    });

    const tamHopDefs = [
      { chis: ['Thân', 'Tý', 'Thìn'], center: 'Tý', element: 'Thủy', name: 'Tam Hợp Thân Tý Thìn Thủy cục' },
      { chis: ['Hợi', 'Mão', 'Mùi'], center: 'Mão', element: 'Mộc', name: 'Tam Hợp Hợi Mão Mùi Mộc cục' },
      { chis: ['Dần', 'Ngọ', 'Tuất'], center: 'Ngọ', element: 'Hỏa', name: 'Tam Hợp Dần Ngọ Tuất Hỏa cục' },
      { chis: ['Tỵ', 'Dậu', 'Sửu'], center: 'Dậu', element: 'Kim', name: 'Tam Hợp Tỵ Dậu Sửu Kim cục' }
    ];
    tamHopDefs.forEach(th => {
      const present = th.chis.filter(c => allChis.includes(c));
      if (present.length === 3) {
        chiRelations.push({
          type: 'Tam Hợp',
          title: th.name,
          plainDesc: `🤝 Liên minh Tam Hợp vững chắc hướng về hành ${th.element}, rất có lợi cho việc hợp tác lâu dài và thu hút quý nhân.`,
          element: th.element,
          severity: 'high'
        });
      } else if (present.length === 2 && present.includes(th.center)) {
        chiRelations.push({
          type: 'Bán Tam Hợp',
          title: `Bán Tam Hợp ${present.join(' - ')} hướng ${th.element} cục`,
          plainDesc: `✨ Hai chi ${present.join(' - ')} kết nối hài hòa hỗ trợ hành ${th.element}, giúp các mối quan hệ và công việc dễ tìm được tiếng nói chung.`,
          element: th.element,
          severity: 'medium'
        });
      }
    });

    // 3. Lục Hợp, Lục Xung, Lục Hại, Tương Hình, Lục Phá theo từng cặp trụ
    const lucHopDefs = [
      { pair: ['Tý', 'Sửu'], element: 'Thổ', name: 'Tý Sửu lục hợp hóa Thổ' },
      { pair: ['Dần', 'Hợi'], element: 'Mộc', name: 'Dần Hợi lục hợp hóa Mộc' },
      { pair: ['Mão', 'Tuất'], element: 'Hỏa', name: 'Mão Tuất lục hợp hóa Hỏa' },
      { pair: ['Thìn', 'Dậu'], element: 'Kim', name: 'Thìn Dậu lục hợp hóa Kim' },
      { pair: ['Tỵ', 'Thân'], element: 'Thủy', name: 'Tỵ Thân lục hợp hóa Thủy (kiêm Hình)' },
      { pair: ['Ngọ', 'Mùi'], element: 'Hỏa', name: 'Ngọ Mùi lục hợp Nhật Nguyệt' }
    ];
    const lucXungDefs = [
      { pair: ['Tý', 'Ngọ'], name: 'Tý Ngọ tương xung (Thủy Hỏa xung kích)' },
      { pair: ['Sửu', 'Mùi'], name: 'Sửu Mùi tương xung (Mở khóa Mộ khố)' },
      { pair: ['Dần', 'Thân'], name: 'Dần Thân tương xung (Dịch Mã năng động)' },
      { pair: ['Mão', 'Dậu'], name: 'Mão Dậu tương xung (Đổi mới quyết liệt)' },
      { pair: ['Thìn', 'Tuất'], name: 'Thìn Tuất tương xung (Mở khóa Kho Tài/Quan)' },
      { pair: ['Tỵ', 'Hợi'], name: 'Tỵ Hợi tương xung (Dịch Mã đi xa)' }
    ];
    const lucHaiDefs = [
      { pair: ['Tý', 'Mùi'], name: 'Tý Mùi tương hại' },
      { pair: ['Sửu', 'Ngọ'], name: 'Sửu Ngọ tương hại' },
      { pair: ['Dần', 'Tỵ'], name: 'Dần Tỵ tương hại (kiêm Hình)' },
      { pair: ['Mão', 'Thìn'], name: 'Mão Thìn tương hại' },
      { pair: ['Thân', 'Hợi'], name: 'Thân Hợi tương hại' },
      { pair: ['Dậu', 'Tuất'], name: 'Dậu Tuất tương hại' }
    ];
    const tuongHinhDefs = [
      { pair: ['Tý', 'Mão'], name: 'Tý Mão tương hình (Cần giữ lễ nghĩa mềm mỏng)' },
      { pair: ['Dần', 'Tỵ'], name: 'Dần Tỵ tương hình (Cần rạch ròi ơn nghĩa)' },
      { pair: ['Tỵ', 'Thân'], name: 'Tỵ Thân tương hình (Vừa hợp vừa rèn giũa)' },
      { pair: ['Sửu', 'Tuất'], name: 'Sửu Tuất tương hình (Mở kho tàng qua thử thách)' },
      { pair: ['Tuất', 'Mùi'], name: 'Tuất Mùi tương hình (Mở kho tàng qua thử thách)' }
    ];
    const tuHinhChis = ['Thìn', 'Ngọ', 'Dậu', 'Hợi'];

    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) {
        const b1 = pArr[i].chi, b2 = pArr[j].chi;
        const pLabel = `${pArr[i].name} - ${pArr[j].name}`;
        const rolePair = `${pArr[i].role} & ${pArr[j].role}`;
        const matchPair = (arr) => arr.find(d => (d.pair[0] === b1 && d.pair[1] === b2) || (d.pair[0] === b2 && d.pair[1] === b1));

        const lh = matchPair(lucHopDefs);
        if (lh) chiRelations.push({
          type: 'Lục Hợp',
          pillars: [pArr[i].name, pArr[j].name],
          title: `${pLabel}: ${lh.name}`,
          plainDesc: `💞 Gắn kết êm ấm giữa ${rolePair}: dễ hòa hợp, hỗ trợ nhau và giữ mối quan hệ bền chặt.`,
          element: lh.element
        });

        const lx = matchPair(lucXungDefs);
        if (lx) chiRelations.push({
          type: 'Lục Xung',
          pillars: [pArr[i].name, pArr[j].name],
          title: `${pLabel}: ${lx.name}`,
          plainDesc: `🔄 Sự dịch chuyển & đổi mới giữa ${rolePair}: hợp đi xa lập nghiệp, làm công việc năng động hoặc thay đổi môi trường để bứt phá.`,
          severity: 'high'
        });

        const lhai = matchPair(lucHaiDefs);
        if (lhai) chiRelations.push({
          type: 'Tương Hại',
          pillars: [pArr[i].name, pArr[j].name],
          title: `${pLabel}: ${lhai.name}`,
          plainDesc: `💬 Giữa ${rolePair} đôi khi có sự nhạy cảm hoặc lệch pha nhỏ trong suy nghĩ; chỉ cần chia sẻ thẳng thắn, tránh hiểu lầm ngầm là êm đẹp.`
        });

        const th = matchPair(tuongHinhDefs);
        if (th) chiRelations.push({
          type: 'Tương Hình',
          pillars: [pArr[i].name, pArr[j].name],
          title: `${pLabel}: ${th.name}`,
          plainDesc: `⚖️ Giữa ${rolePair} có tính kỷ luật và đòi hỏi tiêu chuẩn cao; nên nhường nhịn và làm rõ giấy tờ nguyên tắc.`
        });

        if (b1 === b2 && tuHinhChis.includes(b1)) {
          chiRelations.push({
            type: 'Tự Hình',
            pillars: [pArr[i].name, pArr[j].name],
            title: `${pLabel}: ${b1} - ${b2} Tự Hình`,
            plainDesc: `🧘 Hai chữ ${b1} gặp nhau nhắc nhở bạn tránh tự tạo áp lực hay cầu toàn quá mức trong ${rolePair}; giữ tâm thoải mái sẽ thông suốt.`
          });
        }
      }
    }

    return { canRelations, chiRelations };
  }

  /**
   * Định lượng Ngũ Hành & Vượng Suy của Nhật Chủ (Đắc Lệnh, Đắc Địa, Đắc Thế, Đắc Khí)
   */
  function analyzeStrengthAndElements(pillars) {
    const scores = { 'Mộc': 0, 'Hỏa': 0, 'Thổ': 0, 'Kim': 0, 'Thủy': 0 };
    const counts = { 'Mộc': 0, 'Hỏa': 0, 'Thổ': 0, 'Kim': 0, 'Thủy': 0 };

    // Trọng số chuẩn trong Mệnh Lý Học Định Lượng:
    // Thiên Can Năm: 8, Tháng: 12, Ngày (Nhật Chủ): 10, Giờ: 10 (Tổng Can = 40)
    // Địa Chi Năm: 10, Nguyệt Lệnh (Tháng): 40, Chi Ngày: 18, Chi Giờ: 12 (Tổng Chi = 80)
    const canWeights = { year: 8, month: 12, day: 10, hour: 10 };
    const chiWeights = { year: 10, month: 40, day: 18, hour: 12 };

    // Hệ số Vượng - Tướng - Hưu - Tù - Tử theo Nguyệt Lệnh
    const monthElem = pillars.month.chiElement;
    const monthElemIdx = ELEMENTS.indexOf(monthElem);
    const seasonalMultiplier = {};
    ELEMENTS.forEach((el, idx) => {
      const rel = (idx - monthElemIdx + 5) % 5;
      if (rel === 0) seasonalMultiplier[el] = 1.35;      // Vượng (Cùng hành với Nguyệt Lệnh)
      else if (rel === 1) seasonalMultiplier[el] = 1.18; // Tướng (Được Nguyệt Lệnh sinh)
      else if (rel === 4) seasonalMultiplier[el] = 0.92; // Hưu (Sinh cho Nguyệt Lệnh)
      else if (rel === 3) seasonalMultiplier[el] = 0.80; // Tù (Khắc Nguyệt Lệnh)
      else seasonalMultiplier[el] = 0.70;                // Tử (Bị Nguyệt Lệnh khắc)
    });

    ['year', 'month', 'day', 'hour'].forEach(k => {
      const p = pillars[k];
      counts[p.canElement] += 1;
      counts[p.chiElement] += 1;

      scores[p.canElement] += canWeights[k] * seasonalMultiplier[p.canElement];
      p.tangCan.forEach(tc => {
        scores[tc.element] += chiWeights[k] * (tc.weight / 100) * seasonalMultiplier[tc.element];
      });
    });

    const totalScore = Object.values(scores).reduce((a, b) => a + b, 0);
    const percentages = {};
    ELEMENTS.forEach(el => {
      percentages[el] = Math.round((scores[el] / totalScore) * 1000) / 10;
    });

    // Tính phe Đồng Đảng (Ấn + Tỷ Kiếp) vs Dị Đảng (Thực Thương + Tài + Quan Sát)
    const dmElem = pillars.day.canElement;
    const dmIdx = ELEMENTS.indexOf(dmElem);
    const anElem = ELEMENTS[(dmIdx + 4) % 5];     // Sinh ta (Ấn)
    const thucElem = ELEMENTS[(dmIdx + 1) % 5];   // Ta sinh (Thực Thương)
    const taiElem = ELEMENTS[(dmIdx + 2) % 5];    // Ta khắc (Tài)
    const quanElem = ELEMENTS[(dmIdx + 3) % 5];   // Khắc ta (Quan Sát)

    const selfPartyPct = Math.round((percentages[dmElem] + percentages[anElem]) * 10) / 10;
    const otherPartyPct = Math.round((100 - selfPartyPct) * 10) / 10;

    // Kiểm tra Đắc Lệnh, Đắc Địa, Đắc Thế
    const monthRel = (dmIdx - monthElemIdx + 5) % 5;
    const dacLenh = monthRel === 0 || monthRel === 1; // Vượng hoặc Tướng tại Nguyệt Lệnh

    // Đắc Địa: Nhật chủ có căn (Lộc, Nhận, Mộ khố, Dư khí) tại 4 Địa Chi
    let rootCount = 0;
    ['year', 'month', 'day', 'hour'].forEach(k => {
      const hasRoot = pillars[k].tangCan.some(tc => tc.element === dmElem || tc.element === anElem);
      if (hasRoot) rootCount++;
    });
    const dacDia = rootCount >= 2;

    // Đắc Thế: Thiên Can Năm, Tháng, Giờ có Ấn hoặc Tỷ Kiếp trợ giúp
    let stemHelpCount = 0;
    ['year', 'month', 'hour'].forEach(k => {
      if (pillars[k].canElement === dmElem || pillars[k].canElement === anElem) stemHelpCount++;
    });
    const dacThe = stemHelpCount >= 2;

    // Phân loại trạng thái Vượng Suy
    let state = 'Trung Hòa';
    let stateCode = 'balanced';
    if (selfPartyPct >= 78 && rootCount >= 3) {
      state = 'Cực Vượng (Khả Tòng Vượng / Chuyên Vượng)';
      stateCode = 'follow_strong';
    } else if (selfPartyPct >= 52) {
      state = 'Thân Vượng';
      stateCode = 'strong';
    } else if (selfPartyPct >= 45) {
      state = 'Trung Hòa Thiên Vượng / Quân Bình';
      stateCode = 'balanced';
    } else if (selfPartyPct <= 18 && rootCount === 0) {
      state = 'Cực Nhược (Khả Tòng Nhược / Tòng Cách)';
      stateCode = 'follow_weak';
    } else {
      state = 'Thân Nhược';
      stateCode = 'weak';
    }

    return {
      dmElem,
      anElem,
      thucElem,
      taiElem,
      quanElem,
      scores,
      percentages,
      counts,
      selfPartyPct,
      otherPartyPct,
      dacLenh,
      dacDia,
      dacThe,
      rootCount,
      stemHelpCount,
      state,
      stateCode,
      ELEMENT_COLORS
    };
  }

  /**
   * Tổng hợp 6 Trường Phái Bát Tự
   */
  function analyzeSixSchools(pillars, strength, interactions, solarTermInfo, gender) {
    const { dmElem, anElem, thucElem, taiElem, quanElem, stateCode, selfPartyPct } = strength;

    // =========================================================================
    // TRƯỜNG PHÁI 1: VƯỢNG SUY PHÙ ỨC & BỆNH DƯỢC PHÁP (TRÍCH THIÊN TỦY)
    // Quy chuẩn Tử Bình: Định rõ 5 Hành ứng với 5 Thần (Mỗi Thần Đúng 1 Hành Duy Nhất):
    //   1. Dụng Thần (1 hành duy nhất): Vị thuốc chính cứu ứng và cân bằng nguyên cục
    //   2. Hỷ Thần (1 hành duy nhất): Hành tương sinh / tiếp sức trực tiếp cho Dụng Thần
    //   3. Nhàn Thần (1 hành duy nhất): Hành trung tính, tùy vận biến chuyển
    //   4. Kỵ Thần (1 hành duy nhất): Hành khắc phá Dụng Thần hoặc gây bệnh chính cho mệnh
    //   5. Cừu Thần (1 hành duy nhất): Hành sinh trợ Kỵ Thần và khắc chế Hỷ Thần
    // =========================================================================
    let dungSingle = '', hySingle = '', nhanSingle = '', kySingle = '', cuuSingle = '';
    let phuUcReason = '';
    let dungReason = '', hyReason = '', kyReason = '';

    const roleByElem = {
      [dmElem]: 'Tỷ Kiếp (Đồng đội • Tự lực)',
      [anElem]: 'Ấn Tinh (Học vấn • Quý nhân • Mẹ)',
      [thucElem]: 'Thực Thương (Trí tuệ • Tài năng • Sáng tạo)',
      [taiElem]: 'Tài Tinh (Tiền bạc • Tài sản • Thực tế)',
      [quanElem]: 'Quan Sát (Sự nghiệp • Chức vụ • Kỷ luật)'
    };

    if (stateCode === 'strong' || stateCode === 'balanced') {
      // Thân Vượng: Khắc (Quan Sát), Tiết (Thực Thương), Hao (Tài)
      const anPct = strength.percentages[anElem];
      const tyPct = strength.percentages[dmElem];
      if (anPct > tyPct) {
        // Ấn tinh quá vượng -> Dùng Tài phá Ấn làm Dụng Thần (1 hành), Thực Thương sinh Tài làm Hỷ Thần (1 hành)
        dungSingle = taiElem;
        hySingle = thucElem;
        nhanSingle = quanElem;
        kySingle = anElem;
        cuuSingle = dmElem;
        dungReason = `Lá số được sao Ấn (${anElem}) tiếp sức quá nhiều dễ khiến bạn suy nghĩ nhiều mà ít hành động thực tế; vì vậy cần lấy đúng 1 hành **${taiElem} (Tài Tinh — Tiền tài & Thực tiễn)** làm Dụng Thần để điều tiết bớt sự ôm đồm và biến tri thức thành của cải.`;
        hyReason = `Lấy đúng 1 hành **${thucElem} (Thực Thương — Trí tuệ & Sáng tạo)** làm Hỷ Thần vì ${thucElem} tiếp sức trực tiếp cho Dụng Thần ${taiElem} (dùng tài năng tạo ra tiền bạc).`;
        kyReason = `Cần tiết chế hành **${anElem} (Ấn Tinh)** để tránh trì trệ, bảo thủ và hạn chế hành **${dmElem} (Cừu Thần - Tỷ Kiếp)** để tránh hao tiền vì bạn bè.`;
        phuUcReason = `Bản mệnh Nhật chủ **${pillars.day.can} (${dmElem})** có nội lực dồi dào — Thân Vượng (${selfPartyPct}%), do sao Ấn (${anElem}) sinh trợ quá nhiều. Bí quyết cân bằng lá số là lấy hành động thực tế và mục tiêu tài chính để giải phóng năng lượng: định chuẩn **Dụng Thần số 1 là hành ${taiElem}** và **Hỷ Thần tương trợ là hành ${thucElem}**.`;
      } else {
        const quanPct = strength.percentages[quanElem];
        if (quanPct >= 8) {
          // Tỷ Kiếp vượng, có Quan Sát -> Lấy Quan Sát làm Dụng Thần (1 hành), Tài sinh Quan làm Hỷ Thần (1 hành)
          dungSingle = quanElem;
          hySingle = taiElem;
          nhanSingle = thucElem;
          kySingle = dmElem;
          cuuSingle = anElem;
          dungReason = `Nội lực bản thân bạn rất mạnh và cá tính độc lập cao (${dmElem}), nên cần lấy đúng 1 hành **${quanElem} (Quan Sát — Kỷ luật & Chức vụ)** làm Dụng Thần để rèn giũa bản thân vào khuôn khổ quản lý và làm nên nghiệp lớn.`;
          hyReason = `Lấy đúng 1 hành **${taiElem} (Tài Tinh — Tiền bạc)** làm Hỷ Thần vì ${taiElem} tiếp sức trực tiếp cho Dụng Thần ${quanElem} (có tài chính vững sẽ nâng tầm địa vị).`;
          kyReason = `Cần tiết chế hành **${dmElem} (Tỷ Kiếp)** để tránh nóng vội, cố chấp hoặc bị cạnh tranh tiền bạc, và hạn chế hành **${anElem} (Cừu Thần)**.`;
          phuUcReason = `Bản mệnh Nhật chủ **${pillars.day.can} (${dmElem})** có nội lực mạnh mẽ — Thân Vượng (${selfPartyPct}%), giống như cây lớn nhiều cành lá. Cần có kỷ luật và trách nhiệm để tỉa gọn thành trụ cột: định chuẩn **Dụng Thần số 1 là hành ${quanElem} (Quan Sát)** và **Hỷ Thần tương trợ là hành ${taiElem} (Tài Tinh)**.`;
        } else {
          // Tỷ Kiếp vượng, Quan Sát yếu -> Lấy Thực Thương làm Dụng Thần (1 hành), Tài tinh làm Hỷ Thần (1 hành)
          dungSingle = thucElem;
          hySingle = taiElem;
          nhanSingle = quanElem;
          kySingle = anElem;
          cuuSingle = dmElem;
          dungReason = `Bản mệnh đang dư dả năng lượng, tốt nhất là lấy đúng 1 hành **${thucElem} (Thực Thương — Tài năng, Ăn nói & Sáng tạo)** làm Dụng Thần để "xả" bớt năng lượng dư thừa thành ý tưởng thông minh và sản phẩm giá trị.`;
          hyReason = `Lấy đúng 1 hành **${taiElem} (Tài Tinh — Tiền tài)** làm Hỷ Thần để đón nhận luồng sáng tạo từ Thực Thương và kết tinh thành tiền bạc thực tế.`;
          kyReason = `Cần tiết chế hành **${anElem} (Ấn Tinh)** vì dễ kìm hãm sự sáng tạo của Dụng Thần ${thucElem}, đồng thời hạn chế hành **${dmElem} (Cừu Thần - Tỷ Kiếp)**.`;
          phuUcReason = `Bản mệnh Nhật chủ **${pillars.day.can} (${dmElem})** có nội lực sung mãn — Thân Vượng (${selfPartyPct}%). Giống như dòng sông đầy nước cần kênh dẫn ra cánh đồng, lá số của bạn tốt nhất là dùng tài năng sáng tạo để sinh lời: định chuẩn **Dụng Thần số 1 là hành ${thucElem} (Thực Thương)** và **Hỷ Thần tương trợ là hành ${taiElem} (Tài Tinh)**.`;
        }
      }
    } else if (stateCode === 'weak') {
      // Thân Nhược: Xem Quan Sát vượng hay Tài/Thực Thương vượng
      const quanPct = strength.percentages[quanElem];
      const taiPct = strength.percentages[taiElem];
      if (quanPct >= taiPct) {
        // Quan Sát vượng khắc thân -> Lấy Ấn làm Dụng Thần (1 hành), Tỷ Kiếp làm Hỷ Thần (1 hành)
        dungSingle = anElem;
        hySingle = dmElem;
        nhanSingle = thucElem;
        kySingle = taiElem;
        cuuSingle = quanElem;
        dungReason = `Bản mệnh đang chịu nhiều áp lực công việc và trách nhiệm (${quanElem}), vì vậy cần lấy đúng 1 hành **${anElem} (Ấn Tinh — Học vấn, Bằng cấp & Quý nhân)** làm Dụng Thần để chuyển hóa mọi áp lực thành uy tín và nuôi dưỡng bản thân.`;
        hyReason = `Lấy đúng 1 hành **${dmElem} (Tỷ Kiếp — Đồng đội & Bạn bè)** làm Hỷ Thần để trực tiếp tiếp thêm sức mạnh, sự tự tin và người đồng hành cho bạn.`;
        kyReason = `Cần thận trọng với hành **${taiElem} (Tài Tinh)** và **${quanElem} (Quan Sát)** — tránh vì ham kiếm tiền nóng vội hoặc ôm quá nhiều việc vượt sức mà làm bản thân mệt mỏi.`;
        phuUcReason = `Bản mệnh Nhật chủ **${pillars.day.can} (${dmElem})** thuộc nhóm Thân Nhược (${selfPartyPct}%) — thiên về sự tinh tế, nhạy bén nhưng đang gánh nhiều áp lực từ hành ${quanElem}. Phương thuốc quý nhất cho bạn là bồi đắp tri thức và tìm quý nhân che chở: định chuẩn **Dụng Thần số 1 là hành ${anElem} (Ấn Tinh)** và **Hỷ Thần tương trợ là hành ${dmElem} (Tỷ Kiếp)**.`;
      } else {
        // Tài đa thân nhược -> Lấy Tỷ Kiếp làm Dụng Thần (1 hành), Ấn tinh sinh Tỷ Kiếp làm Hỷ Thần (1 hành)
        dungSingle = dmElem;
        hySingle = anElem;
        nhanSingle = quanElem;
        kySingle = taiElem;
        cuuSingle = thucElem;
        dungReason = `Xung quanh bạn có rất nhiều cơ hội kiếm tiền và ý tưởng (${taiElem}/${thucElem}), nhưng nội lực cá nhân cần thêm người phụ sức ("Nhiều việc lớn cần có đồng đội"). Vì vậy lấy đúng 1 hành **${dmElem} (Tỷ Kiếp — Đồng đội, Cộng sự & Tự lực)** làm Dụng Thần để đủ sức nắm giữ tiền lớn.`;
        hyReason = `Lấy đúng 1 hành **${anElem} (Ấn Tinh — Tri thức & Quý nhân)** làm Hỷ Thần vì ${anElem} bồi bổ trực tiếp sức khỏe tinh thần và chuyên môn cho bạn.`;
        kyReason = `Tránh ôm đồm đầu tư dàn trải thuộc hành **${taiElem} (Kỵ Thần)** hoặc vắt kiệt sức lực vào hành **${thucElem} (Cừu Thần)** khi chưa có đội nhóm hỗ trợ.`;
        phuUcReason = `Bản mệnh Nhật chủ **${pillars.day.can} (${dmElem})** thuộc nhóm Thân Nhược (${selfPartyPct}%), trong lá số có nhiều sao Tiền Tài và Sáng Tạo làm tiêu hao năng lượng cá nhân. Bí quyết làm giàu của bạn là "Muốn đi xa hãy đi cùng đồng đội & dùng bằng cấp chuyên môn": định chuẩn **Dụng Thần số 1 là hành ${dmElem} (Tỷ Kiếp)** và **Hỷ Thần tương trợ là hành ${anElem} (Ấn Tinh)**.`;
      }
    } else if (stateCode === 'follow_strong') {
      dungSingle = dmElem;
      hySingle = anElem;
      nhanSingle = thucElem;
      kySingle = quanElem;
      cuuSingle = taiElem;
      dungReason = `Lá số thuộc cách đặc biệt Chuyên Vượng (năng lượng hội tụ cực mạnh về một phía), nên thuận theo dòng chảy mạnh nhất là hành **${dmElem}** làm Dụng Thần.`;
      hyReason = `Lấy đúng 1 hành **${anElem} (Ấn Tinh)** làm Hỷ Thần để tiếp thêm nguồn lực cho hành chủ đạo ${dmElem}.`;
      kyReason = `Tránh đi ngược lại khí thế tự nhiên của lá số (hạn chế hành **${quanElem}** và **${taiElem}**).`;
      phuUcReason = `Nhật chủ **${pillars.day.can} (${dmElem})** cực vượng (${selfPartyPct}%), năng lượng hội tụ chuyên nhất một phương. Thuận theo thế mạnh tự nhiên, định chuẩn **Dụng Thần số 1 là hành ${dmElem}** và **Hỷ Thần tương trợ là hành ${anElem}**.`;
    } else {
      // Tòng Nhược
      dungSingle = taiElem;
      hySingle = thucElem;
      nhanSingle = quanElem;
      kySingle = dmElem;
      cuuSingle = anElem;
      dungReason = `Lá số thuộc cách đặc biệt Tòng Nhược (mềm dẻo thuận theo thời thế bên ngoài), lấy đúng 1 hành mạnh nhất là **${taiElem} (Tài Tinh)** làm Dụng Thần.`;
      hyReason = `Lấy đúng 1 hành **${thucElem} (Thực Thương)** làm Hỷ Thần để tương sinh trực tiếp cho Dụng Thần ${taiElem}.`;
      kyReason = `Hạn chế hành **${dmElem} (Tỷ Kiếp)** và **${anElem} (Ấn Tinh)** để giữ trọn sự linh hoạt mềm dẻo.`;
      phuUcReason = `Nhật chủ **${pillars.day.can} (${dmElem})** cực nhược (${selfPartyPct}%), đắc thế "Thuận theo thời thế lớn" (Tòng Nhược). Định chuẩn **Dụng Thần số 1 là hành ${taiElem}** và **Hỷ Thần tương trợ là hành ${thucElem}**.`;
    }

    // Mỗi mảng chỉ chứa ĐÚNG 1 HÀNH DUY NHẤT theo đúng nguyên tắc mệnh lý
    const dungThan = [dungSingle];
    const hyThan = [hySingle];
    const nhanThan = [nhanSingle];
    const kyThan = [kySingle];
    const cuuThan = [cuuSingle];

    const fiveGodsList = [
      { key: 'dung', label: '🎯 Dụng Thần (1 Hành Duy Nhất)', element: dungSingle, role: roleByElem[dungSingle], pct: strength.percentages[dungSingle], desc: dungReason, badge: 'Đại Cát • Vị Thuốc Bổ Số 1' },
      { key: 'hy',   label: '✨ Hỷ Thần (1 Hành Duy Nhất)',   element: hySingle,   role: roleByElem[hySingle],   pct: strength.percentages[hySingle],   desc: hyReason,   badge: 'Thượng Cát • Trợ Lực Dụng Thần' },
      { key: 'nhan', label: '⚖️ Nhàn Thần (1 Hành Trung Hòa)', element: nhanSingle, role: roleByElem[nhanSingle], pct: strength.percentages[nhanSingle], desc: `Hành **${nhanSingle}** đóng vai trò trung tính, ôn hòa; khi đi cùng Dụng/Hỷ Thần sẽ hỗ trợ tốt cho bạn.`, badge: 'Bình Hòa • Trung Tính' },
      { key: 'ky',   label: '⚠️ Kỵ Thần (1 Hành Cần Tránh)',  element: kySingle,   role: roleByElem[kySingle],   pct: strength.percentages[kySingle],   desc: kyReason,   badge: 'Cần Tiết Chế • Tránh Lạm Dụng' },
      { key: 'cuu',  label: '🚫 Cừu Thần (1 Hành Sinh Kỵ)',   element: cuuSingle,  role: roleByElem[cuuSingle],  pct: strength.percentages[cuuSingle],  desc: `Hành **${cuuSingle}** làm giảm sức mạnh của Hỷ Thần (${hySingle}) và tiếp sức cho Kỵ Thần (${kySingle}), nên hạn chế sử dụng.`, badge: 'Thứ Hung • Nên Hạn Chế' }
    ];

    const phuUc = {
      schoolName: 'Trường Phái Vượng Suy / Phù Ức & Bệnh Dược (Trích Thiên Tủy)',
      classicTexts: 'Trích Thiên Tủy (Nhiệm Thiết Tiều chú), Tử Bình Chân Thuyên, Mệnh Lý Thực Luận',
      state: strength.state,
      selfPartyPct,
      dungThan,
      hyThan,
      nhanThan,
      kyThan,
      cuuThan,
      dungSingle,
      hySingle,
      nhanSingle,
      kySingle,
      cuuSingle,
      dungReason,
      hyReason,
      kyReason,
      fiveGodsList,
      summary: phuUcReason
    };

    // =========================================================================
    // TRƯỜNG PHÁI 2: CÁCH CỤC PHÁP CỔ ĐIỂN (TỬ BÌNH CHÂN THUYÊN / UYÊN HẢI TỬ BÌNH)
    // =========================================================================
    const allStems = [pillars.year.can, pillars.month.can, pillars.hour.can];
    const monthTang = pillars.month.tangCan;
    const mainHidden = monthTang[0];

    let cachCucName = '';
    let cachCucStar = mainHidden.thapThan.name;
    let isTranspired = false;

    // Nếu Chính khí Nguyệt Lệnh là Bản Khí (Tỷ Kiên / Kiếp Tài) -> Kiến Lộc Cách hoặc Dương Nhận / Nguyệt Kiếp Cách
    if (mainHidden.thapThan.group === 'Tỷ Kiếp') {
      if (pillars.month.truongSinhDay === 'Lâm Quan') {
        cachCucName = 'Kiến Lộc Cách';
      } else if (pillars.month.truongSinhDay === 'Đế Vượng') {
        cachCucName = pillars.day.canPolarity === 'Dương' ? 'Dương Nhận Cách' : 'Nguyệt Kiếp Cách';
      } else {
        // Thìn Tuất Sửu Mùi đồng hành Nhật Chủ, xét xem Trung/Dư khí có thấu can không
        const transpiredSub = monthTang.slice(1).find(tc => allStems.includes(tc.can));
        if (transpiredSub) {
          cachCucName = `${transpiredSub.thapThan.name} Cách (Thấu từ Mộ Khố Nguyệt Lệnh)`;
          cachCucStar = transpiredSub.thapThan.name;
          isTranspired = true;
        } else {
          cachCucName = 'Tạp Khí Tỷ Kiếp / Kiến Lộc Cách';
        }
      }
    } else {
      // Xét xem Chính Khí, Trung Khí, Dư Khí của Nguyệt Lệnh có thấu lên Thiên Can không
      if (allStems.includes(mainHidden.can)) {
        cachCucName = `${mainHidden.thapThan.name} Cách (Chính Khí Thấu Xuất)`;
        cachCucStar = mainHidden.thapThan.name;
        isTranspired = true;
      } else {
        const subTranspired = monthTang.slice(1).find(tc => allStems.includes(tc.can));
        if (subTranspired) {
          cachCucName = `${subTranspired.thapThan.name} Cách (Trung/Dư Khí Thấu Xuất)`;
          cachCucStar = subTranspired.thapThan.name;
          isTranspired = true;
        } else {
          cachCucName = `${mainHidden.thapThan.name} Cách (Bản Khí Đương Lệnh)`;
          cachCucStar = mainHidden.thapThan.name;
        }
      }
    }

    // Xác định Tướng Thần (Xiang Shen) bảo vệ Cách Cục theo Tử Bình Chân Thuyên (Diễn giải dễ hiểu)
    const cachCucGuides = {
      'Chính Quan': {
        tuongThan: 'Tài Tinh (hỗ trợ nguồn lực) & Ấn Tinh (bằng cấp, uy tín bảo vệ chức vụ)',
        kyThan: 'Thương Quan (sự nóng nảy, chống đối quy tắc)',
        thanhCach: 'Bạn thuộc mẫu người quản lý chuẩn mực, trọng danh dự và chữ Tín. Khi kết hợp tốt giữa năng lực tài chính (Tài) và bằng cấp/uy tín (Ấn), con đường thăng tiến công danh sẽ rất rộng mở.'
      },
      'Thất Sát': {
        tuongThan: 'Thực Thần (dùng tài năng giải quyết việc khó) hoặc Ấn Tinh (biến áp lực thành quyền uy)',
        kyThan: 'Ôm đồm áp lực tài chính quá sức khi chưa có kế hoạch',
        thanhCach: 'Bạn có tố chất thủ lĩnh thực chiến, dám đương đầu với thử thách lớn. Khi dùng chuyên môn giỏi (Thực Thần) hoặc học vị/uy tín (Ấn Tinh) để kiểm soát áp lực, bạn sẽ nắm giữ quyền hành cao.'
      },
      'Chính Ấn': {
        tuongThan: 'Quan Tinh / Thất Sát (trách nhiệm công việc giúp nâng tầm học vị)',
        kyThan: 'Chạy theo cái lợi ngắn hạn mà bỏ bê việc học hỏi nâng cấp bản thân',
        thanhCach: 'Ấn tinh đại diện cho tri thức, bằng cấp, đức độ và sự che chở của quý nhân. Bạn rất hợp phát triển trong môi trường học thuật, giáo dục, cố vấn hoặc quản lý cấp cao.'
      },
      'Thiên Ấn': {
        tuongThan: 'Thiên Tài (nhạy bén thương mại thực tế) hoặc Thất Sát (bản lĩnh quyết đoán)',
        kyThan: 'Suy nghĩ khép kín một mình mà thiếu kết nối thực tế',
        thanhCach: 'Bạn có trực giác cực kỳ sắc bén và tư duy độc đáo khác biệt, rất giỏi trong các ngành công nghệ, nghiên cứu chuyên sâu, chiến lược, y dược hoặc nghệ thuật.'
      },
      'Thực Thần': {
        tuongThan: 'Tài Tinh (biến chất xám thành tiền bạc) hoặc Thất Sát (dùng chuyên môn trị việc khó)',
        kyThan: 'Thiên Ấn quá mạnh làm giảm sự năng động sáng tạo',
        thanhCach: 'Thực Thần là sao của phúc lộc, sự điềm đạm và chuyên môn giỏi. Bạn làm giàu bền vững nhất khi lấy tay nghề, dịch vụ hoặc sáng kiến (Thực Thần) để tạo ra dòng tiền (Tài Tinh).'
      },
      'Thương Quan': {
        tuongThan: 'Ấn Tinh (kiềm chế cái tôi bằng tri thức) hoặc Tài Tinh (biến sáng tạo thành doanh thu)',
        kyThan: 'Tranh cãi trực diện với cấp trên hoặc quy định cứng nhắc',
        thanhCach: 'Bạn cực kỳ thông minh, hoạt ngôn và giàu sức sáng tạo đổi mới. Nếu biết kết hợp sự chín chắn của tri thức (Ấn) hoặc tập trung vào mục tiêu kinh doanh (Tài), bạn sẽ tỏa sáng rực rỡ.'
      },
      'Chính Tài': {
        tuongThan: 'Thực Thương (tạo thêm nguồn thu) & Quan Tinh / Tỷ Kiếp (bảo vệ tài sản)',
        kyThan: 'Cho vay mạo hiểm hoặc hùn hạp không rõ ràng sổ sách',
        thanhCach: 'Bạn là người thực tế, chăm chỉ và giỏi quản lý tài chính. Khi bồi đắp thêm chuyên môn sáng tạo và sức khỏe nội lực, khối tài sản tích lũy của bạn sẽ vô cùng vững chắc.'
      },
      'Thiên Tài': {
        tuongThan: 'Thực Thương (ý tưởng kinh doanh) & Quan Tinh (kỷ luật quản lý vốn)',
        kyThan: 'Đầu cơ cảm tính hoặc bị người khác chia sẻ mất cơ hội',
        thanhCach: 'Bạn nhạy bén với cơ hội lớn, thương mại và đầu tư. Khi có quy trình kiểm soát rủi ro chặt chẽ (Quan Tinh) và sản phẩm tốt (Thực Thương), bạn rất dễ bứt phá về tài sản.'
      }
    };

    const guide = cachCucGuides[cachCucStar] || {
      tuongThan: 'Quan Sát (kỷ luật), Tài Tinh (mục tiêu tài chính), Thực Thương (kỹ năng chuyên môn)',
      kyThan: 'Cố chấp làm theo ý mình mà thiếu kế hoạch tiết chế',
      thanhCach: 'Bạn sinh vào tháng vượng khí của bản thân nên rất tự lập, kiên cường. Chỉ cần rèn luyện kỹ năng chuyên môn (Thực Thương) và kỷ luật quản lý (Quan Sát) là chuyển hóa nội lực thành giàu sang.'
    };

    const cachCuc = {
      schoolName: 'Trường Phái Cách Cục Pháp Cổ Điển (Tử Bình Chân Thuyên)',
      classicTexts: 'Tử Bình Chân Thuyên (Thẩm Hiếu Chiêm), Uyên Hải Tử Bình, Tam Mệnh Thông Hội',
      name: cachCucName,
      coreStar: cachCucStar,
      isTranspired,
      tuongThan: guide.tuongThan,
      kyThan: guide.kyThan,
      analysis: guide.thanhCach
    };

    // =========================================================================
    // TRƯỜNG PHÁI 3: ĐIỀU HẦU DỤNG THẦN PHÁP (CÙNG THÔNG BẢO GIÁM)
    // =========================================================================
    const mChi = pillars.month.chi;
    let seasonKey = 'spring';
    let seasonLabel = 'Mùa Xuân (Tháng Dần - Mão - Thìn)';
    if (['Tỵ', 'Ngọ', 'Mùi'].includes(mChi)) {
      seasonKey = 'summer';
      seasonLabel = 'Mùa Hạ (Tháng Tỵ - Ngọ - Mùi)';
    } else if (['Thân', 'Dậu', 'Tuất'].includes(mChi)) {
      seasonKey = 'autumn';
      seasonLabel = 'Mùa Thu (Tháng Thân - Dậu - Tuất)';
    } else if (['Hợi', 'Tý', 'Sửu'].includes(mChi)) {
      seasonKey = 'winter';
      seasonLabel = 'Mùa Đông (Tháng Hợi - Tý - Sửu)';
    }

    const dhEntry = DIEU_HAU_TABLE[pillars.day.can][seasonKey];
    // Kiểm tra trong Tứ Trụ (Can & Tàng Can) đã có chữ Điều Hầu nào xuất hiện chưa
    const presentCans = new Set();
    ['year', 'month', 'day', 'hour'].forEach(k => {
      presentCans.add(pillars[k].can);
      pillars[k].tangCan.forEach(tc => presentCans.add(tc.can));
    });
    const foundDieuHau = dhEntry.primary.filter(c => presentCans.has(c));

    const dieuHau = {
      schoolName: 'Trường Phái Điều Hầu Pháp (Cùng Thông Bảo Giám / Lan Giang Võng)',
      classicTexts: 'Cùng Thông Bảo Giám (Lan Giang Võng - Dư Xuân Đài hiệu đính)',
      seasonLabel,
      climate: dhEntry.climate,
      primaryStems: dhEntry.primary,
      foundInChart: foundDieuHau,
      status: foundDieuHau.length > 0
        ? `Đắc Điều Hầu (Trong mệnh đã có: ${foundDieuHau.join(', ')})`
        : 'Khuyết Điều Hầu nguyên cục (Cần chờ Đại Vận / Lưu Niên hoặc Phong Thủy bổ khuyết)',
      desc: dhEntry.desc
    };

    // =========================================================================
    // TRƯỜNG PHÁI 4: MANH PHÁI MỆNH LÝ (ĐOÀN KIẾN NGHIỆP / HẠ TRỌNG KỲ)
    // =========================================================================
    // Chủ Vị (Ngày, Giờ) vs Khách Vị (Năm, Tháng)
    // Thể (Nhật Chủ, Ấn, Lộc, Thực Thương tại Chủ vị) vs Dụng (Tài, Quan, Sát)
    const tacCongList = [];
    const allThapThan = [
      pillars.year.thapThanCan.group,
      pillars.month.thapThanCan.group,
      pillars.hour.thapThanCan.group,
      ...['year', 'month', 'day', 'hour'].flatMap(k => pillars[k].tangCan.map(t => t.thapThan.group))
    ];

    const hasThucThuong = allThapThan.includes('Thực Thương');
    const hasQuanSat = allThapThan.includes('Quan Sát');
    const hasTai = allThapThan.includes('Tài Tinh');
    const hasAn = allThapThan.includes('Ấn Tinh');

    if (hasThucThuong && hasQuanSat) {
      tacCongList.push({
        type: 'Chế Dụng Cấu Trúc (Thực Thương Chế Quan Sát)',
        desc: 'Dùng trí tuệ, kỹ năng và tài hoa (Thực Thương) để chinh phục quyền lực, thử thách và quản trị (Quan Sát). Phù hợp lãnh đạo, chuyên gia tư vấn, khởi nghiệp.'
      });
    }
    if (hasQuanSat && hasAn) {
      tacCongList.push({
        type: 'Hóa Dụng Cấu Trúc (Quan Sát Hóa Ấn Sinh Thân)',
        desc: 'Biến áp lực và trách nhiệm xã hội (Quan Sát) thành danh vọng, bằng cấp và quyền uy (Ấn Tinh) chảy về bản thân (Chủ vị). Rất lợi về chức tước, học vị, thương hiệu cá nhân.'
      });
    }
    if (hasThucThuong && hasTai) {
      tacCongList.push({
        type: 'Sinh Dụng Cấu Trúc (Thực Thương Sinh Tài)',
        desc: 'Lấy tư duy, dịch vụ, sản phẩm (Thực Thương) trực tiếp tạo ra dòng tiền và tài sản (Tài Tinh). Chủ về nhạy bén thương trường, kinh doanh thực chiến.'
      });
    }
    // Kiểm tra Mộ Khố (Thìn, Tuất, Sửu, Mùi)
    const moKhoChis = ['year', 'month', 'day', 'hour']
      .filter(k => ['Thìn', 'Tuất', 'Sửu', 'Mùi'].includes(pillars[k].chi))
      .map(k => `${pillars[k].chi} (${pillars[k].label.split(' ')[1]})`);
    if (moKhoChis.length > 0) {
      tacCongList.push({
        type: `Mộ Khố Tác Công (${moKhoChis.join(', ')})`,
        desc: 'Trong mệnh có Mộ Khố thu tàng năng lượng. Theo Manh Phái, Khố được Hình hoặc Xung mở ra ("Quân tử bất xung bất phát") tại Đại Vận/Lưu Niên sẽ bùng nổ tài lộc hoặc quyền bính.'
      });
    }
    if (tacCongList.length === 0) {
      tacCongList.push({
        type: 'Tỷ Kiếp / Lộc Ấn Tác Công',
        desc: 'Lấy thực lực tự thân, chuyên môn nghề nghiệp và mạng lưới cộng sự để khai mở tài nguyên.'
      });
    }

    const manhPhai = {
      schoolName: 'Trường Phái Manh Phái Mệnh Lý (Chủ Khách • Thể Dụng • Tác Công)',
      classicTexts: 'Manh Phái Mệnh Lý (Hạ Trọng Kỳ, Đoàn Kiến Nghiệp), Kim Câu Quyết',
      chuVi: `Trụ Ngày (${pillars.day.can} ${pillars.day.chi}) & Trụ Giờ (${pillars.hour.can} ${pillars.hour.chi}) đại diện cho Gia đình riêng, Tài sản sở hữu thực tế và Hậu vận.`,
      khachVi: `Trụ Năm (${pillars.year.can} ${pillars.year.chi}) & Trụ Tháng (${pillars.month.can} ${pillars.month.chi}) đại diện cho Tổ nghiệp, Cha mẹ, Xã hội và Môi trường lớn.`,
      tacCongList,
      marriageNote: `Cung Phối Ngẫu tọa tại Chi Ngày **${pillars.day.chi}** (${pillars.day.chiElement}), tàng chứa **${pillars.day.tangCan.map(t => `${t.can} (${t.thapThan.name})`).join(', ')}**, tọa vòng Trường Sinh **${pillars.day.truongSinhDay}**. ${pillars.day.tangCan[0].element === phuUc.dungThan[0] ? 'Cung Hôn Nhân tọa đúng Dụng Thần, người phối ngẫu đắc lực, vượng phu/vượng thê.' : 'Nên thấu hiểu và tôn trọng sự khác biệt cá tính để giữ hòa khí bền lâu.'}`
    };

    // =========================================================================
    // TRƯỜNG PHÁI 5: TÂN PHÁI MỆNH LÝ (LÝ HÀM THẦN - BÁCH THẦN & NỘI NGOẠI)
    // =========================================================================
    const tanPhai = {
      schoolName: 'Trường Phái Tân Phái Mệnh Lý (Lý Hàm Thần)',
      classicTexts: 'Bát Tự Dự Đoán Chân Tông, Bách Thần Luận, Lục Thân Nội Ngoại Luận',
      noiNgoai: `Theo Tân Phái: Trụ Tháng (${pillars.month.can} ${pillars.month.chi}) quyết định 50% tiên thiên vượng suy của Nhật Chủ (${pillars.day.can}). Chữ bên trái mỗi Can/Chi đại diện cho **Nội Nhân** (nội lực, gia đạo, thái độ chủ quan), chữ bên phải đại diện cho **Ngoại Nhân** (cơ hội xã hội, quy mô bên ngoài).`,
      khongVongRule: `Không Vong của Trụ Ngày là **${pillars.day.khongVong.join(' - ')}**. Trong Tân Phái, chữ lâm Không Vong giảm 50%-70% lực sinh khắc trực tiếp trong nguyên cục nhưng sẽ "Điền Thực" (phát huy 100% lực) khi gặp Lưu Niên trùng chữ hoặc Xung chữ đó.`
    };

    // =========================================================================
    // TRƯỜNG PHÁI 6: CỔ PHÁP NẠP ÂM TAM MỆNH (LÝ HƯ TRUNG / TAM MỆNH THÔNG HỘI)
    // =========================================================================
    const napAmSummary = ['year', 'month', 'day', 'hour'].map(k => ({
      pillar: pillars[k].label.split(' (')[0],
      canChi: `${pillars[k].can} ${pillars[k].chi}`,
      napAm: pillars[k].napAm.name,
      meaning: pillars[k].napAm.meaning,
      element: pillars[k].napAm.element
    }));

    const coPhapNapAm = {
      schoolName: 'Trường Phái Cổ Pháp Nạp Âm (Lý Hư Trung & Tam Mệnh Thông Hội)',
      classicTexts: 'Lý Hư Trung Mệnh Thư (Đường Triều), Lan Đài Diệu Tuyển, Tam Mệnh Thông Hội (Vạn Dân Anh)',
      yearNapAm: pillars.year.napAm,
      dayNapAm: pillars.day.napAm,
      napAmSummary,
      desc: `Bản mệnh Nạp Âm năm sinh là **${pillars.year.napAm.name}** (${pillars.year.napAm.meaning} - hành ${pillars.year.napAm.element}), phối với Nạp Âm trụ ngày **${pillars.day.napAm.name}** (${pillars.day.napAm.meaning} - hành ${pillars.day.napAm.element}). Cổ pháp lấy Nạp Âm Năm làm Thân (Bản mệnh), Nạp Âm Ngày/Giờ làm Dụng để xét khí chất thanh trọc và hậu vận.`
    };

    return {
      phuUc,
      cachCuc,
      dieuHau,
      manhPhai,
      tanPhai,
      coPhapNapAm
    };
  }

  /**
   * Tính 9 Đại Vận (10 năm/vận) & Lưu Niên + Chấm điểm Sóng Vận Mệnh (K-Line)
   */
  function calculateLuckPillars(pillars, solarTermInfo, gender, birthYear, phuUc) {
    const isYangYear = pillars.year.canPolarity === 'Dương';
    const isMale = gender === 'male';
    // Dương Nam Âm Nữ thuận hành; Âm Nam Dương Nữ nghịch hành
    const isForward = (isYangYear && isMale) || (!isYangYear && !isMale);

    const daysToTiet = isForward ? solarTermInfo.nextTiet.daysDiff : solarTermInfo.prevTiet.daysDiff;
    // Quy tắc cổ truyền: 3 ngày = 1 năm (1 tuổi), 1 ngày = 4 tháng, 1 giờ (2 tiếng) = 10 ngày
    const exactYears = daysToTiet / 3.0;
    let startAge = Math.max(1, Math.round(exactYears));
    const yearsPart = Math.floor(exactYears);
    const monthsPart = Math.round((exactYears - yearsPart) * 12);

    const daiVanList = [];
    const dayCanIdx = pillars.day.canIdx;

    for (let i = 1; i <= 9; i++) {
      const step = isForward ? i : -i;
      const canIdx = (pillars.month.canIdx + step + 100) % 10;
      const chiIdx = (pillars.month.chiIdx + step + 120) % 12;
      const can = CAN[canIdx];
      const chi = CHI[chiIdx];
      const canElem = CAN_ELEMENT[canIdx];
      const chiElem = CHI_ELEMENT[chiIdx];

      const ageFrom = startAge + (i - 1) * 10;
      const ageTo = ageFrom + 9;
      const yearFrom = birthYear + ageFrom;
      const yearTo = birthYear + ageTo;

      // Chấm điểm Đại Vận (thang 40 - 96) dựa trên Dụng/Hỷ/Kỵ Thần (Trọng số Can 35%, Chi 65%)
      const scoreElem = (el) => {
        if (phuUc.dungThan[0] === el) return 92;
        if (phuUc.dungThan.includes(el)) return 85;
        if (phuUc.hyThan.includes(el)) return 78;
        if (phuUc.kyThan[0] === el) return 46;
        if (phuUc.kyThan.includes(el)) return 54;
        return 68;
      };
      let score = Math.round(scoreElem(canElem) * 0.38 + scoreElem(chiElem) * 0.62);

      // Điều chỉnh thêm nếu Xung hoặc Hợp với Nguyệt Lệnh / Nhật Chi
      const monthChiDiff = Math.abs(chiIdx - pillars.month.chiIdx);
      if (monthChiDiff === 6) score -= 5; // Đề cương bị xung

      score = Math.max(42, Math.min(96, score));

      // Tạo danh sách 10 Lưu Niên trong Đại Vận này
      const luuNien = [];
      for (let y = yearFrom; y <= yearTo; y++) {
        const lnCanIdx = (y + 6) % 10;
        const lnChiIdx = (y + 8) % 12;
        const lnCanElem = CAN_ELEMENT[lnCanIdx];
        const lnChiElem = CHI_ELEMENT[lnChiIdx];
        let lnScore = Math.round(score * 0.55 + (scoreElem(lnCanElem) * 0.4 + scoreElem(lnChiElem) * 0.6) * 0.45);
        lnScore = Math.max(40, Math.min(98, lnScore));

        luuNien.push({
          year: y,
          age: y - birthYear + 1, // Tuổi mụ (hoặc tuổi dương + 1)
          solarAge: y - birthYear,
          can: CAN[lnCanIdx],
          chi: CHI[lnChiIdx],
          canElem: lnCanElem,
          chiElem: lnChiElem,
          thapThanCan: getThapThan(dayCanIdx, lnCanIdx).short,
          thapThanChi: getThapThan(dayCanIdx, CAN.indexOf(TANG_CAN[CHI[lnChiIdx]][0].can)).short,
          score: lnScore
        });
      }

      daiVanList.push({
        index: i,
        canIdx,
        chiIdx,
        can,
        chi,
        canHan: CAN_HAN[canIdx],
        chiHan: CHI_HAN[chiIdx],
        canElem,
        chiElem,
        thapThanCan: getThapThan(dayCanIdx, canIdx),
        thapThanChi: getThapThan(dayCanIdx, CAN.indexOf(TANG_CAN[chi][0].can)),
        truongSinh: getTruongSinh(dayCanIdx, chiIdx),
        napAm: getNapAm(canIdx, chiIdx),
        ageFrom,
        ageTo,
        yearFrom,
        yearTo,
        score,
        rating: score >= 80 ? 'Đại Cát' : score >= 70 ? 'Khá Tốt' : score >= 58 ? 'Bình Hòa' : 'Cần Thận Trọng',
        luuNien
      });
    }

    return {
      isForward,
      directionLabel: isForward ? 'Thuận Hành (Theo chiều tiết khí)' : 'Nghịch Hành (Ngược chiều tiết khí)',
      daysToTiet: Math.round(daysToTiet * 100) / 100,
      startAge,
      exactStartDesc: `Khởi Đại Vận sau khoảng ${yearsPart} năm ${monthsPart} tháng kể từ lúc sinh (~${startAge} tuổi)`,
      daiVanList
    };
  }

  return {
    ELEMENTS,
    ELEMENT_COLORS,
    calculateBazi
  };
})();
