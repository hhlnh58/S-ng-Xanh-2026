
import React, { useState } from 'react';
import { useAppContext } from './context';
import { GlassCard, Badge, SectionHeader } from './components';
import { timeSince } from './utils';

const AdminView = () => {
  const { ecoLocations, approveEcoLocation, rejectEcoLocation, allUsers, comments, deleteComment, dismissCommentReports } = useAppContext();
  const [activeTab, setActiveTab] = useState<'PENDING' | 'VERIFIED' | 'USERS' | 'COMMENTS'>('PENDING');

  const pendingLocations = ecoLocations.filter(loc => loc.status === 'USER_REPORTED');
  const verifiedLocations = ecoLocations.filter(loc => loc.status === 'VERIFIED');
  const reportedComments = comments.filter(c => c.reports && c.reports.length > 0);

  return (
    <div className="pt-20 pb-32 px-4 lg:pt-8 lg:px-8 lg:pl-72 max-w-screen-2xl mx-auto min-h-screen animate-enter">
      <div className="mb-8">
        <h2 className="text-3xl font-black text-gray-800 uppercase tracking-tighter">Bảng Quản Trị</h2>
        <p className="text-sm font-medium text-gray-500">Quản lý nội dung và phê duyệt cộng đồng</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-3 mb-8 overflow-x-auto hide-scrollbar pb-2">
         <button 
           onClick={() => setActiveTab('PENDING')}
           className={`px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border ${activeTab === 'PENDING' ? 'bg-orange-500 text-white border-orange-500 shadow-lg shadow-orange-200' : 'bg-white text-gray-400 border-transparent hover:bg-gray-50'}`}
         >
             <i className="fa-solid fa-clock mr-2"></i> Chờ Duyệt ({pendingLocations.length})
         </button>
         <button 
           onClick={() => setActiveTab('VERIFIED')}
           className={`px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border ${activeTab === 'VERIFIED' ? 'bg-green-600 text-white border-green-600 shadow-lg shadow-green-200' : 'bg-white text-gray-400 border-transparent hover:bg-gray-50'}`}
         >
             <i className="fa-solid fa-check-circle mr-2"></i> Đã Duyệt ({verifiedLocations.length})
         </button>
         <button 
           onClick={() => setActiveTab('COMMENTS')}
           className={`px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border ${activeTab === 'COMMENTS' ? 'bg-red-500 text-white border-red-500 shadow-lg shadow-red-200' : 'bg-white text-gray-400 border-transparent hover:bg-gray-50'}`}
         >
             <i className="fa-solid fa-flag mr-2"></i> Bình Luận ({reportedComments.length})
         </button>
         <button 
           onClick={() => setActiveTab('USERS')}
           className={`px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border ${activeTab === 'USERS' ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200' : 'bg-white text-gray-400 border-transparent hover:bg-gray-50'}`}
         >
             <i className="fa-solid fa-users mr-2"></i> Thành Viên ({allUsers.length})
         </button>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {activeTab === 'PENDING' && (
              <>
                {pendingLocations.length === 0 ? (
                    <div className="col-span-full py-20 text-center opacity-50">
                        <i className="fa-solid fa-clipboard-check text-6xl text-gray-200 mb-4"></i>
                        <p className="text-gray-400 font-bold">Không có yêu cầu nào đang chờ.</p>
                    </div>
                ) : (
                    pendingLocations.map(loc => (
                        <GlassCard key={loc.id} className="bg-white border-l-4 border-l-orange-400 flex flex-col h-full">
                            <div className="flex justify-between items-start mb-4">
                                <Badge color="orange">Chờ duyệt</Badge>
                                <span className="text-[9px] font-bold text-gray-400 uppercase">ID: {loc.id}</span>
                            </div>
                            
                            <div className="flex items-center gap-4 mb-4">
                                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-500 text-2xl">
                                    <i className={`fa-solid ${loc.type === 'BATTERY' ? 'fa-battery-full' : loc.type === 'CLOTHES' ? 'fa-shirt' : loc.type === 'REFILL' ? 'fa-faucet-drip' : 'fa-recycle'}`}></i>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-black text-gray-800 text-sm truncate">{loc.name}</h3>
                                    <p className="text-[10px] text-gray-500 truncate">{loc.address}</p>
                                </div>
                            </div>

                            <div className="bg-gray-50 p-3 rounded-xl mb-4 flex-1">
                                <p className="text-xs text-gray-600 font-medium italic">"{loc.description}"</p>
                                <div className="mt-2 text-[9px] font-bold text-gray-400">
                                    Người báo cáo: {loc.reporterId || 'Ẩn danh'}
                                </div>
                            </div>

                            <div className="flex gap-2 mt-auto">
                                <button 
                                    onClick={() => approveEcoLocation(loc.id)}
                                    className="flex-1 py-3 bg-green-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-green-700 transition-colors"
                                >
                                    <i className="fa-solid fa-check mr-1"></i> Chấp thuận
                                </button>
                                <button 
                                    onClick={() => rejectEcoLocation(loc.id)}
                                    className="flex-1 py-3 bg-red-50 text-red-500 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-100 transition-colors"
                                >
                                    <i className="fa-solid fa-xmark mr-1"></i> Từ chối
                                </button>
                            </div>
                            
                            <button className="w-full mt-2 py-2 text-[9px] font-bold text-blue-500 uppercase hover:underline" onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${loc.coordinates[0]},${loc.coordinates[1]}`, '_blank')}>
                                Xem vị trí trên Google Maps
                            </button>
                        </GlassCard>
                    ))
                )}
              </>
          )}

          {activeTab === 'VERIFIED' && (
              verifiedLocations.map(loc => (
                  <GlassCard key={loc.id} className="bg-white border-l-4 border-l-green-500 opacity-80 hover:opacity-100 transition-opacity">
                      <div className="flex justify-between items-start mb-4">
                          <Badge color="green">Đã xác thực</Badge>
                          <div className="flex gap-1 text-yellow-400 text-xs">
                             <i className="fa-solid fa-star"></i>
                             <span className="text-gray-500 font-bold ml-1">{loc.averageRating.toFixed(1)}</span>
                          </div>
                      </div>
                      <h3 className="font-black text-gray-800 text-sm mb-1">{loc.name}</h3>
                      <p className="text-[10px] text-gray-500 mb-4 truncate">{loc.address}</p>
                      <button 
                         onClick={() => rejectEcoLocation(loc.id)} 
                         className="w-full py-2 border border-red-100 text-red-400 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-red-50"
                      >
                         Gỡ bỏ địa điểm
                      </button>
                  </GlassCard>
              ))
          )}

          {activeTab === 'COMMENTS' && (
              <>
                {reportedComments.length === 0 ? (
                    <div className="col-span-full py-20 text-center opacity-50">
                        <i className="fa-solid fa-comments text-6xl text-gray-200 mb-4"></i>
                        <p className="text-gray-400 font-bold">Không có bình luận nào bị báo cáo.</p>
                    </div>
                ) : (
                    reportedComments.map(c => (
                        <GlassCard key={c.id} className="bg-white border-l-4 border-l-red-500 flex flex-col h-full">
                            <div className="flex justify-between items-start mb-4">
                                <Badge color="red">Bị báo cáo</Badge>
                                <span className="text-[9px] font-bold text-gray-400 uppercase">{timeSince(c.timestamp)}</span>
                            </div>

                            <div className="flex items-center gap-3 mb-3">
                                <img src={c.userAvatar} className="w-8 h-8 rounded-full bg-gray-100" />
                                <div>
                                    <p className="text-xs font-black text-gray-800">{c.userName}</p>
                                    <p className="text-[9px] text-gray-400 font-bold">ID: {c.userId}</p>
                                </div>
                            </div>

                            <div className="bg-gray-50 p-3 rounded-xl mb-4 border border-gray-100">
                                <p className="text-xs font-medium text-gray-700">"{c.content}"</p>
                            </div>

                            <div className="mb-4">
                                <p className="text-[9px] font-black text-red-500 uppercase tracking-widest mb-2">Lý do báo cáo ({c.reports?.length || 0}):</p>
                                <div className="space-y-1 max-h-20 overflow-y-auto custom-scrollbar">
                                    {c.reports?.map((r, i) => (
                                        <div key={i} className="text-[9px] text-gray-500 bg-red-50 p-1.5 rounded-lg border border-red-100">
                                            <span className="font-bold">{r.userName}:</span> {r.reason}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex gap-2 mt-auto">
                                <button 
                                    onClick={() => dismissCommentReports(c.id)}
                                    className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-200 transition-colors"
                                >
                                    Giữ lại (Bỏ qua)
                                </button>
                                <button 
                                    onClick={() => deleteComment(c.id, c.postId)}
                                    className="flex-1 py-3 bg-red-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-600 transition-colors"
                                >
                                    Xóa Bình Luận
                                </button>
                            </div>
                        </GlassCard>
                    ))
                )}
              </>
          )}

          {activeTab === 'USERS' && (
              allUsers.map((u, i) => (
                  <div key={i} className="bg-white p-4 rounded-[24px] border border-gray-100 flex items-center gap-4">
                      <img src={u.avatar} className="w-12 h-12 rounded-full border border-gray-100" />
                      <div className="flex-1 min-w-0">
                          <h4 className="font-black text-gray-800 text-sm truncate">{u.name}</h4>
                          <p className="text-[10px] font-bold text-gray-400 uppercase">{u.unit}</p>
                      </div>
                      <div className="text-right">
                          <p className="font-black text-green-600 text-xs">{u.points} GP</p>
                          <p className="text-[9px] text-gray-400">Lv.{u.level}</p>
                      </div>
                  </div>
              ))
          )}
      </div>
    </div>
  );
};

export default AdminView;
