import React, { useState } from "react";
import { Users, Globe, Search, MapPin, Calendar, Heart, MessageCircle } from "lucide-react";
type CharacterSummary = {
    name: string;
    summary?: string;
    avatar?: string;
    portrait_url?: string;
    image_url?: string;
};

type WorldSummaryData = {
    world_summary?: string;
    character_summaries?: CharacterSummary[];
};

const getImage = (c: CharacterSummary) => c.avatar || c.portrait_url || c.image_url;

export const WorldSummaryView = ({
    summary,
    onRefresh,
    isLoading,
    poster,
}: {
    summary: WorldSummaryData | null;
    onRefresh?: () => void;
    isLoading?: boolean;
    poster?: string;
}) => {
    const characters = summary?.character_summaries ?? [];
    const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
    const [search, setSearch] = useState("");
    const [view, setView] = useState<"world" | "char">("world");

    const filtered = characters.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));
    const activeChar = selectedIdx !== null ? characters[selectedIdx] : null;

    return (
        <div className="flex h-screen w-full bg-black text-[#B3B3B3] font-sans overflow-hidden">

            {/* --- Sidebar --- */}
            <aside className="w-80 flex flex-col bg-[#121212] m-2 rounded-lg p-2 gap-2">
                <div className="flex flex-col gap-1 p-2">
                    <NavItem active={view === "world"} onClick={() => setView("world")} icon={<Globe size={20} />} label="World Overview" />
                    <NavItem active={view === "char"} onClick={() => setView("char")} icon={<Users size={20} />} label="Characters" count={characters.length} />
                </div>

                <div className="flex-1 bg-[#121212] rounded-lg overflow-hidden flex flex-col">
                    <div className="px-2 py-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-2.5 text-white/50" size={16} />
                            <input
                                className="w-full bg-[#1A1A1A] rounded-sm py-2 pl-10 pr-4 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:bg-[#242424] transition-colors"
                                placeholder="Search characters..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto px-2 pb-2">
                        {filtered.length > 0 ? (
                            filtered.map((char) => {
                                const actualIdx = characters.indexOf(char);
                                const isActive = selectedIdx === actualIdx;
                                return (
                                    <button
                                        key={char.name}
                                        onClick={() => { setSelectedIdx(actualIdx); setView("char"); }}
                                        className={`w-full flex items-center gap-3 px-2 py-2 rounded-md transition-colors mb-1 ${isActive ? "bg-[#282828]" : "hover:bg-[#1A1A1A]"
                                            }`}
                                    >
                                        <div className="w-10 h-10 rounded-full overflow-hidden bg-[#282828] flex-shrink-0">
                                            {getImage(char) ? (
                                                <img src={getImage(char)} alt={char.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-white/40 text-xs font-bold">
                                                    {char.name[0]}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 text-left min-w-0">
                                            <div className={`text-sm font-medium truncate ${isActive ? "text-white" : "text-[#B3B3B3]"}`}>
                                                {char.name}
                                            </div>
                                            {char.summary && (
                                                <div className="text-xs text-[#6A6A6A] truncate">
                                                    {char.summary.slice(0, 40)}...
                                                </div>
                                            )}
                                        </div>
                                    </button>
                                );
                            })
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-[#6A6A6A] text-sm">
                                <Users size={40} className="mb-2 opacity-20" />
                                {search ? "No results" : "No characters"}
                            </div>
                        )}
                    </div>
                </div>
            </aside>

            {/* --- Main Content --- */}
            <main className="flex-1 m-2 ml-0 rounded-lg bg-[#121212] overflow-y-auto">

                {view === "world" ? (
                    <div>
                        {/* Hero Banner */}
                        <div className="h-80 bg-gradient-to-b from-[#1e3a5f] to-[#121212] relative overflow-hidden">
                            <div className="absolute inset-0 bg-black/20" />
                            {poster && (
                                <img
                                    src={poster}
                                    alt="Story Poster"
                                    className="absolute inset-0 w-full h-full object-cover opacity-50"
                                />
                            )}

                            <div className="absolute bottom-0 left-0 right-0 p-8">
                                <div className="flex items-center gap-2 mb-3">
                                    <Globe size={16} className="text-white" />
                                    <span className="text-xs font-bold uppercase tracking-wider text-white">World State</span>
                                </div>
                                <h1 className="text-7xl font-black text-white tracking-tight">Overview</h1>
                            </div>
                        </div>

                        <div className="p-8">
                            <div>
                                <p className="text-base leading-relaxed whitespace-pre-line text-[#B3B3B3]">
                                    {summary?.world_summary || "No world summary available. Generate one to see the current state of your narrative world."}
                                </p>

                                {onRefresh && (
                                    <button
                                        onClick={onRefresh}
                                        disabled={isLoading}
                                        className="mt-6 px-8 py-3 bg-white text-black rounded-sm font-bold text-sm hover:scale-105 transition-transform disabled:opacity-50"
                                    >
                                        {isLoading ? "Generating..." : "Generate Summary"}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                ) : activeChar ? (
                    <div>
                        {/* Character Hero */}
                        <div className="h-72 relative overflow-hidden bg-gradient-to-b from-[#2d2d2d] to-[#121212]">
                            {getImage(activeChar) && (
                                <>
                                    <img
                                        src={getImage(activeChar)}
                                        alt={activeChar.name}
                                        className="absolute inset-0 w-full h-full object-cover opacity-40 blur-sm"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#121212]/50 to-[#121212]" />
                                </>
                            )}

                            <div className="absolute bottom-0 left-0 right-0 p-8">
                                <div className="flex items-end gap-6">
                                    <div className="w-56 h-56 rounded-full overflow-hidden bg-[#282828] shadow-2xl flex-shrink-0 ring-4 ring-gray-400">
                                        {getImage(activeChar) ? (
                                            <img src={getImage(activeChar)} alt={activeChar.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-white/20 text-6xl font-black">
                                                {activeChar.name[0]}
                                            </div>
                                        )}
                                    </div>
                                    <div className="pb-4">
                                        <p className="text-xs font-bold uppercase tracking-wider text-white mb-2">Character</p>
                                        <h1 className="text-7xl font-black text-white tracking-tight mb-4">{activeChar.name}</h1>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Character Details */}
                        <div className="p-8">
                            <div className="">
                                {/* Stats Bar */}
                                <div className="flex items-center gap-6 mb-8 text-sm text-[#B3B3B3]">
                                    <button className="flex items-center gap-2 hover:text-white transition-colors">
                                        <Heart size={16} />
                                        Save
                                    </button>
                                    <button className="flex items-center gap-2 hover:text-white transition-colors">
                                        <MessageCircle size={16} />
                                        Notes
                                    </button>
                                </div>

                                {/* About Section */}
                                <div className="mb-8">
                                    <h2 className="text-2xl font-bold text-white mb-4">About</h2>
                                    <p className="text-base leading-relaxed whitespace-pre-line text-[#B3B3B3]">
                                        {activeChar.summary || "No character summary available."}
                                    </p>
                                </div>

                                {/* Additional Info Grid */}
                                <div className="grid grid-cols-2 gap-4">
                                    <InfoCard
                                        icon={<MapPin size={18} />}
                                        label="Appearances"
                                        value="Multiple scenes"
                                    />
                                    <InfoCard
                                        icon={<Calendar size={18} />}
                                        label="Last Updated"
                                        value="Recently"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="h-full flex items-center justify-center">
                        <div className="text-center">
                            <Users size={64} className="mx-auto mb-4 opacity-10" />
                            <p className="text-white/30 text-lg">Select a character from your library</p>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

const NavItem = ({ active, onClick, icon, label, count }: any) => (
    <button
        onClick={onClick}
        className={`flex items-center justify-between px-4 py-3 text-sm font-bold transition-colors rounded-md ${active ? "text-white" : "text-[#B3B3B3] hover:text-white"
            }`}
    >
        <div className="flex items-center gap-4">
            {icon}
            {label}
        </div>
        {count !== undefined && (
            <span className="text-xs bg-[#282828] px-2 py-0.5 rounded-full">{count}</span>
        )}
    </button>
);

const InfoCard = ({ icon, label, value }: any) => (
    <div className="bg-[#181818] rounded-lg p-4 hover:bg-[#242424] transition-colors">
        <div className="flex items-center gap-2 text-[#B3B3B3] mb-2">
            {icon}
            <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
        </div>
        <p className="text-white text-sm font-medium">{value}</p>
    </div>
);