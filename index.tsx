
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { AppContext, AppContextType } from './context';
import { User, Post, MarketItem, Announcement, Notification, TabType, Order, Certificate, Ticket, Comment, ReportEntry, Conversation, Message, Review, Minigame, DailyTask, TaskActionType, EcoLocation } from './types';
import { LEVELS, MOCK_NOTIFICATIONS, MOCK_USERS, BANNED_KEYWORDS, QUIZ_QUESTIONS, TASK_POOLS, MOCK_ECO_LOCATIONS } from './data';
import { AuthFlow } from './Auth';
import { DesktopSidebar, HeaderMobile, MobileNav } from './Layout';
import { TaskCompletionModal } from './components';

// Import Views
import HomeView from './HomeView';
import MapView from './MapView';
import SocialView from './SocialView';
import MarketView from './MarketView';
import ProfileView from './ProfileView';
import AdminView from './AdminView';

const App = () => {
  // Check local storage for existing user to auto-login
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
     return !!localStorage.getItem('sx_v6_user');
  });
  
  const [activeTab, setActiveTab] = useState<TabType>('HOME');
  const [isMobile, setIsMobile] = useState(false);
  const [taskPopup, setTaskPopup] = useState<DailyTask | null>(null);

  // Initialize Daily Tasks based on rotation
  const getTodayTasks = () => {
    const dayIndex = Math.floor(Date.now() / 86400000) % 5;
    return TASK_POOLS[dayIndex];
  };

  const [dailyTasks, setDailyTasks] = useState<DailyTask[]>(getTodayTasks());

  const [user, setUser] = useState<User>(() => {
    const s = localStorage.getItem('sx_v6_user');
    return s ? JSON.parse(s) : null;
  });

  const [tickets, setTickets] = useState<Ticket[]>(() => {
    const s = localStorage.getItem('sx_v6_tickets');
    return s ? JSON.parse(s) : [];
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const s = localStorage.getItem('sx_v6_orders');
    return s ? JSON.parse(s) : [];
  });

  const [notifications, setNotifications] = useState<Notification[]>(() => {
     const s = localStorage.getItem('sx_v6_notifs');
     return s ? JSON.parse(s) : MOCK_NOTIFICATIONS;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const [posts, setPosts] = useState<Post[]>(() => {
    const s = localStorage.getItem('sx_v6_posts');
    const defaultPosts: Post[] = [
      { id: 'p1', userId: 'u-205', userName: 'Võ Minh Trí', userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Tri', content: 'Sáng nay cùng đoàn viên dọn dẹp khu vực kênh Nhiêu Lộc sáng nay. Rất mệt nhưng vui vì thành phố sạch đẹp hơn!', image: 'https://images.unsplash.com/photo-1550989460-0adf9ea622e2?w=800', type: 'ACTION', likes: 1452, comments: 22, timestamp: Date.now() - 7200000, status: 'APPROVED', locationName: 'Kênh Nhiêu Lộc', address: 'Quận 3, TP.HCM', coordinates: [10.785, 106.690] },
      { id: 'p2', userId: 'admin', userName: 'Thành Đoàn', userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin', content: 'Hưởng ứng Ngày Môi trường Thế giới, Thành Đoàn phát động chiến dịch "Xanh hóa từng góc phố".', image: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800', type: 'EVENT', likes: 2240, comments: 55, timestamp: Date.now() - 86400000, status: 'APPROVED', locationName: 'Phố đi bộ Nguyễn Huệ', address: 'Quận 1, TP.HCM', coordinates: [10.7741, 106.7037],
        eventConfig: { eventType: 'OFFLINE', eventDate: '2024-09-15', startTime: '07:00', endTime: '11:00', quota: 500, registeredUserIds: ['u-101', 'u-201'], checkInCode: 'TDHCM2024', organizationUnit: 'Thành Đoàn', pointsRegister: 10, pointsCheckIn: 50, requiresTicket: true }
      },
      { id: 'p3', userId: 'u-201', userName: 'Trần Thị Mai', userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mai', content: 'Vừa hoàn thành thu gom 5kg nhựa tái chế! Cảm giác thật tuyệt.', type: 'ACTION', likes: 850, comments: 12, timestamp: Date.now() - 3600000, status: 'APPROVED' },
      { id: 'p4', userId: 'u-202', userName: 'Lê Văn Phúc', userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Phuc', content: 'Có ai muốn tham gia dọn rác ở bãi biển Cần Giờ cuối tuần này không?', type: 'DISCUSSION', likes: 120, comments: 45, timestamp: Date.now() - 1500000, status: 'APPROVED' }
    ];
    return s ? JSON.parse(s) : defaultPosts;
  });

  const [ecoLocations, setEcoLocations] = useState<EcoLocation[]>(() => {
    const s = localStorage.getItem('sx_v6_eco_locations');
    return s ? JSON.parse(s) : MOCK_ECO_LOCATIONS;
  });

  const [comments, setComments] = useState<Comment[]>(() => {
    const s = localStorage.getItem('sx_v6_comments');
    return s ? JSON.parse(s) : [];
  });

  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    const s = localStorage.getItem('sx_v6_announcements');
    return s ? JSON.parse(s) : [
      { id: 'a1', title: 'Tháng Thanh Niên Tình Nguyện 2024', content: 'Cải tạo mảng xanh đô thị.', date: '20/08/2024', type: 'URGENT', image: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=800' },
    ];
  });

  const [marketItems, setMarketItems] = useState<MarketItem[]>(() => {
    const s = localStorage.getItem('sx_v6_market');
    return s ? JSON.parse(s) : [];
  });

  const [conversations, setConversations] = useState<Conversation[]>(() => {
    const s = localStorage.getItem('sx_v6_conversations');
    return s ? JSON.parse(s) : [];
  });
  
  const [reviews, setReviews] = useState<Review[]>(() => {
    const s = localStorage.getItem('sx_v6_reviews');
    return s ? JSON.parse(s) : [];
  });

  const [activeMinigame, setActiveMinigame] = useState<Minigame | null>(() => {
     const s = localStorage.getItem('sx_v6_minigame');
     if (s) return JSON.parse(s);
     return {
        id: 'mg-default',
        title: 'Thử Thách Xanh',
        description: 'Trả lời đúng các câu hỏi để nhận GP thưởng.',
        rewardPerQuestion: 10,
        isActive: true,
        questions: QUIZ_QUESTIONS
     };
  });

  const [mockUsers, setMockUsers] = useState<Partial<User>[]>(MOCK_USERS);

  // Daily Refresh Logic
  useEffect(() => {
    if (!isLoggedIn || !user) return;
    const today = new Date().toLocaleDateString('en-CA');
    const newTasks = getTodayTasks();
    setDailyTasks(newTasks);
    
    if (user.lastLoginDate !== today) {
      setUser(prev => ({
        ...prev, 
        lastLoginDate: today, 
        completedDailyTasks: [],
        dailyTaskProgress: {}, // Reset daily progress
        dailyEcoSubmissions: { date: today, count: 0 } // Reset daily submissions
      }));
    }
  }, [isLoggedIn]);

  useEffect(() => { 
      if (user) localStorage.setItem('sx_v6_user', JSON.stringify(user)); 
  }, [user]);
  
  useEffect(() => { localStorage.setItem('sx_v6_posts', JSON.stringify(posts)); }, [posts]);
  useEffect(() => { localStorage.setItem('sx_v6_eco_locations', JSON.stringify(ecoLocations)); }, [ecoLocations]);
  useEffect(() => { localStorage.setItem('sx_v6_comments', JSON.stringify(comments)); }, [comments]);
  useEffect(() => { localStorage.setItem('sx_v6_notifs', JSON.stringify(notifications)); }, [notifications]);
  useEffect(() => { localStorage.setItem('sx_v6_market', JSON.stringify(marketItems)); }, [marketItems]);
  useEffect(() => { localStorage.setItem('sx_v6_orders', JSON.stringify(orders)); }, [orders]);
  useEffect(() => { localStorage.setItem('sx_v6_tickets', JSON.stringify(tickets)); }, [tickets]);
  useEffect(() => { localStorage.setItem('sx_v6_announcements', JSON.stringify(announcements)); }, [announcements]);
  useEffect(() => { localStorage.setItem('sx_v6_conversations', JSON.stringify(conversations)); }, [conversations]);
  useEffect(() => { localStorage.setItem('sx_v6_reviews', JSON.stringify(reviews)); }, [reviews]);
  useEffect(() => { localStorage.setItem('sx_v6_minigame', JSON.stringify(activeMinigame)); }, [activeMinigame]);

  useEffect(() => {
    const c = () => setIsMobile(window.innerWidth < 1024);
    c(); window.addEventListener('resize', c);
    return () => window.removeEventListener('resize', c);
  }, []);

  // --- CORE LOGIC: TRACK DAILY TASK ---
  const trackDailyTask = (action: TaskActionType) => {
      // Find tasks matching this action that are NOT completed
      const relevantTasks = dailyTasks.filter(t => t.actionType === action && !user.completedDailyTasks.includes(t.id));
      
      if (relevantTasks.length === 0) return;

      setUser(prev => {
          let updatedProgress = { ...prev.dailyTaskProgress };
          let updatedCompleted = [...prev.completedDailyTasks];
          let updatedPoints = prev.points;
          let updatedHistory = [...prev.history];
          let taskCompletedNow: DailyTask | null = null;

          relevantTasks.forEach(task => {
             const currentCount = (updatedProgress[task.id] || 0) + 1;
             updatedProgress[task.id] = currentCount;

             if (currentCount >= task.target) {
                updatedCompleted.push(task.id);
                updatedPoints += task.gp;
                updatedHistory.push({
                   id: `tx-task-${Date.now()}`,
                   amount: task.gp,
                   reason: `Hoàn thành: ${task.label}`,
                   timestamp: Date.now(),
                   type: 'EARN',
                   balanceAfter: updatedPoints
                });
                taskCompletedNow = task;
             }
          });
          
          if (taskCompletedNow) setTaskPopup(taskCompletedNow);

          return {
              ...prev,
              dailyTaskProgress: updatedProgress,
              completedDailyTasks: updatedCompleted,
              points: updatedPoints,
              history: updatedHistory
          };
      });
  };

  const addPoints = (userId: string, amount: number, reason: string, type: 'EARN' | 'SPEND' = 'EARN') => {
    if (userId === user.id) {
       setUser(prev => {
         const newPoints = type === 'EARN' ? prev.points + amount : prev.points - amount;
         return {
           ...prev, points: newPoints,
           history: [...prev.history, { id: `tx-${Date.now()}`, amount, reason, timestamp: Date.now(), type, balanceAfter: newPoints }]
         };
       });
    }
  };

  const markPostAsSeen = (postId: string) => {
    setUser(prev => {
      if (prev.seenPostIds.includes(postId)) return prev;
      return { ...prev, seenPostIds: [...prev.seenPostIds, postId] };
    });
  };

  const clearSeenPosts = () => {
    setUser(prev => ({ ...prev, seenPostIds: [] }));
  };

  const updateMinigame = (game: Minigame) => {
    setActiveMinigame(game);
  };

  const issueCertificate = (type: Certificate['type']) => {
     setUser(prev => {
        if (prev.certificates.find(c => c.type === type)) return prev;
        
        const newCert: Certificate = {
            id: `cert-${Date.now()}`,
            type: type,
            code: `SX-${type}-${Date.now().toString().slice(-6)}`,
            issueDate: new Date().toLocaleDateString('vi-VN'),
            startDate: new Date().toLocaleDateString('vi-VN'),
            endDate: 'Vĩnh viễn',
            userName: prev.name,
            userUnit: prev.unit
        };

        setNotifications(prevN => [{
            id: `n-cert-${Date.now()}`,
            type: 'ACHIEVEMENT',
            title: 'Huy Hiệu Mới!',
            content: `Chúc mừng! Bạn đã nhận được Huy hiệu ${type === 'STREAK_5' ? 'Chiến Binh 5 Ngày' : 'Sống Xanh'}.`,
            timestamp: Date.now(),
            isRead: false
        }, ...prevN]);

        return { ...prev, certificates: [newCert, ...prev.certificates] };
     });
  };

  // ECO LOCATION LOGIC
  const verifyEcoLocation = (locationId: string) => {
      // Find location first to check state
      const targetLoc = ecoLocations.find(l => l.id === locationId);
      if (!targetLoc || targetLoc.verifiedBy.includes(user.id)) return;

      const newCount = targetLoc.verifiedBy.length + 1;
      const isVerifiedNow = newCount >= 10;

      // Update State
      setEcoLocations(prev => prev.map(loc => {
          if (loc.id !== locationId) return loc;
          return {
              ...loc,
              verifiedBy: [...loc.verifiedBy, user.id],
              status: isVerifiedNow ? 'VERIFIED' : loc.status
          };
      }));

      // Reward Verifier
      addPoints(user.id, 5, 'Xác thực trạm xanh');
      trackDailyTask('REPORT');

      // Reward Reporter (if status changed to VERIFIED)
      if (isVerifiedNow && targetLoc.status !== 'VERIFIED' && targetLoc.reporterId) {
          setNotifications(prevN => [{
              id: `n-verify-${Date.now()}`,
              type: 'SYSTEM',
              title: 'Trạm Xanh được xác thực!',
              content: `Trạm xanh "${targetLoc.name}" đã đạt 10 xác thực uy tín.`,
              timestamp: Date.now(),
              isRead: false,
              relatedId: targetLoc.reporterId
          }, ...prevN]);
      }
  };

  const approveEcoLocation = (locationId: string) => {
      const targetLoc = ecoLocations.find(l => l.id === locationId);
      if (!targetLoc) return;

      setEcoLocations(prev => prev.map(loc => {
          if (loc.id !== locationId) return loc;
          return { ...loc, status: 'VERIFIED' };
      }));

      if (targetLoc.reporterId) {
         // Notify Reporter
         setNotifications(prevN => [{
            id: `n-appr-${Date.now()}`,
            type: 'SYSTEM',
            title: 'Đề xuất được duyệt!',
            content: `Trạm xanh "${targetLoc.name}" của bạn đã được Admin duyệt. Bạn nhận được 200 GP.`,
            timestamp: Date.now(),
            isRead: false,
            relatedId: targetLoc.reporterId
         }, ...prevN]);
      }
  };

  const rejectEcoLocation = (locationId: string) => {
      setEcoLocations(prev => prev.filter(l => l.id !== locationId));
  };

  const addEcoLocationReview = (locationId: string, rating: number, comment: string) => {
      setEcoLocations(prev => prev.map(loc => {
          if (loc.id !== locationId) return loc;
          
          const newReview = {
              id: `rev-${Date.now()}`,
              userId: user.id,
              userName: user.name,
              userAvatar: user.avatar,
              rating,
              comment,
              timestamp: Date.now()
          };
          
          const updatedReviews = [newReview, ...loc.reviews];
          const totalRating = updatedReviews.reduce((sum, r) => sum + r.rating, 0);
          const averageRating = totalRating / updatedReviews.length;

          return {
              ...loc,
              reviews: updatedReviews,
              averageRating
          };
      }));
  };

  const addEcoLocation = (item: EcoLocation) => {
      // Calculate daily limit based on level
      const maxDaily = user.level >= 9 ? 5 : user.level >= 6 ? 3 : user.level >= 3 ? 2 : 1;
      const todayStr = new Date().toLocaleDateString('en-CA');
      
      const userEcoData = user.dailyEcoSubmissions.date === todayStr 
          ? user.dailyEcoSubmissions 
          : { date: todayStr, count: 0 };

      if (userEcoData.count >= maxDaily) {
          return false; // Fail due to limit
      }

      // Proceed to add
      setEcoLocations(prev => [item, ...prev]);
      
      // Update User Count
      setUser(prev => ({
          ...prev,
          dailyEcoSubmissions: { date: todayStr, count: userEcoData.count + 1 }
      }));
      
      trackDailyTask('REPORT');
      return true;
  };

  const reportComment = (commentId: string, reason: string) => {
      setComments(prev => prev.map(c => {
          if (c.id === commentId) {
              const newReports = c.reports ? [...c.reports] : [];
              newReports.push({
                  userId: user.id,
                  userName: user.name,
                  reason,
                  timestamp: Date.now()
              });
              return { ...c, reports: newReports };
          }
          return c;
      }));
  };

  const dismissCommentReports = (commentId: string) => {
       setComments(prev => prev.map(c => c.id === commentId ? { ...c, reports: [] } : c));
  };

  const ctx: AppContextType = {
    user, posts, marketItems, orders, activeTab, setActiveTab, announcements, allUsers: mockUsers, notifications, tickets, comments,
    conversations, reviews, activeMinigame, dailyTasks, ecoLocations,
    addPoints, 
    addPost: (p) => {
        setPosts(prev => [p, ...prev]);
        trackDailyTask('POST'); // TRACK
    },
    updatePost: (p) => setPosts(prev => prev.map(item => item.id === p.id ? p : item)),
    deletePost: (id) => setPosts(prev => prev.filter(p => p.id !== id)),
    hidePost: (postId) => setUser(p => ({ ...p, hiddenPostIds: [...p.hiddenPostIds, postId] })),
    reportPost: (postId, reason) => {
        setUser(p => ({ ...p, hiddenPostIds: [...p.hiddenPostIds, postId] }));
        setNotifications(prev => [{ id: `n-${Date.now()}`, type: 'SYSTEM', title: 'Báo cáo thành công', content: 'Cảm ơn bạn.', timestamp: Date.now(), isRead: false }, ...prev]);
    },
    dismissReports: (postId) => setPosts(prev => prev.map(p => p.id === postId ? { ...p, reports: [] } : p)),
    addComment: (postId, content) => {
        const c: Comment = { id: `c-${Date.now()}`, postId, userId: user.id, userName: user.name, userAvatar: user.avatar, content, timestamp: Date.now(), reports: [] };
        setComments(prev => [c, ...prev]);
        setPosts(prev => prev.map(p => p.id === postId ? { ...p, comments: p.comments + 1 } : p));
        trackDailyTask('COMMENT'); // TRACK
    },
    updateComment: (id, content) => setComments(prev => prev.map(c => c.id === id ? { ...c, content } : c)),
    deleteComment: (id, postId) => {
        let targetPostId = postId;
        // Fallback if postId not passed (though it should be)
        if (!targetPostId) {
             const target = comments.find(c => c.id === id);
             targetPostId = target?.postId;
        }

        if (targetPostId) {
            setPosts(prev => prev.map(p => p.id === targetPostId ? { ...p, comments: Math.max(0, p.comments - 1) } : p));
        }
        setComments(prev => prev.filter(c => c.id !== id));
    },
    reportComment,
    dismissCommentReports,
    addMarketItem: (i) => setMarketItems(prev => [i, ...prev]), 
    addAnnouncement: (a) => setAnnouncements(prev => [a, ...prev]),
    addEcoLocation,
    verifyEcoLocation,
    addEcoLocationReview,
    approveEcoLocation,
    rejectEcoLocation,
    toggleLike: (id) => {
        setPosts(prev => prev.map(p => p.id === id ? { ...p, likes: p.isLiked ? p.likes - 1 : p.likes + 1, isLiked: !p.isLiked } : p));
        // Only track if liking (not unliking)
        const targetPost = posts.find(p => p.id === id);
        if (targetPost && !targetPost.isLiked) {
             trackDailyTask('LIKE'); // TRACK
        }
    },
    buyItem: (item) => {
        setOrders(prev => [{ id: `o-${Date.now()}`, itemId: item.id, itemName: item.name, itemImage: item.image, buyerId: user.id, buyerName: user.name, sellerId: item.sellerId, sellerName: item.sellerName, amount: item.price, status: 'PENDING', timestamp: Date.now() }, ...prev]);
        trackDailyTask('BUY'); // TRACK
        return true;
    },
    confirmOrder: (id) => setOrders(prev => prev.map(o => o.id === id ? { ...o, status: 'COMPLETED' } : o)),
    cancelOrder: (id) => setOrders(prev => prev.map(o => o.id === id ? { ...o, status: 'CANCELLED' } : o)),
    disputeOrder: (id) => setOrders(prev => prev.map(o => o.id === id ? { ...o, status: 'DISPUTED' } : o)),
    rateUser: (o, t, r, c) => {
        setReviews(prev => [{ id: `r-${Date.now()}`, orderId: o, reviewerId: user.id, reviewerName: user.name, reviewerAvatar: user.avatar, targetUserId: t, rating: r, comment: c, timestamp: Date.now() }, ...prev]);
    },
    updateUser: (u) => setUser(p => ({...p, ...u})),
    sendFriendRequest: (id) => setUser(prev => ({ ...prev, sentRequests: [...prev.sentRequests, id] })), 
    acceptFriendRequest: (id) => setUser(prev => ({ ...prev, friendRequests: prev.friendRequests.filter(i => i !== id), friends: [...prev.friends, id] })),
    removeFriend: (id) => setUser(prev => ({ ...prev, friends: prev.friends.filter(i => i !== id) })),
    registerEvent: (id) => setPosts(prev => prev.map(p => p.id === id ? { ...p, eventConfig: { ...p.eventConfig!, registeredUserIds: [...p.eventConfig!.registeredUserIds, user.id] } } : p)),
    checkInEvent: (id, m) => true,
    votePoll: (id, opt) => {}, 
    markAsRead: (id) => setNotifications(prev => prev.map(n => n.id === id ? {...n, isRead: true} : n)), 
    markAllAsRead: () => setNotifications(prev => prev.map(n => ({...n, isRead: true}))),
    removeNotification: (id) => setNotifications(prev => prev.filter(n => n.id !== id)),
    clearAllNotifications: () => setNotifications([]),
    logout: () => {
        localStorage.removeItem('sx_v6_user');
        setIsLoggedIn(false);
        setUser(null as any);
    },
    isMobile, unreadCount,
    waterPlant: () => {
        setUser(p => {
            const newStreak = p.streak + 1;
            let newCerts = [...p.certificates];
            
            // LOGIC: Check for 5-Day Streak Certificate
            if (newStreak >= 5 && !newCerts.find(c => c.type === 'STREAK_5')) {
                const streakCert: Certificate = {
                    id: `cert-${Date.now()}`,
                    type: 'STREAK_5',
                    code: `SX-S5-${Date.now().toString().slice(-6)}`,
                    issueDate: new Date().toLocaleDateString('vi-VN'),
                    startDate: new Date().toLocaleDateString('vi-VN'),
                    endDate: 'Vĩnh viễn',
                    userName: p.name,
                    userUnit: p.unit
                };
                newCerts.unshift(streakCert);

                // Add Notification
                setNotifications(prevN => [{
                    id: `n-award-${Date.now()}`,
                    type: 'ACHIEVEMENT',
                    title: 'Nhận Huy Hiệu Mới!',
                    content: 'Chúc mừng! Bạn đã đạt chuỗi 5 ngày liên tiếp và nhận huy hiệu Chiến Binh 5 Ngày.',
                    timestamp: Date.now(),
                    isRead: false
                }, ...prevN]);
            }

            return { ...p, streak: newStreak, certificates: newCerts };
        });
        trackDailyTask('WATER'); // TRACK
    },
    issueCertificate,
    sendMessage: (r, c) => {}, getConversation: (p) => undefined, markConversationRead: (c) => {},
    markPostAsSeen, clearSeenPosts,
    updateMinigame
  };

  if (!isLoggedIn) return <AuthFlow onLogin={(u) => { setUser(u); setIsLoggedIn(true); }} />;

  return (
    <AppContext.Provider value={ctx}>
       <div className="min-h-screen bg-[#f8fafc] text-gray-800 antialiased selection:bg-green-100 overflow-x-hidden">
          <DesktopSidebar />
          <HeaderMobile title={activeTab === 'SOCIAL' ? 'Cộng Đồng' : activeTab === 'ADMIN' ? 'Quản Trị' : 'Sống Xanh'} />
          <main className="min-h-screen">
            {activeTab === 'HOME' && <HomeView />}
            {activeTab === 'MAP' && <MapView />}
            {activeTab === 'SOCIAL' && <SocialView />}
            {activeTab === 'MARKET' && <MarketView />}
            {activeTab === 'PROFILE' && <ProfileView />}
            {activeTab === 'ADMIN' && <AdminView />}
          </main>
          <MobileNav />
          {taskPopup && <TaskCompletionModal task={taskPopup} onClose={() => setTaskPopup(null)} />}
       </div>
    </AppContext.Provider>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);
