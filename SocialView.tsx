
import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from './context';
import { Post, EventType, PostType, Announcement, Comment } from './types';
import { timeSince } from './utils';
import { 
  GlassCard, CreatePostWidget, PinnedAnnouncementsWidget, 
  PollWidget, NotificationCenterWidget, MinigameWidget, SectionHeader, Badge,
  TicketModal, CreatePostModal, LeaderboardModal, WeeklySpotlightWidget, CreateMinigameModal
} from './components';

// Post Wrapper to detect visibility and mark as seen in background
const PostObserver: React.FC<{ post: Post, children: React.ReactNode }> = ({ post, children }) => {
  const { markPostAsSeen } = useAppContext();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Ghi nhận đã xem sau 1.5 giây để tính vào lần load sau
          const timer = setTimeout(() => {
            markPostAsSeen(post.id);
          }, 1500);
          return () => clearTimeout(timer);
        }
      },
      { threshold: 0.5 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [post.id]);

  return <div ref={ref}>{children}</div>;
};

const SocialView = () => {
  const { posts, toggleLike, user, allUsers, clearSeenPosts, comments, addComment, deleteComment, updateComment, reportComment } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'VIRAL' | 'FRIENDS' | 'DISCUSSION' | 'POLL'>('VIRAL');
  const [commentPost, setCommentPost] = useState<Post | null>(null);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showCreateMinigame, setShowCreateMinigame] = useState(false); 
  
  // Comment Logic State
  const [commentInput, setCommentInput] = useState('');
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [reportingCommentId, setReportingCommentId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('');

  // --- PAGINATION STATE ---
  const [displayLimit, setDisplayLimit] = useState(8); // Bắt đầu với 8 bài
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [seenSnapshot, setSeenSnapshot] = useState<string[]>([]);

  // Khởi tạo snapshot lần đầu khi vào trang
  useEffect(() => {
    setSeenSnapshot(user.seenPostIds || []);
  }, []);

  // Reset pagination khi đổi tab hoặc search
  useEffect(() => {
     setDisplayLimit(8);
     window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeFilter, searchQuery]);

  // Filter Logic
  const filteredPosts = posts.filter(p => {
    // 1. Luôn ẩn bài bị báo cáo/ẩn thủ công
    if (user.hiddenPostIds?.includes(p.id)) return false;

    // 2. Chỉ ẩn bài viết nằm trong seenSnapshot (những bài đã xem từ PHIÊN TRƯỚC)
    // QUAN TRỌNG: Không ẩn bài của chính mình (userId === user.id) để user luôn thấy bài vừa đăng
    if ((activeFilter === 'VIRAL' || activeFilter === 'FRIENDS') && seenSnapshot.includes(p.id) && p.userId !== user.id) {
        return false;
    }

    // 3. Category Filter
    if (activeFilter === 'FRIENDS') return user.friends.includes(p.userId) || p.userId === user.id;
    if (activeFilter === 'DISCUSSION') return p.type === 'DISCUSSION';
    if (activeFilter === 'POLL') return p.type === 'POLL';
    
    // 4. Search Filter
    const matchesSearch = p.content.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.userName.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesSearch;
  });

  // --- SORTING LOGIC UPDATE ---
  // Sắp xếp theo thời gian thực (Mới nhất lên đầu)
  const sortedPosts = [...filteredPosts].sort((a, b) => {
    // Ưu tiên 1: Bài của chính user luôn lên đầu
    const isMyPostA = a.userId === user.id;
    const isMyPostB = b.userId === user.id;
    
    // Nếu cả 2 là bài của user, sắp theo thời gian
    if (isMyPostA && isMyPostB) return b.timestamp - a.timestamp;
    // Nếu chỉ có A là bài user, A lên đầu
    if (isMyPostA) return -1;
    // Nếu chỉ có B là bài user, B lên đầu
    if (isMyPostB) return 1;

    // Ưu tiên 2: Thời gian (Mới nhất lên đầu) cho tất cả các tab để tránh bị trôi tin
    return b.timestamp - a.timestamp;
  });

  // --- INFINITE SCROLL LOGIC ---
  const visiblePosts = sortedPosts.slice(0, displayLimit);
  const hasMore = visiblePosts.length < sortedPosts.length;

  useEffect(() => {
      const observer = new IntersectionObserver((entries) => {
          if (entries[0].isIntersecting && hasMore && !isLoadingMore) {
              setIsLoadingMore(true);
              // Giả lập delay nhẹ để hiện loading spinner cho mượt
              setTimeout(() => {
                  setDisplayLimit(prev => prev + 8);
                  setIsLoadingMore(false);
              }, 600);
          }
      }, { threshold: 0.1 });

      if (loadMoreRef.current) observer.observe(loadMoreRef.current);
      return () => observer.disconnect();
  }, [hasMore, isLoadingMore]);


  // Hàm làm mới: Cập nhật snapshot mới nhất để ẩn các bài vừa lướt qua
  const handleRefreshFeed = () => {
    setSeenSnapshot(user.seenPostIds || []);
    setDisplayLimit(8);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSendComment = () => {
      if (!commentInput.trim() || !commentPost) return;
      addComment(commentPost.id, commentInput);
      setCommentInput('');
  };

  const handleSaveEdit = (commentId: string) => {
     if(editContent.trim()) {
        updateComment(commentId, editContent);
     }
     setEditingCommentId(null);
     setEditContent('');
  };

  const handleSubmitReport = () => {
     if (reportingCommentId && reportReason.trim()) {
        reportComment(reportingCommentId, reportReason);
        alert("Đã gửi báo cáo vi phạm. Cảm ơn bạn đã đóng góp.");
        setReportingCommentId(null);
        setReportReason('');
     }
  };

  // Lấy danh sách comment cho bài viết hiện tại
  const currentComments = commentPost ? comments.filter(c => c.postId === commentPost.id) : [];

  // Tính số bài đã xem trong phiên này nhưng chưa bị ẩn
  const sessionSeenCount = user.seenPostIds.filter(id => !seenSnapshot.includes(id)).length;

  return (
    <div className="pt-24 pb-32 px-4 lg:pt-10 lg:px-8 lg:pl-80 max-w-screen-2xl mx-auto min-h-screen animate-enter">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Main Feed Column */}
        <div className="lg:col-span-8 space-y-10">
          
          {/* Enhanced Search & Tab Bar - Floating Style */}
          <div className="sticky top-20 lg:top-10 z-[40] transition-all duration-300">
            <div className="glass-panel p-2 rounded-[32px] shadow-2xl shadow-green-900/10 border border-white/50 flex flex-col gap-2">
              <div className="flex bg-gray-100/50 p-1 rounded-[26px] overflow-x-auto hide-scrollbar">
                {[
                  { id: 'VIRAL', label: 'Xu hướng', icon: 'fa-fire' },
                  { id: 'FRIENDS', label: 'Bạn bè', icon: 'fa-user-group' },
                  { id: 'DISCUSSION', label: 'Thảo luận', icon: 'fa-comments' },
                  { id: 'POLL', label: 'Khảo sát', icon: 'fa-chart-bar' }
                ].map(f => (
                  <button 
                    key={f.id}
                    onClick={() => setActiveFilter(f.id as any)} 
                    className={`flex-1 min-w-[100px] px-4 py-3 rounded-[22px] text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                      activeFilter === f.id 
                      ? 'bg-white text-green-600 shadow-md scale-[1.02]' 
                      : 'text-gray-400 hover:text-gray-600 hover:bg-white/40'
                    }`}
                  >
                    <i className={`fa-solid ${f.icon} ${activeFilter === f.id ? 'text-green-500' : 'text-gray-300'}`}></i>
                    {f.label}
                  </button>
                ))}
              </div>
              
              <div className="relative group px-1">
                <i className="fa-solid fa-magnifying-glass absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 transition-colors group-focus-within:text-green-500"></i>
                <input 
                  type="text" 
                  placeholder="Khám phá nội dung xanh..." 
                  className="w-full pl-12 pr-6 py-4 bg-white/50 border border-transparent focus:border-green-200 focus:bg-white rounded-[24px] outline-none font-bold text-xs text-gray-800 transition-all placeholder:text-gray-300 shadow-inner" 
                  value={searchQuery} 
                  onChange={(e) => setSearchQuery(e.target.value)} 
                />
              </div>
            </div>
          </div>

          {/* New Posts / Session Status Indicator */}
          {sessionSeenCount > 0 && (
            <div className="flex justify-center -mb-4 animate-enter">
              <button 
                onClick={handleRefreshFeed}
                className="group px-8 py-3 bg-white border border-green-100 text-green-600 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-xl hover:bg-green-600 hover:text-white transition-all flex items-center gap-3"
              >
                <i className="fa-solid fa-arrows-rotate group-hover:rotate-180 transition-transform duration-500"></i>
                Bạn đã xem {sessionSeenCount} bài viết. Nhấn để làm mới feed.
              </button>
            </div>
          )}

          <div className="space-y-10">
            {activeFilter === 'VIRAL' && !searchQuery && <PinnedAnnouncementsWidget />}
            <CreatePostWidget onClick={() => setShowCreatePost(true)} />

            {visiblePosts.length === 0 ? (
              <div className="py-24 text-center flex flex-col items-center glass-card bg-white/40 border-dashed border-2 border-gray-200 rounded-[48px]">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6 text-gray-200">
                  <i className="fa-solid fa-wind text-4xl"></i>
                </div>
                <h3 className="text-xl font-black text-gray-800 mb-2 tracking-tight">Ồ! Có vẻ bạn đã xem hết.</h3>
                <p className="text-sm font-medium text-gray-400 mb-8 max-w-xs mx-auto">Nhấn nút bên dưới để xem lại tất cả bài viết từ đầu.</p>
                <button onClick={() => { clearSeenPosts(); setSeenSnapshot([]); }} className="px-10 py-4 bg-gray-900 text-white rounded-[24px] font-black text-[10px] uppercase tracking-[0.2em] shadow-2xl hover:bg-green-600 transition-colors">Xem lại từ đầu</button>
              </div>
            ) : (
              visiblePosts.map(post => (
                <PostObserver key={post.id} post={post}>
                  <div className="group relative">
                    {/* Highlight indicator cho bài đã xem trong phiên này nhưng chưa ẩn */}
                    {user.seenPostIds.includes(post.id) && !seenSnapshot.includes(post.id) && (
                        <div className="absolute -left-2 top-0 bottom-0 w-1 bg-gray-200 rounded-full"></div>
                    )}
                    
                    <GlassCard className={`bg-white border-white/80 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] p-0 rounded-[48px] overflow-hidden hover:shadow-[0_32px_80px_-20px_rgba(0,128,0,0.08)] transition-all duration-500 border border-transparent hover:border-green-100 ${user.seenPostIds.includes(post.id) && !seenSnapshot.includes(post.id) ? 'opacity-90' : 'opacity-100'}`}>
                      
                      {/* Trending Ribbon */}
                      {post.likes + post.comments > 100 && activeFilter === 'VIRAL' && (
                        <div className="absolute top-8 right-0 bg-gradient-to-r from-orange-500 to-red-600 text-white px-6 py-2 rounded-l-full text-[9px] font-black uppercase tracking-[0.2em] z-20 shadow-xl">
                          HOT TRENDING <i className="fa-solid fa-fire ml-1"></i>
                        </div>
                      )}

                      <div className="p-8 lg:p-10">
                        <div className="flex justify-between items-start mb-8">
                          <div className="flex items-center gap-5">
                            <div className="relative">
                              <img src={post.userAvatar} className="w-14 h-14 rounded-[22px] shadow-lg border-2 border-white ring-4 ring-gray-50 group-hover:ring-green-50 transition-all" />
                              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-500 rounded-full border-4 border-white flex items-center justify-center text-white text-[8px]">
                                <i className="fa-solid fa-check"></i>
                              </div>
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="font-black text-gray-900 text-xl tracking-tighter leading-none group-hover:text-green-600 transition-colors">{post.userName}</h4>
                                {user.seenPostIds.includes(post.id) && !seenSnapshot.includes(post.id) && (
                                    <span className="text-[8px] font-black text-gray-300 uppercase tracking-widest">(Đã xem)</span>
                                )}
                              </div>
                              <div className="flex items-center gap-3 mt-2">
                                <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">{timeSince(post.timestamp)}</span>
                                <Badge color={post.type === 'ACTION' ? 'green' : post.type === 'EVENT' ? 'blue' : 'orange'}>{post.type}</Badge>
                              </div>
                            </div>
                          </div>
                          <button className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 hover:bg-gray-100 hover:text-gray-800 transition-all">
                            <i className="fa-solid fa-ellipsis"></i>
                          </button>
                        </div>
                        
                        {post.title && <h3 className="text-2xl font-black text-gray-900 leading-tight mb-4 tracking-tight">{post.title}</h3>}
                        <p className="text-gray-700 text-base lg:text-lg font-medium mb-8 leading-relaxed whitespace-pre-wrap">{post.content}</p>
                        
                        {post.pollConfig && <PollWidget post={post} />}
                      </div>

                      {post.image && (
                        <div className="relative overflow-hidden mx-4 mb-4 rounded-[36px] h-[300px] lg:h-[450px] shadow-2xl">
                          <img src={post.image} className="w-full h-full object-cover group-hover:scale-105 transition-all duration-[4s]" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
                          {post.locationName && (
                            <div className="absolute bottom-6 left-6 backdrop-blur-xl bg-white/20 border border-white/30 px-5 py-2.5 rounded-full text-[10px] font-black text-white uppercase tracking-[0.2em] shadow-lg">
                              📍 {post.locationName}
                            </div>
                          )}
                        </div>
                      )}

                      <div className="px-8 py-8 lg:px-10 flex items-center justify-between border-t border-gray-50 bg-gray-50/50">
                        <div className="flex items-center gap-4">
                          <button 
                            onClick={() => toggleLike(post.id)} 
                            className={`group/btn flex items-center gap-3 px-8 py-4 rounded-[24px] font-black text-[11px] uppercase tracking-widest transition-all ${
                              post.isLiked 
                              ? 'bg-red-500 text-white shadow-xl shadow-red-200' 
                              : 'bg-white text-gray-400 shadow-sm border border-gray-100 hover:border-red-200 hover:text-red-500'
                            }`}
                          >
                            <i className={`${post.isLiked ? 'fa-solid' : 'fa-regular'} fa-heart text-lg group-hover/btn:scale-125 transition-transform`}></i> 
                            {post.likes}
                          </button>
                          <button 
                            onClick={() => setCommentPost(post)} 
                            className="flex items-center gap-3 px-8 py-4 rounded-[24px] bg-white text-gray-400 hover:text-green-600 transition-all font-black text-[11px] uppercase tracking-widest shadow-sm border border-gray-100"
                          >
                            <i className="fa-regular fa-comment text-lg"></i> {post.comments}
                          </button>
                        </div>
                        <button className="w-14 h-14 bg-white text-gray-400 rounded-full hover:bg-blue-500 hover:text-white transition-all shadow-sm border border-gray-100 flex items-center justify-center">
                          <i className="fa-solid fa-share-nodes text-lg"></i>
                        </button>
                      </div>
                    </GlassCard>
                  </div>
                </PostObserver>
              ))
            )}

            {/* Infinite Scroll Trigger */}
            {hasMore && (
                <div ref={loadMoreRef} className="py-8 flex justify-center w-full">
                    {isLoadingMore ? (
                        <div className="flex flex-col items-center gap-2">
                             <div className="w-8 h-8 rounded-full border-4 border-green-500 border-t-transparent animate-spin"></div>
                             <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Đang tải thêm...</span>
                        </div>
                    ) : (
                        <span className="text-[10px] font-bold text-gray-300">Cuộn để xem thêm</span>
                    )}
                </div>
            )}
          </div>
        </div>
        
        {/* Right Sidebar */}
        <div className="hidden lg:block lg:col-span-4 space-y-8">
           <div className="sticky top-10 space-y-8">
              {/* ADMIN ACTION */}
              {user.role === 'ADMIN' && (
                 <button 
                    onClick={() => setShowCreateMinigame(true)}
                    className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-purple-200 hover:scale-105 transition-transform flex items-center justify-center gap-2"
                 >
                    <i className="fa-solid fa-gamepad"></i> Quản lý Minigame
                 </button>
              )}
              
              <MinigameWidget />
              <NotificationCenterWidget />
              
              <WeeklySpotlightWidget />
              
              <GlassCard className="bg-white rounded-[40px] p-8 border-none shadow-2xl shadow-gray-200">
                <SectionHeader title="Đoàn viên tiêu biểu" />
                <div className="space-y-6 mt-8">
                  {allUsers.slice(0, 5).map((u, i) => (
                    <div key={i} className="flex gap-4 items-center group cursor-pointer p-1 rounded-2xl transition-all">
                        <div className="relative shrink-0">
                          <img src={u.avatar} className="w-12 h-12 rounded-[18px] border-2 border-white shadow-md group-hover:scale-110 transition-transform" />
                          {i < 3 && (
                            <div className={`absolute -top-2 -left-2 w-6 h-6 rounded-full flex items-center justify-center text-[10px] text-white font-black border-2 border-white shadow-lg ${
                              i === 0 ? 'bg-yellow-400' : i === 1 ? 'bg-gray-400' : 'bg-orange-400'
                            }`}>
                              {i+1}
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-[12px] font-black text-gray-800 truncate group-hover:text-green-600 transition-colors">{u.name}</h4>
                          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest truncate">{u.unit}</p>
                        </div>
                        <div className="text-right">
                          <Badge color="blue">LV.{u.level}</Badge>
                        </div>
                    </div>
                  ))}
                </div>
                <button 
                  onClick={() => setShowLeaderboard(true)}
                  className="w-full mt-8 py-4 bg-gray-50 hover:bg-green-50 text-gray-400 hover:text-green-600 rounded-[20px] font-black text-[10px] uppercase tracking-widest transition-all"
                >
                  Xem bảng xếp hạng
                </button>
              </GlassCard>
           </div>
        </div>
      </div>

      {/* Comment Modal */}
      {commentPost && (
          <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-xl flex items-end sm:items-center justify-center p-4" onClick={() => setCommentPost(null)}>
              <div className="bg-white w-full sm:max-w-xl rounded-t-[48px] sm:rounded-[48px] p-6 sm:p-10 shadow-[0_0_100px_rgba(0,0,0,0.3)] animate-enter relative flex flex-col max-h-[85vh]" onClick={e => e.stopPropagation()}>
                  <button onClick={() => setCommentPost(null)} className="absolute top-6 right-6 w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 transition-colors z-10">
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                  <h3 className="text-2xl font-black text-gray-900 mb-6 tracking-tight shrink-0 pr-12">Thảo luận ({commentPost.comments})</h3>
                  
                  {/* Comments List */}
                  <div className="flex-1 overflow-y-auto custom-scrollbar mb-4 space-y-4 pr-2">
                     {currentComments.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-10 opacity-50">
                            <i className="fa-regular fa-comments text-4xl text-gray-300 mb-2"></i>
                            <p className="text-xs font-bold text-gray-400">Chưa có bình luận nào. Hãy là người đầu tiên!</p>
                        </div>
                     ) : (
                        currentComments.map(c => {
                            const isMyComment = user.id === c.userId;
                            const isPostOwner = user.id === commentPost.userId;
                            const isAdmin = user.role === 'ADMIN';
                            
                            return (
                                <div key={c.id} className="flex gap-3 animate-enter group relative">
                                    <img src={c.userAvatar} className="w-10 h-10 rounded-[14px] border border-gray-100 shrink-0" />
                                    <div className="flex flex-col flex-1">
                                        <div className="bg-gray-50 p-3 rounded-[18px] rounded-tl-none relative group/bubble">
                                            <p className="text-xs font-black text-gray-800 mb-1">{c.userName}</p>
                                            
                                            {editingCommentId === c.id ? (
                                                <div className="flex flex-col gap-2 mt-1">
                                                    <input 
                                                        className="w-full bg-white border border-gray-200 rounded-lg p-2 text-sm outline-none focus:ring-2 ring-blue-100"
                                                        value={editContent}
                                                        onChange={(e) => setEditContent(e.target.value)}
                                                        autoFocus
                                                    />
                                                    <div className="flex gap-2 justify-end">
                                                        <button onClick={() => setEditingCommentId(null)} className="text-[10px] font-bold text-gray-400 hover:text-gray-600">Hủy</button>
                                                        <button onClick={() => handleSaveEdit(c.id)} className="text-[10px] font-bold text-blue-600 hover:text-blue-700">Lưu</button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <p className="text-sm font-medium text-gray-600 whitespace-pre-wrap">{c.content}</p>
                                            )}

                                            {/* Action Buttons (Hover) */}
                                            <div className="absolute top-2 right-2 opacity-0 group-hover/bubble:opacity-100 transition-opacity flex gap-2">
                                                {isMyComment && !editingCommentId && (
                                                    <button onClick={() => { setEditingCommentId(c.id); setEditContent(c.content); }} className="text-gray-400 hover:text-blue-500" title="Chỉnh sửa">
                                                        <i className="fa-solid fa-pen text-xs"></i>
                                                    </button>
                                                )}
                                                {(isMyComment || isPostOwner || isAdmin) && (
                                                    <button onClick={() => { if(confirm("Xóa bình luận này?")) deleteComment(c.id, c.postId); }} className="text-gray-400 hover:text-red-500" title="Xóa">
                                                        <i className="fa-solid fa-trash text-xs"></i>
                                                    </button>
                                                )}
                                                {!isMyComment && !isAdmin && (
                                                    <button onClick={() => setReportingCommentId(c.id)} className="text-gray-300 hover:text-red-400" title="Báo cáo">
                                                        <i className="fa-solid fa-flag text-xs"></i>
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 mt-1 ml-2">
                                            <span className="text-[9px] font-bold text-gray-300 uppercase tracking-widest">{timeSince(c.timestamp)}</span>
                                            {c.reports && c.reports.length > 0 && isAdmin && (
                                                <span className="text-[9px] font-bold text-red-500 flex items-center gap-1">
                                                    <i className="fa-solid fa-triangle-exclamation"></i> Bị báo cáo ({c.reports.length})
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                     )}
                  </div>

                  {/* Input Area */}
                  <div className="flex gap-2 shrink-0 border-t border-gray-100 pt-4">
                    <input 
                        className="flex-1 bg-gray-50 border-none rounded-[24px] px-6 py-4 outline-none font-bold text-sm focus:ring-2 ring-green-100 transition-all" 
                        placeholder="Để lại ý kiến xanh của bạn..." 
                        value={commentInput}
                        onChange={(e) => setCommentInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendComment()}
                    />
                    <button 
                        onClick={handleSendComment}
                        disabled={!commentInput.trim()}
                        className="w-14 h-14 bg-green-600 text-white rounded-full flex items-center justify-center shadow-lg shadow-green-100 disabled:opacity-50 disabled:shadow-none hover:scale-105 transition-all"
                    >
                        <i className="fa-solid fa-paper-plane"></i>
                    </button>
                  </div>
                  
                   {/* Reporting Modal Overlay */}
                  {reportingCommentId && (
                      <div className="absolute inset-0 z-20 bg-white/95 backdrop-blur-sm rounded-[48px] flex flex-col items-center justify-center p-8 animate-enter">
                          <h4 className="text-lg font-black text-gray-800 mb-4">Báo cáo bình luận vi phạm</h4>
                          <textarea 
                             className="w-full h-32 p-4 bg-gray-50 rounded-2xl border border-gray-100 outline-none text-sm mb-4 resize-none"
                             placeholder="Lý do báo cáo..."
                             value={reportReason}
                             onChange={e => setReportReason(e.target.value)}
                          />
                          <div className="flex gap-2 w-full">
                              <button onClick={() => setReportingCommentId(null)} className="flex-1 py-3 bg-gray-100 text-gray-500 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-200">Hủy</button>
                              <button onClick={handleSubmitReport} disabled={!reportReason.trim()} className="flex-1 py-3 bg-red-500 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-red-600 disabled:opacity-50">Gửi Báo Cáo</button>
                          </div>
                      </div>
                  )}
              </div>
          </div>
      )}

      {/* New Modals */}
      {showCreatePost && <CreatePostModal onClose={() => setShowCreatePost(false)} />}
      {showLeaderboard && <LeaderboardModal onClose={() => setShowLeaderboard(false)} />}
      {showCreateMinigame && <CreateMinigameModal onClose={() => setShowCreateMinigame(false)} />}
    </div>
  );
};

export default SocialView;
