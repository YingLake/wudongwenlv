// ============================================================
// 类型定义 — 住宿预订模块（第3组）
// ============================================================

/** 统一响应格式 */
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

/** 分页数据结构 */
export interface PaginatedData<T = any> {
  total: number;
  page: number;
  pageSize: number;
  list: T[];
}

/** 民宿 */
export interface Homestay {
  id: number;
  name: string;
  description: string;
  address: string;
  coverImage: string;
  images: string;
  phone: string;
  starRating: number;
  status: number;
  amenities: Record<string, boolean>;
  roomTypes?: RoomType[];
  checkinInfos?: CheckinInfo[];
  createdAt: string;
  updatedAt: string;
}

/** 房型 */
export interface RoomType {
  id: number;
  homestayId: number;
  name: string;
  description: string;
  coverImage: string;
  maxGuests: number;
  bedType: string;
  basePrice: number;
  area: number;
  quantity: number;
  amenities: string[];
  homestay?: Homestay;
  createdAt: string;
  updatedAt: string;
}

/** 房态日历 */
export interface RoomCalendar {
  id: number;
  roomTypeId: number;
  date: string;
  stock: number;
  price: number;
  isBooked: number;
}

/** 入住须知 */
export interface CheckinInfo {
  id: number;
  homestayId: number;
  content: string;
  checkinTime: string;
  checkoutTime: string;
  cancellationPolicy: string;
  otherRules: Record<string, any>;
}

/** 订单 */
export interface Order {
  id: number;
  orderNo: string;
  userId: number;
  homestayId: number;
  roomTypeId: number;
  homestayName: string;
  roomTypeName: string;
  checkinDate: string;
  checkoutDate: string;
  guests: number;
  nights: number;
  totalPrice: number;
  status: OrderStatus;
  cancellationPolicy: string;
  remark: string;
  createdAt: string;
  updatedAt: string;
}

/** 订单状态 */
export type OrderStatus =
  | 'pending'      // 待支付
  | 'confirmed'    // 已确认
  | 'checked_in'   // 已入住
  | 'checked_out'  // 已离店
  | 'cancelled'    // 已取消
  | 'refunded';    // 已退款

/** 用户信息 */
export interface User {
  id: number;
  username: string;
  nickname: string;
  avatar: string;
  role: string;
}

/** 登录响应 */
export interface LoginResult {
  token: string;
  user: User;
}
