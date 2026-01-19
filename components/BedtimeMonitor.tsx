
import React, { useState, useEffect, useRef, useCallback } from 'react';

interface Props {
  stardust: number;
  onUpdateStardust: (val: number) => void;
  activeRingtone: string;
}

const INITIAL_INTERVAL = 300; // 5分钟
const STRICT_INTERVAL = 120; // 2分钟

const BedtimeMonitor: React.FC<Props> = ({ stardust, onUpdateStardust, activeRingtone }) => {
  const [isActive, setIsActive] = useState(false);
  const [isReminderActive, setIsReminderActive] = useState(false);
  const [timerStage, setTimerStage] = useState<'none' | 'initial' | 'persistent'>('none');
  const [timeRemaining, setTimeRemaining] = useState(0);
  
  const lastInteractionRef = useRef(Date.now());
  const intervalRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // 响铃逻辑
  const triggerAlarm = useCallback(() => {
    setIsReminderActive(true);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(e => console.log("音频播放被拦截:", e));
    }
  }, []);

  // 检测用户互动（代表还没放下手机）
  const handleInteraction = useCallback(() => {
    lastInteractionRef.current = Date.now();
    // 如果正在响铃提醒，点击屏幕代表用户已经响应，暂时停掉响铃视觉效果（但逻辑上如果5/2分钟到期依然会检查）
    setIsReminderActive(false);
  }, []);

  useEffect(() => {
    if (!isActive) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setTimerStage('none');
      setIsReminderActive(false);
      setTimeRemaining(0);
      return;
    }

    // 初始进入5分钟监测
    setTimerStage('initial');
    setTimeRemaining(INITIAL_INTERVAL);
    lastInteractionRef.current = Date.now();

    intervalRef.current = window.setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          const now = Date.now();
          const timeSinceLastInteraction = (now - lastInteractionRef.current) / 1000;
          
          // 如果倒计时结束前 30 秒内有操作，说明没放下手机
          if (timeSinceLastInteraction < 30) {
            triggerAlarm();
            setTimerStage('persistent'); // 切换到2分钟间隔模式
            return STRICT_INTERVAL; 
          } else {
            // 成功放下手机，奖励星尘
            onUpdateStardust(50);
            setIsReminderActive(false);
            // 奖励后继续当前周期的监测（保持5分钟或2分钟）
            return timerStage === 'initial' ? INITIAL_INTERVAL : STRICT_INTERVAL;
          }
        }
        return prev - 1;
      });
    }, 1000);

    // 监听全局交互
    window.addEventListener('mousedown', handleInteraction);
    window.addEventListener('touchstart', handleInteraction);
    window.addEventListener('scroll', handleInteraction);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      window.removeEventListener('mousedown', handleInteraction);
      window.removeEventListener('touchstart', handleInteraction);
      window.removeEventListener('scroll', handleInteraction);
    };
  }, [isActive, onUpdateStardust, handleInteraction, triggerAlarm, timerStage]);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`soft-card p-8 relative overflow-hidden transition-all duration-500 bg-white ${isReminderActive ? 'ring-8 ring-pink-400 animate-pulse' : ''}`}>
      <audio ref={audioRef} src={activeRingtone} preload="auto" />
      
      <div className="flex justify-between items-start mb-10 relative z-10">
        <div>
          <h3 className="text-2xl font-hand text-slate-800">睡前专注模式</h3>
          <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-1">
            {timerStage === 'none' ? '准备好放下手机了吗？' : (timerStage === 'initial' ? '初始 5分钟 检查中' : '严苛 2分钟 检查中')}
          </p>
        </div>
        <button 
          onClick={() => {
            // 点击开始时主动触发一次无声播放以解锁移动端音频限制
            if(!isActive && audioRef.current) {
              audioRef.current.volume = 0;
              audioRef.current.play().then(() => {
                audioRef.current!.pause();
                audioRef.current!.volume = 1;
              });
            }
            setIsActive(!isActive);
          }}
          className={`px-6 py-4 sketch-border font-hand text-lg transition-all ${
            isActive ? 'bg-pink-100 text-pink-600' : 'btn-primary'
          }`}
        >
          {isActive ? '停止' : '开始专注'}
        </button>
      </div>

      <div className="flex flex-col items-center py-8 relative z-10">
        <div className={`w-40 h-40 sketch-border bg-white flex items-center justify-center text-6xl mb-10 transition-all duration-700 ${
          isReminderActive ? 'bg-pink-500 scale-125' : (isActive ? 'bg-indigo-50 shadow-inner' : 'bg-slate-50 opacity-50')
        }`}>
          {isReminderActive ? '📵' : (isActive ? '💤' : '🌙')}
        </div>

        <div className="text-center w-full">
          {isActive ? (
            <div className="space-y-4">
              <p className={`text-xl font-hand ${isReminderActive ? 'text-pink-600 animate-bounce' : 'text-slate-700'}`}>
                {isReminderActive ? '别玩啦！快放下手机！' : '距离下次检查：'}
              </p>
              {!isReminderActive && (
                <div className="text-5xl font-hand text-indigo-500 bg-white sketch-border inline-block px-10 py-4">
                  {formatTime(timeRemaining)}
                </div>
              )}
            </div>
          ) : (
            <p className="text-slate-400 font-hand text-lg">点击按钮，我会监督你入睡</p>
          )}
        </div>
      </div>

      {/* 背景装饰 */}
      <div className={`absolute inset-0 pointer-events-none transition-opacity duration-1000 ${isReminderActive ? 'bg-pink-500/10 opacity-100' : 'opacity-0'}`}></div>
    </div>
  );
};

export default BedtimeMonitor;
