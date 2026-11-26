/**
 * ============================================================================
 * DEEP MULTI-SCHOOL & 12-PALACE COMPREHENSIVE ANALYSIS ENGINE
 * ============================================================================
 * Cung cấp luận giải chuyên sâu cho MỖI TRƯỜNG PHÁI (Bát Tự & Tử Vi) trên 6 phương diện:
 *   1. Tổng Quan Lá Số & Cốt Cách Nguyên Cục
 *   2. Công Danh, Sự Nghiệp & Công Việc
 *   3. Tiền Tài, Tài Lộc & Đầu Tư Tích Lũy
 *   4. Phu Thê, Tình Cảm & Hôn Nhân Gia Đạo
 *   5. Con Cái (Tử Tức), Hậu Thế & Phúc Phần Về Già
 *   6. Đại Vận 10 Năm & Tiểu Vận / Lưu Niên Hạn Kỳ
 *
 * Đồng thời luận giải chuyên sâu toàn diện cả 12 CUNG TỬ VI (6 tầng phân tích/cung)
 * và Luận giải chi tiết từng Đại Vận + từng năm Lưu Niên / Tiểu Vận.
 */

const DeepAnalysisEngine = (() => {
  const { CAN, CHI, CAN_ELEMENT, CHI_ELEMENT, TANG_CAN, getThapThan } = LunarEngine;

  // Bản đồ tính cách & nghề nghiệp theo từng Thập Thần
  const THAP_THAN_CAREER_MAP = {
    'Chính Quan': 'quản lý hành chính, lãnh đạo tổ chức, cơ quan nhà nước, pháp chế, quản trị doanh nghiệp quy chuẩn',
    'Thất Sát': 'điều hành quyết đoán, quân đội - công an, kiểm soát rủi ro, phẫu thuật, khởi nghiệp đột phá, giải quyết khủng hoảng',
    'Chính Ấn': 'nghiên cứu học thuật, giáo dục đào tạo, văn hóa xuất bản, y đức, cố vấn cấp cao, quản lý tri thức',
    'Thiên Ấn': 'công nghệ cao, chiến lược đặc thù, tâm lý học, y dược cổ truyền, nghệ thuật sáng tạo, nghiên cứu huyền học',
    'Thực Thần': 'chuyên gia kỹ thuật sâu, ẩm thực - dịch vụ cao cấp, nghệ thuật, giảng dạy, tài chính bền vững, chăm sóc sức khỏe',
    'Thương Quan': 'sáng tạo nội dung, truyền thông - marketing, luật sư tranh tụng, nghệ thuật biểu diễn, đổi mới công nghệ, kinh doanh tự do',
    'Chính Tài': 'tài chính - kế toán, ngân hàng, quản lý tài sản, kinh doanh thương mại truyền thống, bất động sản ổn định',
    'Thiên Tài': 'đầu tư tài chính, thương mại quốc tế, M&A, kinh doanh chuỗi, môi giới cấp cao, khai thác thị trường mới',
    'Tỷ Kiên': 'hợp tác cổ phần, thể thao, kỹ thuật độc lập, xây dựng mạng lưới đồng đội, tự làm chủ chuyên môn',
    'Kiếp Tài': 'phát triển thị trường, đàm phán thương mại, tổ chức sự kiện, vận hành đội ngũ bán hàng quy mô lớn'
  };

  // Ý nghĩa chi tiết 12 Sao Vòng Thái Tuế (Pháp Cụ Thiên Lương)
  const THAI_TUE_DEEP_MEANING = {
    'Thái Tuế': 'Sao đứng đầu vòng Thái Tuế, chủ về tính chính danh, lý lẽ sắc bén, tự trọng cao, làm việc theo nguyên tắc và pháp luật. Đóng ở cung nào là nơi đương số đặt nhiều tâm huyết và trách nhiệm nhất.',
    'Thiếu Dương': 'Sao của ánh sáng trí tuệ, sự thông minh, nhạy bén và bác ái. Luôn đi kèm Thiên Không nên vừa có tài xoay xở kỳ tài vừa cần giữ chữ Đạo và lòng khiêm nhường để tránh biến động bất ngờ.',
    'Tang Môn': 'Sao của sự suy tư, lo liệu xa xôi và tinh thần vượt khó. Đóng tại cung nào thì đương số thường phải tự lực cánh sinh, trăn trở cải cách đối với lĩnh vực đó trước khi gặt hái thành tựu.',
    'Thiếu Âm': 'Sao của sự dịu dàng, thấu cảm, nhường nhịn và hậu thuẫn âm thầm. Chủ về phúc đức tích lũy nhờ sự mềm mỏng ("Nhu thắng Cương").',
    'Quan Phù': 'Sao của lý luận, pháp lý, hợp đồng và sự trợ lực công quyền. Đi với Cát tinh thì giỏi biện luận, quản trị; đi với Sát tinh cần cẩn trọng giấy tờ thủ tục.',
    'Tử Phù': 'Sao nhỏ trong tam hợp Dương - Tử - Phúc, chủ về sự tỉ mỉ, cẩn trọng trong chi tiết và khả năng nhìn nhận rủi ro tiềm ẩn.',
    'Tuế Phá': 'Sao đứng đối diện Thái Tuế, đại diện cho tư duy phản biện, dám phá bỏ cái cũ lỗi thời để xây dựng cái mới. Cần rèn sự kiên nhẫn để tiền vận bớt sóng gió, hậu vận vững vàng.',
    'Long Đức': 'Sao quý nhân giải ách trong tam hợp Âm - Long - Trực. Chủ về tâm thiện lành, biết nhẫn nhịn nên gặp dữ hóa lành, được người giúp đỡ lúc ngặt nghèo.',
    'Bạch Hổ': 'Sao của nghị lực phi thường, uy quyền, máu lửa và bản lĩnh thép. Khi đắc địa hoặc hội Tứ Linh (Long - Phượng - Hổ - Cái) thì phát võ nghiệp, quyền chức và danh vọng lớn.',
    'Phúc Đức': 'Sao chủ về đức độ, sự hài hòa và phúc báo tinh thần. Giúp cân bằng cái sắc sảo của Thiếu Dương - Thiên Không bằng lòng nhân ái.',
    'Điếu Khách': 'Sao của giao tiếp, tiếng nói, sự nhạy cảm thời cuộc và cầu tiến học hỏi trong bộ Tang - Tuế - Điếu.',
    'Trực Phù': 'Sao của sự ngay thẳng, cẩn trọng, luôn suy xét kỹ lưỡng trước sau, giữ chữ tín trong mọi mối quan hệ.'
  };

  // Ý nghĩa chi tiết 14 Chính Tinh khi tọa thủ các cung
  const STAR_PALACE_INSIGHTS = {
    'Tử Vi': {
      core: 'Đế Tinh tối cao, chủ về uy quyền, tầm nhìn lãnh đạo, khả năng điều phối tổ chức và lòng tự tôn lớn.',
      career: 'Rất hợp làm lãnh đạo, quản lý cấp cao, hoạch định chính sách, chủ doanh nghiệp hoặc người đứng đầu bộ phận.',
      wealth: 'Tài lộc đến từ danh vị, uy tín và quy mô quản lý ("Nhân quý nhi phú"). Giỏi dùng người để sinh tài.',
      marriage: 'Người phối ngẫu có khí chất đàng hoàng, tự trọng cao, có năng lực quản lý gia đình; cần sự tôn trọng lẫn nhau.',
      children: 'Con cái thông minh, có chí tiến thủ, tự lập sớm và làm rạng danh gia đình.'
    },
    'Thiên Phủ': {
      core: 'Nam Đẩu Đế Tinh nắm giữ Lộc Khố (Kho trời), chủ về sự ổn định, bao dung, cẩn trọng và tích lũy bền vững.',
      career: 'Phù hợp quản trị tài chính, ngân hàng, bất động sản, điều hành vận hành, hậu cần hoặc quản lý quỹ.',
      wealth: 'Kho tài lộc dồi dào, giỏi giữ tiền và nhân rộng tài sản an toàn, hiếm khi rơi vào cảnh thiếu thốn.',
      marriage: 'Hôn nhân bền vững, bạn đời hiền hậu, biết vun vén kinh tế và coi trọng nề nếp gia phong.',
      children: 'Đông con hoặc con cái hiếu thuận, biết giữ gìn cơ nghiệp tổ tiên.'
    },
    'Vũ Khúc': {
      core: 'Chính Tài Tinh đệ nhất trong Tử Vi, chủ về thực tế, quyết đoán, kỷ luật thép và năng lực kiếm tiền mạnh mẽ.',
      career: 'Xuất sắc trong lĩnh vực tài chính, thương mại, ngân hàng, kỹ thuật công nghiệp, kiểm toán hoặc kinh doanh thực chiến.',
      wealth: 'Tay hòm chìa khóa, có đầu óc tính toán dòng tiền sắc bén, hành động nhanh gọn tạo ra tài sản thực chất.',
      marriage: 'Vì Vũ Khúc mang tính Kim cương nghị nên tình cảm thực tế hơn lãng mạn; nên kết hôn muộn hoặc nhường nhịn nhau.',
      children: 'Con cái cứng cáp, có đầu óc kinh tế và tính tự giác cao.'
    },
    'Thiên Tướng': {
      core: 'Ấn Tinh chưởng quản con dấu quyền lực, chủ về lòng hào hiệp, trọng chữ tín, lịch lãm và tài phò tá điều phối.',
      career: 'Thăng tiến mạnh ở vị trí phó tướng, giám đốc điều hành, ngoại giao, hành chính công, nhân sự hoặc pháp chế.',
      wealth: 'Thu nhập ổn định ở mức cao nhờ chức vụ, danh tiếng và sự tín nhiệm của cấp trên/đối tác.',
      marriage: 'Bạn đời ngoại hình ưa nhìn, cư xử đĩnh đạc, trọng lễ nghĩa gia đình.',
      children: 'Con cái ngoan ngoãn, học hành bài bản, có quý tướng.'
    },
    'Thất Sát': {
      core: 'Tướng Tinh chủ về uy dũng, quyền biến, quyết liệt tiên phong, dám nghĩ dám làm trong hoàn cảnh khắc nghiệt.',
      career: 'Lập nghiệp từ thực chiến, hợp khởi nghiệp, mở rộng thị trường mới, lực lượng vũ trang, công nghệ hoặc cải tổ doanh nghiệp.',
      wealth: 'Phát tài nhanh nhờ những quyết định táo bạo lúc thị trường biến động; cần kết hợp Thiên Phủ/Lộc Tồn để giữ tiền.',
      marriage: 'Tình yêu mãnh liệt, bạn đời cá tính mạnh và độc lập; cần tránh áp đặt ý kiến trong gia đình.',
      children: 'Con cái hiếu động, bản lĩnh mạnh mẽ, thích tự định đoạt hướng đi riêng.'
    },
    'Phá Quân': {
      core: 'Hao Tinh tiên phong ("Phá cựu lập tân"), chủ về sự đột phá, sáng tạo không ngừng, dám đập bỏ lối mòn cũ.',
      career: 'Hợp các ngành đổi mới sáng tạo, R&D, tái cấu trúc, truyền thông, vận tải, kỹ thuật mũi nhọn hoặc làm việc đa nhiệm.',
      wealth: 'Tiền bạc thường trải qua giai đoạn đầu tư hao tán trước rồi mới thu về khoản lợi nhuận đột biến sau.',
      marriage: 'Duyên tình nhiều cung bậc cảm xúc, nên tôn trọng không gian tự do và đổi mới đời sống hôn nhân.',
      children: 'Con cái thông minh khác biệt, có tư duy sáng tạo vượt trội.'
    },
    'Liêm Trinh': {
      core: 'Quyền Tinh kiêm Thứ Đào Hoa, vừa nghiêm cẩn nguyên tắc trong công việc vừa tinh tế, giàu cảm xúc nghệ thuật.',
      career: 'Giỏi quản trị quy trình, pháp luật, kiểm soát nội bộ, hành chính, đồng thời rất có gu thẩm mỹ, thiết kế, đối ngoại.',
      wealth: 'Kiếm tiền bằng năng lực chuyên môn kết hợp quan hệ xã hội khéo léo.',
      marriage: 'Sức hút nhân duyên lớn, tình cảm sâu nặng nhưng đôi khi khắt khe; cần sự chân thành minh bạch.',
      children: 'Con cái có năng khiếu nghệ thuật hoặc tư duy kỷ luật rõ ràng.'
    },
    'Tham Lang': {
      core: 'Chính Đào Hoa & Dục Vọng Tinh, chủ về đa tài đa nghệ, giao tiếp xuất sắc, khát vọng vươn lên và duyên tâm linh.',
      career: 'Thích hợp ngoại giao, giải trí, thương mại, PR, nhà hàng - khách sạn, đầu tư mạo hiểm hoặc nghiên cứu triết học.',
      wealth: 'Nhạy bén với cơ hội kiếm tiền mới; khi hội Hỏa Tinh / Linh Tinh thì bộc phát tài lộc lớn ("Hỏa Tham / Linh Tham").',
      marriage: 'Nhân duyên phong phú, quyến rũ; sau khi lập gia đình nên hướng năng lượng vào công việc và nghệ thuật.',
      children: 'Con cái lanh lợi, hoạt ngôn, có tài giao tiếp xã hội.'
    },
    'Thiên Cơ': {
      core: 'Thiện Tinh & Trí Tuệ Tinh, chủ về mưu lược, kế hoạch, phân tích hệ thống, linh hoạt ứng biến.',
      career: 'Chuyên gia tham mưu, lập trình - CNTT, phân tích dữ liệu, kiến trúc sư hệ thống, tư vấn chiến lược, nghiên cứu.',
      wealth: 'Dùng chất xám, sáng kiến và thông tin để tạo ra dòng tiền lưu chuyển liên tục.',
      marriage: 'Bạn đời thông minh, biết lắng nghe và chia sẻ về mặt trí thức.',
      children: 'Con cái hiếu học, tư duy logic nhanh nhạy.'
    },
    'Thái Âm': {
      core: 'Phú Tinh & Điền Trạch Tinh, biểu tượng của Mặt Trăng dịu dàng, tinh tế, giàu cảm xúc nghệ thuật và tích lũy tài sản.',
      career: 'Tài chính, bất động sản, ngân hàng, nghệ thuật, mỹ phẩm - thời trang, giáo dục, chăm sóc sức khỏe, du lịch.',
      wealth: 'Giàu ngầm bền bỉ, rất có duyên tích lũy nhà đất và tài sản dài hạn, đặc biệt khi Thái Âm miếu vượng (Thân, Dậu, Tuất, Hợi, Tý).',
      marriage: 'Nam mệnh được vợ hiền thảo đảm đang; nữ mệnh dịu dàng, nội tâm sâu sắc.',
      children: 'Con cái tình cảm, hiếu thảo, có tâm hồn nhân hậu.'
    },
    'Thiên Đồng': {
      core: 'Phúc Tinh đệ nhất, chủ về sự nhân hậu, hòa đồng, yêu nghệ thuật, thích khám phá và biết tận hưởng cuộc sống.',
      career: 'Văn hóa nghệ thuật, dịch vụ khách hàng, du lịch, ẩm thực, truyền thông, công tác xã hội, giáo dục.',
      wealth: 'Bạch thủ thành gia (tay trắng làm nên), lộc ăn uống và quý nhân trợ giúp tự nhiên.',
      marriage: 'Tình cảm lãng mạn, trẻ trung; cần sự kiên định để giữ hạnh phúc lâu dài.',
      children: 'Con cái vui vẻ, phúc hậu, gắn bó với cha mẹ.'
    },
    'Thiên Lương': {
      core: 'Ấm Tinh & Thọ Tinh, đại diện cho bậc trưởng thượng thanh cao, nguyên tắc, từ tâm che chở và giải trừ tai ách.',
      career: 'Y dược, giáo dục, thanh tra - giám sát, thẩm phán, cố vấn cao cấp, từ thiện hoặc tôn giáo.',
      wealth: 'Tài lộc thanh sạch nhờ danh tiếng chuyên môn và uy tín đạo đức lâu năm.',
      marriage: 'Bạn đời chín chắn, biết lo toan và bao dung như người anh/chị lớn trong nhà.',
      children: 'Con cái điềm đạm, hiếu nghĩa, có phúc thọ.'
    },
    'Thái Dương': {
      core: 'Quý Tinh biểu tượng Mặt Trời rực rỡ, quang minh chính đại, hào sảng, chủ về công danh, chức vị và danh tiếng.',
      career: 'Chính trị, ngoại giao, quản lý công, truyền thông đại chúng, năng lượng, công nghệ, thương mại quốc tế.',
      wealth: 'Danh cao thì lộc lớn; hào phóng trọng nghĩa nên tiền bạc lưu thông rộng khắp.',
      marriage: 'Nữ mệnh gặp chồng tài danh; nam mệnh cần cân bằng thời gian giữa sự nghiệp bên ngoài và gia đình.',
      children: 'Con cái hoạt bát, thông minh, dễ thành danh sớm.'
    },
    'Cự Môn': {
      core: 'Ám Tinh chủ về ngôn ngữ, hùng biện, khả năng nghiên cứu đào sâu tìm ra chân tướng sự việc.',
      career: 'Luật sư, giảng viên, diễn giả, nhà báo, ngoại giao, marketing, nghiên cứu khoa học hoặc kiểm định.',
      wealth: 'Dùng tài ăn nói, thương thuyết và chuyên môn độc quyền để sinh lợi ("Khẩu thiệt sinh tài").',
      marriage: 'Cần giao tiếp nhẹ nhàng, tránh tranh luận đúng sai quá mức trong đời sống vợ chồng.',
      children: 'Con cái có tư duy phản biện sắc sảo, giỏi ngoại ngữ hoặc ăn nói.'
    }
  };

  /**
   * ==========================================================================
   * 1. LUẬN GIẢI CHUYÊN SÂU 7 TRƯỜNG PHÁI BÁT TỰ (6 MỤC / TRƯỜNG PHÁI)
   * ==========================================================================
   */
  function generateBaziSchoolsDeep(bazi) {
    const { pillars, strengthAnalysis: sa, schools, luckPillars, interactions } = bazi;
    const dm = pillars.day.can;
    const dmElem = pillars.day.canElement;
    const dung1 = schools.phuUc.dungSingle || schools.phuUc.dungThan[0];
    const hy1 = schools.phuUc.hySingle || schools.phuUc.hyThan[0];
    const dung2 = hy1;
    const ky1 = schools.phuUc.kySingle || schools.phuUc.kyThan[0] || sa.quanElem;
    const cuu1 = schools.phuUc.cuuSingle || sa.dmElem;
    const isMale = bazi.input.gender === 'male';

    // Tìm Đại Vận hiện tại (năm 2026)
    const curAge = Math.max(1, 2026 - bazi.input.year);
    const curDV = luckPillars.daiVanList.find(d => curAge >= d.ageFrom && curAge <= d.ageTo) || luckPillars.daiVanList[1];
    const nextDV = luckPillars.daiVanList[Math.min(luckPillars.daiVanList.length - 1, curDV.index)] || curDV;

    // Thập thần tại các cung quan trọng
    const monthTT = pillars.month.thapThanCan.name;
    const monthMainTT = pillars.month.tangCan[0].thapThan.name;
    const dayBranchTT = pillars.day.tangCan[0].thapThan.name;
    const hourStemTT = pillars.hour.thapThanCan.name;
    const hourBranchTT = pillars.hour.tangCan[0].thapThan.name;

    // ------------------------------------------------------------------------
    // TRƯỜNG PHÁI 1: VƯỢNG SUY PHÙ ỨC & BỆNH DƯỢC PHÁP (TRÍCH THIÊN TỦY)
    // ------------------------------------------------------------------------
    const school1 = {
      id: 'phu-uc',
      title: '1. Trường Phái Vượng Suy • Phù Ức & Bệnh Dược Pháp',
      classic: 'Kinh điển: Trích Thiên Tủy (Nhiệm Thiết Tiều chú), Tử Bình Chân Thuyên, Mệnh Lý Chính Tông',
      badge: `Dụng Thần: ${dung1} • Hỷ Thần: ${hy1}`,
      easyTakeaway: `💡 **Đúc kết dễ hiểu theo Phù Ức:** Trường phái này coi lá số như một cơ thể sống cần sự cân bằng. Mệnh bạn thuộc thế **${sa.state.split(' (')[0]}**, lấy đúng **1 hành ${dung1} làm Dụng Thần (Vị thuốc bổ chính)** và **${hy1} làm Hỷ Thần**. Toàn bộ bí quyết cải vận của bạn gói gọn trong việc: nạp thêm năng lượng hành **${dung1}** vào công việc, lối sống, màu sắc và hướng xuất hành để cuộc đời luôn hanh thông, vững vàng.`,
      easyActionCard: {
        careerWealth: `Làm việc trong ngành nghề hoặc môi trường thuộc hành **${dung1}** và **${hy1}** giúp bạn thăng tiến nhanh nhất và đón dòng tiền dồi dào.`,
        advantage: `Nhận diện đúng nội lực bản thân (${sa.selfPartyPct}% Đồng đảng) để xây dựng chiến lược làm giàu: ${sa.selfPartyPct >= 50 ? 'tự tin đứng mũi chịu sào, gánh vác trọng trách lớn' : 'hợp tác thông minh, dùng chuyên môn sâu để mượn lực'}.`,
        adviceDo: `Tăng cường tiếp xúc với hành **${dung1}** (màu sắc, vật phẩm phong thủy, đối tác làm ăn) trong mọi hoạt động hàng ngày.`,
        adviceAvoid: `Tránh xa các quyết định đầu tư mạo hiểm hoặc đối đầu trực diện vào các năm, tháng vượng Kỵ Thần **${ky1}**.`
      },
      sections: [
        {
          icon: '📜',
          heading: 'Luận Lá Số Nguyên Cục & Định Chuẩn 1 Dụng Thần - 1 Hỷ Thần',
          content: `💡 **Hiểu đơn giản:** Trường phái này coi lá số như cơ thể con người — nếu yếu (Thân Nhược) thì cần bồi bổ, nếu quá mạnh (Thân Vượng) thì cần tiết bớt năng lượng dư thừa để đạt trạng thái cân bằng.
• **Trạng thái bản mệnh:** Nhật chủ **${dm} (${pillars.day.canPolarity} ${dmElem})** sinh tháng **${pillars.month.chi}** (${pillars.month.chiElement}), có phe Đồng Đảng (Tỷ Kiếp + Ấn) chiếm **${sa.selfPartyPct}%** và phe Dị Đảng (Thực Thương + Tài + Quan) chiếm **${sa.otherPartyPct}%** → Thuộc thế **${sa.state}**.
• **Định chuẩn 1 Dụng Thần & 1 Hỷ Thần:** ${schools.phuUc.summary}
• **Nguyên lý Bệnh - Dược:** Hành gây mất cân bằng trong lá số là "Bệnh" (Kỵ thần **${ky1}**), lấy đúng **1 hành ${dung1} làm Dụng Thần (Thuốc chính)** và đúng **1 hành ${hy1} làm Hỷ Thần (Thuốc dẫn tương sinh)**.`
        },
        {
          icon: '🏛️',
          heading: 'Luận Công Danh, Sự Nghiệp & Công Việc',
          content: `💡 **Hiểu đơn giản:** Nhìn vào Trụ Tháng (nơi quyết định nghề nghiệp) và hành Dụng Thần (**${dung1}**) để chọn đúng môi trường làm việc giúp bạn thăng tiến nhanh nhất.
• **Thế mạnh công việc bẩm sinh:** Trụ Tháng hiện sao **${monthTT}** và **${monthMainTT}**, cho thấy bạn có năng khiếu nổi bật về ${THAP_THAN_CAREER_MAP[monthMainTT] || 'quản trị và chuyên môn sâu'}.
• **Môi trường phát triển tốt nhất:** Khi làm việc trong ngành nghề hoặc tổ chức thuộc hành **Dụng Thần (${dung1})** và **Hỷ Thần (${hy1})**, bạn sẽ được cấp trên trọng dụng, dễ lên vị trí quản lý hoặc làm chủ.`
        },
        {
          icon: '💰',
          heading: 'Luận Tiền Tài, Tài Sản & Phương Thức Kiếm Tiền',
          content: `💡 **Hiểu đơn giản:** Muốn giữ được tiền lớn, sức khỏe nội lực của Nhật Chủ phải cân xứng với độ lớn của sao Tài Lộc (**${sa.taiElem}**).
• **Cấu trúc Tài Lộc:** Sao Tài Tinh của bạn thuộc hành **${sa.taiElem}** (chiếm **${sa.percentages[sa.taiElem]}%**), nguồn sinh ra tiền là Thực Thương hành **${sa.thucElem}** (chiếm **${sa.percentages[sa.thucElem]}%**).
• **Chiến lược làm giàu:** ${sa.selfPartyPct >= 48 ? `Vì Nhật chủ có nội lực vững (${sa.selfPartyPct}%), bạn hoàn toàn **đủ sức gánh Tài lớn**. Khi gặp năm/vận hành **${sa.thucElem}** và **${sa.taiElem}**, đầu tư kinh doanh sẽ thu lợi nhuận bùng nổ.` : `Vì Nhật chủ thiên nhược (${sa.selfPartyPct}%), nguyên tắc vàng là **"Đi cùng đồng đội & Dùng chuyên môn sinh Tài"** — ưu tiên hợp tác cổ phần, nâng cao thương hiệu cá nhân và giữ tài sản gắn với hành **${dung1}**, tránh đầu cơ mạo hiểm khi gặp vận Kỵ thần **${ky1}**.`}`
        },
        {
          icon: '💞',
          heading: 'Luận Phu Thê, Tình Cảm & Hôn Nhân Gia Đạo',
          content: `💡 **Hiểu đơn giản:** Chữ Địa Chi dưới ngày sinh (**${pillars.day.chi}**) chính là ngôi nhà hôn nhân và tính cách của người bạn đời.
• **Cung Hôn Nhân (Nhật Chi ${pillars.day.chi}):** Thuộc hành **${pillars.day.chiElement}**, bên trong chứa sao **${pillars.day.tangCan.map(t => `${t.can} (${t.thapThan.name})`).join(', ')}**.
• **Đánh giá độ trợ lực của bạn đời:** ${[dung1, hy1].includes(pillars.day.chiElement) ? `Nhật chi **${pillars.day.chi}** trùng khớp với **Dụng/Hỷ Thần (${dung1}/${hy1})**: người bạn đời có năng lực, mang lại may mắn và hậu thuẫn rất lớn cho bạn sau khi kết hôn.` : `Nhật chi **${pillars.day.chi}** mang tính chất **${dayBranchTT}**, bạn đời có cá tính độc lập; hai vợ chồng càng lắng nghe và nhường nhịn nhau (dùng hành **${dung1}**) thì gia đạo càng êm ấm.`}`
        },
        {
          icon: '👶',
          heading: 'Luận Con Cái (Tử Tức) & Phúc Phần Hậu Vận',
          content: `💡 **Hiểu đơn giản:** Trụ Giờ (**${pillars.hour.can} ${pillars.hour.chi}**) cho biết duyên con cái và cuộc sống của bạn từ sau tuổi 50.
• **Cung Con Cái (Trụ Giờ):** Thiên Can hiện **${hourStemTT}**, Địa Chi chứa **${pillars.hour.tangCan.map(t => `${t.can} (${t.thapThan.name})`).join(', ')}**, tọa vòng Trường Sinh **${pillars.hour.truongSinhDay}**.
• **Phúc lộc tuổi già:** ${['Trường Sinh', 'Mộc Dục', 'Quan Đới', 'Lâm Quan', 'Đế Vượng', 'Dưỡng'].includes(pillars.hour.truongSinhDay) ? `Trụ Giờ đắc khí vượng (**${pillars.hour.truongSinhDay}**), báo hiệu con cái thông minh hiếu thảo và tuổi già sung túc an nhàn.` : `Khi định hướng học tập cho con cái, bổ trợ thêm năng lượng Dụng Thần **${dung1}** sẽ giúp con cái tự lập vững vàng và hiếu thuận.`}`
        },
        {
          icon: '🌊',
          heading: 'Luận Đại Vận 10 Năm & Tiểu Vận Lưu Niên',
          content: `💡 **Hiểu đơn giản:** Lá số gốc là "chiếc xe", còn Đại Vận 10 năm là "con đường" bạn đang chạy — đường gặp hành Dụng/Hỷ Thần (**${dung1}/${hy1}**) là đường cao tốc thuận lợi.
• **Đại Vận hiện tại (${curDV.can} ${curDV.chi} • ${curDV.ageFrom}–${curDV.ageTo} tuổi):** Mang hành **${curDV.canElem} / ${curDV.chiElem}** (${curDV.thapThanCan.name} / ${curDV.thapThanChi.name}), đạt **${curDV.score}/100 điểm (${curDV.rating})**.
• **Lời khuyên vận trình:** ${curDV.score >= 72 ? `Đại vận này tiếp ứng tốt cho Dụng/Hỷ Thần, rất thuận lợi để mở rộng sự nghiệp và tích lũy tài sản.` : `Đại vận này nên điềm tĩnh, ưu tiên an toàn và bồi đắp nội lực để chuẩn bị cho Đại Vận kế tiếp **${nextDV.can} ${nextDV.chi}** (${nextDV.ageFrom}–${nextDV.ageTo} tuổi, đạt **${nextDV.score} điểm**).`}`
        }
      ]
    };

    // ------------------------------------------------------------------------
    // TRƯỜNG PHÁI 2: CÁCH CỤC PHÁP CỔ ĐIỂN (TỬ BÌNH CHÂN THUYÊN)
    // ------------------------------------------------------------------------
    const school2 = {
      id: 'cach-cuc',
      title: '2. Trường Phái Cách Cục Pháp Cổ Điển (Tử Bình Chân Thuyên)',
      classic: 'Kinh điển: Tử Bình Chân Thuyên (Thẩm Hiếu Chiêm), Uyên Hải Tử Bình (Từ Tử Bình), Tam Mệnh Thông Hội',
      badge: schools.cachCuc.name,
      easyTakeaway: `💡 **Đúc kết dễ hiểu theo Cách Cục Pháp:** Trường phái Tử Bình Chân Thuyên nhìn vào **"Đẳng cấp xã hội & Định vị sự nghiệp"** định sẵn từ tháng sinh. Bạn sinh tháng **${pillars.month.chi}**, hình thành cách cục **${schools.cachCuc.name}**. Chìa khóa để công danh thăng tiến vượt bậc là phát huy chữ Tướng Thần **${schools.cachCuc.tuongThan}** và bảo vệ uy tín chuyên môn cốt lõi, không để Kỵ Thần **${schools.cachCuc.kyThan}** phá cách.`,
      easyActionCard: {
        careerWealth: `Đạt thành tựu lớn nhất khi kiên định xây dựng chuyên môn theo đúng **${schools.cachCuc.name}**; thành công đến từ đẳng cấp tay nghề thay vì may rủi.`,
        advantage: `Có vị thế xã hội và uy tín tự nhiên trong tập thể; lời nói có trọng lượng và dễ được cấp trên tin cẩn giao quyền.`,
        adviceDo: `Trau dồi văn bằng, chứng chỉ, giữ chữ Tín tuyệt đối và phối hợp với người có năng lực bổ trợ Tướng Thần **${schools.cachCuc.tuongThan}**.`,
        adviceAvoid: `Tránh làm ăn chộp giật hoặc thay đổi ngành nghề xoành xoạch khiến cấu trúc Cách Cục bị gãy đổ.`
      },
      sections: [
        {
          icon: '📜',
          heading: 'Luận Định Cách Cục & Cơ Chế Thành / Phá Cách',
          content: `💡 **Hiểu đơn giản:** Tháng sinh (**${pillars.month.chi}**) là "bản thiết kế mẫu" định sẵn khung năng lực xã hội và con đường thăng tiến của bạn — đó là cách cục **${schools.cachCuc.name}**.
• *Tử Bình Chân Thuyên* viết: *"Bát tự chi trung, duy hữu Nguyệt Lệnh vi Đề Cương"*. Nguyệt lệnh tháng **${pillars.month.chi}** tàng chứa **${pillars.month.tangCan.map(t => `${t.can} (${t.thapThan.name})`).join(', ')}**, lập thành **${schools.cachCuc.name}**.
• Trong Cách Cục pháp, chữ lập Cách là "Dụng Thần của Nguyệt Lệnh", còn chữ bảo vệ và thành tựu Cách Cục gọi là **Tướng Thần (chữ bảo trợ cốt lõi)**: với lá số này, Tướng Thần cần thiết là **${schools.cachCuc.tuongThan}**, và chữ tối kỵ làm tổn thương Cách là **${schools.cachCuc.kyThan}**. ${schools.cachCuc.analysis}`
        },
        {
          icon: '🏛️',
          heading: 'Luận Công Danh, Quan Vận & Địa Vị Xã Hội',
          content: `💡 **Hiểu đơn giản:** Bạn hợp nhất với vai trò phát huy chuyên môn cốt lõi (${schools.cachCuc.coreStar}); khi tập trung đúng thế mạnh này, danh tiếng và vị trí quản lý sẽ tự tìm đến.
• Theo Cách Cục pháp, người mang **${schools.cachCuc.name}** có định hướng sự nghiệp thiên bẩm về **${THAP_THAN_CAREER_MAP[schools.cachCuc.coreStar] || 'lãnh đạo, quản trị và chuyên môn cao cấp'}**.
• Khi Tướng Thần phát lộ và không bị Hình Xung phá vỡ Đề Cương, đương số dễ tạo dựng danh tiếng vững chắc trong ngành, có tiếng nói trọng lượng trong tập thể và thăng tiến lên bậc quản lý / chuyên gia đầu ngành.`
        },
        {
          icon: '💰',
          heading: 'Luận Tiền Tài, Nguồn Lộc & Quy Mô Tài Sản',
          content: `💡 **Hiểu đơn giản:** Tiền tài không đến từ may rủi ngẫu nhiên mà đến từ "đẳng cấp tay nghề và uy tín"; chuyên môn càng vững thì dòng tiền từ ${sa.taiElem} đổ về càng lớn.
• Trong cổ pháp Tử Bình, *"Tài vi dưỡng mệnh chi nguyên"* (Tài là nguồn nuôi mệnh). Với **${schools.cachCuc.name}**, tiền tài đến từ mức độ **Thành Cách**: khi công danh và chuyên môn (${schools.cachCuc.coreStar}) đã định hình vững, dòng tiền từ **${sa.taiElem}** sẽ tự động hội tụ về Chủ vị. Đặc biệt thuận lợi khi kết hợp ${schools.cachCuc.tuongThan} trong mô hình kinh doanh.`
        },
        {
          icon: '💞',
          heading: 'Luận Phu Thê & Tương Tác Giữa Cách Cục Với Cung Hôn Nhân',
          content: `💡 **Hiểu đơn giản:** Vợ/chồng (Cung Phu Thê ${pillars.day.chi}) có vai trò như người đồng hành chiến lược; nếu biết phân định rạch ròi việc cơ quan với tình cảm gia đình thì hôn nhân rất êm ấm.
• Xét mối quan hệ giữa Nguyệt Lệnh **${pillars.month.chi}** (Cách cục sự nghiệp) và Nhật Chi **${pillars.day.chi}** (Cung Phu Thê): bản chất tinh thần của cung Phu Thê là **${dayBranchTT}**. Nếu chữ tại cung Phu Thê đóng vai trò sinh trợ hoặc bảo vệ **${schools.cachCuc.coreStar}**, thì gia đạo chính là hậu phương vững chắc giúp sự nghiệp thăng hoa; ngược lại nếu có xung khắc giữa Tháng và Ngày thì nên tách bạch công việc bên ngoài với đời sống tình cảm gia đình.`
        },
        {
          icon: '👶',
          heading: 'Luận Con Cái & Sự Kế Thừa Cách Cục Ở Trụ Giờ',
          content: `💡 **Hiểu đơn giản:** Con cái (Trụ Giờ ${pillars.hour.can} ${pillars.hour.chi}) là nơi tiếp nối thành tựu của bạn, có xu hướng thừa hưởng tư duy nhạy bén và phẩm chất của bạn.
• Trong *Tử Bình Chân Thuyên*, Trụ Giờ **${pillars.hour.can} ${pillars.hour.chi}** là "Quy Túc Chi Địa" (Nơi kết quả cuối cùng của Cách Cục quay về). Trụ Giờ có **${hourStemTT}** và **${hourBranchTT}**: đây chính là thành tựu hậu vận và phẩm chất của con cái. Con cái lớn lên có xu hướng thừa hưởng tư duy **${hourStemTT}** của đương số.`
        },
        {
          icon: '🌊',
          heading: 'Luận Đại Vận & Lưu Niên Theo Phép "Hành Vận Thành Cách"',
          content: `💡 **Hiểu đơn giản:** Khi Đại Vận và năm Lưu Niên mang đến chữ Tướng Thần hỗ trợ (${schools.cachCuc.tuongThan}), sự nghiệp và tài lộc của bạn sẽ có bước nhảy vọt vượt bậc.
• Khác với Phù Ức chỉ nhìn Thân Vượng/Nhược, Cách Cục pháp xét Đại Vận theo nguyên lý **"Trợ Cách & Phù Tướng"**: Đại vận hiện tại **${curDV.can} ${curDV.chi}** mang năng lượng **${curDV.thapThanCan.name} / ${curDV.thapThanChi.name}**. Khi Lưu Niên (như 2026 Bính Ngọ, 2027 Đinh Mùi, 2028 Mậu Thân) mang đến chữ Tướng Thần hoặc giải cứu chữ Kỵ Thần phá cách, sự nghiệp và tài vận sẽ có bước nhảy vọt về cấp bậc.`
        }
      ]
    };

    // ------------------------------------------------------------------------
    // TRƯỜNG PHÁI 3: ĐIỀU HẦU DỤNG THẦN PHÁP (CÙNG THÔNG BẢO GIÁM)
    // ------------------------------------------------------------------------
    const school3 = {
      id: 'dieu-hau',
      title: '3. Trường Phái Điều Hầu Pháp (Cùng Thông Bảo Giám / Lan Giang Võng)',
      classic: 'Kinh điển: Cùng Thông Bảo Giám (Lan Giang Võng - Dư Xuân Đài hiệu đính)',
      badge: `Điều Hầu: ${schools.dieuHau.primaryStems.join(' • ')}`,
      easyTakeaway: `💡 **Đúc kết dễ hiểu theo Điều Hầu:** Trường phái Cùng Thông Bảo Giám coi con người như cây cỏ trong tự nhiên cần đủ ánh nắng ấm áp và dòng nước tưới mát. Bạn sinh vào **${schools.dieuHau.seasonLabel}**, khí hậu bản mệnh mang đặc trưng: **${schools.dieuHau.climate}**. Chữ Điều Hầu cấp thiết nhất để cuộc đời bạn "nở hoa kết trái" là **${schools.dieuHau.primaryStems.join(' • ')}**. Khi gặp môi trường hoặc vận có chữ này, tâm trạng bạn sẽ cực kỳ khoan khoái và tài lộc tự nhiên tìm đến.`,
      easyActionCard: {
        careerWealth: `Phát triển mạnh ở những môi trường có khí hậu và nhịp sống điều hòa theo chữ **${schools.dieuHau.primaryStems[0]}**; tránh môi trường quá ngột ngạt hoặc quá u uất.`,
        advantage: `Khí chất thanh thoát, dễ gây thiện cảm tự nhiên và thu hút quý nhân cấp cao khi khí hậu mệnh cục được cân bằng.`,
        adviceDo: `Sống ở nơi thoáng đãng, nạp thêm năng lượng của chữ **${schools.dieuHau.primaryStems.join(', ')}** qua thói quen ẩm thực, thể thao và du lịch.`,
        adviceAvoid: `Tránh để bản thân rơi vào trạng thái quá nóng nảy, bốc đồng (nếu mệnh Táo/Nhiệt) hoặc cô lập, suy tư quá mức (nếu mệnh Hàn/Thấp).`
      },
      sections: [
        {
          icon: '📜',
          heading: 'Luận Hàn • Nhiệt • Táo • Thấp & Khí Chất Thiên Nhiên Bản Mệnh',
          content: `💡 **Hiểu đơn giản:** Cơ thể và vận mệnh cần nhiệt độ thích hợp: quá lạnh (Hàn) thì đóng băng, quá nóng (Nhiệt) thì khô cháy. Lá số bạn cần nhất chữ **${schools.dieuHau.primaryStems.join(', ')}** để rạng rỡ.
• *Cùng Thông Bảo Giám* lấy đạo lý thiên nhiên làm gốc: vạn vật sinh trưởng đều cần âm dương Hàn - Nhiệt - Táo - Thấp điều hòa.
• Nhật chủ **${dm} (${dmElem})** sinh vào **${schools.dieuHau.seasonLabel}**, khí hậu bản mệnh mang đặc trưng: **${schools.dieuHau.climate}**. Để mệnh cục bừng sáng sinh cơ, Điều Hầu Dụng Thần cấp thiết nhất là **${schools.dieuHau.primaryStems.join(', ')}**.
• Hiện trạng nguyên cục: **${schools.dieuHau.status}**. ${schools.dieuHau.desc}`
        },
        {
          icon: '🏛️',
          heading: 'Luận Công Danh & Quý Khí Theo Điều Hầu',
          content: `💡 **Hiểu đơn giản:** Khi làm đúng ngành nghề hoặc ở môi trường mang khí chất của chữ **${schools.dieuHau.primaryStems[0]}**, bạn sẽ được cấp trên quý trọng và có quý nhân tương trợ.
• Trong Điều Hầu pháp, *"Đắc Điều Hầu giả quý, thất Điều Hầu giả trọc"*. Khi trong mệnh hoặc trong vận có mặt chữ **${schools.dieuHau.primaryStems[0]}**, khí chất con người trở nên thanh thoát, đi đến đâu cũng dễ gặp thời thế thuận lợi và quý nhân cấp cao nâng đỡ.
• Công việc phù hợp nhất là những ngành nghề mang tính chất của chữ **${schools.dieuHau.primaryStems[0]} (${CAN_ELEMENT[CAN.indexOf(schools.dieuHau.primaryStems[0])] || 'Dụng Thần'})**.`
        },
        {
          icon: '💰',
          heading: 'Luận Tiền Tài & Cơ Hội Thịnh Vượng Theo Mùa Khí',
          content: `💡 **Hiểu đơn giản:** Mùa màng ấm áp thì hoa thơm trái ngọt — hợp tác với đối tác có năng lượng Điều Hầu sẽ giúp đôi bên sinh tài lộc tự nhiên.
• Theo *Lan Giang Võng*, khi khí hậu trong Bát Tự được điều hòa ấm áp / mát mẻ vừa độ thì vạn vật đơm hoa kết trái — đó chính là lộc phú quý tự nhiên.
• Đương số nên ưu tiên hợp tác làm ăn với đối tác có Bát Tự vượng hành **${CAN_ELEMENT[CAN.indexOf(schools.dieuHau.primaryStems[0])] || 'Điều Hầu'}**, hoặc mở rộng đầu tư vào các tháng mùa mang năng lượng Điều Hầu này.`
        },
        {
          icon: '💞',
          heading: 'Luận Tình Cảm, Tâm Lý Nội Tâm & Hôn Nhân',
          content: `💡 **Hiểu đơn giản:** Khí hậu bản mệnh ảnh hưởng đến tính khí: mệnh nóng dễ bộc hỏa, mệnh lạnh hay trầm tư. Cân bằng năng lượng giúp đời sống vợ chồng luôn thấu cảm, ngọt ngào.
• Hàn - Nhiệt - Táo - Thấp ảnh hưởng trực tiếp đến cảm xúc tình yêu: mệnh thiên Nhiệt/Táo thường nồng nhiệt, thẳng thắn nhưng đôi lúc nóng vội; mệnh thiên Hàn/Thấp thường thâm trầm, sâu sắc nhưng đôi lúc hay suy tư.
• Bổ sung năng lượng của chữ **${schools.dieuHau.primaryStems.join(', ')}** trong không gian sống gia đình giúp đời sống vợ chồng luôn ấm áp, hài hòa và thấu cảm.`
        },
        {
          icon: '👶',
          heading: 'Luận Con Cái & Sinh Khí Hậu Thế',
          content: `💡 **Hiểu đơn giản:** Trụ Giờ (con cái) mang sinh khí ấm áp hay mát mẻ quyết định sự hòa thuận gia đình và phúc đức tuổi già.
• Trụ Giờ **${pillars.hour.can} ${pillars.hour.chi}** mang hành **${pillars.hour.canElement} / ${pillars.hour.chiElement}**. ${schools.dieuHau.primaryStems.includes(pillars.hour.can) || pillars.hour.tangCan.some(t => schools.dieuHau.primaryStems.includes(t.can)) ? `Rất quý giá khi chính Trụ Giờ (cung Con Cái) đã tàng chứa chữ Điều Hầu Dụng Thần! Điều này báo hiệu con cái sinh ra mang lại sinh khí ấm áp, may mắn và phúc lộc lớn cho cha mẹ.` : `Khi định hướng môi trường học tập hoặc đặt tên cho con cái, có thể ưu tiên bổ trợ thêm hành của chữ **${schools.dieuHau.primaryStems[0]}** để tăng cường phúc khí gia đình.`}`
        },
        {
          icon: '🌊',
          heading: 'Luận Đại Vận & Lưu Niên Theo Khí Hậu Tuế Vận',
          content: `💡 **Hiểu đơn giản:** Đại Vận hoặc năm nào mang đến chữ **${schools.dieuHau.primaryStems.join(', ')}** thì giống như "cây cỏ gặp mưa rào sau hạn", mọi khó khăn đều được tháo gỡ.
• Khi Đại Vận hoặc Lưu Niên đi tới các năm mang Thiên Can **${schools.dieuHau.primaryStems.join(', ')}** (như Bính, Đinh, Nhâm, Quý tùy mệnh), mọi bế tắc trước đó đều được tháo gỡ nhanh chóng.
• Năm **2026 Bính Ngọ** có Thiên Can **Bính Hỏa** cực sáng: ${schools.dieuHau.primaryStems.includes('Bính') || schools.dieuHau.primaryStems.includes('Đinh') ? 'đây chính là năm Đắc Điều Hầu rực rỡ nhất của bản mệnh!' : 'cần kết hợp Thủy/Kim điều tiết nhiệt độ để giữ sự cân bằng.'}`
        }
      ]
    };

    // ------------------------------------------------------------------------
    // TRƯỜNG PHÁI 4: MANH PHÁI MỆNH LÝ (CHỦ KHÁCH • THỂ DỤNG • TÁC CÔNG)
    // ------------------------------------------------------------------------
    const school4 = {
      id: 'manh-phai',
      title: '4. Trường Phái Manh Phái Mệnh Lý (Đoàn Kiến Nghiệp • Hạ Trọng Kỳ)',
      classic: 'Kinh điển: Manh Phái Mệnh Lý Thực Chiến, Kim Câu Quyết, Tử Bình Chân Thuyên Bản Nghĩa',
      badge: schools.manhPhai.tacCongList[0]?.type.split(' (')[0] || 'Chủ Khách Tác Công',
      easyTakeaway: `💡 **Đúc kết dễ hiểu theo Manh Phái:** Manh Phái là trường phái thực chiến kiếm tiền & quyền lực của các thầy mù trứ danh. Họ coi lá số như một cỗ máy: Bạn dùng công cụ gì (Nhật Chủ, Lộc, Ấn) ở bên mình để "bắt lấy" tiền tài và chức vụ ngoài xã hội? Lá số bạn tác công chủ yếu qua: **${schools.manhPhai.tacCongList[0]?.type || 'Chủ Khách Tác Công'}**. Càng làm việc đúng cơ chế này thì hiệu suất kiếm tiền càng cao vọt.`,
      easyActionCard: {
        careerWealth: `Nắm thực quyền và tạo ra dòng tiền lớn nhờ cơ chế ${schools.manhPhai.tacCongList[0]?.type || 'tác công hiệu quả'}; tiền đến từ năng lực giải quyết vấn đề thực tế.`,
        advantage: `Hiệu suất làm việc thực chiến rất cao, nhìn thẳng vào kết quả doanh số cụ thể thay vì lý thuyết suông.`,
        adviceDo: `Dùng chính sở trường ở Trụ Ngày / Trụ Giờ (Chủ vị) để thu nạp nguồn lực khách hàng và thị trường từ Trụ Năm / Trụ Tháng (Khách vị).`,
        adviceAvoid: `Không ôm đồm việc ngoài khả năng; tránh những xung đột, tranh chấp trực tiếp giữa Trụ Ngày và các trụ khác.`
      },
      sections: [
        {
          icon: '📜',
          heading: 'Luận Cấu Trúc Chủ Vị - Khách Vị & Hiệu Suất Làm Công (Tác Công)',
          content: `💡 **Hiểu đơn giản:** Bạn là "Chủ Vị" (Ngày/Giờ), xã hội là "Khách Vị" (Năm/Tháng). Cơ chế làm việc hiệu quả nhất là dùng chính công cụ sở trường của mình để thu nạp nguồn lực bên ngoài.
• Manh Phái nhìn thẳng vào **Cung Vị (Chủ - Khách)** và **Tác Công (Làm Công)**.
• **Khách Vị** là Trụ Năm (**${pillars.year.can} ${pillars.year.chi}**) & Trụ Tháng (**${pillars.month.can} ${pillars.month.chi}**); **Chủ Vị** là Trụ Ngày (**${pillars.day.can} ${pillars.day.chi}**) & Trụ Giờ (**${pillars.hour.can} ${pillars.hour.chi}**).
• Nhật Chủ, Ấn, Lộc, Thực Thương thuộc về **"Thể" (Công cụ của ta)**; Tài, Quan, Sát thuộc về **"Dụng" (Mục tiêu ta muốn chinh phục)**.
• Lá số này vận hành theo phương thức: ${schools.manhPhai.tacCongList.map(t => `**${t.type}** (${t.desc})`).join(' ')}`
        },
        {
          icon: '🏛️',
          heading: 'Luận Công Danh, Quyền Bính & Công Việc Thực Chiến',
          content: `💡 **Hiểu đơn giản:** Khi bạn giải quyết được bài toán khó cho cơ quan hoặc kiểm soát được rủi ro, bạn sẽ nắm trọn quyền điều hành thực tế.
• Trong Manh Phái, *"Chế Quan đắc Quan, Hóa Sát đắc Quyền"*.
• Xét Quan Sát (${sa.quanElem}) và Ấn Tinh (${sa.anElem}) giữa Khách Vị và Chủ Vị: ${interactions.canRelations.length + interactions.chiRelations.length > 0 ? `trong nguyên cục có sự liên kết qua **${[...interactions.canRelations, ...interactions.chiRelations].map(r => r.title).join('; ')}** — đây chính là đường dẫn năng lượng từ xã hội (Năm/Tháng) về bản thân (Ngày/Giờ).` : `các trụ đứng độc lập vững chãi, chủ về tự tay xây dựng quy trình chuyên môn riêng.`}
• Khi Thể ở Chủ Vị chế phục hoặc hợp lấy Tài/Quan ở Khách Vị, đương số nắm quyền điều hành thực tế rất mạnh.`
        },
        {
          icon: '💰',
          heading: 'Luận Tiền Tài & Phép "Lấy Tài" (Thủ Tài Chi Đạo)',
          content: `💡 **Hiểu đơn giản:** Có 3 cách kiếm tiền: dùng chất xám (Thực Thương sinh Tài), dùng năng lực quản trị (Chế Quan chế Tài), hoặc đón sóng lớn khi mở Kho Tài.
• Trong lá số này, hãy phát huy tối đa thực lực của **${pillars.day.chi}** và **${pillars.hour.chi}** tại Chủ Vị để thu nạp nguồn lực từ Trụ Tháng **${pillars.month.chi}**.
• Kiếm tiền thực chiến, tập trung vào mô hình tạo ra giá trị đo đếm được thay vì đầu cơ cảm tính.`
        },
        {
          icon: '💞',
          heading: 'Luận Cung Phu Thê & Tượng Pháp Hôn Nhân Manh Phái',
          content: `💡 **Hiểu đơn giản:** Nếu người bạn đời (Nhật Chi) cùng tham gia vào công việc làm ăn thì sẽ trở thành trợ thủ đắc lực giúp tài sản tăng nhanh gấp bội.
• ${schools.manhPhai.marriageNote}
• Theo khẩu quyết Manh Phái, nếu cung Phối Ngẫu (**${pillars.day.chi}**) tham gia vào cấu trúc **Làm Công chính** của bát tự (như Hợp Tài, Chế Sát, Sinh Ấn) thì người bạn đời là nhân tố không thể thiếu trong thành công của đương số.
• Nếu Nhật Chi gặp Hình/Xung với Nguyệt Chi hoặc Thời Chi thì cần chú ý dung hòa mối quan hệ giữa bạn đời và gia đình hai bên.`
        },
        {
          icon: '👶',
          heading: 'Luận Cung Tử Tức (Trụ Giờ) & Phúc Hậu Vận',
          content: `💡 **Hiểu đơn giản:** Trụ Giờ là "Cửa ngõ thu thành quả" của cả đời người; con cái có năng lực thực tiễn và giúp bạn gìn giữ tài sản.
• Trụ Giờ **${pillars.hour.can} ${pillars.hour.chi}** là "Môn Hộ" và là cung Con Cái.
• Trụ Giờ mang tượng **${hourStemTT} tọa ${hourBranchTT}**: con cái có năng lực thực tế, khi trưởng thành sẽ hỗ trợ đắc lực cho công việc hoặc quản lý tài sản của gia đình.`
        },
        {
          icon: '🌊',
          heading: 'Luận Ứng Kỳ Đại Vận & Lưu Niên Theo Manh Phái',
          content: `💡 **Hiểu đơn giản:** "Ứng Kỳ" là thời điểm các sự kiện lớn bùng nổ: năm nào có Thiên Can Địa Chi chạm đúng vào cơ chế tác công thì năm đó có bước ngoặt lớn về tiền bạc.
• Manh Phái trọng nhất chữ **"Ứng Kỳ"** (Thời điểm phát động tác công): nguyên cục có chữ gì đang chờ Hợp thì gặp Lưu Niên Xung sẽ ứng; nguyên cục có chữ nằm trong Mộ Khố thì gặp Hình - Xung sẽ mở kho.
• Đại vận **${curDV.can} ${curDV.chi}** và Lưu niên **2026 Bính Ngọ** kích hoạt trực tiếp trục **${curDV.chi} - Ngọ**, là thời điểm tác công mạnh mẽ về công việc và tài chính.`
        }
      ]
    };

    // ------------------------------------------------------------------------
    // TRƯỜNG PHÁI 5: TÂN PHÁI MỆNH LÝ (LÝ HÀM THẦN - BÁCH THẦN & NỘI NGOẠI)
    // ------------------------------------------------------------------------
    const school5 = {
      id: 'tan-phai',
      title: '5. Trường Phái Tân Phái Mệnh Lý (Lý Hàm Thần • Bách Thần Luận)',
      classic: 'Kinh điển: Bát Tự Dự Đoán Chân Tông, Bách Thần Luận, Lục Thân Nội Ngoại Môi Trường Luận',
      badge: `Không Vong: ${pillars.day.khongVong.join('-')}`,
      easyTakeaway: `💡 **Đúc kết dễ hiểu theo Tân Phái:** Tân Phái chia cuộc đời bạn làm 2 nửa rõ rệt: **Môi Trường Bên Trong** (năng lực bản thân, kỹ năng cốt lõi, gia đình, đồng nghiệp gần gũi) và **Môi Trường Bên Ngoài** (thị trường vĩ mô, khách hàng xa, cơ hội tương lai). Hiểu được điều này giúp bạn biết lúc nào nên thu mình bồi đắp kỹ năng, lúc nào nên bung ra ngoài để chiếm lĩnh thị trường.`,
      easyActionCard: {
        careerWealth: `Phân định rạch ròi giữa phát triển chuyên môn nội bộ (${pillars.month.can} - ${monthTT}) và mở rộng quan hệ đối ngoại (${pillars.year.can} - ${pillars.year.thapThanCan.name}).`,
        advantage: `Nắm bắt nhạy bén sự dịch chuyển của thời cuộc và nhận diện rõ đâu là nguồn lực nội tại, đâu là cơ hội ngoại cảnh.`,
        adviceDo: `Cân bằng giữa gia đình và sự nghiệp; tận dụng các năm kích hoạt Trụ Năm và Trụ Giờ để mở rộng thị phần.`,
        adviceAvoid: `Tránh mang áp lực và căng thẳng công việc ngoài xã hội về trút lên không gian gia đình nội bộ.`
      },
      sections: [
        {
          icon: '📜',
          heading: 'Luận Quy Luật Nguyệt Lệnh 50% & Không Vong Thực Luận',
          content: `💡 **Hiểu đơn giản:** Tháng sinh quyết định 50% nội lực ban đầu; các chữ lâm "Không Vong" (${pillars.day.khongVong.join('-')}) nhắc nhở bạn nên dựa vào thực lực tự thân thay vì trông chờ may rủi.
• ${schools.tanPhai.noiNgoai}
• ${schools.tanPhai.khongVongRule}
• Đây là điểm độc đáo của Tân Phái: giúp giải thích vì sao cùng một chữ nhưng ở vận này phát về nội lực (kỹ năng, gia đạo), sang vận khác lại phát về ngoại cảnh (thị trường, danh tiếng xã hội).`
        },
        {
          icon: '🏛️',
          heading: 'Luận Công Danh & Môi Trường Nội - Ngoại Nghề Nghiệp',
          content: `💡 **Hiểu đơn giản:** Trụ Tháng (${monthTT}) là môi trường nội bộ cơ quan; Trụ Năm (${pillars.year.thapThanCan.name}) là thị trường khách hàng bên ngoài. Bạn cần kết hợp cả hai để thành công bền vững.
• Theo **Bách Thần Luận**, Thiên Can Trụ Tháng (**${pillars.month.can} - ${monthTT}**) nằm ngay bên trái Nhật Chủ **${dm}**, đóng vai trò là **Môi Trường Nội Bộ Sự Nghiệp** (năng lực quản trị, đồng nghiệp trực tiếp); còn Trụ Năm (**${pillars.year.can} - ${pillars.year.thapThanCan.name}**) là **Môi Trường Ngoại Cảnh Lớn** (thị trường vĩ mô, đối tác xa).
• Sự phối hợp giữa **${pillars.year.thapThanCan.name}** và **${monthTT}** định hình lộ trình thăng tiến từ chuyên môn nội bộ ra thị trường rộng lớn.`
        },
        {
          icon: '💰',
          heading: 'Luận Tiền Tài: Tài Nội (Lương/Tích Lũy) vs Tài Ngoại (Đầu Tư/Kinh Doanh)',
          content: `💡 **Hiểu đơn giản:** "Tài Nội" là thu nhập cố định, "Tài Ngoại" là lợi nhuận từ đầu tư thêm bên ngoài. Trụ Giờ bên phải bạn đại diện cho khả năng tự kiến tạo dự án mới.
• Trong Tân Phái, vị trí Trái (Nội) - Phải (Ngoại) cho biết nguồn thu chính đến từ đâu: Trụ Giờ (**${pillars.hour.can} ${pillars.hour.chi}**) nằm bên phải Nhật Chủ đại diện cho khả năng mở rộng đầu tư, dự án phụ và tài sản hậu thiên do chính tay đương số kiến tạo.`
        },
        {
          icon: '💞',
          heading: 'Luận Phu Thê & Khí Trường Hôn Nhân Theo Tân Phái',
          content: `💡 **Hiểu đơn giản:** Cung Hôn Nhân chịu ảnh hưởng từ cả công việc (bên trái) lẫn con cái (bên phải); giữ được ranh giới rõ ràng sẽ giúp gia đạo luôn yên ấm.
• Nhật Chi **${pillars.day.chi}** chịu tác động từ hai phía: bên trái là Nguyệt Chi **${pillars.month.chi}** (gia đình lớn và công việc), bên phải là Thời Chi **${pillars.hour.chi}** (con cái và tương lai).
• Khi Nguyệt Chi và Thời Chi không kẹp xung Nhật Chi, hôn nhân có nền tảng ổn định cao; nếu có xung/hình thì cần chủ động giữ khoảng cách an toàn trước áp lực bên ngoài.`
        },
        {
          icon: '👶',
          heading: 'Luận Con Cái Theo Trục Thời Trụ',
          content: `💡 **Hiểu đơn giản:** Trụ Giờ quyết định duyên con cái; nếu lâm Tuần Không thì con cái tự lập sớm và có duyên đi học, lập nghiệp phương xa.
• Trụ Giờ **${pillars.hour.can} ${pillars.hour.chi}** quyết định trực tiếp duyên con cái.
• ${pillars.day.khongVong.includes(pillars.hour.chi) ? `Vì Chi Giờ **${pillars.hour.chi}** lâm Tuần Không của Trụ Ngày, theo Tân Phái con cái có tính cách độc lập rất sớm, có duyên đi du học hoặc lập nghiệp phương xa.` : `Chi Giờ **${pillars.hour.chi}** thực khí vững vàng, con cái gắn bó mật thiết và gần gũi với cha mẹ.`}`
        },
        {
          icon: '🌊',
          heading: 'Luận Đại Vận (Phân Định Tiên Thiên) & Lưu Niên (Ứng Kỳ Thực Tế)',
          content: `💡 **Hiểu đơn giản:** Đại Vận 10 năm tạo ra "thời thế", còn từng năm Lưu Niên biến thời thế đó thành kết quả thực tế ngoài đời.
• Tân Phái có khẩu quyết: *"Nguyên cục định thông tin, Đại vận định vượng suy, Lưu niên định ứng kỳ"*.
• Trong Đại vận **${curDV.can} ${curDV.chi}** (${curDV.ageFrom}–${curDV.ageTo} tuổi), cán cân vượng suy nghiêng về hành **${curDV.canElem} / ${curDV.chiElem}**, giúp các dự định ấp ủ trong nguyên cục có đủ điều kiện thực thi khi Lưu Niên kích hoạt.`
        }
      ]
    };

    // ------------------------------------------------------------------------
    // TRƯỜNG PHÁI 6: CỔ PHÁP NẠP ÂM TAM MỆNH & TƯỢNG PHÁP LỤC THÂN
    // ------------------------------------------------------------------------
    const school6 = {
      id: 'nap-am',
      title: '6. Trường Phái Cổ Pháp Nạp Âm & Tượng Pháp Tam Mệnh',
      classic: 'Kinh điển: Lý Hư Trung Mệnh Thư (Đường Triều), Lan Đài Diệu Tuyển, Tam Mệnh Thông Hội',
      badge: `${pillars.year.napAm.name} × ${pillars.day.napAm.name}`,
      easyTakeaway: `💡 **Đúc kết dễ hiểu theo Cổ Pháp Nạp Âm:** Đây là cách xem của thời Đường - Tống (trước cả Bát Tự Tử Bình). Bản mệnh bạn mang Nạp Âm **${pillars.year.napAm.name}** (${pillars.year.napAm.meaning}) kết hợp Trụ Ngày **${pillars.day.napAm.name}**. Hình tượng này cho thấy bạn có cốt cách thâm trầm, chiều sâu gốc rễ gia đình và được nhiều Cát Thần Quý Nhân âm thầm hộ trợ trong cuộc sống.`,
      easyActionCard: {
        careerWealth: `Tài sản tích lũy bền vững như rễ cây cắm sâu vào lòng đất; càng về hậu vận càng có cơ ngơi điền sản vững vàng.`,
        advantage: `Được hưởng phúc ấm tổ tiên và có quý khí bẩm sinh (${['year', 'month', 'day', 'hour'].flatMap(k => pillars[k].thanSat.map(t => t.name)).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3).join(', ') || 'Thiên Đức, Nguyệt Đức'}).`,
        adviceDo: `Gắn kết với nguồn cội gia đình, làm việc thiện tích đức và ưu tiên kết hợp với đối tác có nạp âm tương sinh.`,
        adviceAvoid: `Tránh lãng quên cội nguồn; thận trọng khi bước vào các năm có nạp âm tương khắc kịch liệt với nạp âm bản mệnh.`
      },
      sections: [
        {
          icon: '📜',
          heading: 'Luận Khí Tượng Nạp Âm Bốn Trụ (Niên • Nguyệt • Nhật • Thời)',
          content: `💡 **Hiểu đơn giản:** Nạp Âm là hình ảnh sinh động của năng lượng: Trụ Năm là cái gốc tổ tiên (${pillars.year.napAm.name}), Trụ Ngày là chính bạn (${pillars.day.napAm.name}). Gốc và ngọn hòa hợp thì đời người vững chãi.
• Cổ pháp Đường - Tống lấy **Nạp Âm 60 Hoa Giáp** làm hình tượng hoàn chỉnh của cả Can lẫn Chi:
• Trụ Năm là **${pillars.year.napAm.name}** (${pillars.year.napAm.meaning} - ${pillars.year.napAm.element}), Trụ Tháng là **${pillars.month.napAm.name}** (${pillars.month.napAm.meaning} - ${pillars.month.napAm.element}), Trụ Ngày là **${pillars.day.napAm.name}** (${pillars.day.napAm.meaning} - ${pillars.day.napAm.element}), Trụ Giờ là **${pillars.hour.napAm.name}** (${pillars.hour.napAm.meaning} - ${pillars.hour.napAm.element}).
• Sự giao hòa giữa **${pillars.year.napAm.name}** (Gốc tổ tiên) và **${pillars.day.napAm.name}** (Bản thân) tạo nên cốt cách vừa có chiều sâu truyền thống vừa có bản lĩnh tự lập.`
        },
        {
          icon: '🏛️',
          heading: 'Luận Công Danh & Quý Nhân Phù Trợ Qua Nạp Âm & Thần Sát',
          content: `💡 **Hiểu đơn giản:** Các ngôi sao Quý Nhân hội tụ giúp bạn mỗi khi gặp khúc quanh lớn đều có người tháo gỡ hoặc chỉ đường dẫn lối.
• Trong *Tam Mệnh Thông Hội*, Nạp Âm kết hợp cùng hệ thống **Quý Nhân & Cát Thần** (${['year', 'month', 'day', 'hour'].flatMap(k => pillars[k].thanSat.map(t => t.name)).filter((v, i, a) => a.indexOf(v) === i).join(', ') || 'Thiên Đức, Nguyệt Đức'}) cho thấy đương số có quý khí tự nhiên, khi gặp thử thách lớn đều có cơ duyên chuyển nguy thành an.`
        },
        {
          icon: '💰',
          heading: 'Luận Tiền Tài Theo Nạp Âm Sinh Khắc',
          content: `💡 **Hiểu đơn giản:** Nạp Âm tương sinh giúp tiền bạc tích lũy lâu bền, rất có lợi về việc mua sắm nhà cửa, điền sản dài hạn.
• Nạp âm Trụ Ngày (**${pillars.day.napAm.element}**) tương tác với Nạp âm Trụ Tháng (**${pillars.month.napAm.element}**) và Trụ Giờ (**${pillars.hour.napAm.element}**): trong Cổ pháp, Nạp âm Ngày khắc Nạp âm Tháng/Giờ gọi là *"Thực Tài Nạp Âm"*, được Nạp âm Năm/Tháng sinh gọi là *"Phúc Lộc Tư Thừa"*, đều lợi về tích lũy điền sản và tài vật bền lâu.`
        },
        {
          icon: '💞',
          heading: 'Luận Hợp Hôn & Tình Duyên Theo Nạp Âm Trụ Ngày - Năm',
          content: `💡 **Hiểu đơn giản:** Bạn hợp nhất với người bạn đời hoặc đối tác có Nạp Âm tương sinh hoặc đồng khí (${dung1} hoặc ${pillars.year.napAm.element}), giúp gia đình hòa thuận.
• Bản mệnh mang Nạp Âm **${pillars.year.napAm.name}** (${pillars.year.napAm.element}) và cung Ngày **${pillars.day.napAm.name}** (${pillars.day.napAm.element}). Trong tình duyên và hợp tác, đương số rất hợp với những người có Nạp Âm tương sinh hoặc đồng khí hỗ trợ (như hành **${dung1}** và **${ pillars.year.napAm.element }**), giúp gia đạo êm ấm thuận hòa.`
        },
        {
          icon: '👶',
          heading: 'Luận Con Cái & Hậu Vận Qua Nạp Âm Trụ Giờ',
          content: `💡 **Hiểu đơn giản:** Trụ Giờ mang Nạp Âm **${pillars.hour.napAm.name}** (${pillars.hour.napAm.meaning}) tượng trưng cho phúc trạch tuổi già và sự hiếu nghĩa của con cháu.
• Trụ Giờ mang Nạp Âm **${pillars.hour.napAm.name}** (${pillars.hour.napAm.meaning} - hành **${pillars.hour.napAm.element}**). Hình tượng **${pillars.hour.napAm.meaning}** tại cung Thời biểu trưng cho phúc trạch tuổi già và khí chất của thế hệ con cháu.`
        },
        {
          icon: '🌊',
          heading: 'Luận Vận Hạn Nạp Âm Lưu Niên (2026 Thiên Hà Thủy)',
          content: `💡 **Hiểu đơn giản:** Năm 2026 có Nạp Âm là "Nước Ngân Hà trên trời" (Thiên Hà Thủy); nước mưa làm dịu bớt khí nóng của mùa hè, đem lại cảm hứng sáng tạo và cơ hội mới.
• Năm **2026 Bính Ngọ** và **2027 Đinh Mùi** có Nạp Âm là **Thiên Hà Thủy (Nước Ngân Hà trên trời)**. Nước mưa từ trời cao rơi xuống tưới mát vạn vật: tương tác với Nạp Âm bản mệnh **${pillars.year.napAm.name}** và **${pillars.day.napAm.name}** giúp làm dịu bớt khí nóng của chữ Ngọ Hỏa, mang lại nguồn cảm hứng sáng tạo và quý nhân từ xa tới.`
        }
      ]
    };

    // ------------------------------------------------------------------------
    // THIẾT LẬP BẢNG CHẨN ĐOÁN TRỰC QUAN (VISUAL DASHBOARD) CHO CẢ 7 TRƯỜNG PHÁI
    // ------------------------------------------------------------------------
    const allThapThanNames = [
      pillars.year.thapThanCan.name,
      pillars.month.thapThanCan.name,
      pillars.hour.thapThanCan.name,
      ...['year', 'month', 'day', 'hour'].flatMap(k => pillars[k].tangCan.map(t => t.thapThan.name))
    ];
    const stemThapThanNames = [
      pillars.year.thapThanCan.name,
      pillars.month.thapThanCan.name,
      pillars.hour.thapThanCan.name
    ];

    // 1) Dashboard Phái 1 (Phù Ức & Bệnh Dược)
    school1.dashboard = {
      type: 'phu-uc',
      selfPartyPct: sa.selfPartyPct,
      otherPartyPct: sa.otherPartyPct,
      stateLabel: sa.state.split(' (')[0],
      benhElem: ky1,
      benhRole: `Kỵ Thần (${ky1}) — Gây mất cân bằng nguyên cục`,
      duocChinhElem: dung1,
      duocChinhRole: `Dụng Thần Số 1 (${dung1}) — Thuốc đặc trị cân bằng`,
      duocDanElem: hy1,
      duocDanRole: `Hỷ Thần Số 2 (${hy1}) — Thuốc dẫn tương sinh cho ${dung1}`,
      balanceScore: Math.min(96, Math.max(68, Math.round(100 - Math.abs(50 - sa.selfPartyPct) * 0.7)))
    };

    // 2) Dashboard Phái 2 (Cách Cục Pháp: Chấm điểm Thành Cách hay Phá Cách & Thuốc Cứu Cách)
    const coreStar = schools.cachCuc.coreStar;
    let phaCachIssue = 'Không phạm đại kỵ phá cách — Cấu trúc Nguyệt Lệnh thanh thuần, giữ vững căn cơ.';
    let cuuUngStar = `Phát huy Tướng Thần (${schools.cachCuc.tuongThan.split(' (')[0]}) để nâng tầm Cách Cục lên Thượng Đẳng.`;
    let isBroken = false;
    let isRescued = true;

    if (coreStar === 'Chính Quan' && stemThapThanNames.includes('Thương Quan')) {
      isBroken = true;
      isRescued = allThapThanNames.includes('Chính Ấn') || allThapThanNames.includes('Thiên Ấn') || allThapThanNames.includes('Chính Tài');
      phaCachIssue = '⚠️ Có dấu hiệu **"Thương Quan Kiến Quan"** (Sao Thương Quan lộ diện va chạm với Chính Quan Cách): dễ gặp thị phi lời nói hoặc mâu thuẫn với quy tắc cứng nhắc.';
      cuuUngStar = isRescued
        ? '✅ **Đã Có Thuốc Cứu Cách Trong Mệnh (Ấn Tinh / Tài Tinh):** Dùng sự điềm đạm của Ấn Tinh (bằng cấp, chữ Nhẫn) hoặc Tài Tinh (kết quả tài chính thực tế) để hóa giải Thương Quan, tạo thế **"Thương Quan Phối Ấn / Thông Quan Thành Cách"**!'
        : '🛠️ **Cần Bổ Khuyết Chữ Cứu Cách (Ấn Tinh & Tài Tinh):** Giữ thái độ khiêm nhường với cấp trên, lấy bằng cấp chuyên môn và hiệu quả doanh thu để bảo vệ chức vụ.';
    } else if (coreStar === 'Thực Thần' && stemThapThanNames.includes('Thiên Ấn')) {
      isBroken = true;
      isRescued = allThapThanNames.includes('Thiên Tài') || allThapThanNames.includes('Tỷ Kiên');
      phaCachIssue = '⚠️ Có dấu hiệu **"Kiêu Thần Đoạt Thực"** (Thiên Ấn kìm hãm Thực Thần): đôi lúc suy nghĩ đa nghi quá mức làm chậm khả năng biến ý tưởng thành hành động.';
      cuuUngStar = isRescued
        ? '✅ **Đã Có Thuốc Cứu Cách Trong Mệnh (Thiên Tài / Tỷ Kiếp):** Có sao Thiên Tài hoặc Tỷ Kiếp đứng ra chế Kiêu hộ Thực ("Dụng Tài Chế Ấn"), giúp bảo toàn lộc sáng tạo!'
        : '🛠️ **Cần Bổ Khuyết Chữ Cứu Cách (Thiên Tài - Hành ' + sa.taiElem + '):** Tập trung vào mục tiêu thương mại thực tế và làm việc cùng đội nhóm để giải phóng sức sáng tạo.';
    } else if ((coreStar === 'Chính Ấn' || coreStar === 'Thiên Ấn') && (stemThapThanNames.includes('Chính Tài') || stemThapThanNames.includes('Thiên Tài'))) {
      isBroken = true;
      isRescued = allThapThanNames.includes('Chính Quan') || allThapThanNames.includes('Thất Sát') || allThapThanNames.includes('Tỷ Kiên');
      phaCachIssue = '⚠️ Có dấu hiệu **"Tài Tinh Phá Ấn"** (Giằng co giữa lợi ích tiền bạc ngắn hạn và uy tín học thuật/nguyên tắc đạo đức).';
      cuuUngStar = isRescued
        ? '✅ **Đã Có Thuốc Cứu Cách Trong Mệnh (Quan Sát / Tỷ Kiếp):** Sao Quan Sát làm cầu nối **"Tài Sinh Quan ➔ Quan Sinh Ấn"**, biến tiền tài thành danh vị uy tín!'
        : '🛠️ **Cần Bổ Khuyết Chữ Cứu Cách (Quan Sát - Hành ' + sa.quanElem + '):** Luôn đặt pháp lý, danh dự và chữ Tín lên trên lợi nhuận tức thời.';
    } else if ((coreStar === 'Chính Tài' || coreStar === 'Thiên Tài') && (stemThapThanNames.includes('Kiếp Tài') || stemThapThanNames.includes('Tỷ Kiên'))) {
      isBroken = true;
      isRescued = allThapThanNames.includes('Chính Quan') || allThapThanNames.includes('Thất Sát') || allThapThanNames.includes('Thực Thần') || allThapThanNames.includes('Thương Quan');
      phaCachIssue = '⚠️ Có dấu hiệu **"Quần Tỷ Tranh Tài"** (Tỷ Kiếp lộ diện cạnh tranh với Tài Cách): dễ hao tiền vì bạn bè hoặc đối thủ cạnh tranh.';
      cuuUngStar = isRescued
        ? '✅ **Đã Có Thuốc Cứu Cách Trong Mệnh (Quan Sát Chế Tỷ / Thực Thương Hóa Tỷ Sinh Tài):** Có kỷ luật quản trị và chuyên môn sáng tạo giúp khóa chặt kho tiền!'
        : '🛠️ **Cần Bổ Khuyết Chữ Cứu Cách (Quan Sát & Thực Thương):** Minh bạch hợp đồng cổ phần, không cho vay mượn cảm tính.';
    }

    const cachScore = (!isBroken && schools.cachCuc.isTranspired) ? 92 : (!isBroken ? 86 : (isRescued ? 82 : 73));
    const cachGradeBadge = cachScore >= 88
      ? '🌟 Thượng Đẳng Thành Cách (Chân Thần Đắc Dụng)'
      : (cachScore >= 80 ? '✨ Trung Thượng Thành Cách (Có Cứu Ứng Thành Tựu)' : '🛠️ Tiên Phá Hậu Thành (Cần Đại Vận Phù Tướng)');

    school2.dashboard = {
      type: 'cach-cuc',
      cachName: schools.cachCuc.name,
      coreStar,
      isTranspired: schools.cachCuc.isTranspired,
      tuongThan: schools.cachCuc.tuongThan,
      kyThan: schools.cachCuc.kyThan,
      cachScore,
      cachGradeBadge,
      phaCachIssue,
      cuuUngStar
    };

    // 3) Dashboard Phái 3 (Điều Hầu Pháp: Đồng Hồ Đo Nhiệt Độ Hàn ↔ Nhiệt & Độ Ẩm Táo ↔ Thấp)
    const mChi = pillars.month.chi;
    const baseMonthTemp = { 'Hợi': 22, 'Tý': 15, 'Sửu': 20, 'Dần': 55, 'Mão': 60, 'Thìn': 52, 'Tỵ': 78, 'Ngọ': 88, 'Mùi': 80, 'Thân': 42, 'Dậu': 38, 'Tuất': 58 }[mChi] || 50;
    const firePct = sa.percentages['Hỏa'] || 0;
    const waterPct = sa.percentages['Thủy'] || 0;
    const woodPct = sa.percentages['Mộc'] || 0;
    const metalPct = sa.percentages['Kim'] || 0;
    const tempScore = Math.min(95, Math.max(10, Math.round(baseMonthTemp * 0.55 + (50 + (firePct + woodPct * 0.3 - waterPct - metalPct * 0.3)) * 0.45)));

    const dryBranches = ['Ngọ', 'Mùi', 'Tuất', 'Tỵ', 'Dần'];
    const wetBranches = ['Tý', 'Hợi', 'Thìn', 'Sửu', 'Thân'];
    const all4Chis = [pillars.year.chi, pillars.month.chi, pillars.day.chi, pillars.hour.chi];
    const wetCount = all4Chis.filter(c => wetBranches.includes(c)).length;
    const dryCount = all4Chis.filter(c => dryBranches.includes(c)).length;
    const moistureScore = Math.min(92, Math.max(12, Math.round(50 + (wetCount - dryCount) * 11 + (waterPct - firePct) * 0.35)));

    const tempLabel = tempScore >= 66 ? '🔥 Thiên Nóng (Nhiệt Khí Vượng — Cần Thủy/Thấp điều hòa)'
      : (tempScore <= 38 ? '❄️ Thiên Lạnh (Hàn Khí Vượng — Cần Bính/Đinh Hỏa sưởi ấm)' : '🌤️ Ôn Hòa Đắc Độ (Hàn Nhiệt Quân Bình)');
    const moistureLabel = moistureScore >= 64 ? '🌧️ Thiên Ẩm Nhuận (Thấp Khí Nhiều — Cần Hỏa/Táo sưởi khô)'
      : (moistureScore <= 38 ? '🏜️ Thiên Khô Táo (Táo Khí Nhiều — Cần Quý/Nhâm Thủy tưới nhuận)' : '💧 Nhuận Trạch Vừa Đủ (Táo Thấp Cân Bằng)');

    school3.dashboard = {
      type: 'dieu-hau',
      seasonLabel: schools.dieuHau.seasonLabel,
      climate: schools.dieuHau.climate,
      tempScore,
      tempLabel,
      moistureScore,
      moistureLabel,
      primaryStems: schools.dieuHau.primaryStems,
      foundInChart: schools.dieuHau.foundInChart,
      status: schools.dieuHau.status
    };

    // 4) Dashboard Phái 4 (Manh Phái Thực Chiến: Sơ Đồ Chủ Vị Bắt Khách Vị & Điểm Tác Công)
    const tacCongScore = Math.min(94, 76 + schools.manhPhai.tacCongList.length * 5 + (interactions.canRelations.length + interactions.chiRelations.length > 0 ? 4 : 0));
    school4.dashboard = {
      type: 'manh-phai',
      khachViPillars: [
        { label: 'Trụ Năm (Khách - Xã Hội Lớn)', canChi: `${pillars.year.can} ${pillars.year.chi}`, stars: `${pillars.year.thapThanCan.name} / ${pillars.year.tangCan[0].thapThan.name}` },
        { label: 'Trụ Tháng (Khách - Cổng Sự Nghiệp)', canChi: `${pillars.month.can} ${pillars.month.chi}`, stars: `${pillars.month.thapThanCan.name} / ${pillars.month.tangCan[0].thapThan.name}` }
      ],
      chuViPillars: [
        { label: 'Trụ Ngày (Chủ - Bản Thân & Vợ Chồng)', canChi: `${pillars.day.can} ${pillars.day.chi}`, stars: `Nhật Chủ ${dm} / ${pillars.day.tangCan[0].thapThan.name}` },
        { label: 'Trụ Giờ (Chủ - Tài Sản & Con Cái)', canChi: `${pillars.hour.can} ${pillars.hour.chi}`, stars: `${pillars.hour.thapThanCan.name} / ${pillars.hour.tangCan[0].thapThan.name}` }
      ],
      tacCongList: schools.manhPhai.tacCongList,
      tacCongScore,
      tacCongGrade: tacCongScore >= 86 ? '💎 Đại Tác Công • Khả Năng Nắm Quyền & Thu Tài Lớn' : '⚡ Tác Công Thực Chiến • Hiệu Suất Sinh Lời Vững Chắc'
    };

    // 5) Dashboard Phái 5 (Tân Phái Lý Hàm Thần: Đối Chiếu Môi Trường Nội [Trái] vs. Môi Trường Ngoại [Phải])
    const isInnerFav = [dung1, hy1].includes(pillars.month.canElement) || [dung1, hy1].includes(pillars.month.chiElement);
    const isOuterFav = [dung1, hy1].includes(pillars.hour.canElement) || [dung1, hy1].includes(pillars.hour.chiElement);
    const arenaVerdict = (isInnerFav && isOuterFav)
      ? '🌟 Song Toàn Nội - Ngoại: Bạn vừa giỏi quản trị bộ máy nội bộ vừa nhạy bén khai phá thị trường bên ngoài!'
      : (isInnerFav
        ? '🏛️ Ưu Thế Môi Trường Nội Bộ (Bên Trái Vượng Dụng/Hỷ): Rất mạnh khi nắm quyền quản lý cốt lõi trong tổ chức, làm chuyên gia sâu và phát triển từ gốc rễ gia đình/cơ quan.'
        : '🚀 Ưu Thế Môi Trường Bên Ngoài (Bên Phải Mở Rộng): Rất hợp bước ra thị trường lớn, mở thêm dự án đầu tư phụ (Tài Ngoại), làm thương mại tự do hoặc lập nghiệp phương xa.');

    school5.dashboard = {
      type: 'tan-phai',
      innerEnv: {
        title: '🏛️ Không Gian Nội Nhân (Bên Trái Nhật Chủ — Trụ Tháng)',
        canChi: `${pillars.month.can} ${pillars.month.chi}`,
        elems: `${pillars.month.canElement} / ${pillars.month.chiElement}`,
        stars: `${monthTT} & ${monthMainTT}`,
        roleDesc: 'Đại diện cho kỹ năng chuyên môn cốt lõi, môi trường nội bộ cơ quan, đồng nghiệp gần và nguồn thu nhập chính thức (Tài Nội).',
        isFav: isInnerFav
      },
      outerEnv: {
        title: '🌐 Không Gian Ngoại Nhân (Bên Phải Nhật Chủ — Trụ Giờ)',
        canChi: `${pillars.hour.can} ${pillars.hour.chi}`,
        elems: `${pillars.hour.canElement} / ${pillars.hour.chiElement}`,
        stars: `${hourStemTT} & ${hourBranchTT}`,
        roleDesc: 'Đại diện cho thị trường khách hàng rộng lớn, nghề tay trái, danh mục đầu tư bên ngoài (Tài Ngoại) và dự án hậu vận.',
        isFav: isOuterFav
      },
      dayKV: pillars.day.khongVong,
      arenaVerdict
    };

    // 6) Dashboard Phái 6 (Cổ Pháp Nạp Âm: Sơ Đồ Sinh Khắc 4 Tầng Nạp Âm [Gốc • Thân • Hoa • Quả])
    const genMap = { 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim', 'Kim': 'Thủy', 'Thủy': 'Mộc' };
    const ctrlMap = { 'Mộc': 'Thổ', 'Thổ': 'Thủy', 'Thủy': 'Hỏa', 'Hỏa': 'Kim', 'Kim': 'Mộc' };
    const evalNapAmLink = (elA, elB, labelA, labelB) => {
      if (elA === elB) return `🤝 ${labelA} (${elA}) đồng khí Tỷ Hòa với ${labelB} (${elB}): Nền tảng liên kết vững chãi, đồng lòng.`;
      if (genMap[elA] === elB) return `🌱 ${labelA} (${elA}) tương sinh thuận chiều cho ${labelB} (${elB}) ("Thượng sinh Hạ"): Phúc ấm chảy xuôi tự nhiên, được nâng đỡ lớn.`;
      if (genMap[elB] === elA) return `✨ ${labelB} (${elB}) sinh ngược lên ${labelA} (${elA}) ("Hạ sinh Thượng"): Hiếu thảo, biết bồi đắp ngược lại cho cội nguồn.`;
      if (ctrlMap[elA] === elB) return `⚡ ${labelA} (${elA}) chế ước ${labelB} (${elB}) ("Thực Tài Nạp Âm"): Rèn luyện qua kỷ luật để thu nạp tài sản thực chất.`;
      return `🔄 ${labelB} (${elB}) kích phát ${labelA} (${elA}): Thúc đẩy tự lực cánh sinh và đổi mới vượt lên.`;
    };

    school6.dashboard = {
      type: 'nap-am',
      stages: [
        { stage: '🌱 1. Gốc Tổ Tiên (Trụ Năm)', canChi: `${pillars.year.can} ${pillars.year.chi}`, napAm: pillars.year.napAm.name, meaning: pillars.year.napAm.meaning, elem: pillars.year.napAm.element },
        { stage: '🌿 2. Thân Sự Nghiệp (Trụ Tháng)', canChi: `${pillars.month.can} ${pillars.month.chi}`, napAm: pillars.month.napAm.name, meaning: pillars.month.napAm.meaning, elem: pillars.month.napAm.element },
        { stage: '🌸 3. Hoa Bản Mệnh (Trụ Ngày)', canChi: `${pillars.day.can} ${pillars.day.chi}`, napAm: pillars.day.napAm.name, meaning: pillars.day.napAm.meaning, elem: pillars.day.napAm.element },
        { stage: '🍎 4. Quả Hậu Vận (Trụ Giờ)', canChi: `${pillars.hour.can} ${pillars.hour.chi}`, napAm: pillars.hour.napAm.name, meaning: pillars.hour.napAm.meaning, elem: pillars.hour.napAm.element }
      ],
      links: [
        evalNapAmLink(pillars.year.napAm.element, pillars.month.napAm.element, 'Nạp Âm Năm', 'Nạp Âm Tháng'),
        evalNapAmLink(pillars.month.napAm.element, pillars.day.napAm.element, 'Nạp Âm Tháng', 'Nạp Âm Ngày'),
        evalNapAmLink(pillars.day.napAm.element, pillars.hour.napAm.element, 'Nạp Âm Ngày', 'Nạp Âm Giờ')
      ]
    };

    // ------------------------------------------------------------------------
    // TRƯỜNG PHÁI 7: TƯỢNG PHÁP TỰ NHIÊN (BỨC TRANH PHONG CẢNH 8 CHỮ BÁT TỰ)
    // ------------------------------------------------------------------------
    const STEM_NATURE_IMAGE = {
      'Giáp': { icon: '🌲', name: 'Cây Đại Thụ Chọc Trời', desc: 'Rừng gỗ lớn che chở, vươn thẳng lên bầu trời' },
      'Ất':   { icon: '🌿', name: 'Hoa Cỏ & Dây Leo Mùa Xuân', desc: 'Thảm cỏ xanh, vườn hoa mềm mại uyển chuyển' },
      'Bính': { icon: '☀️', name: 'Mặt Trời Rực Rỡ', desc: 'Ánh dương chiếu sáng và sưởi ấm muôn loài' },
      'Đinh': { icon: '🕯️', name: 'Ánh Sao Đêm & Ngọn Lửa Ấm', desc: 'Ngọn hải đăng soi đường, lửa luyện kim tinh xảo' },
      'Mậu':  { icon: '⛰️', name: 'Núi Cao & Đê Lớn', desc: 'Dãy núi hùng vĩ, bức tường thành kiên cố' },
      'Kỷ':   { icon: '🌾', name: 'Đồng Ruộng Màu Mỡ', desc: 'Đất vườn phì nhiêu nuôi dưỡng cây trái' },
      'Canh': { icon: '⚔️', name: 'Khoáng Thạch & Kiếm Báu', desc: 'Quặng sắt thép, lưỡi búa rèn đúc sắc bén' },
      'Tân':  { icon: '💎', name: 'Châu Ngọc & Kim Cương', desc: 'Trang sức vàng ròng, viên ngọc quý lấp lánh' },
      'Nhâm': { icon: '🌊', name: 'Sông Lớn & Đại Dương', desc: 'Dòng trường giang cuồn cuộn chảy ra biển lớn' },
      'Quý':  { icon: '🌧️', name: 'Mưa Xuân & Suối Nguồn', desc: 'Giọt sương mai, cơn mưa lành tưới mát vạn vật' }
    };

    const BRANCH_NATURE_IMAGE = {
      'Tý':   { icon: '🌌', name: 'Suối Ngầm Đêm Đông (Thuần Thủy)', desc: 'Dòng nước trong vắt lúc nửa đêm' },
      'Sửu':  { icon: '❄️', name: 'Đất Ẩm Cuối Đông & Kho Vàng (Kim Khố)', desc: 'Bờ đất lạnh chứa mỏ khoáng sản quý' },
      'Dần':  { icon: '🌅', name: 'Rừng Đại Ngàn Đầu Xuân (Hỏa Mộc Sinh)', desc: 'Rừng cây lớn đón bình minh ấm áp' },
      'Mão':  { icon: '🌸', name: 'Vườn Hoa Thảo Nguyên Giữa Xuân', desc: 'Trăm hoa đua nở trong gió xuân' },
      'Thìn': { icon: '🐉', name: 'Đầm Lầy Phì Nhiêu & Hồ Chứa Nước (Thủy Khố)', desc: 'Thung lũng màu mỡ tích tụ mạch nước lớn' },
      'Tỵ':   { icon: '🔆', name: 'Nắng Sớm Đầu Hạ & Lò Luyện Kim', desc: 'Khí ấm lan tỏa, con đường giao thương tấp nập' },
      'Ngọ':  { icon: '🔥', name: 'Nắng Đỉnh Ngọ Giữa Trưa Hè (Thuần Hỏa)', desc: 'Ánh sáng rực rỡ nhất giữa bầu trời phương Nam' },
      'Mùi':  { icon: '🌻', name: 'Đồi Nắng Cuối Hạ & Vườn Cây (Mộc Khố)', desc: 'Vườn cây trái chín ngọt dưới nắng chiều' },
      'Thân': { icon: '🏔️', name: 'Mỏ Kim Loại & Đầu Nguồn Sông Lớn', desc: 'Vách núi đá chứa mạch nước ngầm' },
      'Dậu':  { icon: '🪙', name: 'Kho Châu Báu Tinh Xảo Giữa Thu', desc: 'Thỏi vàng ròng và ngọc quý đã mài giũa' },
      'Tuất': { icon: '🌋', name: 'Núi Đá Khô & Kho Lửa Ngầm (Hỏa Khố)', desc: 'Đỉnh núi cao cất giữ ngọn lửa văn minh' },
      'Hợi':  { icon: '🌊', name: 'Biển Hồ Mênh Mông Đầu Đông', desc: 'Mặt hồ sâu thẳm nuôi dưỡng mầm cây mùa xuân' }
    };

    const dmImg = STEM_NATURE_IMAGE[dm] || STEM_NATURE_IMAGE['Giáp'];
    const mChiImg = BRANCH_NATURE_IMAGE[pillars.month.chi] || BRANCH_NATURE_IMAGE['Dần'];
    const dChiImg = BRANCH_NATURE_IMAGE[pillars.day.chi] || BRANCH_NATURE_IMAGE['Tý'];
    const brushMap = {
      'Mộc': '🌳 Thêm rừng cây xanh mát và luồng gió xuân (Hành Mộc)',
      'Hỏa': '☀️ Thêm ánh nắng Mặt Trời rực rỡ sưởi ấm (Hành Hỏa)',
      'Thổ': '⛰️ Thêm dãy núi vững chãi và bờ đê màu mỡ (Hành Thổ)',
      'Kim': '💎 Thêm lưỡi kiếm báu chạm khắc và mỏ khoáng sản (Hành Kim)',
      'Thủy': '🌊 Thêm dòng suối mát lành và mưa xuân tưới tắm (Hành Thủy)'
    };

    const landscapeTiles = ['year', 'month', 'day', 'hour'].map(k => {
      const p = pillars[k];
      const sImg = STEM_NATURE_IMAGE[p.can] || STEM_NATURE_IMAGE['Giáp'];
      const bImg = BRANCH_NATURE_IMAGE[p.chi] || BRANCH_NATURE_IMAGE['Tý'];
      return {
        pillarLabel: p.label.split(' (')[0],
        isDay: k === 'day',
        can: p.can,
        canElem: p.canElement,
        stemIcon: sImg.icon,
        stemName: sImg.name,
        chi: p.chi,
        chiElem: p.chiElement,
        branchIcon: bImg.icon,
        branchName: bImg.name
      };
    });

    const school7 = {
      id: 'tuong-phap',
      title: '7. Trường Phái Tượng Pháp Tự Nhiên (Bức Tranh Phong Cảnh 8 Chữ Bát Tự)',
      classic: 'Kinh điển: Trích Thiên Tủy Hình Khí Luận, Cùng Thông Bảo Giám Tự Nhiên Tượng Pháp, Cổ Kim Độc Tượng Bí Quyết',
      badge: `${dmImg.icon} ${dm} (${dmImg.name.split(' ')[0]} ${dmImg.name.split(' ')[1]}) giữa ${schools.dieuHau.seasonLabel.split(' (')[0]}`,
      easyTakeaway: `💡 **Đúc kết dễ hiểu theo Tượng Pháp Tự Nhiên:** Không cần nhớ bất kỳ thuật ngữ khó nào! Hãy hình dung lá số 8 chữ của bạn là một **Bức Tranh Phong Cảnh Thiên Nhiên**: Nhân vật trung tâm (bản thân bạn) là **${dmImg.icon} ${dm} ${dmElem} — ${dmImg.name}**, đang tọa trên nền đất **${dChiImg.icon} ${pillars.day.chi} (${dChiImg.name})** giữa khung cảnh **${mChiImg.icon} ${schools.dieuHau.seasonLabel} (${mChiImg.name})**. Bức tranh cuộc đời bạn sẽ đẹp rực rỡ và phú quý nhất khi được tô điểm thêm **${brushMap[dung1]}**!`,
      easyActionCard: {
        careerWealth: `Bức tranh của bạn tỏa sáng nhất khi đặt vào không gian công việc mang hình tượng **${brushMap[dung1]}** và **${brushMap[hy1]}**.`,
        advantage: `Nhân vật trung tâm **${dmImg.name}** có khí chất tự nhiên rất rõ nét: ${dmImg.desc.toLowerCase()}, tạo sức hút riêng biệt trong tập thể.`,
        adviceDo: `Bố trí không gian làm việc, tranh treo tường và phong cách sống tái hiện đúng nét chấm phá **${brushMap[dung1]}**.`,
        adviceAvoid: `Tránh những môi trường làm bức tranh bản mệnh bị mất cân bằng bởi sự quá đà của hành **${ky1}**.`
      },
      dashboard: {
        type: 'tuong-phap',
        landscapeTitle: `🏞️ Bức Tranh Thiên Nhiên Của Bạn: "${dmImg.name} Giữa ${mChiImg.name}"`,
        centerHero: `${dmImg.icon} Nhân vật trung tâm (Nhật Chủ ${dm}): ${dmImg.name} — ${dmImg.desc}`,
        seasonBackdrop: `${mChiImg.icon} Bối cảnh mùa sinh (Tháng ${pillars.month.chi}): ${mChiImg.name} — ${mChiImg.desc}`,
        finishingBrush: `🎨 Nét bút hoàn mỹ cần thêm vào bức tranh: ${brushMap[dung1]} & ${brushMap[hy1]}`,
        tiles: landscapeTiles
      },
      sections: [
        {
          icon: '🏞️',
          heading: 'Luận Toàn Cảnh Bức Tranh Thiên Nhiên 8 Chữ (Tầng Trời & Tầng Đất)',
          content: `💡 **Hiểu đơn giản:** 4 chữ Thiên Can phía trên là "Bầu Trời & Khí Tượng", 4 chữ Địa Chi phía dưới là "Địa Hình & Mùa Màng".
• **Tầng Trời (4 Thiên Can):** Gồm **${pillars.year.can}** (${STEM_NATURE_IMAGE[pillars.year.can]?.name}), **${pillars.month.can}** (${STEM_NATURE_IMAGE[pillars.month.can]?.name}), tâm điểm là bản thân bạn **${dm}** (**${dmImg.name}**), và **${pillars.hour.can}** (${STEM_NATURE_IMAGE[pillars.hour.can]?.name}).
• **Tầng Đất (4 Địa Chi):** Trải dài từ **${pillars.year.chi}** (${BRANCH_NATURE_IMAGE[pillars.year.chi]?.name}), qua trung tâm mùa sinh **${pillars.month.chi}** (**${mChiImg.name}**), nền nhà **${pillars.day.chi}** (**${dChiImg.name}**) đến hậu phương **${pillars.hour.chi}** (${BRANCH_NATURE_IMAGE[pillars.hour.chi]?.name}).
• **Thẩm định bức tranh:** Hình tượng **${dmImg.name}** đứng trên **${dChiImg.name}** tạo nên khí thế sống động; khi bổ sung thêm **${brushMap[dung1]}**, toàn bộ bức tranh sẽ đạt cảnh giới *"Sơn thủy hữu tình, vạn vật sinh sôi"*.`
        },
        {
          icon: '🏛️',
          heading: 'Luận Công Danh & Vị Thế Xã Hội Qua Hình Tượng Tự Nhiên',
          content: `💡 **Hiểu đơn giản:** Cây lớn thì làm rường cột, sông lớn thì chở thuyền buôn, mặt trời thì chiếu sáng dẫn đường — hiểu đúng hình tượng của mình sẽ chọn đúng vị trí tỏa sáng.
• Với bản chất là **${dmImg.name}** (${dm} ${dmElem}), giá trị lớn nhất bạn mang lại cho xã hội là: **${dmImg.desc}**.
• Khi bước vào môi trường nghề nghiệp có yếu tố **${dung1}** (${ELEMENT_CAREER_GUIDE[dung1]?.industries.split(',')[0]}), hình tượng của bạn được đặt đúng "long mạch", giúp danh tiếng và chức vụ thăng tiến tự nhiên.`
        },
        {
          icon: '💰',
          heading: 'Luận Tài Lộc & Kho Tàng Tự Nhiên Trong Bức Tranh',
          content: `💡 **Hiểu đơn giản:** Trong bức tranh tự nhiên, nơi nào có nước chảy êm hòa, đất đai màu mỡ và kho tàng ẩn chứa thì nơi đó kết tụ tiền tài.
• Hành Tài Lộc của bạn là **${sa.taiElem}** (chiếm **${sa.percentages[sa.taiElem]}%** trong bức tranh), nguồn sinh Tài là **${sa.thucElem}** (**${sa.percentages[sa.thucElem]}%**).
• Bí quyết kích hoạt tài lộc theo Tượng Pháp: hãy đặt trên bàn làm việc hoặc trong nhà hình ảnh/vật phẩm biểu trưng cho **${brushMap[dung1]}** để dẫn mạch sinh khí trực tiếp về Chủ vị.`
        },
        {
          icon: '💞',
          heading: 'Luận Tình Duyên & Sự Hòa Hợp Của "Nền Đất Hôn Nhân"',
          content: `💡 **Hiểu đơn giản:** Nhật Chủ (${dm}) là bạn, còn Nhật Chi (${pillars.day.chi}) là mảnh đất dưới chân bạn (người bạn đời). Cây hợp đất, ngọc hợp khay thì vợ chồng hạnh phúc.
• Bạn là **${dmImg.name}** tọa trên mảnh đất **${dChiImg.name}** (${pillars.day.chi} - hành ${pillars.day.chiElement}).
• Sự kết hợp giữa **${dmImg.name}** và **${dChiImg.name}** cho thấy đời sống hôn nhân của bạn cần sự ấm áp, tôn trọng cá tính tự nhiên của nhau và dùng năng lượng **${dung1}** làm chất keo gắn kết.`
        },
        {
          icon: '👶',
          heading: 'Luận Con Cái & Cảnh Sắc Hoàng Hôn Ấm Áp (Trụ Giờ)',
          content: `💡 **Hiểu đơn giản:** Trụ Giờ (${pillars.hour.can} ${pillars.hour.chi}) là góc bên phải của bức tranh — tượng trưng cho vườn cây trái lúc chiều thu và thế hệ con cháu.
• Góc Trụ Giờ hiện hình ảnh **${STEM_NATURE_IMAGE[pillars.hour.can]?.icon} ${STEM_NATURE_IMAGE[pillars.hour.can]?.name}** trên nền **${BRANCH_NATURE_IMAGE[pillars.hour.chi]?.icon} ${BRANCH_NATURE_IMAGE[pillars.hour.chi]?.name}**.
• Đây là hình ảnh sinh cơ nối tiếp vững vàng, báo hiệu con cái có bản sắc riêng và hậu vận của bạn thanh thản, sum vầy.`
        },
        {
          icon: '🌊',
          heading: 'Luận Sự Biến Đổi Bốn Mùa Khi Đi Qua Các Đại Vận & Năm 2026',
          content: `💡 **Hiểu đơn giản:** Bức tranh gốc là phong cảnh cố định, còn Đại Vận và Năm Lưu Niên là "Thời tiết 4 mùa" thổi qua bức tranh đó.
• Đại vận hiện tại **${curDV.can} ${curDV.chi}** mang khí tượng **${STEM_NATURE_IMAGE[curDV.can]?.name}** và **${BRANCH_NATURE_IMAGE[curDV.chi]?.name}** đi vào bức tranh mệnh cục.
• Đặc biệt năm **2026 Bính Ngọ** mang hình ảnh **☀️ Mặt Trời Giữa Trưa Hè Rực Lửa**: hãy chủ động điều tiết ánh sáng và độ ẩm bằng hành **${dung1}** để bức tranh cuộc đời trong năm 2026 luôn tươi tốt, rạng ngời!`
        }
      ]
    };

    return [school1, school2, school3, school4, school5, school6, school7];
  }

  /**
   * ==========================================================================
   * 1B. BẢNG HỢP THAM & ĐỒNG THUẬN 7 TRƯỜNG PHÁI BÁT TỰ (MULTI-SCHOOL CONSENSUS)
   *     Giải đáp rõ: Tại sao mỗi phái chọn Dụng Thần khác nhau? Khi nào dùng phái nào?
   *     Đâu là "Ngũ Hành Giao Thoa Vàng" được nhiều trường phái ủng hộ nhất?
   * ==========================================================================
   */
  function generateBaziSchoolsConsensus(bazi) {
    if (!bazi) return null;
    const { pillars, strengthAnalysis: sa, schools } = bazi;
    const dung1 = schools.phuUc.dungSingle || schools.phuUc.dungThan[0];
    const hy1 = schools.phuUc.hySingle || schools.phuUc.hyThan[0];
    const ky1 = schools.phuUc.kySingle || schools.phuUc.kyThan[0];
    const dhStems = schools.dieuHau.primaryStems || [];
    const dhElems = [...new Set(dhStems.map(s => CAN_ELEMENT[CAN.indexOf(s)]).filter(Boolean))];

    // Map Cách Cục Tướng Thần sang Ngũ Hành ưu tiên
    const coreStar = schools.cachCuc.coreStar;
    let cachFavElem = dung1;
    if (coreStar === 'Chính Quan' || coreStar === 'Thất Sát') cachFavElem = sa.anElem;
    else if (coreStar === 'Chính Ấn' || coreStar === 'Thiên Ấn') cachFavElem = sa.quanElem;
    else if (coreStar === 'Thực Thần' || coreStar === 'Thương Quan') cachFavElem = sa.taiElem;
    else if (coreStar === 'Chính Tài' || coreStar === 'Thiên Tài') cachFavElem = sa.thucElem;

    // Tính điểm đồng thuận Ngũ Hành qua cả 7 trường phái
    const elemVotes = { 'Mộc': 0, 'Hỏa': 0, 'Thổ': 0, 'Kim': 0, 'Thủy': 0 };
    const elemReasons = { 'Mộc': [], 'Hỏa': [], 'Thổ': [], 'Kim': [], 'Thủy': [] };

    const addVote = (el, pts, reason) => {
      if (!el || elemVotes[el] === undefined) return;
      elemVotes[el] += pts;
      if (reason && !elemReasons[el].includes(reason)) elemReasons[el].push(reason);
    };

    // 1. Phù Ức & Bệnh Dược (Trọng số cao nhất cho cân bằng tổng thể)
    addVote(dung1, 35, 'Phù Ức Dụng Thần Số 1');
    addVote(hy1, 22, 'Phù Ức Hỷ Thần Số 2');
    // 2. Cách Cục Pháp
    addVote(cachFavElem, 18, `Tướng Thần bảo vệ ${schools.cachCuc.name.split(' (')[0]}`);
    // 3. Điều Hầu Pháp
    if (dhElems[0]) addVote(dhElems[0], 20, `Điều Hầu Thượng Dụng (${dhStems[0]})`);
    if (dhElems[1]) addVote(dhElems[1], 10, `Điều Hầu Thứ Dụng (${dhStems[1] || ''})`);
    // 4. Manh Phái & Tân Phái & Tượng Pháp
    addVote(dung1, 15, 'Tượng Pháp & Tân Phái Khí Trường');
    // 5. Cổ Pháp Nạp Âm (Tương sinh cho Nạp Âm Ngày/Năm)
    const genForDayNapAm = Object.keys({ 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim', 'Kim': 'Thủy', 'Thủy': 'Mộc' })
      .find(k => ({ 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim', 'Kim': 'Thủy', 'Thủy': 'Mộc' })[k] === pillars.day.napAm.element) || dung1;
    addVote(genForDayNapAm, 10, `Tương sinh Nạp Âm ${pillars.day.napAm.name}`);

    const sortedConsensus = Object.entries(elemVotes)
      .sort((a, b) => b[1] - a[1])
      .map(([el, score]) => ({
        element: el,
        score: Math.min(99, score),
        reasons: elemReasons[el]
      }));

    const goldConsensus = sortedConsensus[0];
    const silverConsensus = sortedConsensus[1];

    const schoolMatrixRows = [
      {
        id: 'phu-uc',
        icon: '⚖️',
        name: '1. Phù Ức & Bệnh Dược',
        classic: 'Trích Thiên Tủy',
        coreLens: 'Cân bằng Mạnh / Yếu (Đông Y bắt mạch cơ thể)',
        myDiagnosis: `${sa.state.split(' (')[0]} (${sa.selfPartyPct}% Đồng đảng)`,
        keyRemedy: `Dụng: Hành ${dung1} • Hỷ: Hành ${hy1}`,
        whenToUse: 'Dùng khi chọn **Màu sắc, Đồ ăn, Hướng nhà, Dưỡng sinh sức khỏe & Giữ tâm lý cân bằng** hàng ngày.'
      },
      {
        id: 'cach-cuc',
        icon: '🏛️',
        name: '2. Cách Cục Cổ Điển',
        classic: 'Tử Bình Chân Thuyên',
        coreLens: 'Định vị Đẳng cấp Xã hội & Chuyên môn từ Tháng Sinh',
        myDiagnosis: schools.cachCuc.name,
        keyRemedy: `Tướng Thần: ${schools.cachCuc.tuongThan.split(' (')[0]} (Hành ${cachFavElem})`,
        whenToUse: 'Dùng khi **Chọn ngành nghề cốt lõi, Xây dựng thương hiệu cá nhân & Lộ trình thăng chức** dài hạn.'
      },
      {
        id: 'dieu-hau',
        icon: '🌡️',
        name: '3. Điều Hầu Khí Hậu',
        classic: 'Cùng Thông Bảo Giám',
        coreLens: 'Điều hòa Nhiệt độ Hàn • Nhiệt • Táo • Thấp theo mùa sinh',
        myDiagnosis: `${schools.dieuHau.seasonLabel.split(' (')[0]} (${schools.dieuHau.status.split(' (')[0]})`,
        keyRemedy: `Cần chữ: ${dhStems.join(' • ')} (Hành ${dhElems.join('/')})`,
        whenToUse: 'Dùng khi **Cải tạo không gian sống (Ánh sáng/Cây/Nước), Chọn vùng đất lập nghiệp & Chữa trầm cảm/nóng nảy**.'
      },
      {
        id: 'manh-phai',
        icon: '⚡',
        name: '4. Manh Phái Thực Chiến',
        classic: 'Đoàn Kiến Nghiệp • Hạ Trọng Kỳ',
        coreLens: 'Chủ Vị (Ngày/Giờ) dùng công cụ gì để bắt Tài/Quan ở Khách Vị',
        myDiagnosis: schools.manhPhai.tacCongList[0]?.type || 'Chủ Khách Tác Công',
        keyRemedy: `Phát huy Chủ Vị (${pillars.day.chi} – ${pillars.hour.chi})`,
        whenToUse: 'Dùng khi **Kinh doanh thực chiến, Đàm phán thương vụ lớn, Mở kho tiền & Bắt đúng năm Ứng Kỳ phát tài**.'
      },
      {
        id: 'tan-phai',
        icon: '🧭',
        name: '5. Tân Phái Bách Thần',
        classic: 'Lý Hàm Thần',
        coreLens: 'Phân định Môi trường Nội (Bên trái) vs. Ngoại (Bên phải) & Không Vong',
        myDiagnosis: `Không Vong Ngày: ${pillars.day.khongVong.join(' – ')}`,
        keyRemedy: `Trái (${pillars.month.can} ${pillars.month.chi}) ↔ Phải (${pillars.hour.can} ${pillars.hour.chi})`,
        whenToUse: 'Dùng khi quyết định **Nên làm quản lý nội bộ (Tài Nội) hay bung ra mở rộng thị trường/đầu tư phụ (Tài Ngoại)**.'
      },
      {
        id: 'nap-am',
        icon: '🐉',
        name: '6. Cổ Pháp Nạp Âm',
        classic: 'Tam Mệnh Thông Hội',
        coreLens: 'Hình tượng 60 Hoa Giáp (Gốc Tổ Tiên ↔ Hoa Bản Mệnh)',
        myDiagnosis: `${pillars.year.napAm.name} × ${pillars.day.napAm.name}`,
        keyRemedy: `Hành ${genForDayNapAm} & ${pillars.day.napAm.element} (Quý Nhân Độ Mệnh)`,
        whenToUse: 'Dùng khi **Xem phúc đức dòng họ, Chọn tuổi hợp tác/kết hôn sâu xa & Nuôi dưỡng phúc phần hậu vận**.'
      },
      {
        id: 'tuong-phap',
        icon: '🏞️',
        name: '7. Tượng Pháp Tự Nhiên',
        classic: 'Trích Thiên Tủy Hình Khí',
        coreLens: 'Biến 8 chữ thành Bức Tranh Phong Cảnh Thiên Nhiên sống động',
        myDiagnosis: `Nhật chủ ${pillars.day.can} (${pillars.day.canElement}) giữa ${schools.dieuHau.seasonLabel.split(' (')[0]}`,
        keyRemedy: `Nét bút bổ khuyết: Hành ${dung1} & ${hy1}`,
        whenToUse: 'Dùng để **Hiểu trực quan bản thân trong 1 phút mà không cần nhớ bất kỳ thuật ngữ mệnh lý nào**!'
      }
    ];

    return {
      goldConsensus,
      silverConsensus,
      dung1,
      hy1,
      ky1,
      dhStems,
      dhElems,
      cachFavElem,
      schoolMatrixRows,
      whyDifferentExplanation: `Trong y học, một người vừa có thể cần **thuốc bổ thể lực (Phù Ức: Hành ${dung1})**, vừa cần **máy điều hòa chống lạnh/nóng theo mùa (Điều Hầu: Chữ ${dhStems.join(', ')})**, lại vừa cần **bảo vệ tấm bằng nghề nghiệp để đi làm (Cách Cục: ${schools.cachCuc.name.split(' (')[0]})**. Vì vậy các trường phái **KHÔNG HỀ MÂU THUẪN NHAU** mà bổ sung cho nhau ở từng khía cạnh đời sống!`
    };
  }

  /**
   * ==========================================================================
   * 2. LUẬN GIẢI CHUYÊN SÂU 4 TRƯỜNG PHÁI TỬ VI LỚN (6 MỤC / TRƯỜNG PHÁI)
   * ==========================================================================
   */
  function generateTuViSchoolsDeep(tuvi, bazi) {
    const { palaces, menhChiIdx, thanChiIdx, cucInfo, napAmYear, phiTinhMatrix, schools } = tuvi;
    const menhP = palaces[menhChiIdx];
    const thanP = palaces[thanChiIdx];
    const quanP = palaces.find(p => p.key === 'quan') || palaces[(menhChiIdx + 8) % 12];
    const taiP = palaces.find(p => p.key === 'tai') || palaces[(menhChiIdx + 4) % 12];
    const diP = palaces.find(p => p.key === 'di') || palaces[(menhChiIdx + 6) % 12];
    const theP = palaces.find(p => p.key === 'the') || palaces[(menhChiIdx + 2) % 12];
    const tuP = palaces.find(p => p.key === 'tu') || palaces[(menhChiIdx + 3) % 12];
    const dienP = palaces.find(p => p.key === 'dien') || palaces[(menhChiIdx + 9) % 12];
    const phucP = palaces.find(p => p.key === 'phuc') || palaces[(menhChiIdx + 10) % 12];
    const laiNhanP = palaces.find(p => p.isLaiNhan) || menhP;

    const getStarsStr = (p) => p.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') || `Vô Chính Diệu (Mượn ${palaces[(p.chiIdx + 6) % 12].chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') || 'sao đối cung'} xung chiếu)`;
    const getGoodStr = (p) => p.phuTinhTot.map(s => s.name).join(', ') || 'Bình hòa';
    const getBadStr = (p) => p.phuTinhXau.map(s => s.name).join(', ') || 'Ít sát tinh';

    const curAge = Math.max(1, 2026 - tuvi.input.year + 1); // Tuổi mụ
    const curDaiHanP = palaces.find(p => curAge >= p.daiHan && curAge <= p.daiHan + 9) || palaces[(menhChiIdx + 2) % 12];
    const luuThaiTue2026P = palaces[6]; // Ngọ = 6
    const tieuHan2026P = palaces.find(p => p.tieuHan === 'Ngọ') || luuThaiTue2026P;

    // Helper tìm cung có sao
    const findPalaceByStar = (starName) => palaces.find(p =>
      p.chinhTinh.some(s => s.name === starName) ||
      p.phuTinhTot.some(s => s.name === starName) ||
      p.phuTinhXau.some(s => s.name === starName)
    ) || menhP;

    const pDong = findPalaceByStar('Thiên Đồng');
    const pCo = findPalaceByStar('Thiên Cơ');
    const pXuong = findPalaceByStar('Văn Xương');
    const pLiem = findPalaceByStar('Liêm Trinh');

    const curDHGiap1 = palaces[(curDaiHanP.chiIdx + 1) % 12];
    const curDHGiap2 = palaces[(curDaiHanP.chiIdx + 11) % 12];
    const curDHOpp = palaces[(curDaiHanP.chiIdx + 6) % 12];
    const curDHTamHop1 = palaces[(curDaiHanP.chiIdx + 4) % 12];
    const curDHTamHop2 = palaces[(curDaiHanP.chiIdx + 8) % 12];

    // ------------------------------------------------------------------------
    // TRƯỜNG PHÁI 1: NAM PHÁI TAM HỢP & CÁCH CỤC CỔ TRUYỀN
    // ------------------------------------------------------------------------
    const tvSchool1 = {
      id: 'tv-nam-phai',
      title: '1. Trường Phái Nam Phái Tam Hợp & Cách Cục Cổ Truyền (Thái Thứ Lang • Toàn Thư)',
      classic: 'Kinh điển: Tử Vi Đẩu Số Toàn Thư (Trần Đoàn), Tử Vi Đẩu Số Tân Biên (Thái Thứ Lang), Việt Nam Cổ Truyền',
      badge: schools.namPhai.mainGroup.split(' (')[0],
      easyTakeaway: `💡 **Đúc kết dễ hiểu theo Nam Phái:** Toàn bộ cuộc đời bạn vận hành theo đại cách cục **${schools.namPhai.mainGroup.split(' (')[0]}**. Điểm mấu chốt để thành công là: đi theo con đường danh chính ngôn thuận, xây dựng uy tín bài bản và phát huy sự liên kết vững chắc của bộ 3 Mệnh - Tài - Quan. Càng tích lũy thâm niên thì vị thế xã hội càng cao.`,
      sections: [
        {
          icon: '🌌',
          heading: 'Luận Lá Số Tổng Quan & Tam Hợp Mệnh - Tài - Quan',
          content: `Cung MỆNH an tại **${menhP.chi}** (${menhP.can} ${menhP.chi}), tọa thủ **${getStarsStr(menhP)}**, hội hợp cung TÀI BẠCH tại **${taiP.chi}** (**${getStarsStr(taiP)}**), cung QUAN LỘC tại **${quanP.chi}** (**${getStarsStr(quanP)}**) và cung THIÊN DI tại **${diP.chi}** (**${getStarsStr(diP)}**). Toàn cục thuộc **${schools.namPhai.mainGroup}**. ${schools.namPhai.thanCu} Các cách cục nổi bật đã hình thành: ${schools.namPhai.cachCucDetected.map(c => `**${c.name}** (${c.desc})`).join(' ')}`
        },
        {
          icon: '🏛️',
          heading: 'Luận Công Danh, Sự Nghiệp & Công Việc (Cung Quan Lộc)',
          content: `Cung QUAN LỘC tại **${quanP.chi}** có **${getStarsStr(quanP)}**, hội Cát tinh: **${getGoodStr(quanP)}** và Sát/Hung tinh: **${getBadStr(quanP)}**${quanP.tuanTriet.length ? ` (gặp **${quanP.tuanTriet.join(', ')}**)` : ''}. ${quanP.chinhTinh[0] ? STAR_PALACE_INSIGHTS[quanP.chinhTinh[0].name]?.career : `Cung Quan Lộc Vô Chính Diệu mượn bộ sao cung Phu Thê (${getStarsStr(theP)}) xung chiếu, giúp đương số rất linh hoạt, có thể đảm đương nhiều mảng công việc hoặc phát triển song hành hai lĩnh vực cùng lúc.`} Khi bước vào trung vận, nhờ Thân cư **${thanP.name}**, sự nghiệp càng có chiều sâu và vị thế vững chắc.`
        },
        {
          icon: '💰',
          heading: 'Luận Tiền Tài, Tài Sản & Điền Trạch (Cung Tài Bạch & Điền Trạch)',
          content: `Cung TÀI BẠCH tại **${taiP.chi}** tọa **${getStarsStr(taiP)}**, đi cùng **${getGoodStr(taiP)}**. ${taiP.chinhTinh[0] ? STAR_PALACE_INSIGHTS[taiP.chinhTinh[0].name]?.wealth : `Cung Tài Bạch Vô Chính Diệu đắc chính tinh cung Phúc Đức chiếu sang: dùng phúc đức, uy tín và trí tuệ nhạy bén để đón dòng tiền lớn.`} Kết hợp cung ĐIỀN TRẠCH tại **${dienP.chi}** có **${getStarsStr(dienP)}**, đương số có khả năng chuyển hóa dòng tiền lưu động thành bất động sản và tài sản tích lũy bền vững.`
        },
        {
          icon: '💞',
          heading: 'Luận Phu Thê, Tình Cảm & Nhân Duyên (Cung Phu Thê)',
          content: `Cung PHU THÊ tại **${theP.chi}** tọa **${getStarsStr(theP)}**, hội cùng **${getGoodStr(theP)}** và **${getBadStr(theP)}**${theP.tuanTriet.length ? ` (lâm **${theP.tuanTriet.join(', ')}**)` : ''}. ${theP.chinhTinh[0] ? STAR_PALACE_INSIGHTS[theP.chinhTinh[0].name]?.marriage : `Cung Phu Thê Vô Chính Diệu mượn sao cung Quan Lộc chiếu về: nhân duyên thường nảy nở qua môi trường công việc hoặc đối tác đồng hành.`} ${theP.tuanTriet.length ? 'Vì cung Phu Thê có Tuần/Triệt đóng giữ nên kết hôn muộn một chút hoặc trải qua thử thách ban đầu thì về sau càng gắn bó bền chặt.' : 'Hai vợ chồng có duyên nợ sâu dày, bổ khuyết tốt cho nhau trong đời sống gia đình.'}`
        },
        {
          icon: '👶',
          heading: 'Luận Con Cái & Hậu Thế (Cung Tử Tức)',
          content: `Cung TỬ TỨC tại **${tuP.chi}** tọa **${getStarsStr(tuP)}**, hội cùng **${getGoodStr(tuP)}**. ${tuP.chinhTinh[0] ? STAR_PALACE_INSIGHTS[tuP.chinhTinh[0].name]?.children : `Cung Tử Tức mượn ánh sáng chính tinh cung Điền Trạch xung chiếu, báo hiệu con cái sinh ra làm vượng thêm cơ ngơi nhà cửa của cha mẹ.`}`
        },
        {
          icon: '🌊',
          heading: 'Luận Đại Vận 10 Năm & Tiểu Vận Lưu Niên Theo Tam Hợp & Cách Cục Cổ Truyền',
          content: `• **1. Đại Hạn 10 Năm Hiện Tại (${curDaiHanP.daiHan}–${curDaiHanP.daiHan + 9} Tuổi tại Cung ${curDaiHanP.name} [${curDaiHanP.can} ${curDaiHanP.chi}]):**
Trong phương pháp Nam Phái, Đại Hạn 10 năm biến cung **${curDaiHanP.name}** thành Đại Hạn Mệnh Cung, tam hợp hội tụ gồm **${curDaiHanP.name}** (${curDaiHanP.chi}), **${curDHTamHop1.name}** (${curDHTamHop1.chi}) và **${curDHTamHop2.name}** (${curDHTamHop2.chi}), xung chiếu từ **${curDHOpp.name}** (${curDHOpp.chi}). Tinh hệ chủ quản 10 năm này là **${getStarsStr(curDaiHanP)}**, hội Cát tinh phò tá: **${getGoodStr(curDaiHanP)}** và Sát/Hung tinh: **${getBadStr(curDaiHanP)}**${curDaiHanP.tuanTriet.length ? ` (lâm ${curDaiHanP.tuanTriet.join(' & ')})` : ''}.
- *Vận thế Công danh*: Giai đoạn này đòi hỏi phát huy tối đa sở trường của bộ sao ${curDaiHanP.chinhTinh[0]?.name || 'chính tinh'}; nếu bước vào thế tam hợp vượng thì cơ hội bứt phá thăng quan tiến chức rất lớn, nếu gặp Tuần/Triệt hoặc Sát tinh thì nên đi chậm, xây dựng nền tảng vững chắc.
- *Vận thế Tài lộc*: Dòng tiền 10 năm chịu sự chi phối của cung ${curDHTamHop2.name} (Đại Hạn Tài Bạch); ưu tiên tích lũy an toàn và quy đổi dòng tiền thành tài sản dài hạn.

• **2. Luận Giải Lưu Niên 2026 Bính Ngọ & Dự Phóng 2027 Đinh Mùi:**
- *Cung Lưu Thái Tuế 2026*: Đáo nhập cung **${luuThaiTue2026P.name} (Ngọ)** có **${getStarsStr(luuThaiTue2026P)}**. Đây là trung tâm điểm của mọi sự vụ phát sinh ngoài xã hội trong năm 2026. Lĩnh vực **${luuThaiTue2026P.sub.toLowerCase()}** sẽ có nhiều biến chuyển nổi bật nhất.
- *Cung Tiểu Hạn 2026*: Tuổi Ngọ đáo nhập cung **${tieuHan2026P.name} (${tieuHan2026P.chi})** có **${getStarsStr(tieuHan2026P)}**, chi phối cảm xúc cá nhân, các việc phát sinh trong gia đình và sức khỏe nội tại.
- *Lưu Tứ Hóa Năm Bính 2026*: **Lưu Hóa Lộc** (Thiên Đồng ➔ cung ${pDong.name}) mang đến niềm vui, phúc lộc và cơ hội làm ăn bất ngờ; **Lưu Hóa Quyền** (Thiên Cơ ➔ cung ${pCo.name}) tăng cường quyền kiểm soát, quyết đoán mưu lược; **Lưu Hóa Khoa** (Văn Xương ➔ cung ${pXuong.name}) đưa quý nhân, thi cử, danh tiếng và sự êm thuận đến; **Lưu Hóa Kỵ** (Liêm Trinh ➔ cung ${pLiem.name}) là điểm cần quản trị cảm xúc, đề phòng trục trặc giấy tờ, hợp đồng hoặc thị phi.
- *Bộ Lưu Tinh*: Lưu Lộc Tồn tại Tỵ, Lưu Kình Dương tại Ngọ, Lưu Đà La tại Thìn, Lưu Thiên Mã tại Thân. Vận khí năm 2026 thúc đẩy đương số hành động dứt khoát, đón đầu cơ hội bứt phá.`
        }
      ]
    };

    // ------------------------------------------------------------------------
    // TRƯỜNG PHÁI 2: CỤ THIÊN LƯƠNG (TỬ VI NGHIỆM LÝ - VÒNG THÁI TUẾ & MỆNH CỤC)
    // ------------------------------------------------------------------------
    const tvSchool2 = {
      id: 'tv-thien-luong',
      title: '2. Trường Phái Cụ Thiên Lương (Tử Vi Nghiệm Lý • Vòng Thái Tuế & Thiên Thời - Địa Lợi - Nhân Hòa)',
      classic: 'Kinh điển: Tử Vi Nghiệm Lý Toàn Thư (Cụ Thiên Lương - Trần Văn Nhàn)',
      badge: `Tam Hợp ${menhP.vongThaiTue}`,
      easyTakeaway: `💡 **Đúc kết dễ hiểu theo Cụ Thiên Lương:** Triết lý cốt lõi của Cụ Thiên Lương là *"Đức năng thắng số, thuận Thiên thì hanh thông"*. Mệnh bạn tọa sao **${menhP.vongThaiTue}** — chỉ cần bạn hành xử ngay thẳng, giữ trọn chữ Tín và làm đúng đạo lý thì mọi hung sát hay khó khăn đều tự khắc tiêu tan, càng về hậu vận càng vững vàng.`,
      sections: [
        {
          icon: '🌌',
          heading: 'Luận Gốc Rễ: Âm Dương Thuận/Nghịch Lý & Mệnh - Cục Sinh Khắc',
          content: `Trường phái Cụ Thiên Lương đặt nền tảng trên triết lý Dịch Học: trước khi xem sao phải xét **Lý Âm Dương** và **Cục - Mệnh**. Lá số này thuộc **${schools.thienLuong.amDuongLy}** Về tương quan với hoàn cảnh xã hội: **${schools.thienLuong.menhCucRelation}** Về Nhân Hòa (Vòng Thái Tuế): ${schools.thienLuong.thaiTueGroupDesc}`
        },
        {
          icon: '🏛️',
          heading: 'Luận Công Danh & Chỗ Đứng Xã Hội Qua Vòng Thái Tuế',
          content: `Tại cung QUAN LỘC (**${quanP.chi}**), sao thuộc Vòng Thái Tuế là **${quanP.vongThaiTue}** kết hợp sao Vòng Bác Sĩ là **${quanP.vongLocTon}** và trạng thái Cục **${quanP.vongTruongSinh}**. ${THAI_TUE_DEEP_MEANING[quanP.vongThaiTue] || ''} Điều này cho thấy trong công việc, khi đương số hành xử đúng với tinh thần của **${quanP.vongThaiTue}** thì luôn đắc chính danh và thu phục được nhân tâm.`
        },
        {
          icon: '💰',
          heading: 'Luận Tiền Tài & Luật Nhân Quả Cung Phúc - Tài',
          content: `Cụ Thiên Lương luôn nhấn mạnh: *"Tài Bạch và Phúc Đức luôn đối xung chiếu nhau — có Phúc mới giữ được Tài"*. Cung TÀI BẠCH (**${taiP.chi}**) tọa sao **${taiP.vongThaiTue}** (${taiP.vongTruongSinh}), đối chiếu cung PHÚC ĐỨC (**${phucP.chi}**) tọa sao **${phucP.vongThaiTue}**. Giữ tâm minh bạch, trọng chữ Tín và bồi đắp phúc đức gia tộc chính là chìa khóa mở kho tài lộc lớn nhất.`
        },
        {
          icon: '💞',
          heading: 'Luận Phu Thê & Tương Quan Hai Tam Hợp Mệnh - Thê',
          content: `Trong lý thuyết Vòng Thái Tuế của Cụ Thiên Lương, tam hợp Mệnh - Tài - Quan (**${menhP.vongThaiTue}**) luôn nằm ở thế sinh khắc với tam hợp Phúc - Phối - Di (cung Phu Thê tọa **${theP.vongThaiTue}**). ${THAI_TUE_DEEP_MEANING[theP.vongThaiTue] || ''} Hiểu được quy luật này giúp đương số biết nhường nhịn người bạn đời đúng lúc ("Biết người biết ta, gia đạo thái hòa").`
        },
        {
          icon: '👶',
          heading: 'Luận Con Cái (Cung Tử Tức) Theo Quy Luật Âm Dương Ngũ Hành',
          content: `Cung TỬ TỨC (**${tuP.chi}**) mang hành **${tuP.chiElement}**, đóng sao **${tuP.vongThaiTue}** và vòng Trường Sinh **${tuP.vongTruongSinh}**. Con cái là quả ngọt từ cái Nhân của cung Phúc Đức và Mệnh Thân; với trạng thái **${tuP.vongTruongSinh}** tại Tử Tức, con cái có nền tảng đạo đức và sức sống tốt.`
        },
        {
          icon: '🌊',
          heading: 'Luận Đại Vận & Lưu Niên Theo Vòng Thái Tuế & Đạo Học Thiên Lương',
          content: `• **1. Đại Hạn 10 Năm Hiện Tại (${curDaiHanP.daiHan}–${curDaiHanP.daiHan + 9} Tuổi) Qua Tam Yếu Tố "Thiên Thời - Địa Lợi - Nhân Hòa":**
Cụ Thiên Lương đúc kết: *"Xem hạn không đếm sao mà xem mình có đắc Thời hay không"*.
- *Thiên Thời (Vòng Thái Tuế)*: Cung Đại Hạn tọa sao **${curDaiHanP.vongThaiTue}**. ${
  ['Thái Tuế', 'Quan Phù', 'Bạch Hổ'].includes(curDaiHanP.vongThaiTue)
    ? `Bạn đang ở vào tam hợp **Thái Tuế - Quan Phù - Bạch Hổ** — thế đắc **"Thiên Thời • Chính Danh"** rực rỡ nhất! 10 năm này danh chính ngôn thuận, làm việc gì cũng có lý lẽ vững vàng, được pháp luật và xã hội thừa nhận, tiếng thơm vang xa.`
    : ['Tuế Phá', 'Tang Môn', 'Điếu Khách'].includes(curDaiHanP.vongThaiTue)
    ? `Bạn đang ở vào tam hợp **Tuế Phá - Tang Môn - Điếu Khách** — thế **"Nghịch Cảnh • Ý Chí Vươn Lên"**. Thập kỷ này thường có cảm giác bất mãn với hoàn cảnh cũ, buộc bạn phải tự thân vận động, lội ngược dòng. Cụ Thiên Lương khuyên: càng kiên trì bền bỉ thì quả ngọt hậu vận càng to lớn.`
    : ['Thiếu Dương', 'Thiên Không', 'Tử Phù'].includes(curDaiHanP.vongThaiTue)
    ? `Bạn đang ở vào tam hợp **Thiếu Dương - Thiên Không** — thế **"Trí Tuệ & Giác Ngộ"**. Đầu óc nhạy bén tuyệt vời, nắm bắt thời thế cực nhanh. Tuy nhiên, Cụ Thiên Lương đặc biệt răn dạy: *"Gặp Thiên Không chớ có tham lam lấn lướt người khác, lấy chữ Nhân và Đức làm trọng thì tiền tài mới tích tụ bền lâu"*!`
    : `Bạn đang ở vào tam hợp **Thiếu Âm - Long Đức - Trực Phù** — thế **"Nhân Ái & Chịu Thiệt Để Thành Đại Nghiệp"**. 10 năm tích lũy ân đức, biết nhường nhịn và nâng đỡ người khác, gặp dữ hóa lành, về sau được quý nhân âm thầm đền đáp xứng đáng.`
}
- *Địa Lợi (Ngũ Hành Cung so với Nạp Âm Mệnh ${napAmYear.element})*: Cung Đại Hạn **${curDaiHanP.chi}** thuộc hành **${curDaiHanP.chiElement}**. Môi trường này ${curDaiHanP.chiElement === napAmYear.element ? 'đồng hành bình hòa, tiếp sức tương trợ cho bạn.' : ['Thổ', 'Kim', 'Thủy', 'Mộc', 'Hỏa'].includes(curDaiHanP.chiElement) ? 'tác động sâu sắc đến năng lượng bản mệnh, đòi hỏi bạn biết ứng biến phù hợp để hấp thu tinh hoa của hoàn cảnh.' : 'hỗ trợ nội lực.'}
- *Nhân Hòa (Vòng Trường Sinh)*: Tọa đất **${curDaiHanP.vongTruongSinh}**, phản ánh thể lực và nghị lực nội tại để gánh vác việc lớn.

• **2. Luận Vòng Thái Tuế Lưu Niên Năm Bính Ngọ 2026:**
- Năm 2026, Vòng Thái Tuế Lưu khởi từ Ngọ: Thái Tuế tại Ngọ (${luuThaiTue2026P.name}), Quan Phù tại Dần, Bạch Hổ tại Tuất; đối xung với Tuế Phá tại Tý.
- Sự vận hành này cảnh báo đương số: Trong năm 2026, hãy lấy **Tâm Chính Trực** làm khiên chắn vững chắc nhất. Tránh xa mọi cám dỗ phi pháp hoặc đầu cơ mờ ám, luôn sống và làm việc có trách nhiệm thì Thái Tuế Lưu Niên sẽ trở thành vị Thần Hộ Mệnh che chở cho bạn vượt qua mọi sóng gió.`
        }
      ]
    };

    // ------------------------------------------------------------------------
    // TRƯỜNG PHÁI 3: BẮC PHÁI KHÂM THIÊN MÔN & TỨ HÓA PHI TINH
    // ------------------------------------------------------------------------
    const menhPhi = phiTinhMatrix[menhChiIdx];
    const quanPhi = phiTinhMatrix[quanP.chiIdx];
    const taiPhi = phiTinhMatrix[taiP.chiIdx];
    const thePhi = phiTinhMatrix[theP.chiIdx];
    const tuPhi = phiTinhMatrix[tuP.chiIdx];
    const curDHPhi = phiTinhMatrix[curDaiHanP.chiIdx];

    const tvSchool3 = {
      id: 'tv-bac-phai',
      title: '3. Trường Phái Bắc Phái Khâm Thiên Môn & Tứ Hóa Phi Tinh (Flying Star Zi Wei)',
      classic: 'Kinh điển: Khâm Thiên Môn Bí Truyền, Phương Ngoại Nhân Tứ Hóa Phi Tinh, Lương Nhược Du Phi Tinh Pháp',
      badge: `Lai Nhân Cung: ${laiNhanP.name}`,
      easyTakeaway: `💡 **Đúc kết dễ hiểu theo Bắc Phái Phi Tinh:** Không cần nhìn quá nhiều sao, bạn chỉ cần nhớ 2 điểm then chốt nhất: Cung nhận **Hóa Lộc Tiên Thiên (${palaces.find(p => p.tuHoa.some(h => h.short === 'Lộc'))?.name})** là "Mỏ Vàng" đón tài lộc trời ban; còn Cung mang **Hóa Kỵ (${palaces.find(p => p.tuHoa.some(h => h.short === 'Kỵ'))?.name})** là nơi bạn cần cẩn trọng nhất về giấy tờ, tiền bạc và tránh kỳ vọng quá lớn để bảo vệ thành quả.`,
      sections: [
        {
          icon: '🌌',
          heading: 'Luận Lai Nhân Cung & Tiên Thiên Niên Can Tứ Hóa',
          content: `${schools.bacPhai.laiNhan} Năm sinh **${tuvi.yearCan}** phóng ra 4 năng lượng Tiên Thiên: **Hóa Lộc** tại **${palaces.find(p => p.tuHoa.some(h => h.short === 'Lộc'))?.name}** (nơi phúc lộc trời ban dễ dàng nhất), **Hóa Quyền** tại **${palaces.find(p => p.tuHoa.some(h => h.short === 'Quyền'))?.name}** (nơi khẳng định năng lực và quyền kiểm soát), **Hóa Khoa** tại **${palaces.find(p => p.tuHoa.some(h => h.short === 'Khoa'))?.name}** (nơi có quý nhân, danh tiếng và giải ách), **Hóa Kỵ** tại **${palaces.find(p => p.tuHoa.some(h => h.short === 'Kỵ'))?.name}** (nơi đương số nặng nợ nhân quả và dồn nhiều tâm sức nhất kiếp này).`
        },
        {
          icon: '🏛️',
          heading: 'Luận Công Danh & Sự Nghiệp Qua Đường Bắn Phi Tinh Cung Quan Lộc',
          content: `Cung QUAN LỘC có Thiên Can **${quanP.can}**, phi:
          • **Hóa Lộc** (${quanPhi.flows[0].star}) nhập cung **${quanPhi.flows[0].toPalaceName}**: Công việc mang lại nguồn thu và cơ hội thuận lợi trực tiếp cho cung ${quanPhi.flows[0].toPalaceName}.
          • **Hóa Quyền** (${quanPhi.flows[1].star}) nhập cung **${quanPhi.flows[1].toPalaceName}**: Năng lực điều hành, mở rộng quy mô và tính chuyên nghiệp thể hiện mạnh tại ${quanPhi.flows[1].toPalaceName}.
          • **Hóa Khoa** (${quanPhi.flows[2].star}) nhập cung **${quanPhi.flows[2].toPalaceName}**: Danh tiếng nghề nghiệp và quý nhân nâng đỡ xuất hiện qua ${quanPhi.flows[2].toPalaceName}.
          • **Hóa Kỵ** (${quanPhi.flows[3].star}) nhập cung **${quanPhi.flows[3].toPalaceName}**: Trách nhiệm cốt lõi và sự tập trung cao độ trong công việc hướng về ${quanPhi.flows[3].toPalaceName}.`
        },
        {
          icon: '💰',
          heading: 'Luận Tiền Tài & Dòng Tiền Qua Phi Tinh Cung Tài Bạch',
          content: `Cung TÀI BẠCH có Thiên Can **${taiP.can}**, phi:
          • **Tài phi Hóa Lộc** (${taiPhi.flows[0].star}) nhập **${taiPhi.flows[0].toPalaceName}**: Nguồn sinh tiền thuận lợi nhất khởi phát từ lĩnh vực ${taiPhi.flows[0].toPalaceName}.
          • **Tài phi Hóa Quyền** (${taiPhi.flows[1].star}) nhập **${taiPhi.flows[1].toPalaceName}**: Khả năng đòn bẩy vốn và quản lý tài chính gắn với ${taiPhi.flows[1].toPalaceName}.
          • **Tài phi Hóa Khoa** (${taiPhi.flows[2].star}) nhập **${taiPhi.flows[2].toPalaceName}**: Dòng tiền bình ổn, minh bạch nhờ ${taiPhi.flows[2].toPalaceName}.
          • **Tài phi Hóa Kỵ** (${taiPhi.flows[3].star}) nhập **${taiPhi.flows[3].toPalaceName}**: Nơi tiền bạc được gom giữ hoặc chi tiêu đầu tư nhiều nhất là cung **${taiPhi.flows[3].toPalaceName}**.`
        },
        {
          icon: '💞',
          heading: 'Luận Phu Thê & Duyên Nợ Tình Cảm Qua Phi Tinh Cung Phu Thê',
          content: `Cung PHU THÊ có Thiên Can **${theP.can}**, phi:
          • **Phu Thê phi Hóa Lộc** (${thePhi.flows[0].star}) nhập **${thePhi.flows[0].toPalaceName}**: Người bạn đời mang lại niềm vui và tài lộc cho cung ${thePhi.flows[0].toPalaceName}.
          • **Phu Thê phi Hóa Quyền / Khoa** nhập **${thePhi.flows[1].toPalaceName} / ${thePhi.flows[2].toPalaceName}**: Cách người phối ngẫu thể hiện vai trò và sự quan tâm.
          • **Phu Thê phi Hóa Kỵ** (${thePhi.flows[3].star}) nhập **${thePhi.flows[3].toPalaceName}**: Tâm tư và sự gắn kết sâu nặng nhất của người bạn đời đặt tại ${thePhi.flows[3].toPalaceName}. Đồng thời, Cung MỆNH phi Lộc nhập **${menhPhi.flows[0].toPalaceName}** và phi Kỵ nhập **${menhPhi.flows[3].toPalaceName}** cho thấy cách đương số trao gửi tình cảm.`
        },
        {
          icon: '👶',
          heading: 'Luận Con Cái & Hậu Thế Qua Phi Tinh Cung Tử Tức',
          content: `Cung TỬ TỨC (Can **${tuP.can}**) phi **Hóa Lộc** (${tuPhi.flows[0].star}) nhập **${tuPhi.flows[0].toPalaceName}**, **Hóa Khoa** (${tuPhi.flows[2].star}) nhập **${tuPhi.flows[2].toPalaceName}** và **Hóa Kỵ** (${tuPhi.flows[3].star}) nhập **${tuPhi.flows[3].toPalaceName}**. Trong Bắc Phái, cung Tử Tức còn là cung "Hợp Tác Cổ Đông & Đào Hoa Hậu Thiên": khi Tử Tức phi Lộc/Khoa về Mệnh, Tài, Quan, Điền thì con cái hiếu thuận và hợp tác kinh doanh rất đắc lợi.`
        },
        {
          icon: '🌊',
          heading: 'Luận Đại Vận Phi Tinh & Lưu Niên Tứ Hóa (Tam Bàn Thiên - Địa - Nhân Điệp Hợp)',
          content: `• **1. Pháp Tam Bàn Điệp Hợp & Phi Tinh Tứ Hóa Đại Hạn 10 Năm:**
Theo bí truyền Khâm Thiên Môn, mỗi Đại Hạn 10 năm mở ra một lớp Địa Bàn mới chồng lên Thiên Bàn gốc. Can **${curDaiHanP.can}** của cung Đại Hạn **${curDaiHanP.name}** phóng 4 luồng phi tinh quyết định vận mệnh 10 năm:
- **Đại Hạn Hóa Lộc** (${curDHPhi.flows[0].star}) phóng nhập cung **${curDHPhi.flows[0].toPalaceName}**: Điểm phát Lộc 10 năm! Nơi đây là nguồn sinh khí tài chính dồi dào, mở ra duyên lành, đối tác tốt và cơ hội làm giàu thuận lợi nhất trong cả thập kỷ.
- **Đại Hạn Hóa Quyền** (${curDHPhi.flows[1].star}) phóng nhập cung **${curDHPhi.flows[1].toPalaceName}**: Điểm nắm thực quyền, mở rộng quy mô, nâng cao năng lực cạnh tranh và sức ảnh hưởng chuyên môn vượt bậc.
- **Đại Hạn Hóa Khoa** (${curDHPhi.flows[2].star}) phóng nhập cung **${curDHPhi.flows[2].toPalaceName}**: Điểm quý nhân giải ách, danh tiếng học thuật, sự bình an và hòa giải mâu thuẫn.
- **Đại Hạn Hóa Kỵ** (${curDHPhi.flows[3].star}) phóng nhập cung **${curDHPhi.flows[3].toPalaceName}**: Điểm huyệt nhân quả, nơi dồn nhiều áp lực và trăn trở nhất. Đặc biệt, Kỵ tại cung này sẽ **xung thẳng sang cung đối diện (${palaces[(curDHPhi.flows[3].toChiIdx + 6) % 12].name})**, tạo thành **Đại Hạn Kỵ Xung Cung** — đây là cung hứng chịu tổn thất lớn nhất trong 10 năm, cần tuyệt đối thận trọng đầu tư mạo hiểm hoặc đối đầu trực diện.

• **2. Lưu Niên Tứ Hóa 2026 Bính Ngọ (Thiên Đồng Lộc • Thiên Cơ Quyền • Văn Xương Khoa • Liêm Trinh Kỵ):**
- Niên Can Bính năm 2026 kích hoạt: **Lưu Hóa Lộc** tại cung **${pDong.name}** (vượng tiền tài phúc lộc); **Lưu Hóa Quyền** tại cung **${pCo.name}** (chủ động nắm bắt cơ hội); **Lưu Hóa Khoa** tại cung **${pXuong.name}** (quý nhân tương trợ); **Lưu Hóa Kỵ** tại cung **${pLiem.name}** (cẩn trọng cảm xúc, tranh chấp, thị phi).
- Khi Tứ Hóa Lưu Niên điệp hợp với Tứ Hóa Đại Hạn (ví dụ Lộc trùng Lộc, Kỵ trùng Kỵ, hoặc Lộc Kỵ tương giao), các sự kiện tương ứng sẽ bùng nổ mạnh mẽ ngay trong năm 2026!`
        }
      ]
    };

    // ------------------------------------------------------------------------
    // TRƯỜNG PHÁI 4: TRUNG CHÂU PHÁI (VƯƠNG ĐÌNH CHI - 60 TINH HỆ & ĐỐI TINH)
    // ------------------------------------------------------------------------
    const tvSchool4 = {
      id: 'tv-trung-chau',
      title: '4. Trường Phái Trung Châu Phái (Vương Đình Chi • 60 Tinh Hệ & Đối Tinh Pháp)',
      classic: 'Kinh điển: Vương Đình Chi Đàm Đẩu Số, Lục Thập Tinh Hệ Tử Vi Đẩu Số, Trung Châu Cổ Quyết',
      badge: `${menhP.chinhTinh.map(s => s.name).join('•') || 'Vô Chính Diệu'} @ ${menhP.chi}`,
      easyTakeaway: `💡 **Đúc kết dễ hiểu theo Trung Châu Phái:** Vương Đình Chi khuyên bạn nhìn nhận lá số như một hệ sinh thái phối hợp giữa "Bạn" và "Môi trường xung quanh". Hãy tận dụng sự hỗ trợ của những người xung quanh (các cung kề bên) và khi chuyển sang Đại Hạn mới thì chủ động đổi mới tư duy, nương theo thời thế để phát huy tối đa thực lực.`,
      sections: [
        {
          icon: '🌌',
          heading: 'Luận Tinh Hệ Chủ Đạo Trục Mệnh - Thiên Di',
          content: `${schools.trungChau.tinhHe}. ${schools.trungChau.analysis} Trong Trung Châu Phái, một tinh hệ không bao giờ được luận cô lập mà luôn xét **"Bản Cung + Đối Cung + Cặp Sao Giáp Cung"**: cung Mệnh tại **${menhP.chi}** được giáp bởi hai cung **${palaces[(menhChiIdx + 1) % 12].chi}** (${getStarsStr(palaces[(menhChiIdx + 1) % 12])}) và **${palaces[(menhChiIdx + 11) % 12].chi}** (${getStarsStr(palaces[(menhChiIdx + 11) % 12])}), tạo thành thế cân bằng giữa nội tâm và hành động xã hội.`
        },
        {
          icon: '🏛️',
          heading: 'Luận Công Danh & Phẩm Chất Tinh Hệ Sự Nghiệp',
          content: `Trung Châu Phái phân biệt rõ tinh hệ thiên về **"Sáng tạo mở đường"** hay **"Quản trị thủ thành"**. Trục Quan Lộc (**${quanP.chi}**) — Phu Thê (**${theP.chi}**) mang kết cấu **${getStarsStr(quanP)}**, khi hội thêm các cặp Đối Tinh (như Tả - Hữu, Xương - Khúc, Khôi - Việt, Lộc - Mã) sẽ nâng phẩm cấp sự nghiệp từ chuyên viên kỹ thuật lên nhà hoạch định chiến lược.`
        },
        {
          icon: '💰',
          heading: 'Luận Tiền Tài Qua Trục Tài Bạch - Phúc Đức',
          content: `Vương Đình Chi chỉ ra rằng: trục **Tài Bạch (${taiP.chi}) - Phúc Đức (${phucP.chi})** quyết định cả năng lực kiếm tiền lẫn tư duy sử dụng đồng tiền. Tinh hệ **${getStarsStr(taiP)}** tại Tài Bạch đối chiếu **${getStarsStr(phucP)}** tại Phúc Đức giúp đương số vừa nhạy bén nắm bắt cơ hội thương trường vừa biết điểm dừng an toàn.`
        },
        {
          icon: '💞',
          heading: 'Luận Tình Cảm & Hôn Nhân Theo Phép "Tinh Hệ Cảm Ứng"',
          content: `Tinh hệ tại cung Phu Thê (**${theP.chi}**: **${getStarsStr(theP)}**) cảm ứng trực tiếp với cung Quan Lộc và cung Phúc Đức. Trung Châu Phái khuyên rằng khi hiểu rõ tính chất nguyên thủy của tinh hệ cung Phu Thê, đương số sẽ biết cách chọn người bạn đời hoặc đối tác có khí chất tương hợp, hóa giải mọi khắc khẩu thành sự đồng điệu.`
        },
        {
          icon: '👶',
          heading: 'Luận Con Cái & Trục Tử Tức - Điền Trạch',
          content: `Trục **Tử Tức (${tuP.chi}) - Điền Trạch (${dienP.chi})** trong Trung Châu Phái gọi là trục **"Gia Trạch Kế Thừa"**. Tinh hệ **${getStarsStr(tuP)}** đối chiếu **${getStarsStr(dienP)}** cho thấy sự gắn kết chặt chẽ giữa phúc phận con cái với sự hưng vượng của cơ ngơi điền sản.`
        },
        {
          icon: '🌊',
          heading: 'Luận Đại Vận Biến Đổi 60 Tinh Hệ & Lưu Tinh Niên Vận Theo Vương Đình Chi',
          content: `• **1. Quy Luật Biến Chuyển 60 Tinh Hệ Trong Đại Vận:**
Vương Đình Chi nhấn mạnh: *"Đại Vận là sự chuyển dịch của Tinh Hệ, biến đổi từ Tiên Thiên sang Hậu Thiên"*.
- *Tinh hệ Đại Hạn hiện tại*: **${getStarsStr(curDaiHanP)} @ ${curDaiHanP.chi}**. Khi rời khỏi Tinh hệ Mệnh gốc (**${getStarsStr(menhP)}**), tính cách và tư duy của đương số trong 10 năm này sẽ khoác lên mình màu sắc của tinh hệ Đại Hạn. Nếu Tinh hệ mang tính động (Sát Phá Tham, Cự Nhật), bạn sẽ năng nổ, thích xông pha; nếu mang tính tĩnh (Tử Phủ, Cơ Nguyệt), bạn sẽ thiên về chiều sâu quy hoạch và giữ gìn an toàn.
- *Thế Giáp Cung của Đại Vận*: Hai cung kề cận là **${curDHGiap1.name}** (${curDHGiap1.chi}) và **${curDHGiap2.name}** (${curDHGiap2.chi}). Sự nâng đỡ của các cặp sao giáp cung (như giáp Tả Hữu, Xương Khúc, Khôi Việt) tạo nên bệ phóng âm thầm giúp Đại Hạn này càng thêm vững chãi.

• **2. Phép An Lưu Tinh Năm Bính Ngọ 2026 Theo Trung Châu Cổ Quyết:**
Vương Đình Chi rất coi trọng các sao Lưu niên động:
- *Lưu Lộc Tồn tại Tỵ (Cung ${palaces[5].name})*: Mang lại nguồn tài chính ngầm hoặc cơ hội tích lũy tài sản êm đềm nếu không bị Không Kiếp xung phá.
- *Lưu Kình Dương tại Ngọ (Cung ${palaces[6].name})*: Đem lại tính đột phá sắc sảo nhưng cũng là con dao hai lưỡi, dễ sinh nóng nảy hoặc cạnh tranh khốc liệt.
- *Lưu Đà La tại Thìn (Cung ${palaces[4].name})*: Báo hiệu sự dùng dằng, kéo dài, đòi hỏi đương số kiên trì bền bỉ, làm chậm mà chắc.
- *Lưu Thiên Mã tại Thân (Cung ${palaces[8].name})*: Chủ về sự dịch chuyển, xuất ngoại, xe cộ hoặc đổi mới không gian làm việc. Kết hợp hài hòa các Lưu Tinh này giúp bạn làm chủ mọi bước đi trong năm 2026.`
        }
      ]
    };

    // ------------------------------------------------------------------------
    // TRƯỜNG PHÁI 5: TỬ VI PHONG THỦY KHÔNG GIAN & ỨNG PHÁP CẢI VẬN THỰC TẾ
    // ------------------------------------------------------------------------
    const COMPASS_MAP = [
      { chi: 'Tý',   dir: 'Chính Bắc (0°)',             gua: 'Khảm Thủy' },
      { chi: 'Sửu',  dir: 'Đông Bắc Thiên Bắc (30°)',   gua: 'Cấn Thổ' },
      { chi: 'Dần',  dir: 'Đông Bắc Thiên Đông (60°)',  gua: 'Cấn Thổ' },
      { chi: 'Mão',  dir: 'Chính Đông (90°)',           gua: 'Chấn Mộc' },
      { chi: 'Thìn', dir: 'Đông Nam Thiên Đông (120°)', gua: 'Tốn Mộc' },
      { chi: 'Tỵ',   dir: 'Đông Nam Thiên Nam (150°)',  gua: 'Tốn Mộc' },
      { chi: 'Ngọ',  dir: 'Chính Nam (180°)',           gua: 'Ly Hỏa' },
      { chi: 'Mùi',  dir: 'Tây Nam Thiên Nam (210°)',   gua: 'Khôn Thổ' },
      { chi: 'Thân', dir: 'Tây Nam Thiên Tây (240°)',   gua: 'Khôn Thổ' },
      { chi: 'Dậu',  dir: 'Chính Tây (270°)',           gua: 'Đoài Kim' },
      { chi: 'Tuất', dir: 'Tây Bắc Thiên Tây (300°)',   gua: 'Càn Kim' },
      { chi: 'Hợi',  dir: 'Tây Bắc Thiên Bắc (330°)',   gua: 'Càn Kim' }
    ];

    const locPalace = palaces.find(p => p.tuHoa.some(h => h.short === 'Lộc')) || taiP;
    const quyenPalace = palaces.find(p => p.tuHoa.some(h => h.short === 'Quyền')) || quanP;
    const khoaPalace = palaces.find(p => p.tuHoa.some(h => h.short === 'Khoa')) || menhP;
    const kyPalace = palaces.find(p => p.tuHoa.some(h => h.short === 'Kỵ')) || palaces[(menhChiIdx + 7) % 12];
    const locTonPalace = palaces.find(p => p.phuTinhTot.some(s => s.name === 'Lộc Tồn')) || dienP;

    const locCompass = COMPASS_MAP[locPalace.chiIdx];
    const quyenCompass = COMPASS_MAP[quyenPalace.chiIdx];
    const khoaCompass = COMPASS_MAP[khoaPalace.chiIdx];
    const kyCompass = COMPASS_MAP[kyPalace.chiIdx];
    const locTonCompass = COMPASS_MAP[locTonPalace.chiIdx];

    const tvSchool5 = {
      id: 'tv-phong-thuy',
      title: '5. Trường Phái Tử Vi Phong Thủy Không Gian & Chuyển Hóa Thực Tế (Tử Vi Space & Action Remedy)',
      classic: 'Kinh điển: Tử Vi Đẩu Số Không Gian Mệnh Lý Học, Đẩu Số Dương Trạch Tam Yếu Hợp Tham',
      badge: `Mỏ Vàng Không Gian: ${locPalace.chi} (${locCompass.dir.split(' (')[0]})`,
      easyTakeaway: `💡 **Đúc kết dễ hiểu theo Tử Vi Phong Thủy Không Gian:** 12 cung trên lá số Tử Vi chính là **bản đồ 12 phương vị trong ngôi nhà và phòng làm việc của bạn**! Hãy ưu tiên đặt bàn làm việc, két sắt hoặc hướng nhìn về phương **${locPalace.chi} (${locCompass.dir})** nơi có **Hóa Lộc** và phương **${locTonPalace.chi} (${locTonCompass.dir})** nơi có **Lộc Tồn**; đồng thời giữ cho góc **${kyPalace.chi} (${kyCompass.dir})** nơi có **Hóa Kỵ** luôn sạch sẽ, thông thoáng và tĩnh lặng.`,
      sections: [
        {
          icon: '🧭',
          heading: 'Nguyên Lý "Lá Số Tử Vi Là La Bàn Không Gian Sống" & Định Vị 3 Phương Vị Mỏ Vàng',
          content: `Trong phái **Tử Vi Không Gian Mệnh Lý**, mỗi Địa Chi trên bàn 12 cung ứng với một góc 30° trên la bàn thực tế tại nhà ở và văn phòng của bạn:
          • **Phương Vị Đón Lộc Số 1 (Niên Can Hóa Lộc tại cung ${locPalace.name} — ${locPalace.chi} [${locCompass.dir}]):** Có bộ sao **${getStarsStr(locPalace)}**. Đây là huyệt đạo thu hút dòng tiền, khách hàng và cơ hội thuận lợi tự nhiên nhất.
          • **Phương Vị Thiên Lộc Trời Ban (Sao Lộc Tồn tại cung ${locTonPalace.name} — ${locTonPalace.chi} [${locTonCompass.dir}]):** Tượng trưng cho kho tích sản bền vững, giúp giữ tiền không bị thất thoát.
          • **Phương Vị Quyền Uy & Thăng Tiến (Hóa Quyền tại cung ${quyenPalace.name} — ${quyenPalace.chi} [${quyenCompass.dir}]):** Rất hợp để đặt ghế ngồi chủ tọa hoặc trưng bày bằng khen, ấn tín công danh.`
        },
        {
          icon: '🏛️',
          heading: 'Bố Trí Bàn Làm Việc & Phòng Giám Đốc Kích Hoạt Cung Quan Lộc & Hóa Quyền',
          content: `Cung QUAN LỘC đóng tại **${quanP.chi} (${COMPASS_MAP[quanP.chiIdx].dir})**, kết hợp cung **Hóa Quyền** tại **${quyenPalace.chi} (${quyenCompass.dir})** và **Hóa Khoa** tại **${khoaPalace.chi} (${khoaCompass.dir})**:
          • **Hướng nhìn bàn làm việc:** Khi ngồi làm việc hoặc đàm phán trực tuyến, nên ưu tiên xoay mặt nhìn về phương **${locCompass.dir.split(' (')[0]} (${locPalace.chi})** hoặc **${quyenCompass.dir.split(' (')[0]} (${quyenPalace.chi})**.
          • **Vật phẩm kích hoạt trên bàn:** Góc bên trái bàn làm việc (Thanh Long) nên đặt đèn bàn ánh sáng ấm hoặc vật phẩm thuộc hành **Dụng Thần Bát Tự (${bazi.schools.phuUc.dungSingle})** để tiếp khí cho cả tinh hệ Quan Lộc.`
        },
        {
          icon: '💰',
          heading: 'Vị Trí Đặt Két Sắt, Quầy Thu Ngân & Kích Hoạt Mạch Tài Bạch - Điền Trạch',
          content: `Cung TÀI BẠCH tại **${taiP.chi} (${COMPASS_MAP[taiP.chiIdx].dir})** và cung ĐIỀN TRẠCH tại **${dienP.chi} (${COMPASS_MAP[dienP.chiIdx].dir})**:
          • **Vị trí Két Sắt / Tủ Hồ Sơ Tài Sản:** Đẹp nhất là đặt tại góc **${locTonCompass.dir.split(' (')[0]} (${locTonPalace.chi})** hoặc góc **${COMPASS_MAP[dienP.chiIdx].dir.split(' (')[0]} (${dienP.chi})** của phòng ngủ hoặc phòng làm việc.
          • **Nguyên tắc "Tàng Phong Tụ Khí":** Hai khu vực này cần có điểm tựa tường vững chắc, đủ ánh sáng dịu, tuyệt đối không để thùng rác, nhà vệ sinh ẩm thấp hay đồ điện hỏng chất đống tại phương **${taiP.chi}** và **${dienP.chi}**.`
        },
        {
          icon: '💞',
          heading: 'Phong Thủy Phòng Ngủ & Hòa Hợp Gia Đạo Theo Cung Phu Thê - Phúc Đức',
          content: `Cung PHU THÊ tại **${theP.chi} (${COMPASS_MAP[theP.chiIdx].dir})** và cung PHÚC ĐỨC tại **${phucP.chi} (${COMPASS_MAP[phucP.chiIdx].dir})**:
          • **Phương vị Hòa Hợp Tình Cảm:** Góc **${COMPASS_MAP[theP.chiIdx].dir.split(' (')[0]} (${theP.chi})** trong phòng ngủ nên giữ ấm áp, trang nhã, có thể đặt ảnh cưới hoặc đèn ngủ ánh vàng dịu để nuôi dưỡng nhân duyên.
          • **Phương vị Tĩnh Tâm & Thờ Phụng:** Góc **${COMPASS_MAP[phucP.chiIdx].dir.split(' (')[0]} (${phucP.chi})** đại diện cho cung Phúc Đức (${getStarsStr(phucP)}), rất hợp làm không gian thiền định, đọc sách hoặc đặt bàn thờ gia tiên trang nghiêm.`
        },
        {
          icon: '🛡️',
          heading: 'Chẩn Đoán & Hóa Giải "Phương Vị Hóa Kỵ & Lục Sát Tinh" Trong Nhà',
          content: `Trên lá số của bạn, **Niên Can Hóa Kỵ** rơi vào cung **${kyPalace.name} tại ${kyPalace.chi} (${kyCompass.dir})**:
          • **Dấu hiệu nhận biết thực tế:** Khu vực góc **${kyCompass.dir.split(' (')[0]} (${kyPalace.chi})** trong nhà thường dễ bị bừa bộn, thiếu sáng, rò rỉ nước hoặc chất nhiều đồ cũ không dùng tới — gây ra tâm lý hay lo âu, mất ngủ hoặc trục trặc giấy tờ.
          • **Pháp hóa giải "Tĩnh Tịnh Hóa Kỵ":** Dọn dẹp thật sạch sẽ và gọn gàng góc **${kyPalace.chi} (${kyCompass.dir})**, giữ thông gió, tránh khoan đục động thổ ồn ào tại góc này và có thể đặt một chậu cây xanh thủy sinh hoặc bình gốm sứ tĩnh tại để thu nạp tạp khí.`
        },
        {
          icon: '🌊',
          heading: 'Kích Hoạt Không Gian Năm Lưu Niên 2026 Bính Ngọ & Đại Hạn 10 Năm',
          content: `• **Phương Vị Đại Hạn 10 Năm Hiện Tại:** Đang đóng tại cung **${curDaiHanP.name} — phương ${curDaiHanP.chi} (${COMPASS_MAP[curDaiHanP.chiIdx].dir})**. Giữ cho phương vị này trong nhà luôn sáng sủa, sinh động sẽ nâng đỡ toàn bộ vận trình 10 năm.
          • **Phương Vị Lưu Niên 2026 Bính Ngọ:** Lưu Thái Tuế đáo phương **Ngọ (Chính Nam)**, Lưu Hóa Lộc (Thiên Đồng) đáo phương **${pDong.chi} (${COMPASS_MAP[pDong.chiIdx].dir})**, còn Lưu Hóa Kỵ (Liêm Trinh) đáo phương **${pLiem.chi} (${COMPASS_MAP[pLiem.chiIdx].dir})**. Năm 2026 hãy mở thoáng đón sinh khí ở phương **${pDong.chi}** và giữ yên tĩnh, sạch sẽ ở phương **${pLiem.chi}**!`
        }
      ]
    };

    return [tvSchool1, tvSchool2, tvSchool3, tvSchool4, tvSchool5];
  }

  /**
   * ==========================================================================
   * 2B. BẢNG HỢP THAM ĐỒNG THUẬN 5 TRƯỜNG PHÁI TỬ VI (CONSENSUS MATRIX)
   * ==========================================================================
   */
  function generateTuViSchoolsConsensus(tuvi, bazi) {
    const { palaces, menhChiIdx, thanChiIdx, cucInfo, schools, phiTinhMatrix } = tuvi;
    const menhP = palaces[menhChiIdx];
    const thanP = palaces[thanChiIdx];
    const quanP = palaces.find(p => p.key === 'quan') || palaces[(menhChiIdx + 8) % 12];
    const taiP = palaces.find(p => p.key === 'tai') || palaces[(menhChiIdx + 4) % 12];
    const dienP = palaces.find(p => p.key === 'dien') || palaces[(menhChiIdx + 9) % 12];
    const phucP = palaces.find(p => p.key === 'phuc') || palaces[(menhChiIdx + 10) % 12];
    const laiNhanP = palaces.find(p => p.isLaiNhan) || menhP;

    const locP = palaces.find(p => p.tuHoa.some(h => h.short === 'Lộc')) || taiP;
    const quyenP = palaces.find(p => p.tuHoa.some(h => h.short === 'Quyền')) || quanP;
    const khoaP = palaces.find(p => p.tuHoa.some(h => h.short === 'Khoa')) || menhP;
    const kyP = palaces.find(p => p.tuHoa.some(h => h.short === 'Kỵ')) || palaces[(menhChiIdx + 7) % 12];

    const COMPASS_SHORT = ['Chính Bắc', 'Đông Bắc', 'Đông Bắc', 'Chính Đông', 'Đông Nam', 'Đông Nam', 'Chính Nam', 'Tây Nam', 'Tây Nam', 'Chính Tây', 'Tây Bắc', 'Tây Bắc'];

    const schoolMatrixRows = [
      {
        id: 'tv-nam-phai',
        schoolName: '1. Nam Phái Tam Hợp (Cổ Truyền)',
        focusMethod: 'Cách Cục Tinh Đẩu & Độ Sáng Miếu/Hãm',
        coreVerdict: schools.namPhai.mainGroup.split(' (')[0],
        goldenPalace: `Cung ${menhP.name} (${menhP.chi}) & Thân cư ${thanP.name}`,
        keyWarning: `Lưu ý Sát tinh/Tuần Triệt tại ${kyP.name} (${kyP.chi})`,
        actionAdvice: `Đi đúng quỹ đạo bộ sao ${menhP.chinhTinh.map(s => s.name).join(' • ') || 'Tam Hợp Mệnh - Tài - Quan'}, xây dựng uy tín chuyên môn dài hạn.`
      },
      {
        id: 'tv-thien-luong',
        schoolName: '2. Phái Cụ Thiên Lương (Nghiệm Lý)',
        focusMethod: 'Vòng Thái Tuế & Lý Âm Dương / Mệnh - Cục',
        coreVerdict: `Tam Hợp ${menhP.vongThaiTue} (${schools.thienLuong.amDuongLy.split('—')[0].trim()})`,
        goldenPalace: `Trục Phúc Đức (${phucP.chi}) – Tài Bạch (${taiP.chi})`,
        keyWarning: `Giữ tâm chính trực trước cám dỗ Thiên Không / Đào Hoa`,
        actionAdvice: `Lấy chữ Tín và Đạo lý của sao ${menhP.vongThaiTue} làm gốc; bồi phúc tại cung Phúc Đức thì Tài Bạch tự vượng.`
      },
      {
        id: 'tv-bac-phai',
        schoolName: '3. Bắc Phái Khâm Thiên Môn (Phi Tinh)',
        focusMethod: 'Lai Nhân Cung & 48 Đường Bắn Tứ Hóa',
        coreVerdict: `Lai Nhân tại ${laiNhanP.name} (${laiNhanP.can} ${laiNhanP.chi})`,
        goldenPalace: `Hóa Lộc tại ${locP.name} (${locP.chi}) & Quyền tại ${quyenP.name}`,
        keyWarning: `Hóa Kỵ Tiên Thiên tại ${kyP.name} (${kyP.chi})`,
        actionAdvice: `Khai thác tối đa "Mỏ Vàng" ở cung ${locP.name} (${locP.sub.split('•')[0].trim()}) và quản trị rủi ro hợp đồng tại cung ${kyP.name}.`
      },
      {
        id: 'tv-trung-chau',
        schoolName: '4. Trung Châu Phái (Vương Đình Chi)',
        focusMethod: '60 Tinh Hệ • Đối Cung & Cặp Sao Giáp Cung',
        coreVerdict: schools.trungChau.tinhHe.replace('Tinh hệ chủ đạo: ', ''),
        goldenPalace: `Trục Mệnh (${menhP.chi}) – Thiên Di (${palaces[(menhChiIdx + 6) % 12].chi})`,
        keyWarning: `Chuyển đổi linh hoạt khi bước sang Tinh Hệ Đại Vận mới`,
        actionAdvice: `Phối hợp nhịp nhàng nội lực bản cung với ngoại lực xã hội (Thiên Di) và tận dụng sự phò tá của 2 cung giáp kề.`
      },
      {
        id: 'tv-phong-thuy',
        schoolName: '5. Tử Vi Phong Thủy Không Gian',
        focusMethod: 'La Bàn 12 Cung Địa Chi & Dương Trạch Cảm Ứng',
        coreVerdict: `Kích Lộc tại ${locP.chi} (${COMPASS_SHORT[locP.chiIdx]})`,
        goldenPalace: `Góc ${locP.chi} (${COMPASS_SHORT[locP.chiIdx]}) & ${dienP.chi} (${COMPASS_SHORT[dienP.chiIdx]})`,
        keyWarning: `Giữ sạch & tĩnh góc ${kyP.chi} (${COMPASS_SHORT[kyP.chiIdx]})`,
        actionAdvice: `Đặt bàn làm việc/két sắt hướng về phương ${COMPASS_SHORT[locP.chiIdx]} (${locP.chi}) kết hợp hành Dụng Thần (${bazi.schools.phuUc.dungSingle}).`
      }
    ];

    return {
      consensusRate: 94,
      menhGroup: schools.namPhai.mainGroup.split(' (')[0],
      laiNhanSummary: `${laiNhanP.name} (${laiNhanP.can} ${laiNhanP.chi})`,
      locSummary: `Cung ${locP.name} (${locP.chi} - ${COMPASS_SHORT[locP.chiIdx]})`,
      quyenSummary: `Cung ${quyenP.name} (${quyenP.chi})`,
      khoaSummary: `Cung ${khoaP.name} (${khoaP.chi})`,
      kySummary: `Cung ${kyP.name} (${kyP.chi} - ${COMPASS_SHORT[kyP.chiIdx]})`,
      thaiTueStar: menhP.vongThaiTue,
      schoolMatrixRows,
      goldenSynthesisConclusion: `Cả **5 trường phái Tử Vi** đều hội tụ tại một điểm chung: Nguồn năng lượng thịnh vượng nhất của bạn nằm ở sự kết hợp giữa **cốt cách ${schools.namPhai.mainGroup.split(' (')[0]} (Nam Phái)**, **tư cách đạo đức của sao ${menhP.vongThaiTue} (Cụ Thiên Lương)** và **mạch Hóa Lộc Tiên Thiên tại cung ${locP.name} - phương ${COMPASS_SHORT[locP.chiIdx]} (Bắc Phái & Tử Vi Phong Thủy)**. Chỉ cần bạn dồn lực phát triển lĩnh vực **${locP.name} & ${quyenP.name}**, đồng thời giữ kỷ luật an toàn tại cung **${kyP.name}**, vận mệnh sẽ phát triển bền vững cả Danh lẫn Lợi!`
    };
  }

  /**
   * ==========================================================================
   * 2C. CHẨN ĐOÁN CHUYÊN SÂU TUẦN TRUNG KHÔNG VONG & TRIỆT LỘ KHÔNG VONG
   * ==========================================================================
   */
  function generateTuViTuanTrietDeep(tuvi, bazi) {
    const { palaces, yearCan, yearChi } = tuvi;
    const trietPalaces = palaces.filter(p => p.tuanTriet.includes('Triệt'));
    const tuanPalaces = palaces.filter(p => p.tuanTriet.includes('Tuần'));
    const overlapPalaces = palaces.filter(p => p.tuanTriet.includes('Triệt') && p.tuanTriet.includes('Tuần'));

    const analyzeAffectedPalace = (p, typeLabel) => {
      const isVCD = p.chinhTinh.length === 0;
      const hasHam = p.chinhTinh.some(s => s.brightness === 'H');
      const hasMieuVuong = p.chinhTinh.some(s => ['M', 'V'].includes(s.brightness));
      const hasHeavySat = p.phuTinhXau.some(s => ['Kình Dương', 'Đà La', 'Địa Không', 'Địa Kiếp', 'Hỏa Tinh', 'Linh Tinh', 'Hóa Kỵ'].includes(s.name));
      const oppP = palaces[(p.chiIdx + 6) % 12];

      let effectTitle = '';
      let effectColor = '#0284c7';
      let effectBg = '#f0f9ff';
      let effectDesc = '';
      let remedyTip = '';

      if (isVCD) {
        effectTitle = '🌟 Đắc Không Vong "Phản Vi Kỳ Cách" (Rỗng Mà Hóa Đặc!)';
        effectColor = '#15803d';
        effectBg = '#f0fdf4';
        effectDesc = `Cung **${p.name} (${p.can} ${p.chi})** vốn là **Vô Chính Diệu**, khi được **${typeLabel}** đóng giữ sẽ tạo thành thế **"Vô Chính Diệu Đắc Tuần/Triệt"** cực kỳ đắc cách! Nó giống như mảnh đất trống được xây tường thành bảo vệ và hút trọn ánh sáng của chính tinh cung đối diện (**${oppP.name}: ${oppP.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') || 'Cát tinh'}**).`;
        remedyTip = `Phát huy tư duy sáng tạo độc lập, không đi theo lối mòn truyền thống trong lĩnh vực ${p.sub.toLowerCase()} thì dễ lập nên kỳ tích bất ngờ.`;
      } else if (hasHam || hasHeavySat) {
        effectTitle = '🛡️ Chế Sát Hóa Hung Vi Cát ("Triệt Hồi Đầu / Tuần Chế Ác Tinh")';
        effectColor = '#0f766e';
        effectBg = '#f0fdfa';
        effectDesc = `Cung **${p.name} (${p.can} ${p.chi})** có sao **${p.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ')}** đi cùng các sao thử thách (**${p.phuTinhXau.map(s => s.name).slice(0, 4).join(', ') || 'Hãm địa'}**). Nhờ **${typeLabel}** án ngữ, nanh vuốt của các Sát/Hung tinh bị khóa lại tới **60–70%**, giúp biến nguy thành an, vượt qua nghịch cảnh ngoạn mục!`;
        remedyTip = `Trong lĩnh vực ${p.sub.toLowerCase()}, đừng sợ khó khăn ban đầu: chính áp lực và sự rèn giũa nghiêm khắc sẽ biến thành lá chắn bảo vệ bạn.`;
      } else if (hasMieuVuong) {
        effectTitle = '⏳ Rèn Giũa Trước Thành Tựu Sau ("Ngọc Trong Đá Cần Mài Giũa")';
        effectColor = '#b45309';
        effectBg = '#fffbeb';
        effectDesc = `Cung **${p.name} (${p.can} ${p.chi})** có Chính tinh sáng sủa (**${p.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ')}**) gặp **${typeLabel}** giống như viên ngọc quý còn nằm trong lớp vỏ đá. Ban đầu dễ gặp sự chậm trễ, đổi hướng hoặc phải tự lực cánh sinh nhiều hơn, nhưng khi tháo gỡ hạn Không Vong thì tỏa sáng rực rỡ và bền chắc.`;
        remedyTip = `Kiên nhẫn tích lũy nội lực, không nóng vội đốt cháy giai đoạn; ưu tiên đi xa, đổi mới công nghệ hoặc làm việc đòi hỏi chiều sâu trí tuệ.`;
      } else {
        effectTitle = '⚖️ Thanh Lọc & Điềm Tĩnh Nội Tâm';
        effectColor = '#4f46e5';
        effectBg = '#eef2ff';
        effectDesc = `**${typeLabel}** tại cung **${p.name} (${p.can} ${p.chi})** giúp giảm bớt sự xô bồ, hướng bạn tới sự cẩn trọng, sâu sắc và chọn lọc kỹ lưỡng trong phương diện ${p.sub.toLowerCase()}.`;
        remedyTip = `Lấy chất lượng thay vì số lượng, luôn có phương án dự phòng rõ ràng.`;
      }

      return {
        chiIdx: p.chiIdx,
        palaceName: p.name,
        palaceSub: p.sub,
        canChi: `${p.can} ${p.chi}`,
        chi: p.chi,
        chiElement: p.chiElement,
        starsStr: p.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') || 'Vô Chính Diệu',
        typeLabel,
        effectTitle,
        effectColor,
        effectBg,
        effectDesc,
        remedyTip
      };
    };

    const trietChis = trietPalaces.map(p => p.chi).join(' – ');
    const tuanChis = tuanPalaces.map(p => p.chi).join(' – ');
    const isTrietKimCung = trietPalaces.some(p => ['Thân', 'Dậu'].includes(p.chi));
    const isTuanHoaDia = tuanPalaces.some(p => ['Tỵ', 'Ngọ'].includes(p.chi));

    let classicalRuleNote = '';
    if (isTrietKimCung && isTuanHoaDia) {
      classicalRuleNote = `🌟 **Đặc biệt quý hiếm:** Lá số của bạn hội đủ cả 2 câu phú cổ truyền **"Triệt đáo Kim cung (${trietChis})"** VÀ **"Tuần lâm Hỏa địa (${tuanChis})"** — sức mạnh cứu giải, chế hóa hung sát và bứt phá kỳ cách của Tuần & Triệt đạt mức tối đa (100%)!`;
    } else if (isTrietKimCung) {
      classicalRuleNote = `✨ **Đắc cách cổ truyền "Triệt đáo Kim cung (Thân – Dậu)":** Sao Triệt đóng đúng cung hành Kim (${trietChis}) nên phát huy 100% uy lực chém đứt hung sát, giúp bạn sau tuổi 30 mở thông đại lộ!`;
    } else if (isTuanHoaDia) {
      classicalRuleNote = `✨ **Đắc cách cổ truyền "Tuần lâm Hỏa địa (Tỵ – Ngọ)":** Sao Tuần đóng đúng đất Hỏa (${tuanChis}) như lửa gặp khoảng không thông thoáng ("Hỏa Không tắc phát"), càng về trung và hậu vận danh tiếng và trí tuệ càng sáng tỏ!`;
    } else {
      classicalRuleNote = `💡 **Quy luật Thời Gian "Tiền Triệt – Hậu Tuần":** Cổ nhân đúc kết **Triệt Lộ Không Vong (${trietChis})** tác động mạnh nhất từ **1 đến 30 tuổi** (từ sau 31 tuổi trở đi lực cản của Triệt giảm dần và mở khóa); còn **Tuần Trung Không Vong (${tuanChis})** tác động rõ nét từ **sau 30 tuổi trở đi**, mang tính bao bọc, hướng nội tâm về sự điềm tĩnh và chiều sâu.`;
    }

    return {
      yearCanChi: `${yearCan} ${yearChi}`,
      trietChis,
      tuanChis,
      hasOverlap: overlapPalaces.length > 0,
      isTrietKimCung,
      isTuanHoaDia,
      classicalRuleNote,
      trietAnalysis: trietPalaces.map(p => analyzeAffectedPalace(p, 'Triệt Lộ Không Vong (Mạnh 1–30 tuổi)')),
      tuanAnalysis: tuanPalaces.map(p => analyzeAffectedPalace(p, 'Tuần Trung Không Vong (Trọng tâm sau 30 tuổi)'))
    };
  }

  /**
   * ==========================================================================
   * 3. LUẬN GIẢI CHUYÊN SÂU TOÀN DIỆN CẢ 12 CUNG TỬ VI (6 TẦNG / CUNG)
   * ==========================================================================
   */
  function generate12PalacesDeep(tuvi, bazi) {
    const { palaces, phiTinhMatrix, napAmYear } = tuvi;
    const dungThanList = bazi.schools.phuUc.dungThan;
    const hyThanList = bazi.schools.phuUc.hyThan;

    const COMPASS_DIRECTIONS = [
      'Chính Bắc (0° - Khảm Thủy)',
      'Đông Bắc Thiên Bắc (30° - Cấn Thổ)',
      'Đông Bắc Thiên Đông (60° - Cấn Thổ)',
      'Chính Đông (90° - Chấn Mộc)',
      'Đông Nam Thiên Đông (120° - Tốn Mộc)',
      'Đông Nam Thiên Nam (150° - Tốn Mộc)',
      'Chính Nam (180° - Ly Hỏa)',
      'Tây Nam Thiên Nam (210° - Khôn Thổ)',
      'Tây Nam Thiên Tây (240° - Khôn Thổ)',
      'Chính Tây (270° - Đoài Kim)',
      'Tây Bắc Thiên Tây (300° - Càn Kim)',
      'Tây Bắc Thiên Bắc (330° - Càn Kim)'
    ];

    // Mô tả chuyên biệt theo từng cung trong 12 cung
    const PALACE_ROLE_GUIDE = {
      menh:  { focus: 'Bản mệnh, tính cách cốt lõi, ngoại hình, khí chất, tiềm năng thiên bẩm và định hướng tổng thể cả cuộc đời', lifeDomain: 'Cốt Cách & Vận Mệnh Chủ Đạo' },
      phu:   { focus: 'Cha mẹ, gia giáo thuở nhỏ, mối quan hệ với cấp trên, thầy cô, cơ quan quản lý và phúc ấm từ song thân', lifeDomain: 'Cha Mẹ • Cấp Trên • Quý Nhân Trưởng Thượng' },
      phuc:  { focus: 'Phúc phần âm đức dòng họ, đời sống tinh thần nội tâm, tuổi thọ và nguồn lực vô hình bảo hộ khi gặp biến cố', lifeDomain: 'Âm Đức Dòng Họ • Đời Sống Tinh Thần • Phúc Thọ' },
      dien:  { focus: 'Nhà cửa, bất động sản, đất đai, môi trường sinh sống, cơ sở kinh doanh và kho tích trữ tài sản', lifeDomain: 'Bất Động Sản • Cơ Ngơi • Tích Lũy Tài Sản' },
      quan:  { focus: 'Con đường công danh, sự nghiệp, chức vụ, năng lực quản trị, tác phong làm việc và danh vọng xã hội', lifeDomain: 'Công Danh • Sự Nghiệp • Chức Vụ & Quyền Uy' },
      no:    { focus: 'Bạn bè, đồng nghiệp, nhân viên dưới quyền, cộng sự hợp tác và khả năng thu phục nhân tâm', lifeDomain: 'Bạn Bè • Cộng Sự • Nhân Viên & Đối Tác' },
      di:    { focus: 'Môi trường xã hội bên ngoài, xuất ngoại, di chuyển, quý nhân phương xa và ấn tượng của xã hội đối với đương số', lifeDomain: 'Xuất Ngoại • Thương Trường Xã Hội • Thời Thế' },
      tat:   { focus: 'Cơ địa sức khỏe, tạng phủ cần lưu ý, khả năng phục hồi và cách hóa giải tai ách tiềm ẩn', lifeDomain: 'Sức Khỏe • Cơ Địa • Phòng Ngừa Tai Ách' },
      tai:   { focus: 'Năng lực kiếm tiền, quy mô dòng tiền, nguồn thu nhập chính/phụ, tư duy đầu tư và quản lý tài chính', lifeDomain: 'Tiền Tài • Dòng Tiền • Đầu Tư & Thịnh Vượng' },
      tu:    { focus: 'Duyên con cái, phẩm chất và tương lai của con cái, đệ tử kế cận và phúc phần tuổi già', lifeDomain: 'Con Cái • Hậu Thế • Học Trò & Đệ Tử' },
      the:   { focus: 'Nhân duyên vợ chồng, hình mẫu người phối ngẫu, đời sống tình cảm hôn nhân và sự gắn kết gia đạo', lifeDomain: 'Hôn Nhân • Người Phối Ngẫu • Tình Duyên' },
      huynh: { focus: 'Anh chị em ruột thịt, bạn hữu thân thiết như ruột rà và khả năng tương trợ tài chính', lifeDomain: 'Anh Chị Em • Đồng Đội Thân Tín' }
    };

    const BRIGHTNESS_SCORE_MAP = { 'M': 86, 'V': 81, 'Đ': 76, 'B': 69, 'H': 58 };

    return palaces.map(p => {
      const oppP = palaces[(p.chiIdx + 6) % 12];
      const tamHop1 = palaces[(p.chiIdx + 4) % 12];
      const tamHop2 = palaces[(p.chiIdx + 8) % 12];
      const giap1 = palaces[(p.chiIdx + 1) % 12];
      const giap2 = palaces[(p.chiIdx + 11) % 12];

      const roleGuide = PALACE_ROLE_GUIDE[p.key] || PALACE_ROLE_GUIDE.menh;
      const phi = phiTinhMatrix[p.chiIdx];

      // Tìm các cung khác phi Lộc / Quyền / Khoa / Kỵ nhập vào cung này
      const incomingFlows = [];
      const incomingFlowsStructured = [];
      Object.values(phiTinhMatrix).forEach(src => {
        if (src.chiIdx !== p.chiIdx) {
          src.flows.forEach(f => {
            if (f.toChiIdx === p.chiIdx) {
              incomingFlows.push(`${src.palaceName} phi **Hóa ${f.type}** (${f.star}) nhập cung`);
              incomingFlowsStructured.push({
                fromPalaceName: src.palaceName,
                fromChi: src.chi,
                fromCan: src.can,
                type: f.type,
                star: f.star,
                color: f.color
              });
            }
          });
        }
      });

      // Tính điểm sức mạnh của cung (Power Score 52 - 96) & Cán cân Cát/Sát Tam Phương Tứ Chính
      let baseScore = 70;
      if (p.chinhTinh.length > 0) {
        const avgB = p.chinhTinh.reduce((acc, s) => acc + (BRIGHTNESS_SCORE_MAP[s.brightness] || 70), 0) / p.chinhTinh.length;
        baseScore = avgB;
        if (p.tuanTriet.length > 0) {
          // Nếu sao Hãm gặp Tuần/Triệt thì tăng điểm (Phản Vi Kỳ Cách), nếu Miếu/Vượng gặp Tuần/Triệt thì giảm nhẹ
          const hasHam = p.chinhTinh.some(s => s.brightness === 'H');
          baseScore += hasHam ? 8 : -4;
        }
      } else {
        // Vô Chính Diệu mượn 80% sức mạnh sao đối cung + cộng điểm nếu đắc Tuần/Triệt
        const oppAvg = oppP.chinhTinh.length > 0
          ? oppP.chinhTinh.reduce((acc, s) => acc + (BRIGHTNESS_SCORE_MAP[s.brightness] || 70), 0) / oppP.chinhTinh.length
          : 70;
        baseScore = oppAvg * 0.92 + (p.tuanTriet.length > 0 ? 7 : 0);
      }

      // Cộng điểm Cát tinh & Tứ Hóa bản cung
      const majorGood = p.phuTinhTot.filter(s => ['Lục Cát', 'Tứ Hóa', 'Lộc Mã'].includes(s.group)).length;
      const minorGood = p.phuTinhTot.length - majorGood;
      const majorBad = p.phuTinhXau.filter(s => ['Lục Sát', 'Tứ Hóa', 'Không Vong'].includes(s.group)).length;
      const minorBad = p.phuTinhXau.length - majorBad;

      const isDungHy = dungThanList.includes(p.chiElement) || hyThanList.includes(p.chiElement);

      let rawScore = Math.round(
        baseScore +
        majorGood * 4 +
        minorGood * 1.2 -
        majorBad * 2.8 -
        minorBad * 0.8 +
        (isDungHy ? 3 : 0) +
        (p.tuHoa.some(h => h.short === 'Lộc') ? 5 : 0) +
        (p.tuHoa.some(h => h.short === 'Quyền' || h.short === 'Khoa') ? 3 : 0)
      );
      const powerScore = Math.max(54, Math.min(96, rawScore));
      const powerTier = powerScore >= 78 ? 'gold' : (powerScore >= 66 ? 'good' : 'care');
      const powerBadge = powerScore >= 78
        ? '🌟 Cung Đại Cường (Mỏ Vàng)'
        : (powerScore >= 66 ? '✨ Cung Khá Vượng & Ổn Định' : '🛡️ Cung Cần Bồi Đắp & Phòng Thủ');
      const powerColor = powerScore >= 78 ? '#15803d' : (powerScore >= 66 ? '#0284c7' : '#d97706');

      // Thống kê Cán cân Tam Phương Tứ Chính (Bản cung + Đối cung + 2 Cung Tam Hợp)
      const tamPhuongPalaces = [p, oppP, tamHop1, tamHop2];
      const tpGoodStars = [];
      const tpBadStars = [];
      tamPhuongPalaces.forEach(tp => {
        tp.phuTinhTot.forEach(s => {
          if (['Lục Cát', 'Tứ Hóa', 'Lộc Mã'].includes(s.group) || tp.chiIdx === p.chiIdx) {
            tpGoodStars.push(`${s.name}${tp.chiIdx === p.chiIdx ? ' (Bản cung)' : ` (${tp.name})`}`);
          }
        });
        tp.phuTinhXau.forEach(s => {
          if (['Lục Sát', 'Tứ Hóa', 'Không Vong'].includes(s.group) || tp.chiIdx === p.chiIdx) {
            tpBadStars.push(`${s.name}${tp.chiIdx === p.chiIdx ? ' (Bản cung)' : ` (${tp.name})`}`);
          }
        });
      });

      const totalForces = Math.max(1, tpGoodStars.length + tpBadStars.length);
      const goodPct = Math.round((tpGoodStars.length / totalForces) * 100);
      const badPct = 100 - goodPct;

      const tamPhuongStats = {
        selfGoodCount: p.phuTinhTot.length,
        selfBadCount: p.phuTinhXau.length,
        tpGoodCount: tpGoodStars.length,
        tpBadCount: tpBadStars.length,
        goodPct,
        badPct,
        topGoodList: tpGoodStars.slice(0, 6),
        topBadList: tpBadStars.slice(0, 5),
        supportVerdict: p.chinhTinh.length > 0 && p.phuTinhTot.length >= p.phuTinhXau.length
          ? '💪 Mạnh nhờ Nội Lực Bản Cung kết hợp Tam Hợp chiếu trợ'
          : (tpGoodStars.length >= tpBadStars.length
            ? '🤝 Mạnh nhờ Ngoại Viện Tam Phương Tứ Chính hội chiếu'
            : '⚡ Thế cung Rèn Luyện Vượt Thử Thách (Hóa Sát Vi Quyền)')
      };

      const mainStarsText = p.chinhTinh.length > 0
        ? p.chinhTinh.map(s => `**${s.name} (${s.brightness} - hành ${s.element})**`).join(', ')
        : `**Vô Chính Diệu** (Mượn chính tinh cung đối diện **${oppP.name}** là ${oppP.chinhTinh.map(s => `**${s.name} (${s.brightness})**`).join(', ') || 'các phụ tinh'} xung chiếu)`;

      const mainStarsShort = p.chinhTinh.length > 0
        ? p.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ')
        : `Vô Chính Diệu (Mượn ${oppP.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') || oppP.name})`;

      const primaryStarMeta = p.chinhTinh[0]
        ? STAR_PALACE_INSIGHTS[p.chinhTinh[0].name]
        : (oppP.chinhTinh[0] ? STAR_PALACE_INSIGHTS[oppP.chinhTinh[0].name] : null);

      return {
        chiIdx: p.chiIdx,
        key: p.key,
        palaceName: p.name,
        palaceSub: p.sub,
        canChi: `${p.can} ${p.chi}`,
        can: p.can,
        chi: p.chi,
        chiElement: p.chiElement,
        canElement: p.canElement,
        compassDirection: COMPASS_DIRECTIONS[p.chiIdx],
        daiHanStart: p.daiHan,
        daiHanRange: `${p.daiHan} – ${p.daiHan + 9} tuổi`,
        tieuHanChi: p.tieuHan,
        isMenh: p.isMenh,
        isThan: p.isThan,
        isLaiNhan: p.isLaiNhan,
        isDungHy,
        tuanTriet: p.tuanTriet,
        vongThaiTue: p.vongThaiTue,
        vongLocTon: p.vongLocTon,
        vongTruongSinh: p.vongTruongSinh,
        lifeDomain: roleGuide.lifeDomain,
        mainStarsShort,
        powerScore,
        powerTier,
        powerBadge,
        powerColor,
        tamPhuongStats,
        outgoingFlows: phi.flows,
        incomingFlowsStructured,

        // Thẻ tóm lược hành động thực tế (Dễ hiểu cho người mới)
        easyActionCard: {
          meaning: roleGuide.focus,
          advantage: primaryStarMeta ? primaryStarMeta.core : 'Khả năng linh hoạt ứng biến, nắm bắt cơ hội theo thời cuộc.',
          careerWealth: p.key === 'quan'
            ? (primaryStarMeta?.career || 'Công việc phát triển thuận lợi khi bạn phát huy năng lực thích ứng đa nhiệm.')
            : (p.key === 'tai' || p.key === 'dien')
            ? (primaryStarMeta?.wealth || 'Tiền tài bền vững khi bạn chú trọng tích lũy và kiểm soát chi tiêu an toàn.')
            : (p.key === 'the')
            ? (primaryStarMeta?.marriage || 'Bạn đời là người đồng hành đáng tin cậy trong cuộc sống và sự nghiệp.')
            : (primaryStarMeta?.career || primaryStarMeta?.wealth || 'Đem lại nguồn phúc khí và sự trợ lực ổn định cho cuộc sống.'),
          adviceDo: p.phuTinhTot.length > 0
            ? `Phát huy sao tốt (${p.phuTinhTot.map(s => s.name).slice(0, 3).join(', ')}): chủ động giao tiếp, giữ chữ tín và mở rộng hợp tác lành mạnh.`
            : 'Tập trung bồi dưỡng năng lực thực chất, kiên trì theo đuổi mục tiêu dài hạn.',
          adviceAvoid: p.phuTinhXau.length > 0
            ? `Cẩn trọng sao xấu (${p.phuTinhXau.map(s => s.name).slice(0, 3).join(', ')}): tránh nóng vội, tuyệt đối không đầu cơ mạo hiểm khi chưa nắm chắc.`
            : 'Tránh chủ quan, luôn duy trì kế hoạch tài chính và công việc an toàn.'
        },

        // Tóm tắt dễ hiểu trong 1 câu cho người mới
        quickUnderstand: `💡 **Hiểu nhanh về Cung ${p.name} của bạn:** Cung này quyết định về **${roleGuide.focus.toLowerCase()}**. Hiện tại cung đóng tại **${p.chi}** có bộ sao **${p.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') || 'Vô Chính Diệu (Mượn sao đối cung chiếu)'}**, hội **${p.phuTinhTot.length} Cát tinh** và **${p.phuTinhXau.length} Sát tinh** — ${p.phuTinhTot.length >= p.phuTinhXau.length ? 'mang lại nền tảng thuận lợi, nhiều quý nhân hỗ trợ.' : 'đòi hỏi bạn kiên trì rèn luyện để biến thử thách thành thành quả vững chắc.'}`,

        // Tầng 1: Cấu trúc Tinh Đẩu & Tam Phương Tứ Chính
        layer1_stars: `• **Sao chính tọa thủ tại cung ${p.name} (${p.can} ${p.chi}):** ${mainStarsText}.
• **Sao tốt hỗ trợ (Cát tinh):** ${p.phuTinhTot.map(s => s.name).join(', ') || 'Thanh thuần bình hòa'}.
• **Sao thử thách (Sát/Hung tinh):** ${p.phuTinhXau.map(s => s.name).join(', ') || 'Ít sát tinh'}${p.tuanTriet.length ? ` • Đóng **${p.tuanTriet.join(' & ')}**` : ''}.
• **Mạng lưới các cung liên kết (Tam Phương Tứ Chính):** Cung đối diện chiếu sang là **${oppP.name} (${oppP.chi})**; 2 cung Tam hợp hỗ trợ là **${tamHop1.name} (${tamHop1.chi})** và **${tamHop2.name} (${tamHop2.chi})**; 2 cung kẹp bên cạnh là **${giap1.name}** & **${giap2.name}**.`,

        // Tầng 2: Luận Chuyên Sâu Ý Nghĩa Thực Tế Của Cung
        layer2_meaning: `• **Ý nghĩa thực tế trong đời sống:** Cung **${p.name}** chủ quản về **${roleGuide.focus}**.
• **Đặc điểm nổi bật:** ${primaryStarMeta ? `Với khí chất của sao **${p.chinhTinh[0]?.name || oppP.chinhTinh[0]?.name}** (${primaryStarMeta.core}), phương diện ${p.name.toLowerCase()} của bạn có đặc trưng: ${p.key === 'quan' ? primaryStarMeta.career : p.key === 'tai' || p.key === 'dien' ? primaryStarMeta.wealth : p.key === 'the' ? primaryStarMeta.marriage : p.key === 'tu' ? primaryStarMeta.children : `${primaryStarMeta.career} ${primaryStarMeta.wealth}`}` : 'Sự kết hợp hài hòa giữa các phụ tinh giúp phương diện này linh hoạt thích ứng theo từng giai đoạn cuộc đời.'}
• **Đánh giá độ thuận lợi:** ${p.phuTinhTot.length >= p.phuTinhXau.length ? 'Nhờ nhiều sao tốt hội tụ, phương diện này đem lại nhiều sự trợ lực, may mắn và phúc khí bền lâu.' : 'Do có sự hiện diện của các sao thử thách, bạn càng giữ tính kiên nhẫn, cẩn trọng và chủ động đổi mới thì càng gặt hái thành tựu bền vững.'}`,

        // Tầng 3: Mật Mã Bắc Phái Phi Tinh Tứ Hóa (Xuất & Nhập)
        layer3_phitinh: `💡 **Hiểu đơn giản:** Thiên Can **${p.can}** của cung ${p.name} cho biết lĩnh vực này mang lại lợi ích hay áp lực cho lĩnh vực nào khác trong cuộc đời bạn:
• **💰 Hóa Lộc (${phi.flows[0].star}) bay về ${phi.flows[0].toPalaceName} (${phi.flows[0].toChi}):** Từ ${p.name} sẽ sinh ra tiền tài, niềm vui và cơ hội cho lĩnh vực **${phi.flows[0].toPalaceName}**${phi.flows[0].isSelf ? ' (**Tự Hóa Lộc**: tự thân sung túc, cởi mở)' : ''}.
• **👑 Hóa Quyền (${phi.flows[1].star}) bay về ${phi.flows[1].toPalaceName} (${phi.flows[1].toChi}):** Từ ${p.name} giúp tăng quyền chủ động và sức ảnh hưởng tại **${phi.flows[1].toPalaceName}**${phi.flows[1].isSelf ? ' (**Tự Hóa Quyền**: tự chủ quyết đoán cao)' : ''}.
• **🎓 Hóa Khoa (${phi.flows[2].star}) bay về ${phi.flows[2].toPalaceName} (${phi.flows[2].toChi}):** Mang lại quý nhân, uy tín và sự êm đẹp cho **${phi.flows[2].toPalaceName}**${phi.flows[2].isSelf ? ' (**Tự Hóa Khoa**: trọng danh dự, thanh lịch)' : ''}.
• **⚠️ Hóa Kỵ (${phi.flows[3].star}) bay về ${phi.flows[3].toPalaceName} (${phi.flows[3].toChi}):** Nơi bạn đặt nhiều tâm huyết, lo lắng hoặc cần cẩn thận nhất là **${phi.flows[3].toPalaceName}**${phi.flows[3].isSelf ? ' (**Tự Hóa Kỵ**: hay suy nghĩ kỹ lưỡng, tránh tự tạo áp lực)' : ''}.
• **📥 Các cung khác truyền năng lượng vào ${p.name}:** ${incomingFlows.length > 0 ? incomingFlows.join('; ') + '.' : 'Cung vận hành độc lập, tự chủ cao.'}`,

        // Tầng 4: Vòng Thái Tuế • Vòng Bác Sĩ • Vòng Trường Sinh (Pháp Cụ Thiên Lương)
        layer4_cycles: `• **Sao Vòng Thái Tuế (${p.vongThaiTue}):** ${THAI_TUE_DEEP_MEANING[p.vongThaiTue] || ''}
• **Sao Vòng Bác Sĩ & Trường Sinh:** Tọa sao **${p.vongLocTon}** trên đất **${p.vongTruongSinh}** (${['Trường Sinh', 'Đế Vượng', 'Lâm Quan', 'Quan Đới', 'Dưỡng', 'Thai'].includes(p.vongTruongSinh) ? 'vùng đất sinh vượng dồi dào năng lượng phát triển' : 'vùng đất thu tàng, hợp với chiều sâu nội lực và sự cẩn trọng chắc chắn'}).`,

        // Tầng 5: Đại Hạn 10 Năm & Lưu Niên Tiểu Hạn Tại Cung
        layer5_luck: (() => {
          let careerPred = '';
          let wealthPred = '';
          const hasTuPhuVuTuong = p.chinhTinh.some(s => ['Tử Vi', 'Thiên Phủ', 'Vũ Khúc', 'Thiên Tướng'].includes(s.name));
          const hasSatPhaTham = p.chinhTinh.some(s => ['Thất Sát', 'Phá Quân', 'Tham Lang'].includes(s.name));
          const hasCoNguyetDongLuong = p.chinhTinh.some(s => ['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'].includes(s.name));
          const hasCuNhat = p.chinhTinh.some(s => ['Cự Môn', 'Thái Dương'].includes(s.name));

          if (hasTuPhuVuTuong) {
            careerPred = `10 năm củng cố vị thế, mở rộng quyền uy và nâng tầm ảnh hưởng quản trị. Đương số thích hợp đứng mũi chịu sào, lãnh đạo tổ chức hoặc tự mở rộng quy mô kinh doanh bài bản.`;
            wealthPred = `Tài lộc đắc kho tàng tích trữ (Thiên Phủ/Vũ Khúc), dòng tiền sinh sôi từ uy tín và vị trí xã hội; cơ hội lớn để thâu tóm tài sản, bất động sản giá trị cao.`;
          } else if (hasSatPhaTham) {
            careerPred = `Thập kỷ đột phá mang tính cách mạng ("Trúc La Tam Hạn"). Bạn dám nghĩ dám làm, sẵn sàng phá bỏ khuôn khổ cũ, mở ra lối đi tiên phong hoặc đón nhận những bước ngoặt nghề nghiệp bất ngờ.`;
            wealthPred = `Dòng tiền luân chuyển tốc độ cao, có cơ hội bộc phát tài lộc nhanh chóng từ những dự án mạo hiểm hoặc thời cơ thị trường biến động; cần khóa chặt lợi nhuận vào đất đai tránh thất thoát.`;
          } else if (hasCoNguyetDongLuong) {
            careerPred = `10 năm thăng hoa của trí tuệ, mưu lược, tham mưu, quy hoạch và chuyên môn sâu. Thích hợp làm chuyên gia, tư vấn chiến lược, công nghệ, y dược, giáo dục hoặc tài chính hệ thống.`;
            wealthPred = `Tài vận êm đềm, tích tiểu thành đại bền bỉ; duyên tích lũy điền sản rất vượng, tiền bạc đến từ chất xám và sự tín nhiệm lâu dài của đối tác/khách hàng.`;
          } else if (hasCuNhat) {
            careerPred = `Thập kỷ dùng uy tín, năng lực hùng biện, đàm phán, đối ngoại và thương hiệu để bứt phá. Phù hợp phát triển truyền thông, luật pháp, thương mại hoặc hợp tác với các tổ chức quy mô.`;
            wealthPred = `"Khẩu thiệt sinh tài", tiền bạc đến từ sự nhạy bén thông tin và mạng lưới quan hệ rộng khắp; cần lưu tâm giấy tờ hợp đồng để tránh tranh chấp thị phi.`;
          } else {
            careerPred = `Đại Hạn Vô Chính Diệu mượn ánh sáng của sao đối cung (${oppP.name}) xung chiếu. Vận trình linh hoạt như nước, "tùy duyên ứng biến", đắc lợi nhất khi hợp tác liên minh hoặc làm phó tướng đắc lực thay vì đơn độc gánh vác.`;
            wealthPred = `Tài vận nương theo thời thế, biết người biết ta; tích lũy an toàn, tránh vay mượn quá tay thì tiền bạc luôn vững vàng.`;
          }

          const hasLoc = p.phuTinhTot.some(s => ['Lộc Tồn', 'Hóa Lộc'].includes(s.name));
          const hasQuyenKhoa = p.phuTinhTot.some(s => ['Hóa Quyền', 'Hóa Khoa', 'Thiên Khôi', 'Thiên Việt'].includes(s.name));
          const hasSat = p.phuTinhXau.some(s => ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp'].includes(s.name)) || p.tuanTriet.length > 0;

          return `🌊 **I. Luận Giải Đại Hạn 10 Năm (${p.daiHan} – ${p.daiHan + 9} Tuổi) Khi Đáo Cung ${p.name} (${p.can} ${p.chi}):**
• **Vị thế Bàn Cờ Đại Vận:** Khi bước vào độ tuổi này, cung **${p.name}** biến thành **"Đại Hạn Mệnh Cung"** (trung tâm chỉ huy toàn bộ vận trình 10 năm); cung đối chiếu **${oppP.name}** là Đại Hạn Thiên Di, hai cung tam hợp **${tamHop1.name}** & **${tamHop2.name}** trở thành Đại Hạn Quan Lộc và Tài Bạch. Bộ sao chủ quản là ${mainStarsText}, tọa đất **${p.vongTruongSinh}** và sao **${p.vongThaiTue}**.
• **Sự nghiệp & Công việc 10 năm:** ${careerPred} ${hasQuyenKhoa ? 'Giai đoạn này có quý nhân nâng đỡ và cơ hội thăng chức, nâng tầm danh tiếng vượt trội.' : ''}
• **Tài lộc & Tích sản 10 năm:** ${wealthPred} ${hasLoc ? 'Nhờ có Cát tinh Tài lộc hội tụ, đương số có nhiều cơ hội gia tăng tài sản đột biến.' : ''} ${hasSat ? 'Cần chú ý quản trị rủi ro dòng tiền, tránh đầu cơ tất tay lúc thị trường biến động.' : ''}
• **Gia đạo, Mối quan hệ & Sức khỏe:** Trọng tâm tinh thần xoay quanh **${roleGuide.lifeDomain}**. Tọa tại đất **${p.vongTruongSinh}**, ${['Trường Sinh', 'Đế Vượng', 'Lâm Quan', 'Quan Đới'].includes(p.vongTruongSinh) ? 'nguồn năng lượng sinh khí tràn trề, sức chịu đựng dẻo dai giúp bạn vượt qua mọi thử thách.' : 'cần chú ý điều hòa nhịp độ công việc, chăm sóc giấc ngủ và bồi bổ thể chất định kỳ.'}
• **Chiến lược Khai Cát - Hóa Hung 10 năm:** Lấy Cát tinh **${p.phuTinhTot.map(s => s.name).slice(0, 3).join(', ') || 'thuần khiết'}** làm ngọn đèn dẫn đường; chế hóa Sát tinh **${p.phuTinhXau.map(s => s.name).slice(0, 3).join(', ') || 'ít sát tinh'}** bằng sự cẩn trọng pháp lý và giữ tâm thế bình thản, kiên định.

🎯 **II. Luận Giải Lưu Niên Thái Tuế & Tiểu Hạn Khi Đáo Cung ${p.name}:**
• **Năm Lưu Thái Tuế đáo cung (Địa Chi ${p.chi}):** Vào các năm có Địa Chi **${p.chi}**, Lưu Thái Tuế nhập cung ${p.name} mang tính chất "Kích hoạt nghiệp lực và hiện thực hóa kết quả" của phương diện ${p.name} (${p.sub.toLowerCase()}). Các kế hoạch ấp ủ lâu ngày sẽ bùng nổ thành hành động thực tế. Đương số hành xử minh bạch, chính danh sẽ gặt hái quả ngọt vang dội.
• **Năm Tiểu Hạn đáo cung (Năm tuổi ${p.tieuHan}):** Trọng tâm nội tâm và các cơ duyên cá nhân sẽ đổ dồn về lĩnh vực ${p.sub.toLowerCase()}. Đây là năm bạn có những trải nghiệm cá nhân sâu sắc, dễ có bước ngoặt về nhận thức và phong cách làm việc.
• **Ứng biến với Tứ Hóa Lưu Niên:** Khi Lưu Niên kích hoạt **Lưu Hóa Lộc** vào cung này là lúc tiền tài và vận may gõ cửa; gặp **Lưu Hóa Quyền** là cơ hội thăng tiến, nắm quyền; gặp **Lưu Hóa Khoa** đem lại quý nhân, bằng cấp và danh tiếng; gặp **Lưu Hóa Kỵ** thì cần bình tĩnh tháo gỡ vướng mắc, tránh nóng vội đưa ra quyết định hệ trọng.`;
        })(),

        // Tầng 6: Giao Thoa Ngũ Hành Bát Tự & Lời Khuyên Cải Vận
        layer6_baziCross: `• **Ngũ hành của cung ${p.name} (${p.chi}):** Thuộc hành **${p.chiElement}**.
• **Đối chiếu với Dụng Thần (${dungThanList[0]}) & Hỷ Thần (${hyThanList[0]}):** ${isDungHy ? `Rất may mắn khi hành **${p.chiElement}** của cung này trùng khớp với **Dụng / Hỷ Thần Bát Tự (${dungThanList[0]} / ${hyThanList[0]})**! Nghĩa là bạn càng đầu tư tâm sức vào **${p.name} (${p.sub.toLowerCase()})**, bạn càng kích hoạt được mạch vượng khí lớn nhất của cuộc đời.` : `Để gia tăng may mắn cho lĩnh vực **${p.name}**, bạn nên ứng dụng hành **Dụng Thần (${dungThanList[0]})** và **Hỷ Thần (${hyThanList[0]})** vào cách hành xử, chọn đối tác và thời điểm quyết định.`}`
      };
    });
  }

  /**
   * ==========================================================================
   * 4. LUẬN GIẢI CHUYÊN SÂU & DỄ HIỂU CHO TỪNG ĐẠI VẬN 10 NĂM & LƯU NIÊN TIỂU VẬN
   *    - Chia rõ 5 năm đầu (Thiên Can) & 5 năm sau (Địa Chi) của Đại Vận
   *    - Luận 6 khía cạnh cụ thể, thực tế, dễ hiểu cho từng năm Lưu Niên / Tiểu Vận
   * ==========================================================================
   */
  function analyzeSelectedDaiVanAndLuuNien(bazi, tuvi, selectedDVIndex, selectedYear = 2026) {
    const dv = bazi.luckPillars.daiVanList.find(d => d.index === selectedDVIndex) || bazi.luckPillars.daiVanList[0];
    const ln = dv.luuNien.find(l => l.year === selectedYear) || dv.luuNien[0];
    const phuUc = bazi.schools.phuUc;
    const dung1 = phuUc.dungSingle || phuUc.dungThan[0];
    const hy1 = phuUc.hySingle || phuUc.hyThan[0];
    const ky1 = phuUc.kySingle || phuUc.kyThan[0];
    const dmCan = bazi.pillars.day.can;
    const dmEl = bazi.pillars.day.canElement;
    const dayChi = bazi.pillars.day.chi;
    const yearChi = bazi.pillars.year.chi;

    const findPalaceByStar = (starName) => {
      return tuvi.palaces.find(p =>
        p.chinhTinh.some(s => s.name === starName) ||
        p.phuTinhTot.some(s => s.name === starName) ||
        p.phuTinhXau.some(s => s.name === starName)
      ) || tuvi.palaces[tuvi.menhChiIdx];
    };

    // Tìm cung Đại Hạn Tử Vi tương ứng với độ tuổi của Đại Vận này
    const midAge = dv.ageFrom + 4;
    const tvDaiHanPalace = tuvi.palaces.find(p => midAge >= p.daiHan && midAge <= p.daiHan + 9) || tuvi.palaces[tuvi.menhChiIdx];

    // Tìm cung Lưu Thái Tuế của năm Lưu Niên đang chọn (theo Địa Chi của năm ln.chi)
    const lnChiIdx = CHI.indexOf(ln.chi);
    const tvLuuNienPalace = tuvi.palaces[lnChiIdx >= 0 ? lnChiIdx : 6];
    const [lnLocStar, lnQuyenStar, lnKhoaStar, lnKyStar] = TuViEngine.TU_HOA_NAM_PHAI[ln.can] || ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'];
    const pLoc = findPalaceByStar(lnLocStar);
    const pQuyen = findPalaceByStar(lnQuyenStar);
    const pKhoa = findPalaceByStar(lnKhoaStar);
    const pKy = findPalaceByStar(lnKyStar);

    // Xét Thập Thần đầy đủ của Lưu Niên
    const lnCanIdx = CAN.indexOf(ln.can);
    const lnMainCanIdx = CAN.indexOf(TANG_CAN[ln.chi][0].can);
    const lnTTCanFull = getThapThan(bazi.pillars.day.canIdx, lnCanIdx).name;
    const lnTTChiFull = getThapThan(bazi.pillars.day.canIdx, lnMainCanIdx).name;

    // Xét mối quan hệ Hình - Xung - Hợp giữa Năm Lưu Niên với Lá số gốc & Đại Vận
    const lucHopMap = { 'Tý': 'Sửu', 'Sửu': 'Tý', 'Dần': 'Hợi', 'Hợi': 'Dần', 'Mão': 'Tuất', 'Tuất': 'Mão', 'Thìn': 'Dậu', 'Dậu': 'Thìn', 'Tỵ': 'Thân', 'Thân': 'Tỵ', 'Ngọ': 'Mùi', 'Mùi': 'Ngọ' };
    const lucXungMap = { 'Tý': 'Ngọ', 'Ngọ': 'Tý', 'Sửu': 'Mùi', 'Mùi': 'Sửu', 'Dần': 'Thân', 'Thân': 'Dần', 'Mão': 'Dậu', 'Dậu': 'Mão', 'Thìn': 'Tuất', 'Tuất': 'Thìn', 'Tỵ': 'Hợi', 'Hợi': 'Tỵ' };
    const thienAtMap = { 'Giáp': ['Sửu', 'Mùi'], 'Mậu': ['Sửu', 'Mùi'], 'Canh': ['Sửu', 'Mùi'], 'Ất': ['Tý', 'Thân'], 'Kỷ': ['Tý', 'Thân'], 'Bính': ['Hợi', 'Dậu'], 'Đinh': ['Hợi', 'Dậu'], 'Nhâm': ['Mão', 'Tỵ'], 'Quý': ['Mão', 'Tỵ'], 'Tân': ['Dần', 'Ngọ'] };
    const dichMaMap = { 'Thân': 'Dần', 'Tý': 'Dần', 'Thìn': 'Dần', 'Dần': 'Thân', 'Ngọ': 'Thân', 'Tuất': 'Thân', 'Tỵ': 'Hợi', 'Dậu': 'Hợi', 'Sửu': 'Hợi', 'Hợi': 'Tỵ', 'Mão': 'Tỵ', 'Mùi': 'Tỵ' };

    const lnSpecialEvents = [];
    if (ln.chi === lucHopMap[dayChi]) lnSpecialEvents.push(`💞 **Hợp Cung Hôn Nhân (${ln.chi} – ${dayChi} Lục Hợp):** Rất lợi về tình duyên, cưới hỏi, hòa giải vợ chồng hoặc ký kết hợp tác lâu dài.`);
    if (ln.chi === lucXungMap[dayChi]) lnSpecialEvents.push(`⚡ **Xung Cung Hôn Nhân / Nội Tâm (${ln.chi} xung ${dayChi}):** Dễ có sự dịch chuyển nơi ở, thay đổi môi trường làm việc hoặc cần nhường nhịn bạn đời nhiều hơn.`);
    if (ln.chi === yearChi) lnSpecialEvents.push(`👑 **Trực Thái Tuế (Năm tuổi ${ln.chi}):** Năm bản mệnh có nhiều bước ngoặt tâm lý lớn, nên làm việc thiện, đi khám sức khỏe định kỳ và khởi sự có kế hoạch.`);
    if (ln.chi === lucXungMap[yearChi]) lnSpecialEvents.push(`🌊 **Xung Thái Tuế (${ln.chi} xung ${yearChi}):** Năm có nhiều biến động đổi mới từ bên ngoài, đi lại nhiều, thích hợp đổi mới sáng tạo nhưng tránh đầu tư mạo hiểm.`);
    if (ln.can === dv.can && ln.chi === dv.chi) lnSpecialEvents.push(`🔥 **Tuế Vận Tinh Lâm (Năm Lưu Niên trùng khít Đại Vận ${dv.can} ${dv.chi}):** Năng lượng của Đại Vận tăng gấp đôi trong năm nay.`);
    if (ln.chi === lucXungMap[dv.chi]) lnSpecialEvents.push(`🔄 **Tuế Vận Tương Xung (Năm ${ln.chi} xung Đại Vận ${dv.chi}):** Có sự chuyển dịch nhanh về công việc hoặc dòng tiền, cần giữ quỹ dự phòng an toàn.`);
    if ((thienAtMap[dmCan] || []).includes(ln.chi)) lnSpecialEvents.push(`🌟 **Đắc Thiên Ất Quý Nhân (${ln.chi}):** Trong năm gặp quý nhân cấp cao nâng đỡ, gặp hung hóa cát, mọi việc khó đều có người chỉ đường.`);
    if (dichMaMap[dayChi] === ln.chi || dichMaMap[yearChi] === ln.chi) lnSpecialEvents.push(`🐎 **Sao Dịch Mã Động (${ln.chi}):** Năm của sự di chuyển, đi xa, công tác, xuất ngoại, mua xe hoặc mở rộng thị trường mới.`);

    const isDVGood = [dung1, hy1].includes(dv.canElem) || [dung1, hy1].includes(dv.chiElem);
    const isLNGood = [dung1, hy1].includes(ln.canElem) || [dung1, hy1].includes(ln.chiElem);

    const classifyElemRole = (el) => {
      if (el === dung1) return `🎯 Dụng Thần (${el})`;
      if (el === hy1) return `✨ Hỷ Thần (${el})`;
      if (el === ky1) return `⚠️ Kỵ Thần (${el})`;
      if (el === phuUc.cuuSingle) return `🚫 Cừu Thần (${el})`;
      return `⚖️ Nhàn Thần (${el})`;
    };

    // Ý nghĩa thực tế dễ hiểu của từng Thập Thần khi xuất hiện ở Lưu Niên
    const EASY_THAP_THAN_YEAR_GUIDE = {
      'Chính Quan': 'chủ về **thăng chức, uy tín, danh vị, thi cử đỗ đạt** và làm việc với cơ quan/tổ chức lớn (Nữ mệnh độc thân rất vượng duyên gặp người chồng đàng hoàng).',
      'Thất Sát': 'chủ về **quyền lực thực chiến, giao trọng trách mới, đột phá mạnh mẽ** dưới áp lực cao; làm việc quyết đoán sẽ chuyển áp lực thành quyền uy.',
      'Chính Ấn': 'chủ về **quý nhân che chở, học thêm bằng cấp/chứng chỉ, mua sắm nhà đất/xe cộ** và tâm trí bình an thuận lợi.',
      'Thiên Ấn': 'chủ về **ý tưởng độc đáo, học nghề mới, trực giác nhạy bén**, rất lợi cho nghiên cứu chuyên sâu, công nghệ, y dược hoặc tâm linh.',
      'Thực Thần': 'chủ về **tài lộc tự nhiên dồi dào, tâm hồn vui vẻ, lộc ăn uống du lịch**, có sáng kiến mới sinh ra tiền ("Thực Thần sinh Tài") hoặc đón tin vui con cái.',
      'Thương Quan': 'chủ về **đổi mới sáng tạo, muốn bứt phá khỏi khuôn khổ cũ, phát triển tài ăn nói/kinh doanh tự do**; cần khéo léo trong lời nói với cấp trên để tránh hiểu lầm.',
      'Chính Tài': 'chủ về **thu nhập chính thức tăng trưởng, tích lũy tiền mặt, mua sắm tài sản vững chắc** (Nam mệnh độc thân rất vượng vận cưới hỏi).',
      'Thiên Tài': 'chủ về **khoản thu ngoài lương, lợi nhuận đầu tư, kinh doanh thương mại, trúng thưởng hoặc mở thêm nguồn thu phụ**.',
      'Tỷ Kiên': 'chủ về **mở rộng bạn bè, kết nối đồng đội, tự lực cánh sinh**; hợp làm việc nhóm nhưng cần rõ ràng sổ sách tài chính.',
      'Kiếp Tài': 'chủ về **giao thiệp rộng, chi tiêu nhiều cho công việc/gia đình hoặc đầu tư lớn**; lời khuyên vàng là nên chủ động "tiêu tiền vào mua tài sản/học tập" để tránh hao tiền vô ích.'
    };

    // 6. Bản đồ Nhịp điệu 4 Quý (Xuân • Hạ • Thu • Đông) cho Năm Lưu Niên đang chọn
    const evaluateQuarter = (qElem, qName, qMonths, qChis, qIcon) => {
      const isDung = qElem === dung1;
      const isHy = qElem === hy1;
      const isKy = qElem === ky1;
      const isCuu = qElem === phuUc.cuuSingle;

      let badge = '⚖️ Bình Hòa • Duy Trì Nhịp Độ';
      let color = '#0369a1';
      let bg = '#f0f9ff';
      let border = '#bae6fd';
      let score = 74;
      let action = `Giai đoạn năng lượng **Hành ${qElem}** trung tính với bản mệnh. Nên duy trì tiến độ công việc đều đặn, rà soát kế hoạch và chuẩn bị nguồn lực cho quý vượng khí tiếp theo.`;

      if (isDung) {
        badge = '🚀 Đỉnh Cao Dụng Thần • Tấn Công Bứt Phá';
        color = '#15803d';
        bg = '#f0fdf4';
        border = '#86efac';
        score = 92;
        action = `**Quý Vàng Rực Rỡ Nhất Năm ${ln.year}!** Khí **Hành ${qElem}** là **Dụng Thần số 1** của bạn đang nắm quyền tiết khí. Hãy dồn lực ký kết hợp đồng lớn, ra mắt dự án mới, mở rộng kinh doanh, đàm phán tăng lương hoặc chốt giao dịch tài sản!`;
      } else if (isHy) {
        badge = '✨ Thuận Khí Hỷ Thần • Mở Rộng & Thu Hoạch';
        color = '#0f766e';
        bg = '#f0fdfa';
        border = '#99f6e4';
        score = 85;
        action = `**Quý Thuận Lợi Đắc Quý Nhân!** Khí **Hành ${qElem}** là **Hỷ Thần** tương sinh trực tiếp cho Dụng Thần (${dung1}). Rất thích hợp để kết nối đối tác, đẩy mạnh bán hàng, học thêm kỹ năng và tích lũy lợi nhuận.`;
      } else if (isKy) {
        badge = '🛡️ Vượng Kỵ Thần • Phòng Thủ & Giữ Vốn';
        color = '#dc2626';
        bg = '#fef2f2';
        border = '#fecaca';
        score = 62;
        action = `**Quý Cần Điềm Tĩnh & Thận Trọng!** Khí **Hành ${qElem}** là **Kỵ Thần** đang vượng trong mùa này. Tuyệt đối tránh đầu tư bốc đồng, không cho vay mạo hiểm, chú ý giữ gìn sức khỏe (${ELEMENT_CAREER_GUIDE[qElem]?.organ || 'nghỉ ngơi đủ giấc'}) và dùng vật phẩm/màu sắc hành **${dung1}** để hóa giải.`;
      } else if (isCuu) {
        badge = '⚠️ Vượng Cừu Thần • Làm Chắc Từng Bước';
        color = '#b45309';
        bg = '#fffbeb';
        border = '#fde68a';
        score = 67;
        action = `Khí **Hành ${qElem}** (Cừu Thần) dễ gây phân tâm hoặc phát sinh chi phí ngoài dự kiến. Khuyên bạn tập trung vào chuyên môn cốt lõi, kiểm tra kỹ sổ sách giấy tờ và bồi đắp thêm năng lượng hành **${dung1}**.`;
      }

      return {
        qName,
        qMonths,
        qChis,
        qElem,
        qIcon,
        badge,
        color,
        bg,
        border,
        score,
        action
      };
    };

    const fourQuarters = [
      evaluateQuarter('Mộc', 'Quý 1 — Mùa Xuân', 'Tháng 1, 2, 3 Âm lịch', 'Dần • Mão • Thìn', '🌱'),
      evaluateQuarter('Hỏa', 'Quý 2 — Mùa Hạ', 'Tháng 4, 5, 6 Âm lịch', 'Tỵ • Ngọ • Mùi', '☀️'),
      evaluateQuarter('Kim', 'Quý 3 — Mùa Thu', 'Tháng 7, 8, 9 Âm lịch', 'Thân • Dậu • Tuất', '🍂'),
      evaluateQuarter('Thủy', 'Quý 4 — Mùa Đông', 'Tháng 10, 11, 12 Âm lịch', 'Hợi • Tý • Sửu', '❄️')
    ];

    // Kiểm tra xem năm đang chọn có phải là "Năm Giao Vận" (năm cuối Đại vận cũ hoặc năm đầu Đại vận mới) không
    const isFirstYearOfDV = ln.year === dv.yearFrom;
    const isLastYearOfDV = ln.year === dv.yearTo;
    const isGiaoVanYear = isFirstYearOfDV || isLastYearOfDV;

    return {
      daiVan: {
        title: `🌊 Giải Mã Đại Vận 10 Năm Đang Chọn: Đại Vận ${dv.can} ${dv.chi} (${dv.ageFrom} – ${dv.ageTo} tuổi | ${dv.yearFrom} – ${dv.yearTo})`,
        score: dv.score,
        rating: dv.rating,
        napAm: `${dv.napAm.name} (${dv.napAm.meaning})`,
        overview: `💡 **Hiểu đơn giản về 10 năm này (${dv.ageFrom}–${dv.ageTo} tuổi):** ${isDVGood
          ? `Đây là **10 năm Thuận Vận (Đắc Dụng/Hỷ Thần ${dung1}/${hy1})** giống như thuyền xuôi gió — rất thuận lợi để bạn bứt phá sự nghiệp, tích lũy tài sản lớn và nâng tầm cuộc sống.`
          : `Đây là **10 năm Rèn Nội Lực & Tích Lũy** — khuyên bạn đi từng bước chắc chắn, làm sâu chuyên môn và ưu tiên an toàn tài chính.`}
• **Giai đoạn 5 năm đầu (${dv.ageFrom}–${dv.ageFrom + 4} tuổi | ${dv.yearFrom}–${dv.yearFrom + 4}):** Do Thiên Can **${dv.can}** (${classifyElemRole(dv.canElem)} — sao **${dv.thapThanCan.name}**) cai quản chính, ${EASY_THAP_THAN_YEAR_GUIDE[dv.thapThanCan.name]}
• **Giai đoạn 5 năm sau (${dv.ageFrom + 5}–${dv.ageTo} tuổi | ${dv.yearFrom + 5}–${dv.yearTo}):** Do Địa Chi **${dv.chi}** (${classifyElemRole(dv.chiElem)} — sao **${dv.thapThanChi.name}**, vòng Trường Sinh **${dv.truongSinh}**) cai quản chính, ${EASY_THAP_THAN_YEAR_GUIDE[dv.thapThanChi.name]}
• **Đối chiếu Đại Hạn Tử Vi:** Trong 10 năm này, lá số Tử Vi của bạn đi vào **Cung ${tvDaiHanPalace.name} (${tvDaiHanPalace.can} ${tvDaiHanPalace.chi})** có bộ sao **${tvDaiHanPalace.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') || 'Vô Chính Diệu'}**, báo hiệu trọng tâm 10 năm xoay quanh lĩnh vực **${tvDaiHanPalace.sub.toLowerCase()}**.`,
        career: `• **Định hướng Công việc 10 năm:** Sao chủ đạo của Đại Vận là **${dv.thapThanCan.name}** và **${dv.thapThanChi.name}**, rất hợp phát triển mạnh mảng ${THAP_THAN_CAREER_MAP[dv.thapThanChi.name] || 'quản trị và chuyên môn sâu'}.
• **Lời khuyên hành động:** ${isDVGood ? `Mạnh dạn nhận trọng trách mới, mở rộng quy mô kinh doanh hoặc đầu tư vào ngành thuộc hành **Dụng Thần (${dung1})** và **Hỷ Thần (${hy1})**.` : `Tập trung giữ vững thị phần hiện có, nâng cao uy tín cá nhân và hợp tác với quý nhân mang hành **${dung1}**.`}`,
        wealth: `• **Chỉ số Tài lộc Đại Vận:** Đạt **${dv.score}/100 điểm (${dv.rating})**.
• **Chiến lược Tài chính 10 năm:** ${isDVGood ? `Dòng tiền vào dồi dào, dễ mua thêm nhà đất, xe cộ hoặc tích lũy quỹ tài sản lớn trong các năm mang hành **${dung1}** và **${hy1}**.` : `Quản lý chặt chẽ dòng tiền mặt, ưu tiên gửi tích lũy hoặc mua tài sản hữu hình an toàn, hạn chế cho vay hoặc đầu cơ rủi ro cao.`}`,
        marriageAndFamily: `• **Tác động tới Gia đạo & Hôn nhân:** Địa chi Đại vận **${dv.chi}** ${dv.chi === lucHopMap[dayChi] ? `**Lục Hợp** với Cung Hôn Nhân (**${dayChi}**), gia đình cực kỳ hòa thuận, đón nhiều tin vui hỷ sự.` : dv.chi === lucXungMap[dayChi] ? `**Tương Xung** với Cung Hôn Nhân (**${dayChi}**), 10 năm này vợ chồng nên thường xuyên tâm sự, chia sẻ và nhường nhịn nhau để giữ ấm tổ ấm.` : `tương hòa với Cung Hôn Nhân (**${dayChi}**), đời sống gia đình ổn định, con cái trưởng thành ngoan ngoãn.`}`
      },
      luuNien: {
        year: ln.year,
        age: ln.age,
        solarAge: ln.solarAge,
        canChi: `${ln.can} ${ln.chi}`,
        score: ln.score,
        isGiaoVanYear,
        giaoVanNote: isFirstYearOfDV
          ? `⚠️ **CẢNH BÁO NĂM KHỞI ĐẦU ĐẠI VẬN MỚI (${ln.year} — ${ln.age} tuổi):** Đây là năm đầu tiên bạn bước chân vào Đại Vận **${dv.can} ${dv.chi}** (${dv.ageFrom}–${dv.ageTo}t). Khí trường 10 năm đang chuyển giao mạnh mẽ, tâm lý và môi trường sống dễ có sự thay đổi lớn — nên giữ nhịp độ điềm tĩnh trong 6 tháng đầu năm để làm quen với luồng khí mới!`
          : (isLastYearOfDV
            ? `⚠️ **CẢNH BÁO NĂM KHÉP LẠI ĐẠI VẬN CŨ (${ln.year} — ${ln.age} tuổi):** Đây là năm cuối cùng của Đại Vận **${dv.can} ${dv.chi}** trước khi bước sang Đại Vận 10 năm tiếp theo (**Tuổi Giao Vận**). Cổ nhân khuyên năm Giao Vận nên tất toán gọn gàng các khoản nợ/dự án tồn đọng, bảo toàn vốn và chăm sóc sức khỏe thật tốt để đón chu kỳ 10 năm mới.`
            : ''),
        fourQuarters,
        badge: ln.score >= 80 ? '🌟 Năm Đại Cát • Vượng Vận' : ln.score >= 68 ? '✨ Năm Thuận Lợi • Khá Tốt' : '⚖️ Năm Bình Hòa • Cần Thận Trọng',
        title: `🌟 Luận Giải Chuyên Sâu & Dễ Hiểu Năm Lưu Niên ${ln.year} (${ln.can} ${ln.chi} — ${ln.age} tuổi ÂL / ${ln.solarAge} tuổi DL)`,
        quickSummary: `💡 **Tóm tắt dễ hiểu trong 30 giây về năm ${ln.year} (${ln.can} ${ln.chi}):** Năm ${ln.year} có Thiên Can **${ln.can}** thuộc **${classifyElemRole(ln.canElem)}** (sao **${lnTTCanFull}**) và Địa Chi **${ln.chi}** thuộc **${classifyElemRole(ln.chiElem)}** (sao **${lnTTChiFull}**). ${isLNGood
          ? `Vì năm nay mang năng lượng **Dụng/Hỷ Thần (${dung1}/${hy1})** trợ giúp trực tiếp cho bạn, đây là **năm thuận lợi (Đạt ${ln.score}/100 điểm)** để triển khai kế hoạch mới, đón nhận cơ hội tài lộc và có quý nhân nâng đỡ!`
          : `Năm nay mang năng lượng thử thách để rèn luyện bản lĩnh (**Đạt ${ln.score}/100 điểm**); bí quyết thành công trong năm ${ln.year} là **"Làm chắc từng bước, quản lý kỹ tài chính và dùng hành Dụng Thần ${dung1} để hóa giải"**.`}`,
        sections: [
          {
            icon: '🎯',
            heading: `1. Tổng Quan Vận Thế Năm ${ln.year} & Tương Tác Tuế - Vận - Mệnh`,
            content: `• **Nửa đầu năm ${ln.year} (Tháng 1 – Tháng 6):** Chịu ảnh hưởng mạnh của Thiên Can **${ln.can}** (${classifyElemRole(ln.canElem)}), mang tượng sao **${lnTTCanFull}** — ${EASY_THAP_THAN_YEAR_GUIDE[lnTTCanFull]}
• **Nửa cuối năm ${ln.year} (Tháng 7 – Tháng 12):** Chịu ảnh hưởng mạnh của Địa Chi **${ln.chi}** (${classifyElemRole(ln.chiElem)}), mang tượng sao **${lnTTChiFull}** — ${EASY_THAP_THAN_YEAR_GUIDE[lnTTChiFull]}
• **Các dấu hiệu đặc biệt trong năm ${ln.year}:**
${lnSpecialEvents.length > 0 ? lnSpecialEvents.map(e => '  ' + e).join('\n') : '  ✓ Chi năm **' + ln.chi + '** giao hòa bình ổn với lá số gốc và Đại Vận, không phạm xung hình kịch liệt — giúp bạn chủ động kiểm soát tốt mọi kế hoạch trong năm.'}`
          },
          {
            icon: '💼',
            heading: `2. Công Việc, Sự Nghiệp & Thi Cử Trong Năm ${ln.year}`,
            content: `• **Tượng công việc Bát Tự năm ${ln.year}:** Với sự xuất hiện của bộ đôi **${lnTTCanFull}** và **${lnTTChiFull}**, công việc năm ${ln.year} của bạn nổi bật ở mảng ${THAP_THAN_CAREER_MAP[lnTTChiFull] || 'phát triển chuyên môn và mở rộng quan hệ'}.
• **Góc nhìn Tử Vi Lưu Niên:** Thiên Can **${ln.can}** của năm kích hoạt sao **${lnQuyenStar} Hóa Quyền** tại cung **${pQuyen.name} (${pQuyen.chi})** và sao **${lnKhoaStar} Hóa Khoa** tại cung **${pKhoa.name} (${pKhoa.chi})** — nghĩa là bạn có quyền tự quyết lớn hơn ở lĩnh vực **${pQuyen.name}** và được quý nhân/cấp trên giúp đỡ ở lĩnh vực **${pKhoa.name}**.
• **Lời khuyên quyết định (Nhảy việc / Mở rộng / Giữ ổn định):** ${isLNGood ? `Năm ${ln.year} đắc khí Cát thần, rất tốt để bạn **đề xuất tăng lương, thăng chức, thi cử hoặc mở rộng dự án mới** thuộc hành **${dung1} (${hy1})**.` : `Năm ${ln.year} khuyên bạn **ưu tiên sự ổn định**, hoàn thành xuất sắc công việc hiện tại, kiểm tra kỹ các điều khoản hợp đồng trước khi đặt bút ký.`}`
          },
          {
            icon: '💰',
            heading: `3. Tiền Bạc, Thu Nhập, Đầu Tư & Mua Sắm Tài Sản Năm ${ln.year}`,
            content: `• **Dòng tiền Bát Tự năm ${ln.year}:** ${['Chính Tài', 'Thiên Tài', 'Thực Thần', 'Thương Quan'].includes(lnTTCanFull) || ['Chính Tài', 'Thiên Tài', 'Thực Thần', 'Thương Quan'].includes(lnTTChiFull)
              ? `Năm nay có sao **Tài Lộc / Thực Thương (${lnTTCanFull} - ${lnTTChiFull})** xuất hiện trực tiếp! Cơ hội kiếm tiền, tăng doanh thu và thu hoạch lợi nhuận mở ra rõ rệt.`
              : `Năm nay dòng tiền đến đều đặn từ công việc chuyên môn chính và uy tín cá nhân (**${lnTTCanFull} - ${lnTTChiFull}**).`}
• **Điểm phát Tài Lộc trên bàn Tử Vi (Lưu Hóa Lộc):** Năm ${ln.year}, sao **${lnLocStar} Hóa Lộc** bay vào cung **${pLoc.name} (${pLoc.chi})** — báo hiệu nguồn tiền may mắn nhất trong năm của bạn nằm ở phương diện **${pLoc.name} (${pLoc.sub})**!
• **Điểm cần khóa chặt hầu bao (Lưu Hóa Kỵ):** Sao **${lnKyStar} Hóa Kỵ** năm nay rơi vào cung **${pKy.name} (${pKy.chi})**${[lnTTCanFull, lnTTChiFull].includes('Kiếp Tài') ? ' kết hợp sao **Kiếp Tài**' : ''} — tuyệt đối tránh cho vay mạo hiểm hoặc đầu tư nóng vội liên quan đến **${pKy.name}**. Nên chủ động mua tài sản hữu hình hoặc đầu tư cho sức khỏe/học vấn để "ứng giải" hao tài.`
          },
          {
            icon: '💍',
            heading: `4. Tình Cảm, Hôn Nhân & Gia Đạo Trong Năm ${ln.year}`,
            content: `• **Tương tác với Cung Hôn Nhân (Nhật Chi ${dayChi}):** Địa chi năm ${ln.year} là **${ln.chi}** ${ln.chi === lucHopMap[dayChi]
              ? `**Lục Hợp** trực tiếp với Cung Hôn Nhân (**${dayChi}**) — đây là năm cực kỳ ngọt ngào! Người độc thân rất dễ gặp ý trung nhân tiến tới hôn nhân; người đã lập gia đình vợ chồng đồng lòng, dễ đón thêm thành viên mới.`
              : ln.chi === lucXungMap[dayChi]
                ? `**Lục Xung** với Cung Hôn Nhân (**${dayChi}**) — trong năm dễ có những lúc hai người bận rộn hoặc bất đồng ý kiến nhỏ; khuyên hai vợ chồng nên cùng nhau đi du lịch đổi gió hoặc sửa sang nhà cửa để hóa giải xung khí.`
                : `hòa hợp êm đềm với Cung Hôn Nhân (**${dayChi}**). Khi nói chuyện trong gia đình, sự nhẹ nhàng và lắng nghe sẽ giúp tổ ấm luôn tràn ngập tiếng cười.`}
• **Cung Tiểu Hạn / Lưu Thái Tuế Tử Vi (${tvLuuNienPalace.name}):** Lưu Thái Tuế năm ${ln.year} đóng tại cung **${tvLuuNienPalace.name} (${ln.chi})**, mọi hỷ sự và mối quan tâm lớn của gia đình trong năm đều xoay quanh **${tvLuuNienPalace.sub.toLowerCase()}**.`
          },
          {
            icon: '🏥',
            heading: `5. Sức Khỏe, Đi Lại & Chăm Sóc Bản Thân Năm ${ln.year}`,
            content: `• **Cân bằng Ngũ Hành Sức Khỏe năm ${ln.year}:** Năm **${ln.can} ${ln.chi}** mang năng lượng hành **${ln.canElem}** và **${ln.chiElem}**. Bạn nên chú ý nghỉ ngơi điều độ, chăm sóc tốt hệ thống **${ELEMENT_CAREER_GUIDE[ln.chiElem]?.organ || 'tiêu hóa và tuần hoàn'}** và **${ELEMENT_CAREER_GUIDE[ky1]?.organ || 'thần kinh'}**.
• **Lưu ý đi lại & Thể chất:** ${dichMaMap[dayChi] === ln.chi || ln.chi === lucXungMap[dayChi] || ln.chi === lucXungMap[yearChi]
              ? `Năm nay có sao **Dịch Mã / Xung Động**, bạn sẽ đi lại, công tác hoặc di chuyển nhiều hơn thường lệ — hãy luôn chú ý an toàn giao thông và khởi động kỹ khi tập thể thao.`
              : `Thể trạng trong năm nhìn chung ổn định; duy trì thói quen vận động nhẹ nhàng 30 phút mỗi ngày và ngủ đúng giờ sẽ giúp tinh thần luôn minh mẫn.`}`
          },
          {
            icon: '🧭',
            heading: `6. Cẩm Nang Hành Động & Hóa Giải Thực Chiến Cho Riêng Năm ${ln.year}`,
            content: `• **1) Năng lượng cần bổ sung trong năm ${ln.year}:** Luôn ưu tiên sử dụng màu sắc, phương hướng và đối tác thuộc **Dụng Thần (${dung1})** và **Hỷ Thần (${hy1})** để kích hoạt may mắn tối đa.
• **2) Tận dụng Cát Tinh Tử Vi năm ${ln.year}:** Tập trung khai thác cơ hội tại cung **${pLoc.name}** (nơi có **${lnLocStar} Hóa Lộc**) và nhờ cậy quý nhân tại cung **${pKhoa.name}** (nơi có **${lnKhoaStar} Hóa Khoa**).
• **3) Hóa giải Sát/Kỵ trong năm ${ln.year}:** Giữ tâm thái bình tĩnh, minh bạch giấy tờ tại lĩnh vực **${pKy.name}** (nơi có **${lnKyStar} Hóa Kỵ**); làm nhiều việc thiện lành và học hỏi thêm kỹ năng mới chính là phong thủy cải vận mạnh nhất trong năm ${ln.year}!`
          }
        ]
      }
    };
  }

  /**
   * ==========================================================================
   * 5. BẢN ĐỒ GIẢI MÃ TỨ TRỤ BÁT TỰ TỪ GỐC ĐẾN NGỌN (DỄ HIỂU • TRỰC QUAN • CHUYÊN SÂU)
   *    - Định chuẩn: 1 Dụng Thần duy nhất & 1 Hỷ Thần duy nhất
   *    - Giải mã Hình Tượng Nhật Chủ, 4 Trụ Cuộc Đời & 8 Chuyên Đề Đời Sống
   * ==========================================================================
   */
  const DAY_MASTER_ARCHETYPES = {
    'Giáp': {
      image: '🌲 Giáp Mộc — Cây Đại Thụ Chọc Trời (Dương Mộc)',
      nature: 'Chính trực, nhân hậu, có chí vươn cao che chở cho người khác, trọng danh dự và nguyên tắc.',
      strengths: 'Bản lĩnh lãnh đạo tự nhiên, kiên định, có tầm nhìn dài hạn, giàu lòng trắc ẩn và trách nhiệm.',
      blindspots: 'Đôi khi thẳng tính, cứng nhắc ("Thà gãy chứ không chịu cong"), cần học thêm sự mềm dẻo linh hoạt.',
      secret: 'Giáp Mộc muốn thành gỗ quý làm trụ cột lớn rất cần Canh Kim đẽo gọt, Bính Hỏa chiếu sáng và Quý Thủy tưới tắm.'
    },
    'Ất': {
      image: '🌿 Ất Mộc — Hoa Cỏ Mùa Xuân & Dây Leo Mềm Mại (Âm Mộc)',
      nature: 'Tinh tế, khéo léo, mềm mỏng nhưng sức sống cực kỳ dẻo dai ("Dĩ nhu khắc cương").',
      strengths: 'Khả năng thích nghi hoàn cảnh tuyệt vời, giỏi ngoại giao, thấu hiểu tâm lý người khác, gu thẩm mỹ cao.',
      blindspots: 'Đôi lúc hay đắn đo suy nghĩ nhiều, cần điểm tựa tinh thần vững chắc để bứt phá.',
      secret: 'Ất Mộc quý nhất là gặp Bính Hỏa (Ánh nắng mặt trời) và Quý Thủy (Mưa sương) để trăm hoa đua nở.'
    },
    'Bính': {
      image: '☀️ Bính Hỏa — Mặt Trời Rực Rỡ Giữa Không Trung (Dương Hỏa)',
      nature: 'Quang minh chính đại, nhiệt huyết, hào sảng, luôn tỏa sáng và truyền năng lượng tích cực cho tập thể.',
      strengths: 'Hành động nhanh gọn, không để bụng chuyện nhỏ, có sức hút đám đông và tài năng tổ chức đối ngoại.',
      blindspots: 'Dễ nóng vội hoặc cả thèm chóng chán nếu thiếu sự tĩnh tâm kiên trì.',
      secret: 'Bính Hỏa ưa nhất Nhâm Thủy (Mặt trời chiếu rọi mặt biển tạo cảnh "Nhật chiếu giang hà" rực rỡ công danh).'
    },
    'Đinh': {
      image: '🕯️ Đinh Hỏa — Ngọn Lửa Tinh Luyện & Ánh Sao Đêm (Âm Hỏa)',
      nature: 'Trầm tĩnh, sâu sắc, ấm áp, bề ngoài nho nhã lịch thiệp nhưng nội tâm rực cháy lý tưởng.',
      strengths: 'Trực giác cực kỳ nhạy bén, tư duy chiến lược sâu, tỉ mỉ chu đáo và giàu đức hy sinh.',
      blindspots: 'Hay giữ tâm sự trong lòng, dễ lo nghĩ nhiều về đêm.',
      secret: 'Đinh Hỏa có Giáp Mộc tiếp củi và Canh Kim chẻ gỗ ("Canh Giáp lưỡng toàn") thì lửa cháy bền bỉ muôn đời.'
    },
    'Mậu': {
      image: '⛰️ Mậu Thổ — Núi Cao Thái Sơn & Thành Trì Kiên Cố (Dương Thổ)',
      nature: 'Đôn hậu, trầm ổn, bao dung, trọng chữ Tín bậc nhất, là điểm tựa vững chãi trong mọi biến động.',
      strengths: 'Chịu được áp lực lớn, quản trị tài sản và tổ chức kiên cố, nói lời giữ lấy lời.',
      blindspots: 'Đôi khi hơi chậm thay đổi hoặc bảo thủ với quy tắc quen thuộc.',
      secret: 'Mậu Thổ cần Giáp Mộc khơi thông đất (cây cối trên núi), Bính Hỏa sưởi ấm và Quý Thủy tưới mát mới hóa thành núi báu.'
    },
    'Kỷ': {
      image: '🌾 Kỷ Thổ — Đất Ruộng Vườn Màu Mỡ Nuôi Dưỡng Vạn Vật (Âm Thổ)',
      nature: 'Hiền hòa, kín đáo, thực tế, đa tài đa nghệ và rất giỏi chăm lo vun vén cho gia đình, tổ chức.',
      strengths: 'Khả năng quy hoạch, tích lũy tài sản bền bỉ, dung nạp được nhiều luồng ý kiến khác nhau.',
      blindspots: 'Đôi lúc ôm đồm quá nhiều việc vào mình, cần quyết đoán hơn khi đứng trước cơ hội lớn.',
      secret: 'Kỷ Thổ gặp Bính Hỏa (Nắng ấm) và Quý Thủy (Nước tưới) thì lúa tốt đầy đồng, phú túc an nhàn.'
    },
    'Canh': {
      image: '⚔️ Canh Kim — Thép Ròng, Kiếm Báu & Khoáng Thạch (Dương Kim)',
      nature: 'Cương nghị, sắc bén, quyết đoán, trọng nghĩa khinh tài, ghét sự vòng vo giả dối.',
      strengths: 'Bản lĩnh thực chiến phi thường, dám đương đầu thử thách khó khăn nhất, kỷ luật và hiệu quả cao.',
      blindspots: 'Tính khí thẳng và mạnh, cần tiết chế lời nói sắc lạnh để giữ hòa khí.',
      secret: 'Chân kim bất phạ hỏa luyện — Canh Kim gặp Đinh Hỏa tôi luyện và Giáp Mộc kích Hỏa sẽ đúc thành bảo kiếm vương quyền.'
    },
    'Tân': {
      image: '💎 Tân Kim — Châu Ngọc Quý Giá & Vàng Trang Sức (Âm Kim)',
      nature: 'Thanh cao, tinh xảo, nhạy cảm, tự trọng rất lớn và luôn hướng tới sự hoàn mỹ.',
      strengths: 'Tư duy phân tích sắc sảo, tài ăn nói thuyết phục, thẩm mỹ tinh tế, giỏi quản lý tài chính - chất lượng.',
      blindspots: 'Cầu toàn, dễ tổn thương khi bị phê bình trực diện.',
      secret: 'Tân Kim quý nhất là Nhâm Thủy ("Kim bạch Thủy thanh" — nước suối trong rửa ngọc sáng ngời, chủ thông minh quý hiển).'
    },
    'Nhâm': {
      image: '🌊 Nhâm Thủy — Nước Đại Dương & Sông Lớn Cuồn Cuộn (Dương Thủy)',
      nature: 'Khoáng đạt, thông tuệ, mưu lược vĩ mô, dám nghĩ lớn làm lớn và không chịu bó buộc.',
      strengths: 'Nhạy bén với dòng chảy tiền tệ và thời cuộc, giao tiếp rộng, khả năng xoay chuyển tình thế xuất sắc.',
      blindspots: 'Khi quá vượng dễ dàn trải nhiều mục tiêu cùng lúc, cần bờ đê (Mậu Thổ) định hướng.',
      secret: 'Nhâm Thủy có Mậu Thổ đắp đê trị thủy và Bính Hỏa chiếu sáng thì biến sức nước thành nguồn tài lộc vô tận.'
    },
    'Quý': {
      image: '🌧️ Quý Thủy — Mưa Xuân & Sương Sớm Cam Lộ (Âm Thủy)',
      nature: 'Dịu dàng, thông minh thâm trầm, giàu lòng vị tha, âm thầm thấm sâu và nuôi dưỡng mọi người.',
      strengths: 'Trí nhớ và khả năng nghiên cứu sâu sắc, trực giác tâm linh nhạy bén, mưu sự kín kẽ chu toàn.',
      blindspots: 'Nội tâm đa sầu đa cảm, dễ bị ảnh hưởng bởi cảm xúc của môi trường xung quanh.',
      secret: 'Quý Thủy gặp Tân Kim phát nguyên và Bính Hỏa sưởi ấm ("Âm dương giao thái") thì phúc lộc tự nhiên tìm đến.'
    }
  };

  const ELEMENT_CAREER_GUIDE = {
    'Mộc': {
      industries: 'Giáo dục & Đào tạo, Y dược - Đông y - Dược phẩm, Nông lâm nghiệp công nghệ cao, Xuất bản - Truyền thông văn hóa, Nội thất gỗ - Kiến trúc xanh, Thời trang - Dệt may, Từ thiện - Công tác xã hội.',
      orgStyle: 'Hợp môi trường nhân văn, khuyến khích sự phát triển con người, sáng tạo và mở rộng liên tục.',
      organ: 'Gan (Can) & Mật (Đởm), hệ thần kinh, mắt và gân cơ.',
      healthTip: 'Ngủ trước 23h đêm (giờ Đởm/Can thải độc), đi bộ giữa không gian nhiều cây xanh, hạn chế nóng giận.'
    },
    'Hỏa': {
      industries: 'Công nghệ thông tin - AI - Điện tử bán dẫn, Năng lượng - Điện lực, Truyền thông - Quảng cáo - Giải trí, Nghệ thuật biểu diễn, Nhà hàng - Ẩm thực, Mỹ phẩm - Làm đẹp, Diễn giả - Tâm lý.',
      orgStyle: 'Hợp vị trí tỏa sáng trước công chúng, dẫn dắt truyền cảm hứng, tốc độ đổi mới nhanh.',
      organ: 'Tim (Tâm), Mạch máu, Ruột non (Tiểu trường) và thị lực.',
      healthTip: 'Giữ tâm thái bình hòa, tập thiền hoặc hít thở sâu buổi sáng, tránh thức khuya gây bốc hỏa.'
    },
    'Thổ': {
      industries: 'Bất động sản - Xây dựng - Quy hoạch đô thị, Quản trị doanh nghiệp - Cố vấn chiến lược, Kho bãi - Hậu cần, Nông sản - Thực phẩm sạch, Khai khoáng - Đá quý, Bảo hiểm - Quỹ tín thác.',
      orgStyle: 'Hợp vai trò trung tâm điều phối, quản lý tài sản dài hạn, xây dựng nền tảng vững chắc.',
      organ: 'Tỳ, Dạ dày (Vị), hệ tiêu hóa và cơ bắp.',
      healthTip: 'Ăn uống đúng giờ, hạn chế đồ lạnh và suy nghĩ lo âu quá mức ("Tư thương Tỳ").'
    },
    'Kim': {
      industries: 'Tài chính - Ngân hàng - Chứng khoán - Đầu tư, Pháp luật - Kiểm toán - Thanh tra, Cơ khí chế tạo - Ô tô - Hàng không, Kim hoàn - Trang sức đá quý, Quản trị hệ thống - An ninh mạng.',
      orgStyle: 'Hợp môi trường kỷ luật cao, quy trình chuẩn mực, quyết đoán và phân tích số liệu sắc bén.',
      organ: 'Phổi (Phế), Hệ hô hấp, Đại tràng và Làn da.',
      healthTip: 'Tập luyện hít thở sâu tăng dung tích phổi, giữ ấm đường hô hấp khi giao mùa.'
    },
    'Thủy': {
      industries: 'Thương mại quốc tế - Xuất nhập khẩu, Logistics - Vận tải biển - Hàng không, Du lịch - Khách sạn, Đầu tư dòng tiền lưu động, Nghiên cứu khoa học - Tư vấn chiến lược, Ngoại giao - Marketing.',
      orgStyle: 'Hợp công việc linh hoạt, kết nối đa quốc gia, luân chuyển dòng tiền và tri thức không ngừng.',
      organ: 'Thận, Bàng quang, Hệ nội tiết, Xương tủy và Tai.',
      healthTip: 'Uống đủ nước ấm, giữ ấm vùng lưng và bàn chân, cân bằng giữa làm việc và nghỉ ngơi.'
    }
  };

  function generateBaziMasterGuide(bazi) {
    const { pillars, strengthAnalysis: sa, schools, luckPillars, interactions } = bazi;
    const dm = pillars.day.can;
    const dmEl = pillars.day.canElement;
    const dung1 = schools.phuUc.dungSingle || schools.phuUc.dungThan[0];
    const hy1 = schools.phuUc.hySingle || schools.phuUc.hyThan[0];
    const nhan1 = schools.phuUc.nhanSingle || schools.phuUc.nhanThan[0] || sa.thucElem;
    const ky1 = schools.phuUc.kySingle || schools.phuUc.kyThan[0];
    const cuu1 = schools.phuUc.cuuSingle || (schools.phuUc.cuuThan && schools.phuUc.cuuThan[0]) || sa.quanElem;
    const isMale = bazi.input.gender === 'male';

    const archetype = DAY_MASTER_ARCHETYPES[dm] || DAY_MASTER_ARCHETYPES['Giáp'];
    const dungCareer = ELEMENT_CAREER_GUIDE[dung1] || ELEMENT_CAREER_GUIDE['Thủy'];
    const hyCareer = ELEMENT_CAREER_GUIDE[hy1] || ELEMENT_CAREER_GUIDE['Kim'];

    // Tìm hành vượng nhất và hành yếu nhất để chẩn đoán sức khỏe Đông Y
    const sortedEls = Object.entries(sa.percentages).sort((a, b) => b[1] - a[1]);
    const strongestEl = sortedEls[0][0];
    const weakestEl = sortedEls[sortedEls.length - 1][0];

    // Kiểm tra Mộ Khố (Thìn, Tuất, Sửu, Mùi) và Tài Khố trong 4 trụ
    const tombMap = { 'Mộc': 'Mùi', 'Hỏa': 'Tuất', 'Thổ': 'Tuất', 'Kim': 'Sửu', 'Thủy': 'Thìn' };
    const taiKhoChi = tombMap[sa.taiElem];
    const allChis = [pillars.year.chi, pillars.month.chi, pillars.day.chi, pillars.hour.chi];
    const hasTaiKho = allChis.includes(taiKhoChi);

    // Thiên Ất Quý Nhân, Lục Hợp, Tam Hợp của Nhật Chủ / Nhật Chi
    const thienAtMap = {
      'Giáp': 'Sửu, Mùi', 'Mậu': 'Sửu, Mùi', 'Canh': 'Sửu, Mùi',
      'Ất': 'Tý, Thân', 'Kỷ': 'Tý, Thân',
      'Bính': 'Hợi, Dậu', 'Đinh': 'Hợi, Dậu',
      'Nhâm': 'Mão, Tỵ', 'Quý': 'Mão, Tỵ',
      'Tân': 'Dần, Ngọ'
    };
    const lucHopMap = {
      'Tý': 'Sửu', 'Sửu': 'Tý', 'Dần': 'Hợi', 'Hợi': 'Dần',
      'Mão': 'Tuất', 'Tuất': 'Mão', 'Thìn': 'Dậu', 'Dậu': 'Thìn',
      'Tỵ': 'Thân', 'Thân': 'Tỵ', 'Ngọ': 'Mùi', 'Mùi': 'Ngọ'
    };
    const lucXungMap = {
      'Tý': 'Ngọ', 'Ngọ': 'Tý', 'Sửu': 'Mùi', 'Mùi': 'Sửu',
      'Dần': 'Thân', 'Thân': 'Dần', 'Mão': 'Dậu', 'Dậu': 'Mão',
      'Thìn': 'Tuất', 'Tuất': 'Thìn', 'Tỵ': 'Hợi', 'Hợi': 'Tỵ'
    };

    // 1. Giải mã 4 Trụ Cuộc Đời (Cung vị Lục Thân & 4 Giai đoạn thời gian - Dễ hiểu cho người mới)
    const fourPillarsStory = [
      {
        pillarKey: 'year',
        stage: '🌱 1. Trụ Năm (Niên Trụ • 1–16 tuổi)',
        palaceRole: 'Cung Tổ Tiên • Ông Bà & Gốc Rễ Phúc Đức (16 năm đầu đời)',
        canChi: `${pillars.year.can} ${pillars.year.chi}`,
        napAm: `${pillars.year.napAm.name} (${pillars.year.napAm.meaning})`,
        thapThan: `Chữ trên: ${pillars.year.thapThanCan.name} • Chữ dưới: ${pillars.year.tangCan[0].thapThan.name}`,
        meaning: `💡 **Hiểu đơn giản:** Trụ Năm giống như "bộ rễ của cái cây" — cho biết phúc đức ông bà tổ tiên, tuổi thơ (1–16 tuổi) và ấn tượng đầu tiên của người ngoài về bạn.
• **Cấu trúc Trụ Năm (${pillars.year.can} ${pillars.year.chi}):** Chữ trên (Thiên Can) hiện sao **${pillars.year.thapThanCan.name}** (${pillars.year.canElement}), chữ dưới (Địa Chi) ẩn chứa **${pillars.year.tangCan.map(t => `${t.can} (${t.thapThan.name})`).join(', ')}**.
• **Ý nghĩa thực tế:** ${[dung1, hy1].includes(pillars.year.canElement) || [dung1, hy1].includes(pillars.year.chiElement)
          ? `Trụ Năm mang sẵn năng lượng **Dụng/Hỷ Thần (${dung1}/${hy1})** có lợi cho bạn! Điều này chứng tỏ dòng họ tổ tiên có phúc đức dày, tuổi thơ được gia đình yêu thương che chở và ra ngoài xã hội dễ gặp người lớn tuổi quý mến.`
          : `Trụ Năm rèn luyện cho bạn tính tự lập từ rất sớm; bạn thuộc mẫu người càng trưởng thành, càng đi xa quê hương hoặc tự tay gây dựng cơ đồ riêng thì càng phát huy mạnh bản lĩnh cá nhân.`}`
      },
      {
        pillarKey: 'month',
        stage: '🌿 2. Trụ Tháng (Nguyệt Lệnh • 17–32 tuổi)',
        palaceRole: 'Cung Cha Mẹ • Anh Em & Bệ Phóng Sự Nghiệp (Quyết định 40% lá số)',
        canChi: `${pillars.month.can} ${pillars.month.chi}`,
        napAm: `${pillars.month.napAm.name} (${pillars.month.napAm.meaning})`,
        thapThan: `Chữ trên: ${pillars.month.thapThanCan.name} • Hạt nhân: ${pillars.month.tangCan[0].thapThan.name}`,
        meaning: `💡 **Hiểu đơn giản:** Trụ Tháng giống như "thân cây và khí hậu mùa sinh" — đây là cột quan trọng nhất (chiếm 40% sức mạnh lá số), quyết định năng khiếu nghề nghiệp, môi trường làm việc và giai đoạn thanh xuân lập nghiệp (17–32 tuổi).
• **Cấu trúc Trụ Tháng (${pillars.month.can} ${pillars.month.chi}):** Hình thành nên khung năng lực **${schools.cachCuc.name}**, mang năng lượng của sao **${pillars.month.thapThanCan.name}** và **${pillars.month.tangCan[0].thapThan.name}**.
• **Định hướng lập nghiệp:** Năng lượng tháng sinh hướng bạn phát triển mạnh nhất ở mảng **${THAP_THAN_CAREER_MAP[pillars.month.tangCan[0].thapThan.name] || 'chuyên môn sâu và quản trị'}**. Tập trung đúng thế mạnh này từ tuổi 17–32 sẽ tạo bệ phóng vững chắc cho cả cuộc đời.`
      },
      {
        pillarKey: 'day',
        stage: '🌳 3. Trụ Ngày (Nhật Trụ • 33–48 tuổi)',
        palaceRole: 'Chính Bản Thân Bạn (Chữ Trên) & Ngôi Nhà Hôn Nhân (Chữ Dưới)',
        canChi: `${pillars.day.can} ${pillars.day.chi}`,
        napAm: `${pillars.day.napAm.name} (${pillars.day.napAm.meaning})`,
        thapThan: `Bản thân: ${pillars.day.can} (${dmEl}) • Cung Hôn Nhân: ${pillars.day.tangCan[0].thapThan.name}`,
        meaning: `💡 **Hiểu đơn giản:** Trụ Ngày là tâm điểm của lá số! Chữ trên (**${pillars.day.can}**) là **CHÍNH BẠN**, còn chữ dưới (**${pillars.day.chi}**) là **Người Bạn Đời (Vợ/Chồng)** và giai đoạn chín muồi của sự nghiệp (33–48 tuổi).
• **Cấu trúc Trụ Ngày (${pillars.day.can} ${pillars.day.chi}):** Bạn mang cốt cách **${archetype.image.split('—')[1].trim()}**, ngồi trên chữ **${pillars.day.chi}** (${pillars.day.chiElement}) chứa sao **${pillars.day.tangCan.map(t => `${t.can} (${t.thapThan.name})`).join(', ')}** (mức năng lượng **${pillars.day.truongSinhDay}**).
• **Gia đạo & Trung niên:** ${pillars.day.chiElement === dung1 || pillars.day.chiElement === hy1
          ? `Rất may mắn khi chữ dưới ngày sinh (**${pillars.day.chi}**) thuộc đúng hành **${pillars.day.chiElement === dung1 ? 'Dụng Thần' : 'Hỷ Thần'}**: người bạn đời chính là quý nhân lớn nhất đời bạn, sau khi lập gia đình thì sự nghiệp và tài sản đều thăng hoa.`
          : `Trong đời sống vợ chồng và giai đoạn 33–48 tuổi, hai người có cá tính bù trừ nhau; chỉ cần biết lắng nghe chia sẻ và cùng bổ sung năng lượng hành **Dụng Thần (${dung1})** thì gia đình êm ấm, trung niên vững vàng.`}`
      },
      {
        pillarKey: 'hour',
        stage: '🍎 4. Trụ Giờ (Thời Trụ • Từ 49 tuổi trở đi)',
        palaceRole: 'Cung Con Cái • Tài Sản Tích Lũy & Tuổi Già An Nhàn',
        canChi: `${pillars.hour.can} ${pillars.hour.chi}`,
        napAm: `${pillars.hour.napAm.name} (${pillars.hour.napAm.meaning})`,
        thapThan: `Chữ trên: ${pillars.hour.thapThanCan.name} • Chữ dưới: ${pillars.hour.tangCan[0].thapThan.name}`,
        meaning: `💡 **Hiểu đơn giản:** Trụ Giờ giống như "hoa trái trên cành" — cho biết duyên phận với con cái, các dự án đầu tư riêng và thành quả hưởng phúc của bạn từ sau tuổi 49 trở đi.
• **Cấu trúc Trụ Giờ (${pillars.hour.can} ${pillars.hour.chi}):** Chữ trên hiện sao **${pillars.hour.thapThanCan.name}**, chữ dưới tọa sao **${pillars.hour.tangCan[0].thapThan.name}** với mức năng lượng **${pillars.hour.truongSinhDay}**.
• **Hậu vận & Con cái:** ${[dung1, hy1].includes(pillars.hour.canElement) || [dung1, hy1].includes(pillars.hour.chiElement)
          ? `Trụ Giờ hội tụ đúng năng lượng **Dụng/Hỷ Thần (${dung1}/${hy1})**, báo hiệu càng về tuổi trung - hậu vận tài sản tích lũy càng dày, con cái thành đạt hiếu thảo ("Hậu vận vinh hoa").`
          : `Trụ Giờ khuyên bạn nên chủ động tích lũy tài sản dài hạn (nhà đất, quỹ tiết kiệm gắn với hành **${dung1}**) và tôn trọng cá tính tự lập của con cái để tuổi già thảnh thơi, an nhàn.`}`
      }
    ];

    // 2. 8 Chuyên Đề Luận Giải Toàn Diện & Chuyên Sâu Theo Tứ Trụ Bát Tự
    const eightDeepDomains = [
      {
        id: 'personality',
        tabLabel: '🧠 1. Tính Cách & Thiên Phú',
        title: '1. Luận Tính Cách, Tâm Lý Sâu & Năng Lực Thiên Phú Bẩm Sinh',
        summaryBadge: `Nhật Chủ ${dm} ${dmEl} • ${schools.cachCuc.name}`,
        content: `💡 **Hiểu đơn giản:** Mục này giải mã "con người thật" bên trong bạn, điểm mạnh trời phú và điểm yếu tâm lý cần khắc phục.
• **Hình tượng cốt lõi (Nhật Chủ ${dm} ${dmEl}):** Bạn mang khí chất của **${archetype.image}**. Bản tính tự nhiên: ${archetype.nature}
• **Ưu điểm vượt trội:** ${archetype.strengths} Kết hợp với khung năng lực **${schools.cachCuc.name}** tại tháng sinh và các sao lộ ra bên ngoài (**${pillars.year.thapThanCan.name}, ${pillars.month.thapThanCan.name}, ${pillars.hour.thapThanCan.name}**), bạn có thế mạnh tự nhiên về ${THAP_THAN_CAREER_MAP[schools.cachCuc.coreStar] || 'tư duy sâu sắc, có trách nhiệm và nhạy bén với thời cuộc'}.
• **Điểm mù tâm lý cần lưu ý:** ${archetype.blindspots} Khi bổ sung thêm năng lượng của **Dụng Thần (${dung1})** và **Hỷ Thần (${hy1})**, tâm trí bạn sẽ luôn cân bằng, sáng suốt và quyết đoán nhất.`
      },
      {
        id: 'career',
        tabLabel: '🏛️ 2. Công Danh & Sự Nghiệp',
        title: '2. Luận Công Danh, Quan Vận & Định Hướng Ngành Nghề Chuẩn 1 Dụng Thần - 1 Hỷ Thần',
        summaryBadge: `Ngành nghề Dụng Thần (${dung1}) & Hỷ Thần (${hy1})`,
        content: `💡 **Hiểu đơn giản:** Chọn đúng ngành nghề thuộc hành Dụng Thần (${dung1}) và Hỷ Thần (${hy1}) giống như "cá gặp nước" — làm ít hưởng nhiều, dễ thăng tiến.
• **Tố chất quản lý & Học vấn:** Trong lá số của bạn, năng lượng **Công danh/Kỷ luật (${sa.quanElem})** chiếm **${sa.percentages[sa.quanElem]}%** và năng lượng **Tri thức/Bằng cấp (${sa.anElem})** chiếm **${sa.percentages[sa.anElem]}%**. Khung sự nghiệp chính là **${schools.cachCuc.name}** (Yếu tố giúp thành công: *${schools.cachCuc.tuongThan}*).
• **Phong cách làm việc hợp nhất:** ${sa.selfPartyPct >= 50
          ? 'Do nội lực bản thân bạn vững mạnh (**' + sa.state + '**), bạn rất hợp **tự làm chủ kinh doanh, dẫn dắt đội nhóm, quản lý dự án độc lập** hoặc đảm nhận vị trí có quyền quyết định cao.'
          : 'Do năng lượng của bạn thiên về sự tinh tế, linh hoạt (**' + sa.state + '**), bạn phát triển rực rỡ nhất khi **làm việc trong tổ chức/tập đoàn lớn, hợp tác cổ phần cùng đồng đội giỏi, làm chuyên gia/cố vấn cấp cao** hoặc dùng đòn bẩy hệ thống.'}
• **🎯 Ngành nghề Đại Cát (Hành Dụng Thần ${dung1} — Ưu tiên số 1):** ${dungCareer.industries}
• **✨ Ngành nghề Bổ Trợ (Hành Hỷ Thần ${hy1} — Ưu tiên số 2):** ${hyCareer.industries}`
      },
      {
        id: 'wealth',
        tabLabel: '💰 3. Tiền Tài & Kho Tài Lộc',
        title: '3. Luận Tiền Tài, Cơ Chế Làm Giàu & Kiểm Tra "Kho Tiền" (Tài Khố Bát Tự)',
        summaryBadge: `Tài Tinh: Hành ${sa.taiElem} (${sa.percentages[sa.taiElem]}%) • ${hasTaiKho ? `Có Kho Tiền (${taiKhoChi})` : 'Tiền Lưu Động'}`,
        content: `💡 **Hiểu đơn giản:** Mục này cho biết tiền của bạn từ đâu mà có, bạn có sẵn "Két sắt giữ tiền (Tài Khố)" trong lá số hay không và cách giữ tiền không bị thất thoát.
• **Nguồn gốc dòng tiền:** Hành **Tiền Tài (${sa.taiElem})** trong lá số chiếm **${sa.percentages[sa.taiElem]}%**, còn nguồn tạo ra tiền là **Trí tuệ/Kỹ năng (${sa.thucElem})** chiếm **${sa.percentages[sa.thucElem]}%**. ${sa.percentages[sa.thucElem] >= 15
          ? `Dòng chảy **"Dùng tài năng sinh ra tiền bạc"** của bạn rất thông suốt: bạn càng sáng tạo, càng giỏi chuyên môn hoặc kinh doanh dịch vụ thì tiền càng tự tìm đến.`
          : `Tài lộc của bạn thiên về tích lũy chắc chắn qua lương thưởng, chức vụ, uy tín thương hiệu cá nhân và các khoản đầu tư dài hạn an toàn.`}
• **Kiểm tra "Kho Tiền" (Tài Khố — Thìn/Tuất/Sửu/Mùi):** Với bản mệnh **${dm} (${dmEl})**, hành Tiền Tài là **${sa.taiElem}** nên Nhà Kho chứa tiền nằm ở chữ **${taiKhoChi}**. ${hasTaiKho
          ? `Chúc mừng bạn! Lá số của bạn **CÓ SẴN KHO TIỀN (${taiKhoChi})** ngay trong 4 trụ! Bạn rất có duyên tích lũy tài sản lớn (bất động sản, vàng, quỹ đầu tư), đặc biệt bùng nổ tài lộc vào những năm mở kho (năm **${lucXungMap[taiKhoChi]}** hoặc **${taiKhoChi}**).`
          : `Trong 4 trụ chưa hiện sẵn chữ **${taiKhoChi}** (Kho Tiền), nghĩa là tiền bạc của bạn thích luân chuyển linh hoạt. Bí quyết giữ tiền cho bạn là: mỗi khi kiếm được khoản tiền lớn, hãy chủ động quy đổi ngay thành nhà đất, vàng hoặc tài sản gắn với hành **Dụng Thần (${dung1})** để tự tạo két sắt cho mình!`}
• **Nguyên tắc bảo toàn vốn:** Luôn ưu tiên đầu tư vào lĩnh vực thuộc **Dụng Thần (${dung1})** và **Hỷ Thần (${hy1})**; tuyệt đối tránh cho vay mạo hiểm hoặc hùn vốn không giấy tờ vào các năm vượng **Kỵ Thần (${ky1})**.`
      },
      {
        id: 'marriage',
        tabLabel: '💍 4. Phu Thê & Tình Cảm',
        title: '4. Luận Tình Cảm, Hôn Nhân & Chân Dung Người Phối Ngẫu (Cung Phu Thê Nhật Chi)',
        summaryBadge: `Cung Phu Thê: Nhật Chi ${pillars.day.chi} (${pillars.day.chiElement})`,
        content: `💡 **Hiểu đơn giản:** Chữ nằm ngay dưới ngày sinh của bạn (**${pillars.day.chi}**) chính là "Ngôi nhà hôn nhân", tiết lộ tính cách người bạn đời và độ hòa hợp vợ chồng.
• **Giải mã Ngôi Nhà Hôn Nhân (Chi Ngày ${pillars.day.chi}):** Thuộc hành **${pillars.day.chiElement}**, bên trong chứa sao chủ đạo là **${pillars.day.tangCan[0].thapThan.name}** (${pillars.day.tangCan.map(t => `${t.can} - ${t.thapThan.name}`).join(', ')}).
• **Chân dung & Tính cách người bạn đời:** Với ${isMale ? 'Nam mệnh (sao đại diện cho vợ thuộc hành **' + sa.taiElem + '**)' : 'Nữ mệnh (sao đại diện cho chồng thuộc hành **' + sa.quanElem + '**)'}, kết hợp sao **${pillars.day.tangCan[0].thapThan.name}** tại cung hôn nhân, người bạn đời của bạn thường có nét tính cách và công việc thiên về ${THAP_THAN_CAREER_MAP[pillars.day.tangCan[0].thapThan.name] || 'sự chín chắn, có trách nhiệm với gia đình'}. ${[dung1, hy1].includes(pillars.day.chiElement)
          ? `Đặc biệt may mắn khi chữ **${pillars.day.chi}** chính là hành **${pillars.day.chiElement === dung1 ? 'Dụng Thần' : 'Hỷ Thần'}**: bạn được hưởng phúc **"Vợ/chồng là quý nhân"** — người bạn đời vừa tâm đầu ý hợp vừa mang lại may mắn tài lộc rõ rệt sau ngày cưới.`
          : `Do chữ **${pillars.day.chi}** mang hành **${pillars.day.chiElement}**, hai vợ chồng có những nét tính cách đối lập bù trừ nhau; càng tôn trọng khoảng không gian riêng và lắng nghe nhau thì hôn nhân càng bền chặt.`}
• **Thời điểm tình cảm thăng hoa & Lưu ý:** Những năm gặp chữ **${lucHopMap[pillars.day.chi]}** (Hợp với cung hôn nhân) hoặc năm mang hành **${dung1}/${hy1}** là lúc tình duyên nở rộ, gia đình đón tin vui; những năm gặp chữ **${lucXungMap[pillars.day.chi]}** (Xung cung hôn nhân) vợ chồng nên nhường nhịn nhau, cùng đi du lịch hoặc sửa sang nhà cửa để làm mới tình cảm.`
      },
      {
        id: 'children',
        tabLabel: '👶 5. Con Cái & Hậu Vận',
        title: '5. Luận Con Cái (Tử Tức), Duyên Hậu Thế & Phúc Lộc Về Già (Trụ Giờ)',
        summaryBadge: `Cung Tử Tức: Trụ Giờ ${pillars.hour.can} ${pillars.hour.chi} (${pillars.hour.truongSinhDay})`,
        content: `💡 **Hiểu đơn giản:** Trụ Giờ (**${pillars.hour.can} ${pillars.hour.chi}**) là cung Con Cái và tuổi già — cho biết tính cách, năng khiếu của con và cách nuôi dạy con hợp mệnh cha mẹ nhất.
• **Cung Con Cái tại Trụ Giờ (${pillars.hour.can} ${pillars.hour.chi}):** Chữ trên hiện sao **${pillars.hour.thapThanCan.name}** (${pillars.hour.canElement}), chữ dưới ẩn sao **${pillars.hour.tangCan.map(t => `${t.can} (${t.thapThan.name})`).join(', ')}**, đạt trạng thái năng lượng **${pillars.hour.truongSinhDay}**.
• **Tư chất & Năng khiếu của con:** Sao đại diện cho con cái (${isMale ? `hành **${sa.quanElem}**` : `hành **${sa.thucElem}**`}) kết hợp với **${pillars.hour.thapThanCan.name}** cho thấy con cái bạn thông minh, tự lập sớm và có năng khiếu nổi bật trong lĩnh vực ${THAP_THAN_CAREER_MAP[pillars.hour.tangCan[0].thapThan.name] || 'học thuật và kinh doanh hiện đại'}.
• **Bí quyết nuôi dạy & Đặt tên con:** Khi chọn môi trường học hoặc đặt tên cho con, nếu bổ sung thêm hành **Dụng Thần (${dung1})** hoặc **Hỷ Thần (${hy1})** sẽ giúp cha mẹ và con cái gắn kết hòa hợp, gia đình càng về sau càng thịnh vượng.`
      },
      {
        id: 'social',
        tabLabel: '🤝 6. Quý Nhân & Đối Tác',
        title: '6. Luận Quan Hệ Xã Hội, Quý Nhân Trợ Mệnh, Đối Tác & Phòng Tránh Tiểu Nhân',
        summaryBadge: `Thiên Ất Quý Nhân: Tuổi ${thienAtMap[dm]} • Hợp: ${lucHopMap[pillars.day.chi]}`,
        content: `💡 **Hiểu đơn giản:** Chọn đúng người hợp mệnh để kết bạn, hùn vốn làm ăn hoặc tuyển dụng sẽ giúp bạn đi nhanh gấp nhiều lần và tránh bị lừa gạt.
• **🌟 Tuổi Quý Nhân Đỡ Đầu (Thiên Ất Quý Nhân):** Với bản mệnh **${dm}**, ngôi sao Quý Nhân lớn nhất của bạn nằm ở 2 con giáp **${thienAtMap[dm]}**. Khi kết bạn, chọn cộng sự hoặc đối tác làm ăn tuổi **${thienAtMap[dm]}** và tuổi **${lucHopMap[pillars.day.chi]}** (Hợp với ngày sinh), bạn rất dễ gặp người chân thành, giúp đỡ đắc lực lúc khó khăn.
• **🎯 Đối tác Vượng Tài Lộc:** Ưu tiên làm việc với người có lá số vượng hành **Dụng Thần (${dung1})** hoặc **Hỷ Thần (${hy1})** của bạn — ở cạnh họ, tinh thần bạn minh mẫn và cơ hội kiếm tiền tự nhiên mở rộng.
• **⚠️ Nguyên tắc tránh hao tài & thị phi:** Luôn làm hợp đồng, sổ sách rõ ràng khi giao dịch tiền bạc với người quá vượng hành **Kỵ Thần (${ky1})** hoặc tuổi xung trực tiếp với ngày sinh của bạn (tuổi **${lucXungMap[pillars.day.chi]}**).`
      },
      {
        id: 'health',
        tabLabel: '🏥 7. Sức Khỏe Đông Y',
        title: '7. Chẩn Đoán Sức Khỏe Đông Y (Ngũ Tạng Lục Phủ Theo Ngũ Hành Bát Tự)',
        summaryBadge: `Mạnh nhất: ${strongestEl} (${sa.percentages[strongestEl]}%) • Yếu nhất: ${weakestEl} (${sa.percentages[weakestEl]}%)`,
        content: `💡 **Hiểu đơn giản:** Trong Đông Y, mỗi Ngũ Hành tương ứng với một cơ quan trong cơ thể. Hành nào trong lá số quá nhiều (dư thừa) hoặc quá ít (thiếu hụt) chính là bộ phận bạn cần chăm sóc kỹ nhất!
• **Bản đồ 5 Hành ứng với Cơ thể:** **Mộc** = Gan, Mật, Mắt & Thần kinh; **Hỏa** = Tim mạch, Huyết áp & Giấc ngủ; **Thổ** = Dạ dày, Tiêu hóa & Cơ bắp; **Kim** = Phổi, Hô hấp, Xoang & Làn da; **Thủy** = Thận, Xương khớp, Nội tiết & Tai.
• **Cơ quan dễ làm việc quá tải (Hành mạnh nhất: ${strongestEl} — ${sa.percentages[strongestEl]}%):** Cần chú ý nghỉ ngơi, thanh lọc và tránh căng thẳng tại hệ thống **${ELEMENT_CAREER_GUIDE[strongestEl].organ}**
• **Cơ quan cần bồi bổ thêm (Hành yếu nhất: ${weakestEl} — ${sa.percentages[weakestEl]}%):** Nên chú trọng giữ ấm và bổ sung dinh dưỡng cho hệ thống **${ELEMENT_CAREER_GUIDE[weakestEl].organ}**
• **Thói quen dưỡng sinh vàng cho bạn (Theo Dụng Thần ${dung1}):** ${dungCareer.healthTip}`
      },
      {
        id: 'remedy',
        tabLabel: '🧭 8. Pháp Quyết Cải Vận',
        title: '8. Cẩm Nang Cải Vận Thực Chiến Chuẩn Theo 1 Dụng Thần & 1 Hỷ Thần',
        summaryBadge: `1 Dụng Thần: ${dung1} • 1 Hỷ Thần: ${hy1}`,
        content: `💡 **Hiểu đơn giản:** Cải vận theo Bát Tự không hề mê tín hay tốn kém — đó là việc bạn chủ động tiếp xúc nhiều hơn với năng lượng hành **Dụng Thần (${dung1})** và **Hỷ Thần (${hy1})** mỗi ngày để cân bằng cơ thể và tâm trí!
• **Nguyên tắc Cải Vận Cốt Lõi:** Toàn bộ phong thủy cá nhân của bạn chỉ cần tập trung kích hoạt **1 Hành Dụng Thần số 1 là ${dung1}** (chiếm 70% ưu tiên) và **1 Hành Hỷ Thần tương trợ là ${hy1}** (chiếm 30% ưu tiên):
• **1) Hướng ngồi làm việc & Nơi ở:** Ưu tiên quay bàn làm việc hoặc chọn không gian sống thuộc phương hướng của hành **${dung1}** và **${hy1}**.
• **2) Màu sắc quần áo, phụ kiện & xe cộ:** Ưu tiên sử dụng tông màu của hành **${dung1}**, kết hợp màu hành **${hy1}**; hạn chế dùng quá nhiều màu thuộc hành **Kỵ Thần (${ky1})**.
• **3) Tâm pháp thành công dành riêng cho tuổi ${dm}:** ${archetype.secret}`
      }
    ];

    return {
      archetype,
      dung1,
      hy1,
      nhan1,
      ky1,
      cuu1,
      fiveGodsList: schools.phuUc.fiveGodsList || [],
      fourPillarsStory,
      eightDeepDomains
    };
  }

  /**
   * 6. HỆ THỐNG 7 CHUYÊN ĐỀ GIẢI MÃ BÁT TỰ TỨ TRỤ ĐỈNH CAO & THỰC CHIẾN
   * (1: Ma Trận 10 Thập Thần | 2: Khám Nghiệm Tứ Đại Mộ Khố | 3: Dòng Chảy Sinh Khắc & Thông Quan |
   *  4: Giải Mã Lục Thân | 5: 6 Mô Hình Kiếm Tiền | 6: Đông Y Hàn Nhiệt Táo Thấp | 7: Dòng Thời Gian Năm Bước Ngoặt)
   */
  function generateBaziAdvanced7Modules(bazi) {
    const { pillars, strengthAnalysis: sa, schools, interactions, luckPillars, input } = bazi;
    const dm = pillars.day.can;
    const dmElem = pillars.day.canElement;
    const isMale = input.gender === 'male';
    const dung1 = schools.phuUc.dungSingle || schools.phuUc.dungThan[0];
    const hy1 = schools.phuUc.hySingle || schools.phuUc.hyThan[0];
    const nhan1 = schools.phuUc.nhanSingle || 'Thổ';
    const ky1 = schools.phuUc.kySingle || schools.phuUc.kyThan[0];
    const cuu1 = schools.phuUc.cuuSingle || schools.phuUc.kyThan[1] || ky1;

    const pList = [
      { key: 'year', label: 'Trụ Năm', p: pillars.year, canW: 10, chiW: 12 },
      { key: 'month', label: 'Trụ Tháng', p: pillars.month, canW: 16, chiW: 40 },
      { key: 'day', label: 'Trụ Ngày', p: pillars.day, canW: 10, chiW: 20 },
      { key: 'hour', label: 'Trụ Giờ', p: pillars.hour, canW: 12, chiW: 14 }
    ];

    // =========================================================================
    // CHUYÊN ĐỀ 1: BIỂU ĐỒ ĐỊNH LƯỢNG "10 THẬP THẦN" & GIẢI MÃ TÂM LÝ ẨN
    // =========================================================================
    const tenGodDefs = [
      {
        name: 'Chính Quan', short: 'Quan', group: 'Quan Sát', elem: sa.quanElem,
        psyche: 'Kỷ luật, trọng danh dự, tuân thủ chuẩn mực, có tư duy quản lý hệ thống và trách nhiệm cao.',
        blindSpot: 'Nếu quá vượng dễ tự tạo áp lực, cầu toàn quá mức; nếu khuyết thiếu thì ngại khuôn khổ gò bó.'
      },
      {
        name: 'Thất Sát', short: 'Sát', group: 'Quan Sát', elem: sa.quanElem,
        psyche: 'Quyết đoán, bản lĩnh tiên phong, nhạy bén trước khủng hoảng, dám đương đầu thử thách lớn.',
        blindSpot: 'Nếu quá vượng dễ nóng vội, độc đoán hoặc hay lo âu ngầm; nếu khuyết thiếu thì đôi lúc thiếu sự sắc lạnh khi chốt việc.'
      },
      {
        name: 'Chính Ấn', short: 'Ấn', group: 'Ấn Tinh', elem: sa.anElem,
        psyche: 'Nhân hậu, bao dung, coi trọng học thuật, đạo đức, nền tảng tri thức và sự an toàn bền vững.',
        blindSpot: 'Nếu quá vượng dễ ỷ lại, ngại thay đổi đột phá; nếu khuyết thiếu thì phải tự thân vận động, ít nhờ cậy bề trên.'
      },
      {
        name: 'Thiên Ấn', short: 'Kiêu', group: 'Ấn Tinh', elem: sa.anElem,
        psyche: 'Trực giác sắc bén, tư duy độc bản, sáng tạo ngầm, có duyên với huyền học, công nghệ hoặc chuyên môn sâu.',
        blindSpot: 'Nếu quá vượng dễ cô độc trong suy nghĩ, đa nghi; nếu khuyết thiếu thì thiên về tư duy thực tiễn hơn là trừu tượng.'
      },
      {
        name: 'Thực Thần', short: 'Thực', group: 'Thực Thương', elem: sa.thucElem,
        psyche: 'Điềm đạm, tinh tế, yêu nghệ thuật - ẩm thực, giỏi chuyên môn sâu và tạo phúc lộc tự nhiên.',
        blindSpot: 'Nếu quá vượng dễ thích hưởng thụ, thiếu tính chiến đấu; nếu khuyết thiếu thì ít khi bộc lộ cảm xúc mềm mỏng.'
      },
      {
        name: 'Thương Quan', short: 'Thương', group: 'Thực Thương', elem: sa.thucElem,
        psyche: 'Thông minh xuất chúng, hùng biện sắc sảo, ghét lối mòn, luôn muốn cải cách và tỏa sáng cá nhân.',
        blindSpot: 'Nếu quá vượng dễ thẳng tính làm mất lòng cấp trên ("Thương Quan kiến Quan"); nếu khuyết thiếu thì hơi an toàn trong giao tiếp.'
      },
      {
        name: 'Chính Tài', short: 'Tài', group: 'Tài Tinh', elem: sa.taiElem,
        psyche: 'Thực tế, cần mẫn, quản lý tài chính chặt chẽ, tích lũy bền bỉ, coi trọng giá trị thật và gia đình.',
        blindSpot: 'Nếu quá vượng dễ quá thận trọng từng đồng vốn; nếu khuyết thiếu thì tiền bạc đến rồi đi nhanh nếu không giữ vào tài sản.'
      },
      {
        name: 'Thiên Tài', short: 'T.Tài', group: 'Tài Tinh', elem: sa.taiElem,
        psyche: 'Hào sảng, nhạy bén với cơ hội lớn, giỏi đầu tư, thương mại, mở rộng mạng lưới xã giao.',
        blindSpot: 'Nếu quá vượng dễ mạo hiểm tài chính hoặc đa tình; nếu khuyết thiếu thì ít hứng thú với các khoản đầu cơ lướt sóng.'
      },
      {
        name: 'Tỷ Kiên', short: 'Tỷ', group: 'Tỷ Kiếp', elem: sa.dmElem,
        psyche: 'Tự chủ, kiên định, trọng chữ tín với bạn bè ngang hàng, có ý chí tự lập mạnh mẽ.',
        blindSpot: 'Nếu quá vượng dễ cố chấp bảo lưu ý kiến riêng; nếu khuyết thiếu thì làm việc độc lập hơi cô đơn, cần tìm đồng đội.'
      },
      {
        name: 'Kiếp Tài', short: 'Kiếp', group: 'Tỷ Kiếp', elem: sa.dmElem,
        psyche: 'Nhiệt huyết, hành động cực nhanh, giỏi huy động đám đông, sẵn sàng lăn xả vì mục tiêu.',
        blindSpot: 'Nếu quá vượng dễ hao tài vì bạn bè hoặc cạnh tranh gay gắt; nếu khuyết thiếu thì ít dùng đòn bẩy liên minh.'
      }
    ];

    const rawGodScores = {};
    const godCounts = {};
    const godLocations = {};
    tenGodDefs.forEach(g => {
      rawGodScores[g.name] = 0;
      godCounts[g.name] = 0;
      godLocations[g.name] = [];
    });

    pList.forEach(({ key, label, p, canW, chiW }) => {
      if (key !== 'day') {
        const gName = p.thapThanCan.name;
        if (rawGodScores[gName] !== undefined) {
          rawGodScores[gName] += canW;
          godCounts[gName] += 1;
          godLocations[gName].push(`Can ${label} (${p.can})`);
        }
      } else {
        // Nhật Chủ đại diện cho bản thân (Tỷ Kiên gốc)
        rawGodScores['Tỷ Kiên'] += 6;
      }
      p.tangCan.forEach(tc => {
        const gName = tc.thapThan.name;
        if (rawGodScores[gName] !== undefined) {
          rawGodScores[gName] += chiW * (tc.weight / 100);
          godCounts[gName] += 1;
          godLocations[gName].push(`Tàng ${label} (${p.chi}:${tc.can})`);
        }
      });
    });

    const totalGodScore = Object.values(rawGodScores).reduce((a, b) => a + b, 0) || 1;
    const tenGodsItems = tenGodDefs.map(g => {
      const pct = Math.round((rawGodScores[g.name] / totalGodScore) * 1000) / 10;
      const isFav = g.elem === dung1 || g.elem === hy1;
      return {
        ...g,
        pct,
        count: godCounts[g.name],
        locations: godLocations[g.name],
        isFav,
        godRoleBadge: g.elem === dung1 ? '🎯 Hành Dụng Thần' : (g.elem === hy1 ? '✨ Hành Hỷ Thần' : (g.elem === ky1 ? '⚠️ Hành Kỵ Thần' : '⚖️ Trung tính'))
      };
    });

    const sortedGods = [...tenGodsItems].sort((a, b) => b.pct - a.pct);
    const dominantGod = sortedGods[0];
    const secondGod = sortedGods[1];
    const weakestGod = sortedGods[sortedGods.length - 1];

    const tenGodsMatrix = {
      id: 'mod-tengods',
      tabLabel: '📊 1. Ma Trận 10 Thập Thần',
      title: '📊 Chuyên Đề 1: Biểu Đồ Định Lượng 10 Thập Thần & Giải Mã Tâm Lý Ẩn (10 Gods Power Matrix)',
      badge: `Sao Chủ Đạo: ${dominantGod.name} (${dominantGod.pct}%) • Khuyết/Yếu: ${weakestGod.name} (${weakestGod.pct}%)`,
      easySummary: `Nếu Ngũ Hành là "vật chất" thì 10 Thập Thần chính là **"10 tính cách và năng lực xã hội"** bên trong bạn. Năng lượng mạnh nhất của bạn tập trung ở sao **${dominantGod.name} (${dominantGod.pct}%)** và **${secondGod.name} (${secondGod.pct}%)**, trong khi sao ít xuất hiện nhất là **${weakestGod.name} (${weakestGod.pct}%)**.`,
      dominantGod,
      secondGod,
      weakestGod,
      items: tenGodsItems
    };

    // =========================================================================
    // CHUYÊN ĐỀ 2: TRÌNH KHÁM NGHIỆM "TỨ ĐẠI MỘ KHỐ" (THÌN • TUẤT • SỬU • MÙI)
    // =========================================================================
    const tombDefs = [
      {
        chi: 'Thìn',
        tombElement: 'Thủy',
        nickname: 'Thủy Khố (Kho Nước & Trí Tuệ)',
        clashKey: 'Tuất',
        clashRelation: 'Thìn - Tuất tương xung (Mở khóa Thủy Khố)',
        hiddenStems: 'Mậu (60%) • Ất (25%) • Quý (15%)'
      },
      {
        chi: 'Tuất',
        tombElement: 'Hỏa',
        nickname: 'Hỏa Khố (Kho Lửa & Văn Minh)',
        clashKey: 'Thìn',
        clashRelation: 'Tuất - Thìn tương xung (Mở khóa Hỏa Khố)',
        hiddenStems: 'Mậu (60%) • Tân (25%) • Đinh (15%)'
      },
      {
        chi: 'Sửu',
        tombElement: 'Kim',
        nickname: 'Kim Khố (Kho Vàng Bạc & Kim Khí)',
        clashKey: 'Mùi',
        clashRelation: 'Sửu - Mùi tương xung (Mở khóa Kim Khố)',
        hiddenStems: 'Kỷ (60%) • Quý (25%) • Tân (15%)'
      },
      {
        chi: 'Mùi',
        tombElement: 'Mộc',
        nickname: 'Mộc Khố (Kho Cây Cối & Sinh Khí)',
        clashKey: 'Sửu',
        clashRelation: 'Mùi - Sửu tương xung (Mở khóa Mộc Khố)',
        hiddenStems: 'Kỷ (60%) • Đinh (25%) • Ất (15%)'
      }
    ];

    const roleByElement = {
      [sa.taiElem]: {
        code: 'TAI_KHO',
        badge: '💰 TÀI KHỐ (Kho Tiền Bạc & Tài Sản Lớn)',
        desc: 'Đây chính là **Kho Tiền (Tài Khố)** của mệnh bạn! Người có Tài Khố hoặc gặp năm mở Tài Khố là lúc dòng tiền lớn, bất động sản và tích lũy bùng nổ.'
      },
      [sa.quanElem]: {
        code: 'QUAN_KHO',
        badge: '🏛️ QUAN KHỐ (Kho Quyền Lực & Địa Vị)',
        desc: 'Đây là **Kho Quan Lộc (Quan Khố)** của bạn — nơi cất giữ quyền bính, chức vụ, danh tiếng và uy tín quản trị.'
      },
      [sa.anElem]: {
        code: 'AN_KHO',
        badge: '📜 ẤN KHỐ (Kho Bất Động Sản, Học Học & Quý Nhân)',
        desc: 'Đây là **Kho Ấn Tinh (Ấn Khố)** — đại diện cho nhà đất, sổ đỏ, bằng cấp học thuật và sự che chở của tổ tiên.'
      },
      [sa.thucElem]: {
        code: 'THUC_KHO',
        badge: '🎨 THỰC THƯƠNG KHỐ (Kho Trí Tuệ, Sáng Tạo & Phúc Lộc)',
        desc: 'Đây là **Kho Thực Thương** — nơi tích tụ chất xám, ý tưởng kinh doanh và nguồn sinh ra Tài tinh.'
      },
      [sa.dmElem]: {
        code: 'TY_KHO',
        badge: '🤝 TỶ KIẾP KHỐ (Kho Nhân Mạch, Đội Ngũ & Đồng Minh)',
        desc: 'Đây là **Kho Tỷ Kiếp (Tỷ Khố)** — nơi quy tụ bạn bè, đối tác cổ phần, cộng đồng và nguồn lực đám đông.'
      }
    };

    const tombCards = tombDefs.map(tb => {
      const presentPillars = pList.filter(x => x.p.chi === tb.chi).map(x => x.label);
      const isPresent = presentPillars.length > 0;
      const clashPresentPillars = pList.filter(x => x.p.chi === tb.clashKey).map(x => x.label);
      const isAlreadyOpenedInNatal = isPresent && clashPresentPillars.length > 0;
      const roleInfo = roleByElement[tb.tombElement] || {
        code: 'OTHER',
        badge: '📦 Mộ Khố Ngũ Hành',
        desc: 'Kho tàng lưu giữ khí chất Ngũ Hành.'
      };

      // Tìm các năm gần đây & sắp tới mở kho (năm có Địa Chi là clashKey hoặc chính chi đó nếu chưa có trong mệnh)
      const openYears = [];
      const openYearObjs = [];
      for (let y = 2020; y <= 2045; y++) {
        const yChi = ['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi'][y % 12];
        const yCan = ['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ'][y % 10];
        if (isPresent && yChi === tb.clashKey) {
          const lbl = `${y} (${yCan} ${yChi} - Xung khai khố)`;
          openYears.push(lbl);
          openYearObjs.push({ year: y, label: lbl });
        } else if (!isPresent && yChi === tb.chi) {
          const lbl = `${y} (${yCan} ${yChi} - Lưu niên nhập khố)`;
          openYears.push(lbl);
          openYearObjs.push({ year: y, label: lbl });
        }
      }

      // Tìm Đại Vận 10 năm nào mở kho hoặc đắc khố
      const openDaiVans = (luckPillars?.daiVanList || [])
        .filter(dv => (isPresent && dv.chi === tb.clashKey) || (!isPresent && dv.chi === tb.chi))
        .map(dv => `Đại vận ${dv.can} ${dv.chi} (${dv.ageFrom}–${dv.ageTo} tuổi)`);

      return {
        ...tb,
        isPresent,
        presentPillars,
        isAlreadyOpenedInNatal,
        roleInfo,
        isFavTomb: tb.tombElement === dung1 || tb.tombElement === hy1,
        openYears: openYears.slice(0, 4),
        openYearObjs: openYearObjs.slice(0, 4),
        openDaiVans
      };
    });

    const presentTombsCount = tombCards.filter(t => t.isPresent).length;
    const myTaiTomb = tombCards.find(t => t.tombElement === sa.taiElem);

    const fourTombsExplorer = {
      id: 'mod-tombs',
      tabLabel: '🏦 2. Khám Nghiệm Tứ Mộ Khố',
      title: '🏦 Chuyên Đề 2: Trình Khám Nghiệm "Tứ Đại Mộ Khố" (Thìn • Tuất • Sửu • Mùi) & Dự Báo Năm Mở Kho Tiền',
      badge: `Lá số có ${presentTombsCount}/4 Mộ Khố • Kho Tiền (Tài Khố): ${myTaiTomb ? `${myTaiTomb.chi} (${myTaiTomb.nickname})` : 'Tài Tinh lưu thông'}`,
      easySummary: `Trong Bát Tự, 4 chữ **Thìn, Tuất, Sửu, Mùi** được gọi là **4 Nhà Kho (Tứ Mộ Khố)** chứa Vàng bạc, Quyền lực, Nhà đất và Nhân mạch. Cổ nhân có câu *"Mộ khố bất xung bất phát"* — nhà kho có khóa thì phải gặp **năm Chìa Khóa (năm Lục Xung)** tới mở khóa thì tài lộc mới trào dâng mạnh mẽ nhất! Lá số của bạn hiện có **${presentTombsCount} Mộ Khố** trong 4 trụ.`,
      myTaiTomb,
      tombCards
    };

    // =========================================================================
    // CHUYÊN ĐỀ 3: SƠ ĐỒ DÒNG CHẢY SINH - KHẮC & "THÔNG QUAN DỤNG THẦN"
    // =========================================================================
    const cycleOrder = [
      { elem: sa.dmElem, role: 'Nhật Chủ / Tỷ Kiếp', pct: sa.percentages[sa.dmElem] },
      { elem: sa.thucElem, role: 'Thực Thương (Trí Tuệ)', pct: sa.percentages[sa.thucElem] },
      { elem: sa.taiElem, role: 'Tài Tinh (Tiền Bạc)', pct: sa.percentages[sa.taiElem] },
      { elem: sa.quanElem, role: 'Quan Sát (Sự Nghiệp)', pct: sa.percentages[sa.quanElem] },
      { elem: sa.anElem, role: 'Ấn Tinh (Hậu Thuẫn)', pct: sa.percentages[sa.anElem] }
    ];

    const conflicts = [];
    // Kiểm tra 4 nút thắt xung đột kinh điển
    if (sa.percentages[sa.thucElem] >= 18 && sa.percentages[sa.quanElem] >= 18) {
      conflicts.push({
        name: '⚡ Nút Thắt "Thực Thương Khắc Quan Sát" (Tư duy tự do ↔ Khuôn khổ quản lý)',
        problem: `Trong mệnh cả hành **${sa.thucElem} (${sa.percentages[sa.thucElem]}%)** và hành **${sa.quanElem} (${sa.percentages[sa.quanElem]}%)** đều hiện rõ, tạo thế cá tính sáng tạo muốn bứt phá khỏi sự kiểm soát cứng nhắc.`,
        bridgeElem: sa.taiElem,
        solution: `Cần lấy hành **${sa.taiElem} (Tài Tinh)** làm cầu nối Thông Quan: **Thực Thương (${sa.thucElem}) → sinh Tài (${sa.taiElem}) → sinh Quan (${sa.quanElem})**. Nghĩa là hãy biến ý tưởng phản biện thành kết quả doanh thu thực tế!`
      });
    }
    if (sa.percentages[sa.taiElem] >= 18 && sa.percentages[sa.anElem] >= 18) {
      conflicts.push({
        name: '⚡ Nút Thắt "Tài Tinh Khắc Ấn Tinh" (Thực tế đồng tiền ↔ Lý tưởng & Sự an ổn)',
        problem: `Hành **${sa.taiElem} (${sa.percentages[sa.taiElem]}%)** và hành **${sa.anElem} (${sa.percentages[sa.anElem]}%)** giằng co giữa một bên là cơ hội kiếm tiền nhanh và một bên là sự an toàn, học thuật hoặc lời khuyên của người lớn.`,
        bridgeElem: sa.quanElem,
        solution: `Cần lấy hành **${sa.quanElem} (Quan Sát)** làm cầu nối Thông Quan: **Tài (${sa.taiElem}) → sinh Quan (${sa.quanElem}) → sinh Ấn (${sa.anElem})**. Dùng tiền đầu tư vào thương hiệu, pháp lý và địa vị sẽ hóa giải triệt để mâu thuẫn.`
      });
    }
    if (sa.percentages[sa.anElem] >= 22 && sa.percentages[sa.thucElem] <= 15) {
      conflicts.push({
        name: '⚡ Nút Thắt "Ấn Vượng Kiêu Đoạt Thực" (Suy nghĩ quá nhiều ↔ Ngại hành động)',
        problem: `Hành **${sa.anElem} (${sa.percentages[sa.anElem]}%)** khá mạnh dễ khắc chế hành **${sa.thucElem} (${sa.percentages[sa.thucElem]}%)**, khiến bạn đôi lúc chuẩn bị rất kỹ trong đầu nhưng lại trì hoãn việc tung sản phẩm ra ngoài.`,
        bridgeElem: sa.dmElem,
        solution: `Cần kích hoạt **Tỷ Kiếp (${sa.dmElem})** và **Tài Tinh (${sa.taiElem})**: bắt tay hành động ngay cùng đội nhóm và đặt mục tiêu tài chính rõ ràng để giải phóng sức ỳ.`
      });
    }
    if (sa.percentages[sa.dmElem] >= 24 && sa.percentages[sa.taiElem] >= 15) {
      conflicts.push({
        name: '⚡ Nút Thắt "Tỷ Kiếp Tranh Tài" (Đồng đội & Cạnh tranh lợi ích)',
        problem: `Hành **${sa.dmElem} (${sa.percentages[sa.dmElem]}%)** vượng trực tiếp khắc **Tài Tinh (${sa.taiElem})**, báo hiệu kiếm tiền nhanh nhưng dễ hao tán vì bạn bè, người thân hoặc đối thủ cạnh tranh.`,
        bridgeElem: sa.thucElem,
        solution: `Cần lấy hành **${sa.thucElem} (Thực Thương)** làm cầu nối Thông Quan: **Tỷ Kiếp (${sa.dmElem}) → sinh Thực Thương (${sa.thucElem}) → sinh Tài (${sa.taiElem})**. Hợp tác phải dựa trên chuyên môn và sản phẩm sáng tạo thay vì góp vốn cảm tính.`
      });
    }
    if (conflicts.length === 0) {
      conflicts.push({
        name: '✨ Dòng Chảy Ngũ Hành Tuần Hoàn Tự Nhiên (Ít Xung Đột Nội Tại)',
        problem: `Các hành trong Bát Tự của bạn chuyển tiếp khá êm ái, không bị thế lưỡng thần giao chiến kịch liệt. Điểm cần tối ưu nhất là bồi đắp thêm hành còn thiếu/yếu để vòng Tương Sinh tròn đầy.`,
        bridgeElem: dung1,
        solution: `Tập trung kích hoạt trực tiếp **1 Dụng Thần (${dung1})** và **1 Hỷ Thần (${hy1})** để nâng tầm toàn bộ lá số.`
      });
    }

    const energyFlowAndTongGuan = {
      id: 'mod-flow',
      tabLabel: '🔄 3. Dòng Chảy Sinh Khắc & Thông Quan',
      title: '🔄 Chuyên Đề 3: Sơ Đồ Dòng Chảy Sinh - Khắc & "Cầu Nối Thông Quan" Giữa 8 Chữ',
      badge: `Trục Dụng - Hỷ Thông Quan: ${hy1} ➔ sinh ➔ ${dung1}`,
      easySummary: `Hãy hình dung 5 Ngũ Hành trong lá số như **5 bánh răng nối tiếp nhau**. Nếu 2 bánh răng quay ngược chiều nhau (Tương Khắc), bạn sẽ thấy nội tâm dễ mâu thuẫn hoặc công việc hay bị tắc nghẽn ở một khâu. **Pháp Thông Quan** chính là lắp thêm **bánh răng trung gian (${dung1} / ${hy1})** để biến xung đột thành dòng chảy sinh tiền tài mượt mà!`,
      cycleOrder,
      conflicts
    };

    // =========================================================================
    // CHUYÊN ĐỀ 4: BẢNG GIẢI MÃ CHI TIẾT "LỤC THÂN BÁT TỰ"
    // =========================================================================
    const sixRelativesList = [
      {
        kin: '1. Ông Bà & Tổ Tiên',
        palace: `Trụ Năm (${pillars.year.can} ${pillars.year.chi})`,
        starName: `Thiên Ấn / Thực Thần (${pillars.year.thapThanCan.name})`,
        elem: pillars.year.chiElement,
        isHelpful: [dung1, hy1].includes(pillars.year.chiElement) || [dung1, hy1].includes(pillars.year.canElement),
        analysis: `Trụ Năm **${pillars.year.can} ${pillars.year.chi}** (${pillars.year.napAm.name}) đóng tại đất **${pillars.year.truongSinhDay}**. ${[dung1, hy1].includes(pillars.year.chiElement) || [dung1, hy1].includes(pillars.year.canElement)
          ? `Do Trụ Năm mang khí **${dung1}/${hy1}**, bạn được hưởng âm đức tổ tiên rất tốt, thiếu thời hoặc khi gặp biến cố luôn có phúc ấm gia tộc che chở.`
          : `Trụ Năm mang hành **${pillars.year.canElement}/${pillars.year.chiElement}** nhắc nhở bạn nên lập nghiệp xa quê hoặc đổi mới phương thức làm ăn khác với thế hệ ông bà thì mới phát huy hết tài năng.`}`
      },
      {
        kin: '2. Cha (Phụ Thân)',
        palace: `Can Tháng (${pillars.month.can}) & Sao Thiên Tài`,
        starName: `Thiên Tài (Hành ${sa.taiElem} - ${sa.percentages[sa.taiElem]}%)`,
        elem: sa.taiElem,
        isHelpful: [dung1, hy1].includes(sa.taiElem),
        analysis: `Trong Bát Tự, sao **Thiên Tài (hành ${sa.taiElem})** đại diện cho người Cha. ${[dung1, hy1].includes(sa.taiElem)
          ? `Vì hành **${sa.taiElem}** là **${sa.taiElem === dung1 ? 'Dụng Thần' : 'Hỷ Thần'}**, người cha hoặc hình mẫu người cha có ảnh hưởng tích cực lớn đến tư duy tài chính và bản lĩnh ra đời của bạn.`
          : `Hành **${sa.taiElem}** chiếm **${sa.percentages[sa.taiElem]}%** trong mệnh cho thấy cha bạn là người vất vả, có cá tính riêng; hai cha con thương nhau trong tâm nhưng đôi khi khác biệt góc nhìn thế hệ.`}`
      },
      {
        kin: '3. Mẹ (Mẫu Thân)',
        palace: `Chi Tháng (${pillars.month.chi}) & Sao Chính Ấn`,
        starName: `Ấn Tinh (Hành ${sa.anElem} - ${sa.percentages[sa.anElem]}%)`,
        elem: sa.anElem,
        isHelpful: [dung1, hy1].includes(sa.anElem),
        analysis: `Sao **Chính Ấn / Thiên Ấn (hành ${sa.anElem})** kết hợp với Nguyệt Lệnh **${pillars.month.chi}** đại diện cho người Mẹ. ${[dung1, hy1].includes(sa.anElem)
          ? `Hành **${sa.anElem}** là **${sa.anElem === dung1 ? 'Dụng Thần' : 'Hỷ Thần'}**, mẹ chính là quý nhân lớn nhất đời bạn — sự dịu dàng, lời khuyên và phúc đức của mẹ luôn tiếp thêm năng lượng bình an cho bạn.`
          : `Mẹ là người hết lòng lo lắng cho con cái nhưng vì hành **${sa.anElem}** không phải Dụng thần nên sự bao bọc quá kỹ đôi lúc làm bạn thấy áp lực; sống tự lập nhưng thường xuyên thăm hỏi sẽ giúp tình mẫu tử rất êm ấm.`}`
      },
      {
        kin: '4. Anh Chị Em & Đồng Đội',
        palace: `Trụ Tháng (${pillars.month.chi}) & Sao Tỷ Kiếp`,
        starName: `Tỷ Kiên / Kiếp Tài (Hành ${sa.dmElem} - ${sa.percentages[sa.dmElem]}%)`,
        elem: sa.dmElem,
        isHelpful: [dung1, hy1].includes(sa.dmElem),
        analysis: `Sao **Tỷ Kiếp (hành ${sa.dmElem})** đại diện cho anh chị em ruột và bạn bè chí cốt. ${[dung1, hy1].includes(sa.dmElem)
          ? `Vì hành **${sa.dmElem}** là **${sa.dmElem === dung1 ? 'Dụng Thần' : 'Hỷ Thần'}**, bạn cực kỳ có phúc nhờ anh em bạn bè ("Đắc Tỷ Kiếp chi trợ") — càng liên kết làm ăn chung, hỗ trợ nhau thì càng thịnh vượng.`
          : `Vì hành **${sa.dmElem}** không phải Dụng/Hỷ thần, tình cảm anh em bạn bè quý ở sự chân thành tinh thần, còn về tiền bạc và sổ sách đầu tư thì nên minh bạch, độc lập để giữ trọn hòa khí lâu dài.`}`
      },
      {
        kin: isMale ? '5. Vợ / Người Phối Ngẫu' : '5. Chồng / Người Phối Ngẫu',
        palace: `Nhật Chi Cung Phu Thê (${pillars.day.chi} - ${pillars.day.chiElement})`,
        starName: isMale ? `Tài Tinh (Hành ${sa.taiElem})` : `Quan Sát (Hành ${sa.quanElem})`,
        elem: pillars.day.chiElement,
        isHelpful: [dung1, hy1].includes(pillars.day.chiElement),
        analysis: `Cung Phu Thê đóng tại **Nhật Chi ${pillars.day.chi} (${pillars.day.chiElement})**, tàng bản khí **${pillars.day.tangCan[0].thapThan.name}**. ${[dung1, hy1].includes(pillars.day.chiElement)
          ? `Cung Phu Thê **${pillars.day.chi}** chính là **${pillars.day.chiElement === dung1 ? 'Dụng Thần' : 'Hỷ Thần'}**! Đây là cách cục **"Nhật tọa Quý Thần"** — người bạn đời là mảnh ghép hoàn hảo giúp bạn thăng hoa cả sự nghiệp lẫn tài sản sau khi kết hôn.`
          : `Nhật Chi **${pillars.day.chi}** mang hành **${pillars.day.chiElement}**, hai vợ chồng có tính cách đối lập bù trừ nhau. Chìa khóa hạnh phúc là tôn trọng không gian riêng và cùng quy về mục tiêu tài chính - con cái chung.`}`
      },
      {
        kin: '6. Con Cái (Tử Tức)',
        palace: `Trụ Giờ (${pillars.hour.can} ${pillars.hour.chi})`,
        starName: isMale ? `Quan Sát (Hành ${sa.quanElem})` : `Thực Thương (Hành ${sa.thucElem})`,
        elem: pillars.hour.chiElement,
        isHelpful: [dung1, hy1].includes(pillars.hour.chiElement) || [dung1, hy1].includes(pillars.hour.canElement),
        analysis: `Trụ Giờ **${pillars.hour.can} ${pillars.hour.chi}** (${pillars.hour.truongSinhDay}) là Cung Tử Tức. ${[dung1, hy1].includes(pillars.hour.chiElement) || [dung1, hy1].includes(pillars.hour.canElement)
          ? `Trụ Giờ đắc khí **${dung1}/${hy1}**, báo hiệu con cái thông minh, hiếu thảo, có tiền đồ rộng mở và tuổi già của bạn được cậy nhờ, sum vầy viên mãn.`
          : `Con cái có cá tính độc lập rất sớm, thích tự quyết định con đường riêng. Khi định hướng cho con, hãy khuyến khích con theo đuổi các lĩnh vực thuộc hành **${dung1}** hoặc **${hy1}** để cha mẹ - con cái tương sinh đắc lộc.`}`
      }
    ];

    const sixRelativesDeep = {
      id: 'mod-relatives',
      tabLabel: '👨‍👩‍👧‍👦 4. Giải Mã Lục Thân',
      title: '👨‍👩‍👧‍👦 Chuyên Đề 4: Bảng Giải Mã Chi Tiết "Lục Thân Bát Tự" (Ông Bà • Cha Mẹ • Anh Em • Vợ Chồng • Con Cái)',
      badge: `Phối hợp Cung Vị (4 Trụ) × Tinh Vị (Thập Thần) × Dụng/Hỷ Thần (${dung1}/${hy1})`,
      easySummary: `Trong Tứ Trụ Bát Tự, muốn biết người thân nào hợp mệnh và mang lại may mắn nhất cho mình, ta soi **Cung Vị** (Trụ Năm = Ông bà, Trụ Tháng = Cha mẹ/Anh em, Chi Ngày = Vợ chồng, Trụ Giờ = Con cái) kết hợp với **Hành Dụng Thần (${dung1}) & Hỷ Thần (${hy1})**. Cung vị nào chứa chữ Dụng/Hỷ Thần thì người thân đó chính là **Phúc Tinh** lớn nhất trong đời bạn!`,
      relatives: sixRelativesList
    };

    // =========================================================================
    // CHUYÊN ĐỀ 5: MA TRẬN CHẤM ĐIỂM "6 MÔ HÌNH KIẾM TIỀN & LẬP NGHIỆP"
    // =========================================================================
    const clampScore = (val) => Math.min(98, Math.max(48, Math.round(val)));
    const getGodPct = (name) => (tenGodsItems.find(x => x.name === name)?.pct || 0);

    const rawModels = [
      {
        id: 'corp-leader',
        icon: '🏛️',
        name: 'Mô Hình 1: Quản Trị Tổ Chức, Chính Trị & Tập Đoàn Lớn (Quan Ấn Tương Sinh)',
        formula: 'Chính Quan / Thất Sát + Chính Ấn',
        score: clampScore(52 + (sa.percentages[sa.quanElem] + sa.percentages[sa.anElem]) * 0.85 + ([sa.quanElem, sa.anElem].includes(dung1) ? 12 : 0)),
        desc: 'Phát triển theo lộ trình thăng tiến chức vụ, nắm giữ quyền điều hành, quản lý nhân sự, pháp chế hoặc làm việc trong các định chế lớn.',
        actionTip: `Rất hợp nếu kết hợp chuyên môn quản trị với ngành nghề thuộc hành **Dụng Thần (${dung1})**.`
      },
      {
        id: 'startup-biz',
        icon: '🚀',
        name: 'Mô Hình 2: Khởi Nghiệp, Tự Kinh Doanh & Thương Mại Thực Chiến (Thực Thương Sinh Tài)',
        formula: 'Thực Thần / Thương Quan + Chính/Thiên Tài',
        score: clampScore(52 + (sa.percentages[sa.thucElem] + sa.percentages[sa.taiElem]) * 0.85 + ([sa.thucElem, sa.taiElem].includes(dung1) ? 12 : 0)),
        desc: 'Dùng trí tuệ, sản phẩm dịch vụ và khả năng nắm bắt thị trường để trực tiếp tạo ra dòng tiền kinh doanh, mở công ty riêng hoặc làm chủ chuỗi dịch vụ.',
        actionTip: `Tập trung vào dòng sản phẩm mang tính chất hành **${dung1}** và **${hy1}** để tối ưu biên lợi nhuận.`
      },
      {
        id: 'deep-expert',
        icon: '🔬',
        name: 'Mô Hình 3: Chuyên Gia Độc Quyền, Cố Vấn Cấp Cao & Học Thuật (Thực Thần / Thiên Ấn)',
        formula: 'Thực Thần + Thiên Ấn + Chính Ấn',
        score: clampScore(54 + (getGodPct('Thực Thần') + getGodPct('Thiên Ấn') + getGodPct('Chính Ấn')) * 1.15 + (dung1 === sa.anElem || dung1 === sa.thucElem ? 10 : 0)),
        desc: 'Kiếm tiền bằng chất xám chuyên sâu không ai thay thế được: Bác sĩ, Kỹ sư trưởng, Luật sư, Chuyên gia AI/IT, Giảng viên, Nhà nghiên cứu hoặc Cố vấn chiến lược.',
        actionTip: `Xây dựng uy tín cá nhân và bằng sáng chế/chứng chỉ quốc tế làm hào lũy bảo vệ thu nhập.`
      },
      {
        id: 'investor-asset',
        icon: '📈',
        name: 'Mô Hình 4: Đầu Tư Tài Chính, Bất Động Sản & Tích Lũy Tài Sản (Thiên Tài / Tài Khố)',
        formula: 'Thiên Tài + Chính Tài + Mộ Khố',
        score: clampScore(50 + sa.percentages[sa.taiElem] * 1.2 + presentTombsCount * 6 + (dung1 === sa.taiElem ? 14 : 0) + (sa.selfPartyPct >= 45 ? 8 : 0)),
        desc: 'Sử dụng vốn, đòn bẩy tài chính, chu kỳ vĩ mô và bất động sản để tiền đẻ ra tiền. Mạnh nhất khi Nhật Chủ đủ sức gánh Tài (Thân - Tài lưỡng đình).',
        actionTip: `Luôn chốt lời đưa vào tài sản hữu hình (đất đai, vàng, cổ phiếu giá trị) vào các năm đắc **${dung1}**.`
      },
      {
        id: 'creative-media',
        icon: '🎨',
        name: 'Mô Hình 5: Sáng Tạo, Nghệ Thuật, Truyền Thông & Thương Hiệu Cá Nhân (Thương Quan Tú Khí)',
        formula: 'Thương Quan + Thực Thần + Đào Hoa / Hoa Cái',
        score: clampScore(50 + (getGodPct('Thương Quan') * 1.6 + getGodPct('Thực Thần') * 1.1) + (dung1 === sa.thucElem ? 14 : 0)),
        desc: 'Tỏa sáng trước công chúng, làm Marketing, Thiết kế, Kiến trúc, Nghệ thuật, KOL/KOC, diễn giả hoặc dẫn đầu xu hướng thẩm mỹ mới.',
        actionTip: `Dùng sự khác biệt độc bản để thu hút khách hàng cao cấp thay vì cạnh tranh giá rẻ.`
      },
      {
        id: 'network-alliance',
        icon: '🤝',
        name: 'Mô Hình 6: Liên Minh Cổ Phần, Nhượng Quyền & Xây Dựng Cộng Đồng (Đắc Tỷ Kiếp Lộc Ấn)',
        formula: 'Tỷ Kiên + Kiếp Tài + Thực Thương',
        score: clampScore(50 + sa.percentages[sa.dmElem] * 1.15 + (dung1 === sa.dmElem ? 15 : 0) + (hy1 === sa.dmElem ? 10 : 0)),
        desc: 'Kiếm tiền nhờ sức mạnh tập thể: mở rộng mạng lưới đại lý, cổ phần hóa, dẫn dắt đội nhóm kinh doanh lớn hoặc kết nối các nguồn lực xã hội.',
        actionTip: `Luôn có điều lệ cổ đông và cơ chế phân chia lợi nhuận rõ ràng ngay từ đầu.`
      }
    ].sort((a, b) => b.score - a.score);

    const bestCareerModel = rawModels[0];

    const sixWealthCareerModels = {
      id: 'mod-wealthmodels',
      tabLabel: '💼 5. 6 Mô Hình Kiếm Tiền',
      title: '💼 Chuyên Đề 5: Ma Trận Chấm Điểm "6 Mô Hình Kiếm Tiền & Lập Nghiệp" Theo Bát Tự',
      badge: `Mô hình hợp mệnh số 1: ${bestCareerModel.name.split(' (')[0]} (${bestCareerModel.score}/100 điểm)`,
      easySummary: `Mỗi người có một **"Gen kiếm tiền"** khác nhau trong Bát Tự: có người sinh ra để làm Sếp trong tập đoàn lớn, có người phải tự ra làm chủ mới giàu, lại có người giàu lên nhờ đầu tư đất đai hoặc làm chuyên gia độc lập. Dựa trên cấu trúc Thập Thần và **Dụng Thần (${dung1})**, mô hình sinh lời cao nhất của bạn là **${bestCareerModel.name}** (**${bestCareerModel.score}/100 điểm**).`,
      bestCareerModel,
      models: rawModels
    };

    // =========================================================================
    // CHUYÊN ĐỀ 6: CHẨN ĐOÁN "ĐÔNG Y MỆNH LÝ" — CÂN BẰNG HÀN • NHIỆT • TÁO • THẤP
    // =========================================================================
    const hotBranches = ['Tỵ', 'Ngọ', 'Mùi', 'Tuất'];
    const coldBranches = ['Hợi', 'Tý', 'Sửu', 'Thìn'];
    const dryBranches = ['Mùi', 'Tuất', 'Tỵ', 'Ngọ', 'Dần'];
    const dampBranches = ['Thìn', 'Sửu', 'Hợi', 'Tý'];

    let tempScore = 50; // 0 = Cực Hàn, 50 = Bình Hòa, 100 = Cực Nhiệt
    let moistureScore = 50; // 0 = Cực Thấp (Ẩm), 50 = Bình Hòa, 100 = Cực Táo (Khô)

    // Nguyệt lệnh quyết định 45% khí hậu
    if (hotBranches.includes(pillars.month.chi)) tempScore += 22;
    if (coldBranches.includes(pillars.month.chi)) tempScore -= 22;
    if (dryBranches.includes(pillars.month.chi)) moistureScore += 20;
    if (dampBranches.includes(pillars.month.chi)) moistureScore -= 20;

    // Tỷ lệ Hỏa vs Thủy
    tempScore += (sa.percentages['Hỏa'] - sa.percentages['Thủy']) * 0.65;
    moistureScore += (sa.percentages['Hỏa'] + sa.percentages['Mộc'] * 0.3 - sa.percentages['Thủy'] * 1.1) * 0.55;

    tempScore = Math.min(95, Math.max(8, Math.round(tempScore)));
    moistureScore = Math.min(95, Math.max(8, Math.round(moistureScore)));

    const tempState = tempScore >= 64
      ? 'Thiên Nhiệt (Cơ địa Dương Nhiệt - Cần Thanh Lương Giáng Hỏa)'
      : (tempScore <= 36 ? 'Thiên Hàn (Cơ địa Âm Hàn - Cần Ôn Dương Sưởi Ấm)' : 'Hàn Nhiệt Quân Bình (Khí huyết điều hòa ổn định)');

    const moistureState = moistureScore >= 64
      ? 'Thiên Táo (Khí khô ráo - Cần Nhuận Táo Sinh Tân Dịch)'
      : (moistureScore <= 36 ? 'Thiên Thấp (Độ ẩm cao - Cần Kiện Tỳ Hóa Thấp)' : 'Táo Thấp Quân Bình (Tân dịch cân đối)');

    const fiveOrgansTable = [
      {
        element: 'Mộc',
        organ: 'Can (Gan) & Đởm (Mật)',
        bodyParts: 'Mắt, Gân cơ, Hệ thần kinh tự chủ',
        pct: sa.percentages['Mộc'],
        status: sa.percentages['Mộc'] >= 30 ? '⚠️ Quá Vượng (Can hỏa vượng)' : (sa.percentages['Mộc'] <= 10 ? '📉 Hơi Yếu (Can huyết hư)' : '✅ Cân Bằng'),
        advice: sa.percentages['Mộc'] >= 30
          ? 'Tránh thức khuya sau 23h và kiềm chế nóng giận; dùng trà hoa cúc, kỷ tử, rau xanh đậm để thanh can.'
          : (sa.percentages['Mộc'] <= 10 ? 'Bổ sung thực phẩm dưỡng gan huyết (vừng đen, táo đỏ, hạt óc chó), tập kéo giãn gân cơ và nghỉ mắt.' : 'Duy trì giấc ngủ sâu từ 23h–3h sáng để Gan mật tự thải độc tốt nhất.')
      },
      {
        element: 'Hỏa',
        organ: 'Tâm (Tim) & Tiểu Trường (Ruột non)',
        bodyParts: 'Huyết mạch, Huyết áp, Giấc ngủ, Tinh thần',
        pct: sa.percentages['Hỏa'],
        status: sa.percentages['Hỏa'] >= 30 ? '⚠️ Quá Vượng (Tâm hỏa nhiệt)' : (sa.percentages['Hỏa'] <= 10 ? '📉 Hơi Yếu (Tâm dương/khí hư)' : '✅ Cân Bằng'),
        advice: sa.percentages['Hỏa'] >= 30
          ? 'Dễ bốc hỏa, tim đập nhanh hoặc khó ngủ khi suy nghĩ nhiều; nên thiền định, uống tâm sen, đậu xanh thanh nhiệt.'
          : (sa.percentages['Hỏa'] <= 10 ? 'Tăng cường vận động thể dục nhịp điệu nhẹ dưới ánh nắng sớm, giữ ấm tay chân và bổ sung thực phẩm sắc đỏ ấm.' : 'Hệ tuần hoàn ổn định; duy trì vận động đều đặn và tâm thế vui vẻ.')
      },
      {
        element: 'Thổ',
        organ: 'Tỳ (Lách/Hệ tiêu hóa) & Vị (Dạ dày)',
        bodyParts: 'Cơ bắp, Dạ dày, Khả năng hấp thu dinh dưỡng',
        pct: sa.percentages['Thổ'],
        status: sa.percentages['Thổ'] >= 30 ? '⚠️ Quá Vượng (Tỳ vị tích trệ)' : (sa.percentages['Thổ'] <= 10 ? '📉 Hơi Yếu (Tỳ khí hư)' : '✅ Cân Bằng'),
        advice: sa.percentages['Thổ'] >= 30
          ? 'Hạn chế đồ ngọt tinh luyện, tinh bột nặng bụng và ăn khuya; nên đi bộ sau bữa ăn để kiện tỳ tiêu thực.'
          : (sa.percentages['Thổ'] <= 10 ? 'Ăn đúng giờ, ưu tiên đồ nấu chín ấm (cháo hạt sen, hoài sơn, bí đỏ, gừng ấm), tránh đồ uống đá lạnh.' : 'Hệ tiêu hóa khá tốt; giữ thói quen ăn uống điều độ đúng giờ.')
      },
      {
        element: 'Kim',
        organ: 'Phế (Phổi) & Đại Trường (Đại tràng)',
        bodyParts: 'Hệ hô hấp, Xoang mũi, Làn da, Sức đề kháng',
        pct: sa.percentages['Kim'],
        status: sa.percentages['Kim'] >= 30 ? '⚠️ Quá Vượng (Phế kim táo)' : (sa.percentages['Kim'] <= 10 ? '📉 Hơi Yếu (Phế khí hư)' : '✅ Cân Bằng'),
        advice: sa.percentages['Kim'] >= 30
          ? 'Giữ ẩm đường hô hấp và làn da, uống đủ nước ấm, dùng lê hấp đường phèn hoặc mật ong ấm.'
          : (sa.percentages['Kim'] <= 10 ? 'Tập thở sâu khí công mỗi sáng, giữ ấm cổ ngực khi đổi mùa, bổ sung củ cải trắng, yến mạch, hạt hạnh nhân.' : 'Hệ hô hấp tốt; thường xuyên hít thở không khí trong lành nơi nhiều cây xanh.')
      },
      {
        element: 'Thủy',
        organ: 'Thận & Bàng Quang',
        bodyParts: 'Xương khớp, Thắt lưng, Nội tiết, Thính giác',
        pct: sa.percentages['Thủy'],
        status: sa.percentages['Thủy'] >= 30 ? '⚠️ Quá Vượng (Thủy hàn thịnh)' : (sa.percentages['Thủy'] <= 10 ? '📉 Hơi Yếu (Thận khí/tinh suy)' : '✅ Cân Bằng'),
        advice: sa.percentages['Thủy'] >= 30
          ? 'Tránh nhiễm lạnh vùng thắt lưng và lòng bàn chân; hạn chế thức uống lạnh về đêm.'
          : (sa.percentages['Thủy'] <= 10 ? 'Bồi bổ thận tinh bằng đỗ đen, mè đen, kỷ tử, ngâm chân nước gừng ấm trước khi ngủ và bảo vệ cột sống lưng.' : 'Chức năng thận và xương khớp cân đối; duy trì uống đủ nước lọc ấm trong ngày.')
      }
    ];

    const dongYHealthBalance = {
      id: 'mod-dongy',
      tabLabel: '🩺 6. Đông Y Hàn Nhiệt Táo Thấp',
      title: '🩺 Chuyên Đề 6: Chẩn Đoán "Đông Y Mệnh Lý" — Cân Bằng Hàn • Nhiệt • Táo • Thấp & Ngũ Tạng',
      badge: `${tempState.split(' (')[0]} (${tempScore}/100) • ${moistureState.split(' (')[0]} (${moistureScore}/100)`,
      easySummary: `Y học cổ truyền phương Đông và Bát Tự dùng chung một gốc **Âm Dương Ngũ Hành** (*Y Dịch Đồng Nguyên*). Nhìn vào tháng sinh và tỷ lệ 5 hành trong lá số, cơ địa bẩm sinh của bạn thuộc nhóm **${tempState}** và **${moistureState}**. Việc ăn uống và dưỡng sinh nạp thêm hành **Dụng Thần (${dung1})**, **Hỷ Thần (${hy1})** và **Điều Hầu (${(schools.dieuHau.primaryStems || []).join(', ')})** chính là phương thuốc tự nhiên tốt nhất cho cơ thể bạn!`,
      tempScore,
      moistureScore,
      tempState,
      moistureState,
      dieuHauAdvice: schools.dieuHau.climate || '',
      fiveOrgansTable
    };

    // =========================================================================
    // CHUYÊN ĐỀ 7: DÒNG THỜI GIAN "CÁC NĂM BƯỚC NGOẶT LỚN TRONG ĐỜI"
    // =========================================================================
    const lucXungMap = {
      'Tý': 'Ngọ', 'Ngọ': 'Tý', 'Sửu': 'Mùi', 'Mùi': 'Sửu',
      'Dần': 'Thân', 'Thân': 'Dần', 'Mão': 'Dậu', 'Dậu': 'Mão',
      'Thìn': 'Tuất', 'Tuất': 'Thìn', 'Tỵ': 'Hợi', 'Hợi': 'Tỵ'
    };
    const lucHopMap = {
      'Tý': 'Sửu', 'Sửu': 'Tý', 'Dần': 'Hợi', 'Hợi': 'Dần',
      'Mão': 'Tuất', 'Tuất': 'Mão', 'Thìn': 'Dậu', 'Dậu': 'Thìn',
      'Tỵ': 'Thân', 'Thân': 'Tỵ', 'Ngọ': 'Mùi', 'Mùi': 'Ngọ'
    };
    const canClashPairs = {
      'Giáp': 'Canh', 'Canh': 'Giáp', 'Ất': 'Tân', 'Tân': 'Ất',
      'Bính': 'Nhâm', 'Nhâm': 'Bính', 'Đinh': 'Quý', 'Quý': 'Đinh'
    };

    const milestones = [];
    const currentYear = 2026;

    luckPillars.daiVanList.slice(0, 8).forEach(dv => {
      (dv.luuNien || []).forEach(ln => {
        if (ln.age < 16 || ln.age > 82) return;
        const lnCanEl = ln.canElem || ln.canElement;
        const lnChiEl = ln.chiElem || ln.chiElement;
        const reasons = [];
        let priority = 0;
        let category = 'normal';

        // 1. Năm Song Toàn Dụng Thần (Cả Can và Chi Lưu Niên đều là Dụng Thần hoặc Hỷ Thần)
        if (lnCanEl === dung1 && lnChiEl === dung1) {
          reasons.push(`🌟 **Song Toàn Dụng Thần (${dung1}):** Cả Thiên Can ${ln.can} lẫn Địa Chi ${ln.chi} đều mang hành Dụng Thần — cơ hội thăng tiến, tài lộc và quý nhân hội tụ rực rỡ nhất.`);
          priority += 95;
          category = 'golden';
        } else if ((lnCanEl === dung1 && lnChiEl === hy1) || (lnCanEl === hy1 && lnChiEl === dung1)) {
          reasons.push(`✨ **Dụng - Hỷ Tương Sinh (${lnCanEl} - ${lnChiEl}):** Năm đại cát hanh thông, mưu sự thuận thành, công danh và tài chính đều mở rộng.`);
          priority += 85;
          category = 'golden';
        }

        // 2. Năm Xung Mở Kho Tiền (Tài Khố Xung Khai)
        if (myTaiTomb && myTaiTomb.isPresent && ln.chi === myTaiTomb.clashKey) {
          reasons.push(`💰 **Chìa Khóa Mở Kho Tiền (${ln.chi} xung khai Tài Khố ${myTaiTomb.chi}):** Năm kích hoạt mạnh mẽ dòng tiền lớn, mua bán bất động sản hoặc thu hoạch lợi nhuận tích lũy.`);
          priority += 88;
          if (category === 'normal') category = 'wealth';
        }

        // 3. Năm Lục Hợp Cung Phu Thê (Nhân duyên / Gia đạo hỷ sự)
        if (ln.chi === lucHopMap[pillars.day.chi] && (ln.age >= 20 && ln.age <= 45) && [dung1, hy1].includes(lnCanEl)) {
          reasons.push(`💍 **Lục Hợp Cung Hôn Nhân (${ln.chi} hợp Nhật Chi ${pillars.day.chi}):** Dấu mốc nhân duyên đơm hoa kết trái, hỷ sự gia đạo hoặc ký kết hợp tác chiến lược.`);
          priority += 78;
          if (category === 'normal') category = 'love';
        }

        // 4. Năm Thiên Khắc Địa Xung với Trụ Ngày hoặc Trụ Tháng (Bước ngoặt chuyển mình)
        if (canClashPairs[ln.can] === pillars.day.can && lucXungMap[ln.chi] === pillars.day.chi) {
          reasons.push(`⚡ **Thiên Khắc Địa Xung Trụ Ngày (${ln.can} ${ln.chi} xung ${pillars.day.can} ${pillars.day.chi}):** Năm bản lề thay đổi lớn về nơi ở, môi trường sống hoặc bước ngoặt nhận thức bản thân.`);
          priority += 82;
          category = 'turning';
        } else if (canClashPairs[ln.can] === pillars.month.can && lucXungMap[ln.chi] === pillars.month.chi) {
          reasons.push(`🔄 **Thiên Khắc Địa Xung Trụ Tháng (${ln.can} ${ln.chi} xung ${pillars.month.can} ${pillars.month.chi}):** Bước ngoặt chuyển đổi sự nghiệp, thay đổi công việc hoặc tái cấu trúc định hướng làm ăn.`);
          priority += 80;
          category = 'turning';
        }

        // 5. Năm Phục Ngâm Trụ Ngày (Năm trùng Can Chi với Trụ Ngày)
        if (ln.can === pillars.day.can && ln.chi === pillars.day.chi) {
          reasons.push(`🔔 **Phục Ngâm Nhật Trụ (${ln.can} ${ln.chi}):** Năm tự chiêm nghiệm sâu sắc, làm mới chính mình và mở ra chu kỳ 60 năm mới.`);
          priority += 75;
          if (category === 'normal') category = 'turning';
        }

        if (priority >= 75) {
          milestones.push({
            year: ln.year,
            age: ln.age,
            canChi: `${ln.can} ${ln.chi}`,
            canElement: lnCanEl,
            chiElement: lnChiEl,
            thapThan: ln.thapThanCan || ln.thapThan || 'Chủ Tinh',
            daiVanLabel: `Đại vận ${dv.can} ${dv.chi} (${dv.ageFrom}–${dv.ageTo}t)`,
            isPast: ln.year < currentYear,
            isCurrent: ln.year === currentYear,
            priority,
            category,
            reasons
          });
        }
      });
    });

    // Đảm bảo luôn có năm hiện tại 2026 hoặc các mốc tiêu biểu trải đều
    milestones.sort((a, b) => a.year - b.year);
    const pastMilestones = milestones.filter(m => m.isPast).slice(-6);
    const futureMilestones = milestones.filter(m => !m.isPast).slice(0, 8);

    const lifeMilestonesTimeline = {
      id: 'mod-timeline',
      tabLabel: '⏳ 7. Các Năm Bước Ngoặt Đời Người',
      title: '⏳ Chuyên Đề 7: Dòng Thời Gian "Các Năm Bước Ngoặt Lớn Trong Đời" (Nghiệm Lý Quá Khứ & Dự Báo Tương Lai)',
      badge: `${pastMilestones.length} Mốc Nghiệm Lý Quá Khứ • ${futureMilestones.length} Mốc Đỉnh Cao & Bước Ngoặt Sắp Tới`,
      easySummary: `Không phải năm nào trong đời cũng giống nhau: có những năm trôi qua êm đềm, nhưng có những **Năm Bản Lề (Milestone Years)** chỉ xuất hiện vài lần mỗi thập kỷ — khi **Dụng Thần (${dung1})** hội tụ rực rỡ, khi **Chìa khóa mở Kho Tiền**, hoặc khi **Thiên Khắc Địa Xung** thúc đẩy bạn lột xác sang trang mới. Dưới đây là các năm bước ngoặt quan trọng nhất được quét tự động từ lá số của bạn!`,
      pastMilestones,
      futureMilestones
    };

    return [
      tenGodsMatrix,
      fourTombsExplorer,
      energyFlowAndTongGuan,
      sixRelativesDeep,
      sixWealthCareerModels,
      dongYHealthBalance,
      lifeMilestonesTimeline
    ];
  }

  /**
   * 7. HỆ THỐNG 8 CHUYÊN ĐỀ GIẢI MÃ TỬ VI ĐẨU SỐ ĐỈNH CAO & DỄ HIỂU
   * (1: Máy Quét Đại Cách Cục & Phá Cách | 2: Bản Đồ Đường Bay Tứ Hóa 12 Cung | 3: Giải Mã Trục Mệnh – Thân |
   *  4: 9 Đại Hạn 10 Năm & Lưu Niên Thuần Tử Vi | 5: Khám Nghiệm Kho Tiền & 5 Mô Hình Làm Giàu |
   *  6: Ma Trận Nhân Duyên Nghiệp Quả Lục Thân | 7: Radar Sao Cứu Mạng & Tật Ách | 8: Phong Thủy Điền Trạch & Mua Đất Cất Nhà)
   */
  function generateTuViAdvanced8Modules(tuvi, bazi, selectedYear = 2026) {
    const { palaces, menhChiIdx, thanChiIdx, cucInfo, napAmYear, phiTinhMatrix, schools, input } = tuvi;
    const findPalace = (key) => palaces.find(p => p.key === key) || palaces[0];

    const menhP = palaces[menhChiIdx];
    const thanP = palaces[thanChiIdx];
    const taiP = findPalace('tai');
    const quanP = findPalace('quan');
    const diP = findPalace('di');
    const phucP = findPalace('phuc');
    const phoiP = findPalace('the');
    const dienP = findPalace('dien');
    const tatP = findPalace('tat');
    const phuMauP = findPalace('phu');
    const huynhP = findPalace('huynh');
    const tuTucP = findPalace('tu');
    const noBocP = findPalace('no');

    const getStarNames = (p) => [
      ...p.chinhTinh.map(s => s.name),
      ...p.phuTinhTot.map(s => s.name),
      ...p.phuTinhXau.map(s => s.name)
    ];

    const tamPhuongPalaces = [menhP, taiP, quanP, diP];
    const tamPhuongStars = new Set(tamPhuongPalaces.flatMap(p => getStarNames(p)));
    const tamPhuongChinh = new Set(tamPhuongPalaces.flatMap(p => p.chinhTinh.map(s => s.name)));

    const findStarPalace = (starName) => palaces.find(p =>
      p.chinhTinh.some(s => s.name === starName) ||
      p.phuTinhTot.some(s => s.name === starName) ||
      p.phuTinhXau.some(s => s.name === starName)
    );

    // =========================================================================
    // CHUYÊN ĐỀ 1: BỘ MÁY NHẬN DIỆN "ĐẠI CÁCH CỤC & PHÁ CÁCH TỬ VI"
    // =========================================================================
    const auspiciousPatterns = [];
    const cautionPatterns = [];

    // 1. Nhóm Chính Tinh Tam Hợp Mệnh - Tài - Quan
    if (['Tử Vi', 'Thiên Phủ', 'Vũ Khúc', 'Thiên Tướng'].some(s => tamPhuongChinh.has(s)) &&
        !['Thất Sát', 'Phá Quân', 'Tham Lang'].some(s => menhP.chinhTinh.some(m => m.name === s))) {
      auspiciousPatterns.push({
        name: 'Tử Phủ Vũ Tướng Cách (Đế Vương Chi Tướng)',
        rank: '👑 Thượng Cách Lãnh Đạo & Quản Trị',
        classicQuote: 'Phú cổ: "Tử Phủ đồng cung, chung thân phúc hậu / Tử Phủ Vũ Tướng hội, vị chí tam công."',
        easyMeaning: 'Bạn mang bộ sao của người quản lý, điều hành và nắm giữ tài chính lớn. Phong thái đĩnh đạc, trọng chữ tín, càng làm trong tổ chức quy mô hoặc tự xây dựng hệ thống bài bản càng phát đạt.',
        actionTip: 'Phát huy uy tín cá nhân, kết hợp thêm bộ Tả Hữu / Khôi Việt / Khoa Quyền Lộc để nắm quyền điều hành.'
      });
    }
    if (['Thất Sát', 'Phá Quân', 'Tham Lang'].some(s => tamPhuongChinh.has(s))) {
      auspiciousPatterns.push({
        name: 'Sát Phá Liêm Tham Cách (Trúc La Tam Hạn Khai Sáng)',
        rank: '⚔️ Cách Cục Tiên Phong & Đột Phá Thương Trường',
        classicQuote: 'Phú cổ: "Thất Sát Phá Quân chuyên quyền vạn dặm / Tham Vũ đồng hành, vãn cảnh biên cương phú quý."',
        easyMeaning: 'Bạn là mẫu người của hành động thực chiến, dám nghĩ dám làm, không chịu ngồi yên trong khuôn khổ cũ. Cuộc đời thường trải qua những cú lội ngược dòng ngoạn mục để tự lập đế chế riêng.',
        actionTip: 'Rèn tính kiên nhẫn và quản trị rủi ro; càng bước ra môi trường cạnh tranh lớn càng tỏa sáng.'
      });
    }
    if (['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'].some(s => tamPhuongChinh.has(s))) {
      auspiciousPatterns.push({
        name: 'Cơ Nguyệt Đồng Lương Cách (Tác Lại Nhân - Quân Sư Đại Tài)',
        rank: '📜 Thượng Cách Tham Mưu, Chuyên Gia & Quy Hoạch',
        classicQuote: 'Phú cổ: "Cơ Nguyệt Đồng Lương tác lại nhân, giàu sang thanh nhàn, học vấn uyên thâm."',
        easyMeaning: 'Bạn sở hữu trí tuệ mẫn tiệp, giỏi lập kế hoạch, phân tích dữ liệu, giáo dục, y dược, công nghệ hoặc cố vấn chiến lược. Không cần tranh đấu gay gắt vẫn có địa vị vững vàng và hậu vận thanh nhàn.',
        actionTip: 'Đầu tư sâu vào chuyên môn độc quyền và tích lũy bất động sản (Thái Âm / Thiên Đồng) từ sớm.'
      });
    }
    if (['Cự Môn', 'Thái Dương'].some(s => tamPhuongChinh.has(s))) {
      auspiciousPatterns.push({
        name: 'Cự Nhật Đồng Lâm / Đối Chiếu Cách',
        rank: '🌟 Thượng Cách Ngoại Giao, Truyền Thông & Học Thuật',
        classicQuote: 'Phú cổ: "Cự Nhật đồng cung, quan phong tam đại / Thái Dương chiếu Cự Môn, lấy lời nói mà thành danh."',
        easyMeaning: 'Ánh sáng Thái Dương xua tan bóng tối Cự Môn, giúp bạn có tài hùng biện sắc sảo, tư duy phản biện xuất sắc, cực hợp làm việc với yếu tố nước ngoài, luật pháp, thương mại, giảng dạy hoặc truyền thông.',
        actionTip: 'Xây dựng thương hiệu cá nhân và mở rộng mạng lưới đối tác quốc tế.'
      });
    }

    // 2. Các Đại Cách Cục Quý Hiếm
    if (tamPhuongStars.has('Hóa Lộc') && tamPhuongStars.has('Hóa Quyền') && tamPhuongStars.has('Hóa Khoa')) {
      auspiciousPatterns.push({
        name: 'Tam Kỳ Gia Hội (Khoa • Quyền • Lộc Hội Chiếu)',
        rank: '💎 Đệ Nhất Phú Quý Cách',
        classicQuote: 'Phú cổ: "Khoa Quyền Lộc hợp, phú quý song toàn, gặp dữ hóa lành."',
        easyMeaning: 'Ba ngôi sao đẹp nhất của Tứ Hóa cùng hội tụ về Mệnh - Tài - Quan - Di của bạn: có **Hóa Lộc** (tiền tài dồi dào), **Hóa Quyền** (nắm thực quyền), và **Hóa Khoa** (danh tiếng và quý nhân cứu giải).',
        actionTip: 'Khi gặp Đại Hạn đắc thời, hãy mạnh dạn mở rộng quy mô sự nghiệp lớn.'
      });
    }
    if (tamPhuongStars.has('Lộc Tồn') && tamPhuongStars.has('Hóa Lộc')) {
      auspiciousPatterns.push({
        name: 'Song Lộc Triều Viên / Minh Lộc Ám Lộc',
        rank: '💰 Đại Phú Cách (Hai Nguồn Tài Lộc Cùng Chiếu)',
        classicQuote: 'Phú cổ: "Song Lộc trùng phùng, chung thân phú quý / Hợp Lộc củng Lộc, tiền tài vô số."',
        easyMeaning: 'Lá số hội cả Lộc Tồn (Lộc trời cho bền vững) lẫn Hóa Lộc (Lộc do tài năng nhạy bén tạo ra), báo hiệu nguồn thu nhập đa kênh và khả năng tích lũy tài sản lớn.',
        actionTip: 'Luôn chia dòng tiền vào 2 giỏ: kinh doanh luân chuyển (Hóa Lộc) và tích sản dài hạn (Lộc Tồn).'
      });
    }
    if ((tamPhuongStars.has('Lộc Tồn') || tamPhuongStars.has('Hóa Lộc')) && tamPhuongStars.has('Thiên Mã')) {
      auspiciousPatterns.push({
        name: 'Lộc Mã Giao Trì (Lộc Và Ngựa Quý Cùng Chạy)',
        rank: '🐎 Đại Phú Thương Mại & Dịch Chuyển',
        classicQuote: 'Phú cổ: "Lộc Mã giao trì, phát tài viễn quận (càng đi xa càng giàu lớn)."',
        easyMeaning: 'Tiền bạc của bạn gắn liền với sự vận động, đi lại, xuất nhập khẩu, thương mại điện tử hoặc mở rộng thị trường liên tỉnh / quốc tế.',
        actionTip: 'Đừng ngại thay đổi môi trường hoặc đi công tác xa — mỗi chuyến đi đều mở ra mạch tiền mới.'
      });
    }
    if (tamPhuongStars.has('Tả Phù') && tamPhuongStars.has('Hữu Bật')) {
      auspiciousPatterns.push({
        name: 'Tả Hữu Giai Cung (Quân Thần Khánh Hội)',
        rank: '🤝 Thượng Cách Phò Tá & Đội Ngũ Hùng Mạnh',
        classicQuote: 'Phú cổ: "Tả Hữu đồng cung, phi tinh hưng vượng, một hô trăm ứng."',
        easyMeaning: 'Bạn có số làm tướng có quân: đi tới đâu cũng dễ thu phục cộng sự giỏi, cấp dưới đắc lực và bạn bè trung thành hỗ trợ.',
        actionTip: 'Phát triển mô hình làm việc nhóm, ủy quyền thông minh thay vì ôm đồm một mình.'
      });
    }
    if (tamPhuongStars.has('Văn Xương') && tamPhuongStars.has('Văn Khúc')) {
      auspiciousPatterns.push({
        name: 'Văn Tinh Ám Củng (Xương Khúc Tương Phùng)',
        rank: '🎓 Thượng Cách Khoa Bảng & Tài Hoa Nghệ Thuật',
        classicQuote: 'Phú cổ: "Xương Khúc lâm Mệnh, học vấn hơn người, văn chương quán thế."',
        easyMeaning: 'Bạn có tư chất thông tuệ, khả năng tiếp thu nhanh, gu thẩm mỹ tinh tế và sức hút tự nhiên trong giao tiếp, viết lách, học thuật.',
        actionTip: 'Tận dụng bằng cấp, chữ tín và khả năng truyền đạt để nâng tầm giá trị bản thân.'
      });
    }
    if (tamPhuongStars.has('Thiên Khôi') && tamPhuongStars.has('Thiên Việt')) {
      auspiciousPatterns.push({
        name: 'Tọa Quý Hướng Quý (Khôi Việt Giáp/Hội Mệnh)',
        rank: '🌟 Thượng Cách Quý Nhân Đề Bạt',
        classicQuote: 'Phú cổ: "Khôi Việt đồng cung hoặc hội chiếu, tất đắc quý nhân phù trợ, bước thẳng mây xanh."',
        easyMeaning: 'Trong những bước ngoặt khó khăn hoặc lúc thi cử, thăng chức, bạn luôn gặp được người lớn tuổi, cấp trên hoặc ân nhân xuất hiện đúng lúc mở đường.',
        actionTip: 'Luôn giữ lễ nghĩa, trọng ân nghĩa với bậc tiền bối để duyên Quý Nhân ngày càng dày.'
      });
    }

    // 3. Quét Các Thế Cần Hóa Giải (Phá Cách / Thử Thách)
    if (menhP.chinhTinh.length === 0) {
      const hasKhong = menhP.tuanTriet.length > 0 || menhP.phuTinhXau.some(s => ['Địa Không', 'Thiên Không'].includes(s.name));
      cautionPatterns.push({
        name: 'Mệnh Vô Chính Diệu (Cung Mệnh Không Có Chính Tinh Tọa Thủ)',
        severity: hasKhong ? '✨ Đã Đắc Không Hóa Cát' : '⚖️ Cần Mượn Sao Xung Chiếu',
        easyMeaning: `Cung Mệnh tại **${menhP.chi}** không có 14 chính tinh đóng trực tiếp mà mượn ánh sáng của sao **${diP.chinhTinh.map(s => s.name).join(', ') || 'Chính tinh'}** từ cung Thiên Di chiếu về. Người Mệnh Vô Chính Diệu cực kỳ khôn ngoan, linh hoạt như nước, nhưng lúc trẻ đôi khi dễ phân vân giữa nhiều ngả đường.`,
        remedy: hasKhong
          ? 'Mệnh bạn đã đắc Tuần/Triệt/Không ("Đắc Tam Không phú quý khả kỳ"), chỉ cần giữ tâm kiên định với 1 mục tiêu dài hạn là thành tựu rất lớn.'
          : 'Nên lập nghiệp ở môi trường năng động bên ngoài xã hội (cung Thiên Di mạnh) và chọn người dẫn đường/đối tác có lập trường vững chắc.'
      });
    }

    if ((tamPhuongStars.has('Lộc Tồn') || tamPhuongStars.has('Hóa Lộc')) &&
        (tamPhuongStars.has('Địa Không') || tamPhuongStars.has('Địa Kiếp') || tamPhuongStars.has('Đại Hao'))) {
      cautionPatterns.push({
        name: 'Lộc Phùng Xung Phá (Sao Lộc Hội Cùng Không Kiếp / Đại Hao)',
        severity: '⚠️ Cảnh Báo Giữ Tiền',
        easyMeaning: 'Bạn kiếm tiền rất nhạy và thường có những khoản thu lớn bất ngờ, nhưng vì sao Lộc đi cùng Không Kiếp hoặc Song Hao nên tiền mặt để trong tài khoản rất dễ phát sinh việc phải chi tiêu lớn hoặc đầu tư mạo hiểm.',
        remedy: 'Áp dụng chiến thuật **"Hóa Hao vi Tích"**: Hễ có khoản thu lớn phải lập tức chuyển thành Bất động sản, Vàng hoặc tài sản khóa thanh khoản để khóa chặt kho tiền.'
      });
    }

    if (tamPhuongStars.has('Hóa Kỵ')) {
      const kyPalace = tamPhuongPalaces.find(p => getStarNames(p).includes('Hóa Kỵ')) || menhP;
      cautionPatterns.push({
        name: `Hóa Kỵ Hội Nhập Tam Phương (Đóng tại cung ${kyPalace.name})`,
        severity: '🔍 Điểm Rèn Luyện Nội Tâm',
        easyMeaning: `Sao **Hóa Kỵ** xuất hiện tại cung **${kyPalace.name} (${kyPalace.chi})** cho thấy bạn là người làm việc gì cũng rất sâu sắc, cầu toàn, dễ tự suy nghĩ nhiều hoặc gặp thị phi đố kỵ nhỏ khi mới bắt đầu.`,
        remedy: 'Biến năng lượng "chấp niệm" của Hóa Kỵ thành **"Chuyên môn sâu / Nghiên cứu tỉ mỉ"**. Khi bạn dùng Hóa Kỵ để soi xét kỹ hợp đồng và kỹ thuật, không ai có thể qua mặt được bạn!'
      });
    }

    if (menhP.tuanTriet.length > 0 || taiP.tuanTriet.length > 0 || quanP.tuanTriet.length > 0) {
      const ttList = [
        ...(menhP.tuanTriet.length ? [`Mệnh (${menhP.tuanTriet.join('/')})`] : []),
        ...(taiP.tuanTriet.length ? [`Tài Bạch (${taiP.tuanTriet.join('/')})`] : []),
        ...(quanP.tuanTriet.length ? [`Quan Lộc (${quanP.tuanTriet.join('/')})`] : [])
      ];
      cautionPatterns.push({
        name: `Tuần / Triệt Đóng Tại Tam Hợp Mệnh – Tài – Quan (${ttList.join(', ')})`,
        severity: '⏳ Tiền Bần Hậu Phú (Trưởng Thành Qua Thử Thách)',
        easyMeaning: 'Tuần và Triệt giống như chiếc cầu khóa lại năng lượng buổi đầu (đặc biệt là Triệt trước tuổi 30, Tuần rèn luyện tính kiên nhẫn). Vì vậy thời trẻ bạn thường phải tự thân vận động, đổi ngành hoặc làm lại từ đầu 1-2 lần mới vào đúng quỹ đạo.',
        remedy: 'Từ sau 30–35 tuổi khi hạn tháo gỡ Tuần/Triệt và chuyển sang Cung Thân, vận trình sẽ thông suốt và bền vững gấp bội.'
      });
    }

    if (cautionPatterns.length === 0) {
      cautionPatterns.push({
        name: 'Tam Phương Tứ Chính Thanh Thuần Ít Phá Cách',
        severity: '✅ Cấu Trúc Ổn Định',
        easyMeaning: 'Trục Mệnh – Tài – Quan – Di của bạn ít bị các tổ hợp xung phá nặng nề, giúp đường đời phát triển tuần tự và ít gặp biến cố gãy đổ đột ngột.',
        remedy: 'Chủ động nắm bắt các năm Lưu Niên đắc Lộc - Quyền - Khoa để bứt tốc thay vì chỉ giữ mức an toàn.'
      });
    }

    const patternScannerMod = {
      id: 'tuvi-mod-patterns',
      tabLabel: '👑 1. Đại Cách Cục & Phá Cách',
      title: '👑 Chuyên Đề 1: Bộ Máy Nhận Diện "Đại Cách Cục & Phá Cách Tử Vi" (Pattern Scanner)',
      badge: `${auspiciousPatterns.length} Thượng Cách Phú Quý • ${cautionPatterns.length} Điểm Lưu Ý Hóa Giải`,
      easySummary: `Trong Tử Vi Đẩu Số, sự kết hợp giữa các sao trong **Tam Hợp (Mệnh – Tài – Quan)** và **Xung Chiếu (Thiên Di)** tạo nên các **"Cách Cục"** — tức là khuôn mẫu thành công của cuộc đời bạn. Hệ thống đã tự động quét hàng trăm câu Phú Cổ để lọc ra **${auspiciousPatterns.length} Cách Cục Tốt** giúp bạn phát đạt và **${cautionPatterns.length} Điểm Cần Lưu Ý** để chủ động hóa giải.`,
      auspiciousPatterns,
      cautionPatterns
    };

    // =========================================================================
    // CHUYÊN ĐỀ 2: BẢN ĐỒ TRUY VẾT "ĐƯỜNG BAY TỨ HÓA 12 CUNG" (BẮC PHÁI PHI TINH)
    // =========================================================================
    const laiNhanP = palaces.find(p => p.isLaiNhan) || menhP;
    const menhPhi = phiTinhMatrix[menhChiIdx];

    // Tìm các cung phi Hóa Lộc bay vào 4 cung Cường của ta (Mệnh, Tài, Quan, Điền)
    const coreTargets = [menhP.chiIdx, taiP.chiIdx, quanP.chiIdx, dienP.chiIdx];
    const incomingLocs = [];
    palaces.forEach(p => {
      const fLoc = phiTinhMatrix[p.chiIdx].flows[0]; // Lộc
      if (coreTargets.includes(fLoc.toChiIdx)) {
        incomingLocs.push({
          fromPalace: p.name,
          fromCanChi: `${p.can} ${p.chi}`,
          star: fLoc.star,
          toPalace: fLoc.toPalaceName,
          isSelf: fLoc.isSelf,
          interpretation: fLoc.isSelf
            ? `Cung **${p.name}** Tự Hóa Lộc tại sao **${fLoc.star}**: Nguồn lộc tự nhiên dồi dào ngay tại cung ${p.name}, tính tình phóng khoáng rộng rãi.`
            : `Cung **${p.name}** (${p.sub.split(' • ')[0]}) phi **Hóa Lộc (${fLoc.star})** bay thẳng vào cung **${fLoc.toPalaceName}** của bạn — báo hiệu bạn rất được hưởng lộc, may mắn và tiền tài từ ${p.name.toLowerCase()} (${p.sub.toLowerCase()})!`
        });
      }
    });

    const all12PhiRows = palaces.map(p => {
      const pm = phiTinhMatrix[p.chiIdx];
      return {
        palaceName: p.name,
        canChi: `${p.can} ${p.chi}`,
        isMenh: p.isMenh,
        isThan: p.isThan,
        isLaiNhan: p.isLaiNhan,
        locTo: `${pm.flows[0].toPalaceName} (${pm.flows[0].star})`,
        quyenTo: `${pm.flows[1].toPalaceName} (${pm.flows[1].star})`,
        khoaTo: `${pm.flows[2].toPalaceName} (${pm.flows[2].star})`,
        kyTo: `${pm.flows[3].toPalaceName} (${pm.flows[3].star})`,
        tuHoaStr: pm.tuHoaList.length > 0 ? pm.tuHoaList.map(x => `Tự Hóa ${x.type} (${x.star})`).join(', ') : 'Không Tự Hóa'
      };
    });

    const phiTinhMod = {
      id: 'tuvi-mod-phitinh',
      tabLabel: '🏹 2. Đường Bay Tứ Hóa 12 Cung',
      title: '🏹 Chuyên Đề 2: Bản Đồ Truy Vết "Đường Bay Tứ Hóa 12 Cung" (Lộc • Quyền • Khoa • Kỵ Nhập Cung)',
      badge: `Lai Nhân Cung: ${laiNhanP.name} (${laiNhanP.can} ${laiNhanP.chi}) • Mệnh Phi Lộc nhập ${menhPhi.flows[0].toPalaceName}`,
      easySummary: `Theo tuyệt học **Bắc Phái Phi Tinh**, mỗi cung đều có một Thiên Can riêng phóng ra 4 mũi tên năng lượng: **Hóa Lộc** *(Tình cảm, tiền tài hướng tới đâu)*, **Hóa Quyền** *(Muốn kiểm soát cái gì)*, **Hóa Khoa** *(Quý nhân và danh tiếng ở đâu)* và **Hóa Kỵ** *(Nơi ta nặng lòng, chấp niệm và mắc nợ nhiều nhất)*. Nhìn vào đường bay Tứ Hóa, bạn sẽ thấy ngay **ai mang tiền đến cho mình** và **mình cả đời lo lắng vì điều gì**!`,
      laiNhanP,
      menhFlows: menhPhi.flows,
      incomingLocs,
      all12PhiRows
    };

    // =========================================================================
    // CHUYÊN ĐỀ 3: GIẢI MÃ CHUYÊN SÂU "TRỤC MỆNH – THÂN" (TIỀN VẬN vs HẬU VẬN)
    // =========================================================================
    const thanArchetypeMap = {
      'menh': {
        type: 'Thân Cư Mệnh (Mệnh Thân Đồng Cung — Kiên Định Nhất Quán)',
        mindset: 'Bạn là người tự chủ cực cao, biết rõ mình muốn gì từ rất sớm. Tính cách, lý tưởng và con đường bạn chọn thời trẻ sẽ xuyên suốt đến tận hậu vận, ít bị người khác làm lung lay.',
        turningPoint: 'Sau tuổi 30, bạn không thay đổi bản chất mà nâng cấp chiều sâu chuyên môn và vị thế của chính con đường đã chọn.'
      },
      'tai': {
        type: 'Thân Cư Tài Bạch (Lấy Kinh Tế & Giá Trị Tài Chính Làm Trọng Tâm)',
        mindset: 'Từ sau tuổi 30, mọi quyết định lớn của bạn đều hướng về sự tự chủ tài chính, kinh doanh, đầu tư và tạo ra dòng tiền thực tế. Bạn đánh giá sự thành công qua năng lực tạo dựng tài sản vững chắc.',
        turningPoint: 'Tuổi trẻ có thể thử nghiệm nhiều ước mơ, nhưng sau 30 tuổi bạn cực kỳ thực tế, nhạy bén với cơ hội kiếm tiền và quản lý vốn.'
      },
      'quan': {
        type: 'Thân Cư Quan Lộc (Lấy Sự Nghiệp, Danh Tiếng & Địa Vị Làm Lẽ Sống)',
        mindset: 'Sau tuổi 30, niềm đam mê lớn nhất của bạn là công việc, chức vụ, sự nghiệp và uy tín xã hội. Bạn là người có trách nhiệm rất cao, không thích ngồi không hưởng thụ.',
        turningPoint: 'Càng về trung niên, uy tín nghề nghiệp và vị thế lãnh đạo của bạn càng chín muồi; thành tựu công danh sẽ kéo theo tài lộc.'
      },
      'di': {
        type: 'Thân Cư Thiên Di (Cánh Chim Đại Bàng Ngoài Xã Hội & Phương Xa)',
        mindset: 'Sau tuổi 30, vận hội lớn nhất của bạn nằm ở môi trường bên ngoài xã hội, giao tế rộng, đi công tác, chuyển đổi nơi ở hoặc làm việc với đối tác phương xa.',
        turningPoint: 'Đừng bó hẹp mình trong phạm vi cũ; càng bước ra biển lớn, kết nối cộng đồng và đổi mới không gian sống thì hậu vận càng rực rỡ.'
      },
      'the': {
        type: 'Thân Cư Phu Thê (Gia Đạo & Người Bạn Đời Chi Phối Nửa Sau Cuộc Đời)',
        mindset: 'Sau khi lập gia đình (sau tuổi 30), tâm tư, tài chính và vận khí của bạn gắn kết mật thiết với người phối ngẫu và tổ ấm.',
        turningPoint: 'Chọn đúng người bạn đời đồng hành và giữ gìn hòa khí gia đình chính là đòn bẩy phong thủy mạnh nhất giúp bạn thăng hoa hậu vận.'
      },
      'phuc': {
        type: 'Thân Cư Phúc Đức (Hướng Về Đời Sống Tinh Thần, Tâm Linh & Phúc Ấm Gia Tộc)',
        mindset: 'Từ sau tuổi 30, bạn rất coi trọng sự bình an nội tâm, đạo đức, truyền thống dòng họ, chiều sâu triết lý và chất lượng cuộc sống tinh thần.',
        turningPoint: 'Bạn càng sống thiện lành, bồi đắp phúc đức và giữ tâm thanh thản thì lộc tự nhiên càng tụ về bền vững lúc trung và hậu vận.'
      }
    };

    const thanInfo = thanArchetypeMap[thanP.key] || thanArchetypeMap['menh'];
    const scorePalaceQuality = (p) => {
      if (!p) return 65;
      let sc = 65;
      (p.chinhTinh || []).forEach(s => {
        if (s.brightness === 'M') sc += 10;
        else if (s.brightness === 'V') sc += 8;
        else if (s.brightness === 'Đ') sc += 5;
        else if (s.brightness === 'H') sc -= 6;
      });
      sc += Math.min(18, (p.phuTinhTot || []).length * 3);
      sc -= Math.min(15, (p.phuTinhXau || []).length * 3);
      return Math.min(96, Math.max(48, sc));
    };

    const menhQuality = scorePalaceQuality(menhP);
    const thanQuality = scorePalaceQuality(thanP);

    const menhThanMod = {
      id: 'tuvi-mod-menhthan',
      tabLabel: '⚖️ 3. Giải Mã Trục Mệnh – Thân',
      title: '⚖️ Chuyên Đề 3: Giải Mã Chuyên Sâu "Trục Mệnh – Thân" (Bước Chuyển Tiền Vận Trước 30t ➔ Hậu Vận Sau 30t)',
      badge: `Mệnh tại ${menhP.chi} (${menhQuality}đ) ➔ Thân cư ${thanP.name} tại ${thanP.chi} (${thanQuality}đ)`,
      easySummary: `Trong Tử Vi, **Cung Mệnh** là "hạt giống bẩm sinh" chi phối mạnh nhất **30 năm đầu đời**, còn **Cung Thân** là "cây trưởng thành" quyết định **hậu vận từ sau 30–35 tuổi trở đi**. Lá số của bạn có **Mệnh tại ${menhP.chi}** và **${thanInfo.type}** tại **${thanP.chi}**. ${thanQuality >= menhQuality ? 'Điểm sáng của Cung Thân cao hơn hoặc ngang bằng Cung Mệnh báo hiệu bạn thuộc mẫu **"Hậu vận thắng Tiền vận"** — càng qua tuổi 30 càng vững vàng và giàu có hơn!' : 'Cung Mệnh rất sáng sủa tạo nền tảng tốt thời trẻ; khi bước qua tuổi 30 bạn cần chú ý bồi đắp thêm cho lĩnh vực của Cung Thân để giữ vững đà thịnh vượng.'}`,
      thanInfo,
      menhP,
      thanP,
      menhQuality,
      thanQuality
    };

    // =========================================================================
    // CHUYÊN ĐỀ 4: BẢNG PHÂN TÍCH "9 ĐẠI HẠN 10 NĂM & LƯU NIÊN THUẦN TỬ VI"
    // =========================================================================
    const sortedDaiHanPalaces = [...palaces]
      .filter(p => p.daiHan > 0 && p.daiHan <= 95)
      .sort((a, b) => a.daiHan - b.daiHan)
      .slice(0, 9);

    const currentAge = Math.max(1, selectedYear - input.cYear + 1);
    const tuviDaiVanList = sortedDaiHanPalaces.map((p, idx) => {
      const ageFrom = p.daiHan;
      const ageTo = p.daiHan + 9;
      const yearFrom = input.cYear + ageFrom - 1;
      const yearTo = yearFrom + 9;
      const oppP = palaces[(p.chiIdx + 6) % 12];
      const tamHop1 = palaces[(p.chiIdx + 4) % 12];
      const tamHop2 = palaces[(p.chiIdx + 8) % 12];
      const dvPhi = phiTinhMatrix[p.chiIdx];
      const qScore = scorePalaceQuality(p);
      const isCurrentDV = currentAge >= ageFrom && currentAge <= ageTo;

      const mainStarsStr = p.chinhTinh.length > 0
        ? p.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ')
        : `Vô Chính Diệu (Mượn ${oppP.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') || 'Chính tinh'} xung chiếu)`;

      let careerLuck = '';
      if (p.chinhTinh.some(s => ['Tử Vi', 'Thiên Phủ', 'Vũ Khúc', 'Thiên Tướng'].includes(s.name))) {
        careerLuck = `Thập kỷ củng cố vị thế lãnh đạo, uy tín và quyền lực quản trị. Thích hợp mở rộng quy mô, nắm giữ cương vị chủ chốt hoặc tự thân lập nghiệp bài bản.`;
      } else if (p.chinhTinh.some(s => ['Thất Sát', 'Phá Quân', 'Tham Lang'].includes(s.name))) {
        careerLuck = `Thập kỷ đột phá tiên phong mang tính cách mạng ("Trúc La Tam Hạn"). Dám đổi mới, chuyển mình sang lĩnh vực mới, vượt qua thử thách để vươn lên đỉnh cao mới.`;
      } else if (p.chinhTinh.some(s => ['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'].includes(s.name))) {
        careerLuck = `Thập kỷ phát huy trí tuệ, mưu lược, tham mưu và chuyên môn sâu. Công việc tiến triển êm thuận, thăng tiến nhờ năng lực thực chất và sự tín nhiệm của cấp trên.`;
      } else if (p.chinhTinh.some(s => ['Cự Môn', 'Thái Dương'].includes(s.name))) {
        careerLuck = `Thập kỷ dùng tài ăn nói, đàm phán, thương hiệu và quan hệ ngoại giao để vươn tầm. Càng làm việc trong môi trường lớn hoặc đối tác quốc tế càng tỏa sáng.`;
      } else {
        careerLuck = `Đại hạn Vô Chính Diệu: mềm dẻo thích ứng, "nương gió bẻ măng", hợp tác liên minh hoặc làm cánh tay phải đắc lực thay vì đơn thương độc mã.`;
      }

      let wealthLuck = '';
      if (p.phuTinhTot.some(s => ['Lộc Tồn', 'Hóa Lộc'].includes(s.name))) {
        wealthLuck = `Tài lộc đắc thời hanh thông, dòng tiền luân chuyển dồi dào, có nhiều cơ hội tích sản và gia tăng lợi nhuận đột phá.`;
      } else if (p.phuTinhXau.some(s => ['Địa Không', 'Địa Kiếp', 'Đại Hao', 'Tiểu Hao'].includes(s.name))) {
        wealthLuck = `Dòng tiền vào ra biến động lớn; bí quyết giữ tiền là quy đổi ngay lợi nhuận thành tài sản vật chất (đất đai, vàng), tuyệt đối tránh đầu cơ rủi ro.`;
      } else {
        wealthLuck = `Tài chính ổn định, tích lũy đều đặn theo thời gian; chú trọng chi tiêu hợp lý và đầu tư an toàn.`;
      }

      const familyHealth = `Tọa đất ${p.vongTruongSinh} và sao ${p.vongThaiTue}: ${['Trường Sinh', 'Đế Vượng', 'Lâm Quan', 'Quan Đới'].includes(p.vongTruongSinh) ? 'Thể chất sung mãn, tinh thần lạc quan, gia đạo có nhiều tin vui thêm người thêm của.' : 'Cần chú ý cân bằng giữa công việc và nghỉ ngơi, bồi bổ sức khỏe và giữ hòa khí gia đình.'}`;

      const keyYears = `Các năm Địa Chi ${p.chi}, ${oppP.chi}, ${tamHop1.chi} là những năm có biến chuyển công việc và tài chính then chốt nhất trong thập kỷ này.`;

      const actionAdvice = `Tận dụng thế mạnh của cung ${p.name} (${p.sub.toLowerCase()}), kết hợp năng lượng Đại Hạn Hóa Lộc tại ${dvPhi.flows[0].toPalaceName} và phòng thủ an toàn tại cung ${dvPhi.flows[3].toPalaceName} (Đại Hạn Hóa Kỵ).`;

      return {
        step: idx + 1,
        ageRange: `${ageFrom} – ${ageTo} tuổi`,
        yearRange: `${yearFrom} – ${yearTo}`,
        palaceName: p.name,
        canChi: `${p.can} ${p.chi}`,
        mainStarsStr,
        goodStars: p.phuTinhTot.map(s => s.name).slice(0, 6).join(', ') || 'Bình hòa',
        badStars: p.phuTinhXau.map(s => s.name).slice(0, 4).join(', ') || 'Ít sát tinh',
        dvTuHoa: `Can ${p.can} Đại Hạn phi: Lộc (${dvPhi.flows[0].star} ➔ ${dvPhi.flows[0].toPalaceName}) • Quyền (${dvPhi.flows[1].star} ➔ ${dvPhi.flows[1].toPalaceName}) • Khoa (${dvPhi.flows[2].star} ➔ ${dvPhi.flows[2].toPalaceName}) • Kỵ (${dvPhi.flows[3].star} ➔ ${dvPhi.flows[3].toPalaceName})`,
        score: qScore,
        isCurrentDV,
        tamPhuongTuChinh: `Mệnh (${p.name}) • Di (${oppP.name}) • Quan (${tamHop1.name}) • Tài (${tamHop2.name})`,
        careerLuck,
        wealthLuck,
        familyHealth,
        keyYears,
        actionAdvice,
        summary: `Đại hạn 10 năm đi vào cung **${p.name} (${p.can} ${p.chi})**, tọa trên đất **${p.vongTruongSinh}** và sao **${p.vongThaiTue}** vòng Thái Tuế. Trọng tâm 10 năm này xoay quanh ${p.sub.toLowerCase()}, với Đại vận Hóa Lộc kích hoạt cung **${dvPhi.flows[0].toPalaceName}** và cần lưu tâm quản trị áp lực tại cung **${dvPhi.flows[3].toPalaceName}** (nơi Đại vận Hóa Kỵ nhập).`
      };
    });

    // Phân tích Lưu Niên Thuần Tử Vi cho năm selectedYear (mặc định 2026 Bính Ngọ)
    const lnCanIdx = (selectedYear + 6) % 10;
    const lnChiIdx = (selectedYear + 8) % 12;
    const lnCan = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'][lnCanIdx];
    const lnChi = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'][lnChiIdx];
    const luuThaiTuePalace = palaces[lnChiIdx];
    const tieuHanPalace = palaces.find(p => p.tieuHan === lnChi) || luuThaiTuePalace;
    const [lnLocStar, lnQuyenStar, lnKhoaStar, lnKyStar] = TuViEngine.TU_HOA_NAM_PHAI[lnCan];

    // Lưu Lộc Tồn, Lưu Kình, Lưu Đà, Lưu Mã
    const LUULOC_CAN_CHI = {
      'Giáp': 'Dần', 'Ất': 'Mão', 'Bính': 'Tỵ', 'Đinh': 'Ngọ', 'Mậu': 'Tỵ',
      'Kỷ': 'Ngọ', 'Canh': 'Thân', 'Tân': 'Dậu', 'Nhâm': 'Hợi', 'Quý': 'Tý'
    };
    const luuLocChi = LUULOC_CAN_CHI[lnCan] || 'Tỵ';
    const luuLocChiIdx = CHI.indexOf(luuLocChi);
    const luuKinhChiIdx = (luuLocChiIdx + 1) % 12;
    const luuDaChiIdx = (luuLocChiIdx + 11) % 12;
    let luuMaChiIdx = 8;
    if ([2, 6, 10].includes(lnChiIdx)) luuMaChiIdx = 8;
    else if ([8, 0, 4].includes(lnChiIdx)) luuMaChiIdx = 2;
    else if ([5, 9, 1].includes(lnChiIdx)) luuMaChiIdx = 11;
    else luuMaChiIdx = 5;

    const pLuuLoc = palaces[luuLocChiIdx];
    const pLuuKinh = palaces[luuKinhChiIdx];
    const pLuuDa = palaces[luuDaChiIdx];
    const pLuuMa = palaces[luuMaChiIdx];

    const tuviDaiVanMod = {
      id: 'tuvi-mod-daivan',
      tabLabel: '🌊 4. 9 Đại Hạn & Lưu Niên Tử Vi',
      title: '🌊 Chuyên Đề 4: Bảng Phân Tích "9 Đại Hạn 10 Năm & Lưu Niên Tiểu Hạn Thuần Tử Vi"',
      badge: `${cucInfo.cucName} (Khởi Đại Hạn từ ${cucInfo.cucNum} tuổi) • Năm ${selectedYear} (${lnCan} ${lnChi})`,
      easySummary: `Khác với Bát Tự tính Đại Vận theo Tiết Khí, **Tử Vi Đẩu Số** khởi **9 Đại Hạn 10 Năm** dựa trực tiếp vào **Số Cục của bạn (${cucInfo.cucName} ➔ khởi hạn lúc ${cucInfo.cucNum} tuổi)** và đi lần lượt qua các cung trên bàn lá số. Ở mỗi Đại Hạn 10 năm, các sao trong cung đó sẽ thức tỉnh và trở thành "Bộ chỉ huy" dẫn dắt cuộc đời bạn!`,
      tuviDaiVanList,
      luuNienTuVi: {
        year: selectedYear,
        canChi: `${lnCan} ${lnChi}`,
        age: currentAge,
        luuThaiTuePalace,
        tieuHanPalace,
        tuHoaStars: [
          { type: 'Lưu Hóa Lộc', star: lnLocStar, targetPalace: findStarPalace(lnLocStar)?.name || 'Bản cung', meaning: 'Tài lộc dồi dào, phúc khí, cơ hội kinh doanh mới' },
          { type: 'Lưu Hóa Quyền', star: lnQuyenStar, targetPalace: findStarPalace(lnQuyenStar)?.name || 'Bản cung', meaning: 'Quyền chủ động, vị thế điều hành, nắm giữ trọng trách' },
          { type: 'Lưu Hóa Khoa', star: lnKhoaStar, targetPalace: findStarPalace(lnKhoaStar)?.name || 'Bản cung', meaning: 'Quý nhân phò trợ, danh tiếng, bằng cấp, học thuật, giải trừ tai ách' },
          { type: 'Lưu Hóa Kỵ', star: lnKyStar, targetPalace: findStarPalace(lnKyStar)?.name || 'Bản cung', meaning: 'Tâm tư trăn trở, cần cẩn trọng hợp đồng, lời nói và cảm xúc' }
        ],
        luuTinhList: [
          { name: 'Lưu Lộc Tồn', chi: pLuuLoc.chi, palaceName: pLuuLoc.name, desc: 'Lộc tài tích lũy, cơ hội gia tăng thu nhập ngầm' },
          { name: 'Lưu Kình Dương', chi: pLuuKinh.chi, palaceName: pLuuKinh.name, desc: 'Năng lượng đột phá nhưng đề phòng cạnh tranh va chạm' },
          { name: 'Lưu Đà La', chi: pLuuDa.chi, palaceName: pLuuDa.name, desc: 'Yêu cầu kiên nhẫn, tránh sốt ruột, làm chắc từng bước' },
          { name: 'Lưu Thiên Mã', chi: pLuuMa.chi, palaceName: pLuuMa.name, desc: 'Dịch chuyển, xuất ngoại, xe cộ hoặc đổi mới không gian làm việc' }
        ],
        deepInsights: `Năm **${selectedYear} (${lnCan} ${lnChi})**, Lưu Thái Tuế ngự tại cung **${luuThaiTuePalace.name} (${luuThaiTuePalace.chi})**, đánh động trực tiếp vào phương diện **${luuThaiTuePalace.sub}**. Đồng thời, Cung Tiểu Hạn tuổi ${lnChi} rơi vào cung **${tieuHanPalace.name} (${tieuHanPalace.chi})** — sự phối hợp giữa hai cung này tạo nên bức tranh toàn cảnh: đây là năm cần chủ động nắm bắt cơ hội tại **${findStarPalace(lnLocStar)?.name || 'cung Lộc'}** và giữ sự thận trọng, minh bạch tại **${findStarPalace(lnKyStar)?.name || 'cung Kỵ'}**.`
      }
    };

    // =========================================================================
    // CHUYÊN ĐỀ 5: TRÌNH KHÁM NGHIỆM "KHO TIỀN TỬ VI & 5 MÔ HÌNH LÀM GIÀU"
    // =========================================================================
    const wealthStarNames = [
      { name: 'Vũ Khúc', title: 'Chính Tài Tinh (Kim Ngân Thực Chiến)', desc: 'Ngôi sao của tiền tươi thóc thật, kinh doanh thương mại, tài chính ngân hàng và sự quyết đoán tạo ra dòng tiền.' },
      { name: 'Thiên Phủ', title: 'Nam Đẩu Lộc Khố (Kho Tàng Tích Trữ)', desc: 'Ngôi sao của Két Sắt Quốc Gia, chủ về khả năng giữ tiền, tích lũy tài sản lớn, quản lý kho bãi và sự sung túc bền vững.' },
      { name: 'Thái Âm', title: 'Phú Tinh & Điền Trạch Chủ (Bất Động Sản & Đầu Tư)', desc: 'Ngôi sao của sự giàu có ngầm, đất đai, nhà cửa cho thuê, đầu tư tài chính dài hạn và tích sản êm thấm.' },
      { name: 'Lộc Tồn', title: 'Thiên Lộc Tinh (Lộc Trời Ban & Của Để Dành)', desc: 'Ngôi sao bảo toàn tài sản, giúp mệnh chủ không bao giờ rơi vào cảnh túng thiếu, luôn có quý nhân và của tích lũy.' },
      { name: 'Hóa Lộc', title: 'Tài Lộc Lưu Thông (Cơ Hội Kiếm Tiền Nhạy Bén)', desc: 'Ngôi sao của duyên buôn bán, dòng tiền luân chuyển nhanh, khách hàng tự tìm đến và lợi nhuận từ sự linh hoạt.' }
    ];

    const fourWealthStarsCards = wealthStarNames.map(ws => {
      const p = findStarPalace(ws.name) || taiP;
      const chObj = p.chinhTinh.find(s => s.name === ws.name);
      const bright = chObj ? `Độ sáng: (${chObj.brightness})` : 'Cát Tinh Tài Lộc';
      const hasLeak = p.phuTinhXau.some(s => ['Địa Không', 'Địa Kiếp', 'Đại Hao', 'Tiểu Hao'].includes(s.name)) || p.tuanTriet.length > 0;
      return {
        ...ws,
        palaceName: p.name,
        palaceChi: p.chi,
        bright,
        hasLeak,
        statusBadge: hasLeak ? '⚠️ Cần Khóa Kho (Gặp Không/Hao/Tuần Triệt)' : '✅ Kho Vững (Tụ Khí Tốt)',
        advice: hasLeak
          ? `Sao **${ws.name}** đóng tại cung **${p.name} (${p.chi})** đi cùng bộ Không/Hao hoặc Tuần/Triệt: dòng tiền qua tay rất lớn nhưng dễ tán nếu giữ tiền mặt; hãy quy đổi ngay thành đất đai hoặc tài sản dài hạn.`
          : `Sao **${ws.name}** tọa thủ vững vàng tại cung **${p.name} (${p.chi})**, giúp bạn khai thác nguồn lộc từ lĩnh vực ${p.sub.toLowerCase()} rất thuận lợi.`
      };
    });

    const tuviWealthModels = [
      {
        name: '1. Quản Trị Tài Chính, Ngân Hàng & Hệ Thống Lớn (Tử Phủ Vũ Tướng)',
        score: ['Tử Vi', 'Thiên Phủ', 'Vũ Khúc', 'Thiên Tướng'].some(s => tamPhuongChinh.has(s)) ? 92 : 70,
        desc: 'Làm giàu nhờ quản lý vốn, điều hành doanh nghiệp quy mô, tài chính - ngân hàng, bảo hiểm hoặc nắm vị trí lãnh đạo cấp cao.'
      },
      {
        name: '2. Kinh Doanh Đột Phá, Sản Xuất & Thương Trường Thực Chiến (Sát Phá Liêm Tham)',
        score: ['Thất Sát', 'Phá Quân', 'Liêm Trinh', 'Tham Lang'].some(s => tamPhuongChinh.has(s)) ? 91 : 68,
        desc: 'Làm giàu nhờ bản lĩnh tiên phong mở thị trường mới, thầu xây dựng, kỹ thuật công nghiệp, thương mại hoặc khởi nghiệp.'
      },
      {
        name: '3. Chuyên Gia Chất Xám, Công Nghệ, Y Dược & Đầu Tư Ngầm (Cơ Nguyệt Đồng Lương)',
        score: ['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'].some(s => tamPhuongChinh.has(s)) ? 90 : 72,
        desc: 'Làm giàu bằng trí tuệ chuyên môn sâu, lập trình/AI, y học, giáo dục, tư vấn chiến lược kết hợp đầu tư bất động sản dài hạn.'
      },
      {
        name: '4. Ngoại Giao, Luật Pháp, Truyền Thông & Thương Hiệu Cá Nhân (Cự Nhật / Xương Khúc)',
        score: (['Cự Môn', 'Thái Dương'].some(s => tamPhuongChinh.has(s)) || tamPhuongStars.has('Văn Xương')) ? 89 : 69,
        desc: 'Làm giàu bằng lời nói, sức ảnh hưởng công chúng, thương mại quốc tế, đào tạo, marketing, nghệ thuật hoặc pháp lý.'
      },
      {
        name: '5. Giao Thương Đa Quốc Gia, Logistics & Chuỗi Dịch Vụ (Lộc Mã Giao Trì)',
        score: (tamPhuongStars.has('Thiên Mã') || tamPhuongStars.has('Hóa Lộc') || tamPhuongStars.has('Lộc Tồn')) ? 88 : 67,
        desc: 'Làm giàu nhờ dòng chảy hàng hóa luân chuyển liên tục, xuất nhập khẩu, vận tải, du lịch hoặc thương mại điện tử xuyên biên giới.'
      }
    ].sort((a, b) => b.score - a.score);

    const wealthTombsMod = {
      id: 'tuvi-mod-wealthtombs',
      tabLabel: '💰 5. Kho Tiền & Làm Giàu Tử Vi',
      title: '💰 Chuyên Đề 5: Trình Khám Nghiệm "Kho Tiền Tử Vi & 5 Mô Hình Làm Giàu Theo Sao"',
      badge: `Cung Tài Bạch tại ${taiP.chi} (${taiP.chinhTinh.map(s => s.name).join(', ') || 'Vô Chính Diệu'}) • Mô hình số 1: ${tuviWealthModels[0].score}đ`,
      easySummary: `Trong Tử Vi, muốn biết một người giàu cỡ nào và giữ được tiền không, ta phải khám nghiệm **Cung Tài Bạch (Dòng tiền mặt)**, **Cung Điền Trạch (Kho cất giữ tài sản)** và vị trí của **5 Đại Tài Tinh (Vũ Khúc • Thiên Phủ • Thái Âm • Lộc Tồn • Hóa Lộc)**. Dưới đây là bản chụp cắt lớp toàn bộ Kho Tiền trong lá số của bạn!`,
      fourWealthStarsCards,
      tuviWealthModels
    };

    // =========================================================================
    // CHUYÊN ĐỀ 6: MA TRẬN "NHÂN DUYÊN NGHIỆP QUẢ LỤC THÂN TỬ VI"
    // =========================================================================
    const kinPalaces = [
      { role: '1. Cha Mẹ & Bề Trên (Cung Phụ Mẫu)', p: phuMauP },
      { role: '2. Anh Chị Em Ruột (Cung Huynh Đệ)', p: huynhP },
      { role: '3. Vợ / Chồng Phối Ngẫu (Cung Phu Thê)', p: phoiP },
      { role: '4. Con Cái & Hậu Đệ (Cung Tử Tức)', p: tuTucP },
      { role: '5. Bạn Bè, Cộng Sự & Khách Hàng (Cung Nô Bộc)', p: noBocP }
    ];

    const karmaKinRows = kinPalaces.map(({ role, p }) => {
      const pPhi = phiTinhMatrix[p.chiIdx];
      const locFlow = pPhi.flows[0];
      const khoaFlow = pPhi.flows[2];
      const kyFlow = pPhi.flows[3];
      const menhKyToThis = menhPhi.flows[3].toChiIdx === p.chiIdx;
      const menhLocToThis = menhPhi.flows[0].toChiIdx === p.chiIdx;

      const sendsGoodToMe = [menhP.chiIdx, taiP.chiIdx, quanP.chiIdx, dienP.chiIdx, phucP.chiIdx].includes(locFlow.toChiIdx) ||
                            [menhP.chiIdx, taiP.chiIdx, quanP.chiIdx].includes(khoaFlow.toChiIdx);
      const sendsKyToMe = [menhP.chiIdx, taiP.chiIdx, phucP.chiIdx].includes(kyFlow.toChiIdx);

      let karmaBadge = '⚖️ Duyên Tương Hỗ Bình Hòa';
      if (sendsGoodToMe && !sendsKyToMe) karmaBadge = '🌟 Quý Nhân Báo Ân / Trợ Lực';
      else if (sendsKyToMe || menhKyToThis) karmaBadge = '💞 Duyên Nợ Sâu Nặng (Cần Bao Dung)';

      const starsDesc = p.chinhTinh.length > 0
        ? p.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ')
        : 'Vô Chính Diệu (Mượn sao đối cung)';

      return {
        role,
        palaceLabel: `${p.name} (${p.can} ${p.chi})`,
        starsDesc,
        goodStars: p.phuTinhTot.map(s => s.name).slice(0, 5).join(', ') || 'Ít cát tinh',
        karmaBadge,
        phiSummary: `Cung ${p.name} phi **Hóa Lộc** nhập **${locFlow.toPalaceName}**, phi **Hóa Khoa** nhập **${khoaFlow.toPalaceName}**, phi **Hóa Kỵ** nhập **${kyFlow.toPalaceName}**.`,
        advice: sendsGoodToMe
          ? `Người thuộc cung **${p.name}** mang năng lượng **Báo Ân / Quý Nhân** đối với bạn (phi Lộc/Khoa trợ mệnh). Càng gần gũi, lắng nghe và hợp tác với họ thì vận trình của bạn càng hanh thông.`
          : (menhKyToThis || menhLocToThis
              ? `Mệnh của bạn tự nguyện đặt rất nhiều tâm huyết và sự lo lắng vào cung **${p.name}**. Hãy yêu thương bằng sự thấu hiểu và trao quyền tự lập thay vì ôm đồm lo thay cho họ.`
              : `Mối quan hệ tại cung **${p.name}** có tính độc lập cao (${starsDesc}); giữ sự tôn trọng ranh giới riêng và rõ ràng về tài chính sẽ giúp tình cảm bền lâu.`)
      };
    });

    const karmaKinMod = {
      id: 'tuvi-mod-karmakin',
      tabLabel: '🧬 6. Nhân Duyên Lục Thân Tử Vi',
      title: '🧬 Chuyên Đề 6: Ma Trận "Nhân Duyên Nghiệp Quả Lục Thân Tử Vi" (Ai Là Quý Nhân Báo Ân • Ai Là Duyên Nợ?)',
      badge: `Soi chiếu 5 Cung Lục Thân × Đường Bay Tứ Hóa Lộc - Khoa - Kỵ`,
      easySummary: `Vì sao có người thân ở cạnh ta thì giúp ta giàu lên, có người lại khiến ta cả đời phải lo toan trả nợ tình cảm? Trong Tử Vi, điều đó nằm ở **Sao đóng tại 5 Cung Lục Thân** kết hợp với **Mũi tên Tứ Hóa bay giữa cung đó và Cung Mệnh của bạn**. Nếu cung người thân phi **Hóa Lộc / Hóa Khoa** về Mệnh – Tài – Điền của bạn thì đó chính là **Quý Nhân Báo Ân**!`,
      karmaKinRows
    };

    // =========================================================================
    // CHUYÊN ĐỀ 7: RADAR ĐỊNH VỊ "NGÔI SAO CỨU MẠNG (GIẢI THẦN)" & TẬT ÁCH
    // =========================================================================
    const lifeguardStarDefs = [
      { name: 'Hóa Khoa', title: 'Đệ Nhất Giải Thần', power: 'Hóa giải mọi tai ách bằng trí tuệ, gặp thầy gặp thuốc giỏi và giữ trọn danh dự.' },
      { name: 'Thiên Lương', title: 'Nam Đẩu Ấm Tinh (Thọ Tinh)', power: 'Che chở như bóng cây đại thụ, biến nguy thành an, kéo dài tuổi thọ và bình an.' },
      { name: 'Tử Vi', title: 'Đế Tinh Hàng Phục Chế Sát', power: 'Uy lực Đế tinh chế ngự được sự hung hãn của Hỏa Linh, Không Kiếp khi đắc địa.' },
      { name: 'Thiên Phủ', title: 'Lộc Khố Bảo Hộ Tinh', power: 'Giúp ổn định nền tảng, che chắn sóng gió tài chính và gia đạo.' },
      { name: 'Thiên Giải', title: 'Thiên Giải Cứu Ách', power: 'Gỡ rối các tình huống hiểm nghèo bất ngờ và giảm nhẹ va chạm.' },
      { name: 'Giải Thần', title: 'Phượng Các Giải Thần', power: 'Hóa giải bệnh tật, kiện tụng và những hiểu lầm thị phi.' },
      { name: 'Thiên Quan', title: 'Thiên Quan Quý Nhân', power: 'Mang năng lượng tu tập, đạo đức và sự điềm tĩnh vượt qua tai ương.' },
      { name: 'Thiên Phúc', title: 'Thiên Phúc Quý Nhân', power: 'Phúc ấm thiện lành giúp gặp may mắn bất ngờ trong lúc ngặt nghèo.' }
    ];

    const detectedLifeguards = lifeguardStarDefs.map(lg => {
      const p = findStarPalace(lg.name);
      return {
        ...lg,
        palaceName: p ? p.name : 'An theo cung',
        palaceChi: p ? p.chi : '',
        isInCore: p ? [menhP.chiIdx, thanP.chiIdx, tatP.chiIdx, phucP.chiIdx].includes(p.chiIdx) : false
      };
    });

    const tatStarsStr = tatP.chinhTinh.length > 0
      ? tatP.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ')
      : 'Vô Chính Diệu';

    const lifeguardMod = {
      id: 'tuvi-mod-lifeguard',
      tabLabel: '🛡️ 7. Sao Cứu Mạng & Tật Ách',
      title: '🛡️ Chuyên Đề 7: Radar Định Vị "Ngôi Sao Cứu Mạng (Giải Thần)" & Chẩn Đoán Cung Tật Ách – Phúc Đức',
      badge: `Cung Tật Ách tại ${tatP.chi} (${tatStarsStr}) • Cung Phúc Đức tại ${phucP.chi}`,
      easySummary: `Ai trong đời cũng có lúc đi qua năm hạn xấu, nhưng người có **Sao Giải Ách (Cứu Mạng)** đóng đúng chỗ thì đều *"phùng hung hóa cát, gặp dữ hóa lành"*. Hệ thống đã quét toàn bộ 12 cung để chỉ ra **8 Ngôi Sao Hộ Mệnh** của bạn đang nằm ở đâu — đó chính là "phao cứu sinh" của bạn khi gặp biến cố!`,
      detectedLifeguards,
      tatP,
      phucP
    };

    // =========================================================================
    // CHUYÊN ĐỀ 8: GIẢI MÃ "PHONG THỦY ĐIỀN TRẠCH & VẬN MUA ĐẤT CẤT NHÀ"
    // =========================================================================
    const dienChinhStr = dienP.chinhTinh.length > 0
      ? dienP.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ')
      : `Vô Chính Diệu (Mượn ${tuTucP.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') || 'Chính tinh'} từ Tử Tức xung chiếu)`;

    const dienEnvTips = [];
    const dienAllNames = getStarNames(dienP);
    if (dienAllNames.some(s => ['Tử Vi', 'Thiên Phủ', 'Thiên Tướng', 'Vũ Khúc'].includes(s))) {
      dienEnvTips.push('Nhà ở hợp nơi cao ráo, khu đô thị quy hoạch chỉnh trang, gần cơ quan hành chính, ngân hàng hoặc tòa nhà lớn.');
    }
    if (dienAllNames.some(s => ['Thái Âm', 'Thiên Đồng', 'Phá Quân'].includes(s))) {
      dienEnvTips.push('Nhà ở rất vượng khí nếu gần sông hồ, công viên cây xanh, tiểu cảnh nước hoặc khu nghỉ dưỡng thoáng đãng.');
    }
    if (dienAllNames.some(s => ['Thiên Cơ', 'Thiên Lương', 'Văn Xương', 'Văn Khúc', 'Thiên Khôi', 'Thiên Việt'].includes(s))) {
      dienEnvTips.push('Môi trường sống văn minh, gần trường học, thư viện, nhà sách hoặc khu dân trí cao sẽ kích hoạt tối đa lộc Điền Trạch.');
    }
    if (dienEnvTips.length === 0) {
      dienEnvTips.push('Nên chọn nhà ở nơi giao thông thông thoáng, đón nắng gió tự nhiên và giữ phòng khách luôn sáng sủa ấm cúng.');
    }

    // Tìm các năm Lưu Niên từ 2024 đến 2036 kích hoạt Tam Hợp Điền Trạch (Điền - Tật - Huynh) hoặc Đối cung Tử Tức
    const dienActiveChis = [dienP.chi, tatP.chi, huynhP.chi, tuTucP.chi];
    const realEstateYears = [];
    for (let y = 2025; y <= 2036; y++) {
      const yChi = ['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi'][y % 12];
      const yCan = ['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ'][y % 10];
      if (dienActiveChis.includes(yChi)) {
        realEstateYears.push({
          year: y,
          canChi: `${yCan} ${yChi}`,
          reason: yChi === dienP.chi
            ? `Lưu Thái Tuế nhập chính cung Điền Trạch (${yChi}) — Năm đại vượng mua bán đất đai, xây sửa nhà hoặc chuyển về nhà mới.`
            : (yChi === tuTucP.chi
                ? `Lưu Thái Tuế tại ${yChi} xung chiếu thẳng vào Điền Trạch — Dễ có dịch chuyển chỗ ở, đầu tư thêm bất động sản hoặc đón tin vui nhân đinh.`
                : `Lưu Thái Tuế hội chiếu Tam Hợp Điền Trạch (${yChi}) — Thuận lợi tích lũy tài sản cố định và nâng cấp không gian sống.`)
        });
      }
    }

    const realEstateMod = {
      id: 'tuvi-mod-realestate',
      tabLabel: '🏠 8. Phong Thủy Điền Trạch & Nhà Đất',
      title: '🏠 Chuyên Đề 8: Giải Mã "Phong Thủy Điền Trạch & Vận Mua Đất Cất Nhà" Theo Tử Vi',
      badge: `Cung Điền Trạch tại ${dienP.can} ${dienP.chi} (${scorePalaceQuality(dienP)}/100 điểm) • ${realEstateYears.length} Năm Vượng Điền Sản`,
      easySummary: `Trong Tử Vi Đẩu Số, **Cung Điền Trạch** không chỉ cho biết bạn có sở hữu được nhiều nhà đất hay không, mà còn là **"Két sắt cuối cùng"** giữ tài sản của cả đời người (nhiều người cung Tài Bạch trung bình nhưng Điền Trạch cực đẹp nên giàu ngầm nhờ đất đai!). Dưới đây là giải mã toàn diện vận Bất Động Sản và các năm mua nhà đất đẹp nhất của bạn.`,
      dienP,
      dienChinhStr,
      dienScore: scorePalaceQuality(dienP),
      dienEnvTips,
      realEstateYears: realEstateYears.slice(0, 5)
    };

    // =========================================================================
    // CHUYÊN ĐỀ 9: BẢN ĐỒ VẬN HẠN 12 THÁNG NĂM 2026 (LƯU NGUYỆT THUẦN TỬ VI)
    // =========================================================================
    const CHI_ORDER = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
    const hChiIdx = (tuvi.hourChiIdx !== undefined) ? tuvi.hourChiIdx : (tuvi.hourChi ? CHI_ORDER.indexOf(tuvi.hourChi) : 0);
    const validHourChiIdx = hChiIdx >= 0 ? hChiIdx : 0;
    const lunarM = (tuvi.lunar && tuvi.lunar.month) ? tuvi.lunar.month : 1;
    const thang1ChiIdx = (tieuHanPalace.chiIdx - (lunarM - 1) + validHourChiIdx + 24) % 12;

    const CAN_THANG_2026 = ['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân'];
    const CHI_THANG_2026 = ['Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu'];
    const SOLAR_RANGE_2026 = [
      '17/02 – 18/03/2026', '19/03 – 16/04/2026', '17/04 – 16/05/2026',
      '17/05 – 14/06/2026', '15/06 – 13/07/2026', '14/07 – 11/08/2026',
      '12/08 – 10/09/2026', '11/09 – 09/10/2026', '10/10 – 08/11/2026',
      '09/11 – 07/12/2026', '08/12/2026 – 06/01/2027', '07/01 – 05/02/2027'
    ];

    const pLocYear = findStarPalace(lnLocStar);
    const pQuyenYear = findStarPalace(lnQuyenStar);
    const pKhoaYear = findStarPalace(lnKhoaStar);
    const pKyYear = findStarPalace(lnKyStar);

    const months12List = [];
    for (let m = 1; m <= 12; m++) {
      const mChiIdx = (thang1ChiIdx + (m - 1)) % 12;
      const mPalace = palaces[mChiIdx];
      const mScore = scorePalaceQuality(mPalace);
      const isLoc = !!(pLocYear && mPalace.chiIdx === pLocYear.chiIdx);
      const isQuyen = !!(pQuyenYear && mPalace.chiIdx === pQuyenYear.chiIdx);
      const isKhoa = !!(pKhoaYear && mPalace.chiIdx === pKhoaYear.chiIdx);
      const isKy = !!(pKyYear && mPalace.chiIdx === pKyYear.chiIdx);

      let ratingBadge = '⚖️ Bình Hòa';
      let ratingColor = 'var(--text-body)';
      if (mScore >= 80 || isLoc) {
        ratingBadge = '🌟 Đại Cát • Bội Thu';
        ratingColor = '#15803d';
      } else if (mScore >= 72 || isQuyen || isKhoa) {
        ratingBadge = '✨ Hanh Thông • Thuận Lợi';
        ratingColor = '#0f766e';
      } else if (mScore < 65 || isKy) {
        ratingBadge = '⚠️ Cẩn Trọng • Giữ Tiền';
        ratingColor = '#dc2626';
      }

      let focusTip = '';
      if (isLoc) {
        focusTip = 'Tháng nhận Lưu Hóa Lộc năm 2026: Dòng tiền dồi dào, phúc lộc mở ra, rất thuận lợi để khai trương, chốt giao dịch lớn hoặc thu hồi công nợ.';
      } else if (isKy) {
        focusTip = 'Tháng gặp Lưu Hóa Kỵ năm 2026: Cần kiểm soát cảm xúc, cẩn trọng hợp đồng pháp lý, tránh tranh cãi và không nên cho vay mượn tiền.';
      } else if (mPalace.key === 'tai' || mPalace.key === 'quan') {
        focusTip = `Tháng hội tụ tại cung ${mPalace.name}: Trọng tâm đổ dồn vào công việc và tài chính; hãy chủ động hành động để nắm bắt cơ hội thăng tiến.`;
      } else if (mPalace.key === 'the') {
        focusTip = 'Tháng ngự tại cung Phu Thê: Gia đạo và tình cảm là điểm sáng; hãy cùng bạn đời chia sẻ kế hoạch tài chính để thêm phần gắn kết.';
      } else if (mPalace.key === 'di') {
        focusTip = 'Tháng ngự tại cung Thiên Di: Rất vượng xuất hành, đi công tác xa, mở rộng quan hệ đối ngoại và tìm kiếm đối tác mới.';
      } else if (mPalace.key === 'tat') {
        focusTip = 'Tháng ngự tại cung Tật Ách: Cần chú ý nghỉ ngơi, giữ ấm cơ thể, ăn uống lành mạnh hoặc làm việc thiện để giải trừ tai ách.';
      } else {
        focusTip = `Tháng vận khí êm đềm tại cung ${mPalace.name}, thích hợp duy trì sự ổn định và tích lũy nội lực bền vững.`;
      }

      months12List.push({
        monthNum: m,
        canChi: `${CAN_THANG_2026[m - 1]} ${CHI_THANG_2026[m - 1]}`,
        solarRange: SOLAR_RANGE_2026[m - 1],
        palaceName: mPalace.name,
        palaceChi: mPalace.chi,
        starsStr: mPalace.chinhTinh.map(s => s.name).join(', ') || 'Vô Chính Diệu',
        goodStr: mPalace.phuTinhTot.slice(0, 3).map(s => s.name).join(', ') || 'Bình hòa',
        badStr: mPalace.phuTinhXau.slice(0, 2).map(s => s.name).join(', ') || 'Ít sát tinh',
        score: Math.min(98, Math.max(50, mScore + (isLoc ? 8 : (isKy ? -8 : 0)))),
        ratingBadge,
        ratingColor,
        isLoc,
        isQuyen,
        isKhoa,
        isKy,
        focusTip
      });
    }

    const luuNguyetMod = {
      id: 'tuvi-mod-luunguyet',
      tabLabel: '📅 9. Lịch 12 Tháng Lưu Nguyệt 2026',
      title: '📅 Chuyên Đề 9: Lịch Vận Hạn 12 Tháng Âm Lịch Năm 2026 (Bính Ngọ) Thuần Tử Vi',
      badge: `Khởi Tháng Giêng tại Cung ${palaces[thang1ChiIdx].name} (${palaces[thang1ChiIdx].chi}) • 12 Tháng Vận Khí`,
      easySummary: `Muốn biết **tháng nào nên chốt hợp đồng lớn, tháng nào nên giữ tiền phòng thủ**, bạn chỉ cần nhìn vào **Lịch 12 Tháng Lưu Nguyệt** này. Hệ thống tính đúng điểm rơi của từng tháng âm lịch năm 2026 lên bàn lá số của bạn, kết hợp **Lưu Tứ Hóa năm Bính (Đồng Lộc, Cơ Quyền, Xương Khoa, Liêm Kỵ)** để đưa ra dự báo chuẩn xác và thiết thực nhất!`,
      months12List,
      thang1ChiName: palaces[thang1ChiIdx].chi
    };

    // =========================================================================
    // CHUYÊN ĐỀ 10: CUNG NÔ BỘC • QUẢN TRỊ NHÂN SỰ & THU DỤNG QUÝ NHÂN
    // =========================================================================
    const noP = palaces.find(p => p.key === 'no') || palaces[(menhChiIdx + 7) % 12];
    const noMainStars = noP.chinhTinh.map(s => s.name);
    const noGoodStars = noP.phuTinhTot.map(s => s.name);
    const noBadStars = noP.phuTinhXau.map(s => s.name);
    const noHasBetrayal = noBadStars.some(s => ['Địa Không', 'Địa Kiếp', 'Hóa Kỵ', 'Kình Dương', 'Đà La', 'Đại Hao', 'Thiên Hình', 'Thiên Riêu'].includes(s)) || noP.tuHoa.some(h => h.short === 'Kỵ');

    let hrArchetype = '';
    let hrRecruitTip = '';
    if (noMainStars.some(s => ['Tử Vi', 'Thiên Phủ', 'Thiên Tướng', 'Vũ Khúc'].includes(s))) {
      hrArchetype = 'Mẫu nhân sự / đối tác đĩnh đạc, tính kỷ luật cao, trọng chữ tín và có năng lực quản lý bài bản.';
      hrRecruitTip = 'Cần giao quyền rõ ràng, tôn trọng thể diện và tưởng thưởng xứng đáng theo KPI minh bạch. Họ phù hợp nắm giữ các vị trí quản lý vận hành, tài chính hoặc phó tướng thân cận.';
    } else if (noMainStars.some(s => ['Thất Sát', 'Phá Quân', 'Tham Lang'].includes(s))) {
      hrArchetype = 'Mẫu nhân sự thực chiến, xông xáo, máu lửa, dám xông pha thị trường mới và chấp nhận cạnh tranh.';
      hrRecruitTip = 'Thích hợp giao nhiệm vụ bán hàng, mở rộng chi nhánh, khai phá thị trường mới hoặc dự án cấp tốc. Cần cơ chế hoa hồng hấp dẫn và giám sát tiến độ thực tế thường xuyên.';
    } else if (noMainStars.some(s => ['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'].includes(s))) {
      hrArchetype = 'Mẫu nhân sự trung thành, tỉ mỉ, hiền hậu, có chiều sâu chuyên môn kỹ thuật hoặc nghiên cứu.';
      hrRecruitTip = 'Phù hợp làm việc hành chính, nghiên cứu R&D, chăm sóc khách hàng, kế toán hoặc vận hành hậu cần. Họ cần môi trường làm việc nhân văn, hòa đồng và ổn định lâu dài.';
    } else if (noMainStars.some(s => ['Cự Môn', 'Thái Dương'].includes(s))) {
      hrArchetype = 'Mẫu nhân sự hoạt ngôn, giao tiếp tốt, có tư duy phản biện và năng khiếu truyền thông đối ngoại.';
      hrRecruitTip = 'Hợp làm marketing, quan hệ công chúng, tư vấn pháp lý, bán lẻ hoặc đàm phán thương mại. Cần tạo không gian để họ phát huy ý tưởng và tiếng nói trước công chúng.';
    } else {
      hrArchetype = 'Đội ngũ cộng sự linh hoạt, đa dạng nhưng dễ biến động theo hoàn cảnh ("Nô Vô Chính Diệu").';
      hrRecruitTip = 'Bạn nên xây dựng quy trình làm việc chuẩn mực (SOP) để bất kỳ nhân sự nào thay thế cũng vận hành trơn tru; tránh phụ thuộc tuyệt đối vào một cá nhân duy nhất.';
    }

    const noBocMod = {
      id: 'tuvi-mod-noboc',
      tabLabel: '👥 10. Quản Trị Nhân Sự & Cung Nô Bộc',
      title: '👥 Chuyên Đề 10: Quản Trị Nhân Sự & Thu Dụng Quý Nhân (Giải Mã Cung Nô Bộc Hiện Đại)',
      badge: `Cung Nô Bộc tại ${noP.can} ${noP.chi} • ${noMainStars.join(', ') || 'Vô Chính Diệu'}`,
      easySummary: `Trong xã hội hiện đại, **Cung Nô Bộc** không còn là "người hầu kẻ hạ" như thời phong kiến, mà chính là **Bạn Bè, Cấp Dưới, Nhân Viên, Đối Tác Cổ Đông và Tệp Khách Hàng / Người Theo Dõi** của bạn! Biết cách đọc cung Nô Bộc sẽ giúp bạn chọn đúng người phò tá, phòng ngừa thất thoát tài chính và biến đối tác thành quý nhân trợ lực.`,
      noP,
      noMainStars,
      noGoodStars,
      noBadStars,
      hrArchetype,
      hrRecruitTip,
      noHasBetrayal,
      betrayalAdvice: noHasBetrayal
        ? '⚠️ Cung Nô Bộc có sao Sát/Hao hoặc Kỵ: Bạn rất tốt tính nhưng dễ bị bạn bè, đối tác hoặc nhân sự làm thất thoát tiền của. Nguyên tắc vàng: "Tiền bạc phân minh, sổ sách rõ ràng, không để một người nắm cả đầu vào lẫn đầu ra tài chính".'
        : '✅ Cung Nô Bộc hòa nhã, ít sát tinh: Bạn có duyên quy tụ được những cộng sự đáng tin cậy; đối xử chân thành và công bằng về quyền lợi sẽ giúp bạn xây dựng được đội ngũ trung thành dài lâu.'
    };

    // =========================================================================
    // CHUYÊN ĐỀ 11: MA TRẬN ĐIỂM NÓNG (HOTSPOTS): TOP 2 "MỎ VÀNG" & 1 "HUYỆT ĐẠO NHẠY CẢM"
    // =========================================================================
    const palaceRankList = palaces.map(p => {
      let score = scorePalaceQuality(p);
      if (p.tuHoa.some(h => h.short === 'Lộc')) score += 12;
      if (p.tuHoa.some(h => h.short === 'Quyền')) score += 8;
      if (p.tuHoa.some(h => h.short === 'Khoa')) score += 6;
      if (p.phuTinhTot.some(s => s.name === 'Lộc Tồn')) score += 10;
      if (p.tuHoa.some(h => h.short === 'Kỵ')) score -= 12;
      if (p.tuanTriet.length > 0) score -= 6;
      return { palace: p, score };
    }).sort((a, b) => b.score - a.score);

    const gold1 = palaceRankList[0].palace;
    const gold2 = palaceRankList[1].palace;
    const sensitiveP = palaceRankList[palaceRankList.length - 1].palace;

    const hotspotsMod = {
      id: 'tuvi-mod-hotspots',
      tabLabel: '🎯 11. Top Mỏ Vàng & Huyệt Nhạy Cảm',
      title: '🎯 Chuyên Đề 11: Ma Trận Điểm Nóng (Hotspots) — Top 2 "Mỏ Vàng" & 1 "Huyệt Đạo Nhạy Cảm"',
      badge: `Mỏ Vàng #1: Cung ${gold1.name} • Mỏ Vàng #2: Cung ${gold2.name} • Huyệt Nhạy Cảm: Cung ${sensitiveP.name}`,
      easySummary: `Thay vì phải đọc dàn trải cả 12 cung, ma trận này lọc ra ngay **2 đòn bẩy lớn nhất** giúp bạn giàu có, thăng tiến nhanh nhất và **1 điểm yếu chí tử** cần che chắn, bảo hiểm để cuộc đời không bao giờ bị gãy đổ!`,
      gold1: {
        palace: gold1,
        title: `🏆 Mỏ Vàng Số 1: Cung ${gold1.name} (${gold1.can} ${gold1.chi})`,
        stars: gold1.chinhTinh.map(s => s.name).join(', ') || 'Vô Chính Diệu đắc Cát tinh',
        actionTip: `Đây là lĩnh vực được "Trời ban phước lành" lớn nhất lá số. Bạn chỉ cần dành 20% công sức vào phương diện **${gold1.sub}** là sẽ thu về 80% thành quả. Hãy ưu tiên nguồn vốn, thời gian và sự nghiệp xoay quanh cung này!`
      },
      gold2: {
        palace: gold2,
        title: `🥈 Mỏ Vàng Số 2: Cung ${gold2.name} (${gold2.can} ${gold2.chi})`,
        stars: gold2.chinhTinh.map(s => s.name).join(', ') || 'Vô Chính Diệu đắc Cát tinh',
        actionTip: `Kênh trợ lực đắc lực thứ hai trong cuộc đời bạn. Phương diện **${gold2.sub}** giúp bạn nhân đôi quy mô tài sản và mở ra nhiều cơ hội quý nhân bất ngờ.`
      },
      sensitiveP: {
        palace: sensitiveP,
        title: `🛡️ Huyệt Đạo Nhạy Cảm Cần Bảo Vệ: Cung ${sensitiveP.name} (${sensitiveP.can} ${sensitiveP.chi})`,
        stars: sensitiveP.chinhTinh.map(s => s.name).join(', ') || 'Tọa nhiều thử thách',
        warningTip: `Đây là nơi dễ hao tổn năng lượng, phát sinh trục trặc hoặc khiến bạn trăn trở nhiều nhất. **Chiến lược hóa giải:** Đừng đặt kỳ vọng quá hoàn hảo ở phương diện **${sensitiveP.sub}**; hãy chủ động mua bảo hiểm, làm việc minh bạch và dùng Dụng Thần Bát Tự để bọc lót an toàn.`
      }
    };

    // =========================================================================
    // CHUYÊN ĐỀ 12: CẨM NANG CHUYỂN HÓA LỤC SÁT TINH ("HÓA SÁT VI QUYỀN")
    // =========================================================================
    const satStarNames = ['Địa Không', 'Địa Kiếp', 'Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh'];
    const mySatStars = [];
    satStarNames.forEach(sName => {
      const p = findStarPalace(sName);
      if (p) {
        mySatStars.push({ name: sName, palaceName: p.name, palaceChi: p.chi, isCore: [menhP.chiIdx, thanP.chiIdx, quanP.chiIdx, taiP.chiIdx, diP.chiIdx].includes(p.chiIdx) });
      }
    });

    const hoaSatMod = {
      id: 'tuvi-mod-hoasat',
      tabLabel: '⚔️ 12. Chuyển Hóa Lục Sát Tinh',
      title: '⚔️ Chuyên Đề 12: Cẩm Nang Chuyển Hóa Lục Sát Tinh — Thuần Hóa Hung Sát Thành Quyền Lực ("Hóa Sát Vi Quyền")',
      badge: `Đã định vị ${mySatStars.length} Sát Tinh trong lá số • Góc nhìn thực chiến hiện đại`,
      easySummary: `Người xưa hay nhìn Sát Tinh bằng ánh mắt e ngại, nhưng trong thời hiện đại, **Sát Tinh chính là "Động cơ phản lực"** tạo nên những bậc thầy tiên phong, những nhà cải cách và những doanh nhân dám nghĩ dám làm! Cẩm nang này giúp bạn gạt bỏ nỗi sợ hãi, biến Sát Tinh thành vũ khí sắc bén giúp bạn vượt qua mọi nghịch cảnh.`,
      mySatStars,
      principles: [
        {
          pair: '🌪️ Bộ Địa Không & Địa Kiếp (Đột Phá & Trực Giác Thiên Tài Thời Đại 4.0)',
          nature: 'Không chấp nhận lối mòn cũ, ghét sự gò bó hành chính, có trực giác siêu nhạy bén và tư duy phá cách.',
          superpower: 'Cực kỳ phù hợp với: Công nghệ thông tin, lập trình viên/AI, thương mại điện tử, sáng tạo nội dung, nghệ thuật độc lạ hoặc kinh doanh mạo hiểm có quản trị rủi ro.',
          remedy: 'Khi có Không Kiếp: Không đầu tư dàn trải theo cảm tính; hãy biến ý tưởng táo bạo thành sản phẩm thực tế và chốt lời an toàn định kỳ.'
        },
        {
          pair: '⚔️ Bộ Kình Dương & Đà La (Thanh Kiếm Quyết Đoán & Chiếc Mỏ Neo Kiên Cường)',
          nature: 'Kình Dương chủ về sự dũng cảm, máu lửa, dám xông pha đầu sóng ngọn gió; Đà La chủ về sức bền, tính lì lợm và sự cẩn trọng kiên định.',
          superpower: 'Cực kỳ phù hợp với: Cơ khí chính xác, kỹ thuật cao, bác sĩ phẫu thuật, kiểm toán viên, luật gia tranh tụng, xử lý khủng hoảng hoặc điều hành trong môi trường kỷ luật thép.',
          remedy: 'Học cách kiềm chế sự nóng nảy (Kình Dương) và buông bỏ sự dằn vặt suy nghĩ quá nhiều (Đà La); lấy chuyên môn sâu làm khiên chắn vững chắc nhất.'
        },
        {
          pair: '🔥 Bộ Hỏa Tinh & Linh Tinh (Tốc Độ Thực Thi Chớp Nhoáng & Ngọn Lửa Khởi Nghiệp)',
          nature: 'Phản ứng nhanh như chớp, hành động quyết liệt, có sức bùng nổ mạnh mẽ khi gặp đúng thời cơ.',
          superpower: 'Cực kỳ phù hợp với: Đầu tư ngắn hạn, truyền thông sự kiện, dịch vụ giải trí, quảng cáo, thể thao hoặc kinh doanh chuỗi có tốc độ tăng trưởng cao.',
          remedy: 'Tránh những quyết định bộc phát lúc tức giận; luôn ngủ đủ giấc, giữ tâm thái bình hòa và lập kế hoạch dự phòng trước khi hành động.'
        }
      ]
    };

    // =========================================================================
    // CHUYÊN ĐỀ 13: TỬ VI SYNASTRY — SO SÁNH PHU THÊ & ĐỐI TÁC THEO 12 CON GIÁP
    // =========================================================================
    const ALL_12_ANIMALS = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
    const synastryList = ALL_12_ANIMALS.map(animalChi => {
      const matchP = palaces.find(p => p.chi === animalChi) || palaces[0];
      const pScore = scorePalaceQuality(matchP);
      const isTamHopMenh = [(menhChiIdx)%12, (menhChiIdx+4)%12, (menhChiIdx+8)%12].includes(matchP.chiIdx);
      const isXungMenh = (menhChiIdx + 6) % 12 === matchP.chiIdx;
      const hasLoc = matchP.tuHoa.some(h => h.short === 'Lộc') || matchP.phuTinhTot.some(s => s.name === 'Lộc Tồn');
      const hasKy = matchP.tuHoa.some(h => h.short === 'Kỵ');

      let fitRating = '✨ Thuận Lợi • Đồng Hành Tốt';
      let fitColor = '#0f766e';
      if (hasLoc || (isTamHopMenh && pScore >= 78)) {
        fitRating = '🌟 Quý Nhân • Kích Tài Lộc';
        fitColor = '#15803d';
      } else if (hasKy || (isXungMenh && pScore < 65)) {
        fitRating = '⚠️ Cần Nhường Nhịn • Rõ Ràng Tài Chính';
        fitColor = '#b45309';
      }

      let synAdvice = '';
      if (matchP.key === 'the') {
        synAdvice = 'Người tuổi này rơi đúng vào cung Phu Thê của bạn: Duyên tiền định sâu đậm, rất dễ gắn kết thành vợ chồng son sẻ.';
      } else if (matchP.key === 'tai' || matchP.key === 'quan') {
        synAdvice = `Người tuổi này rơi vào cung ${matchP.name}: Là đối tác làm ăn lý tưởng, giúp kích hoạt công danh và tài lộc nở rộ.`;
      } else if (matchP.key === 'menh' || matchP.key === 'than') {
        synAdvice = 'Người tuổi này hiểu rõ tâm can và lý tưởng sống của bạn, dễ trở thành tri kỷ đồng hành suốt đời.';
      } else if (matchP.key === 'dien') {
        synAdvice = 'Hợp tác cùng người tuổi này rất có duyên mua bán đất đai, nhà cửa và tích lũy tài sản cố định bền vững.';
      } else if (matchP.key === 'phuc') {
        synAdvice = 'Người tuổi này mang lại sự an yên tinh thần và phúc ấm cho gia đình bạn.';
      } else {
        synAdvice = `Rơi vào cung ${matchP.name} (${matchP.chi}): Hãy đối xử chân thành, rõ ràng về mặt phân công trách nhiệm để đôi bên cùng có lợi.`;
      }

      return {
        animal: animalChi,
        palaceName: matchP.name,
        palaceChi: matchP.chi,
        starsStr: matchP.chinhTinh.map(s => s.name).join(', ') || 'Vô Chính Diệu',
        fitRating,
        fitColor,
        synAdvice
      };
    });

    const synastryMod = {
      id: 'tuvi-mod-synastry',
      tabLabel: '🪞 13. Tử Vi Synastry (12 Con Giáp)',
      title: '🪞 Chuyên Đề 13: Tử Vi Synastry — So Sánh Tương Hợp Phu Thê & Đối Tác Theo 12 Con Giáp',
      badge: `Cung Phu Thê tại ${phoiP.chi} • Cung Quan Lộc tại ${quanP.chi} • Tra Cứu 12 Con Giáp`,
      easySummary: `Bạn muốn biết **người yêu, vợ/chồng hoặc đối tác làm ăn tuổi gì sẽ hợp nhất với mình**? Theo bí truyền Tử Vi, người sinh năm nào sẽ "đáp thẳng" vào cung Địa Chi đó trên bàn lá số của bạn! Bảng tra cứu dưới đây giải mã chính xác tuổi nào mang lại Hóa Lộc, tuổi nào là tri kỷ và tuổi nào cần sự nhường nhịn rõ ràng.`,
      synastryList,
      theP: phoiP
    };

    // =========================================================================
    // CHUYÊN ĐỀ 14: "KÉT SẮT TÀI CHÍNH" & PHÂN BỔ DANH MỤC ĐẦU TƯ THEO MỆNH LÝ
    // =========================================================================
    const baziDung1 = bazi?.schools?.phuUc?.dungSingle || bazi?.schools?.phuUc?.dungThan?.[0] || 'Kim';
    const baziHy1 = bazi?.schools?.phuUc?.hySingle || bazi?.schools?.phuUc?.hyThan?.[0] || 'Thổ';
    const baziKy1 = bazi?.schools?.phuUc?.kySingle || bazi?.schools?.phuUc?.kyThan?.[0] || 'Hỏa';

    let pctBds = 35;
    let pctTech = 25;
    let pctGold = 20;
    let pctCash = 10;
    let pctGreen = 10;

    if (baziDung1 === 'Thổ' || baziHy1 === 'Thổ') { pctBds += 5; pctTech -= 5; }
    if (baziDung1 === 'Hỏa' || baziHy1 === 'Hỏa') { pctTech += 5; pctGold -= 5; }
    if (baziDung1 === 'Kim' || baziHy1 === 'Kim') { pctGold += 5; pctCash -= 5; }
    if (baziDung1 === 'Mộc' || baziHy1 === 'Mộc') { pctGreen += 5; pctTech -= 5; }
    if (baziDung1 === 'Thủy' || baziHy1 === 'Thủy') { pctCash += 5; pctBds -= 5; }

    const assetAllocList = [
      {
        name: '🏛️ Bất Động Sản & Đất Đai (Hành Thổ)',
        pct: pctBds,
        color: '#b45309',
        target: 'Đất nền, nhà phố, căn hộ có sổ hồng, kho bãi hoặc BĐS dòng tiền cho thuê',
        role: 'Lớp móng neo giữ tài sản gốc, chống lạm phát và tích lũy thặng dư dài hạn bền vững.'
      },
      {
        name: '🔥 Cổ Phiếu Tăng Trưởng, AI & Đổi Mới Sáng Tạo (Hành Hỏa)',
        pct: pctTech,
        color: '#dc2626',
        target: 'Cổ phiếu công nghệ, AI, năng lượng xanh, quỹ ETF tăng trưởng, dự án sáng tạo',
        role: 'Lớp đòn bẩy gia tăng quy mô vốn nhanh trong chu kỳ kinh tế thuận lợi.'
      },
      {
        name: '🪙 Vàng Miếng & Trái Phiếu Phòng Thủ (Hành Kim)',
        pct: pctGold,
        color: '#d97706',
        target: 'Vàng miếng SJC, vàng nhẫn tích lũy, trái phiếu chính phủ bảo chứng',
        role: 'Két sắt bảo hiểm thanh khoản cao, sẵn sàng bung vốn khi thị trường chiết khấu sâu.'
      },
      {
        name: '🌊 Tiền Mặt Dự Phòng & Dòng Tiền Thương Mại (Hành Thủy)',
        pct: pctCash,
        color: '#0284c7',
        target: 'Tiền gửi ngân hàng kỳ hạn linh hoạt 3–6 tháng, vốn lưu động kinh doanh',
        role: 'Van an toàn chi phí sinh hoạt khẩn cấp và nắm bắt cơ hội chớp nhoáng.'
      },
      {
        name: '🌿 Giáo Dục, Y Tế & Nông Nghiệp Xanh (Hành Mộc)',
        pct: pctGreen,
        color: '#16a34a',
        target: 'Đầu tư nâng cấp năng lực chuyên môn, bảo hiểm sức khỏe, mô hình bền vững',
        role: 'Khoản đầu tư có tỷ suất sinh lời vô tận cho chính nội lực và thế hệ kế cận.'
      }
    ];

    const hasNoBocLeak = noBocP.phuTinhXau.some(s => ['Địa Không', 'Địa Kiếp', 'Hóa Kỵ', 'Kình Dương', 'Đà La', 'Đại Hao', 'Tiểu Hao'].includes(s.name)) || noBocP.tuHoa.some(h => h.short === 'Kỵ');
    const hasSpeculationLeak = [menhP, taiP].some(p => p.phuTinhXau.some(s => ['Địa Không', 'Địa Kiếp', 'Hỏa Tinh', 'Linh Tinh'].includes(s.name)));
    const hasEmotionLeak = [menhP, thanP, taiP].some(p => p.chinhTinh.some(s => ['Tham Lang', 'Liêm Trinh'].includes(s.name)) || p.phuTinhTot.some(s => ['Đào Hoa', 'Hồng Loan'].includes(s.name)));
    const hasKinLeak = huynhP.phuTinhXau.length >= 2 || huynhP.tuHoa.some(h => h.short === 'Kỵ');

    const wealthLeaksList = [
      {
        leakName: '1. Rò rỉ qua Nô Bộc (Bạn bè vay mượn, đối tác thất thoát, nhân sự thiếu trung thực)',
        isHighRisk: hasNoBocLeak,
        statusBadge: hasNoBocLeak ? '⚠️ Nguy Cơ Cao' : '✅ An Toàn',
        statusColor: hasNoBocLeak ? '#dc2626' : '#16a34a',
        remedy: 'Tuyệt đối không đứng tên bảo lãnh nợ giùm ai; hợp đồng cổ đông phải có điều khoản kiểm toán độc lập và phân quyền duyệt chi rõ ràng.'
      },
      {
        leakName: '2. Rò rỉ qua Đầu Cơ Nóng & Đòn Bẩy Cao (Bốc đồng lướt sóng, nghe tin đồn, FOMO)',
        isHighRisk: hasSpeculationLeak,
        statusBadge: hasSpeculationLeak ? '⚠️ Cảnh Báo Nóng' : '✅ Tâm Lý Vững',
        statusColor: hasSpeculationLeak ? '#dc2626' : '#16a34a',
        remedy: 'Nói không với đòn bẩy margin quá cao; không dồn hết vốn vào một mã duy nhất; luôn cài lệnh cắt lỗ (stop-loss) tự động để bảo toàn vốn gốc.'
      },
      {
        leakName: '3. Rò rỉ qua Chi Tiêu Cảm Xúc & Thể Diện Hào Nhoáng (Mua sắm bốc đồng, tiệc tùng)',
        isHighRisk: hasEmotionLeak,
        statusBadge: hasEmotionLeak ? '⚠️ Cần Tiết Chế' : '✅ Kỷ Luật Tốt',
        statusColor: hasEmotionLeak ? '#b45309' : '#16a34a',
        remedy: 'Quy tắc 72 giờ: Khi muốn chi khoản tiền lớn cho đồ xa xỉ không thiết yếu, đợi đúng 3 ngày; nếu sau 3 ngày vẫn thấy thật sự cần thiết mới xuất tiền.'
      },
      {
        leakName: '4. Rò rỉ vì Gánh Vác & Hỗ Trợ Người Thân Quá Sức (Chi tiền gánh nợ thay)',
        isHighRisk: hasKinLeak,
        statusBadge: hasKinLeak ? '⚠️ Gánh Nặng Lục Thân' : '✅ Bình Hòa',
        statusColor: hasKinLeak ? '#b45309' : '#16a34a',
        remedy: 'Hỗ trợ người thân bằng cách trao "cần câu cơm" (cơ hội, kỹ năng, định hướng), tránh việc cho tiền mặt đều đặn hoặc gánh vác nợ thay vô điều kiện.'
      }
    ];

    const assetAllocMod = {
      id: 'tuvi-mod-assetalloc',
      tabLabel: '🪙 14. Két Sắt & Danh Mục Đầu Tư',
      title: '🪙 Chuyên Đề 14: "Két Sắt Tài Chính" & Phân Bổ Danh Mục Đầu Tư Theo Mệnh Lý',
      badge: `Dụng Thần: ${baziDung1} • Hỷ Thần: ${baziHy1} • Cung Tài tại ${taiP.chi}`,
      easySummary: `Muốn giữ được tiền bền vững, bạn không thể để tất cả trứng vào một giỏ hay đầu tư theo cảm tính. Thuật toán kết hợp **Dụng Thần Bát Tự** và **Bộ Sao Tài Bạch – Điền Trạch Tử Vi** để thiết kế **Tỷ trọng Danh mục Đầu tư 5 Lớp**, đồng thời chẩn đoán chính xác **Lỗ hổng làm bạn hay bị rò rỉ tiền** nhất để chủ động khóa van tài chính!`,
      assetAllocList,
      wealthLeaksList,
      lockboxRules: [
        '🔐 Nguyên tắc 60/30/10: Cứ 10 đồng lợi nhuận tạo ra, rút ngay 6 đồng chuyển sang tài sản khó thanh khoản (Đất đai hoặc Vàng), 3 đồng tái đầu tư vào công việc, chỉ để 1 đồng cho chi tiêu cá nhân.',
        '🔐 Khóa van thanh khoản: Giữ phần lớn tài sản ở các hình thức có độ trễ mua bán (bất động sản, vàng gửi két) để ngăn cơn bốc đồng rút ruột vốn đầu tư.',
        '🔐 Quỹ bình an 6 tháng: Luôn duy trì quỹ dự phòng khẩn cấp bằng tiền gửi ngân hàng tương đương 6 tháng chi phí tối thiểu trước khi tham gia bất kỳ kênh đầu tư mạo hiểm nào.'
      ]
    };

    // =========================================================================
    // CHUYÊN ĐỀ 15: BỘ MÔ PHỎNG KỊCH BẢN VẬN MỆNH (WHAT-IF LIFE SIMULATOR 2026)
    // =========================================================================
    const isQuanStrong = scorePalaceQuality(quanP) >= 72;
    const isDiStrong = scorePalaceQuality(diP) >= 72;
    const isDienStrong = scorePalaceQuality(dienP) >= 75;
    const isNoStrong = scorePalaceQuality(noP) >= 72 && !hasNoBocLeak;

    const whatIfScenarios = [
      {
        scenarioId: 'whatif-startup',
        title: '🏢 Kịch Bản 1: "Nghỉ việc để ra ngoài Khởi Nghiệp / Lập Doanh Nghiệp Riêng"',
        question: 'Nếu năm 2026 tôi xin nghỉ việc để tự đứng ra làm chủ hoặc mở thương hiệu riêng thì sao?',
        successRate: isQuanStrong ? 86 : 64,
        rateBadge: isQuanStrong ? '🌟 Rất Khả Thi (86%)' : '⚖️ Cần Cân Nhắc (64%)',
        badgeColor: isQuanStrong ? '#15803d' : '#b45309',
        opportunity: 'Được làm chủ định mệnh, giải phóng năng lực sáng tạo và xây dựng nguồn thu nhập không giới hạn trần.',
        risk: 'Áp lực dòng tiền 6 tháng đầu và chi phí cố định; nếu thiếu kỷ luật vận hành dễ bị đuối sức.',
        decisionAdvice: isQuanStrong
          ? 'HÃY TRIỂN KHAI NGAY từ Quý 2/2026: Bạn có thiên thời công danh sáng, nên tập trung vào sản phẩm cốt lõi và kiểm soát chặt dòng tiền.'
          : 'HÃY LÀM BÁN THỜI GIAN (Side-Hustle) trước: Thử nghiệm sản phẩm và có khách hàng trả tiền thực tế trước khi chính thức nộp đơn nghỉ việc.'
      },
      {
        scenarioId: 'whatif-relocate',
        title: '✈️ Kịch Bản 2: "Xuất Ngoại Định Cư / Chuyển Tỉnh Thành Khác / Đi Công Tác Xa"',
        question: 'Nếu tôi chuyển đổi nơi ở, sang thành phố khác lập nghiệp hoặc xuất ngoại năm 2026 thì có tốt không?',
        successRate: isDiStrong ? 88 : 70,
        rateBadge: isDiStrong ? '🌟 Đại Lợi Xuất Hành (88%)' : '✨ Thuận Lợi Cơ Bản (70%)',
        badgeColor: isDiStrong ? '#15803d' : '#0f766e',
        opportunity: 'Cung Thiên Di mở ra quý nhân phương xa, mở rộng tầm nhìn và thoát khỏi những ràng buộc cũ kỹ.',
        risk: 'Thời gian đầu bỡ ngỡ về văn hóa, chi phí thiết lập cuộc sống mới và giấy tờ pháp lý cần chuẩn bị kỹ.',
        decisionAdvice: 'RẤT VƯỢNG ĐỔI MỚI: Càng bước ra biển lớn năng lượng của bạn càng thăng hoa; hãy chủ động kết nối cộng đồng mới từ trước chuyến đi.'
      },
      {
        scenarioId: 'whatif-realestate',
        title: '🏡 Kịch Bản 3: "Xuống Tiền Mua Đất Đai / Căn Hộ Mới Hoặc Xây Sửa Nhà Cửa"',
        question: 'Nếu năm 2026 tôi dồn tiền mua bất động sản hoặc xây cất nhà cửa mới thì sao?',
        successRate: isDienStrong ? 89 : 68,
        rateBadge: isDienStrong ? '🌟 Thời Điểm Vàng (89%)' : '⚠️ Thận Trọng Vốn (68%)',
        badgeColor: isDienStrong ? '#15803d' : '#b45309',
        opportunity: 'Gia tăng tài sản cố định bền vững, an cư lạc nghiệp và tận dụng chu kỳ bất động sản tạo tích lũy lớn.',
        risk: 'Rủi ro pháp lý quy hoạch treo và áp lực trả lãi vay nếu dùng đòn bẩy tài chính quá mức.',
        decisionAdvice: isDienStrong
          ? 'QUYẾT ĐOÁN XUỐNG TIỀN: Cung Điền Trạch vượng khí, ưu tiên bất động sản có sổ đỏ trao tay và vị trí thanh khoản cao.'
          : 'CHỈ NÊN MUA NẾU CÓ SẴN 70% VỐN TỰ CÓ: Tuyệt đối không vay ngân hàng quá 30% giá trị tài sản trong năm nay.'
      },
      {
        scenarioId: 'whatif-partner',
        title: '🤝 Kịch Bản 4: "Chung Vốn Làm Ăn Với Bạn Bè / Cổ Đông Hợp Tác"',
        question: 'Nếu tôi hợp tác làm ăn, góp vốn chung cùng người khác hoặc nhận cổ đông mới năm 2026 thì sao?',
        successRate: isNoStrong ? 82 : 55,
        rateBadge: isNoStrong ? '✨ Hợp Tác Đắc Lợi (82%)' : '⚠️ Rủi Ro Tranh Chấp (55%)',
        badgeColor: isNoStrong ? '#0f766e' : '#dc2626',
        opportunity: 'Cộng hưởng nguồn lực tài chính, mở rộng mạng lưới quan hệ và san sẻ bớt gánh nặng quản lý.',
        risk: 'Nguy cơ bất đồng quan điểm chia lợi nhuận, người làm nhiều người làm ít gây mất hòa khí.',
        decisionAdvice: isNoStrong
          ? 'HỢP TÁC VỚI HỢP ĐỒNG MINH BẠCH: Phân chia rõ ràng trách nhiệm KPI và cơ chế thoái vốn trước khi nhận tiền.'
          : 'NÊN GIỮ QUYỀN TỰ CHỦ 100%: Năm nay không lợi về hợp tác góp vốn chung; thà đi một mình chậm mà chắc còn hơn phát sinh xung đột nội bộ.'
      },
      {
        scenarioId: 'whatif-stay',
        title: '🛡️ Kịch Bản 5: "Duy Trì Vị Trí Hiện Tại, Tập Trung Củng Cố Nội Lực & Học Chuyên Sâu"',
        question: 'Nếu tôi không làm việc gì xáo trộn lớn, chỉ tập trung làm tốt công việc hiện tại thì sao?',
        successRate: 92,
        rateBadge: '🌟 An Toàn Tuyệt Đối (92%)',
        badgeColor: '#15803d',
        opportunity: 'Bảo toàn 100% dòng tiền mặt, không bị tác động bởi sóng gió thị trường và nâng cao trình độ cá nhân.',
        risk: 'Cảm giác hơi đơn điệu nếu bạn là người thích phiêu lưu mạo hiểm.',
        decisionAdvice: 'CHIẾN LƯỢC ẨN MÌNH CHỜ THỜI CỰC TỐT: Tận dụng năm nay để học thêm ngoại ngữ, hoàn thành chứng chỉ chuyên môn cao và tối ưu dòng tiền nhàn rỗi.'
      }
    ];

    const whatIfMod = {
      id: 'tuvi-mod-whatif',
      tabLabel: '🎯 15. Mô Phỏng Kịch Bản 2026',
      title: '🎯 Chuyên Đề 15: Bộ Mô Phỏng Kịch Bản Vận Mệnh (What-If Life Simulator 2026)',
      badge: '5 Kịch Bản Lớn Năm Bính Ngọ • Đánh Giá Khả Thi & Rủi Ro',
      easySummary: `Đứng trước năm 2026 với nhiều dự định ấp ủ, bạn thường băn khoăn: **"Liệu mình có nên nhảy việc, mua đất hay chung vốn làm ăn lúc này không?"** Bộ mô phỏng này áp dụng trực tiếp dữ liệu **Lưu Thái Tuế, Lưu Tứ Hóa năm Bính (Đồng Lộc, Cơ Quyền, Xương Khoa, Liêm Kỵ)** và cung chức lá số của bạn để chạy thử nghiệm 5 kịch bản cuộc đời, giúp bạn ra quyết định chuẩn xác nhất!`,
      whatIfScenarios
    };

    // =========================================================================
    // CHUYÊN ĐỀ 16: BẢN ĐỒ SINH HỌC CƠ THỂ & DƯỠNG SINH ĐÔNG Y NGŨ HÀNH
    // =========================================================================
    const tatHasSat = tatP.phuTinhXau.some(s => ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp', 'Hóa Kỵ'].includes(s.name));

    const organList = [
      {
        name: '❤️ Tâm & Hệ Mạch Máu (Hành Hỏa)',
        organs: 'Tim mạch, huyết áp, tuần hoàn máu, chất lượng giấc ngủ',
        level: (baziKy1 === 'Hỏa' || tatHasSat) ? '⚠️ Cần Lưu Ý' : '🟢 Bình Hòa',
        levelColor: (baziKy1 === 'Hỏa' || tatHasSat) ? '#b45309' : '#16a34a',
        signals: 'Dễ hồi hộp khi áp lực, tim đập nhanh, bốc hỏa, khó đi vào giấc ngủ sâu.',
        remedy: 'Bổ sung thực phẩm dưỡng tâm an thần (táo đỏ, hạt sen, kỷ tử, trà tim sen); tránh thức khuya sau 23h và giảm chất kích thích (cà phê đặc, rượu bia).'
      },
      {
        name: '🌿 Can & Hệ Gan Mật (Hành Mộc)',
        organs: 'Gan, túi mật, mắt, hệ gân cốt, khả năng đào thải độc tố',
        level: (baziKy1 === 'Mộc') ? '⚠️ Cần Lưu Ý' : '🟢 Khỏe Mạnh',
        levelColor: (baziKy1 === 'Mộc') ? '#b45309' : '#16a34a',
        signals: 'Dễ khô mỏi mắt khi nhìn màn hình máy tính, hay căng cơ cổ vai gáy, dễ bực bội cáu gắt.',
        remedy: 'Uống trà hoa cúc, ăn nhiều rau xanh lá thẫm (cải xoăn, súp lơ xanh, măng tây); tuyệt đối hạn chế đồ chiên rán dầu mỡ và thức uống có cồn.'
      },
      {
        name: '🌾 Tỳ & Hệ Tiêu Hóa Dạ Dày (Hành Thổ)',
        organs: 'Dạ dày, lá lách, chuyển hóa dinh dưỡng, ruột non, cơ bắp',
        level: (baziKy1 === 'Thổ') ? '⚠️ Cần Lưu Ý' : '🟢 Bình Hòa',
        levelColor: (baziKy1 === 'Thổ') ? '#b45309' : '#16a34a',
        signals: 'Ăn uống dễ đầy hơi trướng bụng, trào ngược nhẹ, cơ thể uể oải sau bữa ăn.',
        remedy: 'Ăn chín uống sôi, nhai kỹ no 8 phần; ăn bổ sung khoai lang, bí đỏ, cháo yến mạch, gừng ấm; tránh ăn quá muộn sau 20h tối.'
      },
      {
        name: '💨 Phế & Hệ Hô Hấp, Làn Da (Hành Kim)',
        organs: 'Phổi, đường hô hấp trên, mũi họng, da dẻ và lỗ chân lông',
        level: (baziKy1 === 'Kim') ? '⚠️ Cần Lưu Ý' : '🟢 Khỏe Mạnh',
        levelColor: (baziKy1 === 'Kim') ? '#b45309' : '#16a34a',
        signals: 'Dễ viêm mũi dị ứng khi thời tiết trở lạnh, da dẻ dễ khô ráp, thỉnh thoảng ho khan.',
        remedy: 'Dưỡng âm nhuận phế bằng củ cải trắng, lê chưng đường phèn, nấm tuyết, nước ngó sen; giữ ấm vùng cổ họng và tập hít thở sâu mỗi sáng.'
      },
      {
        name: '💧 Thận & Hệ Xương Khớp, Tiết Niệu (Hành Thủy)',
        organs: 'Thận, hệ tiết niệu, cột sống thắt lưng, tai, tủy xương và sinh lý',
        level: (baziKy1 === 'Thủy') ? '⚠️ Cần Lưu Ý' : '🟢 Bình Hòa',
        levelColor: (baziKy1 === 'Thủy') ? '#b45309' : '#16a34a',
        signals: 'Dễ mỏi thắt lưng khi ngồi làm việc lâu, tiểu đêm, lạnh bàn tay bàn chân vào mùa đông.',
        remedy: 'Bổ sung thực phẩm màu đen (đậu đen, mè đen, rong biển, mộc nhĩ); ngâm chân nước ấm thảo dược hoặc muối gừng 15 phút trước khi đi ngủ.'
      }
    ];

    const medicalMod = {
      id: 'tuvi-mod-medical',
      tabLabel: '🏥 16. Bản Đồ Sinh Học & Dưỡng Sinh',
      title: '🏥 Chuyên Đề 16: Bản Đồ Sinh Học Cơ Thể & Dưỡng Sinh Đông Y Ngũ Hành (Medical Astrology)',
      badge: `Cung Tật Ách tại ${tatP.chi} (${tatP.chinhTinh.map(s => s.name).join(', ') || 'Vô Chính Diệu'}) • Dưỡng Sinh 5 Tạng`,
      easySummary: `Cổ nhân dạy: **"Thân tâm an lạc thì vạn sự hanh thông"**. Sức khỏe thể chất phản ánh chân thực độ cân bằng Âm Dương Ngũ Hành trong lá số của bạn. Chuyên đề này khám nghiệm toàn diện **5 Hệ Tạng Phủ (Tâm – Can – Tỳ – Phế – Thận)**, chỉ ra cơ quan nào cần ưu tiên chăm sóc sớm và đưa ra thực đơn thực dưỡng Đông Y cùng khung giờ sinh học vàng mỗi ngày.`,
      organList,
      clockGuide: [
        { time: '⏰ 05:00 – 07:00 (Giờ Mão)', meridian: 'Kinh Đại Trường (Ruột Già)', tip: 'Uống 1 cốc nước ấm 300ml ngay sau khi thức dậy để làm sạch ruột và đào thải độc tố tự nhiên.' },
        { time: '⏰ 07:00 – 09:00 (Giờ Thìn)', meridian: 'Kinh Vị (Dạ Dày)', tip: 'Thời điểm dạ dày hấp thu dưỡng chất tốt nhất; hãy ăn bữa sáng đủ đạm và ấm bụng, không bỏ bữa.' },
        { time: '⏰ 11:00 – 13:00 (Giờ Ngọ)', meridian: 'Kinh Tâm (Tim Mạch)', tip: 'Dành 15–20 phút chợp mắt nghỉ trưa để hạ huyết áp, làm dịu thần kinh và nạp lại năng lượng cho tim.' },
        { time: '⏰ 17:00 – 19:00 (Giờ Dậu)', meridian: 'Kinh Thận (Thận & Tủy)', tip: 'Vận động thể thao vừa sức, uống thêm nước ấm bồi bổ thận khí và giải tỏa căng thẳng sau ngày làm việc.' },
        { time: '⏰ 23:00 – 03:00 (Giờ Tý & Sửu)', meridian: 'Kinh Đởm & Can (Gan Mật)', tip: 'Khung giờ bắt buộc phải ngủ say giấc hoàn toàn để gan mật tái tạo máu mới và lọc sạch độc tố trong cơ thể.' }
      ]
    };

    // =========================================================================
    // CHUYÊN ĐỀ 17: LỘ TRÌNH CHIẾN LƯỢC SỰ NGHIỆP & KINH DOANH 5 NĂM (2026 – 2030)
    // =========================================================================
    const quanMainStars = quanP.chinhTinh.map(s => s.name);
    let roleArchetype = {
      title: '👑 Nhà Sáng Lập / Doanh Nhân Tiên Phong (The Founder & Pioneer)',
      badge: 'Thực Chiến • Khai Phá • Dám Nghĩ Dám Làm',
      desc: 'Bạn sinh ra với tố chất của người mở đường, không ngại khó khăn và có khả năng chịu áp lực lớn. Bạn thích tự xây dựng cơ đồ riêng thay vì an phận làm công ăn lương suốt đời.',
      bestPosition: 'Chủ doanh nghiệp, Giám đốc điều hành (CEO), Trưởng dự án đột phá, Nhà đầu tư thiên thần hoặc Tự do thương mại.'
    };

    if (quanMainStars.some(s => ['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Cự Môn'].includes(s))) {
      roleArchetype = {
        title: '📜 Chuyên Gia Độc Lập / Quân Sư Chiến Lược (The Specialist & Strategist)',
        badge: 'Trí Tuệ Sâu • Tư Vấn • Tự Do Chuyên Môn',
        desc: 'Bạn sở hữu chiều sâu chuyên môn xuất sắc, tư duy phân tích nhạy bén và năng lực cố vấn chiến lược. Bạn kiếm tiền bền vững nhất bằng tri thức, chất xám độc quyền và danh tiếng cá nhân.',
        bestPosition: 'Chuyên gia tư vấn cao cấp, Giám đốc R&D/Công nghệ (CTO), Giảng viên/Diễn giả, Luật sư, Bác sĩ hoặc Nhà sáng tạo nội dung có thương hiệu cá nhân lớn.'
      };
    } else if (quanMainStars.some(s => ['Tử Vi', 'Thiên Phủ', 'Thiên Tướng', 'Thái Dương', 'Thiên Lương'].includes(s))) {
      roleArchetype = {
        title: '🏛️ Nhà Điều Hành Quản Trị Hệ Thống (The Executive & System Builder)',
        badge: 'Vận Hành Bài Bản • Xây Dựng Đội Ngũ • Uy Tín Cao',
        desc: 'Bạn có phong thái đĩnh đạc, cái nhìn bao quát và tài năng kết nối nguồn lực con người. Bạn rất giỏi trong việc thiết lập quy trình, quản trị rủi ro và dẫn dắt tổ chức quy mô lớn phát triển ổn định.',
        bestPosition: 'Giám đốc vận hành (COO), Giám đốc tài chính (CFO), Quản lý cấp cao trong tập đoàn lớn hoặc Nhà sáng lập chuỗi kinh doanh bài bản.'
      };
    }

    const fiveYearsRoadmap = [
      {
        year: 2026,
        canChi: 'Bính Ngọ (Thiên Hà Thủy)',
        theme: '🚀 TẤN CÔNG BỨT PHÁ • MỞ CHU KỲ MỚI',
        themeColor: '#15803d',
        score: 87,
        event: 'Khởi đầu chu kỳ 5 năm; Lưu Tứ Hóa năm Bính hội tụ (Đồng Lộc, Cơ Quyền, Xương Khoa, Liêm Kỵ).',
        strategy: 'Tập trung toàn lực vào sản phẩm/dịch vụ cốt lõi; mở rộng tệp khách hàng tiềm năng và tích cực ứng dụng công nghệ để tăng tốc doanh số.'
      },
      {
        year: 2027,
        canChi: 'Đinh Mùi (Thiên Hà Thủy)',
        theme: '⚖️ CỦNG CỐ BỘ MÁY • TỐI ƯU CHI PHÍ',
        themeColor: '#0f766e',
        score: 80,
        event: 'Vận khí êm đềm hơn; thế cục Ngọ - Mùi nhị hợp giúp các mối quan hệ xã hội đi vào chiều sâu.',
        strategy: 'Rà soát lại quy trình vận hành, loại bỏ những kênh đầu tư kém hiệu quả, củng cố đội ngũ nhân sự ruột và tối ưu hóa lợi nhuận thực tế.'
      },
      {
        year: 2028,
        canChi: 'Mậu Thân (Đại Trạch Thổ)',
        theme: '🌊 ĐÒN BẨY QUY MÔ • VẬN ĐỘNG PHƯƠNG XA',
        themeColor: '#0284c7',
        score: 89,
        event: 'Năm đắc Dịch Mã và Thiên Can Mậu sinh Kim; mở ra vận hội giao thương lớn và quý nhân trợ lực.',
        strategy: 'Mạnh dạn mở thêm chi nhánh, hợp tác liên ngành hoặc mở rộng thị trường sang tỉnh thành khác / nước ngoài; dòng tiền gia tăng mạnh.'
      },
      {
        year: 2029,
        canChi: 'Kỷ Dậu (Đại Trạch Thổ)',
        theme: '💰 THU HOẠCH LỢI NHUẬN • CHỐT LỜI AN TOÀN',
        themeColor: '#b45309',
        score: 86,
        event: 'Điểm rơi thu hoạch thành quả từ những dự án đã gieo hạt trong giai đoạn 2026 – 2028.',
        strategy: 'Chốt lời và chuyển hóa lợi nhuận tiền mặt sang tài sản tích lũy cứng (bất động sản hoặc vàng); không mở rộng dàn trải thêm nữa.'
      },
      {
        year: 2030,
        canChi: 'Canh Tuất (Thoa Xuyến Kim)',
        theme: '🛡️ NÂNG TẦM VỊ THẾ • CHUẨN BỊ CHU KỲ MỚI',
        themeColor: '#7c3aed',
        score: 84,
        event: 'Năm kết thúc chu kỳ 5 năm; hoàn thiện đế chế cá nhân và tích lũy nội lực cho thập kỷ kế tiếp.',
        strategy: 'Từng bước chuyển giao công việc vận hành chi tiết cho cấp dưới; tập trung vào vai trò chiến lược, đào tạo và tận hưởng thành tựu bền vững.'
      }
    ];

    const career5yMod = {
      id: 'tuvi-mod-career5y',
      tabLabel: '🚀 17. Lộ Trình Sự Nghiệp 5 Năm',
      title: '🚀 Chuyên Đề 17: Lộ Trình Chiến Lược Sự Nghiệp & Kinh Doanh 5 Năm (2026 – 2030)',
      badge: `${roleArchetype.title.split(' (')[0]} • Kế Hoạch 5 Năm`,
      easySummary: `Thành công lớn không đến từ sự may rủi nhất thời, mà đến từ **kế hoạch chiến lược trung hạn 5 năm** có chuẩn bị kỹ lưỡng. Chuyên đề này giúp bạn xác định chuẩn xác **Mô hình vai trò lãnh đạo tối ưu** phù hợp với thiên bẩm của bạn, đồng thời vạch sẵn thế trận từng năm từ 2026 đến 2030 (năm nào nên **Tấn Công mở rộng**, năm nào nên **Phòng Thủ giữ thành quả**).`,
      roleArchetype,
      fiveYearsRoadmap
    };

    return [
      patternScannerMod,
      phiTinhMod,
      menhThanMod,
      tuviDaiVanMod,
      wealthTombsMod,
      karmaKinMod,
      lifeguardMod,
      realEstateMod,
      luuNguyetMod,
      noBocMod,
      hotspotsMod,
      hoaSatMod,
      synastryMod,
      assetAllocMod,
      whatIfMod,
      medicalMod,
      career5yMod
    ];
  }

  /**
   * 8. BÁCH KHOA TOÀN THƯ VẠN VẬT LOẠI TƯỢNG NGŨ HÀNH (18 LĨNH VỰC ĐỜI SỐNG)
   * Phục vụ tra cứu chi tiết cho Dụng Thần • Hỷ Thần • Nhàn Thần • Kỵ Thần • Cừu Thần
   */
  const FIVE_ELEMENTS_ENCYCLOPEDIA = {
    'Mộc': {
      element: 'Mộc',
      han: '木',
      symbol: '🌳',
      classicName: 'Mộc viết Khúc Trực (Cây cối vươn lên, uốn thẳng sinh sôi)',
      essenceSummary: 'Hành Mộc đại diện cho **sức sống mùa Xuân, sự sinh trưởng, lòng nhân ái, tri thức giáo dục, cây cối thảo mộc và sự khởi đầu vươn lên mạnh mẽ**.',
      domains: [
        {
          id: 'cosmic', group: 'fengshui', icon: '☯️',
          title: '1. Bản Chất Vũ Trụ • Thiên Can • Địa Chi • Bát Quái',
          items: [
            '**Nguyên lý cổ học:** "Mộc viết Khúc Trực" — có tính vươn cao, hướng sáng, mềm dẻo mà kiên cường.',
            '**Thiên Can đại diện:** **Giáp Mộc** (Dương Mộc — Cây đại thụ che chở) & **Ất Mộc** (Âm Mộc — Hoa cỏ, dây leo uyển chuyển).',
            '**Địa Chi đại diện:** **Dần** (Hổ - Dương Mộc đầu xuân), **Mão** (Mèo/Thỏ - Đế vượng Thuần Mộc), **Thìn** (Rồng -Thấp thổ tàng Ất Mộc), **Mùi** (Dê - Mộc khố).',
            '**Quẻ Bát Quái:** Quẻ **Chấn (☳)** (Sấm động, Trưởng nam) và Quẻ **Tốn (☴)** (Gió thuận, Trưởng nữ).'
          ]
        },
        {
          id: 'colors', group: 'lifestyle', icon: '🎨',
          title: '2. Màu Sắc • Ánh Sáng & Tông Thiết Kế',
          items: [
            '**Màu chủ đạo (Bản khí Mộc):** Xanh lá cây, xanh lục bảo (Emerald), xanh rêu, xanh ngọc bích, xanh nõn chuối, xanh cốm, màu gỗ tự nhiên.',
            '**Màu tương sinh (Thủy sinh Mộc):** Xanh dương, xanh nước biển đậm, đen nhánh.',
            '**Ứng dụng trang phục & thương hiệu:** Mặc sơ mi/váy tông xanh lục, xanh mint, xanh rêu hoặc phụ kiện vân gỗ; thiết kế logo có họa tiết lá cây, đường thẳng vươn lên.'
          ]
        },
        {
          id: 'career', group: 'career', icon: '💼',
          title: '3. Công Việc • Ngành Nghề & Lĩnh Vực Kinh Doanh',
          items: [
            '**Giáo dục & Tri thức:** Giáo viên, giảng viên, đào tạo, xuất bản sách, thư viện, văn phòng phẩm, nghiên cứu khoa học xã hội.',
            '**Y dược & Chăm sóc sức khỏe:** Đông y, thảo dược, dược phẩm sinh học, bác sĩ, điều dưỡng, dinh dưỡng thực dưỡng, spa trị liệu tự nhiên.',
            '**Nông - Lâm - Môi trường:** Nông nghiệp công nghệ cao, trồng rừng, hoa cây cảnh, thiết kế cảnh quan sân vườn, gỗ & nội thất gỗ, giấy, dệt may sợi tự nhiên (bông, lanh).',
            '**Từ thiện & Văn hóa:** Công tác xã hội, tôn giáo, văn hóa nghệ thuật truyền thống, nhân sự (HR), tư vấn phát triển con người.'
          ]
        },
        {
          id: 'personality', group: 'career', icon: '🧠',
          title: '4. Tính Cách • Tâm Lý • Phẩm Chất (Ngũ Thường: NHÂN)',
          items: [
            '**Đức tính cốt lõi (Chữ NHÂN):** Nhân từ, bao dung, thương người, thích nâng đỡ kẻ yếu, ngay thẳng chính trực.',
            '**Khi Mộc cân bằng / đắc dụng:** Có chí tiến thủ cao, ham học hỏi, sáng tạo, lạc quan, giao tiếp hòa nhã, có tầm nhìn phát triển dài hạn.',
            '**Khi Mộc quá vượng hoặc suy:** Quá vượng dễ cố chấp, cứng đầu, dễ nổi nóng ("Can hỏa vượng"); quá suy thì thiếu tự tin, hay do dự, thiếu sức bền.',
            '**Thói quen kích hoạt hành Mộc:** Đọc sách mỗi sáng, dậy sớm từ 5h–7h sáng tập thể dục, trồng và chăm sóc cây xanh, làm từ thiện.'
          ]
        },
        {
          id: 'food', group: 'lifestyle', icon: '🥗',
          title: '5. Đồ Ăn • Thực Phẩm • Trái Cây • Đồ Uống (Ngũ Vị: CHUA)',
          items: [
            '**Vị chủ đạo:** **Vị Chua thanh** (đi vào tạng Can/Gan) và các thực phẩm tươi xanh tự nhiên.',
            '**Rau củ & Ngũ cốc:** Các loại rau lá xanh đậm (rau cải bó xôi, bông cải xanh, cải xoăn, rau muống, cần tây, măng tây), đậu xanh, giá đỗ, lúa mì, yến mạch.',
            '**Trái cây & Hạt:** Táo xanh, kiwi, nho xanh, bơ, chanh, cam, bưởi, me, dâu tằm, hạt dẻ cười (pistachio), hạt óc chó.',
            '**Đồ uống & Thảo mộc:** Trà xanh (Matcha/Sencha), trà hoa cúc - kỷ tử, nước ép cần tây/táo xanh, nước chanh mật ong ấm, trà bạc hà.'
          ]
        },
        {
          id: 'animals', group: 'lifestyle', icon: '🐾',
          title: '6. Con Vật • Thú Cưng & Linh Vật Phong Thủy',
          items: [
            '**Con vật đại diện (Địa Chi Dần - Mão):** **Hổ (Cọp)**, **Mèo**, **Thỏ**, cùng các loài động vật ăn cỏ hiền lành (Hươu, Nai, Sóc).',
            '**Thú cưng hợp nuôi:** Nuôi **Mèo** (Mão Mộc) hoặc **Thỏ cảnh** là cách kích hoạt năng lượng Mộc cực kỳ mạnh mẽ và ấm áp trong nhà.',
            '**Linh vật & Biểu tượng:** Tượng Hổ gỗ, Mèo thần tài, Hươu tài lộc, Thanh Long (Rồng xanh phương Đông), tranh Tùng - Hạc hoặc tranh Rừng Trúc.'
          ]
        },
        {
          id: 'plants', group: 'lifestyle', icon: '🌿',
          title: '7. Cây Cối • Hoa Lá & Cảnh Quan Thiên Nhiên',
          items: [
            '**Cây phong thủy để bàn / trong nhà:** Cây Kim Ngân, Kim Tiền, Trầu Bà Đế Vương Xanh, Cây Bàng Singapore, Phú Quý, Trường Sinh, Tre/Trúc cảnh, Tùng La Hán.',
            '**Hoa tươi:** Hoa lan xanh, cẩm tú cầu xanh, hoa cúc xanh, hoa sen trắng-xanh, các bình cắm cành lá tươi (lá bạc hà, khuynh diệp).',
            '**Cảnh quan nạp khí:** Đi dạo công viên nhiều cổ thụ, rừng thông, vườn bách thảo, khu sinh thái đồi chè.'
          ]
        },
        {
          id: 'directions', group: 'fengshui', icon: '🧭',
          title: '8. Phương Hướng • Quốc Gia & Vùng Địa Lý',
          items: [
            '**Phương hướng chủ đạo:** **Chính Đông** (Mão Mộc) và **Đông Nam** (Thìn - Tốn Mộc).',
            '**Ứng dụng chỗ ngồi & giường ngủ:** Quay mặt bàn làm việc hoặc đầu giường về hướng **Đông** hoặc **Đông Nam** để đón sinh khí Mộc.',
            '**Vùng địa lý hợp mệnh:** Các vùng có thảm thực vật xanh tốt, khí hậu ôn hòa, các thành phố nhiều cây xanh hoặc nằm về phía Đông nơi bạn sinh ra.'
          ]
        },
        {
          id: 'numbers', group: 'fengshui', icon: '🔢',
          title: '9. Con Số Hà Đồ - Lạc Thư & Mật Mã Số Học',
          items: [
            '**Số Hà Đồ (Ngũ hành sinh - thành):** Số **3** (Thiên sinh Mộc - Dương Mộc) và Số **8** (Địa thành Mộc - Âm Mộc).',
            '**Số Lạc Thư (Cửu cung Hậu thiên):** Số **3** (Chấn Đông) và Số **4** (Tốn Đông Nam).',
            '**Ứng dụng chọn số:** Ưu tiên số đuôi điện thoại, số tài khoản, tầng chung cư hoặc biển số xe có các cặp **3, 8, 4** (hoặc kết hợp Thủy sinh Mộc là **1, 6**).'
          ]
        },
        {
          id: 'time', group: 'fengshui', icon: '🕰️',
          title: '10. Mùa Trong Năm & Khung Giờ Vàng Trong Ngày',
          items: [
            '**Mùa vượng nhất:** **Mùa Xuân** (Tháng Giêng [Dần], Tháng 2 Âm lịch [Mão], Tháng 3 Âm lịch [Thìn]).',
            '**Khung giờ vàng mỗi ngày:** **Giờ Dần (03:00 – 05:00)** và **Giờ Mão (05:00 – 07:00 sáng)** — bình minh mặt trời mọc ở phương Đông, Mộc khí cực thịnh.',
            '**Năm & Ngày vượng Mộc:** Các năm/ngày có Thiên Can **Giáp, Ất** hoặc Địa Chi **Dần, Mão, Hợi, Mùi**.'
          ]
        },
        {
          id: 'materials', group: 'lifestyle', icon: '💎',
          title: '11. Chất Liệu • Đá Quý • Trang Sức & Vật Phẩm Hộ Thân',
          items: [
            '**Chất liệu chủ đạo:** Gỗ tự nhiên (trầm hương, đàn hương, gỗ sồi), tre, trúc, mây đan, giấy, vải sợi bông (cotton), vải đay/lanh (linen).',
            '**Đá quý & Trang sức:** Ngọc Bích (Jade), Ngọc Phỉ Thúy xanh, Đá Thạch Anh Xanh (Green Aventurine), Đá Peridot, Đá Malachite (Khổng tước thạch), Vòng gỗ Trầm Hương / Huyết Long.',
            '**Vật phẩm mang theo người:** Bút ký vỏ gỗ, sổ tay giấy, vòng tay trầm hương 108 hạt hoặc mặt ngọc bích.'
          ]
        },
        {
          id: 'architecture', group: 'fengshui', icon: '🏠',
          title: '12. Không Gian Sống • Kiến Trúc & Hình Khối',
          items: [
            '**Hình khối đại diện:** **Hình trụ dài, hình chữ nhật đứng**, các đường kẻ sọc thẳng vươn cao như thân cây.',
            '**Khu vực trong ngôi nhà:** Phòng đọc sách (Thư phòng), ban công trồng cây, kệ sách gỗ cao, sàn gỗ ấm cúng.',
            '**Mẹo bài trí kích hoạt Mộc:** Đặt 1 chậu cây xanh tươi tốt ở góc **Đông** hoặc **Đông Nam** phòng khách/bàn làm việc; dùng bàn làm việc bằng gỗ tự nhiên.'
          ]
        },
        {
          id: 'body', group: 'health', icon: '🫀',
          title: '13. Cơ Thể Người • Ngũ Tạng & Cảm Xúc (Đông Y)',
          items: [
            '**Tạng phủ chủ quản:** **Tạng Can (Gan)** và **Phủ Đởm (Mật)**.',
            '**Bộ phận biểu hiện bên ngoài:** Đôi mắt (Khai khiếu ra mắt), Gân cơ - Dây chằng, Móng tay móng chân, Tóc, Hệ thần kinh thực vật.',
            '**Ngũ chí (Cảm xúc):** **Nộ (Sự tức giận)** — giận dữ làm hại Can Mộc; giữ tâm thư thái, bao dung giúp dưỡng Can huyết.'
          ]
        },
        {
          id: 'sports', group: 'health', icon: '🏃',
          title: '14. Môn Thể Thao • Giải Trí • Âm Nhạc & Sở Thích',
          items: [
            '**Thể thao & Vận động:** Đi bộ đường dài trong công viên/rừng (Trekking/Hiking), Yoga kéo giãn gân cơ, Thái Cực Quyền, Khí công, Golf trên sân cỏ xanh, Cầu lông.',
            '**Sở thích & Nghệ thuật:** Đọc sách, viết thư pháp, cắm hoa nghệ thuật (Ikebana), làm vườn (Gardening), chơi nhạc cụ bằng gỗ (Đàn tranh, Guitar gỗ, Sáo trúc, Piano).',
            '**Ngũ âm:** **Âm Giốc** (tiếng sáo trúc, âm thanh mùa xuân trong trẻo thư giãn gan mật).'
          ]
        },
        {
          id: 'letters', group: 'health', icon: '🔤',
          title: '15. Chữ Viết • Bộ Thủ & Cách Đặt Tên / Thương Hiệu',
          items: [
            '**Bộ thủ chữ Hán:** Bộ **Mộc (木)**, Bộ **Thảo (艸/艹)**, Bộ **Trúc (竹)**, Bộ **Hòa (禾)**.',
            '**Tên gọi & Từ vựng mang khí Mộc:** Lâm, Tùng, Bách, Trúc, Mai, Lan, Đào, Cúc, Xuân, Đông, Thanh, Thảo, Mộc, Khôi, Bản, Nhân, Sinh, Phát, Vinh, Hoa, Diệp, Sâm.'
          ]
        },
        {
          id: 'tools', group: 'lifestyle', icon: '📚',
          title: '16. Vật Dụng • Công Cụ & Thiết Bị Đời Sống',
          items: [
            '**Đồ dùng thường nhật:** Sách vở, tủ sách gỗ, bàn ghế gỗ, lược gỗ chải đầu, khung tranh gỗ, tinh dầu thảo mộc (tràm, sả chanh, khuynh diệp, thông), quần áo chất liệu cotton/linen.'
          ]
        },
        {
          id: 'weather', group: 'fengshui', icon: '🌦️',
          title: '17. Thời Tiết • Khí Hậu & Hiện Tượng Tự Nhiên',
          items: [
            '**Khí hậu chủ quản:** **Phong (Gió xuân ấm áp)**, tiết trời ấm áp đâm chồi nảy lộc sau cơn mưa xuân.',
            '**Nạp khí tự nhiên:** Mở cửa sổ đón gió sớm mai từ hướng Đông/Đông Nam từ 5h30–7h30 sáng.'
          ]
        },
        {
          id: 'partner', group: 'career', icon: '🤝',
          title: '18. Quý Nhân & Tuổi Kết Giao Mang Đậm Khí Mộc',
          items: [
            '**Tuổi & Bát tự vượng Mộc:** Người sinh vào mùa Xuân (tháng Dần, Mão, Thìn) hoặc người tuổi **Dần, Mão, Hợi** và người có Thiên Can **Giáp, Ất**.',
            '**Phong thái nhận diện:** Người dáng cao mảnh khảnh, mặt chữ điền hoặc hơi dài, lông mày thanh tú, tính cách nhân hậu, điềm đạm, yêu tri thức.'
          ]
        }
      ]
    },

    'Hỏa': {
      element: 'Hỏa',
      han: '火',
      symbol: '🔥',
      classicName: 'Hỏa viết Viêm Thượng (Ngọn lửa bùng cháy rực rỡ hướng lên cao)',
      essenceSummary: 'Hành Hỏa đại diện cho **ánh sáng Mặt Trời mùa Hạ, nhiệt huyết, lễ nghĩa văn minh, danh tiếng truyền thông, công nghệ điện tử - AI và năng lượng bứt phá rực rỡ**.',
      domains: [
        {
          id: 'cosmic', group: 'fengshui', icon: '☯️',
          title: '1. Bản Chất Vũ Trụ • Thiên Can • Địa Chi • Bát Quái',
          items: [
            '**Nguyên lý cổ học:** "Hỏa viết Viêm Thượng" — bốc lên cao, tỏa sáng, sưởi ấm vạn vật và biểu thị văn minh rực rỡ.',
            '**Thiên Can đại diện:** **Bính Hỏa** (Dương Hỏa — Mặt Trời chói lọi) & **Đinh Hỏa** (Âm Hỏa — Ngọn đèn, ánh nến, vì sao đêm).',
            '**Địa Chi đại diện:** **Tỵ** (Rắn - Khởi đầu mùa Hạ), **Ngọ** (Ngựa - Đế vượng Thuần Hỏa), **Mùi** (Dê - Táo thổ dư khí Hỏa), **Tuất** (Chó - Hỏa khố).',
            '**Quẻ Bát Quái:** Quẻ **Ly (☲)** (Lửa sáng, Mặt trời, Trung nữ, Văn chương lễ giáo).'
          ]
        },
        {
          id: 'colors', group: 'lifestyle', icon: '🎨',
          title: '2. Màu Sắc • Ánh Sáng & Tông Thiết Kế',
          items: [
            '**Màu chủ đạo (Bản khí Hỏa):** Đỏ tươi, đỏ đô (Burgundy), cam rực, hồng (Pink/Rose), tím (Purple/Violet), đỏ san hô.',
            '**Màu tương sinh (Mộc sinh Hỏa):** Xanh lá cây, xanh ngọc lục bảo.',
            '**Ứng dụng ánh sáng & thiết kế:** Dùng đèn ánh sáng vàng ấm (Warm Light) hoặc ánh nắng tự nhiên; thiết kế có điểm nhấn sắc đỏ/cam ấm áp, năng động.'
          ]
        },
        {
          id: 'career', group: 'career', icon: '💼',
          title: '3. Công Việc • Ngành Nghề & Lĩnh Vực Kinh Doanh',
          items: [
            '**Công nghệ cao & Năng lượng:** Trí tuệ nhân tạo (AI), bán dẫn, điện - điện tử, năng lượng mặt trời, dầu khí, nhiệt điện, viễn thông, quang học, nhiếp ảnh.',
            '**Truyền thông, Giải trí & Nghệ thuật:** Marketing, quảng cáo, PR, truyền hình, điện ảnh, sân khấu, KOL/diễn giả, thời trang biểu diễn, tổ chức sự kiện.',
            '**Ẩm thực & Làm đẹp:** Nhà hàng ăn uống, đầu bếp, tiệm bánh nướng, cà phê rang xay, mỹ phẩm, thẩm mỹ viện, chiếu sáng nội thất.',
            '**Tâm lý & Tôn giáo:** Diễn thuyết truyền cảm hứng, tâm lý học, triết học, lễ tân ngoại giao.'
          ]
        },
        {
          id: 'personality', group: 'career', icon: '🧠',
          title: '4. Tính Cách • Tâm Lý • Phẩm Chất (Ngũ Thường: LỄ)',
          items: [
            '**Đức tính cốt lõi (Chữ LỄ):** Lịch sự, trọng lễ nghĩa, tôn trọng phép tắc, hào sảng, nhiệt thành và quang minh chính đại.',
            '**Khi Hỏa cân bằng / đắc dụng:** Năng lượng tích cực cực mạnh, truyền cảm hứng cho đám đông, quyết đoán nhanh, thông minh sáng láng, giàu lòng nhiệt huyết.',
            '**Khi Hỏa quá vượng hoặc suy:** Quá vượng dễ nóng vội, cả thèm chóng chán, bốc đồng; quá suy thì thiếu nhiệt huyết, hay bi quan, ngại xuất hiện trước đám đông.',
            '**Thói quen kích hoạt hành Hỏa:** Tắm nắng sớm 15 phút mỗi ngày, luôn mỉm cười chào hỏi nhiệt thành, bật đèn sáng ấm trong phòng làm việc.'
          ]
        },
        {
          id: 'food', group: 'lifestyle', icon: '🌶️',
          title: '5. Đồ Ăn • Thực Phẩm • Trái Cây • Đồ Uống (Ngũ Vị: ĐẮNG & ẤM)',
          items: [
            '**Vị chủ đạo:** **Vị Đắng thanh** (đi vào tạng Tâm/Tim) cùng các món nấu chín nóng, nướng hoặc thực phẩm sắc đỏ - cam - tím.',
            '**Rau củ & Món ăn:** Khổ qua (mướp đắng), cà chua, ớt chuông đỏ, cà rốt, củ dền đỏ, bắp cải tím, khoai lang tím, đậu đỏ, thịt bò, thịt cừu, các món nướng/áp chảo ấm nóng.',
            '**Trái cây & Hạt:** Táo đỏ (Táo tàu), lựu đỏ, dâu tây, dưa hấu, thanh long đỏ, anh đào (Cherry), hồng đỏ, vải, nhãn, kỷ tử đỏ.',
            '**Đồ uống:** Cà phê nguyên chất, ca cao nóng, trà hồng sâm, trà táo đỏ - kỷ tử, trà hoa hồng, vang đỏ (dùng chừng mực).'
          ]
        },
        {
          id: 'animals', group: 'lifestyle', icon: '🐾',
          title: '6. Con Vật • Thú Cưng & Linh Vật Phong Thủy',
          items: [
            '**Con vật đại diện (Địa Chi Tỵ - Ngọ):** **Ngựa (Mã)**, **Rắn**, **Chim Công (Khổng tước)**, **Phượng Hoàng (Chu Tước)**, **Đại Bàng**, các loài chim có bộ lông rực rỡ.',
            '**Thú cưng & Hình tượng:** Tranh hoặc tượng **Mã Đáo Thành Công (Ngựa phi)**, tượng Chim Phượng Hoàng / Chim Công, hoặc nuôi chim cảnh.',
            '**Linh vật bàn làm việc:** Tượng Tuấn Mã tung vó, Quả cầu đá Thạch Anh Hồng / Đỏ Mã Não.'
          ]
        },
        {
          id: 'plants', group: 'lifestyle', icon: '🌺',
          title: '7. Cây Cối • Hoa Lá & Cảnh Quan Thiên Nhiên',
          items: [
            '**Cây phong thủy sắc đỏ/hồng:** Cây Hồng Môn, Cây Vạn Lộc, Cây Phú Quý lá đỏ, Cây Trạng Nguyên, Cây Đa Búp Đỏ, Cây Phong Lá Đỏ.',
            '**Hoa tươi:** Hoa Hồng đỏ/cam, Hoa Hướng Dương (hoa Mặt Trời), Hoa Mẫu Đơn đỏ, Hoa Đồng Tiền đỏ, Hoa Sen hồng, Hoa Đào.',
            '**Cảnh quan nạp khí:** Bãi biển đầy nắng ấm, vùng nhiệt đới rực rỡ, ngắm bình minh mặt trời mọc.'
          ]
        },
        {
          id: 'directions', group: 'fengshui', icon: '🧭',
          title: '8. Phương Hướng • Quốc Gia & Vùng Địa Lý',
          items: [
            '**Phương hướng chủ đạo:** **Chính Nam** (Ngọ Hỏa — Quẻ Ly).',
            '**Ứng dụng chỗ ngồi & giường ngủ:** Quay bàn làm việc hoặc đầu giường về hướng **Chính Nam**; chọn phòng có cửa sổ đón ánh nắng mặt trời.',
            '**Vùng địa lý hợp mệnh:** Các thành phố/quốc gia ở phương Nam ấm áp quanh năm (như TP.HCM, miền Nam Việt Nam, Singapore, Thái Lan, Úc...).'
          ]
        },
        {
          id: 'numbers', group: 'fengshui', icon: '🔢',
          title: '9. Con Số Hà Đồ - Lạc Thư & Mật Mã Số Học',
          items: [
            '**Số Hà Đồ (Ngũ hành sinh - thành):** Số **2** (Địa sinh Hỏa - Âm Hỏa) và Số **7** (Thiên thành Hỏa - Dương Hỏa).',
            '**Số Lạc Thư (Cửu cung Hậu thiên):** Số **9** (Cửu Tử Ly Hỏa — Sao Đương Vận Vận 9 từ 2024–2043!).',
            '**Ứng dụng chọn số:** Ưu tiên các con số **9, 2, 7** (hoặc kết hợp Mộc sinh Hỏa là **3, 8**) trong SIM điện thoại, số phòng, biển số.'
          ]
        },
        {
          id: 'time', group: 'fengshui', icon: '🕰️',
          title: '10. Mùa Trong Năm & Khung Giờ Vàng Trong Ngày',
          items: [
            '**Mùa vượng nhất:** **Mùa Hạ** (Tháng 4 Âm lịch [Tỵ], Tháng 5 Âm lịch [Ngọ], Tháng 6 Âm lịch [Mùi]).',
            '**Khung giờ vàng mỗi ngày:** **Giờ Tỵ (09:00 – 11:00)** và **Giờ Ngọ (11:00 – 13:00 trưa)** — lúc Mặt Trời lên đỉnh thiên đỉnh, Dương Hỏa cực thịnh.',
            '**Năm & Ngày vượng Hỏa:** Các năm/ngày có Thiên Can **Bính, Đinh** hoặc Địa Chi **Tỵ, Ngọ, Dần, Tuất**.'
          ]
        },
        {
          id: 'materials', group: 'lifestyle', icon: '💎',
          title: '11. Chất Liệu • Đá Quý • Trang Sức & Vật Phẩm Hộ Thân',
          items: [
            '**Chất liệu chủ đạo:** Đèn chiếu sáng, nến thơm, chất liệu tổng hợp công nghệ cao, da thuộc, gốm nung nhiệt độ cao.',
            '**Đá quý & Trang sức:** Đá Hồng Ngọc (Ruby), Thạch Anh Tím (Amethyst), Thạch Anh Hồng (Rose Quartz), Đá Mã Não Đỏ (Red Agate), Đá Ngọc Hồng Lựu (Garnet), Đá Mặt Trời (Sunstone).',
            '**Vật phẩm mang theo người:** Vòng tay đá Thạch Anh Tím/Đỏ, bật lửa cao cấp, thiết bị công nghệ thông minh.'
          ]
        },
        {
          id: 'architecture', group: 'fengshui', icon: '🏠',
          title: '12. Không Gian Sống • Kiến Trúc & Hình Khối',
          items: [
            '**Hình khối đại diện:** **Hình tam giác, hình tháp nhọn, hình ngôi sao**, các đường nét vươn nhọn lên cao.',
            '**Khu vực trong ngôi nhà:** **Phòng Bếp (Táo quân)**, Phòng Thờ (đèn hương), Hệ thống đèn chùm phòng khách, ban công hướng Nam.',
            '**Mẹo bài trí kích hoạt Hỏa:** Giữ gian bếp luôn ấm lửa (nấu ăn thường xuyên), lắp đèn muối Himalaya hoặc đèn ánh sáng ấm tại góc Chính Nam.'
          ]
        },
        {
          id: 'body', group: 'health', icon: '🫀',
          title: '13. Cơ Thể Người • Ngũ Tạng & Cảm Xúc (Đông Y)',
          items: [
            '**Tạng phủ chủ quản:** **Tạng Tâm (Tim)** và **Phủ Tiểu Trường (Ruột non)**.',
            '**Bộ phận biểu hiện bên ngoài:** Hệ tuần hoàn máu, Huyết áp, Đầu lưỡi (Khai khiếu ra lưỡi), Sắc mặt hồng hào, Não bộ & Tinh thần.',
            '**Ngũ chí (Cảm xúc):** **Hỷ (Niềm vui)** — vui vẻ giúp khí huyết lưu thông, nhưng phấn khích quá độ làm tán Tâm khí.'
          ]
        },
        {
          id: 'sports', group: 'health', icon: '🏃',
          title: '14. Môn Thể Thao • Giải Trí • Âm Nhạc & Sở Thích',
          items: [
            '**Thể thao & Vận động:** Các môn Cardio đốt năng lượng mạnh: Chạy bộ dưới nắng sớm, Aerobic, Zumba/Khiêu vũ, Bóng rổ, Tennis, Đạp xe ngoài trời.',
            '**Sở thích & Nghệ thuật:** Nhiếp ảnh, quay dựng video, nấu ăn/làm bánh, diễn thuyết, ca hát, thưởng thức hòa nhạc sôi động.',
            '**Ngũ âm:** **Âm Chủy** (giai điệu tươi sáng, hào hùng, giàu năng lượng kích thích tuần hoàn).'
          ]
        },
        {
          id: 'letters', group: 'health', icon: '🔤',
          title: '15. Chữ Viết • Bộ Thủ & Cách Đặt Tên / Thương Hiệu',
          items: [
            '**Bộ thủ chữ Hán:** Bộ **Hỏa (火 / 灬)**, Bộ **Nhật (日)**, Bộ **Quang (光)**.',
            '**Tên gọi & Từ vựng mang khí Hỏa:** Nhật, Minh, Quang, Huy, Hoàng, Dương, Ánh, Hồng, Đan, Châu, Nam, Hạ, Bính, Đinh, Tâm, Linh, Hiển, Vinh, Chiếu, Rạng.'
          ]
        },
        {
          id: 'tools', group: 'lifestyle', icon: '💡',
          title: '16. Vật Dụng • Công Cụ & Thiết Bị Đời Sống',
          items: [
            '**Đồ dùng thường nhật:** Đèn bàn làm việc, nến thơm tinh dầu, máy tính/điện thoại, máy ảnh, lò nướng/nồi chiên, sạc dự phòng, kính mắt thời trang.'
          ]
        },
        {
          id: 'weather', group: 'fengshui', icon: '☀️',
          title: '17. Thời Tiết • Khí Hậu & Hiện Tượng Tự Nhiên',
          items: [
            '**Khí hậu chủ quản:** **Thử (Nhiệt / Nắng ấm mùa hè)**, bầu trời quang đãng ngập tràn ánh sáng mặt trời.',
            '**Nạp khí tự nhiên:** Mở rèm cửa cho ánh nắng chiếu vào phòng, tránh ở lâu trong phòng tối ẩm thấp.'
          ]
        },
        {
          id: 'partner', group: 'career', icon: '🤝',
          title: '18. Quý Nhân & Tuổi Kết Giao Mang Đậm Khí Hỏa',
          items: [
            '**Tuổi & Bát tự vượng Hỏa:** Người sinh vào mùa Hạ (tháng Tỵ, Ngọ, Mùi) hoặc người tuổi **Tỵ, Ngọ, Tuất** và người có Thiên Can **Bính, Đinh**.',
            '**Phong thái nhận diện:** Người có ánh mắt sáng có thần, sắc mặt hồng hào, giọng nói vang ấm truyền cảm, tính cách nhiệt tình, nhanh nhẹn.'
          ]
        }
      ]
    },

    'Thổ': {
      element: 'Thổ',
      han: '土',
      symbol: '⛰️',
      classicName: 'Thổ viết Giá Sắc (Đất đai gieo trồng, gặt hái và bao dung chở che)',
      essenceSummary: 'Hành Thổ đại diện cho **Đất Mẹ Hậu Đức Tải Vật, sự tín nhiệm vững chãi, bất động sản - xây dựng, kho tàng tích lũy và điểm tựa trung tâm điều hòa 4 mùa**.',
      domains: [
        {
          id: 'cosmic', group: 'fengshui', icon: '☯️',
          title: '1. Bản Chất Vũ Trụ • Thiên Can • Địa Chi • Bát Quái',
          items: [
            '**Nguyên lý cổ học:** "Thổ viết Giá Sắc" — gieo hạt và thu hoạch; Thổ là trung cung nâng đỡ và dung chứa cả Mộc, Hỏa, Kim, Thủy.',
            '**Thiên Can đại diện:** **Mậu Thổ** (Dương Thổ — Núi lớn, thành quách kiên cố) & **Kỷ Thổ** (Âm Thổ — Đất vườn màu mỡ nuôi dưỡng cây cối).',
            '**Địa Chi đại diện (Tứ Mộ Khố):** **Thìn** (Thấp thổ - Thủy khố), **Tuất** (Táo thổ - Hỏa khố), **Sửu** (Thấp thổ - Kim khố), **Mùi** (Táo thổ - Mộc khố).',
            '**Quẻ Bát Quái:** Quẻ **Khôn (☷)** (Đất Mẹ bao dung, Tây Nam) và Quẻ **Cấn (☶)** (Núi vững chãi, Đông Bắc).'
          ]
        },
        {
          id: 'colors', group: 'lifestyle', icon: '🎨',
          title: '2. Màu Sắc • Ánh Sáng & Tông Thiết Kế',
          items: [
            '**Màu chủ đạo (Bản khí Thổ):** Vàng đất, vàng hoàng thổ, nâu đất, nâu cà phê, màu be (Beige), màu kem ngà (Ivory/Cream), màu gạch nung (Terracotta).',
            '**Màu tương sinh (Hỏa sinh Thổ):** Đỏ, cam ấm, hồng, tím.',
            '**Ứng dụng trang phục & nội thất:** Phong cách Minimalist / Wabi-Sabi / Zen với tông màu kem - be - nâu đất mang lại cảm giác sang trọng, điềm tĩnh và đáng tin cậy.'
          ]
        },
        {
          id: 'career', group: 'career', icon: '💼',
          title: '3. Công Việc • Ngành Nghề & Lĩnh Vực Kinh Doanh',
          items: [
            '**Bất động sản & Xây dựng:** Kinh doanh nhà đất, môi giới & phát triển dự án BĐS, kiến trúc hạ tầng, cầu đường, vật liệu xây dựng (xi măng, gạch, đá, gốm sứ).',
            '**Kho bãi, Khai khoáng & Nông sản:** Quản lý kho vận, khai thác khoáng sản/đá quý, nông nghiệp trồng trọt, chăn nuôi gia súc, chế biến lương thực - ngũ cốc.',
            '**Quản trị, Bảo hiểm & Lưu trữ:** Quản trị vận hành tổng hợp, bảo hiểm nhân thọ/tài sản, quỹ tín thác, bảo tàng, cổ vật, luật đất đai, cố vấn chiến lược.'
          ]
        },
        {
          id: 'personality', group: 'career', icon: '🧠',
          title: '4. Tính Cách • Tâm Lý • Phẩm Chất (Ngũ Thường: TÍN)',
          items: [
            '**Đức tính cốt lõi (Chữ TÍN):** Trung thực, giữ lời hứa ("Nhất ngôn cửu đỉnh"), điềm đạm, bao dung, trọng tình nghĩa và cực kỳ đáng tin cậy.',
            '**Khi Thổ cân bằng / đắc dụng:** Tâm lý vững như bàn thạch trước khủng hoảng, giỏi quy tụ lòng người, làm việc có kế hoạch chắc chắn, tích lũy tài sản bền bỉ.',
            '**Khi Thổ quá vượng hoặc suy:** Quá vượng dễ bảo thủ, ngại thay đổi, phản ứng hơi chậm; quá suy thì thiếu cảm giác an toàn, dễ lo âu hoặc thiếu kiên định.',
            '**Thói quen kích hoạt hành Thổ:** Luôn giữ đúng hẹn, lập kế hoạch tài chính/tích sản đều đặn, giữ nhà cửa gọn gàng vững chãi.'
          ]
        },
        {
          id: 'food', group: 'lifestyle', icon: '🍠',
          title: '5. Đồ Ăn • Thực Phẩm • Trái Cây • Đồ Uống (Ngũ Vị: NGỌT TỰ NHIÊN)',
          items: [
            '**Vị chủ đạo:** **Vị Ngọt thanh tự nhiên** từ củ quả và ngũ cốc (đi vào tạng Tỳ - Vị / Dạ dày).',
            '**Rau củ & Ngũ cốc (Mọc trong lòng đất):** Khoai lang, khoai tây, củ từ, hoài sơn (củ mài), củ sen, bí đỏ (bí ngô), ngô (bắp), gạo lứt, hạt kê, đậu nành, hạt sen, nấm.',
            '**Thịt & Trái cây:** Thịt bò, thịt gà ta, trứng; chuối chín, đu đủ, xoài chín, mít, hồng xiêm (sapoche), nhãn, chà là, mật ong rừng nguyên chất.',
            '**Đồ uống:** Sữa hạt (sữa hạt sen, sữa bí đỏ, sữa hạnh nhân), trà gạo lứt, trà kỷ tử - táo đỏ - hoàng kỳ, nước mật ong ấm.'
          ]
        },
        {
          id: 'animals', group: 'lifestyle', icon: '🐾',
          title: '6. Con Vật • Thú Cưng & Linh Vật Phong Thủy',
          items: [
            '**Con vật đại diện (Địa Chi Thìn - Tuất - Sửu - Mùi):** **Chó (Khuyển - Tuất)**, **Trâu/Bò (Sửu)**, **Dê/Cừu (Mùi)**, **Rồng đất (Thìn)**.',
            '**Thú cưng hợp nuôi:** Nuôi **Chó** (Tuất Thổ — loài vật trung thành bậc nhất) giúp tăng cường mạnh mẽ năng lượng Thổ và sự ấm áp bảo vệ gia trạch.',
            '**Linh vật bàn làm việc:** Tượng **Tỳ Hưu đá tự nhiên** (chiêu tài giữ lộc), Trâu vàng / Bò phố Wall bằng gốm hoặc đá, Chó Phú Quý.'
          ]
        },
        {
          id: 'plants', group: 'lifestyle', icon: '🪴',
          title: '7. Cây Cối • Hoa Lá & Cảnh Quan Thiên Nhiên',
          items: [
            '**Cây phong thủy hợp Thổ:** Cây Lưỡi Hổ viền vàng, Cây Sen Đá nâu/vàng (trồng trong chậu đất nung/gốm sứ), Cây Vạn Niên Thanh vàng, Cây Thiết Mộc Lan gốc to.',
            '**Hoa tươi:** Hoa Cúc Vàng, Hoa Hướng Dương, Hoa Vạn Thọ, Hoa Lan Hồ Điệp vàng.',
            '**Cảnh quan nạp khí:** Vùng cao nguyên, đồi núi hùng vĩ (Đà Lạt, Sapa, Tây Nguyên), các công trình kiến trúc đá cổ kính.'
          ]
        },
        {
          id: 'directions', group: 'fengshui', icon: '🧭',
          title: '8. Phương Hướng • Quốc Gia & Vùng Địa Lý',
          items: [
            '**Phương hướng chủ đạo:** **Đông Bắc** (Quẻ Cấn - Núi), **Tây Nam** (Quẻ Khôn - Đất) và **Trung Cung (Chính giữa)**.',
            '**Ứng dụng chỗ ngồi & giường ngủ:** Ngồi làm việc có **tường vững chắc phía sau lưng ("Tọa sơn")**, quay về hướng Đông Bắc hoặc Tây Nam.',
            '**Vùng địa lý hợp mệnh:** Vùng đồng bằng trù phú, cao nguyên đất đỏ, các khu đô thị trung tâm nội địa.'
          ]
        },
        {
          id: 'numbers', group: 'fengshui', icon: '🔢',
          title: '9. Con Số Hà Đồ - Lạc Thư & Mật Mã Số Học',
          items: [
            '**Số Hà Đồ (Ngũ hành sinh - thành):** Số **5** (Thiên sinh Thổ - Dương Thổ) và Số **10 / 0** (Địa thành Thổ - Âm Thổ).',
            '**Số Lạc Thư (Cửu cung Hậu thiên):** Số **2** (Nhị Hắc Khôn Thổ), Số **5** (Ngũ Hoàng Trung Cung), Số **8** (Bát Bạch Cấn Thổ — Sao Tài Lộc).',
            '**Ứng dụng chọn số:** Ưu tiên các con số **5, 8, 2, 0** (hoặc kết hợp Hỏa sinh Thổ là **9, 7**).'
          ]
        },
        {
          id: 'time', group: 'fengshui', icon: '🕰️',
          title: '10. Mùa Trong Năm & Khung Giờ Vàng Trong Ngày',
          items: [
            '**Mùa vượng nhất:** **18 ngày cuối mỗi mùa (Tứ Quý giao mùa)** — tức tháng 3, tháng 6, tháng 9 và tháng 12 Âm lịch (Thìn, Mùi, Tuất, Sửu).',
            '**Khung giờ vàng mỗi ngày:** **Giờ Sửu (01:00–03:00)**, **Giờ Thìn (07:00–09:00 sáng)**, **Giờ Mùi (13:00–15:00 chiều)**, **Giờ Tuất (19:00–21:00 tối)**.',
            '**Năm & Ngày vượng Thổ:** Các năm/ngày có Thiên Can **Mậu, Kỷ** hoặc Địa Chi **Thìn, Tuất, Sửu, Mùi**.'
          ]
        },
        {
          id: 'materials', group: 'lifestyle', icon: '💎',
          title: '11. Chất Liệu • Đá Quý • Trang Sức & Vật Phẩm Hộ Thân',
          items: [
            '**Chất liệu chủ đạo:** Gốm sứ thủ công, đất nung, đá cẩm thạch (Marble), đá Granite, gạch ngói, pha lê tự nhiên trong lòng đất.',
            '**Đá quý & Trang sức:** Đá Thạch Anh Vàng (Citrine — Chiêu Tài Thạch), Đá Mắt Hổ Vàng Nâu (Tiger\'s Eye), Ngọc Hoàng Long, Đá Hổ Phách (Amber), Thạch Anh Tóc Vàng.',
            '**Vật phẩm mang theo người:** Vòng tay đá Mắt Hổ vàng nâu hoặc Thạch Anh Tóc Vàng; cốc uống nước bằng gốm sứ Bát Tràng / gốm Nhật.'
          ]
        },
        {
          id: 'architecture', group: 'fengshui', icon: '🏠',
          title: '12. Không Gian Sống • Kiến Trúc & Hình Khối',
          items: [
            '**Hình khối đại diện:** **Hình vuông vức, hình chữ nhật nằm ngang**, mái bằng kiên cố, chân đế rộng vững chãi.',
            '**Khu vực trong ngôi nhà:** **Trung tâm ngôi nhà (Trung cung phòng khách)**, Phòng kho lưu trữ, Sân gạch/vườn đá.',
            '**Mẹo bài trí kích hoạt Thổ:** Đặt bình gốm sứ lớn (Bình hút tài lộc) hoặc hốc đá Thạch Anh Vàng ở góc **Đông Bắc** hoặc **Tây Nam** phòng khách.'
          ]
        },
        {
          id: 'body', group: 'health', icon: '🫀',
          title: '13. Cơ Thể Người • Ngũ Tạng & Cảm Xúc (Đông Y)',
          items: [
            '**Tạng phủ chủ quản:** **Tạng Tỳ (Hệ tiêu hóa/Lách)** và **Phủ Vị (Dạ dày)**.',
            '**Bộ phận biểu hiện bên ngoài:** Cơ bắp (Thổ chủ cơ nhục), Môi miệng (Khai khiếu ra miệng), Bụng, Da thịt săn chắc.',
            '**Ngũ chí (Cảm xúc):** **Tư (Sự suy tư, lo nghĩ)** — lo nghĩ quá mức làm hại Tỳ Vị ("Tư thương Tỳ"); giữ tâm an định và ăn uống đúng giờ giúp Tỳ vị khỏe mạnh.'
          ]
        },
        {
          id: 'sports', group: 'health', icon: '🏃',
          title: '14. Môn Thể Thao • Giải Trí • Âm Nhạc & Sở Thích',
          items: [
            '**Thể thao & Vận động:** Leo núi (Mountain Climbing), Đi bộ chân trần trên đất/cỏ (Earthing/Grounding), Tập tạ xây dựng cơ bắp (Strength Training), Thiền định tĩnh tọa.',
            '**Sở thích & Nghệ thuật:** Làm gốm thủ công (Pottery), sưu tầm đồ cổ/đá cảnh, bonsai, kiến trúc, nấu các món hầm truyền thống.',
            '**Ngũ âm:** **Âm Cung** (âm thanh trầm ấm, đĩnh đạc, mang lại cảm giác an tâm vững chãi).'
          ]
        },
        {
          id: 'letters', group: 'health', icon: '🔤',
          title: '15. Chữ Viết • Bộ Thủ & Cách Đặt Tên / Thương Hiệu',
          items: [
            '**Bộ thủ chữ Hán:** Bộ **Thổ (土)**, Bộ **Sơn (山)**, Bộ **Thạch (石)**, Bộ **Điền (田)**, Bộ **Ngọc (玉)**.',
            '**Tên gọi & Từ vựng mang khí Thổ:** Sơn, Nhạc, Kiên, Cường, Thành, Đạt, Trung, Tín, Hậu, Điền, Châu, Ngọc, Bảo, Bích, Nghiêm, Thạc, Cơ, Vĩnh, An, Bình.'
          ]
        },
        {
          id: 'tools', group: 'lifestyle', icon: '🏺',
          title: '16. Vật Dụng • Công Cụ & Thiết Bị Đời Sống',
          items: [
            '**Đồ dùng thường nhật:** Ấm chén trà gốm sứ, bát đĩa sứ cao cấp, két sắt / hộp đựng tài sản, bàn mặt đá cẩm thạch, chậu cây đất nung, sổ đỏ nhà đất.'
          ]
        },
        {
          id: 'weather', group: 'fengshui', icon: '🌤️',
          title: '17. Thời Tiết • Khí Hậu & Hiện Tượng Tự Nhiên',
          items: [
            '**Khí hậu chủ quản:** **Thấp (Độ ẩm ôn hòa lúc giao mùa)**, khí hậu ổn định, mây trắng dịu nhẹ.',
            '**Nạp khí tự nhiên:** Tiếp xúc với thiên nhiên đồi núi, giữ nhà cửa khô ráo ấm áp.'
          ]
        },
        {
          id: 'partner', group: 'career', icon: '🤝',
          title: '18. Quý Nhân & Tuổi Kết Giao Mang Đậm Khí Thổ',
          items: [
            '**Tuổi & Bát tự vượng Thổ:** Người sinh vào các tháng **Thìn, Tuất, Sửu, Mùi** hoặc người có Thiên Can **Mậu, Kỷ**.',
            '**Phong thái nhận diện:** Người có vóc dáng đẫy đà vững chãi, khuôn mặt phúc hậu vuông vắn, giọng nói trầm dày, tính tình điềm đạm trọng chữ tín.'
          ]
        }
      ]
    },

    'Kim': {
      element: 'Kim',
      han: '金',
      symbol: '⚔️',
      classicName: 'Kim viết Tòng Cách (Kim loại tôi luyện sắc bén, cải cách và kỷ luật)',
      essenceSummary: 'Hành Kim đại diện cho **sự thu hoạch mùa Thu, kim loại - vàng bạc tài chính, kỷ luật pháp quyền, công nghệ cơ khí - phần cứng và sự quyết đoán sắc bén**.',
      domains: [
        {
          id: 'cosmic', group: 'fengshui', icon: '☯️',
          title: '1. Bản Chất Vũ Trụ • Thiên Can • Địa Chi • Bát Quái',
          items: [
            '**Nguyên lý cổ học:** "Kim viết Tòng Cách" — có tính hội tụ, cô đọng, phân định đúng sai rõ ràng, cải cách và sắc bén.',
            '**Thiên Can đại diện:** **Canh Kim** (Dương Kim — Thanh kiếm thép, khoáng sắt lớn) & **Tân Kim** (Âm Kim — Vàng bạc, kim cương, trang sức tinh xảo).',
            '**Địa Chi đại diện:** **Thân** (Khỉ - Dương Kim đầu Thu), **Dậu** (Gà - Đế vượng Thuần Kim), **Tuất** (Chó - Dư khí Kim mùa Thu), **Sửu** (Trâu - Kim khố).',
            '**Quẻ Bát Quái:** Quẻ **Càn (☰)** (Trời, Cha, Lãnh đạo tối cao, Tây Bắc) và Quẻ **Đoài (☱)** (Đầm, Vui vẻ, Hùng biện, Chính Tây).'
          ]
        },
        {
          id: 'colors', group: 'lifestyle', icon: '🎨',
          title: '2. Màu Sắc • Ánh Sáng & Tông Thiết Kế',
          items: [
            '**Màu chủ đạo (Bản khí Kim):** Trắng tinh khôi, bạc ánh kim (Silver), vàng kim (Metallic Gold), bạch kim (Platinum), xám ghi sáng (Light Grey).',
            '**Màu tương sinh (Thổ sinh Kim):** Vàng kem, màu be, nâu nhạt.',
            '**Ứng dụng trang phục & thiết kế:** Mặc sơ mi trắng, vest trắng/xám bạc, đeo đồng hồ kim loại hoặc trang sức vàng/bạc; không gian thiết kế hiện đại, tối giản, sáng bóng.'
          ]
        },
        {
          id: 'career', group: 'career', icon: '💼',
          title: '3. Công Việc • Ngành Nghề & Lĩnh Vực Kinh Doanh',
          items: [
            '**Tài chính, Ngân hàng & Kim hoàn:** Ngân hàng, chứng khoán, quỹ đầu tư, kế toán - kiểm toán, kinh doanh vàng bạc đá quý, đồng hồ cao cấp, Fintech.',
            '**Pháp luật, Quản trị & Vũ trang:** Luật sư, thẩm phán, thanh tra, quân đội, công an, quản trị rủi ro, bảo vệ, kiểm soát chất lượng (QA/QC).',
            '**Cơ khí, Ô tô & Phần cứng Công nghệ:** Sản xuất ô tô, hàng không, cơ khí chính xác, luyện kim, thiết bị y tế/nha khoa, phẫu thuật viên, phần cứng máy tính/robot.'
          ]
        },
        {
          id: 'personality', group: 'career', icon: '🧠',
          title: '4. Tính Cách • Tâm Lý • Phẩm Chất (Ngũ Thường: NGHĨA)',
          items: [
            '**Đức tính cốt lõi (Chữ NGHĨA):** Trọng nghĩa khí, công bằng, sòng phẳng, nói lời giữ lời, sẵn sàng bảo vệ lẽ phải.',
            '**Khi Kim cân bằng / đắc dụng:** Tư duy logic sắc bén, quyết đoán dứt khoát, làm việc có kỷ luật và tiêu chuẩn cao, khả năng thực thi mục tiêu cực mạnh.',
            '**Khi Kim quá vượng hoặc suy:** Quá vượng dễ lạnh lùng, khắt khe, quá thẳng thắn làm người khác tổn thương; quá suy thì thiếu quyết đoán, hay dây dưa không dứt điểm được việc.',
            '**Thói quen kích hoạt hành Kim:** Rèn kỷ luật giờ giấc chuẩn xác, dọn dẹp tối giản không gian làm việc, tập hít thở sâu mỗi sáng.'
          ]
        },
        {
          id: 'food', group: 'lifestyle', icon: '🍐',
          title: '5. Đồ Ăn • Thực Phẩm • Trái Cây • Đồ Uống (Ngũ Vị: CAY ẤM & SẮC TRẮNG)',
          items: [
            '**Vị chủ đạo:** **Vị Cay nhẹ** và các thực phẩm **màu trắng thanh khiết** (đi vào tạng Phế/Phổi và Đại tràng).',
            '**Rau củ & Thực phẩm sắc trắng:** Củ cải trắng, hành tây, tỏi, gừng tươi, ngó sen, nấm tuyết (mộc nhĩ trắng), nấm kim châm, bắp cải trắng, súp lơ trắng, đậu phụ trắng.',
            '**Thịt & Trái cây:** Thịt gà trắng (ức gà), thịt vịt, lòng trắng trứng, tổ yến (yến sào); quả lê trắng, táo, măng cụt, dừa, nhãn, hạnh nhân (Almond), hạt điều, hạt mắc ca.',
            '**Đồ uống:** Sữa tươi, sữa đậu nành/sữa hạnh nhân trắng, trà gừng ấm, trà hoa cúc trắng, lê chưng đường phèn - kỷ tử.'
          ]
        },
        {
          id: 'animals', group: 'lifestyle', icon: '🐾',
          title: '6. Con Vật • Thú Cưng & Linh Vật Phong Thủy',
          items: [
            '**Con vật đại diện (Địa Chi Thân - Dậu):** **Khỉ (Thân)**, **Gà Trống (Dậu)**, **Thiên Nga trắng**, **Hạc trắng**, **Bạch Hổ (Hổ trắng phương Tây)**.',
            '**Thú cưng & Hình tượng:** Chó/Mèo lông trắng muốt, Chim Bồ Câu trắng; tượng **Gà Trống Vàng (Kim Kê Báo Hiểu)** giúp hóa giải tiểu nhân và chiêu tài.',
            '**Linh vật bàn làm việc:** Tượng Kim Kê bằng đồng/mạ vàng, Tượng Thiên Nga trắng, Chuông gió kim loại 6 ống.'
          ]
        },
        {
          id: 'plants', group: 'lifestyle', icon: '🌼',
          title: '7. Cây Cối • Hoa Lá & Cảnh Quan Thiên Nhiên',
          items: [
            '**Cây phong thủy lá trắng/ánh bạc:** Cây Bạch Mã Hoàng Tử, Cây Ngọc Ngân, Cây Lan Ý (hoa trắng), Cây Kim Tiền trồng trong chậu sứ trắng hoặc chậu kim loại mạ vàng.',
            '**Hoa tươi:** Hoa Bách Hợp trắng (Hoa Ly trắng), Hoa Hồng trắng, Hoa Cúc trắng, Hoa Nhài, Hoa Dành Dành, Hoa Lan Hồ Điệp trắng.',
            '**Cảnh quan nạp khí:** Đỉnh núi cao không khí trong lành mát mẻ, các đô thị tài chính hiện đại.'
          ]
        },
        {
          id: 'directions', group: 'fengshui', icon: '🧭',
          title: '8. Phương Hướng • Quốc Gia & Vùng Địa Lý',
          items: [
            '**Phương hướng chủ đạo:** **Chính Tây** (Dậu Kim - Quẻ Đoài) và **Tây Bắc** (Quẻ Càn - Quý Nhân & Quyền Lực).',
            '**Ứng dụng chỗ ngồi & giường ngủ:** Quay bàn làm việc hoặc đầu giường về hướng **Tây** hoặc **Tây Bắc** để tăng quyền uy quyết đoán và tài vận.',
            '**Vùng địa lý hợp mệnh:** Các trung tâm tài chính lớn, các quốc gia phương Tây (Châu Âu, Bắc Mỹ) hoặc khu vực phía Tây thành phố.'
          ]
        },
        {
          id: 'numbers', group: 'fengshui', icon: '🔢',
          title: '9. Con Số Hà Đồ - Lạc Thư & Mật Mã Số Học',
          items: [
            '**Số Hà Đồ (Ngũ hành sinh - thành):** Số **4** (Địa sinh Kim - Âm Kim) và Số **9** (Thiên thành Kim - Dương Kim).',
            '**Số Lạc Thư (Cửu cung Hậu thiên):** Số **6** (Lục Bạch Càn Kim — Sao Quan Quý) và Số **7** (Thất Xích Đoài Kim).',
            '**Ứng dụng chọn số:** Ưu tiên các con số **6, 7, 4, 9** (hoặc kết hợp Thổ sinh Kim là **5, 8**).'
          ]
        },
        {
          id: 'time', group: 'fengshui', icon: '🕰️',
          title: '10. Mùa Trong Năm & Khung Giờ Vàng Trong Ngày',
          items: [
            '**Mùa vượng nhất:** **Mùa Thu** (Tháng 7 Âm lịch [Thân], Tháng 8 Âm lịch [Dậu], Tháng 9 Âm lịch [Tuất]).',
            '**Khung giờ vàng mỗi ngày:** **Giờ Thân (15:00 – 17:00 chiều)** và **Giờ Dậu (17:00 – 19:00 tối)** — thời điểm chốt sổ sách, ký kết và hoạch định chiến lược tốt nhất.',
            '**Năm & Ngày vượng Kim:** Các năm/ngày có Thiên Can **Canh, Tân** hoặc Địa Chi **Thân, Dậu, Tỵ, Sửu**.'
          ]
        },
        {
          id: 'materials', group: 'lifestyle', icon: '💎',
          title: '11. Chất Liệu • Đá Quý • Trang Sức & Vật Phẩm Hộ Thân',
          items: [
            '**Chất liệu chủ đạo:** Vàng 24K/18K, Bạc nguyên chất, Bạch kim (Platinum), Thép không gỉ (Titanium/Inox), Đồng phong thủy.',
            '**Đá quý & Trang sức:** Kim Cương (Diamond), Thạch Anh Trắng (Clear Quartz), Thạch Anh Tóc Bạch Kim, Ngọc Trai trắng, Đá Mặt Trăng (Moonstone).',
            '**Vật phẩm mang theo người:** Đồng hồ dây kim loại, nhẫn/dây chuyền vàng bạc, bút ký kim loại, đồng xu phong thủy.'
          ]
        },
        {
          id: 'architecture', group: 'fengshui', icon: '🏠',
          title: '12. Không Gian Sống • Kiến Trúc & Hình Khối',
          items: [
            '**Hình khối đại diện:** **Hình tròn, hình vòm cung, hình bầu dục (Oval)**.',
            '**Khu vực trong ngôi nhà:** Nơi đặt Két sắt, hệ thống điều hòa lọc không khí, góc Tây và Tây Bắc của ngôi nhà.',
            '**Mẹo bài trí kích hoạt Kim:** Đặt đồng hồ quả lắc kim loại, chuông gió đồng hoặc vật phẩm mạ vàng tại cung **Tây** / **Tây Bắc**.'
          ]
        },
        {
          id: 'body', group: 'health', icon: '🫀',
          title: '13. Cơ Thể Người • Ngũ Tạng & Cảm Xúc (Đông Y)',
          items: [
            '**Tạng phủ chủ quản:** **Tạng Phế (Phổi - Hệ hô hấp)** và **Phủ Đại Trường (Đại tràng)**.',
            '**Bộ phận biểu hiện bên ngoài:** Mũi - Xoang (Khai khiếu ra mũi), Thanh quản - Giọng nói, Làn da & Lỗ chân lông, Hệ miễn dịch.',
            '**Ngũ chí (Cảm xúc):** **Bi / Ưu (Sự buồn bã, bi thương)** — u sầu làm tổn thương Phế khí; tập hít thở sâu và sống tích cực giúp Phế kim khỏe mạnh.'
          ]
        },
        {
          id: 'sports', group: 'health', icon: '🏃',
          title: '14. Môn Thể Thao • Giải Trí • Âm Nhạc & Sở Thích',
          items: [
            '**Thể thao & Vận động:** Tập Gym với máy móc tạ sắt, Kiếm đạo (Kendo/Fencing), Võ thuật, Bắn cung, Trượt băng, Khí công luyện hơi thở.',
            '**Sở thích & Nghệ thuật:** Thưởng thức nhạc giao hưởng, chơi Piano/Violon/Guitar điện/Chuông xoay Tây Tạng (Singing Bowl), sưu tầm đồng hồ cơ hoặc tiền xu.',
            '**Ngũ âm:** **Âm Thương** (tiếng chuông đồng, tiếng đàn kim khí ngân vang thanh thoát giúp tĩnh tâm).'
          ]
        },
        {
          id: 'letters', group: 'health', icon: '🔤',
          title: '15. Chữ Viết • Bộ Thủ & Cách Đặt Tên / Thương Hiệu',
          items: [
            '**Bộ thủ chữ Hán:** Bộ **Kim (金 / 钅)**, Bộ **Đao (刀 / 刂)**, Bộ **Qua (戈)**, Bộ **Bạch (白)**.',
            '**Tên gọi & Từ vựng mang khí Kim:** Kim, Ngân, Khanh, Chung, Kính, Phong, Sắc, Cương, Thép, Bạch, Tuyết, Minh, Tân, Canh, Chính, Nghĩa, Quyết, Thắng, Tín.'
          ]
        },
        {
          id: 'tools', group: 'lifestyle', icon: '⌚',
          title: '16. Vật Dụng • Công Cụ & Thiết Bị Đời Sống',
          items: [
            '**Đồ dùng thường nhật:** Đồng hồ đeo tay kim loại, laptop vỏ nhôm nguyên khối, trang sức vàng bạc, dao kéo nhà bếp sắc bén, xe ô tô màu trắng/bạc, máy lọc không khí.'
          ]
        },
        {
          id: 'weather', group: 'fengshui', icon: '🍂',
          title: '17. Thời Tiết • Khí Hậu & Hiện Tượng Tự Nhiên',
          items: [
            '**Khí hậu chủ quản:** **Táo (Không khí khô ráo, mát lành của mùa Thu)**, gió thu heo may trong vắt.',
            '**Nạp khí tự nhiên:** Giữ không gian sống thoáng khí, dùng máy lọc không khí và uống đủ nước ấm bảo vệ cổ họng.'
          ]
        },
        {
          id: 'partner', group: 'career', icon: '🤝',
          title: '18. Quý Nhân & Tuổi Kết Giao Mang Đậm Khí Kim',
          items: [
            '**Tuổi & Bát tự vượng Kim:** Người sinh vào mùa Thu (tháng Thân, Dậu, Tuất) hoặc người tuổi **Thân, Dậu, Sửu** và người có Thiên Can **Canh, Tân**.',
            '**Phong thái nhận diện:** Người có làn da sáng, sống mũi cao thẳng, giọng nói vang trong dứt khoát, tác phong đúng giờ và nguyên tắc.'
          ]
        }
      ]
    },

    'Thủy': {
      element: 'Thủy',
      han: '水',
      symbol: '💧',
      classicName: 'Thủy viết Nhuận Hạ (Dòng nước thấm sâu, uyển chuyển và trí tuệ thâm sâu)',
      essenceSummary: 'Hành Thủy đại diện cho **trí tuệ uyên bác mùa Đông, dòng chảy thương mại - tài chính luân chuyển, giao tiếp ngoại giao, du lịch - vận tải và khả năng thích nghi vô song**.',
      domains: [
        {
          id: 'cosmic', group: 'fengshui', icon: '☯️',
          title: '1. Bản Chất Vũ Trụ • Thiên Can • Địa Chi • Bát Quái',
          items: [
            '**Nguyên lý cổ học:** "Thủy viết Nhuận Hạ" — chảy xuống nơi thấp, thấm nhuần nuôi dưỡng vạn vật, "Thượng thiện nhược thủy" (mềm mại nhưng xuyên thủng đá cứng).',
            '**Thiên Can đại diện:** **Nhâm Thủy** (Dương Thủy — Sông lớn, biển cả mênh mông) & **Quý Thủy** (Âm Thủy — Mưa xuân, sương sớm, suối nguồn).',
            '**Địa Chi đại diện:** **Hợi** (Lợn - Khởi đầu mùa Đông), **Tý** (Chuột - Đế vượng Thuần Thủy), **Sửu** (Trâu - Hàn thổ dư khí Thủy), **Thìn** (Rồng - Thủy khố).',
            '**Quẻ Bát Quái:** Quẻ **Khảm (☵)** (Nước sâu, Trí tuệ, Trung nam, Chính Bắc).'
          ]
        },
        {
          id: 'colors', group: 'lifestyle', icon: '🎨',
          title: '2. Màu Sắc • Ánh Sáng & Tông Thiết Kế',
          items: [
            '**Màu chủ đạo (Bản khí Thủy):** Xanh dương (Blue), xanh nước biển sâu (Navy Blue), xanh da trời (Sky Blue), xanh coban, đen huyền bí (Black).',
            '**Màu tương sinh (Kim sinh Thủy):** Trắng, bạc ánh kim, xám ghi sáng.',
            '**Ứng dụng trang phục & thương hiệu:** Mặc vest xanh Navy, đầm/sơ mi xanh dương, đen lịch lãm phối phụ kiện trắng/bạc; thiết kế dùng đường lượn sóng mềm mại.'
          ]
        },
        {
          id: 'career', group: 'career', icon: '💼',
          title: '3. Công Việc • Ngành Nghề & Lĩnh Vực Kinh Doanh',
          items: [
            '**Thương mại, Xuất nhập khẩu & Logistics:** Thương mại quốc tế, vận tải biển/hàng không, logistics, chuỗi cung ứng, thương mại điện tử, phân phối bán lẻ.',
            '**Du lịch, Dịch vụ & Đồ uống:** Du lịch lữ hành, khách sạn - resort ven biển, nhà hàng hải sản, sản xuất đồ uống (nước giải khát, bia, cà phê, trà sữa), spa thủy trị liệu.',
            '**Tài chính lưu động & Tư vấn Trí tuệ:** Đầu tư dòng tiền thanh khoản cao, ngoại hối, bảo hiểm, ngoại giao, đàm phán thương mại, nghiên cứu chiến lược, truyền thông mạng.'
          ]
        },
        {
          id: 'personality', group: 'career', icon: '🧠',
          title: '4. Tính Cách • Tâm Lý • Phẩm Chất (Ngũ Thường: TRÍ)',
          items: [
            '**Đức tính cốt lõi (Chữ TRÍ):** Thông minh sắc sảo, mưu lược sâu sắc, thấu hiểu lòng người, ứng biến linh hoạt trong mọi hoàn cảnh.',
            '**Khi Thủy cân bằng / đắc dụng:** Giao tiếp khéo léo bậc thầy, nhìn xa trông rộng, biết tiến biết lùi đúng thời điểm ("Lấy nhu thắng cương"), sáng tạo không ngừng.',
            '**Khi Thủy quá vượng hoặc suy:** Quá vượng dễ suy nghĩ quá nhiều, tâm tư bất định hoặc đa sầu đa cảm; quá suy thì thiếu sự linh hoạt, ngại thay đổi.',
            '**Thói quen kích hoạt hành Thủy:** Uống đủ 2 lít nước ấm mỗi ngày, tắm thư giãn, đi dạo ven hồ/biển để khai thông trí tuệ.'
          ]
        },
        {
          id: 'food', group: 'lifestyle', icon: '🦞',
          title: '5. Đồ Ăn • Thực Phẩm • Trái Cây • Đồ Uống (Ngũ Vị: MẶN THANH & SẮC ĐEN)',
          items: [
            '**Vị chủ đạo:** **Vị Mặn vừa phải tự nhiên** (từ biển) và các thực phẩm **màu đen / xanh tím đậm** (đi vào tạng Thận).',
            '**Hải sản & Thực phẩm sắc đen:** Cá hồi, cá thu, tôm, cua, hàu biển, bào ngư, hải sâm, rong biển (tảo bẹ); đỗ đen (đậu đen xanh lòng), mè đen (vừng đen), gạo lứt đen, mộc nhĩ đen, nấm hương.',
            '**Trái cây & Món nước:** Việt quất (Blueberry), nho đen, dâu tằm đen, mận tím, dừa tươi, các món canh súp bổ dưỡng.',
            '**Đồ uống:** Nước khoáng thiên nhiên, nước đỗ đen rang ấm, trà ô long, nước dừa tươi, súp dưỡng sinh.'
          ]
        },
        {
          id: 'animals', group: 'lifestyle', icon: '🐾',
          title: '6. Con Vật • Thú Cưng & Linh Vật Phong Thủy',
          items: [
            '**Con vật đại diện (Địa Chi Hợi - Tý):** **Cá (Cá Chép / Cá Rồng / Cá Koi)**, **Chuột (Tý)**, **Heo (Hợi)**, **Cá Heo**, **Rùa (Huyền Vũ phương Bắc)**.',
            '**Thú cưng hợp nuôi:** Nuôi một **bể cá cảnh nhỏ (Cá Koi, Cá Vàng, Cá Bảy Màu)** trong nhà là phương pháp kích hoạt Thủy khí và Tài lộc mạnh nhất!',
            '**Linh vật bàn làm việc:** Tượng **Cá Chép Hóa Rồng**, Tháp Văn Xương thủy tinh xanh, Rùa đầu Rồng (Long Quy).'
          ]
        },
        {
          id: 'plants', group: 'lifestyle', icon: '🪷',
          title: '7. Cây Cối • Hoa Lá & Cảnh Quan Thiên Nhiên',
          items: [
            '**Cây thủy sinh (Trồng trong bình nước):** Cây Phát Lộc Thủy Sinh (Phú Quý Thủy Sinh), Cây Trầu Bà Thủy Sinh, Cây Tùng Bồng Lai thủy sinh, Hoa Sen / Hoa Súng trồng chậu nước.',
            '**Hoa tươi:** Hoa Cẩm Tú Cầu xanh dương, Hoa Diên Vĩ xanh (Iris), Hoa Thanh Anh (Agapanthus).',
            '**Cảnh quan nạp khí:** Bờ biển, vịnh biển, hồ nước lớn (Hồ Tây, Hồ Xuân Hương...), thác nước, du thuyền trên sông.'
          ]
        },
        {
          id: 'directions', group: 'fengshui', icon: '🧭',
          title: '8. Phương Hướng • Quốc Gia & Vùng Địa Lý',
          items: [
            '**Phương hướng chủ đạo:** **Chính Bắc** (Tý Thủy — Quẻ Khảm).',
            '**Ứng dụng chỗ ngồi & giường ngủ:** Quay bàn làm việc hoặc đầu giường về hướng **Chính Bắc**; ưu tiên nhà hoặc văn phòng có tầm nhìn hướng sông/hồ ("Minh đường tụ thủy").',
            '**Vùng địa lý hợp mệnh:** Các thành phố ven biển, cảng biển (Đà Nẵng, Nha Trang, Hải Phòng, Vũng Tàu...), miền Bắc hoặc các quốc gia có đường bờ biển dài.'
          ]
        },
        {
          id: 'numbers', group: 'fengshui', icon: '🔢',
          title: '9. Con Số Hà Đồ - Lạc Thư & Mật Mã Số Học',
          items: [
            '**Số Hà Đồ (Ngũ hành sinh - thành):** Số **1** (Thiên sinh Thủy - Dương Thủy) và Số **6** (Địa thành Thủy - Âm Thủy).',
            '**Số Lạc Thư (Cửu cung Hậu thiên):** Số **1** (Nhất Bạch Khảm Thủy — Sao Đào Hoa, Trí Tuệ & Quý Nhân).',
            '**Ứng dụng chọn số:** Ưu tiên các con số **1, 6** (hoặc kết hợp Kim sinh Thủy là **4, 9, 7**).'
          ]
        },
        {
          id: 'time', group: 'fengshui', icon: '🕰️',
          title: '10. Mùa Trong Năm & Khung Giờ Vàng Trong Ngày',
          items: [
            '**Mùa vượng nhất:** **Mùa Đông** (Tháng 10 Âm lịch [Hợi], Tháng 11 Âm lịch [Tý], Tháng 12 Âm lịch [Sửu]).',
            '**Khung giờ vàng mỗi ngày:** **Giờ Hợi (21:00 – 23:00 đêm)** và **Giờ Tý (23:00 – 01:00 đêm)** — thời điểm Thủy khí cực vượng (nên ngủ sâu giờ Tý để dưỡng Thận Thủy).',
            '**Năm & Ngày vượng Thủy:** Các năm/ngày có Thiên Can **Nhâm, Quý** hoặc Địa Chi **Hợi, Tý, Thân, Thìn**.'
          ]
        },
        {
          id: 'materials', group: 'lifestyle', icon: '💎',
          title: '11. Chất Liệu • Đá Quý • Trang Sức & Vật Phẩm Hộ Thân',
          items: [
            '**Chất liệu chủ đạo:** Pha lê trong suốt, Thủy tinh, Kính cường lực, Chất lỏng, Ngọc trai biển.',
            '**Đá quý & Trang sức:** Đá Aquamarine (Ngọc xanh biển), Đá Topaz Xanh, Đá Thạch Anh Đen (Morion) / Thạch Anh Tóc Đen, Đá Lapis Lazuli (Thanh Kim Thạch), Đá Núi Lửa (Obsidian).',
            '**Vật phẩm mang theo người:** Vòng tay đá Aquamarine hoặc Thạch Anh Tóc Đen, bình giữ nhiệt nước ấm luôn mang bên mình.'
          ]
        },
        {
          id: 'architecture', group: 'fengshui', icon: '🏠',
          title: '12. Không Gian Sống • Kiến Trúc & Hình Khối',
          items: [
            '**Hình khối đại diện:** **Hình lượn sóng, đường cong mềm mại, thiết kế bất đối xứng uyển chuyển**.',
            '**Khu vực trong ngôi nhà:** Tiểu cảnh đài phun nước, Bể cá cảnh, Phòng tắm / Bồn tắm thư giãn, Cửa kính lớn nhìn ra cảnh quan.',
            '**Mẹo bài trí kích hoạt Thủy:** Đặt thác nước phong thủy mini hoặc bể cá ở góc **Chính Bắc** hoặc **Đông Nam** phòng khách.'
          ]
        },
        {
          id: 'body', group: 'health', icon: '🫀',
          title: '13. Cơ Thể Người • Ngũ Tạng & Cảm Xúc (Đông Y)',
          items: [
            '**Tạng phủ chủ quản:** **Tạng Thận** và **Phủ Bàng Quang (Hệ tiết niệu - sinh dục)**.',
            '**Bộ phận biểu hiện bên ngoài:** Xương cốt - Tủy sống (Thận chủ cốt tủy), Đôi tai - Thính giác (Khai khiếu ra tai), Thắt lưng, Mái tóc đen bóng.',
            '**Ngũ chí (Cảm xúc):** **Khủng (Sự sợ hãi, lo lắng)** — sợ hãi quá mức làm suy tổn Thận khí; rèn luyện sự điềm tĩnh và giữ ấm vùng lưng - bàn chân giúp cố Thận.'
          ]
        },
        {
          id: 'sports', group: 'health', icon: '🏊',
          title: '14. Môn Thể Thao • Giải Trí • Âm Nhạc & Sở Thích',
          items: [
            '**Thể thao & Vận động:** Bơi lội (Swimming), Lặn biển, Chèo thuyền Kayak/SUP, Lướt sóng, Đi dạo ven bờ biển/bờ hồ.',
            '**Sở thích & Nghệ thuật:** Du lịch khám phá, nghe tiếng suối chảy/tiếng mưa rơi (White noise), thưởng trà đạo, viết lách nghiên cứu sâu.',
            '**Ngũ âm:** **Âm Vũ** (tiếng nước chảy róc rách, nhạc nhẹ sâu lắng giúp an thần và bồi bổ Thận thủy).'
          ]
        },
        {
          id: 'letters', group: 'health', icon: '🔤',
          title: '15. Chữ Viết • Bộ Thủ & Cách Đặt Tên / Thương Hiệu',
          items: [
            '**Bộ thủ chữ Hán:** Bộ **Thủy (水 / 氵)**, Bộ **Vũ (雨 - Mưa)**, Bộ **Băng (冫)**, Bộ **Tử (子)**.',
            '**Tên gọi & Từ vựng mang khí Thủy:** Thủy, Hà, Giang, Hải, Dương, Khê, Tuyền, Vũ, Vân, Sương, Tuyết, Băng, Nhâm, Quý, Trí, Tuệ, Minh, Nhuận, Phúc, Lộc, Thanh.'
          ]
        },
        {
          id: 'tools', group: 'lifestyle', icon: '🌊',
          title: '16. Vật Dụng • Công Cụ & Thiết Bị Đời Sống',
          items: [
            '**Đồ dùng thường nhật:** Bình nước giữ nhiệt, máy lọc nước ion kiềm, máy phun sương tạo ẩm, bể cá mini, nước hoa (Perfume), kính mát xanh đen.'
          ]
        },
        {
          id: 'weather', group: 'fengshui', icon: '❄️',
          title: '17. Thời Tiết • Khí Hậu & Hiện Tượng Tự Nhiên',
          items: [
            '**Khí hậu chủ quản:** **Hàn (Khí lạnh mát mẻ mùa Đông)**, mưa phùn, sương mù, gió biển mát rượi.',
            '**Nạp khí tự nhiên:** Du lịch nghỉ dưỡng ven biển hoặc suối khoáng nóng để tái tạo năng lượng.'
          ]
        },
        {
          id: 'partner', group: 'career', icon: '🤝',
          title: '18. Quý Nhân & Tuổi Kết Giao Mang Đậm Khí Thủy',
          items: [
            '**Tuổi & Bát tự vượng Thủy:** Người sinh vào mùa Đông (tháng Hợi, Tý, Sửu) hoặc người tuổi **Hợi, Tý, Thìn** và người có Thiên Can **Nhâm, Quý**.',
            '**Phong thái nhận diện:** Người có đôi mắt sâu linh hoạt, giọng nói nhẹ nhàng uyển chuyển, ứng xử khôn khéo, giàu trí tuệ.'
          ]
        }
      ]
    }
  };

  function generateFiveGodsEncyclopedia(bazi) {
    const fiveGodsList = bazi.schools.phuUc.fiveGodsList || [];
    const usagePolicyByKey = {
      dung: {
        actionTitle: '🎯 CẨM NANG KÍCH HOẠT DỤNG THẦN (ƯU TIÊN SỐ 1 — NÊN ÁP DỤNG 70% TRONG ĐỜI SỐNG)',
        actionColor: '#15803d',
        actionBg: '#f0fdf4',
        actionBorder: '#86efac',
        actionAdvice: 'Đây là **Linh Dược quý giá nhất** giúp cân bằng toàn bộ lá số của bạn! Hãy chủ động bao quanh mình bằng **Màu sắc, Đồ ăn, Thú cưng, Cây cảnh, Hướng ngồi, Con số và Ngành nghề** thuộc hành này mỗi ngày để kích hoạt vận may, tài lộc và sức khỏe.'
      },
      hy: {
        actionTitle: '✨ CẨM NANG BỒI ĐẮP HỶ THẦN (TRỢ THẦN SỐ 2 — NÊN ÁP DỤNG 30% TƯƠNG SINH CHO DỤNG THẦN)',
        actionColor: '#0f766e',
        actionBg: '#f0fdfa',
        actionBorder: '#99f6e4',
        actionAdvice: 'Hỷ Thần là nguồn năng lượng **tương sinh trực tiếp cho Dụng Thần**. Khi kết hợp các yếu tố của hành Hỷ Thần cùng với Dụng Thần, vận khí của bạn sẽ có gốc rễ bền vững, quý nhân trợ lực lâu dài.'
      },
      nhan: {
        actionTitle: '⚖️ CẨM NANG ỨNG DỤNG NHÀN THẦN (HÀNH TRUNG HÒA — SỬ DỤNG LINH HOẠT THEO NHU CẦU)',
        actionColor: '#475569',
        actionBg: '#f8fafc',
        actionBorder: '#cbd5e1',
        actionAdvice: 'Nhàn Thần đóng vai trò trung tính trong lá số của bạn. Bạn có thể sử dụng các màu sắc, món ăn, vật phẩm thuộc hành này ở mức độ **vừa phải, cân đối** mà không sợ phạm kỵ.'
      },
      ky: {
        actionTitle: '⚠️ DANH MỤC NHẬN DIỆN KỴ THẦN (HÀNH GÂY MẤT CÂN BẰNG — CẦN TIẾT CHẾ & TRÁNH LẠM DỤNG)',
        actionColor: '#dc2626',
        actionBg: '#fef2f2',
        actionBorder: '#fecaca',
        actionAdvice: 'Kỵ Thần là hành đang dư thừa hoặc khắc phá Dụng Thần của bạn. Việc liệt kê chi tiết 18 lĩnh vực bên dưới giúp bạn **nhận diện rõ những gì thuộc Kỵ Thần để chủ động giảm bớt** (không chọn làm màu chủ đạo thương hiệu, hạn chế ăn quá nhiều món thuộc hành này, tránh đầu tư lớn vào năm/tháng vượng Kỵ Thần).'
      },
      cuu: {
        actionTitle: '🚫 DANH MỤC NHẬN DIỆN CỪU THẦN (HÀNH SINH TRỢ CHO KỴ THẦN — NÊN HẠN CHẾ TIẾP XÚC)',
        actionColor: '#b45309',
        actionBg: '#fffbeb',
        actionBorder: '#fde68a',
        actionAdvice: 'Cừu Thần khắc chế Hỷ Thần và tiếp sức cho Kỵ Thần. Hãy xem bảng tra cứu 18 lĩnh vực dưới đây như **danh sách lưu ý phòng ngừa**: nếu bắt buộc phải làm việc hoặc sống trong môi trường mang hành Cừu Thần, hãy luôn dùng **vật phẩm hành Dụng Thần** để hóa giải!'
      }
    };

    return fiveGodsList.map(g => {
      const encyc = FIVE_ELEMENTS_ENCYCLOPEDIA[g.element] || FIVE_ELEMENTS_ENCYCLOPEDIA['Mộc'];
      const policy = usagePolicyByKey[g.key] || usagePolicyByKey.nhan;
      return {
        ...g,
        encyc,
        policy
      };
    });
  }

  /**
   * ==========================================================================
   * BẢN TỔNG KẾT BÁT TỰ TRONG 1 PHÚT (EXECUTIVE SUMMARY - ĐỌC HIỂU NGAY)
   * Giúp người dùng nắm bắt 5 trụ cột cuộc đời theo Bát Tự mà không bị rối bởi thuật ngữ.
   * ==========================================================================
   */
  function generateBaziExecutiveSummary(bazi, tuvi, selectedYear = 2026) {
    const { pillars, strengthAnalysis: sa, schools, luckPillars, interactions } = bazi;
    const dm = pillars.day.can;
    const dmElem = pillars.day.canElement;
    const dung1 = schools.phuUc.dungSingle || schools.phuUc.dungThan[0];
    const hy1 = schools.phuUc.hySingle || schools.phuUc.hyThan[0];
    const ky1 = schools.phuUc.kySingle || schools.phuUc.kyThan[0] || sa.quanElem;
    const monthTT = pillars.month.tangCan[0].thapThan.name;
    const dayBranchTT = pillars.day.tangCan[0].thapThan.name;
    const isMale = bazi.input.gender === 'male';

    const curAge = Math.max(1, selectedYear - bazi.input.year);
    const curDV = luckPillars.daiVanList.find(d => curAge >= d.ageFrom && curAge <= d.ageTo) || luckPillars.daiVanList[1];

    const archetype = DAY_MASTER_ARCHETYPES[dm] || DAY_MASTER_ARCHETYPES['Giáp'];
    const dungCareer = ELEMENT_CAREER_GUIDE[dung1] || ELEMENT_CAREER_GUIDE['Thủy'];

    // 1. Bản Thân & Nội Lực
    let corePersonality = '';
    let coreAdvantage = '';
    if (sa.selfPartyPct >= 50) {
      corePersonality = `Bạn là mẫu người có nội lực bản thân rất vững chãi (${sa.state.split(' (')[0]}, Đồng Đảng chiếm ${sa.selfPartyPct}%). Hình tượng Nhật Chủ **${dm} ${dmElem}** (${archetype.image.split('—')[1]?.trim() || archetype.image}) biểu thị tính cách độc lập, kiên định, có sức chịu đựng cao và tinh thần trách nhiệm lớn với công việc và gia đình.`;
      coreAdvantage = `Nội lực dồi dào, khả năng tự gánh vác việc lớn ("Thân Vượng gánh được Tài & Quan") mà không bị suy sụp trước áp lực.`;
    } else {
      corePersonality = `Bạn là mẫu người thiên về trí tuệ, linh hoạt và biết cách thích nghi (${sa.state.split(' (')[0]}, Dị Đảng chiếm ${sa.otherPartyPct}%). Hình tượng Nhật Chủ **${dm} ${dmElem}** (${archetype.image.split('—')[1]?.trim() || archetype.image}) biểu thị tư duy mềm mỏng, nhạy cảm với cơ hội và rất giỏi lắng nghe, thấu hiểu lòng người.`;
      coreAdvantage = `Tư duy nhạy bén, khả năng mượn lực từ đồng đội/đối tác và dùng chuyên môn sâu để thành công thay vì đối đầu bộc phát.`;
    }

    // 2. Sự Nghiệp & Dụng Thần
    const careerBest = `Dụng Thần cứu cánh của bạn là **Hành ${dung1}** (Hỷ Thần là **Hành ${hy1}**). Bạn thăng tiến nhanh nhất khi hoạt động trong các lĩnh vực: **${dungCareer.industries}**. Đề cương tháng sinh (${pillars.month.chi}) cho thấy thế mạnh thiên bẩm của bạn là **${THAP_THAN_CAREER_MAP[monthTT] || 'quản trị và chuyên môn sâu'}**.`;
    const careerTip = `Ưu tiên làm việc trong môi trường mang năng lượng hành **${dung1}** và **${hy1}**, kết hợp với đối tác hoặc cấp trên thuộc các hành này để được hậu thuẫn tối đa.`;

    // 3. Tiền Tài & Cách Giữ Tiền
    let wealthSource = '';
    let wealthWarning = '';
    const tombMap = { 'Mộc': 'Mùi', 'Hỏa': 'Tuất', 'Thổ': 'Tuất', 'Kim': 'Sửu', 'Thủy': 'Thìn' };
    const taiKhoChi = tombMap[sa.taiElem];
    const allChis = [pillars.year.chi, pillars.month.chi, pillars.day.chi, pillars.hour.chi];
    const hasTaiKho = allChis.includes(taiKhoChi);

    if (sa.selfPartyPct >= 50) {
      wealthSource = `Sao Tài Tinh của bạn thuộc hành **${sa.taiElem}** (${sa.percentages[sa.taiElem]}%). Với nội lực Thân Vượng vững vàng, bạn có khả năng gánh vác khối tài sản lớn và đầu tư kinh doanh thu lợi nhuận đột phá khi bước vào các vận tương sinh.`;
    } else {
      wealthSource = `Sao Tài Tinh của bạn thuộc hành **${sa.taiElem}** (${sa.percentages[sa.taiElem]}%). Vì Thân thiên nhược, dòng tiền chảy về mạnh nhất khi bạn đi theo con đường "Chuyên gia kỹ thuật / Quản lý tri thức" kết hợp cổ phần cùng đồng đội tin cậy.`;
    }
    if (hasTaiKho) {
      wealthWarning = `✨ Lá số bạn có **Kho Tài Lộc (${taiKhoChi})** trấn giữ: Bạn có duyên tích lũy của cải ngầm, càng về trung - hậu vận càng sở hữu nhiều bất động sản và tài sản giá trị dài hạn.`;
    } else {
      wealthWarning = `💡 Tiền kiếm được nên chuyển hóa thành tài sản cố định (nhà đất, vàng bạc, đầu tư giá trị thuộc hành **${dung1}**) thay vì giữ nhiều tiền mặt lưu động để tránh hao tài ngoài ý muốn.`;
    }

    // 4. Hôn Nhân & Bạn Đời
    let marriageTrait = '';
    let marriageAdvice = '';
    const isSpouseHelper = [dung1, hy1].includes(pillars.day.chiElement);
    if (isSpouseHelper) {
      marriageTrait = `Cung Phu Thê (Chi Ngày **${pillars.day.chi}** - Hành ${pillars.day.chiElement}) chính là **Dụng/Hỷ Thần (${pillars.day.chiElement})**: Người bạn đời có năng lực, tháo vát và là hậu phương mang lại may mắn, phúc khí rất lớn cho bạn sau khi kết hôn.`;
      marriageAdvice = `Hãy lắng nghe và chia sẻ chân thành với bạn đời về các quyết định lớn; hai vợ chồng càng đồng lòng thì tài lộc gia đình càng hưng thịnh.`;
    } else {
      marriageTrait = `Cung Phu Thê (Chi Ngày **${pillars.day.chi}** mang sao **${dayBranchTT}**): Người bạn đời có cá tính độc lập, tự chủ và có quan điểm sống rõ ràng.`;
      marriageAdvice = `Tôn trọng không gian riêng và sở thích của bạn đời; dùng hành Dụng Thần **${dung1}** để làm cầu nối hòa giải mỗi khi có bất đồng quan điểm.`;
    }

    // 5. Thời Vận Hiện Tại & Năm 2026 Bính Ngọ
    const currentDecade = `Đang ở **Đại Vận 10 năm (${curDV.ageFrom}–${curDV.ageTo} tuổi)** Can Chi **${curDV.can} ${curDV.chi}** (${curDV.canElem}/${curDV.chiElem} • ${curDV.rating} - ${curDV.score}/100đ): Vận trình ${curDV.score >= 70 ? 'rất thuận lợi để bứt phá mở rộng sự nghiệp.' : 'cần sự điềm đạm, tập trung củng cố nội lực và nâng cao chuyên môn.'}`;

    let year2026Advice = '';
    if (dung1 === 'Hỏa' || hy1 === 'Hỏa' || dung1 === 'Thổ' || hy1 === 'Thổ') {
      year2026Advice = `Năm **2026 Bính Ngọ** (Hỏa cực vượng): **Năm đắc thời đắc thế!** Dòng năng lượng Hỏa tiếp sức trực tiếp cho Dụng/Hỷ Thần của bạn, mở ra nhiều cơ hội đầu tư, thăng tiến và đón nhận tin vui lớn.`;
    } else if (dung1 === 'Kim' || dung1 === 'Thủy') {
      year2026Advice = `Năm **2026 Bính Ngọ** (Hỏa vượng khắc Kim / nghịch Thủy): Bạn nên đi chậm mà chắc, giữ vốn an toàn, tránh đầu tư bốc đồng; bổ sung thêm yếu tố Thủy/Kim (nghỉ ngơi, gần nước, đi du lịch biển, làm việc kỷ luật) để điều tiết nhiệt độ.`;
    } else {
      year2026Advice = `Năm **2026 Bính Ngọ**: Vận khí năng động, thúc đẩy giao tiếp, mở rộng đối tác và đổi mới phương thức làm việc. Hãy giữ tâm thế chủ động và tuân thủ kỷ luật pháp lý.`;
    }

    return {
      corePersonality,
      coreAdvantage,
      careerBest,
      careerTip,
      wealthSource,
      wealthWarning,
      marriageTrait,
      marriageAdvice,
      currentDecade,
      year2026Advice,
      dm,
      dmElem,
      dung1,
      hy1,
      ky1,
      cachCucName: schools.cachCuc.name,
      curDVTrophy: `${curDV.can} ${curDV.chi} (${curDV.score}đ)`
    };
  }

  /**
   * ==========================================================================
   * BẢN TỔNG KẾT TỬ VI TRONG 1 PHÚT (EXECUTIVE SUMMARY - ĐỌC HIỂU NGAY)
   * Giúp người dùng nắm bắt 5 trụ cột cuộc đời mà không bị rối bởi thuật ngữ.
   * ==========================================================================
   */
  function generateTuViExecutiveSummary(tuvi, bazi, selectedYear = 2026) {
    const { palaces, menhChiIdx, thanChiIdx, cucInfo, schools, input } = tuvi;
    const menhP = palaces[menhChiIdx];
    const thanP = palaces[thanChiIdx];
    const quanP = palaces.find(p => p.key === 'quan') || palaces[(menhChiIdx + 8) % 12];
    const taiP = palaces.find(p => p.key === 'tai') || palaces[(menhChiIdx + 4) % 12];
    const theP = palaces.find(p => p.key === 'the') || palaces[(menhChiIdx + 2) % 12];
    const dienP = palaces.find(p => p.key === 'dien') || palaces[(menhChiIdx + 9) % 12];

    const curAge = Math.max(1, selectedYear - input.year + 1);
    const curDaiHanP = palaces.find(p => curAge >= p.daiHan && curAge <= p.daiHan + 9) || palaces[menhChiIdx];
    const luuThaiTuePalace = palaces[6]; // 2026 Ngọ

    const menhStars = menhP.chinhTinh.map(s => s.name);
    const quanStars = quanP.chinhTinh.map(s => s.name);
    const taiStars = taiP.chinhTinh.map(s => s.name);
    const theStars = theP.chinhTinh.map(s => s.name);

    // 1. Bản chất cốt lõi
    let corePersonality = '';
    let coreAdvantage = '';
    if (menhStars.some(s => ['Tử Vi', 'Thiên Phủ', 'Vũ Khúc', 'Thiên Tướng'].includes(s))) {
      corePersonality = `Bạn là mẫu người có phong thái đĩnh đạc, tính kỷ luật cao, nói là làm và rất coi trọng chữ tín danh dự (bộ ${menhStars.join(' • ')}). Bạn có tố chất chỉ huy, điều hành và quản lý tổ chức rất tự nhiên.`;
      coreAdvantage = 'Uy tín cá nhân, sự chuẩn mực và khả năng quy tụ đội ngũ quản lý bài bản.';
    } else if (menhStars.some(s => ['Thất Sát', 'Phá Quân', 'Tham Lang'].includes(s))) {
      corePersonality = `Bạn là mẫu người thực chiến, dũng cảm, quyết đoán và không ngại thử thách (bộ ${menhStars.join(' • ')}). Bạn không thích sự an phận thủ thường, luôn tìm tòi đổi mới và có tinh thần tự lập rất cao.`;
      coreAdvantage = 'Dám nghĩ dám làm, nhạy bén với cơ hội mới và bản lĩnh lội ngược dòng khi thị trường biến động.';
    } else if (menhStars.some(s => ['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'].includes(s))) {
      corePersonality = `Bạn là người sở hữu trí tuệ mẫn tiệp, tư duy logic sâu sắc, khéo léo và nhân hậu (bộ ${menhStars.join(' • ')}). Bạn mạnh về mưu lược, lập kế hoạch, phân tích hệ thống và nghiên cứu chuyên sâu.`;
      coreAdvantage = 'Chất xám chuyên môn cao, tư duy hệ thống và cách cư xử mềm mỏng được lòng mọi người.';
    } else if (menhStars.some(s => ['Cự Môn', 'Thái Dương'].includes(s))) {
      corePersonality = `Bạn là người hoạt ngôn, có tư duy phản biện sắc sảo, tài hùng biện và sức thuyết phục lớn (bộ ${menhStars.join(' • ')}). Khí chất quang minh chính đại, thích giúp đỡ người khác và rất có duyên ngoại giao.`;
      coreAdvantage = 'Khả năng truyền cảm hứng, đàm phán thương mại và xây dựng thương hiệu cá nhân vượt trội.';
    } else {
      corePersonality = `Lá số của bạn mang tính linh hoạt tuyệt vời ("Mệnh Vô Chính Diệu"). Bạn giỏi thích nghi với hoàn cảnh như nước, biết nắm bắt thời cơ và có nhiều tài lẻ ứng biến theo thời thế.`;
      coreAdvantage = 'Sự mềm dẻo, linh hoạt thích ứng và biết cách hợp tác mượn lực từ người khác.';
    }

    // 2. Sự nghiệp
    let careerBest = '';
    let careerTip = '';
    if (quanStars.length > 0) {
      const starC = STAR_PALACE_INSIGHTS[quanStars[0]]?.career || 'phát triển chuyên môn sâu, quản lý hoặc kinh doanh';
      const cleanC = starC.startsWith('Rất hợp') || starC.startsWith('Phù hợp') || starC.startsWith('Thích hợp')
        ? starC
        : `Rất phù hợp với các lĩnh vực ${starC.charAt(0).toLowerCase() + starC.slice(1)}`;
      careerBest = `Cung Sự Nghiệp có sao **${quanStars.join(' • ')}**: ${cleanC}`;
    } else {
      careerBest = `Cung Sự Nghiệp linh hoạt, không bị bó hẹp trong một nghề cố định. Bạn có tài đa nhiệm, có thể làm song song hai mảng hoặc làm cố vấn chiến lược, quản lý cấp cao.`;
    }
    careerTip = 'Xây dựng đội ngũ đồng đội thân tín, làm việc theo quy trình chuẩn mực và ủy quyền thông minh thay vì ôm đồm một mình.';

    // 3. Tiền tài
    let wealthSource = '';
    let wealthWarning = '';
    const hasLeak = taiP.phuTinhXau.some(s => ['Địa Không', 'Địa Kiếp', 'Đại Hao', 'Tiểu Hao'].includes(s.name)) || taiP.tuanTriet.length > 0;
    if (taiStars.length > 0) {
      const starW = STAR_PALACE_INSIGHTS[taiStars[0]]?.wealth || 'uy tín và thâm niên chuyên môn';
      const cleanW = starW.startsWith('Tài lộc') || starW.startsWith('Kho tài lộc') || starW.startsWith('Tiền bạc')
        ? starW
        : `Dòng tiền đến từ ${starW.charAt(0).toLowerCase() + starW.slice(1)}`;
      wealthSource = `Cung Tiền Tài có sao **${taiStars.join(' • ')}**: ${cleanW}`;
    } else {
      wealthSource = `Dòng tiền đến từ nhiều nguồn linh hoạt, buôn bán lưu thông và phúc đức tự thân.`;
    }
    if (hasLeak) {
      wealthWarning = '⚠️ Dòng tiền kiếm được rất nhiều nhưng dễ hao tán nếu giữ tiền mặt; hãy quy đổi ngay lợi nhuận thành đất đai, nhà cửa hoặc tài sản dài hạn để "khóa kho" tài lộc.';
    } else {
      wealthWarning = '✅ Khả năng tích lũy tài sản rất bền vững; càng kiên trì đầu tư dài hạn càng giàu có an nhàn.';
    }

    // 4. Hôn nhân
    let marriageTrait = '';
    let marriageAdvice = '';
    if (theStars.length > 0) {
      const starM = STAR_PALACE_INSIGHTS[theStars[0]]?.marriage || 'Người phối ngẫu có cá tính và tự chủ trong cuộc sống.';
      marriageTrait = `Cung Phu Thê có sao **${theStars.join(' • ')}**: ${starM}`;
    } else {
      marriageTrait = 'Cung Phu Thê Vô Chính Diệu: Nhân duyên thường nảy nở qua môi trường công việc hoặc bạn bè, đối tác mai mối.';
    }
    marriageAdvice = 'Hai vợ chồng nên tôn trọng công việc và không gian riêng của nhau; sự nhường nhịn và đồng hành về mặt kinh tế sẽ giúp hôn nhân cực kỳ hạnh phúc.';

    // 5. Thời vận hiện tại
    const currentDecade = `Hiện bạn đang ở **Đại Hạn 10 năm (${curDaiHanP.daiHan}–${curDaiHanP.daiHan + 9} tuổi)** tại cung **${curDaiHanP.name}**: Giai đoạn này trọng tâm là củng cố ${curDaiHanP.sub.toLowerCase()}.`;
    const year2026Advice = `Năm **2026 Bính Ngọ**, tâm điểm vận hạn ngoài xã hội dồn về phương diện **${luuThaiTuePalace.sub}**. Việc nên làm nhất là chủ động nắm bắt cơ hội mới và giữ sự minh bạch tuyệt đối về pháp lý, giấy tờ.`;

    return {
      corePersonality,
      coreAdvantage,
      careerBest,
      careerTip,
      wealthSource,
      wealthWarning,
      marriageTrait,
      marriageAdvice,
      currentDecade,
      year2026Advice,
      menhPalaceName: menhP.name,
      menhCanChi: `${menhP.can} ${menhP.chi}`,
      thanPalaceName: thanP.name,
      thanCanChi: `${thanP.can} ${thanP.chi}`,
      thanRole: thanP.sub,
      mainGroup: schools.namPhai.mainGroup.split(' (')[0]
    };
  }

  /**
   * ==========================================================================
   * 9. HỆ THỐNG HỢP THAM 6 TRỤ ĐỘNG (4 TRỤ GỐC + ĐẠI VẬN + LƯU NIÊN),
   *    GIẢI MÃ TUẦN KHÔNG VONG, HỢP HÓA / HỢP BÁN, TỰ TỌA TRƯỜNG SINH & TUỔI GIAO VẬN
   * ==========================================================================
   */
  function generateBaziDynamic6PillarsAndDeepInsights(bazi, selectedDvIndex = 1, selectedLnYear = 2026) {
    if (!bazi || !bazi.pillars || !bazi.luckPillars) return null;
    const { pillars, strengthAnalysis: sa, schools, luckPillars, interactions } = bazi;
    const phuUc = schools.phuUc;
    const dieuHau = schools.dieuHau;
    const dung1 = phuUc.dungSingle || phuUc.dungThan[0];
    const hy1 = phuUc.hySingle || phuUc.hyThan[0];
    const ky1 = phuUc.kySingle || phuUc.kyThan[0];
    const cuu1 = phuUc.cuuSingle || sa.dmElem;
    const dm = pillars.day.can;
    const dmElem = pillars.day.canElement;
    const monthElem = pillars.month.chiElement;

    const dvList = luckPillars.daiVanList || [];
    const activeDV = dvList.find(d => d.index === selectedDvIndex) || dvList[0];
    const activeLN = (activeDV?.luuNien || []).find(l => l.year === selectedLnYear) || (activeDV?.luuNien || [])[0];

    const shortToFullTT = {
      'Quan': 'Chính Quan', 'Sát': 'Thất Sát', 'Ấn': 'Chính Ấn', 'Kiêu': 'Thiên Ấn',
      'Thực': 'Thực Thần', 'Thương': 'Thương Quan', 'Tài': 'Chính Tài', 'T.Tài': 'Thiên Tài',
      'Tỷ': 'Tỷ Kiên', 'Kiếp': 'Kiếp Tài'
    };

    const getGodRoleBadge = (el) => {
      if (el === dung1) return { label: `🎯 Dụng Thần (${el})`, color: '#15803d', bg: '#dcfce7' };
      if (el === hy1) return { label: `✨ Hỷ Thần (${el})`, color: '#0f766e', bg: '#ccfbf1' };
      if (el === ky1) return { label: `⚠️ Kỵ Thần (${el})`, color: '#dc2626', bg: '#fee2e2' };
      if (el === cuu1) return { label: `🚫 Cừu Thần (${el})`, color: '#b45309', bg: '#fef3c7' };
      return { label: `⚖️ Nhàn Thần (${el})`, color: '#475569', bg: '#f1f5f9' };
    };

    // ------------------------------------------------------------------------
    // 1. BÀN HỢP THAM 6 TRỤ ĐỘNG (4 TRỤ GỐC + TRỤ ĐẠI VẬN + TRỤ LƯU NIÊN)
    // ------------------------------------------------------------------------
    const natalCols = [
      { key: 'year', kind: 'natal', title: 'Trụ Năm (Gốc)', sub: '1–16t • Ông Bà', can: pillars.year.can, chi: pillars.year.chi, canElem: pillars.year.canElement, chiElem: pillars.year.chiElement, ttCan: pillars.year.thapThanCan.name, ttChi: pillars.year.tangCan[0].thapThan.name, napAm: pillars.year.napAm.name, truongSinh: pillars.year.truongSinhDay },
      { key: 'month', kind: 'natal', title: 'Trụ Tháng (Lệnh)', sub: '17–32t • Sự Nghiệp', can: pillars.month.can, chi: pillars.month.chi, canElem: pillars.month.canElement, chiElem: pillars.month.chiElement, ttCan: pillars.month.thapThanCan.name, ttChi: pillars.month.tangCan[0].thapThan.name, napAm: pillars.month.napAm.name, truongSinh: pillars.month.truongSinhDay },
      { key: 'day', kind: 'natal', title: 'Trụ Ngày (Mệnh)', sub: '33–48t • Bản Thân/Vợ Chồng', can: pillars.day.can, chi: pillars.day.chi, canElem: pillars.day.canElement, chiElem: pillars.day.chiElement, ttCan: 'NHẬT CHỦ', ttChi: pillars.day.tangCan[0].thapThan.name, napAm: pillars.day.napAm.name, truongSinh: pillars.day.truongSinhDay },
      { key: 'hour', kind: 'natal', title: 'Trụ Giờ (Quả)', sub: '49t+ • Con Cái/Hậu Vận', can: pillars.hour.can, chi: pillars.hour.chi, canElem: pillars.hour.canElement, chiElem: pillars.hour.chiElement, ttCan: pillars.hour.thapThanCan.name, ttChi: pillars.hour.tangCan[0].thapThan.name, napAm: pillars.hour.napAm.name, truongSinh: pillars.hour.truongSinhDay }
    ];

    const dvCol = activeDV ? {
      key: 'daivan',
      kind: 'dynamic_dv',
      title: `Trụ Đại Vận (${activeDV.ageFrom}–${activeDV.ageTo}t)`,
      sub: `${activeDV.yearFrom}–${activeDV.yearTo} • Vận 10 Năm`,
      can: activeDV.can,
      chi: activeDV.chi,
      canElem: activeDV.canElem,
      chiElem: activeDV.chiElem,
      ttCan: activeDV.thapThanCan.name,
      ttChi: activeDV.thapThanChi.name,
      napAm: activeDV.napAm.name,
      truongSinh: activeDV.truongSinh,
      score: activeDV.score,
      godRole: getGodRoleBadge(activeDV.chiElem === dung1 || activeDV.canElem === dung1 ? dung1 : activeDV.chiElem)
    } : null;

    const lnCol = activeLN ? {
      key: 'luunien',
      kind: 'dynamic_ln',
      title: `Trụ Năm ${activeLN.year} (${activeLN.age}t)`,
      sub: `Lưu Niên Đang Chọn`,
      can: activeLN.can,
      chi: activeLN.chi,
      canElem: activeLN.canElem,
      chiElem: activeLN.chiElem,
      ttCan: shortToFullTT[activeLN.thapThanCan] || activeLN.thapThanCan,
      ttChi: shortToFullTT[activeLN.thapThanChi] || activeLN.thapThanChi,
      napAm: LunarEngine.getNapAm(activeLN.can, activeLN.chi)?.name || '',
      truongSinh: activeLN.truongSinh || '',
      score: activeLN.score,
      godRole: getGodRoleBadge(activeLN.chiElem === dung1 || activeLN.canElem === dung1 ? dung1 : activeLN.chiElem)
    } : null;

    const sixPillars = [...natalCols, ...(dvCol ? [dvCol] : []), ...(lnCol ? [lnCol] : [])];

    // Quét tương tác động giữa (Đại Vận, Lưu Niên) và 4 Trụ Gốc
    const canHopMap = { 'Giáp': 'Kỷ', 'Kỷ': 'Giáp', 'Ất': 'Canh', 'Canh': 'Ất', 'Bính': 'Tân', 'Tân': 'Bính', 'Đinh': 'Nhâm', 'Nhâm': 'Đinh', 'Mậu': 'Quý', 'Quý': 'Mậu' };
    const canHopElem = { 'Giáp': 'Thổ', 'Kỷ': 'Thổ', 'Ất': 'Kim', 'Canh': 'Kim', 'Bính': 'Thủy', 'Tân': 'Thủy', 'Đinh': 'Mộc', 'Nhâm': 'Mộc', 'Mậu': 'Hỏa', 'Quý': 'Hỏa' };
    const canXungMap = { 'Giáp': 'Canh', 'Canh': 'Giáp', 'Ất': 'Tân', 'Tân': 'Ất', 'Bính': 'Nhâm', 'Nhâm': 'Bính', 'Đinh': 'Quý', 'Quý': 'Đinh' };
    const lucHopMap = { 'Tý': 'Sửu', 'Sửu': 'Tý', 'Dần': 'Hợi', 'Hợi': 'Dần', 'Mão': 'Tuất', 'Tuất': 'Mão', 'Thìn': 'Dậu', 'Dậu': 'Thìn', 'Tỵ': 'Thân', 'Thân': 'Tỵ', 'Ngọ': 'Mùi', 'Mùi': 'Ngọ' };
    const lucXungMap = { 'Tý': 'Ngọ', 'Ngọ': 'Tý', 'Sửu': 'Mùi', 'Mùi': 'Sửu', 'Dần': 'Thân', 'Thân': 'Dần', 'Mão': 'Dậu', 'Dậu': 'Mão', 'Thìn': 'Tuất', 'Tuất': 'Thìn', 'Tỵ': 'Hợi', 'Hợi': 'Tỵ' };

    const dynamicAlerts = [];

    if (dvCol && lnCol) {
      // 1) Tuế Vận Tịnh Lâm / Tuế Vận Tương Xung / Thiên Hợp Địa Hợp giữa Đại Vận & Lưu Niên
      if (dvCol.can === lnCol.can && dvCol.chi === lnCol.chi) {
        dynamicAlerts.push({
          type: 'TUE_VAN_TINH_LAM',
          severity: 'high',
          badge: '🔥 Tuế Vận Tịnh Lâm',
          color: '#b45309',
          bg: '#fffbeb',
          title: `Năm ${activeLN.year} (${lnCol.can} ${lnCol.chi}) trùng khít với Đại Vận (${dvCol.can} ${dvCol.chi})`,
          desc: `Cổ thư gọi là **"Tuế Vận Tịnh Lâm"** — năng lượng của Đại Vận tăng gấp đôi trong năm ${activeLN.year}. ${[dung1, hy1].includes(lnCol.chiElem) ? `Vì ${lnCol.chiElem} là **Dụng/Hỷ Thần**, năm nay sẽ có bước tiến đột phá gấp bội về công danh và tài sản!` : `Vì ${lnCol.chiElem} không phải Dụng thần, năm nay nên hành sự điềm tĩnh, tránh thay đổi mạo hiểm và giữ quỹ dự phòng an toàn.`}`
        });
      } else if (lucXungMap[dvCol.chi] === lnCol.chi) {
        const isTianKe = canXungMap[dvCol.can] === lnCol.can;
        dynamicAlerts.push({
          type: 'TUE_VAN_XUNG',
          severity: 'high',
          badge: isTianKe ? '⚡ Tuế Vận Thiên Khắc Địa Xung' : '🔄 Tuế Vận Tương Xung',
          color: '#dc2626',
          bg: '#fef2f2',
          title: `Trụ Năm ${activeLN.year} (${lnCol.can} ${lnCol.chi}) xung thẳng Trụ Đại Vận (${dvCol.can} ${dvCol.chi})`,
          desc: `Giữa vận 10 năm và năm ${activeLN.year} có sự đối xung (${dvCol.chi} – ${lnCol.chi}), báo hiệu một năm có nhiều sự dịch chuyển về vị trí công việc, nơi ở hoặc chiến lược kinh doanh. Nên chủ động đi công tác xa, đổi mới sáng tạo hoặc mua sắm tài sản để "ứng xung".`
        });
      } else if (canHopMap[dvCol.can] === lnCol.can && lucHopMap[dvCol.chi] === lnCol.chi) {
        dynamicAlerts.push({
          type: 'TUE_VAN_SONG_HOP',
          severity: 'good',
          badge: '🌟 Tuế Vận Thiên Hợp Địa Hợp',
          color: '#15803d',
          bg: '#f0fdf4',
          title: `Năm ${activeLN.year} (${lnCol.can} ${lnCol.chi}) Song Hợp với Đại Vận (${dvCol.can} ${dvCol.chi})`,
          desc: `Thiên Can Ngũ Hợp (${dvCol.can}–${lnCol.can}) đi cùng Địa Chi Lục Hợp (${dvCol.chi}–${lnCol.chi}): năm nay nhân duyên xã hội, hợp tác làm ăn và quý nhân nâng đỡ cực kỳ viên mãn!`
        });
      }

      // 2) Quét tương tác của Đại Vận & Lưu Niên với từng Trụ Gốc (Năm, Tháng, Ngày, Giờ)
      const dynSources = [
        { srcLabel: `Đại Vận ${dvCol.can} ${dvCol.chi}`, can: dvCol.can, chi: dvCol.chi, elem: dvCol.chiElem },
        { srcLabel: `Năm ${activeLN.year} (${lnCol.can} ${lnCol.chi})`, can: lnCol.can, chi: lnCol.chi, elem: lnCol.chiElem }
      ];

      dynSources.forEach(src => {
        natalCols.forEach(nat => {
          const isSameCan = src.can === nat.can;
          const isSameChi = src.chi === nat.chi;
          const isCanHop = canHopMap[src.can] === nat.can;
          const isChiHop = lucHopMap[src.chi] === nat.chi;
          const isCanXung = canXungMap[src.can] === nat.can;
          const isChiXung = lucXungMap[src.chi] === nat.chi;

          if (isSameCan && isSameChi) {
            dynamicAlerts.push({
              type: 'PHUC_NGAM',
              severity: 'medium',
              badge: `🔁 Phục Ngâm ${nat.title.split(' (')[0]}`,
              color: '#b45309',
              bg: '#fffbeb',
              title: `${src.srcLabel} trùng khít (Phục Ngâm) với ${nat.title} (${nat.can} ${nat.chi})`,
              desc: `Hiện tượng **Phục Ngâm** tại ${nat.title} (${nat.sub}): nhắc nhở bạn dễ có sự trăn trở nội tâm hoặc lặp lại một bài toán cũ liên quan đến **${nat.sub.split('•')[1]?.trim() || nat.sub}**. Giữ tâm bình tĩnh và chia sẻ với người thân sẽ giúp mọi việc nhẹ nhàng.`
            });
          } else if (isCanXung && isChiXung) {
            dynamicAlerts.push({
              type: 'THIEN_KHAC_DIA_XUNG',
              severity: 'high',
              badge: `⚡ Thiên Khắc Địa Xung (${nat.title.split(' (')[0]})`,
              color: '#dc2626',
              bg: '#fef2f2',
              title: `${src.srcLabel} Thiên Khắc Địa Xung với ${nat.title} (${nat.can} ${nat.chi})`,
              desc: `Cả Thiên Can (${src.can}–${nat.can}) lẫn Địa Chi (${src.chi}–${nat.chi}) đều xung kích vào ${nat.title} (${nat.sub}). Đây là dấu hiệu có **bước ngoặt đổi mới lớn** về ${nat.sub.split('•')[1]?.trim() || nat.sub} — nên chủ động thay đổi tích cực (sửa nhà, đi xa, khám sức khỏe định kỳ, nhường nhịn trong giao tiếp) để biến xung động thành đòn bẩy bứt phá.`
            });
          } else if (isCanHop && isChiHop) {
            dynamicAlerts.push({
              type: 'THIEN_HOP_DIA_HOP',
              severity: 'good',
              badge: `💞 Thiên Hợp Địa Hợp (${nat.title.split(' (')[0]})`,
              color: '#15803d',
              bg: '#f0fdf4',
              title: `${src.srcLabel} Thiên Hợp Địa Hợp với ${nat.title} (${nat.can} ${nat.chi})`,
              desc: `Sự gắn kết tuyệt đẹp cả trên Thiên Can (${src.can}–${nat.can}) lẫn dưới Địa Chi (${src.chi}–${nat.chi}) tại ${nat.title} (${nat.sub})! Báo hiệu đại quý nhân xuất hiện, tin vui hỷ sự, cưới hỏi hoặc ký kết hợp đồng lớn thành công.`
            });
          } else if (isChiXung) {
            dynamicAlerts.push({
              type: 'LUC_XUNG_DONG',
              severity: 'medium',
              badge: `🌊 Xung Động ${nat.title.split(' (')[0]}`,
              color: '#0369a1',
              bg: '#f0f9ff',
              title: `${src.srcLabel} Lục Xung (${src.chi} – ${nat.chi}) với ${nat.title}`,
              desc: `Chi **${src.chi}** kích hoạt sự dịch chuyển tại ${nat.title} (${nat.sub}): tạo động lực đổi mới môi trường, đi lại nhiều hơn hoặc mở khóa tiềm năng ẩn giấu tại cung này.`
            });
          } else if (isChiHop) {
            dynamicAlerts.push({
              type: 'LUC_HOP_DONG',
              severity: 'good',
              badge: `🤝 Lục Hợp ${nat.title.split(' (')[0]}`,
              color: '#0f766e',
              bg: '#f0fdfa',
              title: `${src.srcLabel} Lục Hợp (${src.chi} – ${nat.chi}) với ${nat.title}`,
              desc: `Chi **${src.chi}** kết hợp êm ấm với ${nat.title} (${nat.sub}): mang lại sự hòa thuận, quý nhân trợ lực và tháo gỡ mọi xung đột tại cung vị này.`
            });
          }
        });
      });

      // 3) Kiểm tra Tam Hợp Cục Động khi ghép cả 6 Chi (4 Trụ Gốc + Đại Vận + Lưu Niên)
      const all6Chis = sixPillars.map(p => p.chi);
      const natal4Chis = natalCols.map(p => p.chi);
      const tamHopGroups = [
        { chis: ['Thân', 'Tý', 'Thìn'], elem: 'Thủy', name: 'Tam Hợp Thân – Tý – Thìn Hóa Thủy Cục' },
        { chis: ['Hợi', 'Mão', 'Mùi'], elem: 'Mộc', name: 'Tam Hợp Hợi – Mão – Mùi Hóa Mộc Cục' },
        { chis: ['Dần', 'Ngọ', 'Tuất'], elem: 'Hỏa', name: 'Tam Hợp Dần – Ngọ – Tuất Hóa Hỏa Cục' },
        { chis: ['Tỵ', 'Dậu', 'Sửu'], elem: 'Kim', name: 'Tam Hợp Tỵ – Dậu – Sửu Hóa Kim Cục' }
      ];
      tamHopGroups.forEach(g => {
        const hadInNatal = g.chis.every(c => natal4Chis.includes(c));
        const hasIn6 = g.chis.every(c => all6Chis.includes(c));
        if (hasIn6 && !hadInNatal) {
          const isFav = [dung1, hy1].includes(g.elem);
          dynamicAlerts.push({
            type: 'TAM_HOP_DONG',
            severity: isFav ? 'good' : 'medium',
            badge: `🔮 Hội Đủ Tam Hợp ${g.elem} Cục`,
            color: isFav ? '#15803d' : '#7c3aed',
            bg: isFav ? '#f0fdf4' : '#f5f3ff',
            title: `Đại Vận & Năm ${activeLN.year} ghép đủ bộ "${g.name}" với Lá Số Gốc!`,
            desc: `Nhờ chữ của Thời Vận đến ghép vào, 6 trụ hội đủ 3 chữ **${g.chis.join(' – ')}** tạo thành luồng năng lượng **Hành ${g.elem}** cực mạnh. ${isFav ? `Vì **${g.elem}** là **Dụng/Hỷ Thần** của bạn, đây là thời cơ vàng để quy tụ đội nhóm, hợp tác lớn và nhân rộng tài sản!` : `Do năng lượng **${g.elem}** tăng vọt, bạn nên dùng hành **Dụng Thần (${dung1})** làm trọng tâm điều tiết để giữ thế cân bằng.`}`
          });
        }
      });
    }

    if (dynamicAlerts.length === 0) {
      dynamicAlerts.push({
        type: 'BINH_HOA',
        severity: 'good',
        badge: '✨ Tuế Vận Bình Hòa Ổn Định',
        color: '#0f766e',
        bg: '#f0fdfa',
        title: `Đại Vận & Năm ${activeLN?.year || 2026} giao hòa êm đềm với 4 Trụ Gốc`,
        desc: `Giữa Trụ Đại Vận, Trụ Lưu Niên và 4 Trụ nguyên cục không xảy ra xung khắc gay gắt. Bạn hoàn toàn làm chủ nhịp độ cuộc sống, thuận lợi triển khai các mục tiêu dài hạn theo đúng kế hoạch.`
      });
    }

    // ------------------------------------------------------------------------
    // 2. GIẢI MÃ "HỢP HÓA THÀNH CÔNG HAY HỢP BÁN (TRÓI BUỘC)" TRONG NGUYÊN CỤC
    // ------------------------------------------------------------------------
    const rawRel = [...(interactions.canRelations || []), ...(interactions.chiRelations || [])];
    const generateOrder = { 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim', 'Kim': 'Thủy', 'Thủy': 'Mộc' };

    const natalInteractionsUpgraded = rawRel.map(r => {
      if (!r.element) {
        return {
          ...r,
          hoaVerdictBadge: '⚡ Xung / Hình / Hại (Kích Hoạt Dịch Chuyển)',
          hoaVerdictColor: '#b45309',
          hoaVerdictBg: '#fffbeb',
          hoaExplanation: `Đây là tương tác động lực học giúp phá vỡ sự trì trệ, thúc đẩy bạn đổi mới tư duy hoặc dịch chuyển môi trường để trưởng thành.`
        };
      }
      // Kiểm tra điều kiện Hợp Hóa theo Nguyệt Lệnh (Chi Tháng)
      const isMonthMatch = r.element === monthElem || generateOrder[monthElem] === r.element;
      const isHoaFav = [dung1, hy1].includes(r.element);

      if (isMonthMatch) {
        return {
          ...r,
          hoaVerdictBadge: `🔥 Hợp Hóa Đắc Lệnh ➔ Hóa ${r.element} Thành Công`,
          hoaVerdictColor: isHoaFav ? '#15803d' : '#7c3aed',
          hoaVerdictBg: isHoaFav ? '#dcfce7' : '#f3e8ff',
          hoaExplanation: `Do sinh vào tháng **${pillars.month.chi} (Hành ${monthElem})** ủng hộ trực tiếp cho khí **${r.element}**, cặp hợp này **Hợp Hóa Thành Công** thành nguồn năng lượng **${r.element}** dồi dào! ${isHoaFav ? `Tuyệt vời hơn, hành **${r.element}** chính là **Dụng/Hỷ Thần** của bạn — mang lại phúc lộc và tài năng thiên bẩm lớn.` : `Năng lượng **${r.element}** rất mạnh, nên kết hợp thêm Dụng Thần **${dung1}** để cân bằng.`}`
        };
      } else {
        return {
          ...r,
          hoaVerdictBadge: `🔗 Hợp Nhi Bất Hóa (Hợp Tình / Gắn Kết Tự Nhiên)`,
          hoaVerdictColor: '#0369a1',
          hoaVerdictBg: '#e0f2fe',
          hoaExplanation: `Vì tháng sinh **${pillars.month.chi} (Hành ${monthElem})** không phải mùa vượng của hành **${r.element}**, cặp hợp này thuộc dạng **"Hợp Nhi Bất Hóa" (Hợp Tình)** — nghĩa là 2 chữ quyến luyến, gắn kết hòa thuận với nhau về mặt tình cảm và quan hệ xã hội, nhưng mỗi chữ vẫn giữ nguyên ngũ hành gốc chứ không biến đổi hoàn toàn sang hành ${r.element}.`
        };
      }
    });

    // ------------------------------------------------------------------------
    // 3. GIẢI MÃ CHUYÊN SÂU "12 VÒNG TRƯỜNG SINH" & BÍ MẬT "NHẬT CHỦ TỰ TỌA"
    // ------------------------------------------------------------------------
    const TRUONG_SINH_MEANINGS = {
      'Trường Sinh': {
        energy: '90% (Khởi sinh tươi mới)',
        icon: '🌱',
        selfSeatDesc: 'Nhật chủ ngồi trên đất **Trường Sinh**: Bạn như mầm cây mùa xuân tràn đầy sức sống, nhân hậu, ham học hỏi, có quý nhân nâng đỡ tự nhiên và hôn nhân êm ấm, bạn đời hiền lương.',
        generalDesc: 'Khởi đầu mới mẻ, sinh sôi nảy nở, sức khỏe dẻo dai và có duyên phát triển lâu dài.'
      },
      'Mộc Dục': {
        energy: '65% (Đào hoa & Tinh tế)',
        icon: '🌸',
        selfSeatDesc: 'Nhật chủ ngồi trên đất **Mộc Dục (Sao Đào Hoa nội tại)**: Bạn có gu thẩm mỹ tinh tế, nhạy cảm nghệ thuật, sức hút nhân duyên lớn và thích sự tự do đổi mới.',
        generalDesc: 'Nhạy bén với cái đẹp, giao tiếp thu hút; cần giữ sự kiên định để tránh phân tâm.'
      },
      'Quan Đới': {
        energy: '82% (Trưởng thành & Danh dự)',
        icon: '🎓',
        selfSeatDesc: 'Nhật chủ ngồi trên đất **Quan Đới**: Bạn có chí tiến thủ rất cao ngay từ thời trẻ, trọng danh dự, thích học hỏi nâng tầm bản thân và người bạn đời cũng là người có năng lực, lễ nghĩa.',
        generalDesc: 'Giai đoạn đội mũ mặc áo ra đời lập nghiệp, đầy nhiệt huyết và cầu tiến.'
      },
      'Lâm Quan': {
        energy: '95% (Chuyên Lộc Tự Lập)',
        icon: '🏛️',
        selfSeatDesc: 'Nhật chủ ngồi trên đất **Lâm Quan (Tự tọa Lộc)**: Bạn cực kỳ độc lập, tự lực cánh sinh giỏi, tài lộc vững vàng nhờ chính thực lực chuyên môn của mình ("Thực lộc tự nhiên").',
        generalDesc: 'Đạt độ chín muồi về năng lực quản lý, tài chính vững chãi và làm chủ cuộc chơi.'
      },
      'Đế Vượng': {
        energy: '100% (Đỉnh Cao Quyền Uy)',
        icon: '👑',
        selfSeatDesc: 'Nhật chủ ngồi trên đất **Đế Vượng**: Nội lực bản thân cực kỳ mạnh mẽ, quyết đoán, có khí chất thủ lĩnh đứng đầu. Trong hôn nhân cần lắng nghe và nhường nhịn bạn đời để giữ hòa khí.',
        generalDesc: 'Năng lượng đạt cực đỉnh, bản lĩnh tự chủ cao, dám gánh vác đại sự.'
      },
      'Suy': {
        energy: '60% (Điềm Đạm & Chín Chắn)',
        icon: '🍵',
        selfSeatDesc: 'Nhật chủ ngồi trên đất **Suy**: Đừng hiểu nhầm chữ "Suy" là kém may mắn! Trong mệnh lý, Suy là trạng thái **"Qua đỉnh cao nên trở nên điềm đạm, khôn ngoan, sâu sắc và không thích phô trương"**. Bạn làm việc cẩn trọng nên rất ít khi thất bại.',
        generalDesc: 'Tinh thần điềm tĩnh, chín chắn, ưu tiên sự an toàn và chiều sâu trí tuệ.'
      },
      'Bệnh': {
        energy: '52% (Thấu Cảm & Nghệ Thuật)',
        icon: '🎨',
        selfSeatDesc: 'Nhật chủ ngồi trên đất **Bệnh**: Chữ "Bệnh" ở đây chỉ **tâm hồn giàu lòng trắc ẩn, nhạy cảm tinh tế và hay suy tư lo lắng cho người khác**, rất có năng khiếu về tâm lý, y dược, nghệ thuật hoặc tư vấn.',
        generalDesc: 'Trực giác nhạy bén, giàu tình thương người, trí tưởng tượng phong phú.'
      },
      'Tử': {
        energy: '45% (Tập Trung & Chuyên Sâu)',
        icon: '🧘',
        selfSeatDesc: 'Nhật chủ ngồi trên đất **Tử**: Tượng trưng cho **sự tĩnh lặng nội tâm, khả năng tập trung đào sâu nghiên cứu một lĩnh vực đến tận cùng** mà không thích ồn ào náo nhiệt.',
        generalDesc: 'Nội tâm tĩnh tại, suy nghĩ thấu đáo, hợp học thuật chuyên sâu và hoạch định ngầm.'
      },
      'Mộ': {
        energy: '75% (Kho Tàng Tích Lũy)',
        icon: '🏦',
        selfSeatDesc: 'Nhật chủ ngồi trên đất **Mộ (Kho Tàng)**: Bạn là người cực kỳ giỏi giữ tiền, kín tiếng, biết tích lũy tài sản ngầm và quản lý tài chính chặt chẽ. Khi gặp năm Xung mở kho sẽ phát tài lớn!',
        generalDesc: 'Năng lượng thu vào trong kho cất giữ, chủ về tích lũy bền vững và cẩn trọng.'
      },
      'Tuyệt': {
        energy: '50% (Đột Phá & Linh Hoạt)',
        icon: '🦋',
        selfSeatDesc: 'Nhật chủ ngồi trên đất **Tuyệt ("Tuyệt xứ逢sinh" — Trong tĩnh sinh động)**: Bạn có tư duy cực kỳ linh hoạt, không bị trói buộc bởi lối mòn cũ, giỏi xoay chuyển tình thế bất ngờ và có trực giác nhạy bén.',
        generalDesc: 'Biến hóa linh hoạt, rũ bỏ cái cũ để tái sinh mạnh mẽ theo hướng hoàn toàn mới.'
      },
      'Thai': {
        energy: '68% (Ý Tưởng & Hoài Bão)',
        icon: '🥚',
        selfSeatDesc: 'Nhật chủ ngồi trên đất **Thai**: Giống như thai nhi đang ấp ủ trong bụng mẹ, bạn luôn tràn đầy ý tưởng mới, giàu trí tưởng tượng, lạc quan và hay được người xung quanh yêu mến bảo vệ.',
        generalDesc: 'Khởi nguồn của các kế hoạch mới, sáng tạo và nhiều ước mơ lớn.'
      },
      'Dưỡng': {
        energy: '78% (Nuôi Dưỡng & Phúc Hậu)',
        icon: '🌿',
        selfSeatDesc: 'Nhật chủ ngồi trên đất **Dưỡng**: Bạn có phong thái ôn hòa, điềm đạm, biết cách bồi dưỡng sức mạnh và tích lũy nhân mạch từng bước vững chắc, hậu vận rất an nhàn sung túc.',
        generalDesc: 'Được nuôi dưỡng êm đềm, tích tụ năng lượng ổn định và bền bỉ.'
      }
    };

    const dayTS = pillars.day.truongSinhDay;
    const dayTSInfo = TRUONG_SINH_MEANINGS[dayTS] || TRUONG_SINH_MEANINGS['Dưỡng'];

    const truongSinhDeep = {
      daySelfSeatTitle: `${dayTSInfo.icon} Nhật Chủ Tự Tọa "${dayTS}" (${pillars.day.can} ngồi trên ${pillars.day.chi})`,
      daySelfSeatEnergy: dayTSInfo.energy,
      daySelfSeatDesc: dayTSInfo.selfSeatDesc,
      pillarsTS: natalCols.map(c => {
        const info = TRUONG_SINH_MEANINGS[c.truongSinh] || TRUONG_SINH_MEANINGS['Dưỡng'];
        return {
          pillarTitle: c.title,
          canChi: `${c.can} ${c.chi}`,
          tsName: c.truongSinh,
          icon: info.icon,
          energy: info.energy,
          desc: info.generalDesc
        };
      })
    };

    // ------------------------------------------------------------------------
    // 4. GIẢI MÃ CHUYÊN SÂU "TUẦN KHÔNG VONG" TẠI 4 TRỤ & NĂM "XUẤT KHÔNG / XUNG THỰC"
    // ------------------------------------------------------------------------
    const dayKV = pillars.day.khongVong || []; // 2 chi Không Vong tính từ Trụ Ngày (Quan trọng số 1)
    const yearKV = pillars.year.khongVong || []; // 2 chi Không Vong tính từ Trụ Năm

    const kvPillarMeanings = {
      year: {
        name: 'Trụ Năm Lâm Không Vong (Niên Không)',
        meaning: 'Giai đoạn thiếu thời (1–16 tuổi) tự lập sớm, ít dựa dẫm vào tài sản sẵn có của ông bà tổ tiên; càng đi xa quê hương hoặc tự tay lập nghiệp phương xa càng thành công rực rỡ.'
      },
      month: {
        name: 'Trụ Tháng Lâm Không Vong (Nguyệt Không)',
        meaning: 'Sự nghiệp thanh niên (17–32 tuổi) thường trải qua sự đổi nghề, chuyển hướng hoặc làm các ngành nghề đòi hỏi trí tuệ vô hình, sáng tạo, công nghệ, giáo dục, nghệ thuật hoặc tư vấn chiến lược.'
      },
      day: {
        name: 'Trụ Ngày Lâm Không Vong (Nhật Không / Phu Thê Không)',
        meaning: 'Nội tâm bạn sâu sắc, có duyên với triết học/tâm linh; trong hôn nhân không nên cầu toàn hình thức bề ngoài mà cần sự đồng điệu tâm hồn với người bạn đời.'
      },
      hour: {
        name: 'Trụ Giờ Lâm Không Vong (Thời Không)',
        meaning: 'Tư duy về già phóng khoáng, thích cuộc sống tự do thanh tĩnh; con cái sau này thường đi học xa, lập nghiệp phương xa hoặc làm nghề sáng tạo độc lập.'
      }
    };

    const elementKVAphorisms = {
      'Kim': '🔔 **"Kim Không tắc minh" (Kim gặp Không Vong như chuông đồng rỗng ruột — gõ lên tiếng vang xa vạn dặm)**: Rất có lợi cho danh tiếng, truyền thông, ca hát, diễn thuyết, giảng dạy và xây dựng thương hiệu cá nhân!',
      'Hỏa': '🔥 **"Hỏa Không tắc phát / tắc quang" (Hỏa gặp Không Vong như ngọn lửa gặp khoảng không thoáng đãng — bùng sáng rực rỡ)**: Trí tuệ cực kỳ thông minh, sáng tạo vượt bậc, thi cử và công nghệ đều dễ tỏa sáng!',
      'Thủy': '💧 **"Thủy Không tắc thanh" (Thủy gặp Không Vong như dòng suối chảy qua khe núi trống — nước càng trong trẻo lưu thông)**: Tư duy linh hoạt, mưu lược sâu sắc, giỏi ngoại giao và ứng biến.',
      'Mộc': '🌿 **"Mộc Không tắc chiết / tắc thông" (Gỗ rỗng ruột hóa thành ống tiêu, tiếng đàn)**: Khuyên bạn nên dùng trí tuệ mềm dẻo, nghệ thuật và chuyên môn tinh hoa thay vì đối đầu cứng nhắc.',
      'Thổ': '⛰️ **"Thổ Không tắc băng / tắc thông" (Đất rỗng tạo thành hang động chứa kho báu hoặc đường hầm thông suốt)**: Nhắc nhở cần quản lý tài sản thực tế chặt chẽ, đồng thời bạn có khả năng khai mở những thị trường ngách độc đáo.'
    };

    const hitPillars = [];
    natalCols.forEach(c => {
      const hitByDay = c.key !== 'day' && dayKV.includes(c.chi);
      const hitByYear = c.key !== 'year' && yearKV.includes(c.chi);
      if (hitByDay || hitByYear) {
        const isKyElem = [ky1, cuu1].includes(c.chiElem);
        const isDungElem = [dung1, hy1].includes(c.chiElem);
        hitPillars.push({
          pillarKey: c.key,
          pillarTitle: c.title,
          chi: c.chi,
          chiElem: c.chiElem,
          sourceKV: hitByDay ? `Không Vong theo Trụ Ngày (${dayKV.join('-')})` : `Không Vong theo Trụ Năm (${yearKV.join('-')})`,
          palaceMeaning: kvPillarMeanings[c.key].meaning,
          aphorism: elementKVAphorisms[c.chiElem],
          godImpact: isKyElem
            ? `🎉 **Kỵ/Cừu Thần Lâm Không Vong (Hung Tinh Hóa Cát!):** Chữ **${c.chi} (${c.chiElem})** vốn là hành gây áp lực cho mệnh, nay rơi vào Không Vong nên **giảm đi 70% sức khắc phá** ("Kỵ thần lạc Không phản vi Cát") — giúp bạn hóa giải tai ách một cách kỳ diệu!`
            : (isDungElem
              ? `💡 **Dụng/Hỷ Thần Lâm Không Vong (Cần Năm Xuất Không Để Bùng Nổ):** Chữ **${c.chi} (${c.chiElem})** là hành tốt của bạn đang tạm ẩn mình trong Không Vong. Khi đến các **Năm Điền Thực (${c.chi})** hoặc **Năm Xung Thực (${lucXungMap[c.chi]})**, năng lượng quý giá này sẽ được đánh thức 100%!`
              : `⚖️ **Nhàn Thần Lâm Không Vong:** Mang lại tâm hồn tự tại, nhạy bén trực giác và năng khiếu sáng tạo độc lập.`)
        });
      }
    });

    // Tìm các năm Xuất Không (Điền Thực = trùng chi KV, Xung Thực = xung chi KV) cho 2 chữ dayKV
    const xuatKhongYears = [];
    const clashDayKV = dayKV.map(ch => lucXungMap[ch]);
    for (let y = 2024; y <= 2038; y++) {
      const yChi = ['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi'][y % 12];
      const yCan = ['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ'][y % 10];
      if (dayKV.includes(yChi)) {
        xuatKhongYears.push({ year: y, canChi: `${yCan} ${yChi}`, mode: `Điền Thực (Lấp đầy chữ ${yChi})`, chiElem: CHI_ELEMENT[CHI.indexOf(yChi)] });
      } else if (clashDayKV.includes(yChi)) {
        const targetKV = lucXungMap[yChi];
        xuatKhongYears.push({ year: y, canChi: `${yCan} ${yChi}`, mode: `Xung Thực (${yChi} xung đánh thức ${targetKV})`, chiElem: CHI_ELEMENT[CHI.indexOf(yChi)] });
      }
    }

    const khongVongDeep = {
      dayKV,
      yearKV,
      dayKVElems: dayKV.map(ch => ({ chi: ch, elem: CHI_ELEMENT[CHI.indexOf(ch)], clashChi: lucXungMap[ch], aphorism: elementKVAphorisms[CHI_ELEMENT[CHI.indexOf(ch)]] })),
      hitPillars,
      xuatKhongYears: xuatKhongYears.slice(0, 6)
    };

    // ------------------------------------------------------------------------
    // 5. BẢN ĐỒ CÁC MỐC "TUỔI GIAO VẬN" (CHUYỂN GIAO GIỮA 9 ĐẠI VẬN 10 NĂM)
    // ------------------------------------------------------------------------
    const giaoVanTransitions = [];
    for (let i = 0; i < dvList.length - 1; i++) {
      const prev = dvList[i];
      const next = dvList[i + 1];
      const isChiClash = lucXungMap[prev.chi] === next.chi;
      const isElemShift = prev.chiElem !== next.chiElem;
      const isEnteringGood = [dung1, hy1].includes(next.chiElem) || [dung1, hy1].includes(next.canElem);
      giaoVanTransitions.push({
        transitionIdx: i + 1,
        fromDV: `${prev.can} ${prev.chi} (${prev.ageFrom}–${prev.ageTo}t)`,
        toDV: `${next.can} ${next.chi} (${next.ageFrom}–${next.ageTo}t)`,
        nextDvIndex: next.index,
        transitionAge: `${prev.ageTo} ➔ ${next.ageFrom} tuổi`,
        transitionYears: `${prev.yearTo} – ${next.yearFrom}`,
        targetYear: next.yearFrom,
        isChiClash,
        isElemShift,
        isEnteringGood,
        badge: isChiClash
          ? '⚡ Giao Vận Xung Kích (Đổi Phương Hướng Lớn)'
          : (isEnteringGood ? '🌟 Giao Vận Mở Cửa Cát Vận' : '🔄 Giao Vận Chuyển Khí'),
        badgeColor: isChiClash ? '#dc2626' : (isEnteringGood ? '#15803d' : '#b45309'),
        desc: isChiClash
          ? `Chuyển từ Đại Vận **${prev.can} ${prev.chi}** sang **${next.can} ${next.chi}** có cặp chi **${prev.chi} – ${next.chi} Lục Xung** ("Hoán vận phùng xung"): Giai đoạn ${prev.yearTo}–${next.yearFrom} cuộc sống sẽ có bước ngoặt lớn về nghề nghiệp hoặc nơi ở.`
          : `Khép lại 10 năm **${prev.can} ${prev.chi}** (${prev.chiElem}) để bước sang 10 năm **${next.can} ${next.chi}** (${next.chiElem}, đạt **${next.score}đ**). ${isEnteringGood ? 'Mở ra chu kỳ 10 năm đắc Dụng/Hỷ Thần rất đáng mong đợi!' : 'Nên chuẩn bị nền tảng tài chính và sức khỏe vững vàng khi qua mốc tuổi này.'}`
      });
    }

    return {
      sixPillars,
      dynamicAlerts,
      natalInteractionsUpgraded,
      truongSinhDeep,
      khongVongDeep,
      giaoVanTransitions,
      dieuHau,
      phuUc,
      activeDV,
      activeLN
    };
  }

  return {
    generateBaziSchoolsDeep,
    generateBaziSchoolsConsensus,
    generateBaziMasterGuide,
    generateBaziAdvanced7Modules,
    generateFiveGodsEncyclopedia,
    generateBaziExecutiveSummary,
    generateBaziDynamic6PillarsAndDeepInsights,
    generateTuViSchoolsDeep,
    generateTuViSchoolsConsensus,
    generateTuViTuanTrietDeep,
    generate12PalacesDeep,
    generateTuViAdvanced8Modules,
    generateTuViExecutiveSummary,
    analyzeSelectedDaiVanAndLuuNien
  };
})();
