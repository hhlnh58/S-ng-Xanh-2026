
import React, { useState } from 'react';
import { useAppContext } from './context';
import { MarketItem, Order } from './types';
import { formatCurrency, timeSince } from './utils';
import { GlassCard, Badge, CreateMarketItemModal, SectionHeader, ChatWindow, RatingModal } from './components';

// Fix: Use React.FC to handle React-specific props like 'key' in lists
const OrderCard: React.FC<{ order: Order, type: 'BUY' | 'SELL', onRate?: () => void }> = ({ order, type, onRate }) => {
  const { confirmOrder, cancelOrder, disputeOrder, user } = useAppContext();

  const getStatusColor = () => {
    switch (order.status) {
      case 'PENDING': return 'orange';
      case 'COMPLETED': return 'green';
      case 'CANCELLED': return 'gray';
      case 'DISPUTED': return 'red';
      default: return 'gray';
    }
  };

  const getStatusLabel = () => {
    switch (order.status) {
      case 'PENDING': return 'Đang giữ GP';
      case 'COMPLETED': return 'Hoàn tất';
      case 'CANCELLED': return 'Đã hủy';
      case 'DISPUTED': return 'Khiếu nại';
      default: return order.status;
    }
  };

  return (
    <div className="bg-white p-5 rounded-[24px] border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex gap-4 mb-3">
        <img src={order.itemImage} className="w-14 h-14 rounded-xl object-cover border border-gray-50" />
        <div className="flex-1 min-w-0">
          <h4 className="font-black text-gray-800 text-xs truncate">{order.itemName}</h4>
          <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">
            {type === 'BUY' ? `Người bán: ${order.sellerName}` : `Người mua: ${order.buyerName}`}
          </p>
          <div className="mt-2">
            <Badge color={getStatusColor()}>{getStatusLabel()}</Badge>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm font-black text-indigo-600 leading-none">{formatCurrency(order.amount)} GP</p>
          <p className="text-[9px] text-gray-300 font-bold uppercase mt-1">{timeSince(order.timestamp)}</p>
        </div>
      </div>

      {order.status === 'PENDING' && (
        <div className="flex gap-2 mt-3 pt-3 border-t border-gray-50">
          {type === 'BUY' && (
            <>
              <button 
                onClick={() => confirmOrder(order.id)}
                className="flex-1 py-2.5 bg-green-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:scale-105 transition-transform shadow-lg shadow-green-50"
              >
                Nhận hàng & Giải ngân
              </button>
              <button 
                onClick={() => disputeOrder(order.id)}
                className="px-3 py-2.5 bg-red-50 text-red-500 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-red-100"
              >
                Khiếu nại
              </button>
            </>
          )}
          {type === 'SELL' && (
            <p className="text-[9px] text-gray-400 font-bold italic w-full text-center py-2">Chờ người mua xác nhận nhận hàng để nhận GP.</p>
          )}
          <button 
            onClick={() => { if(confirm("Xác nhận hủy đơn và hoàn điểm?")) cancelOrder(order.id) }}
            className="px-3 py-2.5 bg-gray-50 text-gray-400 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-gray-100"
          >
            Hủy
          </button>
        </div>
      )}

      {order.status === 'COMPLETED' && type === 'BUY' && !order.isRated && (
           <button 
             onClick={onRate}
             className="w-full mt-3 py-2.5 bg-yellow-400 text-yellow-900 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg shadow-yellow-100 hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
           >
             <i className="fa-solid fa-star"></i> Đánh giá Người bán
           </button>
      )}

      {order.status === 'DISPUTED' && (
        <div className="mt-3 p-3 bg-red-50 border border-red-100 rounded-xl">
          <p className="text-[9px] text-red-600 font-bold leading-relaxed">
            <i className="fa-solid fa-triangle-exclamation mr-2"></i>
            Hệ thống đang xem xét khiếu nại. Điểm GP sẽ được giữ cho đến khi có quyết định từ Admin.
          </p>
        </div>
      )}
    </div>
  );
};

const MarketView = () => {
  const { marketItems, user, buyItem, orders, allUsers } = useAppContext();
  const [filter, setFilter] = useState<'ALL' | 'VOUCHER' | 'ITEM' | 'DOC'>('ALL');
  const [marketType, setMarketType] = useState<'SYSTEM' | 'COMMUNITY' | 'ORDERS'>('SYSTEM');
  const [showCreateAdmin, setShowCreateAdmin] = useState(false);
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [chatPartnerId, setChatPartnerId] = useState<string | null>(null);
  const [ratingOrderId, setRatingOrderId] = useState<string | null>(null);
  
  const [pendingPurchase, setPendingPurchase] = useState<MarketItem | null>(null);

  const filtered = marketItems.filter(item => {
    const matchesType = marketType === 'SYSTEM' ? !item.isUserListing : item.isUserListing;
    const matchesFilter = filter === 'ALL' ? true : item.category === filter;
    return matchesType && matchesFilter && (item.status === 'AVAILABLE' || item.status === 'IN_ESCROW');
  });

  const myOrders = orders.filter(o => o.buyerId === user.id);
  const mySales = orders.filter(o => o.sellerId === user.id);

  const handleBuyClick = (item: MarketItem) => {
    if (user.level < 2) return alert("❌ Bạn cần đạt Cấp độ 2 (Cây Con) để bắt đầu giao dịch.");
    if (user.points < item.price) return alert("❌ Số dư GP của bạn không đủ.");
    if (item.sellerId === user.id) return alert("❌ Bạn không thể mua đồ của chính mình.");
    setPendingPurchase(item);
  };

  const confirmPurchase = () => {
    if (!pendingPurchase) return;
    const success = buyItem(pendingPurchase);
    if (success) {
      setPendingPurchase(null);
      setMarketType('ORDERS');
    }
  };

  const getSellerRating = (sellerId: string) => {
      const u = allUsers.find(user => user.id === sellerId);
      return u ? { rating: u.rating || 0, count: u.reviewCount || 0 } : { rating: 0, count: 0 };
  };
  
  return (
    <div className="pt-20 pb-24 px-4 lg:pt-8 lg:px-8 lg:pl-72 max-w-screen-2xl mx-auto min-h-screen animate-enter">
      {/* GP Header with Escrow visibility */}
      <div className="glass-card p-8 lg:p-10 bg-gradient-to-br from-blue-600 to-indigo-950 text-white border-none shadow-2xl mb-8 lg:mb-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 lg:gap-12 rounded-[40px] relative overflow-hidden">
         <div className="relative z-10">
            <p className="text-[10px] font-black uppercase tracking-[0.35em] opacity-60 mb-3 px-1">GREEN WALLET</p>
            <h2 className="text-4xl lg:text-6xl font-black tracking-tighter mb-3 leading-none">{formatCurrency(user.points)} <span className="text-xl font-normal opacity-40">GP</span></h2>
            <div className="flex gap-4">
               <div className="bg-yellow-500/20 px-5 py-2.5 rounded-full text-[9px] font-black uppercase tracking-widest border border-yellow-400/30 backdrop-blur-3xl shadow-xl flex items-center">
                  <i className="fa-solid fa-lock mr-2 text-yellow-400 animate-pulse"></i> 
                  Đang giữ (Escrow): {formatCurrency(user.escrowPoints)} GP
               </div>
            </div>
         </div>
         <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto relative z-10">
            <button onClick={() => setShowCreateUser(true)} className="px-8 py-4 bg-white text-indigo-950 rounded-[32px] font-black text-[10px] uppercase tracking-[0.3em] shadow-2xl hover:scale-105 active:scale-95 transition-all whitespace-nowrap">
               + ĐĂNG BÁN ĐỒ CŨ
            </button>
         </div>
         <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-blue-400/20 rounded-full blur-[100px]"></div>
      </div>

      {/* Main Tabs */}
      <div className="flex justify-center mb-8">
         <div className="bg-white p-1.5 rounded-[24px] shadow-lg flex gap-1.5 border border-gray-100 overflow-x-auto hide-scrollbar">
            <button 
               onClick={() => setMarketType('SYSTEM')}
               className={`px-6 py-3 rounded-[20px] font-black text-[9px] uppercase tracking-widest transition-all whitespace-nowrap ${marketType === 'SYSTEM' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100' : 'text-gray-400 hover:bg-gray-50'}`}
            >
               <i className="fa-solid fa-building-shield mr-2"></i> Quà Hệ Thống
            </button>
            <button 
               onClick={() => setMarketType('COMMUNITY')}
               className={`px-6 py-3 rounded-[20px] font-black text-[9px] uppercase tracking-widest transition-all whitespace-nowrap ${marketType === 'COMMUNITY' ? 'bg-green-600 text-white shadow-xl shadow-green-100' : 'text-gray-400 hover:bg-gray-50'}`}
            >
               <i className="fa-solid fa-people-arrows mr-2"></i> Chợ Đồ Cũ
            </button>
            <button 
               onClick={() => setMarketType('ORDERS')}
               className={`px-6 py-3 rounded-[20px] font-black text-[9px] uppercase tracking-widest transition-all whitespace-nowrap ${marketType === 'ORDERS' ? 'bg-blue-600 text-white shadow-xl shadow-blue-100' : 'text-gray-400 hover:bg-gray-50'}`}
            >
               <i className="fa-solid fa-clipboard-list mr-2"></i> Giao dịch
            </button>
         </div>
      </div>

      {marketType !== 'ORDERS' ? (
        <>
          <div className="flex gap-3 mb-8 overflow-x-auto hide-scrollbar px-2 pb-2">
            {['ALL', 'VOUCHER', 'ITEM', 'DOC'].map(f => (
              <button 
                key={f} 
                onClick={() => setFilter(f as any)}
                className={`px-6 py-3 lg:px-10 lg:py-4 rounded-[24px] font-black text-[9px] lg:text-[10px] uppercase tracking-[0.3em] transition-all whitespace-nowrap shadow-sm ${filter === f ? 'bg-gray-800 text-white shadow-2xl shadow-gray-200 -translate-y-1' : 'bg-white text-gray-400 hover:bg-gray-100'}`}
              >
                {f === 'ALL' ? 'Tất cả' : f === 'VOUCHER' ? 'Mã ưu đãi' : f === 'ITEM' ? 'Hiện vật' : 'Tài liệu số'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.length === 0 && (
              <div className="col-span-full text-center py-20 flex flex-col items-center opacity-50">
                  <i className="fa-solid fa-box-open text-6xl text-gray-200 mb-6"></i>
                  <p className="text-gray-400 font-bold text-lg">Chưa có vật phẩm nào.</p>
              </div>
            )}
            {filtered.map(item => {
              const sellerStats = getSellerRating(item.sellerId);
              return (
              <GlassCard key={item.id} className="flex flex-col group hover:-translate-y-3 transition-all duration-500 bg-white border-white overflow-hidden p-0 shadow-xl shadow-gray-200/40 rounded-[32px]">
                <div className="h-56 lg:h-64 bg-gray-50 relative overflow-hidden shrink-0">
                    <img src={item.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[2.5s]" />
                    <div className="absolute top-5 left-5 lg:top-6 lg:left-6 glass-panel px-4 py-2 rounded-[16px] text-[9px] font-black text-white uppercase tracking-[0.3em] border-white/20 shadow-2xl">
                      {item.category === 'DOC' ? 'TÀI LIỆU' : item.category}
                    </div>
                    {item.status === 'IN_ESCROW' && (
                       <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-sm">
                          <Badge color="orange">Đang giao dịch</Badge>
                       </div>
                    )}
                </div>
                <div className="p-6 flex-1 flex flex-col">
                    <h4 className="text-base lg:text-lg font-black text-gray-800 mb-1 leading-tight tracking-tight h-10 line-clamp-2">{item.name}</h4>
                    
                    {/* Seller Info & Rating */}
                    <div className="flex justify-between items-center mb-6">
                        <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest truncate max-w-[50%]">Bởi {item.sellerName}</p>
                        {item.isUserListing && sellerStats.count > 0 && (
                            <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-lg border border-yellow-100">
                                <i className="fa-solid fa-star text-[9px] text-yellow-500"></i>
                                <span className="text-[9px] font-bold text-yellow-700">{sellerStats.rating.toFixed(1)}</span>
                                <span className="text-[8px] text-gray-400">({sellerStats.count})</span>
                            </div>
                        )}
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-3">
                      <div className="flex flex-col min-w-0">
                          <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1 leading-none">GP Cần đổi</span>
                          <span className={`text-2xl lg:text-3xl font-black ${item.isUserListing ? 'text-green-600' : 'text-indigo-600'} tracking-tighter leading-none truncate`}>
                            {formatCurrency(item.price)} <span className="text-xs font-normal">GP</span>
                          </span>
                      </div>
                      
                      <div className="flex gap-2">
                        {item.isUserListing && item.sellerId !== user.id && (
                            <button 
                                onClick={() => setChatPartnerId(item.sellerId)}
                                className="w-12 h-12 lg:h-14 lg:w-14 rounded-[20px] lg:rounded-[24px] flex items-center justify-center bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-blue-50"
                            >
                                <i className="fa-solid fa-comment-dots"></i>
                            </button>
                        )}
                        <button 
                            disabled={item.status === 'IN_ESCROW'}
                            onClick={() => handleBuyClick(item)}
                            className={`px-5 h-12 lg:h-14 rounded-[20px] lg:rounded-[24px] flex items-center justify-center gap-2 transition-all shadow-xl shrink-0 font-black text-[9px] uppercase tracking-widest ${
                            item.status === 'IN_ESCROW' ? 'bg-gray-100 text-gray-400 cursor-not-allowed' :
                            item.isUserListing ? 'bg-green-50 text-green-600 hover:bg-green-600 hover:text-white shadow-green-50' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white shadow-indigo-50'
                            }`}
                        >
                            <span>Đổi ngay</span>
                            <i className={`fa-solid ${item.category === 'DOC' ? 'fa-download' : 'fa-basket-shopping'}`}></i>
                        </button>
                      </div>
                    </div>
                </div>
              </GlassCard>
            )})}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-enter">
          <div className="space-y-6">
            <SectionHeader title="🛒 Đơn hàng bạn đã mua" />
            {myOrders.length === 0 ? (
               <p className="text-center py-10 bg-gray-50 rounded-[32px] text-gray-400 font-bold italic">Bạn chưa thực hiện giao dịch nào.</p>
            ) : (
              myOrders.map(o => (
                  <OrderCard 
                    key={o.id} 
                    order={o} 
                    type="BUY" 
                    onRate={() => {
                        const sellerId = o.sellerId;
                        if(sellerId === 'admin') return alert("Không thể đánh giá Admin.");
                        setRatingOrderId(o.id);
                    }}
                  />
              ))
            )}
          </div>
          <div className="space-y-6">
            <SectionHeader title="📦 Đơn hàng bạn đang bán" />
            {mySales.length === 0 ? (
               <p className="text-center py-10 bg-gray-50 rounded-[32px] text-gray-400 font-bold italic">Chưa có ai mua đồ của bạn.</p>
            ) : (
              mySales.map(o => <OrderCard key={o.id} order={o} type="SELL" />)
            )}
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {pendingPurchase && (
         <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-xl flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-lg rounded-[40px] p-8 lg:p-10 animate-enter shadow-2xl relative">
                <button onClick={() => setPendingPurchase(null)} className="absolute top-8 right-8 text-gray-300 hover:text-gray-900 transition-colors"><i className="fa-solid fa-xmark text-xl"></i></button>
                <div className="flex flex-col items-center text-center">
                    <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-[28px] flex items-center justify-center text-3xl mb-6">
                        <i className="fa-solid fa-shield-halved"></i>
                    </div>
                    <h2 className="text-xl font-black text-gray-800 tracking-tighter uppercase mb-2">Giao dịch Escrow GP</h2>
                    <p className="text-sm font-medium text-gray-500 mb-8 leading-relaxed px-4">
                      Hệ thống sẽ tạm giữ <span className="text-indigo-600 font-black">{formatCurrency(pendingPurchase.price)} GP</span> của bạn. Điểm chỉ được chuyển cho người bán khi bạn xác nhận "Đã nhận hàng".
                    </p>
                    
                    <div className="w-full flex flex-col gap-3">
                        <button onClick={confirmPurchase} className="w-full py-5 bg-indigo-600 text-white rounded-[24px] font-black text-xs uppercase tracking-[0.3em] shadow-xl shadow-indigo-200 hover:scale-[1.02] transition-transform">XÁC NHẬN ĐẶT CỌC</button>
                        <button onClick={() => setPendingPurchase(null)} className="w-full py-5 bg-gray-50 text-gray-400 rounded-[24px] font-black text-xs uppercase tracking-[0.3em] hover:bg-gray-100 transition-colors">HỦY BỎ</button>
                    </div>
                </div>
            </div>
         </div>
      )}

      {showCreateUser && <CreateMarketItemModal onClose={() => setShowCreateUser(false)} isUser={true} />}
      {chatPartnerId && <ChatWindow partnerId={chatPartnerId} onClose={() => setChatPartnerId(null)} />}
      {ratingOrderId && (
          <RatingModal 
             orderId={ratingOrderId} 
             targetUserId={myOrders.find(o => o.id === ratingOrderId)?.sellerId || ''} 
             onClose={() => setRatingOrderId(null)} 
          />
      )}
    </div>
  );
};

export default MarketView;
