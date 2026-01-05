
import React from 'react';
import { AnalysisResult, RiskLevel } from '../types';
import RiskBadge from './RiskBadge';

interface Props {
  result: AnalysisResult;
}

const AnalysisResultView: React.FC<Props> = ({ result }) => {
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-400';
    if (score >= 70) return 'text-blue-400';
    if (score >= 50) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header Summary */}
      <div className="glass rounded-2xl p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="space-y-1 overflow-hidden">
            <h2 className="text-2xl font-bold text-white">Security Report</h2>
            <p className="text-gray-400 font-mono text-sm truncate max-w-full">{result.url}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className={`text-3xl font-bold ${getScoreColor(result.score)}`}>{result.score}/100</div>
              <div className="text-xs text-gray-500 uppercase font-bold tracking-widest">Trust Score</div>
            </div>
            <RiskBadge level={result.riskLevel} />
          </div>
        </div>
        
        <p className="text-gray-300 leading-relaxed text-lg border-l-2 border-emerald-500/30 pl-4 py-1 italic">
          "{result.summary}"
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Threats & Vulnerabilities */}
        <div className="glass rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            Identified Threats
          </h3>
          <div className="space-y-3">
            {result.threats.length > 0 ? (
              result.threats.map((threat, idx) => (
                <div key={idx} className="bg-red-500/5 border border-red-500/10 rounded-xl p-3 flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.5)]" />
                  <span className="text-sm text-red-200 font-medium">{threat}</span>
                </div>
              ))
            ) : (
              <div className="text-emerald-400 text-sm italic">No immediate threats detected.</div>
            )}
          </div>
        </div>

        {/* Actionable Recommendations */}
        <div className="glass rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Recommendations
          </h3>
          <div className="space-y-3">
            {result.recommendations.map((rec, idx) => (
              <div key={idx} className="bg-blue-500/5 border border-blue-500/10 rounded-xl p-3 flex items-start gap-3">
                <div className="mt-1 text-blue-400">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <span className="text-sm text-blue-100">{rec}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Deep Metrics Analysis */}
      <div className="glass rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-6">Technical Verification Metrics</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {result.metrics.map((metric, idx) => (
            <div key={idx} className="p-4 rounded-xl border border-white/5 bg-white/[0.02] flex flex-col justify-between h-32">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">{metric.label}</span>
                  {metric.status === 'passed' ? (
                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                  ) : metric.status === 'warning' ? (
                    <div className="w-2 h-2 rounded-full bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.5)]" />
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                  )}
                </div>
                <p className="text-sm text-gray-300 font-medium line-clamp-2">{metric.details}</p>
              </div>
              <div className="text-[10px] text-gray-600 font-bold uppercase">{metric.status}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Grounding Sources */}
      {result.groundingSources && result.groundingSources.length > 0 && (
        <div className="glass rounded-2xl p-6">
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Verification Sources</h3>
          <div className="flex flex-wrap gap-2">
            {result.groundingSources.map((source, idx) => (
              <a 
                key={idx}
                href={source.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-300 hover:bg-white/10 hover:text-white transition-all"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                {source.title}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisResultView;
