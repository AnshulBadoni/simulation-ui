import React, { useState, useMemo } from "react";
import {
    RotateCcw,
    Globe,
    Sun,
    Calendar,
    Clock,
    ScrollText,
    Brain,
    Sparkles,
    Shirt,
    Fingerprint,
    Zap,
    ImageIcon,
    Loader2,
    AlertTriangle,
    Trash2,
    ChevronDown,
    Search,
    Check,
    type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

// --- Shared Styles ---
const INPUT = "h-9 w-full rounded-md border border-white/5 bg-white/[0.03] px-3 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-white/10 transition-colors";
const LABEL = "mb-1.5 block text-[10px] font-medium text-zinc-500 uppercase tracking-wider";
const BTN = "h-9 rounded-md border border-white/5 bg-white/[0.03] text-sm font-medium text-zinc-400 transition-all hover:bg-white/[0.06] hover:text-zinc-200 flex items-center justify-center gap-2";

// --- FAQ-Style Accordion Section ---
const Section = ({
    title,
    icon: Icon,
    children,
    defaultOpen = false,
    headerRight
}: {
    title: string;
    icon: LucideIcon;
    children: React.ReactNode;
    defaultOpen?: boolean;
    headerRight?: React.ReactNode;
}) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <section className="rounded-lg border border-white/5 bg-white/[0.02] overflow-hidden transition-colors hover:border-white/[0.08]">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex w-full items-center justify-between px-4 py-3.5 hover:bg-white/[0.03] transition-colors"
            >
                <div className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-zinc-500" />
                    <h3 className="text-sm font-medium text-zinc-300">{title}</h3>
                    {headerRight}
                </div>
                <ChevronDown className={cn("h-4 w-4 text-zinc-500 transition-transform duration-200", isOpen && "rotate-180")} />
            </button>
            {isOpen && (
                <div className="border-t border-white/5 p-4 bg-[#0a0a0b]/50">
                    {children}
                </div>
            )}
        </section>
    );
};

// --- Compact Toggle ---
const Toggle = ({ active, onClick, title, description, icon: Icon, status }: any) => (
    <button
        onClick={onClick}
        className="group flex w-full items-center justify-between rounded-md border border-white/5 bg-white/[0.02] p-3.5 text-left transition-all hover:bg-white/[0.04]"
    >
        <div className="flex items-center gap-3">
            <div className="p-1.5 rounded-md bg-white/5">
                <Icon className={cn("h-3.5 w-3.5", active ? "text-zinc-300" : "text-zinc-600")} />
            </div>
            <div>
                <div className="flex items-center gap-2">
                    <p className={cn("text-sm font-medium", active ? "text-zinc-200" : "text-zinc-500")}>{title}</p>
                    {status && (
                        <span className={cn("rounded px-1.5 py-0.5 text-[9px] font-medium tracking-wide", active ? "bg-zinc-800 text-zinc-400" : "bg-zinc-900 text-zinc-600")}>
                            {status}
                        </span>
                    )}
                </div>
                <p className="mt-0.5 text-xs text-zinc-600">{description}</p>
            </div>
        </div>
        <div className={cn("flex h-5 w-9 items-center rounded-full px-0.5 transition-colors duration-200", active ? "bg-zinc-600" : "bg-zinc-800")}>
            <div className={cn("h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200", active ? "translate-x-4" : "")} />
        </div>
    </button>
);

// --- Main Component ---
export default function WorldSettings({
    worldState,
    data,
    stories,
    selectedStoryId,
    sameId,
    handleUpdateWorld,
    fetchState,
    selectedCharsForCover,
    setSelectedCharsForCover,
    handleGenerateCover,
    isGeneratingCover,
    handleTriggerEvent,
    handleResetWorld,
    handleDeleteStory,
    WeatherConfig,
    TimeOfDayGradient,
    ProviderOptions,
    ArtStyleOptions,
    getImageUrl,
}: any) {
    const [artStyleSearch, setArtStyleSearch] = useState("");

    const filteredArtStyles = useMemo(() => {
        if (!artStyleSearch.trim()) return ArtStyleOptions;
        const q = artStyleSearch.toLowerCase();
        return ArtStyleOptions.filter(
            (opt: any) => opt.label.toLowerCase().includes(q) || opt.sub.toLowerCase().includes(q)
        );
    }, [artStyleSearch, ArtStyleOptions]);

    const selectedArtStyleLabel = ArtStyleOptions.find((o: any) => o.id === (data?.art_style || "Realistic"))?.label || "Realistic";

    return (
        <div className="flex-1 overflow-y-auto bg-[#080809] text-zinc-300">
            <div className="mx-auto p-6 space-y-6">

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-sm font-medium text-zinc-100">World Settings</h2>
                        <p className="mt-0.5 text-xs text-zinc-500">Simulation controls and configuration</p>
                    </div>
                    <button onClick={fetchState} className={cn(BTN, "px-4")}>
                        <RotateCcw className="h-3.5 w-3.5" />
                        Sync Data
                    </button>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">

                    {/* LEFT COLUMN */}
                    <div className="lg:col-span-2 space-y-4">

                        {/* Environment */}
                        <Section title="Environment" icon={Globe} defaultOpen={true}>
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
                                <div className="space-y-4">
                                    {(["stability", "tension"] as const).map((key) => {
                                        const value = worldState?.[key] || 0;
                                        return (
                                            <div key={key} className="space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <label className="text-xs font-medium text-zinc-500 capitalize">{key}</label>
                                                    <span className="text-xs tabular-nums text-zinc-400">{Math.round(value * 100)}%</span>
                                                </div>
                                                <div className="relative h-1.5 overflow-hidden rounded-full bg-white/5">
                                                    <input type="range" min="0" max="1" step="0.01" value={value} onChange={(e) => handleUpdateWorld({ [key]: parseFloat(e.target.value) })} className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0" />
                                                    <div className={cn("absolute left-0 top-0 h-full rounded-full transition-all", key === 'stability' ? 'bg-emerald-500/70' : 'bg-rose-500/70')} style={{ width: `${value * 100}%` }} />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="space-y-2">
                                    <label className={LABEL}><Sun className="h-3 w-3 inline mr-1" /> Weather</label>
                                    <div className="grid grid-cols-2 gap-1.5">
                                        {Object.keys(WeatherConfig).map((w) => (
                                            <button key={w} onClick={() => handleUpdateWorld({ weather: w })} className={cn("h-8 rounded-md border text-xs font-medium transition-all capitalize", worldState.weather === w ? "border-white/10 bg-white/5 text-zinc-200" : "border-white/5 bg-transparent text-zinc-500 hover:border-white/10 hover:text-zinc-300")}>
                                                {w}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <div>
                                        <label className={LABEL}><Calendar className="h-3 w-3 inline mr-1" /> Day</label>
                                        <input type="number" value={worldState.day ?? 1} onChange={(e) => handleUpdateWorld({ day: parseInt(e.target.value) })} className={INPUT} />
                                    </div>
                                    <div>
                                        <label className={LABEL}><Clock className="h-3 w-3 inline mr-1" /> Weekday</label>
                                        <select value={worldState.day_of_week ?? "Monday"} onChange={(e) => handleUpdateWorld({ day_of_week: e.target.value })} className={cn(INPUT, "cursor-pointer")}>
                                            {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d) => (<option key={d} value={d} className="bg-zinc-900">{d}</option>))}
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className={LABEL}><Clock className="h-3 w-3 inline mr-1" /> Time</label>
                                    <div className="grid grid-cols-2 gap-1.5">
                                        {Object.keys(TimeOfDayGradient).map((t) => (
                                            <button key={t} onClick={() => handleUpdateWorld({ time_of_day: t })} className={cn("h-8 rounded-md border text-xs font-medium transition-all capitalize", worldState.time_of_day === t ? "border-white/10 bg-white/5 text-zinc-200" : "border-white/5 bg-transparent text-zinc-500 hover:border-white/10 hover:text-zinc-300")}>
                                                {t}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </Section>

                        {/* Story Metadata */}
                        <Section title="Story Metadata" icon={ScrollText} defaultOpen={true}>
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <label className={LABEL}>Narrative Name</label>
                                    <input defaultValue={data?.story_name} onBlur={(e) => handleUpdateWorld({ name: e.target.value })} className={INPUT} />
                                </div>
                                <div>
                                    <label className={LABEL}>Description</label>
                                    <textarea defaultValue={stories.find((s: any) => sameId(s.id, selectedStoryId))?.description} onBlur={(e) => handleUpdateWorld({ description: e.target.value })} className={cn(INPUT, "h-20 resize-none py-2")} />
                                </div>
                            </div>
                        </Section>

                        {/* Narrative Style */}
                        <Section title="Narrative Style" icon={Sparkles} defaultOpen={false}>
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div>
                                        <label className={LABEL}>Point of View</label>
                                        <input defaultValue={data?.story?.pov} onBlur={(e) => handleUpdateWorld({ pov: e.target.value })} placeholder="Third Person Limited" className={INPUT} />
                                    </div>
                                    <div>
                                        <label className={LABEL}>Pacing</label>
                                        <input defaultValue={data?.story?.pacing} onBlur={(e) => handleUpdateWorld({ pacing: e.target.value })} placeholder="Balanced" className={INPUT} />
                                    </div>
                                </div>
                                <div>
                                    <label className={LABEL}>Writing Style</label>
                                    <textarea defaultValue={data?.story?.writing_style} onBlur={(e) => handleUpdateWorld({ writing_style: e.target.value })} placeholder="Detailed narrative instructions..." className={cn(INPUT, "h-20 resize-none py-2")} />
                                </div>
                            </div>
                        </Section>

                        {/* Systems */}
                        <Section title="Systems & Rules" icon={Fingerprint} defaultOpen={false}>
                            <div className="space-y-3">
                                <Toggle
                                    active={!!data?.story?.world_rules?.auto_wardrobe}
                                    onClick={() => handleUpdateWorld({ world_rules: { ...(data?.story?.world_rules || {}), auto_wardrobe: !data?.story?.world_rules?.auto_wardrobe } })}
                                    title="AI Wardrobe" description="Characters evolve outfits dynamically" icon={Shirt}
                                    status={data?.story?.world_rules?.auto_wardrobe ? "AUTO" : "MANUAL"}
                                />
                                <Toggle
                                    active={!!data?.story?.world_rules?.enforce_location_privacy}
                                    onClick={() => handleUpdateWorld({ world_rules: { ...(data?.story?.world_rules || {}), enforce_location_privacy: !data?.story?.world_rules?.enforce_location_privacy } })}
                                    title="Social Privacy Enforcement" description="Prevent unauthorized private location access" icon={Fingerprint}
                                    status={data?.story?.world_rules?.enforce_location_privacy ? "STRICT" : "RELAXED"}
                                />
                            </div>
                        </Section>
                    </div>

                    {/* RIGHT COLUMN (SIDEBAR) */}
                    <div className="lg:col-span-1 space-y-4">

                        {/* Actions & Posters */}
                        <Section title="Story Visuals & Actions" icon={Zap} defaultOpen={true}>
                            <div className="space-y-6">
                                {/* Character Selection */}
                                <div>
                                    <label className={LABEL}>Featured Characters</label>
                                    <div className="flex flex-wrap gap-2">
                                        {data?.characters?.map((char: any) => {
                                            const isSelected = selectedCharsForCover.includes(String(char.id));
                                            return (
                                                 <button key={char.id} onClick={() => setSelectedCharsForCover((prev: any[]) => isSelected ? prev.filter(id => id !== String(char.id)) : [...prev, String(char.id)])} className={cn("relative h-10 w-10 overflow-hidden rounded-md border transition-all", isSelected ? "border-zinc-500 ring-1 ring-zinc-500/50" : "border-white/5 opacity-40 hover:opacity-100")}>
                                                    {char.avatar ? <img src={getImageUrl(char.avatar)} className="h-full w-full object-cover" alt="" /> : <div className="flex h-full w-full items-center justify-center bg-white/5 text-xs font-medium text-zinc-500">{char.name?.charAt(0)}</div>}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Poster Previews */}
                                <div className="grid grid-cols-2 gap-4">
                                    {/* Portrait Poster */}
                                    <div className="space-y-2">
                                        <p className={LABEL}>Portrait Poster</p>
                                        <div className="aspect-[3/4] rounded-lg border border-white/5 bg-white/[0.02] overflow-hidden group relative">
                                            {data?.poster_portrait ? (
                                                <img src={getImageUrl(data.poster_portrait)} className="h-full w-full object-cover" alt="Portrait" />
                                            ) : (
                                                <div className="flex h-full w-full items-center justify-center text-zinc-700"><ImageIcon className="h-8 w-8" /></div>
                                            )}
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <button 
                                                    onClick={() => handleGenerateCover(selectedStoryId!, "portrait")} 
                                                    disabled={isGeneratingCover === String(selectedStoryId)}
                                                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm transition-all"
                                                >
                                                    {isGeneratingCover === String(selectedStoryId) ? <Loader2 className="h-5 w-5 animate-spin" /> : <RotateCcw className="h-5 w-5" />}
                                                </button>
                                            </div>
                                        </div>
                                        <button onClick={() => handleGenerateCover(selectedStoryId!, "portrait")} disabled={isGeneratingCover === String(selectedStoryId)} className={cn(BTN, "w-full text-[11px] h-8")}>
                                            {data?.poster_portrait ? "Regenerate" : "Generate"}
                                        </button>
                                    </div>

                                    {/* Landscape Poster */}
                                    <div className="space-y-2">
                                        <p className={LABEL}>Landscape Poster</p>
                                        <div className="aspect-[3/2] rounded-lg border border-white/5 bg-white/[0.02] overflow-hidden group relative">
                                            {data?.poster_landscape ? (
                                                <img src={getImageUrl(data.poster_landscape)} className="h-full w-full object-cover" alt="Landscape" />
                                            ) : (
                                                <div className="flex h-full w-full items-center justify-center text-zinc-700"><ImageIcon className="h-8 w-8" /></div>
                                            )}
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <button 
                                                    onClick={() => handleGenerateCover(selectedStoryId!, "landscape")} 
                                                    disabled={isGeneratingCover === String(selectedStoryId)}
                                                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm transition-all"
                                                >
                                                    {isGeneratingCover === String(selectedStoryId) ? <Loader2 className="h-5 w-5 animate-spin" /> : <RotateCcw className="h-5 w-5" />}
                                                </button>
                                            </div>
                                        </div>
                                        <button onClick={() => handleGenerateCover(selectedStoryId!, "landscape")} disabled={isGeneratingCover === String(selectedStoryId)} className={cn(BTN, "w-full text-[11px] h-8")}>
                                            {data?.poster_landscape ? "Regenerate" : "Generate"}
                                        </button>
                                    </div>
                                </div>

                                <button onClick={() => handleGenerateCover(selectedStoryId!, "both")} disabled={isGeneratingCover === String(selectedStoryId)} className={cn(BTN, "w-full bg-white/5 border-white/10 text-white")}>
                                    {isGeneratingCover === String(selectedStoryId) ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                                    Generate Both Posters
                                </button>

                                <div className="pt-2 space-y-2">
                                    <button onClick={handleTriggerEvent} className={cn(BTN, "w-full")}>
                                        <Sparkles className="h-4 w-4" /> Trigger World Event
                                    </button>
                                    <Toggle active={data?.grounded_mode} onClick={() => handleUpdateWorld({ grounded_mode: !data?.grounded_mode })} title="Grounded Mode" description="Strict logical consistency" icon={Brain} />
                                </div>
                            </div>
                        </Section>

                        {/* AI & Art Style */}
                        <Section
                            title="AI & Art Generation"
                            icon={Sparkles}
                            defaultOpen={true}
                            headerRight={<span className="text-[10px] text-zinc-500 ml-2 font-normal">{selectedArtStyleLabel}</span>}
                        >
                            <div className="space-y-4">
                                <div>
                                    <label className={LABEL}>AI Provider</label>
                                    <select value={data?.ai_provider || "None"} onChange={(e) => handleUpdateWorld({ ai_provider: e.target.value })} className={cn(INPUT, "cursor-pointer")}>
                                        <option value="None" className="bg-zinc-900">None</option>
                                        {ProviderOptions.map((opt: any) => (
                                            <option key={opt.id} value={opt.id} className="bg-zinc-900">{opt.label} ({opt.sub})</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className={LABEL}>Art Style ({ArtStyleOptions.length} options)</label>
                                    <div className="relative mb-2">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-500" />
                                        <input value={artStyleSearch} onChange={(e) => setArtStyleSearch(e.target.value)} placeholder="Search styles..." className={cn(INPUT, "pl-9 pr-8")} />
                                        {artStyleSearch && (
                                            <button onClick={() => setArtStyleSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 text-xs">✕</button>
                                        )}
                                    </div>
                                    <div className="max-h-[200px] overflow-y-auto rounded-md border border-white/5 bg-white/[0.02] scrollbar-thin">
                                        {filteredArtStyles.length === 0 ? (
                                            <div className="py-4 text-center text-xs text-zinc-500">No styles match</div>
                                        ) : (
                                            filteredArtStyles.map((opt: any) => {
                                                const isActive = (data?.art_style || "Realistic") === opt.id;
                                                return (
                                                    <button key={opt.id} onClick={() => handleUpdateWorld({ art_style: opt.id })} className={cn("flex w-full items-center justify-between px-3 py-2 text-left transition-all hover:bg-white/[0.04]", isActive ? "bg-white/[0.06]" : "")}>
                                                        <div className="min-w-0 flex-1">
                                                            <p className={cn("text-xs font-medium truncate", isActive ? "text-zinc-200" : "text-zinc-400")}>{opt.label}</p>
                                                            <p className="text-[10px] text-zinc-600 truncate">{opt.sub}</p>
                                                        </div>
                                                        {isActive && <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400 ml-2" />}
                                                    </button>
                                                );
                                            })
                                        )}
                                    </div>
                                </div>
                            </div>
                        </Section>

                        {/* Danger Zone */}
                        <Section title="Danger Zone" icon={AlertTriangle} defaultOpen={false}>
                            <div className="space-y-2">
                                <button onClick={handleResetWorld} className="flex h-9 w-full items-center justify-center gap-2 rounded-md border border-amber-500/10 bg-amber-500/[0.03] text-sm font-medium text-amber-200/70 transition-colors hover:bg-amber-500/[0.06]">
                                    <RotateCcw className="h-4 w-4" /> Reset World
                                </button>
                                <button onClick={handleDeleteStory} className="flex h-9 w-full items-center justify-center gap-2 rounded-md border border-red-500/10 bg-red-500/10 text-sm font-medium text-red-200 transition-colors hover:bg-red-500/[0.06]">
                                    <Trash2 className="h-4 w-4" /> Delete World
                                </button>
                            </div>
                        </Section>
                    </div>
                </div>
            </div>

            <style jsx global>{`
                .scrollbar-thin::-webkit-scrollbar { width: 4px; }
                .scrollbar-thin::-webkit-scrollbar-track { background: transparent; }
                .scrollbar-thin::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.08); border-radius: 4px; }
                .scrollbar-thin::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.15); }
            `}</style>
        </div>
    );
}