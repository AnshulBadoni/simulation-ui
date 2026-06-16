"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
    Plus, Play, BookOpen, ChevronRight, ChevronLeft, Star, Clock,
    Bookmark, TrendingUp, Sparkles, Heart, Eye, ArrowRight
} from "lucide-react";

/* ─── Types ─── */
interface Story {
    id?: string;
    _id?: string;
    name: string;
    description?: string;
    theme?: string;
    cover_image_url?: string;
    image?: string;
    sceneCount?: number;
    updatedAt?: string;
    author?: string;
    rating?: number;
    year?: number;
    readers?: number;
}

interface HeroProps {
    stories: Story[];
    featuredId: string;
    featured: Story;
    setSelectedStoryId: (id: any) => void;
    setIsCreateStoryOpen: (open: boolean) => void;
    getImageUrl: (url: string | undefined) => string;
}

/* ─── Helpers ─── */
const cn = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(" ");

const sid = (story: Story) => story.id || story._id;

const seedProgress = (s: Story, fallback = 34) => {
    const str = String(sid(s) ?? s.name ?? "x");
    return (str.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 72) + 10;
};

const genres = ["All", "Fantasy", "Sci-Fi", "Romance", "Thriller", "Horror", "Mystery", "Drama"];

/* ─────────────────────────────────────────────────────── */
/*                    MAIN COMPONENT                       */
/* ─────────────────────────────────────────────────────── */
const CinematicLibrary: React.FC<HeroProps> = ({
    stories,
    featuredId,
    featured,
    setSelectedStoryId,
    setIsCreateStoryOpen,
    getImageUrl,
}) => {
    const [activeGenre, setActiveGenre] = useState("All");
    const [phoneHover, setPhoneHover] = useState(false);
    const [coverLoaded, setCoverLoaded] = useState(false);
    const [scrollY, setScrollY] = useState(0);
    const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
    const heroRef = useRef<HTMLDivElement>(null);
    const shelfRef = useRef<HTMLDivElement>(null);
    const trendingRef = useRef<HTMLDivElement>(null);

    // Parallax scroll
    useEffect(() => {
        const onScroll = () => setScrollY(window.scrollY);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    // Reset cover loaded on change
    useEffect(() => {
        setCoverLoaded(false);
    }, [featuredId]);

    const handleMouseMove = useCallback((e: React.MouseEvent) => {
        if (!heroRef.current) return;
        const rect = heroRef.current.getBoundingClientRect();
        setMousePos({
            x: (e.clientX - rect.left) / rect.width,
            y: (e.clientY - rect.top) / rect.height,
        });
    }, []);

    const scrollShelf = (dir: "left" | "right", ref: React.RefObject<HTMLDivElement | null>) => {
        ref.current?.scrollBy({ left: dir === "left" ? -400 : 400, behavior: "smooth" });
    };

    const otherStories = stories.filter((s) => sid(s) !== featuredId);
    const progress = seedProgress(featured);

    return (
        <div className="min-h-screen bg-[#08080c] text-white selection:bg-indigo-500/30 overflow-x-hidden">

            {/* ══════════ NAV ══════════ */}
            <header className="sticky top-0 z-50 bg-[#08080c]/60 backdrop-blur-2xl border-b border-white/[0.04]">
                <div className="max-w-[1440px] mx-auto px-6 lg:px-12 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-8">
                        <a href="#" className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                                <BookOpen className="w-4 h-4 text-white" />
                            </div>
                            <span className="text-base font-bold tracking-tight hidden sm:block">Narrativa</span>
                        </a>
                        <nav className="hidden lg:flex items-center gap-1">
                            {["Home", "Library", "Explore", "Collections"].map((t, i) => (
                                <button
                                    key={t}
                                    className={cn(
                                        "px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors",
                                        i === 0 ? "text-white bg-white/[0.07]" : "text-zinc-500 hover:text-zinc-300"
                                    )}
                                >
                                    {t}
                                </button>
                            ))}
                        </nav>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setIsCreateStoryOpen(true)}
                            className="h-9 px-4 rounded-xl bg-white text-zinc-900 text-[13px] font-semibold hover:bg-zinc-100 transition-colors active:scale-[0.97] flex items-center gap-1.5"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Create</span>
                        </button>
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-400 to-fuchsia-500 ring-2 ring-white/10 cursor-pointer" />
                    </div>
                </div>
            </header>

            {/* ══════════ HERO ══════════ */}
            <section
                ref={heroRef}
                onMouseMove={handleMouseMove}
                className="relative min-h-[90vh] flex items-center overflow-hidden"
            >
                {/* ── BG layers ── */}
                <div className="absolute inset-0 pointer-events-none">
                    {/* Blurred cover bleed */}
                    {(featured.cover_image_url || featured.image) && (
                        <div className="absolute inset-0 opacity-[0.08]">
                            <img
                                src={getImageUrl(featured.cover_image_url || featured.image)}
                                alt=""
                                aria-hidden
                                className="w-full h-full object-cover blur-[100px] scale-150"
                            />
                        </div>
                    )}
                    {/* Radial accents */}
                    <div
                        className="absolute w-[800px] h-[800px] rounded-full opacity-[0.06] blur-[120px]"
                        style={{
                            background: "radial-gradient(circle, #6366f1, transparent 70%)",
                            left: `${mousePos.x * 30}%`,
                            top: `${mousePos.y * 20 - 10}%`,
                            transition: "left 1.5s ease-out, top 1.5s ease-out",
                        }}
                    />
                    <div className="absolute -bottom-40 -right-40 w-[600px] h-[600px] rounded-full bg-fuchsia-600/[0.04] blur-[100px]" />
                    {/* Dot grid */}
                    <div
                        className="absolute inset-0 opacity-[0.025]"
                        style={{
                            backgroundImage: "radial-gradient(rgba(255,255,255,0.3) 1px, transparent 1px)",
                            backgroundSize: "24px 24px",
                        }}
                    />
                </div>

                <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 lg:px-12 py-16 lg:py-0">
                    <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_280px] gap-10 lg:gap-8 items-center">

                        {/* ── LEFT: Details ── */}
                        <div className="order-2 lg:order-1 max-w-[480px] mx-auto lg:mx-0 text-center lg:text-left">
                            {/* Badge */}
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.06] mb-6">
                                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                                <span className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                                    Featured
                                </span>
                            </div>

                            {/* Genre tags */}
                            <div className="flex items-center justify-center lg:justify-start gap-2 mb-4">
                                {[featured.theme || "Fiction", "Interactive"].map((tag) => (
                                    <span
                                        key={tag}
                                        className="px-2.5 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06] text-[11px] font-medium text-zinc-400 uppercase tracking-wider"
                                    >
                                        {tag}
                                    </span>
                                ))}
                                <span className="text-xs text-zinc-600">
                                    {featured.year || new Date().getFullYear()}
                                </span>
                            </div>

                            {/* Title */}
                            <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-[-0.04em] leading-[1.05] text-white">
                                {featured.name}
                            </h1>

                            {/* Author */}
                            <p className="mt-3 text-base text-zinc-500">
                                by <span className="text-zinc-300 font-medium">{featured.author || "Unknown Author"}</span>
                            </p>

                            {/* Rating */}
                            <div className="flex items-center justify-center lg:justify-start gap-3 mt-4">
                                <div className="flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map((s) => (
                                        <Star
                                            key={s}
                                            className={cn(
                                                "w-3.5 h-3.5",
                                                s <= (featured.rating || 4)
                                                    ? "text-amber-400 fill-amber-400"
                                                    : "text-zinc-700"
                                            )}
                                        />
                                    ))}
                                </div>
                                <span className="text-sm text-zinc-400 font-medium">
                                    {featured.rating || 4.2}
                                </span>
                                <span className="w-1 h-1 rounded-full bg-zinc-700" />
                                <span className="text-sm text-zinc-500">
                                    {featured.readers || "2.4k"} readers
                                </span>
                            </div>

                            {/* Synopsis */}
                            <p className="mt-6 text-[15px] leading-relaxed text-zinc-500 line-clamp-3">
                                {featured.description || "An immersive interactive narrative where your choices shape the story. Each chapter unfolds uniquely based on the paths you choose to take."}
                            </p>

                            {/* Progress */}
                            <div className="mt-8 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.05]">
                                <div className="flex items-center justify-between text-xs mb-2">
                                    <span className="text-zinc-400 flex items-center gap-1.5">
                                        <Clock className="w-3.5 h-3.5" />
                                        Chapter 3 of {featured.sceneCount || 12}
                                    </span>
                                    <span className="text-zinc-300 font-semibold">{progress}%</span>
                                </div>
                                <div className="h-1.5 w-full bg-white/[0.06] rounded-full overflow-hidden">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-1000"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                            </div>

                            {/* CTA */}
                            <div className="flex items-center justify-center lg:justify-start gap-3 mt-8">
                                <button
                                    onClick={() => setSelectedStoryId(featuredId)}
                                    className="h-12 px-7 rounded-2xl bg-white text-zinc-900 text-[15px] font-semibold hover:bg-zinc-100 transition-all active:scale-[0.97] flex items-center gap-2.5 shadow-2xl shadow-white/10"
                                >
                                    <Play className="w-4.5 h-4.5 fill-zinc-900" />
                                    Read Now
                                </button>
                                <button className="h-12 px-5 rounded-2xl bg-white/[0.05] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-300 text-[15px] font-medium transition-all active:scale-[0.97] flex items-center gap-2">
                                    <Bookmark className="w-4 h-4" />
                                    Save
                                </button>
                                <button className="h-12 w-12 rounded-2xl bg-white/[0.05] hover:bg-white/[0.08] border border-white/[0.08] flex items-center justify-center text-zinc-400 transition-all active:scale-[0.97]">
                                    <Heart className="w-4.5 h-4.5" />
                                </button>
                            </div>

                            {/* Stats counters */}
                            <div className="grid grid-cols-3 gap-4 mt-8">
                                {[
                                    { label: "Chapters", value: featured.sceneCount || 12, icon: BookOpen },
                                    { label: "Readers", value: "2.4k", icon: Eye },
                                    { label: "Rating", value: featured.rating || 4.2, icon: Star },
                                ].map((stat) => (
                                    <div key={stat.label} className="text-center lg:text-left">
                                        <div className="flex items-center justify-center lg:justify-start gap-1.5 mb-1">
                                            <stat.icon className="w-3 h-3 text-zinc-600" />
                                            <span className="text-[11px] text-zinc-600 uppercase tracking-wider font-medium">
                                                {stat.label}
                                            </span>
                                        </div>
                                        <p className="text-xl font-bold text-white tracking-tight">{stat.value}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* ── CENTER: Phone ── */}
                        <div className="order-1 lg:order-2 flex justify-center">
                            <div
                                className="relative"
                                onMouseEnter={() => setPhoneHover(true)}
                                onMouseLeave={() => setPhoneHover(false)}
                                style={{
                                    transform: `perspective(1200px) rotateY(${(mousePos.x - 0.5) * (phoneHover ? 4 : 0)}deg) rotateX(${(mousePos.y - 0.5) * (phoneHover ? -3 : 0)}deg)`,
                                    transition: "transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)",
                                }}
                            >
                                {/* Phone glow */}
                                <div
                                    className="absolute -inset-20 rounded-full opacity-[0.12] blur-[80px] transition-opacity duration-700 pointer-events-none"
                                    style={{
                                        background: "radial-gradient(circle, #6366f1 0%, transparent 60%)",
                                        opacity: phoneHover ? 0.18 : 0.08,
                                    }}
                                />

                                {/* Reflection on surface */}
                                <div className="absolute -bottom-12 left-[15%] right-[15%] h-24 pointer-events-none">
                                    {(featured.cover_image_url || featured.image) && (
                                        <img
                                            src={getImageUrl(featured.cover_image_url || featured.image)}
                                            alt=""
                                            aria-hidden
                                            className="w-full h-full object-cover object-top scale-y-[-1] opacity-[0.06] blur-md rounded-xl"
                                        />
                                    )}
                                </div>

                                {/* Device frame */}
                                <div
                                    className="relative w-[280px] sm:w-[300px] lg:w-[320px]"
                                    style={{
                                        borderRadius: "54px",
                                        background: "linear-gradient(145deg, #2a2a2e 0%, #1a1a1e 50%, #2a2a2e 100%)",
                                        padding: "3px",
                                        boxShadow: `
                                            0 0 0 0.5px rgba(255,255,255,0.1),
                                            inset 0 1px 0 rgba(255,255,255,0.06),
                                            inset 0 -1px 0 rgba(0,0,0,0.3),
                                            0 60px 100px -30px rgba(0,0,0,0.7)
                                        `,
                                    }}
                                >
                                    {/* Titanium edge highlight */}
                                    <div
                                        className="absolute inset-0 rounded-[54px] pointer-events-none"
                                        style={{
                                            background: "linear-gradient(165deg, rgba(255,255,255,0.08) 0%, transparent 30%, transparent 70%, rgba(255,255,255,0.03) 100%)",
                                        }}
                                    />

                                    {/* Screen */}
                                    <div className="relative overflow-hidden bg-black rounded-[51px]">
                                        {/* Dynamic Island */}
                                        <div className="absolute top-0 left-0 right-0 z-40 flex justify-center pt-[11px]">
                                            <div
                                                className="w-[124px] h-[36px] bg-black rounded-full relative"
                                                style={{ boxShadow: "0 0 0 0.5px rgba(255,255,255,0.05)" }}
                                            >
                                                <div
                                                    className="absolute right-[22px] top-1/2 -translate-y-1/2 w-[11px] h-[11px] rounded-full bg-[#080808]"
                                                    style={{ boxShadow: "inset 0 0 2px rgba(255,255,255,0.06), inset 0 0 6px rgba(0,0,0,1)" }}
                                                />
                                            </div>
                                        </div>

                                        <div className="relative aspect-[9/19.5]">
                                            {/* Cover */}
                                            <div className="absolute inset-0">
                                                {(featured.cover_image_url || featured.image) ? (
                                                    <>
                                                        {/* Blur placeholder */}
                                                        <div className={cn(
                                                            "absolute inset-0 transition-opacity duration-500",
                                                            coverLoaded ? "opacity-0" : "opacity-100"
                                                        )}>
                                                            <div className="w-full h-full bg-zinc-900 animate-pulse" />
                                                        </div>
                                                        <img
                                                            src={getImageUrl(featured.cover_image_url || featured.image)}
                                                            alt={featured.name}
                                                            className={cn(
                                                                "w-full h-full object-cover transition-all duration-700",
                                                                coverLoaded ? "opacity-100 scale-100" : "opacity-0 scale-105"
                                                            )}
                                                            onLoad={() => setCoverLoaded(true)}
                                                        />
                                                    </>
                                                ) : (
                                                    <div className="w-full h-full bg-zinc-900 flex items-center justify-center">
                                                        <span className="text-8xl font-bold text-zinc-800/50">
                                                            {featured.name?.charAt(0)}
                                                        </span>
                                                    </div>
                                                )}

                                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                                            </div>

                                            {/* Status bar */}
                                            <div className="absolute top-0 left-0 right-0 z-30 px-8 pt-[15px] flex items-center justify-between">
                                                <span className="text-[14px] font-semibold text-white/90 tabular-nums">
                                                    9:41
                                                </span>
                                                <div className="flex items-center gap-[6px]">
                                                    <svg width="17" height="12" viewBox="0 0 17 12" fill="none">
                                                        <rect x="0" y="7.5" width="3" height="4.5" rx="0.7" fill="white" />
                                                        <rect x="4.5" y="5" width="3" height="7" rx="0.7" fill="white" />
                                                        <rect x="9" y="2" width="3" height="10" rx="0.7" fill="white" />
                                                        <rect x="13.5" y="0" width="3" height="12" rx="0.7" fill="white" opacity="0.35" />
                                                    </svg>
                                                    <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
                                                        <path d="M8 9.8a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" fill="white" />
                                                        <path d="M4.8 7.8c1.6-1.7 4.8-1.7 6.4 0" stroke="white" strokeWidth="1.3" strokeLinecap="round" fill="none" />
                                                        <path d="M2 5c3.2-3.2 8.8-3.2 12 0" stroke="white" strokeWidth="1.3" strokeLinecap="round" fill="none" />
                                                    </svg>
                                                    <div className="flex items-center">
                                                        <div className="w-[24px] h-[12px] rounded-[3.5px] border-[1.3px] border-white p-[1.5px]">
                                                            <div className="h-full w-[72%] bg-white rounded-[1.5px]" />
                                                        </div>
                                                        <div className="w-[1.5px] h-[5px] bg-white/50 rounded-r-full ml-[1px]" />
                                                    </div>
                                                </div>
                                            </div>

                                            {/* In-phone bottom */}
                                            <div className="absolute bottom-0 left-0 right-0 z-20 p-5 pb-4">
                                                {featured.theme && (
                                                    <span className="text-[10px] font-semibold text-white/50 uppercase tracking-widest">
                                                        {featured.theme}
                                                    </span>
                                                )}
                                                <h2 className="text-[20px] font-bold text-white leading-tight tracking-tight mt-1">
                                                    {featured.name}
                                                </h2>
                                                <p className="text-[11px] text-white/35 mt-1 line-clamp-2 leading-relaxed">
                                                    {featured.description || "An interactive story."}
                                                </p>

                                                <div className="mt-3 mb-1">
                                                    <div className="h-[2.5px] w-full bg-white/10 rounded-full">
                                                        <div
                                                            className="h-full rounded-full bg-white transition-all duration-1000"
                                                            style={{ width: `${progress}%` }}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="flex gap-2 mt-3">
                                                    <button
                                                        onClick={() => setSelectedStoryId(featuredId)}
                                                        className="flex-1 h-[46px] rounded-[14px] bg-white text-black text-[15px] font-semibold flex items-center justify-center gap-2 active:opacity-70"
                                                    >
                                                        <Play className="w-4 h-4 fill-black" />
                                                        Continue
                                                    </button>
                                                    <button className="h-[46px] w-[46px] rounded-[14px] bg-white/10 flex items-center justify-center text-white/60 active:opacity-70">
                                                        <Bookmark className="w-[18px] h-[18px]" />
                                                    </button>
                                                </div>

                                                {/* Home indicator */}
                                                <div className="flex justify-center mt-4">
                                                    <div className="w-[134px] h-[5px] rounded-full bg-white/25" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Side buttons */}
                                    <div className="absolute -right-[1.5px] top-[112px] w-[2.5px] h-[64px] bg-[#2c2c2e] rounded-r-[1px]" />
                                    <div className="absolute -left-[1.5px] top-[92px] w-[2.5px] h-[28px] bg-[#2c2c2e] rounded-l-[1px]" />
                                    <div className="absolute -left-[1.5px] top-[130px] w-[2.5px] h-[52px] bg-[#2c2c2e] rounded-l-[1px]" />
                                    <div className="absolute -left-[1.5px] top-[190px] w-[2.5px] h-[52px] bg-[#2c2c2e] rounded-l-[1px]" />
                                </div>
                            </div>
                        </div>

                        {/* ── RIGHT: Mini selector ── */}
                        <div className="order-3 hidden lg:block">
                            <div className="flex flex-col items-center">
                                <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest mb-4">
                                    Up Next
                                </p>
                                <div className="flex flex-col gap-3 max-h-[520px] overflow-y-auto pr-2 scrollbar-none">
                                    {stories.slice(0, 8).map((story, i) => {
                                        const storyId = sid(story);
                                        const isActive = storyId === featuredId;
                                        const hasImg = story.cover_image_url || story.image;

                                        return (
                                            <button
                                                key={String(storyId)}
                                                onClick={() => storyId && setSelectedStoryId(storyId)}
                                                className={cn(
                                                    "group relative flex-shrink-0 w-[200px] flex items-center gap-3 p-2 rounded-2xl border transition-all duration-300 text-left",
                                                    isActive
                                                        ? "bg-white/[0.06] border-white/[0.1]"
                                                        : "bg-transparent border-transparent hover:bg-white/[0.03] hover:border-white/[0.05]"
                                                )}
                                            >
                                                {/* Active indicator */}
                                                {isActive && (
                                                    <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-1 h-8 rounded-full bg-indigo-500" />
                                                )}

                                                <div className={cn(
                                                    "w-[52px] h-[72px] rounded-xl overflow-hidden flex-shrink-0 transition-all duration-300",
                                                    isActive ? "ring-1 ring-indigo-500/40" : ""
                                                )}>
                                                    {hasImg ? (
                                                        <img
                                                            src={getImageUrl(story.cover_image_url || story.image)}
                                                            alt={story.name}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full bg-zinc-800 flex items-center justify-center">
                                                            <span className="text-sm font-bold text-zinc-600">
                                                                {story.name?.charAt(0)}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className={cn(
                                                        "text-[12px] font-semibold truncate transition-colors",
                                                        isActive ? "text-white" : "text-zinc-400 group-hover:text-zinc-200"
                                                    )}>
                                                        {story.name}
                                                    </p>
                                                    <p className="text-[10px] text-zinc-600 truncate mt-0.5">
                                                        {story.theme || "Story"}
                                                    </p>
                                                    {isActive && (
                                                        <div className="mt-1.5 h-[2px] w-full bg-white/[0.08] rounded-full">
                                                            <div className="h-full w-[34%] bg-indigo-500 rounded-full" />
                                                        </div>
                                                    )}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ══════════ GENRES ══════════ */}
            <section className="relative z-10 border-t border-white/[0.04]">
                <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-8">
                    <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
                        {genres.map((g) => (
                            <button
                                key={g}
                                onClick={() => setActiveGenre(g)}
                                className={cn(
                                    "flex-shrink-0 h-9 px-4 rounded-full text-[13px] font-medium border transition-all",
                                    activeGenre === g
                                        ? "bg-white text-zinc-900 border-white"
                                        : "bg-transparent text-zinc-400 border-white/[0.08] hover:text-white hover:border-white/20"
                                )}
                            >
                                {g}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* ══════════ TRENDING ══════════ */}
            {stories.length > 1 && (
                <section className="relative z-10">
                    <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-10">
                        <div className="flex items-end justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                                    <TrendingUp className="w-4 h-4 text-amber-400" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white tracking-tight">Trending Now</h2>
                                    <p className="text-xs text-zinc-500 mt-0.5">Most popular this week</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => scrollShelf("left", trendingRef)}
                                    className="w-8 h-8 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.06] flex items-center justify-center text-zinc-400 transition-all"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => scrollShelf("right", trendingRef)}
                                    className="w-8 h-8 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.06] flex items-center justify-center text-zinc-400 transition-all"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <div
                            ref={trendingRef}
                            className="flex gap-5 overflow-x-auto scrollbar-none pb-2 -mx-1 px-1 scroll-smooth"
                        >
                            {stories.map((story, i) => {
                                const storyId = sid(story);
                                const hasImg = story.cover_image_url || story.image;
                                const isActive = storyId === featuredId;

                                return (
                                    <button
                                        key={String(storyId)}
                                        onClick={() => storyId && setSelectedStoryId(storyId)}
                                        className="group flex-shrink-0 w-[200px] sm:w-[220px] text-left focus:outline-none"
                                    >
                                        <div className={cn(
                                            "relative aspect-[2/3] rounded-2xl overflow-hidden bg-zinc-900 transition-all duration-300 group-hover:-translate-y-2",
                                            isActive ? "ring-2 ring-indigo-500/50 ring-offset-2 ring-offset-[#08080c]" : "ring-1 ring-white/[0.04]"
                                        )}
                                            style={{
                                                boxShadow: "0 8px 30px -8px rgba(0,0,0,0.4)",
                                            }}
                                        >
                                            {hasImg ? (
                                                <img
                                                    src={getImageUrl(story.cover_image_url || story.image)}
                                                    alt={story.name}
                                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <span className="text-4xl font-bold text-zinc-800">{story.name?.charAt(0)}</span>
                                                </div>
                                            )}

                                            {/* Hover overlay */}
                                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center">
                                                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center opacity-0 group-hover:opacity-100 scale-75 group-hover:scale-100 transition-all duration-300 shadow-xl">
                                                    <Play className="w-5 h-5 fill-zinc-900 text-zinc-900 ml-0.5" />
                                                </div>
                                            </div>

                                            {/* Rank badge */}
                                            <div className="absolute top-3 left-3">
                                                <span className="text-[40px] font-black text-white/20 leading-none drop-shadow-lg">
                                                    {i + 1}
                                                </span>
                                            </div>

                                            {/* Bottom gradient */}
                                            <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                                        </div>

                                        <div className="mt-3 px-0.5">
                                            <p className="text-[14px] font-semibold text-zinc-300 truncate group-hover:text-white transition-colors">
                                                {story.name}
                                            </p>
                                            <p className="text-[12px] text-zinc-600 mt-0.5">
                                                {story.theme || "Story"} · {story.sceneCount || 0} ch.
                                            </p>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* ══════════ CONTINUE READING ══════════ */}
            {stories.length > 1 && (
                <section className="relative z-10 border-t border-white/[0.04]">
                    <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-10">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                                <BookOpen className="w-4 h-4 text-emerald-400" />
                            </div>
                            <h2 className="text-xl font-bold text-white tracking-tight">Continue Reading</h2>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {stories.slice(0, 6).map((story) => {
                                const storyId = sid(story);
                                const hasImg = story.cover_image_url || story.image;
                                const prog = seedProgress(story);

                                return (
                                    <button
                                        key={String(storyId)}
                                        onClick={() => storyId && setSelectedStoryId(storyId)}
                                        className="group flex items-center gap-4 p-3 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.04] hover:border-white/[0.08] transition-all text-left"
                                    >
                                        <div className="w-16 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-zinc-800">
                                            {hasImg ? (
                                                <img
                                                    src={getImageUrl(story.cover_image_url || story.image)}
                                                    alt={story.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <span className="text-lg font-bold text-zinc-700">{story.name?.charAt(0)}</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <p className="text-[14px] font-semibold text-zinc-300 truncate group-hover:text-white transition-colors">
                                                {story.name}
                                            </p>
                                            <p className="text-[12px] text-zinc-600 mt-0.5">
                                                Chapter {Math.ceil((story.sceneCount || 12) * prog / 100)} of {story.sceneCount || 12}
                                            </p>

                                            <div className="mt-2.5 flex items-center gap-3">
                                                <div className="flex-1 h-1 bg-white/[0.06] rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full rounded-full bg-emerald-500"
                                                        style={{ width: `${prog}%` }}
                                                    />
                                                </div>
                                                <span className="text-[11px] text-zinc-500 font-medium tabular-nums flex-shrink-0">
                                                    {prog}%
                                                </span>
                                            </div>
                                        </div>

                                        <ChevronRight className="w-4 h-4 text-zinc-700 group-hover:text-zinc-400 flex-shrink-0 transition-colors" />
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* ══════════ RECOMMENDATIONS ══════════ */}
            {stories.length > 1 && (
                <section className="relative z-10 border-t border-white/[0.04]">
                    <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-10 pb-20">
                        <div className="flex items-end justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center">
                                    <Sparkles className="w-4 h-4 text-violet-400" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white tracking-tight">
                                        Recommended for You
                                    </h2>
                                    <p className="text-xs text-zinc-500 mt-0.5">Based on your reading history</p>
                                </div>
                            </div>
                            <button className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1">
                                See all
                                <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-5 gap-y-8">
                            {stories.map((story) => {
                                const storyId = sid(story);
                                const hasImg = story.cover_image_url || story.image;

                                return (
                                    <button
                                        key={String(storyId)}
                                        onClick={() => storyId && setSelectedStoryId(storyId)}
                                        className="group text-left focus:outline-none"
                                    >
                                        <div
                                            className="relative aspect-[2/3] rounded-xl overflow-hidden bg-zinc-900 ring-1 ring-white/[0.04] transition-all duration-300 group-hover:-translate-y-1 group-hover:ring-white/[0.12]"
                                        >
                                            {hasImg ? (
                                                <img
                                                    src={getImageUrl(story.cover_image_url || story.image)}
                                                    alt={story.name}
                                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <span className="text-3xl font-bold text-zinc-800">{story.name?.charAt(0)}</span>
                                                </div>
                                            )}

                                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-200 flex items-center justify-center">
                                                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center opacity-0 group-hover:opacity-100 scale-75 group-hover:scale-100 transition-all duration-200 shadow-lg">
                                                    <Play className="w-4 h-4 fill-zinc-900 text-zinc-900 ml-[1px]" />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-3">
                                            <p className="text-[13px] font-semibold text-zinc-300 truncate group-hover:text-white transition-colors">
                                                {story.name}
                                            </p>
                                            <div className="flex items-center gap-1.5 mt-1">
                                                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                                                <span className="text-[11px] text-zinc-500">
                                                    {(4 + Math.random()).toFixed(1)}
                                                </span>
                                                <span className="text-zinc-700">·</span>
                                                <span className="text-[11px] text-zinc-600">
                                                    {story.theme || "Story"}
                                                </span>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}

                            {/* Add */}
                            <button
                                onClick={() => setIsCreateStoryOpen(true)}
                                className="group focus:outline-none"
                            >
                                <div className="aspect-[2/3] rounded-xl bg-white/[0.02] border border-dashed border-white/[0.06] hover:border-indigo-500/30 flex flex-col items-center justify-center gap-2.5 transition-all hover:bg-indigo-500/[0.03]">
                                    <div className="w-10 h-10 rounded-full bg-white/[0.04] group-hover:bg-indigo-500/10 flex items-center justify-center transition-colors">
                                        <Plus className="w-5 h-5 text-zinc-600 group-hover:text-indigo-400 transition-colors" />
                                    </div>
                                    <span className="text-[11px] text-zinc-600 group-hover:text-zinc-400 font-medium">
                                        New Story
                                    </span>
                                </div>
                            </button>
                        </div>
                    </div>
                </section>
            )}
        </div>
    );
};

export default CinematicLibrary;