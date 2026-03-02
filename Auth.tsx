
import React, { useState, useEffect } from 'react';
import { User } from './types';

export const AuthFlow = ({ onLogin }: { onLogin: (userData: User) => void }) => {
  const [step, setStep] = useState<'SPLASH' | 'AUTH'>('SPLASH');
  const [authMode, setAuthMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [loading, setLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    unit: ''
  });

  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  });

  useEffect(() => {
    const timer = setTimeout(() => setStep('AUTH'), 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleAdminLogin = () => {
    setLoading(true);
    setTimeout(() => {
        const adminUser: User = {
        id: 'admin',
        name: 'Ban Quản Trị',
        email: 'admin@doan.vn',
        phone: '0909000000',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=AdminBoss',
        unit: 'Thành Đoàn TP.HCM',
        points: 999999,
        escrowPoints: 0,
        level: 10,
        role: 'ADMIN',
        streak: 999,
        streakShields: 99,
        lastLoginDate: new Date().toLocaleDateString('en-CA'),
        completedDailyTasks: [],
        dailyTaskProgress: {},
        dailyEcoSubmissions: { date: new Date().toLocaleDateString('en-CA'), count: 0 },
        certificates: [],
        badges: ['Quản Trị Viên', 'Kiểm Duyệt', 'Huyền Thoại'],
        joinedAt: new Date().toISOString(),
        history: [],
        tickets: [],
        friends: [],
        friendRequests: [],
        sentRequests: [],
        privacy: { profile: 'PUBLIC', posts: 'PUBLIC', allowSearch: true },
        hiddenPostIds: [],
        seenPostIds: [],
        rating: 5.0,
        reviewCount: 999
        };
        onLogin(adminUser);
    }, 1000);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password || !formData.unit) {
        alert("Vui lòng điền đầy đủ thông tin!");
        return;
    }
    if (formData.password !== formData.confirmPassword) {
        alert("Mật khẩu xác nhận không khớp!");
        return;
    }

    setLoading(true);

    // Simulate API Call
    setTimeout(() => {
        const newUser: User = {
            id: `u-${Date.now()}`,
            name: formData.name,
            email: formData.email,
            phone: '09' + Math.floor(Math.random() * 100000000), // Sim phone
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(formData.name)}`, // Auto generate avatar
            unit: formData.unit,
            points: 100, // Welcome gift
            escrowPoints: 0,
            level: 1,
            role: 'USER',
            streak: 1,
            streakShields: 0,
            lastLoginDate: new Date().toLocaleDateString('en-CA'),
            completedDailyTasks: [],
            dailyTaskProgress: {},
            dailyEcoSubmissions: { date: new Date().toLocaleDateString('en-CA'), count: 0 },
            certificates: [],
            badges: ['Thành viên mới'],
            joinedAt: new Date().toISOString(),
            history: [{
                id: `tx-welcome-${Date.now()}`,
                amount: 100,
                reason: 'Quà tặng thành viên mới',
                timestamp: Date.now(),
                type: 'EARN',
                balanceAfter: 100
            }],
            tickets: [],
            friends: [],
            friendRequests: [],
            sentRequests: [],
            privacy: { profile: 'PUBLIC', posts: 'PUBLIC', allowSearch: true },
            hiddenPostIds: [],
            seenPostIds: [],
            rating: 0,
            reviewCount: 0
        };
        onLogin(newUser);
    }, 1500);
  };

  const handleLogin = (e: React.FormEvent) => {
      e.preventDefault();
      // Since we don't have a real DB, we just simulate login success for any input currently
      // In a real app, verify credentials here.
      if (!loginData.email || !loginData.password) {
          alert("Vui lòng nhập Email và Mật khẩu");
          return;
      }
      setLoading(true);
      setTimeout(() => {
          // Check if there is a saved user in localstorage to match? 
          // For this demo, we will check if it matches the 'saved' user or create a session.
          // Since we can't retrieve password from LS securely in this mock, we will mock success 
          // if the email matches the cached user, OR just alert user to register if not found.
          
          const s = localStorage.getItem('sx_v6_user');
          const savedUser = s ? JSON.parse(s) : null;

          if (savedUser && savedUser.email === loginData.email) {
               onLogin(savedUser);
          } else {
               // Fallback: If no user found, tell them to register (Simulating DB check)
               // OR for demo convenience: If email is 'admin@doan.vn'
               if(loginData.email === 'admin@doan.vn') {
                   handleAdminLogin();
               } else {
                   alert("Không tìm thấy tài khoản. Vui lòng đăng ký mới!");
                   setLoading(false);
               }
          }
      }, 1500);
  }

  if (step === 'SPLASH') {
    return (
      <div className="h-screen w-full bg-gradient-to-br from-green-500 to-emerald-700 flex flex-col items-center justify-center text-white overflow-hidden relative">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="w-24 h-24 bg-white/20 backdrop-blur-3xl rounded-[40px] flex items-center justify-center text-white text-5xl mb-8 border border-white/30 shadow-2xl animate-bounce">
          <i className="fa-solid fa-leaf"></i>
        </div>
        <h1 className="text-4xl font-black tracking-tighter mb-2 drop-shadow-lg">SỐNG XANH</h1>
        <p className="text-sm font-bold opacity-80 uppercase tracking-[0.3em]">Thành Đoàn TP.HCM</p>
        <div className="absolute bottom-10">
            <i className="fa-solid fa-circle-notch fa-spin text-white/50 text-2xl"></i>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#f8fafc] flex items-center justify-center p-4 lg:p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-1/2 bg-green-600 rounded-b-[50px] lg:rounded-b-[100px] z-0"></div>
      <div className="absolute top-20 left-10 w-32 h-32 bg-white/10 rounded-full blur-3xl"></div>
      <div className="absolute top-40 right-10 w-40 h-40 bg-yellow-400/20 rounded-full blur-3xl"></div>

      <div className="w-full max-w-md glass-card bg-white/95 backdrop-blur-xl p-8 lg:p-10 border border-white/50 shadow-2xl animate-enter z-10 relative">
        
        <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-tr from-green-600 to-emerald-400 rounded-2xl mx-auto flex items-center justify-center text-white text-3xl mb-4 shadow-lg shadow-green-200">
                <i className="fa-solid fa-leaf"></i>
            </div>
            <h2 className="text-3xl font-black text-gray-800 tracking-tighter mb-1">
                {authMode === 'LOGIN' ? 'Chào mừng trở lại!' : 'Tạo tài khoản mới'}
            </h2>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">
                {authMode === 'LOGIN' ? 'Tiếp tục hành trình xanh của bạn' : 'Tham gia cộng đồng Sống Xanh'}
            </p>
        </div>

        {authMode === 'LOGIN' ? (
            <form onSubmit={handleLogin} className="space-y-4">
                <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-3 mb-1 block">Email</label>
                    <input 
                        type="email" 
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-[20px] outline-none focus:ring-2 ring-green-500/20 font-bold text-gray-700 transition-all"
                        placeholder="nhap@email.com"
                        value={loginData.email}
                        onChange={e => setLoginData({...loginData, email: e.target.value})}
                    />
                </div>
                <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-3 mb-1 block">Mật khẩu</label>
                    <input 
                        type="password" 
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-[20px] outline-none focus:ring-2 ring-green-500/20 font-bold text-gray-700 transition-all"
                        placeholder="••••••••"
                        value={loginData.password}
                        onChange={e => setLoginData({...loginData, password: e.target.value})}
                    />
                </div>
                
                <button 
                    disabled={loading}
                    className="w-full py-4 bg-gray-900 text-white rounded-[20px] font-black text-xs uppercase tracking-[0.2em] shadow-xl hover:bg-green-600 hover:shadow-green-200 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 mt-4"
                >
                    {loading ? <i className="fa-solid fa-circle-notch fa-spin"></i> : 'ĐĂNG NHẬP'}
                </button>
                
                <div className="flex items-center gap-2 my-4">
                    <div className="h-[1px] bg-gray-100 flex-1"></div>
                    <span className="text-[10px] text-gray-400 font-bold uppercase">Hoặc</span>
                    <div className="h-[1px] bg-gray-100 flex-1"></div>
                </div>

                <button 
                    type="button"
                    onClick={handleAdminLogin}
                    disabled={loading}
                    className="w-full py-3 bg-white border border-gray-200 text-gray-500 rounded-[20px] font-black text-[10px] uppercase tracking-widest hover:bg-gray-50 transition-all"
                >
                    <i className="fa-solid fa-user-shield mr-2"></i> Admin Demo
                </button>

                <p className="text-center text-xs font-bold text-gray-400 mt-6">
                    Chưa có tài khoản? <button type="button" onClick={() => setAuthMode('REGISTER')} className="text-green-600 hover:underline">Đăng ký ngay</button>
                </p>
            </form>
        ) : (
            <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-3 mb-1 block">Họ và tên</label>
                        <input 
                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-[20px] outline-none focus:ring-2 ring-green-500/20 font-bold text-gray-700 text-sm"
                            placeholder="Nguyễn Văn A"
                            value={formData.name}
                            onChange={e => setFormData({...formData, name: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-3 mb-1 block">Đơn vị</label>
                        <select 
                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-[20px] outline-none focus:ring-2 ring-green-500/20 font-bold text-gray-700 text-sm appearance-none"
                            value={formData.unit}
                            onChange={e => setFormData({...formData, unit: e.target.value})}
                        >
                            <option value="">Chọn...</option>
                            <option value="Quận Đoàn 1">Quận Đoàn 1</option>
                            <option value="Quận Đoàn 3">Quận Đoàn 3</option>
                            <option value="Thành Đoàn Thủ Đức">Thành Đoàn Thủ Đức</option>
                            <option value="ĐH Bách Khoa">ĐH Bách Khoa</option>
                            <option value="ĐH Kinh Tế">ĐH Kinh Tế</option>
                            <option value="Khác">Khác</option>
                        </select>
                    </div>
                </div>
                
                <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-3 mb-1 block">Email</label>
                    <input 
                        type="email" 
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-[20px] outline-none focus:ring-2 ring-green-500/20 font-bold text-gray-700 text-sm"
                        placeholder="email@vidu.com"
                        value={formData.email}
                        onChange={e => setFormData({...formData, email: e.target.value})}
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-3 mb-1 block">Mật khẩu</label>
                        <input 
                            type="password" 
                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-[20px] outline-none focus:ring-2 ring-green-500/20 font-bold text-gray-700 text-sm"
                            placeholder="••••••"
                            value={formData.password}
                            onChange={e => setFormData({...formData, password: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-3 mb-1 block">Nhập lại</label>
                        <input 
                            type="password" 
                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-[20px] outline-none focus:ring-2 ring-green-500/20 font-bold text-gray-700 text-sm"
                            placeholder="••••••"
                            value={formData.confirmPassword}
                            onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
                        />
                    </div>
                </div>

                <button 
                    disabled={loading}
                    className="w-full py-4 bg-green-600 text-white rounded-[20px] font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-green-200 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 mt-6"
                >
                    {loading ? <i className="fa-solid fa-circle-notch fa-spin"></i> : 'TẠO TÀI KHOẢN'}
                </button>

                <p className="text-center text-xs font-bold text-gray-400 mt-6">
                    Đã có tài khoản? <button type="button" onClick={() => setAuthMode('LOGIN')} className="text-green-600 hover:underline">Đăng nhập</button>
                </p>
            </form>
        )}
      </div>
    </div>
  );
};
