export type Artwork = {
  id: number;
  title: string;
  titleEn?: string;
  category: string;
  categoryEn?: string;
  year: string;
  price: string;
  numericPrice: number;
  description: string;
  descriptionEn?: string;
  palette: string;
  imageUrl?: string;
  badge?: string;
  sizes: string[];
  frames: string[];
  edition: string;
  inStock: boolean;
  featured?: boolean;
  published?: boolean;
};

export type Testimonial = { quote: string; quoteEn?: string; name: string; role: string; roleEn?: string };
export type Faq = { question: string; questionEn?: string; answer: string; answerEn?: string };

export type SiteData = {
  designerName: string;
  eyebrow: string;
  eyebrowEn?: string;
  headline: string;
  headlineEn?: string;
  intro: string;
  introEn?: string;
  about: string;
  aboutEn?: string;
  announcement: string;
  announcementEn?: string;
  zalo: string;
  email: string;
  instagram: string;
  location: string;
  locationEn?: string;
  accent: string;
  artworks: Artwork[];
  testimonials: Testimonial[];
  faqs: Faq[];
};

export const defaultData: SiteData = {
  designerName: "Minh Hằng Studio",
  eyebrow: "Independent designer — Sài Gòn",
  eyebrowEn: "Independent designer — Saigon",
  headline: "Objects for walls. Ideas for living.",
  headlineEn: "Objects for walls. Ideas for living.",
  intro: "Poster giới hạn, art print và những thử nghiệm thị giác được tạo ra để biến một bức tường trống thành điểm bắt đầu của cuộc trò chuyện.",
  introEn: "Limited posters, art prints and visual experiments made to turn an empty wall into the beginning of a conversation.",
  about: "Minh Hằng là graphic designer độc lập tại Sài Gòn. Studio làm việc ở giao điểm của màu sắc, hình học và văn hóa thị giác đương đại — với những tác phẩm đủ táo bạo để được chú ý, đủ tinh tế để sống cùng mỗi ngày.",
  aboutEn: "Minh Hằng is an independent graphic designer in Saigon. The studio works where colour, geometry and contemporary visual culture meet — making pieces bold enough to be noticed and nuanced enough to live with every day.",
  announcement: "NEW DROP 07/26 · MIỄN PHÍ GIAO HÀNG ĐƠN TỪ 1.500.000Đ",
  announcementEn: "NEW DROP 07/26 · FREE SHIPPING ON ORDERS OVER 1,500,000 VND",
  zalo: "84901234567",
  email: "hello@minhhang.studio",
  instagram: "@minhhang.studio",
  location: "Sài Gòn, Việt Nam",
  locationEn: "Saigon, Vietnam",
  accent: "#d9ff36",
  artworks: [
    { id: 1, title: "Sau Cơn Mưa", category: "Abstract", year: "2026", price: "890.000đ", numericPrice: 890000, description: "Một nghiên cứu về những lớp màu ẩm, ánh sáng sau mưa và nhịp chuyển động rất chậm của thành phố.", palette: "rain", badge: "Bestseller", sizes: ["A3", "A2", "50×70"], frames: ["Không khung", "Gỗ sồi", "Đen"], edition: "Edition of 50", inStock: true, featured: true, published: true },
    { id: 2, title: "Nắng Xiên", category: "Geometric", year: "2026", price: "720.000đ", numericPrice: 720000, description: "Các mặt phẳng ấm giao nhau như nắng cuối ngày trượt qua ô cửa.", palette: "sun", badge: "New", sizes: ["A3", "A2"], frames: ["Không khung", "Gỗ sồi"], edition: "Open edition", inStock: true, published: true },
    { id: 3, title: "Night Bloom", category: "Typography", year: "2025", price: "650.000đ", numericPrice: 650000, description: "Typography cô đặc, tương phản cao và một bông hoa chỉ nở khi thành phố lên đèn.", palette: "night", sizes: ["A3", "A2"], frames: ["Không khung", "Đen"], edition: "Edition of 75", inStock: true, published: true },
    { id: 4, title: "Dòng Chảy 02", category: "Abstract", year: "2025", price: "790.000đ", numericPrice: 790000, description: "Cobalt và những đường cong liên tục tạo cảm giác vừa tĩnh vừa chuyển động.", palette: "flow", sizes: ["A2", "50×70"], frames: ["Không khung", "Trắng", "Đen"], edition: "Edition of 40", inStock: true, published: true },
    { id: 5, title: "Sài Gòn 5:42", category: "Urban", year: "2026", price: "950.000đ", numericPrice: 950000, description: "Một lát cắt đô thị trước giờ cao điểm, khi mọi bảng hiệu vẫn còn đang ngái ngủ.", palette: "city", badge: "Studio pick", sizes: ["A2", "50×70", "70×100"], frames: ["Không khung", "Gỗ sồi", "Đen"], edition: "Edition of 30", inStock: true, featured: true, published: true },
    { id: 6, title: "Soft Signal", category: "Geometric", year: "2025", price: "680.000đ", numericPrice: 680000, description: "Tín hiệu mềm từ các vòng tròn, khoảng âm và bảng màu dịu hơn thường lệ.", palette: "soft", sizes: ["A3", "A2"], frames: ["Không khung", "Trắng"], edition: "Open edition", inStock: false, published: true },
  ],
  testimonials: [
    { quote: "Tác phẩm đẹp hơn cả trên màn hình. Màu in rất sâu và cách đóng gói cực kỳ chỉn chu.", name: "Linh N.", role: "Khách hàng · Hà Nội" },
    { quote: "Hằng hiểu không gian của mình ngay từ vài tấm ảnh và tư vấn size chuẩn đến bất ngờ.", name: "Quang P.", role: "Creative Director · Sài Gòn" },
    { quote: "Một trong số ít studio Việt có ngôn ngữ thị giác thật sự riêng.", name: "An House", role: "Interior Studio · Đà Nẵng" },
  ],
  faqs: [
    { question: "Print được in trên chất liệu gì?", answer: "Giấy mỹ thuật không axit 230gsm, in pigment archival cho màu sắc bền và bề mặt lì tinh tế." },
    { question: "Bao lâu tôi nhận được hàng?", answer: "Đơn không khung giao trong 2–4 ngày; đơn có khung cần 5–8 ngày để hoàn thiện thủ công." },
    { question: "Có nhận thiết kế riêng không?", answer: "Có. Studio nhận commission poster, artwork cho không gian và dự án nhận diện chọn lọc." },
  ],
};

export function normalizeSiteData(value: unknown): SiteData {
  const input = value && typeof value === "object" ? value as Partial<SiteData> : {};
  const incomingArtworks = Array.isArray(input.artworks) ? input.artworks : defaultData.artworks;
  const artworks = incomingArtworks.map((item, index) => {
    const legacy = item as Partial<Artwork>;
    const base = defaultData.artworks.find(a => a.id === legacy.id) || defaultData.artworks[index % defaultData.artworks.length];
    const numericFromLabel = Number(String(legacy.price || base.price).replace(/\D/g, "")) || base.numericPrice;
    return {
      ...base,
      ...legacy,
      numericPrice: legacy.numericPrice ?? numericFromLabel,
      sizes: Array.isArray(legacy.sizes) && legacy.sizes.length ? legacy.sizes : base.sizes,
      frames: Array.isArray(legacy.frames) && legacy.frames.length ? legacy.frames : base.frames,
      edition: legacy.edition || base.edition,
      inStock: legacy.inStock ?? true,
      published: legacy.published ?? true,
    };
  });
  return {
    ...defaultData,
    ...input,
    artworks,
    testimonials: Array.isArray(input.testimonials) && input.testimonials.length ? input.testimonials : defaultData.testimonials,
    faqs: Array.isArray(input.faqs) && input.faqs.length ? input.faqs : defaultData.faqs,
  };
}
