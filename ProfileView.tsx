

import React, { useState } from 'react';
import { useAppContext } from './context';
import { PrivacyLevel, User, Certificate } from './types';
import { formatCurrency, timeSince } from './utils';
import { GlassCard, SectionHeader, Badge, TicketModal } from './components';

const ProfileView = () => {
  const { user, logout, updateUser, allUsers, removeFriend, issueCertificate, tickets } = useAppContext();
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'TICKETS' | 'HISTORY' | 'FRIENDS' | 'SETTINGS'>('OVERVIEW');
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  
  const [editForm, setEditForm] = useState({ 
    name: user.name, 
    phone: user.phone,
    email: user.email,
    unit: user.unit,
    privacyProfile: user.privacy?.profile || 'PUBLIC',
    privacyPosts: user.privacy?.posts || 'PUBLIC',
    hideContact: false
  });

  const myFriends = allUsers.filter(u => user.friends.includes(u.id!));
  const myTickets = tickets.filter(t => t.userId === user.id);

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(user, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `song_xanh_data_${user.id}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    alert("Dữ liệu của bạn đã được đóng gói và tải xuống thành công.");
  };

  const handleDeleteAccount = () => {
    alert("Yêu cầu xóa tài khoản đã được ghi nhận. Tài khoản sẽ bị vô hiệu hóa và xóa vĩnh viễn sau 30 ngày theo quy định lưu trữ dữ liệu.");
    logout();
  };

  return (
    <div className="pt-20 pb-32 px-4 lg:pt-8 lg:px-8 lg:pl-72 max-w-screen-2xl mx-auto min-h-screen animate-enter">
       {/* Profile Header - Redesigned with Rich Gradient */}
       <div className="relative mb-8 rounded-[40px] overflow-hidden p-8 lg:p-10 shadow-2xl shadow-green-900/20 group">
          {/* Background Layers */}
          <div className="absolute inset-0 bg-gradient-to-br from-green-500 via-emerald-600 to-teal-800 transition-all duration-500"></div>
          
          {/* Decorative Orbs */}
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-white/10 rounded-full blur-[80px] mix-blend-overlay pointer-events-none"></div>
          <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-teal-300/20 rounded-full blur-[60px] mix-blend-overlay pointer-events-none"></div>
          
          {/* Noise Texture Overlay (Optional for texture) */}
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}></div>

          <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
             {/* Avatar Section */}
             <div className="relative shrink-0">
                <div className="w-32 h-32 lg:w-40 lg:h-40 rounded-full p-1.5 bg-white/20 backdrop-blur-sm border border-white/30 shadow-2xl relative">
                   <img src={user.avatar} className="w-full h-full object-cover rounded-full border-4 border-white/10" />
                   {/* Edit Avatar Overlay */}
                   <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                      <i className="fa-solid fa-camera text-white text-2xl drop-shadow-md"></i>
                   </div>
                </div>
                {/* Check Badge */}
                <div className="absolute bottom-2 right-2 bg-blue-500 text-white w-10 h-10 rounded-full flex items-center justify-center border-[4px] border-emerald-700 shadow-lg z-20">
                   <i className="fa-solid fa-check text-sm"></i>
                </div>
             </div>
             
             {/* Info Section */}
             <div className="flex-1 text-center md:text-left min-w-0">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/20 backdrop-blur-md border border-white/10 mb-3">
                    <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                    <span className="text-[10px] font-black text-white/90 uppercase tracking-[0.2em]">{user.unit}</span>
                </div>
                
                <h2 className="text-3xl lg:text-5xl font-black tracking-tighter text-white leading-tight mb-2 drop-shadow-sm">
                  {user.name}
                </h2>
                
                <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-6">
                   <div className="px-3 py-1 rounded-lg bg-white/20 backdrop-blur-sm border border-white/20 text-white text-[10px] font-black uppercase tracking-widest">
                      Lv.{user.level} {user.level >= 5 ? 'Senior' : 'Junior'}
                   </div>
                   {user.role === 'ADMIN' && (
                      <div className="px-3 py-1 rounded-lg bg-yellow-400/20 backdrop-blur-sm border border-yellow-400/30 text-yellow-200 text-[10px] font-black uppercase tracking-widest">
                         Quản trị viên
                      </div>
                   )}
                   {user.badges.slice(0, 3).map((b, i) => (
                      <div key={i} className="px-3 py-1 rounded-lg bg-emerald-900/30 backdrop-blur-sm border border-white/10 text-emerald-100 text-[10px] font-black uppercase tracking-widest">
                         {b}
                      </div>
                   ))}
                </div>

                {/* Desktop Stats Row (Inside Header now) */}
                <div className="flex items-center justify-center md:justify-start gap-4">
                   <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white/10 border border-white/10 hover:bg-white/20 transition-colors backdrop-blur-md">
                      <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white text-lg">
                         <i className="fa-solid fa-wallet"></i>
                      </div>
                      <div className="text-left">
                         <p className="text-xl font-black text-white leading-none">{formatCurrency(user.points)}</p>
                         <p className="text-[9px] font-bold text-white/60 uppercase tracking-widest">Green Point</p>
                      </div>
                   </div>

                   <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white/10 border border-white/10 hover:bg-white/20 transition-colors backdrop-blur-md">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-400 to-yellow-400 flex items-center justify-center text-white text-lg shadow-lg">
                         <i className="fa-solid fa-fire"></i>
                      </div>
                      <div className="text-left">
                         <p className="text-xl font-black text-white leading-none">{user.streak}</p>
                         <p className="text-[9px] font-bold text-white/60 uppercase tracking-widest">Ngày Streak</p>
                      </div>
                   </div>
                </div>
             </div>
          </div>
       </div>

       {/* Tabs Navigation */}
       <div className="flex gap-3 mb-8 mt-6 px-1 overflow-x-auto hide-scrollbar pb-2">
          {[
            { id: 'OVERVIEW', label: 'TỔNG QUAN', icon: 'fa-chart-pie' },
            { id: 'TICKETS', label: 'VÉ CỦA TÔI', icon: 'fa-ticket' },
            { id: 'HISTORY', label: 'NHẬT KÝ', icon: 'fa-clock-rotate-left' },
            { id: 'FRIENDS', label: 'BẠN BÈ', icon: 'fa-user-group' },
            { id: 'SETTINGS', label: 'BẢO MẬT', icon: 'fa-shield-halved' },
          ].map(t => (
            <button 
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap flex items-center gap-2 shadow-sm border ${
                 activeTab === t.id 
                 ? 'bg-gray-800 text-white border-gray-800 shadow-lg shadow-gray-200 transform -translate-y-1' 
                 : 'bg-white text-gray-400 border-transparent hover:bg-gray-50 hover:text-gray-600'
              }`}
            >
               <i className={`fa-solid ${t.icon} text-xs`}></i>
               {t.label}
            </button>
          ))}
       </div>

       {/* Tab Content */}
       <div className="animate-enter">
          {activeTab === 'OVERVIEW' && (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
                <GlassCard className="bg-white border-white p-6 lg:p-10">
                   <SectionHeader title="Phân tích hoạt động" />
                   <div className="space-y-8 mt-6">
                      {[
                        { label: 'Sự kiện tham gia', val: 85, color: 'blue' },
                        { label: 'Tin đăng cộng đồng', val: 40, color: 'purple' },
                        { label: 'Báo cáo môi trường', val: 62, color: 'red' },
                        { label: 'Tương tác Chợ Xanh', val: 78, color: 'green' },
                      ].map((s, i) => (
                        <div key={i}>
                           <div className="flex justify-between items-center mb-2 px-1">
                              <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">{s.label}</span>
                              <span className="text-xs font-black text-gray-800">{s.val}%</span>
                           </div>
                           <div className="h-2 bg-gray-50 rounded-full overflow-hidden border border-gray-100">
                              <div className={`h-full bg-${s.color}-500 rounded-full transition-all duration-[2s] shadow-lg`} style={{ width: `${s.val}%` }}></div>
                           </div>
                        </div>
                      ))}
                   </div>
                </GlassCard>
                <GlassCard className="bg-white border-white p-6 lg:p-10">
                   <SectionHeader title="Hành động xanh gần đây" />
                   <div className="space-y-4 mt-6">
                      {user.history.filter(tx => tx.type === 'EARN').length === 0 ? (
                        <div className="text-center py-10 opacity-30 italic">Chưa có hành động nào.</div>
                      ) : (
                        user.history.filter(tx => tx.type === 'EARN').slice(-4).reverse().map((tx, i) => (
                          <div key={i} className="flex items-center gap-4 p-4 bg-gray-50 rounded-[24px] border border-gray-100 hover:bg-white hover:shadow-xl transition-all group">
                             <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center text-lg shadow-green-50 shrink-0 group-hover:scale-110 transition-transform">
                                <i className="fa-solid fa-leaf"></i>
                             </div>
                             <div className="flex-1 min-w-0">
                                <p className="text-sm font-black text-gray-800 truncate mb-0.5">{tx.reason}</p>
                                <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{timeSince(tx.timestamp)}</p>
                             </div>
                             <span className="text-base font-black text-green-600">+{tx.amount}</span>
                          </div>
                        ))
                      )}
                   </div>
                </GlassCard>
             </div>
          )}

          {activeTab === 'TICKETS' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myTickets.length === 0 ? (
                    <div className="col-span-full bg-gray-50 rounded-[32px] py-20 text-center">
                        <i className="fa-solid fa-ticket text-5xl text-gray-200 mb-4"></i>
                        <p className="text-gray-400 font-bold text-sm">Bạn chưa có vé sự kiện nào.</p>
                        <button onClick={() => {}} className="mt-4 text-green-600 font-black text-[10px] uppercase tracking-widest">Đăng ký sự kiện ngay</button>
                    </div>
                ) : (
                    myTickets.map(ticket => (
                        <div key={ticket.id} onClick={() => setSelectedTicketId(ticket.id)} className="bg-white p-0 rounded-[28px] border border-gray-100 shadow-sm hover:shadow-xl transition-all cursor-pointer overflow-hidden group">
                             <div className={`h-1.5 ${ticket.status === 'CHECKED_IN' ? 'bg-green-500' : 'bg-blue-500'}`}></div>
                             <div className="p-5">
                                <div className="flex justify-between items-start mb-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg text-white ${ticket.status === 'CHECKED_IN' ? 'bg-green-500' : 'bg-blue-500'}`}>
                                        <i className="fa-solid fa-calendar-check"></i>
                                    </div>
                                    <Badge color={ticket.status === 'CHECKED_IN' ? 'green' : 'blue'}>{ticket.status === 'CHECKED_IN' ? 'CHECKED' : 'READY'}</Badge>
                                </div>
                                <h4 className="font-black text-gray-800 text-base leading-tight mb-1 line-clamp-2">{ticket.eventTitle}</h4>
                                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Mã vé: {ticket.id.slice(-6).toUpperCase()}</p>
                             </div>
                             <div className="bg-gray-50 px-5 py-3 flex justify-between items-center">
                                 <span className="text-[9px] font-bold text-gray-400">Chạm để xem mã QR</span>
                                 <i className="fa-solid fa-chevron-right text-gray-300 text-xs"></i>
                             </div>
                        </div>
                    ))
                )}
              </div>
          )}

          {activeTab === 'HISTORY' && (
             <GlassCard className="bg-white p-6 lg:p-10">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                   <SectionHeader title="Lịch sử giao dịch GP & Hoạt động" />
                   <div className="flex gap-2">
                      <button className="px-4 py-2 bg-gray-800 text-white rounded-xl text-[9px] font-black uppercase tracking-widest">Tất cả</button>
                      <button className="px-4 py-2 bg-gray-50 text-gray-400 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-gray-100">Thu nhập</button>
                      <button className="px-4 py-2 bg-gray-50 text-gray-400 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-gray-100">Chi tiêu</button>
                   </div>
                </div>
                <div className="space-y-3">
                   {user.history.length === 0 ? (
                      <div className="text-center py-20 opacity-30 italic">Chưa có dữ liệu lịch sử.</div>
                   ) : (
                      user.history.slice().reverse().map((tx, i) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-[24px] hover:shadow-lg transition-all group">
                           <div className="flex items-center gap-5">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shadow-sm ${tx.type === 'EARN' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
                                 <i className={`fa-solid ${tx.type === 'EARN' ? 'fa-arrow-trend-up' : 'fa-arrow-trend-down'}`}></i>
                              </div>
                              <div>
                                 <h4 className="font-black text-gray-800 text-sm mb-0.5">{tx.reason}</h4>
                                 <div className="flex items-center gap-2">
                                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{new Date(tx.timestamp).toLocaleString('vi-VN')}</span>
                                    <div className="w-1 h-1 bg-gray-200 rounded-full"></div>
                                    <span className="text-[9px] font-black text-gray-300 uppercase tracking-widest">ID: {tx.id.split('-').pop()}</span>
                                 </div>
                              </div>
                           </div>
                           <div className="text-right">
                              <p className={`text-xl font-black tracking-tighter ${tx.type === 'EARN' ? 'text-green-600' : 'text-red-500'}`}>
                                 {tx.type === 'EARN' ? '+' : '-'}{formatCurrency(tx.amount)} <span className="text-xs font-normal">GP</span>
                              </p>
                              <p className="text-[8px] font-black text-gray-300 uppercase mt-0.5">Thành công</p>
                           </div>
                        </div>
                      ))
                   )}
                </div>
             </GlassCard>
          )}

          {activeTab === 'FRIENDS' && (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myFriends.length === 0 ? (
                   <div className="col-span-full bg-gray-50 rounded-[32px] py-20 text-center">
                      <i className="fa-solid fa-user-group text-5xl text-gray-200 mb-4"></i>
                      <p className="text-gray-400 font-bold text-sm">Bạn chưa có người bạn nào kết nối.</p>
                      <button className="mt-4 text-green-600 font-black text-[10px] uppercase tracking-widest">Tìm kiếm bạn bè ngay</button>
                   </div>
                ) : (
                   myFriends.map(f => (
                      <div key={f.id} className="bg-white p-5 rounded-[28px] border border-gray-100 shadow-sm flex items-center gap-4 hover:scale-[1.02] transition-transform group">
                         <img src={f.avatar} className="w-14 h-14 rounded-[20px] bg-gray-50 border-2 border-white shadow-md group-hover:rotate-6 transition-transform" />
                         <div className="flex-1 min-w-0">
                            <h4 className="font-black text-gray-800 text-xs truncate">{f.name}</h4>
                            <p className="text-[9px] font-bold text-gray-400 uppercase truncate mb-1">{f.unit}</p>
                            <Badge color="blue">Lv.{f.level}</Badge>
                         </div>
                         <button 
                           onClick={() => { if(confirm("Hủy kết bạn?")) removeFriend(f.id!) }}
                           className="w-9 h-9 bg-gray-50 text-gray-300 rounded-full flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-all shadow-inner"
                         >
                            <i className="fa-solid fa-user-xmark text-sm"></i>
                         </button>
                      </div>
                   ))
                )}
             </div>
          )}

          {activeTab === 'SETTINGS' && (
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                   {/* Edit Information */}
                   <GlassCard className="bg-white p-6 lg:p-10">
                      <div className="flex justify-between items-center mb-8">
                         <SectionHeader title="Thông tin cá nhân" />
                         <button 
                           onClick={() => {
                              if(isEditing) {
                                 updateUser({
                                    name: editForm.name,
                                    phone: editForm.phone,
                                    email: editForm.email,
                                    unit: editForm.unit,
                                    privacy: {
                                       ...user.privacy,
                                       profile: editForm.privacyProfile,
                                       posts: editForm.privacyPosts
                                    }
                                 });
                              }
                              setIsEditing(!isEditing);
                           }} 
                           className={`px-6 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${isEditing ? 'bg-green-600 text-white shadow-green-200' : 'bg-gray-100 text-gray-400'}`}
                         >
                            {isEditing ? 'Lưu thay đổi' : 'Chỉnh sửa'}
                         </button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div className="space-y-2">
                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-3">Họ và tên</label>
                            <input 
                              disabled={!isEditing}
                              className={`w-full p-4 rounded-[20px] outline-none font-bold text-gray-800 transition-all text-sm ${isEditing ? 'bg-white border-2 border-green-500 ring-4 ring-green-50' : 'bg-gray-50 border-none opacity-60'}`}
                              value={editForm.name}
                              onChange={e => setEditForm({...editForm, name: e.target.value})}
                            />
                         </div>
                         <div className="space-y-2">
                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-3">Đơn vị sinh hoạt</label>
                            <input 
                              disabled={!isEditing}
                              className={`w-full p-4 rounded-[20px] outline-none font-bold text-gray-800 transition-all text-sm ${isEditing ? 'bg-white border-2 border-green-500 ring-4 ring-green-50' : 'bg-gray-50 border-none opacity-60'}`}
                              value={editForm.unit}
                              onChange={e => setEditForm({...editForm, unit: e.target.value})}
                            />
                         </div>
                         <div className="space-y-2">
                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-3">Số điện thoại</label>
                            <input 
                              disabled={!isEditing}
                              className={`w-full p-4 rounded-[20px] outline-none font-bold text-gray-800 transition-all text-sm ${isEditing ? 'bg-white border-2 border-green-500 ring-4 ring-green-50' : 'bg-gray-50 border-none opacity-60'}`}
                              value={editForm.phone}
                              onChange={e => setEditForm({...editForm, phone: e.target.value})}
                            />
                         </div>
                         <div className="space-y-2">
                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-3">Email</label>
                            <input 
                              disabled={!isEditing}
                              className={`w-full p-4 rounded-[20px] outline-none font-bold text-gray-800 transition-all text-sm ${isEditing ? 'bg-white border-2 border-green-500 ring-4 ring-green-50' : 'bg-gray-50 border-none opacity-60'}`}
                              value={editForm.email}
                              onChange={e => setEditForm({...editForm, email: e.target.value})}
                            />
                         </div>
                      </div>

                      <div className="mt-10 pt-8 border-t border-gray-50">
                         <SectionHeader title="Trung tâm quyền riêng tư" />
                         <div className="space-y-4 mt-4">
                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-[20px] group hover:bg-white hover:shadow-md transition-all">
                               <div className="flex items-center gap-4">
                                  <div className="w-8 h-8 bg-white rounded-xl flex items-center justify-center text-blue-500 shadow-sm"><i className="fa-solid fa-eye-slash text-sm"></i></div>
                                  <div className="text-left">
                                     <p className="text-sm font-black text-gray-800 leading-none mb-0.5">Ẩn thông tin liên hệ</p>
                                     <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">SĐT và Email sẽ không hiển thị công khai</p>
                                  </div>
                               </div>
                               <button 
                                 onClick={() => setEditForm({...editForm, hideContact: !editForm.hideContact})}
                                 className={`w-12 h-7 rounded-full transition-all relative ${editForm.hideContact ? 'bg-green-500' : 'bg-gray-200'}`}
                               >
                                  <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all ${editForm.hideContact ? 'right-1' : 'left-1'} shadow-sm`}></div>
                               </button>
                            </div>
                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-[20px]">
                               <div className="flex items-center gap-4">
                                  <div className="w-8 h-8 bg-white rounded-xl flex items-center justify-center text-purple-500 shadow-sm"><i className="fa-solid fa-lock text-sm"></i></div>
                                  <p className="text-sm font-black text-gray-800">Hiển thị hồ sơ</p>
                               </div>
                               <select 
                                 disabled={!isEditing}
                                 value={editForm.privacyProfile}
                                 onChange={e => setEditForm({...editForm, privacyProfile: e.target.value as any})}
                                 className="bg-white p-2 rounded-xl text-[9px] font-black uppercase tracking-widest outline-none border border-gray-100"
                               >
                                  <option value="PUBLIC">CÔNG KHAI</option>
                                  <option value="FRIENDS">BẠN BÈ</option>
                                  <option value="PRIVATE">CHỈ MÌNH TÔI</option>
                               </select>
                            </div>
                         </div>
                      </div>
                   </GlassCard>

                   {/* Security Center */}
                   <GlassCard className="bg-white p-6 lg:p-10">
                      <SectionHeader title="Bảo mật & Phiên làm việc" />
                      <div className="space-y-4 mt-6">
                         <div className="p-5 bg-gray-50 rounded-[24px] border border-gray-100 flex items-center justify-between">
                            <div className="flex items-center gap-5">
                               <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-gray-400 text-2xl shadow-sm"><i className="fa-solid fa-mobile-screen"></i></div>
                               <div>
                                  <p className="text-sm font-black text-gray-800 mb-0.5">iPhone 14 Pro Max • TP.HCM</p>
                                  <p className="text-[9px] font-bold text-green-500 uppercase tracking-widest">Đang hoạt động thiết bị này</p>
                               </div>
                            </div>
                         </div>
                         <button onClick={() => alert("Đã đăng xuất khỏi tất cả các thiết bị khác.")} className="w-full py-4 border-2 border-gray-100 text-gray-400 rounded-[20px] font-black text-[9px] uppercase tracking-widest hover:border-red-200 hover:text-red-500 transition-all">
                            Đăng xuất khỏi tất cả thiết bị khác
                         </button>
                      </div>
                   </GlassCard>
                </div>

                <div className="space-y-6">
                   {/* Danger Zone */}
                   <GlassCard className="bg-red-50/30 border-red-100 p-6 lg:p-8 rounded-[32px]">
                      <h4 className="text-[10px] font-black text-red-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                         <i className="fa-solid fa-triangle-exclamation"></i> Vùng nguy hiểm
                      </h4>
                      <div className="space-y-3">
                         <button onClick={handleExportData} className="w-full p-4 bg-white border border-red-100 rounded-[24px] text-left group hover:bg-red-50 transition-all">
                            <p className="text-xs font-black text-gray-800 mb-0.5 group-hover:text-red-600 transition-colors">Tải xuống dữ liệu</p>
                            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Xuất toàn bộ lịch sử và thông tin cá nhân (JSON)</p>
                         </button>
                         <button 
                           onClick={() => setShowDeleteConfirm(true)} 
                           className="w-full p-4 bg-white border border-red-100 rounded-[24px] text-left group hover:bg-red-600 transition-all"
                         >
                            <p className="text-xs font-black text-red-500 mb-0.5 group-hover:text-white transition-colors">Xóa tài khoản vĩnh viễn</p>
                            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest group-hover:text-red-100">Hành động này không thể hoàn tác</p>
                         </button>
                      </div>
                   </GlassCard>

                   {/* Terms & Legal */}
                   <div className="px-4 space-y-4">
                      <div className="flex flex-col gap-2">
                         <button className="text-[9px] font-black text-gray-400 uppercase tracking-widest hover:text-green-600 text-left transition-colors">Điều khoản sử dụng</button>
                         <button className="text-[9px] font-black text-gray-400 uppercase tracking-widest hover:text-green-600 text-left transition-colors">Chính sách bảo mật</button>
                         <button className="text-[9px] font-black text-gray-400 uppercase tracking-widest hover:text-green-600 text-left transition-colors">Quy chuẩn cộng đồng</button>
                      </div>
                      <p className="text-[8px] font-bold text-gray-300 uppercase leading-relaxed tracking-wider">
                         Sống Xanh v6.4.2 © 2024<br/>Phát triển bởi Thành Đoàn TP.HCM
                      </p>
                      <button 
                        onClick={logout}
                        className="w-full py-4 bg-gray-900 text-white rounded-[20px] font-black text-[10px] uppercase tracking-[0.3em] shadow-2xl shadow-gray-200 hover:scale-[1.02] active:scale-95 transition-all mt-4"
                      >
                         ĐĂNG XUẤT NGAY
                      </button>
                   </div>
                </div>
             </div>
          )}
       </div>

       {/* Ticket Detail Modal */}
       {selectedTicketId && tickets.find(t => t.id === selectedTicketId) && (
           <TicketModal 
              ticket={tickets.find(t => t.id === selectedTicketId)!} 
              onClose={() => setSelectedTicketId(null)}
           />
       )}

       {/* Delete Confirmation Modal */}
       {showDeleteConfirm && (
          <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-xl flex items-center justify-center p-6">
             <div className="bg-white w-full max-w-lg rounded-[40px] p-8 lg:p-12 animate-enter relative shadow-2xl">
                <div className="w-20 h-20 bg-red-50 text-red-500 rounded-[28px] flex items-center justify-center text-3xl mx-auto mb-8 shadow-lg shadow-red-100">
                   <i className="fa-solid fa-user-xmark"></i>
                </div>
                <h3 className="text-xl font-black text-gray-800 text-center uppercase tracking-tighter mb-3">Xác nhận xóa tài khoản?</h3>
                <p className="text-xs text-gray-500 text-center font-medium leading-relaxed mb-8">
                   Mọi dữ liệu về điểm GP, lịch sử đóng góp và vật phẩm trong kho sẽ bị xóa vĩnh viễn. Bạn sẽ có 30 ngày để yêu cầu khôi phục trước khi dữ liệu bị hủy hoàn toàn.
                </p>
                <div className="flex flex-col gap-3">
                   <button 
                     onClick={handleDeleteAccount}
                     className="w-full py-5 bg-red-600 text-white rounded-[24px] font-black text-[10px] uppercase tracking-[0.3em] shadow-xl shadow-red-200"
                   >
                      TÔI HIỂU VÀ XÁC NHẬN XÓA
                   </button>
                   <button 
                     onClick={() => setShowDeleteConfirm(false)}
                     className="w-full py-5 bg-gray-50 text-gray-400 rounded-[24px] font-black text-[10px] uppercase tracking-[0.3em] hover:bg-gray-100"
                   >
                      HỦY BỎ
                   </button>
                </div>
             </div>
          </div>
       )}
    </div>
  );
};

export default ProfileView;