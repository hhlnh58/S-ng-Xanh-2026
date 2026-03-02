





import { LevelInfo, User, Notification, DailyTask, EcoLocation } from './types';

export const BANNED_KEYWORDS = ['lừa đảo', 'chuyển khoản', 'ck', 'stk', 'ngân hàng', 'bank', 'sex', 'đm', 'vcl', 'cc'];

// 5 Pools for 5-day rotation cycle
export const TASK_POOLS: DailyTask[][] = [
  // Day 1: Social Interaction
  [
    { id: 'D1_WATER', actionType: 'WATER', label: 'Tưới cây hôm nay', gp: 25, target: 1, icon: 'fa-droplet', color: 'blue', linkTab: 'HOME' },
    { id: 'D1_LIKE', actionType: 'LIKE', label: 'Thả tim 3 bài viết', gp: 30, target: 3, icon: 'fa-heart', color: 'red', linkTab: 'SOCIAL' },
    { id: 'D1_COMMENT', actionType: 'COMMENT', label: 'Bình luận 1 bài viết', gp: 20, target: 1, icon: 'fa-comment', color: 'green', linkTab: 'SOCIAL' },
  ],
  // Day 2: Content Creation
  [
    { id: 'D2_WATER', actionType: 'WATER', label: 'Tưới cây hôm nay', gp: 25, target: 1, icon: 'fa-droplet', color: 'blue', linkTab: 'HOME' },
    { id: 'D2_POST', actionType: 'POST', label: 'Đăng 1 bài viết mới', gp: 50, target: 1, icon: 'fa-pen-to-square', color: 'purple', linkTab: 'SOCIAL' },
    { id: 'D2_SHARE', actionType: 'SHARE', label: 'Chia sẻ 1 bài viết', gp: 15, target: 1, icon: 'fa-share-nodes', color: 'orange', linkTab: 'SOCIAL' },
  ],
  // Day 3: Action & Map
  [
    { id: 'D3_WATER', actionType: 'WATER', label: 'Tưới cây hôm nay', gp: 25, target: 1, icon: 'fa-droplet', color: 'blue', linkTab: 'HOME' },
    { id: 'D3_REPORT', actionType: 'REPORT', label: 'Check-in/Báo cáo Map', gp: 40, target: 1, icon: 'fa-map-location-dot', color: 'red', linkTab: 'MAP' },
    { id: 'D3_LIKE', actionType: 'LIKE', label: 'Thả tim 5 bài viết', gp: 40, target: 5, icon: 'fa-heart', color: 'pink', linkTab: 'SOCIAL' },
  ],
  // Day 4: Market & Economy
  [
    { id: 'D4_WATER', actionType: 'WATER', label: 'Tưới cây hôm nay', gp: 25, target: 1, icon: 'fa-droplet', color: 'blue', linkTab: 'HOME' },
    { id: 'D4_BUY', actionType: 'BUY', label: 'Đổi 1 vật phẩm/quà', gp: 30, target: 1, icon: 'fa-bag-shopping', color: 'indigo', linkTab: 'MARKET' },
    { id: 'D4_COMMENT', actionType: 'COMMENT', label: 'Thảo luận 2 bài viết', gp: 30, target: 2, icon: 'fa-comments', color: 'green', linkTab: 'SOCIAL' },
  ],
  // Day 5: Mix
  [
    { id: 'D5_WATER', actionType: 'WATER', label: 'Tưới cây hôm nay', gp: 25, target: 1, icon: 'fa-droplet', color: 'blue', linkTab: 'HOME' },
    { id: 'D5_POST', actionType: 'POST', label: 'Đăng bài lan tỏa xanh', gp: 50, target: 1, icon: 'fa-camera', color: 'purple', linkTab: 'SOCIAL' },
    { id: 'D5_LIKE', actionType: 'LIKE', label: 'Ủng hộ 3 bài viết', gp: 30, target: 3, icon: 'fa-thumbs-up', color: 'blue', linkTab: 'SOCIAL' },
    { id: 'D5_REPORT', actionType: 'REPORT', label: 'Đóng góp bản đồ số', gp: 40, target: 1, icon: 'fa-location-dot', color: 'red', linkTab: 'MAP' },
  ],
];

export const LEVELS: LevelInfo[] = [
  { level: 1, name: 'Mầm Non', minPoints: 0, privilege: 'Tham gia cơ bản', description: 'Bắt đầu hành trình sống xanh của bạn.' },
  { level: 2, name: 'Cây Con', minPoints: 500, privilege: 'Mở khóa Chợ Xanh', description: 'Có thể dùng điểm đổi quà tại Chợ Xanh.' },
  { level: 3, name: 'Cây Xanh', minPoints: 1500, privilege: 'Báo cáo ô nhiễm', description: 'Được quyền báo cáo các điểm ô nhiễm trên bản đồ.' },
  { level: 4, name: 'Cây Lớn', minPoints: 3500, privilege: 'Thưởng +10% GP', description: 'Nhận thêm 10% điểm cho mỗi hành động xanh.' },
  { level: 5, name: 'Cây Đại Thụ', minPoints: 7000, privilege: 'Huy hiệu Bạc', description: 'Nhận huy hiệu Bạc và được ưu tiên duyệt bài.' },
  { level: 6, name: 'Chiến Binh Xanh', minPoints: 12000, privilege: 'Thưởng +20% GP', description: 'Nhận thêm 20% điểm cho mỗi hành động xanh.' },
  { level: 7, name: 'Người Truyền Lửa', minPoints: 20000, privilege: 'Đăng Story', description: 'Có quyền đăng tin nổi bật lên đầu trang cộng đồng.' },
  { level: 8, name: 'Đại Sứ Xanh', minPoints: 35000, privilege: 'Tạo Sự Kiện', description: 'Được quyền tạo các sự kiện nhỏ cho đơn vị.' },
  { level: 9, name: 'Vệ Binh Trái Đất', minPoints: 60000, privilege: 'Huy hiệu Vàng', description: 'Thành viên nòng cốt với huy hiệu Vàng danh giá.' },
  { level: 10, name: 'Huyền Thoại Xanh', minPoints: 100000, privilege: 'Đặc quyền Tối Thượng', description: 'Trở thành cố vấn chiến lược cho các chiến dịch xanh cấp Thành phố.' },
];

export const MOCK_USERS: Partial<User>[] = [
  { id: 'u-201', name: 'Trần Thị Mai', unit: 'Quận Đoàn 1', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mai', level: 5, badges: ['Chiến binh'], phone: '0912345678', rating: 4.8, reviewCount: 12 },
  { id: 'u-202', name: 'Lê Văn Phúc', unit: 'ĐH Bách Khoa', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Phuc', level: 3, badges: [], phone: '0987654321', rating: 0, reviewCount: 0 },
  { id: 'u-203', name: 'Nguyễn Hoàng Nam', unit: 'Thủ Đức', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Nam', level: 8, badges: ['Đại sứ'], phone: '0901122334', rating: 5.0, reviewCount: 5 },
  { id: 'u-204', name: 'Phạm Thu Hà', unit: 'Quận Đoàn 3', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ha', level: 2, badges: [], phone: '0977889900', rating: 3.5, reviewCount: 2 },
  { id: 'u-205', name: 'Võ Minh Trí', unit: 'ĐH Kinh Tế', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Tri', level: 6, badges: ['Vệ binh'], phone: '0933445566', rating: 4.2, reviewCount: 8 },
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 'n1', type: 'VIOLATION', title: 'Cảnh báo vi phạm', content: 'Bài viết của bạn đã bị gỡ do chứa từ khóa không phù hợp với tiêu chuẩn cộng đồng.', timestamp: Date.now() - 3600000, isRead: false,
    meta: { actionLabel: 'Xem quy định' }
  },
  {
    id: 'n2', type: 'SYSTEM', title: 'Duyệt bài thành công', content: 'Bài viết "Chủ nhật xanh" của bạn đã được duyệt và cộng 50 GP.', timestamp: Date.now() - 7200000, isRead: true,
  },
  {
    id: 'n3', type: 'FRIEND_REQ', title: 'Lời mời kết bạn', content: 'Lê Văn Phúc muốn kết bạn với bạn.', timestamp: Date.now() - 10800000, isRead: false, relatedId: 'u-202',
    meta: { avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Phuc' }
  },
  {
    id: 'n4', type: 'REMINDER', title: 'Nhắc lịch sự kiện', content: 'Sự kiện "Dọn rác Kênh 19/5" sẽ diễn ra vào 07:00 sáng mai.', timestamp: Date.now() - 86400000, isRead: true,
  },
  {
    id: 'n5', type: 'INTERACTION', title: 'Tương tác mới', content: 'Trần Thị Mai đã bình luận vào bài viết của bạn.', timestamp: Date.now() - 90000000, isRead: true,
    meta: { avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mai' }
  }
];

export const QUIZ_QUESTIONS = [
  { q: "Rác thải nhựa mất khoảng bao lâu để phân hủy hoàn toàn?", options: ["10 năm", "100 năm", "450 - 1000 năm", "Vĩnh viễn"], a: 2 },
  { q: "Loại rác nào sau đây CÓ THỂ tái chế?", options: ["Hộp xốp đựng cơm", "Chai nhựa PET", "Tã bỉm", "Khăn giấy bẩn"], a: 1 },
  { q: "Ngày Môi trường Thế giới là ngày nào?", options: ["22/04", "05/06", "26/03", "20/11"], a: 1 },
];

export const MOCK_LOCATIONS = [
  { name: 'Phố đi bộ Nguyễn Huệ', address: 'Đường Nguyễn Huệ, Bến Nghé, Quận 1, TP.HCM', coords: [10.7741, 106.7037] },
  { name: 'Công viên Tao Đàn', address: 'Đường Trương Định, Phường 6, Quận 1, TP.HCM', coords: [10.7761, 106.6924] },
  { name: 'Dinh Độc Lập', address: '135 Nam Kỳ Khởi Nghĩa, Bến Thành, Quận 1, TP.HCM', coords: [10.7770, 106.6954] },
  { name: 'Nhà thờ Đức Bà', address: '01 Công xã Paris, Bến Nghé, Quận 1, TP.HCM', coords: [10.7797, 106.6990] },
  { name: 'Bưu điện Thành phố', address: '02 Công xã Paris, Bến Nghé, Quận 1, TP.HCM', coords: [10.7798, 106.6999] },
  { name: 'Hồ Con Rùa', address: 'Vòng xoay Công trường Quốc tế, Quận 3, TP.HCM', coords: [10.7826, 106.6960] },
  { name: 'Bảo tàng Chứng tích Chiến tranh', address: '28 Võ Văn Tần, Phường 6, Quận 3, TP.HCM', coords: [10.7794, 106.6922] },
  { name: 'Landmark 81', address: '720A Điện Biên Phủ, Phường 22, Bình Thạnh, TP.HCM', coords: [10.7950, 106.7219] },
  { name: 'Khu du lịch Văn Thánh', address: '48/10 Điện Biên Phủ, Phường 22, Bình Thạnh, TP.HCM', coords: [10.7978, 106.7143] },
];

export const MOCK_ECO_LOCATIONS: EcoLocation[] = [
  { 
    id: 'el-1', name: 'Điểm thu hồi pin VinMart', type: 'BATTERY', address: '72 Lê Thánh Tôn, Bến Nghé, Quận 1', 
    coordinates: [10.7765, 106.7015], status: 'VERIFIED', description: 'Thùng thu hồi pin cũ đặt ngay cửa ra vào siêu thị.',
    verifiedBy: ['u-101', 'u-201', 'u-202', 'u-203', 'u-204', 'u-205', 'u-901', 'u-902', 'u-903', 'u-904'], reviews: [], averageRating: 5
  },
  { 
    id: 'el-2', name: 'Tủ quần áo 0 đồng', type: 'CLOTHES', address: '15 Nguyễn Thị Minh Khai, Đa Kao, Quận 1', 
    coordinates: [10.7880, 106.7005], status: 'VERIFIED', description: 'Nhận quyên góp quần áo sạch cho người nghèo.',
    verifiedBy: ['u-101', 'u-201', 'u-202', 'u-203', 'u-204', 'u-205', 'u-901', 'u-902', 'u-903', 'u-904'], reviews: [], averageRating: 4.5
  },
  { 
    id: 'el-3', name: 'Trạm Refill Nước', type: 'REFILL', address: 'Công viên 30/4, Quận 1', 
    coordinates: [10.7785, 106.6980], status: 'VERIFIED', description: 'Máy lọc nước uống miễn phí. Vui lòng mang bình cá nhân.',
    verifiedBy: ['u-101', 'u-201', 'u-202', 'u-203', 'u-204', 'u-205', 'u-901', 'u-902', 'u-903', 'u-904'], reviews: [], averageRating: 4.8
  },
  { 
    id: 'el-4', name: 'Vựa Ve Chai Chú Bảy', type: 'SCRAP', address: 'Hẻm 123 Võ Văn Tần, Quận 3', 
    coordinates: [10.7750, 106.6890], status: 'VERIFIED', description: 'Thu mua giấy, nhựa, kim loại giá cao. Mở cửa 8h-17h.',
    verifiedBy: ['u-101', 'u-201', 'u-202', 'u-203', 'u-204', 'u-205', 'u-901', 'u-902', 'u-903', 'u-904'], reviews: [], averageRating: 4.2
  },
  { 
    id: 'el-5', name: 'Nhà Vệ Sinh Công Cộng (5 Sao)', type: 'TOILET', address: 'Công viên Tao Đàn (Cổng CMT8)', 
    coordinates: [10.7745, 106.6915], status: 'VERIFIED', description: 'Sạch sẽ, miễn phí, có lối đi cho người khuyết tật.',
    verifiedBy: ['u-101', 'u-201', 'u-202', 'u-203', 'u-204', 'u-205', 'u-901', 'u-902', 'u-903', 'u-904'], reviews: [], averageRating: 4.7
  },
  { 
    id: 'el-6', name: 'Thùng rác phân loại 3 ngăn', type: 'TRASH_BIN', address: 'Phố đi bộ Nguyễn Huệ', 
    coordinates: [10.7735, 106.7045], status: 'VERIFIED', description: 'Vui lòng phân loại rác Hữu cơ - Tái chế - Còn lại.',
    verifiedBy: ['u-101', 'u-201', 'u-202', 'u-203', 'u-204', 'u-205', 'u-901', 'u-902', 'u-903', 'u-904'], reviews: [], averageRating: 3.5
  }
];