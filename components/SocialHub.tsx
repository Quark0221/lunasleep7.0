
import React, { useState } from 'react';
import { Friend } from '../types.ts';
import CatCompanion from './CatCompanion.tsx';

interface Props {
  friends: Friend[];
  onAddFriend: (id: string) => void;
  onInteract: (id: string, action: 'feed' | 'pet') => void;
}

const SocialHub: React.FC<Props> = ({ friends, onAddFriend, onInteract }) => {
  const [searchId, setSearchId] = useState('');
  const [visitingFriend, setVisitingFriend] = useState<Friend | null>(null);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="space-y-4">
        <h2 className="text-3xl font-hand">猫友会</h2>
        <div className="flex gap-3">
          <input 
            type="text" 
            placeholder="输入猫友 ID..."
            value={searchId}
            onChange={(e) => setSearchId(e.target.value.toUpperCase())}
            className="flex-1 p-4 sketch-border bg-white outline-none font-bold"
          />
          <button 
            onClick={() => { if(searchId) onAddFriend(searchId); setSearchId(''); }}
            className="btn-primary px-6"
          >
            加好友
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {friends.map(f => (
          <div 
            key={f.id}
            onClick={() => setVisitingFriend(f)}
            className="soft-card p-5 flex items-center justify-between cursor-pointer hover:scale-[1.02] transition-transform"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 sketch-border flex items-center justify-center text-2xl bg-slate-50">
                {f.avatar}
              </div>
              <div>
                <p className="font-bold text-lg">{f.name}</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase">ID: {f.id}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-hand text-pink-400">✦ {f.stardust}</p>
              <p className="text-[8px] text-slate-300">点击去串门</p>
            </div>
          </div>
        ))}
      </div>

      {visitingFriend && (
        <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex items-center justify-center p-6" onClick={() => setVisitingFriend(null)}>
          <div className="bg-white w-full max-w-sm sketch-border p-8 animate-in slide-in-from-bottom duration-300" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-hand text-2xl">{visitingFriend.name} 的猫房</h3>
              <button onClick={() => setVisitingFriend(null)} className="text-2xl">✕</button>
            </div>
            
            <CatCompanion cat={visitingFriend.cat} isReadOnly={true} />
            
            <div className="grid grid-cols-2 gap-4 mt-8">
              <button 
                onClick={() => onInteract(visitingFriend.id, 'feed')}
                className="btn-primary py-3 text-sm"
              >
                帮它喂饭 (✦30)
              </button>
              <button 
                onClick={() => { onInteract(visitingFriend.id, 'pet'); alert('你悄悄摸了摸它的猫，它很开心！'); }}
                className="sketch-border bg-white py-3 text-sm font-bold"
              >
                悄悄摸一摸
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SocialHub;
