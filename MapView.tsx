
import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from './context';
import { Post, PostType, EcoLocationType, EcoLocation, User } from './types';
import { timeSince } from './utils';
import { MOCK_LOCATIONS } from './data';
import { GlassCard, Badge } from './components';

const MapView = () => {
  const { posts, addPost, user, ecoLocations, addEcoLocation, verifyEcoLocation, addEcoLocationReview, allUsers } = useAppContext();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null); // LayerGroup to manage markers

  const [reportMode, setReportMode] = useState(false);
  const [pickingLocation, setPickingLocation] = useState(false);
  const [pickedCoords, setPickedCoords] = useState<[number, number] | null>(null);
  const [reportType, setReportType] = useState<PostType | 'ECO_LOCATION'>('ACTION');
  const [ecoType, setEcoType] = useState<EcoLocationType>('REFILL'); // Default eco type
  const [reportText, setReportText] = useState('');
  
  // Selection State (Store ID to ensure reactivity)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [selectedEcoId, setSelectedEcoId] = useState<string | null>(null);

  // Derived State: Always get the latest data from the list
  const selectedEcoLoc = ecoLocations.find(e => e.id === selectedEcoId) || null;

  // Filter State
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'ACTION' | 'EVENT' | 'POLLUTION_REPORT' | 'ECO'>('ALL');

  const [locationSearch, setLocationSearch] = useState('');
  const [locationAddress, setLocationAddress] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  
  // Review State
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [activeEcoTab, setActiveEcoTab] = useState<'INFO' | 'REVIEWS'>('INFO');

  // --- NEW: GLOBAL MAP SEARCH STATE ---
  const [globalSearch, setGlobalSearch] = useState('');
  const [globalResults, setGlobalResults] = useState<any[]>([]);
  const [showGlobalResults, setShowGlobalResults] = useState(false);
  const [searchUserPopup, setSearchUserPopup] = useState<{user: Partial<User>, items: (Post | EcoLocation)[]} | null>(null);

  // Daily Limit Calculation
  const maxEcoSlots = user.level >= 9 ? 5 : user.level >= 6 ? 3 : user.level >= 3 ? 2 : 1;
  const ecoUsedSlots = user.dailyEcoSubmissions.date === new Date().toLocaleDateString('en-CA') ? user.dailyEcoSubmissions.count : 0;
  const ecoSlotsLeft = Math.max(0, maxEcoSlots - ecoUsedSlots);

  // Helper to isolate events from map
  const stopProp = (e: React.SyntheticEvent) => e.stopPropagation();

  // 1. Initialize Map (Run once)
  useEffect(() => {
    const L = (window as any).L;
    if (!L || !mapRef.current) return;

    if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
    }

    const map = L.map(mapRef.current, { zoomControl: false }).setView([10.7769, 106.7009], 14);
    mapInstanceRef.current = map;

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Create a LayerGroup to hold markers
    markersLayerRef.current = L.layerGroup().addTo(map);

    map.on('click', (e: any) => window.dispatchEvent(new CustomEvent('map-point-pick', { detail: [e.latlng.lat, e.latlng.lng] })));

    // Cleanup
    return () => {
        if (mapInstanceRef.current) {
            mapInstanceRef.current.remove();
            mapInstanceRef.current = null;
        }
    };
  }, []);

  // 2. Render Markers (Run whenever posts, ecoLocations or filter changes)
  useEffect(() => {
      const L = (window as any).L;
      if (!L || !markersLayerRef.current || !mapInstanceRef.current) return;

      // Clear existing layers
      markersLayerRef.current.clearLayers();

      // --- RENDER POSTS ---
      if (activeFilter !== 'ECO') {
          posts.forEach((p: Post) => {
            if (!p.coordinates) return;

            // Apply Filter
            if (activeFilter !== 'ALL' && p.type !== activeFilter) return;

            // Custom Icon Logic
            let iconHtml = '';
            let colorClass = '';
            
            if (p.type === 'POLLUTION_REPORT') {
                colorClass = 'bg-red-500 shadow-red-200';
                iconHtml = '<i class="fa-solid fa-biohazard text-white text-[10px]"></i>';
            } else if (p.type === 'EVENT') {
                colorClass = 'bg-blue-500 shadow-blue-200';
                iconHtml = '<i class="fa-solid fa-calendar-day text-white text-[10px]"></i>';
            } else {
                colorClass = 'bg-green-500 shadow-green-200';
                iconHtml = '<i class="fa-solid fa-leaf text-white text-[10px]"></i>';
            }

            const customIcon = L.divIcon({
                html: `
                    <div class="relative w-8 h-8 flex items-center justify-center">
                        <div class="absolute inset-0 rounded-full ${colorClass} opacity-40 animate-ping"></div>
                        <div class="relative w-8 h-8 rounded-full ${colorClass} border-2 border-white shadow-lg flex items-center justify-center transform hover:scale-125 transition-transform duration-300">
                            ${iconHtml}
                        </div>
                    </div>
                `,
                className: 'custom-marker-icon', // Use a custom class to remove default Leaflet box styles in CSS
                iconSize: [32, 32],
                iconAnchor: [16, 32]
            });

            const marker = L.marker(p.coordinates, { icon: customIcon });
            
            marker.on('click', (e: any) => {
                L.DomEvent.stopPropagation(e); // Stop leaflet event
                setSelectedPost(p);
                setSelectedEcoId(null);
                // Center map on click slightly shifted
                mapInstanceRef.current.flyTo(p.coordinates, 16, { duration: 1.5 });
            });
            
            marker.addTo(markersLayerRef.current);
          });
      }

      // --- RENDER ECO LOCATIONS ---
      if (activeFilter === 'ALL' || activeFilter === 'ECO') {
         ecoLocations.forEach((loc: EcoLocation) => {
             // For admins, show everything. For users, show verified OR their own reports.
             if (user.role !== 'ADMIN' && loc.status === 'USER_REPORTED' && loc.reporterId !== user.id && activeFilter !== 'ECO') return; 

             let iconClass = '';
             let iconSymbol = '';
             let colorHex = '';

             switch(loc.type) {
                 case 'BATTERY': iconSymbol = 'fa-battery-full'; colorHex = '#F59E0B'; break; // Amber
                 case 'CLOTHES': iconSymbol = 'fa-shirt'; colorHex = '#EC4899'; break; // Pink
                 case 'REFILL': iconSymbol = 'fa-faucet-drip'; colorHex = '#0EA5E9'; break; // Sky Blue
                 case 'SCRAP': iconSymbol = 'fa-recycle'; colorHex = '#10B981'; break; // Emerald
                 case 'TOILET': iconSymbol = 'fa-restroom'; colorHex = '#6366F1'; break; // Indigo
                 case 'TRASH_BIN': iconSymbol = 'fa-trash-can'; colorHex = '#64748B'; break; // Slate
             }

             // Visual distinction for pending items
             const isPending = loc.status === 'USER_REPORTED';

             const customEcoIcon = L.divIcon({
                 html: `
                    <div class="relative w-10 h-10 flex items-center justify-center group ${isPending ? 'opacity-90' : ''}">
                        <div class="absolute inset-0 bg-white rounded-lg rotate-45 border-2 ${isPending ? 'border-dashed border-orange-400' : `border-[${colorHex}]`} shadow-md transition-transform group-hover:rotate-90"></div>
                        <div class="relative z-10 text-[${colorHex}] text-lg">
                           <i class="fa-solid ${iconSymbol}" style="color: ${isPending ? '#F97316' : colorHex}"></i>
                        </div>
                        ${!isPending ? '<div class="absolute -bottom-1 -right-1 w-4 h-4 bg-blue-500 rounded-full border border-white flex items-center justify-center text-[8px] text-white z-20"><i class="fa-solid fa-check"></i></div>' : ''}
                        ${isPending ? '<div class="absolute -bottom-1 -right-1 w-4 h-4 bg-orange-500 rounded-full border border-white flex items-center justify-center text-[8px] text-white z-20"><i class="fa-solid fa-clock"></i></div>' : ''}
                    </div>
                 `,
                 className: 'custom-eco-marker',
                 iconSize: [40, 40],
                 iconAnchor: [20, 20]
             });

             const marker = L.marker(loc.coordinates, { icon: customEcoIcon });
             marker.on('click', (e: any) => {
                 L.DomEvent.stopPropagation(e); // Stop leaflet event
                 setSelectedEcoId(loc.id);
                 setSelectedPost(null);
                 setActiveEcoTab('INFO'); // Reset tab
                 mapInstanceRef.current.flyTo(loc.coordinates, 16.5, { duration: 1 });
             });
             marker.addTo(markersLayerRef.current);
         });
      }

  }, [posts, activeFilter, ecoLocations]);

  // --- GLOBAL SEARCH LOGIC ---
  useEffect(() => {
    if (!globalSearch.trim()) {
        setGlobalResults([]);
        return;
    }
    const query = globalSearch.toLowerCase();
    
    // 1. Search Users
    const matchedUsers = allUsers.filter(u => u.name?.toLowerCase().includes(query)).map(u => ({ type: 'USER', data: u }));
    
    // 2. Search Posts (Actions/Pollution) that have coordinates
    const matchedPosts = posts
        .filter(p => p.coordinates && (p.content.toLowerCase().includes(query) || p.locationName?.toLowerCase().includes(query)))
        .map(p => ({ type: 'POST', data: p }));
        
    // 3. Search Eco Locations
    const matchedEco = ecoLocations
        .filter(e => e.name.toLowerCase().includes(query) || e.address.toLowerCase().includes(query))
        .map(e => ({ type: 'ECO', data: e }));

    setGlobalResults([...matchedUsers, ...matchedPosts, ...matchedEco]);
  }, [globalSearch]);

  const handleGlobalResultClick = (res: any) => {
      setShowGlobalResults(false);
      setGlobalSearch('');

      if (res.type === 'USER') {
          // Aggregate User Contributions
          const userPosts = posts.filter(p => p.userId === res.data.id && p.coordinates);
          const userEcos = ecoLocations.filter(e => e.reporterId === res.data.id); // Assuming reporterId exists
          setSearchUserPopup({
              user: res.data,
              items: [...userPosts, ...userEcos]
          });
      } else if (res.type === 'POST') {
          if (mapInstanceRef.current) mapInstanceRef.current.flyTo(res.data.coordinates, 16);
          setSelectedPost(res.data);
          setSelectedEcoId(null);
      } else if (res.type === 'ECO') {
          if (mapInstanceRef.current) mapInstanceRef.current.flyTo(res.data.coordinates, 16);
          setSelectedEcoId(res.data.id);
          setSelectedPost(null);
      }
  };

  const handleUserItemClick = (item: any) => {
      if (item.coordinates && mapInstanceRef.current) {
          mapInstanceRef.current.flyTo(item.coordinates, 16.5);
          if (item.type && (item.type === 'ACTION' || item.type === 'POLLUTION_REPORT')) {
              setSelectedPost(item);
              setSelectedEcoId(null);
          } else {
              setSelectedEcoId(item.id);
              setSelectedPost(null);
          }
          // Optional: Close popup or keep it open? Let's keep it open for navigation, maybe minimize it
      }
  };


  // Search Suggestion Logic for "New Report"
  useEffect(() => {
     let active = true;
     if (!locationSearch.trim()) {
        setSuggestions(MOCK_LOCATIONS.slice(0, 5));
        return;
     }
     const timer = setTimeout(async () => {
        setIsSearching(true);
        try {
           const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(locationSearch)}&format=json&addressdetails=1&limit=5&countrycodes=vn&viewbox=106.3,11.2,107.1,10.3&bounded=0&accept-language=vi,en`);
           const data = await response.json();
           if (active) {
               const apiResults = data.map((item: any) => ({
                  name: item.name || (item.address && (item.address.amenity || item.address.building || item.address.shop)) || item.display_name.split(',')[0],
                  address: item.display_name,
                  coords: [parseFloat(item.lat), parseFloat(item.lon)]
               }));
               setSuggestions(apiResults.length > 0 ? apiResults : MOCK_LOCATIONS.filter(l => l.name.toLowerCase().includes(locationSearch.toLowerCase())).slice(0, 5));
           }
        } catch (err) {
           if(active) setSuggestions(MOCK_LOCATIONS.filter(l => l.name.toLowerCase().includes(locationSearch.toLowerCase())).slice(0, 5));
        } finally {
           if (active) setIsSearching(false);
        }
     }, 800);
     return () => {
         active = false;
         clearTimeout(timer);
     };
  }, [locationSearch]);

  useEffect(() => {
    const handlePick = (e: any) => {
      if (pickingLocation) {
        setPickedCoords(e.detail);
        setLocationSearch(`Ghim trên bản đồ (${e.detail[0].toFixed(4)}, ${e.detail[1].toFixed(4)})`);
        setLocationAddress(`Tọa độ GPS: ${e.detail[0].toFixed(5)}, ${e.detail[1].toFixed(5)}`);
        setPickingLocation(false);
        setReportMode(true);
      }
    };
    window.addEventListener('map-point-pick', handlePick);
    return () => window.removeEventListener('map-point-pick', handlePick);
  }, [pickingLocation]);

  const handleSubmit = () => {
    if (!reportText.trim() || !pickedCoords) return;

    if (reportType === 'ECO_LOCATION') {
        const success = addEcoLocation({
            id: `el-${Date.now()}`,
            name: locationSearch.includes('Ghim') ? `Trạm xanh mới` : locationSearch.split(',')[0],
            type: ecoType,
            address: locationAddress,
            coordinates: pickedCoords,
            status: 'USER_REPORTED', // Always start as reported
            reporterId: user.id,
            description: reportText,
            verifiedBy: [],
            reviews: [],
            averageRating: 0
        });

        if (success) {
            alert("Đã gửi đề xuất điểm xanh! Admin sẽ duyệt sớm.");
        } else {
            alert("Bạn đã hết lượt đề xuất hôm nay. Hãy quay lại vào ngày mai!");
            return;
        }

    } else {
        addPost({
            id: `m-${Date.now()}`,
            userId: user.id,
            userName: user.name,
            userAvatar: user.avatar,
            content: reportText,
            type: reportType as PostType,
            likes: 0,
            comments: 0,
            timestamp: Date.now(),
            status: 'APPROVED',
            coordinates: pickedCoords,
            locationName: locationSearch || "Vị trí đã ghim",
            address: locationAddress,
            image: 'https://images.unsplash.com/photo-1611273426761-53c8577a3c9f?w=600',
            pollutionStatus: reportType === 'POLLUTION_REPORT' ? 'NEW' : undefined
        });
    }
    
    setReportMode(false);
    resetForm();
    
    // Fly to new location
    if (mapInstanceRef.current) {
        mapInstanceRef.current.flyTo(pickedCoords, 16);
    }
  };

  const resetForm = () => {
    setPickedCoords(null);
    setLocationSearch('');
    setLocationAddress('');
    setReportText('');
    setShowSuggestions(false);
  };

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
       navigator.geolocation.getCurrentPosition((pos) => {
          const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
          setPickedCoords(coords);
          setLocationSearch("Vị trí hiện tại của tôi");
          setLocationAddress(`${coords[0].toFixed(5)}, ${coords[1].toFixed(5)}`);
          if (mapInstanceRef.current) mapInstanceRef.current.setView(coords, 17);
       }, () => alert("Lỗi: Không thể truy cập GPS. Vui lòng bật định vị."));
    }
  };

  const handleSubmitReview = () => {
      if(!selectedEcoLoc || !reviewText.trim()) return;
      addEcoLocationReview(selectedEcoLoc.id, reviewRating, reviewText);
      setReviewText('');
      setReviewRating(5);
  };

  return (
    <div className="h-screen w-full relative lg:pl-72 overflow-hidden bg-white">
      <div ref={mapRef} className="w-full h-full z-0"></div>

      {/* 2. GLOBAL SEARCH BAR (Moved Up for Mobile) */}
      <div className="absolute top-20 lg:top-24 left-0 right-0 z-[600] px-4 flex justify-center pointer-events-none">
          <div className="w-full max-w-md pointer-events-auto relative" onMouseDown={stopProp}>
              <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <i className="fa-solid fa-magnifying-glass text-gray-400 group-focus-within:text-green-500 transition-colors"></i>
                  </div>
                  <input 
                      type="text"
                      className="w-full bg-white/90 backdrop-blur-xl border border-white/50 shadow-xl rounded-[24px] py-3 pl-10 pr-4 outline-none text-xs font-bold text-gray-700 placeholder-gray-400 focus:ring-2 ring-green-500/20 transition-all"
                      placeholder="Tìm người dùng, trạm xanh, địa điểm..."
                      value={globalSearch}
                      onChange={(e) => { setGlobalSearch(e.target.value); setShowGlobalResults(true); }}
                      onFocus={() => setShowGlobalResults(true)}
                  />
                  {globalSearch && (
                      <button 
                        onClick={() => setGlobalSearch('')}
                        className="absolute inset-y-0 right-3 flex items-center text-gray-300 hover:text-gray-500"
                      >
                          <i className="fa-solid fa-circle-xmark"></i>
                      </button>
                  )}
              </div>

              {/* Search Results Dropdown */}
              {showGlobalResults && globalResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-xl rounded-[24px] shadow-2xl border border-gray-100 max-h-80 overflow-y-auto custom-scrollbar animate-enter p-2">
                      {globalResults.map((res, idx) => (
                          <button 
                             key={idx}
                             onClick={() => handleGlobalResultClick(res)}
                             className="w-full text-left p-3 hover:bg-green-50 rounded-[16px] flex items-center gap-3 transition-colors group"
                          >
                              {/* Icon based on Type */}
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs shadow-sm shrink-0 ${
                                  res.type === 'USER' ? 'bg-blue-100 text-blue-600' :
                                  res.type === 'ECO' ? 'bg-indigo-100 text-indigo-600' :
                                  res.data.type === 'POLLUTION_REPORT' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                              }`}>
                                  {res.type === 'USER' && <img src={res.data.avatar} className="w-full h-full rounded-full object-cover" />}
                                  {res.type === 'ECO' && <i className="fa-solid fa-charging-station"></i>}
                                  {res.type === 'POST' && <i className={`fa-solid ${res.data.type === 'POLLUTION_REPORT' ? 'fa-biohazard' : 'fa-leaf'}`}></i>}
                              </div>
                              
                              <div className="flex-1 min-w-0">
                                  <p className="text-xs font-black text-gray-800 truncate group-hover:text-green-700">
                                      {res.type === 'USER' ? res.data.name : res.data.name || res.data.locationName || 'Không tên'}
                                  </p>
                                  <p className="text-[9px] font-medium text-gray-400 truncate">
                                      {res.type === 'USER' ? `Thành viên • ${res.data.unit}` : res.data.address || 'Địa điểm trên bản đồ'}
                                  </p>
                              </div>

                              {res.type === 'USER' && <i className="fa-solid fa-chevron-right text-[10px] text-gray-300"></i>}
                          </button>
                      ))}
                  </div>
              )}
          </div>
      </div>

      {/* 1. Map Filter Bar (Updated for Scrolling) */}
      <div 
        className="absolute top-36 lg:top-8 left-0 right-0 z-[500] px-2 flex justify-center pointer-events-none"
      >
         <div 
            className="bg-white/90 backdrop-blur-md p-1.5 rounded-[24px] shadow-lg border border-white/50 pointer-events-auto flex items-center gap-1 overflow-x-auto hide-scrollbar max-w-full touch-pan-x overscroll-x-contain snap-x"
            onMouseDown={stopProp} onTouchStart={stopProp} onClick={stopProp}
         >
            {[
                { id: 'ALL', label: 'Tất cả', icon: 'fa-layer-group', color: 'gray' },
                { id: 'ACTION', label: 'Việc xanh', icon: 'fa-leaf', color: 'green' },
                { id: 'POLLUTION_REPORT', label: 'Báo ô nhiễm', icon: 'fa-biohazard', color: 'red' },
                { id: 'ECO', label: 'Trạm Xanh', icon: 'fa-charging-station', color: 'indigo' }, 
                { id: 'EVENT', label: 'Sự kiện', icon: 'fa-calendar', color: 'blue' },
            ].map((f) => (
                <button
                    key={f.id}
                    onClick={() => setActiveFilter(f.id as any)}
                    className={`px-4 py-2 rounded-[18px] text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 whitespace-nowrap shrink-0 snap-center ${
                        activeFilter === f.id 
                        ? `bg-${f.color === 'gray' ? 'gray-800' : f.color + '-500'} text-white shadow-md`
                        : 'bg-transparent text-gray-500 hover:bg-white'
                    }`}
                >
                    <i className={`fa-solid ${f.icon}`}></i> {f.label}
                </button>
            ))}
         </div>
      </div>
      
      {/* 3. User Contribution Popup (Modal) */}
      {searchUserPopup && (
         <div 
             className="fixed inset-0 z-[1100] bg-black/40 backdrop-blur-sm flex items-center justify-center p-6 animate-enter"
             onClick={() => setSearchUserPopup(null)}
         >
             <div 
                 className="bg-white/95 w-full max-w-sm rounded-[32px] p-0 shadow-2xl relative overflow-hidden flex flex-col max-h-[70vh]"
                 onClick={(e) => e.stopPropagation()}
             >
                 {/* Header */}
                 <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-6 text-white relative shrink-0">
                     <button onClick={() => setSearchUserPopup(null)} className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 w-8 h-8 rounded-full flex items-center justify-center transition-colors">
                         <i className="fa-solid fa-xmark"></i>
                     </button>
                     <div className="flex items-center gap-4">
                         <img src={searchUserPopup.user.avatar} className="w-16 h-16 rounded-[20px] border-4 border-white/20 bg-white" />
                         <div>
                             <h3 className="text-lg font-black leading-tight">{searchUserPopup.user.name}</h3>
                             <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest">{searchUserPopup.user.unit}</p>
                             <div className="mt-2 inline-flex items-center gap-1 bg-black/20 px-2 py-0.5 rounded-md">
                                 <i className="fa-solid fa-location-dot text-[10px]"></i>
                                 <span className="text-[10px] font-bold">{searchUserPopup.items.length} đóng góp</span>
                             </div>
                         </div>
                     </div>
                 </div>

                 {/* List */}
                 <div className="p-4 overflow-y-auto custom-scrollbar bg-gray-50 flex-1 space-y-2">
                     {searchUserPopup.items.length === 0 ? (
                         <div className="text-center py-10 opacity-50">
                             <i className="fa-solid fa-map-location-dot text-4xl text-gray-300 mb-2"></i>
                             <p className="text-xs font-bold text-gray-400">Chưa có đóng góp nào trên bản đồ.</p>
                         </div>
                     ) : (
                         searchUserPopup.items.map((item: any, idx) => (
                             <button 
                                 key={idx}
                                 onClick={() => handleUserItemClick(item)}
                                 className="w-full bg-white p-3 rounded-[16px] border border-gray-100 shadow-sm hover:shadow-md hover:border-blue-200 transition-all text-left flex gap-3 group"
                             >
                                 <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white shadow-sm ${
                                     item.type === 'POLLUTION_REPORT' ? 'bg-red-500' :
                                     item.type === 'ACTION' ? 'bg-green-500' : 
                                     'bg-indigo-500'
                                 }`}>
                                     <i className={`fa-solid ${
                                         item.type === 'POLLUTION_REPORT' ? 'fa-biohazard' : 
                                         item.type === 'ACTION' ? 'fa-leaf' : 
                                         item.type === 'BATTERY' ? 'fa-battery-full' : 'fa-recycle'
                                     }`}></i>
                                 </div>
                                 <div className="flex-1 min-w-0">
                                     <h4 className="text-xs font-black text-gray-800 truncate group-hover:text-blue-600">
                                         {item.name || item.locationName || 'Hoạt động'}
                                     </h4>
                                     <p className="text-[9px] text-gray-500 truncate">{item.address}</p>
                                     <p className="text-[9px] text-gray-400 mt-1 italic">
                                         "{item.description || item.content}"
                                     </p>
                                 </div>
                                 <div className="flex items-center justify-center w-6 text-gray-300 group-hover:text-blue-500">
                                     <i className="fa-solid fa-location-arrow"></i>
                                 </div>
                             </button>
                         ))
                     )}
                 </div>
             </div>
         </div>
      )}
      
      {/* Picking Location Overlay */}
      {pickingLocation && (
        <div className="absolute inset-0 z-[1000] bg-black/10 pointer-events-none flex flex-col items-center justify-center backdrop-blur-[2px]">
           <div className="glass-panel px-6 py-4 rounded-[32px] text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 shadow-2xl animate-bounce border-blue-200 pointer-events-auto">
              📍 Chạm vào bản đồ để ghim vị trí
           </div>
           <button onClick={() => { setPickingLocation(false); setReportMode(true); }} className="mt-4 px-6 py-2 bg-white rounded-full text-xs font-bold shadow-lg pointer-events-auto text-gray-500 hover:text-red-500">Hủy bỏ</button>
        </div>
      )}

      {/* FAB Add Button */}
      <div 
        className="absolute bottom-28 lg:bottom-10 right-6 z-[500]"
        onMouseDown={stopProp} onTouchStart={stopProp}
      >
        <button 
          onClick={() => {
            if (user.level < 1) return alert("Hệ thống: Bạn cần đạt Lv.1 để bắt đầu.");
            setReportMode(true);
          }}
          className="w-16 h-16 bg-gradient-to-br from-green-600 to-emerald-700 rounded-[24px] shadow-2xl shadow-green-200 flex items-center justify-center text-white text-3xl hover:scale-110 active:scale-95 transition-all group border-4 border-white/20"
        >
          <i className="fa-solid fa-plus group-hover:rotate-90 transition-transform"></i>
        </button>
      </div>

      {/* Report Modal */}
      {reportMode && (
        <div 
            className="fixed inset-0 z-[1200] bg-black/60 backdrop-blur-xl flex items-end lg:items-center justify-center lg:p-10 animate-enter"
            onClick={(e) => e.stopPropagation()}
            onMouseDown={stopProp} onTouchStart={stopProp}
        >
           <div className="bg-white w-full max-w-xl rounded-t-[40px] lg:rounded-[40px] p-6 lg:p-8 shadow-2xl relative max-h-[92vh] overflow-y-auto custom-scrollbar flex flex-col pointer-events-auto">
              {/* Report Modal Content same as before */}
              <div className="flex justify-between items-center mb-6 shrink-0">
                 <h3 className="text-xl font-black tracking-tighter text-gray-800 uppercase">Tạo mới</h3>
                 <button onClick={() => setReportMode(false)} className="text-gray-300 hover:text-gray-800 transition-colors p-2 bg-gray-50 rounded-2xl"><i className="fa-solid fa-xmark text-xl"></i></button>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-6 shrink-0">
                 <button onClick={() => setReportType('ACTION')} className={`p-4 rounded-[24px] border-2 flex flex-col items-center gap-2 transition-all ${reportType === 'ACTION' ? 'border-green-500 bg-green-50 text-green-700 shadow-lg' : 'border-gray-50 bg-gray-50 text-gray-400'}`}>
                    <i className="fa-solid fa-leaf text-xl"></i>
                    <span className="font-black text-[8px] uppercase tracking-widest leading-none text-center">Việc Xanh</span>
                 </button>
                 <button onClick={() => setReportType('ECO_LOCATION')} className={`p-4 rounded-[24px] border-2 flex flex-col items-center gap-2 transition-all ${reportType === 'ECO_LOCATION' ? 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-lg' : 'border-gray-50 bg-gray-50 text-gray-400'}`}>
                    <i className="fa-solid fa-charging-station text-xl"></i>
                    <span className="font-black text-[8px] uppercase tracking-widest leading-none text-center">Đề xuất Trạm</span>
                 </button>
                 <button 
                   onClick={() => {
                     if (user.level < 3) return alert("Cần Level 3 để báo cáo ô nhiễm.");
                     setReportType('POLLUTION_REPORT');
                   }} 
                   className={`p-4 rounded-[24px] border-2 flex flex-col items-center gap-2 transition-all relative ${reportType === 'POLLUTION_REPORT' ? 'border-red-500 bg-red-50 text-red-700 shadow-lg' : 'border-gray-50 bg-gray-50 text-gray-400'}`}
                 >
                    {user.level < 3 && <i className="fa-solid fa-lock absolute top-2 right-2 text-[10px] text-gray-300"></i>}
                    <i className="fa-solid fa-biohazard text-xl"></i>
                    <span className="font-black text-[8px] uppercase tracking-widest leading-none text-center">Ô Nhiễm</span>
                 </button>
              </div>

              {/* Specific UI for ECO_LOCATION */}
              {reportType === 'ECO_LOCATION' && (
                  <div className="mb-6 p-4 bg-indigo-50 rounded-[24px] border border-indigo-100">
                      <div className="flex justify-between items-center mb-2">
                        <p className="text-[9px] font-black uppercase tracking-widest text-indigo-400">Chọn loại hình tiện ích</p>
                        <span className={`text-[9px] font-bold uppercase ${ecoSlotsLeft > 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {ecoSlotsLeft} lượt còn lại hôm nay
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                          {[
                              { id: 'BATTERY', label: 'Pin cũ', icon: 'fa-battery-full' },
                              { id: 'CLOTHES', label: 'Quần áo', icon: 'fa-shirt' },
                              { id: 'REFILL', label: 'Nước uống', icon: 'fa-faucet-drip' },
                              { id: 'SCRAP', label: 'Ve chai', icon: 'fa-recycle' },
                              { id: 'TOILET', label: 'WC Công cộng', icon: 'fa-restroom' },
                              { id: 'TRASH_BIN', label: 'Thùng rác', icon: 'fa-trash-can' },
                          ].map(t => (
                              <button 
                                key={t.id}
                                onClick={() => setEcoType(t.id as EcoLocationType)}
                                className={`py-2 px-1 rounded-xl text-[9px] font-bold border transition-all flex flex-col items-center gap-1 ${ecoType === t.id ? 'bg-white border-indigo-300 text-indigo-700 shadow-sm' : 'border-transparent text-indigo-300 hover:bg-white/50'}`}
                              >
                                  <i className={`fa-solid ${t.icon} text-sm`}></i>
                                  {t.label}
                              </button>
                          ))}
                      </div>
                  </div>
              )}
               <div className="space-y-6 mb-8 flex-1">
                 <div className="relative">
                    <label className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 mb-2 block px-2">Địa điểm</label>
                    <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-[20px] border border-gray-100 focus-within:ring-4 ring-green-100 transition-all shadow-inner">
                       <i className="fa-solid fa-magnifying-glass text-gray-400 ml-3"></i>
                       <input type="text" className="flex-1 bg-transparent p-2 outline-none text-sm font-bold text-gray-800 placeholder-gray-300" placeholder="Tìm kiếm hoặc chọn ghim..." value={locationSearch} onChange={(e) => { setLocationSearch(e.target.value); setShowSuggestions(true); }} onFocus={() => setShowSuggestions(true)} />
                       <button onClick={handleGetCurrentLocation} className="w-10 h-10 bg-white rounded-xl text-blue-500 shadow-sm border border-gray-100" title="GPS"><i className="fa-solid fa-crosshairs"></i></button>
                       <button onClick={() => { setReportMode(false); setPickingLocation(true); }} className="w-10 h-10 bg-white rounded-xl text-green-600 shadow-sm border border-gray-100" title="Ghim Map"><i className="fa-solid fa-map-pin"></i></button>
                    </div>
                    {showSuggestions && suggestions.length > 0 && (
                      <div className="absolute top-full left-0 right-0 z-[120] mt-2 bg-white rounded-[24px] border border-gray-100 shadow-2xl overflow-hidden animate-enter p-2 max-h-60 overflow-y-auto custom-scrollbar">
                         {suggestions.map((s, i) => (
                           <button key={i} onClick={() => { setPickedCoords(s.coords as [number, number]); setLocationSearch(s.name); setLocationAddress(s.address); setShowSuggestions(false); }} className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3 rounded-[16px]">
                              <div className="min-w-0"><p className="text-xs font-bold text-gray-800 truncate">{s.name}</p><p className="text-[9px] font-medium text-gray-400 truncate">{s.address}</p></div>
                           </button>
                         ))}
                      </div>
                    )}
                 </div>
                 {pickedCoords && !showSuggestions && (<div className="p-4 bg-green-50 border border-green-100 rounded-[20px] flex items-center gap-3"><div className="w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center shrink-0"><i className="fa-solid fa-check"></i></div><div className="min-w-0"><p className="text-[9px] font-black text-green-600 uppercase tracking-widest">Đã xác định tọa độ</p><p className="text-xs font-bold text-gray-700 truncate">{locationAddress}</p></div></div>)}
                 <div className="space-y-2"><label className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 mb-1 block px-2">Mô tả chi tiết</label><textarea className="w-full p-5 bg-gray-50 border border-gray-100 rounded-[24px] outline-none focus:ring-4 ring-green-100 text-sm font-medium text-gray-800 resize-none h-24" placeholder={reportType === 'ECO_LOCATION' ? "Mô tả điểm này..." : "Mô tả hành động..."} value={reportText} onChange={(e) => setReportText(e.target.value)} /></div>
              </div>
              <button onClick={handleSubmit} disabled={!reportText.trim() || !pickedCoords} className={`w-full py-4 rounded-[20px] font-black text-[10px] uppercase tracking-[0.2em] shadow-xl transition-all shrink-0 ${reportText.trim() && pickedCoords ? 'bg-gray-900 text-white hover:bg-green-600 shadow-green-200' : 'bg-gray-100 text-gray-300 cursor-not-allowed'}`}>{reportType === 'ECO_LOCATION' ? 'ĐỀ XUẤT ĐIỂM XANH' : 'ĐĂNG TẢI (+50 GP)'}</button>
           </div>
        </div>
      )}

      {/* Post Detail Drawer */}
      {selectedPost && (
        <div 
            className="absolute bottom-6 left-4 right-4 lg:left-80 z-[1000] animate-enter max-w-lg mx-auto pointer-events-auto"
            onClick={stopProp} onMouseDown={stopProp} onTouchStart={stopProp} onDoubleClick={stopProp}
        >
          <GlassCard className="flex flex-col gap-4 bg-white/95 relative shadow-[0_20px_50px_rgba(0,0,0,0.15)] border-white p-5 rounded-[32px]">
            <button onClick={() => setSelectedPost(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 transition-colors bg-gray-50 rounded-full w-8 h-8 flex items-center justify-center"><i className="fa-solid fa-xmark"></i></button>
            <div className="flex gap-4">
                <div className="w-24 h-24 rounded-[20px] overflow-hidden shrink-0 shadow-md border-2 border-white bg-gray-100"><img src={selectedPost.image} className="w-full h-full object-cover" /></div>
                <div className="flex-1 min-w-0 py-1"><div className="flex items-center gap-2 mb-2"><Badge color={selectedPost.type === 'POLLUTION_REPORT' ? 'red' : selectedPost.type === 'EVENT' ? 'blue' : 'green'}>{selectedPost.type === 'POLLUTION_REPORT' ? 'Ô NHIỄM' : selectedPost.type === 'EVENT' ? 'SỰ KIỆN' : 'VIỆC TỐT'}</Badge><span className="text-[9px] font-bold text-gray-400">{timeSince(selectedPost.timestamp)}</span></div><h4 className="text-base font-black text-gray-800 leading-tight mb-1 truncate">{selectedPost.locationName}</h4><p className="text-xs text-gray-500 font-medium line-clamp-2">{selectedPost.content}</p></div>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Eco Location Detail Drawer */}
      {selectedEcoLoc && (
          <div 
             className="absolute bottom-6 left-4 right-4 lg:left-80 z-[1000] animate-enter max-w-lg mx-auto pointer-events-auto"
             onClick={stopProp} onMouseDown={stopProp} onTouchStart={stopProp} onDoubleClick={stopProp}
          >
              <GlassCard className="flex flex-col gap-4 bg-white/95 relative shadow-[0_20px_50px_rgba(0,0,0,0.15)] border-white p-5 rounded-[32px] max-h-[80vh] overflow-y-auto custom-scrollbar">
                  <button onClick={() => setSelectedEcoId(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 transition-colors bg-gray-50 rounded-full w-8 h-8 flex items-center justify-center z-10"><i className="fa-solid fa-xmark"></i></button>

                  <div className="flex gap-4">
                      <div className="w-20 h-20 rounded-[20px] bg-indigo-50 text-indigo-500 flex items-center justify-center text-3xl shadow-inner border border-indigo-100 shrink-0">
                          <i className={`fa-solid ${selectedEcoLoc.type === 'BATTERY' ? 'fa-battery-full' : selectedEcoLoc.type === 'CLOTHES' ? 'fa-shirt' : selectedEcoLoc.type === 'REFILL' ? 'fa-faucet-drip' : selectedEcoLoc.type === 'SCRAP' ? 'fa-recycle' : selectedEcoLoc.type === 'TOILET' ? 'fa-restroom' : 'fa-trash-can'}`}></i>
                      </div>
                      <div className="flex-1 min-w-0 py-1">
                          <div className="flex items-center gap-2 mb-2">
                              <Badge color="indigo">TRẠM XANH</Badge>
                              {selectedEcoLoc.status === 'VERIFIED' ? (
                                  <span className="text-[9px] font-black text-blue-500 uppercase tracking-widest flex items-center gap-1"><i className="fa-solid fa-circle-check"></i> Xác thực</span>
                              ) : (
                                  <span className="text-[9px] font-black text-orange-500 uppercase tracking-widest flex items-center gap-1"><i className="fa-solid fa-circle-notch fa-spin"></i> Chờ duyệt</span>
                              )}
                          </div>
                          <h4 className="text-base font-black text-gray-800 leading-tight mb-1">{selectedEcoLoc.name}</h4>
                          <div className="flex items-center gap-2">
                             <div className="flex">
                                 {[1,2,3,4,5].map(star => (
                                     <i key={star} className={`fa-solid fa-star text-[10px] ${star <= (selectedEcoLoc.averageRating || 0) ? 'text-yellow-400' : 'text-gray-200'}`}></i>
                                 ))}
                             </div>
                             <span className="text-[10px] text-gray-400 font-bold">({selectedEcoLoc.reviews.length})</span>
                          </div>
                      </div>
                  </div>

                  {/* Verification & Admin Controls */}
                  {selectedEcoLoc.status !== 'VERIFIED' && (
                      <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100 space-y-3">
                          <div className="flex justify-between items-center mb-2">
                              <span className="text-[10px] font-black text-orange-600 uppercase tracking-widest">Tiến độ xác thực</span>
                              <span className="text-[10px] font-black text-gray-600">{selectedEcoLoc.verifiedBy.length}/10</span>
                          </div>
                          <div className="h-2 bg-white rounded-full overflow-hidden">
                              <div className="h-full bg-orange-400 transition-all duration-500" style={{ width: `${Math.min(100, (selectedEcoLoc.verifiedBy.length / 10) * 100)}%` }}></div>
                          </div>
                          
                          {/* USER VERIFY BUTTON */}
                          {!selectedEcoLoc.verifiedBy.includes(user.id) && user.level > 1 && user.role !== 'ADMIN' && (
                               <button 
                                 onClick={() => verifyEcoLocation(selectedEcoLoc.id)}
                                 className="w-full py-2 bg-orange-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-orange-600 transition-colors shadow-lg shadow-orange-200"
                               >
                                   <i className="fa-solid fa-check-to-slot mr-1"></i> Xác nhận địa điểm này (+5 GP)
                               </button>
                          )}

                          {/* ADMIN NOTICE - Buttons Removed */}
                          {user.role === 'ADMIN' && (
                              <div className="p-3 bg-white border border-orange-200 rounded-xl text-[10px] text-orange-600 font-bold text-center">
                                  <i className="fa-solid fa-user-shield mr-1"></i> Vui lòng truy cập trang Quản Trị để duyệt địa điểm này.
                              </div>
                          )}
                      </div>
                  )}

                  <div className="flex gap-2 p-1 bg-gray-100 rounded-xl">
                      <button 
                        onClick={() => setActiveEcoTab('INFO')}
                        className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeEcoTab === 'INFO' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400'}`}
                      >
                          Thông tin
                      </button>
                      <button 
                        onClick={() => setActiveEcoTab('REVIEWS')}
                        className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeEcoTab === 'REVIEWS' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400'}`}
                      >
                          Đánh giá ({selectedEcoLoc.reviews.length})
                      </button>
                  </div>

                  {activeEcoTab === 'INFO' ? (
                      <>
                        <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                            <p className="text-xs text-gray-600 leading-relaxed italic">"{selectedEcoLoc.description}"</p>
                            <p className="text-[10px] font-bold text-gray-400 mt-2 truncate"><i className="fa-solid fa-location-dot mr-1"></i> {selectedEcoLoc.address}</p>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${selectedEcoLoc.coordinates[0]},${selectedEcoLoc.coordinates[1]}`, '_blank')} className="flex-1 py-3 bg-indigo-600 text-white rounded-[16px] font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-transform shadow-lg shadow-indigo-100">
                                <i className="fa-solid fa-diamond-turn-right mr-2"></i> Chỉ đường
                            </button>
                            <button onClick={() => alert("Cảm ơn! Đội ngũ Admin sẽ kiểm tra lại.")} className="px-4 py-3 bg-red-50 text-red-500 rounded-[16px] font-black text-[10px] uppercase tracking-widest hover:bg-red-100 transition-colors">
                                <i className="fa-solid fa-flag"></i> Báo lỗi
                            </button>
                        </div>
                      </>
                  ) : (
                      <div className="space-y-4">
                          <div className="max-h-40 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
                              {selectedEcoLoc.reviews.length === 0 ? (
                                  <p className="text-center text-[10px] text-gray-400 italic py-4">Chưa có đánh giá nào.</p>
                              ) : (
                                  selectedEcoLoc.reviews.map(rev => (
                                      <div key={rev.id} className="bg-gray-50 p-3 rounded-xl">
                                          <div className="flex items-center gap-2 mb-1">
                                              <img src={rev.userAvatar} className="w-5 h-5 rounded-full" />
                                              <span className="text-[10px] font-bold text-gray-700">{rev.userName}</span>
                                              <div className="flex ml-auto">
                                                  {[1,2,3,4,5].map(s => (
                                                      <i key={s} className={`fa-solid fa-star text-[8px] ${s <= rev.rating ? 'text-yellow-400' : 'text-gray-200'}`}></i>
                                                  ))}
                                              </div>
                                          </div>
                                          <p className="text-xs text-gray-600">{rev.comment}</p>
                                      </div>
                                  ))
                              )}
                          </div>
                          
                          <div className="border-t border-gray-100 pt-3">
                              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-2">Viết đánh giá của bạn</p>
                              <div className="flex gap-2 mb-2">
                                  {[1,2,3,4,5].map(s => (
                                      <button key={s} onClick={() => setReviewRating(s)}>
                                          <i className={`fa-solid fa-star text-lg ${s <= reviewRating ? 'text-yellow-400' : 'text-gray-200'}`}></i>
                                      </button>
                                  ))}
                              </div>
                              <div className="flex gap-2">
                                  <input 
                                    className="flex-1 bg-gray-50 rounded-xl px-3 py-2 text-xs outline-none" 
                                    placeholder="Nhập nội dung..." 
                                    value={reviewText}
                                    onChange={e => setReviewText(e.target.value)}
                                  />
                                  <button onClick={handleSubmitReview} className="w-9 h-9 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-lg"><i className="fa-solid fa-paper-plane text-xs"></i></button>
                              </div>
                          </div>
                      </div>
                  )}
              </GlassCard>
          </div>
      )}
    </div>
  );
};

export default MapView;
