import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity, TrendingUp, Shield, Zap, Crosshair, Wallet, 
  BarChart2, Settings, TerminalSquare, Play, Square, 
  CheckCircle2, XCircle, AlertTriangle, ExternalLink, 
  ChevronRight, RefreshCw, Cpu
} from 'lucide-react';

// --- Reusable UI Components ---

const Toggle = ({ label, enabled, setEnabled }) => (
  <div className="flex items-center justify-between py-2">
    <span className="text-sm font-medium text-slate-300">{label}</span>
    <button 
      onClick={() => setEnabled(!enabled)}
      className={`w-10 h-5 rounded-full relative transition-colors focus:outline-none ${enabled ? 'bg-emerald-500' : 'bg-slate-700'}`}
    >
      <div className={`w-3 h-3 bg-white rounded-full absolute top-1 transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  </div>
);

const Card = ({ children, className = "" }) => (
  <div className={`bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg ${className}`}>
    {children}
  </div>
);

const ProgressBar = ({ progress }) => {
  let color = 'bg-blue-500';
  if (progress >= 95) color = 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.7)]';
  else if (progress >= 75) color = 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.7)]';

  return (
    <div className="w-full bg-slate-800 rounded-full h-2 mt-2 overflow-hidden border border-slate-700">
      <div 
        className={`h-2 rounded-full transition-all duration-1000 ${color}`} 
        style={{ width: `${progress}%` }} 
      />
    </div>
  );
};

// --- Main Application ---

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [botActive, setBotActive] = useState(false);
  
  // Bot Configuration State
  const [botConfig, setBotConfig] = useState({
    amount: '0.5',
    slippage: '5',
    takeProfit: '50',
    stopLoss: '20',
    minCurve: 85,
    antiRug: true,
    devTracking: true,
    autoSellRaydium: true
  });

  // Logs & Portfolio
  const [logs, setLogs] = useState([
    { time: new Date().toLocaleTimeString(), msg: 'System initialized. Ready for commands.', type: 'info' }
  ]);
  const [portfolio, setPortfolio] = useState([
    { id: '1', symbol: 'EASY', amount: 150000, avgBuy: 0.00021, currentPrice: 0.00035, pnl: 66.6 },
    { id: '2', symbol: 'HACK', amount: 50000, avgBuy: 0.00100, currentPrice: 0.00080, pnl: -20.0 }
  ]);

  const addLog = (msg, type = 'info') => {
    setLogs(prev => [{
      time: new Date().toLocaleTimeString(),
      msg,
      type
    }, ...prev].slice(0, 50));
  };

  // Fetch CoinGecko Trending Data
  const fetchTokens = async () => {
    setLoading(true);
    try {
      const res = await fetch('https://api.coingecko.com/api/v3/search/trending');
      const data = await res.json();
      
      // Map CoinGecko data into mock RobinPump tokens with bonding curves
      const mapped = data.coins.slice(0, 8).map(item => ({
        id: item.item.id,
        name: item.item.name,
        symbol: item.item.symbol,
        thumb: item.item.thumb,
        price: item.item.data.price || '$0.000' + (Math.floor(Math.random() * 9000) + 1000),
        curveProgress: Math.floor(Math.random() * 45) + 55, // 55% to 100%
        marketCap: item.item.data.market_cap || '$' + (Math.floor(Math.random() * 60) + 10) + 'K',
        devHolding: Math.floor(Math.random() * 15) + 1 // 1% to 16%
      }));
      setTokens(mapped.sort((a, b) => b.curveProgress - a.curveProgress));
    } catch (err) {
      addLog('Failed to fetch from CoinGecko. Using local simulation data.', 'error');
      // Fallback data
      setTokens([
        { id: '1', name: 'Robin Pepe', symbol: 'RPEPE', thumb: '', price: '$0.00045', curveProgress: 98, marketCap: '$65K', devHolding: 2 },
        { id: '2', name: 'EasyA Token', symbol: 'EASY', thumb: '', price: '$0.00120', curveProgress: 88, marketCap: '$45K', devHolding: 5 },
        { id: '3', name: 'Pump Doge', symbol: 'PDOGE', thumb: '', price: '$0.00010', curveProgress: 65, marketCap: '$12K', devHolding: 10 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTokens();
  }, []);

  // Simulated Trading Bot Logic
  useEffect(() => {
    let interval;
    if (botActive) {
      addLog(`[Sniper] Started. Scanning for tokens with >${botConfig.minCurve}% curve...`, 'success');
      interval = setInterval(() => {
        if (Math.random() > 0.7 && tokens.length > 0) {
          // Randomly update a token's curve
          setTokens(prev => {
            const newTokens = [...prev];
            const idx = Math.floor(Math.random() * newTokens.length);
            if (newTokens[idx].curveProgress < 99) {
              newTokens[idx].curveProgress += Math.floor(Math.random() * 3) + 1;
              
              // Simulate Bot executing a trade
              if (newTokens[idx].curveProgress >= botConfig.minCurve) {
                if (botConfig.antiRug && newTokens[idx].devHolding > 10) {
                   addLog(`[Shield] Skipped ${newTokens[idx].symbol}. Dev holds ${newTokens[idx].devHolding}% (Anti-Rug triggered)`, 'warning');
                } else {
                   addLog(`[Sniper] Executing trade on ${newTokens[idx].symbol} at ${newTokens[idx].curveProgress}% bonding curve.`, 'success');
                }
              }
            }
            return newTokens;
          });
        }
      }, 2500);
    } else if (logs.length > 1 && logs[0].msg.includes('Started')) {
       addLog('[Sniper] Bot stopped by user.', 'error');
    }
    return () => clearInterval(interval);
  }, [botActive, tokens, botConfig]);

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 font-sans overflow-hidden">
      
      {/* Sidebar */}
      <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col z-10">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="p-2 bg-emerald-500/20 rounded-lg">
            <Zap className="text-emerald-500 w-6 h-6" />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
            RobinPump
          </span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {[
            { id: 'dashboard', icon: Activity, label: 'Market Dashboard' },
            { id: 'sniper', icon: Crosshair, label: 'Sniper Bot' },
            { id: 'portfolio', icon: Wallet, label: 'My Portfolio' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === tab.id 
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              <span className="font-medium">{tab.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <Shield className="w-4 h-4" />
            <span>Built for EasyA Hackathon</span>
          </div>
          <div className="text-[10px] text-slate-600">
            Powered by CoinGecko API
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        
        {/* Background glow effect */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />

        {/* Top Header */}
        <header className="h-20 flex items-center justify-between px-8 border-b border-slate-800/50 backdrop-blur-md z-10">
          <div>
            <h1 className="text-2xl font-bold text-white capitalize">
              {activeTab.replace('-', ' ')}
            </h1>
            <p className="text-sm text-slate-400">
              {activeTab === 'dashboard' && 'Live token migrations & bonding curves.'}
              {activeTab === 'sniper' && 'Configure automated execution parameters.'}
              {activeTab === 'portfolio' && 'Manage active positions and PNL.'}
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-700 rounded-full">
              <div className={`w-2 h-2 rounded-full ${botActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-500'}`} />
              <span className="text-sm font-medium">{botActive ? 'Bot Active' : 'Bot Idle'}</span>
            </div>
            <button className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full font-medium transition-colors shadow-lg shadow-emerald-500/20">
              <Wallet className="w-4 h-4" />
              Connect Wallet
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-8 z-10">
          
          {/* --- DASHBOARD TAB --- */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <TrendingUp className="text-emerald-400" /> Trending on RobinPump
                </h2>
                <button onClick={fetchTokens} className="text-slate-400 hover:text-white flex items-center gap-1 text-sm transition-colors">
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-emerald-500' : ''}`} />
                  Refresh Data
                </button>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="h-48 bg-slate-800/50 rounded-xl animate-pulse border border-slate-800" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {tokens.map((token) => (
                    <Card key={token.id} className="hover:border-emerald-500/30 transition-colors group relative overflow-hidden">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-slate-800 overflow-hidden border border-slate-700">
                            {token.thumb ? (
                              <img src={token.thumb} alt={token.name} className="w-full h-full object-cover" onError={(e) => e.target.style.display='none'} />
                            ) : (
                              <Activity className="w-6 h-6 m-2 text-slate-500" />
                            )}
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-100 truncate w-24">{token.name}</h3>
                            <span className="text-xs text-emerald-400 font-mono">${token.symbol}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-semibold">{token.marketCap}</div>
                          <div className="text-[10px] text-slate-500">MCAP</div>
                        </div>
                      </div>

                      <div className="space-y-1 mb-4">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-400">Bonding Curve</span>
                          <span className={token.curveProgress >= 95 ? 'text-red-400 font-bold' : 'text-slate-200'}>{token.curveProgress}%</span>
                        </div>
                        <ProgressBar progress={token.curveProgress} />
                      </div>

                      <div className="flex items-center justify-between text-xs pt-4 border-t border-slate-800">
                        <span className="text-slate-500">Dev Holds: {token.devHolding}%</span>
                        <button className="text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          Analyze <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* --- SNIPER BOT TAB --- */}
          {activeTab === 'sniper' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              
              {/* Config Panel */}
              <div className="lg:col-span-1 space-y-6">
                <Card className="border-emerald-500/20 bg-slate-900/80 backdrop-blur">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Settings className="text-emerald-400" /> Bot Parameters
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block">Buy Amount (SOL)</label>
                      <input 
                        type="number" 
                        value={botConfig.amount}
                        onChange={(e) => setBotConfig({...botConfig, amount: e.target.value})}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500 font-mono"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs text-slate-400 mb-1 block">Take Profit (%)</label>
                        <input 
                          type="number" 
                          value={botConfig.takeProfit}
                          onChange={(e) => setBotConfig({...botConfig, takeProfit: e.target.value})}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-emerald-400 focus:outline-none focus:border-emerald-500 font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-slate-400 mb-1 block">Stop Loss (%)</label>
                        <input 
                          type="number" 
                          value={botConfig.stopLoss}
                          onChange={(e) => setBotConfig({...botConfig, stopLoss: e.target.value})}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-red-400 focus:outline-none focus:border-emerald-500 font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 mb-1 block flex justify-between">
                        <span>Min Bonding Curve Trigger</span>
                        <span className="text-emerald-400">{botConfig.minCurve}%</span>
                      </label>
                      <input 
                        type="range" 
                        min="50" max="99" 
                        value={botConfig.minCurve}
                        onChange={(e) => setBotConfig({...botConfig, minCurve: e.target.value})}
                        className="w-full accent-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t border-slate-800 space-y-2">
                    <Toggle 
                      label="Anti-Rug Protection" 
                      enabled={botConfig.antiRug} 
                      setEnabled={(val) => setBotConfig({...botConfig, antiRug: val})} 
                    />
                    <Toggle 
                      label="Track Dev Wallet Sells" 
                      enabled={botConfig.devTracking} 
                      setEnabled={(val) => setBotConfig({...botConfig, devTracking: val})} 
                    />
                    <Toggle 
                      label="Auto-Sell on Raydium Migration" 
                      enabled={botConfig.autoSellRaydium} 
                      setEnabled={(val) => setBotConfig({...botConfig, autoSellRaydium: val})} 
                    />
                  </div>
                </Card>

                <button 
                  onClick={() => setBotActive(!botActive)}
                  className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg ${
                    botActive 
                      ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/30 shadow-red-500/10' 
                      : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-emerald-600/20'
                  }`}
                >
                  {botActive ? <Square className="fill-current w-5 h-5" /> : <Play className="fill-current w-5 h-5" />}
                  {botActive ? 'STOP BOT' : 'START AUTOMATED SNIPER'}
                </button>
              </div>

              {/* Execution Terminal */}
              <div className="lg:col-span-2">
                <Card className="h-full bg-[#0a0f16] border-slate-800 font-mono flex flex-col relative overflow-hidden">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
                    <div className="flex items-center gap-2">
                      <TerminalSquare className="text-slate-500 w-5 h-5" />
                      <span className="text-slate-300 font-semibold">Execution Logs</span>
                    </div>
                    <div className="flex gap-2">
                      <div className="w-3 h-3 rounded-full bg-slate-700" />
                      <div className="w-3 h-3 rounded-full bg-slate-700" />
                      <div className="w-3 h-3 rounded-full bg-slate-700" />
                    </div>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                    {logs.map((log, i) => (
                      <div key={i} className="text-sm animate-in fade-in slide-in-from-left-2 duration-300 flex items-start gap-3">
                        <span className="text-slate-600 shrink-0">[{log.time}]</span>
                        <span className={`
                          ${log.type === 'info' ? 'text-slate-300' : ''}
                          ${log.type === 'success' ? 'text-emerald-400' : ''}
                          ${log.type === 'warning' ? 'text-amber-400' : ''}
                          ${log.type === 'error' ? 'text-red-400' : ''}
                        `}>
                          {log.msg}
                        </span>
                      </div>
                    ))}
                    {botActive && (
                      <div className="text-sm text-slate-500 flex items-center gap-2 mt-4">
                        <Cpu className="w-4 h-4 animate-pulse" />
                        Listening to RobinPump smart contracts...
                      </div>
                    )}
                  </div>

                  {botActive && (
                    <div className="absolute inset-0 pointer-events-none rounded-xl border-2 border-emerald-500/20 animate-pulse" />
                  )}
                </Card>
              </div>
            </div>
          )}

          {/* --- PORTFOLIO TAB --- */}
          {activeTab === 'portfolio' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-gradient-to-br from-slate-900 to-slate-800">
                  <div className="text-slate-400 text-sm mb-1">Total PNL</div>
                  <div className="text-3xl font-bold text-emerald-400 flex items-center gap-2">
                    +46.6% <TrendingUp className="w-6 h-6" />
                  </div>
                  <div className="text-sm text-slate-500 mt-2">+$1,240.50 (simulated)</div>
                </Card>
                <Card>
                  <div className="text-slate-400 text-sm mb-1">Active Positions</div>
                  <div className="text-3xl font-bold text-white">2</div>
                </Card>
                <Card>
                  <div className="text-slate-400 text-sm mb-1">Win Rate (24h)</div>
                  <div className="text-3xl font-bold text-white">85%</div>
                </Card>
              </div>

              <Card className="overflow-hidden p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-900/50 border-b border-slate-800 text-xs uppercase text-slate-400">
                      <tr>
                        <th className="px-6 py-4 font-semibold">Asset</th>
                        <th className="px-6 py-4 font-semibold">Holdings</th>
                        <th className="px-6 py-4 font-semibold">Avg Entry</th>
                        <th className="px-6 py-4 font-semibold">Current Price</th>
                        <th className="px-6 py-4 font-semibold">PNL</th>
                        <th className="px-6 py-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {portfolio.map((pos) => (
                        <tr key={pos.id} className="hover:bg-slate-800/20 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-xs">
                                {pos.symbol[0]}
                              </div>
                              <span className="font-bold text-white">${pos.symbol}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-slate-300 font-mono">{pos.amount.toLocaleString()}</td>
                          <td className="px-6 py-4 text-slate-300 font-mono">${pos.avgBuy.toFixed(5)}</td>
                          <td className="px-6 py-4 text-slate-300 font-mono">${pos.currentPrice.toFixed(5)}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                              pos.pnl >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                            }`}>
                              {pos.pnl >= 0 ? '+' : ''}{pos.pnl}%
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button className="px-3 py-1 text-xs font-bold bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded transition-colors">
                              SELL
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}
        </main>
      </div>
      
      {/* Global CSS for scrollbars */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #334155;
          border-radius: 20px;
        }
      `}} />
    </div>
  );
}
