"use client";

import React, { useEffect, useState } from "react";
import {
    Sparkles, BookOpen, Loader2, Trash2, ChevronLeft, ChevronRight, ChevronUp, ChevronDown,
    BookMarked, ZoomIn, X, RotateCcw, Edit2, Send, Pause, Play, Square, AlertCircle
} from "lucide-react";
import { ComicChapter } from "../types";

interface ComicViewProps {
    comics: ComicChapter[];
    isComicLoading: boolean;
    onGenerate: () => void;
    onRegenerate: (id: string) => void;
    onRegeneratePanel: (id: string, idx: number, prompt: string) => void;
    onFetch: () => void;
    onDelete: (id: string) => void;
    onMove: (id: string, dir: "up" | "down") => void;
    onPause: () => void;
    onResume: () => void;
    onCancel: () => void;
    generationStatus: {
        status: "idle" | "running" | "paused" | "completed" | "failed" | "generation_started";
        current_page: number;
        total_pages: number;
        error?: string;
    };
}

const cn = (...c: Array<string | false | undefined>) => c.filter(Boolean).join(" ");

/* ─────────── Position Maps ─────────── */
const NARRATOR_POSITIONS = [
    "top-3 left-3",
    "top-3 right-3",
    "bottom-20 left-3",
    "top-1/2 -translate-y-1/2 left-3",
];

const NARRATOR_ROTATIONS = [
    "-rotate-[1.5deg]",
    "rotate-[1deg]",
    "rotate-[2deg]",
    "-rotate-[1deg]",
];

const DIALOGUE_POSITIONS = [
    {
        wrap: "bottom-8 left-6",
        rotation: "rotate-[1.5deg]",
        tail: "left-6",
        tailInner: "left-[26px]",
        tailSide: "bottom" as const,
    },
    {
        wrap: "bottom-8 right-6",
        rotation: "-rotate-[1deg]",
        tail: "right-6",
        tailInner: "right-[26px]",
        tailSide: "bottom" as const,
    },
    {
        wrap: "top-16 right-6",
        rotation: "rotate-[1deg]",
        tail: "right-6",
        tailInner: "right-[26px]",
        tailSide: "top" as const,
    },
    {
        wrap: "top-16 left-6",
        rotation: "-rotate-[1.5deg]",
        tail: "left-6",
        tailInner: "left-[26px]",
        tailSide: "top" as const,
    },
    {
        wrap: "top-1/2 -translate-y-1/2 right-6",
        rotation: "rotate-[2deg]",
        tail: "right-6",
        tailInner: "right-[26px]",
        tailSide: "bottom" as const,
    },
    {
        wrap: "top-1/2 -translate-y-1/2 left-6",
        rotation: "-rotate-[2deg]",
        tail: "left-6",
        tailInner: "left-[26px]",
        tailSide: "bottom" as const,
    },
];

/* ─────────── Shared Text Overlay (used in page view + reader) ─────────── */
const PanelTextOverlays: React.FC<{
    panel: any;
    index: number;
    size?: "sm" | "lg";
}> = ({ panel, index, size = "lg" }) => {
    const narratorPos = NARRATOR_POSITIONS[index % NARRATOR_POSITIONS.length];
    const narratorRot = NARRATOR_ROTATIONS[index % NARRATOR_ROTATIONS.length];
    let dialogueConfig = DIALOGUE_POSITIONS[index % DIALOGUE_POSITIONS.length];

    const hasNarrator = !!panel.narrator_bridge;
    const hasDialogue = !!panel.dialogue;

    if (hasNarrator && hasDialogue) {
        const nBottom = narratorPos.includes("bottom");
        const nLeft = narratorPos.includes("left") && !narratorPos.includes("right");
        const dBottom = dialogueConfig.wrap.includes("bottom");
        const dLeft = dialogueConfig.wrap.includes("left") && !dialogueConfig.wrap.includes("right");
        if (nBottom === dBottom && nLeft === dLeft) {
            dialogueConfig = nLeft ? DIALOGUE_POSITIONS[1] : DIALOGUE_POSITIONS[0];
        }
    }

    const isSm = size === "sm";

    return (
        <>
            {hasNarrator && (
                <div className={cn("absolute max-w-[42%] z-30 pointer-events-none", narratorPos)}>
                    <div
                        className={cn(
                            "bg-yellow-100 border-black",
                            isSm
                                ? "border-[2px] px-2 py-1 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]"
                                : "border-[3px] px-3 py-2 shadow-[5px_5px_0px_0px_rgba(0,0,0,1)]",
                            narratorRot
                        )}
                    >
                        <p
                            className={cn(
                                "font-black uppercase tracking-[0.2em] text-yellow-800/60 mb-0.5",
                                isSm ? "text-[6px]" : "text-[7px]"
                            )}
                        >
                            Narrator
                        </p>
                        <p
                            className={cn(
                                "font-bold text-black italic leading-snug",
                                isSm ? "text-[8px]" : "text-[11px]"
                            )}
                            style={{ fontFamily: "'Inter', sans-serif" }}
                        >
                            {panel.narrator_bridge}
                        </p>
                    </div>
                </div>
            )}

            {hasDialogue && (
                <div className={cn("absolute max-w-[50%] z-30 pointer-events-none", dialogueConfig.wrap)}>
                    <div
                        className={cn(
                            "relative bg-white border-black rounded-[20px]",
                            isSm
                                ? "border-[2px] px-2.5 py-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,0.8)]"
                                : "border-[3px] px-4 py-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]",
                            dialogueConfig.rotation
                        )}
                    >
                        {dialogueConfig.tailSide === "bottom" && (
                            <>
                                <div
                                    className={cn(
                                        "absolute w-0 h-0 border-l-transparent border-r-transparent border-t-black",
                                        isSm
                                            ? "-bottom-[10px] border-l-[8px] border-r-[8px] border-t-[10px]"
                                            : "-bottom-[14px] border-l-[12px] border-r-[12px] border-t-[14px]",
                                        dialogueConfig.tail
                                    )}
                                />
                                <div
                                    className={cn(
                                        "absolute w-0 h-0 z-10 border-l-transparent border-r-transparent border-t-white",
                                        isSm
                                            ? "-bottom-[7px] border-l-[6px] border-r-[6px] border-t-[8px]"
                                            : "-bottom-[10px] border-l-[10px] border-r-[10px] border-t-[11px]",
                                        dialogueConfig.tailInner
                                    )}
                                />
                            </>
                        )}
                        {dialogueConfig.tailSide === "top" && (
                            <>
                                <div
                                    className={cn(
                                        "absolute w-0 h-0 border-l-transparent border-r-transparent border-b-black",
                                        isSm
                                            ? "-top-[10px] border-l-[8px] border-r-[8px] border-b-[10px]"
                                            : "-top-[14px] border-l-[12px] border-r-[12px] border-b-[14px]",
                                        dialogueConfig.tail
                                    )}
                                />
                                <div
                                    className={cn(
                                        "absolute w-0 h-0 z-10 border-l-transparent border-r-transparent border-b-white",
                                        isSm
                                            ? "-top-[7px] border-l-[6px] border-r-[6px] border-b-[8px]"
                                            : "-top-[10px] border-l-[10px] border-r-[10px] border-b-[11px]",
                                        dialogueConfig.tailInner
                                    )}
                                />
                            </>
                        )}
                        {panel.speaker && (
                            <p
                                className={cn(
                                    "font-black text-indigo-600 uppercase tracking-widest pb-1 border-b-2 border-black/10 leading-none mb-1",
                                    isSm ? "text-[7px] mb-0.5" : "text-[10px] mb-1.5"
                                )}
                            >
                                {panel.speaker}
                            </p>
                        )}
                        <p
                            className={cn("font-bold text-black leading-tight", isSm ? "text-[9px]" : "text-sm")}
                            style={{ fontFamily: "'Bangers', 'Comic Sans MS', cursive", letterSpacing: "0.03em" }}
                        >
                            {panel.dialogue}
                        </p>
                    </div>
                </div>
            )}
        </>
    );
};

/* ─────────── Panel Aspect Classifier ─────────── */
type PanelShape = "landscape" | "portrait" | "square";

const classifyShape = (ratio: number): PanelShape => {
    if (ratio < 0.75) return "landscape";
    if (ratio > 1.2) return "portrait";
    return "square";
};

/* ─────────── Comic Page Layout Engine ─────────── */
interface PagePanel {
    panel: any;
    originalIndex: number;
    ratio: number;
    shape: PanelShape;
}

interface PageRow {
    panels: PagePanel[];
    layout: "full" | "half" | "third" | "two-one" | "one-two";
}

const buildPageRows = (panels: PagePanel[]): PageRow[] => {
    const rows: PageRow[] = [];
    let i = 0;

    while (i < panels.length) {
        const remaining = panels.length - i;
        const p = panels[i];

        // landscape always takes full row
        if (p.shape === "landscape") {
            rows.push({ panels: [p], layout: "full" });
            i++;
            continue;
        }

        // last panel always full
        if (remaining === 1) {
            rows.push({ panels: [p], layout: "full" });
            i++;
            continue;
        }

        const next = panels[i + 1];

        // two portraits side by side
        if (p.shape === "portrait" && next.shape === "portrait") {
            rows.push({ panels: [p, next], layout: "half" });
            i += 2;
            continue;
        }

        // portrait + square
        if (p.shape === "portrait" && next.shape === "square") {
            if (remaining >= 3) {
                const third = panels[i + 2];
                if (third.shape === "square") {
                    rows.push({ panels: [p, next, third], layout: "two-one" });
                    i += 3;
                    continue;
                }
            }
            rows.push({ panels: [p, next], layout: "half" });
            i += 2;
            continue;
        }

        // square + portrait
        if (p.shape === "square" && next.shape === "portrait") {
            if (remaining >= 3) {
                const third = panels[i + 2];
                if (third.shape === "square") {
                    rows.push({ panels: [p, next, third], layout: "one-two" });
                    i += 3;
                    continue;
                }
            }
            rows.push({ panels: [p, next], layout: "half" });
            i += 2;
            continue;
        }

        // two squares
        if (p.shape === "square" && next.shape === "square") {
            if (remaining >= 3) {
                const third = panels[i + 2];
                if (third.shape === "square") {
                    rows.push({ panels: [p, next, third], layout: "third" });
                    i += 3;
                    continue;
                }
            }
            rows.push({ panels: [p, next], layout: "half" });
            i += 2;
            continue;
        }

        // fallback: full width
        rows.push({ panels: [p], layout: "full" });
        i++;
    }

    return rows;
};

/* ─────────── Single Comic Panel in Page ─────────── */
const ComicPagePanel: React.FC<{
    pagePanel: PagePanel;
    onClick: () => void;
    showOverlays?: boolean;
    overlaySize?: "sm" | "lg";
}> = ({ pagePanel, onClick, showOverlays = true, overlaySize = "lg" }) => {
    const [loaded, setLoaded] = useState(false);
    const { panel, originalIndex, ratio } = pagePanel;

    return (
        <div
            onClick={onClick}
            className="group relative overflow-hidden border-[3px] border-black bg-zinc-900 cursor-pointer flex-1"
            style={{ minWidth: 0 }}
        >
            {/* Placeholder skeleton */}
            {!loaded && (
                <div
                    className="w-full animate-pulse bg-zinc-800 relative"
                    style={{ paddingBottom: `${(Math.min(Math.max(ratio, 0.4), 2.0) * 100).toFixed(1)}%` }}
                >
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Loader2 className="w-4 h-4 text-white/20 animate-spin" />
                    </div>
                </div>
            )}

            <img
                src={panel?.image_url || `https://via.placeholder.com/1024?text=Panel+${originalIndex + 1}`}
                alt={panel?.visual_description || `Panel ${originalIndex + 1}`}
                className={cn("block w-full h-auto", loaded ? "" : "hidden")}
                loading="lazy"
                onLoad={() => setLoaded(true)}
                onError={(e) => {
                    (e.target as HTMLImageElement).src =
                        `https://via.placeholder.com/1024x768?text=Panel+${originalIndex + 1}`;
                    setLoaded(true);
                }}
            />

            {loaded && (
                <>
                    {/* Halftone texture */}
                    <div
                        className="absolute inset-0 opacity-[0.06] mix-blend-multiply pointer-events-none z-10"
                        style={{
                            backgroundImage: "radial-gradient(circle, #000 1px, transparent 1px)",
                            backgroundSize: "3px 3px",
                        }}
                    />

                    {/* Panel number badge */}
                    <div className="absolute top-2 left-2 z-30 w-6 h-6 bg-black border-2 border-yellow-400 flex items-center justify-center">
                        <span className="text-[9px] font-black text-yellow-400">{originalIndex + 1}</span>
                    </div>

                    {/* Zoom hint */}
                    <div className="absolute top-2 right-2 z-30 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="p-1 bg-black/80 border border-white/20">
                            <ZoomIn className="w-2.5 h-2.5 text-white/60" />
                        </div>
                    </div>

                    {/* Hover tint */}
                    <div className="absolute inset-0 z-20 bg-indigo-500/0 group-hover:bg-indigo-500/10 transition-all duration-200 pointer-events-none" />

                    {/* Text overlays */}
                    {showOverlays && (
                        <PanelTextOverlays panel={panel} index={originalIndex} size={overlaySize} />
                    )}

                    {/* Description on hover */}
                    {panel?.visual_description && (
                        <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/90 via-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none z-40">
                            <p className="text-[8px] text-white/70 line-clamp-2 italic">
                                {panel.visual_description}
                            </p>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

/* ─────────── Comic Page View ─────────── */
const ComicPageView: React.FC<{
    panels: any[];
    onPanelClick: () => void;
    compact?: boolean;
}> = ({ panels, onPanelClick, compact = false }) => {
    const [pagePanels, setPagePanels] = useState<PagePanel[]>([]);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        if (!panels.length) { setPagePanels([]); setReady(true); return; }

        let cancelled = false;
        let loaded = 0;
        const ratios: number[] = new Array(panels.length).fill(1);

        const finish = () => {
            if (cancelled) return;
            const result: PagePanel[] = panels.map((p, i) => ({
                panel: p,
                originalIndex: i,
                ratio: ratios[i],
                shape: classifyShape(ratios[i]),
            }));
            setPagePanels(result);
            setReady(true);
        };

        panels.forEach((p, i) => {
            const src = p?.image_url;
            if (!src) { loaded++; if (loaded === panels.length) finish(); return; }
            const img = new window.Image();
            img.onload = () => {
                ratios[i] = img.naturalHeight / img.naturalWidth;
                loaded++;
                if (loaded === panels.length) finish();
            };
            img.onerror = () => { loaded++; if (loaded === panels.length) finish(); };
            img.src = src;
        });

        const timeout = setTimeout(() => { if (!cancelled) finish(); }, 5000);
        return () => { cancelled = true; clearTimeout(timeout); };
    }, [panels]);

    if (!ready) {
        return (
            <div className="flex items-center justify-center py-16">
                <div className="text-center space-y-3">
                    <Loader2 className="w-5 h-5 text-indigo-400 animate-spin mx-auto" />
                    <p className="text-[9px] text-white/30 uppercase tracking-widest">
                        Composing page...
                    </p>
                </div>
            </div>
        );
    }

    const rows = buildPageRows(pagePanels);
    const gap = compact ? "gap-[3px]" : "gap-[4px]";
    const outerGap = compact ? "gap-[3px]" : "gap-[4px]";
    const outerPad = compact ? "p-[3px]" : "p-[4px]";

    return (
        <div className={cn("flex flex-col", outerGap, outerPad, "bg-black")}>
            {rows.map((row, rowIdx) => {
                const isFull = row.panels.length === 1;
                const isHalf = row.layout === "half";
                const isThird = row.layout === "third";
                const isTwoOne = row.layout === "two-one";
                const isOneTwo = row.layout === "one-two";

                return (
                    <div key={rowIdx} className={cn("flex", gap)}>
                        {/* Full width */}
                        {isFull && (
                            <ComicPagePanel
                                pagePanel={row.panels[0]}
                                onClick={onPanelClick}
                                overlaySize={compact ? "sm" : "lg"}
                            />
                        )}

                        {/* Two equal */}
                        {isHalf &&
                            row.panels.map((pp) => (
                                <ComicPagePanel
                                    key={pp.originalIndex}
                                    pagePanel={pp}
                                    onClick={onPanelClick}
                                    overlaySize="sm"
                                />
                            ))}

                        {/* Three equal */}
                        {isThird &&
                            row.panels.map((pp) => (
                                <ComicPagePanel
                                    key={pp.originalIndex}
                                    pagePanel={pp}
                                    onClick={onPanelClick}
                                    overlaySize="sm"
                                />
                            ))}

                        {/* Portrait + 2 squares stacked */}
                        {isTwoOne && (
                            <>
                                <div className="flex-[1.4] flex flex-col">
                                    <ComicPagePanel
                                        pagePanel={row.panels[0]}
                                        onClick={onPanelClick}
                                        overlaySize="sm"
                                    />
                                </div>
                                <div className={cn("flex flex-col flex-1", gap)}>
                                    <ComicPagePanel
                                        pagePanel={row.panels[1]}
                                        onClick={onPanelClick}
                                        overlaySize="sm"
                                    />
                                    <ComicPagePanel
                                        pagePanel={row.panels[2]}
                                        onClick={onPanelClick}
                                        overlaySize="sm"
                                    />
                                </div>
                            </>
                        )}

                        {/* Square + portrait */}
                        {isOneTwo && (
                            <>
                                <div className={cn("flex flex-col flex-1", gap)}>
                                    <ComicPagePanel
                                        pagePanel={row.panels[0]}
                                        onClick={onPanelClick}
                                        overlaySize="sm"
                                    />
                                    <ComicPagePanel
                                        pagePanel={row.panels[2]}
                                        onClick={onPanelClick}
                                        overlaySize="sm"
                                    />
                                </div>
                                <div className="flex-[1.4] flex flex-col">
                                    <ComicPagePanel
                                        pagePanel={row.panels[1]}
                                        onClick={onPanelClick}
                                        overlaySize="sm"
                                    />
                                </div>
                            </>
                        )}
                    </div>
                );
            })}
        </div>
    );
};

/* ─────────── Library Masonry (preview cards only) ─────────── */
const useBalancedMasonry = (
    items: any[],
    columnCount: number,
    imageKey: string = "image_url"
) => {
    const [columns, setColumns] = useState<any[][]>([]);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        if (!items.length) { setColumns([]); setReady(true); return; }
        let cancelled = false;
        const ratios: number[] = new Array(items.length).fill(1);
        let loaded = 0;

        const distribute = () => {
            if (cancelled) return;
            const effectiveCols = Math.min(columnCount, items.length);
            const cols: any[][] = Array.from({ length: effectiveCols }, () => []);
            const colHeights: number[] = new Array(effectiveCols).fill(0);
            const clampedRatios = ratios.map(r => Math.min(Math.max(r, 0.5), 1.8));

            items.forEach((item, i) => {
                const shortestCol = colHeights.indexOf(Math.min(...colHeights));
                cols[shortestCol].push({ ...item, _originalIndex: i, _ratio: clampedRatios[i] });
                colHeights[shortestCol] += clampedRatios[i];
            });

            cols.forEach(col => col.sort((a: any, b: any) => a._originalIndex - b._originalIndex));
            setColumns(cols);
            setReady(true);
        };

        items.forEach((item, i) => {
            const src = item[imageKey];
            if (!src) { loaded++; if (loaded === items.length) distribute(); return; }
            const img = new Image();
            img.onload = () => {
                ratios[i] = img.naturalHeight / img.naturalWidth;
                loaded++;
                if (loaded === items.length) distribute();
            };
            img.onerror = () => { loaded++; if (loaded === items.length) distribute(); };
            img.src = src;
        });

        const timeout = setTimeout(() => { if (!cancelled) distribute(); }, 4000);
        return () => { cancelled = true; clearTimeout(timeout); };
    }, [items, columnCount, imageKey]);

    return { columns, ready };
};

/* ─────────── Chapter Card (Library) ─────────── */
const ChapterCard: React.FC<{
    chapter: ComicChapter;
    chapterIdx: number;
    onOpen: () => void;
    onRegenerate: (id: string) => void;
    onDelete: (id: string) => void;
    onMove: (id: string, dir: "up" | "down") => void;
    isLoading: boolean;
}> = ({ chapter, chapterIdx, onOpen, onRegenerate, onDelete, onMove, isLoading }) => {
    const coverPanel = chapter.panels[0];
    const previewPanels = chapter.panels.slice(1, 4);
    const [coverStatus, setCoverStatus] = useState<"loading" | "done">("loading");

    return (
        <div
            className="group cursor-pointer mb-5 animate-in fade-in slide-in-from-bottom-4 duration-700"
            style={{ animationDelay: `${chapterIdx * 80}ms` }}
            onClick={onOpen}
        >
            <div className="relative border-[3px] border-black bg-black overflow-hidden">
                {/* Cover image */}
                <div className="relative overflow-hidden">
                    {coverStatus === "loading" && (
                        <div className="w-full relative bg-zinc-800 animate-pulse" style={{ paddingBottom: "56%" }}>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <BookOpen className="w-6 h-6 text-white/10" />
                            </div>
                        </div>
                    )}
                    <img
                        src={coverPanel?.image_url || "https://via.placeholder.com/800x480?text=Chapter+Cover"}
                        alt={chapter.chapter_title}
                        className={cn(
                            "w-full h-auto block transition-all duration-700 group-hover:scale-105",
                            coverStatus === "loading" ? "hidden" : ""
                        )}
                        style={{ maxHeight: "280px", objectFit: "cover" }}
                        onLoad={(e) => {
                            setCoverStatus("done");
                        }}
                        onError={(e) => {
                            (e.target as HTMLImageElement).src =
                                "https://via.placeholder.com/800x480?text=Chapter+Cover";
                            setCoverStatus("done");
                        }}
                    />

                    {coverStatus === "done" && (
                        <>
                            <div
                                className="absolute inset-0 opacity-10 mix-blend-multiply pointer-events-none"
                                style={{
                                    backgroundImage: "radial-gradient(circle, #000 1px, transparent 1px)",
                                    backgroundSize: "3px 3px",
                                }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />

                            {/* Chapter badge */}
                            <div className="absolute top-3 left-3 z-20">
                                <div className="px-3 py-1 bg-yellow-400 border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] -rotate-2 flex items-center gap-2">
                                    <div className="flex flex-col gap-0.5">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); onMove(chapter._id, "up"); }}
                                            className="p-0.5 hover:bg-black/10 rounded transition-colors"
                                        >
                                            <ChevronUp className="w-2.5 h-2.5 text-black" />
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); onMove(chapter._id, "down"); }}
                                            className="p-0.5 hover:bg-black/10 rounded transition-colors"
                                        >
                                            <ChevronDown className="w-2.5 h-2.5 text-black" />
                                        </button>
                                    </div>
                                    <span
                                        className="text-xs font-black text-black uppercase tracking-wider"
                                        style={{ fontFamily: "'Bangers', cursive" }}
                                    >
                                        Ch. {chapterIdx + 1}
                                    </span>
                                </div>
                            </div>

                            <div className="absolute top-3 right-3 z-20 px-2 py-0.5 bg-black/80 border border-white/20">
                                <span className="text-[9px] font-mono text-white/60 font-bold">
                                    {chapter.panels.length} PANELS
                                </span>
                            </div>

                            <div className="absolute bottom-0 left-0 right-0 p-4 z-20">
                                <h2
                                    className="text-xl font-black text-white leading-tight"
                                    style={{
                                        fontFamily: "'Bangers', 'Impact', cursive",
                                        letterSpacing: "0.04em",
                                        textShadow: "2px 2px 0px rgba(99,102,241,0.6)",
                                    }}
                                >
                                    {chapter.chapter_title}
                                </h2>
                            </div>

                            {/* Hover overlay */}
                            <div className="absolute inset-0 bg-indigo-600/0 group-hover:bg-indigo-600/20 transition-all duration-300 flex items-center justify-center pointer-events-none">
                                <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 scale-90 group-hover:scale-100">
                                    <div className="px-4 py-2 bg-black/80 border-2 border-indigo-400">
                                        <span className="text-xs font-black text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
                                            <BookMarked className="w-3.5 h-3.5" /> Open
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Preview strip */}
                {previewPanels.length > 0 && (
                    <div className="grid grid-cols-3 gap-[2px] bg-black">
                        {previewPanels.map((p, i) => (
                            <div key={i} className="overflow-hidden relative aspect-[4/3]">
                                <img
                                    src={p.image_url || `https://via.placeholder.com/300?text=${i + 2}`}
                                    alt={`Preview ${i + 2}`}
                                    className="w-full h-full object-cover opacity-70 group-hover:opacity-90 transition-opacity"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src =
                                            `https://via.placeholder.com/300?text=Panel+${i + 2}`;
                                    }}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="border-l-[3px] border-r-[3px] border-b-[3px] border-black bg-zinc-900 px-3 py-2 flex items-center justify-between">
                <span className="text-[9px] font-mono text-white/30">
                    {new Date(chapter.timestamp).toLocaleDateString()}
                </span>
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <button
                        onClick={() => onRegenerate(chapter._id)}
                        disabled={isLoading}
                        className="p-1.5 rounded text-white/30 hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors disabled:opacity-30"
                    >
                        <RotateCcw className="w-3 h-3" />
                    </button>
                    <button
                        onClick={() => onDelete(chapter._id)}
                        className="p-1.5 rounded text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                        <Trash2 className="w-3 h-3" />
                    </button>
                </div>
            </div>
        </div>
    );
};

/* ─────────── Library Masonry Grid ─────────── */
const LibraryMasonry: React.FC<{
    comics: ComicChapter[];
    onOpen: (chapter: ComicChapter, index: number) => void;
    onRegenerate: (id: string) => void;
    onDelete: (id: string) => void;
    onMove: (id: string, dir: "up" | "down") => void;
    isLoading: boolean;
}> = ({ comics, onOpen, onRegenerate, onDelete, onMove, isLoading }) => {
    const [colCount, setColCount] = useState(3);
    const containerRef = React.useRef<HTMLDivElement>(null);

    useEffect(() => {
        const update = () => {
            const w = containerRef.current?.offsetWidth || window.innerWidth;
            if (w < 640) setColCount(1);
            else if (w < 1024) setColCount(2);
            else setColCount(3);
        };
        update();
        window.addEventListener("resize", update);
        return () => window.removeEventListener("resize", update);
    }, []);

    const cols: { chapter: ComicChapter; origIdx: number }[][] =
        Array.from({ length: colCount }, () => []);
    const heights = new Array(colCount).fill(0);
    comics.forEach((ch, i) => {
        const shortest = heights.indexOf(Math.min(...heights));
        cols[shortest].push({ chapter: ch, origIdx: i });
        heights[shortest] += 1 + ch.panels.length * 0.1;
    });

    return (
        <div ref={containerRef} className="flex gap-5">
            {cols.map((col, colIdx) => (
                <div key={colIdx} className="flex-1 flex flex-col">
                    {col.map(({ chapter, origIdx }) => (
                        <ChapterCard
                            key={chapter._id}
                            chapter={chapter}
                            chapterIdx={origIdx}
                            onOpen={() => onOpen(chapter, origIdx)}
                            onRegenerate={onRegenerate}
                            onDelete={onDelete}
                            onMove={onMove}
                            isLoading={isLoading}
                        />
                    ))}
                </div>
            ))}
        </div>
    );
};

/* ─────────── Chapter Detail View ─────────── */
const ChapterDetail: React.FC<{
    chapter: ComicChapter;
    chapterIdx: number;
    onBack: () => void;
    onRead: () => void;
    onRegenerate: (id: string) => void;
    onRegeneratePanel: (id: string, idx: number, prompt: string) => void;
    onDelete: (id: string) => void;
    isComicLoading: boolean;
}> = ({ chapter, chapterIdx, onBack, onRead, onRegenerate, onDelete, isComicLoading }) => (
    <div className="flex-1 overflow-auto bg-[#0a0a0c]">
        <div className="max-w-3xl mx-auto px-4 md:px-6 py-6 pb-24">
            {/* Back button */}
            <button
                onClick={onBack}
                className="flex items-center gap-1.5 text-[11px] font-bold text-white/40 hover:text-white/80 transition-colors mb-6 group"
            >
                <ChevronLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
                Back to Library
            </button>

            {/* Chapter header */}
            <div className="flex items-start md:items-center justify-between flex-col md:flex-row gap-3 mb-5">
                <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex-shrink-0 px-3 py-1 bg-yellow-400 border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] -rotate-1">
                        <span
                            className="text-xs font-black text-black uppercase tracking-wider"
                            style={{ fontFamily: "'Bangers', cursive" }}
                        >
                            Ch. {chapterIdx + 1}
                        </span>
                    </div>
                    <h1
                        className="text-2xl md:text-3xl font-black text-white truncate"
                        style={{
                            fontFamily: "'Bangers', 'Impact', cursive",
                            letterSpacing: "0.04em",
                            textShadow: "2px 2px 0px rgba(99,102,241,0.5)",
                        }}
                    >
                        {chapter.chapter_title}
                    </h1>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                        onClick={onRead}
                        className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold transition-all active:scale-95 shadow-lg shadow-indigo-500/20"
                    >
                        <BookMarked className="w-3 h-3" /> Read
                    </button>
                    <button
                        onClick={() => onRegenerate(chapter._id)}
                        disabled={isComicLoading}
                        className="flex items-center gap-1 px-2.5 py-2 bg-white/5 hover:bg-indigo-600 border border-white/10 hover:border-indigo-500 text-white/50 hover:text-white text-[11px] font-bold transition-all disabled:opacity-40"
                    >
                        {isComicLoading
                            ? <Loader2 className="w-3 h-3 animate-spin" />
                            : <RotateCcw className="w-3 h-3" />}
                        Regen
                    </button>
                    <button
                        onClick={() => { onDelete(chapter._id); onBack(); }}
                        className="p-1.5 text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                        <Trash2 className="w-3 h-3" />
                    </button>
                </div>
            </div>

            {/* ── Comic Page Frame ── */}
            <div className="bg-[#1a1a1f] border-[3px] border-black shadow-[0_20px_60px_rgba(0,0,0,0.6)] overflow-hidden">
                {/* Page inner paper */}
                <div className="bg-[#f5f0e8] p-[6px] md:p-[8px]">
                    {/* Page title banner */}
                    <div className="mb-[4px] px-3 py-1.5 bg-black flex items-center justify-between">
                        <span
                            className="text-[10px] font-black text-yellow-400 uppercase tracking-[0.15em]"
                            style={{ fontFamily: "'Bangers', cursive" }}
                        >
                            {chapter.chapter_title}
                        </span>
                        <span className="text-[8px] font-mono text-white/30">
                            {chapter.panels.length} PANELS
                        </span>
                    </div>

                    {/* Panels */}
                    <ComicPageView
                        panels={chapter.panels}
                        onPanelClick={onRead}
                        compact={false}
                    />

                    {/* Page footer */}
                    <div className="mt-[4px] px-3 py-1.5 bg-black flex items-center justify-between">
                        <span className="text-[8px] font-mono text-white/20">
                            Ch. {chapterIdx + 1}
                        </span>
                        <button
                            onClick={onRead}
                            className="text-[9px] font-black text-indigo-400 hover:text-indigo-300 uppercase tracking-widest transition-colors flex items-center gap-1 group"
                        >
                            Read Chapter
                            <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

/* ─────────── Full-Screen Reader ─────────── */
const ComicReader: React.FC<{
    chapter: ComicChapter;
    isComicLoading: boolean;
    onRegeneratePanel: (id: string, idx: number, prompt: string) => void;
    onClose: () => void;
}> = ({ chapter, isComicLoading, onRegeneratePanel, onClose }) => {
    const [currentPanel, setCurrentPanel] = useState(0);
    const [isEditing, setIsEditing] = useState(false);
    const [editedPrompt, setEditedPrompt] = useState("");
    const total = chapter.panels.length;
    const panel = chapter.panels[currentPanel];

    const prev = () => { setCurrentPanel(p => Math.max(0, p - 1)); setIsEditing(false); };
    const next = () => { setCurrentPanel(p => Math.min(total - 1, p + 1)); setIsEditing(false); };

    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (isEditing) return;
            if (e.key === "ArrowRight" || e.key === "ArrowDown") next();
            if (e.key === "ArrowLeft" || e.key === "ArrowUp") prev();
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [isEditing, currentPanel]);

    useEffect(() => {
        if (panel) { setEditedPrompt(panel.visual_description || ""); setIsEditing(false); }
    }, [currentPanel]);

    const handleRegen = () => {
        if (!panel) return;
        onRegeneratePanel(chapter._id, currentPanel, editedPrompt);
        setIsEditing(false);
    };

    if (!panel) {
        return (
            <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center gap-4">
                <p className="text-white/40 text-sm">No panels found.</p>
                <button
                    onClick={onClose}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs transition-colors"
                >
                    Close
                </button>
            </div>
        );
    }

    const narratorPos = NARRATOR_POSITIONS[currentPanel % NARRATOR_POSITIONS.length];
    const narratorRot = NARRATOR_ROTATIONS[currentPanel % NARRATOR_ROTATIONS.length];
    let dialogueConfig = DIALOGUE_POSITIONS[currentPanel % DIALOGUE_POSITIONS.length];
    const hasNarrator = !!panel.narrator_bridge;
    const hasDialogue = !!panel.dialogue;

    if (hasNarrator && hasDialogue) {
        const nBottom = narratorPos.includes("bottom");
        const nLeft = narratorPos.includes("left") && !narratorPos.includes("right");
        const dBottom = dialogueConfig.wrap.includes("bottom");
        const dLeft = dialogueConfig.wrap.includes("left") && !dialogueConfig.wrap.includes("right");
        if (nBottom === dBottom && nLeft === dLeft) {
            dialogueConfig = nLeft ? DIALOGUE_POSITIONS[1] : DIALOGUE_POSITIONS[0];
        }
    }

    return (
        <div className="fixed inset-0 z-50 bg-[#0a0a0c] flex flex-col">
            {/* Top bar */}
            <div className="h-11 bg-black border-b border-white/10 flex items-center justify-between px-4 flex-shrink-0 z-40">
                <div className="flex items-center gap-2.5">
                    <button
                        onClick={onClose}
                        className="p-1.5 hover:bg-white/10 transition-colors"
                    >
                        <X className="w-4 h-4 text-white/60" />
                    </button>
                    <div className="w-px h-4 bg-white/10" />
                    <span
                        className="text-sm font-bold text-white/70"
                        style={{ fontFamily: "'Bangers', cursive", letterSpacing: "0.05em" }}
                    >
                        {chapter.chapter_title}
                    </span>
                </div>

                {/* Progress dots */}
                <div className="flex items-center gap-1 overflow-hidden max-w-[40%]">
                    {chapter.panels.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => setCurrentPanel(i)}
                            className={cn(
                                "flex-shrink-0 h-1.5 rounded-full transition-all duration-300",
                                i === currentPanel
                                    ? "w-5 bg-indigo-500"
                                    : i < currentPanel
                                        ? "w-1.5 bg-white/40"
                                        : "w-1.5 bg-white/15"
                            )}
                        />
                    ))}
                </div>

                <span className="text-[10px] font-mono text-white/30">
                    {currentPanel + 1} / {total}
                </span>
            </div>

            {/* Panel display */}
            <div className="flex-1 flex items-center justify-center relative overflow-hidden">
                {/* Prev */}
                <button
                    onClick={prev}
                    disabled={currentPanel === 0}
                    className="absolute left-3 z-40 p-3 bg-black/80 border border-white/10 text-white/60 hover:text-white hover:border-indigo-500/50 disabled:opacity-20 disabled:cursor-not-allowed transition-all"
                >
                    <ChevronLeft className="w-5 h-5" />
                </button>

                {/* Image + overlays */}
                <div className="relative border-[4px] border-black overflow-hidden shadow-[0_0_80px_rgba(0,0,0,0.9)]">
                    <img
                        src={panel.image_url || `https://via.placeholder.com/1024?text=Panel+${currentPanel + 1}`}
                        alt={panel.visual_description || `Panel ${currentPanel + 1}`}
                        className="block max-h-[calc(100vh-15rem)] max-w-[calc(100vw-8rem)] w-auto h-auto"
                        onError={(e) => {
                            (e.target as HTMLImageElement).src =
                                `https://via.placeholder.com/1024x768?text=Panel+${currentPanel + 1}`;
                        }}
                    />

                    {/* Halftone */}
                    <div
                        className="absolute inset-0 opacity-[0.04] mix-blend-multiply pointer-events-none"
                        style={{
                            backgroundImage: "radial-gradient(circle, #000 1px, transparent 1px)",
                            backgroundSize: "4px 4px",
                        }}
                    />

                    {/* Panel number */}
                    <div className="absolute top-3 left-3 z-30 w-8 h-8 bg-black border-2 border-yellow-400 flex items-center justify-center">
                        <span className="text-[11px] font-black text-yellow-400">{currentPanel + 1}</span>
                    </div>

                    {/* Narrator */}
                    {hasNarrator && (
                        <div className={cn("absolute max-w-[42%] z-30 pointer-events-none", narratorPos)}>
                            <div className={cn(
                                "bg-yellow-100 border-[3px] border-black px-3 py-2",
                                "shadow-[5px_5px_0px_0px_rgba(0,0,0,1)]",
                                narratorRot
                            )}>
                                <p className="text-[7px] font-black uppercase tracking-[0.2em] text-yellow-800/60 mb-0.5">
                                    Narrator
                                </p>
                                <p
                                    className="text-[11px] font-bold text-black italic leading-snug"
                                    style={{ fontFamily: "'Inter', sans-serif" }}
                                >
                                    {panel.narrator_bridge}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Speech bubble */}
                    {hasDialogue && (
                        <div className={cn("absolute max-w-[50%] z-30 pointer-events-none", dialogueConfig.wrap)}>
                            <div className={cn(
                                "relative bg-white border-[3px] border-black px-4 py-3",
                                "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]",
                                "rounded-[20px]",
                                dialogueConfig.rotation
                            )}>
                                {dialogueConfig.tailSide === "bottom" && (
                                    <>
                                        <div className={cn(
                                            "absolute -bottom-[14px] w-0 h-0",
                                            "border-l-[12px] border-r-[12px] border-t-[14px]",
                                            "border-l-transparent border-r-transparent border-t-black",
                                            dialogueConfig.tail
                                        )} />
                                        <div className={cn(
                                            "absolute -bottom-[10px] w-0 h-0 z-10",
                                            "border-l-[10px] border-r-[10px] border-t-[11px]",
                                            "border-l-transparent border-r-transparent border-t-white",
                                            dialogueConfig.tailInner
                                        )} />
                                    </>
                                )}
                                {dialogueConfig.tailSide === "top" && (
                                    <>
                                        <div className={cn(
                                            "absolute -top-[14px] w-0 h-0",
                                            "border-l-[12px] border-r-[12px] border-b-[14px]",
                                            "border-l-transparent border-r-transparent border-b-black",
                                            dialogueConfig.tail
                                        )} />
                                        <div className={cn(
                                            "absolute -top-[10px] w-0 h-0 z-10",
                                            "border-l-[10px] border-r-[10px] border-b-[11px]",
                                            "border-l-transparent border-r-transparent border-b-white",
                                            dialogueConfig.tailInner
                                        )} />
                                    </>
                                )}
                                {panel.speaker && (
                                    <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1.5 pb-1 border-b-2 border-black/10 leading-none">
                                        {panel.speaker}
                                    </p>
                                )}
                                <p
                                    className="text-sm font-bold text-black leading-tight"
                                    style={{
                                        fontFamily: "'Bangers', 'Comic Sans MS', cursive",
                                        letterSpacing: "0.03em",
                                    }}
                                >
                                    {panel.dialogue}
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Next */}
                <button
                    onClick={next}
                    disabled={currentPanel === total - 1}
                    className="absolute right-3 z-40 p-3 bg-black/80 border border-white/10 text-white/60 hover:text-white hover:border-indigo-500/50 disabled:opacity-20 disabled:cursor-not-allowed transition-all"
                >
                    <ChevronRight className="w-5 h-5" />
                </button>
            </div>

            {/* Prompt edit bar */}
            <div className="min-h-[44px] bg-black/90 border-t border-white/[0.06] flex items-center px-5 flex-shrink-0">
                {isEditing ? (
                    <div className="w-full flex items-center gap-2 py-1.5">
                        <textarea
                            value={editedPrompt}
                            onChange={(e) => setEditedPrompt(e.target.value)}
                            autoFocus
                            className="flex-1 bg-white/5 border border-indigo-500/30 px-3 py-1.5 text-[11px] text-white/80 focus:outline-none focus:border-indigo-500 resize-none h-9"
                        />
                        <button
                            onClick={handleRegen}
                            disabled={isComicLoading || !editedPrompt.trim()}
                            className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50 transition-all flex-shrink-0"
                        >
                            {isComicLoading
                                ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                : <Send className="w-3.5 h-3.5" />}
                        </button>
                        <button
                            onClick={() => setIsEditing(false)}
                            className="p-2 bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all flex-shrink-0"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </div>
                ) : (
                    <div className="w-full flex items-center gap-3">
                        <p className="flex-1 text-[9px] text-white/25 italic line-clamp-1">
                            {panel.visual_description}
                        </p>
                        <button
                            onClick={() => setIsEditing(true)}
                            className="flex-shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all text-[10px] font-bold"
                        >
                            <Edit2 className="w-3 h-3" /> Edit Prompt
                        </button>
                    </div>
                )}
            </div>

            {/* Thumbnail strip */}
            <div className="h-16 bg-black border-t border-white/10 flex items-center gap-1.5 px-3 overflow-x-auto flex-shrink-0 scrollbar-none">
                {chapter.panels.map((p, i) => (
                    <button
                        key={i}
                        onClick={() => setCurrentPanel(i)}
                        className={cn(
                            "flex-shrink-0 h-11 overflow-hidden border-2 transition-all duration-200",
                            i === currentPanel
                                ? "border-indigo-500 scale-105 shadow-lg shadow-indigo-500/30"
                                : "border-transparent opacity-40 hover:opacity-70 hover:border-white/20"
                        )}
                    >
                        <img
                            src={p.image_url || `https://via.placeholder.com/80?text=${i + 1}`}
                            alt={`Panel ${i + 1}`}
                            className="h-full w-auto object-cover"
                        />
                    </button>
                ))}
            </div>
        </div>
    );
};

/* ─────────── Main ComicView ─────────── */
const ComicView: React.FC<ComicViewProps> = ({
    comics,
    isComicLoading,
    onGenerate,
    onRegenerate,
    onRegeneratePanel,
    onFetch,
    onDelete,
    onMove,
    onPause,
    onResume,
    onCancel,
    generationStatus,
}) => {
    const [selectedChapter, setSelectedChapter] = useState<{
        chapter: ComicChapter;
        index: number;
    } | null>(null);
    const [readingChapter, setReadingChapter] = useState<ComicChapter | null>(null);
    const [viewTab, setViewTab] = useState<"story" | "memory">("story");

    useEffect(() => { onFetch(); }, []);

    const { storyList, memoryList } = React.useMemo(() => {
        const story = comics.filter(
            c => c.type !== "memory_comic" && c.storyboard?.type !== "memory_comic"
        );
        const memory = comics.filter(
            c => c.type === "memory_comic" || c.storyboard?.type === "memory_comic"
        );
        return { storyList: story, memoryList: memory };
    }, [comics]);

    const activeList = viewTab === "story" ? storyList : memoryList;

    return (
        <>
            {readingChapter && (
                <ComicReader
                    chapter={readingChapter}
                    isComicLoading={isComicLoading}
                    onRegeneratePanel={onRegeneratePanel}
                    onClose={() => setReadingChapter(null)}
                />
            )}

            <div className="flex-1 flex flex-col min-h-0 h-full bg-[#0a0a0c]">
                {/* Header */}
                <header className="h-12 border-b border-white/[0.05] px-4 flex items-center justify-between flex-shrink-0 bg-[#0a0a0c]/90 backdrop-blur-md sticky top-0 z-20">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                                <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                            </div>
                            <div className="hidden sm:flex">
                                <h2
                                    className="text-xs font-semibold text-white/90"
                                    style={{ fontFamily: "'Bangers', cursive", letterSpacing: "0.05em" }}
                                >
                                    {viewTab === "story" ? "Story Chronicles" : "Memory Visuals"}
                                </h2>
                                <p className="text-[8px] text-white/25 uppercase tracking-widest font-bold">
                                    {activeList.length}{" "}
                                    {viewTab === "story" ? "Chapter" : "Visual"}
                                    {activeList.length !== 1 ? "s" : ""}
                                </p>
                            </div>
                        </div>

                        <div className="h-4 w-px bg-white/10 mx-1" />

                        <div className="flex items-center bg-black/40 border border-white/5 rounded-md p-0.5">
                            <button
                                onClick={() => setViewTab("story")}
                                className={cn(
                                    "px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition-all",
                                    viewTab === "story"
                                        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                                        : "text-white/30 hover:text-white/60"
                                )}
                            >
                                Story
                            </button>
                            <button
                                onClick={() => setViewTab("memory")}
                                className={cn(
                                    "px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition-all",
                                    viewTab === "memory"
                                        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                                        : "text-white/30 hover:text-white/60"
                                )}
                            >
                                Memories
                            </button>
                        </div>
                    </div>

                    <button
                        onClick={onGenerate}
                        disabled={isComicLoading}
                        className="flex items-center gap-1.5 px-3 py-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-[11px] font-bold transition-all active:scale-95"
                    >
                        {isComicLoading
                            ? <Loader2 className="w-3 h-3 animate-spin" />
                            : <Sparkles className="w-3 h-3" />}
                        Generate
                    </button>
                </header>

                {/* Generation status bar */}
                {generationStatus.status !== "idle" && (
                    <div className="mx-5 my-2 p-3 bg-indigo-950/40 border border-indigo-500/30 rounded-lg flex items-center justify-between gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
                        <div className="flex items-center gap-3 flex-1">
                            <div className="relative">
                                {generationStatus.status === "running" ? (
                                    <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
                                ) : generationStatus.status === "paused" ? (
                                    <Pause className="w-5 h-5 text-amber-400" />
                                ) : generationStatus.status === "failed" ? (
                                    <AlertCircle className="w-5 h-5 text-red-500" />
                                ) : (
                                    <Sparkles className="w-5 h-5 text-green-400" />
                                )}
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                                        {generationStatus.status === "running"
                                            ? "Generating Comic..."
                                            : generationStatus.status === "paused"
                                                ? "Generation Paused"
                                                : generationStatus.status === "completed"
                                                    ? "Generation Complete"
                                                    : generationStatus.status === "failed"
                                                        ? "Generation Failed"
                                                        : "Initializing..."}
                                    </span>
                                    <span className="text-[10px] font-mono text-indigo-400">
                                        {generationStatus.current_page} / {generationStatus.total_pages} Pages
                                    </span>
                                </div>
                                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                    <div
                                        className={cn(
                                            "h-full transition-all duration-1000 ease-out rounded-full",
                                            generationStatus.status === "failed"
                                                ? "bg-red-500"
                                                : "bg-indigo-500"
                                        )}
                                        style={{
                                            width: `${(generationStatus.current_page / Math.max(1, generationStatus.total_pages)) * 100}%`,
                                        }}
                                    />
                                </div>
                                {generationStatus.error && (
                                    <p className="text-[9px] text-red-400/80 mt-1 line-clamp-1">
                                        {generationStatus.error}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            {generationStatus.status === "running" && (
                                <button
                                    onClick={onPause}
                                    className="p-1.5 bg-white/5 hover:bg-white/10 rounded-md text-white/60 hover:text-white transition-colors"
                                    title="Pause"
                                >
                                    <Pause className="w-4 h-4" />
                                </button>
                            )}
                            {generationStatus.status === "paused" && (
                                <button
                                    onClick={onResume}
                                    className="p-1.5 bg-indigo-600/20 hover:bg-indigo-600/40 rounded-md text-indigo-400 hover:text-white transition-colors"
                                    title="Resume"
                                >
                                    <Play className="w-4 h-4" />
                                </button>
                            )}
                            {(generationStatus.status === "running" ||
                                generationStatus.status === "paused") && (
                                    <button
                                        onClick={onCancel}
                                        className="p-1.5 bg-white/5 hover:bg-red-500/20 rounded-md text-white/60 hover:text-red-400 transition-colors"
                                        title="Cancel"
                                    >
                                        <Square className="w-4 h-4" />
                                    </button>
                                )}
                            {(generationStatus.status === "completed" ||
                                generationStatus.status === "failed") && (
                                    <button
                                        onClick={() => onCancel()}
                                        className="p-1.5 bg-white/5 hover:bg-white/10 rounded-md text-white/60 hover:text-white transition-colors"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                )}
                        </div>
                    </div>
                )}

                {/* Main content */}
                <div className="flex-1 overflow-y-auto scroll-smooth">
                    {/* Library view */}
                    {!selectedChapter && (
                        <>
                            {activeList.length === 0 && !isComicLoading && (
                                <div className="min-h-[400px] flex flex-col items-center justify-center text-center px-6">
                                    <div className="relative w-36 h-36 mb-6">
                                        {[...Array(3)].map((_, i) => (
                                            <div
                                                key={i}
                                                className="absolute inset-0 border-2 border-white/10 bg-white/[0.02]"
                                                style={{
                                                    transform: `rotate(${(i - 1) * 6}deg) translate(${(i - 1) * 5}px, ${(i - 1) * 3}px)`,
                                                }}
                                            />
                                        ))}
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <BookOpen className="w-10 h-10 text-white/10" />
                                        </div>
                                    </div>
                                    <h3
                                        className="text-lg font-bold text-white/60 mb-2"
                                        style={{ fontFamily: "'Bangers', cursive" }}
                                    >
                                        No Chapters Yet
                                    </h3>
                                    <p className="text-xs text-white/30 max-w-xs leading-relaxed mb-5">
                                        Generate your first chapter to bring your story to life.
                                    </p>
                                    <button
                                        onClick={onGenerate}
                                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all active:scale-95"
                                    >
                                        <Sparkles className="w-3.5 h-3.5" /> Generate First Chapter
                                    </button>
                                </div>
                            )}

                            {comics.length > 0 && (
                                <div className="max-w-4xl mx-auto px-4 md:px-6 py-6 pb-20">
                                    <LibraryMasonry
                                        comics={activeList}
                                        onOpen={(ch, idx) => {
                                            const origIdx = comics.findIndex(c => c._id === ch._id);
                                            setSelectedChapter({ chapter: ch, index: origIdx });
                                        }}
                                        onRegenerate={onRegenerate}
                                        onDelete={onDelete}
                                        onMove={onMove}
                                        isLoading={isComicLoading}
                                    />
                                </div>
                            )}
                        </>
                    )}

                    {/* Chapter detail view */}
                    {selectedChapter && (
                        <ChapterDetail
                            chapter={selectedChapter.chapter}
                            chapterIdx={selectedChapter.index}
                            onBack={() => setSelectedChapter(null)}
                            onRead={() => setReadingChapter(selectedChapter.chapter)}
                            onRegenerate={onRegenerate}
                            onRegeneratePanel={onRegeneratePanel}
                            onDelete={(id) => { onDelete(id); setSelectedChapter(null); }}
                            isComicLoading={isComicLoading}
                        />
                    )}

                    {/* Loading state */}
                    {isComicLoading && comics.length === 0 && (
                        <div className="py-16 flex flex-col items-center justify-center gap-4">
                            <div className="grid grid-cols-3 gap-1 w-40 h-28 border-2 border-white/20 p-1">
                                {[...Array(6)].map((_, i) => (
                                    <div
                                        key={i}
                                        className="bg-white/[0.03] animate-pulse border border-white/[0.06]"
                                        style={{ animationDelay: `${i * 150}ms` }}
                                    />
                                ))}
                            </div>
                            <div className="text-center space-y-1">
                                <p
                                    className="text-xs font-black text-white/70"
                                    style={{ fontFamily: "'Bangers', cursive" }}
                                >
                                    Crafting Storyboard...
                                </p>
                                <p className="text-[9px] text-white/30">
                                    Synthesizing narrative into panels
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default ComicView;