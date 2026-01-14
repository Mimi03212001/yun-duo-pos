
import React, { useState } from 'react';
import { X, Calculator, Plus, Trash2 } from 'lucide-react';
import { Product, Category, Size } from '../types';
import { CATEGORIES, SIZES, INITIAL_EXCHANGE_RATE } from '../constants';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onSave: (product: Product) => void;
}

const ProductModal: React.FC<ProductModalProps> = ({ product, onClose, onSave }) => {
  const [formData, setFormData] = useState<Product>(product || {
    id: '',
    name: '',
    category: Category.TOP,
    color: '',
    costKRW: 0,
    exchangeRate: INITIAL_EXCHANGE_RATE,
    otherCost: 0,
    margin: 0.5,
    inventory: {},
    imageUrl: `https://picsum.photos/seed/${Math.random()}/200`
  });

  const [selectedSize, setSelectedSize] = useState<Size>(SIZES[0]);

  const addSize = () => {
    if (formData.inventory[selectedSize] === undefined) {
      setFormData({
        ...formData,
        inventory: { ...formData.inventory, [selectedSize]: 0 }
      });
    }
  };

  const removeSize = (size: Size) => {
    const newInv = { ...formData.inventory };
    delete newInv[size];
    setFormData({ ...formData, inventory: newInv });
  };

  const updateSizeStock = (size: Size, stock: number) => {
    setFormData({
      ...formData,
      inventory: { ...formData.inventory, [size]: stock }
    });
  };

  // 批價利潤試算公式為韓幣批價除匯率+關稅運費=成本
  const costTWD = Math.round((formData.costKRW / (formData.exchangeRate || 1)) + formData.otherCost);
  const priceTWD = Math.ceil(costTWD / (1 - formData.margin));

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPrice = parseFloat(e.target.value) || 0;
    if (newPrice > 0) {
      // 售價 = 成本 / (1 - 毛利率)  => (1 - 毛利率) = 成本 / 售價 => 毛利率 = 1 - (成本 / 售價)
      const newMargin = 1 - (costTWD / newPrice);
      setFormData({ ...formData, margin: newMargin });
    } else {
      setFormData({ ...formData, margin: 0 });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-3xl rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[95vh] border border-white/20">
        <div className="p-8 bg-gradient-to-r from-[#D2E9FF] to-blue-50 flex items-center justify-between border-b">
          <div>
            <h2 className="text-2xl font-black text-gray-800">{product ? '編輯款式' : '昀朵新進款式'}</h2>
            <p className="text-xs text-gray-400 font-medium">填寫基本資訊與各尺寸庫存數量</p>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-white rounded-full text-gray-400 shadow-sm transition-all">
            <X size={24} />
          </button>
        </div>

        <div className="p-8 overflow-y-auto space-y-8 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-6">
              <div className="section">
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 ml-1">款式詳情</h4>
                <div className="space-y-4">
                  <input 
                    type="text" 
                    className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none" 
                    value={formData.name}
                    placeholder="款式名稱"
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <select 
                      className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none"
                      value={formData.category}
                      onChange={e => setFormData({ ...formData, category: e.target.value as Category })}
                    >
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <input 
                      type="text" 
                      className="w-full px-5 py-3 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none" 
                      value={formData.color}
                      placeholder="顏色"
                      onChange={e => setFormData({ ...formData, color: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="section">
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 ml-1">尺寸庫存</h4>
                <div className="bg-[#D2E9FF]/30 p-4 rounded-3xl border border-[#97CBFF]/20">
                  <div className="flex gap-2 mb-4">
                    <select className="flex-1 px-4 py-2 bg-white rounded-xl text-sm outline-none" value={selectedSize} onChange={e => setSelectedSize(e.target.value as Size)}>
                      {SIZES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button onClick={addSize} className="bg-[#97CBFF] text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1">
                      <Plus size={16} /> 新增
                    </button>
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                    {Object.entries(formData.inventory).map(([size, stock]) => (
                      <div key={size} className="flex items-center gap-3 bg-white p-2.5 rounded-2xl shadow-sm border border-blue-50">
                        <span className="w-16 font-black text-[#97CBFF] text-sm px-2">{size}</span>
                        <input type="number" className="flex-1 px-3 py-1.5 bg-gray-50 rounded-xl text-sm outline-none" value={stock} onChange={e => updateSizeStock(size as Size, parseInt(e.target.value) || 0)} />
                        <button onClick={() => removeSize(size as Size)} className="p-2 text-red-300 hover:text-red-500 rounded-lg"><Trash2 size={16} /></button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
               <div className="bg-[#D2E9FF]/30 p-8 rounded-[40px] border border-[#97CBFF]/20 space-y-6">
                <div className="flex items-center gap-2 mb-2 text-[#97CBFF]">
                  <Calculator size={22} className="stroke-[2.5]" />
                  <span className="font-black text-lg">批價利潤試算 (韓幣/匯率+成本)</span>
                </div>
                
                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-blue-400 mb-2 ml-1">韓幣批價 (₩)</label>
                    <input type="number" className="w-full px-5 py-3 bg-white rounded-2xl text-lg font-mono outline-none shadow-sm" value={formData.costKRW} onChange={e => setFormData({ ...formData, costKRW: parseInt(e.target.value) || 0 })} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-blue-400 mb-2 ml-1">匯率 (如: 34)</label>
                    <input type="number" step="0.1" className="w-full px-5 py-3 bg-white rounded-2xl text-lg font-mono outline-none shadow-sm" value={formData.exchangeRate} onChange={e => setFormData({ ...formData, exchangeRate: parseFloat(e.target.value) || 0 })} />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-blue-400 mb-2 ml-1">關稅/運費 (TWD)</label>
                  <input type="number" className="w-full px-5 py-3 bg-white rounded-2xl text-lg font-mono outline-none shadow-sm" value={formData.otherCost} onChange={e => setFormData({ ...formData, otherCost: parseInt(e.target.value) || 0 })} />
                </div>

                <div>
                  <label className="block text-xs font-bold text-blue-400 mb-2 ml-1">毛利率 ({Math.round(formData.margin * 100)}%)</label>
                  <input type="range" min="0.1" max="0.9" step="0.05" className="w-full h-2.5 bg-white rounded-lg appearance-none cursor-pointer accent-[#97CBFF] shadow-inner" value={formData.margin} onChange={e => setFormData({ ...formData, margin: parseFloat(e.target.value) })} />
                </div>

                <div className="pt-8 border-t border-[#97CBFF]/20 space-y-4">
                  <div className="flex justify-between items-center bg-gray-100/50 px-6 py-3 rounded-xl">
                    <span className="text-xs font-bold text-gray-500">換算總成本 (TWD)</span>
                    <span className="font-black text-gray-700">${costTWD.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center bg-[#97CBFF] px-6 py-4 rounded-[24px] shadow-lg shadow-blue-200/50 text-white">
                    <span className="text-base font-bold">建議零售價</span>
                    <div className="flex items-center gap-1">
                      <span className="text-2xl font-black">$</span>
                      <input 
                        type="number" 
                        className="bg-transparent border-none text-3xl font-black w-24 outline-none text-right placeholder-white/50 focus:ring-0"
                        value={priceTWD || ''}
                        onChange={handlePriceChange}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-8 bg-gray-50/50 flex gap-5 border-t">
          <button onClick={onClose} className="flex-1 py-4 bg-white border border-gray-200 text-gray-500 rounded-[24px] font-black active:scale-95 transition-all">取消返回</button>
          <button onClick={() => onSave(formData)} className="flex-[2] py-4 bg-[#97CBFF] text-white rounded-[24px] font-black shadow-xl shadow-blue-200 active:scale-95 transition-all">儲存款式與庫存</button>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;
