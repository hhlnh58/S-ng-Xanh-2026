
import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from './context';
import { Notification, Post, MarketItem, PostType, Ticket, Announcement, Conversation, Message, User, QuizQuestion, DailyTask } from './types';
import { timeSince, formatCurrency } from './utils';

export const Badge = ({ children, color = 'green' }: { children?: React.ReactNode, color?: string }) => {
  const colors: any = {
    green: 'bg-green-50 text-green-600 border-green-100',
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    orange: 'bg-orange-50 text-orange-600 border-orange-100',
    red: 'bg-red-50 text-red-600 border-red-100',
    white: 'bg-white/20 text-white border-white/30',
    purple: 'bg-purple-50 text-purple-600 border-purple-100',
    gray: 'bg-gray-50 text-gray-500 border-gray-100',
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    yellow: 'bg-yellow-50 text-yellow-600 border-yellow-100',
    pink: 'bg-pink-50 text-pink-600 border-pink-100',
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase border tracking-widest ${colors[color] || colors.green}`}>
      {children}
    </span>
  );
};

export const GlassCard = ({ children, className = "", ...props }: { children?: React.ReactNode, className?: string, [key: string]: any }) => (
  <div className={`glass-card p-4 md:p-5 lg:p-6 ${className}`} {...props}>
    {children}
  </div>
);

export const SectionHeader = ({ title, actionLabel, onAction }: { title: string, actionLabel?: string, onAction?: () => void }) => (
  <div className="flex justify-between items-center mb-4 px-1">
    <h3 className="font-black text-gray-800 uppercase tracking-widest text-[11px] opacity-70">{title}</h3>
    {actionLabel && (
      <button onClick={onAction} className="text-[10px] font-black uppercase text-green-600 tracking-wider hover:opacity-70 transition-opacity">
        {actionLabel} <i className="fa-solid fa-chevron-right ml-1"></i>
      </button>
    )}
  </div>
);

// --- NEW MODAL: Task Completion ---
export const TaskCompletionModal = ({ task, onClose }: { task: DailyTask, onClose: () => void }) => {
    useEffect(() => {
        const timer = setTimeout(onClose, 4000); // Auto close after 4s
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 pointer-events-none">
            <div className="bg-white/95 backdrop-blur-xl border border-white/50 shadow-2xl rounded-[32px] p-6 max-w-sm w-full animate-enter flex items-center gap-5 relative overflow-hidden pointer-events-auto">
                {/* Background Confetti Effect (CSS only simulation) */}
                <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 to-blue-500/10 opacity-50"></div>
                <div className="absolute -top-10 -right-10 w-24 h-24 bg-yellow-400/30 rounded-full blur-xl animate-pulse"></div>
                
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl text-white shadow-lg shrink-0 z-10 bg-gradient-to-br from-${task.color}-400 to-${task.color}-600`}>
                    <i className={`fa-solid ${task.icon} animate-bounce`}></i>
                </div>
                <div className="flex-1 min-w-0 z-10">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Nhiệm vụ hoàn thành!</p>
                    <h3 className="text-sm font-black text-gray-800 leading-tight mb-1">{task.label}</h3>
                    <p className="text-xl font-black text-green-600 tracking-tighter">+{task.gp} GP</p>
                </div>
                <button onClick={onClose} className="absolute top-2 right-2 text-gray-300 hover:text-gray-500 p-2"><i className="fa-solid fa-xmark"></i></button>
            </div>
        </div>
    );
};

// --- NEW WIDGET: Weekly Spotlight ---
export const WeeklySpotlightWidget = () => {
  return (
    <div className="relative rounded-[32px] overflow-hidden group cursor-pointer shadow-2xl shadow-green-900/20 mb-8">
      <div className="absolute inset-0 bg-gray-900">
        <img 
          src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&q=80" 
          className="w-full h-full object-cover opacity-60 group-hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-green-900 via-transparent to-transparent"></div>
      </div>
      <div className="relative z-10 p-6 pt-32">
        <div className="absolute top-4 left-4 bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest shadow-lg animate-pulse">
           <i className="fa-solid fa-crown mr-1"></i> Tiêu điểm tuần
        </div>
        <h3 className="text-2xl font-black text-white leading-none mb-2 tracking-tighter">Chiến Dịch<br/>Mùa Hè Xanh 2024</h3>
        <p className="text-xs text-white/80 font-medium mb-4 line-clamp-2">Cùng 500 đoàn viên ra quân dọn dẹp kênh rạch và trồng mới 1000 cây xanh.</p>
        <button className="w-full py-3 bg-white text-green-700 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-green-50 transition-colors">
           Tham gia ngay
        </button>
      </div>
    </div>
  );
};

// --- REDESIGNED: Create Post Modal (Mobile Optimized) ---
export const CreatePostModal = ({ onClose }: { onClose: () => void }) => {
    const { addPost, user, setActiveTab } = useAppContext();
    const [mode, setMode] = useState<'DISCUSSION' | 'POLL' | 'ACTION'>('DISCUSSION');
    
    // Discussion State
    const [content, setContent] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    
    // Poll State
    const [pollQuestion, setPollQuestion] = useState('');
    const [pollOptions, setPollOptions] = useState<string[]>(['', '']);

    const handleSubmit = () => {
        if (mode === 'DISCUSSION') {
            // FIX: Allow posting if there is content OR an image
            if (!content.trim() && !imageUrl.trim()) return;
            
            addPost({
                id: `p-${Date.now()}`,
                userId: user.id,
                userName: user.name,
                userAvatar: user.avatar,
                content: content,
                image: imageUrl || undefined,
                type: 'DISCUSSION',
                likes: 0,
                comments: 0,
                timestamp: Date.now(),
                status: 'APPROVED'
            });
        } else if (mode === 'POLL') {
            if (!pollQuestion.trim() || pollOptions.filter(o => o.trim()).length < 2) return;
            const validOptions = pollOptions.filter(o => o.trim());
            addPost({
                id: `p-${Date.now()}`,
                userId: user.id,
                userName: user.name,
                userAvatar: user.avatar,
                content: pollQuestion,
                type: 'POLL',
                likes: 0,
                comments: 0,
                timestamp: Date.now(),
                status: 'APPROVED',
                pollConfig: {
                    question: pollQuestion,
                    options: validOptions.map((text, idx) => ({ id: idx, text, votes: 0 })),
                    totalVotes: 0,
                    votedUserIds: []
                }
            });
        }
        onClose();
    };

    const handleAddOption = () => {
        if (pollOptions.length < 5) setPollOptions([...pollOptions, '']);
    };

    const handleOptionChange = (index: number, value: string) => {
        const newOptions = [...pollOptions];
        newOptions[index] = value;
        setPollOptions(newOptions);
    };

    const handleRemoveOption = (index: number) => {
        if (pollOptions.length > 2) {
             const newOptions = pollOptions.filter((_, i) => i !== index);
             setPollOptions(newOptions);
        }
    };

    // Determine if the submit button should be enabled
    const canSubmit = mode === 'DISCUSSION' 
        ? (content.trim().length > 0 || imageUrl.trim().length > 0)
        : (pollQuestion.trim().length > 0 && pollOptions.filter(o => o.trim()).length >= 2);

    return (
        <div className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-enter">
            {/* Modal Container: Full height on mobile, constrained on desktop */}
            <div className="bg-white w-full h-[92vh] sm:h-auto sm:max-w-lg rounded-t-[32px] sm:rounded-[40px] shadow-2xl relative flex flex-col overflow-hidden">
                
                {/* Header & Tabs */}
                <div className="bg-gray-50/80 p-6 pb-2 border-b border-gray-100 shrink-0">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-3">
                            <img src={user.avatar} className="w-10 h-10 rounded-[14px] border border-white shadow-sm" />
                            <div>
                                <h3 className="text-sm font-black text-gray-800 uppercase tracking-tight">{user.name}</h3>
                                <div className="flex items-center gap-1.5 px-2 py-0.5 bg-gray-200 rounded-md w-fit mt-1">
                                    <i className="fa-solid fa-earth-asia text-[10px] text-gray-500"></i>
                                    <span className="text-[9px] font-bold text-gray-500 uppercase">Công khai</span>
                                </div>
                            </div>
                        </div>
                        <button onClick={onClose} className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-800 transition-colors shadow-sm"><i className="fa-solid fa-xmark"></i></button>
                    </div>

                    <div className="flex p-1 bg-gray-200/50 rounded-[20px] mb-2">
                        <button 
                            onClick={() => setMode('DISCUSSION')}
                            className={`flex-1 py-2.5 rounded-[16px] text-[10px] font-black uppercase tracking-widest transition-all ${mode === 'DISCUSSION' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            Thảo luận
                        </button>
                        <button 
                            onClick={() => setMode('POLL')}
                            className={`flex-1 py-2.5 rounded-[16px] text-[10px] font-black uppercase tracking-widest transition-all ${mode === 'POLL' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            Khảo sát
                        </button>
                        <button 
                            onClick={() => setMode('ACTION')}
                            className={`flex-1 py-2.5 rounded-[16px] text-[10px] font-black uppercase tracking-widest transition-all ${mode === 'ACTION' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            Hành động
                        </button>
                    </div>
                </div>

                {/* Content Area - Scrollable */}
                <div className="p-6 overflow-y-auto custom-scrollbar flex-1 bg-white">
                    
                    {/* MODE: DISCUSSION */}
                    {mode === 'DISCUSSION' && (
                        <div className="animate-enter space-y-4">
                            <textarea 
                                className="w-full h-32 p-0 bg-transparent border-none outline-none text-base font-medium placeholder:text-gray-300 resize-none leading-relaxed"
                                placeholder="Bạn đang nghĩ gì về môi trường hôm nay?"
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                autoFocus
                            />
                            {imageUrl ? (
                                <div className="relative group rounded-2xl overflow-hidden border border-gray-100">
                                    <img src={imageUrl} className="w-full h-48 object-cover" />
                                    <button onClick={() => setImageUrl('')} className="absolute top-2 right-2 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center hover:bg-red-500 transition-colors">
                                        <i className="fa-solid fa-xmark"></i>
                                    </button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                     <input 
                                        className="flex-1 px-4 py-3 bg-gray-50 rounded-xl border-none outline-none text-xs font-bold text-gray-600 placeholder:text-gray-300"
                                        placeholder="Dán link ảnh (https://...) để minh họa"
                                        value={imageUrl}
                                        onChange={(e) => setImageUrl(e.target.value)}
                                    />
                                    <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400">
                                        <i className="fa-regular fa-image"></i>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* MODE: POLL */}
                    {mode === 'POLL' && (
                        <div className="animate-enter space-y-5">
                            <div>
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Câu hỏi khảo sát</label>
                                <textarea 
                                    className="w-full p-4 bg-blue-50/30 border border-blue-100 rounded-2xl outline-none text-sm font-bold text-gray-800 focus:ring-2 ring-blue-100 transition-all h-20 resize-none"
                                    placeholder="Bạn muốn hỏi cộng đồng điều gì?"
                                    value={pollQuestion}
                                    onChange={(e) => setPollQuestion(e.target.value)}
                                    autoFocus
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Các lựa chọn</label>
                                <div className="space-y-2">
                                    {pollOptions.map((opt, idx) => (
                                        <div key={idx} className="flex gap-2 items-center">
                                            <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-black text-gray-400 shrink-0">
                                                {String.fromCharCode(65 + idx)}
                                            </div>
                                            <input 
                                                className="flex-1 p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none text-sm font-medium focus:border-blue-400 transition-colors"
                                                placeholder={`Lựa chọn ${idx + 1}`}
                                                value={opt}
                                                onChange={(e) => handleOptionChange(idx, e.target.value)}
                                            />
                                            {pollOptions.length > 2 && (
                                                <button onClick={() => handleRemoveOption(idx)} className="w-8 h-8 text-gray-300 hover:text-red-400 transition-colors">
                                                    <i className="fa-solid fa-trash text-xs"></i>
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                                {pollOptions.length < 5 && (
                                    <button 
                                        onClick={handleAddOption}
                                        className="mt-3 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-100 transition-colors"
                                    >
                                        + Thêm lựa chọn
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* MODE: ACTION (Redirect) */}
                    {mode === 'ACTION' && (
                        <div className="animate-enter text-center py-4">
                            <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                                <i className="fa-solid fa-map-location-dot text-3xl"></i>
                            </div>
                            <h3 className="text-xl font-black text-gray-800 uppercase tracking-tight mb-2">Check-in Hành Động Xanh</h3>
                            <p className="text-sm text-gray-500 font-medium mb-8 leading-relaxed max-w-xs mx-auto">
                                Để đảm bảo tính xác thực và ghi nhận điểm GP chính xác, vui lòng thực hiện báo cáo hành động hoặc điểm ô nhiễm trực tiếp trên <strong>Bản Đồ Số</strong>.
                            </p>
                            <button 
                                onClick={() => { onClose(); setActiveTab('MAP'); }}
                                className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-[24px] font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-green-200 hover:scale-[1.02] active:scale-95 transition-all"
                            >
                                Mở Bản Đồ Ngay <i className="fa-solid fa-arrow-right ml-2"></i>
                            </button>
                        </div>
                    )}
                </div>

                {/* Footer Actions (Only for Discussion & Poll) */}
                {mode !== 'ACTION' && (
                    <div className="p-6 pt-4 border-t border-gray-50 shrink-0 bg-white pb-safe">
                        <button 
                            onClick={handleSubmit}
                            disabled={!canSubmit}
                            className={`w-full py-4 rounded-[24px] font-black text-[10px] uppercase tracking-[0.2em] transition-all shadow-xl ${
                                canSubmit
                                ? 'bg-gray-900 text-white hover:bg-green-600 hover:shadow-green-200 hover:scale-[1.01]' 
                                : 'bg-gray-100 text-gray-300 cursor-not-allowed'
                            }`}
                        >
                            {mode === 'DISCUSSION' ? 'Đăng bài viết' : 'Khởi tạo khảo sát'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export const LeaderboardModal = ({ onClose }: { onClose: () => void }) => {
    const { allUsers } = useAppContext();
    const sortedUsers = [...allUsers].sort((a, b) => (b.points || 0) - (a.points || 0));

    return (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-md flex items-center justify-center p-4 animate-enter">
            <div className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
                <div className="p-6 bg-gradient-to-r from-green-600 to-emerald-800 text-white relative shrink-0">
                     <button onClick={onClose} className="absolute top-6 right-6 w-8 h-8 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/40"><i className="fa-solid fa-xmark"></i></button>
                     <h3 className="text-2xl font-black uppercase tracking-tighter mb-1">Bảng Xếp Hạng</h3>
                     <p className="text-xs font-medium opacity-80">Top thành viên tích cực nhất tháng</p>
                </div>
                
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-3">
                    {/* Top 3 Podium */}
                    <div className="flex justify-center items-end gap-4 mb-8 pt-4 border-b border-gray-100 pb-8">
                        {sortedUsers[1] && (
                            <div className="flex flex-col items-center">
                                <img src={sortedUsers[1].avatar} className="w-16 h-16 rounded-2xl border-4 border-gray-300 shadow-lg mb-2" />
                                <div className="w-6 h-6 rounded-full bg-gray-300 text-white flex items-center justify-center font-black text-xs mb-1">2</div>
                                <p className="text-xs font-bold text-gray-700 max-w-[80px] truncate">{sortedUsers[1].name}</p>
                                <p className="text-[10px] font-black text-gray-400">{formatCurrency(sortedUsers[1].points || 0)} GP</p>
                            </div>
                        )}
                        {sortedUsers[0] && (
                            <div className="flex flex-col items-center -mt-8 scale-110">
                                <div className="relative">
                                    <i className="fa-solid fa-crown text-yellow-400 text-2xl absolute -top-6 left-1/2 -translate-x-1/2 animate-bounce"></i>
                                    <img src={sortedUsers[0].avatar} className="w-20 h-20 rounded-2xl border-4 border-yellow-400 shadow-xl mb-2" />
                                </div>
                                <div className="w-8 h-8 rounded-full bg-yellow-400 text-yellow-900 flex items-center justify-center font-black text-sm mb-1 shadow-md">1</div>
                                <p className="text-sm font-black text-gray-800 max-w-[100px] truncate">{sortedUsers[0].name}</p>
                                <p className="text-xs font-black text-green-600">{formatCurrency(sortedUsers[0].points || 0)} GP</p>
                            </div>
                        )}
                        {sortedUsers[2] && (
                            <div className="flex flex-col items-center">
                                <img src={sortedUsers[2].avatar} className="w-16 h-16 rounded-2xl border-4 border-orange-300 shadow-lg mb-2" />
                                <div className="w-6 h-6 rounded-full bg-orange-300 text-white flex items-center justify-center font-black text-xs mb-1">3</div>
                                <p className="text-xs font-bold text-gray-700 max-w-[80px] truncate">{sortedUsers[2].name}</p>
                                <p className="text-[10px] font-black text-gray-400">{formatCurrency(sortedUsers[2].points || 0)} GP</p>
                            </div>
                        )}
                    </div>

                    {/* Rest of the list */}
                    {sortedUsers.slice(3, 20).map((u, i) => (
                        <div key={u.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                             <div className="w-8 h-8 flex items-center justify-center font-black text-gray-400 text-sm">#{i + 4}</div>
                             <img src={u.avatar} className="w-10 h-10 rounded-full border border-gray-100" />
                             <div className="flex-1">
                                 <p className="text-sm font-bold text-gray-800">{u.name}</p>
                                 <p className="text-[9px] font-bold text-gray-400 uppercase">{u.unit}</p>
                             </div>
                             <div className="text-right">
                                 <p className="text-xs font-black text-green-600">{formatCurrency(u.points || 0)}</p>
                             </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
// ... [Remaining components: NotificationDetailModal, RatingModal, ChatWindow, etc. stay the same]
export const NotificationDetailModal = ({ notif, onClose }: { notif: Notification, onClose: () => void }) => {
    const { markAsRead } = useAppContext();
    useEffect(() => { if (!notif.isRead) markAsRead(notif.id); }, []);

    return (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 animate-enter">
            <div className="bg-white w-full max-w-sm rounded-[32px] p-8 shadow-2xl relative text-center">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-300 hover:text-gray-900"><i className="fa-solid fa-xmark"></i></button>
                
                <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center text-2xl mb-4 ${
                    notif.type === 'VIOLATION' ? 'bg-red-50 text-red-500' : 
                    notif.type === 'ACHIEVEMENT' ? 'bg-yellow-50 text-yellow-500' : 'bg-blue-50 text-blue-500'
                }`}>
                    <i className={`fa-solid ${
                        notif.type === 'VIOLATION' ? 'fa-triangle-exclamation' : 
                        notif.type === 'ACHIEVEMENT' ? 'fa-medal' : 'fa-bell'
                    }`}></i>
                </div>
                
                <h3 className="text-lg font-black text-gray-800 uppercase tracking-tight mb-2">{notif.title}</h3>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-6">{timeSince(notif.timestamp)}</p>
                
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 mb-6">
                    <p className="text-sm text-gray-600 font-medium leading-relaxed">{notif.content}</p>
                </div>

                <button onClick={onClose} className="w-full py-3 bg-gray-100 text-gray-600 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-200">
                    Đóng
                </button>
            </div>
        </div>
    );
};

export const RatingModal = ({ orderId, targetUserId, onClose }: { orderId: string, targetUserId: string, onClose: () => void }) => {
    const { rateUser } = useAppContext();
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');

    const handleSubmit = () => {
        rateUser(orderId, targetUserId, rating, comment);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-md flex items-center justify-center p-6 animate-enter">
            <div className="bg-white w-full max-w-sm rounded-[32px] p-6 shadow-2xl relative text-center">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-300 hover:text-gray-900"><i className="fa-solid fa-xmark"></i></button>
                <h3 className="text-lg font-black text-gray-800 uppercase tracking-tight mb-2">Đánh giá người bán</h3>
                <p className="text-xs text-gray-500 font-medium mb-6">Trải nghiệm giao dịch của bạn thế nào?</p>
                
                <div className="flex justify-center gap-2 mb-6">
                    {[1, 2, 3, 4, 5].map(star => (
                        <button key={star} onClick={() => setRating(star)} className="focus:outline-none transition-transform hover:scale-110">
                            <i className={`fa-solid fa-star text-3xl ${star <= rating ? 'text-yellow-400' : 'text-gray-200'}`}></i>
                        </button>
                    ))}
                </div>

                <textarea 
                    className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none text-xs font-medium focus:ring-2 ring-yellow-200 mb-6 h-24 resize-none"
                    placeholder="Viết nhận xét của bạn..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                />

                <button 
                    onClick={handleSubmit}
                    className="w-full py-3.5 bg-yellow-400 text-yellow-900 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-yellow-100 hover:scale-[1.02] transition-transform"
                >
                    Gửi Đánh Giá (+5 GP)
                </button>
            </div>
        </div>
    );
};

export const ChatWindow = ({ partnerId, onClose }: { partnerId: string, onClose: () => void }) => {
    const { user, getConversation, sendMessage, allUsers } = useAppContext();
    const [msgInput, setMsgInput] = useState('');
    const scrollRef = useRef<HTMLDivElement>(null);
    
    const conversation = getConversation(partnerId);
    const partner = allUsers.find(u => u.id === partnerId) || { name: 'Người dùng', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Unknown' };

    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [conversation?.messages]);

    const handleSend = () => {
        if(!msgInput.trim()) return;
        sendMessage(partnerId, msgInput);
        setMsgInput('');
    };

    return (
        <div className="fixed bottom-0 right-0 lg:right-20 z-[150] w-full sm:w-80 h-[500px] bg-white rounded-t-[24px] lg:rounded-[24px] shadow-2xl flex flex-col border border-gray-100 overflow-hidden animate-enter">
            <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex justify-between items-center shadow-md shrink-0">
                <div className="flex items-center gap-3">
                    <img src={partner.avatar} className="w-8 h-8 rounded-full border-2 border-white/30" />
                    <div>
                        <h4 className="text-xs font-black uppercase tracking-wide leading-none mb-0.5">{partner.name}</h4>
                        <p className="text-[8px] opacity-80 font-medium">Đang hoạt động</p>
                    </div>
                </div>
                <button onClick={onClose} className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/40"><i className="fa-solid fa-xmark text-xs"></i></button>
            </div>

            <div className="bg-orange-50 p-2 text-[9px] font-bold text-orange-600 text-center border-b border-orange-100">
                <i className="fa-solid fa-shield-cat mr-1"></i> Hệ thống kiểm duyệt tự động bật. Không giao dịch ngoài.
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/50" ref={scrollRef}>
                {!conversation || conversation.messages.length === 0 ? (
                    <div className="text-center pt-10 opacity-50">
                        <i className="fa-regular fa-comments text-4xl text-gray-300 mb-2"></i>
                        <p className="text-xs font-bold text-gray-400">Bắt đầu trò chuyện với người bán.</p>
                    </div>
                ) : (
                    conversation.messages.map(msg => {
                        const isMe = msg.senderId === user.id;
                        return (
                            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] p-3 rounded-2xl text-xs font-medium leading-relaxed shadow-sm ${
                                    isMe 
                                    ? 'bg-blue-600 text-white rounded-br-none' 
                                    : 'bg-white text-gray-700 border border-gray-100 rounded-bl-none'
                                } ${msg.isFlagged ? 'italic opacity-80 border-red-200 bg-red-50 text-red-600' : ''}`}>
                                    {msg.isFlagged && <i className="fa-solid fa-triangle-exclamation mr-1"></i>}
                                    {msg.content}
                                    <div className={`text-[8px] mt-1 text-right ${isMe ? 'text-white/60' : 'text-gray-300'}`}>
                                        {new Date(msg.timestamp).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}
                                    </div>
                                </div>
                            </div>
                        )
                    })
                )}
            </div>

            <div className="p-3 bg-white border-t border-gray-100 flex gap-2 shrink-0">
                <input 
                    className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-4 py-2 text-xs font-medium outline-none focus:border-blue-500 transition-colors"
                    placeholder="Nhập tin nhắn..."
                    value={msgInput}
                    onChange={e => setMsgInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSend()}
                />
                <button 
                    onClick={handleSend}
                    className="w-9 h-9 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                >
                    <i className="fa-solid fa-paper-plane text-xs"></i>
                </button>
            </div>
        </div>
    );
};

export const NotificationItem: React.FC<{ notif: Notification, onClick?: () => void }> = ({ notif, onClick }) => {
   const { markAsRead, acceptFriendRequest, removeFriend, removeNotification } = useAppContext();
   
   const getIcon = () => {
      switch(notif.type) {
         case 'VIOLATION': return 'fa-triangle-exclamation text-red-500';
         case 'SYSTEM': return 'fa-circle-check text-green-500';
         case 'FRIEND_REQ': return 'fa-user-plus text-blue-500';
         case 'REMINDER': return 'fa-calendar-check text-orange-500';
         case 'INTERACTION': return 'fa-heart text-pink-500';
         case 'ACHIEVEMENT': return 'fa-medal text-yellow-500';
         default: return 'fa-bell text-gray-400';
      }
   };
   
   const getBg = () => {
       if (!notif.isRead) return 'bg-white border-l-4 border-l-blue-500 shadow-md scale-[1.01] z-10';
       return 'bg-gray-50/50 opacity-70 hover:opacity-100';
   };

   return (
      <div 
         onClick={onClick || (() => markAsRead(notif.id))}
         className={`p-3 rounded-[16px] mb-2 transition-all duration-300 cursor-pointer border border-gray-100 relative group overflow-hidden ${getBg()}`}
      >
         <div className="flex gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center bg-white shadow-sm border border-gray-50 shrink-0`}>
               {notif.meta?.avatar ? (
                  <img src={notif.meta.avatar} className="w-full h-full rounded-full object-cover" />
               ) : (
                  <i className={`fa-solid ${getIcon()} text-xs`}></i>
               )}
            </div>
            <div className="flex-1 min-w-0 pr-6">
               <div className="flex justify-between items-start">
                  <h4 className={`text-xs font-black uppercase tracking-wide mb-0.5 ${notif.type === 'VIOLATION' ? 'text-red-600' : 'text-gray-800'}`}>
                     {notif.title}
                  </h4>
                  <span className="text-[9px] font-bold text-gray-400 whitespace-nowrap ml-2">{timeSince(notif.timestamp)}</span>
               </div>
               <p className="text-xs text-gray-600 font-medium leading-relaxed mb-2 line-clamp-2">{notif.content}</p>
               
               {notif.type === 'FRIEND_REQ' && notif.relatedId && (
                  <div className="flex gap-2 mt-2 animate-enter">
                     <button 
                        onClick={(e) => { 
                            e.stopPropagation(); 
                            acceptFriendRequest(notif.relatedId!); 
                        }} 
                        className="px-3 py-1.5 bg-blue-600 text-white rounded-[10px] text-[9px] font-black uppercase tracking-widest shadow-lg shadow-blue-200 hover:scale-105 transition-transform"
                    >
                        Chấp nhận
                     </button>
                     <button 
                        onClick={(e) => { 
                            e.stopPropagation(); 
                            removeFriend(notif.relatedId!); 
                        }} 
                        className="px-3 py-1.5 bg-gray-200 text-gray-600 rounded-[10px] text-[9px] font-black uppercase tracking-widest hover:bg-gray-300 transition-colors"
                    >
                        Từ chối
                     </button>
                  </div>
               )}

               {notif.meta?.actionLabel && (
                  <button className="text-[9px] font-black uppercase tracking-widest text-blue-600 hover:underline mt-1">{notif.meta.actionLabel}</button>
               )}
            </div>
         </div>
         
         {!notif.isRead && <div className="absolute top-3 right-3 w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></div>}
         
         <button 
            onClick={(e) => { e.stopPropagation(); removeNotification(notif.id); }}
            className="absolute top-2 right-2 w-5 h-5 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 hover:text-red-500"
            title="Xóa thông báo"
         >
            <i className="fa-solid fa-xmark text-[10px]"></i>
         </button>
      </div>
   );
};

export const NotificationCenterWidget = () => {
   const { notifications, markAllAsRead, unreadCount, clearAllNotifications } = useAppContext();
   const [selectedNotif, setSelectedNotif] = useState<Notification | null>(null);

   return (
     <>
      <GlassCard className="bg-white/80 rounded-[32px] p-5 lg:p-6 flex flex-col h-[420px] sticky top-20">
         <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
               <div className="relative">
                  <i className="fa-solid fa-bell text-lg text-gray-700"></i>
                  {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border border-white animate-pulse"></span>}
               </div>
               <h3 className="font-black uppercase tracking-widest text-[11px] text-gray-800">Thông báo ({unreadCount})</h3>
            </div>
            <div className="flex gap-2">
                {unreadCount > 0 && (
                   <button onClick={markAllAsRead} className="text-[9px] font-black text-blue-500 uppercase tracking-widest hover:underline" title="Đánh dấu đã đọc hết">
                      <i className="fa-solid fa-check-double"></i>
                   </button>
                )}
                {notifications.length > 0 && (
                   <button onClick={() => { if(confirm('Xóa toàn bộ thông báo?')) clearAllNotifications() }} className="text-[9px] font-black text-gray-400 uppercase tracking-widest hover:text-red-500 transition-colors" title="Xóa tất cả">
                      <i className="fa-solid fa-trash"></i>
                   </button>
                )}
            </div>
         </div>
         <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 -mr-1 space-y-1">
            {notifications.length === 0 ? (
               <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3 text-gray-300">
                     <i className="fa-regular fa-bell-slash text-xl"></i>
                  </div>
                  <p className="text-xs font-bold text-gray-400">Không có thông báo mới</p>
               </div>
            ) : (
               notifications.map(n => <NotificationItem key={n.id} notif={n} onClick={() => setSelectedNotif(n)} />)
            )}
         </div>
      </GlassCard>
      {selectedNotif && <NotificationDetailModal notif={selectedNotif} onClose={() => setSelectedNotif(null)} />}
     </>
   );
};

export const NotificationModalMobile = ({ onClose }: { onClose: () => void }) => {
    const { notifications, markAllAsRead, unreadCount, clearAllNotifications } = useAppContext();
    const [selectedNotif, setSelectedNotif] = useState<Notification | null>(null);

    return (
       <div className="fixed inset-0 z-[150] bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center animate-enter">
          <div className="bg-white w-full sm:max-w-md h-[85vh] sm:h-[500px] rounded-t-[32px] sm:rounded-[32px] p-5 flex flex-col shadow-2xl relative">
             <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-4 sm:hidden"></div>
             <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-black text-gray-800 tracking-tight">Thông báo {unreadCount > 0 && <span className="text-red-500">({unreadCount})</span>}</h3>
                <div className="flex gap-3 items-center">
                   {unreadCount > 0 && <button onClick={markAllAsRead} className="text-[10px] font-bold text-blue-600 uppercase">Đọc hết</button>}
                   {notifications.length > 0 && <button onClick={() => { if(confirm('Xóa hết thông báo?')) clearAllNotifications() }} className="text-[10px] font-bold text-red-500 uppercase"><i className="fa-solid fa-trash"></i></button>}
                   <button onClick={onClose} className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center text-gray-500"><i className="fa-solid fa-xmark"></i></button>
                </div>
             </div>
             <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pb-20">
                {notifications.length === 0 ? (
                   <div className="flex flex-col items-center justify-center h-full text-gray-400">
                      <i className="fa-solid fa-check-circle text-3xl mb-3 text-green-100"></i>
                      <p className="font-bold text-sm">Bạn đã xem hết thông báo!</p>
                   </div>
                ) : (
                   notifications.map(n => <NotificationItem key={n.id} notif={n} onClick={() => setSelectedNotif(n)} />)
                )}
             </div>
          </div>
          {selectedNotif && <NotificationDetailModal notif={selectedNotif} onClose={() => setSelectedNotif(null)} />}
       </div>
    )
}

export const MinigameWidget = () => {
  const { addPoints, user, activeMinigame } = useAppContext();
  const [isPlaying, setIsPlaying] = useState(false);
  const [qIndex, setQIndex] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [completed, setCompleted] = useState(false);

  if (!activeMinigame || !activeMinigame.isActive) {
      return (
        <GlassCard className="bg-gray-100 border-none relative overflow-hidden p-5 flex flex-col items-center justify-center text-center opacity-70">
            <i className="fa-solid fa-gamepad text-3xl text-gray-300 mb-2"></i>
            <h3 className="text-sm font-black text-gray-500 uppercase">Chưa có Minigame</h3>
            <p className="text-[10px] text-gray-400">Hãy quay lại sau nhé!</p>
        </GlassCard>
      );
  }

  const currentQ = activeMinigame.questions[qIndex];

  const handleAnswer = (idx: number) => {
    if (answered) return;
    setAnswered(true);
    const correct = idx === currentQ.a;
    setIsCorrect(correct);
    if (correct) {
      addPoints(user.id, activeMinigame.rewardPerQuestion, 'Thắng Minigame Xanh');
    }
    setTimeout(() => {
      if (qIndex < activeMinigame.questions.length - 1) {
        setQIndex(prev => prev + 1);
        setAnswered(false);
        setIsCorrect(false);
      } else {
        setCompleted(true);
      }
    }, 1500);
  };

  if (completed) {
    return (
      <GlassCard className="bg-gradient-to-br from-yellow-400 to-orange-500 text-white border-none relative overflow-hidden text-center py-8">
        <div className="absolute top-0 right-0 w-24 h-24 bg-white/20 rounded-full blur-2xl"></div>
        <i className="fa-solid fa-trophy text-4xl text-white/90 mb-3 animate-bounce"></i>
        <h3 className="text-xl font-black uppercase tracking-tighter mb-1">Hoàn Thành!</h3>
        <p className="text-xs font-bold opacity-90 mb-3">Bạn đã trả lời hết câu hỏi.</p>
        <button onClick={() => { setCompleted(false); setQIndex(0); setIsPlaying(false); setAnswered(false); }} className="px-5 py-2.5 bg-white text-orange-600 rounded-full text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-transform">Chơi Lại</button>
      </GlassCard>
    );
  }

  if (!isPlaying) {
    return (
      <GlassCard className="bg-gradient-to-br from-purple-600 to-indigo-700 text-white border-none relative overflow-hidden p-5">
        <div className="absolute -right-3 -top-3 text-7xl text-white/10 rotate-12"><i className="fa-solid fa-gamepad"></i></div>
        <div className="relative z-10">
          <Badge color="white">Minigame</Badge>
          <h3 className="text-2xl font-black mt-2 mb-1 tracking-tighter">{activeMinigame.title}</h3>
          <p className="text-xs opacity-80 mb-4 font-medium">{activeMinigame.description}</p>
          <button onClick={() => setIsPlaying(true)} className="w-full py-3 bg-white text-purple-700 rounded-[16px] font-black text-[10px] uppercase tracking-[0.2em] hover:scale-[1.02] active:scale-95 transition-all shadow-xl">
            Bắt đầu ngay
          </button>
        </div>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="bg-white border-white relative overflow-hidden p-5">
      <div className="flex justify-between items-center mb-3">
        <Badge color="purple">Câu {qIndex + 1}/{activeMinigame.questions.length}</Badge>
        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">+{activeMinigame.rewardPerQuestion} GP/Câu</span>
      </div>
      <h3 className="text-sm font-black text-gray-800 mb-4 leading-tight min-h-[40px]">{currentQ.q}</h3>
      <div className="space-y-2">
        {currentQ.options.map((opt, i) => {
          let bg = 'bg-gray-50 text-gray-600 hover:bg-gray-100';
          if (answered) {
            if (i === currentQ.a) bg = 'bg-green-500 text-white border-green-500';
            else if (i !== currentQ.a && answered && !isCorrect) bg = 'bg-gray-100 text-gray-400 opacity-50'; 
          }
          return (
            <button 
              key={i} 
              onClick={() => handleAnswer(i)}
              disabled={answered}
              className={`w-full p-3 rounded-[12px] font-bold text-xs text-left transition-all border border-transparent ${bg}`}
            >
              {opt} {answered && i === currentQ.a && <i className="fa-solid fa-check float-right mt-1"></i>}
            </button>
          )
        })}
      </div>
    </GlassCard>
  );
};

export const CreateMinigameModal = ({ onClose }: { onClose: () => void }) => {
    const { activeMinigame, updateMinigame } = useAppContext();
    const [title, setTitle] = useState(activeMinigame?.title || 'Minigame mới');
    const [desc, setDesc] = useState(activeMinigame?.description || 'Tham gia để nhận thưởng');
    const [reward, setReward] = useState(activeMinigame?.rewardPerQuestion || 10);
    const [questions, setQuestions] = useState<QuizQuestion[]>(activeMinigame?.questions || [
        { q: '', options: ['', '', '', ''], a: 0 }
    ]);

    const handleSave = () => {
        updateMinigame({
            id: 'mg-' + Date.now(),
            title,
            description: desc,
            questions,
            rewardPerQuestion: reward,
            isActive: true
        });
        onClose();
    };

    const updateQuestion = (idx: number, field: keyof QuizQuestion, val: any) => {
        const newQs = [...questions];
        (newQs[idx] as any)[field] = val;
        setQuestions(newQs);
    };

    const updateOption = (qIdx: number, optIdx: number, val: string) => {
        const newQs = [...questions];
        newQs[qIdx].options[optIdx] = val;
        setQuestions(newQs);
    };

    return (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-md flex items-center justify-center p-4 animate-enter">
            <div className="bg-white w-full max-w-2xl rounded-[32px] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
                <div className="p-6 bg-gradient-to-r from-purple-600 to-indigo-700 text-white flex justify-between items-center shrink-0">
                    <div>
                         <h3 className="text-xl font-black uppercase tracking-tight">Quản Lý Minigame</h3>
                         <p className="text-xs font-medium opacity-80">Tạo bộ câu hỏi đố vui cho cộng đồng</p>
                    </div>
                    <button onClick={onClose} className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/40"><i className="fa-solid fa-xmark"></i></button>
                </div>
                
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5 block">Tên Minigame</label>
                            <input className="w-full p-3 bg-gray-50 rounded-xl font-bold text-sm outline-none border border-gray-100" value={title} onChange={e => setTitle(e.target.value)} />
                        </div>
                        <div>
                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5 block">Thưởng (GP/Câu)</label>
                            <input type="number" className="w-full p-3 bg-gray-50 rounded-xl font-bold text-sm outline-none border border-gray-100" value={reward} onChange={e => setReward(Number(e.target.value))} />
                        </div>
                        <div className="col-span-2">
                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5 block">Mô tả ngắn</label>
                            <input className="w-full p-3 bg-gray-50 rounded-xl font-bold text-sm outline-none border border-gray-100" value={desc} onChange={e => setDesc(e.target.value)} />
                        </div>
                    </div>

                    <div className="border-t border-gray-100 pt-4">
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="text-sm font-black text-gray-800 uppercase">Danh sách câu hỏi ({questions.length})</h4>
                            <button 
                                onClick={() => setQuestions([...questions, { q: '', options: ['', '', '', ''], a: 0 }])}
                                className="px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-[9px] font-black uppercase hover:bg-green-200"
                            >
                                + Thêm câu hỏi
                            </button>
                        </div>
                        <div className="space-y-6">
                            {questions.map((q, qIdx) => (
                                <div key={qIdx} className="p-4 rounded-2xl border border-gray-100 bg-gray-50/50">
                                    <div className="flex justify-between items-start mb-2">
                                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest block">Câu hỏi #{qIdx + 1}</label>
                                        <button onClick={() => setQuestions(questions.filter((_, i) => i !== qIdx))} className="text-gray-300 hover:text-red-500"><i className="fa-solid fa-trash text-xs"></i></button>
                                    </div>
                                    <textarea 
                                        className="w-full p-3 bg-white rounded-xl border border-gray-200 text-sm font-bold mb-3 h-16 resize-none"
                                        placeholder="Nhập nội dung câu hỏi..."
                                        value={q.q}
                                        onChange={e => updateQuestion(qIdx, 'q', e.target.value)}
                                    />
                                    <div className="space-y-2">
                                        {q.options.map((opt, oIdx) => (
                                            <div key={oIdx} className="flex items-center gap-2">
                                                <input 
                                                    type="radio" 
                                                    name={`q-${qIdx}`} 
                                                    checked={q.a === oIdx} 
                                                    onChange={() => updateQuestion(qIdx, 'a', oIdx)}
                                                    className="accent-green-600"
                                                />
                                                <input 
                                                    className="flex-1 p-2 bg-white rounded-lg border border-gray-200 text-xs font-medium" 
                                                    placeholder={`Đáp án ${oIdx + 1}`}
                                                    value={opt}
                                                    onChange={e => updateOption(qIdx, oIdx, e.target.value)}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 shrink-0">
                    <button onClick={onClose} className="px-6 py-3 bg-white border border-gray-200 text-gray-500 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-100">Hủy</button>
                    <button onClick={handleSave} className="px-6 py-3 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 shadow-lg">Lưu & Xuất Bản</button>
                </div>
            </div>
        </div>
    );
};
// ... [Remaining components unchanged]
export const CreatePostWidget = ({ onClick }: { onClick: () => void }) => {
  const { user } = useAppContext();
  return (
    <div className="glass-card p-4 lg:p-5 mb-6 flex items-center gap-4 cursor-pointer hover:shadow-xl transition-all active:scale-95 bg-white/60" onClick={onClick}>
       <img src={user.avatar} className="w-10 h-10 rounded-[14px] border-2 border-white shadow-sm" />
       <div className="flex-1 bg-gray-50 hover:bg-white rounded-[18px] px-5 py-3 border border-transparent hover:border-gray-200 transition-all">
          <p className="text-gray-400 font-bold text-xs truncate">Bạn đang nghĩ gì về môi trường hôm nay?</p>
       </div>
       <div className="flex gap-2">
          <button className="w-9 h-9 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center hover:bg-blue-100 transition-colors"><i className="fa-solid fa-image text-sm"></i></button>
          <button className="w-9 h-9 rounded-full bg-green-50 text-green-500 flex items-center justify-center hover:bg-green-100 transition-colors"><i className="fa-solid fa-list-check text-sm"></i></button>
       </div>
    </div>
  );
};

export const GreenPetWidget = ({ streak, onWater, isWateredToday }: { streak: number, onWater: () => void, isWateredToday: boolean }) => {
  const getPlantInfo = (s: number) => {
    if (s <= 3) return { 
      img: 'https://images.unsplash.com/photo-1593430607662-7901777d195a?w=400&q=80', 
      stage: 'Mầm Xanh',
      quote: 'Hãy tưới nước để mầm non vươn mình nhé!',
    };
    if (s <= 10) return { 
      img: 'https://images.unsplash.com/photo-1459156212016-c812468e2115?w=400&q=80', 
      stage: 'Cây Con',
      quote: 'Cây đang lớn rất nhanh nhờ bạn!',
    };
    if (s <= 30) return { 
      img: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=400&q=80', 
      stage: 'Trưởng Thành',
      quote: 'Sắp hái quả ngọt rồi, cố lên!',
    };
    return { 
      img: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=400&q=80', 
      stage: 'Cổ Thụ',
      quote: 'Bạn là một chuyên gia sống xanh thực thụ!',
    };
  };

  const plant = getPlantInfo(streak);

  return (
    <GlassCard className="bg-white border-white h-full relative overflow-hidden group p-5">
      <div className="absolute top-0 left-0 w-full h-1/2 bg-blue-50/50 -z-10 rounded-b-[32px]"></div>
      <div className="flex flex-col h-full justify-between relative z-10">
        <div className="flex justify-between items-start mb-2">
           <div>
              <div className="flex items-center gap-2 mb-0.5">
                 <i className="fa-solid fa-seedling text-green-500 text-xs"></i>
                 <h3 className="font-black text-gray-800 uppercase tracking-widest text-[10px] opacity-70">Khu vườn</h3>
              </div>
              <p className="text-xl font-black text-gray-800 leading-none">{plant.stage}</p>
           </div>
           <div className="px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-[9px] font-black uppercase tracking-widest">
              {streak} ngày
           </div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center my-3 relative">
           <div className="w-32 h-32 lg:w-40 lg:h-40 rounded-full border-4 border-white shadow-xl relative overflow-hidden bg-white">
              <img src={plant.img} className={`w-full h-full object-cover transition-all duration-700 ${isWateredToday ? 'scale-110 brightness-110' : 'scale-100'}`} />
              {isWateredToday && (
                 <div className="absolute inset-0 flex items-center justify-center bg-black/10 backdrop-blur-[2px] animate-enter">
                    <i className="fa-solid fa-heart text-3xl text-red-500 animate-bounce drop-shadow-lg"></i>
                 </div>
              )}
           </div>
           <p className="text-center text-[10px] text-gray-500 font-bold mt-3 max-w-[160px] italic">"{plant.quote}"</p>
        </div>
        <button 
          onClick={onWater}
          disabled={isWateredToday}
          className={`w-full py-3.5 rounded-[20px] font-black text-[10px] uppercase tracking-widest shadow-lg transition-all flex items-center justify-center gap-2 ${
            isWateredToday 
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
            : 'bg-blue-500 text-white shadow-blue-200 hover:scale-[1.02] active:scale-95 hover:bg-blue-600'
          }`}
        >
          {isWateredToday ? (
             <>
               <i className="fa-solid fa-check"></i> Đã chăm sóc
             </>
          ) : (
             <>
               <i className="fa-solid fa-droplet animate-bounce"></i> Tưới Nước (+25 GP)
             </>
          )}
        </button>
      </div>
    </GlassCard>
  );
};

export const ImpactStatsWidget = () => {
    const { user } = useAppContext();

    // DYNAMIC STATS CALCULATION
    const co2Reduced = (user.points * 0.08).toFixed(1); // 1 GP ~ 0.08 kg CO2 reduced (Estimated)
    const recycledItems = (user.level * 15) + (user.history.filter(h => h.reason.includes('thu gom') || h.reason.includes('tái chế')).length * 5) + user.completedDailyTasks.length; 
    const waterSaved = user.streak * 50; // Assume 50L saved per day of streak
    const volunteerHours = (user.points / 120).toFixed(1); // Assume 120 GP earned approx 1 hour of volunteering

    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
         {[
           { label: 'CO2 Giảm', statVal: co2Reduced, unit: 'kg', icon: 'fa-cloud', color: 'bg-gray-100 text-gray-600', trend: 15 },
           { label: 'Rác Tái Chế', statVal: recycledItems, unit: 'item', icon: 'fa-recycle', color: 'bg-green-100 text-green-600', trend: 8 },
           { label: 'Nước Tiết Kiệm', statVal: waterSaved, unit: 'lít', icon: 'fa-droplet', color: 'bg-blue-100 text-blue-600', trend: user.streak > 1 ? 10 : 0 },
           { label: 'Tình Nguyện', statVal: volunteerHours, unit: 'giờ', icon: 'fa-clock', color: 'bg-orange-100 text-orange-600', trend: 20 },
         ].map((stat, i) => (
           <div key={i} className="glass-card p-4 flex flex-col items-center text-center bg-white border-white shadow-md shadow-gray-100 hover:-translate-y-1 transition-transform relative overflow-hidden group">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 ${stat.color} transition-transform group-hover:scale-110`}>
                 <i className={`fa-solid ${stat.icon} text-sm`}></i>
              </div>
              <p className="text-xl font-black text-gray-800 leading-none mb-0.5">{stat.statVal}<span className="text-[10px] font-bold text-gray-400 ml-1">{stat.unit}</span></p>
              <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-2">{stat.label}</p>
              <div className={`flex items-center gap-1 text-[8px] font-black ${stat.trend >= 0 ? 'text-green-500' : 'text-red-400'}`}>
                 <i className={`fa-solid ${stat.trend >= 0 ? 'fa-arrow-up' : 'fa-arrow-down'}`}></i>
                 {Math.abs(stat.trend)}% tuần này
              </div>
              <div className="absolute -bottom-1 left-0 right-0 h-1 bg-gray-50 opacity-20">
                 <div className="h-full bg-current rounded-full" style={{ width: '70%', color: stat.color.split(' ')[1].replace('text-', '') }}></div>
              </div>
           </div>
         ))}
      </div>
    );
};

// Detail Modal for Announcements
export const AnnouncementDetailModal = ({ announcement, onClose }: { announcement: Announcement, onClose: () => void }) => {
    return (
       <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 animate-enter">
          <div className="bg-white w-full max-w-xl rounded-[32px] overflow-hidden shadow-2xl relative flex flex-col max-h-[85vh]">
             <div className="h-40 lg:h-56 bg-gray-200 relative shrink-0">
                {announcement.image ? (
                  <img src={announcement.image} className="w-full h-full object-cover" />
                ) : (
                  <div className={`w-full h-full ${announcement.type === 'URGENT' ? 'bg-gradient-to-br from-red-500 to-orange-600' : 'bg-gradient-to-br from-green-500 to-emerald-600'} flex items-center justify-center`}>
                     <i className="fa-solid fa-bullhorn text-5xl text-white/50"></i>
                  </div>
                )}
                <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 bg-black/30 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/50 transition-colors">
                   <i className="fa-solid fa-xmark"></i>
                </button>
             </div>
             <div className="p-8 overflow-y-auto custom-scrollbar">
                <div className="flex items-center gap-3 mb-3">
                   <Badge color={announcement.type === 'URGENT' ? 'red' : 'green'}>{announcement.type === 'URGENT' ? 'KHẨN CẤP' : 'TIN TỨC'}</Badge>
                   <span className="text-xs font-bold text-gray-400">{announcement.date}</span>
                </div>
                <h2 className="text-xl lg:text-2xl font-black text-gray-900 leading-tight mb-4">{announcement.title}</h2>
                <div className="prose prose-sm max-w-none text-gray-600 font-medium">
                   <p className="whitespace-pre-wrap">{announcement.content}</p>
                </div>
                {announcement.linkText && (
                   <div className="mt-6">
                      <button className="px-6 py-3 bg-green-600 text-white rounded-[20px] font-black uppercase tracking-widest text-[10px] shadow-lg hover:scale-[1.02] transition-transform">
                         Xem chi tiết <i className="fa-solid fa-arrow-up-right-from-square ml-2"></i>
                      </button>
                   </div>
                )}
             </div>
             <div className="p-4 bg-gray-50 border-t border-gray-100 text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                Thông báo từ Ban Quản Trị Thành Đoàn
             </div>
          </div>
       </div>
    );
};

// Redesigned Pinned Announcements Widget (Hero Slider Style)
export const PinnedAnnouncementsWidget = () => {
  const { announcements } = useAppContext();
  const [selectedAnn, setSelectedAnn] = useState<Announcement | null>(null);

  return (
    <>
      <div className="mb-8 overflow-x-auto hide-scrollbar flex gap-4 snap-x snap-mandatory pb-2">
        {announcements.map(a => (
          <div 
            key={a.id} 
            className={`snap-center shrink-0 w-[85%] md:w-[60%] lg:w-[45%] h-56 lg:h-64 rounded-[32px] relative overflow-hidden group cursor-pointer shadow-lg transition-all hover:-translate-y-1 duration-500`}
            onClick={() => setSelectedAnn(a)}
          >
            {/* Background Image or Gradient */}
            {a.image ? (
               <img src={a.image} className="absolute inset-0 w-full h-full object-cover transition-transform duration-[3s] group-hover:scale-110" />
            ) : (
               <div className={`absolute inset-0 ${a.type === 'URGENT' ? 'bg-gradient-to-br from-red-500 to-orange-600' : 'bg-gradient-to-br from-green-600 to-emerald-800'}`}></div>
            )}
            
            {/* Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>

            {/* Content */}
            <div className="absolute inset-0 p-6 flex flex-col justify-end items-start">
               <div className="mb-auto flex justify-between w-full">
                  <span className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest backdrop-blur-md border ${a.type === 'URGENT' ? 'bg-red-500/20 border-red-400/50 text-red-100' : 'bg-white/20 border-white/30 text-white'}`}>
                    {a.type === 'URGENT' ? 'Khẩn Cấp' : 'Tin Mới'}
                  </span>
                  <span className="text-[9px] font-bold text-white/80 uppercase tracking-wider">{a.date}</span>
               </div>
               
               <h3 className="text-lg lg:text-xl font-black text-white leading-tight mb-2 line-clamp-2 drop-shadow-lg group-hover:underline decoration-2 underline-offset-4 decoration-green-400">{a.title}</h3>
               <p className="text-[11px] lg:text-xs text-white/80 font-medium line-clamp-2 mb-3 leading-relaxed max-w-[90%]">{a.content}</p>
               
               <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-green-400 group-hover:text-white transition-colors">
                  Đọc tiếp <i className="fa-solid fa-arrow-right-long ml-2"></i>
               </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Detail Modal */}
      {selectedAnn && <AnnouncementDetailModal announcement={selectedAnn} onClose={() => setSelectedAnn(null)} />}
    </>
  );
};

// Poll Widget to display and participate in polls
export const PollWidget = ({ post }: { post: Post }) => {
  const { votePoll, user } = useAppContext();
  if (!post.pollConfig) return null;
  const config = post.pollConfig;
  const hasVoted = config.votedUserIds.includes(user.id);

  return (
    <div className="space-y-2 mt-4">
      {config.options.map(opt => {
        const percent = config.totalVotes > 0 ? Math.round((opt.votes / config.totalVotes) * 100) : 0;
        const isSelected = config.userChoiceId === opt.id;
        return (
          <button
            key={opt.id}
            onClick={() => !hasVoted && votePoll(post.id, opt.id)}
            disabled={hasVoted}
            className={`w-full p-3 rounded-xl border transition-all relative overflow-hidden text-left group ${hasVoted ? 'cursor-default border-gray-100 bg-gray-50/30' : 'hover:border-green-500 border-gray-100 bg-gray-50/50'}`}
          >
            {hasVoted && (
              <div 
                className={`absolute inset-0 transition-all duration-1000 ${isSelected ? 'bg-green-100' : 'bg-gray-100'} opacity-50`} 
                style={{ width: `${percent}%` }}
              ></div>
            )}
            <div className="relative z-10 flex justify-between items-center px-2">
              <span className={`text-xs font-bold ${isSelected ? 'text-green-600' : 'text-gray-700'}`}>
                {opt.text}
                {isSelected && <i className="fa-solid fa-circle-check ml-2"></i>}
              </span>
              {hasVoted && <span className="text-[10px] font-black text-gray-400">{percent}%</span>}
            </div>
          </button>
        );
      })}
      <p className="text-[9px] font-bold text-gray-300 uppercase tracking-widest mt-2 pl-1">
        {config.totalVotes} lượt bình chọn • {hasVoted ? 'Bạn đã tham gia' : 'Bình chọn để xem kết quả'}
      </p>
    </div>
  );
};

export const TicketModal = ({ ticket, onClose }: { ticket: Ticket, onClose: () => void }) => {
    const { posts } = useAppContext();
    const eventPost = posts.find(p => p.id === ticket.eventId);
    const eventConfig = eventPost?.eventConfig;
    const eventImage = eventPost?.image || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800';

    return (
        <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-md flex items-center justify-center p-6 animate-enter">
            <div className="w-full max-w-sm rounded-[24px] overflow-hidden relative shadow-2xl flex flex-col bg-white">
                <button onClick={onClose} className="absolute top-4 right-4 w-7 h-7 bg-black/20 text-white rounded-full flex items-center justify-center hover:bg-black/40 z-20 backdrop-blur-md"><i className="fa-solid fa-xmark text-sm"></i></button>
                
                {/* Header Image Section */}
                <div className="h-32 relative">
                    <img src={eventImage} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                    <div className="absolute bottom-3 left-5 right-5">
                        <Badge color="blue" children={eventConfig?.eventType === 'ONLINE' ? 'TRỰC TUYẾN' : 'TẠI ĐIỂM'} />
                        <h3 className="text-lg font-black text-white leading-tight mt-1.5 line-clamp-2 shadow-sm">{ticket.eventTitle}</h3>
                    </div>
                </div>

                {/* Event Details Section */}
                <div className="p-5 pb-3 bg-white relative">
                   <div className="space-y-3">
                      <div className="flex items-start gap-3">
                         <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-500 flex items-center justify-center text-sm shrink-0">
                            <i className="fa-regular fa-clock"></i>
                         </div>
                         <div>
                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Thời gian</p>
                            <p className="text-sm font-black text-gray-800">
                               {eventConfig ? `${eventConfig.startTime} - ${eventConfig.endTime}` : '--:--'}
                            </p>
                            <p className="text-xs font-bold text-gray-600">
                               {eventConfig ? new Date(eventConfig.eventDate).toLocaleDateString('vi-VN', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}) : ''}
                            </p>
                         </div>
                      </div>

                      <div className="flex items-start gap-3">
                         <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-500 flex items-center justify-center text-sm shrink-0">
                            <i className="fa-solid fa-location-dot"></i>
                         </div>
                         <div>
                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Địa điểm</p>
                            {eventConfig?.eventType === 'ONLINE' ? (
                               <a href={eventConfig.onlineLink} target="_blank" className="text-sm font-black text-blue-600 underline line-clamp-1 break-all block">
                                  {eventConfig.onlinePlatform || 'Online Link'}
                               </a>
                            ) : (
                               <p className="text-sm font-black text-gray-800 line-clamp-2">
                                  {eventPost?.locationName || eventPost?.address || 'Chưa cập nhật địa điểm'}
                               </p>
                            )}
                         </div>
                      </div>
                   </div>
                </div>

                {/* Perforated Line Effect */}
                <div className="relative h-6 bg-white w-full flex items-center justify-center">
                   <div className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 bg-gray-900 rounded-full -ml-2.5"></div>
                   <div className="w-full border-t-2 border-dashed border-gray-200 mx-6"></div>
                   <div className="absolute right-0 top-1/2 -translate-y-1/2 w-5 h-5 bg-gray-900 rounded-full -mr-2.5"></div>
                </div>

                {/* Check-in Section */}
                <div className="p-5 pt-2 bg-white flex flex-col items-center pb-6">
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3">Vé dành cho</p>
                    <div className="flex flex-col items-center mb-4">
                        <h4 className="text-base font-black text-gray-900 uppercase tracking-tight">{ticket.userName}</h4>
                        <p className="text-xs font-bold text-gray-50">{ticket.userUnit}</p>
                    </div>

                    <div className="w-40 h-40 bg-white p-2 rounded-xl shadow-lg border border-gray-100 mb-4 relative overflow-hidden group">
                        <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${ticket.qrCode}`} className="w-full h-full rounded-lg" />
                        {ticket.status === 'CHECKED_IN' && (
                             <div className="absolute inset-0 bg-white/95 flex flex-col items-center justify-center font-black text-green-600 uppercase tracking-widest animate-enter">
                                 <i className="fa-solid fa-circle-check text-4xl mb-2"></i>
                                 Đã Check-in
                             </div>
                        )}
                        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                            <i className="fa-solid fa-expand text-gray-800 text-xl"></i>
                        </div>
                    </div>

                    <div className="w-full flex justify-between items-center bg-gray-50 p-2.5 rounded-xl">
                        <div className="flex flex-col">
                           <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Mã vé</span>
                           <span className="text-xs font-black text-gray-800 font-mono">{ticket.id.split('-')[1].toUpperCase()}</span>
                        </div>
                        <div className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${ticket.status === 'CHECKED_IN' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                           {ticket.status === 'CHECKED_IN' ? 'Đã dùng' : 'Sẵn sàng'}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

// Modal for creating a new green market listing
export const CreateMarketItemModal = ({ onClose, isUser }: { onClose: () => void, isUser: boolean }) => {
  const { user, addMarketItem } = useAppContext();
  const [itemForm, setItemForm] = useState({ name: '', price: 0, description: '', category: 'ITEM' as any, image: '' });

  const handleSubmit = () => {
    if (!itemForm.name || itemForm.price <= 0) return;
    addMarketItem({
      id: `m-${Date.now()}`,
      sellerId: user.id,
      sellerName: user.name,
      sellerAvatar: user.avatar,
      sellerPhone: user.phone,
      sellerUnit: user.unit,
      name: itemForm.name,
      price: Number(itemForm.price),
      image: itemForm.image || 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=400',
      description: itemForm.description,
      category: itemForm.category,
      isUserListing: isUser,
      status: 'AVAILABLE'
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[150] bg-black/70 backdrop-blur-md flex items-center justify-center p-6 animate-enter">
      <div className="bg-white w-full max-w-lg rounded-[40px] p-8 shadow-2xl relative overflow-hidden">
        <button onClick={onClose} className="absolute top-6 right-6 text-gray-300 hover:text-gray-900 transition-colors p-2 bg-gray-50 rounded-xl"><i className="fa-solid fa-xmark text-xl"></i></button>
        <h2 className="text-xl font-black text-gray-800 mb-6 uppercase tracking-tighter">Đăng vật phẩm mới</h2>
        
        <div className="space-y-4">
           <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-3 mb-1.5 block">Tên vật phẩm</label>
              <input className="w-full p-3 bg-gray-50 rounded-2xl font-bold outline-none border border-gray-100 text-sm" value={itemForm.name} onChange={e => setItemForm({...itemForm, name: e.target.value})} />
           </div>
           <div className="grid grid-cols-2 gap-3">
              <div>
                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-3 mb-1.5 block">Giá GP</label>
                 <input type="number" className="w-full p-3 bg-gray-50 rounded-2xl font-bold outline-none border border-gray-100 text-sm" value={itemForm.price} onChange={e => setItemForm({...itemForm, price: Number(e.target.value)})} />
              </div>
              <div>
                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-3 mb-1.5 block">Danh mục</label>
                 <select className="w-full p-3 bg-gray-50 rounded-2xl font-bold outline-none border border-gray-100 text-sm" value={itemForm.category} onChange={e => setItemForm({...itemForm, category: e.target.value as any})}>
                    <option value="ITEM">Hiện vật</option>
                    <option value="VOUCHER">Mã ưu đãi</option>
                    <option value="DOC">Tài liệu số</option>
                 </select>
              </div>
           </div>
           <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-3 mb-1.5 block">Mô tả ngắn</label>
              <textarea className="w-full p-3 bg-gray-50 rounded-2xl font-bold outline-none h-20 border border-gray-100 resize-none text-sm" value={itemForm.description} onChange={e => setItemForm({...itemForm, description: e.target.value})} />
           </div>
           <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-3 mb-1.5 block">URL Hình ảnh</label>
              <input className="w-full p-3 bg-gray-50 rounded-2xl font-bold outline-none border border-gray-100 text-sm" value={itemForm.image} onChange={e => setItemForm({...itemForm, image: e.target.value})} />
           </div>
        </div>

        <button 
          onClick={handleSubmit}
          className="w-full py-4 bg-indigo-600 text-white rounded-[24px] font-black text-xs uppercase tracking-[0.2em] shadow-lg shadow-indigo-200 hover:scale-[1.02] active:scale-95 transition-all mt-6"
        >
          Xác nhận đăng bán
        </button>
      </div>
    </div>
  );
};
