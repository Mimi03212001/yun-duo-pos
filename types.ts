
export enum Category {
  TOP = '上衣',
  PANTS = '褲子',
  SET = '套裝',
  ACCESSORIES = '配件',
  SKIRT = '裙子',
  BODYSUIT = '包屁衣',
  OTHER = '其他'
}

export type Size = 
  | '70cm' | '80cm' | '90cm' | '100cm' | '110cm' | '120cm' | '130cm'
  | '6m' | '12m' | '18m'
  | 'S' | 'M' | 'L' | 'XL'
  | 'BS' | 'BM';

export interface Product {
  id: string;
  name: string;
  category: Category;
  color: string;
  costKRW: number;      // 批價韓幣
  exchangeRate: number; // 匯率
  otherCost: number;    // 其他成本 (台幣)
  margin: number;       // 毛利率
  imageUrl?: string;
  inventory: Partial<Record<Size, number>>; // 各尺寸庫存
}

export interface Member {
  id: string;
  parentName: string;
  phone: string;
  childBirthday: string;
  shippingAddress?: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  size: Size;
  priceTWD: number;
  quantity: number;
  costTWD: number;
}

export type OrderStatus = 'preorder' | 'instock' | 'pending' | 'shipped' | 'cancelled';

export interface Order {
  id: string;
  timestamp: number;
  items: OrderItem[];
  totalAmount: number;
  totalProfit: number;
  discount?: number; // 優惠活動折扣
  shippingFee?: number; // 運費
  memberId?: string;
  status: OrderStatus;
  shippingMethod?: string;
  shippingAddress?: string;
  note?: string; // 備註欄位
}

export type ExpenseCategory = '房租' | '水電' | '薪資' | '行銷' | '雜費' | '其他' | '進貨成本' | '平台抽成';

export interface Expense {
  id: string;
  timestamp: number;
  category: ExpenseCategory;
  amount: number;
  note: string;
}

export interface POSState {
  products: Product[];
  members: Member[];
  orders: Order[];
  expenses: Expense[];
  exchangeRate: number;
}
