import React, { useMemo, useState } from "react";
import {
    MapPin,
    Users,
    MessageSquare,
    Sparkles,
    X,
    Image as ImageIcon,
    Loader2,
    Send,
    Trash2,
    Info,
    Mic,
    ChevronLeft,
    ChevronRight,
    PanelLeftClose,
    PanelLeftOpen,
} from "lucide-react";
import { getImageUrl, sameId } from "../constants";
import { CharacterAvatar } from "./SharedUI";

const cn = (...c: any[]) => c.filter(Boolean).join(" ");

interface LocationWindowProps {
    location: any;
    data: any;
    selectedStoryId: string | null;
    threads: any[];
    onClose: () => void;
    onClearConversation: (partnerId: any, locationId?: string) => void;
    handleTalk: (
        imageUrl?: string | null,
        responseLength?: "short" | "medium" | "long" | "storytelling" | "flashback",
        influenceType?: string,
        messageOverride?: string | null,
        picPrompt?: string | null
    ) => void;
    onGenerateLocationImage: (locId: string) => void;
    isGeneratingImage: boolean;
    impersonationId: string | number | "divine";
    setImpersonationId: (id: string | number | "divine") => void;
    isWaitingForReply: boolean;
    messagesRef: React.RefObject<HTMLDivElement | null>;
    onOpenResidentChat?: (id: string | number) => void;
    chatMessage: string;
    setChatMessage: (msg: string) => void;
}

export const LocationWindow = ({
    location,
    data,
    threads,
    onClose,
    onClearConversation,
    handleTalk,
    onGenerateLocationImage,
    isGeneratingImage,
    impersonationId,
    setImpersonationId,
    onOpenResidentChat,
    chatMessage,
    setChatMessage,
    isWaitingForReply,
    messagesRef,
}: LocationWindowProps) => {
    const [isClosing, setIsClosing] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [responseLength, setResponseLength] = useState<"short" | "medium" | "long" | "storytelling" | "flashback">("medium");

    const charactersPresent = useMemo(() => {
        return (data?.characters || []).filter((c: any) =>
            sameId(c.current_state?.location_id, location.id)
        );
    }, [data?.characters, location.id]);

    const groupThread = useMemo(() => {
        return threads.find((t) => 
            t.key.startsWith('group-') && sameId(t.key.replace('group-', ''), location.id)
        );
    }, [threads, location.id]);


    const messages = groupThread?.messages || [];

    const handleCloseInternal = () => {
        setIsClosing(true);
        setTimeout(onClose, 250);
    };

    const handleSendMessage = () => {
        if (!chatMessage.trim() || isWaitingForReply) return;
        handleTalk(null, responseLength, "direct");
    };

    return (
        <div
            className={cn(
                "fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-md p-0 md:p-6",
                "transition-all duration-250 ease-out",
                isClosing ? "opacity-0" : "opacity-100"
            )}
            onClick={handleCloseInternal}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className={cn(
                    "relative flex h-full w-full overflow-hidden bg-[#09090b] shadow-2xl shadow-black/60",
                    "border border-white/[0.08] md:rounded-2xl",
                    "transition-all duration-250 ease-out",
                    isClosing ? "scale-[0.98] opacity-0" : "scale-100 opacity-100"
                )}
            >
                {/* Mobile Sidebar Overlay */}
                {sidebarOpen && (
                    <div
                        className="absolute inset-0 z-20 bg-black/60 backdrop-blur-sm md:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                {/* Sidebar */}
                <aside
                    className={cn(
                        "absolute inset-y-0 left-0 z-30 flex w-[85vw] max-w-sm flex-col border-r border-white/[0.06] bg-[#0a0a0c] md:relative md:w-[340px] md:translate-x-0",
                        "transition-transform duration-300 ease-out",
                        sidebarOpen ? "translate-x-0" : "-translate-x-full"
                    )}
                >
                    {/* Image Header */}
                    <div className="relative h-[220px] shrink-0 overflow-hidden bg-[#111113]">
                        {location.image_url ? (
                            <img
                                src={getImageUrl(location.image_url)}
                                alt={location.name}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <div className="flex h-full flex-col items-center justify-center gap-4 bg-gradient-to-b from-white/[0.02] to-transparent text-center">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.02] text-white/30">
                                    <MapPin className="h-5 w-5" />
                                </div>
                                <button
                                    onClick={() => onGenerateLocationImage(location.id)}
                                    disabled={isGeneratingImage}
                                    className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-white/70 transition-all hover:bg-white/[0.06] hover:text-white disabled:opacity-50"
                                >
                                    {isGeneratingImage ? (
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    ) : (
                                        <ImageIcon className="h-3.5 w-3.5" />
                                    )}
                                    Generate Image
                                </button>
                            </div>
                        )}

                        {location.image_url && (
                            <button
                                onClick={() => onGenerateLocationImage(location.id)}
                                disabled={isGeneratingImage}
                                className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-black/40 text-white/70 backdrop-blur-md transition-all hover:bg-black/60 hover:text-white disabled:opacity-50"
                                title="Regenerate image"
                            >
                                {isGeneratingImage ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                    <ImageIcon className="h-3.5 w-3.5" />
                                )}
                            </button>
                        )}

                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#0a0a0c] via-[#0a0a0c]/80 to-transparent p-5 pt-10">
                            <div className="mb-1.5 flex items-center gap-2">
                                <span className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-400">
                                    {location.type || "Location"}
                                </span>
                            </div>
                            <h2 className="text-xl font-semibold tracking-tight text-white">
                                {location.name}
                            </h2>
                        </div>
                    </div>

                    {/* Sidebar Content */}
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-5">
                        {/* Description */}
                        <section className="mb-6">
                            <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-widest text-white/40">
                                <Info className="h-3 w-3" />
                                Context
                            </div>
                            <p className="text-sm leading-relaxed text-white/60">
                                {location.description || "No detailed description has been written for this location yet."}
                            </p>
                        </section>

                        {/* Residents */}
                        <section>
                            <div className="mb-3 flex items-center justify-between">
                                <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-widest text-white/40">
                                    <Users className="h-3 w-3" />
                                    Present
                                </div>
                                <span className="rounded-full bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium text-white/50">
                                    {charactersPresent.length}
                                </span>
                            </div>

                            {charactersPresent.length > 0 ? (
                                <div className="space-y-1.5">
                                    {charactersPresent.map((char: any) => (
                                        <button
                                            key={char.id}
                                            onClick={() => onOpenResidentChat?.(char.id)}
                                            className="group flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-all hover:bg-white/[0.04]"
                                        >
                                            <div className="relative shrink-0">
                                                <div className="h-10 w-10 overflow-hidden rounded-lg border border-white/[0.06] bg-white/[0.03]">
                                                    <img
                                                        src={getImageUrl(char.avatar || char.image_url) || `https://api.dicebear.com/7.x/avataaars/svg?seed=${char.name}`}
                                                        alt={char.name}
                                                        className="h-full w-full object-cover"
                                                    />
                                                </div>
                                                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0a0a0c] bg-emerald-500" />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2">
                                                    <h4 className="truncate text-sm font-medium text-white/90">
                                                        {char.name}
                                                    </h4>
                                                    {char.role && (
                                                        <span className="truncate rounded bg-white/[0.04] px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide text-white/40">
                                                            {char.role}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="mt-0.5 truncate text-xs text-white/40">
                                                    {char.current_state?.mood || "Neutral"}
                                                </p>
                                            </div>

                                            <MessageSquare className="h-4 w-4 text-white/0 transition-all group-hover:text-white/40" />
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="rounded-xl border border-dashed border-white/[0.06] bg-white/[0.01] p-6 text-center">
                                    <Users className="mx-auto mb-2 h-5 w-5 text-white/20" />
                                    <p className="text-xs text-white/40">No one is currently here.</p>
                                </div>
                            )}
                        </section>
                    </div>

                    {/* Sidebar Footer */}
                    <div className="border-t border-white/[0.06] p-4">
                        <button
                            onClick={() => onClearConversation(undefined, location.id)}
                            className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/[0.06] px-4 py-2 text-xs font-medium text-white/40 transition-all hover:border-rose-500/20 hover:bg-rose-500/5 hover:text-rose-400"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                            Clear Conversation
                        </button>
                    </div>
                </aside>

                {/* Main Chat Area */}
                <main className="flex min-w-0 flex-1 flex-col bg-[#09090b]">
                    {/* Header */}
                    <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/[0.06] px-4">
                        <div className="flex min-w-0 items-center gap-3">
                            <button
                                onClick={() => setSidebarOpen((v) => !v)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.02] text-white/50 transition-all hover:bg-white/[0.05] hover:text-white"
                                title={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
                            >
                                {sidebarOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
                            </button>

                            <div className="min-w-0">
                                <h3 className="truncate text-sm font-semibold text-white/90">
                                    {location.name}
                                </h3>
                                <p className="truncate text-[11px] text-white/40">
                                    {charactersPresent.length} present · {messages.length} messages
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={handleCloseInternal}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/40 transition-all hover:bg-white/[0.05] hover:text-white"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </header>

                    {/* Messages */}
                    <div
                        ref={messagesRef}
                        className="flex-1 overflow-y-auto custom-scrollbar px-4 py-6 md:px-8"
                    >
                        {messages.length === 0 ? (
                            <div className="flex h-full items-center justify-center">
                                <div className="max-w-xs text-center">
                                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.02] text-white/30">
                                        <Sparkles className="h-5 w-5" />
                                    </div>
                                    <h4 className="text-sm font-semibold text-white/80">
                                        Start the scene
                                    </h4>
                                    <p className="mt-1.5 text-xs leading-relaxed text-white/40">
                                        Send a message to influence what happens at{" "}
                                        <span className="font-medium text-white/60">{location.name}</span>.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="mx-auto max-w-3xl space-y-4">
                                {messages.map((msg: any, idx: number) => {
                                    const isOwn = msg.isSelf;

                                    return (
                                        <div
                                            key={msg.id || idx}
                                            className={cn("flex gap-2.5", isOwn ? "justify-end" : "justify-start")}
                                        >
                                            {!isOwn && (
                                                <div className="mt-0.5 shrink-0">
                                                    <CharacterAvatar
                                                        name={msg.sender}
                                                        imageUrl={msg.senderAvatar}
                                                        size="sm"
                                                    />
                                                </div>
                                            )}

                                            <div className={cn("flex max-w-[80%] flex-col", isOwn ? "items-end" : "items-start")}>
                                                <span className="mb-1 px-1 text-[10px] font-medium text-white/30">
                                                    {msg.sender}
                                                </span>

                                                <div
                                                    className={cn(
                                                        "rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                                                        isOwn
                                                            ? "rounded-tr-sm bg-indigo-500/15 text-indigo-50/90 border border-indigo-500/20"
                                                            : "rounded-tl-sm bg-white/[0.04] text-white/80 border border-white/[0.06]"
                                                    )}
                                                >
                                                    {msg.text}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}

                                {isWaitingForReply && (
                                    <div className="flex items-center gap-2.5">
                                        <div className="h-7 w-7 rounded-full border border-white/[0.06] bg-white/[0.03]" />
                                        <div className="rounded-2xl rounded-tl-sm border border-white/[0.06] bg-white/[0.04] px-4 py-3">
                                            <div className="flex gap-1">
                                                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/40" />
                                                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/40 [animation-delay:120ms]" />
                                                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/40 [animation-delay:240ms]" />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Input */}
                    <footer className="shrink-0 border-t border-white/[0.06] bg-[#09090b] p-4 md:p-5">
                        <div className="mx-auto max-w-3xl">
                            <div className="mb-2 flex items-center justify-between gap-3 px-1">
                                <div className="flex items-center gap-2">
                                    <Mic className="h-3.5 w-3.5 text-white/30" />
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-white/30">
                                        Speaking as
                                    </span>
                                    <select
                                        value={impersonationId}
                                        onChange={(e) => setImpersonationId(e.target.value)}
                                        className="cursor-pointer appearance-none rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-white/70 outline-none transition-all hover:bg-white/[0.06] focus:border-indigo-500/30"
                                    >
                                        <option value="divine">Divine Voice</option>
                                        {(data?.characters || []).map((c: any) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-white/30">
                                        Length
                                    </span>
                                    <select
                                        value={responseLength}
                                        onChange={(e) => setResponseLength(e.target.value as any)}
                                        className="cursor-pointer appearance-none rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-white/70 outline-none transition-all hover:bg-white/[0.06] focus:border-indigo-500/30"
                                    >
                                        <option value="short">Short</option>
                                        <option value="medium">Medium</option>
                                        <option value="long">Long</option>
                                        <option value="storytelling">Storytelling</option>
                                        <option value="flashback">Flashback</option>
                                    </select>
                                </div>

                                <span className="hidden text-[10px] text-white/20 sm:block">
                                    Enter to send · Shift+Enter for new line
                                </span>
                            </div>

                            <div className="flex items-end gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-2 transition-all focus-within:border-indigo-500/30 focus-within:ring-1 focus-within:ring-indigo-500/20">
                                <textarea
                                    value={chatMessage}
                                    onChange={(e) => setChatMessage(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" && !e.shiftKey) {
                                            e.preventDefault();
                                            handleSendMessage();
                                        }
                                    }}
                                    placeholder={`Write something into ${location.name}...`}
                                    rows={1}
                                    className="max-h-32 min-h-[40px] flex-1 resize-none bg-transparent px-3 py-2 text-sm leading-relaxed text-white outline-none placeholder:text-white/25"
                                />

                                <button
                                    onClick={handleSendMessage}
                                    disabled={!chatMessage.trim() || isWaitingForReply}
                                    className={cn(
                                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all",
                                        chatMessage.trim() && !isWaitingForReply
                                            ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 hover:bg-indigo-400"
                                            : "bg-white/[0.03] text-white/20 cursor-not-allowed"
                                    )}
                                >
                                    {isWaitingForReply ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <Send className="h-4 w-4" />
                                    )}
                                </button>
                            </div>
                        </div>
                    </footer>
                </main>
            </div>
        </div>
    );
};