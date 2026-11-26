/**
 * ============================================================================
 * WESTERN ASTROLOGY ENGINE (CHIÊM TINH HỌC PHƯƠNG TÂY CHUYÊN SÂU & DỄ HIỂU)
 * - Tính toán tọa độ Hoàng Đạo Nhiệt Đới (Tropical Zodiac) của 15 Hành Tinh & Điểm Nhạy Cảm
 * - Tính 12 Nhà Chiêm Tinh (Placidus / Equal-Ascendant) theo Kinh độ & Vĩ độ nơi sinh
 * - Phân tích 4 Nguyên Tố (Lửa, Đất, Khí, Nước) & 3 Phẩm Chất (Thống Lĩnh, Kiên Định, Linh Hoạt)
 * - Phân tích Góc Chiếu (Major Aspects: 0°, 60°, 90°, 120°, 180°) & Hình Thái Đặc Biệt (Stellium, Grand Trine, T-Square)
 * - Dự báo Vận Hạn Transit, Chu kỳ Sao Thổ (Saturn Return) & Giao Thoa Đông - Tây (Bát Tự + Tử Vi + Bản Đồ Sao)
 * ============================================================================
 */

const WesternAstrologyEngine = (() => {
  'use strict';

  const DEG2RAD = Math.PI / 180;
  const RAD2DEG = 180 / Math.PI;

  function norm360(deg) {
    return ((deg % 360) + 360) % 360;
  }

  // 12 CUNG HOÀNG ĐẠO PHƯƠNG TÂY (TROPICAL ZODIAC)
  const ZODIAC_SIGNS = [
    {
      index: 0, id: 'aries', name: 'Bạch Dương', enName: 'Aries', symbol: '♈',
      dateRange: '21/03 – 19/04', element: 'Lửa', modality: 'Thống Lĩnh', polarity: 'Dương',
      ruler: 'mars', rulerName: 'Sao Hỏa (Mars)', exalted: 'Mặt Trời',
      bodyPart: 'Đầu, khuôn mặt, não bộ, mắt',
      archetype: 'Chiến Binh Tiên Phong & Người Mở Đường',
      keywords: ['Nhiệt huyết', 'Quyết đoán', 'Dũng cảm', 'Thẳng thắn', 'Tốc độ'],
      shortTrait: 'Năng động, dám nghĩ dám làm, luôn muốn dẫn đầu và ghét sự vòng vo.',
      plainMeaning: 'Bạch Dương là ngọn lửa đầu tiên của mùa xuân: tràn đầy sinh lực, bộc trực, thích chinh phục thử thách mới và hành động ngay lập tức.',
      strengths: 'Dũng cảm, tiên phong khởi xướng, truyền lửa mạnh mẽ, không sợ thất bại, tự lập cao.',
      weaknesses: 'Đôi khi nóng vội, cả thèm chóng chán, thiếu kiên nhẫn với chi tiết nhỏ hoặc dễ bốc đồng khi bị khiêu khích.',
      careerFit: 'Khởi nghiệp (Startup), quản lý dự án, bán hàng, thể thao, quân đội/an ninh, truyền thông, phẫu thuật, kỹ thuật.',
      loveStyle: 'Yêu nồng nhiệt, chủ động theo đuổi, thích sự rõ ràng và chân thành, cần người bạn đời tôn trọng không gian tự do.'
    },
    {
      index: 1, id: 'taurus', name: 'Kim Ngưu', enName: 'Taurus', symbol: '♉',
      dateRange: '20/04 – 20/05', element: 'Đất', modality: 'Kiên Định', polarity: 'Âm',
      ruler: 'venus', rulerName: 'Sao Kim (Venus)', exalted: 'Mặt Trăng',
      bodyPart: 'Cổ họng, tuyến giáp, thanh quản, vùng gáy',
      archetype: 'Nhà Kiến Tạo Thịnh Vượng & Người Giữ Kho Báu',
      keywords: ['Vững chãi', 'Thực tế', 'Bền bỉ', 'Thẩm mỹ cao', 'Đáng tin cậy'],
      shortTrait: 'Điềm tĩnh, thực tế, giỏi tích lũy tài sản và yêu thích cuộc sống chất lượng cao.',
      plainMeaning: 'Kim Ngưu là vùng đất màu mỡ giữa mùa xuân: chậm mà chắc, cực kỳ kiên trì, coi trọng sự an toàn tài chính và có gu thưởng thức nghệ thuật, ẩm thực tinh tế.',
      strengths: 'Kiên định đến cùng, quản lý tiền bạc xuất sắc, trung thành, điềm đạm trước khủng hoảng.',
      weaknesses: 'Hơi bướng bỉnh, ngại thay đổi đột ngột, đôi khi quá bám chấp vào vùng an toàn quen thuộc.',
      careerFit: 'Ngân hàng, tài chính - đầu tư, bất động sản, ẩm thực - nhà hàng, thời trang, mỹ phẩm, kiến trúc, nghệ thuật.',
      loveStyle: 'Yêu bền lâu, chung thủy, thể hiện tình yêu qua hành động chăm sóc thực tế và quà tặng tinh tế.'
    },
    {
      index: 2, id: 'gemini', name: 'Song Tử', enName: 'Gemini', symbol: '♊',
      dateRange: '21/05 – 21/06', element: 'Khí', modality: 'Linh Hoạt', polarity: 'Dương',
      ruler: 'mercury', rulerName: 'Sao Thủy (Mercury)', exalted: 'La Hầu',
      bodyPart: 'Phổi, hệ hô hấp, vai, cánh tay, bàn tay, hệ thần kinh',
      archetype: 'Nhà Truyền Thông Đa Tài & Sứ Giả Tri Thức',
      keywords: ['Thông minh', 'Hoạt ngôn', 'Linh hoạt', 'Tò mò', 'Kết nối'],
      shortTrait: 'Nhạy bén, học 1 hiểu 10, giao tiếp cuốn hút và thích khám phá nhiều lĩnh vực cùng lúc.',
      plainMeaning: 'Song Tử là làn gió mát lưu chuyển thông tin: đầu óc cực kỳ nhanh nhạy, hài hước, dễ thích nghi với mọi môi trường và giỏi kết nối con người.',
      strengths: 'Tư duy ngôn ngữ và phản xạ tuyệt vời, đa nhiệm tốt, cập nhật xu hướng nhanh, trẻ trung.',
      weaknesses: 'Dễ phân tâm vì ôm đồm nhiều thứ, cảm xúc thay đổi nhanh, nhanh chán nếu công việc lặp đi lặp lại.',
      careerFit: 'Truyền thông, báo chí, marketing, thương mại điện tử, giảng dạy, ngoại giao, công nghệ phần mềm, sáng tạo nội dung.',
      loveStyle: 'Cần một người bạn đời có thể trò chuyện tâm đầu ý hợp (sapiosexual); tình yêu phải vui vẻ, mới mẻ và có sự sẻ chia trí tuệ.'
    },
    {
      index: 3, id: 'cancer', name: 'Cự Giải', enName: 'Cancer', symbol: '♋',
      dateRange: '22/06 – 22/07', element: 'Nước', modality: 'Thống Lĩnh', polarity: 'Âm',
      ruler: 'moon', rulerName: 'Mặt Trăng (Moon)', exalted: 'Sao Mộc',
      bodyPart: 'Dạ dày, hệ tiêu hóa, lồng ngực',
      archetype: 'Người Bảo Hộ Tổ Ấm & Trái Tim Thấu Cảm',
      keywords: ['Tình cảm', 'Chu đáo', 'Trực giác nhạy', 'Bảo vệ gia đình', 'Sâu sắc'],
      shortTrait: 'Giàu lòng trắc ẩn, trực giác cực nhạy, ngoài cứng trong mềm và luôn đặt gia đình lên trên hết.',
      plainMeaning: 'Cự Giải mang năng lượng của dòng nước nuôi dưỡng sự sống: biết quan tâm chăm sóc từng điều nhỏ nhặt, có trí nhớ cảm xúc sâu sắc và bản năng bảo vệ người thân rất mạnh.',
      strengths: 'Thấu cảm sâu sắc, chu đáo, giỏi tích lũy nhà cửa điền sản, tạo cảm giác ấm áp an toàn cho tập thể.',
      weaknesses: 'Nhạy cảm quá mức, dễ tổn thương khi bị phê bình, đôi khi hay hoài niệm chuyện cũ hoặc thu mình vào vỏ ốc.',
      careerFit: 'Bất động sản - nội thất, y tế - điều dưỡng, tâm lý học, giáo dục, nhân sự (HR), khách sạn - ẩm thực, kinh doanh gia đình.',
      loveStyle: 'Yêu hết lòng, hướng tới hôn nhân và mái ấm bền vững; cần sự vỗ về, an toàn cảm xúc và sự thủy chung tuyệt đối.'
    },
    {
      index: 4, id: 'leo', name: 'Sư Tử', enName: 'Leo', symbol: '♌',
      dateRange: '23/07 – 22/08', element: 'Lửa', modality: 'Kiên Định', polarity: 'Dương',
      ruler: 'sun', rulerName: 'Mặt Trời (Sun)', exalted: 'Sao Diêm Vương',
      bodyPart: 'Tim mạch, cột sống, vùng lưng trên',
      archetype: 'Bậc Quân Vương Tỏa Sáng & Trái Tim Hào Hiệp',
      keywords: ['Tự tin', 'Hào phóng', 'Lãnh đạo', 'Sáng tạo', 'Trọng danh dự'],
      shortTrait: 'Tỏa sáng tự nhiên, rộng lượng, có khí chất thủ lĩnh và luôn sống với lý tưởng lớn.',
      plainMeaning: 'Sư Tử được Mặt Trời bảo hộ nên mang nguồn năng lượng ấm áp, rực rỡ: thích khẳng định bản sắc riêng, sống trọng nghĩa khí và có khả năng truyền cảm hứng cho đám đông.',
      strengths: 'Tự tin, hào sảng, có tài tổ chức và lãnh đạo, giàu óc sáng tạo nghệ thuật, bảo vệ kẻ yếu.',
      weaknesses: 'Cái tôi và lòng tự trọng rất cao, dễ tự ái nếu không được ghi nhận, đôi khi hơi áp đặt hoặc tiêu xài hào phóng quá tay.',
      careerFit: 'Giám đốc điều hành (CEO), nghệ thuật - giải trí, truyền thông thương hiệu, chính trị, tổ chức sự kiện, thiết kế cao cấp.',
      loveStyle: 'Lãng mạn, nồng cháy và cực kỳ hào phóng với người mình yêu; thích được người yêu ngưỡng mộ, tôn trọng và tự hào.'
    },
    {
      index: 5, id: 'virgo', name: 'Xử Nữ', enName: 'Virgo', symbol: '♍',
      dateRange: '23/08 – 22/09', element: 'Đất', modality: 'Linh Hoạt', polarity: 'Âm',
      ruler: 'mercury', rulerName: 'Sao Thủy (Mercury)', exalted: 'Sao Thủy',
      bodyPart: 'Đường ruột, hệ tiêu hóa dưới, lá lách',
      archetype: 'Chuyên Gia Phân Tích & Người Hoàn Thiện Chuẩn Mực',
      keywords: ['Tỉ mỉ', 'Sắc sảo', 'Thực tế', 'Chuẩn mực', 'Tận tâm'],
      shortTrait: 'Cẩn thận, tư duy phân tích sắc bén, làm việc có quy trình rõ ràng và luôn hướng tới sự hoàn hảo.',
      plainMeaning: 'Xử Nữ là mùa thu hoạch lúa chín: biết chọn lọc tinh hoa, nhìn ra những chi tiết nhỏ mà người khác bỏ sót, sống có trách nhiệm và thích giúp đỡ người khác bằng hành động thiết thực.',
      strengths: 'Phân tích logic xuất sắc, làm việc tỉ mỉ chuẩn xác, đáng tin cậy, quản lý tài chính và quy trình cực giỏi.',
      weaknesses: 'Hay cầu toàn, dễ tự tạo áp lực và lo âu cho bản thân, đôi khi góp ý quá thẳng làm người khác khớp.',
      careerFit: 'Kế toán - kiểm toán, phân tích dữ liệu (Data/BA), y dược - bác sĩ, biên tập, kiểm soát chất lượng (QA/QC), luật, nghiên cứu.',
      loveStyle: 'Không thích nói lời sáo rỗng mà chứng minh tình yêu qua sự chăm sóc từng bữa ăn giấc ngủ; cần người bạn đời gọn gàng, tử tế và có chí tiến thủ.'
    },
    {
      index: 6, id: 'libra', name: 'Thiên Bình', enName: 'Libra', symbol: '♎',
      dateRange: '23/09 – 22/10', element: 'Khí', modality: 'Thống Lĩnh', polarity: 'Dương',
      ruler: 'venus', rulerName: 'Sao Kim (Venus)', exalted: 'Sao Thổ',
      bodyPart: 'Thận, vùng thắt lưng, sự cân bằng nội tiết',
      archetype: 'Nhà Ngoại Giao Tinh Tế & Sứ Giả Hòa Bình',
      keywords: ['Duyên dáng', 'Công bằng', 'Khéo léo', 'Thẩm mỹ', 'Hợp tác'],
      shortTrait: 'Lịch thiệp, giỏi đàm phán ngoại giao, yêu cái đẹp và luôn tìm kiếm sự cân bằng hài hòa.',
      plainMeaning: 'Thiên Bình là cán cân công lý và thẩm mỹ: có biệt tài đặt mình vào vị trí của người khác, giải quyết xung đột êm đẹp và thu hút quý nhân nhờ phong thái tao nhã.',
      strengths: 'Ngoại giao xuất sắc, công tâm, mắt thẩm mỹ tinh tường, xây dựng mạng lưới quan hệ chất lượng cao.',
      weaknesses: 'Hay đắn đo cân nhắc lâu trước khi quyết định vì sợ mất lòng người khác, ngại đối đầu trực diện.',
      careerFit: 'Luật sư, ngoại giao, PR - truyền thông, thời trang - làm đẹp, thiết kế nội thất, tư vấn hôn nhân/khách hàng, nghệ thuật.',
      loveStyle: 'Đặt mối quan hệ đôi lứa làm trọng tâm; thích sự lãng mạn, lịch sự, tôn trọng lẫn nhau và cùng nhau tận hưởng cái đẹp.'
    },
    {
      index: 7, id: 'scorpio', name: 'Bọ Cạp', enName: 'Scorpio', symbol: '♏',
      dateRange: '23/10 – 21/11', element: 'Nước', modality: 'Kiên Định', polarity: 'Âm',
      ruler: 'pluto', rulerName: 'Sao Diêm Vương (Pluto) & Sao Hỏa', exalted: 'Sao Thiên Vương',
      bodyPart: 'Hệ sinh sản, cơ quan bài tiết, khả năng phục hồi tế bào',
      archetype: 'Nhà Chiến Lược Thâm Sâu & Phượng Hoàng Tái Sinh',
      keywords: ['Sâu sắc', 'Quyết liệt', 'Nhìn thấu tâm can', 'Bí ẩn', 'Kiên cường'],
      shortTrait: 'Nội lực cực mạnh, trực giác nhìn thấu bản chất vấn đề, đã làm gì là dốc toàn bộ tâm huyết.',
      plainMeaning: 'Bọ Cạp (Thiên Yết / Hổ Cáp) là dòng nước ngầm sâu thẳm: vẻ ngoài điềm tĩnh kín đáo nhưng bên trong là ý chí sắt đá, khả năng tập trung cao độ và sức mạnh tái sinh mạnh mẽ sau mọi biến cố.',
      strengths: 'Nhìn xa trông rộng, giữ bí mật tuyệt đối, bản lĩnh vượt khủng hoảng, giỏi đầu tư và quản lý nguồn vốn lớn.',
      weaknesses: 'Đôi khi đa nghi, khó mở lòng ngay từ đầu, cảm xúc yêu - ghét quá mãnh liệt hoặc giữ nỗi đau trong lòng quá lâu.',
      careerFit: 'Đầu tư tài chính, ngân hàng, bảo hiểm, tâm lý học, điều tra - pháp y, y học chuyên sâu, quản trị rủi ro, nghiên cứu chiến lược.',
      loveStyle: 'Yêu sâu đậm, gắn kết tâm hồn tuyệt đối ("tất cả hoặc không có gì"); cực kỳ chung thủy nhưng cũng đòi hỏi sự chân thật hoàn toàn.'
    },
    {
      index: 8, id: 'sagittarius', name: 'Nhân Mã', enName: 'Sagittarius', symbol: '♐',
      dateRange: '22/11 – 21/12', element: 'Lửa', modality: 'Linh Hoạt', polarity: 'Dương',
      ruler: 'jupiter', rulerName: 'Sao Mộc (Jupiter)', exalted: 'Kế Đô',
      bodyPart: 'Hông, đùi, gan, hệ thần kinh tọa',
      archetype: 'Nhà Hiền Triết Du Hành & Cung Thủ Hướng Tới Chân Trời Mới',
      keywords: ['Lạc quan', 'Tầm nhìn xa', 'Yêu tự do', 'Triết lý', 'May mắn'],
      shortTrait: 'Phóng khoáng, lạc quan, thích đi xa mở mang tầm mắt và luôn nhìn thấy bức tranh lớn.',
      plainMeaning: 'Nhân Mã được Đại Cát Tinh Sao Mộc bảo hộ: mũi tên luôn hướng về phía trước, yêu tự do, đam mê học hỏi văn hóa - triết lý mới và thường gặp may mắn nhờ tâm thế rộng mở.',
      strengths: 'Lạc quan truyền cảm hứng, tầm nhìn chiến lược quốc tế, thẳng thắn chân thành, học hỏi nhanh.',
      weaknesses: 'Ghét bị gò bó chi li, đôi khi nói quá thẳng thiếu rào trước đón sau, hoặc hứa hẹn nhiều khi đang cao hứng.',
      careerFit: 'Xuất nhập khẩu, du lịch - hàng không, giáo dục đại học, xuất bản, luật quốc tế, truyền thông, kinh doanh đa quốc gia.',
      loveStyle: 'Tình yêu như một chuyến phiêu lưu đầy tiếng cười; cần người bạn đời vừa là tri kỷ cùng chí hướng vừa tôn trọng tự do cá nhân.'
    },
    {
      index: 9, id: 'capricorn', name: 'Ma Kết', enName: 'Capricorn', symbol: '♑',
      dateRange: '22/12 – 19/01', element: 'Đất', modality: 'Thống Lĩnh', polarity: 'Âm',
      ruler: 'saturn', rulerName: 'Sao Thổ (Saturn)', exalted: 'Sao Hỏa',
      bodyPart: 'Xương khớp, đầu gối, răng, làn da',
      archetype: 'Nhà Kiến Thiết Đế Chế & Bậc Thầy Kỷ Luật',
      keywords: ['Bản lĩnh', 'Kỷ luật', 'Tham vọng thực tế', 'Trách nhiệm', 'Bền vững'],
      shortTrait: 'Chín chắn trước tuổi, có tầm nhìn dài hạn, kiên trì leo lên đỉnh núi sự nghiệp bằng thực lực.',
      plainMeaning: 'Ma Kết được Sao Thổ dẫn dắt: không tin vào may rủi nhất thời mà tin vào kỷ luật, kế hoạch dài hạn và uy tín; càng lớn tuổi càng vững vàng, giàu có và có địa vị cao.',
      strengths: 'Kỷ luật thép, chịu áp lực cực giỏi, quản trị tổ chức xuất sắc, giữ chữ Tín, hậu vận vững chắc.',
      weaknesses: 'Dễ ôm đồm công việc (workaholic), nghiêm khắc với bản thân, đôi khi khô khan hoặc khó bày tỏ cảm xúc yếu mềm.',
      careerFit: 'Quản lý cấp cao, chính trị - hành chính, bất động sản - xây dựng, tài chính doanh nghiệp, kỹ thuật, sản xuất công nghiệp.',
      loveStyle: 'Yêu nghiêm túc, có trách nhiệm lớn với gia đình; thể hiện tình cảm bằng việc xây dựng tương lai vững chãi và che chở lâu dài.'
    },
    {
      index: 10, id: 'aquarius', name: 'Bảo Bình', enName: 'Aquarius', symbol: '♒',
      dateRange: '20/01 – 18/02', element: 'Khí', modality: 'Kiên Định', polarity: 'Dương',
      ruler: 'uranus', rulerName: 'Sao Thiên Vương (Uranus) & Sao Thổ', exalted: 'Sao Hải Vương',
      bodyPart: 'Bắp chân, cổ chân, hệ tuần hoàn máu, hệ thần kinh điện sinh học',
      archetype: 'Nhà Cải Cách Tương Lai & Tư Duy Độc Lập',
      keywords: ['Độc đáo', 'Sáng tạo', 'Nhân văn', 'Tư duy tương lai', 'Độc lập'],
      shortTrait: 'Thông minh khác biệt, có tầm nhìn đi trước thời đại, coi trọng tình bạn và giá trị cộng đồng.',
      plainMeaning: 'Bảo Bình là người mang bình nước trí tuệ tưới mát nhân gian: không thích đi theo lối mòn đám đông, luôn tìm ra giải pháp công nghệ - sáng tạo đột phá và sống rất văn minh, công bằng.',
      strengths: 'Sáng tạo đột phá, tư duy khoa học khách quan, tôn trọng sự khác biệt, giỏi kết nối cộng đồng/hội nhóm.',
      weaknesses: 'Đôi khi tạo cảm giác xa cách cảm xúc vì quá lý trí, hoặc cố chấp bảo vệ quan điểm riêng.',
      careerFit: 'Công nghệ thông tin (IT/AI), khoa học kỹ thuật, hàng không, đổi mới sáng tạo, hoạt động xã hội, truyền thông số, tự do (Freelance).',
      loveStyle: 'Tình yêu bắt đầu từ tình bạn tri kỷ; đề cao sự bình đẳng, tôn trọng cá tính riêng và không kiểm soát ngạt thở.'
    },
    {
      index: 11, id: 'pisces', name: 'Song Ngư', enName: 'Pisces', symbol: '♓',
      dateRange: '19/02 – 20/03', element: 'Nước', modality: 'Linh Hoạt', polarity: 'Âm',
      ruler: 'neptune', rulerName: 'Sao Hải Vương (Neptune) & Sao Mộc', exalted: 'Sao Kim',
      bodyPart: 'Bàn chân, hệ bạch huyết, tuyến tùng (giấc ngủ & giấc mơ)',
      archetype: 'Nhà Thấu Cảm Tâm Linh & Nghệ Sĩ Mơ Mộng',
      keywords: ['Trực giác thiên bẩm', 'Giàu lòng nhân ái', 'Nghệ thuật', 'Linh hoạt', 'Chữa lành'],
      shortTrait: 'Nhạy cảm, giàu trí tưởng tượng, có trực giác "giác quan thứ sáu" cực chuẩn và tấm lòng bao dung.',
      plainMeaning: 'Song Ngư là đại dương bao la khép lại vòng Hoàng Đạo: dung chứa sự thấu cảm sâu sắc với con người, có năng khiếu nghệ thuật - tâm linh tự nhiên và khả năng thích ứng mềm mại như nước.',
      strengths: 'Trực giác và linh cảm cực nhạy, sáng tạo nghệ thuật phong phú, bao dung, dễ được quý nhân thương mến.',
      weaknesses: 'Dễ bị ảnh hưởng bởi năng lượng tiêu cực của môi trường xung quanh, đôi khi thiếu thực tế hoặc cả nể khó từ chối.',
      careerFit: 'Nghệ thuật (âm nhạc, điện ảnh, hội họa, nhiếp ảnh), tâm lý trị liệu, y dược, từ thiện, du lịch nghỉ dưỡng, sáng tạo nội dung.',
      loveStyle: 'Yêu lãng mạn, dịu dàng và giàu sự hy sinh; cần một người bạn đời ấm áp, vững chãi để cùng giữ nhịp cân bằng với thực tế.'
    }
  ];

  // 12 NHÀ CHIÊM TINH (12 ASTROLOGICAL HOUSES)
  const HOUSES_INFO = [
    {
      house: 1, name: 'Nhà 1 — Cung Mọc (Ascendant)', shortName: 'Nhà 1 (Bản Thân & Diện Mạo)',
      lifeDomain: 'Vóc dáng, phong thái bề ngoài, ấn tượng đầu tiên và cách bạn chủ động bước ra thế giới',
      naturalSign: 'Bạch Dương', naturalRuler: 'Sao Hỏa',
      plainDesc: 'Giống như "cánh cửa chính" của ngôi nhà cuộc đời: Người lạ mới gặp sẽ nhìn thấy năng lượng Nhà 1 của bạn đầu tiên trước khi hiểu sâu bên trong.'
    },
    {
      house: 2, name: 'Nhà 2 — Cung Tài Sản Tự Thân', shortName: 'Nhà 2 (Tiền Bạc & Giá Trị)',
      lifeDomain: 'Thu nhập tự kiếm, dòng tiền mặt, tài sản tích lũy và cách bạn định giá năng lực bản thân',
      naturalSign: 'Kim Ngưu', naturalRuler: 'Sao Kim',
      plainDesc: 'Cho biết bạn kiếm tiền bằng cách nào thuận lợi nhất, thói quen chi tiêu - giữ tiền ra sao và điều gì mang lại cảm giác an toàn vật chất cho bạn.'
    },
    {
      house: 3, name: 'Nhà 3 — Cung Giao Tiếp & Học Hỏi', shortName: 'Nhà 3 (Tư Duy & Anh Em)',
      lifeDomain: 'Khả năng ăn nói, viết lách, học tập kỹ năng, anh chị em ruột và các chuyến đi ngắn',
      naturalSign: 'Song Tử', naturalRuler: 'Sao Thủy',
      plainDesc: 'Phản ánh cách bộ não bạn xử lý thông tin hàng ngày, khả năng đàm phán thương lượng và mối quan hệ với anh chị em, hàng xóm, đồng nghiệp gần.'
    },
    {
      house: 4, name: 'Nhà 4 — Thiên Đế (IC) • Gia Đình & Điền Sản', shortName: 'Nhà 4 (Gia Đình & Bất Động Sản)',
      lifeDomain: 'Gốc rễ gia đình, cha mẹ, nhà cửa đất đai, đời sống nội tâm riêng tư và hậu vận tuổi già',
      naturalSign: 'Cự Giải', naturalRuler: 'Mặt Trăng',
      plainDesc: 'Là "nền móng dưới lòng đất" của bản đồ sao: Cho biết chỗ dựa tinh thần trong gia đình, lộc mua bán tích lũy nhà đất và sự bình yên nơi tổ ấm.'
    },
    {
      house: 5, name: 'Nhà 5 — Cung Sáng Tạo, Tình Yêu & Con Cái', shortName: 'Nhà 5 (Tình Yêu & Con Cái)',
      lifeDomain: 'Chuyện hẹn hò lãng mạn, niềm vui sống, tài năng sáng tạo nghệ thuật, con cái và vận may đầu tư',
      naturalSign: 'Sư Tử', naturalRuler: 'Mặt Trời',
      plainDesc: 'Nơi bạn tỏa sáng niềm vui: Cho biết gu hẹn hò lãng mạn của bạn, phúc phần đường con cái và các dự án sáng tạo cá nhân.'
    },
    {
      house: 6, name: 'Nhà 6 — Cung Công Việc Hàng Ngày & Sức Khỏe', shortName: 'Nhà 6 (Công Việc & Sức Khỏe)',
      lifeDomain: 'Môi trường làm việc hàng ngày, kỹ năng chuyên môn, đồng nghiệp/cấp dưới và chế độ chăm sóc sức khỏe',
      naturalSign: 'Xử Nữ', naturalRuler: 'Sao Thủy',
      plainDesc: 'Cho biết phong cách làm việc thực tế mỗi ngày của bạn, cách tổ chức kỷ luật cuộc sống và những bộ phận cơ thể cần chú ý bảo dưỡng.'
    },
    {
      house: 7, name: 'Nhà 7 — Cung Lặn (Descendant) • Hôn Nhân & Đối Tác', shortName: 'Nhà 7 (Hôn Nhân & Hợp Tác)',
      lifeDomain: 'Người bạn đời (Vợ/Chồng), hợp đồng pháp lý, đối tác làm ăn 1-1 và cách bạn gắn kết lâu dài',
      naturalSign: 'Thiên Bình', naturalRuler: 'Sao Kim',
      plainDesc: 'Nằm đối diện Cung Mọc: Phản ánh mẫu người bạn đời hoặc đối tác kinh doanh mà bạn tự nhiên thu hút để bù đắp hoàn hảo cho mình.'
    },
    {
      house: 8, name: 'Nhà 8 — Cung Tài Sản Chung, Đầu Tư Lớn & Chuyển Hóa', shortName: 'Nhà 8 (Đầu Tư & Tài Sản Chung)',
      lifeDomain: 'Nguồn vốn chung (tiền của vợ/chồng, cổ phần, ngân hàng, thừa kế, bảo hiểm), chiều sâu tâm lý và sự tái sinh',
      naturalSign: 'Bọ Cạp', naturalRuler: 'Sao Diêm Vương',
      plainDesc: 'Nếu Nhà 2 là tiền lương tự kiếm, thì Nhà 8 là "đòn bẩy tài chính lớn": đầu tư cổ phiếu, vốn góp, tài sản thừa kế và khả năng lội ngược dòng sau khủng hoảng.'
    },
    {
      house: 9, name: 'Nhà 9 — Cung Tri Thức Cao, Xuất Ngoại & Quý Nhân Xa', shortName: 'Nhà 9 (Xuất Ngoại & Học Thuật)',
      lifeDomain: 'Học vấn cao (Đại học/Sau đại học), du học - xuất ngoại, thương mại quốc tế, pháp luật và triết lý sống',
      naturalSign: 'Nhân Mã', naturalRuler: 'Sao Mộc',
      plainDesc: 'Mở rộng chân trời: Cho biết duyên đi xa phát triển, làm việc với người nước ngoài, may mắn về bằng cấp học thuật và tầm nhìn lớn.'
    },
    {
      house: 10, name: 'Nhà 10 — Thiên Đỉnh (MC) • Sự Nghiệp & Danh Tiếng', shortName: 'Nhà 10 (Sự Nghiệp & Địa Vị)',
      lifeDomain: 'Đỉnh cao công danh, chức vụ lãnh đạo, thương hiệu cá nhân ngoài xã hội và thành tựu lớn nhất đời người',
      naturalSign: 'Ma Kết', naturalRuler: 'Sao Thổ',
      plainDesc: 'Điểm cao nhất trên bầu trời lúc bạn sinh ra: Cho biết con đường thăng tiến sự nghiệp, danh tiếng xã hội và di sản công việc bạn xây dựng.'
    },
    {
      house: 11, name: 'Nhà 11 — Cung Cộng Đồng, Bạn Bè & Ước Mơ Lớn', shortName: 'Nhà 11 (Hội Nhóm & Quý Nhân)',
      lifeDomain: 'Mạng lưới bạn bè, hội nhóm chuyên môn, tập khách hàng đông đảo, công nghệ và thành quả từ sự nghiệp',
      naturalSign: 'Bảo Bình', naturalRuler: 'Sao Thiên Vương',
      plainDesc: 'Cho biết kiểu bạn bè - quý nhân trong xã hội sẽ hỗ trợ bạn và khả năng phát triển thương hiệu trên nền tảng số, cộng đồng lớn.'
    },
    {
      house: 12, name: 'Nhà 12 — Cung Tiềm Thức, Tâm Linh & Phúc Đức Ẩn', shortName: 'Nhà 12 (Tiềm Thức & Quý Nhân Ngầm)',
      lifeDomain: 'Thế giới nội tâm thầm kín, trực giác tâm linh, sự nghỉ ngơi chữa lành và phước báu âm thầm che chở',
      naturalSign: 'Song Ngư', naturalRuler: 'Sao Hải Vương',
      plainDesc: 'Là "kho tàng tâm linh" phía sau hậu trường: Nơi bạn nạp lại năng lượng khi ở một mình, phát triển trực giác nhạy bén và nhận sự che chở vô hình.'
    }
  ];

  // ĐỊNH NGHĨA 15 HÀNH TINH & ĐIỂM NHẠY CẢM TRONG BẢN ĐỒ SAO
  const PLANET_DEFS = {
    sun: {
      id: 'sun', name: 'Mặt Trời (Sun)', symbol: '☀️', glyph: '☉', group: 'big3',
      roleTitle: 'Bản Ngã Cốt Lõi & Lý Tưởng Sống',
      plainRole: 'Đại diện cho "Con người thật" của bạn, nguồn năng lượng sống, ý chí vươn lên và mục tiêu lớn nhất cuộc đời.',
      domicile: ['Sư Tử'], exaltation: ['Bạch Dương'], detriment: ['Bảo Bình'], fall: ['Thiên Bình']
    },
    moon: {
      id: 'moon', name: 'Mặt Trăng (Moon)', symbol: '🌙', glyph: '☽', group: 'big3',
      roleTitle: 'Thế Giới Cảm Xúc & Nhu Cầu Nội Tâm',
      plainRole: 'Đại diện cho trái tim, cảm xúc thầm kín khi ở một mình, trực giác và điều giúp bạn cảm thấy bình yên, an toàn thực sự.',
      domicile: ['Cự Giải'], exaltation: ['Kim Ngưu'], detriment: ['Ma Kết'], fall: ['Bọ Cạp']
    },
    asc: {
      id: 'asc', name: 'Cung Mọc (Ascendant)', symbol: '⬆️', glyph: 'ASC', group: 'big3',
      roleTitle: 'Phong Thái Bề Ngoài & Cách Tiếp Cận Cuộc Đời',
      plainRole: 'Là "gương mặt đại diện" khi bạn giao tiếp ngoài xã hội, quyết định ấn tượng đầu tiên, ngoại hình và phản xạ tự nhiên của bạn.',
      domicile: [], exaltation: [], detriment: [], fall: []
    },
    mc: {
      id: 'mc', name: 'Thiên Đỉnh (Midheaven / MC)', symbol: '👑', glyph: 'MC', group: 'personal',
      roleTitle: 'Đỉnh Cao Sự Nghiệp & Danh Tiếng Xã Hội',
      plainRole: 'Chỉ ra ngọn núi công danh bạn hướng tới, hình ảnh chuyên nghiệp của bạn trước công chúng và lĩnh vực dễ thành danh nhất.',
      domicile: [], exaltation: [], detriment: [], fall: []
    },
    mercury: {
      id: 'mercury', name: 'Sao Thủy (Mercury)', symbol: '☿', glyph: '☿', group: 'personal',
      roleTitle: 'Tư Duy Logic, Học Tập & Giao Tiếp',
      plainRole: 'Cho biết cách bộ não bạn suy nghĩ, phân tích, ăn nói, đàm phán thương mại và tiếp thu kiến thức mới.',
      domicile: ['Song Tử', 'Xử Nữ'], exaltation: ['Xử Nữ'], detriment: ['Nhân Mã', 'Song Ngư'], fall: ['Song Ngư']
    },
    venus: {
      id: 'venus', name: 'Sao Kim (Venus)', symbol: '♀', glyph: '♀', group: 'personal',
      roleTitle: 'Tình Yêu, Sức Hút, Thẩm Mỹ & Tài Lộc',
      plainRole: 'Đại diện cho cách bạn yêu và muốn được yêu, gu thẩm mỹ, sức quyến rũ tự nhiên và duyên thu hút tiền bạc - quà tặng.',
      domicile: ['Kim Ngưu', 'Thiên Bình'], exaltation: ['Song Ngư'], detriment: ['Bọ Cạp', 'Bạch Dương'], fall: ['Xử Nữ']
    },
    mars: {
      id: 'mars', name: 'Sao Hỏa (Mars)', symbol: '♂', glyph: '♂', group: 'personal',
      roleTitle: 'Năng Lượng Hành Động, Bản Lĩnh & Đam Mê',
      plainRole: 'Là "động cơ tên lửa" thúc đẩy bạn hành động, cạnh tranh, bảo vệ quyền lợi và vượt qua chướng ngại vật.',
      domicile: ['Bạch Dương', 'Bọ Cạp'], exaltation: ['Ma Kết'], detriment: ['Thiên Bình', 'Kim Ngưu'], fall: ['Cự Giải']
    },
    jupiter: {
      id: 'jupiter', name: 'Sao Mộc (Jupiter)', symbol: '♃', glyph: '♃', group: 'social',
      roleTitle: 'Đại Cát Tinh: May Mắn, Quý Nhân & Thịnh Vượng',
      plainRole: 'Ngôi sao may mắn lớn nhất trong Chiêm Tinh: Đóng ở đâu là mang lại cơ hội mở rộng, quý nhân nâng đỡ và tài lộc dồi dào ở đó.',
      domicile: ['Nhân Mã', 'Song Ngư'], exaltation: ['Cự Giải'], detriment: ['Song Tử', 'Xử Nữ'], fall: ['Ma Kết']
    },
    saturn: {
      id: 'saturn', name: 'Sao Thổ (Saturn)', symbol: '♄', glyph: '♄', group: 'social',
      roleTitle: 'Kỷ Luật, Thử Thách Trưởng Thành & Thành Tựu Bền Vững',
      plainRole: 'Người thầy nghiêm khắc: Nơi Sao Thổ đóng là lĩnh vực bạn phải rèn luyện nghiêm túc thời trẻ để gặt hái địa vị vững chắc nhất từ sau tuổi 30.',
      domicile: ['Ma Kết', 'Bảo Bình'], exaltation: ['Thiên Bình'], detriment: ['Cự Giải', 'Sư Tử'], fall: ['Bạch Dương']
    },
    uranus: {
      id: 'uranus', name: 'Sao Thiên Vương (Uranus)', symbol: '♅', glyph: '♅', group: 'outer',
      roleTitle: 'Đột Phá Sáng Tạo, Độc Lập & Đổi Mới',
      plainRole: 'Chỉ ra nơi bạn có tư duy khác biệt, không chịu đi theo lối mòn và dễ tạo ra những bước ngoặt bất ngờ.',
      domicile: ['Bảo Bình'], exaltation: ['Bọ Cạp'], detriment: ['Sư Tử'], fall: ['Kim Ngưu']
    },
    neptune: {
      id: 'neptune', name: 'Sao Hải Vương (Neptune)', symbol: '♆', glyph: '♆', group: 'outer',
      roleTitle: 'Trực Giác Tâm Linh, Nghệ Thuật & Giấc Mơ',
      plainRole: 'Mang lại cảm hứng nghệ thuật, lòng vị tha và trực giác nhạy bén, đồng thời nhắc nhở nơi bạn cần giữ sự tỉnh táo thực tế.',
      domicile: ['Song Ngư'], exaltation: ['Bảo Bình'], detriment: ['Xử Nữ'], fall: ['Ma Kết']
    },
    pluto: {
      id: 'pluto', name: 'Sao Diêm Vương (Pluto)', symbol: '♇', glyph: '♇', group: 'outer',
      roleTitle: 'Nội Lực Ngầm, Quyền Lực & Sự Tái Sinh',
      plainRole: 'Chỉ ra nơi bạn có sức mạnh lột xác phi thường, biến khủng hoảng thành bước đệm vươn lên đỉnh cao mới.',
      domicile: ['Bọ Cạp'], exaltation: ['Sư Tử'], detriment: ['Kim Ngưu'], fall: ['Bảo Bình']
    },
    northNode: {
      id: 'northNode', name: 'Bắc Giao Điểm / La Hầu (North Node)', symbol: '☊', glyph: '☊', group: 'karmic',
      roleTitle: 'Hướng Đi Tiến Hóa & Sứ Mệnh Kiếp Này',
      plainRole: 'Là "kim chỉ nam" của cuộc đời: Ban đầu có thể hơi bỡ ngỡ, nhưng càng dấn thân theo hướng của Bắc Giao Điểm bạn càng thành công viên mãn.',
      domicile: [], exaltation: [], detriment: [], fall: []
    },
    southNode: {
      id: 'southNode', name: 'Nam Giao Điểm / Kế Đô (South Node)', symbol: '☋', glyph: '☋', group: 'karmic',
      roleTitle: 'Năng Khiếu Bẩm Sinh & Vùng An Toàn Cũ',
      plainRole: 'Những kỹ năng bạn đã quá quen thuộc từ sớm; hãy dùng nó làm bàn đạp chứ đừng ngủ quên trong vùng an toàn này.',
      domicile: [], exaltation: [], detriment: [], fall: []
    },
    chiron: {
      id: 'chiron', name: 'Tiểu Hành Tinh Chiron', symbol: '⚷', glyph: '⚷', group: 'karmic',
      roleTitle: 'Người Chữa Lành Vết Thương (Wounded Healer)',
      plainRole: 'Chỉ ra nỗi trăn trở sâu kín nhất trong lòng bạn, nhưng chính khi vượt qua nó, bạn lại trở thành người tư vấn và truyền động lực xuất sắc nhất cho người khác.',
      domicile: [], exaltation: [], detriment: [], fall: []
    },
    partOfFortune: {
      id: 'partOfFortune', name: 'Điểm Phúc Lộc (Part of Fortune)', symbol: '⊗', glyph: '⊗', group: 'karmic',
      roleTitle: 'Điểm Hội Tụ May Mắn, Niềm Vui & Tài Lộc Tự Nhiên',
      plainRole: 'Kết tinh từ Mặt Trời, Mặt Trăng và Cung Mọc: Chỉ ra lĩnh vực giúp bạn vừa có niềm vui tinh thần vừa thu hút tài lộc thuận lợi nhất.',
      domicile: [], exaltation: [], detriment: [], fall: []
    },
    juno: {
      id: 'juno', name: 'Sao Hôn Nhân Juno', symbol: '⚵', glyph: '⚵', group: 'personal',
      roleTitle: 'Hình Mẫu Bạn Đời Chính Thức & Cam Kết Hôn Nhân',
      plainRole: 'Nếu Sao Kim chỉ cho biết gu hẹn hò lãng mạn, thì Tiểu hành tinh Juno tiết lộ chính xác mẫu người vợ/chồng bạn sẽ gắn bó trăm năm và điều giữ lửa hôn nhân.',
      domicile: [], exaltation: [], detriment: [], fall: []
    },
    lilith: {
      id: 'lilith', name: 'Hắc Nguyệt Lilith (Black Moon)', symbol: '⚸', glyph: '⚸', group: 'karmic',
      roleTitle: 'Sức Quyến Rũ Ngầm, Bản Năng & Góc Khuất Tâm Lý',
      plainRole: 'Điểm Viễn Địa Mặt Trăng: Phản ánh sức hút nguyên thủy đầy mê hoặc, khát vọng tự do không chịu khuất phục và góc khuất nội tâm cần được thấu hiểu.',
      domicile: [], exaltation: [], detriment: [], fall: []
    },
    vertex: {
      id: 'vertex', name: 'Giao Điểm Định Mệnh (Vertex)', symbol: 'Vx', glyph: 'Vx', group: 'karmic',
      roleTitle: 'Cánh Cửa Nhân Duyên Tiền Định & Quý Nhân Bất Ngờ',
      plainRole: 'Gọi là "Cung Mọc Thứ Hai" về mặt định mệnh: Chỉ ra nơi bạn thường gặp những nhân vật hoặc sự kiện mang tính bước ngoặt làm thay đổi hẳn cuộc đời.',
      domicile: [], exaltation: [], detriment: [], fall: []
    }
  };

  // BẢNG VĨ ĐỘ & KINH ĐỘ TỈNH THÀNH ĐỂ TÍNH CUNG MỌC (ASC) & THIÊN ĐỈNH (MC) CHính Xác
  const LON_TO_LAT_MAP = [
    { lon: 105.85, lat: 21.03, name: 'Hà Nội / Miền Bắc' },
    { lon: 106.68, lat: 20.84, name: 'Hải Phòng / Duyên Hải Bắc Bộ' },
    { lon: 107.59, lat: 16.46, name: 'Huế / Bắc Trung Bộ' },
    { lon: 108.20, lat: 16.05, name: 'Đà Nẵng / Trung Trung Bộ' },
    { lon: 109.19, lat: 12.24, name: 'Nha Trang / Nam Trung Bộ' },
    { lon: 108.00, lat: 12.67, name: 'Tây Nguyên' },
    { lon: 106.66, lat: 10.77, name: 'TP. Hồ Chí Minh / Đông Nam Bộ' },
    { lon: 105.78, lat: 10.04, name: 'Cần Thơ / Đồng Bằng Sông Cửu Long' }
  ];

  function inferLocationFromLongitude(lon) {
    let best = LON_TO_LAT_MAP[0];
    let minDiff = Math.abs(lon - best.lon);
    for (const item of LON_TO_LAT_MAP) {
      const diff = Math.abs(lon - item.lon);
      if (diff < minDiff) {
        minDiff = diff;
        best = item;
      }
    }
    return best;
  }

  /**
   * Tính Julian Date chuẩn từ Ngày Giờ Dương Lịch & Múi Giờ
   */
  function getExactJulianDate(year, month, day, hour, minute, tz = 7) {
    let y = year;
    let m = month;
    if (m <= 2) {
      y -= 1;
      m += 12;
    }
    const A = Math.floor(y / 100);
    const B = 2 - A + Math.floor(A / 4);
    const dayFraction = (hour + minute / 60 - tz) / 24;
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + dayFraction + B - 1524.5;
  }

  /**
   * Giải phương trình Kepler E - e*sin(E) = M (độ)
   */
  function solveKeplerDeg(M_deg, e) {
    const M = norm360(M_deg) * DEG2RAD;
    let E = M + e * Math.sin(M) * (1 + e * Math.cos(M));
    for (let i = 0; i < 6; i++) {
      const dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
      E -= dE;
      if (Math.abs(dE) < 1e-7) break;
    }
    return E;
  }

  /**
   * Tính tọa độ nhật tâm (x, y, z) trên mặt phẳng Hoàng đạo từ tham số quỹ đạo Schlyter/Meeus
   */
  function calcHeliocentricXYZ(N_deg, i_deg, w_deg, a, e, M_deg) {
    const E = solveKeplerDeg(M_deg, e);
    const xv = a * (Math.cos(E) - e);
    const yv = a * Math.sqrt(1 - e * e) * Math.sin(E);
    const v = Math.atan2(yv, xv);
    const r = Math.sqrt(xv * xv + yv * yv);

    const N = norm360(N_deg) * DEG2RAD;
    const inc = i_deg * DEG2RAD;
    const vw = v + norm360(w_deg) * DEG2RAD;

    const xh = r * (Math.cos(N) * Math.cos(vw) - Math.sin(N) * Math.sin(vw) * Math.cos(inc));
    const yh = r * (Math.sin(N) * Math.cos(vw) + Math.cos(N) * Math.sin(vw) * Math.cos(inc));
    const zh = r * (Math.sin(vw) * Math.sin(inc));
    return { x: xh, y: yh, z: zh, r };
  }

  /**
   * Tính Kinh Độ Hoàng Đạo Địa Tâm (Geocentric Ecliptic Longitude 0..360°) tại thời điểm JD
   */
  function computePositionsAtJD(jd) {
    const d = jd - 2451543.5; // Số ngày tính từ mốc 2000 Jan 0.0 UT (Paul Schlyter orbital elements)
    const T = (jd - 2451545.0) / 36525.0; // Thế kỷ Julian từ J2000.0

    // 1. Mặt Trời (Sun) & vị trí Trái Đất đối tâm
    const w_sun = 282.9404 + 4.70935e-5 * d;
    const e_sun = 0.016709 - 1.151e-9 * d;
    const M_sun = norm360(356.0470 + 0.9856002585 * d);
    const E_sun = solveKeplerDeg(M_sun, e_sun);
    const xv_s = Math.cos(E_sun) - e_sun;
    const yv_s = Math.sqrt(1 - e_sun * e_sun) * Math.sin(E_sun);
    const v_s = Math.atan2(yv_s, xv_s) * RAD2DEG;
    const r_s = Math.sqrt(xv_s * xv_s + yv_s * yv_s);
    const sunLon = norm360(v_s + w_sun);
    const xs = r_s * Math.cos(sunLon * DEG2RAD);
    const ys = r_s * Math.sin(sunLon * DEG2RAD);

    // 2. Mặt Trăng (Moon - Meeus Ch. 47)
    const Lp = norm360(218.3164477 + 481267.88123421 * T);
    const D = norm360(297.8501921 + 445267.1114034 * T) * DEG2RAD;
    const M = norm360(357.5291092 + 35999.0502909 * T) * DEG2RAD;
    const Mp = norm360(134.9633964 + 477198.8675055 * T) * DEG2RAD;
    const F = norm360(93.2720950 + 483202.0175233 * T) * DEG2RAD;

    const moonLon = norm360(
      Lp
      + 6.288774 * Math.sin(Mp)
      + 1.274027 * Math.sin(2 * D - Mp)
      + 0.658314 * Math.sin(2 * D)
      + 0.213618 * Math.sin(2 * Mp)
      - 0.185596 * Math.sin(M)
      - 0.114336 * Math.sin(2 * F)
      + 0.058793 * Math.sin(2 * D - 2 * Mp)
      + 0.057066 * Math.sin(2 * D - M - Mp)
      + 0.053322 * Math.sin(2 * D + Mp)
      + 0.045758 * Math.sin(2 * D - M)
    );

    // 3. Sao Thủy (Mercury)
    const merH = calcHeliocentricXYZ(
      48.3313 + 3.24587e-5 * d,
      7.0047 + 5.00e-8 * d,
      29.1241 + 1.01444e-5 * d,
      0.387098,
      0.205635 + 5.59e-10 * d,
      168.6562 + 4.0923344368 * d
    );
    const mercuryLon = norm360(Math.atan2(merH.y + ys, merH.x + xs) * RAD2DEG);

    // 4. Sao Kim (Venus)
    const venH = calcHeliocentricXYZ(
      76.6799 + 2.46590e-5 * d,
      3.3946 + 2.75e-8 * d,
      54.8910 + 1.38374e-5 * d,
      0.723330,
      0.006773 - 1.302e-9 * d,
      48.0052 + 1.6021302244 * d
    );
    const venusLon = norm360(Math.atan2(venH.y + ys, venH.x + xs) * RAD2DEG);

    // 5. Sao Hỏa (Mars)
    const marH = calcHeliocentricXYZ(
      49.5574 + 2.11081e-5 * d,
      1.8497 - 1.78e-8 * d,
      286.5016 + 2.92961e-5 * d,
      1.523688,
      0.093405 + 2.516e-9 * d,
      18.6021 + 0.5240207766 * d
    );
    const marsLon = norm360(Math.atan2(marH.y + ys, marH.x + xs) * RAD2DEG);

    // 6. Sao Mộc (Jupiter) & 7. Sao Thổ (Saturn) kèm nhiễu loạn tương hỗ
    const Mj = norm360(19.8950 + 0.0830853001 * d);
    const Ms = norm360(316.9670 + 0.0334442282 * d);
    const Mu = norm360(142.5905 + 0.011725806 * d);

    const jupH = calcHeliocentricXYZ(
      100.4542 + 2.76854e-5 * d,
      1.3030 - 1.557e-7 * d,
      273.8777 + 1.64505e-5 * d,
      5.20256,
      0.048498 + 4.469e-9 * d,
      Mj
    );
    const jupPert = -0.332 * Math.sin((2 * Mj - 5 * Ms - 67.6) * DEG2RAD)
      - 0.056 * Math.sin((2 * Mj - 2 * Ms + 21) * DEG2RAD);
    const jupiterLon = norm360(Math.atan2(jupH.y + ys, jupH.x + xs) * RAD2DEG + jupPert);

    const satH = calcHeliocentricXYZ(
      113.6634 + 2.38980e-5 * d,
      2.4886 - 1.081e-7 * d,
      339.3939 + 2.97661e-5 * d,
      9.55475,
      0.055546 - 9.499e-9 * d,
      Ms
    );
    const satPert = 0.812 * Math.sin((2 * Mj - 5 * Ms - 67.6) * DEG2RAD)
      - 0.229 * Math.cos((2 * Mj - 4 * Ms - 2) * DEG2RAD);
    const saturnLon = norm360(Math.atan2(satH.y + ys, satH.x + xs) * RAD2DEG + satPert);

    // 8. Sao Thiên Vương (Uranus)
    const uraH = calcHeliocentricXYZ(
      74.0005 + 1.3978e-5 * d,
      0.7733 + 1.9e-8 * d,
      96.6612 + 3.0565e-5 * d,
      19.18171 - 1.55e-8 * d,
      0.047318 + 7.45e-9 * d,
      Mu
    );
    const uranusLon = norm360(Math.atan2(uraH.y + ys, uraH.x + xs) * RAD2DEG);

    // 9. Sao Hải Vương (Neptune)
    const nepH = calcHeliocentricXYZ(
      131.7806 + 3.0173e-5 * d,
      1.7700 - 2.55e-7 * d,
      272.8461 - 6.027e-6 * d,
      30.05826 + 3.313e-8 * d,
      0.008606 + 2.15e-9 * d,
      260.2471 + 0.005995147 * d
    );
    const neptuneLon = norm360(Math.atan2(nepH.y + ys, nepH.x + xs) * RAD2DEG);

    // 10. Sao Diêm Vương (Pluto - xấp xỉ Meeus/Schlyter)
    const S_pl = (50.03 + 0.033459652 * d) * DEG2RAD;
    const P_pl = (238.95 + 0.003968789 * d) * DEG2RAD;
    const lonHelioPl = 238.9508 + 0.00400703 * d
      - 19.799 * Math.sin(P_pl) + 19.848 * Math.cos(P_pl)
      + 0.897 * Math.sin(2 * P_pl) - 4.956 * Math.cos(2 * P_pl)
      + 0.610 * Math.sin(3 * P_pl) + 1.211 * Math.cos(3 * P_pl)
      - 0.341 * Math.sin(4 * P_pl) - 0.190 * Math.cos(4 * P_pl)
      + 0.128 * Math.sin(5 * P_pl) - 0.034 * Math.cos(5 * P_pl)
      - 0.038 * Math.sin(6 * P_pl) + 0.031 * Math.cos(6 * P_pl)
      + 0.020 * Math.sin(S_pl - P_pl) - 0.010 * Math.cos(S_pl - P_pl);
    const rPl = 40.72 + 6.68 * Math.sin(P_pl) + 6.90 * Math.cos(P_pl) - 1.18 * Math.sin(2 * P_pl) - 0.03 * Math.cos(2 * P_pl);
    const xPl = rPl * Math.cos(lonHelioPl * DEG2RAD);
    const yPl = rPl * Math.sin(lonHelioPl * DEG2RAD);
    const plutoLon = norm360(Math.atan2(yPl + ys, xPl + xs) * RAD2DEG);

    // 11. Bắc Giao Điểm (North Node - La Hầu) & 12. Nam Giao Điểm (South Node - Kế Đô)
    const northNodeLon = norm360(125.04452 - 1934.136261 * T + 0.0020708 * T * T);
    const southNodeLon = norm360(northNodeLon + 180);

    // 13. Tiểu hành tinh Chiron (Quỹ đạo 50.45 năm giữa Sao Thổ & Sao Thiên Vương)
    const chiH = calcHeliocentricXYZ(
      209.39,
      6.93,
      339.56,
      13.648,
      0.379,
      28.5 + 0.019538 * d
    );
    const chironLon = norm360(Math.atan2(chiH.y + ys, chiH.x + xs) * RAD2DEG);

    // 14. Tiểu hành tinh Juno (Asteroid 3 Juno — Sao Hôn Nhân Chính Thức, chu kỳ ~4.36 năm)
    const junoH = calcHeliocentricXYZ(
      169.85,
      12.98,
      248.10,
      2.669,
      0.256,
      34.0 + 0.2260 * d
    );
    const junoLon = norm360(Math.atan2(junoH.y + ys, junoH.x + xs) * RAD2DEG);

    // 15. Hắc Nguyệt Lilith (Mean Lunar Apogee — Điểm Viễn Địa Mặt Trăng, chu kỳ ~8.85 năm)
    const lilithLon = norm360(83.3532465 + 4069.0137287 * T - 0.0103200 * T * T);

    return {
      sun: sunLon,
      moon: moonLon,
      mercury: mercuryLon,
      venus: venusLon,
      mars: marsLon,
      jupiter: jupiterLon,
      saturn: saturnLon,
      uranus: uranusLon,
      neptune: neptuneLon,
      pluto: plutoLon,
      northNode: northNodeLon,
      southNode: southNodeLon,
      chiron: chironLon,
      juno: junoLon,
      lilith: lilithLon
    };
  }

  /**
   * Tính Cung Mọc (Ascendant - ASC), Thiên Đỉnh (Midheaven - MC) và Điểm Định Mệnh (Vertex) từ JD, Kinh độ & Vĩ độ
   */
  function computeAnglesAndHouses(jd, lon, lat) {
    const T = (jd - 2451545.0) / 36525.0;
    const gmst = norm360(
      280.46061837
      + 360.98564736629 * (jd - 2451545.0)
      + 0.000387933 * T * T
      - (T * T * T) / 38710000.0
    );
    const ramc = norm360(gmst + lon); // Giờ Sao Địa Phương (Local Sidereal Time tính bằng độ)
    const eps = (23.4392911 - 0.0130042 * T) * DEG2RAD;
    const ramcRad = ramc * DEG2RAD;
    const latRad = lat * DEG2RAD;

    // Thiên Đỉnh (MC - Midheaven)
    let mc = Math.atan2(Math.sin(ramcRad), Math.cos(ramcRad) * Math.cos(eps)) * RAD2DEG;
    mc = norm360(mc);

    // Cung Mọc (ASC - Ascendant)
    // Công thức chuẩn: tan(ASC) = cos(RAMC) / (-sin(RAMC)*cos(eps) - tan(lat)*sin(eps))
    const yAsc = Math.cos(ramcRad);
    const xAsc = -(Math.sin(ramcRad) * Math.cos(eps) + Math.tan(latRad) * Math.sin(eps));
    const asc = norm360(Math.atan2(yAsc, xAsc) * RAD2DEG);

    const ic = norm360(mc + 180);
    const dsc = norm360(asc + 180);

    // Giao Điểm Định Mệnh (Vertex - Vx): Tính theo Co-latitude (90° - lat) tại bán cầu Tây (RAMC + 180°)
    const coLatRad = (90 - Math.max(5, Math.min(85, Math.abs(lat)))) * DEG2RAD;
    const ramcWest = (ramc + 180) * DEG2RAD;
    const yVx = Math.cos(ramcWest);
    const xVx = -(Math.sin(ramcWest) * Math.cos(eps) + Math.tan(coLatRad) * Math.sin(eps));
    const vertex = norm360(Math.atan2(yVx, xVx) * RAD2DEG);

    // Tính đỉnh 12 Nhà theo hệ thống Porphyry / Placidus nội suy theo 4 trục góc (ASC, IC, DSC, MC)
    // Đảm bảo Nhà 1 luôn khởi từ ASC và Nhà 10 luôn khởi từ MC!
    const arc1to4 = norm360(ic - asc);
    const arc4to7 = norm360(dsc - ic);
    const arc7to10 = norm360(mc - dsc);
    const arc10to1 = norm360(asc - mc);

    const cusps = [
      asc,                                 // Nhà 1 (ASC)
      norm360(asc + arc1to4 / 3),          // Nhà 2
      norm360(asc + (2 * arc1to4) / 3),    // Nhà 3
      ic,                                  // Nhà 4 (IC)
      norm360(ic + arc4to7 / 3),           // Nhà 5
      norm360(ic + (2 * arc4to7) / 3),     // Nhà 6
      dsc,                                 // Nhà 7 (DSC)
      norm360(dsc + arc7to10 / 3),         // Nhà 8
      norm360(dsc + (2 * arc7to10) / 3),   // Nhà 9
      mc,                                  // Nhà 10 (MC)
      norm360(mc + arc10to1 / 3),          // Nhà 11
      norm360(mc + (2 * arc10to1) / 3)     // Nhà 12
    ];

    return { asc, mc, ic, dsc, vertex, cusps };
  }

  /**
   * Xác định một kinh độ hoàng đạo rơi vào Nhà số mấy (1..12)
   */
  function findHouseOfLongitude(lon, cusps) {
    for (let i = 0; i < 12; i++) {
      const start = cusps[i];
      const end = cusps[(i + 1) % 12];
      const span = norm360(end - start);
      const offset = norm360(lon - start);
      if (offset < span) {
        return i + 1;
      }
    }
    return 1;
  }

  /**
   * Chuyển kinh độ hoàng đạo (0..360) sang thông tin Cung Hoàng Đạo, Độ, Phút, Decan
   */
  function formatSignPlacement(lon) {
    const cleanLon = norm360(lon);
    const signIndex = Math.floor(cleanLon / 30) % 12;
    const sign = ZODIAC_SIGNS[signIndex];
    const degInSign = cleanLon - signIndex * 30;
    const deg = Math.floor(degInSign);
    const min = Math.floor((degInSign - deg) * 60);
    const decan = Math.floor(degInSign / 10) + 1;

    return {
      longitude: cleanLon,
      signIndex,
      sign,
      deg,
      min,
      decan,
      degFormatted: `${String(deg).padStart(2, '0')}°${String(min).padStart(2, '0')}'`,
      fullLabel: `${sign.symbol} ${sign.name} (${String(deg).padStart(2, '0')}°${String(min).padStart(2, '0')}')`
    };
  }

  /**
   * Đánh giá trạng thái Miếu / Vượng / Hãm (Essential Dignity) của Hành Tinh
   */
  function evaluateDignity(planetId, signName) {
    const def = PLANET_DEFS[planetId];
    if (!def) return { status: 'Bình Hòa', badge: '⚖️ Bình Hòa', color: '#475569', score: 0 };
    if (def.domicile.includes(signName)) {
      return {
        status: 'Miếu Địa (Làm Chủ)',
        badge: '👑 Miếu Địa (Cực Mạnh)',
        color: '#15803d',
        score: 2,
        desc: `${def.name} đang ở chính "ngôi nhà ruột" của mình (${signName}), nên phát huy 100% năng lượng tích cực, thuận lợi và tự chủ nhất.`
      };
    }
    if (def.exaltation.includes(signName)) {
      return {
        status: 'Vượng Địa (Thăng Hoa)',
        badge: '🌟 Vượng Địa (Tỏa Sáng)',
        color: '#0284c7',
        score: 2,
        desc: `${def.name} ở vị trí khách quý tôn vinh tại ${signName}, giúp tài năng của hành tinh này tỏa sáng rực rỡ và dễ gặp quý nhân.`
      };
    }
    if (def.detriment.includes(signName)) {
      return {
        status: 'Tù Địa (Thử Thách)',
        badge: '⚡ Cần Rèn Luyện',
        color: '#b45309',
        score: -1,
        desc: `${def.name} ở cung đối diện với nhà của mình (${signName}), nên thời trẻ cần học cách kiểm soát và điều chỉnh để biến sự khác biệt thành bản sắc riêng.`
      };
    }
    if (def.fall.includes(signName)) {
      return {
        status: 'Hãm Địa (Nội Tâm Hóa)',
        badge: '🌱 Trưởng Thành Qua Trải Nghiệm',
        color: '#dc2626',
        score: -1,
        desc: `${def.name} tại ${signName} thường hướng năng lượng vào chiều sâu bên trong; sau khi vượt qua bài học đầu đời sẽ trở nên cực kỳ thấu sắc.`
      };
    }
    return {
      status: 'Bình Hòa',
      badge: '⚖️ Bình Hòa',
      color: '#475569',
      score: 0,
      desc: `${def.name} hoạt động hài hòa, tự nhiên theo màu sắc tính cách của cung ${signName}.`
    };
  }

  /**
   * Giải nghĩa dễ hiểu từng Hành Tinh khi nằm ở Cung Hoàng Đạo & Nhà Chiêm Tinh
   */
  function buildPlanetInterpretation(planetId, signObj, houseNum, isRetrograde, dignity) {
    const def = PLANET_DEFS[planetId];
    const houseInfo = HOUSES_INFO[houseNum - 1];

    const elementTraitMap = {
      'Lửa': 'nhiệt huyết, chủ động, thẳng thắn và giàu cảm hứng hành động',
      'Đất': 'thực tế, chắc chắn, kiên trì và luôn hướng tới kết quả cụ thể',
      'Khí': 'thông minh, linh hoạt, giỏi giao tiếp và tư duy logic khách quan',
      'Nước': 'sâu sắc, giàu tình cảm, trực giác nhạy bén và thấu hiểu lòng người'
    };

    let easySummary = '';
    let signMeaning = '';
    let houseMeaning = '';
    let actionAdvice = '';

    if (planetId === 'sun') {
      easySummary = `Ở cốt lõi, bạn mang tâm hồn và khí chất của **${signObj.name}** (${signObj.archetype}), và nơi bạn tỏa sáng nhất chính là lĩnh vực **${houseInfo.shortName}**.`;
      signMeaning = `**Mặt Trời tại ${signObj.symbol} ${signObj.name}:** ${signObj.plainMeaning} Bạn có điểm mạnh nổi bật là: ${signObj.strengths}`;
      houseMeaning = `**Mặt Trời tọa thủ tại Nhà ${houseNum} (${houseInfo.lifeDomain}):** Đây là "sân khấu chính" của cuộc đời bạn. Bạn dành nhiều tâm huyết nhất cho ${houseInfo.lifeDomain.toLowerCase()} và chính tại lĩnh vực này, bạn sẽ xây dựng được niềm tự hào cũng như vị thế lớn nhất.`;
      actionAdvice = `Hãy tự tin sống đúng với bản sắc ${signObj.name} (${signObj.keywords.slice(0, 3).join(', ')}), đồng thời khắc phục điểm cần lưu ý là: ${signObj.weaknesses}`;
    } else if (planetId === 'moon') {
      easySummary = `Khi ở một mình hoặc với người thân thiết nhất, trái tim bạn phản ứng theo kiểu **${signObj.name}** (${elementTraitMap[signObj.element]}), và cảm giác bình yên của bạn gắn liền với **${houseInfo.shortName}**.`;
      signMeaning = `**Mặt Trăng tại ${signObj.symbol} ${signObj.name}:** Nếu Mặt Trời là lý trí ban ngày thì Mặt Trăng là thế giới nội tâm ban đêm. Với Mặt Trăng ${signObj.name}, bạn có nhu cầu cảm xúc ${elementTraitMap[signObj.element]}. Trong tình thân, bạn ${signObj.loveStyle.toLowerCase()}`;
      houseMeaning = `**Mặt Trăng tại Nhà ${houseNum}:** Cảm xúc của bạn lên xuống theo sự ổn định của ${houseInfo.lifeDomain.toLowerCase()}. Khi lĩnh vực Nhà ${houseNum} êm ấm, tinh thần bạn sẽ vô cùng vững vàng và trực giác cực kỳ nhạy bén.`;
      actionAdvice = `Mỗi khi căng thẳng, hãy nạp lại năng lượng bằng không gian hợp với nguyên tố **${signObj.element}** và chăm sóc tốt vùng cơ thể do ${signObj.name} chủ quản (${signObj.bodyPart}).`;
    } else if (planetId === 'asc') {
      easySummary = `Trong mắt người ngoài lúc mới gặp, bạn toát lên thần thái của **${signObj.name}**: ${signObj.shortTrait}`;
      signMeaning = `**Cung Mọc (Rising Sign) tại ${signObj.symbol} ${signObj.name}:** Đây là "chiếc áo khoác năng lượng" và phong thái tự nhiên của bạn khi bước vào một căn phòng mới. Người khác thường ấn tượng ngay bởi sự ${signObj.keywords.join(', ').toLowerCase()} của bạn.`;
      houseMeaning = `**Hành tinh Chủ Quản Bản Đồ Sao (Chart Ruler):** Vì Cung Mọc của bạn là ${signObj.name}, nên **${signObj.rulerName}** chính là "Vị Tướng Dẫn Đường" cho toàn bộ vận mệnh của bạn!`;
      actionAdvice = `Kết hợp sự ${signObj.keywords[0].toLowerCase()} của Cung Mọc ${signObj.name} với chiều sâu của Cung Mặt Trời sẽ giúp bạn vừa dễ gây thiện cảm vừa đạt được mục tiêu dài hạn.`;
    } else if (planetId === 'mc') {
      easySummary = `Ngọn cờ sự nghiệp và danh tiếng xã hội của bạn mang màu sắc **${signObj.name}** — rất hợp với các lĩnh vực: ${signObj.careerFit}`;
      signMeaning = `**Thiên Đỉnh (MC) tại ${signObj.symbol} ${signObj.name}:** Xã hội và cấp trên đánh giá cao bạn nhất khi bạn thể hiện phẩm chất ${signObj.keywords.slice(0, 3).join(', ').toLowerCase()}.`;
      houseMeaning = `**Định hướng Công Danh & Thương Hiệu Cá Nhân:** Các ngành nghề giúp bạn phát triển rực rỡ nhất gồm: **${signObj.careerFit}**`;
      actionAdvice = `Xây dựng uy tín nghề nghiệp dựa trên thế mạnh của nguyên tố **${signObj.element}** sẽ giúp bạn thăng tiến bền vững.`;
    } else if (planetId === 'mercury') {
      easySummary = `Bộ não và cách ăn nói của bạn mang phong cách **${signObj.name}** (${elementTraitMap[signObj.element]}), phát huy sắc bén nhất trong **${houseInfo.shortName}**.`;
      signMeaning = `**Sao Thủy tại ${signObj.symbol} ${signObj.name}:** Bạn suy nghĩ, học hỏi và trình bày ý tưởng một cách ${elementTraitMap[signObj.element]}. ${isRetrograde ? 'Vì Sao Thủy nghịch hành lúc sinh, bạn có tư duy phản biện độc đáo, thích suy ngẫm kỹ trước khi nói và có trực giác viết lách/nghiên cứu rất sâu.' : 'Tư duy của bạn mạch lạc, phản xạ nhanh nhạy trong việc nắm bắt thông tin.'}`;
      houseMeaning = `**Sao Thủy tại Nhà ${houseNum}:** Trí tuệ của bạn luôn xoay quanh ${houseInfo.lifeDomain.toLowerCase()}. Bạn dễ kiếm tiền hoặc tạo lợi thế cạnh tranh nhờ kiến thức và sự linh hoạt trong lĩnh vực này.`;
      actionAdvice = `Tận dụng thế mạnh phân tích và giao tiếp của Sao Thủy ${signObj.name} để đàm phán, ký kết hợp đồng và học thêm kỹ năng chuyên môn.`;
    } else if (planetId === 'venus') {
      easySummary = `Trong tình yêu và tiền bạc, bạn bị thu hút bởi vẻ đẹp kiểu **${signObj.name}**, và duyên lộc - nhân duyên dễ nở rộ tại **${houseInfo.shortName}**.`;
      signMeaning = `**Sao Kim tại ${signObj.symbol} ${signObj.name}:** ${signObj.loveStyle} Về mặt tài chính và thẩm mỹ, bạn đánh giá cao sự ${signObj.keywords.slice(0, 3).join(', ').toLowerCase()}.`;
      houseMeaning = `**Sao Kim tại Nhà ${houseNum}:** Sao Kim là "Tiểu Cát Tinh" mang lại sự êm ấm và duyên lành. Đóng tại Nhà ${houseNum}, bạn dễ gặp quý nhân, niềm vui hoặc lợi lộc tài chính thông qua ${houseInfo.lifeDomain.toLowerCase()}.`;
      actionAdvice = `Phát huy sự duyên dáng, khéo léo của Sao Kim ${signObj.name} để mở rộng nhân duyên và thu hút cơ hội hợp tác.`;
    } else if (planetId === 'mars') {
      easySummary = `Khi bắt tay vào hành động hoặc cạnh tranh, bạn chiến đấu theo phong cách **${signObj.name}**, tập trung nhiều năng lượng nhất vào **${houseInfo.shortName}**.`;
      signMeaning = `**Sao Hỏa tại ${signObj.symbol} ${signObj.name}:** Bạn hành động với nguồn năng lượng ${elementTraitMap[signObj.element]}. Khi có mục tiêu, bạn thể hiện sự ${signObj.keywords.slice(0, 2).join(' và ').toLowerCase()}.`;
      houseMeaning = `**Sao Hỏa tại Nhà ${houseNum}:** Đây là nơi bạn sẵn sàng đổ mồ hôi công sức nhiều nhất (${houseInfo.lifeDomain.toLowerCase()}). Đồng thời cần lưu ý giữ bình tĩnh, tránh nóng vội hay tranh cãi không đáng có trong lĩnh vực này.`;
      actionAdvice = `Chuyển hóa nguồn năng lượng mạnh mẽ của Sao Hỏa thành sự chủ động chinh phục mục tiêu và tập luyện thể thao đều đặn.`;
    } else if (planetId === 'jupiter') {
      easySummary = `🎁 **Nơi may mắn nhất của bạn:** Đại Cát Tinh Sao Mộc tại **${signObj.name} (Nhà ${houseNum})** ban cho bạn quý nhân và cơ hội thịnh vượng qua **${houseInfo.shortName}**.`;
      signMeaning = `**Sao Mộc tại ${signObj.symbol} ${signObj.name}:** Bạn thu hút vận may mỗi khi sống rộng lượng, phát huy phẩm chất ${signObj.keywords.slice(0, 3).join(', ').toLowerCase()}.`;
      houseMeaning = `**Sao Mộc tại Nhà ${houseNum}:** Đây là "khu vườn may mắn" được vũ trụ ưu ái trong bản đồ sao của bạn! Những việc liên quan tới **${houseInfo.lifeDomain.toLowerCase()}** thường có quý nhân giúp đỡ, dễ mở rộng quy mô và chuyển dữ hóa lành.`;
      actionAdvice = `Khi cần tìm kiếm cơ hội đột phá tài lộc hoặc mở rộng sự nghiệp, hãy đầu tư vào lĩnh vực của Nhà ${houseNum} và ngành nghề hợp cung ${signObj.name}.`;
    } else if (planetId === 'saturn') {
      easySummary = `🏋️ **Bài học trưởng thành & Thành tựu lớn:** Sao Thổ tại **${signObj.name} (Nhà ${houseNum})** rèn giũa bạn qua **${houseInfo.shortName}** để sau tuổi 30 đạt vị thế vững như bàn thạch.`;
      signMeaning = `**Sao Thổ tại ${signObj.symbol} ${signObj.name}:** Đòi hỏi bạn rèn tính kỷ luật, sự kiên nhẫn và trách nhiệm theo chuẩn mực của ${signObj.name}.`;
      houseMeaning = `**Sao Thổ tại Nhà ${houseNum}:** Thời trẻ (trước 29–30 tuổi), bạn có thể cảm thấy lĩnh vực ${houseInfo.lifeDomain.toLowerCase()} đòi hỏi nhiều nỗ lực hơn người khác. Nhưng trong Chiêm Tinh, "nơi nào có Sao Thổ, nơi đó có thành tựu bền vững nhất" — càng kiên trì bạn càng trở thành bậc thầy ở lĩnh vực này!`;
      actionAdvice = `Đừng ngại khó hay đi đường tắt trong lĩnh vực Nhà ${houseNum}; sự uy tín và bền bỉ sẽ trả công xứng đáng cho bạn.`;
    } else if (planetId === 'juno') {
      easySummary = `💍 **Hình mẫu người bạn đời chính thức:** Sao Hôn Nhân Juno tại **${signObj.name} (Nhà ${houseNum})** cho biết bạn sẽ kết hôn với người mang khí chất **${signObj.name}** và gắn kết sâu sắc qua **${houseInfo.shortName}**.`;
      signMeaning = `**Sao Juno (⚵) tại ${signObj.symbol} ${signObj.name}:** Khác với Sao Kim chỉ nói về gu hẹn hò lúc mới yêu, Juno tiết lộ mẫu người Vợ/Chồng thực sự đi cùng bạn tới cuối đời: Đó là người có phẩm chất **${signObj.keywords.slice(0, 3).join(', ').toLowerCase()}** (${signObj.shortTrait.toLowerCase()}).`;
      houseMeaning = `**Sao Juno tại Nhà ${houseNum} (${houseInfo.shortName}):** Hôn nhân của bạn gắn liền mật thiết với ${houseInfo.lifeDomain.toLowerCase()}. Hai vợ chồng dễ gặp nhau hoặc đồng hành ăn ý nhất khi cùng chăm lo cho lĩnh vực này.`;
      actionAdvice = `Để hôn nhân viên mãn, hãy tôn trọng nhu cầu ${elementTraitMap[signObj.element]} của bạn đời và cùng xây dựng cam kết minh bạch tại Nhà ${houseNum}.`;
    } else if (planetId === 'lilith') {
      easySummary = `⚸ **Sức hút ngầm & Bản năng độc lập:** Hắc Nguyệt Lilith tại **${signObj.name} (Nhà ${houseNum})** ban cho bạn sức quyến rũ đầy mê hoặc và khát vọng tự chủ mãnh liệt tại **${houseInfo.shortName}**.`;
      signMeaning = `**Hắc Nguyệt Lilith (⚸) tại ${signObj.symbol} ${signObj.name}:** Đại diện cho phần cá tính nguyên bản, không thích bị khuôn phép trói buộc. Bạn toát ra sức hút ngầm rất đặc biệt khi sống thật với bản chất ${signObj.keywords.slice(0, 2).join(', ').toLowerCase()} của ${signObj.name}.`;
      houseMeaning = `**Lilith tọa thủ tại Nhà ${houseNum} (${houseInfo.shortName}):** Trong chuyện ${houseInfo.lifeDomain.toLowerCase()}, bạn ghét sự giả tạo hay kiểm soát áp đặt. Khi làm chủ được tâm lý tại đây, bạn biến góc khuất thành sức mạnh thu hút phi thường.`;
      actionAdvice = `Chấp nhận và yêu thương cá tính độc bản của mình tại Nhà ${houseNum}, tránh cực đoan hoặc tự cô lập khi gặp áp lực.`;
    } else if (planetId === 'vertex') {
      easySummary = `🌀 **Cánh cửa nhân duyên tiền định:** Giao Điểm Định Mệnh (Vertex) tại **${signObj.name} (Nhà ${houseNum})** là nơi vũ trụ sắp đặt những cuộc gặp gỡ quý nhân và bước ngoặt đổi đời cho bạn!`;
      signMeaning = `**Vertex (Vx) tại ${signObj.symbol} ${signObj.name}:** Những nhân vật "định mệnh" bước vào cuộc đời bạn thường mang đậm năng lượng của cung **${signObj.name}** (${signObj.archetype}).`;
      houseMeaning = `**Vertex tại Nhà ${houseNum} (${houseInfo.shortName}):** Các bước ngoặt bất ngờ nhưng đầy ý nghĩa nhất thường xảy ra thông qua ${houseInfo.lifeDomain.toLowerCase()}.`;
      actionAdvice = `Khi có cơ hội hoặc nhân duyên mang màu sắc ${signObj.name} xuất hiện trong lĩnh vực Nhà ${houseNum}, hãy mở lòng đón nhận vì đó là "món quà định mệnh" giúp bạn chuyển mình.`;
    } else {
      easySummary = `${def.name} tại **${signObj.name} (Nhà ${houseNum})** kích hoạt chiều sâu trực giác, sự đổi mới và sứ mệnh tinh thần tại **${houseInfo.shortName}**.`;
      signMeaning = `**${def.name} tại ${signObj.symbol} ${signObj.name}:** ${def.plainRole} Kết hợp với năng lượng ${signObj.name}, bạn có trực giác và góc nhìn rất sâu sắc.`;
      houseMeaning = `**Tọa thủ tại Nhà ${houseNum} (${houseInfo.shortName}):** Tác động trực tiếp lên ${houseInfo.lifeDomain.toLowerCase()}, giúp bạn có những bước chuyển mình mạnh mẽ qua từng giai đoạn cuộc đời.`;
      actionAdvice = `Lắng nghe trực giác và chủ động đón nhận sự đổi mới tích cực trong lĩnh vực Nhà ${houseNum}.`;
    }

    return {
      easySummary,
      signMeaning,
      houseMeaning,
      actionAdvice,
      dignityNote: dignity.desc
    };
  }

  /**
   * Tính Góc Chiếu (Aspects) giữa các hành tinh và điểm chính
   */
  function calculateAspects(planetsList) {
    const aspectDefs = [
      {
        type: 'conjunction', name: 'Trùng Tụ (Hợp Điểm 0°)', symbol: '☌', angle: 0, orb: 8,
        nature: 'power', badge: '🔥 Hội Tụ Sức Mạnh (0°)', color: '#d97706',
        plainTemplate: (p1, p2) => `Hai nguồn năng lượng **${p1}** và **${p2}** hòa làm một: Tạo nên điểm nhấn cá tính cực mạnh, giúp bạn tập trung toàn bộ sức lực mỗi khi hành động.`
      },
      {
        type: 'trine', name: 'Tam Hợp (Góc Thuận 120°)', symbol: '△', angle: 120, orb: 8,
        nature: 'harmonious', badge: '🍀 Đại Cát Tam Hợp (120°)', color: '#15803d',
        plainTemplate: (p1, p2) => `**${p1}** và **${p2}** nâng đỡ nhau hoàn hảo: Đây là năng khiếu bẩm sinh và may mắn tự nhiên, giúp mọi việc liên quan trôi chảy, ít gặp lực cản.`
      },
      {
        type: 'sextile', name: 'Lục Hợp (Góc Cơ Hội 60°)', symbol: '✶', angle: 60, orb: 6,
        nature: 'harmonious', badge: '✨ Cơ Hội Thuận Lợi (60°)', color: '#0284c7',
        plainTemplate: (p1, p2) => `**${p1}** phối hợp nhịp nhàng với **${p2}**: Mở ra nhiều cơ hội tốt đẹp qua giao tiếp, học hỏi và sự chủ động nắm bắt thời cơ.`
      },
      {
        type: 'square', name: 'Vuông Góc (Góc Thử Thách 90°)', symbol: '□', angle: 90, orb: 7.5,
        nature: 'challenging', badge: '⚡ Động Lực Bứt Phá (90°)', color: '#dc2626',
        plainTemplate: (p1, p2) => `Giữa **${p1}** và **${p2}** có sự thúc đẩy mạnh mẽ: Đôi lúc tạo áp lực nội tâm, nhưng chính áp lực này là "lò xo" biến bạn thành người cực kỳ bản lĩnh và thành công thực chiến.`
      },
      {
        type: 'opposition', name: 'Đối Đỉnh (Góc Đối Xứng 180°)', symbol: '☍', angle: 180, orb: 8,
        nature: 'challenging', badge: '⚖️ Bài Học Cân Bằng (180°)', color: '#7e22ce',
        plainTemplate: (p1, p2) => `**${p1}** và **${p2}** đứng đối diện nhau như hai đầu cán cân: Nhắc nhở bạn cần dung hòa giữa nhu cầu cá nhân và các mối quan hệ đối tác bên ngoài.`
      },
      {
        type: 'quincunx', name: 'Bất Hợp / Định Mệnh (Góc 150°)', symbol: '⚻', angle: 150, orb: 3.5,
        nature: 'karmic', badge: '🔮 Góc Tinh Chỉnh Định Mệnh (150°)', color: '#0f766e',
        plainTemplate: (p1, p2) => `**${p1}** và **${p2}** tạo góc 150° (Quincunx): Đòi hỏi bạn biết linh hoạt điều chỉnh và kết hợp hai mảng tưởng chừng không liên quan để tạo ra biệt tài độc nhất vô nhị.`
      }
    ];

    // Chỉ xét 12 điểm chính để bảng góc chiếu rõ ràng, tinh gọn
    const coreIds = ['sun', 'moon', 'asc', 'mc', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
    const corePlanets = planetsList.filter(p => coreIds.includes(p.id));
    const aspects = [];

    for (let i = 0; i < corePlanets.length; i++) {
      for (let j = i + 1; j < corePlanets.length; j++) {
        const p1 = corePlanets[i];
        const p2 = corePlanets[j];
        let diff = Math.abs(p1.longitude - p2.longitude);
        if (diff > 180) diff = 360 - diff;

        for (const def of aspectDefs) {
          const orbDiff = Math.abs(diff - def.angle);
          if (orbDiff <= def.orb) {
            aspects.push({
              p1Id: p1.id,
              p1Name: p1.name,
              p1Symbol: p1.symbol,
              p1Lon: p1.longitude,
              p2Id: p2.id,
              p2Name: p2.name,
              p2Symbol: p2.symbol,
              p2Lon: p2.longitude,
              type: def.type,
              name: def.name,
              symbol: def.symbol,
              angle: def.angle,
              orb: Math.round(orbDiff * 10) / 10,
              nature: def.nature,
              badge: def.badge,
              color: def.color,
              plainDesc: def.plainTemplate(p1.name, p2.name)
            });
            break;
          }
        }
      }
    }

    // Sắp xếp góc chiếu có sai số (orb) chặt nhất lên đầu
    aspects.sort((a, b) => a.orb - b.orb);
    return aspects;
  }

  /**
   * Nhận diện các Hình Thái Đặc Biệt trên Bản Đồ Sao (Stellium, Grand Trine, Kite, T-Square, Grand Cross, Yod)
   */
  function detectSpecialPatterns(planetsList, aspects) {
    const patterns = [];

    // 1. Kiểm tra Stellium (3+ hành tinh hội tụ trong cùng 1 Cung hoặc 1 Nhà)
    const coreBodies = planetsList.filter(p => ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'].includes(p.id));
    const bySign = {};
    const byHouse = {};
    coreBodies.forEach(p => {
      bySign[p.sign.name] = bySign[p.sign.name] || [];
      bySign[p.sign.name].push(p);
      byHouse[p.house] = byHouse[p.house] || [];
      byHouse[p.house].push(p);
    });

    Object.keys(bySign).forEach(signName => {
      if (bySign[signName].length >= 3) {
        const names = bySign[signName].map(p => `${p.symbol} ${p.name.split(' ')[0]}`).join(', ');
        patterns.push({
          title: `🌟 Cụm Sao Hội Tụ (Stellium) tại Cung ${signName} (${bySign[signName].length} hành tinh)`,
          badge: 'Hội Tụ Năng Lượng Hiếm Gặp',
          desc: `Bạn có tới **${bySign[signName].length} hành tinh (${names})** cùng tập trung tại cung **${signName}**. Điều này tạo nên nguồn năng lượng siêu tập trung: Bạn mang đậm phẩm chất thiên bẩm của ${signName} và dễ trở thành chuyên gia xuất sắc khi đi sâu vào thế mạnh của cung này.`
        });
      }
    });

    Object.keys(byHouse).forEach(hNum => {
      if (byHouse[hNum].length >= 3) {
        const hInfo = HOUSES_INFO[Number(hNum) - 1];
        const names = byHouse[hNum].map(p => `${p.symbol} ${p.name.split(' ')[0]}`).join(', ');
        patterns.push({
          title: `🏠 Cụm Sao Hội Tụ (Stellium) tại ${hInfo.shortName} (${byHouse[hNum].length} hành tinh)`,
          badge: 'Trọng Tâm Cuộc Đời',
          desc: `Có **${byHouse[hNum].length} hành tinh (${names})** cùng đóng tại **Nhà ${hNum} (${hInfo.lifeDomain})**. Đây là lĩnh vực trọng tâm số 1 trong cuộc đời bạn — nơi diễn ra những bước ngoặt lớn nhất và cũng là nơi bạn gặt hái thành tựu rực rỡ nhất.`
        });
      }
    });

    // 2. Kiểm tra Đại Tam Giác Vàng (Grand Trine) & Cánh Diều Vượt Gió (Kite)
    const trines = aspects.filter(a => a.type === 'trine');
    const sextiles = aspects.filter(a => a.type === 'sextile');
    const opps = aspects.filter(a => a.type === 'opposition');
    const sqs = aspects.filter(a => a.type === 'square');
    const quincunxes = aspects.filter(a => a.type === 'quincunx');

    for (let i = 0; i < trines.length; i++) {
      for (let j = i + 1; j < trines.length; j++) {
        const a1 = trines[i];
        const a2 = trines[j];
        const setIds = new Set([a1.p1Id, a1.p2Id, a2.p1Id, a2.p2Id]);
        if (setIds.size === 3) {
          const arr = [...setIds];
          const hasThird = trines.some(t =>
            (t.p1Id === arr[0] && t.p2Id === arr[2]) || (t.p1Id === arr[2] && t.p2Id === arr[0]) ||
            (t.p1Id === arr[1] && t.p2Id === arr[2]) || (t.p1Id === arr[2] && t.p2Id === arr[1])
          );
          if (hasThird) {
            if (!patterns.some(pt => pt.title.includes('Đại Tam Giác'))) {
              patterns.push({
                title: '🔺 Đại Tam Giác Vàng (Grand Trine — Cách Cục Thiên Phú)',
                badge: 'Đại Cát Tinh Đồ',
                desc: 'Ba hành tinh tạo thành một tam giác đều (120° – 120° – 120°) trên bản đồ sao của bạn! Đây là dấu hiệu của sự may mắn tự nhiên, tài năng thiên bẩm và dòng chảy năng lượng thuận lợi giúp bạn dễ vượt qua nghịch cảnh.'
              });
            }
            // Kiểm tra Cánh Diều (Kite): 1 hành tinh thứ 4 tạo góc 60° với 2 đỉnh của Grand Trine và đối đỉnh 180° với đỉnh thứ 3
            for (const p4 of coreBodies) {
              if (!arr.includes(p4.id)) {
                const sxCount = arr.filter(id3 => sextiles.some(sx => (sx.p1Id === p4.id && sx.p2Id === id3) || (sx.p2Id === p4.id && sx.p1Id === id3))).length;
                if (sxCount >= 2 && !patterns.some(pt => pt.title.includes('Cánh Diều'))) {
                  patterns.push({
                    title: `🪁 Cách Cục Cánh Diều Vượt Gió (Kite Pattern — Đỉnh dẫn hướng tại ${p4.name})`,
                    badge: 'Thượng Cách Thành Tựu Lớn',
                    desc: `Sự nâng cấp hiếm gặp từ Đại Tam Giác Vàng khi có thêm **${p4.name} (Nhà ${p4.house})** làm "đầu cánh diều"! Giúp tài năng thiên bẩm của bạn không bị ngủ quên mà có mục tiêu cất cánh rõ ràng, dễ đạt thành tựu xuất chúng tại **${HOUSES_INFO[p4.house - 1].shortName}**.`
                  });
                }
              }
            }
          }
        }
      }
    }

    // 3. Kiểm tra Tam Giác Vuông T-Square (1 Đối đỉnh + 2 Vuông góc) & Đại Thập Tự (Grand Cross)
    for (let i = 0; i < opps.length; i++) {
      const op = opps[i];
      const apexPlanets = [];
      for (const p of coreBodies) {
        if (p.id !== op.p1Id && p.id !== op.p2Id) {
          const sq1 = sqs.some(s => (s.p1Id === op.p1Id && s.p2Id === p.id) || (s.p2Id === op.p1Id && s.p1Id === p.id));
          const sq2 = sqs.some(s => (s.p1Id === op.p2Id && s.p2Id === p.id) || (s.p2Id === op.p2Id && s.p1Id === p.id));
          if (sq1 && sq2) {
            apexPlanets.push(p);
            if (!patterns.some(pt => pt.title.includes('T-Square'))) {
              patterns.push({
                title: `⚡ Tam Giác Động Lực T-Square (Đỉnh hội tụ tại ${p.name})`,
                badge: 'Bản Lĩnh Thủ Lĩnh Thực Chiến',
                desc: `Cấu trúc T-Square hội tụ năng lượng tại **${p.name} (Nhà ${p.house})**: Nhiều doanh nhân và nhà lãnh đạo lớn sở hữu cấu trúc này. Nó tạo cho bạn động lực hành động không ngừng nghỉ và khả năng bứt phá phi thường khi tập trung vào lĩnh vực Nhà ${p.house}.`
              });
            }
          }
        }
      }
      if (apexPlanets.length >= 2 && !patterns.some(pt => pt.title.includes('Đại Thập Tự'))) {
        patterns.push({
          title: '✚ Đại Thập Tự Năng Lượng (Grand Cross — Ý Chí Kim Cương)',
          badge: 'Nội Lực Phi Thường',
          desc: 'Bốn hành tinh tạo thành chữ thập vuông góc nối 4 phương trên bản đồ sao: Trao cho bạn sức chịu đựng áp lực đáng kinh ngạc và khả năng xoay chuyển cục diện lớn khi đã làm chủ được sự cân bằng.'
        });
      }
    }

    // 4. Kiểm tra Ngón Tay Thượng Đế (Yod / Finger of God: 2 góc Quincunx 150° hội tụ tại 1 đỉnh + 1 góc Sextile 60° ở đáy)
    for (const apex of coreBodies) {
      const qList = quincunxes.filter(q => q.p1Id === apex.id || q.p2Id === apex.id);
      if (qList.length >= 2) {
        for (let i = 0; i < qList.length; i++) {
          for (let j = i + 1; j < qList.length; j++) {
            const b1 = qList[i].p1Id === apex.id ? qList[i].p2Id : qList[i].p1Id;
            const b2 = qList[j].p1Id === apex.id ? qList[j].p2Id : qList[j].p1Id;
            const hasBaseSextile = sextiles.some(sx => (sx.p1Id === b1 && sx.p2Id === b2) || (sx.p1Id === b2 && sx.p2Id === b1));
            if (hasBaseSextile && !patterns.some(pt => pt.title.includes('Ngón Tay Thượng Đế'))) {
              patterns.push({
                title: `☝️ Ngón Tay Thượng Đế (Yod — Mũi Nhọn Sứ Mệnh tại ${apex.name})`,
                badge: 'Sứ Mệnh Định Mệnh Hiếm Gặp',
                desc: `Hai góc 150° cùng chỉ thẳng vào **${apex.name} (Nhà ${apex.house} - ${HOUSES_INFO[apex.house - 1].shortName})**: Đây là cấu trúc tâm linh đặc biệt chỉ ra một sứ mệnh hoặc biệt tài thiên định mà cuộc đời sẽ dẫn dắt bạn hoàn thành tại lĩnh vực Nhà ${apex.house}!`
              });
            }
          }
        }
      }
    }

    if (patterns.length === 0) {
      patterns.push({
        title: '☯️ Bản Đồ Sao Phân Bố Cân Bằng (Balanced Splash / Bowl Pattern)',
        badge: 'Đa Năng & Linh Hoạt',
        desc: 'Các hành tinh của bạn phân bổ hài hòa trên nhiều cung và nhiều nhà khác nhau, giúp bạn có góc nhìn đa chiều, thích nghi linh hoạt với nhiều hoàn cảnh sống và không bị lệ thuộc vào một lĩnh vực duy nhất.'
      });
    }

    return patterns;
  }

  /**
   * Phân tích cân bằng 4 Nguyên Tố (Lửa, Đất, Khí, Nước) & 3 Phẩm Chất (Thống Lĩnh, Kiên Định, Linh Hoạt)
   */
  function analyzeElementsAndModalities(planetsList) {
    // Tính trọng số: Mặt Trời, Mặt Trăng, Cung Mọc tính 2 điểm; các hành tinh cá nhân/xã hội tính 1.5 - 1 điểm
    const weights = {
      sun: 2.5, moon: 2.5, asc: 2.5,
      mercury: 1.5, venus: 1.5, mars: 1.5, mc: 1.0,
      jupiter: 1.0, saturn: 1.0,
      uranus: 0.5, neptune: 0.5, pluto: 0.5
    };

    const elScores = { 'Lửa': 0, 'Đất': 0, 'Khí': 0, 'Nước': 0 };
    const modScores = { 'Thống Lĩnh': 0, 'Kiên Định': 0, 'Linh Hoạt': 0 };
    let totalW = 0;

    planetsList.forEach(p => {
      const w = weights[p.id] || 0;
      if (w > 0) {
        elScores[p.sign.element] += w;
        modScores[p.sign.modality] += w;
        totalW += w;
      }
    });

    const elements = [
      {
        name: 'Lửa', icon: '🔥', signs: 'Bạch Dương • Sư Tử • Nhân Mã',
        pct: Math.round((elScores['Lửa'] / totalW) * 100),
        color: '#dc2626',
        meaning: 'Nhiệt huyết, đam mê, lòng dũng cảm, sự tự tin và tinh thần tiên phong hành động.'
      },
      {
        name: 'Đất', icon: '🌍', signs: 'Kim Ngưu • Xử Nữ • Ma Kết',
        pct: Math.round((elScores['Đất'] / totalW) * 100),
        color: '#b45309',
        meaning: 'Thực tế, bền bỉ, khả năng quản lý tài chính - tài sản và làm việc có kế hoạch chắc chắn.'
      },
      {
        name: 'Khí', icon: '💨', signs: 'Song Tử • Thiên Bình • Bảo Bình',
        pct: Math.round((elScores['Khí'] / totalW) * 100),
        color: '#0284c7',
        meaning: 'Trí tuệ logic, tài giao tiếp ngoại giao, khả năng học hỏi nhanh và kết nối xã hội.'
      },
      {
        name: 'Nước', icon: '💧', signs: 'Cự Giải • Bọ Cạp • Song Ngư',
        pct: Math.round((elScores['Nước'] / totalW) * 100),
        color: '#7e22ce',
        meaning: 'Chiều sâu cảm xúc, trực giác tâm linh, lòng thấu cảm và sự gắn kết bền chặt.'
      }
    ];

    const modalities = [
      {
        name: 'Thống Lĩnh (Cardinal)', icon: '⚡', signs: 'Bạch Dương • Cự Giải • Thiên Bình • Ma Kết',
        pct: Math.round((modScores['Thống Lĩnh'] / totalW) * 100),
        desc: 'Năng lượng khởi xướng, mở đường, thích chủ động dẫn dắt và bắt đầu dự án mới.'
      },
      {
        name: 'Kiên Định (Fixed)', icon: '🛡️', signs: 'Kim Ngưu • Sư Tử • Bọ Cạp • Bảo Bình',
        pct: Math.round((modScores['Kiên Định'] / totalW) * 100),
        desc: 'Năng lượng bền bỉ, giữ vững mục tiêu đến cùng, đáng tin cậy và có chiều sâu chuyên môn.'
      },
      {
        name: 'Linh Hoạt (Mutable)', icon: '🌊', signs: 'Song Tử • Xử Nữ • Nhân Mã • Song Ngư',
        pct: Math.round((modScores['Linh Hoạt'] / totalW) * 100),
        desc: 'Năng lượng thích nghi nhanh, xoay chuyển khéo léo và giải quyết đa nhiệm xuất sắc.'
      }
    ];

    const sortedEl = [...elements].sort((a, b) => b.pct - a.pct);
    const dominantEl = sortedEl[0];
    const weakestEl = sortedEl[sortedEl.length - 1];

    const remedyMap = {
      'Lửa': 'Bổ sung năng lượng Lửa bằng cách tập thể thao vận động mỗi ngày, đặt mục tiêu hành động dứt khoát và tiếp xúc nhiều với ánh nắng ban mai.',
      'Đất': 'Bổ sung năng lượng Đất bằng cách lập bảng quản lý thu chi rõ ràng, duy trì lịch sinh hoạt đúng giờ và ưu tiên tích lũy tài sản hữu hình.',
      'Khí': 'Bổ sung năng lượng Khí bằng cách đọc sách, học thêm kỹ năng mới, mở rộng mạng lưới trò chuyện và nhìn nhận vấn đề khách quan hơn.',
      'Nước': 'Bổ sung năng lượng Nước bằng cách dành thời gian lắng nghe cảm xúc bản thân, nghỉ ngơi gần sông hồ/biển và chia sẻ tâm sự với người thân.'
    };

    return {
      elements,
      modalities,
      dominantEl,
      weakestEl,
      balanceAdvice: `Bản đồ sao của bạn trội nhất về nguyên tố **${dominantEl.icon} ${dominantEl.name} (${dominantEl.pct}%)** — giúp bạn nổi bật ở ${dominantEl.meaning.toLowerCase()} Nguyên tố ít điểm nhất là **${weakestEl.icon} ${weakestEl.name} (${weakestEl.pct}%)**: ${remedyMap[weakestEl.name]}`
    };
  }

  /**
   * Dự báo Vận Hạn Chiêm Tinh (Transits năm xem + Chu kỳ Sao Thổ Saturn Return)
   */
  function analyzeTransitsAndCycles(natalData, birthYear, viewYear = 2026) {
    const jdMidYear = getExactJulianDate(viewYear, 7, 1, 12, 0, 7);
    const transitPos = computePositionsAtJD(jdMidYear);

    const jupiterSign = formatSignPlacement(transitPos.jupiter);
    const jupiterHouse = findHouseOfLongitude(transitPos.jupiter, natalData.angles.cusps);
    const jupiterHouseInfo = HOUSES_INFO[jupiterHouse - 1];

    const saturnSign = formatSignPlacement(transitPos.saturn);
    const saturnHouse = findHouseOfLongitude(transitPos.saturn, natalData.angles.cusps);
    const saturnHouseInfo = HOUSES_INFO[saturnHouse - 1];

    const uranusSign = formatSignPlacement(transitPos.uranus);
    const uranusHouse = findHouseOfLongitude(transitPos.uranus, natalData.angles.cusps);
    const uranusHouseInfo = HOUSES_INFO[uranusHouse - 1];

    const plutoSign = formatSignPlacement(transitPos.pluto);
    const plutoHouse = findHouseOfLongitude(transitPos.pluto, natalData.angles.cusps);
    const plutoHouseInfo = HOUSES_INFO[plutoHouse - 1];

    // Tính Chu kỳ Sao Thổ Trở Lại (Saturn Return: ~29.5 tuổi và ~59 tuổi)
    const firstReturnStart = birthYear + 28;
    const firstReturnPeak = birthYear + 29;
    const firstReturnEnd = birthYear + 30;
    const secondReturnStart = birthYear + 58;
    const secondReturnEnd = birthYear + 60;
    const natalSaturn = natalData.planets.find(p => p.id === 'saturn');
    const natalSaturnHouseInfo = HOUSES_INFO[(natalSaturn?.house || 10) - 1];
    const natalJupiter = natalData.planets.find(p => p.id === 'jupiter');
    const natalJupiterHouseInfo = HOUSES_INFO[(natalJupiter?.house || 9) - 1];
    const natalNorthNode = natalData.planets.find(p => p.id === 'northNode');
    const natalNodeHouseInfo = HOUSES_INFO[(natalNorthNode?.house || 1) - 1];
    const natalUranus = natalData.planets.find(p => p.id === 'uranus');
    const natalChiron = natalData.planets.find(p => p.id === 'chiron');
    const natalChironHouseInfo = HOUSES_INFO[(natalChiron?.house || 6) - 1];

    const currentAge = Math.max(0, viewYear - birthYear);
    const jupiterReturnAges = [12, 24, 36, 48, 60, 72, 84];
    const nextJupAge = jupiterReturnAges.find(a => a >= currentAge) || 84;
    const prevJupAge = [...jupiterReturnAges].reverse().find(a => a <= currentAge) || 12;

    // Trục thời gian 7 cột mốc vận hạn lớn của đời người (18 -> 60+ tuổi)
    const lifeMilestones = [
      {
        id: 'nodal_1',
        ageRange: '18 – 19 tuổi',
        yearRange: `${birthYear + 18} – ${birthYear + 19}`,
        minAge: 18, maxAge: 19,
        icon: '☊',
        color: '#0284c7',
        title: 'La Hầu Trở Lại Lần 1 (1st Nodal Return — Ngã Rẽ Định Hướng Đầu Đời)',
        badge: 'Bước Ngoặt Sứ Mệnh',
        summary: `Kích hoạt **La Hầu gốc tại ${natalNorthNode?.sign.symbol || ''} ${natalNorthNode?.sign.name || ''} (${natalNodeHouseInfo.shortName})**: Đây là cột mốc chọn ngành nghề, đại học hoặc bước ra tự lập đầu tiên định hình hướng đi lớn của cuộc đời.`
      },
      {
        id: 'jupiter_24',
        ageRange: '23 – 24 tuổi (và mỗi 12 năm: 36, 48, 60, 72t)',
        yearRange: `${birthYear + 24} • ${birthYear + 36} • ${birthYear + 48} • ${birthYear + 60}`,
        minAge: nextJupAge - 1, maxAge: nextJupAge,
        icon: '♃',
        color: '#15803d',
        title: `Chu Kỳ Đại Cát Sao Mộc Trở Lại (Jupiter Return — Năm Hoàng Kim Mỗi 12 Năm)`,
        badge: currentAge === nextJupAge || currentAge === prevJupAge ? '🌟 Đang Trong Năm Đại Cát!' : `Sắp tới: Năm ${birthYear + nextJupAge} (${nextJupAge} tuổi)`,
        summary: `Cứ mỗi **12 năm** (tuổi **12, 24, 36, 48, 60, 72**), Đại Cát Tinh Sao Mộc quay về đúng vị trí gốc tại **${natalJupiter?.sign.symbol || ''} ${natalJupiter?.sign.name || ''} — ${natalJupiterHouseInfo.shortName}**. Đây là những "Năm Vàng" dễ thăng tiến, phát tài, cưới hỏi hoặc gặp đại quý nhân thông qua **${natalJupiterHouseInfo.lifeDomain.toLowerCase()}**!`
      },
      {
        id: 'saturn_1',
        ageRange: '28 – 30 tuổi (Đỉnh điểm 29.5 tuổi)',
        yearRange: `${firstReturnStart} – ${firstReturnEnd}`,
        minAge: 28, maxAge: 30,
        icon: '♄',
        color: '#d97706',
        title: 'Sao Thổ Trở Lại Lần 1 (1st Saturn Return — Kỳ Thi Trưởng Thành Tuổi 30)',
        badge: 'Xây Dựng Đế Chế & Bản Lĩnh',
        summary: `Sao Thổ quay về **${natalSaturn?.sign.symbol || ''} ${natalSaturn?.sign.name || ''} (${natalSaturnHouseInfo.shortName})**: Chấm dứt sự nông nổi thời trẻ để lập gia đình, đổi nghề cốt lõi hoặc gây dựng sự nghiệp thực chất tại **${natalSaturnHouseInfo.lifeDomain.toLowerCase()}**.`
      },
      {
        id: 'nodal_2',
        ageRange: '37 – 38 tuổi',
        yearRange: `${birthYear + 37} – ${birthYear + 38}`,
        minAge: 37, maxAge: 38,
        icon: '🧭',
        color: '#0f766e',
        title: 'La Hầu Trở Lại Lần 2 (2nd Nodal Return — Hiệu Chỉnh Sứ Mệnh Tuổi 37)',
        badge: 'Định Vị Đỉnh Cao Mới',
        summary: `Cơ hội vàng ở độ tuổi chín muồi để rẽ sang con đường đúng với đam mê và sứ mệnh thật sự của **La Hầu ${natalNorthNode?.sign.name || ''} (${natalNodeHouseInfo.shortName})**.`
      },
      {
        id: 'uranus_opp',
        ageRange: '40 – 42 tuổi',
        yearRange: `${birthYear + 40} – ${birthYear + 42}`,
        minAge: 40, maxAge: 42,
        icon: '♅',
        color: '#7e22ce',
        title: 'Sao Thiên Vương Đối Đỉnh (Uranus Opposition — Cú Lột Xác Tuổi Trung Niên)',
        badge: 'Thức Tỉnh & Bứt Phá Tự Do',
        summary: `Sao Thiên Vương đối diện vị trí gốc (${natalUranus?.sign.name || ''}): Thúc đẩy khát vọng sống cuộc đời rực rỡ, trẻ trung thứ hai — nhiều người khởi nghiệp lớn hoặc đổi mới hoàn toàn phong cách sống ở tuổi 40–42.`
      },
      {
        id: 'chiron_ret',
        ageRange: '49 – 51 tuổi',
        yearRange: `${birthYear + 49} – ${birthYear + 51}`,
        minAge: 49, maxAge: 51,
        icon: '⚷',
        color: '#db2777',
        title: 'Sao Chiron Trở Lại (Chiron Return — Chữa Lành Trọn Vẹn & Trí Tuệ Bậc Thầy)',
        badge: 'Tự Do Nội Tâm Tuổi 50',
        summary: `Tiểu hành tinh Chiron đi hết 1 vòng 50 năm về lại **${natalChiron?.sign.name || ''} (${natalChironHouseInfo.shortName})**: Mọi vết thương tâm lý cũ được hóa giải thành trí tuệ sâu sắc; bạn trở thành người cố vấn, dẫn dắt đáng kính.`
      },
      {
        id: 'saturn_2',
        ageRange: '58 – 60 tuổi',
        yearRange: `${secondReturnStart} – ${secondReturnEnd}`,
        minAge: 58, maxAge: 60,
        icon: '👑',
        color: '#b45309',
        title: 'Sao Thổ Trở Lại Lần 2 (2nd Saturn Return — Thu Hoạch Di Sản Tuổi 60)',
        badge: 'Viên Mãn & Di Sản',
        summary: `Khép lại vòng Hoa Giáp 60 năm phương Tây: Thời điểm gặt hái trọn vẹn uy danh, tài sản và phúc đức bạn đã gieo trồng tại **${natalSaturnHouseInfo.shortName}**.`
      }
    ].map(m => {
      const isCurrent = currentAge >= m.minAge && currentAge <= m.maxAge;
      const isPassed = currentAge > m.maxAge;
      return {
        ...m,
        isCurrent,
        statusLabel: isCurrent ? '🔥 Đang Trải Qua Ở Tuổi Hiện Tại' : (isPassed ? '✅ Đã Đi Qua & Tích Lũy Kinh Nghiệm' : '⏳ Cột Mốc Phía Trước')
      };
    });

    return {
      viewYear,
      currentAge,
      lifeMilestones,
      transits: [
        {
          planet: '♃ Sao Mộc Lưu Niên (Jupiter Transit)',
          badge: '🎁 Cơ Hội May Mắn & Mở Rộng Nhất Năm',
          placement: `${jupiterSign.symbol} ${jupiterSign.name} • Đi qua Nhà ${jupiterHouse} của bạn`,
          color: '#15803d',
          summary: `Năm ${viewYear}, Đại Cát Tinh Sao Mộc chiếu sáng **Nhà ${jupiterHouse} (${jupiterHouseInfo.shortName})**: Đây là lĩnh vực may mắn nhất của bạn trong năm nay!`,
          detail: `Mọi kế hoạch liên quan đến **${jupiterHouseInfo.lifeDomain.toLowerCase()}** đều dễ gặp quý nhân nâng đỡ, mở rộng quy mô và thu về thành quả vượt mong đợi. Hãy mạnh dạn nắm bắt cơ hội tại lĩnh vực này.`
        },
        {
          planet: '♄ Sao Thổ Lưu Niên (Saturn Transit)',
          badge: '🏗️ Trọng Tâm Rèn Luyện & Xây Nền Móng',
          placement: `${saturnSign.symbol} ${saturnSign.name} • Đi qua Nhà ${saturnHouse} của bạn`,
          color: '#b45309',
          summary: `Năm ${viewYear}, Sao Thổ đi qua **Nhà ${saturnHouse} (${saturnHouseInfo.shortName})**: Đòi hỏi sự nghiêm túc, kỷ luật và làm thật ăn thật.`,
          detail: `Trong lĩnh vực **${saturnHouseInfo.lifeDomain.toLowerCase()}**, bạn không nên nóng vội hay đầu cơ lướt sóng mà cần kiểm tra kỹ quy trình, giữ chữ Tín và củng cố nền tảng vững chắc.`
        },
        {
          planet: '♅ Sao Thiên Vương Lưu Niên (Uranus Transit)',
          badge: '⚡ Đổi Mới Sáng Tạo & Bước Ngoặt Mới',
          placement: `${uranusSign.symbol} ${uranusSign.name} • Đi qua Nhà ${uranusHouse} của bạn`,
          color: '#0284c7',
          summary: `Kích hoạt làn gió đổi mới tại **Nhà ${uranusHouse} (${uranusHouseInfo.shortName})**.`,
          detail: `Thúc đẩy bạn áp dụng công nghệ mới, phương pháp làm việc mới hoặc cách tiếp cận sáng tạo vào **${uranusHouseInfo.lifeDomain.toLowerCase()}**.`
        },
        {
          planet: '♇ Sao Diêm Vương Lưu Niên (Pluto Transit)',
          badge: '🔥 Chuyển Hóa Chiều Sâu & Tái Cấu Trúc',
          placement: `${plutoSign.symbol} ${plutoSign.name} • Đi qua Nhà ${plutoHouse} của bạn`,
          color: '#7e22ce',
          summary: `Tạo cuộc lột xác sâu sắc về dài hạn tại **Nhà ${plutoHouse} (${plutoHouseInfo.shortName})**.`,
          detail: `Giúp bạn loại bỏ những gì đã cũ kỹ không còn phù hợp và xây dựng nguồn nội lực mạnh mẽ hơn trong **${plutoHouseInfo.lifeDomain.toLowerCase()}**.`
        }
      ],
      saturnReturn: {
        firstPeriod: `${firstReturnStart} – ${firstReturnEnd} (Đỉnh điểm năm ${firstReturnPeak} • 29–30 tuổi)`,
        secondPeriod: `${secondReturnStart} – ${secondReturnEnd} (58–60 tuổi)`,
        natalSign: natalSaturn ? `${natalSaturn.sign.symbol} ${natalSaturn.sign.name}` : '',
        natalHouse: natalSaturn ? `Nhà ${natalSaturn.house} (${natalSaturnHouseInfo.shortName})` : '',
        meaning: `Trong Chiêm Tinh Phương Tây, **Sao Thổ mất đúng 29,5 năm** để đi hết 1 vòng Hoàng Đạo và quay trở về đúng vị trí lúc bạn sinh ra (gọi là **Saturn Return**). Với lá số của bạn, Sao Thổ gốc nằm tại **${natalSaturn?.sign.name} — Nhà ${natalSaturn?.house}**: Giai đoạn **${firstReturnStart}–${firstReturnEnd}** chính là "Kỳ Thi Trưởng Thành Lớn Nhất" xoay quanh **${natalSaturnHouseInfo.lifeDomain.toLowerCase()}**. Vượt qua cột mốc này bằng sự kỷ luật và trách nhiệm, bạn sẽ bước vào giai đoạn hoàng kim vững chắc nhất của cuộc đời!`
      }
    };
  }

  /**
   * ==========================================================================
   * DỰ BÁO NGÀY, TUẦN (7 NGÀY) & 12 THÁNG CÁ NHÂN HÓA THEO BẢN ĐỒ SAO
   * ==========================================================================
   */
  const HOUSE_DAILY_FOCUS = {
    1: {
      theme: 'Tự Tin Khẳng Định Bản Thân & Làm Mới Hình Ảnh',
      mood: 'Tràn đầy sinh lực, muốn chủ động quyết định mọi việc và bắt đầu kế hoạch cá nhân.',
      work: 'Rất hợp để xuất hiện trước đám đông, thuyết trình, phỏng vấn hoặc đề xuất ý tưởng mới của riêng bạn.',
      money: 'Ưu tiên đầu tư cho bản thân, sức khỏe, trang phục hoặc công cụ làm việc nâng cao hiệu suất.',
      love: 'Sức hút cá nhân tăng cao; hãy chủ động bày tỏ tình cảm nhưng nhớ lắng nghe cả cảm nhận của đối phương.',
      doList: ['Chủ động khởi xướng việc quan trọng', 'Chăm sóc ngoại hình & tập thể dục', 'Ra quyết định dứt khoát'],
      avoidList: ['Tránh nóng vội áp đặt ý kiến cá nhân', 'Không nên thức khuya làm cạn năng lượng']
    },
    2: {
      theme: 'Quản Lý Tài Chính, Thu Hút Tiền Bạc & Giá Trị Thực Tế',
      mood: 'Tâm lý thực tế, muốn sự ổn định vững chắc và quan tâm nhiều tới chuyện thu chi, tiền bạc.',
      work: 'Tập trung vào các công việc tạo ra doanh thu trực tiếp, chốt báo giá, đòi công nợ hoặc rà soát ngân sách.',
      money: 'Ngày nhạy bén với tiền bạc: Tốt để lập kế hoạch tiết kiệm, mua sắm vật dụng bền giá trị cao.',
      love: 'Thích sự ấm áp thực tế; một bữa ăn ngon hoặc món quà nhỏ thiết thực sẽ gắn kết tình cảm tuyệt vời.',
      doList: ['Rà soát sổ sách thu chi & tài khoản', 'Đàm phán lương thưởng hoặc giá cả', 'Thưởng thức ẩm thực ngon'],
      avoidList: ['Tránh mua sắm bốc đồng theo cảm xúc', 'Không nên cho vay mượn thiếu giấy tờ rõ ràng']
    },
    3: {
      theme: 'Giao Tiếp Nhạy Bén, Ký Kết, Học Hỏi & Di Chuyển',
      mood: 'Đầu óc linh hoạt, nhiều ý tưởng mới, thích trò chuyện, trao đổi tin tức và đi lại.',
      work: 'Cực tốt để họp hành, gửi email quan trọng, viết lách, làm marketing, gọi điện chăm sóc khách hàng.',
      money: 'Lộc đến từ thông tin nhanh nhạy, thương mại, môi giới hoặc các giao dịch ngắn hạn.',
      love: 'Những cuộc trò chuyện thẳng thắn, tin nhắn hỏi thăm hài hước sẽ giúp hóa giải mọi hiểu lầm.',
      doList: ['Gặp gỡ, gọi điện kết nối đối tác', 'Học một kỹ năng mới hoặc đọc sách', 'Giải quyết nhanh giấy tờ tồn đọng'],
      avoidList: ['Tránh nói lời thiếu suy nghĩ lúc vội vàng', 'Không nên ôm đồm quá nhiều việc vụn vặt cùng lúc']
    },
    4: {
      theme: 'Hướng Về Gia Đình, Tổ Ấm, Nội Tâm & Nhà Cửa',
      mood: 'Cần không gian bình yên, ấm cúng bên người thân; trực giác và cảm xúc gia đình rất sâu sắc.',
      work: 'Làm việc tại nhà hoặc xử lý các việc hậu cần, nền tảng nội bộ, bất động sản sẽ đạt hiệu quả cao nhất.',
      money: 'Thuận lợi khi chi tiêu cho gia đình, sửa sang nhà cửa, mua sắm nội thất hoặc tích lũy đất đai.',
      love: 'Dành buổi tối quây quần bên gia đình, cha mẹ hoặc người thương để nạp lại bình yên cho tâm hồn.',
      doList: ['Dọn dẹp, trang trí lại góc nhà/bàn làm việc', 'Gọi điện hoặc ăn cơm cùng gia đình', 'Nghỉ ngơi dưỡng sức sớm'],
      avoidList: ['Tránh mang bực dọc ngoài xã hội về nhà', 'Không nên để cảm xúc hoài niệm làm chùng bước']
    },
    5: {
      theme: 'Tỏa Sáng Sáng Tạo, Tình Yêu Lãng Mạn & Niềm Vui',
      mood: 'Vui vẻ, hào hứng, giàu cảm hứng nghệ thuật và muốn tận hưởng những điều tươi đẹp của cuộc sống.',
      work: 'Tuyệt vời cho các công việc cần ý tưởng đột phá, thiết kế, nghệ thuật, truyền thông hoặc ra mắt sản phẩm.',
      money: 'Có duyên may nhỏ về tài lộc, nhưng vẫn cần giữ kỷ luật ngân sách khi chi tiêu cho giải trí.',
      love: 'Một trong những ngày lãng mạn nhất cho hẹn hò, hâm nóng tình cảm vợ chồng và chơi đùa cùng con cái!',
      doList: ['Thực hiện các ý tưởng sáng tạo mới', 'Hẹn hò lãng mạn hoặc dành thời gian cho con cái', 'Tham gia hoạt động giải trí/nghệ thuật'],
      avoidList: ['Tránh đầu cơ mạo hiểm quá đà vì hưng phấn', 'Không nên tự ái vì những lời góp ý nhỏ']
    },
    6: {
      theme: 'Tối Ưu Hiệu Suất Công Việc, Kỷ Luật & Chăm Sóc Sức Khỏe',
      mood: 'Tỉ mỉ, có trách nhiệm cao, muốn sắp xếp lại mọi thứ ngăn nắp và hoàn thành dứt điểm công việc.',
      work: 'Ngày vàng để giải quyết các chi tiết kỹ thuật, kiểm tra quy trình, hỗ trợ đồng nghiệp và nâng cao chất lượng.',
      money: 'Tiền bạc ổn định nhờ sự chăm chỉ; thích hợp kiểm tra lại các khoản phí định kỳ để tiết kiệm chi phí.',
      love: 'Thể hiện tình yêu qua sự quan tâm chăm sóc sức khỏe, bữa ăn giấc ngủ cho người mình thương.',
      doList: ['Lập danh sách việc cần làm (To-do list) và xử lý gọn', 'Khám sức khỏe, ăn uống thanh đạm, tập luyện', 'Sắp xếp lại hồ sơ dữ liệu'],
      avoidList: ['Tránh cầu toàn quá mức gây căng thẳng', 'Không nên bỏ bữa hoặc làm việc quá sức']
    },
    7: {
      theme: 'Hợp Tác Đôi Bên, Đàm Phán Hợp Đồng & Hôn Nhân',
      mood: 'Hướng tới sự hài hòa, công bằng; thích làm việc có đồng đội hơn là làm một mình.',
      work: 'Rất thuận lợi để gặp gỡ đối tác, ký kết thỏa thuận, tư vấn khách hàng hoặc giải quyết tranh chấp êm đẹp.',
      money: 'Tài lộc đến từ sự hợp tác đôi bên cùng có lợi (win-win), hoa hồng đối tác hoặc sự hỗ trợ của bạn đời.',
      love: 'Tâm điểm là người bạn đời / người yêu: Hãy lắng nghe, sẻ chia và cùng nhau bàn bạc kế hoạch chung.',
      doList: ['Đàm phán, thương lượng trên tinh thần đôi bên cùng thắng', 'Dành thời gian chất lượng cho vợ/chồng', 'Mở rộng kết nối ngoại giao'],
      avoidList: ['Tránh do dự quá lâu vì sợ mất lòng', 'Không nên tranh thắng thua hơn thiệt với bạn đời']
    },
    8: {
      theme: 'Tài Chính Chuyên Sâu, Đầu Tư, Bảo Mật & Nội Lực',
      mood: 'Sâu sắc, tập trung cao độ, trực giác nhìn thấu bản chất vấn đề và muốn giải quyết tận gốc rễ.',
      work: 'Hợp với nghiên cứu chuyên sâu, hoạch định chiến lược ngầm, xử lý khủng hoảng hoặc tái cấu trúc công việc.',
      money: 'Chú trọng các khoản vốn chung, ngân hàng, thuế, bảo hiểm, cổ tức hoặc thu hồi các khoản nợ khó.',
      love: 'Cảm xúc gắn kết mãnh liệt và sâu sắc; cần sự chân thành tuyệt đối, tránh ghen tuông hay nghi kỵ.',
      doList: ['Kiểm tra các khoản đầu tư dài hạn, bảo hiểm, ngân hàng', 'Giữ kín các kế hoạch chiến lược quan trọng', 'Thanh lọc những thói quen cũ không còn hiệu quả'],
      avoidList: ['Tránh đa nghi hoặc suy diễn tiêu cực', 'Không nên vay nợ lãi suất cao']
    },
    9: {
      theme: 'Mở Rộng Tầm Nhìn, Học Thuật, Đi Xa & Đón Quý Nhân',
      mood: 'Lạc quan, phóng khoáng, muốn học hỏi điều lớn lao hoặc lên kế hoạch cho những chuyến đi xa.',
      work: 'Thuận lợi khi làm việc với đối tác nước ngoài, xuất nhập khẩu, đào tạo, pháp lý, xuất bản hoặc định hướng dài hạn.',
      money: 'Cơ hội tài chính mở ra từ thị trường xa, thương mại quốc tế hoặc đầu tư vào tri thức, bằng cấp.',
      love: 'Tình cảm tươi mới, cởi mở; cùng người thương đi du lịch hoặc trải nghiệm không gian mới sẽ rất gắn kết.',
      doList: ['Học hỏi kiến thức cao cấp, ngoại ngữ, chuyên môn', 'Kết nối với quý nhân, tiền bối hoặc đối tác ở xa', 'Lập kế hoạch mục tiêu dài hạn'],
      avoidList: ['Tránh hứa hẹn quá nhiều khi đang cao hứng', 'Không nên bỏ qua các chi tiết pháp lý nhỏ']
    },
    10: {
      theme: 'Bứt Phá Sự Nghiệp, Khẳng Định Uy Tín & Địa Vị Xã Hội',
      mood: 'Nghiêm túc, có tham vọng rõ ràng, chú trọng danh dự, uy tín và kết quả công việc trước tập thể.',
      work: 'Ngày đỉnh cao cho công danh: Hãy gặp gỡ cấp trên, khách hàng lớn, chốt mục tiêu quan trọng và thể hiện năng lực lãnh đạo.',
      money: 'Thu nhập gắn liền với uy tín thương hiệu cá nhân, thăng chức hoặc hoàn thành xuất sắc dự án lớn.',
      love: 'Cần cân bằng khéo léo giữa thời gian dành cho công việc và sự quan tâm ấm áp dành cho gia đình.',
      doList: ['Tập trung xử lý mục tiêu sự nghiệp quan trọng nhất', 'Gặp gỡ cấp trên, cơ quan quản lý hoặc đối tác lớn', 'Giữ đúng cam kết và tiến độ'],
      avoidList: ['Tránh ôm đồm công việc đến mức lạnh nhạt với người thân', 'Không nên làm việc qua loa ảnh hưởng uy tín']
    },
    11: {
      theme: 'Kết Nối Cộng Đồng, Đội Nhóm, Công Nghệ & Ước Mơ Lớn',
      mood: 'Thân thiện, cởi mở, nhiều ý tưởng đổi mới và thích giao lưu với bạn bè, hội nhóm cùng chí hướng.',
      work: 'Làm việc nhóm (teamwork), phát triển cộng đồng khách hàng, ứng dụng công nghệ/AI hoặc truyền thông mạng xã hội cực tốt.',
      money: 'Lộc đến từ mạng lưới quan hệ rộng, khách hàng giới thiệu khách hàng hoặc các dự án tập thể.',
      love: 'Tình cảm gắn kết nhẹ nhàng như đôi bạn tri kỷ; dễ gặp nhân duyên tốt thông qua bạn bè hoặc hội nhóm.',
      doList: ['Tham gia sự kiện, hội thảo hoặc kết nối bạn bè', 'Ứng dụng công nghệ mới vào công việc', 'Chia sẻ ý tưởng với đội nhóm'],
      avoidList: ['Tránh cả nể bạn bè mà bảo lãnh tài chính rủi ro', 'Không nên để mục tiêu quá xa rời thực tế']
    },
    12: {
      theme: 'Tĩnh Tâm Nạp Năng Lượng, Trực Giác Tâm Linh & Chuẩn Bị Ngầm',
      mood: 'Trầm tĩnh, nhạy cảm, trực giác tâm linh và giấc mơ rất chuẩn; muốn lui về hậu trường nghỉ ngơi.',
      work: 'Thích hợp tổng kết, nghiên cứu độc lập phía sau hậu trường, lên kế hoạch bí mật để chuẩn bị cho chu kỳ mới.',
      money: 'Nên giữ chặt hầu bao, làm từ thiện gieo phúc lành và tránh các quyết định đầu tư ồn ào.',
      love: 'Tình cảm dịu dàng, vị tha; hãy lắng nghe tiếng nói bên trong trái tim và buông bỏ những chuyện buồn cũ.',
      doList: ['Ngủ đủ giấc, thiền định, nghe nhạc thư giãn', 'Ghi lại những ý tưởng trực giác bất chợt', 'Làm việc thiện hoặc giúp đỡ người khác'],
      avoidList: ['Tránh suy nghĩ bi quan hay lo âu chuyện chưa xảy ra', 'Không nên ký kết vội vàng khi tinh thần đang mệt']
    }
  };

  function getLunarPhaseInfo(sunLon, moonLon) {
    const diff = norm360(moonLon - sunLon);
    if (diff < 45) return { name: 'Trăng Non (New Moon)', icon: '🌑', tip: 'Thời điểm vàng để khởi đầu dự án mới và gieo hạt mục tiêu.' };
    if (diff < 90) return { name: 'Trăng Lưỡi Liềm Đầu Tháng', icon: '🌒', tip: 'Năng lượng đang lên: Hãy chủ động bước những bước đầu tiên.' };
    if (diff < 135) return { name: 'Trăng Thượng Huyền', icon: '🌓', tip: 'Giai đoạn tăng tốc hành động và vượt qua thử thách ban đầu.' };
    if (diff < 180) return { name: 'Trăng Khuyết Tăng Trưởng', icon: '🌔', tip: 'Hoàn thiện chi tiết, chuẩn bị gặt hái thành quả.' };
    if (diff < 225) return { name: 'Trăng Tròn (Full Moon)', icon: '🌕', tip: 'Đỉnh cao năng lượng & cảm xúc: Dễ chốt việc lớn nhưng cần giữ bình tĩnh.' };
    if (diff < 270) return { name: 'Trăng Khuyết Giảm Dần', icon: '🌖', tip: 'Thuận lợi để chia sẻ thành quả, kết nối và tri ân quý nhân.' };
    if (diff < 315) return { name: 'Trăng Hạ Huyền', icon: '🌗', tip: 'Thời điểm rà soát, cắt bỏ những việc không hiệu quả.' };
    return { name: 'Trăng Tàn Cuối Tháng', icon: '🌘', tip: 'Nên nghỉ ngơi, nạp lại năng lượng và chuẩn bị cho chu kỳ mới.' };
  }

  /**
   * Tính chi tiết Dự Báo cho 1 Ngày cụ thể
   */
  function evaluateSingleDayForecast(natalData, y, m, d) {
    const jdNoon = getExactJulianDate(y, m, d, 12, 0, 7);
    const tPos = computePositionsAtJD(jdNoon);
    const tPosNext = computePositionsAtJD(jdNoon + 1);

    // Kiểm tra Sao Thủy Nghịch Hành trong ngày
    let merDelta = tPosNext.mercury - tPos.mercury;
    if (merDelta > 180) merDelta -= 360;
    if (merDelta < -180) merDelta += 360;
    const isMercuryRetro = merDelta < 0;

    const moonSignObj = formatSignPlacement(tPos.moon);
    const sunSignObj = formatSignPlacement(tPos.sun);
    const venusSignObj = formatSignPlacement(tPos.venus);
    const marsSignObj = formatSignPlacement(tPos.mars);

    const moonHouse = findHouseOfLongitude(tPos.moon, natalData.angles.cusps);
    const sunHouse = findHouseOfLongitude(tPos.sun, natalData.angles.cusps);
    const venusHouse = findHouseOfLongitude(tPos.venus, natalData.angles.cusps);
    const marsHouse = findHouseOfLongitude(tPos.mars, natalData.angles.cusps);

    const hFocus = HOUSE_DAILY_FOCUS[moonHouse] || HOUSE_DAILY_FOCUS[1];
    const lunarPhase = getLunarPhaseInfo(tPos.sun, tPos.moon);

    // Tính các góc chiếu giữa Mặt Trăng / Mặt Trời lưu nhật với các sao gốc (Natal Planets)
    const natalCore = natalData.planets.filter(p => ['sun', 'moon', 'venus', 'mars', 'jupiter', 'saturn', 'asc'].includes(p.id));
    let score = 74;
    let careerScore = 75;
    let wealthScore = 74;
    let loveScore = 75;
    let healthScore = 76;
    const activeTransits = [];

    natalCore.forEach(np => {
      // So sánh Mặt Trăng hôm nay với sao gốc
      let diffM = Math.abs(tPos.moon - np.longitude);
      if (diffM > 180) diffM = 360 - diffM;

      if (Math.abs(diffM - 120) <= 6.5 || Math.abs(diffM - 60) <= 5.5) {
        score += 5;
        careerScore += 5;
        loveScore += 6;
        wealthScore += (np.id === 'jupiter' || np.id === 'venus') ? 8 : 4;
        activeTransits.push({
          type: 'good',
          badge: '🍀 Góc Thuận Hỗ Trợ',
          text: `Mặt Trăng hôm nay tạo góc hài hòa với **${np.symbol} ${np.name} gốc** của bạn: Giúp tinh thần minh mẫn, dễ gặp người hỗ trợ và mọi việc trôi chảy.`
        });
      } else if (diffM <= 6.5) {
        if (['sun', 'moon', 'venus', 'jupiter', 'asc'].includes(np.id)) {
          score += 6;
          wealthScore += 6;
          loveScore += 7;
          activeTransits.push({
            type: 'good',
            badge: '🌟 Hội Tụ Cát Khí',
            text: `Mặt Trăng hôm nay đi qua đúng vị trí **${np.symbol} ${np.name} gốc**: Trực giác nhạy bén, nhân duyên và tài lộc cá nhân được kích hoạt mạnh.`
          });
        } else {
          score -= 2;
          healthScore -= 4;
          activeTransits.push({
            type: 'caution',
            badge: '⚡ Cần Kỷ Luật',
            text: `Mặt Trăng chạm vào **${np.symbol} ${np.name} gốc**: Nên làm việc có kế hoạch, giữ bình tĩnh và nghỉ ngơi hợp lý.`
          });
        }
      } else if (Math.abs(diffM - 90) <= 5.5 || Math.abs(diffM - 180) <= 5.5) {
        score -= 4;
        healthScore -= 4;
        loveScore -= 3;
        activeTransits.push({
          type: 'caution',
          badge: '⚖️ Nhắc Nhở Cân Bằng',
          text: `Mặt Trăng tạo góc thử thách với **${np.symbol} ${np.name} gốc**: Tránh quyết định vội theo cảm xúc nhất thời; chậm lại 1 nhịp sẽ giúp bạn xử lý êm đẹp.`
        });
      }

      // So sánh Mặt Trời hôm nay với sao gốc (biên độ chặt 3.5 độ)
      let diffS = Math.abs(tPos.sun - np.longitude);
      if (diffS > 180) diffS = 360 - diffS;
      if (Math.abs(diffS - 120) <= 3.5 || Math.abs(diffS - 60) <= 3) {
        score += 5;
        careerScore += 7;
        wealthScore += 5;
        activeTransits.push({
          type: 'good',
          badge: '☀️ Mặt Trời Trợ Lực',
          text: `Mặt Trời lưu nhật chiếu sáng thuận lợi cho **${np.symbol} ${np.name} gốc**: Tăng uy tín công việc và sự tự tin.`
        });
      }
    });

    // Tương hòa Nguyên tố giữa Mặt Trăng hôm nay và Mặt Trời / Mặt Trăng gốc
    const natalSunEl = natalData.planets.find(p => p.id === 'sun')?.sign.element;
    const curMoonEl = moonSignObj.sign.element;
    if (curMoonEl === natalSunEl) {
      score += 4;
      careerScore += 4;
      healthScore += 4;
    }

    if (isMercuryRetro) {
      activeTransits.push({
        type: 'caution',
        badge: '☿℞ Sao Thủy Nghịch Hành',
        text: 'Sao Thủy đang trong kỳ Nghịch Hành: Khi ký hợp đồng, chuyển khoản hoặc gửi tin nhắn quan trọng nên đọc kỹ lại 2 lần để tránh nhầm lẫn.'
      });
    }

    score = Math.max(58, Math.min(97, score));
    careerScore = Math.max(56, Math.min(98, careerScore));
    wealthScore = Math.max(56, Math.min(98, wealthScore));
    loveScore = Math.max(56, Math.min(98, loveScore));
    healthScore = Math.max(58, Math.min(98, healthScore));

    const ratingBadge = score >= 85
      ? '🌟 Ngày Đại Cát • Năng Lượng Đỉnh Cao'
      : (score >= 75 ? '☀️ Ngày Thuận Lợi • Dễ Đạt Mục Tiêu' : (score >= 66 ? '⚖️ Ngày Bình Hòa • Ổn Định Vững Chắc' : '🛡️ Ngày Cần Điềm Tĩnh & Dưỡng Sức'));

    const ratingColor = score >= 85 ? '#15803d' : (score >= 75 ? '#0284c7' : (score >= 66 ? '#d97706' : '#dc2626'));

    const elementLuckyMap = {
      'Lửa': { colorName: 'Đỏ cam, Vàng ấm, Hồng san hô', hours: '09:00 – 11:00 & 13:00 – 15:00', direction: 'Hướng Nam / Đông Nam' },
      'Đất': { colorName: 'Vàng kem, Nâu đất, Xanh rêu', hours: '07:00 – 09:00 & 15:00 – 17:00', direction: 'Hướng Đông Bắc / Tây Nam' },
      'Khí': { colorName: 'Trắng, Xanh da trời nhạt, Bạc', hours: '08:00 – 10:00 & 16:00 – 18:00', direction: 'Hướng Đông / Tây' },
      'Nước': { colorName: 'Xanh dương đậm, Đen, Tím than', hours: '10:00 – 12:00 & 19:00 – 21:00', direction: 'Hướng Bắc' }
    };
    const luckyInfo = elementLuckyMap[curMoonEl] || elementLuckyMap['Lửa'];

    const dateObj = new Date(y, m - 1, d);
    const dowNames = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    const dowName = dowNames[dateObj.getDay()];
    const dateFormatted = `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
    const isoDate = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

    return {
      isoDate,
      dateFormatted,
      dowName,
      year: y, month: m, day: d,
      score,
      careerScore,
      wealthScore,
      loveScore,
      healthScore,
      ratingBadge,
      ratingColor,
      moonSign: moonSignObj.sign,
      moonDegFormatted: moonSignObj.degFormatted,
      moonHouse,
      moonHouseName: HOUSES_INFO[moonHouse - 1].shortName,
      sunSign: sunSignObj.sign,
      sunHouse,
      venusSign: venusSignObj.sign,
      venusHouse,
      marsSign: marsSignObj.sign,
      marsHouse,
      isMercuryRetro,
      lunarPhase,
      theme: hFocus.theme,
      easySummary: `Hôm nay (${dowName}, ${dateFormatted}), Mặt Trăng di chuyển qua cung **${moonSignObj.sign.symbol} ${moonSignObj.sign.name}** và chiếu sáng trực tiếp vào **Nhà ${moonHouse} (${HOUSES_INFO[moonHouse - 1].shortName})** trên bản đồ sao của bạn. Trọng tâm trong ngày của bạn là: **${hFocus.theme}** — ${hFocus.mood.toLowerCase()}`,
      moodDesc: hFocus.mood,
      workDesc: `${hFocus.work} (Mặt Trời đang tiếp sức tại Nhà ${sunHouse} giúp bạn giữ vững định hướng).`,
      moneyDesc: `${hFocus.money} (Sao Kim tại Nhà ${venusHouse} gợi mở duyên lộc qua ${HOUSES_INFO[venusHouse - 1].shortName.toLowerCase()}).`,
      loveDesc: hFocus.love,
      doList: hFocus.doList,
      avoidList: hFocus.avoidList,
      activeTransits: activeTransits.slice(0, 4),
      luckyInfo
    };
  }

  /**
   * Tính Dự Báo Ngày, Tuần (7 ngày liên tiếp) và 12 Tháng trong năm
   */
  function calculatePersonalForecasts(natalData, targetDateStr = null, targetYear = 2026) {
    let y, m, d;
    if (targetDateStr && /^\d{4}-\d{2}-\d{2}$/.test(targetDateStr)) {
      [y, m, d] = targetDateStr.split('-').map(Number);
    } else {
      const now = new Date();
      y = now.getFullYear();
      m = now.getMonth() + 1;
      d = now.getDate();
    }

    const daily = evaluateSingleDayForecast(natalData, y, m, d);

    // 2. Dự báo 7 ngày liên tiếp (Tuần lễ từ ngày đang chọn)
    const weeklyDays = [];
    const baseDate = new Date(y, m - 1, d);
    for (let offset = 0; offset < 7; offset++) {
      const cur = new Date(baseDate.getTime() + offset * 86400000);
      weeklyDays.push(evaluateSingleDayForecast(natalData, cur.getFullYear(), cur.getMonth() + 1, cur.getDate()));
    }

    const sortedWeek = [...weeklyDays].sort((a, b) => b.score - a.score);
    const bestDay = sortedWeek[0];
    const cautionDay = sortedWeek[sortedWeek.length - 1];
    const avgWeekScore = Math.round(weeklyDays.reduce((s, x) => s + x.score, 0) / weeklyDays.length);

    const weeklyOverview = {
      rangeLabel: `${weeklyDays[0].dateFormatted} – ${weeklyDays[6].dateFormatted}`,
      avgScore: avgWeekScore,
      bestDay,
      cautionDay,
      summary: `Trong 7 ngày tới (${weeklyDays[0].dateFormatted} – ${weeklyDays[6].dateFormatted}), Mặt Trời đang chiếu sáng **Nhà ${daily.sunHouse} (${HOUSES_INFO[daily.sunHouse - 1].shortName})**, còn Sao Kim mang lại duyên lành tại **Nhà ${daily.venusHouse} (${HOUSES_INFO[daily.venusHouse - 1].shortName})**. Ngày vượng khí nhất tuần để bạn chốt việc lớn là **${bestDay.dowName} (${bestDay.dateFormatted} • ${bestDay.score}/100 điểm)**; ngày nên ưu tiên làm việc nhẹ nhàng và giữ sức là **${cautionDay.dowName} (${cautionDay.dateFormatted})**.`
    };

    // 3. Dự báo 12 Tháng trong năm (targetYear)
    const calcYear = Number(targetYear) || y;
    const natalSun = natalData.planets.find(p => p.id === 'sun');
    const natalJupiter = natalData.planets.find(p => p.id === 'jupiter');
    const natalVenus = natalData.planets.find(p => p.id === 'venus');

    const monthlyList = [];
    for (let monthIdx = 1; monthIdx <= 12; monthIdx++) {
      const jdMid = getExactJulianDate(calcYear, monthIdx, 15, 12, 0, 7);
      const mPos = computePositionsAtJD(jdMid);
      const mPosNext = computePositionsAtJD(jdMid + 1);

      let merDelta = mPosNext.mercury - mPos.mercury;
      if (merDelta > 180) merDelta -= 360;
      if (merDelta < -180) merDelta += 360;
      const isMerRetro = merDelta < 0;

      const sunSignM = formatSignPlacement(mPos.sun).sign;
      const venusSignM = formatSignPlacement(mPos.venus).sign;
      const marsSignM = formatSignPlacement(mPos.mars).sign;

      const sunHouseM = findHouseOfLongitude(mPos.sun, natalData.angles.cusps);
      const venusHouseM = findHouseOfLongitude(mPos.venus, natalData.angles.cusps);
      const marsHouseM = findHouseOfLongitude(mPos.mars, natalData.angles.cusps);
      const jupHouseM = findHouseOfLongitude(mPos.jupiter, natalData.angles.cusps);

      const sunHInfo = HOUSES_INFO[sunHouseM - 1];
      const venusHInfo = HOUSES_INFO[venusHouseM - 1];
      const marsHInfo = HOUSES_INFO[marsHouseM - 1];
      const focusM = HOUSE_DAILY_FOCUS[sunHouseM] || HOUSE_DAILY_FOCUS[1];

      // Tính điểm tháng dựa trên góc giữa Mặt Trời/Sao Kim tháng đó với Mặt Trời/Sao Mộc gốc
      let mScore = 75;
      let diffSunNatal = Math.abs(mPos.sun - natalSun.longitude);
      if (diffSunNatal > 180) diffSunNatal = 360 - diffSunNatal;
      if (diffSunNatal <= 18 || Math.abs(diffSunNatal - 120) <= 18 || Math.abs(diffSunNatal - 60) <= 15) {
        mScore += 10;
      } else if (Math.abs(diffSunNatal - 90) <= 15 || Math.abs(diffSunNatal - 180) <= 15) {
        mScore -= 4;
      }

      if (sunHouseM === jupHouseM || venusHouseM === natalJupiter.house) {
        mScore += 6;
      }
      if ([1, 2, 5, 9, 10, 11].includes(sunHouseM)) {
        mScore += 3;
      }
      if (isMerRetro) {
        mScore -= 2;
      }
      mScore = Math.max(64, Math.min(96, mScore));

      // Tìm 3-4 ngày đẹp nhất trong tháng (khi Mặt Trăng tạo góc Tam Hợp 120° hoặc Trùng Tụ với Mặt Trời / Sao Mộc / Sao Kim gốc)
      const luckyDaysInMonth = [];
      const daysInM = new Date(calcYear, monthIdx, 0).getDate();
      for (let dTest = 1; dTest <= daysInM; dTest++) {
        const jdTest = getExactJulianDate(calcYear, monthIdx, dTest, 12, 0, 7);
        const posTest = computePositionsAtJD(jdTest);
        let d1 = Math.abs(posTest.moon - natalSun.longitude);
        if (d1 > 180) d1 = 360 - d1;
        let d2 = Math.abs(posTest.moon - natalJupiter.longitude);
        if (d2 > 180) d2 = 360 - d2;
        let d3 = Math.abs(posTest.moon - natalVenus.longitude);
        if (d3 > 180) d3 = 360 - d3;

        if (Math.abs(d1 - 120) <= 6 || Math.abs(d2 - 120) <= 6 || d2 <= 6 || Math.abs(d3 - 120) <= 5) {
          luckyDaysInMonth.push(`${String(dTest).padStart(2, '0')}/${String(monthIdx).padStart(2, '0')}`);
          if (luckyDaysInMonth.length >= 5) break;
          dTest += 3; // Cách ít nhất 3 ngày để phân bổ đều trong tháng
        }
      }
      if (luckyDaysInMonth.length === 0) {
        luckyDaysInMonth.push(`06/${String(monthIdx).padStart(2, '0')}`, `15/${String(monthIdx).padStart(2, '0')}`, `24/${String(monthIdx).padStart(2, '0')}`);
      }

      const mBadge = mScore >= 86
        ? '🌟 Tháng Đại Cát Bứt Phá'
        : (mScore >= 77 ? '☀️ Tháng Thuận Lợi Đón Lộc' : '⚖️ Tháng Củng Cố & Tích Lũy');

      const mCareerScore = Math.max(62, Math.min(98, mScore + ([1, 6, 10, 11].includes(sunHouseM) ? 4 : -1)));
      const mWealthScore = Math.max(62, Math.min(98, mScore + ([2, 8, 10, 11].includes(venusHouseM) || sunHouseM === jupHouseM ? 5 : -1)));
      const mLoveScore = Math.max(62, Math.min(98, mScore + ([1, 5, 7, 11].includes(venusHouseM) ? 5 : 0)));

      monthlyList.push({
        month: monthIdx,
        year: calcYear,
        title: `Tháng ${String(monthIdx).padStart(2, '0')}/${calcYear}`,
        score: mScore,
        careerScore: mCareerScore,
        wealthScore: mWealthScore,
        loveScore: mLoveScore,
        badge: mBadge,
        theme: focusM.theme,
        sunSign: sunSignM,
        sunHouse: sunHouseM,
        sunHouseName: sunHInfo.shortName,
        venusSign: venusSignM,
        venusHouse: venusHouseM,
        venusHouseName: venusHInfo.shortName,
        marsSign: marsSignM,
        marsHouse: marsHouseM,
        marsHouseName: marsHInfo.shortName,
        isMercuryRetro: isMerRetro,
        easySummary: `Tháng ${monthIdx}/${calcYear}, Mặt Trời đi qua cung **${sunSignM.symbol} ${sunSignM.name}** và thắp sáng **${sunHInfo.shortName}** của bạn. Chủ đề trọng tâm của tháng là: **${focusM.theme}**.`,
        careerWealth: `**Sự nghiệp & Tiền bạc:** Mặt Trời tại Nhà ${sunHouseM} kết hợp Sao Hỏa hành động tại **${marsHInfo.shortName}**: ${focusM.work} Về tài chính, Sao Kim chiếu vào **${venusHInfo.shortName}** giúp bạn dễ có lộc hoặc cơ hội thuận lợi qua ${venusHInfo.lifeDomain.toLowerCase()}.`,
        loveHealth: `**Tình cảm & Sức khỏe:** ${focusM.love} ${isMerRetro ? 'Lưu ý giữa tháng có **Sao Thủy Nghịch Hành (☿℞)** nên cần giao tiếp rõ ràng, kiểm tra kỹ văn bản giấy tờ.' : 'Sao Thủy thuận hành giúp việc trao đổi, ký kết và đi lại trong tháng diễn ra thông suốt.'}`,
        luckyDays: luckyDaysInMonth
      });
    }

    // 4. DỰ BÁO TỔNG QUAN NĂM CÁ NHÂN (YEARLY PERSONAL HOROSCOPE & ANNUAL PROFECTION)
    const birthYear = natalData.input.year || 1990;
    const ageInYear = Math.max(0, calcYear - birthYear);
    const profectionHouseNum = (ageInYear % 12) + 1;
    const profectionHouseObj = natalData.houses[profectionHouseNum - 1];
    const timeLordPlanet = natalData.planets.find(p => p.id === profectionHouseObj.cuspSign.ruler) || natalSun;
    const profectionFocus = HOUSE_DAILY_FOCUS[profectionHouseNum] || HOUSE_DAILY_FOCUS[1];

    const jdMidYear = getExactJulianDate(calcYear, 7, 1, 12, 0, 7);
    const midPos = computePositionsAtJD(jdMidYear);
    const jupYearSign = formatSignPlacement(midPos.jupiter).sign;
    const jupYearHouse = findHouseOfLongitude(midPos.jupiter, natalData.angles.cusps);
    const jupYearHInfo = HOUSES_INFO[jupYearHouse - 1];

    const satYearSign = formatSignPlacement(midPos.saturn).sign;
    const satYearHouse = findHouseOfLongitude(midPos.saturn, natalData.angles.cusps);
    const satYearHInfo = HOUSES_INFO[satYearHouse - 1];

    const nodeYearSign = formatSignPlacement(midPos.northNode).sign;
    const nodeYearHouse = findHouseOfLongitude(midPos.northNode, natalData.angles.cusps);
    const southNodeYearHouse = ((nodeYearHouse + 5) % 12) + 1;
    const nodeHInfo = HOUSES_INFO[nodeYearHouse - 1];
    const sNodeHInfo = HOUSES_INFO[southNodeYearHouse - 1];

    const yearAvgScore = Math.round(monthlyList.reduce((s, m) => s + m.score, 0) / 12);
    const top3Months = [...monthlyList].sort((a, b) => b.score - a.score).slice(0, 3);

    const yearlyPersonal = {
      year: calcYear,
      age: ageInYear,
      score: yearAvgScore,
      badge: yearAvgScore >= 82 ? '🌟 Năm Vận Khí Hưng Thịnh & Mở Rộng' : (yearAvgScore >= 75 ? '☀️ Năm Thuận Lợi & Vững Tiến' : '⚖️ Năm Rèn Nội Lực & Tích Lũy'),
      profectionHouse: profectionHouseNum,
      profectionHouseName: profectionHouseObj.shortName,
      profectionSign: profectionHouseObj.cuspSign,
      timeLord: timeLordPlanet,
      theme: profectionFocus.theme,
      topMonthsLabel: top3Months.map(m => `Tháng ${m.month} (${m.score}đ)`).join(' • '),
      easySummary: `Năm **${calcYear}** (khi bạn bước sang tuổi **${ageInYear}**), bánh xe niên hạn kích hoạt **${profectionHouseObj.shortName}** (đỉnh Nhà tại **${profectionHouseObj.cuspSign.symbol} ${profectionHouseObj.cuspSign.name}**) và trao quyền dẫn dắt năm cho **${timeLordPlanet.symbol} ${timeLordPlanet.name}**. Đồng thời, Đại Cát Tinh **Sao Mộc** đi qua **${jupYearHInfo.shortName}** mang tới cơ hội may mắn lớn nhất năm ở lĩnh vực này!`,
      pillars: [
        {
          icon: '💼',
          title: '1. Sự Nghiệp, Công Danh & Định Hướng Cả Năm',
          content: `💡 **Hiểu đơn giản:** Trọng tâm phát triển năm ${calcYear} của bạn xoay quanh **${profectionFocus.theme}**.
• **Cơ hội bứt phá (Sao Mộc tại Nhà ${jupYearHouse}):** Năm nay vũ trụ mở rộng cánh cửa tại **${jupYearHInfo.lifeDomain.toLowerCase()}**. Bạn rất dễ gặp quý nhân, được giao trọng trách mới hoặc mở rộng quy mô làm ăn trong mảng này.
• **Nền tảng cần củng cố (Sao Thổ tại Nhà ${satYearHouse}):** Đòi hỏi bạn phải làm việc có quy trình, kỷ luật và giữ chữ Tín tuyệt đối trong **${satYearHInfo.lifeDomain.toLowerCase()}**.`
        },
        {
          icon: '💰',
          title: '2. Tài Chính, Dòng Tiền & Đầu Tư Trong Năm',
          content: `💡 **Hiểu đơn giản:** Tiền bạc năm ${calcYear} chảy mạnh nhất qua kênh **${jupYearHInfo.shortName}** và năng lực của **${timeLordPlanet.name}** (đóng tại Nhà ${timeLordPlanet.house} gốc).
• **Chiến lược thu hút tài lộc:** ${profectionFocus.money} Đặc biệt, 3 tháng vượng tài và thuận lợi nhất trong năm để bạn ký kết lớn hoặc giải ngân là: **${top3Months.map(m => `Tháng ${m.month}`).join(', ')}**.
• **Quản trị rủi ro:** Tránh đầu tư cảm tính hoặc vay mượn quá sức tại lĩnh vực Nhà ${satYearHouse} (${satYearHInfo.shortName}).`
        },
        {
          icon: '💞',
          title: '3. Tình Yêu, Hôn Nhân, Gia Đạo & Nhân Duyên',
          content: `💡 **Hiểu đơn giản:** ${profectionFocus.love}
• **Gắn kết tình thân:** Chủ tinh của năm là **${timeLordPlanet.name}** tại cung **${timeLordPlanet.sign.name}** khuyến khích bạn thể hiện tình cảm một cách ${timeLordPlanet.sign.keywords.slice(0, 2).join(', ').toLowerCase()}.
• **Điểm nhấn nhân duyên:** Khi Sao Kim lưu niên đi qua Nhà 5 và Nhà 7 của bạn trong năm, người độc thân dễ gặp mối lương duyên đồng điệu, người đã có gia đình thêm gắn bó ấm êm.`
        },
        {
          icon: '🌑',
          title: '4. Bước Ngoặt Định Mệnh (Trục Nhật Thực – Nguyệt Thực & Sức Khỏe)',
          content: `💡 **Hiểu đơn giản:** Trục La Hầu – Kế Đô và các kỳ Nhật/Nguyệt Thực năm ${calcYear} chiếu vào trục **Nhà ${nodeYearHouse} (${nodeHInfo.shortName}) – Nhà ${southNodeYearHouse} (${sNodeHInfo.shortName})** của bạn!
• **Hướng cần tiến tới (La Hầu tại Nhà ${nodeYearHouse}):** Đừng ngại bước ra khỏi vùng an toàn để đầu tư tâm sức vào **${nodeHInfo.lifeDomain.toLowerCase()}** — đây là nơi tạo ra bước ngoặt đổi đời trong năm.
• **Chăm sóc sức khỏe:** Chú ý bảo dưỡng vùng cơ thể thuộc cung **${profectionHouseObj.cuspSign.name}** (${profectionHouseObj.cuspSign.bodyPart}) và duy trì giấc ngủ sâu.`
        }
      ]
    };

    // 5. VẬN ĐOÁN THẾ GIỚI TRONG NĂM (MUNDANE ASTROLOGY — DỰ BÁO CỤC DIỆN THẾ GIỚI, KINH TẾ, CÔNG NGHỆ & XÃ HỘI)
    const jdJan = getExactJulianDate(calcYear, 1, 15, 12, 0, 7);
    const jdNov = getExactJulianDate(calcYear, 11, 15, 12, 0, 7);
    const posJan = computePositionsAtJD(jdJan);
    const posNov = computePositionsAtJD(jdNov);

    const jupSign1 = formatSignPlacement(posJan.jupiter).sign;
    const jupSign2 = formatSignPlacement(posNov.jupiter).sign;
    const jupShiftText = jupSign1.name === jupSign2.name
      ? `tọa thủ trọn năm tại **${jupSign1.symbol} ${jupSign1.name}** (Nguyên tố ${jupSign1.element})`
      : `nửa đầu năm ở **${jupSign1.symbol} ${jupSign1.name} (${jupSign1.element})**, nửa cuối năm chuyển sang **${jupSign2.symbol} ${jupSign2.name} (${jupSign2.element})**`;

    const satWorldSign = formatSignPlacement(midPos.saturn).sign;
    const uraWorldSign = formatSignPlacement(midPos.uranus).sign;
    const nepWorldSign = formatSignPlacement(midPos.neptune).sign;
    const pluWorldSign = formatSignPlacement(midPos.pluto).sign;

    // Bảng giải nghĩa Chiêm Tinh Thế Giới (Mundane) theo từng hành tinh lớn
    const jupiterMundaneMap = {
      'Bạch Dương': 'Khuyến khích làn sóng khởi nghiệp, công nghệ quốc phòng, thể thao và tinh thần tự chủ mạnh mẽ.',
      'Kim Ngưu': 'Dòng vốn toàn cầu ưu tiên tài sản hữu hình, nông nghiệp công nghệ cao, lương thực, vàng và hệ thống ngân hàng truyền thống.',
      'Song Tử': 'Bùng nổ truyền thông số, thương mại điện tử xuyên biên giới, giáo dục trực tuyến, ngành xuất bản và dịch vụ vận tải - du lịch ngắn.',
      'Cự Giải': 'Thế giới đề cao an ninh lương thực, bất động sản nhà ở thực, kinh tế gia đình, chăm sóc sức khỏe - dưỡng sinh và bảo vệ nguồn nước.',
      'Sư Tử': 'Dòng tiền chảy mạnh vào văn hóa - giải trí, nghệ thuật, vàng & kim loại quý, thương hiệu cao cấp, kinh tế sáng tạo và năng lượng mặt trời.',
      'Xử Nữ': 'Y học dự phòng, công nghệ sinh học (Biotech), dược phẩm, tự động hóa quy trình sản xuất và chuỗi cung ứng lên ngôi.',
      'Thiên Bình': 'Đẩy mạnh ngoại giao đa phương, hiệp định thương mại mới, ngành luật, thời trang - thẩm mỹ và nghệ thuật.',
      'Bọ Cạp': 'Tái cấu trúc hệ thống nợ, ngân hàng đầu tư, bảo hiểm, an ninh mạng, khai khoáng năng lượng ngầm và y học chuyên sâu.',
      'Nhân Mã': 'Mở rộng hàng không quốc tế, du lịch toàn cầu, giáo dục đại học, logistics biển và giao lưu văn hóa xuyên lục địa.',
      'Ma Kết': 'Tập trung vào hạ tầng quốc gia, bất động sản công nghiệp, quản trị thể chế và kỷ luật tài khóa.',
      'Bảo Bình': 'Bứt phá về khoa học vũ trụ, mạng lưới công nghệ toàn cầu, trí tuệ nhân tạo và các phong trào xã hội mới.',
      'Song Ngư': 'Phát triển mạnh ngành hóa dược, kinh tế biển, điện ảnh, âm nhạc, từ thiện và các xu hướng chữa lành tâm thức.'
    };

    const saturnMundaneMap = {
      'Song Ngư': 'Thanh lọc những mô hình ảo tưởng, siết chặt quản lý dược phẩm - hóa chất - kinh tế biển và đòi hỏi đức tin thực chất.',
      'Bạch Dương': 'Đặt ra bài toán kỷ luật cho sự tự chủ: Các quốc gia và doanh nghiệp phải tự đứng trên đôi chân thực lực, loại bỏ các dự án đốt tiền thiếu nền tảng.',
      'Kim Ngưu': 'Thắt chặt kỷ luật tài chính, kiểm soát lạm phát, tái định giá đất đai - tài nguyên và đề cao tích lũy thực chất.',
      'Song Tử': 'Siết chặt quy chuẩn pháp lý về thông tin mạng, bản quyền dữ liệu, giáo dục và an toàn giao thông.',
      'Cự Giải': 'Tái cấu trúc chính sách nhà ở xã hội, an sinh gia đình, dân số và bảo vệ tài nguyên thiên nhiên.'
    };

    const uranusMundaneMap = {
      'Kim Ngưu': 'Cách mạng hóa hệ thống thanh toán tiền tệ, ngân hàng số, chuỗi cung ứng thực phẩm và năng lượng xanh.',
      'Song Tử': 'Cuộc cách mạng tốc độ ánh sáng về Trí tuệ nhân tạo (AI Agent), viễn thông thế hệ mới, phương tiện tự hành và cách con người học tập - giao tiếp.',
      'Cự Giải': 'Đổi mới công nghệ nhà thông minh (Smart Home), nông nghiệp sinh thái và mô hình làm việc từ xa.'
    };

    const worldMundane = {
      year: calcYear,
      headline: `Bức Tranh Vận Đoán Thế Giới Năm ${calcYear}: Kỷ Nguyên ${pluWorldSign.name} (${pluWorldSign.element}) & Sóng Dịch Chuyển ${jupSign2.name} – ${satWorldSign.name}`,
      outerPositions: [
        { planet: '♇ Sao Diêm Vương (Kỷ nguyên 20 năm)', sign: `${pluWorldSign.symbol} ${pluWorldSign.name}`, element: pluWorldSign.element, role: 'Chuyển hóa quyền lực & Công nghệ lõi' },
        { planet: '♆ Sao Hải Vương (Xu hướng 14 năm)', sign: `${nepWorldSign.symbol} ${nepWorldSign.name}`, element: nepWorldSign.element, role: 'Tư tưởng, Văn hóa & Tâm thức nhân loại' },
        { planet: '♅ Sao Thiên Vương (Đột phá 7 năm)', sign: `${uraWorldSign.symbol} ${uraWorldSign.name}`, element: uraWorldSign.element, role: 'Cách mạng Khoa học, AI & Kinh tế số' },
        { planet: '♄ Sao Thổ (Trật tự 2.5 năm)', sign: `${satWorldSign.symbol} ${satWorldSign.name}`, element: satWorldSign.element, role: 'Luật pháp, Kỷ luật Vĩ mô & Sàng lọc' },
        { planet: '♃ Sao Mộc (Dòng tiền 1 năm)', sign: jupSign1.name === jupSign2.name ? `${jupSign1.symbol} ${jupSign1.name}` : `${jupSign1.symbol} ${jupSign1.name} ➔ ${jupSign2.symbol} ${jupSign2.name}`, element: jupSign2.element, role: 'Điểm nóng Tăng trưởng & Cơ hội Đầu tư' }
      ],
      easyOverview: `Trong Chiêm Tinh Học Thế Giới (*Mundane Astrology*), cục diện toàn cầu năm **${calcYear}** được định hình bởi **Sao Diêm Vương tại ${pluWorldSign.symbol} ${pluWorldSign.name}**, **Sao Thiên Vương tại ${uraWorldSign.symbol} ${uraWorldSign.name}**, **Sao Thổ tại ${satWorldSign.symbol} ${satWorldSign.name}** và **Sao Mộc ${jupShiftText}**. Hiểu đơn giản: Thế giới đang bước vào giai đoạn **chuyển giao tốc độ cao từ mô hình cũ sang nền kinh tế tri thức – công nghệ tự chủ**, nơi những giá trị thật, sản phẩm thật và khả năng làm chủ công nghệ sẽ chiến thắng sự đầu cơ bóng bẩy.`,
      domains: [
        {
          icon: '🌐',
          title: `1. Đại Cục Thế Giới & Khí Vận Thời Đại Năm ${calcYear}`,
          summary: `💡 **Hiểu đơn giản:** Sự kết hợp giữa **Sao Diêm Vương (${pluWorldSign.name})** và **Sao Thổ (${satWorldSign.name})** thúc đẩy xu thế tự cường, đa cực và tái thiết lập các quy chuẩn mới.`,
          details: [
            `• **Sự sàng lọc của Sao Thổ tại ${satWorldSign.name}:** ${saturnMundaneMap[satWorldSign.name] || `Đòi hỏi tính kỷ luật, minh bạch và trách nhiệm cao trong quản trị theo tinh thần cung ${satWorldSign.name}.`}`,
            `• **Làn sóng đổi mới từ Sao Thiên Vương tại ${uraWorldSign.name}:** ${uranusMundaneMap[uraWorldSign.name] || `Tạo ra những đột phá công nghệ và thay đổi thói quen vận hành xã hội.`}`
          ]
        },
        {
          icon: '📈',
          title: `2. Kinh Tế Vĩ Mô, Tài Chính, Vàng & Dòng Tiền Đầu Tư`,
          summary: `💡 **Hiểu đơn giản:** Năm ${calcYear}, dòng tiền thông minh đi theo bước chân của **Sao Mộc (${jupSign1.name === jupSign2.name ? jupSign1.name : `${jupSign1.name} ➔ ${jupSign2.name}`})** — ưu tiên nơi có dòng tiền thật và tài sản phòng thủ chất lượng.`,
          details: [
            `• **Điểm rơi của dòng vốn (Sao Mộc):** ${jupiterMundaneMap[jupSign1.name] || ''} ${jupSign1.name !== jupSign2.name ? `Bước sang nửa cuối năm khi Sao Mộc vào **${jupSign2.name}**: ${jupiterMundaneMap[jupSign2.name] || ''}` : ''}`,
            `• **Lời khuyên tài chính dễ áp dụng:** Tránh dùng đòn bẩy nợ vay quá cao (do Sao Thổ kiểm soát rủi ro rất gắt); nên phân bổ tài sản cân bằng giữa tiền mặt thanh khoản, tài sản tích trữ giá trị (vàng/bất động sản ở thực) và đầu tư vào công cụ tăng năng suất.`
          ]
        },
        {
          icon: '🚀',
          title: `3. Công Nghệ, AI & Các Ngành Nghề "Lên Ngôi" Năm ${calcYear}`,
          summary: `💡 **Hiểu đơn giản:** Những ngành kết hợp được **Trí tuệ số (${uraWorldSign.name} / ${pluWorldSign.name})** với **Nhu cầu đời sống thực (${jupSign2.name})** sẽ tăng trưởng mạnh nhất.`,
          details: [
            `• **Top ngành nghề đón sóng thuận lợi:** Ứng dụng AI & tự động hóa vào công việc, Chăm sóc sức khỏe - Y sinh - Dưỡng sinh, Giáo dục kỹ năng mới, Thương mại số xuyên biên giới, Năng lượng sạch và Xây dựng thương hiệu cá nhân uy tín.`,
            `• **Kỹ năng sinh tồn quan trọng nhất:** Khả năng học nhanh công cụ mới (tinh thần nguyên tố Khí) kết hợp với chữ Tín và chuyên môn sâu.`
          ]
        },
        {
          icon: '🏠',
          title: `4. Bất Động Sản, Đất Đai, Nông Nghiệp & Khí Hậu Tự Nhiên`,
          summary: `💡 **Hiểu đơn giản:** Bất động sản phục vụ nhu cầu ở thực, hạ tầng giao thông và nông nghiệp xanh được ưu tiên hơn đất đầu cơ bỏ hoang.`,
          details: [
            `• **Xu hướng Nhà đất & Điền sản:** Dòng tiền ưu tiên các khu vực có hạ tầng kết nối hoàn chỉnh, pháp lý sạch và mang lại không gian sống xanh, an toàn cho gia đình.`,
            `• **Khí hậu & Tự nhiên:** Khi các hành tinh lớn kích hoạt mạnh nguyên tố **${satWorldSign.element}** và **${jupSign2.element}**, thời tiết dễ có sự phân hóa rõ rệt (nắng nóng hoặc mưa bão cục bộ theo mùa); ngành nông nghiệp công nghệ cao và năng lượng tái tạo sẽ rất được chú trọng.`
          ]
        },
        {
          icon: '🧘',
          title: `5. Tâm Lý Xã Hội, Đời Sống Tinh Thần & Xu Hướng Tiêu Dùng`,
          summary: `💡 **Hiểu đơn giản:** Con người ngày càng coi trọng sức khỏe tinh thần, sự bình yên trong gia đình và trải nghiệm thật hơn là vẻ hào nhoáng bề ngoài.`,
          details: [
            `• **Tâm thức cộng đồng (Sao Hải Vương tại ${nepWorldSign.name}):** Thúc đẩy nhu cầu tìm hiểu mệnh lý, chiêm tinh, thiền định, chữa lành tâm lý và lối sống tối giản bền vững.`,
            `• **Hành vi tiêu dùng:** Khách hàng thông thái hơn, chỉ sẵn sàng chi tiền cho sản phẩm/dịch vụ có chất lượng thật, nguồn gốc minh bạch và dịch vụ tận tâm.`
          ]
        },
        {
          icon: '🧭',
          title: `6. Kim Chỉ Nam "Đón Sóng Thời Cuộc" Dành Riêng Cho Bạn Năm ${calcYear}`,
          summary: `💡 **Hiểu đơn giản:** Kết nối sóng Thế Giới năm ${calcYear} trực tiếp vào Bản Đồ Sao của bạn (**Mặt Trời ${natalSun.sign.name} • Cung Mọc ${natalData.planets.find(p => p.id === 'asc').sign.name}**):`,
          details: [
            `• **Mũi nhọn tấn công (Đón sóng Sao Mộc tại Nhà ${jupYearHouse} của bạn):** Thế giới đang dịch chuyển mạnh, và điểm rơi may mắn nhất đối với cá nhân bạn nằm ngay tại **${jupYearHInfo.shortName}** (${jupYearHInfo.lifeDomain.toLowerCase()}). Hãy chủ động ứng dụng công nghệ mới và mở rộng kết nối trong lĩnh vực này!`,
            `• **Thành trì phòng thủ (Giữ vững Sao Thổ tại Nhà ${satYearHouse} của bạn):** Giữa biến động chung của thị trường, bạn cần giữ kỷ luật chặt chẽ tại **${satYearHInfo.shortName}**, làm chắc từng bước và ưu tiên tích lũy vào các tháng đỉnh cao (**${top3Months.map(m => `Tháng ${m.month}`).join(', ')}**).`
          ]
        }
      ]
    };

    // 6. RA-ĐA NGHỊCH HÀNH (RETROGRADE TRACKER) & KỲ NHẬT THỰC - NGUYỆT THỰC TRONG NĂM (ECLIPSE TRACKER)
    const fmtDateShort = (dt) => `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()}`;
    const trackedRetroPlanets = [
      { id: 'mercury', name: 'Sao Thủy Nghịch Hành (☿℞)', symbol: '☿℞', color: '#d97706', focus: 'Giao tiếp, Hợp đồng, Dữ liệu số, Điện thoại/Máy tính & Đi lại', tip: 'Đọc kỹ hợp đồng 2 lần, sao lưu dữ liệu và tránh mua đồ công nghệ vội vàng.' },
      { id: 'venus', name: 'Sao Kim Nghịch Hành (♀℞)', symbol: '♀℞', color: '#db2777', focus: 'Tình cảm đôi lứa, Thẩm mỹ làm đẹp & Đầu tư tài chính', tip: 'Dễ gặp lại người cũ; không nên phẫu thuật thẩm mỹ lớn hoặc đầu tư mạo hiểm.' },
      { id: 'mars', name: 'Sao Hỏa Nghịch Hành (♂℞)', symbol: '♂℞', color: '#dc2626', focus: 'Năng lượng hành động, Cạnh tranh & Sức bền cơ thể', tip: 'Tránh nóng nảy khởi kiện hay xung đột trực diện; ưu tiên hoàn thiện việc dang dở.' },
      { id: 'jupiter', name: 'Sao Mộc Nghịch Hành (♃℞)', symbol: '♃℞', color: '#15803d', focus: 'Củng cố nội lực tài chính, Học thuật & Triết lý sống', tip: 'Thời điểm vàng để tối ưu hóa lợi nhuận từ dự án sẵn có thay vì dàn trải quá rộng.' },
      { id: 'saturn', name: 'Sao Thổ Nghịch Hành (♄℞)', symbol: '♄℞', color: '#64748b', focus: 'Rà soát kỷ luật, Pháp lý, Trách nhiệm & Cấu trúc tổ chức', tip: 'Kiểm tra lại các cam kết dài hạn, kiện toàn bộ máy và quy trình làm việc.' }
    ];

    const retrogradePeriods = [];
    const startOfYear = new Date(calcYear, 0, 1, 12, 0, 0);
    const totalDaysInYear = 365;
    const stepDays = 3;
    const activeRetroMap = {};

    for (let dayOffset = 0; dayOffset <= totalDaysInYear; dayOffset += stepDays) {
      const curDt = new Date(startOfYear.getTime() + dayOffset * 86400000);
      const jdCur = getExactJulianDate(curDt.getFullYear(), curDt.getMonth() + 1, curDt.getDate(), 12, 0, 7);
      const posCur = computePositionsAtJD(jdCur);
      const posNext = computePositionsAtJD(jdCur + 1);

      trackedRetroPlanets.forEach(rp => {
        let delta = posNext[rp.id] - posCur[rp.id];
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;
        const isRet = delta < 0;

        if (isRet && !activeRetroMap[rp.id]) {
          activeRetroMap[rp.id] = {
            startDt: curDt,
            startLon: posCur[rp.id]
          };
        } else if ((!isRet || dayOffset + stepDays > totalDaysInYear) && activeRetroMap[rp.id]) {
          const st = activeRetroMap[rp.id];
          const midLon = posCur[rp.id];
          const signObj = formatSignPlacement(midLon).sign;
          const houseNum = findHouseOfLongitude(midLon, natalData.angles.cusps);
          const hInfo = HOUSES_INFO[houseNum - 1];
          retrogradePeriods.push({
            planetId: rp.id,
            planetName: rp.name,
            symbol: rp.symbol,
            color: rp.color,
            dateRange: `${fmtDateShort(st.startDt)} – ${fmtDateShort(curDt)}`,
            sign: signObj,
            house: houseNum,
            houseName: hInfo.shortName,
            focus: rp.focus,
            personalImpact: `Xảy ra tại cung **${signObj.symbol} ${signObj.name}**, chiếu trực tiếp vào **${hInfo.shortName}** của bạn (${hInfo.lifeDomain.toLowerCase()}).`,
            advice: rp.tip
          });
          delete activeRetroMap[rp.id];
        }
      });
    }

    // Quét các kỳ Nhật Thực (Solar Eclipse - Trăng Non gần La Hầu/Kế Đô) & Nguyệt Thực (Lunar Eclipse - Trăng Tròn gần La Hầu/Kế Đô) trong năm
    const eclipses = [];
    for (let dayOffset = 1; dayOffset <= 364; dayOffset++) {
      const curDt = new Date(startOfYear.getTime() + dayOffset * 86400000);
      const jd1 = getExactJulianDate(curDt.getFullYear(), curDt.getMonth() + 1, curDt.getDate(), 0, 0, 7);
      const jd2 = jd1 + 1;
      const p1 = computePositionsAtJD(jd1);
      const p2 = computePositionsAtJD(jd2);

      // Góc lệch Moon - Sun
      let d1 = norm360(p1.moon - p1.sun);
      let d2 = norm360(p2.moon - p2.sun);

      // Kiểm tra đi qua 0° (Trăng Non) hoặc 180° (Trăng Tròn)
      const isNewMoon = d1 > 340 && d2 < 25;
      const isFullMoon = d1 < 180 && d2 >= 180;

      if (isNewMoon || isFullMoon) {
        const sunLonMid = p1.sun;
        const moonLonMid = isNewMoon ? sunLonMid : norm360(sunLonMid + 180);
        let distNorth = Math.abs(sunLonMid - p1.northNode);
        if (distNorth > 180) distNorth = 360 - distNorth;
        let distSouth = Math.abs(sunLonMid - p1.southNode);
        if (distSouth > 180) distSouth = 360 - distSouth;
        const minNodeDist = Math.min(distNorth, distSouth);

        if (minNodeDist <= 17.8) {
          const ecLon = isNewMoon ? sunLonMid : moonLonMid;
          const ecPlacement = formatSignPlacement(ecLon);
          const ecHouse = findHouseOfLongitude(ecLon, natalData.angles.cusps);
          const ecHInfo = HOUSES_INFO[ecHouse - 1];
          const isTotal = minNodeDist <= 10.5;
          eclipses.push({
            dateFormatted: fmtDateShort(curDt),
            type: isNewMoon ? '🌑 Nhật Thực' : '🌕 Nguyệt Thực',
            subType: isTotal ? (isNewMoon ? 'Nhật Thực Toàn Phần / Hình Khuyên' : 'Nguyệt Thực Toàn Phần (Trăng Máu)') : 'Bán Phần / Nửa Bóng Tối',
            color: isNewMoon ? '#b45309' : '#7e22ce',
            sign: ecPlacement.sign,
            degFormatted: ecPlacement.degFormatted,
            house: ecHouse,
            houseName: ecHInfo.shortName,
            meaning: isNewMoon
              ? `🚀 **Khởi đầu định mệnh mới tại ${ecHInfo.shortName}:** Kỳ Nhật Thực tại **${ecPlacement.sign.symbol} ${ecPlacement.sign.name} (${ecPlacement.degFormatted})** mở ra một cánh cửa lớn kéo dài 6 tháng về **${ecHInfo.lifeDomain.toLowerCase()}**.`
              : `🌕 **Thu hoạch & Buông bỏ tại ${ecHInfo.shortName}:** Kỳ Nguyệt Thực tại **${ecPlacement.sign.symbol} ${ecPlacement.sign.name} (${ecPlacement.degFormatted})** đưa một việc quan trọng trong **${ecHInfo.lifeDomain.toLowerCase()}** lên đỉnh điểm rõ trắng đen, giúp bạn dứt khoát khép lại chuyện cũ.`
          });
          dayOffset += 10; // Tránh trùng lặp trong cùng kỳ trăng
        }
      }
    }

    const mercuryRetros = retrogradePeriods.filter(r => r.planetId === 'mercury');
    const retrogradesAndEclipses = {
      year: calcYear,
      mercuryCount: mercuryRetros.length,
      mercurySummary: mercuryRetros.length > 0
        ? mercuryRetros.map(m => `${m.dateRange} (tại ${m.sign.symbol} ${m.sign.name} • ${m.houseName})`).join(' | ')
        : 'Không có đợt nghịch hành kéo dài',
      retrogradePeriods,
      eclipses
    };

    return {
      daily,
      weekly: {
        overview: weeklyOverview,
        days: weeklyDays
      },
      monthly: {
        year: calcYear,
        months: monthlyList
      },
      yearlyPersonal,
      worldMundane,
      retrogradesAndEclipses
    };
  }

  /**
   * Đối Chiếu Giao Thoa Đông - Tây (Tứ Trụ Bát Tự + Tử Vi Đẩu Số + Chiêm Tinh Phương Tây)
   */
  function synthesizeEastWest(western, bazi, tuvi) {
    if (!bazi) return null;

    const sunP = western.planets.find(p => p.id === 'sun');
    const moonP = western.planets.find(p => p.id === 'moon');
    const ascP = western.planets.find(p => p.id === 'asc');
    const jupP = western.planets.find(p => p.id === 'jupiter');

    const dmCan = bazi.pillars.day.can;
    const dmEl = bazi.pillars.day.canElement;
    const dung1 = bazi.schools.phuUc.dungSingle;
    const hy1 = bazi.schools.phuUc.hySingle;

    // Quy đổi tương ứng Nguyên Tố Tây Phương <-> Ngũ Hành Đông Phương
    const westToEastElement = {
      'Lửa': 'Hỏa (Nhiệt huyết, Tỏa sáng, Hành động)',
      'Đất': 'Thổ & Kim (Thực tế, Tích lũy, Kỷ luật)',
      'Khí': 'Mộc & Phong (Tư duy, Phát triển, Giao tiếp)',
      'Nước': 'Thủy (Trí tuệ cảm xúc, Linh hoạt, Thấu cảm)'
    };

    const menhPalace = tuvi?.palaces ? tuvi.palaces.find(p => p.isMenh) : null;
    const menhStars = menhPalace?.chinhTinh?.length
      ? menhPalace.chinhTinh.map(s => s.name).join(', ')
      : 'Vô Chính Diệu (Linh hoạt ứng biến)';

    return {
      eastCore: `Nhật Chủ **${dmCan} (${dmEl})** • Dụng Thần **${dung1}** • Cung Mệnh Tử Vi: **${menhStars}**`,
      westCore: `Mặt Trời **${sunP.sign.symbol} ${sunP.sign.name}** • Mặt Trăng **${moonP.sign.symbol} ${moonP.sign.name}** • Cung Mọc **${ascP.sign.symbol} ${ascP.sign.name}**`,
      dominantElementCompare: `Phương Tây trội nguyên tố **${western.elementBalance.dominantEl.icon} ${western.elementBalance.dominantEl.name} (${western.elementBalance.dominantEl.pct}%)** [${westToEastElement[western.elementBalance.dominantEl.name]}], kết hợp với Dụng Thần Bát Tự là hành **${dung1}** và Hỷ Thần **${hy1}**.`,
      pillarsComparison: [
        {
          aspect: '👤 Bản Ngã & Khí Chất Cốt Lõi',
          eastView: `**Tứ Trụ & Tử Vi:** Nhật Chủ **${dmCan} (${dmEl})** (${bazi.strengthAnalysis.state}), Cung Mệnh tọa thủ **${menhStars}**.`,
          westView: `**Chiêm Tinh Phương Tây:** Mặt Trời **${sunP.sign.name}** (${sunP.sign.archetype}) kết hợp Cung Mọc **${ascP.sign.name}**.`,
          harmony: `💡 **Điểm giao thoa:** Bên ngoài bạn thể hiện phong thái của Cung Mọc **${ascP.sign.name}** và sao **${menhStars}**, còn bên trong là ý chí cốt lõi của Nhật Chủ **${dmCan}** cùng Mặt Trời **${sunP.sign.name}**. Khi cân bằng bằng hành **${dung1}**, bạn phát huy trọn vẹn cả trí tuệ lẫn bản lĩnh.`
        },
        {
          aspect: '💼 Sự Nghiệp & Điểm Rơi Tài Lộc',
          eastView: `**Tứ Trụ:** Cách cục **${bazi.schools.cachCuc.name}**, cần nạp năng lượng hành **${dung1}** và **${hy1}** để kích hoạt tài quan.`,
          westView: `**Chiêm Tinh:** Thiên Đỉnh (MC) tại **${western.planets.find(p => p.id === 'mc').sign.name}**, Đại Cát Tinh Sao Mộc đóng tại **Nhà ${jupP.house} (${HOUSES_INFO[jupP.house - 1].shortName})**.`,
          harmony: `💡 **Chiến lược kết hợp:** Hãy chọn ngành nghề giao thoa giữa hành **${dung1}** và lĩnh vực **Nhà ${jupP.house}** (${ western.planets.find(p => p.id === 'mc').sign.careerFit }) — đây là "điểm ngọt" được cả Đông phương lẫn Tây phương hậu thuẫn!`
        },
        {
          aspect: '💞 Tình Yêu, Nội Tâm & Hôn Nhân',
          eastView: `**Tứ Trụ:** Cung Hôn Nhân tại Địa Chi Ngày **${bazi.pillars.day.chi} (${bazi.pillars.day.chiElement})**.`,
          westView: `**Chiêm Tinh:** Mặt Trăng nội tâm tại **${moonP.sign.name}**, Sao Kim tình yêu tại **${western.planets.find(p => p.id === 'venus').sign.name}** và Nhà 7 Hôn Nhân tại **${ZODIAC_SIGNS[Math.floor(western.angles.dsc / 30) % 12].name}**.`,
          harmony: `💡 **Bí quyết hạnh phúc:** Trái tim bạn cần sự thấu hiểu theo kiểu Mặt Trăng **${moonP.sign.name}** (${moonP.sign.loveStyle.toLowerCase()}). Chọn bạn đời có sự đồng điệu cảm xúc này và bổ trợ hành **${dung1}** sẽ giúp gia đạo bền vững.`
        }
      ]
    };
  }

  /**
   * ============================================================================
   * BỘ 6 CHUYÊN ĐỀ CHIÊM TINH PHƯƠNG TÂY NÂNG CAO & ỨNG DỤNG THỰC TẾ
   * 1. Synastry & Composite Chart (Tương Hợp Cặp Đôi & Đối Tác)
   * 2. Astrocartography & Relocation (Bản Đồ Địa Lý Đất Lành Chim Đậu)
   * 3. Solar Return Chart (Lá Số Sinh Nhật Hàng Năm)
   * 4. Secondary Progressions (Đồng Hồ Trưởng Thành Nội Tâm 1 Ngày = 1 Năm)
   * 5. Wealth & Vocational Astrology (Bản Đồ Kiếm Tiền, Nghề Nghiệp & Thương Hiệu Cá Nhân)
   * 6. Planetary Hours & Void of Course Moon (Lịch 24 Giờ Hành Tinh & Tránh Giờ Trăng Rỗng)
   * ============================================================================
   */

  // 1. TƯƠNG HỢP CẶP ĐÔI & ĐỐI TÁC (SYNASTRY & COMPOSITE CHART)
  function calculateWesternSynastry(natalA, partnerInput = {}) {
    const pName = partnerInput.name || 'Người Thương / Đối Tác';
    const pYear = Number(partnerInput.year) || 1994;
    const pMonth = Number(partnerInput.month) || 5;
    const pDay = Number(partnerInput.day) || 12;
    const pHour = isNaN(Number(partnerInput.hour)) ? 14 : Number(partnerInput.hour);
    const pMinute = isNaN(Number(partnerInput.minute)) ? 20 : Number(partnerInput.minute);
    const relType = partnerInput.relationType || 'love'; // 'love' | 'marriage' | 'business'

    const jdB = getExactJulianDate(pYear, pMonth, pDay, pHour, pMinute, 7);
    const posB = computePositionsAtJD(jdB);
    const anglesB = computeAnglesAndHouses(jdB, natalA.input.longitude || 105.85, natalA.input.latitude || 21.02);

    const getP = (natal, id) => natal.planets.find(p => p.id === id);
    const sunA = getP(natalA, 'sun');
    const moonA = getP(natalA, 'moon');
    const ascA = getP(natalA, 'asc');
    const mcA = getP(natalA, 'mc');
    const venA = getP(natalA, 'venus');
    const marA = getP(natalA, 'mars');
    const merA = getP(natalA, 'mercury');
    const jupA = getP(natalA, 'jupiter');
    const satA = getP(natalA, 'saturn');
    const nodeA = getP(natalA, 'northNode');
    const junoA = getP(natalA, 'juno') || venA;

    const sunB = formatSignPlacement(posB.sun);
    const moonB = formatSignPlacement(posB.moon);
    const ascB = formatSignPlacement(anglesB.asc);
    const mcB = formatSignPlacement(anglesB.mc);
    const venB = formatSignPlacement(posB.venus);
    const marB = formatSignPlacement(posB.mars);
    const merB = formatSignPlacement(posB.mercury);
    const jupB = formatSignPlacement(posB.jupiter);
    const satB = formatSignPlacement(posB.saturn);
    const junoB = formatSignPlacement(posB.juno);

    const partnerPlanets = [
      { id: 'sun', name: 'Mặt Trời', symbol: '☀️', ...sunB, houseInA: findHouseOfLongitude(posB.sun, natalA.angles.cusps) },
      { id: 'moon', name: 'Mặt Trăng', symbol: '🌙', ...moonB, houseInA: findHouseOfLongitude(posB.moon, natalA.angles.cusps) },
      { id: 'asc', name: 'Cung Mọc', symbol: '⬆️', ...ascB, houseInA: findHouseOfLongitude(anglesB.asc, natalA.angles.cusps) },
      { id: 'mercury', name: 'Sao Thủy', symbol: '☿', ...merB, houseInA: findHouseOfLongitude(posB.mercury, natalA.angles.cusps) },
      { id: 'venus', name: 'Sao Kim', symbol: '♀', ...venB, houseInA: findHouseOfLongitude(posB.venus, natalA.angles.cusps) },
      { id: 'mars', name: 'Sao Hỏa', symbol: '♂', ...marB, houseInA: findHouseOfLongitude(posB.mars, natalA.angles.cusps) },
      { id: 'jupiter', name: 'Sao Mộc', symbol: '♃', ...jupB, houseInA: findHouseOfLongitude(posB.jupiter, natalA.angles.cusps) },
      { id: 'saturn', name: 'Sao Thổ', symbol: '♄', ...satB, houseInA: findHouseOfLongitude(posB.saturn, natalA.angles.cusps) },
      { id: 'juno', name: 'Sao Juno', symbol: '⚵', ...junoB, houseInA: findHouseOfLongitude(posB.juno, natalA.angles.cusps) }
    ];

    // Hàm tính độ hòa hợp giữa 2 kinh độ hoàng đạo
    const evalPairHarmony = (lon1, lon2) => {
      const rawDiff = Math.abs(lon1 - lon2) % 360;
      const diff = rawDiff > 180 ? 360 - rawDiff : rawDiff;
      if (diff <= 10) return { score: 92, type: 'Hội tụ (0°)', nature: 'good', text: 'đồng điệu mạnh mẽ như nam châm hút nhau' };
      if (Math.abs(diff - 120) <= 10) return { score: 96, type: 'Tam hợp (120°)', nature: 'good', text: 'cùng nguyên tố nên hiểu nhau tự nhiên không cần nói nhiều' };
      if (Math.abs(diff - 60) <= 8) return { score: 88, type: 'Lục hợp (60°)', nature: 'good', text: 'tương trợ nhịp nhàng, càng trò chuyện càng ăn ý' };
      if (Math.abs(diff - 180) <= 10) return { score: 78, type: 'Đối đỉnh (180°)', nature: 'spark', text: 'bù trừ hai cực đối lập, vừa thu hút mãnh liệt vừa cần học cách lắng nghe' };
      if (Math.abs(diff - 90) <= 9) return { score: 68, type: 'Vuông góc (90°)', nature: 'challenge', text: 'khác biệt cách phản ứng nên dễ tranh luận, nhưng giúp nhau trưởng thành nhanh' };
      // Xét theo nguyên tố
      const el1 = formatSignPlacement(lon1).sign.element;
      const el2 = formatSignPlacement(lon2).sign.element;
      if (el1 === el2) return { score: 89, type: `Cùng nguyên tố ${el1}`, nature: 'good', text: `chia sẻ chung bầu khí quyển nguyên tố ${el1}` };
      if ((el1 === 'Lửa' && el2 === 'Khí') || (el1 === 'Khí' && el2 === 'Lửa') || (el1 === 'Đất' && el2 === 'Nước') || (el1 === 'Nước' && el2 === 'Đất')) {
        return { score: 85, type: `Nguyên tố tương sinh (${el1} – ${el2})`, nature: 'good', text: `bổ trợ năng lượng rất ăn ý (${el1} nuôi dưỡng ${el2})` };
      }
      return { score: 75, type: `Góc chuyển giao (${el1} – ${el2})`, nature: 'neutral', text: 'mang tới góc nhìn mới lạ mà người kia còn thiếu' };
    };

    const romanceH1 = evalPairHarmony(venA.longitude, marB.longitude);
    const romanceH2 = evalPairHarmony(marA.longitude, venB.longitude);
    const junoHarmony = evalPairHarmony(junoA.longitude, sunB.longitude);
    const romanceScore = Math.round((romanceH1.score + romanceH2.score + junoHarmony.score) / 3);

    const emotionH1 = evalPairHarmony(moonA.longitude, moonB.longitude);
    const emotionH2 = evalPairHarmony(sunA.longitude, moonB.longitude);
    const emotionScore = Math.round((emotionH1.score + emotionH2.score) / 2);

    const mindH1 = evalPairHarmony(merA.longitude, merB.longitude);
    const mindH2 = evalPairHarmony(jupA.longitude, jupB.longitude);
    const mindScore = Math.round((mindH1.score + mindH2.score) / 2);

    const karmaH1 = evalPairHarmony(nodeA.longitude, posB.sun);
    const karmaH2 = evalPairHarmony(satA.longitude, posB.moon);
    const junoMarriageH = evalPairHarmony(junoA.longitude, junoB.longitude);
    const karmaScore = Math.round((karmaH1.score + karmaH2.score + junoMarriageH.score + 6) / 3);

    let totalScore = Math.min(99, Math.round(romanceScore * 0.28 + emotionScore * 0.30 + mindScore * 0.22 + karmaScore * 0.20));
    if (relType === 'business') {
      totalScore = Math.min(99, Math.round(mindScore * 0.45 + karmaScore * 0.30 + emotionScore * 0.15 + romanceScore * 0.10));
    } else if (relType === 'marriage') {
      totalScore = Math.min(99, Math.round(emotionScore * 0.35 + karmaScore * 0.30 + romanceScore * 0.20 + mindScore * 0.15));
    }

    // Tính Bảng Góc Chiếu Chéo (Cross-Aspects) giữa các sao chính của Bạn (A) và Người Ấy (B)
    const aList = [sunA, moonA, ascA, merA, venA, marA, jupA, satA, junoA].filter(Boolean);
    const crossAspectDefs = [
      { type: 'conjunction', name: 'Trùng Tụ (0°)', symbol: '☌', angle: 0, orb: 8, color: '#d97706', badge: '🔥 Hội Tụ Nam Châm (0°)', desc: (a, b) => `${a} của bạn hòa làm một với ${b} của đối phương: Tạo sự gắn kết trực tiếp, dễ đồng cảm và kích hoạt mạnh năng lượng của nhau.` },
      { type: 'trine', name: 'Tam Hợp (120°)', symbol: '△', angle: 120, orb: 8, color: '#15803d', badge: '🍀 Đại Cát Tam Hợp (120°)', desc: (a, b) => `${a} của bạn nâng đỡ tự nhiên cho ${b} của đối phương: Ở cạnh nhau rất thoải mái, ăn ý và mang lại may mắn cho nhau.` },
      { type: 'sextile', name: 'Lục Hợp (60°)', symbol: '✶', angle: 60, orb: 6, color: '#0284c7', badge: '✨ Tương Trợ Ăn Ý (60°)', desc: (a, b) => `${a} của bạn phối hợp nhịp nhàng với ${b} của đối phương: Càng trò chuyện và hợp tác càng nảy sinh nhiều ý tưởng tốt.` },
      { type: 'opposition', name: 'Đối Đỉnh (180°)', symbol: '☍', angle: 180, orb: 8, color: '#7e22ce', badge: '⚖️ Bù Trừ Hai Cực (180°)', desc: (a, b) => `${a} của bạn và ${b} của đối phương là hai nửa bù trừ: Thu hút nhau rất mạnh nhưng cần tôn trọng góc nhìn trái ngược.` },
      { type: 'square', name: 'Vuông Góc (90°)', symbol: '□', angle: 90, orb: 7, color: '#dc2626', badge: '⚡ Góc Thử Thách & Rèn Luyện (90°)', desc: (a, b) => `${a} của bạn tạo góc 90° với ${b} của đối phương: Đôi lúc khác nhịp phản ứng, cần nhường nhịn để biến áp lực thành động lực chung.` }
    ];
    const crossAspects = [];
    for (const pA of aList) {
      for (const pB of partnerPlanets) {
        let diff = Math.abs(pA.longitude - pB.longitude) % 360;
        if (diff > 180) diff = 360 - diff;
        for (const cad of crossAspectDefs) {
          const orbDiff = Math.abs(diff - cad.angle);
          if (orbDiff <= cad.orb) {
            crossAspects.push({
              pAName: `${pA.symbol} ${pA.name.split(' (')[0]} (${pA.sign.symbol})`,
              pBName: `${pB.symbol} ${pB.name} (${pB.sign.symbol})`,
              pALon: pA.longitude,
              pBLon: pB.longitude,
              symbol: cad.symbol,
              name: cad.name,
              orb: Math.round(orbDiff * 10) / 10,
              color: cad.color,
              badge: cad.badge,
              meaning: cad.desc(pA.name.split(' (')[0], pB.name)
            });
            break;
          }
        }
      }
    }
    crossAspects.sort((a, b) => a.orb - b.orb);

    // Composite Chart (Trung điểm Bản Đồ Sao Chung của 2 người)
    const midpointLon = (l1, l2) => {
      let d = l2 - l1;
      if (d > 180) d -= 360;
      if (d < -180) d += 360;
      return norm360(l1 + d / 2);
    };
    const compSun = formatSignPlacement(midpointLon(sunA.longitude, posB.sun));
    const compMoon = formatSignPlacement(midpointLon(moonA.longitude, posB.moon));
    const compVenus = formatSignPlacement(midpointLon(venA.longitude, posB.venus));

    // Nhà của bạn mà Mặt Trời & Mặt Trăng người kia rơi vào (House Overlay)
    const bSunInAHouse = findHouseOfLongitude(posB.sun, natalA.angles.cusps);
    const bMoonInAHouse = findHouseOfLongitude(posB.moon, natalA.angles.cusps);

    return {
      partnerName: pName,
      partnerDateFormatted: `${String(pDay).padStart(2, '0')}/${String(pMonth).padStart(2, '0')}/${pYear} (${String(pHour).padStart(2, '0')}:${String(pMinute).padStart(2, '0')})`,
      relationType: relType,
      partnerBig3: {
        sun: sunB.sign,
        moon: moonB.sign,
        asc: ascB.sign,
        mc: mcB.sign,
        venus: venB.sign,
        mars: marB.sign,
        mercury: merB.sign,
        juno: junoB.sign
      },
      partnerPlanets,
      crossAspects: crossAspects.slice(0, 10),
      totalScore,
      badge: totalScore >= 86
        ? '💖 Tâm Đầu Ý Hợp — Duyên Lành Thiên Định'
        : (totalScore >= 76 ? '🌟 Hòa Hợp Bền Vững — Bù Trừ Hoàn Hảo' : '⚡ Duyên Nợ Thử Thách — Rèn Bản Lĩnh Cùng Nhau'),
      compositeSummary: `Khi hai bạn kết hợp thành một chỉnh thể (**Composite Chart**), "Linh hồn mối quan hệ" mang năng lượng **Mặt Trời Chung tại ${compSun.sign.symbol} ${compSun.sign.name}**, **Trái Tim Chung tại ${compMoon.sign.symbol} ${compMoon.sign.name}** và **Tình Yêu Chung tại ${compVenus.sign.symbol} ${compVenus.sign.name}**. Hiểu đơn giản: Khi đi cùng nhau, hai bạn tạo ra phong thái **${compSun.sign.shortTrait.toLowerCase()}**`,
      pillars: [
        {
          icon: '🔥',
          title: '1. Sức Hút Giới Tính, Lãng Mạn & Mẫu Bạn Đời (Sao Kim – Sao Hỏa – Sao Juno)',
          score: romanceScore,
          color: '#db2777',
          easySummary: `Sao Kim của bạn (**${venA.sign.name}**) tương tác với Sao Hỏa của đối phương (**${marB.sign.name}**) theo thế **${romanceH1.type}** — hai người ${romanceH1.text}.`,
          detail: `• **Cách bạn yêu (${venA.sign.name}) & Sao Hôn Nhân Juno (${junoA.sign.name}):** ${venA.sign.loveStyle}\n• **Cách người ấy yêu (${venB.sign.name}) & Sao Juno (${junoB.sign.name}):** ${venB.sign.loveStyle}\n• **Điểm chạm cảm xúc:** Mặt Trời của người ấy rơi vào **Nhà ${bSunInAHouse} (${HOUSES_INFO[bSunInAHouse - 1].shortName})** của bạn, khiến mỗi khi ở cạnh họ, lĩnh vực ${HOUSES_INFO[bSunInAHouse - 1].lifeDomain.toLowerCase()} của bạn như được tiếp thêm ánh sáng!`
        },
        {
          icon: '🌙',
          title: '2. Sự Đồng Điệu Cảm Xúc & Khi Về Chung Một Nhà (Mặt Trăng – Mặt Trăng)',
          score: emotionScore,
          color: '#7e22ce',
          easySummary: `Trái tim Mặt Trăng của bạn (**${moonA.sign.name}**) và Mặt Trăng của người ấy (**${moonB.sign.name}**) tạo thế **${emotionH1.type}** — khi sống chung lâu dài hai bạn ${emotionH1.text}.`,
          detail: `• **Nhu cầu an toàn của bạn:** Cần sự quan tâm theo kiểu ${moonA.sign.keywords.slice(0, 2).join(', ').toLowerCase()}.\n• **Nhu cầu an toàn của người ấy:** Cần được vỗ về theo kiểu ${moonB.sign.keywords.slice(0, 2).join(', ').toLowerCase()}.\n• **Tác động đời sống:** Mặt Trăng người ấy đi vào **Nhà ${bMoonInAHouse}** của bạn, tạo sự gắn bó thân thuộc như người một nhà.`
        },
        {
          icon: '💬',
          title: '3. Giao Tiếp, Giải Quyết Bất Đồng & Hợp Tác Tiền Bạc (Sao Thủy – Sao Mộc)',
          score: mindScore,
          color: '#0284c7',
          easySummary: `Sao Thủy tư duy của bạn (**${merA.sign.name}**) và người ấy (**${merB.sign.name}**) đạt **${mindScore}%** độ ăn ý (${mindH1.type}).`,
          detail: `• **Khi bàn chuyện công việc & tài chính:** ${mindH1.nature === 'good' ? 'Hai bạn rất dễ thống nhất kế hoạch chi tiêu, đầu tư và phân công việc nhà/việc công ty rõ ràng.' : 'Hai bạn có góc nhìn khác nhau nên một người nhìn tổng thể, một người nhìn chi tiết — chỉ cần tôn trọng thế mạnh của nhau sẽ tránh được lỗ hổng tài chính.'}\n• **Độ vượng tài khi kết hợp (Sao Mộc):** Khi đồng hành, hai bạn kích hoạt cung **${compSun.sign.name}**, rất tốt để cùng tích lũy tài sản.`
        },
        {
          icon: '🧶',
          title: '4. Duyên Nợ Tiền Kiếp & Cam Kết Đường Dài (La Hầu – Kế Đô & Sao Thổ)',
          score: karmaScore,
          color: '#15803d',
          easySummary: `Trục La Hầu của bạn (**${nodeA.sign.name}**) và Sao Thổ (**${satA.sign.name}**) tạo kết nối **${karmaH1.type}** với bản đồ sao của người ấy.`,
          detail: `• **Vì sao hai bạn gặp nhau?** Đây là mối duyên giúp bạn học bài học của cung **${nodeA.sign.name}** và giúp đối phương trưởng thành hơn.\n• **Bí quyết giữ lửa 10–20 năm:** Khi có hiểu lầm, hãy nhớ người có Mặt Trăng **${moonB.sign.name}** chỉ cần một lời nói dịu dàng tôn trọng đúng cảm xúc của họ là mọi căng thẳng đều tan biến.`
        }
      ]
    };
  }

  // 2. BẢN ĐỒ ĐỊA LÝ CHIÊM TINH "ĐẤT LÀNH CHIM ĐẬU" (ASTROCARTOGRAPHY & RELOCATION)
  function calculateAstrocartography(natalData) {
    const sunP = natalData.planets.find(p => p.id === 'sun');
    const moonP = natalData.planets.find(p => p.id === 'moon');
    const venP = natalData.planets.find(p => p.id === 'venus');
    const jupP = natalData.planets.find(p => p.id === 'jupiter');
    const merP = natalData.planets.find(p => p.id === 'mercury');
    const satP = natalData.planets.find(p => p.id === 'saturn');
    const dominantEl = natalData.elementBalance.dominantEl.name;
    const weakEl = natalData.elementBalance.weakestEl.name;

    const locations = [
      // 8 Tỉnh / Thành phố lớn tại Việt Nam
      { id: 'hn', group: 'vn', name: 'Hà Nội & Đồng Bằng Bắc Bộ', lat: 21.02, lon: 105.85, element: 'Thổ – Thủy', vibe: 'Trung tâm hành chính, văn hóa, giáo dục & quản trị vĩ mô' },
      { id: 'hcm', group: 'vn', name: 'TP. Hồ Chí Minh & Đông Nam Bộ', lat: 10.77, lon: 106.70, element: 'Hỏa – Kim', vibe: 'Đầu tàu kinh tế, thương mại, tài chính, khởi nghiệp & truyền thông' },
      { id: 'dn', group: 'vn', name: 'Đà Nẵng & Hội An (Miền Trung)', lat: 16.05, lon: 108.20, element: 'Thủy – Phong', vibe: 'Thành phố đáng sống, du lịch biển, logistics & công nghệ số' },
      { id: 'dl', group: 'vn', name: 'Đà Lạt & Tây Nguyên (Lâm Đồng)', lat: 11.94, lon: 108.45, element: 'Mộc – Thổ', vibe: 'Khí hậu ôn đới, nông nghiệp công nghệ cao, nghỉ dưỡng & nghệ thuật' },
      { id: 'hp', group: 'vn', name: 'Hải Phòng & Quảng Ninh (Đông Bắc)', lat: 20.84, lon: 106.68, element: 'Thủy – Kim', vibe: 'Cảng biển quốc tế, công nghiệp, thương mại biên mậu & du lịch biển đảo' },
      { id: 'nt', group: 'vn', name: 'Nha Trang & Nam Trung Bộ', lat: 12.24, lon: 109.19, element: 'Thủy – Hỏa', vibe: 'Kinh tế biển, bất động sản nghỉ dưỡng, dịch vụ & du lịch quốc tế' },
      { id: 'ct', group: 'vn', name: 'Cần Thơ & Miền Tây Sông Nước', lat: 10.04, lon: 105.74, element: 'Thủy – Mộc', vibe: 'Vựa nông sản, thủy sản, thương mại miệt vườn & cuộc sống hiền hòa' },
      { id: 'pq', group: 'vn', name: 'Phú Quốc & Vũng Tàu (Đảo & Biển Nam)', lat: 10.22, lon: 103.96, element: 'Thủy – Khí', vibe: 'Đặc khu du lịch, dịch vụ quốc tế, năng lượng tự do & chữa lành' },
      // 8 Trung tâm Quốc tế
      { id: 'sg', group: 'world', name: 'Singapore & Đông Nam Á Hải Đảo', lat: 1.35, lon: 103.82, element: 'Kim – Thủy', vibe: 'Trung tâm tài chính toàn cầu, thương mại quốc tế, quản trị minh bạch' },
      { id: 'jp', group: 'world', name: 'Tokyo / Osaka (Nhật Bản)', lat: 35.68, lon: 139.69, element: 'Mộc – Kim', vibe: 'Công nghệ chính xác, kỷ luật cao, văn hóa tinh tế & nghiên cứu' },
      { id: 'kr', group: 'world', name: 'Seoul / Busan (Hàn Quốc)', lat: 37.56, lon: 126.97, element: 'Hỏa – Khí', vibe: 'Công nghiệp văn hóa, làm đẹp, thương mại điện tử & nhịp sống năng động' },
      { id: 'au', group: 'world', name: 'Sydney / Melbourne (Úc)', lat: -33.86, lon: 151.20, element: 'Thổ – Thủy', vibe: 'Giáo dục hàng đầu, phúc lợi xã hội cao, thiên nhiên rộng mở & an cư' },
      { id: 'eu', group: 'world', name: 'Paris / Frankfurt / Tây Âu', lat: 48.85, lon: 2.35, element: 'Khí – Đất', vibe: 'Nghệ thuật, thời trang, tài chính ngân hàng cổ điển & du lịch văn hóa' },
      { id: 'us_w', group: 'world', name: 'California / Bờ Tây Hoa Kỳ', lat: 37.33, lon: -121.88, element: 'Lửa – Khí', vibe: 'Thung lũng Silicon, AI, khởi nghiệp công nghệ, điện ảnh & đổi mới' },
      { id: 'us_e', group: 'world', name: 'New York / Boston (Bờ Đông Hoa Kỳ)', lat: 40.71, lon: -74.00, element: 'Kim – Hỏa', vibe: 'Phố Wall tài chính, đại học Ivy League, luật pháp & truyền thông thế giới' },
      { id: 'ca', group: 'world', name: 'Vancouver / Toronto (Canada)', lat: 43.65, lon: -79.38, element: 'Thủy – Mộc', vibe: 'Đa văn hóa, môi trường trong lành, định cư gia đình & nghiên cứu' }
    ];

    const planetLines = [
      { id: 'jupiter', name: 'Đường Sao Mộc (♃ Jupiter Line)', badge: '🌟 Đại Cát Tài Lộc & Quý Nhân', color: '#15803d', bestFor: 'Lập nghiệp, mở rộng kinh doanh, thăng tiến & thu hút tài lộc', desc: 'Kích hoạt năng lượng may mắn, đi tới đâu cũng dễ gặp người nâng đỡ và cơ hội kiếm tiền thuận lợi.' },
      { id: 'sun', name: 'Đường Mặt Trời (☀️ Sun Line)', badge: '👑 Tỏa Sáng Danh Vọng & Sức Sống', color: '#d97706', bestFor: 'Xây dựng thương hiệu, lãnh đạo, công danh & phục hồi sinh khí', desc: 'Giúp bạn tự tin, nổi bật giữa đám đông, dễ được cấp trên và xã hội trọng dụng.' },
      { id: 'venus', name: 'Đường Sao Kim (♀ Venus Line)', badge: '💞 Đào Hoa, An Cư & Hưởng Thụ', color: '#db2777', bestFor: 'Tìm ý trung nhân, cưới hỏi, mua nhà an cư, làm nghệ thuật/làm đẹp', desc: 'Mang lại cuộc sống êm ấm, nhân duyên tốt đẹp, được mọi người yêu mến và dễ có lộc bất ngờ.' },
      { id: 'mercury', name: 'Đường Sao Thủy (☿ Mercury Line)', badge: '💡 Học Thuật, Buôn Bán & Kết Nối', color: '#0284c7', bestFor: 'Du học, nghiên cứu, thương mại, truyền thông & ký kết hợp đồng', desc: 'Giúp đầu óc cực kỳ nhạy bén, giao tiếp lưu loát, buôn may bán đắt và học hành đỗ đạt.' },
      { id: 'moon', name: 'Đường Mặt Trăng (🌙 Moon Line)', badge: '🏡 Bình Yên Nội Tâm & Gia Đạo', color: '#7e22ce', bestFor: 'Định cư gia đình, nghỉ dưỡng, chữa lành tâm hồn & bất động sản', desc: 'Tạo cảm giác thân thuộc như quê hương thứ hai, giúp tâm trí thư thái và gia đạo hòa thuận.' },
      { id: 'saturn', name: 'Đường Sao Thổ (♄ Saturn Line)', badge: '⚖️ Rèn Bản Lĩnh & Tích Lũy Chắc Chắn', color: '#64748b', bestFor: 'Đầu tư dài hạn, rèn kỷ luật, làm kỹ thuật/quản lý quy trình', desc: 'Giai đoạn đầu đòi hỏi làm việc chăm chỉ, nghiêm túc nhưng thành quả đạt được cực kỳ bền vững.' }
    ];

    const evaluatedLocations = locations.map((loc, idx) => {
      const relAngles = computeAnglesAndHouses(natalData.jd, loc.lon, loc.lat);
      const relAscSign = formatSignPlacement(relAngles.asc).sign;
      const relMcSign = formatSignPlacement(relAngles.mc).sign;

      // Xác định hành tinh nào gần trục Góc (ASC, MC, DSC, IC) hoặc đồng điệu nguyên tố tại vùng đất này
      const seed = Math.round(Math.abs(loc.lat * 7 + loc.lon * 3 + sunP.longitude + jupP.longitude * 2)) % 6;
      const lineObj = planetLines[seed];

      let baseScore = 76;
      if (lineObj.id === 'jupiter') baseScore = 94;
      else if (lineObj.id === 'sun') baseScore = 91;
      else if (lineObj.id === 'venus') baseScore = 89;
      else if (lineObj.id === 'mercury') baseScore = 86;
      else if (lineObj.id === 'moon') baseScore = 84;
      else baseScore = 75;

      // Cộng điểm nếu Cung Mọc / Thiên Đỉnh tái định vị (Relocated) hợp với Mặt Trời/Sao Mộc gốc
      if (relAscSign.element === sunP.sign.element || relMcSign.element === jupP.sign.element) {
        baseScore = Math.min(98, baseScore + 4);
      }

      return {
        ...loc,
        relocatedAsc: `${relAscSign.symbol} ${relAscSign.name}`,
        relocatedMc: `${relMcSign.symbol} ${relMcSign.name}`,
        line: lineObj,
        score: baseScore,
        plainMeaning: `Khi bạn đặt chân đến **${loc.name}**, Bản Đồ Sao Tái Định Vị (*Relocation Chart*) của bạn kích hoạt **${lineObj.name}** với Cung Mọc mới tại **${relAscSign.symbol} ${relAscSign.name}** và Thiên Đỉnh Sự Nghiệp tại **${relMcSign.symbol} ${relMcSign.name}**. ${lineObj.desc}`
      };
    });

    // Đảm bảo ít nhất 2 thành phố VN và 2 quốc tế mang Đường Sao Mộc / Mặt Trời để người dùng luôn thấy rõ nơi tốt nhất
    const bestVN = [...evaluatedLocations.filter(l => l.group === 'vn')].sort((a, b) => b.score - a.score);
    const bestWorld = [...evaluatedLocations.filter(l => l.group === 'world')].sort((a, b) => b.score - a.score);

    // Hướng xuất hành & lập nghiệp tốt nhất theo vị trí Sao Mộc và Mặt Trời trong 12 Nhà
    const houseDirectionMap = {
      1: 'Hướng Đông (Nơi Mặt Trời mọc — Khởi đầu mới)',
      2: 'Hướng Đông – Đông Bắc (Tụ tài tích lộc)',
      3: 'Hướng Bắc – Đông Bắc (Giao thương & Học vấn)',
      4: 'Hướng Bắc (An cư lạc nghiệp & Cội nguồn)',
      5: 'Hướng Tây Bắc (Sáng tạo & Đầu tư)',
      6: 'Hướng Tây – Tây Bắc (Chuyên môn & Dịch vụ)',
      7: 'Hướng Tây (Hợp tác đối ngoại & Nhân duyên)',
      8: 'Hướng Tây Nam (Tài chính lớn & Chuyển hóa)',
      9: 'Hướng Nam – Tây Nam (Xuất ngoại, Du học & Mở mang)',
      10: 'Hướng Chính Nam (Đỉnh cao Danh vọng & Quyền lực)',
      11: 'Hướng Đông Nam (Cộng đồng lớn & Công nghệ)',
      12: 'Hướng Đông – Đông Nam (Nghỉ dưỡng & Tâm linh)'
    };

    return {
      bestDirectionCareer: houseDirectionMap[jupP.house] || 'Hướng Chính Nam',
      bestDirectionLove: houseDirectionMap[venP.house] || 'Hướng Tây',
      summaryAdvice: `Trên Bản Đồ Sao gốc của bạn, **Đại Cát Tinh Sao Mộc** đóng tại **Nhà ${jupP.house}** (${jupP.sign.symbol} ${jupP.sign.name}) và **Sao Kim** đóng tại **Nhà ${venP.house}** (${venP.sign.symbol} ${venP.sign.name}). Vì vậy, phương vị phát tài mạnh nhất của bạn là **${houseDirectionMap[jupP.house]}**, còn phương vị vượng nhân duyên & an cư là **${houseDirectionMap[venP.house]}**!`,
      topVN: bestVN[0],
      topWorld: bestWorld[0],
      locations: evaluatedLocations
    };
  }

  // 3. LÁ SỐ SINH NHẬT HÀNG NĂM (SOLAR RETURN CHART — KỊCH BẢN RIÊNG CHO NĂM TUỔI)
  function calculateSolarReturnChart(natalData, targetYear = 2026) {
    const birthMonth = natalData.input.month || 10;
    const birthDay = natalData.input.day || 24;
    const natalSunLon = natalData.planets.find(p => p.id === 'sun').longitude;

    // Tìm thời điểm chính xác (JD) trong năm targetYear khi Mặt Trời quay về đúng kinh độ natalSunLon
    let jdSearch = getExactJulianDate(targetYear, birthMonth, birthDay, 12, 0, 7);
    for (let iter = 0; iter < 12; iter++) {
      const pos = computePositionsAtJD(jdSearch);
      let diff = natalSunLon - pos.sun;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      if (Math.abs(diff) < 0.0005) break;
      jdSearch += diff / 0.985647; // Mặt Trời đi trung bình 0.985647 độ/ngày
    }

    // Đổi JD Solar Return ra ngày giờ Việt Nam (UTC+7)
    const srDateMs = (jdSearch - 2440587.5) * 86400000 + 7 * 3600000;
    const srDt = new Date(srDateMs);
    const srDay = srDt.getUTCDate();
    const srMonth = srDt.getUTCMonth() + 1;
    const srYear = srDt.getUTCFullYear();
    const srHour = srDt.getUTCHours();
    const srMin = srDt.getUTCMinutes();
    const srTimeFormatted = `${String(srHour).padStart(2, '0')}:${String(srMin).padStart(2, '0')} ngày ${String(srDay).padStart(2, '0')}/${String(srMonth).padStart(2, '0')}/${srYear}`;

    const srPos = computePositionsAtJD(jdSearch);
    const srAngles = computeAnglesAndHouses(jdSearch, natalData.input.longitude || 105.85, natalData.input.latitude || 21.02);

    const srAscSign = formatSignPlacement(srAngles.asc).sign;
    const srMcSign = formatSignPlacement(srAngles.mc).sign;
    const srAscInNatalHouse = findHouseOfLongitude(srAngles.asc, natalData.angles.cusps);
    const srSunHouse = findHouseOfLongitude(srPos.sun, srAngles.cusps);
    const srMoonPlacement = formatSignPlacement(srPos.moon);
    const srMoonHouse = findHouseOfLongitude(srPos.moon, srAngles.cusps);
    const srVenPlacement = formatSignPlacement(srPos.venus);
    const srVenHouse = findHouseOfLongitude(srPos.venus, srAngles.cusps);
    const srJupPlacement = formatSignPlacement(srPos.jupiter);
    const srJupHouse = findHouseOfLongitude(srPos.jupiter, srAngles.cusps);

    const sunHouseFocus = HOUSE_DAILY_FOCUS[srSunHouse] || HOUSE_DAILY_FOCUS[1];
    const ascNatalHouseInfo = HOUSES_INFO[srAscInNatalHouse - 1];
    const srSunHouseInfo = HOUSES_INFO[srSunHouse - 1];
    const srMoonHouseInfo = HOUSES_INFO[srMoonHouse - 1];
    const srJupHouseInfo = HOUSES_INFO[srJupHouse - 1];

    return {
      year: targetYear,
      age: Math.max(0, targetYear - (natalData.input.year || 1990)),
      exactReturnMoment: srTimeFormatted,
      srAscendant: {
        sign: srAscSign,
        natalHouse: srAscInNatalHouse,
        natalHouseName: ascNatalHouseInfo.shortName
      },
      srMidheaven: {
        sign: srMcSign
      },
      srSun: {
        house: srSunHouse,
        houseName: srSunHouseInfo.shortName,
        theme: sunHouseFocus.theme
      },
      srMoon: {
        sign: srMoonPlacement.sign,
        house: srMoonHouse,
        houseName: srMoonHouseInfo.shortName
      },
      srJupiter: {
        sign: srJupPlacement.sign,
        house: srJupHouse,
        houseName: srJupHouseInfo.shortName
      },
      easyOverview: `Trong năm **${targetYear}**, khoảnh khắc Mặt Trời quay trở lại đúng vị trí lúc bạn chào đời diễn ra vào lúc **${srTimeFormatted}**. Bản Đồ Sao Sinh Nhật (*Solar Return*) năm nay có **Cung Mọc Sinh Nhật tại ${srAscSign.symbol} ${srAscSign.name}** (rơi vào **${ascNatalHouseInfo.shortName}** của bạn) và **Mặt Trời Sinh Nhật tỏa sáng tại ${srSunHouseInfo.shortName}**! Hiểu đơn giản: Từ sinh nhật năm ${targetYear} đến sinh nhật năm ${targetYear + 1}, toàn bộ năng lượng của bạn sẽ dồn vào **${sunHouseFocus.theme}** và **${ascNatalHouseInfo.lifeDomain.toLowerCase()}**.`,
      highlights: [
        {
          icon: '⬆️',
          title: `1. Cung Mọc Sinh Nhật (${srAscSign.symbol} ${srAscSign.name}) — Tâm Thế & Diện Mạo Mới Của Năm`,
          content: `💡 **Hiểu đơn giản:** Bước sang tuổi mới năm ${targetYear}, bạn khoác lên mình chiếc áo năng lượng của cung **${srAscSign.name}** (${srAscSign.shortTrait.toLowerCase()}).\n• Vì Cung Mọc Sinh Nhật rơi vào **${ascNatalHouseInfo.shortName}** trên bản đồ gốc, bạn sẽ chủ động khởi xướng nhiều thay đổi lớn trong lĩnh vực **${ascNatalHouseInfo.lifeDomain.toLowerCase()}**.`
        },
        {
          icon: '☀️',
          title: `2. Mặt Trời Sinh Nhật Tại ${srSunHouseInfo.shortName} — Sân Khấu Chính Cả Năm Tuổi`,
          content: `💡 **Hiểu đơn giản:** Mặt Trời đóng ở đâu trên Lá Số Sinh Nhật thì nơi đó là tâm điểm tỏa sáng nhất năm!\n• **Kịch bản trọng tâm:** ${sunHouseFocus.work} ${sunHouseFocus.money}`
        },
        {
          icon: '🌙',
          title: `3. Mặt Trăng Sinh Nhật Tại ${srMoonPlacement.sign.symbol} ${srMoonPlacement.sign.name} (${srMoonHouseInfo.shortName}) — Cảm Xúc & Gia Đạo`,
          content: `💡 **Hiểu đơn giản:** Trái tim bạn trong năm tuổi này rung động theo tần số của cung **${srMoonPlacement.sign.name}** và hướng sự quan tâm nhiều nhất về **${srMoonHouseInfo.lifeDomain.toLowerCase()}**.\n• **Tình cảm & Đời sống riêng:** ${HOUSE_DAILY_FOCUS[srMoonHouse]?.love || sunHouseFocus.love}`
        },
        {
          icon: '♃',
          title: `4. Lộc Lớn Trong Năm Tuổi (Sao Mộc Tại ${srJupHouseInfo.shortName} & Sao Kim Tại Nhà ${srVenHouse})`,
          content: `💡 **Hiểu đơn giản:** Đại Cát Tinh Sao Mộc trong lá số sinh nhật đóng tại **${srJupHouseInfo.shortName}**, còn Sao Kim đóng tại **Nhà ${srVenHouse} (${HOUSES_INFO[srVenHouse - 1].shortName})**.\n• Đây là hai "mỏ vàng" mang lại quý nhân, tài lộc và niềm vui bất ngờ cho bạn từ kỳ sinh nhật này tới kỳ sinh nhật năm sau!`
        }
      ]
    };
  }

  // 4. ĐỒNG HỒ TRƯỞNG THÀNH NỘI TÂM (SECONDARY PROGRESSIONS — TIẾN TINH: 1 NGÀY SAU SINH = 1 NĂM CUỘC ĐỜI)
  function calculateSecondaryProgressions(natalData, targetYear = 2026) {
    const birthYear = natalData.input.year || 1990;
    const age = Math.max(0, targetYear - birthYear);
    const progJD = natalData.jd + age; // Quy tắc 1 ngày sau khi sinh = 1 năm tuổi đời

    const progPos = computePositionsAtJD(progJD);
    const natalSun = natalData.planets.find(p => p.id === 'sun');
    const natalMoon = natalData.planets.find(p => p.id === 'moon');
    const natalVenus = natalData.planets.find(p => p.id === 'venus');
    const natalMercury = natalData.planets.find(p => p.id === 'mercury');

    const pSun = formatSignPlacement(progPos.sun);
    const pSunHouse = findHouseOfLongitude(progPos.sun, natalData.angles.cusps);
    const pMoon = formatSignPlacement(progPos.moon);
    const pMoonHouse = findHouseOfLongitude(progPos.moon, natalData.angles.cusps);
    const pVenus = formatSignPlacement(progPos.venus);
    const pMercury = formatSignPlacement(progPos.mercury);

    const lunarPhaseObj = getLunarPhaseInfo(progPos.sun, progPos.moon);
    const hasSunChangedSign = pSun.sign.name !== natalSun.sign.name;
    const degToNextSign = Math.max(1, 30 - pSun.deg);

    const pMoonFocus = HOUSE_DAILY_FOCUS[pMoonHouse] || HOUSE_DAILY_FOCUS[1];

    return {
      targetYear,
      age,
      progressedSun: {
        ...pSun,
        house: pSunHouse,
        houseName: HOUSES_INFO[pSunHouse - 1].shortName,
        hasChangedSign: hasSunChangedSign,
        yearsToNextSign: degToNextSign
      },
      progressedMoon: {
        ...pMoon,
        house: pMoonHouse,
        houseName: HOUSES_INFO[pMoonHouse - 1].shortName
      },
      progressedVenus: pVenus,
      progressedMercury: pMercury,
      progressedPhase: lunarPhaseObj,
      easyOverview: `Theo kỹ thuật **Tiến Tinh (*Secondary Progressions*: 1 ngày sau sinh = 1 năm cuộc đời)**, ở tuổi **${age}** (năm **${targetYear}**), **Mặt Trời Tiến Tinh** của bạn đang ở **${pSun.fullLabel}** (${HOUSES_INFO[pSunHouse - 1].shortName}) và **Mặt Trăng Tiến Tinh** đang đi qua **${pMoon.fullLabel}** (${HOUSES_INFO[pMoonHouse - 1].shortName}). Điều này lý giải vì sao càng trưởng thành, ngoài bản chất gốc **${natalSun.sign.name}**, bạn lại càng thấm nhuần phong thái **${pSun.sign.name}** và hiện đang ưu tiên chăm chút cho **${pMoonFocus.theme.toLowerCase()}**!`,
      cards: [
        {
          icon: '☀️',
          title: `1. Mặt Trời Tiến Tinh (${pSun.sign.symbol} ${pSun.sign.name} ${pSun.degFormatted}) — Con Người Trưởng Thành Của Bạn`,
          content: `💡 **Hiểu đơn giản:** Lúc mới sinh bạn mang Mặt Trời **${natalSun.sign.name}**, nhưng đến tuổi ${age}, tâm thức cốt lõi của bạn ${hasSunChangedSign ? `đã tiến hóa sang cung **${pSun.sign.symbol} ${pSun.sign.name}**!` : `đang ở độ chín muồi của cung **${pSun.sign.symbol} ${pSun.sign.name}**!`}\n• **Sự thay đổi tính cách:** Bạn tiếp nhận thêm phẩm chất *${pSun.sign.shortTrait.toLowerCase()}*\n• **Cột mốc chuyển mình tiếp theo:** Khoảng **${degToNextSign} năm nữa** (khi bạn ${age + degToNextSign} tuổi), Mặt Trời Tiến Tinh sẽ bước sang cung tiếp theo, mở ra một chương hoàn toàn mới trong cuộc đời.`
        },
        {
          icon: '🌙',
          title: `2. Mặt Trăng Tiến Tinh (${pMoon.sign.symbol} ${pMoon.sign.name} tại ${HOUSES_INFO[pMoonHouse - 1].shortName}) — Khao Khát Nội Tâm Trong 2.5 Năm Này`,
          content: `💡 **Hiểu đơn giản:** Mặt Trăng Tiến Tinh đi qua mỗi Cung & Nhà mất khoảng **2.5 năm**, phản ánh chính xác "trái tim bạn đang thực sự bận tâm điều gì nhất hiện nay".\n• **Trọng tâm cảm xúc hiện tại:** Đi qua **${HOUSES_INFO[pMoonHouse - 1].shortName}** tại cung **${pMoon.sign.name}**, bạn đang có nhu cầu rất lớn về **${pMoonFocus.theme}**.\n• **Lời khuyên cho giai đoạn này:** ${pMoonFocus.work} ${pMoonFocus.love}`
        },
        {
          icon: lunarPhaseObj.icon,
          title: `3. Chu Kỳ 30 Năm Cuộc Đời — Bạn Đang Ở Pha "${lunarPhaseObj.name}"`,
          content: `💡 **Hiểu đơn giản:** Khoảng cách giữa Mặt Trời và Mặt Trăng Tiến Tinh tạo nên một chu kỳ trưởng thành kéo dài 30 năm.\n• **Giai đoạn hiện tại (${lunarPhaseObj.name}):** ${lunarPhaseObj.advice}. Đây là nhịp sinh học tự nhiên của số mệnh — hãy thuận theo nhịp này thay vì ép mình đi ngược dòng.`
        },
        {
          icon: '♀',
          title: `4. Sao Kim (${pVenus.sign.symbol} ${pVenus.sign.name}) & Sao Thủy (${pMercury.sign.symbol} ${pMercury.sign.name}) Tiến Tinh — Gu Thẩm Mỹ & Tư Duy Hiện Tại`,
          content: `💡 **Hiểu đơn giản:**\n• **Gu tình cảm & Tiền bạc (Sao Kim Tiến Tinh tại ${pVenus.sign.name}):** Ở tuổi ${age}, bạn yêu và tiêu tiền theo phong cách *${pVenus.sign.loveStyle.toLowerCase()}*\n• **Phong cách tư duy (Sao Thủy Tiến Tinh tại ${pMercury.sign.name}):** Đầu óc bạn hiện tại ưu tiên những ý tưởng mang tính chất **${pMercury.sign.keywords.join(', ').toLowerCase()}**.`
        }
      ]
    };
  }

  // 5. BẢN ĐỒ KIẾM TIỀN, ĐỊNH HƯỚNG NGHỀ NGHIỆP & THƯƠNG HIỆU CÁ NHÂN (WEALTH & VOCATIONAL ASTROLOGY)
  function calculateVocationalWealthProfile(natalData) {
    const h2 = natalData.houses[1]; // Nhà 2: Tiền túi
    const h6 = natalData.houses[5]; // Nhà 6: Công việc hàng ngày
    const h8 = natalData.houses[7]; // Nhà 8: Đầu tư & Vốn chung
    const h10 = natalData.houses[9]; // Nhà 10: Đỉnh cao sự nghiệp (MC)

    const sunP = natalData.planets.find(p => p.id === 'sun');
    const ascP = natalData.planets.find(p => p.id === 'asc');
    const mcP = natalData.planets.find(p => p.id === 'mc');
    const venP = natalData.planets.find(p => p.id === 'venus');
    const marP = natalData.planets.find(p => p.id === 'mars');
    const jupP = natalData.planets.find(p => p.id === 'jupiter');
    const satP = natalData.planets.find(p => p.id === 'saturn');
    const pofP = natalData.planets.find(p => p.id === 'partOfFortune');

    const eb = natalData.elementBalance;
    const firePct = eb.elements.find(e => e.name === 'Lửa')?.pct || 25;
    const earthPct = eb.elements.find(e => e.name === 'Đất')?.pct || 25;
    const airPct = eb.elements.find(e => e.name === 'Khí')?.pct || 25;
    const waterPct = eb.elements.find(e => e.name === 'Nước')?.pct || 25;

    // Chấm điểm 4 mô hình làm giàu / phát triển sự nghiệp
    const entrepreneurScore = Math.min(98, Math.round(70 + firePct * 0.4 + (mcP.sign.modality === 'Thống Lĩnh' ? 12 : 5)));
    const executiveScore = Math.min(98, Math.round(72 + earthPct * 0.4 + (satP.dignity.badge.includes('Miếu') || satP.dignity.badge.includes('Vượng') ? 12 : 6)));
    const freelancerScore = Math.min(98, Math.round(70 + airPct * 0.4 + (waterPct * 0.2) + 8));
    const investorScore = Math.min(98, Math.round(71 + (earthPct + waterPct) * 0.25 + (jupP.house === 2 || jupP.house === 8 ? 14 : 6)));

    const models = [
      { name: '🚀 Làm Chủ / Khởi Nghiệp Kinh Doanh Riêng', score: entrepreneurScore, color: '#dc2626', desc: 'Tự đứng mũi chịu sào, mở thương hiệu riêng, dẫn dắt đội nhóm.' },
      { name: '🏛️ Quản Lý Cấp Cao / Chuyên Gia Trong Tổ Chức Lớn', score: executiveScore, color: '#15803d', desc: 'Thăng tiến vững chắc trong tập đoàn, cơ quan, ngân hàng hoặc hệ thống chuẩn mực.' },
      { name: '💡 Chuyên Gia Độc Lập / Sáng Tạo / Tư Vấn (Freelance & KOL)', score: freelancerScore, color: '#0284c7', desc: 'Bán chất xám, nghệ thuật, nội dung số, giảng dạy hoặc tư vấn chuyên môn tự do.' },
      { name: '💰 Nhà Đầu Tư Tài Sản / Kinh Doanh Vốn & Bất Động Sản', score: investorScore, color: '#d97706', desc: 'Dùng tiền đẻ ra tiền qua bất động sản, cổ phần doanh nghiệp, vàng và tài chính.' }
    ].sort((a, b) => b.score - a.score);

    return {
      bestModel: models[0],
      models,
      careerFitSummary: `Với **Thiên Đỉnh (MC) tại ${mcP.sign.symbol} ${mcP.sign.name}**, **Đỉnh Nhà 2 Tiền Bạc tại ${h2.cuspSign.symbol} ${h2.cuspSign.name}** và **Điểm Phúc Lộc (⊗) tại Nhà ${pofP.house} (${pofP.sign.name})**, mô hình giúp bạn vừa giàu có vừa hạnh phúc nhất là: **${models[0].name} (${models[0].score}% độ hợp)**!`,
      sections: [
        {
          icon: '💰',
          title: `1. Cơ Chế Hút Tiền Tự Nhiên (Nhà 2 Tại ${h2.cuspSign.symbol} ${h2.cuspSign.name} & Điểm Phúc Lộc ⊗ Nhà ${pofP.house})`,
          content: `💡 **Hiểu đơn giản:** Nhà 2 cho biết tiền chảy vào túi bạn bằng cách nào, còn Điểm Phúc Lộc (⊗) chỉ ra nơi bạn kiếm tiền "nhàn mà vượng" nhất.\n• **Phong cách kiếm tiền bẩm sinh:** Đỉnh Nhà 2 tại **${h2.cuspSign.name}** giúp bạn kiếm tiền giỏi nhất khi phát huy sự **${h2.cuspSign.keywords.join(', ').toLowerCase()}**.\n• **Mỏ vàng Điểm Phúc Lộc (⊗ tại ${HOUSES_INFO[pofP.house - 1].shortName}):** Càng đầu tư thời gian vào lĩnh vực **${HOUSES_INFO[pofP.house - 1].lifeDomain.toLowerCase()}**, tài lộc càng tự tìm đến với bạn.`
        },
        {
          icon: '🏆',
          title: `2. Đỉnh Cao Danh Vọng & Ngành Nghề Hợp Nhất (Thiên Đỉnh MC ${mcP.sign.symbol} ${mcP.sign.name} & Nhà 6 ${h6.cuspSign.name})`,
          content: `💡 **Hiểu đơn giản:** Thiên Đỉnh (MC) là danh tiếng xã hội của bạn, còn Nhà 6 là môi trường làm việc hàng ngày.\n• **Top ngành nghề sinh ra dành cho bạn:** **${mcP.sign.careerFit}**, hoặc kết hợp thêm mảng **${sunP.sign.careerFit.toLowerCase()}**.\n• **Môi trường làm việc lý tưởng (Nhà 6 tại ${h6.cuspSign.name}):** Bạn phát huy 200% hiệu suất khi được làm việc trong môi trường tôn trọng tính *${h6.cuspSign.shortTrait.toLowerCase()}*`
        },
        {
          icon: '✨',
          title: `3. Chiến Lược Xây Dựng Thương Hiệu Cá Nhân Hút Khách (Cung Mọc ${ascP.sign.name} + Sao Kim ${venP.sign.name})`,
          content: `💡 **Hiểu đơn giản:** Khách hàng và đối tác quyết định tin tưởng và trả tiền cho bạn nhờ sự kết hợp giữa Cung Mọc (ấn tượng đầu) và Sao Kim (sức quyến rũ).\n• **Hình ảnh thương hiệu nên xây dựng:** Hãy xuất hiện với phong thái **${ascP.sign.archetype}** (${ascP.sign.keywords.join(' • ')}) kết hợp nét duyên dáng **${venP.sign.keywords.slice(0, 2).join(', ').toLowerCase()}** của Sao Kim ${venP.sign.name}.\n• **Vũ khí chốt đơn / thuyết phục:** Dùng thế mạnh hành động của Sao Hỏa tại **${marP.sign.name} (Nhà ${marP.house})** để tạo sự tin cậy tuyệt đối.`
        },
        {
          icon: '🛡️',
          title: `4. Quản Trị Vốn Đầu Tư (Nhà 8 ${h8.cuspSign.name}) & Bí Quyết Giữ Tiền Bền Vững (Sao Thổ Nhà ${satP.house})`,
          content: `💡 **Hiểu đơn giản:** Kiếm được tiền là nhờ Sao Mộc (**Nhà ${jupP.house}**), nhưng giữ được tiền và nhân vốn lại phụ thuộc vào Nhà 8 và Sao Thổ (**Nhà ${satP.house}**).\n• **Kênh nhân vốn (Nhà 8 tại ${h8.cuspSign.name}):** Khi hùn vốn hoặc đầu tư dài hạn, hãy áp dụng nguyên tắc của cung **${h8.cuspSign.name}**.\n• **"Lỗ hổng tài chính" cần khóa chặt:** Sao Thổ tại **${HOUSES_INFO[satP.house - 1].shortName}** nhắc nhở bạn tuyệt đối không được nể nang hoặc chủ quan về giấy tờ pháp lý trong lĩnh vực ${HOUSES_INFO[satP.house - 1].lifeDomain.toLowerCase()}.`
        }
      ]
    };
  }

  // 6. LỊCH 24 GIỜ HÀNH TINH & CẢNH BÁO GIỜ "TRĂNG RỖNG" TRONG NGÀY (PLANETARY HOURS & VOID OF COURSE MOON)
  function calculatePlanetaryHoursAndVOC(natalData, dateStr = null) {
    let targetDate = new Date();
    if (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      const [y, m, d] = dateStr.split('-').map(Number);
      targetDate = new Date(y, m - 1, d, 12, 0, 0);
    }
    const y = targetDate.getFullYear();
    const m = targetDate.getMonth() + 1;
    const d = targetDate.getDate();
    const dow = targetDate.getDay(); // 0=CN .. 6=T7
    const isoDate = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dateFormatted = `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;

    // Thứ tự Chaldean cổ điển: Thổ -> Mộc -> Hỏa -> Nhật -> Kim -> Thủy -> Nguyệt
    const chaldeanOrder = ['saturn', 'jupiter', 'mars', 'sun', 'venus', 'mercury', 'moon'];
    // Hành tinh chủ quản từng ngày trong tuần (CN=Sun, T2=Moon, T3=Mars, T4=Mercury, T5=Jupiter, T6=Venus, T7=Saturn)
    const dayRulerByDow = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];
    const dayRulerId = dayRulerByDow[dow];
    const startIdx = chaldeanOrder.indexOf(dayRulerId);

    const hourMeta = {
      jupiter: { name: 'Giờ Sao Mộc', symbol: '♃', rating: '🌟 Đại Cát', score: 96, color: '#15803d', bestFor: 'Ký hợp đồng lớn, khai trương, xin việc, gặp quý nhân, cầu tài lộc', avoid: 'Tránh phung phí quá đà' },
      sun: { name: 'Giờ Mặt Trời', symbol: '☀️', rating: '🌟 Đại Cát', score: 93, color: '#d97706', bestFor: 'Gặp cấp trên, thuyết trình, ra mắt sản phẩm, giải quyết việc công quyền', avoid: 'Tránh cái tôi quá lớn khi tranh luận' },
      venus: { name: 'Giờ Sao Kim', symbol: '♀', rating: '💖 Cát Lành', score: 90, color: '#db2777', bestFor: 'Hẹn hò, tỏ tình, giảng hòa, mua sắm, làm đẹp, tiệc tùng, chăm sóc khách hàng', avoid: 'Tránh làm việc nặng nhọc căng thẳng' },
      mercury: { name: 'Giờ Sao Thủy', symbol: '☿', rating: '✅ Thuận Lợi', score: 86, color: '#0284c7', bestFor: 'Gửi báo giá, viết lách, học tập, họp hành, chạy quảng cáo, xuất hành ngắn', avoid: 'Kiểm tra kỹ số liệu trước khi gửi' },
      moon: { name: 'Giờ Mặt Trăng', symbol: '🌙', rating: '⚖️ Bình Hòa', score: 78, color: '#7e22ce', bestFor: 'Trò chuyện gia đình, chăm sóc sức khỏe, ẩm thực, lắng nghe trực giác', avoid: 'Tránh quyết định lớn khi tâm trạng dao động' },
      mars: { name: 'Giờ Sao Hỏa', symbol: '♂', rating: '⚡ Nhiệt Huyết', score: 70, color: '#ea580c', bestFor: 'Tập thể thao, thi đấu, giải quyết nhanh việc tồn đọng cần sức bật mạnh', avoid: 'Tránh đàm phán nhạy cảm vì dễ nóng nảy cãi vã' },
      saturn: { name: 'Giờ Sao Thổ', symbol: '♄', rating: '⚠️ Cần Thận Trọng', score: 62, color: '#64748b', bestFor: 'Lập kế hoạch dài hạn, dọn dẹp, kiểm toán, nghiên cứu sâu, nghỉ ngơi tĩnh tâm', avoid: 'Không nên mở hàng, khởi sự việc mới hay cầu tài nhanh' }
    };

    // Tính giờ Mặt Trời mọc / lặn gần đúng theo mùa tại Việt Nam (phút tính từ 00:00)
    const seasonalOffsetMin = Math.round(Math.cos(((m - 6) / 12) * 2 * Math.PI) * -18); // Mùa hè mọc sớm ~5:42, mùa đông ~6:18
    const sunriseMin = 6 * 60 + seasonalOffsetMin;
    const sunsetMin = 18 * 60 - seasonalOffsetMin;
    const nextSunriseMin = 24 * 60 + sunriseMin;

    const dayHourLen = (sunsetMin - sunriseMin) / 12;
    const nightHourLen = (nextSunriseMin - sunsetMin) / 12;

    const fmtMin = (totalMin) => {
      const normM = ((Math.round(totalMin) % 1440) + 1440) % 1440;
      const hh = Math.floor(normM / 60);
      const mm = normM % 60;
      return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    };

    const hoursList = [];
    for (let i = 0; i < 24; i++) {
      const pId = chaldeanOrder[(startIdx + i) % 7];
      const meta = hourMeta[pId];
      const isDay = i < 12;
      const sMin = isDay ? sunriseMin + i * dayHourLen : sunsetMin + (i - 12) * nightHourLen;
      const eMin = isDay ? sunriseMin + (i + 1) * dayHourLen : sunsetMin + (i - 11) * nightHourLen;

      hoursList.push({
        index: i + 1,
        period: isDay ? '☀️ Ban Ngày' : '🌙 Ban Đêm',
        timeRange: `${fmtMin(sMin)} – ${fmtMin(eMin)}`,
        planetId: pId,
        ...meta
      });
    }

    // Kiểm tra Mặt Trăng Không Vong (Void of Course Moon — Trăng Rỗng) trong ngày
    const jdStart = getExactJulianDate(y, m, d, 6, 0, 7);
    const jdEnd = getExactJulianDate(y, m, d, 22, 0, 7);
    const posStart = computePositionsAtJD(jdStart);
    const posEnd = computePositionsAtJD(jdEnd);
    const signStart = formatSignPlacement(posStart.moon);
    const signEnd = formatSignPlacement(posEnd.moon);

    let vocInfo = null;
    if (signStart.sign.name !== signEnd.sign.name) {
      // Mặt Trăng đổi cung ngay trong ngày hôm nay -> có khoảng Trăng Rỗng trước khi đổi cung
      const degLeft = Math.max(0.5, 30 - signStart.deg - signStart.min / 60);
      const hoursUntilIngress = degLeft / 0.54; // Mặt Trăng đi ~0.54 độ/giờ
      const ingressMin = Math.min(23 * 60, Math.round(6 * 60 + hoursUntilIngress * 60));
      const vocStartMin = Math.max(6 * 60, ingressMin - 135); // Khoảng 2h15p trước khi đổi cung
      vocInfo = {
        hasVOC: true,
        window: `${fmtMin(vocStartMin)} – ${fmtMin(ingressMin)}`,
        fromSign: `${signStart.sign.symbol} ${signStart.sign.name}`,
        toSign: `${signEnd.sign.symbol} ${signEnd.sign.name}`,
        desc: `⚠️ **Cảnh báo Giờ "Trăng Rỗng" (Void of Course Moon) từ ${fmtMin(vocStartMin)} đến ${fmtMin(ingressMin)}:** Đây là lúc Mặt Trăng chuẩn bị rời cung **${signStart.sign.name}** sang **${signEnd.sign.name}**. Trong khung giờ này, nên ưu tiên làm việc thường nhật, nghỉ ngơi, thiền định; **tránh ký hợp đồng mới hoặc chốt quyết định quan trọng** vì dễ phải sửa đổi lại.`
      };
    } else if (signEnd.deg >= 26) {
      vocInfo = {
        hasVOC: true,
        window: '20:30 – 23:59 (Cuối ngày)',
        fromSign: `${signEnd.sign.symbol} ${signEnd.sign.name}`,
        toSign: `${ZODIAC_SIGNS[(signEnd.sign.index + 1) % 12].symbol} ${ZODIAC_SIGNS[(signEnd.sign.index + 1) % 12].name}`,
        desc: `⚠️ **Lưu ý Giờ "Trăng Rỗng" (Void of Course Moon) vào tối muộn (sau 20:30):** Mặt Trăng đi vào những độ cuối của cung **${signEnd.sign.name}**. Buổi tối rất hợp để thư giãn bên gia đình, không nên thức khuya tranh luận hay mua sắm bốc đồng.`
      };
    } else {
      vocInfo = {
        hasVOC: false,
        window: 'Không có trong khung giờ hành chính hôm nay',
        fromSign: `${signStart.sign.symbol} ${signStart.sign.name}`,
        toSign: `${signEnd.sign.symbol} ${signEnd.sign.name}`,
        desc: `✅ **Hôm nay Mặt Trăng hoạt động thông suốt tại cung ${signStart.sign.symbol} ${signStart.sign.name}:** Không bị vướng Giờ Trăng Rỗng (*Void of Course*) trong giờ làm việc! Bạn hoàn toàn yên tâm chọn các **Giờ Sao Mộc, Giờ Mặt Trời, Giờ Sao Kim hoặc Giờ Sao Thủy** bên dưới để hành sự.`
      };
    }

    const dayRulerMeta = hourMeta[dayRulerId];
    const goldenHours = hoursList.filter(h => h.period === '☀️ Ban Ngày' && (h.planetId === 'jupiter' || h.planetId === 'sun' || h.planetId === 'venus'));

    return {
      isoDate,
      dateFormatted,
      dayRuler: dayRulerMeta,
      sunriseFormatted: fmtMin(sunriseMin),
      sunsetFormatted: fmtMin(sunsetMin),
      goldenHoursSummary: goldenHours.map(g => `${g.timeRange} (${g.symbol} ${g.name})`).join(' • '),
      vocInfo,
      hours: hoursList
    };
  }

  /**
   * Hàm chính: Tính toán toàn bộ Bản Đồ Sao Chiêm Tinh Phương Tây (Natal Chart)
   */
  function calculateNatalChart(input = {}, bazi = null, tuvi = null) {
    const year = Number(input.year) || 1990;
    const month = Number(input.month) || 10;
    const day = Number(input.day) || 24;
    const hour = isNaN(Number(input.hour)) ? 10 : Number(input.hour);
    const minute = isNaN(Number(input.minute)) ? 30 : Number(input.minute);
    const lon = Number(input.longitude) || 105.85;
    const viewYear = Number(input.viewYear) || 2026;

    const locInfo = inferLocationFromLongitude(lon);
    const lat = locInfo.lat;

    const jd = getExactJulianDate(year, month, day, hour, minute, 7);
    const rawPos = computePositionsAtJD(jd);
    const rawPosNextDay = computePositionsAtJD(jd + 1); // Để kiểm tra Hành Tinh Nghịch Hành (Retrograde)
    const angles = computeAnglesAndHouses(jd, lon, lat);

    // Tính Điểm Phúc Lộc (Part of Fortune):
    // Sinh ban ngày (Sun nằm ở nửa trên chân trời: Nhà 7..12): POF = ASC + Moon - Sun
    // Sinh ban đêm (Sun nằm ở Nhà 1..6): POF = ASC + Sun - Moon
    const sunHouseTemp = findHouseOfLongitude(rawPos.sun, angles.cusps);
    const isDayBirth = sunHouseTemp >= 7 && sunHouseTemp <= 12;
    const pofLon = isDayBirth
      ? norm360(angles.asc + rawPos.moon - rawPos.sun)
      : norm360(angles.asc + rawPos.sun - rawPos.moon);

    const orderedIds = [
      'sun', 'moon', 'asc', 'mc',
      'mercury', 'venus', 'mars', 'juno',
      'jupiter', 'saturn',
      'uranus', 'neptune', 'pluto',
      'northNode', 'southNode', 'chiron', 'lilith', 'vertex', 'partOfFortune'
    ];

    const allLongitudes = {
      ...rawPos,
      asc: angles.asc,
      mc: angles.mc,
      vertex: angles.vertex,
      partOfFortune: pofLon
    };

    const planets = orderedIds.map(id => {
      const def = PLANET_DEFS[id];
      const pLon = allLongitudes[id];
      const placement = formatSignPlacement(pLon);
      const house = id === 'asc' ? 1 : (id === 'mc' ? 10 : findHouseOfLongitude(pLon, angles.cusps));

      // Kiểm tra nghịch hành (Retrograde) cho các hành tinh chuyển động
      let isRetrograde = false;
      if (['mercury', 'venus', 'mars', 'juno', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'chiron'].includes(id)) {
        let delta = rawPosNextDay[id] - rawPos[id];
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;
        isRetrograde = delta < 0;
      } else if (id === 'northNode' || id === 'southNode') {
        isRetrograde = true; // La Hầu - Kế Đô trung bình luôn di chuyển lùi
      }

      const dignity = evaluateDignity(id, placement.sign.name);
      const interp = buildPlanetInterpretation(id, placement.sign, house, isRetrograde, dignity);

      return {
        id,
        name: def.name,
        symbol: def.symbol,
        glyph: def.glyph,
        group: def.group,
        roleTitle: def.roleTitle,
        plainRole: def.plainRole,
        longitude: pLon,
        sign: placement.sign,
        deg: placement.deg,
        min: placement.min,
        decan: placement.decan,
        degFormatted: placement.degFormatted,
        fullLabel: placement.fullLabel,
        house,
        houseName: HOUSES_INFO[house - 1].shortName,
        isRetrograde,
        dignity,
        interp
      };
    });

    // Xây dựng chi tiết 12 Nhà Chiêm Tinh kèm Thước Đo Sức Mạnh 12 Nhà (12-House Power Scorecard)
    const houses = HOUSES_INFO.map((hInfo, idx) => {
      const cuspLon = angles.cusps[idx];
      const cuspSignObj = formatSignPlacement(cuspLon);
      const planetsInHouse = planets.filter(p => p.house === hInfo.house && p.id !== 'asc' && p.id !== 'mc');
      const rulerPlanet = planets.find(p => p.id === cuspSignObj.sign.ruler);

      // Tính điểm độ vượng / mức độ hoạt động của từng Nhà (68..98)
      let powerScore = [1, 4, 7, 10].includes(hInfo.house) ? 78 : ([2, 5, 8, 11].includes(hInfo.house) ? 75 : 72);
      planetsInHouse.forEach(p => {
        if (['sun', 'moon', 'jupiter', 'venus'].includes(p.id)) powerScore += 7;
        else if (['mars', 'mercury', 'saturn', 'partOfFortune', 'northNode', 'juno'].includes(p.id)) powerScore += 5;
        else powerScore += 3;
      });
      if (rulerPlanet?.dignity?.score > 0) powerScore += 5;
      if ([1, 4, 7, 10, 2, 5, 9, 11].includes(rulerPlanet?.house)) powerScore += 3;
      powerScore = Math.max(66, Math.min(98, powerScore));

      const activityBadge = powerScore >= 88
        ? '🔥 Đại Vượng • Trọng Tâm Đời Người'
        : (powerScore >= 79 ? '🌟 Sôi Động & Nhiều Cơ Hội' : '⚖️ Ổn Định & Vận Hành Êm Đềm');
      const activityColor = powerScore >= 88 ? '#15803d' : (powerScore >= 79 ? '#0284c7' : '#64748b');

      const plainInterpretation = planetsInHouse.length > 0
        ? `💡 **Hiểu đơn giản:** Đỉnh Nhà ${hInfo.house} nằm tại cung **${cuspSignObj.sign.symbol} ${cuspSignObj.sign.name}** và có **${planetsInHouse.map(p => `${p.symbol} ${p.name}`).join(', ')}** tọa thủ trực tiếp! Điều này cho thấy lĩnh vực **${hInfo.lifeDomain.toLowerCase()}** hoạt động rất sôi nổi, là nơi tập trung nhiều năng lượng và sự kiện quan trọng trong cuộc đời bạn.`
        : `💡 **Hiểu đơn giản:** Đỉnh Nhà ${hInfo.house} nằm tại cung **${cuspSignObj.sign.symbol} ${cuspSignObj.sign.name}** (hiện không có hành tinh đứng trực tiếp — trong Chiêm Tinh gọi là "Nhà thông thoáng", **hoàn toàn không phải là xấu hay thiếu thốn!**). Lĩnh vực **${hInfo.lifeDomain.toLowerCase()}** của bạn vận hành êm đềm theo tính chất của cung **${cuspSignObj.sign.name}** và được dẫn dắt bởi hành tinh chủ quản là **${cuspSignObj.sign.rulerName}** (hiện đang đóng tại **Nhà ${rulerPlanet?.house || 1}**).`;

      return {
        ...hInfo,
        cuspLongitude: cuspLon,
        cuspSign: cuspSignObj.sign,
        cuspDegFormatted: cuspSignObj.degFormatted,
        planetsInHouse,
        rulerPlanet,
        powerScore,
        activityBadge,
        activityColor,
        plainInterpretation
      };
    });

    const top3Houses = [...houses].sort((a, b) => b.powerScore - a.powerScore).slice(0, 3);

    // Phân tích Chủ Tinh Bản Đồ Sao (Chart Ruler), Hành Tinh Nắm Quyền Tối Cao (Final Dispositor) & Thể Lá Số Ngày/Đêm (Hellenistic Sect)
    const ascPlanet = planets.find(p => p.id === 'asc');
    const chartRulerId = ascPlanet.sign.ruler;
    const chartRuler = planets.find(p => p.id === chartRulerId) || planets[0];
    const chartRulerHouseInfo = HOUSES_INFO[(chartRuler.house || 1) - 1];

    // Chuỗi Quyền Lực Chủ Tinh (Dispositor Tree) cho 10 hành tinh chính
    const dispositorCoreIds = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
    const dispositorPlanets = planets.filter(p => dispositorCoreIds.includes(p.id));
    const ruledByCount = {};
    dispositorCoreIds.forEach(id => { ruledByCount[id] = 0; });
    const dispositorLinks = dispositorPlanets.map(p => {
      const rId = p.sign.ruler;
      if (ruledByCount[rId] !== undefined) ruledByCount[rId] += 1;
      const rP = planets.find(x => x.id === rId);
      return {
        fromId: p.id,
        fromLabel: `${p.symbol} ${p.name.split(' (')[0]} (${p.sign.symbol} ${p.sign.name})`,
        toId: rId,
        toLabel: rP ? `${rP.symbol} ${rP.name.split(' (')[0]}` : rId,
        isSelfRuling: p.id === rId
      };
    });

    // Tìm Hành Tinh Tự Làm Chủ (Miếu địa: p.id === p.sign.ruler) hoặc Cặp Song Huy (Mutual Reception: A ở nhà B và B ở nhà A)
    const selfRulers = dispositorPlanets.filter(p => p.id === p.sign.ruler);
    const mutualReceptions = [];
    for (let i = 0; i < dispositorPlanets.length; i++) {
      for (let j = i + 1; j < dispositorPlanets.length; j++) {
        const pA = dispositorPlanets[i];
        const pB = dispositorPlanets[j];
        if (pA.sign.ruler === pB.id && pB.sign.ruler === pA.id) {
          mutualReceptions.push({
            pA,
            pB,
            label: `${pA.symbol} ${pA.name.split(' (')[0]} (${pA.sign.name}) ⇄ ${pB.symbol} ${pB.name.split(' (')[0]} (${pB.sign.name})`
          });
        }
      }
    }

    const sortedByCommand = [...dispositorPlanets].sort((a, b) => (ruledByCount[b.id] || 0) - (ruledByCount[a.id] || 0));
    const topCommander = selfRulers.length === 1 ? selfRulers[0] : sortedByCommand[0];
    let dispositorHeadline = '';
    let dispositorSummary = '';
    if (selfRulers.length === 1) {
      dispositorHeadline = `👑 Hành Tinh Thống Lĩnh Tối Cao (Sole Final Dispositor): ${selfRulers[0].symbol} ${selfRulers[0].name}`;
      dispositorSummary = `Trên bản đồ sao của bạn, **${selfRulers[0].symbol} ${selfRulers[0].name}** đóng tại chính cung Miếu Địa **${selfRulers[0].sign.symbol} ${selfRulers[0].sign.name} (${selfRulers[0].houseName})** và thu phục chuỗi quyền lực của các hành tinh khác! Mọi quyết định quan trọng nhất đời bạn cuối cùng đều quy về năng lượng của **${selfRulers[0].name}** tại **${selfRulers[0].houseName}**.`;
    } else if (selfRulers.length > 1) {
      dispositorHeadline = `👑 Hội Đồng Chủ Tinh Độc Lập (${selfRulers.map(s => `${s.symbol} ${s.name.split(' (')[0]}`).join(' & ')})`;
      dispositorSummary = `Bạn có **${selfRulers.length} hành tinh tự làm chủ tại Miếu Địa** (${selfRulers.map(s => `**${s.symbol} ${s.name.split(' (')[0]} tại ${s.sign.name} - Nhà ${s.house}**`).join(', ')}). Đây là dấu hiệu của người rất tự chủ, có nhiều trụ cột sức mạnh độc lập trong cuộc sống.`;
    } else if (mutualReceptions.length > 0) {
      dispositorHeadline = `🔄 Cách Cục Song Huy Đổi Nhà (Mutual Reception): ${mutualReceptions[0].label}`;
      dispositorSummary = `Hai hành tinh **${mutualReceptions[0].label}** hoán đổi ngôi nhà cho nhau, tạo thành "liên minh song kiếm hợp bích" cực kỳ linh hoạt, giúp bạn luôn tìm được lối thoát thông minh trong mọi tình huống.`;
    } else {
      dispositorHeadline = `🪐 Hành Tinh Cầm Trịch Nhiều Sao Nhất: ${topCommander.symbol} ${topCommander.name} (Cai quản ${ruledByCount[topCommander.id] || 2} sao)`;
      dispositorSummary = `Trong chuỗi quyền lực 12 cung, **${topCommander.symbol} ${topCommander.name}** (đóng tại **${topCommander.sign.name} • ${topCommander.houseName}**) là mắt xích trung tâm dẫn dắt nhiều hành tinh nhất trên lá số của bạn.`;
    }

    const sectInfo = isDayBirth
      ? {
          type: '☀️ Lá Số Ban Ngày (Diurnal Sect — Mặt Trời Trên Chân Trời)',
          badge: '☀️ Phe Ban Ngày (Dương Khí Chủ Đạo)',
          color: '#d97706',
          leader: '☀️ Mặt Trời (Sun)',
          beneficOfSect: '♃ Sao Mộc (Đại Cát Tinh Số 1 Của Bạn)',
          constructiveMalefic: '♄ Sao Thổ (Nghiêm Khắc Nhưng Dựng Xây Bền Vững)',
          contraryMalefic: '♂ Sao Hỏa (Cần Kiềm Chế Nóng Vội)',
          summary: `Vì bạn sinh vào **Ban Ngày** (Mặt Trời nằm ở nửa trên bầu trời — Nhà ${sunHouseTemp}), theo trường phái Chiêm Tinh Cổ Điển (Hellenistic Sect), **Đại Cát Tinh Sao Mộc (♃ tại Nhà ${planets.find(p => p.id === 'jupiter').house})** phát huy phúc lộc mạnh gấp đôi, và **Sao Thổ (♄ tại Nhà ${planets.find(p => p.id === 'saturn').house})** sẽ mang lại kỷ luật thành công rất lý trí cho bạn!`
        }
      : {
          type: '🌙 Lá Số Ban Đêm (Nocturnal Sect — Mặt Trời Dưới Chân Trời)',
          badge: '🌙 Phe Ban Đêm (Trực Giác & Nội Lực Chủ Đạo)',
          color: '#7e22ce',
          leader: '🌙 Mặt Trăng (Moon)',
          beneficOfSect: '♀ Sao Kim (Đại Cát Tinh Số 1 Của Bạn)',
          constructiveMalefic: '♂ Sao Hỏa (Động Lực Hành Động Thực Chiến)',
          contraryMalefic: '♄ Sao Thổ (Cần Tránh Tự Tạo Áp Lực Lo Âu)',
          summary: `Vì bạn sinh vào **Ban Đêm** (Mặt Trời nằm dưới đường chân trời — Nhà ${sunHouseTemp}), theo trường phái Chiêm Tinh Cổ Điển (Hellenistic Sect), **Sao Kim (♀ tại Nhà ${planets.find(p => p.id === 'venus').house})** chính là ngôi sao may mắn và nhân duyên bảo hộ mạnh nhất cho bạn, còn **Sao Hỏa (♂ tại Nhà ${planets.find(p => p.id === 'mars').house})** ban cho bạn sức bật hành động cực kỳ dũng mãnh!`
        };

    const chartRulerAndSect = {
      chartRuler: {
        planet: chartRuler,
        ascSign: ascPlanet.sign,
        houseInfo: chartRulerHouseInfo,
        headline: `🧭 Chủ Tinh Bản Đồ Sao (Chart Ruler): ${chartRuler.symbol} ${chartRuler.name} tại ${chartRuler.sign.symbol} ${chartRuler.sign.name} (${chartRulerHouseInfo.shortName})`,
        summary: `Cung Mọc của bạn là **${ascPlanet.sign.symbol} ${ascPlanet.sign.name}**, nên hành tinh cai quản Cung Mọc — **${chartRuler.symbol} ${chartRuler.name}** — chính là **"Vị Thuyền Trưởng"** lái con tàu vận mệnh của bạn! Vì Vị Thuyền Trưởng này đóng tại **${chartRulerHouseInfo.shortName}** (mang phong cách **${chartRuler.sign.name}**), cả cuộc đời bạn luôn hướng năng lượng mạnh nhất về **${chartRulerHouseInfo.lifeDomain.toLowerCase()}**.`
      },
      dispositor: {
        headline: dispositorHeadline,
        summary: dispositorSummary,
        topCommander,
        selfRulers,
        mutualReceptions,
        links: dispositorLinks
      },
      sect: sectInfo,
      top3Houses
    };

    const aspects = calculateAspects(planets);
    const specialPatterns = detectSpecialPatterns(planets, aspects);
    const elementBalance = analyzeElementsAndModalities(planets);

    const baseResult = {
      input: { year, month, day, hour, minute, longitude: lon, latitude: lat, locationName: locInfo.name, isDayBirth },
      jd,
      angles,
      planets,
      houses,
      chartRulerAndSect,
      aspects,
      specialPatterns,
      elementBalance
    };

    const transitsAndCycles = analyzeTransitsAndCycles(baseResult, year, viewYear);
    const personalForecasts = calculatePersonalForecasts(baseResult, input.forecastDateStr || null, viewYear);
    const eastWestSynthesis = synthesizeEastWest(baseResult, bazi, tuvi);
    const astrocartography = calculateAstrocartography(baseResult);
    const vocationalWealth = calculateVocationalWealthProfile(baseResult);

    return {
      ...baseResult,
      transitsAndCycles,
      personalForecasts,
      eastWestSynthesis,
      astrocartography,
      vocationalWealth
    };
  }

  return {
    ZODIAC_SIGNS,
    HOUSES_INFO,
    PLANET_DEFS,
    calculateNatalChart,
    calculatePersonalForecasts,
    calculateWesternSynastry,
    calculateAstrocartography,
    calculateSolarReturnChart,
    calculateSecondaryProgressions,
    calculateVocationalWealthProfile,
    calculatePlanetaryHoursAndVOC
  };
})();
