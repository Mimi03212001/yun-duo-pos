
import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Search, Filter } from 'lucide-react';
import { Product, Category } from '../types';
import { CATEGORIES } from '../constants';
import ProductModal from './ProductModal';

interface InventoryViewProps {
  products: Product[];
  onUpdateProducts: (products: Product[]) => void;
}

const InventoryView: React.FC<InventoryViewProps> = ({ products, onUpdateProducts }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const calculateTWD = (p: Product) => {
    const cost = (p.costKRW / (p.exchangeRate || 1)) + p.otherCost;
    const price = Math.ceil(cost / (1 - p.margin));
    return { cost, price };
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.category.includes(searchTerm)
  );

  const handleDelete = (id: string) => {
    if (confirm('確定要刪除此商品嗎？')) {
      onUpdateProducts(products.filter(p => p.id !== id));
    }
  };

  const handleSave = (product: Product) => {
    if (editingProduct) {
      onUpdateProducts(products.map(p => p.id === product.id ? product : p));
    } else {
      onUpdateProducts([...products, { ...product, id: Date.now().toString() }]);
    }
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">商品庫存管理</h1>
          <p className="text-gray-400 text-sm">管理全店商品的多尺寸庫存與批價換算</p>
        </div>
        <button 
          onClick={() => { setEditingProduct(null); setIsModalOpen(true); }}
          className="bg-[#97CBFF] hover:bg-blue-400 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-blue-100 transition-all"
        >
          <Plus size={20} />
          新增商品款式
        </button>
      </div>

      <div className="bg-white rounded-[32px] shadow-sm overflow-hidden border border-blue-50">
        <div className="p-6 border-b flex flex-col md:flex-row gap-4 justify-between bg-gray-50/50">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text"
              placeholder="搜尋商品名稱..."
              className="w-full pl-10 pr-4 py-2.5 bg-white rounded-xl text-sm focus:ring-2 focus:ring-blue-100 border-none outline-none shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-white text-gray-600 border border-gray-100 hover:bg-gray-50 shadow-sm transition-colors">
              <Filter size={16} /> 篩選分類
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-white text-gray-400 text-[10px] uppercase font-bold tracking-widest border-b">
              <tr>
                <th className="px-6 py-5">商品款式</th>
                <th className="px-6 py-5">分類/顏色</th>
                <th className="px-6 py-5">尺寸庫存明細</th>
                <th className="px-6 py-5 text-right">批價/售價</th>
                <th className="px-6 py-5 text-center">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredProducts.map(p => {
                const { price } = calculateTWD(p);
                const totalInventory = Object.values(p.inventory).reduce((a, b) => (a || 0) + (b || 0), 0);
                return (
                  <tr key={p.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <img src={p.imageUrl} className="w-12 h-12 rounded-xl object-cover shadow-sm" />
                        <div>
                          <div className="font-bold text-gray-800">{p.name}</div>
                          <div className="text-[10px] text-gray-400 mt-0.5">ID: {p.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 bg-blue-50 text-[#97CBFF] rounded-md text-[10px] font-bold block w-fit mb-1">{p.category}</span>
                      <span className="text-xs text-gray-500">{p.color}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1.5 max-w-xs">
                        {Object.entries(p.inventory).map(([size, stock]) => (
                          <div key={size} className="flex items-center border border-gray-100 rounded-md overflow-hidden bg-white shadow-sm">
                            <span className="px-1.5 py-0.5 bg-gray-50 text-[10px] font-bold border-r border-gray-100">{size}</span>
                            <span className={`px-1.5 py-0.5 text-[10px] font-bold ${stock && stock > 0 ? 'text-gray-700' : 'text-red-400'}`}>
                              {stock}
                            </span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="text-[10px] text-gray-400">₩{p.costKRW.toLocaleString()}</div>
                      <div className="font-black text-[#97CBFF]">${price.toLocaleString()}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => { setEditingProduct(p); setIsModalOpen(true); }} className="p-2.5 hover:bg-blue-100 text-[#97CBFF] rounded-xl transition-all"><Edit2 size={16} /></button>
                        <button onClick={() => handleDelete(p.id)} className="p-2.5 hover:bg-red-50 text-red-500 rounded-xl transition-all"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <ProductModal product={editingProduct} onClose={() => { setIsModalOpen(false); setEditingProduct(null); }} onSave={handleSave} />
      )}
    </div>
  );
};

export default InventoryView;
