
import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Home, Droplets, Zap, PieChart, TrendingUp, CreditCard, Calendar, Wallet, X, Package, BarChart as BarChartIcon, ReceiptText, Users, Calculator } from 'lucide-react';
import { Expense, ExpenseCategory, Order } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

interface AccountingViewProps {
  orders: Order[];
  expenses: Expense[];
  onAddExpense: (expense: Expense) => void;
  onDeleteExpense: (id: string) => void;
}

const AccountingView: React.FC<AccountingViewProps> = ({ orders, expenses, onAddExpense, onDeleteExpense }) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [isAdding, setIsAdding] = useState(false);
  const [newExp, setNewExp] = useState<Omit<Expense, 'id' | 'timestamp'>>({
    category: '房租',
    amount: 0,
    note: ''
  });

  const currentYear = selectedMonth.split('-')[0];

  // 計算月度數據
  const monthlyData = useMemo(() => {
    const activeOrders = orders.filter(o => o.status !== 'cancelled');
    const currentOrders = activeOrders.filter(o => new Date(o.timestamp).toISOString().slice(0, 7) === selectedMonth);
    const currentExpenses = expenses.filter(e => new Date(e.timestamp).toISOString().slice(0, 7) === selectedMonth);

    const totalRevenue = currentOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const grossProfit = currentOrders.reduce((sum, o) => sum + o.totalProfit, 0);
    const totalCOGS = currentOrders.reduce((sum, o) => sum + (o.totalAmount - o.totalProfit), 0);
    const operationalExpenses = currentExpenses.reduce((sum, e) => sum + e.amount, 0);
    const netSurplus = grossProfit - operationalExpenses;

    const expenseBreakdown: Record<string, number> = {
      '進貨成本': currentExpenses.filter(e => e.category === '進貨成本').reduce((s, e) => s + e.amount, 0),
      '平台抽成': currentExpenses.filter(e => e.category === '平台抽成').reduce((s, e) => s + e.amount, 0),
      '房租': currentExpenses.filter(e => e.category === '房租').reduce((s, e) => s + e.amount, 0),
      '水電': currentExpenses.filter(e => e.category === '水電').reduce((s, e) => s + e.amount, 0),
      '薪資': currentExpenses.filter(e => e.category === '薪資').reduce((s, e) => s + e.amount, 0),
      '其他': currentExpenses.filter(e => !['房租', '水電', '薪資', '進貨成本', '平台抽成'].includes(e.category)).reduce((s, e) => s + e.amount, 0),
    };

    return { totalRevenue, totalCOGS, grossProfit, operationalExpenses, netSurplus, currentExpenses, expenseBreakdown };
  }, [orders, expenses, selectedMonth]);

  // 計算年度數據圖表
  const yearlyChartData = useMemo(() => {
    const activeOrders = orders.filter(o => o.status !== 'cancelled');
    const yearData = [];
    
    for (let i = 1; i <= 12; i++) {
      const monthStr = `${currentYear}-${i.toString().padStart(2, '0')}`;
      const monthOrders = activeOrders.filter(o => new Date(o.timestamp).toISOString().slice(0, 7) === monthStr);
      const monthExpenses = expenses.filter(e => new Date(e.timestamp).toISOString().slice(0, 7) === monthStr);
      
      const revenue = monthOrders.reduce((sum, o) => sum + o.totalAmount, 0);
      const gross = monthOrders.reduce((sum, o) => sum + o.totalProfit, 0);
      const exp = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
      
      yearData.push({
        name: `${i}月`,
        revenue: revenue,
        profit: gross - exp,
        fullMonth: monthStr
      });
    }
    return yearData;
  }, [orders, expenses, currentYear]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newExp.amount <= 0) return;
    onAddExpense({
      ...newExp,
      id: `exp-${Date.now()}`,
      timestamp: new Date(selectedMonth + '-01').getTime() + (Date.now() % 86400000)
    });
    setNewExp({ category: '房租', amount: 0, note: '' });
    setIsAdding(false);
  };

  return (
    <div className="space-y-10 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-800 tracking-tighter">昀朵財務分析</h1>
          <p className="text-gray-400 font-bold mt-2">結合銷貨毛利與固定開銷，掌握本月真實入帳 (已排除取消訂單)</p>
        </div>
        <div className="flex items-center gap-4 bg-white p-3 rounded-[28px] shadow-sm border border-blue-100">
           <Calendar className="text-[#97CBFF] ml-2" />
           <input type="month" className="border-none bg-transparent font-black text-lg focus:ring-0 outline-none" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} />
        </div>
      </header>

      {/* 財務儀表板卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-blue-100 transition-all hover:shadow-md">
          <div className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-3">銷售總額 (Revenue)</div>
          <div className="text-4xl font-black text-[#97CBFF]">${monthlyData.totalRevenue.toLocaleString()}</div>
          <div className="text-[10px] text-gray-400 font-bold mt-2 italic">本月收到的所有現金/匯款</div>
        </div>

        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-orange-100 transition-all hover:shadow-md">
          <div className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-3">本月已銷成本 (COGS)</div>
          <div className="text-4xl font-black text-orange-600">${monthlyData.totalCOGS.toLocaleString()}</div>
          <div className="text-[10px] text-gray-400 font-bold mt-2 italic">賣掉的貨進價總額(參考用)</div>
        </div>

        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-indigo-100 transition-all hover:shadow-md">
          <div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-3">營運總支出 (Expense)</div>
          <div className="text-4xl font-black text-indigo-600">${monthlyData.operationalExpenses.toLocaleString()}</div>
          <div className="text-[10px] text-gray-400 font-bold mt-2 italic">房租、水電、薪資、進貨等</div>
        </div>

        <div className={`p-8 rounded-[40px] shadow-2xl text-white transition-all ${monthlyData.netSurplus >= 0 ? 'bg-gradient-to-br from-[#97CBFF] to-blue-500 shadow-blue-200' : 'bg-red-500 shadow-red-200'} active:scale-95`}>
          <div className="text-[10px] font-black uppercase tracking-widest mb-3 opacity-70">本月預計淨獲利</div>
          <div className="text-5xl font-black tracking-tighter">${monthlyData.netSurplus.toLocaleString()}</div>
          <div className="text-[10px] font-bold mt-2 italic opacity-80">( 銷貨毛利 - 營運支出 )</div>
        </div>
      </div>

      {/* 年度分析圖表 */}
      <div className="bg-white p-8 rounded-[48px] shadow-sm border border-blue-50">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="font-black text-2xl text-gray-800 flex items-center gap-3">
              <div className="p-2 bg-blue-50 text-[#97CBFF] rounded-xl"><BarChartIcon size={24} /></div>
              {currentYear} 年度營收趨勢
            </h3>
            <p className="text-xs text-gray-400 font-bold mt-1 ml-11">查看各月份銷售與淨利波動情況</p>
          </div>
        </div>
        
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={yearlyChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 'bold'}}
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 'bold'}}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip 
                cursor={{fill: '#f8fafc'}}
                contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px'}}
                formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
              />
              <Bar 
                dataKey="revenue" 
                name="每月營收" 
                radius={[10, 10, 0, 0]} 
                barSize={30}
              >
                {yearlyChartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.fullMonth === selectedMonth ? '#60A5FA' : '#97CBFF'} 
                    fillOpacity={entry.fullMonth === selectedMonth ? 1 : 0.6}
                  />
                ))}
              </Bar>
              <Bar 
                dataKey="profit" 
                name="每月淨利" 
                radius={[10, 10, 0, 0]} 
                barSize={30}
              >
                {yearlyChartData.map((entry, index) => (
                  <Cell 
                    key={`cell-profit-${index}`} 
                    fill={entry.fullMonth === selectedMonth ? '#FB7185' : '#F472B6'} 
                    fillOpacity={entry.fullMonth === selectedMonth ? 1 : 0.6}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        
        <div className="mt-6 flex justify-center gap-8">
           <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#97CBFF] opacity-60" />
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">月營業額</span>
           </div>
           <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#F472B6] opacity-60" />
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">月淨利</span>
           </div>
           <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#60A5FA]" />
              <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">當前選取月份</span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        <div className="xl:col-span-4 bg-white p-8 rounded-[48px] shadow-sm border border-blue-50">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-black text-xl">登錄本月開銷</h3>
            <button onClick={() => setIsAdding(true)} className="bg-blue-100 text-[#97CBFF] p-3 rounded-2xl hover:bg-[#97CBFF] hover:text-white transition-all shadow-sm"><Plus size={24} /></button>
          </div>
          <div className="space-y-4">
            {Object.entries(monthlyData.expenseBreakdown).map(([cat, amount]) => (
              <div key={cat} className={`flex items-center justify-between p-5 rounded-[28px] border transition-all ${['進貨成本', '平台抽成'].includes(cat) ? 'bg-orange-50 border-orange-100' : 'bg-blue-50/30 border-blue-100/50 hover:bg-blue-50'}`}>
                <div className="flex items-center gap-3">
                  {cat === '進貨成本' && <Package size={18} className="text-orange-400" />}
                  {cat === '平台抽成' && <ReceiptText size={18} className="text-orange-400" />}
                  {cat === '房租' && <Home size={18} className="text-blue-400" />}
                  {cat === '水電' && <Zap size={18} className="text-blue-400" />}
                  {cat === '薪資' && <Users size={18} className="text-blue-400" />}
                  <span className={`font-bold ${['進貨成本', '平台抽成'].includes(cat) ? 'text-orange-800' : 'text-blue-800'}`}>{cat}</span>
                </div>
                <span className={`font-black ${['進貨成本', '平台抽成'].includes(cat) ? 'text-orange-600' : 'text-[#97CBFF]'}`}>${amount.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-8 bg-white rounded-[48px] shadow-sm border border-blue-50 overflow-hidden">
          <div className="p-8 border-b flex justify-between items-center bg-blue-50/20">
            <h3 className="font-black text-xl">收支流水帳 (每月明細)</h3>
          </div>
          <div className="p-4 overflow-x-auto">
            <table className="w-full text-left min-w-[500px]">
              <thead>
                <tr className="text-[10px] font-black text-gray-400 uppercase border-b">
                  <th className="px-6 py-4">分類</th>
                  <th className="px-6 py-4">說明 / 備註</th>
                  <th className="px-6 py-4 text-right">支出金額</th>
                  <th className="px-6 py-4 text-center">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {monthlyData.currentExpenses.length > 0 ? (
                  monthlyData.currentExpenses.map(exp => (
                    <tr key={exp.id} className="hover:bg-blue-50/10 transition-colors">
                      <td className="px-6 py-6 font-bold text-gray-700">
                        <span className={`px-3 py-1 rounded-full text-[10px] ${['進貨成本', '平台抽成'].includes(exp.category) ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'}`}>
                          {exp.category}
                        </span>
                      </td>
                      <td className="px-6 py-6 text-sm text-gray-500 font-medium italic">{exp.note || '無備註'}</td>
                      <td className="px-6 py-6 text-right font-black text-[#97CBFF]">${exp.amount.toLocaleString()}</td>
                      <td className="px-6 py-6 text-center">
                        <button onClick={() => onDeleteExpense(exp.id)} className="p-2 text-red-200 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"><Trash2 size={20} /></button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-gray-300 font-bold italic">本月尚未登錄 any 營業外開銷</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-xl animate-in fade-in duration-200">
           <div className="bg-white w-full max-w-md rounded-[48px] shadow-2xl p-10 animate-in zoom-in-95 border border-white/20">
             <div className="flex justify-between items-center mb-8">
               <div>
                 <h3 className="font-black text-2xl text-gray-800">新增昀朵開銷</h3>
                 <p className="text-xs text-gray-400 font-bold mt-1">請選擇分類並輸入金額</p>
               </div>
               <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-gray-100 rounded-full text-gray-300 transition-all"><X size={32} /></button>
             </div>
             <form onSubmit={handleAdd} className="space-y-6">
                <div className="grid grid-cols-3 gap-3">
                  {(['進貨成本', '平台抽成', '房租', '水電', '薪資', '行銷', '雜費', '其他'] as ExpenseCategory[]).map(cat => (
                    <button 
                      key={cat} 
                      type="button" 
                      onClick={() => setNewExp({ ...newExp, category: cat })} 
                      className={`py-3 rounded-2xl text-[10px] font-black tracking-widest transition-all ${
                        newExp.category === cat 
                        ? (['進貨成本', '平台抽成'].includes(cat) ? 'bg-orange-400 text-white shadow-lg' : 'bg-[#97CBFF] text-white shadow-lg') 
                        : 'bg-gray-50 text-gray-400 hover:bg-gray-100'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1 block">金額 (TWD)</label>
                  <input required type="number" placeholder="0" className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl text-xl font-black outline-none focus:ring-4 focus:ring-blue-100" value={newExp.amount || ''} onChange={(e) => setNewExp({ ...newExp, amount: parseInt(e.target.value) || 0 })} />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1 block">備註說明</label>
                  <input type="text" placeholder="例如：韓國連線第一波貨款" className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl font-bold outline-none focus:ring-4 focus:ring-blue-100" value={newExp.note} onChange={(e) => setNewExp({ ...newExp, note: e.target.value })} />
                </div>
                <button type="submit" className="w-full py-5 bg-[#97CBFF] text-white font-black rounded-[24px] shadow-xl shadow-blue-100 hover:shadow-blue-200 transition-all active:scale-95">確認儲存支出</button>
             </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default AccountingView;
