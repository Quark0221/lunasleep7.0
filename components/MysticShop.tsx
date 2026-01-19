
import React, { useRef } from 'react';

interface Props {
  stardust: number;
  active: string;
  onSelect: (url: string) => void;
  onUpdateStardust: (delta: number) => void;
}

const ITEMS = [
  { id: 'zen', name: '颂钵禅音', cost: 300, icon: '🧘', url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3' },
  { id: 'nature', name: '森林之息', cost: 500, icon: '🌲', url: 'https://www.soundjay.com/nature/wind-chime-1.mp3' }
];

const MysticShop: React.FC<Props> = ({ stardust, active, onSelect, onUpdateStardust }) => {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (stardust < 200) return alert("星尘不足！(需要 200 ✦)");
      onUpdateStardust(-200);
      const url = URL.createObjectURL(file);
      onSelect(url);
      alert("上传并应用成功！");
    }
  };

  return (
    <div className="space-y-10 pb-20">
      <div className="space-y-2">
        <h2 className="text-3xl font-hand">梦境工坊</h2>
        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">用星尘换取宁静</p>
      </div>

      <div className="sketch-border p-8 border-dashed flex flex-col items-center gap-4 bg-white/50">
        <div className="text-4xl">🎵</div>
        <p className="font-bold">自定义你的专属铃声</p>
        <p className="text-[10px] text-pink-400 font-bold">手续费: 200 ✦</p>
        <input type="file" ref={fileRef} className="hidden" accept="audio/*" onChange={handleUpload} />
        <button 
          onClick={() => fileRef.current?.click()}
          className="btn-primary px-8 py-3 w-full"
        >
          上传音乐文件
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {ITEMS.map(item => (
          <div key={item.id} className={`soft-card p-6 flex items-center justify-between ${active === item.url ? 'border-pink-300 bg-pink-50/20' : ''}`}>
            <div className="flex items-center gap-4">
              <div className="text-3xl">{item.icon}</div>
              <p className="font-bold">{item.name}</p>
            </div>
            <button 
              onClick={() => {
                if (active !== item.url) {
                  if (stardust < item.cost) return alert("星尘不足！");
                  onUpdateStardust(-item.cost);
                  onSelect(item.url);
                }
              }}
              className={`px-6 py-2 rounded-xl font-bold text-xs ${active === item.url ? 'bg-slate-100 text-slate-400' : 'btn-primary'}`}
            >
              {active === item.url ? '已应用' : `✦ ${item.cost}`}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MysticShop;
