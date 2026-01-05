
import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import { analyzeUrl } from './services/geminiService';
import { AnalysisResult, RiskLevel } from './types';
import AnalysisResultView from './components/AnalysisResultView';
import RiskBadge from './components/RiskBadge';

const App: React.FC = () => {
  const [urlInput, setUrlInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<AnalysisResult[]>([]);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput || isAnalyzing) return;

    setError(null);
    setIsAnalyzing(true);
    
    try {
      const scanResult = await analyzeUrl(urlInput);
      setResult(scanResult);
      setHistory(prev => [scanResult, ...prev.slice(0, 4)]);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred during scan.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearResults = () => {
    setResult(null);
    setUrlInput('');
  };

  return (
    <div className="min-h-screen text-gray-100 flex flex-col relative overflow-x-hidden">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/5 rounded-full blur-[120px] animate-pulse-slow"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[120px] animate-pulse-slow"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150"></div>
      </div>

      <Header />

      <main className="flex-grow pt-32 pb-20 px-4">
        <div className="max-w-4xl mx-auto space-y-12 relative z-10">
          
          {/* Hero & Input Section */}
          {!result && (
            <div className="text-center space-y-8 animate-in slide-in-from-top-4 duration-700">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold tracking-widest uppercase">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  Real-time AI Shield Active
                </div>
                <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight leading-tight">
                  Stop Threats Before <br />
                  <span className="text-transparent bg-clip-text cyber-gradient">They Hit Your Browser.</span>
                </h1>
                <p className="text-gray-400 max-w-xl mx-auto text-lg">
                  Paste any URL to scan for phishing, malware, tracking scripts, and malicious redirects using Gemini AI and real-time threat intelligence.
                </p>
              </div>

              <form onSubmit={handleScan} className="max-w-2xl mx-auto relative group">
                <div className="absolute inset-0 bg-emerald-500/20 rounded-2xl blur-xl group-focus-within:bg-emerald-500/30 transition-all duration-500 opacity-50"></div>
                <div className="relative glass rounded-2xl p-2 flex flex-col md:flex-row gap-2">
                  <div className="flex-grow flex items-center px-4">
                    <svg className="w-5 h-5 text-gray-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.826L10.242 9.172a4 4 0 015.656 0l4 4a4 4 0 01-5.656 5.656l-1.103-1.103" />
                    </svg>
                    <input 
                      type="text" 
                      placeholder="https://example.com/suspicious-path" 
                      className="bg-transparent border-none focus:ring-0 w-full py-3 text-lg text-white placeholder-gray-600 font-mono"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      disabled={isAnalyzing}
                    />
                  </div>
                  <button 
                    type="submit"
                    disabled={isAnalyzing || !urlInput}
                    className={`px-8 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 min-w-[140px] ${
                      isAnalyzing 
                        ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                        : 'cyber-gradient text-white shadow-[0_4px_20px_rgba(16,185,129,0.3)] hover:scale-[1.02] active:scale-95'
                    }`}
                  >
                    {isAnalyzing ? (
                      <>
                        <svg className="animate-spin h-5 w-5 text-emerald-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Analyzing...
                      </>
                    ) : 'Analyze Link'}
                  </button>
                </div>
              </form>

              {error && (
                <div className="max-w-lg mx-auto p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-3 animate-shake">
                  <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {error}
                </div>
              )}
            </div>
          )}

          {/* Analysis View */}
          {result && (
            <div className="space-y-6">
              <button 
                onClick={clearResults}
                className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group mb-4"
              >
                <svg className="w-4 h-4 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Scanner
              </button>
              <AnalysisResultView result={result} />
            </div>
          )}

          {/* Feature Highlight Cards */}
          {!result && !isAnalyzing && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
              <div className="glass p-6 rounded-2xl space-y-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04c0 4.833 1.815 9.326 5.132 12.723L12 21.216l3.486-3.509C18.815 16.326 20.618 11.833 20.618 7z" />
                  </svg>
                </div>
                <h3 className="font-bold text-white">Threat Reputation</h3>
                <p className="text-gray-400 text-sm leading-relaxed">Cross-references domain names against global blacklists and community-driven threat reports.</p>
              </div>
              <div className="glass p-6 rounded-2xl space-y-3">
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                  </svg>
                </div>
                <h3 className="font-bold text-white">Structure Analysis</h3>
                <p className="text-gray-400 text-sm leading-relaxed">Detects suspicious URL obfuscation, homoglyph attacks, and unusual Top-Level Domains (TLDs).</p>
              </div>
              <div className="glass p-6 rounded-2xl space-y-3">
                <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="font-bold text-white">Real-time Intelligence</h3>
                <p className="text-gray-400 text-sm leading-relaxed">Powered by Gemini's deep reasoning to understand the context and purpose of the link before you visit.</p>
              </div>
            </div>
          )}

          {/* History Preview */}
          {history.length > 0 && !result && !isAnalyzing && (
            <div className="pt-12 space-y-4">
              <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest">Recent Activity</h2>
              <div className="space-y-3">
                {history.map((h, i) => (
                  <div 
                    key={i} 
                    className="glass p-4 rounded-xl flex items-center justify-between hover:bg-white/[0.03] transition-colors cursor-pointer"
                    onClick={() => setResult(h)}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="flex-shrink-0">
                        <RiskBadge level={h.riskLevel} />
                      </div>
                      <span className="text-sm font-mono text-gray-300 truncate">{h.url}</span>
                    </div>
                    <span className="text-xs text-gray-500 flex-shrink-0 ml-4">{new Date(h.timestamp).toLocaleTimeString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="py-8 glass border-t border-white/5 text-center">
        <div className="max-w-7xl mx-auto px-4">
          <p className="text-gray-500 text-xs tracking-widest uppercase mb-2">Developed for High-Stakes Browsing</p>
          <div className="flex justify-center items-center space-x-4 opacity-50 grayscale hover:grayscale-0 transition-all">
            <span className="text-white text-sm font-bold">SafeLink v1.0.4</span>
            <div className="h-1 w-1 bg-gray-700 rounded-full"></div>
            <span className="text-white text-sm font-bold">Powered by Gemini 3</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
