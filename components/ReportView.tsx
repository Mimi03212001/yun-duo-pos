
import React, { useState } from 'react';
import { Package, Truck, Clock, AlertCircle, FileText, ShoppingBag, CheckCircle, Tag, Trash2, TrendingUp, DollarSign, Wallet, Edit3, X, Save, Minus, Plus, TicketPercent, StickyNote } from 'lucide-react';
import { Order, OrderStatus, OrderItem } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

interface ReportViewProps {
  orders: Order[];
  onUpdateStatus?: (orderId: string, status: OrderStatus) => void;
  onDeleteOrder?: (orderId: string) => void;
  onUpdateOrder?: (order: Order) => void;
}

const ReportView: React.FC<ReportViewProps> = ({ orders, onUpdateStatus, onDeleteOrder, onUpdateOrder }) => {
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);

  // 核心邏輯：過濾掉「已取消」的訂單
  const activeOrders = orders.filter(o => o.status !== 'cancelled');

  const preorderOrders = activeOrders.filter(o => o.status === 'preorder');
  const instockOrders = activeOrders.filter(o => o.status === 'instock');
  const pendingOrders = activeOrders.filter(o => o.status === 'pending');
  const shippedOrders = activeOrders.filter(o => o.status === 'shipped');
  
  const totalSales = activeOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalProfit = activeOrders.reduce((sum, o) => sum + o.totalProfit, 0);
  const averageMargin = totalSales > 0 ? (totalProfit / totalSales) * 100 : 0;

  const salesByDate = activeOrders.reduce((acc: any[], order) => {
    const date = new Date(order.timestamp).toLocaleDateString();
    const existing = acc.find(item => item.date === date);
    if (existing) {
      existing.sales += order.totalAmount;
      existing.profit += order.totalProfit;
    } else {
      acc.push({ date, sales: order.totalAmount, profit: order.totalProfit });
    }
    return acc;
  }, []);

  const dummyData = [
    { date: '10/20', sales: 4000, profit: 1200 },
    { date: '10/21', sales: 3000, profit: 900 },
    { date: '10/22', sales: 5000, profit: 1500 },
    { date: '10/23', sales: 2780, profit: 800 },
    { date: '10/24', sales: 7890, profit: 2400 },
    { date: '10/25', sales: 2390, profit: 700 },
    { date: '10/26', sales: 3490, profit: 1100 },
  ];

  const chartData = salesByDate.length > 0 ? salesByDate : dummyData;

  const getStatusStyle = (status: OrderStatus) => {
    switch (status) {
      case 'preorder': return 'bg-purple-100 text-purple-600 border-purple-200';
      case 'instock': return 'bg-blue-100 text-[#97CBFF] border-[#97CBFF]/30';
      case 'pending': return 'bg-orange-100 text-orange-600 border-orange-200';
      case 'shipped': return 'bg-green-100 text-green-600 border-green-200';
      case 'cancelled': return 'bg-gray-100 text-gray-500 border-gray-200';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const getStatusLabel = (status: OrderStatus) => {
    switch (status) {
      case 'preorder': return '預購中';
      case 'instock': return '現貨';
      case 'pending': return '待出貨';
      case 'shipped': return '已出貨';
      case 'cancelled': return '已取消';
      default: return status;
    }
  };

  const handleUpdateItemQuantity = (productId: string, size: string, delta: number) => {
    if (!editingOrder) return;
    
    const newItems = editingOrder.items.map(item => {
      if (item.productId === productId && item.size === size) {
        return { ...item, quantity: Math.max(1, item.quantity + delta) };
      }
      return item;
    });

    const subtotal = newItems.reduce((sum, i) => sum + (i.priceTWD * i.quantity), 0);
    const discount = editingOrder.discount || 0;
    const shipping = editingOrder.shippingFee || 0;
    const newTotalAmount = Math.max(0, subtotal - discount + shipping);

    const rawProfit = newItems.reduce((sum, i) => sum + ((i.priceTWD - i.costTWD) * i.quantity), 0);
    const newTotalProfit = rawProfit - discount;

    setEditingOrder({
      ...editingOrder,
      items: newItems,
      totalAmount: newTotalAmount,
      totalProfit: newTotalProfit
    });
  };

  const handleUpdateDiscount = (val: number) => {
    if (!editingOrder) return;
    const newDiscount = Math.max(0, val);
    const subtotal = editingOrder.items.reduce((sum, i) => sum + (i.priceTWD * i.quantity), 0);
    const shipping = editingOrder.shippingFee || 0;
    const rawProfit = editingOrder.items.reduce((sum, i) => sum + ((i.priceTWD - i.costTWD) * i.quantity), 0);

    setEditingOrder({
      ...editingOrder,
      discount: newDiscount,
      totalAmount: Math.max(0, subtotal - newDiscount + shipping),
      totalProfit: rawProfit - newDiscount
    });
  };

  const handleUpdateShipping = (val: number) => {
    if (!editingOrder) return;
    const newShipping = Math.max(0, val);
    const subtotal = editingOrder.items.reduce((sum, i) => sum + (i.priceTWD * i.quantity), 0);
    const discount = editingOrder.discount || 0;

    setEditingOrder({
      ...editingOrder,
      shippingFee: newShipping,
      totalAmount: Math.max(0, subtotal - discount + newShipping)
    });
  };

  const handleSaveOrder = () => {
    if (editingOrder && onUpdateOrder) {
      onUpdateOrder(editingOrder);
      setEditingOrder(null);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <header>
        <h1 className="text-3xl font-black text-gray-800">經營分析與報表</h1>
        <p className="text-gray-400 font-bold mt-1">追蹤店鋪營收現況與商品獲利能力 (已排除取消訂單)</p>
      </header>

      {/* Top Status Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: <Clock />, label: '預購訂單', count: preorderOrders.length, color: 'text-purple-500', bg: 'bg-purple-50' },
          { icon: <Tag />, label: '現貨在庫', count: instockOrders.length, color: 'text-[#97CBFF]', bg: 'bg-blue-50' },
          { icon: <Package />, label: '待發貨', count: pendingOrders.length, color: 'text-orange-500', bg: 'bg-orange-50' },
          { icon: <CheckCircle />, label: '今日完成', count: shippedOrders.length, color: 'text-green-500', bg: 'bg-green-50' }
        ].map((stat, i) => (
          <div key={i} className={`p-4 rounded-[24px] ${stat.bg} border border-white/50 shadow-sm flex items-center gap-4`}>
            <div className={`p-3 rounded-2xl bg-white ${stat.color} shadow-sm`}>{stat.icon}</div>
            <div>
              <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</div>
              <div className={`text-xl font-black ${stat.color}`}>{stat.count} <span className="text-xs">筆</span></div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-50 flex flex-col justify-between h-full min-h-[400px]">
            <div>
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-[#97CBFF] p-2.5 rounded-2xl text-white">
                  <TrendingUp size={24} />
                </div>
                <h3 className="font-black text-xl text-gray-800">業績數據分析</h3>
              </div>
              
              <div className="space-y-8">
                <div>
                  <div className="text-[10px] font-black text-[#97CBFF] uppercase tracking-widest mb-2 ml-1">總營業額 (含運)</div>
                  <div className="text-4xl font-black text-[#97CBFF] tracking-tighter">${totalSales.toLocaleString()}</div>
                </div>

                <div className="pt-8 border-t border-gray-50">
                  <div className="text-[10px] font-black text-pink-400 uppercase tracking-widest mb-2 ml-1">商品預估淨利</div>
                  <div className="text-4xl font-black text-pink-500 tracking-tighter">${totalProfit.toLocaleString()}</div>
                </div>

                <div className="pt-8 border-t border-gray-50 flex justify-between items-end">
                   <div>
                    <div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1 ml-1">平均利潤率</div>
                    <div className="text-2xl font-black text-indigo-600">{Math.round(averageMargin)}%</div>
                   </div>
                </div>
              </div>
            </div>
            <div className="mt-8 bg-gray-50 p-4 rounded-3xl flex items-center gap-3">
               <Wallet className="text-gray-400" />
               <p className="text-[10px] text-gray-400 font-bold leading-relaxed">* 利潤計算基準：零售價扣除成本與折扣 (運費視為代收不計入淨利)。</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white p-8 rounded-[40px] shadow-sm border border-gray-50 min-h-[400px]">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-gray-800 flex items-center gap-3">
              <div className="w-2 h-8 bg-[#97CBFF] rounded-full" />
              銷售額與獲利趨勢
            </h3>
          </div>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#97CBFF" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#97CBFF" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ec4899" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 'bold'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 'bold'}} />
                <Tooltip cursor={{stroke: '#97CBFF', strokeWidth: 2}} contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px'}} />
                <Area type="monotone" dataKey="sales" stroke="#97CBFF" strokeWidth={4} fillOpacity={1} fill="url(#colorSales)" name="營業額" />
                <Area type="monotone" dataKey="profit" stroke="#ec4899" strokeWidth={4} fillOpacity={1} fill="url(#colorProfit)" name="淨利" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[40px] shadow-sm overflow-hidden border border-gray-50">
        <div className="p-8 border-b flex items-center justify-between bg-gray-50/30">
          <div>
            <h3 className="font-black text-xl text-gray-800">最新訂單與狀態處理</h3>
            <p className="text-xs text-gray-400 font-bold mt-1">點擊「編輯」可修改狀態、折扣、運費與備註。</p>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[1100px]">
            <thead className="bg-white text-[10px] text-gray-400 uppercase font-black tracking-widest border-b">
              <tr>
                <th className="px-8 py-5">訂單日期</th>
                <th className="px-8 py-5">編號 / 收件人</th>
                <th className="px-8 py-5">總計金額</th>
                <th className="px-8 py-5">折扣/運費</th>
                <th className="px-8 py-5">備註</th>
                <th className="px-8 py-5 text-center">狀態</th>
                <th className="px-8 py-5 text-center">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-sm">
              {activeOrders.map(order => (
                <tr key={order.id} className="hover:bg-blue-50/20 transition-all cursor-pointer group" onClick={() => setEditingOrder(order)}>
                  <td className="px-8 py-6">
                    <div className="text-xs font-bold text-gray-400">{new Date(order.timestamp).toLocaleDateString()}</div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="font-black text-gray-800 group-hover:text-[#97CBFF]">#{order.id.slice(-6).toUpperCase()}</div>
                    <div className="text-xs text-gray-500 font-bold mt-1 truncate max-w-[150px]">{order.shippingAddress || '門市取貨'}</div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="font-black text-[#97CBFF] text-lg">${order.totalAmount.toLocaleString()}</div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="space-y-1">
                      <div className={`text-[10px] font-black ${order.discount ? 'text-pink-400' : 'text-gray-200'}`}>
                        折: {order.discount ? `-$${order.discount.toLocaleString()}` : '0'}
                      </div>
                      <div className={`text-[10px] font-black ${order.shippingFee ? 'text-blue-400' : 'text-gray-300'}`}>
                        運: {order.shippingFee ? `+$${order.shippingFee.toLocaleString()}` : '免運'}
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-1.5 max-w-[180px]">
                      {order.note ? (
                        <>
                          <StickyNote size={12} className="text-orange-400 flex-shrink-0" />
                          <span className="text-[10px] font-bold text-gray-400 truncate">{order.note}</span>
                        </>
                      ) : (
                        <span className="text-[10px] font-bold text-gray-200 italic">無備註</span>
                      )}
                    </div>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black border-2 ${getStatusStyle(order.status)}`}>
                      {getStatusLabel(order.status)}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-center" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => setEditingOrder(order)} className="p-3 text-blue-400 hover:bg-blue-50 rounded-2xl transition-all"><Edit3 size={18} /></button>
                      <button onClick={() => onDeleteOrder?.(order.id)} className="p-3 text-red-500 hover:bg-red-50 rounded-2xl transition-all"><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editingOrder && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-xl animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-2xl rounded-[48px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-white/20">
            <div className="p-8 bg-gradient-to-br from-[#D2E9FF] to-blue-50 flex items-center justify-between border-b">
              <div className="flex items-center gap-4">
                <div className="bg-white p-3 rounded-2xl shadow-sm text-[#97CBFF]"><FileText size={24} /></div>
                <div>
                  <h3 className="font-black text-2xl text-gray-800">訂單編輯 #{editingOrder.id.slice(-6).toUpperCase()}</h3>
                  <p className="text-xs text-gray-400 font-bold mt-1">更新訂單詳情、商品數量與優惠折扣</p>
                </div>
              </div>
              <button onClick={() => setEditingOrder(null)} className="p-4 hover:bg-white rounded-full text-gray-300 transition-all"><X size={28} /></button>
            </div>

            <div className="p-8 overflow-y-auto space-y-8 custom-scrollbar">
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">處理狀態</label>
                  <select 
                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl text-xs font-bold focus:ring-4 focus:ring-blue-100 outline-none"
                    value={editingOrder.status}
                    onChange={(e) => setEditingOrder({ ...editingOrder, status: e.target.value as OrderStatus })}
                  >
                    <option value="preorder">預購中</option>
                    <option value="instock">現貨在庫</option>
                    <option value="pending">待出貨</option>
                    <option value="shipped">已出貨</option>
                    <option value="cancelled" className="text-red-500 font-bold">❌ 已取消</option>
                  </select>
                </div>
                <div className="col-span-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">折扣 (TWD)</label>
                  <div className="relative">
                    <TicketPercent className="absolute left-3 top-1/2 -translate-y-1/2 text-pink-300" size={14} />
                    <input 
                      type="number" 
                      className="w-full pl-9 pr-4 py-3 bg-pink-50/30 border-none rounded-2xl text-xs font-bold focus:ring-4 focus:ring-pink-100 outline-none"
                      value={editingOrder.discount || 0}
                      onChange={(e) => handleUpdateDiscount(parseInt(e.target.value) || 0)}
                    />
                  </div>
                </div>
                <div className="col-span-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">運費 (TWD)</label>
                  <div className="relative">
                    <Truck className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-300" size={14} />
                    <input 
                      type="number" 
                      className="w-full pl-9 pr-4 py-3 bg-blue-50/30 border-none rounded-2xl text-xs font-bold focus:ring-4 focus:ring-blue-100 outline-none"
                      value={editingOrder.shippingFee || 0}
                      onChange={(e) => handleUpdateShipping(parseInt(e.target.value) || 0)}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-4 ml-1">訂購品項與數量</label>
                <div className="space-y-3">
                  {editingOrder.items.map((item, idx) => (
                    <div key={`${item.productId}-${item.size}`} className="flex items-center gap-4 bg-gray-50 p-4 rounded-[28px] border border-gray-100/50">
                      <div className="flex-1">
                        <div className="font-black text-sm text-gray-800">{item.name}</div>
                        <div className="text-[10px] text-gray-400 font-bold mt-0.5">尺寸: {item.size} | 單價: ${item.priceTWD}</div>
                      </div>
                      <div className="flex items-center gap-3 bg-white p-1 rounded-xl shadow-sm border border-gray-100">
                        <button onClick={() => handleUpdateItemQuantity(item.productId, item.size, -1)} className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-red-500 transition-all"><Minus size={14} /></button>
                        <span className="font-black text-sm w-4 text-center">{item.quantity}</span>
                        <button onClick={() => handleUpdateItemQuantity(item.productId, item.size, 1)} className="w-8 h-8 flex items-center justify-center text-[#97CBFF] hover:text-blue-500 transition-all"><Plus size={14} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">配送地址</label>
                  <input 
                    type="text" 
                    className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-100 outline-none"
                    value={editingOrder.shippingAddress || ''}
                    onChange={(e) => setEditingOrder({ ...editingOrder, shippingAddress: e.target.value })}
                    placeholder="輸入收件地址..."
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">訂單備註</label>
                  <div className="relative">
                    <StickyNote className="absolute left-3 top-3 text-orange-300" size={16} />
                    <textarea 
                      className="w-full pl-10 pr-5 py-3 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-100 outline-none resize-none h-12"
                      value={editingOrder.note || ''}
                      onChange={(e) => setEditingOrder({ ...editingOrder, note: e.target.value })}
                      placeholder="記錄特別要求或備註..."
                    />
                  </div>
                </div>
              </div>

              <div className="bg-[#97CBFF] p-6 rounded-[32px] flex justify-between items-center text-white shadow-xl shadow-blue-100">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest opacity-80 mb-1">總額 (含運)</div>
                  <div className="text-3xl font-black">${editingOrder.totalAmount.toLocaleString()}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-black uppercase tracking-widest opacity-80 mb-1">商品預估淨利</div>
                  <div className="text-xl font-black text-pink-100">${editingOrder.totalProfit.toLocaleString()}</div>
                </div>
              </div>
            </div>

            <div className="p-8 bg-gray-50/50 flex gap-4 border-t">
              <button onClick={() => setEditingOrder(null)} className="flex-1 py-4 bg-white border border-gray-200 text-gray-400 rounded-2xl font-black active:scale-95 transition-all">放棄更改</button>
              <button onClick={handleSaveOrder} className="flex-[2] py-4 bg-[#97CBFF] text-white rounded-2xl font-black shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all">
                <Save size={20} /> 儲存訂單內容
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportView;
