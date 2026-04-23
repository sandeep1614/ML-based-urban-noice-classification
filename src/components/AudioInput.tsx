import React, { useState, useRef, useCallback, useEffect } from "react";
import { Mic, Square, Upload, X, Play, Pause, Music2 } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";

interface AudioInputProps {
  onAudioReady: (blob: Blob) => void;
  isProcessing?: boolean;
}

// Sub-component for real-time visualization of the audio stream
const LiveVisualizer = ({ stream }: { stream: MediaStream | null }) => {
  const [amplitudes, setAmplitudes] = useState<number[]>(new Array(16).fill(10));
  const requestRef = useRef<number>(null);

  useEffect(() => {
    if (!stream) return;

    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const source = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 64;
    source.connect(analyser);

    const update = () => {
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(dataArray);
      
      const newAmplitudes = Array.from({ length: 16 }, (_, i) => {
        const val = dataArray[i % 16];
        return Math.max(10, (val / 255) * 100);
      });
      
      setAmplitudes(newAmplitudes);
      requestRef.current = requestAnimationFrame(update);
    };

    update();

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      audioContext.close();
    };
  }, [stream]);

  return (
    <div className="flex items-center justify-center gap-1.5 px-8 h-24">
      {amplitudes.map((h, i) => (
        <motion.div
          key={i}
          animate={{ height: h }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className={cn(
            "w-1.5 bg-[#22d3c8] rounded-full shadow-[0_0_10px_#22d3c8]",
            {
              "opacity-40": i < 2 || i > 13,
              "opacity-70": (i >= 2 && i < 5) || (i > 10 && i <= 13),
              "opacity-100": i >= 5 && i <= 10
            }
          )}
        />
      ))}
    </div>
  );
};

export default function AudioInput({ onAudioReady, isProcessing }: AudioInputProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [stream, setStream] = useState<MediaStream | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  const startRecording = async () => {
    try {
      const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setStream(audioStream);
      const mediaRecorder = new MediaRecorder(audioStream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        onAudioReady(audioBlob);
        audioStream.getTracks().forEach(track => track.stop());
        setStream(null);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setDuration(0);
      timerRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error("Error accessing microphone:", error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 15 * 1024 * 1024) {
        alert("File size exceeds 15MB limit.");
        return;
      }
      const url = URL.createObjectURL(file);
      setAudioUrl(url);
      onAudioReady(file);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const togglePlayback = () => {
    if (audioPlayerRef.current) {
      if (isPlaying) {
        audioPlayerRef.current.pause();
      } else {
        audioPlayerRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const reset = () => {
    setAudioUrl(null);
    setIsPlaying(false);
    setDuration(0);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
  };

  return (
    <Card className="p-8 bg-[#0a0c10] border border-white/5 rounded-2xl flex flex-col shadow-inner relative overflow-hidden group">
      <div className="flex flex-col space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">Audio_Input_Stream</h2>
          <div className="flex items-center gap-3">
            {isRecording && <span className="text-[10px] font-mono text-[#22d3c8] animate-pulse">{formatTime(duration)}</span>}
            <span className={cn(
              "text-[9px] font-mono font-bold px-2 py-0.5 rounded uppercase tracking-widest transition-colors",
              isRecording ? "bg-red-500/10 text-red-500" : "bg-white/5 text-[#22d3c8]"
            )}>
              {isRecording ? "RECORDING_ACTIVE" : audioUrl ? "SIGNAL_STAGED" : "NODE_READY"}
            </span>
          </div>
        </div>

        {!audioUrl ? (
          <>
            <div className="h-48 bg-[#050608] rounded-xl border border-white/5 flex items-center justify-center relative overflow-hidden">
               <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#22d3c8 0.5px, transparent 0.5px)', backgroundSize: '16px 16px' }}></div>
               <div className="flex items-center justify-center w-full">
               {isRecording ? (
                 <LiveVisualizer stream={stream} />
               ) : (
                 <div className="flex items-center gap-1.5 px-8">
                   {[...Array(12)].map((_, i) => (
                      <div 
                        key={i} 
                        className="w-1 h-4 bg-white/10 rounded-full" 
                      />
                   ))}
                 </div>
               )}
               </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={isRecording ? stopRecording : startRecording}
                disabled={isProcessing}
                className={cn(
                  "flex items-center justify-center gap-3 h-14 rounded-xl font-bold transition-all hover:scale-[1.02] active:scale-95 text-xs font-mono tracking-widest",
                   isRecording 
                    ? "bg-red-500 text-white shadow-[0_4px_20px_rgba(239,68,68,0.4)]"
                    : "bg-[#22d3c8] text-[#050608] shadow-[0_4px_20px_rgba(34,211,200,0.4)]"
                )}
              >
                {isRecording ? <Square className="w-5 h-5 fill-current" /> : <Mic className="w-5 h-5" />}
                {isRecording ? "STOP_RECORD" : "START_MIC"}
              </button>
              
              <div className="relative">
                <input
                  type="file"
                  accept="audio/*"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={isProcessing || isRecording}
                />
                <button className="w-full flex items-center justify-center gap-3 h-14 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all font-mono text-xs uppercase tracking-widest">
                  <Upload className="w-4 h-4" />
                  UPLOAD_CORE
                </button>
              </div>
            </div>
          </>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full space-y-6"
          >
            <div className="h-48 bg-[#050608] rounded-xl border border-white/10 flex items-center justify-center relative overflow-hidden group/wave">
               <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#22d3c8 0.5px, transparent 0.5px)', backgroundSize: '16px 16px' }}></div>
               <div className="flex items-end justify-center gap-1.5 px-8 h-32">
                 {[...Array(24)].map((_, i) => (
                    <motion.div
                      key={i}
                      animate={isPlaying ? { height: [20, Math.random() * 80 + 20, 20] } : { height: 10 }}
                      transition={{ repeat: Infinity, duration: 0.5 + Math.random(), ease: "easeInOut" }}
                      className="w-1.5 bg-[#22d3c8]/40 rounded-full"
                    />
                  ))}
               </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl">
              <div className="flex items-center space-x-4">
                <button 
                  onClick={togglePlayback}
                  className="w-12 h-12 rounded-full border border-[#22d3c844] flex items-center justify-center hover:bg-[#22d3c811] transition-colors"
                >
                  {isPlaying ? <Pause className="w-5 h-5 text-[#22d3c8]" /> : <Play className="w-5 h-5 text-[#22d3c8] fill-current" />}
                </button>
                <div>
                  <p className="text-xs font-bold font-mono tracking-widest text-[#22d3c8]">CORE_SIGNAL.WAV</p>
                  <p className="text-[10px] text-white/30 font-mono">ANALYSIS_READY • {formatTime(duration)}</p>
                </div>
              </div>
              <button onClick={reset} disabled={isProcessing} className="p-2 hover:text-red-400 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <audio ref={audioPlayerRef} src={audioUrl} onEnded={() => setIsPlaying(false)} className="hidden" />
          </motion.div>
        )}
      </div>
    </Card>
  );
}
