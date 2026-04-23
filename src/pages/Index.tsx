import { useState } from "react";
import AudioInput from "../components/AudioInput";
import ResultCard from "../components/ResultCard";
import { classifyAudio, ClassificationResult } from "../services/geminiService";
import { Button } from "../components/ui/button";
import { Loader2, Zap, Shield, Search } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";
import { auth, db, storage } from "../lib/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export default function Index() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<ClassificationResult | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);

  const handleAudioReady = (blob: Blob) => {
    setAudioBlob(blob);
    setResult(null);
  };

  const runAnalysis = async () => {
    if (!audioBlob) return;
    setIsProcessing(true);

    try {
      // 1. Convert to base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(",")[1];
          resolve(base64);
        };
      });
      reader.readAsDataURL(audioBlob);
      const base64Audio = await base64Promise;

      // 2. Call Gemini
      const analysisRaw = await classifyAudio(base64Audio, audioBlob.type);
      setResult(analysisRaw);

      // 3. Save to history if logged in
      if (auth.currentUser) {
        const userId = auth.currentUser.uid;
        const fileName = `audio_${Date.now()}.wav`;
        const storageRef = ref(storage, `users/${userId}/audio/${fileName}`);
        
        await uploadBytes(storageRef, audioBlob);
        const audioUrl = await getDownloadURL(storageRef);

        await addDoc(collection(db, "classifications"), {
          userId,
          audioPath: audioUrl,
          primaryLabel: analysisRaw.predictions[0].label,
          primaryConfidence: analysisRaw.predictions[0].confidence,
          category: analysisRaw.predictions[0].category,
          predictions: analysisRaw.predictions,
          description: analysisRaw.description,
          loudness: analysisRaw.estimated_loudness,
          urbanContext: analysisRaw.urban_context,
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      console.error("Analysis failed:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-8 animate-in fade-in duration-1000">
      <div className="grid grid-cols-12 gap-8 pt-4">
        {/* Left Column: Audio Input & Pipeline Info */}
        <div className="col-span-12 lg:col-span-5 space-y-8">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#22d3c811] border border-[#22d3c833]">
              <div className="w-1.5 h-1.5 rounded-full bg-[#22d3c8] animate-pulse" />
              <span className="text-[10px] font-mono font-bold tracking-widest text-[#22d3c8]">AIS-PROD-SG v2.5 CLASSIFIER_ACTIVE</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-white leading-none">
              URBAN_SONIC_LAB <br />
              <span className="text-[#22d3c8] italic">CORE_ANALYSIS</span>
            </h1>
            
            <p className="text-sm text-white/40 leading-relaxed max-w-md font-medium">
              Deploying spectral inference kernels to identify and categorize urban noise pollutants in high-fidelity PCM streams.
            </p>
          </div>

          <AudioInput onAudioReady={handleAudioReady} isProcessing={isProcessing} />

          <div className="bg-gradient-to-br from-[#12141a] to-[#0a0c10] border border-white/5 rounded-2xl p-6 shadow-inner">
            <h2 className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 mb-6">Processing_Pipeline</h2>
            <div className="space-y-6">
              {[
                { 
                  id: 1, 
                  title: "Signal Data Ingestion", 
                  status: audioBlob ? "COMPLETED" : "AWAITING_INPUT",
                  desc: "PCM stream normalization and spectral conversion.",
                  active: !!audioBlob
                },
                { 
                  id: 2, 
                  title: "Inference Engine", 
                  status: isProcessing ? "EXECUTING" : result ? "COMPLETED" : "READY",
                  desc: "Gemini 3 Flash kernel executing source classification.",
                  active: isProcessing,
                  loading: isProcessing
                },
                { 
                  id: 3, 
                  title: "Forensic Validation", 
                  status: result ? "COMPLETED" : "READY",
                  desc: "Cross-referencing results with noise-bank signatures.",
                  active: !!result
                }
              ].map((step) => (
                <div key={step.id} className="flex items-start gap-4">
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-500",
                    step.active ? "bg-[#22d3c822] text-[#22d3c8]" : "bg-white/5 text-white/20"
                  )}>
                    {step.id}
                  </div>
                  <div className="flex-1 text-[10px] pt-1">
                    <div className="flex items-center justify-between mb-1">
                      <p className={cn("font-bold uppercase tracking-widest", step.active ? "text-white/90" : "text-white/20")}>{step.title}</p>
                      {step.loading ? (
                        <div className="w-3 h-3 border border-t-[#22d3c8] border-white/10 rounded-full animate-spin" />
                      ) : step.active ? (
                        <div className="w-3 h-3 rounded-full bg-[#22d3c8]/40 flex items-center justify-center">
                          <Zap className="w-2 h-2 text-[#22d3c8]" />
                        </div>
                      ) : null}
                    </div>
                    <p className="text-white/30 font-medium leading-tight">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Results & Controls */}
        <div className="col-span-12 lg:col-span-7 space-y-8">
           <div className="flex justify-start">
            <Button 
              size="lg" 
              className="px-12 rounded-xl h-16 text-sm font-mono font-black tracking-[0.2em] group relative overflow-hidden bg-[#22d3c8] text-[#050608] transition-all hover:scale-[1.02] active:scale-95 shadow-[0_4px_30px_rgba(34,211,200,0.4)]"
              onClick={runAnalysis}
              disabled={!audioBlob || isProcessing}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                  INFERENCE_ACTIVE...
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5 mr-3 fill-current" />
                  RUN_CLASSIFICATION
                </>
              )}
            </Button>
          </div>

          <AnimatePresence mode="wait">
            {!result && !isProcessing && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className="h-[500px] border border-white/5 rounded-2xl bg-black/20 flex flex-col items-center justify-center text-center p-12 border-dashed"
              >
                <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-6">
                  <Search className="w-8 h-8 text-[#22d3c8]/20" />
                </div>
                <h3 className="text-lg font-bold font-mono tracking-widest text-white/20">AWAITING_SIGNAL_NODE</h3>
                <p className="text-xs text-white/10 max-w-xs mt-2 uppercase font-mono tracking-tight">Upload or record a sonic sample to begin the deep-learning analysis sequence.</p>
              </motion.div>
            )}
            
            {isProcessing && (
               <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className="h-[500px] border border-[#22d3c822] rounded-2xl bg-[#0a0c10] flex flex-col items-center justify-center text-center p-12 relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-primary/5 blur-[100px] animate-pulse" />
                <div className="w-20 h-20 rounded-full border-2 border-t-[#22d3c8] border-white/5 animate-spin mb-8" />
                <h3 className="text-xl font-black font-mono tracking-[0.3em] text-[#22d3c8] animate-pulse">DECODING_SPECTRUM</h3>
                <p className="text-[10px] text-white/30 max-w-xs mt-4 uppercase font-mono tracking-widest leading-loose">
                  Cross-referencing acoustic signatures with GEMINI_CORE_V3 laboratory databases...
                </p>
              </motion.div>
            )}

            {result && <ResultCard result={result} />}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
