import React, { useState } from 'react';
import { KeyRound, ExternalLink, ArrowRight, Globe } from 'lucide-react';

interface TokenSetupProps {
  onSaveToken: (token: string) => void;
}

export default function TokenSetup({ onSaveToken }: TokenSetupProps) {
  const [token, setToken] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (token.trim()) {
      onSaveToken(token.trim());
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 font-sans text-white">
      <div className="max-w-md w-full bg-slate-800 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden border border-white/10">
        
        <div className="p-10 text-center">
          <Globe className="w-16 h-16 mx-auto mb-4 text-emerald-400 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
          <h1 className="text-4xl font-black tracking-tight mb-2">OpenGuessr</h1>
          <p className="text-slate-400 font-medium">A free, open-source geography game</p>
        </div>
        
        <div className="px-8 pb-10">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center">
            <KeyRound className="w-5 h-5 mr-2 text-emerald-400" />
            Setup Mapillary Token
          </h2>
          
          <p className="text-slate-400 mb-6 text-sm leading-relaxed">
            To keep this game completely free, we use <strong>Mapillary</strong> for street-level imagery instead of Google Maps. 
            You'll need a free Mapillary Client Token to play.
          </p>

          <ol className="text-sm text-slate-300 mb-8 space-y-3 bg-slate-900/50 p-5 rounded-2xl border border-white/5">
            <li className="flex gap-2">
              <span className="font-bold text-emerald-400">1.</span>
              <span>Go to the <a href="https://www.mapillary.com/dashboard/developers" target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:text-sky-300 transition-colors inline-flex items-center font-medium">Developer Dashboard <ExternalLink className="w-3 h-3 ml-1" /></a></span>
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-emerald-400">2.</span>
              <span>Sign in and click <strong>Register Application</strong>.</span>
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-emerald-400">3.</span>
              <span>Copy the <strong>Client Token</strong> generated.</span>
            </li>
          </ol>

          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label htmlFor="token" className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">
                Client Token
              </label>
              <input
                id="token"
                type="text"
                placeholder="MLY|..."
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="w-full px-5 py-4 bg-slate-900 border border-white/20 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all text-white placeholder-slate-600 font-mono"
                required
              />
            </div>
            
            <button
              type="submit"
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-black py-4 px-6 rounded-xl flex items-center justify-center transition-colors shadow-[inset_0_2px_0_rgba(255,255,255,0.2)]"
            >
              START PLAYING
              <ArrowRight className="w-5 h-5 ml-2" />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
