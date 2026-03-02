
import React, { useState } from 'react';
import { useAppContext } from './context';
import { LEVELS } from './data';
import { formatCurrency } from './utils';
import { GreenPetWidget, SectionHeader, ImpactStatsWidget, GlassCard, Badge } from './components';
import { Certificate, User } from './types';

// --- NEW COMPONENT: GREEN BADGE CARD (RE-DESIGNED v9 - PREMIUM GREEN) ---
const GreenBadgeCard: React.FC<{ cert: Certificate, currentUser: User }> = ({ cert, currentUser }) => {
  const [viewMode, setViewMode] = useState<'FRONT' | 'BACK'>('FRONT');

  return (
    <div className="w-full max-w-[320px] mx-auto my-8 perspective-1000">
        {/* Khung thẻ chính với viền trắng và bóng đổ xanh */}
        <div className="relative aspect-[9/15] w-full rounded-[40px] overflow-hidden shadow-[0_20px_60px_-15px_rgba(0,128,0,0.5)] transition-all duration-500 hover:shadow-[0_30px_70px_-10px_rgba(0,128,0,0.6)] border-[8px] border-white bg-white group hover:-translate-y-2">
            
            {/* === MẶT TRƯỚC === */}
            {viewMode === 'FRONT' && (
                <div className="absolute inset-0 flex flex-col bg-gradient-to-br from-emerald-500 via-green-500 to-teal-700 animate-enter relative overflow-hidden">
                    
                    {/* Decorative Background Elements */}
                    <div className="absolute top-0 left-0 w-full h-full opacity-10" style={{backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '24px 24px'}}></div>
                    <div className="absolute -top-24 -right-24 w-64 h-64 bg-yellow-300/20 rounded-full blur-[80px]"></div>
                    <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-teal-900/40 to-transparent"></div>

                    {/* 1. Header: Pill Tag */}
                    <div className="pt-10 pb-4 px-6 text-center relative z-10">
                        <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full border border-white/30 shadow-lg">
                            <i className="fa-solid fa-leaf text-white text-[10px] animate-pulse"></i>
                            <span className="text-[10px] font-black text-white uppercase tracking-[0.15em]">Thử thách Sống Xanh</span>
                        </div>
                    </div>

                    {/* 2. Body: Avatar Center & Congratulation Text */}
                    <div className="flex-1 flex flex-col items-center justify-start pt-4 relative z-10">
                        
                        {/* Avatar with Wreath/Glow */}
                        <div className="relative mb-8">
                            {/* Glow Effect */}
                            <div className="absolute inset-0 bg-white/30 rounded-full blur-xl scale-110 animate-pulse"></div>
                            
                            {/* Avatar Circle */}
                            <div className="w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-yellow-300 via-yellow-400 to-orange-400 shadow-2xl relative">
                                <img src={currentUser.avatar} className="w-full h-full rounded-full object-cover border-[4px] border-white bg-white" />
                                
                                {/* Success Icon Badge */}
                                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-white text-green-600 w-9 h-9 rounded-full flex items-center justify-center shadow-lg border-4 border-green-50 z-20">
                                    <i className="fa-solid fa-check text-sm"></i>
                                </div>
                            </div>
                        </div>

                        {/* Main Text */}
                        <div className="text-center px-6">
                            {/* UPDATED: Reduced font size from text-2xl to text-lg/xl for better spacing */}
                            <h2 className="text-lg md:text-xl font-black text-white uppercase tracking-tighter leading-snug drop-shadow-md mb-3">
                                Chúc mừng bạn đã<br/>vượt qua thử thách
                            </h2>
                            <div className="w-12 h-1 bg-white/50 rounded-full mx-auto mb-3"></div>
                            {/* UPDATED: Changed text to "Chuỗi Sống Xanh [N] Ngày" */}
                            <p className="text-white/90 text-[10px] font-bold uppercase tracking-[0.2em] opacity-90">
                                Chuỗi Sống Xanh {currentUser.streak} Ngày
                            </p>
                        </div>
                    </div>

                    {/* 3. Footer: Info & Button */}
                    <div className="pb-8 px-8 text-center shrink-0 space-y-4 relative z-10">
                        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/20 hover:bg-white/20 transition-colors cursor-default">
                            <p className="text-[9px] text-white/70 font-black uppercase tracking-widest mb-1">Chủ sở hữu</p>
                            <h3 className="text-lg font-black text-white uppercase tracking-tight leading-none">
                                {currentUser.name}
                            </h3>
                        </div>

                        {/* Nút chuyển sang mặt sau */}
                        <button 
                            onClick={() => setViewMode('BACK')}
                            className="w-full py-4 bg-white text-green-700 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] shadow-xl hover:bg-green-50 transition-all flex items-center justify-center gap-2 group-hover:scale-105 active:scale-95"
                        >
                            <i className="fa-solid fa-qrcode"></i> Mã Xác Thực
                        </button>
                    </div>
                </div>
            )}

            {/* === MẶT SAU (HIỂN THỊ KHI viewMode === 'BACK') === */}
            {viewMode === 'BACK' && (
                <div className="absolute inset-0 flex flex-col bg-white animate-enter">
                    {/* 1. Header Mặt Sau */}
                    <div className="pt-10 px-6 text-center shrink-0">
                         <div className="w-16 h-16 mx-auto bg-green-50 text-green-600 rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-lg shadow-green-100">
                            <i className="fa-solid fa-qrcode"></i>
                         </div>
                         <h3 className="text-xl font-black text-gray-800 uppercase tracking-tight">Xác thực điện tử</h3>
                         <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Quét mã để kiểm tra</p>
                    </div>

                    {/* 2. Body: QR Code */}
                    <div className="flex-1 flex flex-col items-center justify-center p-4">
                        <div className="p-4 border-[3px] border-dashed border-green-200 rounded-[32px] bg-green-50/30">
                            <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${cert.code}`} className="w-40 h-40 object-contain mix-blend-multiply opacity-90" />
                        </div>
                        <p className="mt-4 text-[12px] font-mono font-black text-gray-500 tracking-widest bg-gray-100 px-4 py-2 rounded-xl">
                            {cert.code}
                        </p>
                    </div>

                    {/* 3. Footer: Actions */}
                    <div className="pb-8 px-8 space-y-3 shrink-0">
                        <div className="flex justify-between items-center px-2 mb-2">
                             <span className="text-[10px] font-bold text-gray-400 uppercase">Ngày cấp</span>
                             <span className="text-xs font-bold text-gray-800">{cert.issueDate}</span>
                        </div>
                        <button 
                            onClick={() => alert('Đã lưu ảnh huy hiệu!')}
                            className="w-full py-4 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                        >
                            <i className="fa-solid fa-download"></i> Tải về máy
                        </button>
                        <button 
                            onClick={() => setViewMode('FRONT')}
                            className="w-full py-4 bg-gray-100 text-gray-500 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-gray-200 transition-colors"
                        >
                            Quay lại
                        </button>
                    </div>
                </div>
            )}

        </div>
    </div>
  );
};

const HomeView = () => {
  const { user, waterPlant, setActiveTab, dailyTasks } = useAppContext();
  const [showRoadmap, setShowRoadmap] = useState(false);
  const [showLedger, setShowLedger] = useState(false);

  const currentLevelInfo = LEVELS.find(l => l.level === user.level) || LEVELS[0];
  const nextLevelInfo = LEVELS.find(l => l.level === user.level + 1);
  const progressPercent = nextLevelInfo 
    ? Math.min(100, Math.max(0, ((user.points - currentLevelInfo.minPoints) / (nextLevelInfo.minPoints - currentLevelInfo.minPoints)) * 100))
    : 100;

  return (
    <div className="pt-20 pb-24 px-4 lg:pt-8 lg:px-8 lg:pl-72 animate-enter max-w-screen-2xl mx-auto space-y-6 lg:space-y-8">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8">
        <div className="xl:col-span-2">
          <div className="glass-card h-full p-6 lg:p-8 bg-gradient-to-br from-green-600 to-emerald-900 text-white border-none shadow-2xl relative overflow-hidden group flex flex-col justify-between min-h-[350px]">
            <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-[3s] pointer-events-none"></div>
            
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-3">
                <Badge color="white">Thanh niên TP.HCM - Lv.{user.level}</Badge>
                <div className="flex gap-2">
                    <div className="bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 flex items-center gap-2">
                        <i className="fa-solid fa-shield-halved text-yellow-400 text-[10px]"></i>
                        <span className="text-[9px] font-black">{user.streakShields} Giáp Streak</span>
                    </div>
                </div>
              </div>
              <h2 className="text-3xl lg:text-4xl font-black mt-2 mb-1 tracking-tighter leading-none break-words">Chào {user.name.split(' ').pop()}! 👋</h2>
              <p className="opacity-80 text-sm font-medium mb-6 max-w-md leading-relaxed">Duy trì sống xanh để bảo vệ hành tinh xanh của chúng ta.</p>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
                 <div className="bg-white/10 backdrop-blur-2xl border border-white/20 p-4 rounded-[24px] flex flex-col justify-center">
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] opacity-60 mb-1">Ví GP</p>
                    <p className="text-xl lg:text-2xl font-black tracking-tight whitespace-nowrap">{formatCurrency(user.points)} <span className="text-xs font-normal opacity-40">GP</span></p>
                 </div>
                 <div className="bg-white/10 backdrop-blur-2xl border border-white/20 p-4 rounded-[24px] flex flex-col justify-center">
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] opacity-60 mb-1">Chuỗi</p>
                    <p className="text-xl lg:text-2xl font-black tracking-tight">{user.streak} <span className="text-xs font-normal opacity-40">ngày</span></p>
                 </div>
                 <div className="bg-white/10 backdrop-blur-2xl border border-white/20 p-4 rounded-[24px] flex flex-col justify-center max-sm:col-span-2">
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] opacity-60 mb-1">Cấp bậc</p>
                    <p className="text-base lg:text-lg font-black tracking-tight truncate">{currentLevelInfo.name}</p>
                 </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-[0.3em] opacity-80 px-1">
                  <span>Tiến độ lên {nextLevelInfo?.name || 'Tối đa'}</span>
                  <span>{Math.round(progressPercent)}%</span>
                </div>
                <div className="h-4 w-full bg-black/10 rounded-full p-1 border border-white/10 relative overflow-hidden">
                  <div className="h-full bg-white rounded-full transition-all duration-1000 shadow-[0_0_20px_rgba(255,255,255,0.7)]" style={{ width: `${progressPercent}%` }}></div>
                </div>
                <div className="flex justify-between items-center px-1 pt-1">
                  <button onClick={() => setShowLedger(true)} className="text-[9px] font-black uppercase tracking-widest text-white/60 hover:text-white transition-colors underline underline-offset-4">Nhật ký thu nhập</button>
                  <button 
                    onClick={() => setShowRoadmap(true)} 
                    className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-xl rounded-full text-[9px] font-black uppercase tracking-[0.15em] transition-all border border-white/20 shadow-xl"
                  >
                    Chi tiết quyền lợi
                    <i className="fa-solid fa-chevron-right text-[8px]"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="xl:col-span-1 min-h-[350px]">
          <GreenPetWidget 
            streak={user.streak} 
            onWater={waterPlant} 
            isWateredToday={user.completedDailyTasks.includes(dailyTasks.find(t => t.actionType === 'WATER')?.id || 'DAILY_WATER')}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="lg:col-span-2 space-y-6">
            <div>
                <SectionHeader title="Thống Kê Tác Động" />
                <ImpactStatsWidget />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <GlassCard className="bg-white">
                    <SectionHeader title="Nhiệm vụ hôm nay" />
                    <div className="space-y-4">
                        {dailyTasks.map((task) => {
                            const isDone = user.completedDailyTasks.includes(task.id);
                            const currentCount = user.dailyTaskProgress[task.id] || 0;
                            const progress = isDone ? 100 : Math.min(100, (currentCount / task.target) * 100);
                            
                            return (
                                <div key={task.id} className="group">
                                    <div className="flex justify-between items-center mb-2">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center bg-${task.color}-50 text-${task.color}-600 shrink-0 shadow-inner`}>
                                                <i className={`fa-solid ${task.icon} text-sm`}></i>
                                            </div>
                                            <div>
                                                <p className="text-xs font-black text-gray-800 tracking-tight">{task.label}</p>
                                                <div className="flex items-center gap-2">
                                                    <p className="text-[9px] font-black text-green-600 uppercase tracking-widest">+{task.gp} GP</p>
                                                    <span className="text-[9px] font-bold text-gray-400">({currentCount}/{task.target})</span>
                                                </div>
                                            </div>
                                        </div>
                                        {isDone ? (
                                            <div className="w-6 h-6 rounded-full bg-green-500 text-white flex items-center justify-center text-[10px] shadow-lg shadow-green-100 animate-enter"><i className="fa-solid fa-check"></i></div>
                                        ) : (
                                            <button 
                                                onClick={() => {
                                                    if (task.actionType === 'WATER') waterPlant();
                                                    else if (task.linkTab) setActiveTab(task.linkTab);
                                                }}
                                                className="w-6 h-6 rounded-lg bg-gray-50 text-gray-300 hover:bg-green-500 hover:text-white transition-all flex items-center justify-center"
                                            >
                                                <i className={`fa-solid ${task.actionType === 'WATER' ? 'fa-droplet' : 'fa-arrow-right'} text-[8px]`}></i>
                                            </button>
                                        )}
                                    </div>
                                    <div className="h-1 w-full bg-gray-50 rounded-full overflow-hidden border border-gray-100">
                                        <div className={`h-full bg-${task.color}-500 transition-all duration-1000`} style={{ width: `${progressPercent}%` }}></div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </GlassCard>

                <GlassCard className="bg-white">
                    <SectionHeader title="Bảng xếp hạng" actionLabel="Xem thêm" onAction={() => setActiveTab('SOCIAL')} />
                    <div className="space-y-4">
                        {[
                            { name: 'Nguyễn Thùy Linh', unit: 'Quận Đoàn 3', score: 2400, rank: 1, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Linh' },
                            { name: 'Trần Văn An', unit: 'ĐH Bách Khoa', score: 2150, rank: 2, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=An' },
                            { name: 'Phạm Minh', unit: 'Thủ Đức', score: 1980, rank: 3, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Minh' },
                        ].map((u, i) => (
                            <div key={i} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-xl transition-all">
                                <div className={`w-6 h-6 rounded-md flex items-center justify-center text-[9px] font-black text-white shrink-0 ${i === 0 ? 'bg-yellow-400' : i === 1 ? 'bg-gray-400' : 'bg-orange-400'}`}>
                                    #{u.rank}
                                </div>
                                <img src={u.avatar} className="w-8 h-8 rounded-full border border-gray-100 bg-white" />
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-black text-gray-800 truncate">{u.name}</p>
                                    <p className="text-[9px] font-bold text-gray-400 uppercase">{u.unit}</p>
                                </div>
                                <span className="text-xs font-black text-green-600">{formatCurrency(u.score)}</span>
                            </div>
                        ))}
                    </div>
                </GlassCard>
            </div>
        </div>

        <div className="lg:col-span-1 space-y-6">
            <SectionHeader title="Vinh Danh Sống Xanh" />
            <div className="space-y-4">
                {user.certificates.length === 0 ? (
                    <div className="bg-white p-6 rounded-[32px] border border-dashed border-gray-200 text-center opacity-60">
                        <i className="fa-solid fa-medal text-3xl text-gray-200 mb-3"></i>
                        <p className="text-xs font-bold text-gray-400">Chưa có huy hiệu.<br/>Hãy tích cực tham gia các hoạt động!</p>
                    </div>
                ) : (
                    user.certificates.map(cert => (
                        <GreenBadgeCard key={cert.id} cert={cert} currentUser={user} />
                    ))
                )}
            </div>
            
            <GlassCard className="bg-gradient-to-br from-indigo-600 to-blue-800 text-white border-none relative overflow-hidden p-5">
                <div className="relative z-10">
                    <h3 className="text-lg font-black mb-2 tracking-tight">Quy tắc Streak</h3>
                    <ul className="text-[10px] font-medium opacity-80 space-y-2 list-disc pl-4">
                        <li>Duy trì ít nhất 1 hành động xanh mỗi ngày.</li>
                        <li>Nếu bỏ lỡ 1 ngày, Giáp Streak sẽ tự động kích hoạt để bảo vệ chuỗi của bạn.</li>
                        <li>Đạt 5 ngày liên tiếp nhận Chứng Chỉ Vinh Danh.</li>
                    </ul>
                    <button onClick={() => alert("Bạn có thể đổi Giáp Streak tại Chợ Xanh với 1000 GP.")} className="w-full mt-4 py-2.5 bg-white/20 hover:bg-white/30 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all">Mua thêm Giáp</button>
                </div>
            </GlassCard>
        </div>
      </div>

      {showLedger && (
        <div className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-xl flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-xl rounded-[40px] p-8 lg:p-10 animate-enter shadow-2xl relative overflow-hidden flex flex-col max-h-[85vh]">
                <button onClick={() => setShowLedger(false)} className="absolute top-6 right-6 text-gray-300 hover:text-gray-900 transition-colors p-2 bg-gray-50 rounded-xl"><i className="fa-solid fa-xmark text-xl"></i></button>
                <div className="mb-6">
                    <h2 className="text-xl font-black text-gray-900 tracking-tighter uppercase mb-1">Nhật ký minh bạch</h2>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Toàn bộ lịch sử điểm GP của bạn</p>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-2">
                    {user.history.length === 0 ? (
                        <p className="text-center py-20 opacity-30 italic">Chưa có giao dịch nào.</p>
                    ) : (
                        user.history.slice().reverse().map((tx, i) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-[24px] border border-gray-100">
                                <div className="flex items-center gap-4">
                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${tx.type === 'EARN' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                        <i className={`fa-solid ${tx.type === 'EARN' ? 'fa-plus' : 'fa-minus'}`}></i>
                                    </div>
                                    <div>
                                        <p className="text-xs font-black text-gray-800 mb-0.5">{tx.reason}</p>
                                        <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{new Date(tx.timestamp).toLocaleString('vi-VN')}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className={`text-base font-black ${tx.type === 'EARN' ? 'text-green-600' : 'text-red-500'}`}>
                                        {tx.type === 'EARN' ? '+' : '-'}{formatCurrency(tx.amount)}
                                    </p>
                                    <p className="text-[9px] font-bold text-gray-300">Dư: {formatCurrency(tx.balanceAfter)}</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
      )}

      {showRoadmap && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-8 bg-black/80 backdrop-blur-3xl animate-enter">
          <div className="bg-white rounded-[48px] p-8 lg:p-10 w-full max-w-3xl shadow-[0_0_100px_rgba(0,0,0,0.5)] relative overflow-hidden flex flex-col max-h-[92vh] border border-gray-100">
            <button onClick={() => setShowRoadmap(false)} className="absolute top-8 right-8 text-gray-300 hover:text-gray-900 transition-colors p-3 bg-gray-50 rounded-[24px] z-20">
              <i className="fa-solid fa-xmark text-2xl"></i>
            </button>
            <div className="mb-10 relative z-10">
               <div className="inline-block px-3 py-1.5 bg-green-50 text-green-600 rounded-full text-[9px] font-black uppercase tracking-[0.25em] mb-4">
                 Hệ thống thăng tiến 2024
               </div>
               <h2 className="text-3xl lg:text-4xl font-black text-gray-900 uppercase tracking-tighter leading-tight">Hành trình Đoàn Viên</h2>
            </div>
            <div className="overflow-y-auto pr-4 space-y-6 custom-scrollbar flex-1 pb-8 relative z-10">
              {LEVELS.map(l => (
                <div key={l.level} className={`group p-6 lg:p-8 rounded-[40px] border-2 flex flex-col md:flex-row items-center gap-6 transition-all relative overflow-hidden ${
                  user.level === l.level ? 'border-green-500 bg-green-50/30 ring-[8px] ring-green-50/50 shadow-xl' : 
                  user.level > l.level ? 'border-gray-100 bg-white opacity-60' : 'border-gray-50 bg-gray-50/50 grayscale opacity-80'
                }`}>
                   <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center font-black text-2xl shadow-lg shrink-0 group-hover:scale-110 transition-transform ${
                     user.level >= l.level ? 'bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-green-100' : 'bg-gray-100 text-gray-300'
                   }`}>
                      {l.level}
                   </div>
                   <div className="flex-1 text-center md:text-left">
                      <div className="flex flex-col md:flex-row items-center gap-3 mb-2">
                         <h4 className={`text-xl font-black tracking-tighter ${user.level >= l.level ? 'text-gray-900' : 'text-gray-400'}`}>{l.name}</h4>
                         {user.level === l.level && (
                            <div className="px-3 py-1 bg-green-600 text-white rounded-full text-[8px] font-black uppercase tracking-widest shadow-lg shadow-green-100">Bạn đang ở đây</div>
                         )}
                      </div>
                      <p className="text-xs font-black text-blue-600 mb-1">{l.privilege}</p>
                      <p className="text-[10px] text-gray-500 leading-relaxed">{l.description}</p>
                   </div>
                   {user.level < l.level && <i className="fa-solid fa-lock text-gray-100 text-6xl absolute -right-4 bottom-0 opacity-40"></i>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomeView;
