
import React, { useState, useEffect } from 'react';
import Navigation from './components/Navigation.tsx';
import BedtimeMonitor from './components/BedtimeMonitor.tsx';
import SleepRecorder from './components/SleepRecorder.tsx';
import MysticShop from './components/MysticShop.tsx';
import SocialHub from './components/SocialHub.tsx';
import CatCompanion from './components/CatCompanion.tsx';
import { AppTab, UserState, CatState, Friend } from './types.ts';

const SAVE_KEY = 'luna_app_data_v5';

const INITIAL_CAT: CatState = {
  name: '小年糕',
  happiness: 85,
  hunger: 80,
  level: 1,
  exp: 0,
  outfit: 'none',
  status: 'happy'
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [user, setUser] = useState<UserState>(() => {
    try {
      const saved = localStorage.getItem(SAVE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn("读取本地缓存失败", e);
    }
    return {
      isRegistered: false,
      profile: { id: Math.random().toString(36).slice(2, 7).toUpperCase(), name: '', avatar: '🐾' },
      stardust: 600,
      unlockedRingtones: ['classic'],
      activeRingtone: 'https://www.soundjay.com/buttons/beep-07a.mp3',
      friends: [
        { id: 'LUNA1', name: '梦境管理员', avatar: '🎀', stardust: 9999, cat: { ...INITIAL_CAT, name: 'Luna', outfit: 'crown' }, lastInteraction: '' }
      ],
      cat: INITIAL_CAT,
      streak: 1
    };
  });

  const [greeting, setGreeting] = useState('');
  useEffect(() => {
    const hours = new Date().getHours();
    if (hours >= 5 && hours < 12) setGreeting('早安');
    else if (hours >= 12 && hours < 18) setGreeting('午安');
    else setGreeting('晚安');
  }, []);

  useEffect(() => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(user));
  }, [user]);

  const handleRegister = (name: string, avatar: string) => {
    setUser(prev => ({ ...prev, isRegistered: true, profile: { ...prev.profile, name, avatar } }));
  };

  const handleUpdateStardust = (delta: number) => {
    setUser(prev => ({ ...prev, stardust: Math.max(0, prev.stardust + delta) }));
  };

  const handleAddFriend = (id: string) => {
    if (id === user.profile.id) return alert("不能加自己哦！");
    if (user.friends.some(f => f.id === id)) return alert("已经是好友啦！");
    
    const newFriend: Friend = {
      id,
      name: `猫友_${id}`,
      avatar: '🌟',
      stardust: 200,
      cat: { ...INITIAL_CAT, name: '小糯米' },
      lastInteraction: ''
    };
    setUser(prev => ({ ...prev, friends: [...prev.friends, newFriend] }));
    alert("添加成功！");
  };

  const handleInteractFriend = (friendId: string, action: 'feed' | 'pet') => {
    const cost = action === 'feed' ? 30 : 0;
    if (user.stardust < cost) return alert("星尘不足啦！");
    
    setUser(prev => ({
      ...prev,
      stardust: prev.stardust - cost,
      friends: prev.friends.map(f => f.id === friendId ? {
        ...f,
        cat: { ...f.cat, happiness: Math.min(100, f.cat.happiness + 5), hunger: action === 'feed' ? Math.min(100, f.cat.hunger + 10) : f.cat.hunger }
      } : f)
    }));
  };

  if (!user.isRegistered) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#FEFAF6] paper-texture">
        <div className="sketch-border p-10 w-full max-w-sm space-y-8 animate-in zoom-in duration-500 relative bg-white">
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-24 h-24">
            <svg viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="#FFB7C5" opacity="0.2" />
              <path d="M30 40 Q50 10 70 40 Q70 70 50 85 Q30 70 30 40" fill="#FFB7C5" />
            </svg>
          </div>
          <div className="text-center pt-8">
            <h2 className="text-3xl font-hand mb-2">欢迎来到 Luna</h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">请为您的小猫命名</p>
          </div>
          <input 
            id="reg-name"
            type="text" 
            maxLength={8}
            placeholder="猫咪的名字..."
            className="w-full p-5 sketch-border bg-slate-50 outline-none font-bold text-center text-xl placeholder:text-slate-300"
          />
          <div className="grid grid-cols-4 gap-3">
            {['🐾', '🎀', '🌟', '🧁'].map(a => (
              <button 
                key={a} 
                onClick={() => setUser(prev => ({ ...prev, profile: { ...prev.profile, avatar: a } }))}
                className={`text-2xl p-4 sketch-border transition-all ${user.profile.avatar === a ? 'bg-pink-100 scale-110' : 'bg-white hover:bg-slate-50'}`}
              >
                {a}
              </button>
            ))}
          </div>
          <button 
            onClick={() => {
              const val = (document.getElementById('reg-name') as HTMLInputElement).value;
              if (val) handleRegister(val, user.profile.avatar);
              else alert("还没给它起名字呢～");
            }}
            className="btn-primary w-full py-5 text-xl font-hand"
          >
            开始梦境之旅
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto min-h-screen pb-32 relative bg-[#FEFAF6] paper-texture overflow-hidden">
      <header className="p-8 flex justify-between items-end relative z-10">
        <div>
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] mb-1">DREAM ARCHITECT / {user.profile.id}</p>
          <h1 className="text-3xl font-hand text-slate-800">{greeting}, {user.profile.name}</h1>
        </div>
        <div className="bg-white sketch-border px-4 py-2 flex items-center gap-2 shadow-sm">
          <span className="text-amber-400 animate-pulse text-lg">✦</span>
          <span className="font-black text-slate-700 tracking-tighter">{user.stardust}</span>
        </div>
      </header>

      <main className="px-6 space-y-10 relative z-10">
        {activeTab === 'home' && (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="soft-card p-8 bg-gradient-to-br from-[#FFB7C5] to-[#FFD1DC] border-0 shadow-lg relative overflow-hidden">
               <div className="relative z-10">
                 <h3 className="font-hand text-2xl text-white mb-4">本周筑梦记录</h3>
                 <div className="flex justify-between">
                    {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
                      <div key={i} className="flex flex-col items-center gap-2">
                        <div className={`h-10 w-10 sketch-border flex items-center justify-center font-black text-xs ${i < user.streak ? 'bg-white text-pink-500' : 'bg-pink-200/50 text-white border-white/40'}`}>
                          {i < user.streak ? '✔' : ''}
                        </div>
                        <span className="text-[9px] font-bold text-white/80">{day}</span>
                      </div>
                    ))}
                 </div>
               </div>
               <div className="absolute -right-6 -bottom-6 text-9xl text-white/10 rotate-12">🌙</div>
            </div>
            <BedtimeMonitor 
              stardust={user.stardust} 
              onUpdateStardust={handleUpdateStardust} 
              activeRingtone={user.activeRingtone} 
            />
            <SleepRecorder isMember={true} />
          </div>
        )}

        {activeTab === 'cat' && (
          <CatCompanion 
            cat={user.cat} 
            onFeed={() => {
               if (user.stardust >= 50) {
                 handleUpdateStardust(-50);
                 setUser(prev => ({ ...prev, cat: { ...prev.cat, hunger: Math.min(100, prev.cat.hunger + 25), status: 'happy' } }));
               } else {
                 alert("星尘不足，去专注一会儿吧～");
               }
            }}
          />
        )}

        {activeTab === 'social' && (
          <SocialHub 
            friends={user.friends} 
            onAddFriend={handleAddFriend}
            onInteract={handleInteractFriend}
          />
        )}

        {activeTab === 'mystic' && (
          <MysticShop 
            stardust={user.stardust}
            active={user.activeRingtone}
            onSelect={(url) => setUser(prev => ({ ...prev, activeRingtone: url }))}
            onUpdateStardust={handleUpdateStardust}
          />
        )}
      </main>

      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

export default App;
