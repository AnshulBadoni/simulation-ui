import React, { useState } from "react";
import {
    MessageSquare,
    Brain,
    Target,
    Settings2,
    X,
    Pencil,
    Trash2,
    Camera,
    ChevronDown,
    ChevronUp,
    ChevronRight,
    Send,
    Plus,
    Sparkles,
    Clock,
    Image as ImageIcon,
    RotateCw,
    Zap,
    Users,
    Loader2,
    Eye,
} from "lucide-react";
import { API_BASE, sameId, getImageUrl } from "../constants";
import { CharacterAvatar, SectionLabel } from "./SharedUI";
import { MapPin } from "lucide-react";

const cn = (...c: any[]) => c.filter(Boolean).join(" ");

const formatDate = (ts: number) => {
    const day = Math.floor(ts / 24) + 1;
    const hour = Math.floor(ts % 24);
    return `Day ${day}, ${hour}:00`;
};

// ─── Atmosphere Indicator ───────────────────────────────────
const AtmosphereIndicator = ({ atmosphere }: { atmosphere?: any }) => {
    if (!atmosphere) return null;
    const { tension, cohesion } = atmosphere;

    return (
        <div className="flex items-center gap-4 px-3 py-1 rounded-full bg-white/[0.03] border border-white/[0.06]">
            <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-rose-500/80 shadow-[0_0_8px_rgba(244,63,94,0.4)]" />
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Tension</span>
                <span className="text-[10px] font-mono text-rose-400">{(tension * 100).toFixed(0)}%</span>
            </div>
            <div className="w-px h-3 bg-white/10" />
            <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/80 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Cohesion</span>
                <span className="text-[10px] font-mono text-emerald-400">{(cohesion * 100).toFixed(0)}%</span>
            </div>
        </div>
    );
};

// ─── Tab Navigation ──────────────────────────────────────────
const TabButton = ({ active, onClick, icon: Icon, label, count }: any) => (
    <button
        onClick={onClick}
        className={cn(
            "group w-full flex items-center gap-3 px-4 py-2.5 rounded-md text-left transition-all duration-200",
            active
                ? "bg-white/[0.04] shadow-sm"
                : "hover:bg-white/[0.015]"
        )}
    >
        <div className={cn(
            "w-8 h-8 rounded-md flex items-center justify-center transition-all",
            active
                ? "bg-white/[0.08] text-indigo-400"
                : "bg-white/[0.03] text-white/40 group-hover:text-white/60"
        )}>
            <Icon className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
            <span className={cn(
                "text-[13px] font-medium tracking-tight",
                active ? "text-white" : "text-white/70"
            )}>
                {label}
            </span>
        </div>
        <span className={cn(
            "text-[11px] tabular-nums px-2 py-0.5 rounded-md transition-colors",
            active ? "bg-white/[0.06] text-white/60" : "text-white/30"
        )}>
            {count}
        </span>
    </button>
);

// ─── Thread Item ──────────────────────────────────────────
const ThreadItem = ({ thread, isActive, hasUnread, onClick, relationships }: any) => {
    const isDivine = thread.type === "divine";
    const rel = relationships?.find((r: any) => String(r.target_id) === String(thread.partnerId));

    return (
        <button
            onClick={onClick}
            className={cn(
                "w-full px-3 py-3 rounded-md text-left transition-all duration-200 group",
                isActive
                    ? "bg-white/[0.05] shadow-sm"
                    : "hover:bg-white/[0.02]"
            )}
        >
            <div className="flex items-start gap-3">
                <div className={cn(
                    "w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5 transition-all",
                    isDivine
                        ? isActive ? "bg-amber-500/10 text-amber-400" : "bg-amber-500/8 text-amber-500/40"
                        : isActive ? "bg-indigo-500/10 text-indigo-400" : "bg-white/[0.04] text-white/35"
                )}>
                    {isDivine ? <Sparkles className="w-4 h-4" /> : thread.type === "group" ? <Users className="w-4 h-4" /> : <CharacterAvatar name={thread.title} imageUrl={thread.avatar_url} size="sm" rounded="lg" />}
                </div>
                <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                        <div className="flex items-center gap-2 overflow-hidden flex-1">
                            <p className={cn(
                                "text-[13px] font-medium tracking-tight truncate",
                                isActive ? "text-white" : "text-white/75"
                            )}>
                                {thread.title}
                            </p>
                            {hasUnread && (
                                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)] shrink-0" />
                            )}
                        </div>
                        
                        {/* Relationship Indicators */}
                        {rel && (
                            <div className="flex items-center gap-1 shrink-0">
                                {rel.romance_score > 0.1 && (
                                    <span className="text-[10px] text-rose-400/80" title={`Romance: ${Math.round(rel.romance_score * 100)}%`}>❤️</span>
                                )}
                                {rel.score > 0.6 && (
                                    <span className="text-[10px] text-sky-400/80" title={`Affection: ${Math.round(rel.score * 100)}%`}>😊</span>
                                )}
                            </div>
                        )}

                        {thread.messages.length > 0 && (
                            <span className="text-[10px] text-white/30 tabular-nums flex-shrink-0">
                                {thread.messages.length}
                            </span>
                        )}
                    </div>
                    <p className="text-[11px] text-white/40 truncate leading-tight">{thread.subtitle}</p>
                </div>
            </div>
        </button>
    );
};

// ─── Main Component ──────────────────────────────────────────
export const ResidentChatWindow = ({
    selectedChar, data, threads, comics, selectedThread, selectedThreadKey, setSelectedThreadKey,
    residentTab, setResidentTab, chatMessage = "", setChatMessage, impersonationId, setImpersonationId,
    handleTalk, onClose, onOpenInspect, onDeleteMemory, onEditMemory, onAddMemory,
    onDeleteMessage, onClearConversation, onSave, onGenerateMemoryComic, onRegenerateComic, onRegenerateChatImage, onDeleteComic, onMoveComic, messagesRef, isSuperDivine, setIsSuperDivine,
    selectedStoryId, isWaitingForReply, unreadNpcIds, lastSeenIndices, markThreadAsRead, onOpenLocation
}: any) => {
    const [isClosing, setIsClosing] = useState(false);
    const [influenceType, setInfluenceType] = useState<"direct" | "whisper" | "dream" | "nudge">("direct");
    const [isAddingMemory, setIsAddingMemory] = useState(false);
    const [newMemoryText, setNewMemoryText] = useState("");
    const [showImagePrompt, setShowImagePrompt] = useState(false);
    const [imagePrompt, setImagePrompt] = useState("");
    const [isGeneratingImage, setIsGeneratingImage] = useState(false);
    const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
    const [responseLength, setResponseLength] = useState<"short" | "medium" | "long" | "storytelling" | "flashback">("medium");
    const [memoryFilter, setMemoryFilter] = useState<"all" | "saw/heard" | "news" | "chat" | "actions">("all");
    const [memorySearch, setMemorySearch] = useState("");
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isGeneratingMemoryComic, setIsGeneratingMemoryComic] = useState<number | null>(null);

    const groupMemoriesByDay = (mems: any[]) => {
        const groups: { [key: number]: any[] } = {};
        mems.forEach(m => {
            const day = Math.floor((m.timestamp || 0) / 24) + 1;
            if (!groups[day]) groups[day] = [];
            groups[day].push(m);
        });
        return groups;
    };

    const getCategoryStyles = (category: string) => {
        switch (category) {
            case "saw/heard": return { icon: Eye, color: "text-amber-400", bg: "bg-amber-400/10", border: "border-amber-400/20", label: "Observation" };
            case "chat": return { icon: MessageSquare, color: "text-indigo-400", bg: "bg-indigo-400/10", border: "border-indigo-400/20", label: "Conversation" };
            case "news": return { icon: Zap, color: "text-emerald-400", bg: "bg-emerald-400/10", border: "border-emerald-400/20", label: "Event" };
            case "actions": return { icon: Target, color: "text-rose-400", bg: "bg-rose-400/10", border: "border-rose-400/20", label: "Action" };
            default: return { icon: Clock, color: "text-white/40", bg: "bg-white/5", border: "border-white/10", label: "Log" };
        }
    };

    const memoryCount = selectedChar.memory?.length || 0;

    const handleGenerateImage = async () => {
        if (!selectedStoryId) return;
        setIsGeneratingImage(true);
        try {
            const suggestRes = await fetch(`${API_BASE}/simulation/suggest-scene-prompt/${selectedChar.id}`);
            const suggestData = await suggestRes.json();
            const activePrompt = suggestData.suggestion;
            setImagePrompt(activePrompt);

            // Determine the message to send
            let messageToSend = chatMessage;
            if (!chatMessage && suggestData.description) {
                messageToSend = suggestData.description;
                setChatMessage(suggestData.description);
            }

            const res = await fetch(`${API_BASE}/simulation/generate-scene-image/${selectedStoryId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt: activePrompt, character_id: String(selectedChar.id) })
            });
            const d = await res.json();
            if (d.image_url) {
                // Send immediately to chat with the determined message
                handleTalk(d.image_url, responseLength, influenceType, messageToSend, activePrompt);
                setGeneratedImageUrl(null);
                setShowImagePrompt(false);
                setImagePrompt("");
            }
        } catch (e) { console.error(e); }
        finally { setIsGeneratingImage(false); }
    };

    const fetchSuggestedPrompt = async () => {
        try {
            const res = await fetch(`${API_BASE}/simulation/suggest-scene-prompt/${selectedChar.id}`);
            const d = await res.json();
            if (d.suggestion) setImagePrompt(d.suggestion);
        } catch (e) { console.error(e); }
    };

    React.useEffect(() => {
        if (showImagePrompt && !imagePrompt) fetchSuggestedPrompt();
    }, [showImagePrompt, selectedChar.id]);

    React.useEffect(() => {
        if (selectedThread?.type === "partner" && selectedThread.partnerId) {
            setImpersonationId(String(selectedThread.partnerId));
        }
    }, [selectedThreadKey]);

    const getSpeakerName = () => {
        if (impersonationId === "divine") return "Divine Voice";
        const char = data?.characters?.find((c: any) => String(c.id) === String(impersonationId));
        return char?.name || "Unknown";
    };

    const lastReadIndex = lastSeenIndices[selectedThreadKey] ?? -1;

    React.useEffect(() => {
        if (selectedThread?.messages?.length > 0) {
            markThreadAsRead(selectedThreadKey, selectedThread.messages.length - 1);
        }
    }, [selectedThread?.messages?.length, selectedThreadKey]);

    const handleCloseInternal = () => {
        setIsClosing(true);
        setTimeout(() => {
            onClose();
        }, 400); // Match animation duration
    };

    const charComics = React.useMemo(() => {
        const filtered = (comics || []).filter((c: any) =>
            c.type === "memory_comic" ||
            c.storyboard?.type === "memory_comic" ||
            c.storyboard?.memory?.includes(selectedChar.name) ||
            (c.storyboard?.panels || []).some((p: any) => p.visual_description?.includes(selectedChar.name))
        );

        // Smart Sort: Group by batch and sort by timestamp (desc) + page_number (asc)
        return [...filtered].sort((a, b) => {
            const timeA = new Date(a.timestamp).getTime();
            const timeB = new Date(b.timestamp).getTime();

            // If timestamps are significantly different, they are different batches
            // (Using 5s threshold for legacy batches that were slightly offset)
            if (Math.abs(timeA - timeB) > 5000) {
                return timeB - timeA; // Newer stories at the top
            }

            // Same batch? Sort by page number
            const getPageNum = (c: any) => {
                if (c.page_number) return c.page_number;
                const match = c.chapter_title?.match(/Page (\d+)/);
                return match ? parseInt(match[1]) : 1;
            };

            return getPageNum(a) - getPageNum(b);
        });
    }, [comics, selectedChar.name]);

    return (
        <aside className={cn(
            "fixed right-0 top-14 bottom-0 z-50 w-full  bg-[#0a0a0b] border-l border-white/[0.05] flex flex-col shadow-2xl",
            isClosing ? "animate-slide-out-right" : "animate-slide-in-right"
        )}>
            {/* Header */}
            <header className="h-16 px-4 md:px-6 flex items-center justify-between border-b border-white/[0.06] flex-shrink-0 bg-[#0a0a0b]">
                <div className="flex items-center gap-3 md:gap-4 min-w-0">
                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="md:hidden p-2 rounded-md hover:bg-white/[0.03] text-white/40 hover:text-white transition-colors"
                    >
                        <Users className="w-5 h-5" />
                    </button>
                    <div className="relative shrink-0">
                        <CharacterAvatar
                            name={selectedChar.name}
                            imageUrl={(selectedChar as any).avatar || (selectedChar as any).portrait_url}
                            size="md"
                            rounded="full"
                        />
                        <div className={cn(
                            "absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-[2.5px] border-[#0a0a0b]",
                            (selectedChar.needs?.energy ?? 100) <= 0 ? "bg-rose-500 animate-pulse" : "bg-emerald-400"
                        )} />
                    </div>
                    <div className="min-w-0">
                        <h2 className="text-[14px] md:text-[15px] font-semibold text-white tracking-[-0.2px] truncate">{selectedChar.name}</h2>
                        <div className="flex items-center gap-1.5 md:gap-2 mt-0.5">
                            <p className={cn(
                                "text-[10px] md:text-xs tracking-tight transition-colors truncate max-w-[80px] md:max-w-none",
                                (selectedChar.needs?.energy ?? 100) <= 0 ? "text-rose-400 font-medium" : "text-white/40"
                            )}>
                                {(selectedChar.needs?.energy ?? 100) <= 0 ? "Fainted" : selectedChar.identity.occupation}
                            </p>

                            {/* Status Badge */}
                            {selectedChar.current_state?.activity_status && (
                                <div className={cn(
                                    "px-1.5 py-0.5 rounded-sm text-[8px] font-black uppercase tracking-tighter border",
                                    selectedChar.current_state.activity_status === "intimate" ? "bg-pink-500/10 text-pink-400 border-pink-500/20" :
                                        selectedChar.current_state.activity_status === "fighting" ? "bg-rose-500/10 text-rose-400 border-rose-500/20" :
                                            "bg-white/5 text-white/40 border-white/10"
                                )}>
                                    {selectedChar.current_state.activity_status}
                                </div>
                            )}
                            <span className="text-white/20 text-[10px]">·</span>
                            <div
                                className={cn(
                                    "flex items-center gap-1 text-white/40",
                                    selectedChar.current_state?.location_id ? "cursor-pointer hover:text-indigo-400 transition-colors" : ""
                                )}
                                onClick={() => selectedChar.current_state?.location_id && onOpenLocation(selectedChar.current_state.location_id)}
                            >
                                <MapPin className="w-2.5 h-2.5" />
                                <span className="text-[10px] md:text-[11px] truncate max-w-[80px] md:max-w-[120px]">
                                    {data?.world?.locations?.find((l: any) => l.id === selectedChar.current_state?.location_id)?.name || selectedChar.current_state?.location_id || "Unknown"}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => {
                            window.location.href = `/simulation/vn?story_id=${selectedStoryId}&character_id=${selectedChar.id}`;
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 transition-all"
                        title="Enter first person POV mode"
                    >
                        <Eye className="w-4 h-4" />
                        Play POV
                    </button>
                    <button
                        onClick={onOpenInspect}
                        className="p-2 md:p-2.5 rounded-md hover:bg-white/[0.03] text-white/40 hover:text-white/80 transition-all"
                    >
                        <Settings2 className="w-[18px] h-[18px]" />
                    </button>
                    <button
                        onClick={handleCloseInternal}
                        className="p-2 md:p-2.5 rounded-md hover:bg-white/[0.03] text-white/40 hover:text-white/80 transition-all"
                    >
                        <X className="w-[18px] h-[18px]" />
                    </button>
                </div>
            </header>

            {/* Body */}
            <div className="flex-1 flex min-h-0 relative">
                {/* Sidebar */}
                <aside className={cn(
                    "w-[270px] border-r border-white/[0.05] flex flex-col flex-shrink-0 bg-[#080809] transition-transform duration-300 z-30",
                    "fixed inset-y-0 left-0 md:relative md:translate-x-0",
                    isSidebarOpen ? "translate-x-0" : "-translate-x-full"
                )}>
                    <div className="p-3 space-y-1 border-b border-white/[0.04]">
                        <TabButton active={residentTab === "conversation"} onClick={() => { setResidentTab("conversation"); setIsSidebarOpen(false); }} icon={MessageSquare} label="Conversations" count={threads.length} />
                        <TabButton active={residentTab === "memory"} onClick={() => { setResidentTab("memory"); setIsSidebarOpen(false); }} icon={Brain} label="Memories" count={memoryCount} />
                        <TabButton active={residentTab === "comics"} onClick={() => { setResidentTab("comics"); setIsSidebarOpen(false); }} icon={ImageIcon} label="Comics" count={charComics.length} />
                        <TabButton active={residentTab === "behavior"} onClick={() => { setResidentTab("behavior"); setIsSidebarOpen(false); }} icon={Target} label="Behavior" count={selectedChar.behavior_guidelines?.length || 0} />
                    </div>

                    {residentTab === "conversation" && (
                        <div className="flex-1 overflow-y-auto px-3 py-3">
                            <div className="px-3 pb-2">
                                <span className="text-xs font-medium text-white/30 tracking-wider">THREADS</span>
                            </div>
                            <div className="space-y-0.5">
                                {threads.map((thread: any) => (
                                    <ThreadItem
                                        key={thread.key}
                                        thread={thread}
                                        isActive={selectedThreadKey === thread.key}
                                        relationships={selectedChar.relationships}
                                        onClick={() => { setSelectedThreadKey(thread.key); setIsSidebarOpen(false); }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </aside>

                {/* Mobile Sidebar Overlay */}
                {isSidebarOpen && (
                    <div
                        className="fixed inset-0 bg-black/60 z-20 md:hidden"
                        onClick={() => setIsSidebarOpen(false)}
                    />
                )}

                {/* Main Content */}
                <section className="flex-1 flex flex-col min-h-0 bg-[#0c0c0e] w-full">
                    {residentTab === "conversation" ? (
                        <>
                            <div className="h-auto md:h-14 border-b border-white/[0.05] px-4 md:px-6 py-3 md:py-0 flex flex-col md:flex-row md:items-center justify-between gap-3 flex-shrink-0">
                                <div className="flex items-center gap-2">
                                    <h3 className="text-[13px] md:text-sm font-semibold text-white/90 tracking-tight truncate">
                                        {selectedThread?.title || "Conversation"}
                                    </h3>
                                    {selectedThread && (
                                        <span className="text-[10px] md:text-xs text-white/30 shrink-0">· {selectedThread.messages.length}</span>
                                    )}
                                </div>

                                <div className="flex items-center justify-between md:justify-end gap-2">
                                    {selectedThread?.atmosphere && (
                                        <div className="md:block scale-90 md:scale-100 origin-right">
                                            <AtmosphereIndicator atmosphere={selectedThread.atmosphere} />
                                        </div>
                                    )}

                                    {(selectedThread?.type === "partner" || selectedThread?.type === "group") && (
                                        <div className="flex items-center gap-1.5 md:gap-2">
                                            <button
                                                onClick={() => {
                                                    if (selectedThread.type === "group") {
                                                        const locId = selectedThread.key.replace("group-", "");
                                                        onClearConversation(undefined, locId);
                                                    } else {
                                                        onClearConversation(selectedThread.partnerId!);
                                                    }
                                                }}
                                                className="flex items-center gap-1 px-2 py-1 md:px-3 md:py-1.5 rounded-lg text-[10px] md:text-xs font-semibold text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 transition-all"
                                                title="Start a new interaction"
                                            >
                                                <Plus className="w-3 md:w-3.5 h-3 md:h-3.5" />
                                                New
                                            </button>
                                            <button
                                                onClick={() => {
                                                    if (selectedThread.type === "group") {
                                                        const locId = selectedThread.key.replace("group-", "");
                                                        onClearConversation(undefined, locId);
                                                    } else {
                                                        onClearConversation(selectedThread.partnerId!);
                                                    }
                                                }}
                                                className="flex items-center gap-1 px-2 py-1 md:px-3 md:py-1.5 rounded-lg text-[10px] md:text-xs font-medium text-white/30 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                                                title="Wipe all logs"
                                            >
                                                <Trash2 className="w-3 md:w-3.5 h-3 md:h-3.5" />
                                                Wipe
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div ref={messagesRef} className="flex-1 overflow-y-auto px-4 md:px-6 py-6 space-y-5">
                                {!selectedThread || selectedThread.messages.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-center">
                                        <div className="w-12 h-12 md:w-14 md:h-14 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-4">
                                            <MessageSquare className="w-5 h-5 md:w-6 md:h-6 text-white/20" />
                                        </div>
                                        <p className="text-sm font-medium text-white/60">No messages yet</p>
                                        <p className="text-xs text-white/35 mt-1">Start a conversation below</p>
                                    </div>
                                ) : (
                                    selectedThread.messages.map((msg: any, idx: number) => {
                                        const isOwn = msg.isSelf;
                                        const isDivine = msg.kind === "divine";
                                        const showUnreadMarker = idx === lastReadIndex + 1 && lastReadIndex !== -1 && idx < selectedThread.messages.length;

                                        return (
                                            <React.Fragment key={msg.id}>
                                                {showUnreadMarker && (
                                                    <div className="flex items-center gap-4 py-4">
                                                        <div className="h-px flex-1 bg-indigo-500/20" />
                                                        <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-2 py-0.5 rounded">Unread Messages</span>
                                                        <div className="h-px flex-1 bg-indigo-500/20" />
                                                    </div>
                                                )}
                                                {msg.kind === "meta" ? (
                                                    <div className="flex flex-col items-center gap-2 py-4">
                                                        <div className="h-px w-16 md:w-24 bg-white/10" />
                                                        <p className="text-[10px] md:text-[11px] font-medium text-white/30 italic px-4 md:px-8 text-center">{msg.text}</p>
                                                        <div className="h-px w-16 md:w-24 bg-white/10" />
                                                    </div>
                                                ) : (
                                                    <div className={cn("group flex flex-col gap-1.5", isOwn ? "items-end" : "items-start")}>
                                                        <div className="flex items-center gap-2 px-1">
                                                            {(selectedThread?.type === "group" || isDivine) && <span className="text-[9px] md:text-[10px] font-bold text-white/20 uppercase tracking-widest">{msg.sender}</span>}
                                                            {!isOwn && selectedThread?.type !== "group" && !isDivine && <span className="text-[11px] md:text-xs font-medium text-white/40">{msg.sender}</span>}
                                                            <button onClick={() => onDeleteMessage(msg)} className="opacity-100 md:opacity-0 md:group-hover:opacity-100 p-1 rounded text-white/20 hover:text-rose-400 transition-all">
                                                                <Trash2 className="w-3 h-3" />
                                                            </button>
                                                        </div>
                                                        {msg.imageUrl && (
                                                            <div className={cn("max-w-[90%] md:max-w-96 rounded-xl overflow-hidden border border-white/10 shadow-lg group/img relative mb-1 w-full max-w-[400px]")}>
                                                                <img src={getImageUrl(msg.imageUrl)} alt="" className="w-full h-auto" />
                                                                {msg.picPrompt && (
                                                                    <button
                                                                        onClick={() => onRegenerateChatImage(msg.id, selectedChar.id, msg.picPrompt)}
                                                                        className="absolute top-2 right-2 p-1.5 rounded-md bg-black/60 text-white/70 hover:text-white opacity-100 md:opacity-0 md:group-hover/img:opacity-100 transition-all  backdrop-blur-sm"
                                                                        title="Regenerate Image"
                                                                    >
                                                                        <RotateCw className="w-3.5 h-3.5" />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        )}
                                                        <div className={cn(
                                                            "max-w-[90%] md:max-w-[82%] rounded-lg px-3 md:px-4 py-2.5 md:py-3 text-[13px] md:text-sm leading-relaxed shadow-sm whitespace-pre-wrap",
                                                            isOwn
                                                                ? "bg-indigo-600 text-white rounded-br-md"
                                                                : isDivine
                                                                    ? msg.type === "oracle_report"
                                                                        ? "bg-slate-900 border border-indigo-500/30 text-indigo-100 font-mono text-[11px] md:text-xs rounded-bl-md shadow-[0_0_15px_rgba(99,102,241,0.15)]"
                                                                        : "bg-gradient-to-br from-amber-500/10 to-transparent border border-amber-500/15 text-amber-50 rounded-bl-md"
                                                                    : "bg-white/[0.04] border border-white/[0.06] text-white/90 rounded-bl-md"
                                                        )}>
                                                            {msg.text}
                                                        </div>
                                                    </div>
                                                )}
                                            </React.Fragment>
                                        );
                                    })
                                )}
                                {isWaitingForReply && (
                                    <div className="flex flex-col gap-1.5 items-end">
                                        <div className="flex items-center gap-2 px-1">
                                            <span className="text-xs font-medium text-white/40">{selectedChar.name}</span>
                                        </div>
                                        <div className="bg-white/[0.04] border border-white/[0.06] rounded-lg px-4 py-3 shadow-sm flex items-center gap-1">
                                            <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce [animation-delay:-0.3s]" />
                                            <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce [animation-delay:-0.15s]" />
                                            <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </>
                    ) : residentTab === "memory" ? (
                        <>
                            <div className="h-14 border-b border-white/[0.05] px-4 md:px-6 flex items-center justify-between flex-shrink-0">
                                <div className="flex items-center gap-2">
                                    <h3 className="text-sm font-semibold text-white/90">Timeline</h3>
                                    <span className="text-[10px] md:text-xs text-white/35 shrink-0">· {memoryCount} entries</span>
                                </div>
                                <button
                                    onClick={() => setIsAddingMemory(!isAddingMemory)}
                                    className={cn(
                                        "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] md:text-xs font-medium transition-all",
                                        isAddingMemory
                                            ? "bg-white/[0.05] text-white/70"
                                            : "bg-white/[0.03] text-indigo-400 hover:bg-indigo-500/10"
                                    )}
                                >
                                    {isAddingMemory ? <X className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                                    <span className="hidden sm:inline">{isAddingMemory ? "Cancel" : "Add Memory"}</span>
                                    <span className="sm:hidden">{isAddingMemory ? "X" : "Add"}</span>
                                </button>
                            </div>

                            <div className="px-4 md:px-6 py-3 bg-[#080809] border-b border-white/[0.04] space-y-3">
                                <div className="relative">
                                    <input
                                        type="text"
                                        placeholder="Search memories..."
                                        value={memorySearch}
                                        onChange={(e) => setMemorySearch(e.target.value)}
                                        className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg px-3.5 py-2 text-[11px] md:text-xs text-white/80 focus:outline-none transition-all"
                                    />
                                </div>
                                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                                    {[
                                        { id: "all", label: "All" },
                                        { id: "saw/heard", label: "Saw/Heard" },
                                        { id: "news", label: "News" },
                                        { id: "chat", label: "Chat" },
                                        { id: "actions", label: "Actions" },
                                    ].map((f) => (
                                        <button
                                            key={f.id}
                                            onClick={() => setMemoryFilter(f.id as any)}
                                            className={cn(
                                                "px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider transition-all whitespace-nowrap",
                                                memoryFilter === f.id
                                                    ? "bg-indigo-500 text-white"
                                                    : "bg-white/[0.03] text-white/40 border border-white/[0.05]"
                                            )}
                                        >
                                            {f.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4 md:py-6 space-y-3">
                                {(selectedChar as any).summary && (
                                    <div className="bg-white/[0.015] border border-white/[0.06] rounded-lg p-4 md:p-5 mb-2">
                                        <p className="text-[13px] md:text-sm text-white/75 leading-relaxed italic">"{(selectedChar as any).summary}"</p>
                                    </div>
                                )}

                                {isAddingMemory && (
                                    <div className="bg-white/[0.02] border border-white/[0.07] rounded-lg p-4">
                                        <textarea
                                            autoFocus
                                            value={newMemoryText ?? ""}
                                            onChange={(e) => setNewMemoryText(e.target.value)}
                                            placeholder="Describe a memory..."
                                            className="w-full bg-transparent text-sm text-white/90 focus:outline-none resize-none min-h-[70px]"
                                            rows={3}
                                        />
                                        <div className="flex justify-end mt-3">
                                            <button
                                                onClick={() => {
                                                    onAddMemory(selectedChar.id, newMemoryText);
                                                    setNewMemoryText("");
                                                    setIsAddingMemory(false);
                                                }}
                                                className="px-4 py-1.5 bg-white/[0.06] text-white text-[11px] font-medium rounded-lg"
                                            >
                                                Save
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {(() => {
                                    const filteredMemories = (selectedChar.memory || [])
                                        .map((mem: any, i: number) => ({ ...mem, originalIndex: i }))
                                        .filter((mem: any) => {
                                            if (memorySearch) {
                                                const searchLower = memorySearch.toLowerCase();
                                                const text = (mem.narrative || mem.event || mem.reason || mem.message || "").toLowerCase();
                                                const charName = (mem.character_name || "").toLowerCase();
                                                if (!text.includes(searchLower) && !charName.includes(searchLower)) return false;
                                            }
                                            if (memoryFilter === "all") return true;
                                            const event = (mem.event || mem.narrative || "").toLowerCase();
                                            const action = (mem.action_taken || "").toLowerCase();
                                            if (memoryFilter === "news") return event.startsWith("news:") || mem.category === "news";
                                            if (memoryFilter === "saw/heard") return action === "overheard_room_event" || event.startsWith("saw/heard") || mem.category === "saw/heard";
                                            if (memoryFilter === "chat") return action.startsWith("received_") || ["talk", "confront", "whisper", "chat"].includes(action) || mem.category === "chat";
                                            if (memoryFilter === "actions") return !event.startsWith("news:") && action !== "overheard_room_event" && !event.startsWith("saw/heard") && !action.startsWith("received_") && !["talk", "confront", "whisper", "chat"].includes(action) || mem.category === "actions";
                                            return true;
                                        });

                                    const grouped = groupMemoriesByDay(filteredMemories);
                                    const days = Object.keys(grouped).map(Number).sort((a, b) => b - a);

                                    if (filteredMemories.length === 0) {
                                        return (
                                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                                <Brain className="w-12 h-12 text-white/5 mb-4" />
                                                <p className="text-sm text-white/40">No memories found</p>
                                            </div>
                                        );
                                    }

                                    return days.map(day => (
                                        <div key={day} className="space-y-3">
                                            <div className="flex items-center gap-4 py-2">
                                                <div className="h-px flex-1 bg-white/[0.05]" />
                                                <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Day {day}</span>
                                                <div className="h-px flex-1 bg-white/[0.05]" />
                                            </div>
                                            
                                            {grouped[day].reverse().map((mem: any) => {
                                                const styles = getCategoryStyles(mem.category || (
                                                    (mem.event || "").toLowerCase().startsWith("news:") ? "news" :
                                                    (mem.action_taken === "overheard_room_event" || (mem.event || "").toLowerCase().startsWith("saw/heard")) ? "saw/heard" :
                                                    (mem.action_taken?.startsWith("received_") || ["talk", "confront", "whisper", "chat"].includes(mem.action_taken)) ? "chat" : "actions"
                                                ));
                                                const Icon = styles.icon;
                                                const isImportant = mem.importance > 0.7;

                                                return (
                                                    <div 
                                                        key={mem.originalIndex} 
                                                        className={cn(
                                                            "group relative rounded-xl bg-[#0d0d0f] border p-4 transition-all duration-300",
                                                            isImportant ? "border-amber-500/30 shadow-[0_0_20px_rgba(245,158,11,0.05)]" : "border-white/[0.05] hover:border-white/10",
                                                            isImportant ? "before:absolute before:inset-0 before:rounded-xl before:bg-amber-500/[0.02]" : ""
                                                        )}
                                                    >
                                                        <div className="flex items-start gap-4">
                                                            <div className={cn(
                                                                "w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors",
                                                                styles.bg, styles.color
                                                            )}>
                                                                <Icon className="w-4.5 h-4.5" />
                                                            </div>
                                                            
                                                            <div className="flex-1 min-w-0">
                                                                <div className="flex items-center justify-between mb-1.5">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className={cn("text-[10px] font-bold uppercase tracking-wider", styles.color)}>
                                                                            {styles.label}
                                                                        </span>
                                                                        <span className="text-[10px] text-white/20 font-mono">
                                                                            {Math.floor(mem.timestamp || 0)}h
                                                                        </span>
                                                                        {isImportant && (
                                                                            <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-amber-500/10 text-amber-500 text-[8px] font-black uppercase tracking-tighter">
                                                                                Major Event
                                                                            </span>
                                                                        )}
                                                                    </div>

                                                                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                        <button
                                                                            onClick={async () => {
                                                                                setIsGeneratingMemoryComic(mem.originalIndex);
                                                                                try {
                                                                                    await onGenerateMemoryComic(mem.narrative || mem.event || mem.reason || mem.message || "");
                                                                                } catch (e) {
                                                                                    console.error(e);
                                                                                } finally {
                                                                                    setIsGeneratingMemoryComic(null);
                                                                                }
                                                                            }}
                                                                            className="p-1.5 text-white/20 hover:text-indigo-400 transition-colors"
                                                                            title="Generate Comic"
                                                                        >
                                                                            {isGeneratingMemoryComic === mem.originalIndex ? (
                                                                                <Loader2 className="w-3 h-3 animate-spin" />
                                                                            ) : (
                                                                                <ImageIcon className="w-3 h-3" />
                                                                            )}
                                                                        </button>
                                                                        <button onClick={() => onEditMemory(selectedChar.id, mem.originalIndex, mem.event || mem.reason || "")} className="p-1.5 text-white/20 hover:text-white"><Pencil className="w-3 h-3" /></button>
                                                                        <button onClick={() => onDeleteMemory(selectedChar.id, mem.originalIndex)} className="p-1.5 text-white/20 hover:text-rose-400"><Trash2 className="w-3 h-3" /></button>
                                                                    </div>
                                                                </div>
                                                                <p className={cn(
                                                                    "text-[13px] leading-relaxed",
                                                                    isImportant ? "text-white/90 font-medium" : "text-white/60"
                                                                )}>
                                                                    {mem.narrative || mem.event || mem.reason || mem.message || "Recorded."}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ));
                                })()}
                            </div>
                        </>
                    ) : residentTab === "comics" ? (
                        <>
                            <div className="h-14 border-b border-white/[0.05] px-4 md:px-6 flex items-center justify-between flex-shrink-0">
                                <h3 className="text-sm font-semibold text-white/90">Comics</h3>
                            </div>
                            <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 space-y-4">
                                {charComics.map((comic: any) => (
                                    <div key={comic._id || comic.id} className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                                        <div className="flex items-center justify-between mb-2">
                                            <h4 className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest truncate max-w-[150px]">{comic.storyboard?.chapter_title || "Memory"}</h4>
                                            <span className="text-[9px] text-white/20">{formatDate(comic.timestamp)}</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            {(comic.storyboard?.panels || []).slice(0, 4).map((panel: any, idx: number) => (
                                                <div key={idx} className="aspect-square bg-white/[0.02] rounded-lg overflow-hidden">
                                                    <img src={getImageUrl(panel.image_url)} alt="" className="w-full h-full object-cover" />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : residentTab === "behavior" ? (
                        <>
                            <div className="h-14 border-b border-white/[0.05] px-4 md:px-6 flex items-center flex-shrink-0">
                                <h3 className="text-sm font-semibold text-white/90">Behavior</h3>
                            </div>
                            <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 space-y-6">
                                <div className="space-y-4">
                                    <SectionLabel>Directives</SectionLabel>
                                    <div className="space-y-2">
                                        {(selectedChar.behavior_guidelines || []).map((g: string, idx: number) => (
                                            <div key={idx} className="flex gap-2">
                                                <input value={g} onChange={(e) => {
                                                    const next = [...selectedChar.behavior_guidelines];
                                                    next[idx] = e.target.value;
                                                    onSave({ ...selectedChar, behavior_guidelines: next });
                                                }} className="flex-1 bg-white/[0.02] border border-white/[0.06] rounded-md px-3 py-1.5 text-xs text-white/80" />
                                                <button onClick={() => {
                                                    const next = selectedChar.behavior_guidelines.filter((_: any, i: number) => i !== idx);
                                                    onSave({ ...selectedChar, behavior_guidelines: next });
                                                }} className="text-white/20 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-white/20">
                            <Brain className="w-10 h-10 mb-4 opacity-10" />
                            <p className="text-xs">Select a tab</p>
                        </div>
                    )}

                    {/* Input Area */}
                    {residentTab === "conversation" && (
                        <div className="border-t border-white/[0.05] p-3 md:p-5 flex-shrink-0 bg-[#0a0a0b]">
                            {showImagePrompt && (
                                <div className="mb-3 bg-white/[0.02] border border-white/[0.06] rounded-lg p-3">
                                    <textarea
                                        value={imagePrompt ?? ""}
                                        onChange={(e) => setImagePrompt(e.target.value)}
                                        className="w-full bg-transparent text-xs text-white/85 focus:outline-none min-h-[50px] resize-none"
                                    />
                                    <div className="flex justify-end gap-2 pt-2">
                                        <button onClick={handleGenerateImage} disabled={isGeneratingImage} className="px-3 py-1 bg-indigo-600 text-white text-[10px] font-medium rounded-md">
                                            {isGeneratingImage ? "..." : "Generate"}
                                        </button>
                                    </div>
                                </div>
                            )}

                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    handleTalk(generatedImageUrl, responseLength, influenceType);
                                    setGeneratedImageUrl(null);
                                }}
                                className="rounded-lg border bg-white/[0.02] border-white/[0.06]"
                            >
                                <input
                                    value={chatMessage ?? ""}
                                    onChange={(e) => setChatMessage(e.target.value)}
                                    placeholder={impersonationId === "divine" ? "Divine Voice..." : `Message as ${getSpeakerName()}...`}
                                    className="w-full bg-transparent border-none focus:outline-none text-[13px] px-3.5 py-3 placeholder-white/25 text-white"
                                />

                                <div className="flex items-center justify-between px-2.5 py-2 border-t border-white/[0.05]">
                                    <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-[200px] md:max-w-none">
                                        <div className="relative shrink-0">
                                            <select
                                                value={String(impersonationId ?? "")}
                                                onChange={(e) => setImpersonationId(e.target.value)}
                                                className="appearance-none bg-white/[0.03] border border-white/[0.06] rounded-sm pl-2 pr-5 py-1 text-[9px] font-bold uppercase tracking-wider text-white/60"
                                            >
                                                <option value="divine">DIVINE</option>
                                                <option value={String(selectedChar.id)}>SELF</option>
                                                {data?.characters?.filter((c: any) => !sameId(c.id, selectedChar.id)).map((c: any) => <option key={c.id} value={String(c.id)}>{c.name.split(' ')[0]}</option>)}
                                            </select>
                                            <ChevronDown className="w-2.5 h-2.5 text-white/20 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                        </div>

                                        {impersonationId === "divine" && (
                                            <div className="relative shrink-0">
                                                <select
                                                    value={influenceType ?? "direct"}
                                                    onChange={(e) => setInfluenceType(e.target.value as any)}
                                                    className="appearance-none bg-indigo-500/10 border border-indigo-500/20 rounded-sm pl-2 pr-5 py-1 text-[9px] font-bold uppercase tracking-wider text-indigo-400"
                                                >
                                                    <option value="direct">📣 DIR</option>
                                                    <option value="whisper">🤫 WHP</option>
                                                    <option value="dream">✨ DRM</option>
                                                    <option value="nudge">🌱 NDG</option>
                                                </select>
                                                <ChevronDown className="w-2.5 h-2.5 text-indigo-400/40 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                            </div>
                                        )}

                                        <button type="button" onClick={() => setShowImagePrompt(!showImagePrompt)} className={cn("p-1.5 rounded transition-all", showImagePrompt ? "text-indigo-400 bg-indigo-500/10" : "text-white/25 hover:text-white/50")}><ImageIcon className="w-3.5 h-3.5" /></button>

                                        <div className="relative shrink-0">
                                            <select
                                                value={responseLength ?? "medium"}
                                                onChange={(e) => setResponseLength(e.target.value as any)}
                                                className="appearance-none bg-white/[0.03] border border-white/[0.06] rounded-sm pl-2 pr-5 py-1 text-[9px] font-bold uppercase tracking-wider text-white/40"
                                                title="Response Length"
                                            >
                                                <option value="short">SHORT</option>
                                                <option value="medium">MEDIUM</option>
                                                <option value="long">LONG</option>
                                                <option value="storytelling">STORY</option>
                                                <option value="flashback">FLASH</option>
                                            </select>
                                            <ChevronDown className="w-2.5 h-2.5 text-white/20 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                        </div>

                                        <button 
                                            type="button" 
                                            onClick={() => {
                                                setChatMessage("/world");
                                            }} 
                                            className="p-1.5 rounded text-white/25 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all"
                                            title="World Status Report"
                                        >
                                            <Zap className="w-3.5 h-3.5" />
                                        </button>
                                    </div>

                                    <button type="submit" disabled={!(chatMessage || "").trim()} className={cn("p-1.5 rounded-md transition-all", (chatMessage || "").trim() ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20" : "bg-white/[0.03] text-white/20")}><Send className="w-3.5 h-3.5" /></button>
                                </div>
                            </form>
                        </div>
                    )}
                </section>
            </div>
        </aside>
    );
};