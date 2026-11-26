/**
 * ============================================================================
 * KNOWLEDGE BASE, ENCYCLOPEDIA & BAZI × TỬ VI SYNTHESIS ENGINE
 * ============================================================================
 * 1. Hợp Tham Bát Tự × Tử Vi (Cross-System Synthesis & Cải Vận)
 * 2. Luận giải chuyên sâu 12 Cung Tử Vi kết hợp Bát Tự
 * 3. Từ Điển Mệnh Lý (Click vào bất kỳ Sao, Thập Thần, Thần Sát để xem chi tiết)
 * 4. Danh sách Lá Số Mẫu Kinh Điển để trải nghiệm nhanh
 */

const KnowledgeBase = (() => {
  // Bảng Cải Vận Phong Thủy theo Ngũ Hành Dụng Thần
  const REMEDY_BY_ELEMENT = {
    'Mộc': {
      colors: 'Xanh lá cây, Xanh ngọc bích, Xanh rêu, Màu gỗ tự nhiên',
      colorHex: '#22c55e',
      directions: 'Phương Đông (Chính Đông), Đông Nam',
      numbers: '3, 8',
      seasons: 'Mùa Xuân (Tháng Giêng, Hai, Ba âm lịch); Giờ Dần (3h-5h) & Mão (5h-7h)',
      careers: 'Giáo dục, Đào tạo, Y dược Đông y, Xuất bản, Thiết kế nội thất/kiến trúc xanh, Nông lâm nghiệp công nghệ cao, Văn hóa nghệ thuật, Từ thiện xã hội.',
      habits: 'Trồng cây xanh ở hướng Đông phòng làm việc, đọc sách, đi bộ công viên buổi sáng, giữ tâm từ bi bao dung (Nhân).'
    },
    'Hỏa': {
      colors: 'Đỏ, Cam, Hồng, Tím, Đỏ rượu vang',
      colorHex: '#ef4444',
      directions: 'Phương Nam (Chính Nam)',
      numbers: '2, 7',
      seasons: 'Mùa Hạ (Tháng Tư, Năm, Sáu âm lịch); Giờ Tỵ (9h-11h) & Ngọ (11h-13h)',
      careers: 'Công nghệ thông tin (AI/Software), Truyền thông, Marketing, Điện tử - Năng lượng, Nghệ thuật biểu diễn, Ẩm thực - Nhà hàng, Tâm lý học, Diễn giả.',
      habits: 'Làm việc nơi đầy đủ ánh sáng mặt trời, rèn luyện thể thao năng động, giữ tác phong lễ độ nhiệt huyết (Lễ).'
    },
    'Thổ': {
      colors: 'Vàng hoàng thổ, Nâu đất, Be, Cam đất, Vàng kim ấm',
      colorHex: '#eab308',
      directions: 'Trung Cung, Đông Bắc, Tây Nam',
      numbers: '5, 0',
      seasons: 'Các tháng giao mùa (Thìn, Tuất, Sửu, Mùi); Giờ Thìn, Tuất, Sửu, Mùi',
      careers: 'Bất động sản, Xây dựng, Quản lý quỹ/Tài sản, Kho bãi, Khai khoáng, Gốm sứ - Đá quý, Quản trị nhân sự, Cố vấn chiến lược, Nông nghiệp bền vững.',
      habits: 'Giữ chữ Tín làm đầu, thiền định tĩnh tâm, sử dụng vật phẩm đá thạch anh vàng/mắt hổ hoặc gốm sứ phong thủy (Tín).'
    },
    'Kim': {
      colors: 'Trắng, Bạc, Ánh kim, Xám bạch kim, Vàng ánh kim',
      colorHex: '#e2e8f0',
      directions: 'Phương Tây (Chính Tây), Tây Bắc',
      numbers: '4, 9',
      seasons: 'Mùa Thu (Tháng Bảy, Tám, Chín âm lịch); Giờ Thân (15h-17h) & Dậu (17h-19h)',
      careers: 'Tài chính - Ngân hàng, Chứng khoán, Pháp luật, Cơ khí chế tạo, Ô tô, Trang sức kim hoàn, Quản trị rủi ro, Kiểm toán, Lực lượng vũ trang.',
      habits: 'Rèn luyện kỷ luật bản thân, không gian sống tối giản gọn gàng, trọng nghĩa khí và sự quyết đoán (Nghĩa).'
    },
    'Thủy': {
      colors: 'Xanh dương, Xanh biển sâu, Đen huyền, Xanh băng',
      colorHex: '#38bdf8',
      directions: 'Phương Bắc (Chính Bắc)',
      numbers: '1, 6',
      seasons: 'Mùa Đông (Tháng Mười, Một, Chạp âm lịch); Giờ Hợi (21h-23h) & Tý (23h-1h)',
      careers: 'Thương mại quốc tế, Logistics - Xuất nhập khẩu, Du lịch - Khách sạn, Nghiên cứu khoa học, Đầu tư lưu động, Ngoại giao, Tư vấn chiến lược.',
      habits: 'Bơi lội hoặc sống gần sông hồ biển, rèn tư duy linh hoạt mềm dẻo ("Thượng thiện nhược thủy"), phát huy trí tuệ (Trí).'
    }
  };

  // Từ điển Thập Thần Bát Tự
  const THAP_THAN_DICT = {
    'Tỷ Kiên': {
      title: 'Tỷ Kiên (比肩) - Ngang Hàng, Tự Chủ, Độc Lập',
      meaning: 'Đại diện cho bản lĩnh tự lập, ý chí kiên định, bạn bè đồng trang lứa, anh chị em hoặc đối thủ cạnh tranh trực tiếp.',
      positive: 'Trọng tình nghĩa, tự lực cánh sinh, không dễ khuất phục trước nghịch cảnh, làm việc có nguyên tắc.',
      caution: 'Nếu quá vượng dễ cố chấp, bảo thủ, khó thỏa hiệp và hao tán tiền bạc vì bạn bè (Tỷ Kiếp tranh tài).'
    },
    'Kiếp Tài': {
      title: 'Kiếp Tài (劫財) - Nhạy Bén, Hành Động, Giao Tế Rộng',
      meaning: 'Khác âm dương với Nhật Chủ, đại diện cho sự táo bạo, khả năng huy động nguồn lực đám đông, xã giao hào sảng.',
      positive: 'Nhiệt tình, phản ứng cực nhanh trước cơ hội, có tài ăn nói thu phục lòng người khi có Quan Sát chế ước.',
      caution: 'Dễ bốc đồng về tài chính, đầu cơ mạo hiểm, cần tránh bảo lãnh vay mượn khi Kiếp Tài là Kỵ thần.'
    },
    'Thực Thần': {
      title: 'Thực Thần (食神) - Phúc Lộc, Tài Hoa, Tinh Tế',
      meaning: 'Đệ nhất Phúc tinh trong Thập Thần ("Thực Thần hữu khí thắng Tài Quan"). Đại diện cho trí tuệ thâm trầm, nghệ thuật, ẩm thực, phúc thọ.',
      positive: 'Tính tình ôn hòa, rộng lượng, giỏi chuyên môn sâu, biết tận hưởng cuộc sống, sinh Tài tự nhiên và chế Thất Sát bảo vệ bản mệnh.',
      caution: 'Nếu gặp Kiêu Thần (Thiên Ấn) khắc đoạt ("Kiêu thần đoạt Thực") thì dễ gặp trắc trở về sức khỏe hoặc công việc.'
    },
    'Thương Quan': {
      title: 'Thương Quan (傷官) - Sáng Tạo, Đột Phá, Tài Hoa Xuất Chúng',
      meaning: 'Tinh hoa phát tiết ra ngoài mạnh mẽ nhất. Chủ về thông minh kiệt xuất, hùng biện, nghệ thuật, cải cách công nghệ.',
      positive: 'Tư duy vượt khuôn khổ, nhạy bén kinh doanh ("Thương quan sinh Tài") hoặc học thuật cao ("Thương quan phối Ấn").',
      caution: 'Cá tính kiêu ngạo, ghét sự gò bó; nếu gặp Chính Quan mà không có Ấn/Tài giải cứu dễ vướng thị phi quan trường.'
    },
    'Chính Tài': {
      title: 'Chính Tài (正財) - Tài Sản Bền Vững, Thực Tế, Chính Trực',
      meaning: 'Nguồn thu nhập chính đáng từ công sức, quản lý tài chính chặt chẽ, với nam mệnh còn đại diện cho người vợ chính thất.',
      positive: 'Chăm chỉ, đáng tin cậy, biết tích lũy, coi trọng gia đình và giá trị thực chất.',
      caution: 'Đôi khi quá cẩn trọng mà bỏ lỡ cơ hội đột phá hoặc tiết kiệm quá mức.'
    },
    'Thiên Tài': {
      title: 'Thiên Tài (偏財) - Đại Tài Lưu Động, Đầu Tư, Hào Sảng',
      meaning: 'Tài lộc từ kinh doanh, đầu tư, thương mại quy mô lớn; đại diện cho người cha và nhân duyên rộng mở.',
      positive: 'Nhạy bén với dòng tiền, hào phóng trọng nghĩa, giỏi nắm bắt xu hướng thị trường.',
      caution: 'Tiền đến nhanh cũng dễ đi nhanh nếu Thân nhược không gánh nổi Thiên Tài.'
    },
    'Chính Quan': {
      title: 'Chính Quan (正官) - Quyền Quý, Kỷ Luật, Danh Vị Chính Thống',
      meaning: 'Đại diện cho pháp luật, địa vị xã hội, công danh quản lý, danh dự và người chồng đối với nữ mệnh.',
      positive: 'Đàng hoàng, tự trọng, có trách nhiệm cao, dễ thăng tiến trong tổ chức lớn hoặc cơ quan nhà nước.',
      caution: 'Quá nhiều Chính Quan hóa thành áp lực, rụt rè, sợ sai.'
    },
    'Thất Sát': {
      title: 'Thất Sát / Thiên Quan (七殺) - Uy Quyền, Quyết Đoán, Tiên Phong',
      meaning: 'Năng lượng khắc chế mạnh mẽ. Khi được chế hóa (Thực chế Sát, Ấn hóa Sát) thì thành đại quyền bính.',
      positive: 'Bản lĩnh thép, quyết đoán trong khủng hoảng, có uy thế lãnh đạo, dám làm việc khó.',
      caution: 'Khi Thân nhược Sát vượng không chế hóa thì nhiều áp lực, tiểu nhân hoặc tai ách.'
    },
    'Chính Ấn': {
      title: 'Chính Ấn (正印) - Học Vấn, Quý Nhân, Từ Tâm Bảo Hộ',
      meaning: 'Đại diện cho mẹ hiền, bằng cấp, học vị, đạo đức, sự che chở và bình an nội tâm.',
      positive: 'Nhân hậu, trí tuệ sâu sắc, có quý nhân nâng đỡ, hóa giải Thất Sát thành quyền uy.',
      caution: 'Ấn quá vượng dễ sinh ỷ lại, thiếu tính thực chiến.'
    },
    'Thiên Ấn': {
      title: 'Thiên Ấn / Kiêu Thần (偏印) - Trực Giác, Kỳ Nghệ, Chuyên Sâu',
      meaning: 'Trí tuệ độc đáo, trực giác siêu nhạy, hợp với nghiên cứu chuyên sâu, công nghệ, y học, nghệ thuật, huyền học.',
      positive: 'Sáng tạo khác biệt, nhìn thấu bản chất vấn đề, mưu lược kín đáo.',
      caution: 'Dễ cô độc nội tâm hoặc đa nghi; kỵ gặp Thực Thần khi Thân đã vượng.'
    }
  };

  /**
   * Tổng hợp Hợp Tham Bát Tự × Tử Vi (Cross-System Synthesis)
   */
  function synthesizeBaziAndTuVi(bazi, tuvi) {
    const dungThan1 = bazi.schools.phuUc.dungThan[0];
    const dungThan2 = bazi.schools.phuUc.dungThan[1] || bazi.schools.phuUc.hyThan[0] || dungThan1;
    const remedy = REMEDY_BY_ELEMENT[dungThan1];

    const menhPalace = tuvi.palaces[tuvi.menhChiIdx];
    const taiPalace = tuvi.palaces.find(p => p.key === 'tai') || tuvi.palaces[(tuvi.menhChiIdx + 4) % 12];
    const quanPalace = tuvi.palaces.find(p => p.key === 'quan') || tuvi.palaces[(tuvi.menhChiIdx + 8) % 12];
    const thePalace = tuvi.palaces.find(p => p.key === 'the') || tuvi.palaces[(tuvi.menhChiIdx + 2) % 12];

    // Luận giải chi tiết 12 Cung Tử Vi kết hợp Bát Tự
    const palaceInterpretations = tuvi.palaces.map(p => {
      const mainStars = p.chinhTinh.map(s => `${s.name} (${s.brightness})`).join(', ') || 'Vô Chính Diệu (Mượn sao đối cung)';
      const goodStars = p.phuTinhTot.map(s => s.name).join(', ') || 'Không có cát tinh lớn';
      const badStars = p.phuTinhXau.map(s => s.name).join(', ') || 'Ít sát tinh';
      const phi = tuvi.phiTinhMatrix[p.chiIdx];
      const isDungThanChi = bazi.schools.phuUc.dungThan.includes(p.chiElement);

      let synthesisNote = isDungThanChi
        ? `Địa chi cung ${p.chi} thuộc hành **${p.chiElement}** trùng với **Dụng Thần Bát Tự**, nên năng lượng cung ${p.name} càng về hậu vận càng đắc lực và thuận lợi.`
        : `Địa chi cung ${p.chi} thuộc hành **${p.chiElement}**, khi hành vận tới các năm/tháng thuộc hành **${dungThan1}** sẽ kích hoạt tối đa cát khí của cung ${p.name}.`;

      let domainInsight = '';
      switch (p.key) {
        case 'menh':
          domainInsight = `Cốt cách chủ đạo thuộc **${tuvi.schools.namPhai.mainGroup.split(' (')[0]}**, kết hợp Nhật Chủ **${bazi.pillars.day.can} (${bazi.pillars.day.canElement})** và Cách cục **${bazi.schools.cachCuc.name}**. Bạn là người có nội lực sâu, trọng danh dự và có khả năng tự định hướng đường đời rõ rệt.`;
          break;
        case 'tai':
          domainInsight = `Cung Tài Bạch có **${mainStars}**, phi Hóa Lộc sang cung **${phi.flows[0].toPalaceName}**. Kết hợp Tài tinh Bát Tự hành **${bazi.strengthAnalysis.taiElem}** (${bazi.strengthAnalysis.percentages[bazi.strengthAnalysis.taiElem]}%), phương thức tích lũy tốt nhất là kết hợp chuyên môn vững chắc với đầu tư dài hạn theo hành **${dungThan1}**.`;
          break;
        case 'quan':
          domainInsight = `Cung Quan Lộc tọa **${mainStars}**, phi Hóa Lộc nhập **${phi.flows[0].toPalaceName}** và Hóa Quyền nhập **${phi.flows[1].toPalaceName}**. Sự nghiệp phát triển mạnh khi đảm nhận vai trò quản lý, cố vấn chuyên gia hoặc làm chủ dự án độc lập.`;
          break;
        case 'the':
          domainInsight = `Cung Phu Thê có **${mainStars}**, đồng thời Chi Ngày Bát Tự là **${bazi.pillars.day.chi}** (${bazi.pillars.day.tangCan.map(t => t.thapThan.name).join(', ')}). Người bạn đời có cá tính rõ nét, nên chia sẻ mục tiêu tài chính và tôn trọng không gian riêng của nhau.`;
          break;
        case 'dien':
          domainInsight = `Cung Điền Trạch có **${mainStars}**, hội cùng ${goodStars}. Có duyên tích lũy bất động sản và gây dựng cơ ngơi khang trang, đặc biệt thuận lợi khi chọn nhà/văn phòng hướng **${remedy.directions}**.`;
          break;
        case 'phuc':
          domainInsight = `Cung Phúc Đức có **${mainStars}** (Vòng Thái Tuế: ${p.vongThaiTue}). Gốc phúc gia tiên dày, càng sống thiện lương và giữ tâm thanh tịnh thì khi gặp khó khăn đều có quý nhân âm phù dương trợ.`;
          break;
        case 'di':
          domainInsight = `Cung Thiên Di có **${mainStars}**. Khi ra ngoài xã hội hoặc đi xa lập nghiệp đều dễ tạo dựng uy tín và gặp gỡ tầng lớp tri thức, quý nhân.`;
          break;
        case 'tat':
          domainInsight = `Cung Tật Ách có **${mainStars}**. Kết hợp Ngũ Hành Bát Tự, cần chú ý cân bằng hành quá vượng hoặc quá nhược trong mệnh để bảo dưỡng tạng phủ tương ứng.`;
          break;
        default:
          domainInsight = `Cung ${p.name} (${p.sub}) tọa tại ${p.chi} với bộ sao **${mainStars}**, phi Hóa Lộc về **${phi.flows[0].toPalaceName}** và Hóa Khoa về **${phi.flows[2].toPalaceName}**.`;
      }

      return {
        chiIdx: p.chiIdx,
        palaceName: p.name,
        palaceSub: p.sub,
        canChi: `${p.can} ${p.chi}`,
        isMenh: p.isMenh,
        isThan: p.isThan,
        isLaiNhan: p.isLaiNhan,
        mainStars,
        goodStars,
        badStars,
        tuanTriet: p.tuanTriet,
        daiHan: `${p.daiHan} - ${p.daiHan + 9} tuổi`,
        phiSummary: `Lộc → ${phi.flows[0].toPalaceName} • Quyền → ${phi.flows[1].toPalaceName} • Khoa → ${phi.flows[2].toPalaceName} • Kỵ → ${phi.flows[3].toPalaceName}`,
        domainInsight,
        synthesisNote
      };
    });

    // Luận giải Lưu Niên 2026 (Bính Ngọ - Thiên Hà Thủy)
    const lnCanThapThan = LunarEngine.getThapThan(bazi.pillars.day.canIdx, 2); // Bính = 2
    const lnChiThapThan = LunarEngine.getThapThan(bazi.pillars.day.canIdx, 3); // Ngọ tàng Đinh = 3
    const isHuoGood = bazi.schools.phuUc.dungThan.includes('Hỏa') || bazi.schools.phuUc.hyThan.includes('Hỏa');
    const ngoPalace = tuvi.palaces[6]; // Cung Ngọ (6) là nơi Lưu Thái Tuế 2026 đóng

    const forecast2026 = {
      year: '2026 Bính Ngọ (Thiên Hà Thủy - Hỏa Khí Cực Vượng)',
      baziPerspective: `Trong Bát Tự, năm 2026 Bính Ngọ mang năng lượng **Song Hỏa (Bính Ngọ)** cực mạnh, đóng vai trò là **${lnCanThapThan.name} / ${lnChiThapThan.name}** đối với Nhật Chủ ${bazi.pillars.day.can}. ${isHuoGood ? 'Vì Hỏa là Dụng/Hỷ Thần của bản mệnh, năm 2026 mở ra vận hội bứt phá mạnh mẽ về danh tiếng, dự án mới và tài lộc!' : 'Vì Hỏa khí năm Bính Ngọ khá vượng, bạn nên ưu tiên sự điềm tĩnh, quản trị dòng tiền chặt chẽ, dùng hành ' + dungThan1 + ' để điều tiết nhịp độ công việc.'}`,
      tuviPerspective: `Trong Tử Vi, Lưu Thái Tuế năm Bính Ngọ 2026 nhập cung **${ngoPalace.name}** (tại Ngọ) có bộ sao **${ngoPalace.chinhTinh.map(s => s.name).join(', ') || 'Vô Chính Diệu'}**, đồng thời Thiên Can Bính kích hoạt **Thiên Đồng Hóa Lộc, Thiên Cơ Hóa Quyền, Văn Xương Hóa Khoa, Liêm Trinh Hóa Kỵ**. Trọng tâm năm 2026 xoay quanh lĩnh vực **${ngoPalace.name}** (${ngoPalace.sub}).`
    };

    return {
      dungThanPrimary: dungThan1,
      dungThanSecondary: dungThan2,
      remedy,
      crossSummary: `Bát Tự xác định **Khí & Thời** (Nhật chủ **${bazi.pillars.day.can} ${bazi.pillars.day.canElement}**, trạng thái **${bazi.strengthAnalysis.state}**, Dụng Thần đệ nhất là **${dungThan1}**, Cách cục **${bazi.schools.cachCuc.name}**); Tử Vi xác định **Tượng & Không Gian** (Mệnh tọa **${menhPalace.chi}** thuộc **${tuvi.schools.namPhai.mainGroup.split(' (')[0]}**, Lai Nhân Cung tại **${tuvi.palaces.find(x => x.isLaiNhan)?.name}**). Sự giao thoa của hai hệ thống cho thấy chiến lược tối ưu nhất của bạn là lấy **hành ${dungThan1} & ${dungThan2}** làm kim chỉ nam, phát huy thế mạnh của cung **${menhPalace.name} - ${quanPalace.name} - ${taiPalace.name}**.`,
      palaceInterpretations,
      forecast2026
    };
  }

  /**
   * Tra cứu thông tin chi tiết khi người dùng click vào bất kỳ phần tử nào
   */
  function lookupTerm(termName) {
    if (THAP_THAN_DICT[termName]) {
      const d = THAP_THAN_DICT[termName];
      return {
        category: 'Thập Thần Bát Tự',
        title: d.title,
        body: `<p><strong>Bản chất:</strong> ${d.meaning}</p><p><strong>Ưu điểm khi đắc dụng:</strong> ${d.positive}</p><p><strong>Lưu ý tu dưỡng:</strong> ${d.caution}</p>`
      };
    }
    if (TuViEngine.CHINH_TINH_META[termName]) {
      const m = TuViEngine.CHINH_TINH_META[termName];
      return {
        category: `Chính Tinh Tử Vi • Hành ${m.element} (${m.polarity})`,
        title: `Sao ${termName} (${m.type})`,
        body: `<p><strong>Tính chất cốt lõi:</strong> ${m.desc}</p><p><strong>Ngũ hành:</strong> ${m.element} (${m.polarity}). Khi Miếu/Vượng/Đắc địa và hội Cát tinh (Tả Hữu, Xương Khúc, Khôi Việt, Khoa Quyền Lộc), sao ${termName} phát huy tối đa phẩm chất tôn quý và tài năng lãnh đạo.</p>`
      };
    }
    return {
      category: 'Thuật Ngữ Mệnh Lý Chuyên Sâu',
      title: termName,
      body: `<p><strong>${termName}</strong> là một yếu tố quan trọng trong hệ thống luận giải Bát Tự & Tử Vi Đẩu Số. Hãy kết hợp vị trí cung tọa thủ, trạng thái đắc lệnh/đắc địa và Dụng Thần tổng thể để luận đoán chính xác nhất.</p>`
    };
  }

  // Các lá số mẫu để trải nghiệm nhanh 1-click
  const SAMPLE_PROFILES = [
    {
      id: 'sample1',
      label: 'Lá Số Mẫu 1: Nam Mệnh Khởi Nghiệp Công Nghệ (Giáp Tý 1984)',
      name: 'Nguyễn Minh Quân',
      gender: 'male',
      year: 1984, month: 5, day: 18, hour: 9, minute: 30,
      cityId: 'hanoi'
    },
    {
      id: 'sample2',
      label: 'Lá Số Mẫu 2: Nữ Mệnh Quản Trị Tài Chính (Canh Ngọ 1990)',
      name: 'Trần Ngọc Lan',
      gender: 'female',
      year: 1990, month: 10, day: 24, hour: 15, minute: 15,
      cityId: 'hcm'
    },
    {
      id: 'sample3',
      label: 'Lá Số Mẫu 3: Nam Mệnh Học Thuật & Chiến Lược (Mậu Dần 1998)',
      name: 'Lê Hoàng Bách',
      gender: 'male',
      year: 1998, month: 3, day: 12, hour: 7, minute: 45,
      cityId: 'hue'
    },
    {
      id: 'sample4',
      label: 'Lá Số Mẫu 4: Nữ Mệnh Nghệ Thuật & Truyền Thông (Nhâm Ngọ 2002)',
      name: 'Phạm Bảo Châu',
      gender: 'female',
      year: 2002, month: 8, day: 8, hour: 11, minute: 20,
      cityId: 'hanoi'
    }
  ];

  return {
    REMEDY_BY_ELEMENT,
    THAP_THAN_DICT,
    SAMPLE_PROFILES,
    synthesizeBaziAndTuVi,
    lookupTerm
  };
})();
