
import React from 'react';
import { ROI } from '../types';

interface Props {
  imageUrl: string;
  roi?: ROI;
}

const DiagnosisOverlay: React.FC<Props> = ({ imageUrl, roi }) => {
  return (
    <div className="relative inline-block w-full max-w-2xl overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl">
      <img 
        src={imageUrl} 
        alt="Medical Scan" 
        className="block w-full h-auto object-contain"
      />
      
      {roi && (
        <div 
          className="absolute border-2 border-red-500 bg-red-500/20 animate-pulse rounded-sm"
          style={{
            left: `${roi.x}%`,
            top: `${roi.y}%`,
            width: `${roi.width}%`,
            height: `${roi.height}%`,
            boxShadow: '0 0 20px 5px rgba(239, 68, 68, 0.4)'
          }}
        >
          <div className="absolute -top-7 left-0 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-t font-bold uppercase tracking-wider">
            ROI: {roi.label}
          </div>
          {/* Simulated Heatmap Glow */}
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/20 via-red-500/30 to-purple-600/20 blur-sm" />
        </div>
      )}

      {/* Grid Overlay for Professional Look */}
      <div className="absolute inset-0 pointer-events-none opacity-10" 
           style={{ backgroundImage: 'radial-gradient(#2dd4bf 0.5px, transparent 0.5px)', backgroundSize: '20px 20px' }} />
    </div>
  );
};

export default DiagnosisOverlay;
