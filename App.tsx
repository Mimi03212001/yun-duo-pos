
import React, { useState } from 'react';
import { 
  PlusSquare, 
  Package, 
  BarChart3, 
  Users, 
  Truck,
  Calculator,
  Cloud
} from 'lucide-react';
import { Product, Member, Order, Category, POSState, OrderStatus, Expense } from './types';
import { INITIAL_EXCHANGE_RATE } from './constants';
import CheckoutView from './components/CheckoutView';
import InventoryView from './components/InventoryView';
import ReportView from './components/ReportView';
import MemberView from './components/MemberView';
import AccountingView from './components/AccountingView';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'checkout' | 'inventory' | 'reports' | 'members' | 'accounting'>('checkout');
  const [state, setState] = useState<POSState>({
    products: [
      {
        id: '1',
        name: '小熊刺繡上衣',
        category: Category.TOP,
        color: '米色',
        costKRW: 12000,
        exchangeRate: 34,
        otherCost: 50,
        margin: 0.6,
        inventory: { '90cm': 10, '100cm': 5, '110cm': 2 },
        imageUrl: 'https://picsum.photos/seed/bear/200'
      },
      {
        id: '2',
        name: '點點包屁衣',
        category: Category.BODYSUIT,
        color: '粉紅',
        costKRW: 8000,
        exchangeRate: 34,
        otherCost: 30,
        margin: 0.5,
        inventory: { '6m': 8, '12m': 12 },
        imageUrl: 'https://picsum.photos/seed/dots/200'
      }
    ],
    members: [
      { id: 'm1', parentName: '林曉美', phone: '0912345678', childBirthday: '2022-05-15', shippingAddress: '台北市大安區忠孝東路' }
    ],
    orders: [],
    expenses: [],
    exchangeRate: INITIAL_EXCHANGE_RATE
  });

  const addOrder = (order: Order) => {
    setState(prev => ({
      ...prev,
      orders: [order, ...prev.orders],
      products: prev.products.map(p => {
        const itemsForThisProduct = order.items.filter(oi => oi.productId === p.id);
        if (itemsForThisProduct.length > 0) {
          const newInventory = { ...p.inventory };
          itemsForThisProduct.forEach(item => {
            const currentStock = newInventory[item.size] || 0;
            newInventory[item.size] = currentStock - item.quantity;
          });
          return { ...p, inventory: newInventory };
        }
        return p;
      })
    }));
  };

  const updateOrder = (updatedOrder: Order) => {
    setState(prev => ({
      ...prev,
      orders: prev.orders.map(o => o.id === updatedOrder.id ? updatedOrder : o)
    }));
  };

  const addExpense = (expense: Expense) => {
    setState(prev => ({
      ...prev,
      expenses: [expense, ...prev.expenses]
    }));
  };

  const deleteExpense = (id: string) => {
    setState(prev => ({
      ...prev,
      expenses: prev.expenses.filter(e => e.id !== id)
    }));
  };

  const updateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    setState(prev => ({
      ...prev,
      orders: prev.orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o)
    }));
  };

  const deleteOrder = (orderId: string) => {
    if (window.confirm('確定要刪除此訂單嗎？刪除後無法復原。')) {
      setState(prev => ({
        ...prev,
        orders: prev.orders.filter(o => o.id !== orderId)
      }));
    }
  };

  const updateInventory = (updatedProducts: Product[]) => {
    setState(prev => ({ ...prev, products: updatedProducts }));
  };

  const addMember = (member: Member) => {
    setState(prev => ({ ...prev, members: [...prev.members, member] }));
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-[#D2E9FF] text-gray-800 overflow-hidden font-sans">
      <nav className="w-full md:w-24 lg:w-32 bg-white shadow-2xl flex flex-row md:flex-col items-center py-6 px-2 space-x-2 md:space-x-0 md:space-y-8 z-10 border-r border-blue-100/50">
        <div className="flex flex-col items-center mb-0 md:mb-4">
          <div className="w-14 h-14 bg-[#97CBFF] rounded-[22px] flex items-center justify-center text-white shadow-lg shadow-blue-400/30 mb-2">
            <Cloud size={32} strokeWidth={2.5} />
          </div>
          <span className="text-[10px] font-black text-[#97CBFF] hidden md:block text-center px-1 leading-tight uppercase tracking-tighter">昀朵童裝<br/>管理系統</span>
        </div>

        <div className="flex flex-row md:flex-col gap-2 md:gap-4 flex-1 items-center w-full">
          {[
            { id: 'checkout', icon: <PlusSquare size={26} />, label: '結帳' },
            { id: 'inventory', icon: <Package size={26} />, label: '庫存' },
            { id: 'reports', icon: <BarChart3 size={26} />, label: '報表' },
            { id: 'accounting', icon: <Calculator size={26} />, label: '記帳' },
            { id: 'members', icon: <Users size={26} />, label: '會員' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`flex flex-col items-center justify-center p-3 rounded-[24px] transition-all w-full max-w-[80px] group ${
                activeTab === item.id 
                  ? 'bg-[#97CBFF] text-white shadow-xl shadow-blue-400/30 scale-105' 
                  : 'text-gray-300 hover:bg-blue-50 hover:text-[#97CBFF]'
              }`}
            >
              {item.icon}
              <span className={`text-[10px] mt-1 font-black whitespace-nowrap ${activeTab === item.id ? 'opacity-100' : 'opacity-40 group-hover:opacity-100'}`}>{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-white/50 backdrop-blur-sm">
        <div className="flex-1 p-6 md:p-10 overflow-y-auto custom-scrollbar">
          {activeTab === 'checkout' && (
            <CheckoutView 
              products={state.products} 
              members={state.members}
              onCompleteOrder={addOrder} 
            />
          )}
          {activeTab === 'inventory' && (
            <InventoryView 
              products={state.products} 
              onUpdateProducts={updateInventory} 
            />
          )}
          {activeTab === 'reports' && (
            <ReportView 
              orders={state.orders} 
              onUpdateStatus={updateOrderStatus} 
              onDeleteOrder={deleteOrder}
              onUpdateOrder={updateOrder}
            />
          )}
          {activeTab === 'accounting' && (
            <AccountingView 
              orders={state.orders}
              expenses={state.expenses}
              onAddExpense={addExpense}
              onDeleteExpense={deleteExpense}
            />
          )}
          {activeTab === 'members' && (
            <MemberView 
              members={state.members} 
              onAddMember={addMember} 
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
