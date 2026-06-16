"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
    Loader2, Trash2, ChevronLeft, ChevronRight,
    Bookmark, Sun, Moon, BookOpen, Sparkles,
    Settings, ChevronDown, ChevronUp, Minus, Plus,
    PenLine, PanelLeftClose, PanelLeftOpen,
} from "lucide-react";

interface Chapter {
    title: string;
    content: string;
    chapter_number: number;
    timestamp: string;
}

interface NovelViewProps {
    novel: Chapter[];
    onGenerate: (overrides?: any) => void;
    onDeleteChapter?: (index: number) => void;
    isLoading: boolean;
    initialStyle?: { writing_style?: string; pov?: string; pacing?: string };
}

const cn = (...c: Array<string | false | undefined>) => c.filter(Boolean).join(" ");

function splitPages(text: string, cpp: number): string[][] {
    const paras = text.split("\n\n").filter(p => p.trim());
    const pages: string[][] = [];
    let cur: string[] = [], count = 0;
    for (const p of paras) {
        if (count + p.length > cpp && cur.length > 0) { pages.push(cur); cur = []; count = 0; }
        cur.push(p); count += p.length;
    }
    if (cur.length > 0) pages.push(cur);
    return pages.length > 0 ? pages : [[]];
}

export const NovelView: React.FC<NovelViewProps> = ({
    novel, onGenerate, onDeleteChapter, isLoading, initialStyle,
}) => {
    const [chIdx, setChIdx] = useState(0);
    const [pgIdx, setPgIdx] = useState(0);
    const [sidebar, setSidebar] = useState(true);
    const [fontSize, setFontSize] = useState(19);
    const [mode, setMode] = useState<"dark" | "light">("dark"); // Default Dark
    const [showSettings, setShowSettings] = useState(true); // Default open for settings
    const [style, setStyle] = useState({
        writing_style: initialStyle?.writing_style || "Cinematic, descriptive, and emotionally rich",
        pov: initialStyle?.pov || "Third Person Limited",
        pacing: initialStyle?.pacing || "Balanced",
    });

    const ch = novel[chIdx];
    // Increased characters per page for wider view
    const cpp = fontSize <= 16 ? 3200 : fontSize <= 20 ? 2600 : 2000;
    const pages = useMemo(() => (ch ? splitPages(ch.content, cpp) : [[]]), [ch, cpp]);

    useEffect(() => { if (novel.length > 0) { setChIdx(novel.length - 1); setPgIdx(0); } }, [novel.length]);

    const dark = mode === "dark";
    const pageBg = dark ? "#16161a" : "#fdfaf3";
    const textCol = dark ? "#c5c5ca" : "#2d2a26";

    const turnPage = (dir: "next" | "prev") => {
        if (dir === "next") {
            if (pgIdx < pages.length - 1) setPgIdx(pgIdx + 1);
            else if (chIdx < novel.length - 1) { setChIdx(chIdx + 1); setPgIdx(0); }
        } else {
            if (pgIdx > 0) setPgIdx(pgIdx - 1);
            else if (chIdx > 0) { setChIdx(chIdx - 1); setPgIdx(0); }
        }
    };

    return (
        <div className={cn("flex h-[92vh] w-full transition-colors duration-500", dark ? "bg-[#0a0a0c]" : "bg-[#e5e0d8]")}>
            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=Crimson+Pro:ital,wght@0,400;0,500;0,600;1,400&family=Spectral:ital,wght@0,400;0,500;0,700;1,400&display=swap');
                .book-shadow {
                    box-shadow: 
                        0 1px 2px rgba(0,0,0,0.3), 
                        0 8px 0 -4px ${dark ? '#1e1e24' : '#f4f1ea'}, 
                        0 8px 2px -3px rgba(0,0,0,0.3), 
                        0 16px 0 -8px ${dark ? '#1e1e24' : '#f4f1ea'}, 
                        0 16px 2px -7px rgba(0,0,0,0.3),
                        0 40px 80px -15px rgba(0,0,0,0.5);
                }
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: ${dark ? '#2a2a30' : '#ddd'}; border-radius: 10px; }
            `}</style>

            {/* SIDEBAR */}
            <aside className={cn("flex-shrink-0 border-r transition-all duration-300 flex flex-col",
                dark ? "bg-[#0d0d10] border-white/5" : "bg-[#efede8] border-black/5",
                sidebar ? "w-80" : "w-0 border-r-0 overflow-hidden")}>

                <div className="p-5 flex items-center justify-between border-b border-inherit">
                    <div className="flex items-center gap-2">
                        <BookOpen size={16} className="text-amber-500/60" />
                        <span className="text-[11px] font-bold tracking-[0.2em] uppercase opacity-70">Library</span>
                    </div>
                    <button onClick={() => setSidebar(false)} className="hover:opacity-100 opacity-50"><PanelLeftClose size={18} /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
                    <div className="text-[10px] font-bold uppercase tracking-widest opacity-30 mb-3 px-2">Chapters</div>
                    {novel.map((c, i) => (
                        <div key={i} className="group relative mb-1">
                            <button onClick={() => { setChIdx(i); setPgIdx(0); }}
                                className={cn("w-full text-left px-4 py-3 rounded-xl text-sm transition-all flex items-center gap-3",
                                    i === chIdx ? (dark ? "bg-white/5 text-amber-200" : "bg-white text-stone-900 shadow-sm") : "opacity-40 hover:opacity-100 hover:bg-white/5")}>
                                <span className="font-mono text-[10px] opacity-40">{String(i + 1).padStart(2, '0')}</span>
                                <span className="truncate flex-1">{c.title}</span>
                            </button>
                            {onDeleteChapter && (
                                <button onClick={(e) => { e.stopPropagation(); onDeleteChapter(i); }}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 opacity-0 group-hover:opacity-40 hover:!opacity-100 text-red-400">
                                    <Trash2 size={14} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>

                {/* NARRATIVE STYLE SETTINGS */}
                <div className={cn("border-t border-inherit transition-all", dark ? "bg-white/[0.02]" : "bg-black/[0.02]")}>
                    <button onClick={() => setShowSettings(!showSettings)}
                        className="w-full flex items-center justify-between px-5 py-4 text-[10px] font-bold uppercase tracking-widest opacity-60">
                        <span className="flex items-center gap-2"><Settings size={12} /> Narrative Style</span>
                        {showSettings ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>

                    {showSettings && (
                        <div className="px-5 pb-5 space-y-4">
                            {(["pov", "pacing"] as const).map(k => (
                                <div key={k} className="space-y-1.5">
                                    <label className="text-[9px] uppercase tracking-tighter opacity-40 font-bold">{k}</label>
                                    <input value={style[k]} onChange={e => setStyle({ ...style, [k]: e.target.value })}
                                        className={cn("w-full rounded-lg px-3 py-2 text-xs outline-none border transition-all",
                                            dark ? "bg-black/20 border-white/5 focus:border-amber-500/30" : "bg-white border-black/5")} />
                                </div>
                            ))}
                            <div className="space-y-1.5">
                                <label className="text-[9px] uppercase tracking-tighter opacity-40 font-bold">Writing Style</label>
                                <textarea value={style.writing_style} onChange={e => setStyle({ ...style, writing_style: e.target.value })}
                                    className={cn("w-full rounded-lg px-3 py-2 text-xs outline-none border h-20 resize-none transition-all",
                                        dark ? "bg-black/20 border-white/5 focus:border-amber-500/30" : "bg-white border-black/5")} />
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-inherit">
                    <button onClick={() => onGenerate(style)} disabled={isLoading}
                        className={cn("w-full py-4 rounded-xl text-sm font-bold tracking-tight transition-all flex items-center justify-center gap-2 shadow-lg",
                            dark ? "bg-amber-600 hover:bg-amber-500 text-white shadow-amber-900/20" : "bg-stone-900 hover:bg-stone-800 text-white")}>
                        {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                        {novel.length === 0 ? "Write First Chapter" : "Write Next Chapter"}
                    </button>
                </div>
            </aside>

            {/* MAIN CONTENT AREA */}
            <div className="flex-1 flex flex-col relative min-w-0">
                {/* TOOLBAR */}
                <div className="h-16 flex items-center justify-between px-8">
                    <button onClick={() => setSidebar(true)} className={cn(!sidebar ? "visible" : "invisible")}><PanelLeftOpen size={20} /></button>

                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-white/5 border border-white/5">
                            <button onClick={() => setFontSize(f => Math.max(14, f - 1))} className="opacity-50 hover:opacity-100 p-1"><Minus size={14} /></button>
                            <span className="text-xs font-bold font-mono w-6 text-center">{fontSize}</span>
                            <button onClick={() => setFontSize(f => Math.min(30, f + 1))} className="opacity-50 hover:opacity-100 p-1"><Plus size={14} /></button>
                        </div>
                        <button onClick={() => setMode(mode === "light" ? "dark" : "light")} className="p-2 rounded-full hover:bg-white/5 transition-colors">
                            {mode === "light" ? <Moon size={20} className="text-stone-600" /> : <Sun size={20} className="text-amber-400" />}
                        </button>
                    </div>
                </div>

                {/* THE BOOK AREA - Maximize width here */}
                <div className="flex-1 flex items-center justify-center overflow-hidden">
                    {ch ? (
                        <div className="relative w-full max-w-[1000px] h-full flex flex-col">
                            {/* THE PAPER BODY */}
                            <div className="flex-1 relative book-shadow rounded-sm flex flex-col overflow-hidden" style={{ backgroundColor: pageBg }}>

                                {/* SPINE SHADOW (The physical fold) */}
                                <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-black/20 to-transparent pointer-events-none z-10" />
                                <div className="absolute inset-y-0 left-0 w-[1px] bg-white/5 z-10" />

                                <div className="flex-1 overflow-y-auto px-12 md:px-24 py-20 custom-scrollbar">
                                    {pgIdx === 0 && (
                                        <div className="text-center mb-20">
                                            <div className="flex items-center justify-center gap-4 mb-6 opacity-20">
                                                <div className="h-px w-12 bg-current" />
                                                <span className="text-[10px] tracking-[0.6em] uppercase font-bold">Chapter {ch.chapter_number}</span>
                                                <div className="h-px w-12 bg-current" />
                                            </div>
                                            <h1 className="text-4xl md:text-6xl font-serif text-stone-100"
                                                style={{ fontFamily: "'Spectral', serif", fontWeight: 500, color: dark ? '#e5e5e7' : '#1c1917' }}>
                                                {ch.title}
                                            </h1>
                                        </div>
                                    )}

                                    <div className="max-w-none mx-auto">
                                        {pages[pgIdx].map((para, i) => {
                                            const isFirst = pgIdx === 0 && i === 0;
                                            return (
                                                <p key={i}
                                                    className="mb-6"
                                                    style={{
                                                        fontSize: `${fontSize}px`,
                                                        lineHeight: 1.85,
                                                        fontFamily: "'Crimson Pro', serif",
                                                        color: textCol,
                                                        textAlign: "justify",
                                                        textIndent: isFirst ? "0" : "2em"
                                                    }}>
                                                    {isFirst ? (
                                                        <>
                                                            <span className="float-left text-7xl mr-4 mt-2 font-serif leading-[0.7] opacity-80"
                                                                style={{ color: dark ? '#fbbf24' : '#1a1a1a' }}>
                                                                {para.trim()[0]}
                                                            </span>
                                                            {para.trim().slice(1)}
                                                        </>
                                                    ) : para}
                                                </p>
                                            );
                                        })}
                                    </div>

                                    <div className="h-24" />
                                </div>

                                {/* BOOK FOOTER */}
                                <div className={cn("h-16 flex items-center justify-between px-12 border-t text-[10px] font-bold tracking-widest uppercase opacity-30",
                                    dark ? "border-white/5" : "border-black/5")}>
                                    <span className="truncate max-w-[200px]">{ch.title}</span>
                                    <div className="flex items-center gap-4">
                                        <div className="w-32 h-[1px] bg-current opacity-20 relative">
                                            <div className="absolute inset-y-0 left-0 bg-current transition-all" style={{ width: `${((pgIdx + 1) / pages.length) * 100}%` }} />
                                        </div>
                                        <span>{pgIdx + 1} / {pages.length}</span>
                                    </div>
                                </div>
                            </div>

                            {/* NAVIGATION OVERLAYS (Invisible click zones for fast reading) */}
                            <button onClick={() => turnPage("prev")}
                                className="absolute -left-20 inset-y-0 w-20 flex items-center justify-center opacity-0 hover:opacity-40 transition-opacity disabled:hidden"
                                disabled={pgIdx === 0 && chIdx === 0}>
                                <ChevronLeft size={48} strokeWidth={1} />
                            </button>
                            <button onClick={() => turnPage("next")}
                                className="absolute -right-20 inset-y-0 w-20 flex items-center justify-center opacity-0 hover:opacity-40 transition-opacity disabled:hidden"
                                disabled={pgIdx === pages.length - 1 && chIdx === novel.length - 1}>
                                <ChevronRight size={48} strokeWidth={1} />
                            </button>
                        </div>
                    ) : (
                        <div className="text-center max-w-md">
                            <PenLine size={64} className="mx-auto mb-8 opacity-10" strokeWidth={0.5} />
                            <h2 className="text-3xl font-serif italic mb-4 opacity-70" style={{ fontFamily: "'Spectral', serif" }}>A blank page awaits.</h2>
                            <p className="text-sm opacity-40 mb-10 leading-relaxed">Set your narrative preferences in the sidebar and begin your chronicle.</p>
                            <button onClick={() => onGenerate(style)} className="px-10 py-4 bg-amber-600 text-white rounded-full text-sm font-bold hover:bg-amber-500 transition-all shadow-xl shadow-amber-900/20">
                                Start Writing
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}; 