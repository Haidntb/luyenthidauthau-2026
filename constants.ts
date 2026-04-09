import { QuestionData } from "./types";

// Base set of questions (User requested at least 5)
export const MOCK_DATA_SOURCE: QuestionData[] = [
  {
    id: 1,
    question: "Trường hợp nào sau đây bắt buộc phải lựa chọn nhà thầu theo quy định tại Luật Đấu thầu?",
    options: [
      "Gói thầu thuộc dự án sử dụng vốn ngân sách nhà nước của cơ quan nhà nước",
      "Lựa chọn nhà thầu của doanh nghiệp nhà nước không sử dụng vốn ngân sách nhà nước",
      "Lựa chọn nhà thầu của đơn vị sự nghiệp công lập tự bảo đảm chi thường xuyên không sử dụng ngân sách nhà nước",
      "Việc thuê, mua, thuê mua nhà, trụ sở, tài sản gắn liền với đất"
    ],
    answer: 0, // a
    topic: "Phạm vi & Đối tượng áp dụng",
  },
  {
    id: 2,
    question: "Chọn phương án đúng về phạm vi điều chỉnh của Luật Đấu thầu?",
    options: [
      "Quy định về quản lý nhà nước đối với hoạt động đấu thầu",
      "Quy định về thẩm quyền và trách nhiệm của các cơ quan, tổ chức, cá nhân trong hoạt động đấu thầu",
      "Quy định về hoạt động lựa chọn nhà thầu thực hiện gói thầu, hoạt động lựa chọn nhà đầu tư thực hiện dự án đầu tư kinh doanh",
      "Tất cả phương án trên đều đúng"
    ],
    answer: 3, // d
    topic: "Phạm vi & Đối tượng áp dụng",
  },
  {
    id: 3,
    question: "Trường hợp nào sau đây không thuộc đối tượng áp dụng của Luật Đấu thầu?",
    options: [
      "Gói thầu mua thuốc, hoá chất, vật tư xét nghiệm sử dụng nguồn ngân sách nhà nước của bệnh viện công lập A",
      "Gói thầu xây dựng đường giao thông sử dụng vốn đầu tư công do Ban Quản lý dự án đầu tư xây dựng công trình tỉnh A làm chủ đầu tư",
      "Gói thầu mua sắm trang thiết bị làm việc sử dụng vốn nhà nước của Văn phòng UBND tỉnh A",
      "Hoạt động mua phần mềm kế toán của hộ kinh doanh cá thể"
    ],
    answer: 3, // d
    topic: "Phạm vi & Đối tượng áp dụng",
  },
  {
    id: 4,
    question: "Theo quy định pháp luật về đấu thầu, gói thầu nào là gói thầu cung cấp dịch vụ tư vấn?",
    options: [
      "Thiết kế và cung cấp hệ thống xử lý nước thải",
      "Gói thầu lập nhiệm vụ quy hoạch vùng",
      "Gói thầu quảng cáo trên nền tảng xã hội và phát sóng trên VTV",
      "Gói thầu mua phần mềm kế toán MISA"
    ],
    answer: 1, // b
    topic: "Phân loại gói thầu",
  },
  {
    id: 5,
    question: "Theo quy định pháp luật về đấu thầu, gói thầu nào là gói thầu cung cấp dịch vụ phi tư vấn?",
    options: [
      "Gói thầu in sổ công tác của tỉnh A",
      "Gói thầu thuê kiểm toán dự án",
      "Gói thầu mua phần mềm kế toán hỗ trợ doanh nghiệp khởi nghiệp sáng tạo, doanh nghiệp nhỏ do phụ nữ làm chủ",
      "Gói thầu xây dựng trụ sở làm việc của tỉnh A"
    ],
    answer: 0, // a
    topic: "Phân loại gói thầu",
  }
];

export const MOCK_TOPICS = ["Phạm vi & Đối tượng áp dụng", "Phân loại gói thầu"];

export const TOPIC_DESCRIPTIONS: Record<string, string> = {
  "CHUYÊN ĐỀ 1: QUY ĐỊNH CHUNG": "Phạm vi điều chỉnh, đối tượng áp dụng, nguyên tắc đấu thầu, phân loại gói thầu và các khái niệm cơ bản trong Luật Đấu thầu.",
  "CHUYÊN ĐỀ 2: KẾ HOẠCH LCNT, HÌNH THỨC LCNT": "Lập kế hoạch lựa chọn nhà thầu, các hình thức và phương thức lựa chọn nhà thầu, điều kiện áp dụng từng hình thức.",
  "CHUYÊN ĐỀ 3: ĐẤU THẦU QUA MẠNG": "Hệ thống mạng đấu thầu quốc gia, quy trình và các bước thực hiện đấu thầu trực tuyến.",
  "CHUYÊN ĐỀ 4: QUY TRÌNH LCNT_LẬP HSMT": "Quy trình lựa chọn nhà thầu, yêu cầu và nội dung lập hồ sơ mời thầu, tiêu chí đánh giá.",
  "CHUYÊN ĐỀ 5: QUY TRÌNH LCNT_ĐÁNH GIÁ HSDT": "Đánh giá hồ sơ dự thầu, xét duyệt kết quả lựa chọn nhà thầu, thương thảo và ký kết hợp đồng.",
  "CHUYÊN ĐỀ 6: MSTT, HỢP ĐỒNG": "Mua sắm tập trung, quản lý thực hiện hợp đồng, điều chỉnh hợp đồng, thanh toán và quyết toán.",
  "CHUYÊN ĐỀ 7: TÌNH HUỐNG": "Các tình huống thực tế trong đấu thầu, cách xử lý vi phạm và các vướng mắc phổ biến.",
  "CHUYÊN ĐỀ 8: KIỂM TRA, GS, XLKN_": "Kiểm tra, giám sát hoạt động đấu thầu, xử lý kiến nghị trong đấu thầu, trách nhiệm các bên.",
  "NỘI DUNG KHÁC: HIỆP ĐỊNH": "Đấu thầu theo hiệp định quốc tế, các cam kết WTO và FTA liên quan đến mua sắm chính phủ.",
};

export const TOTAL_QUESTIONS = 70;
export const QUIZ_DURATION_MINUTES = 60;
export const QUIZ_DURATION_SECONDS = QUIZ_DURATION_MINUTES * 60;
export const QUESTIONS_PER_TOPIC = 30; // tối đa số câu cho thi theo chủ đề
export const SECONDS_PER_QUESTION = 60; // 1 phút/câu