
import React, { useState } from 'react';
import { UserPlus, Search, Cake, Phone, User, Gift, X, CalendarX } from 'lucide-react';
import { Member } from '../types';

interface MemberViewProps {
  members: Member[];
  onAddMember: (member: Member) => void;
}

const MemberView: React.FC<MemberViewProps> = ({ members, onAddMember }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newMember, setNewMember] = useState<Omit<Member, 'id'>>({
    parentName: '',
    phone: '',
    childBirthday: '',
    shippingAddress: ''
  });

  const filteredMembers = members.filter(m => 
    m.parentName.includes(searchTerm) || m.phone.includes(searchTerm)
  );

  const isBirthdayNear = (birthday: string | undefined) => {
    if (!birthday || birthday === '') return false;
    const today = new Date();
    const bday = new Date(birthday);
    if (isNaN(bday.getTime())) return false;
    
    const thisYearBday = new Date(today.getFullYear(), bday.getMonth(), bday.getDate());
    const diff = (thisYearBday.getTime() - today.getTime()) / (1000 * 3600 * 24);
    return diff >= -1 && diff <= 7; // 前一天到後七天
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddMember({ ...newMember, id: `m-${Date.now()}` });
    setNewMember({ parentName: '', phone: '', childBirthday: '', shippingAddress: '' });
    setIsAdding(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-gray-800 tracking-tight">昀朵會員系統</h1>
          <p className="text-gray-400 font-bold text-sm mt-1">紀錄家長資訊與寶貝生日優惠</p>
        </div>
        <button onClick={() => setIsAdding(true)} className="bg-[#97CBFF] hover:bg-blue-400 text-white px-6 py-3 rounded-2xl font-black flex items-center gap-2 shadow-lg shadow-blue-100 transition-all active:scale-95">
          <UserPlus size={20} />
          新增會員
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 space-y-6">
           <div className="bg-gradient-to-br from-blue-100 to-[#D2E9FF] p-6 rounded-[32px] border border-blue-200 shadow-sm">
             <div className="flex items-center gap-2 text-blue-600 mb-4">
               <Cake size={20} className="animate-bounce" />
               <h3 className="font-black">本週生日提醒</h3>
             </div>
             <div className="space-y-3">
               {members.filter(m => isBirthdayNear(m.childBirthday)).length > 0 ? (
                 members.filter(m => isBirthdayNear(m.childBirthday)).map(m => (
                   <div key={m.id} className="bg-white/80 backdrop-blur-sm p-4 rounded-2xl flex items-center justify-between border border-white/50 shadow-sm">
                     <div>
                       <div className="text-sm font-black text-blue-800">{m.parentName}</div>
                       <div className="text-[10px] font-bold text-blue-400 mt-1">{m.childBirthday}</div>
                     </div>
                     <div className="bg-pink-100 p-2 rounded-xl text-pink-500">
                        <Gift size={16} />
                     </div>
                   </div>
                 ))
               ) : (
                 <div className="text-center py-8 text-blue-400/60 text-xs font-bold italic bg-white/30 rounded-2xl border-2 border-dashed border-blue-200">
                    目前尚無即將生日的會員
                 </div>
               )}
             </div>
           </div>
        </div>

        <div className="lg:col-span-3 bg-white rounded-[40px] shadow-sm overflow-hidden flex flex-col border border-gray-50">
          <div className="p-6 border-b flex items-center justify-between bg-gray-50/30">
            <div className="relative max-w-md w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
              <input 
                type="text" 
                placeholder="搜尋姓名或電話..." 
                className="w-full pl-11 pr-4 py-3 bg-white border-none rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-50 outline-none shadow-sm" 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-white text-gray-400 text-[10px] font-black uppercase tracking-widest border-b">
                <tr>
                  <th className="px-8 py-5">家長姓名</th>
                  <th className="px-8 py-5">電話</th>
                  <th className="px-8 py-5">小孩生日</th>
                  <th className="px-8 py-5">狀態</th>
                  <th className="px-8 py-5 text-center">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredMembers.map(m => (
                  <tr key={m.id} className="hover:bg-blue-50/20 transition-all group">
                    <td className="px-8 py-6">
                      <div className="font-black text-gray-800 group-hover:text-[#97CBFF]">{m.parentName}</div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="text-sm font-bold text-gray-400 font-mono">{m.phone}</div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black border-2 ${
                        isBirthdayNear(m.childBirthday) 
                        ? 'bg-blue-50 text-[#97CBFF] border-[#97CBFF]/30 shadow-sm animate-pulse' 
                        : m.childBirthday 
                          ? 'bg-gray-50 text-gray-400 border-gray-100' 
                          : 'bg-red-50 text-red-300 border-red-100/30 italic'
                      }`}>
                        {m.childBirthday || '無設定生日'}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                       {m.childBirthday ? (
                         <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-green-400"></div>
                            <span className="text-[10px] font-black text-gray-400">已啟用提醒</span>
                         </div>
                       ) : (
                        <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-gray-200"></div>
                            <span className="text-[10px] font-black text-gray-300">無生日優惠</span>
                         </div>
                       )}
                    </td>
                    <td className="px-8 py-6 text-center">
                      <button className="text-xs font-black text-[#97CBFF] hover:bg-blue-50 px-4 py-2 rounded-xl transition-all">查看訂單</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-xl animate-in fade-in duration-300">
          <form onSubmit={handleSubmit} className="bg-white w-full max-w-md rounded-[48px] shadow-2xl p-10 space-y-8 border border-white/20">
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-2xl font-black text-gray-800">建立昀朵會員</h2>
                    <p className="text-xs text-gray-400 font-bold mt-1">請填寫家長與小孩的基本資料</p>
                </div>
                <button type="button" onClick={() => setIsAdding(false)} className="p-3 hover:bg-gray-100 rounded-full text-gray-300"><X size={24} /></button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">家長姓名 *</label>
                <input required placeholder="例如：林曉美" type="text" className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-50 outline-none" value={newMember.parentName} onChange={e => setNewMember({ ...newMember, parentName: e.target.value })} />
              </div>
              
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 ml-1">手機號碼 *</label>
                <input required placeholder="例如：0912345678" type="tel" className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl text-sm font-bold font-mono focus:ring-4 focus:ring-blue-50 outline-none" value={newMember.phone} onChange={e => setNewMember({ ...newMember, phone: e.target.value })} />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2 ml-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">小孩生日 (選填)</label>
                    {newMember.childBirthday && (
                        <button 
                            type="button" 
                            onClick={() => setNewMember({ ...newMember, childBirthday: '' })}
                            className="flex items-center gap-1 text-[10px] font-black text-red-400 hover:text-red-500"
                        >
                            <CalendarX size={12} /> 設定為無
                        </button>
                    )}
                </div>
                <div className="relative">
                    <input 
                        placeholder="生日" 
                        type="date" 
                        className={`w-full px-5 py-4 bg-gray-50 border-none rounded-2xl text-sm font-bold outline-none transition-all ${newMember.childBirthday ? 'focus:ring-4 focus:ring-blue-50' : 'text-gray-300 opacity-60'}`} 
                        value={newMember.childBirthday} 
                        onChange={e => setNewMember({ ...newMember, childBirthday: e.target.value })} 
                    />
                    {!newMember.childBirthday && (
                        <div className="absolute inset-y-0 right-5 flex items-center pointer-events-none">
                            <span className="text-[10px] font-black text-gray-300 uppercase italic">Optional</span>
                        </div>
                    )}
                </div>
                <p className="text-[10px] text-gray-400 mt-2 ml-1 font-medium italic">* 設定生日後，系統將於寶貝生日前一週自動提醒優惠領取。</p>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button type="button" onClick={() => setIsAdding(false)} className="flex-1 py-4 text-gray-400 font-black hover:bg-gray-50 rounded-2xl transition-all">取消</button>
              <button type="submit" className="flex-[2] py-4 bg-[#97CBFF] text-white font-black rounded-[24px] shadow-xl shadow-blue-100 hover:shadow-2xl transition-all active:scale-95">完成建立</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default MemberView;
