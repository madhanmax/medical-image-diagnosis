
import React from 'react';
import { DiagnosisResult } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { CheckCircle2, AlertCircle, Info, Stethoscope, Activity } from 'lucide-react';

interface Props {
  result: DiagnosisResult;
}

const ResultCard: React.FC<Props> = ({ result }) => {
  const chartData = [
    { name: 'Confidence', value: result.confidence * 100 },
    { name: 'Remaining', value: (1 - result.confidence) * 100 }
  ];

  const COLORS = ['#2dd4bf', '#1e293b'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full animate-in fade-in duration-700">
      {/* Primary Diagnosis */}
      <div className="lg:col-span-2 bg-slate-800/50 backdrop-blur-md rounded-2xl p-6 border border-slate-700">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-teal-500/20 rounded-lg text-teal-400">
            <Stethoscope size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">AI Diagnostic Assessment</h2>
            <p className="text-slate-400 text-sm">Preliminary screening result</p>
          </div>
        </div>

        <div className="mb-8 p-4 bg-teal-900/20 border-l-4 border-teal-500 rounded-r-lg">
          <h3 className="text-teal-400 font-semibold mb-1 uppercase text-xs tracking-widest">Initial Impression</h3>
          <p className="text-2xl font-bold text-white">{result.diagnosis}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="flex items-center gap-2 text-slate-300 font-medium mb-3">
              <Activity size={18} className="text-teal-400" />
              Key Findings
            </h4>
            <ul className="space-y-2">
              {result.findings.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-slate-400 text-sm">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-teal-500 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="flex items-center gap-2 text-slate-300 font-medium mb-3">
              <Info size={18} className="text-teal-400" />
              Recommendations
            </h4>
            <ul className="space-y-2">
              {result.recommendations.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-slate-400 text-sm">
                  <CheckCircle2 size={14} className="mt-0.5 text-teal-500 flex-shrink-0" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Stats/Confidence */}
      <div className="bg-slate-800/50 backdrop-blur-md rounded-2xl p-6 border border-slate-700 flex flex-col items-center justify-center text-center">
        <h3 className="text-slate-300 font-semibold mb-2">Confidence Score</h3>
        <div className="h-48 w-full relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
                startAngle={90}
                endAngle={450}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-3xl font-bold text-white">{(result.confidence * 100).toFixed(0)}%</span>
            <span className="text-xs text-slate-500 uppercase">Match Score</span>
          </div>
        </div>
        
        <div className="mt-4 p-3 bg-blue-900/20 rounded-lg flex gap-3 text-left">
          <AlertCircle size={20} className="text-blue-400 flex-shrink-0 mt-0.5" />
          <p className="text-[11px] text-slate-400 leading-tight">
            Confidence score reflects AI correlation with training patterns. It is not an absolute clinical probability.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResultCard;
