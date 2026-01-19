
import React, { useState, useRef, useEffect } from 'react';
import { transcribeSleepTalk, reconstructDream } from '../services/geminiService.ts';

const SleepRecorder: React.FC<{ isMember?: boolean }> = ({ isMember = false }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcription, setTranscription] = useState<string | null>(null);
  const [dreamImage, setDreamImage] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationRef = useRef<number | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContextClass({ sampleRate: 16000 });
      const source = audioContext.createMediaStreamSource(stream);
      
      analyserRef.current = audioContext.createAnalyser();
      analyserRef.current.fftSize = 64;
      source.connect(analyserRef.current);

      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        handleTranscription(audioBlob);
      };

      const updateLevel = () => {
        if (!analyserRef.current) return;
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
        setAudioLevel(prev => (prev * 0.8) + (average * 0.2));
        animationRef.current = requestAnimationFrame(updateLevel);
      };
      
      mediaRecorderRef.current.start();
      updateLevel();
      setIsRecording(true);
      setTranscription(null);
      setDreamImage(null);
    } catch (err) {
      alert("需要麦克风权限。");
    }
  };

  const stopRecording = () => {
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    if (mediaRecorderRef.current) mediaRecorderRef.current.stop();
    setIsRecording(false);
    setAudioLevel(0);
  };

  const handleTranscription = async (blob: Blob) => {
    setIsProcessing(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = async () => {
        const base64Audio = (reader.result as string).split(',')[1];
        const text = await transcribeSleepTalk(base64Audio, 'audio/webm');
        setTranscription(text || "未检测到清晰语音。");
      };
    } catch (err) {
      console.error(err);
      setTranscription("转录过程中发生错误。");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReconstruct = async () => {
    if (!transcription || transcription === "未检测到清晰语音。") return;
    setIsProcessing(true);
    try {
      const img = await reconstructDream(transcription);
      setDreamImage(img);
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="glass-card p-8 space-y-6 relative overflow-hidden">
      <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-indigo-100/30 rounded-full blur-2xl pointer-events-none"></div>
      
      <div className="flex justify-between items-center relative z-10">
        <div>
          <h3 className="text-xl font-fun font-bold text-slate-800">梦境回响</h3>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">AI 转录与梦境</p>
        </div>
        <div className={`w-3 h-3 rounded-full ${isRecording ? 'bg-pink-500 animate-pulse shadow-[0_0_10px_rgba(244,114,182,0.8)]' : 'bg-slate-200'}`} />
      </div>

      <div className="flex items-center gap-6 relative z-10">
        <button
          onClick={isRecording ? stopRecording : startRecording}
          disabled={isProcessing}
          className={`w-20 h-20 rounded-[2.2rem] flex items-center justify-center text-3xl transition-all shadow-xl border-b-4 ${
            isRecording ? 'bg-pink-500 text-white border-pink-700' : 'bg-white text-slate-400 border-slate-200 hover:scale-105'
          } ${isProcessing ? 'opacity-50' : ''}`}
        >
          {isProcessing ? '⌛' : (isRecording ? '⏹' : '🎤')}
        </button>
        
        <div className="flex-1 space-y-3">
          <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden shadow-inner">
            <div 
              className={`h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-100 rounded-full`}
              style={{ width: `${Math.min(100, audioLevel * 2)}%` }}
            />
          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
            {isRecording ? '正在倾听你的梦境...' : (isProcessing ? 'AI 处理中...' : '点击开始记录梦话')}
          </p>
        </div>
      </div>

      {transcription && (
        <div className="bg-white/60 p-6 rounded-[2rem] border border-white shadow-sm animate-in fade-in slide-in-from-top-2 duration-500">
          <div className="flex justify-between items-center mb-3">
             <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">转录结果</p>
             <span className="text-xs">📜</span>
          </div>
          <p className="text-slate-700 italic text-sm leading-relaxed font-medium">"{transcription}"</p>
          
          {isMember && transcription !== "未检测到清晰语音。" && !dreamImage && (
            <button 
              onClick={handleReconstruct}
              disabled={isProcessing}
              className="mt-6 w-full py-4 bg-gradient-to-r from-amber-400 to-orange-400 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:shadow-lg hover:shadow-amber-200 hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
            >
              <span className="animate-pulse">✨</span> 重建我的梦境
            </button>
          )}
        </div>
      )}

      {dreamImage && (
        <div className="space-y-4 animate-in fade-in zoom-in-95 duration-1000">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="h-px bg-slate-100 flex-1"></div>
            <p className="text-[10px] font-black text-amber-500 uppercase tracking-[0.3em]">VIP 梦境视角</p>
            <div className="h-px bg-slate-100 flex-1"></div>
          </div>
          <div className="rounded-[3rem] overflow-hidden shadow-[0_20px_60px_-15px_rgba(251,191,36,0.3)] border-4 border-white group relative">
            <img src={dreamImage} alt="Reconstructed Dream" className="w-full aspect-square object-cover transition-transform duration-1000 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"></div>
          </div>
          <button className="w-full py-3 bg-white border border-slate-100 text-slate-400 rounded-xl text-[9px] font-bold uppercase tracking-widest hover:text-indigo-500 transition-colors">
            分享梦境卡片
          </button>
        </div>
      )}
    </div>
  );
};

export default SleepRecorder;
