"use client";

import React, { useState, useEffect } from 'react';
import { Server, Zap, Globe, Cpu, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

const SetupPage = () => {
    const [selection, setSelection] = useState<'local' | 'remote' | 'custom'>('local');
    const [ip, setIp] = useState('127.0.0.1');
    const [port, setPort] = useState('8000');
    const [isConnecting, setIsConnecting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const presets = {
        local: { ip: '127.0.0.1', port: '8000', label: 'Local Development', desc: 'Direct connection to your local machine' },
        remote: { ip: '192.168.5.148', port: '8000', label: 'Production Node', desc: 'High-performance remote simulation engine' },
    };

    const handleConnect = async () => {
        setIsConnecting(true);
        setError(null);

        const targetIp = selection === 'custom' ? ip : presets[selection as keyof typeof presets].ip;
        const targetPort = selection === 'custom' ? port : presets[selection as keyof typeof presets].port;
        const baseUrl = `http://${targetIp}:${targetPort}`;

        try {
            // Check if backend is alive
            const controller = new AbortController();
            const id = setTimeout(() => controller.abort(), 3000);
            
            const response = await fetch(`${baseUrl}/stories`, { signal: controller.signal });
            clearTimeout(id);

            if (response.ok) {
                localStorage.setItem('API_BASE_URL', baseUrl);
                localStorage.setItem('API_BASE_SET_AT', new Date().toISOString());
                window.location.href = '/';
            } else {
                setError('Backend reached but returned an error. Is the server configured correctly?');
            }
        } catch (err) {
            setError('Could not connect to the backend. Please verify the IP address and Port.');
        } finally {
            setIsConnecting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-6 font-sans">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full"></div>
            </div>

            <div className="w-full max-w-xl relative z-10">
                <div className="text-center mb-10 space-y-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold tracking-widest uppercase mb-2">
                        <Zap className="w-3 h-3" /> System Initialization
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent">
                        Select Your Engine
                    </h1>
                    <p className="text-white/40 text-sm md:text-base max-w-md mx-auto">
                        Connect StoryForge to a simulation backend to begin your narrative journey.
                    </p>
                </div>

                <div className="space-y-4">
                    <button 
                        onClick={() => setSelection('local')}
                        className={`w-full p-5 rounded-2xl border transition-all duration-300 flex items-center gap-5 text-left group ${
                            selection === 'local' 
                            ? 'bg-white/5 border-white/20 shadow-[0_0_30px_rgba(255,255,255,0.05)]' 
                            : 'bg-transparent border-white/5 hover:border-white/10'
                        }`}
                    >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                            selection === 'local' ? 'bg-blue-500 text-white' : 'bg-white/5 text-white/40 group-hover:text-white/60'
                        }`}>
                            <Cpu className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold text-lg">{presets.local.label}</h3>
                            <p className="text-white/40 text-sm">{presets.local.desc}</p>
                        </div>
                        {selection === 'local' && <CheckCircle2 className="w-5 h-5 text-blue-500" />}
                    </button>

                    <button 
                        onClick={() => setSelection('remote')}
                        className={`w-full p-5 rounded-2xl border transition-all duration-300 flex items-center gap-5 text-left group ${
                            selection === 'remote' 
                            ? 'bg-white/5 border-white/20 shadow-[0_0_30px_rgba(255,255,255,0.05)]' 
                            : 'bg-transparent border-white/5 hover:border-white/10'
                        }`}
                    >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                            selection === 'remote' ? 'bg-indigo-500 text-white' : 'bg-white/5 text-white/40 group-hover:text-white/60'
                        }`}>
                            <Globe className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold text-lg">{presets.remote.label}</h3>
                            <p className="text-white/40 text-sm">{presets.remote.desc}</p>
                        </div>
                        {selection === 'remote' && <CheckCircle2 className="w-5 h-5 text-indigo-500" />}
                    </button>

                    <button 
                        onClick={() => setSelection('custom')}
                        className={`w-full p-5 rounded-2xl border transition-all duration-300 flex items-center gap-5 text-left group ${
                            selection === 'custom' 
                            ? 'bg-white/5 border-white/20 shadow-[0_0_30px_rgba(255,255,255,0.05)]' 
                            : 'bg-transparent border-white/5 hover:border-white/10'
                        }`}
                    >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                            selection === 'custom' ? 'bg-purple-500 text-white' : 'bg-white/5 text-white/40 group-hover:text-white/60'
                        }`}>
                            <Server className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold text-lg">Custom Connection</h3>
                            <p className="text-white/40 text-sm">Specify a custom IP address and Port</p>
                        </div>
                        {selection === 'custom' && <CheckCircle2 className="w-5 h-5 text-purple-500" />}
                    </button>
                </div>

                {selection === 'custom' && (
                    <div className="mt-6 p-6 rounded-2xl bg-white/[0.02] border border-white/5 grid grid-cols-3 gap-4 animate-in fade-in slide-in-from-top-2">
                        <div className="col-span-2 space-y-2">
                            <label className="text-[10px] uppercase tracking-widest font-bold text-white/40 ml-1">IP Address</label>
                            <input 
                                type="text" 
                                value={ip}
                                onChange={(e) => setIp(e.target.value)}
                                placeholder="127.0.0.1"
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500/50 focus:bg-white/[0.08] transition-all"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] uppercase tracking-widest font-bold text-white/40 ml-1">Port</label>
                            <input 
                                type="text" 
                                value={port}
                                onChange={(e) => setPort(e.target.value)}
                                placeholder="8000"
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500/50 focus:bg-white/[0.08] transition-all"
                            />
                        </div>
                    </div>
                )}

                {error && (
                    <div className="mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-3 animate-in shake-2">
                        <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                        <p className="text-sm text-red-200/80 leading-relaxed">{error}</p>
                    </div>
                )}

                <button 
                    onClick={handleConnect}
                    disabled={isConnecting}
                    className="w-full mt-8 py-4 px-6 rounded-2xl bg-white text-black font-bold text-lg hover:bg-white/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-3 group active:scale-[0.98]"
                >
                    {isConnecting ? (
                        <>
                            <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin"></div>
                            Establishing Link...
                        </>
                    ) : (
                        <>
                            Initialize Simulation
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </>
                    )}
                </button>

                <div className="mt-8 text-center">
                    <p className="text-[10px] text-white/20 uppercase tracking-[0.2em]">StoryForge Protocol v1.4.2</p>
                </div>
            </div>
        </div>
    );
};

export default SetupPage;
