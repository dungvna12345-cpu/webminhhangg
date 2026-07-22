export type Artwork = {
  id: number;
  title: string;
  category: string;
  year: string;
  price: string;
  description: string;
  palette: string;
  featured?: boolean;
};

export type SiteData = {
  designerName: string;
  eyebrow: string;
  headline: string;
  intro: string;
  about: string;
  zalo: string;
  instagram: string;
  location: string;
  artworks: Artwork[];
};

export const defaultData: SiteData = {
  designerName: "Minh Hằng Studio",
  eyebrow: "Independent graphic designer · Saigon",
  headline: "Thiết kế để căn phòng có một nhịp điệu riêng.",
  intro: "Poster giới hạn, nhận diện thương hiệu và những thử nghiệm thị giác được tạo ra giữa Sài Gòn — dành cho những không gian không muốn giống ai.",
  about: "Tôi tin một thiết kế tốt không chỉ lấp đầy khoảng trống. Nó mở ra một cuộc trò chuyện. Mỗi tác phẩm được xây dựng từ màu sắc, cấu trúc và một chút bất ngờ có chủ ý.",
  zalo: "84901234567",
  instagram: "@minhhang.studio",
  location: "Saigon, Vietnam",
  artworks: [
    { id: 1, title: "Sau Cơn Mưa", category: "Abstract", year: "2026", price: "890.000đ", description: "Một nghiên cứu về các lớp màu ẩm, ánh sáng sau mưa và nhịp chuyển động rất chậm của thành phố.", palette: "rain", featured: true },
    { id: 2, title: "Nắng Xiên", category: "Geometric", year: "2026", price: "720.000đ", description: "Các mặt phẳng ấm giao nhau như nắng cuối ngày trượt qua ô cửa.", palette: "sun" },
    { id: 3, title: "Night Bloom", category: "Typography", year: "2025", price: "650.000đ", description: "Typography cô đặc, tương phản cao và một bông hoa chỉ nở khi thành phố lên đèn.", palette: "night" },
    { id: 4, title: "Dòng Chảy 02", category: "Abstract", year: "2025", price: "790.000đ", description: "Màu cobalt và những đường cong liên tục tạo cảm giác vừa tĩnh vừa chuyển động.", palette: "flow" },
    { id: 5, title: "Sài Gòn 5:42", category: "Urban", year: "2026", price: "950.000đ", description: "Một lát cắt đô thị trước giờ cao điểm, khi mọi bảng hiệu vẫn còn đang ngái ngủ.", palette: "city", featured: true },
    { id: 6, title: "Soft Signal", category: "Geometric", year: "2025", price: "680.000đ", description: "Tín hiệu mềm từ các vòng tròn, khoảng âm và bảng màu dịu hơn thường lệ.", palette: "soft" },
  ],
};
