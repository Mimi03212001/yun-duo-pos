
import React, { useState, useMemo, useEffect } from 'react';
import { Search, ShoppingCart, User, Plus, Minus, FileText, X, Package, Tag, Clock, ChevronLeft, ChevronRight, LayoutGrid, ListChecks, TicketPercent, Truck } from 'lucide-react';
import { Product, Member, Category, Order, OrderItem, Size, OrderStatus } from '../types';
import { CATEGORIES } from '../constants';

interface CheckoutViewProps {
  products: Product[];
  members: Member[];
  onCompleteOrder: (order: Order) => void;
}

const ITEMS_PER_PAGE = 12;

const CheckoutView: React.FC<CheckoutViewProps> = ({ products, members, onCompleteOrder }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'ALL'>('ALL');
  const [cart, setCart] = useState<{product: Product, size: Size, quantity: number}[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [shippingMethod, setShippingMethod] = useState('宅配');
  const [shippingAddress, setShippingAddress] = useState('');
  const [orderInitialStatus, setOrderInitialStatus] = useState<OrderStatus>('instock');
  const [selectingProduct, setSelectingProduct] = useState<Product | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [discount, setDiscount] = useState<number>(0);
  const [shippingFee, setShippingFee] = useState<number>(0);
  
  // Mobile UI state: 'products' | 'cart'
  const [activeTab, setActiveTab] = useState<'products' | 'cart'>('products');

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'ALL' || p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, selectedCategory]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const handleMemberChange = (id: string) => {
    setSelectedMemberId(id);
    const member = members.find(m => m.id === id);
    if (member?.shippingAddress) {
      setShippingAddress(member.shippingAddress);
    }
  };

  const addToCart = (product: Product, size: Size) => {
    const stock = product.inventory[size] || 0;
    if (stock <= 0 && orderInitialStatus === 'instock') {
        setOrderInitialStatus('preorder');
    }

    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id && item.size === size);
      if (existing) {
        return prev.map(item => 
          (item.product.id === product.id && item.size === size) 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { product, size, quantity: 1 }];
    });
    setSelectingProduct(null);
  };

  const updateCartQuantity = (productId: string, size: Size, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId && item.size === size) {
        const newQty = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const calculateTWDPrice = (p: Product) => {
    const costTWD = (p.costKRW / (p.exchangeRate || 1)) + p.otherCost;
    return Math.ceil(costTWD / (1 - p.margin));
  };

  const calculateTWDCost = (p: Product) => {
    return (p.costKRW / (p.exchangeRate || 1)) + p.otherCost;
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + (calculateTWDPrice(item.product) * item.quantity), 0);
  const totalAmount = Math.max(0, cartSubtotal - discount + shippingFee);
  
  const handleGenerateOrder = () => {
    if (cart.length === 0) return;

    const orderItems: OrderItem[] = cart.map(item => ({
      productId: item.product.id,
      name: item.product.name,
      size: item.size,
      priceTWD: calculateTWDPrice(item.product),
      quantity: item.quantity,
      costTWD: calculateTWDCost(item.product)
    }));

    // 利潤 = (售價 - 成本) * 數量 - 折扣
    const rawProfit = orderItems.reduce((sum, item) => 
      sum + ((item.priceTWD - item.costTWD) * item.quantity), 0);
    const totalProfit = rawProfit - discount;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      timestamp: Date.now(),
      items: orderItems,
      totalAmount,
      totalProfit,
      discount,
      shippingFee,
      memberId: selectedMemberId || undefined,
      status: orderInitialStatus,
      shippingMethod,
      shippingAddress
    };

    onCompleteOrder(newOrder);
    setCart([]);
    setSelectedMemberId('');
    setShippingAddress('');
    setDiscount(0);
    setShippingFee(0);
    setActiveTab('products'); // Return to products list after order
    alert(`訂單已成功生成，狀態：${getStatusLabel(orderInitialStatus)}`);
  };

  const getStatusLabel = (s: OrderStatus) => {
      switch(s) {
          case 'preorder': return '預購';
          case 'instock': return '現貨';
          case 'pending': return '待出貨';
          case 'shipped': return '已出貨';
          default: return s;
      }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full min-h-0 relative">
      
      {/* 1. Left Section: Product Selection */}
      <div className={`flex-1 flex flex-col min-h-0 ${activeTab === 'products' ? 'flex' : 'hidden lg:flex'}`}>
        <header className="mb-4 flex flex-col md:flex-row gap-4 items-center flex-shrink-0">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
            <input 
              type="text"
              placeholder="搜尋款式..."
              className="w-full pl-11 pr-4 py-3.5 rounded-[20px] border-none shadow-sm focus:ring-4 focus:ring-blue-100 outline-none text-base font-bold bg-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 w-full md:w-auto flex-shrink-0 custom-scrollbar">
            {['ALL', ...CATEGORIES].map(cat => (
              <button 
                key={cat}
                onClick={() => setSelectedCategory(cat as any)}
                className={`px-5 py-2.5 rounded-xl text-xs font-black whitespace-nowrap transition-all ${selectedCategory === cat ? 'bg-[#97CBFF] text-white shadow-md scale-105' : 'bg-white text-gray-400 shadow-sm hover:bg-gray-50'}`}
              >
                {cat === 'ALL' ? '全部' : cat}
              </button>
            ))}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar pb-24 lg:pb-4 flex flex-col">
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4 mb-6">
            {paginatedProducts.map(product => {
              const totalStock = Object.values(product.inventory).reduce((a, b) => (a || 0) + (b || 0), 0);
              return (
                <button
                  key={product.id}
                  onClick={() => setSelectingProduct(product)}
                  className={`bg-white rounded-[24px] p-2.5 shadow-sm hover:shadow-xl transition-all text-left flex flex-col relative overflow-hidden group border-2 border-transparent hover:border-[#97CBFF] active:scale-[0.98]`}
                >
                  <div className="relative aspect-square mb-2.5 overflow-hidden rounded-[18px] bg-gray-50">
                     <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    <div className={`absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full shadow-lg text-[8px] font-black text-white ${totalStock > 0 ? 'bg-[#97CBFF]' : 'bg-purple-500'}`}>
                      {totalStock > 0 ? `現貨 ${totalStock}` : '預購'}
                    </div>
                  </div>
                  
                  <div className="px-1 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-black text-xs text-gray-800 leading-tight mb-0.5 truncate">{product.name}</h3>
                      <div className="flex justify-between items-center">
                         <span className="text-gray-400 text-[8px] font-black uppercase tracking-widest">{product.color}</span>
                         <div className="text-[#97CBFF] font-black text-base tracking-tighter">${calculateTWDPrice(product)}</div>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="mt-auto py-2 flex items-center justify-center gap-2">
              <button 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-white shadow-sm text-[#97CBFF] disabled:opacity-30"
              >
                <ChevronLeft size={20} />
              </button>
              <span className="text-xs font-black text-gray-400 mx-2">{currentPage} / {totalPages}</span>
              <button 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-white shadow-sm text-[#97CBFF] disabled:opacity-30"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 2. Right Section: Cart */}
      <div className={`w-full lg:w-[400px] bg-white rounded-[40px] lg:rounded-[56px] shadow-2xl flex flex-col overflow-hidden border border-blue-50 flex-shrink-0 h-full ${activeTab === 'cart' ? 'flex' : 'hidden lg:flex'}`}>
        <div className="p-6 bg-gradient-to-br from-[#D2E9FF] to-blue-50/50 flex items-center justify-between flex-shrink-0 border-b border-blue-100">
          <div className="flex items-center gap-2 text-indigo-900">
            <div className="bg-[#97CBFF] p-2 rounded-xl text-white shadow-lg">
              <ShoppingCart size={20} />
            </div>
            <h2 className="text-xl font-black">待出貨單</h2>
          </div>
          <div className="bg-white/80 backdrop-blur-md text-[#97CBFF] px-3 py-1 rounded-lg text-xs font-black border border-blue-100 shadow-sm">
            {cart.length} 品項
          </div>
        </div>

        <div className="px-6 py-4 border-b space-y-4 flex-shrink-0 bg-white">
          <div className="bg-blue-50/30 p-3 rounded-[20px] border border-blue-100/50">
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setOrderInitialStatus('preorder')} className={`flex items-center justify-center gap-2 py-2.5 rounded-[12px] text-xs font-black transition-all ${orderInitialStatus === 'preorder' ? 'bg-purple-600 text-white shadow-lg' : 'bg-white text-purple-400 border-2 border-purple-100'}`}>
                <Clock size={14} /> 預購
              </button>
              <button onClick={() => setOrderInitialStatus('instock')} className={`flex items-center justify-center gap-2 py-2.5 rounded-[12px] text-xs font-black transition-all ${orderInitialStatus === 'instock' ? 'bg-[#97CBFF] text-white shadow-lg' : 'bg-white text-blue-400 border-2 border-blue-100'}`}>
                <Tag size={14} /> 現貨
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3">
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
              <select className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-none rounded-[12px] text-sm focus:ring-4 focus:ring-blue-100 outline-none font-bold appearance-none shadow-sm" value={selectedMemberId} onChange={(e) => handleMemberChange(e.target.value)}>
                <option value="">選擇會員...</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.parentName}</option>)}
              </select>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <TicketPercent className="absolute left-3 top-1/2 -translate-y-1/2 text-pink-300" size={16} />
                <input 
                  type="number"
                  placeholder="折扣..."
                  className="w-full pl-10 pr-4 py-2.5 bg-pink-50/30 border-none rounded-[12px] text-sm focus:ring-4 focus:ring-pink-100 outline-none font-bold shadow-sm placeholder-pink-200"
                  value={discount || ''}
                  onChange={(e) => setDiscount(Math.max(0, parseInt(e.target.value) || 0))}
                />
              </div>
              <div className="relative flex items-center">
                <Truck className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400" size={16} />
                <input 
                  type="number"
                  placeholder="運費..."
                  className="w-full pl-10 pr-12 py-2.5 bg-blue-50/30 border-none rounded-[12px] text-sm focus:ring-4 focus:ring-blue-100 outline-none font-bold shadow-sm placeholder-blue-200"
                  value={shippingFee || ''}
                  onChange={(e) => setShippingFee(Math.max(0, parseInt(e.target.value) || 0))}
                />
                <button 
                  onClick={() => setShippingFee(0)}
                  className={`absolute right-2 px-1.5 py-0.5 rounded-md text-[9px] font-black transition-all ${shippingFee === 0 ? 'bg-[#97CBFF] text-white shadow-sm' : 'bg-gray-100 text-gray-400'}`}
                >
                  免運
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/50 custom-scrollbar">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-300 space-y-3 opacity-30 py-8">
              <Package size={60} />
              <p className="text-lg font-black italic text-center">空空如也</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={`${item.product.id}-${item.size}`} className="flex gap-3 bg-white p-2.5 rounded-[20px] shadow-sm border border-gray-100">
                <img src={item.product.imageUrl} className="w-14 h-14 rounded-lg object-cover shadow-sm" />
                <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                  <div className="flex justify-between items-start">
                    <div className="font-black text-xs truncate text-gray-800 pr-1">{item.product.name}</div>
                    <span className="bg-[#97CBFF] text-white px-1.5 py-0.5 rounded-md text-[7px] font-black">{item.size}</span>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-[#97CBFF] font-black text-sm tracking-tighter">${calculateTWDPrice(item.product)}</span>
                    <div className="flex items-center gap-1.5 bg-gray-50 rounded-lg p-0.5">
                      <button onClick={() => updateCartQuantity(item.product.id, item.size, -1)} className="w-5 h-5 flex items-center justify-center bg-white rounded text-gray-400 shadow-sm active:scale-90"><Minus size={10} /></button>
                      <span className="text-xs font-black w-3 text-center">{item.quantity}</span>
                      <button onClick={() => updateCartQuantity(item.product.id, item.size, 1)} className="w-5 h-5 flex items-center justify-center bg-white rounded text-[#97CBFF] shadow-sm active:scale-90"><Plus size={10} /></button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 bg-white border-t-2 border-blue-50 space-y-3 flex-shrink-0">
          <div className="space-y-1">
            <div className="flex justify-between items-center px-1 text-[10px] font-black text-gray-300 uppercase tracking-widest">
              <span>商品小計</span>
              <span>${cartSubtotal.toLocaleString()}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between items-center px-1 text-[10px] font-black text-pink-400 uppercase tracking-widest">
                <span>活動折扣</span>
                <span>-${discount.toLocaleString()}</span>
              </div>
            )}
            {shippingFee > 0 && (
              <div className="flex justify-between items-center px-1 text-[10px] font-black text-blue-400 uppercase tracking-widest">
                <span>運費加計</span>
                <span>+${shippingFee.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between items-center px-1 border-t border-gray-50 pt-2">
              <span className="text-gray-400 font-black uppercase text-[8px] tracking-widest">總計金額</span>
              <span className="text-[#97CBFF] text-3xl font-black tracking-tighter">${totalAmount.toLocaleString()}</span>
            </div>
          </div>
          <button disabled={cart.length === 0} onClick={handleGenerateOrder} className={`w-full py-4 rounded-[20px] font-black text-lg shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95 mb-14 lg:mb-0 ${orderInitialStatus === 'preorder' ? 'bg-purple-600 text-white' : 'bg-[#97CBFF] text-white'}`}>
            <FileText size={20} /> 確認出單
          </button>
        </div>
      </div>

      {/* 3. Mobile Navigation Tab Bar */}
      <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-[55] w-[90%] max-w-[340px] bg-white/80 backdrop-blur-xl border border-blue-100 rounded-[32px] shadow-2xl p-1.5 flex gap-1">
        <button 
          onClick={() => setActiveTab('products')}
          className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-[26px] transition-all ${activeTab === 'products' ? 'bg-[#97CBFF] text-white shadow-lg' : 'text-gray-400 hover:bg-blue-50'}`}
        >
          <LayoutGrid size={20} strokeWidth={2.5} />
          <span className="font-black text-sm">挑款式</span>
        </button>
        <button 
          onClick={() => setActiveTab('cart')}
          className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-[26px] transition-all relative ${activeTab === 'cart' ? 'bg-[#97CBFF] text-white shadow-lg' : 'text-gray-400 hover:bg-blue-50'}`}
        >
          <ListChecks size={20} strokeWidth={2.5} />
          <span className="font-black text-sm">購物車</span>
          {cart.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black border-2 border-white">
              {cart.length}
            </span>
          )}
        </button>
      </div>

      {/* 4. Product Selection Modal */}
      {selectingProduct && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xl">
          <div className="bg-white w-full max-w-lg rounded-[48px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border border-white/20">
            <div className="p-6 flex items-center justify-between border-b border-gray-50 bg-gray-50/30">
              <div className="flex items-center gap-4">
                <img src={selectingProduct.imageUrl} className="w-14 h-14 rounded-2xl object-cover shadow-lg" />
                <div>
                  <h3 className="font-black text-xl text-gray-800">{selectingProduct.name}</h3>
                  <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-0.5">{selectingProduct.color}</p>
                </div>
              </div>
              <button onClick={() => setSelectingProduct(null)} className="p-3 hover:bg-gray-100 rounded-full text-gray-300"><X size={24} /></button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[60vh] custom-scrollbar">
              <div className="grid grid-cols-2 gap-3">
                {(Object.keys(selectingProduct.inventory) as Size[]).map(size => {
                  const stock = selectingProduct.inventory[size] || 0;
                  return (
                    <button key={size} onClick={() => addToCart(selectingProduct, size)} className={`flex items-center flex-col justify-center py-5 rounded-[24px] border-4 transition-all ${stock > 0 || orderInitialStatus === 'preorder' ? 'border-blue-50 hover:border-[#97CBFF] hover:bg-blue-50 bg-white shadow-sm' : 'border-gray-50 bg-gray-50 opacity-60'}`}>
                      <span className="font-black text-xl text-gray-800">{size}</span>
                      <div className={`mt-1.5 px-2 py-0.5 rounded-full text-[9px] font-black ${stock > 0 ? 'bg-blue-100 text-[#97CBFF]' : 'bg-purple-100 text-purple-600'}`}>
                        {stock > 0 ? `現貨 ${stock}` : '預購'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckoutView;
