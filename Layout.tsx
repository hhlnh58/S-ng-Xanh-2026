
import React, { useState } from 'react';
import { useAppContext } from './context';
import { TabType } from './types';
import { formatCurrency } from './utils';
import { NotificationModalMobile } from './components';

export const DesktopSidebar = () => {
  const { activeTab, setActiveTab, user, unreadCount } = useAppContext();
  
  const menu = [
    { id: 'HOME', icon: 'fa-route', label: 'Lộ trình' },
    { id: 'MAP', icon: 'fa-map-location-dot', label: 'Bản đồ số' },
    { id: 'SOCIAL', icon: 'fa-users-rectangle', label: 'Cộng đồng' },
    { id: 'MARKET', icon: 'fa-bag-shopping', label: 'Chợ xanh' },
    { id: 'PROFILE', icon: 'fa-address-card', label: 'Hồ sơ' },
  ];

  // Admin Menu Item
  if (user.role === 'ADMIN') {
      menu.push({ id: 'ADMIN', icon: 'fa-user-shield', label: 'Quản trị' });
  }

  return (
    <aside className="hidden lg:flex flex-col w-72 h-screen fixed left-0 top-0 glass-sidebar z-[60] p-6 border-r border-gray-100 shadow-2xl shadow-gray-200/50">
      <div className="flex items-center gap-4 mb-12 px-2">
        <div className="w-12 h-12 bg-gradient-to-tr from-green-600 to-emerald-400 rounded-[20px] flex items-center justify-center text-white shadow-xl shadow-green-100 shrink-0">
           <i className="fa-solid fa-leaf text-2xl"></i>
        </div>
        <div>
           <h1 className="text-xl font-black tracking-tighter text-gradient leading-none">SỐNG XANH</h1>
           <span className="text-[9px] font-black text-gray-400 uppercase tracking-[0.4em] mt-1 block">HCM ĐOÀN</span>
        </div>
      </div>
      <nav className="flex-1 space-y-3 px-1">
        {menu.map(item => (
           <button
             key={item.id}
             onClick={() => setActiveTab(item.id as TabType)}
             className={`w-full flex items-center gap-5 px-6 py-4 rounded-[24px] font-black text-[11px] uppercase tracking-[0.2em] transition-all duration-300 relative group ${
               activeTab === item.id 
                 ? 'bg-gradient-to-br from-green-500 to-green-600 text-white shadow-lg shadow-green-200 translate-x-2' 
                 : 'text-gray-400 hover:bg-white hover:text-green-600 hover:translate-x-1'
             }`}
           >
             <i className={`fa-solid ${item.icon} text-lg w-5 text-center`}></i>
             <span className="whitespace-nowrap overflow-visible">{item.label}</span>
             {activeTab === item.id && (
               <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-white rounded-full ml-2 animate-enter"></div>
             )}
             {item.id === 'SOCIAL' && unreadCount > 0 && (
               <span className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 bg-red-500 rounded-full border border-white text-white text-[8px] flex items-center justify-center animate-pulse">{unreadCount}</span>
             )}
           </button>
        ))}
      </nav>
      <div className="mt-auto px-1">
        <div 
          onClick={() => setActiveTab('PROFILE')} 
          className={`group flex items-center gap-4 p-4 rounded-[32px] cursor-pointer transition-all duration-500 hover:scale-[1.02] active:scale-95 ${
            activeTab === 'PROFILE' 
              ? 'bg-white shadow-xl shadow-gray-200/50 border border-green-50' 
              : 'hover:bg-white hover:shadow-lg'
          }`}
        >
          <div className="relative shrink-0">
            <img 
              src={user.avatar} 
              className="w-12 h-12 rounded-[18px] border-2 border-white shadow-md group-hover:rotate-6 transition-transform" 
            />
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white flex items-center justify-center text-white text-[7px]">
               <i className="fa-solid fa-check"></i>
            </div>
          </div>
          <div className="flex-1 min-w-0 pr-1">
            <p className="font-black text-gray-800 text-[12px] uppercase tracking-tight leading-none mb-1.5 truncate">
              {user.name.split(' ').pop()}
            </p>
            <div className="flex items-center gap-2">
               <span className="text-green-600 font-black text-[10px]">{formatCurrency(user.points)} <span className="text-[8px] opacity-60">GP</span></span>
               <span className="text-[8px] font-bold text-gray-300 uppercase tracking-widest leading-none">• Lv.{user.level}</span>
            </div>
          </div>
          <div className="w-6 h-6 rounded-full bg-gray-50 flex items-center justify-center text-gray-300 group-hover:bg-green-500 group-hover:text-white transition-all shrink-0">
             <i className="fa-solid fa-chevron-right text-[8px]"></i>
          </div>
        </div>
      </div>
    </aside>
  );
};

export const HeaderMobile = ({ title }: { title: string }) => {
  const { unreadCount } = useAppContext();
  const [showNotif, setShowNotif] = useState(false);

  return (
    <>
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-3xl z-[50] flex items-center justify-between px-6 shadow-sm border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-500 rounded-[14px] flex items-center justify-center text-white text-lg shadow-lg shadow-green-100">
              <i className="fa-solid fa-leaf"></i>
          </div>
          <h1 className="text-lg font-black tracking-tighter text-gray-800 uppercase leading-none">{title}</h1>
        </div>
        <div className="flex gap-4 relative">
          <button 
            onClick={() => setShowNotif(true)}
            className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 shadow-sm relative hover:bg-gray-100"
          >
            <i className="fa-solid fa-bell text-base"></i>
            {unreadCount > 0 && <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>}
          </button>
        </div>
      </header>
      {showNotif && <NotificationModalMobile onClose={() => setShowNotif(false)} />}
    </>
  );
};

export const MobileNav = () => {
  const { activeTab, setActiveTab, user, unreadCount } = useAppContext();
  
  const menu = [
    { id: 'HOME', icon: 'fa-house' },
    { id: 'MAP', icon: 'fa-earth-asia' },
    { id: 'SOCIAL', icon: 'fa-users' },
    { id: 'MARKET', icon: 'fa-shopping-bag' },
    { id: 'PROFILE', icon: 'fa-fingerprint' },
  ];

  if (user.role === 'ADMIN') {
      menu.push({ id: 'ADMIN', icon: 'fa-user-shield' });
  }

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-20 bg-white/98 backdrop-blur-3xl z-[60] flex justify-around items-center safe-area-bottom px-4 shadow-[0_-10px_40px_rgba(0,0,0,0.08)] border-t border-gray-50">
       {menu.map(item => (
         <button 
           key={item.id}
           onClick={() => setActiveTab(item.id as TabType)}
           className={`relative p-4 rounded-[20px] transition-all duration-500 flex flex-col items-center justify-center gap-1 ${activeTab === item.id ? 'text-green-600 -translate-y-4 scale-110' : 'text-gray-300 hover:text-gray-400'}`}
         >
           <div className={`w-12 h-12 flex items-center justify-center rounded-[20px] transition-all ${activeTab === item.id ? 'bg-green-600 text-white shadow-xl shadow-green-200' : 'bg-transparent'}`}>
              <i className={`fa-solid ${item.icon} text-xl`}></i>
           </div>
           {item.id === 'SOCIAL' && unreadCount > 0 && <span className="absolute top-4 right-4 w-3 h-3 bg-red-500 rounded-full border-[3px] border-white animate-pulse"></span>}
         </button>
       ))}
    </nav>
  );
};
