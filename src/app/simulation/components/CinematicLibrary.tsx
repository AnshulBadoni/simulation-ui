"use client";

import React, {
    useState,
    useEffect,
    useRef,
    useMemo,
    useCallback,
} from "react";

import {
    Play,
    Heart,
    Plus,
    ChevronLeft,
    ChevronRight,
    Star,
    BookOpen,
    Calendar,
} from "lucide-react";

const cinematicTitleStyles = [
    {
        name: "Liquid Chrome",
        font: "'Bebas Neue', sans-serif",
        className: "uppercase font-black leading-[0.78]",
        fill: "linear-gradient(180deg,#ffffff 0%,#f4f6fb 13%,#a5acb7 28%,#ffffff 42%,#343943 55%,#d8dee8 73%,#727a86 100%)",
        shine: "linear-gradient(105deg,transparent 0%,transparent 38%,rgba(255,255,255,0.9) 49%,transparent 61%,transparent 100%)",
        overlay: "linear-gradient(180deg,rgba(255,255,255,0.16) 0%,rgba(255,255,255,0.03) 22%,rgba(0,0,0,0.18) 48%,rgba(255,255,255,0.05) 72%,rgba(255,255,255,0.12) 100%)",
        texture: "repeating-linear-gradient(90deg,rgba(255,255,255,0.02) 0px,rgba(255,255,255,0.02) 1px,transparent 1px,transparent 4px)",
        stroke: "rgba(0,0,0,0.74)",
        rim: "rgba(255,255,255,0.32)",
        glow: "rgba(255,255,255,0.16)",
        accent: "#DCE6F8",
        accentGlow: "rgba(220,230,248,0.45)",
        statBg: "rgba(255,255,255,0.06)",
        statBorder: "rgba(255,255,255,0.14)",
        statText: "#F8FAFC",
        sheen: true,
    },
    {
        name: "Molten Crimson",
        font: "'Anton', sans-serif",
        className: "uppercase font-black leading-[1]",
        fill: "linear-gradient(180deg,#fff6f2 0%,#ffcabd 10%,#ff8f70 24%,#ff5c38 40%,#c81d11 58%,#5e0707 74%,#2a0202 88%,#ffb29c 100%)",
        shine: "linear-gradient(115deg,transparent 0%,transparent 40%,rgba(255,255,255,0.05) 46%,rgba(255,240,230,0.45) 50%,rgba(255,255,255,0.08) 54%,transparent 62%,transparent 100%)",
        overlay: "linear-gradient(180deg,rgba(255,255,255,0.18) 0%,rgba(255,255,255,0.02) 24%,rgba(0,0,0,0.18) 52%,rgba(255,90,50,0.12) 74%,rgba(255,255,255,0.08) 100%)",
        texture: "repeating-linear-gradient(90deg,rgba(255,255,255,0.018) 0px,rgba(255,255,255,0.018) 1px,transparent 1px,transparent 4px)",
        stroke: "rgba(22,0,0,0.92)",
        rim: "rgba(255,210,190,0.28)",
        glow: "rgba(255,80,40,0.14)",
        accent: "#FF5C38",
        accentGlow: "rgba(255,92,56,0.42)",
        statBg: "rgba(255,92,56,0.08)",
        statBorder: "rgba(255,120,90,0.22)",
        statText: "#FFD6CC",
        sheen: true,
    },
    {
        name: "Imperial Gold",
        font: "'Cinzel', serif",
        className: "uppercase font-bold tracking-[0.085em] leading-[0.88]",
        fill: "linear-gradient(180deg,#fff8d6 0%,#f9d976 18%,#9c6a14 36%,#fff2b8 48%,#6e4306 62%,#d6a43a 80%,#5f3906 100%)",
        shine: "linear-gradient(105deg,transparent 0%,transparent 40%,rgba(255,255,255,0.75) 50%,transparent 61%,transparent 100%)",
        overlay: "linear-gradient(180deg,rgba(255,255,255,0.22) 0%,rgba(255,248,214,0.04) 20%,rgba(0,0,0,0.18) 48%,rgba(249,217,118,0.08) 76%,rgba(255,255,255,0.12) 100%)",
        texture: "repeating-linear-gradient(90deg,rgba(255,245,200,0.02) 0px,rgba(255,245,200,0.02) 1px,transparent 1px,transparent 5px)",
        stroke: "rgba(22,11,0,0.78)",
        rim: "rgba(255,245,200,0.34)",
        glow: "rgba(249,217,118,0.28)",
        accent: "#F9D976",
        accentGlow: "rgba(249,217,118,0.38)",
        statBg: "rgba(249,217,118,0.08)",
        statBorder: "rgba(249,217,118,0.22)",
        statText: "#FFF7D6",
        sheen: true,
    },
];

interface Story {
    id?: string;
    _id?: string;
    name: string;
    description?: string;
    theme?: string;
    cover_image_url?: string;
    poster_portrait?: string;
    poster_landscape?: string;
    image?: string;
    sceneCount?: number;
    author?: string;
    rating?: number;
    year?: number;
}

interface Props {
    stories: Story[];
    featuredId: string;
    featured: Story;
    setSelectedStoryId: (id: any) => void;
    setIsCreateStoryOpen: (open: boolean) => void;
    getImageUrl: (url: string | undefined) => string;
    onOpenLocation?: (id: string | number) => void;
    onClearAllLogs?: () => Promise<void> | void;
}

const gid = (s: Story, i: number) =>
    String(s.id || s._id || `${s.name}-${i}`);

const CinematicLibrary: React.FC<Props> = ({
    stories,
    featuredId,
    featured,
    setSelectedStoryId,
    setIsCreateStoryOpen,
    getImageUrl,
}) => {
    const [bgLoaded, setBgLoaded] = useState(false);
    const [prevBg, setPrevBg] = useState("");
    const [previewId, setPreviewId] = useState<string | null>(null);
    const [localId, setLocalId] = useState(featuredId);
    const [showL, setShowL] = useState(false);
    const [showR, setShowR] = useState(true);
    const [isPaused, setIsPaused] = useState(false);

    const scrollRef = useRef<HTMLDivElement>(null);
    const heroRef = useRef<HTMLDivElement>(null);
    const autoTimerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        setLocalId(featuredId);
    }, [featuredId]);

    const storyIds = useMemo(
        () => stories.map((s, i) => gid(s, i)),
        [stories]
    );

    const activeId = previewId || localId || featuredId;

    const activeStory = useMemo(
        () => stories.find((s, i) => gid(s, i) === activeId) || featured,
        [stories, activeId, featured]
    );

    const activeStoryIndex = useMemo(() => {
        const idx = stories.findIndex((s, i) => gid(s, i) === activeId);
        return idx === -1 ? 0 : idx;
    }, [stories, activeId]);

    const rawImg = activeStory.poster_landscape || activeStory.cover_image_url || activeStory.image;
    const bgSrc = rawImg ? getImageUrl(rawImg) : "";

    useEffect(() => {
        if (bgSrc && bgSrc !== prevBg) setBgLoaded(false);
    }, [bgSrc, prevBg]);

    const handleBgLoad = useCallback(() => {
        setBgLoaded(true);
        setPrevBg(bgSrc);
    }, [bgSrc]);

    const titleStyle = useMemo(() => {
        // select random style and keep it for same story
        const randomStyle = cinematicTitleStyles[activeStoryIndex % cinematicTitleStyles.length];
        return randomStyle;
    }, [activeStoryIndex]);

    const genres = useMemo(() => {
        const p = activeStory.theme?.split(",").map((t) => t.trim()).filter(Boolean);
        return p?.length ? p : ["Drama", "Fantasy", "Adventure"];
    }, [activeStory.theme]);

    useEffect(() => {
        const container = scrollRef.current;
        if (!container) return;

        const el = container.querySelector(`[data-id="${localId}"]`) as HTMLElement | null;
        if (!el) return;

        const containerRect = container.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();

        const offset = elRect.left - containerRect.left;
        const targetScrollLeft = container.scrollLeft + offset - (containerRect.width / 2) + (elRect.width / 2);

        container.scrollTo({
            left: targetScrollLeft,
            behavior: "smooth",
        });
    }, [localId]);

    const checkScroll = useCallback(() => {
        const el = scrollRef.current;
        if (!el) return;
        setShowL(el.scrollLeft > 10);
        setShowR(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
    }, []);

    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        checkScroll();
        el.addEventListener("scroll", checkScroll, { passive: true });
        window.addEventListener("resize", checkScroll);
        return () => {
            el.removeEventListener("scroll", checkScroll);
            window.removeEventListener("resize", checkScroll);
        };
    }, [stories.length, checkScroll]);

    const scroll = (d: "left" | "right") => {
        const el = scrollRef.current;
        if (!el) return;
        el.scrollBy({
            left: d === "left" ? -Math.min(el.clientWidth * 0.85, 420) : Math.min(el.clientWidth * 0.85, 420),
            behavior: "smooth",
        });
    };

    const goNext = useCallback(() => {
        if (storyIds.length <= 1) return;
        setLocalId((prev) => {
            const idx = storyIds.indexOf(prev);
            const next = idx === -1 || idx >= storyIds.length - 1 ? 0 : idx + 1;
            return storyIds[next];
        });
        setPreviewId(null);
    }, [storyIds]);

    useEffect(() => {
        if (isPaused || previewId) {
            if (autoTimerRef.current) clearInterval(autoTimerRef.current);
            autoTimerRef.current = null;
            return;
        }
        autoTimerRef.current = setInterval(goNext, 5000);
        return () => {
            if (autoTimerRef.current) clearInterval(autoTimerRef.current);
        };
    }, [isPaused, previewId, goNext]);

    const pick = (id: string) => {
        setLocalId(id);
        setPreviewId(null);

        if (autoTimerRef.current) clearInterval(autoTimerRef.current);
        if (!isPaused) autoTimerRef.current = setInterval(goNext, 5000);
    };

    const openActive = () => {
        setLocalId(activeId);
        setPreviewId(null);
        setSelectedStoryId(activeId);
    };

    return (
        <div
            className="relative min-h-screen overflow-x-hidden bg-[#070707] text-[#FAFAF9] selection:bg-white/20"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            {/* FIXED BACKGROUND */}
            <div className="fixed inset-0 z-0 overflow-hidden">
                <div className="pointer-events-none absolute inset-0 z-50 opacity-[0.18] mix-blend-soft-light">
                    <div className="h-full w-full" style={{ backgroundImage: "url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"140\" height=\"140\" viewBox=\"0 0 140 140\"><filter id=\"n\"><feTurbulence type=\"fractalNoise\" baseFrequency=\"0.75\" numOctaves=\"2\" stitchTiles=\"stitch\"/></filter><rect width=\"100%\" height=\"100%\" filter=\"url(%23n)\" opacity=\"1\"/></svg>')" }} />
                </div>

                {prevBg && <img src={prevBg} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover scale-[1.08] blur-[1px] brightness-[0.72] contrast-[1.08] saturate-[0.9]" />}
                {bgSrc && <img src={bgSrc} alt="" aria-hidden onLoad={handleBgLoad} className={`absolute inset-0 h-full w-full object-cover scale-[1.08] blur-[1px] brightness-[0.72] contrast-[1.08] saturate-[0.9] transition-opacity duration-[1200ms] ${bgLoaded ? "opacity-100" : "opacity-0"}`} />}

                <div className="absolute inset-0 bg-black/55" />

                <div className="absolute left-[-15%] top-[-15%] h-[500px] w-[500px] rounded-full blur-[160px] opacity-40 transition-all duration-1000 ease-in-out" style={{ background: `radial-gradient(circle, ${titleStyle.accent}, transparent 70%)` }} />
                <div className="absolute bottom-[-20%] right-[-15%] h-[450px] w-[450px] rounded-full blur-[140px] opacity-30 transition-all duration-1000 ease-in-out" style={{ background: `radial-gradient(circle, ${titleStyle.accentGlow}, transparent 70%)` }} />

                <div className="absolute inset-x-0 top-0 h-52 bg-gradient-to-b from-black via-black/70 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 h-[80%] bg-gradient-to-t from-black via-black/90 to-transparent" />
                <div className="absolute inset-y-0 left-0 w-full lg:w-[65%] bg-gradient-to-r from-black via-black/80 to-transparent" />
                <div className="absolute inset-0 pointer-events-none transition-opacity duration-1000 opacity-15" style={{ background: `radial-gradient(ellipse at 20% 80%, ${titleStyle.accent}, transparent 60%)` }} />
            </div>

            {/* HERO SECTION */}
            <section ref={heroRef} className="relative z-10 flex min-h-screen items-end px-5 pb-8 sm:px-8 sm:pb-10 lg:px-14 lg:pb-14">
                <div className="grid w-full grid-cols-1 gap-10 lg:grid-cols-[1fr_minmax(360px,42vw)] lg:items-end">

                    {/* Left - Story Details */}
                    <section className="max-w-4xl flex flex-col items-center lg:items-start pt-32 sm:pt-28 lg:pt-0">
                        <div className="relative overflow-visible py-2 select-none pb-10">
                            <h1
                                key={activeId + "title"}
                                className={`relative isolate z-10 max-w-[800px] text-[42px] sm:text-[56px] lg:text-[94px] ${titleStyle.className} animate-[fadeUp_1000ms_cubic-bezier(0.22,1,0.36,1)_forwards]`}
                                style={{
                                    fontFamily: titleStyle.font,
                                    WebkitFontSmoothing: "antialiased",
                                    MozOsxFontSmoothing: "grayscale",
                                    textRendering: "optimizeLegibility",
                                    filter: `drop-shadow(0 20px 50px rgba(0,0,0,0.8))`,
                                }}
                            >
                                <span aria-hidden className="absolute inset-0 -z-10" style={{ WebkitTextStroke: `2px ${titleStyle.stroke}` }}>{activeStory.name}</span>
                                <span aria-hidden className="absolute inset-0 -z-10 opacity-75" style={{ WebkitTextStroke: `1px ${titleStyle.rim}`, transform: "translateY(-1.5px)" }}>{activeStory.name}</span>
                                <span className="inline-block" style={{ backgroundImage: titleStyle.fill, WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent" }}>{activeStory.name}</span>
                                {titleStyle.overlay && <span aria-hidden className="absolute inset-0 -z-10 pointer-events-none" style={{ backgroundImage: titleStyle.overlay, WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent", mixBlendMode: "overlay" }}>{activeStory.name}</span>}
                                {titleStyle.texture && <span aria-hidden className="absolute inset-0 -z-10 pointer-events-none opacity-40" style={{ backgroundImage: titleStyle.texture, WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent" }}>{activeStory.name}</span>}
                                {titleStyle.sheen && <span aria-hidden className="absolute inset-0 -z-10 pointer-events-none" style={{ backgroundImage: titleStyle.shine, WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent", opacity: 0.5, mixBlendMode: "screen" }}>{activeStory.name}</span>}
                            </h1>
                        </div>

                        <div className="mt-6 flex flex-wrap items-center gap-3">
                            <div className="group flex items-center gap-2 rounded-full border px-4 py-2 backdrop-blur-xl transition-all duration-500 hover:scale-105" style={{ background: titleStyle.statBg, borderColor: titleStyle.statBorder }}>
                                <Star className="h-3.5 w-3.5 transition-transform duration-300 group-hover:scale-110" style={{ color: titleStyle.accent }} fill={titleStyle.accent} />
                                <span className="text-[11px] font-semibold tracking-[0.05em]" style={{ color: titleStyle.accent }}>{activeStory.rating?.toFixed(1) || "4.8"}</span>
                            </div>
                            <div className="group flex items-center gap-2 rounded-full border px-4 py-2 backdrop-blur-xl transition-all duration-500 hover:scale-105" style={{ background: titleStyle.statBg, borderColor: titleStyle.statBorder }}>
                                <BookOpen className="h-3.5 w-3.5 transition-transform duration-300 group-hover:scale-110" style={{ color: titleStyle.accent }} />
                                <span className="text-[11px] font-semibold tracking-[0.05em]" style={{ color: titleStyle.accent }}>{activeStory.sceneCount || 12} chapters</span>
                            </div>
                            <div className="group flex items-center gap-2 rounded-full border px-4 py-2 backdrop-blur-xl transition-all duration-500 hover:scale-105" style={{ background: titleStyle.statBg, borderColor: titleStyle.statBorder }}>
                                <Calendar className="h-3.5 w-3.5 transition-transform duration-300 group-hover:scale-110" style={{ color: titleStyle.accent }} />
                                <span className="text-[11px] font-semibold tracking-[0.05em]" style={{ color: titleStyle.accent }}>{activeStory.year || new Date().getFullYear()}</span>
                            </div>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                            {genres.map((g) => (
                                <span key={g} className="rounded-full border border-white/5 bg-white/[0.03] px-3 py-1 text-[11px] text-white/45">{g}</span>
                            ))}
                        </div>

                        <p key={activeId + "desc"} className="mt-7 max-w-[560px] text-[15px] leading-[1.95] text-white/70 animate-[fadeUp_800ms_cubic-bezier(0.22,1,0.36,1)] text-center lg:text-left">
                            {activeStory.description || "An emotionally immersive interactive story shaped by atmosphere, choice, memory, and consequence."}
                        </p>

                        <div className="mt-8 flex items-center gap-3 pb-10">
                            <button onClick={openActive} className="group inline-flex h-12 items-center gap-3 rounded-lg bg-white px-7 text-sm font-semibold text-black shadow-[0_8px_20px_rgba(0,0,0,0.3)] transition-all duration-500 hover:scale-[1.02] active:scale-[0.98]">
                                <span className="flex h-8 w-8 items-center justify-center rounded-full transition-all duration-500" style={{ backgroundColor: titleStyle.accent }}>
                                    <Play className="ml-[1px] h-3.5 w-3.5 fill-black text-black" />
                                </span>
                                Begin story
                            </button>
                            <button className="inline-flex h-12 items-center gap-2 rounded-md border px-5 text-sm font-medium backdrop-blur-xl transition-all duration-500 hover:bg-white/[0.05]" style={{ borderColor: titleStyle.statBorder, color: titleStyle.accent }}>
                                <Heart className="h-4 w-4" />
                                Save
                            </button>
                        </div>

                        <div className="mt-8 flex items-center gap-2">
                            {storyIds.map((id) => (
                                <button key={id} onClick={() => pick(id)} className={`h-[5px] rounded-full transition-all duration-500 ${id === localId ? "w-8" : "w-2 bg-white/20 hover:bg-white/35"}`} style={id === localId ? { backgroundColor: titleStyle.accent } : {}} />
                            ))}
                        </div>
                    </section>

                    {/* Right Carousel */}
                    <section className="relative w-full lg:pb-6">
                        <div className="mb-5 flex items-center justify-between">
                            <p className="text-[11px] uppercase tracking-[0.28em] text-white/35">Featured stories</p>
                            <button onClick={() => setIsCreateStoryOpen(true)} className="hidden sm:inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-xs text-white/70 backdrop-blur-xl transition-all duration-500 hover:bg-white/[0.08] hover:text-white">
                                <Plus className="h-3.5 w-3.5" /> New story
                            </button>
                        </div>

                        <div className="relative">
                            {showL && <button onClick={() => scroll("left")} className="absolute left-0 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/60 text-white/70 backdrop-blur-xl transition-all duration-500 hover:bg-black/80 hover:text-white sm:flex"><ChevronLeft className="h-4 w-4" /></button>}
                            {showR && <button onClick={() => scroll("right")} className="absolute right-0 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/60 text-white/70 backdrop-blur-xl transition-all duration-500 hover:bg-black/80 hover:text-white sm:flex"><ChevronRight className="h-4 w-4" /></button>}

                            <div ref={scrollRef} className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-6 scrollbar-none">
                                {stories.map((story, index) => {
                                    const id = gid(story, index);
                                    const active = id === activeId;
                                    const img = story.poster_portrait || story.cover_image_url || story.image;
                                    const cardStyle = cinematicTitleStyles[index % cinematicTitleStyles.length];

                                    return (
                                        <button key={id} data-id={id} onClick={() => pick(id)} onMouseEnter={() => setPreviewId(id)} onMouseLeave={() => setPreviewId(null)} className={`group relative w-[42vw] min-w-[145px] max-w-[190px] flex-shrink-0 snap-start transition-all duration-700 lg:w-[190px] ${active ? "opacity-100" : "opacity-65 hover:opacity-90"}`}>
                                            <div className={`relative aspect-[3/4] overflow-hidden rounded-xl border backdrop-blur-sm transition-all duration-[900ms] ${active ? "scale-100 shadow-2xl" : "scale-[0.96] hover:scale-[0.99]"}`} style={{ borderColor: active ? cardStyle.statBorder : 'rgba(255,255,255,0.08)' }}>
                                                {img ? <img src={getImageUrl(img)} alt={story.name} className={`h-full w-full object-cover transition-all duration-[1200ms] ${active ? "scale-100" : "scale-[1.02] group-hover:scale-[1.06]"}`} /> : <div className="flex h-full items-center justify-center bg-[#151515]"><span className="text-4xl font-semibold text-white/20">{story.name.charAt(0)}</span></div>}
                                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                                                <div className="absolute inset-x-0 bottom-0 p-4 text-left"><p className="text-[13px] font-medium leading-[1.4] text-white">{story.name}</p></div>
                                                {active && <div className="absolute inset-x-5 bottom-2 h-[3px] rounded-full transition-all duration-700" style={{ backgroundColor: cardStyle.accent }} />}
                                            </div>
                                        </button>
                                    );
                                })}
                                <button onClick={() => setIsCreateStoryOpen(true)} className="group w-[42vw] min-w-[145px] max-w-[190px] flex-shrink-0 snap-start lg:w-[190px]">
                                    <div className="flex aspect-[3/4] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/10 bg-white/[0.02] transition-all duration-500 hover:border-white/20 hover:bg-white/[0.04]">
                                        <Plus className="h-5 w-5 text-white/35 transition-all duration-500 group-hover:text-white/70" />
                                        <span className="text-[12px] text-white/35 transition-all duration-500 group-hover:text-white/70">Create a new story</span>
                                    </div>
                                </button>
                            </div>
                        </div>
                    </section>
                </div>
            </section>

            {/* FULL LIBRARY GRID SECTION */}
            <section className="relative z-10 px-5 pb-24 sm:px-8 lg:px-14 pt-12">
                <div className="absolute -top-24 left-0 right-0 h-24" />

                <div className="relative mb-8 flex items-end justify-between border-b border-white/5 pb-4">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-white">Full Library</h2>
                        <p className="mt-1 text-sm text-white/40">{stories.length} interactive stories available</p>
                    </div>
                    <button onClick={() => setIsCreateStoryOpen(true)} className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-medium text-white/70 backdrop-blur-xl transition-all duration-500 hover:bg-white/[0.08] hover:text-white">
                        <Plus className="h-3.5 w-3.5" /> New Story
                    </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
                    {stories.map((story, index) => {
                        const id = gid(story, index);
                        const isActive = id === activeId;
                        const img = story.poster_portrait || story.cover_image_url || story.image;
                        const cardStyle = cinematicTitleStyles[index % cinematicTitleStyles.length];

                        return (
                            <button
                                key={id}
                                onClick={() => setSelectedStoryId(id)} // DIRECTLY OPENS THE STORY
                                className="group relative text-left"
                            >
                                <div className={`relative aspect-[3/4] overflow-hidden rounded-xl border transition-all duration-500 ${isActive ? 'border-white/20 shadow-2xl scale-[1.02]' : 'border-white/5 hover:border-white/15 hover:shadow-xl hover:scale-[1.02]'}`}>
                                    {img ? (
                                        <img src={getImageUrl(img)} alt={story.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                                    ) : (
                                        <div className="flex h-full items-center justify-center bg-[#151515]">
                                            <span className="text-4xl font-semibold text-white/10">{story.name.charAt(0)}</span>
                                        </div>
                                    )}

                                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60 group-hover:opacity-90 transition-opacity" />

                                    <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-1 group-hover:translate-y-0 transition-transform duration-500">
                                        <h3 className="text-sm font-semibold text-white line-clamp-2 leading-tight">{story.name}</h3>
                                        <p className="text-[11px] text-white/50 mt-1 line-clamp-1">{story.theme || 'Interactive Story'}</p>
                                    </div>

                                    <div
                                        className="absolute bottom-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                                        style={{ background: `linear-gradient(90deg, transparent, ${cardStyle.accent}, transparent)` }}
                                    />
                                </div>
                            </button>
                        );
                    })}

                    <button onClick={() => setIsCreateStoryOpen(true)} className="group relative text-left">
                        <div className="flex aspect-[3/4] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/10 bg-white/[0.02] transition-all duration-500 hover:border-white/20 hover:bg-white/[0.04]">
                            <Plus className="h-6 w-6 text-white/30 transition-all duration-500 group-hover:text-white/70" />
                            <span className="text-xs text-white/30 transition-all duration-500 group-hover:text-white/70">New Story</span>
                        </div>
                    </button>
                </div>
            </section>

            <style jsx global>{`
                @keyframes fadeUp {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .scrollbar-none::-webkit-scrollbar { display: none; }
                .scrollbar-none { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
        </div>
    );
};

export default CinematicLibrary;