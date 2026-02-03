
import React, { useState, useRef, useCallback } from 'react';
import { Upload, X, RefreshCw, ChevronDown, ShieldAlert, Sparkles, HeartPulse, Brain, Microscope } from 'lucide-react';
import { DiagnosisType, ImageState } from './types';
import { analyzeMedicalImage } from './services/geminiService';
import ResultCard from './components/ResultCard';
import DiagnosisOverlay from './components/DiagnosisOverlay';

const App: React.FC = () => {
  const [modelType, setModelType] = useState<DiagnosisType>(DiagnosisType.CHEST_XRAY);
  const [state, setState] = useState<ImageState>({
    file: null,
    previewUrl: null,
    isProcessing: false,
    result: null,
    error: null
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setState(prev => ({ ...prev, file, previewUrl, error: null, result: null }));
    
    // Automatically trigger analysis
    await processImage(file);
  };

  const processImage = async (file: File) => {
    setState(prev => ({ ...prev, isProcessing: true, error: null }));
    
    try {
      const base64 = await fileToBase64(file);
      const cleanBase64 = base64.split(',')[1];
      const result = await analyzeMedicalImage(cleanBase64, modelType);
      setState(prev => ({ ...prev, result, isProcessing: false }));
    } catch (err: any) {
      setState(prev => ({ ...prev, error: err.message, isProcessing: false }));
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const reset = () => {
    if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);
    setState({
      file: null,
      previewUrl: null,
      isProcessing: false,
      result: null,
      error: null
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const modelIcons = {
    [DiagnosisType.CHEST_XRAY]: <HeartPulse className="text-teal-400" />,
    [DiagnosisType.BRAIN_MRI]: <Brain className="text-teal-400" />,
    [DiagnosisType.SKIN_LESION]: <Microscope className="text-teal-400" />
  };

  return (
    <div className="min-h-screen medical-gradient text-slate-100 flex flex-col font-sans">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/20">
              <Sparkles className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">MedVision AI</h1>
              <p className="text-xs text-slate-400 font-medium tracking-wide">CLINICAL RESEARCH HUB</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center bg-slate-800 border border-slate-700 rounded-full px-4 py-1.5 gap-3">
               <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
               <span className="text-xs font-semibold text-slate-300">SYSTEM: ACTIVE</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-10 space-y-12">
        {/* Intro Section */}
        <section className="text-center max-w-2xl mx-auto space-y-4">
          <h2 className="text-4xl font-extrabold text-white sm:text-5xl tracking-tight">
            Next-Gen <span className="text-teal-400">Medical Imaging</span>
          </h2>
          <p className="text-slate-400 text-lg leading-relaxed">
            Upload medical scans for advanced preliminary diagnostic evaluation. Powered by cutting-edge neural networks for educational research.
          </p>
        </section>

        {/* Configuration Bar */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
          <div className="relative group">
            <label className="absolute -top-2.5 left-4 bg-slate-900 px-2 text-[10px] font-bold text-teal-500 tracking-widest uppercase">Select Analysis Domain</label>
            <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700 rounded-xl p-4 min-w-[280px]">
              {modelIcons[modelType]}
              <select 
                value={modelType}
                onChange={(e) => setModelType(e.target.value as DiagnosisType)}
                className="bg-transparent border-none text-white font-semibold flex-1 outline-none appearance-none cursor-pointer"
              >
                {Object.values(DiagnosisType).map(type => (
                  <option key={type} value={type} className="bg-slate-800 text-white">{type}</option>
                ))}
              </select>
              <ChevronDown size={18} className="text-slate-500" />
            </div>
          </div>
        </div>

        {/* Upload & Workspace */}
        <div className="max-w-4xl mx-auto">
          {!state.previewUrl ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="group relative h-80 flex flex-col items-center justify-center border-2 border-dashed border-slate-700 hover:border-teal-500/50 hover:bg-teal-500/5 rounded-3xl transition-all duration-300 cursor-pointer"
            >
              <div className="p-6 bg-slate-800 rounded-2xl group-hover:scale-110 transition-transform duration-300 mb-6 border border-slate-700 group-hover:border-teal-500/30">
                <Upload size={40} className="text-teal-400" />
              </div>
              <p className="text-xl font-bold text-white mb-2">Drop medical image here</p>
              <p className="text-slate-500 text-sm mb-6">Supports DICOM, JPG, PNG (Max 10MB)</p>
              <button className="bg-teal-500 hover:bg-teal-400 text-slate-900 font-bold px-8 py-3 rounded-full transition-colors shadow-xl shadow-teal-500/20">
                Browse Files
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleFileChange} 
              />
            </div>
          ) : (
            <div className="space-y-8 animate-in slide-in-from-bottom-10 duration-500">
              <div className="flex flex-col lg:flex-row gap-8 items-start justify-center">
                {/* Image Section */}
                <div className="flex-1 w-full space-y-4">
                  <div className="flex items-center justify-between px-2">
                    <span className="text-xs font-bold text-teal-500 tracking-widest uppercase flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
                      Visual Processing Unit
                    </span>
                    <button 
                      onClick={reset}
                      className="text-slate-400 hover:text-white flex items-center gap-1.5 text-xs font-semibold"
                    >
                      <X size={14} /> Clear Session
                    </button>
                  </div>
                  <DiagnosisOverlay imageUrl={state.previewUrl} roi={state.result?.suspectedROI} />
                </div>

                {/* Loading State / Results Container */}
                <div className="flex-1 w-full lg:w-[450px]">
                  {state.isProcessing ? (
                    <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-slate-800/30 rounded-3xl border border-slate-700 border-dashed space-y-6">
                      <div className="relative">
                        <div className="w-20 h-20 border-4 border-teal-500/20 border-t-teal-500 rounded-full animate-spin" />
                        <Sparkles className="absolute inset-0 m-auto text-teal-400 animate-pulse" size={24} />
                      </div>
                      <div className="text-center">
                        <h4 className="text-xl font-bold text-white mb-2">Analyzing Image...</h4>
                        <div className="flex flex-col gap-1 text-slate-400 text-sm">
                          <p>Sequencing pixel arrays</p>
                          <p>Mapping clinical markers</p>
                          <p>Comparing against model weights</p>
                        </div>
                      </div>
                    </div>
                  ) : state.error ? (
                    <div className="p-8 bg-red-900/10 border border-red-900/50 rounded-3xl flex flex-col items-center text-center">
                      <ShieldAlert className="text-red-500 mb-4" size={48} />
                      <h4 className="text-xl font-bold text-white mb-2">Processing Error</h4>
                      <p className="text-slate-400 mb-6">{state.error}</p>
                      <button 
                        onClick={() => state.file && processImage(state.file)}
                        className="flex items-center gap-2 px-6 py-2 bg-red-500 hover:bg-red-600 text-white rounded-full font-bold transition-colors"
                      >
                        <RefreshCw size={16} /> Retry Analysis
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>

              {state.result && <ResultCard result={state.result} />}
            </div>
          )}
        </div>

        {/* Educational Disclaimer Panel */}
        <section className="max-w-4xl mx-auto">
          <div className="bg-amber-950/20 border border-amber-900/30 rounded-3xl p-8 flex flex-col md:flex-row gap-6 items-center">
             <div className="w-16 h-16 bg-amber-500/20 rounded-2xl flex items-center justify-center text-amber-500 flex-shrink-0">
               <ShieldAlert size={32} />
             </div>
             <div>
                <h3 className="text-lg font-bold text-amber-200 mb-2 uppercase tracking-tight">Legal & Educational Disclaimer</h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  This system is an experimental AI tool designed for <strong>educational and research purposes only</strong>. 
                  The outputs provided (diagnosis, findings, confidence) are generated by a deep learning model and do not constitute professional medical advice, diagnosis, treatment, or prevention. 
                  Always seek the advice of a qualified physician for any health concerns. <strong>Never delay medical attention because of information found here.</strong>
                </p>
             </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-10 px-6 mt-12 bg-slate-900/30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-slate-500 text-sm">
            © 2024 MedVision AI Research Lab. All rights reserved.
          </div>
          <div className="flex gap-8 text-slate-400 text-sm font-medium">
             <a href="#" className="hover:text-teal-400 transition-colors">Privacy Ethics</a>
             <a href="#" className="hover:text-teal-400 transition-colors">Model Documentation</a>
             <a href="#" className="hover:text-teal-400 transition-colors">Support</a>
          </div>
        </div>
        <div className="text-center mt-6 text-[10px] text-slate-600 uppercase tracking-[0.2em]">
          ⚠️ WARNING: NOT FOR MEDICAL USE • EXPERIMENTAL AI DEPLOYMENT • BUILD V2.4.0
        </div>
      </footer>
    </div>
  );
};

export default App;
