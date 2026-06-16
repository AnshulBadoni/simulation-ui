import React, { useState, useMemo, useRef, useEffect } from "react";
import {
    Clock, MapPin, MessageCircle, Swords, Footprints,
    Brain, ChevronDown, ChevronRight, User, Filter,
    Zap, MoreHorizontal, Globe, Trash2, Image, RefreshCw
} from "lucide-react";
import { CharacterAvatar } from "./SharedUI";
import { StageSceneModal } from "./StageSceneModal";
import { Character } from "../types";

// === TYPES ===

type EventType = "major" | "dialogue" | "action" | "reaction" | "movement" | "thought" | "system";
type Importance = "critical" | "high" | "normal" | "minor";

interface SceneEvent {
    id?: string;
    timestamp?: string | number;
    created_at?: string;
    type?: string;
    importance?: Importance;
    character_id?: string;
    character_name?: string;
    character_avatar?: string;
    location_id?: string;
    location?: string;
    location_name?: string;
    // Content fields - support multiple formats
    content?: string;
    narrative?: string;
    message?: string;
    event?: string;
    // Metadata
    reason?: string;
    target?: string;
    target_id?: string;
    parent_id?: string;
    image_url?: string;
    metadata?: {
        emotional_valence?: "positive" | "negative" | "neutral" | "tense";
        is_climax?: boolean;
    };
}

interface Location {
    id: string;
    name: string;
}

interface Scene {
    id: string;
    location_id: string;
    location_name: string;
    start_time: string;
    end_time: string;
    events: SceneEvent[];
    participants: Set<string>;
    arc_state: "rising" | "climax" | "falling" | "resolved";
}

interface SceneViewProps {
    events: SceneEvent[];
    characters: Character[];
    locations: Location[];
    onOpenLocation: (id: string) => void;
    onStageScene: (data: {
        char_ids: string[];
        location_id: string;
        situation: string
    }) => Promise<void>;
    onDeleteEvent: (id: string) => Promise<void>;
    onGenerateImage: (id: string, prompt: string) => Promise<void>;
    onDivineCommand: (speakerId: string, characterId: string, message: string, influenceType: string) => Promise<void>;
}

// === UTILITIES ===

const cn = (...classes: (string | boolean | undefined | null)[]) =>
    classes.filter(Boolean).join(" ");

// Get event content from various possible fields
const getEventContent = (event: SceneEvent): string => {
    return event.content || event.narrative || event.message || event.event || "";
};

// Get event timestamp from various possible fields
const getEventTimestamp = (event: SceneEvent): string => {
    return String(event.timestamp || event.created_at || new Date().toISOString());
};

// Get location name from various possible fields
const getLocationName = (event: SceneEvent): string => {
    return event.location_name || event.location || "Unknown Location";
};

// Get location ID
const getLocationId = (event: SceneEvent): string => {
    return event.location_id || "unknown";
};

// Format relative time
const formatRelativeTime = (timestamp: string): string => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMs = now.getTime() - time.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return time.toLocaleDateString();
};

// Calculate difference in minutes between two dates
const differenceInMinutes = (date1: Date, date2: Date): number => {
    return Math.floor((date1.getTime() - date2.getTime()) / 60000);
};

// Determine event type from data
const inferEventType = (event: SceneEvent): EventType => {
    if (event.type === "thought" || event.reason && !getEventContent(event)) return "thought";
    if (event.type === "dialogue" || event.message) return "dialogue";
    if (event.type === "major" || event.importance === "critical") return "major";
    if (event.type === "movement") return "movement";
    if (event.type === "reaction" || event.parent_id) return "reaction";
    if (event.type === "action" || event.narrative) return "action";
    return "action";
};

// Determine event importance
const inferImportance = (event: SceneEvent): Importance => {
    if (event.importance) return event.importance;
    if (event.metadata?.is_climax) return "critical";
    if (event.type === "major") return "high";
    return "normal";
};

// Detect scene boundaries: location change or >5min gap
const groupIntoScenes = (events: SceneEvent[], locations: Location[]): Scene[] => {
    if (events.length === 0) return [];

    const locationMap = new Map(locations.map(l => [String(l.id), l.name]));

    // Filter valid events and sort by time
    const validEvents = events.filter(e => {
        const content = getEventContent(e);
        return content && (e.type === "action" || e.character_name || e.narrative || e.message);
    });

    if (validEvents.length === 0) return [];

    const sorted = [...validEvents].sort((a, b) =>
        new Date(getEventTimestamp(a)).getTime() - new Date(getEventTimestamp(b)).getTime()
    );

    const scenes: Scene[] = [];
    let currentScene: Scene | null = null;

    sorted.forEach((event, idx) => {
        const eventTime = new Date(getEventTimestamp(event));
        const prevEvent = idx > 0 ? sorted[idx - 1] : null;
        const prevTime = prevEvent ? new Date(getEventTimestamp(prevEvent)) : null;
        const timeGap = prevTime ? differenceInMinutes(eventTime, prevTime) : 0;
        const locationChanged = prevEvent && getLocationId(prevEvent) !== getLocationId(event);

        // Start new scene if: first event, location change, or >5min gap
        if (!currentScene || locationChanged || timeGap > 5) {
            if (currentScene && prevEvent) {
                currentScene.end_time = getEventTimestamp(prevEvent);
                scenes.push(currentScene);
            }

            currentScene = {
                id: `scene-${event.id || idx}`,
                location_id: getLocationId(event),
                location_name: locationMap.get(getLocationId(event)) || getLocationName(event),
                start_time: getEventTimestamp(event),
                end_time: getEventTimestamp(event),
                events: [],
                participants: new Set(),
                arc_state: "rising"
            };
        }

        currentScene.events.push(event);
        if (event.character_id) currentScene.participants.add(event.character_id);

        // Detect climax
        const importance = inferImportance(event);
        if (importance === "critical" || event.metadata?.is_climax) {
            currentScene.arc_state = "climax";
        } else if (currentScene.arc_state === "climax" && importance === "normal") {
            currentScene.arc_state = "falling";
        }
    });

    if (currentScene) scenes.push(currentScene);
    return scenes;
};

const getEventIcon = (type: EventType) => {
    switch (type) {
        case "dialogue": return MessageCircle;
        case "action": return Zap;
        case "major": return Swords;
        case "movement": return Footprints;
        case "thought": return Brain;
        case "reaction": return MessageCircle;
        default: return MoreHorizontal;
    }
};

const getImportanceStyles = (importance: Importance, type: EventType): string => {
    if (importance === "critical") {
        return "bg-red-950/30 border-red-500/30 shadow-lg shadow-red-900/10";
    }
    if (importance === "high") {
        return "bg-amber-950/20 border-amber-500/20";
    }
    if (importance === "minor") {
        return "bg-white/[0.02] border-white/[0.05] opacity-75";
    }
    if (type === "thought") {
        return "bg-indigo-950/20 border-indigo-500/20";
    }
    return "bg-white/[0.03] border-white/[0.08]";
};

// === COMPONENTS ===

const TimeGlue: React.FC<{
    from: Date;
    to: Date;
    locationChanged: boolean;
    newLocation?: string
}> = ({ from, to, locationChanged, newLocation }) => {
    const minutes = differenceInMinutes(to, from);

    let text = "";
    if (minutes < 1) text = "Moments later";
    else if (minutes < 5) text = "A few minutes pass";
    else if (minutes < 15) text = `${minutes} minutes later`;
    else if (minutes < 60) text = `${minutes} minutes later`;
    else text = `${Math.floor(minutes / 60)} hours later`;

    return (
        <div className="flex items-center gap-3 my-8 px-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            <div className="flex flex-col items-center">
                <span className="text-[10px] uppercase tracking-widest font-medium text-white/50">
                    {text}
                </span>
                {locationChanged && newLocation && (
                    <span className="text-[10px] text-indigo-400/80 flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3" />
                        {newLocation}
                    </span>
                )}
            </div>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        </div>
    );
};

const ThoughtPanel: React.FC<{ reason: string }> = ({ reason }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="mt-3 pt-3 border-t border-white/[0.06]">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 text-[11px] text-white/40 hover:text-white/60 transition-colors w-full group"
                type="button"
            >
                <Brain className="w-3 h-3 text-indigo-400/60" />
                <span className="font-medium">Internal reasoning</span>
                {isOpen ? (
                    <ChevronDown className="w-3 h-3 ml-auto" />
                ) : (
                    <ChevronRight className="w-3 h-3 ml-auto opacity-50 group-hover:opacity-100 transition-opacity" />
                )}
            </button>

            {isOpen && (
                <p className="mt-2 text-[11px] leading-relaxed text-white/50 italic pl-5 border-l-2 border-indigo-500/30 animate-fade-in">
                    {reason}
                </p>
            )}
        </div>
    );
};

const EventCard: React.FC<{
    event: SceneEvent;
    character?: Character;
    isReply?: boolean;
    isClimax?: boolean;
    onCommand?: (charId: string) => void;
    onDelete?: (id: string) => void;
    onGenerateImage?: (id: string, prompt: string) => void;
}> = ({ event, character, isReply, isClimax, onCommand, onDelete, onGenerateImage }) => {
    const eventType = inferEventType(event);
    const importance = inferImportance(event);
    const Icon = getEventIcon(eventType);
    const isThought = eventType === "thought";
    const content = getEventContent(event);
    const timestamp = getEventTimestamp(event);

    if (!content) return null;

    return (
        <div className={cn(
            "relative group transition-all duration-300",
            isReply && "ml-8 pl-4 border-l-2 border-white/10",
            isClimax && "scale-[1.01]"
        )}>
            {/* Thread line for replies */}
            {isReply && (
                <div className="absolute -left-[9px] top-0 w-4 h-4 border-b-2 border-l-2 border-white/10 rounded-bl-lg" />
            )}

            <div className={cn(
                "rounded-xl border p-4 transition-all duration-200 hover:border-white/20",
                getImportanceStyles(importance, eventType),
                isClimax && "ring-1 ring-amber-500/30"
            )}>
                {/* Header */}
                <div className="flex items-start gap-3 mb-3">
                    {!isThought && (
                        <div className="shrink-0">
                            <CharacterAvatar
                                name={event.character_name || "Unknown"}
                                imageUrl={character?.avatar || character?.portrait_url}
                                size="sm"
                            />
                        </div>
                    )}

                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            {!isThought && (
                                <span className="font-semibold text-sm text-white/90">
                                    {event.character_name || "Unknown"}
                                </span>
                            )}

                            {isThought && (
                                <span className="text-[10px] uppercase tracking-wider font-bold text-indigo-400/80 flex items-center gap-1">
                                    <Brain className="w-3 h-3" />
                                    Internal Thought
                                </span>
                            )}

                            {event.target && event.target !== "none" && (
                                <span className="text-xs text-white/40 flex items-center gap-1">
                                    <span className="text-white/20">→</span>
                                    <span className="text-indigo-300/80">{event.target}</span>
                                </span>
                            )}

                            <time
                                className="text-[10px] text-white/30 ml-auto tabular-nums mr-2"
                                dateTime={timestamp}
                            >
                                {formatRelativeTime(timestamp)}
                            </time>

                            {event.character_id && onCommand && (
                                <button
                                    onClick={() => onCommand(String(event.character_id))}
                                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-white/5 text-white/20 hover:text-indigo-400 transition-all"
                                    title="Command Character"
                                    type="button"
                                >
                                    <Zap className="w-3 h-3" />
                                </button>
                            )}

                            {onGenerateImage && (
                                <button
                                    onClick={() => onGenerateImage(event.id || "", content)}
                                    className={cn(
                                        "opacity-0 group-hover:opacity-100 p-1 rounded transition-all",
                                        (event).image_url ? "text-indigo-400 hover:bg-indigo-500/10" : "text-white/20 hover:text-indigo-400 hover:bg-indigo-500/10"
                                    )}
                                    title={(event).image_url ? "Regenerate image" : "Generate scene image"}
                                    type="button"
                                >
                                    {(event).image_url === "loading" ? (
                                        <RefreshCw className="w-3 h-3 animate-spin" />
                                    ) : (
                                        <Image className="w-3 h-3" />
                                    )}
                                </button>
                            )}

                            {onDelete && (
                                <button
                                    onClick={() => onDelete(event.id || "")}
                                    className="opacity-0 group-hover:opacity-100 p-1 rounded text-white/20 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                                    title="Delete event"
                                    type="button"
                                >
                                    <Trash2 className="w-3 h-3" />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Type indicator */}
                    <div className={cn(
                        "p-1.5 rounded-lg shrink-0",
                        importance === "critical" && "bg-red-500/20 text-red-400",
                        importance === "high" && "bg-amber-500/20 text-amber-400",
                        eventType === "dialogue" && importance === "normal" && "bg-blue-500/20 text-blue-400",
                        eventType === "action" && importance === "normal" && "bg-white/5 text-white/40",
                        isThought && "bg-indigo-500/20 text-indigo-400"
                    )}>
                        <Icon className="w-3.5 h-3.5" />
                    </div>
                </div>

                {/* Content */}
                <div className="space-y-2">
                    {event.narrative && (
                        <div className={cn(
                            "text-sm leading-relaxed text-zinc-100",
                            importance === "critical" && "text-base font-medium",
                            isThought && "text-white/40 italic"
                        )}>
                            {event.narrative}
                        </div>
                    )}
                    
                    {(event.message || event.content || event.event) && (
                        <div className={cn(
                            "text-sm leading-relaxed",
                            isThought ? "text-white/50 italic" : "text-zinc-300",
                            importance === "critical" && "text-white font-medium",
                            event.narrative && "pl-4 border-l border-white/10 mt-1"
                        )}>
{!isThought && (event?.message || event?.content || event?.event)?.startsWith('"') ? 
    (event.message || event.content || event.event) : 
    `"${event.message || event.content || event.event}"`
}
                        </div>
                    )}

                    {/* Image Display */}
                    {event.image_url && (
                        <div className="mt-4 rounded-xl overflow-hidden border border-white/10 bg-black/20 aspect-video relative group/img max-w-2xl">
                            {event.image_url === "loading" ? (
                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/40 backdrop-blur-sm">
                                    <RefreshCw className="w-6 h-6 text-indigo-500 animate-spin" />
                                    <span className="text-[10px] font-bold text-indigo-400/50 uppercase tracking-widest">Visualizing...</span>
                                </div>
                            ) : (
                                <img
                                    src={event.image_url}
                                    alt="Scene visualization"
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-105"
                                />
                            )}
                        </div>
                    )}
                </div>

                {/* Collapsible Thought/Reason */}
                {event.reason && !isThought && (
                    <ThoughtPanel reason={event.reason} />
                )}
            </div>
        </div>
    );
};

const SceneHeader: React.FC<{
    scene: Scene;
    onLocationClick: () => void;
    isFirst: boolean;
}> = ({ scene, onLocationClick, isFirst }) => {
    const participantCount = scene.participants.size;

    return (
        <div className="sticky top-0 z-10 bg-black/90 backdrop-blur-md py-4 -mx-4 px-4 border-b border-white/5 mb-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <button
                        onClick={onLocationClick}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors group"
                        type="button"
                    >
                        <MapPin className="w-4 h-4 text-indigo-400 group-hover:text-indigo-300 transition-colors" />
                        <span className="font-semibold text-white/90 group-hover:text-white transition-colors">
                            {scene.location_name}
                        </span>
                    </button>

                    <div className="h-4 w-px bg-white/10" />

                    <div className="flex items-center gap-1.5 text-xs text-white/40">
                        <User className="w-3 h-3" />
                        <span>{participantCount} participant{participantCount !== 1 ? 's' : ''}</span>
                    </div>
                </div>

                {/* Scene arc indicator */}
                <div className="flex items-center gap-1.5" title={`Scene: ${scene.arc_state}`}>
                    {(["rising", "climax", "falling", "resolved"] as const).map((stage) => (
                        <div
                            key={stage}
                            className={cn(
                                "h-1.5 rounded-full transition-all duration-300",
                                scene.arc_state === stage
                                    ? stage === "climax"
                                        ? "bg-amber-400 w-4"
                                        : "bg-indigo-400 w-2"
                                    : "bg-white/10 w-1.5"
                            )}
                        />
                    ))}
                </div>
            </div>

            {!isFirst && (
                <div className="mt-2 text-[10px] text-white/30 flex items-center gap-2">
                    <Clock className="w-3 h-3" />
                    <span>Scene began {formatRelativeTime(scene.start_time)}</span>
                </div>
            )}
        </div>
    );
};

const EmptyState: React.FC<{ onStage: () => void }> = ({ onStage }) => (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
        <div className="relative mb-6">
            <div className="absolute inset-0 bg-indigo-500/20 blur-3xl rounded-full" />
            <Globe className="relative w-16 h-16 text-white/20" strokeWidth={1.5} />
        </div>

        <h3 className="text-lg font-semibold text-white/90 mb-2">
            No Active Scenes
        </h3>
        <p className="text-sm text-white/50 max-w-sm mb-8 leading-relaxed">
            The simulation is waiting. Stage a scene to begin character interactions and narrative generation.
        </p>

        <button
            onClick={onStage}
            className="flex items-center gap-3 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 
                 text-white rounded-xl font-medium shadow-lg shadow-indigo-600/25 
                 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]
                 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 
                 focus:ring-offset-black"
            type="button"
        >
            <Zap className="w-4 h-4" />
            <span>Stage First Scene</span>
        </button>
    </div>
);

// === MAIN COMPONENT ===

export const SceneView: React.FC<SceneViewProps> = ({
    events,
    characters,
    locations,
    onOpenLocation,
    onStageScene,
    onDeleteEvent,
    onGenerateImage,
    onDivineCommand,
}) => {
    const [isStageModalOpen, setIsStageModalOpen] = useState(false);
    const [followedCharacter, setFollowedCharacter] = useState<string | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Character map for O(1) lookup
    const characterMap = useMemo(() => {
        return new Map(characters.map(c => [String(c.id), c]));
    }, [characters]);

    // Filter and group into scenes
    const scenes = useMemo(() => {
        let filtered = events;

        // Character follow filter
        if (followedCharacter) {
            filtered = events.filter(e =>
                String(e.character_id) === followedCharacter ||
                String(e.target_id) === followedCharacter ||
                !e.character_id // system events
            );
        }

        return groupIntoScenes(filtered, locations);
    }, [events, followedCharacter, locations]);

    // Auto-scroll to latest on new events
    useEffect(() => {
        if (scrollRef.current && scenes.length > 0) {
            const scrollElement = scrollRef.current;
            // Use requestAnimationFrame for smoother scroll
            requestAnimationFrame(() => {
                scrollElement.scrollTop = scrollElement.scrollHeight;
            });
        }
    }, [events.length]);

    const handleOpenLocation = (locationId: string) => {
        if (locationId && locationId !== "unknown") {
            onOpenLocation(locationId);
        }
    };

    const handleStageScene = async (data: Parameters<typeof onStageScene>[0]) => {
        await onStageScene(data);
        setIsStageModalOpen(false);
    };

    const [speakerId, setSpeakerId] = useState<string>("divine");
    const [targetId, setTargetId] = useState<string>("");
    const [commandText, setCommandText] = useState("");
    const [influenceType, setInfluenceType] = useState("direct");
    const [isSending, setIsSending] = useState(false);

    const handleSendQuickTalk = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!commandText.trim() || isSending) return;

        setIsSending(true);
        try {
            let finalCommand = commandText;
            if (speakerId === "divine" && influenceType === "execute") {
                finalCommand = `GOD MODE: ${commandText}`;
            }

            // characterId in onDivineCommand means the 'subject' or 'target' of the command
            // if we are talking as a character, we are targeting someone (or everyone)
            await onDivineCommand(speakerId, targetId, finalCommand, influenceType);
            setCommandText("");
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="relative flex flex-col h-full bg-black overflow-hidden">
            {/* Filter Bar */}
            <div className="shrink-0 bg-black/80 backdrop-blur-sm border-b border-white/5 p-4">
                <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                        <Filter className="w-4 h-4 text-white/40 shrink-0" />
                        <span className="text-xs text-white/40 uppercase tracking-wider shrink-0">Follow:</span>
                        <div className="flex gap-1">
                            <button
                                onClick={() => setFollowedCharacter(null)}
                                className={cn(
                                    "px-2.5 py-1 rounded-lg text-xs transition-colors whitespace-nowrap",
                                    !followedCharacter
                                        ? "bg-white/20 text-white"
                                        : "text-white/40 hover:text-white/60 hover:bg-white/5"
                                )}
                                type="button"
                            >
                                All
                            </button>
                            {characters.slice(0, 4).map(char => (
                                <button
                                    key={char.id}
                                    onClick={() => setFollowedCharacter(String(char.id))}
                                    className={cn(
                                        "px-2.5 py-1 rounded-lg text-xs transition-colors flex items-center gap-1.5 whitespace-nowrap",
                                        followedCharacter === String(char.id)
                                            ? "bg-indigo-500/30 text-indigo-200"
                                            : "text-white/40 hover:text-white/60 hover:bg-white/5"
                                    )}
                                    type="button"
                                >
                                    <div className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                                    {char.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        onClick={() => setIsStageModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 
                     text-white rounded-lg text-xs font-semibold transition-colors shrink-0
                     shadow-lg shadow-indigo-600/20"
                        type="button"
                    >
                        <Zap className="w-3.5 h-3.5" />
                        Stage Scene
                    </button>
                </div>
            </div>

            {/* Main Feed */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto"
            >
                <div className="max-w-6xl mx-auto px-4 py-6 space-y-2">
                    {scenes.length === 0 ? (
                        <EmptyState onStage={() => setIsStageModalOpen(true)} />
                    ) : (
                        scenes.map((scene, sceneIdx) => {
                            const prevScene = sceneIdx > 0 ? scenes[sceneIdx - 1] : null;
                            const showTimeGlue = prevScene &&
                                differenceInMinutes(
                                    new Date(scene.start_time),
                                    new Date(prevScene.end_time)
                                ) > 1;

                            return (
                                <React.Fragment key={scene.id}>
                                    {/* Time transition indicator */}
                                    {showTimeGlue && prevScene && (
                                        <TimeGlue
                                            from={new Date(prevScene.end_time)}
                                            to={new Date(scene.start_time)}
                                            locationChanged={prevScene.location_id !== scene.location_id}
                                            newLocation={scene.location_name}
                                        />
                                    )}

                                    {/* Scene Container */}
                                    <section className="mb-8">
                                        <SceneHeader
                                            scene={scene}
                                            onLocationClick={() => handleOpenLocation(scene.location_id)}
                                            isFirst={sceneIdx === 0}
                                        />

                                        {/* Events with threading */}
                                        <div className="space-y-3">
                                            {scene.events.map((event, idx) => {
                                                const prevEvent = idx > 0 ? scene.events[idx - 1] : null;
                                                const isReply = !!(prevEvent && (
                                                    event.parent_id === prevEvent.id ||
                                                    event.target_id === prevEvent.character_id ||
                                                    (event.target && event.target === prevEvent.character_name)
                                                ));
                                                const isClimax = !!(event.metadata?.is_climax ||
                                                    inferImportance(event) === "critical");

                                                const character = event.character_id
                                                    ? characterMap.get(String(event.character_id))
                                                    : undefined;

                                                return (
                                                    <EventCard
                                                        key={event.id || `${scene.id}-${idx}`}
                                                        event={event}
                                                        character={character}
                                                        isReply={isReply}
                                                        isClimax={isClimax}
                                                        onDelete={onDeleteEvent}
                                                        onGenerateImage={onGenerateImage}
                                                        onCommand={(id) => {
                                                            setTargetId(id);
                                                            const input = document.getElementById("scene-divine-input");
                                                            if (input) input.focus();
                                                        }}
                                                    />
                                                );
                                            })}
                                        </div>

                                        {/* Scene conclusion marker */}
                                        {scene.arc_state === "resolved" && (
                                            <div className="mt-6 flex justify-center">
                                                <div className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-white/40 uppercase tracking-widest">
                                                    Scene End
                                                </div>
                                            </div>
                                        )}
                                    </section>
                                </React.Fragment>
                            );
                        })
                    )}

                    {/* Bottom padding for scroll */}
                    <div className="h-32" />
                </div>
            </div>

            {/* Global Quick-Talk / Divine Console */}
            <div className="shrink-0 p-4 bg-gradient-to-t from-black via-zinc-950 to-transparent border-t border-white/5">
                <form
                    onSubmit={handleSendQuickTalk}
                    className="max-w-6xl mx-auto bg-zinc-900/90 backdrop-blur-xl border border-white/10 rounded-2xl p-1.5 flex flex-col gap-2 shadow-2xl"
                >
                    {/* Selectors Row */}
                    <div className="flex items-center gap-2 px-2 py-1 border-b border-white/5">
                        {/* Speaker Selector */}
                        <div className="flex items-center gap-1.5 min-w-[120px]">
                            <User className={cn("w-3.5 h-3.5", speakerId === "divine" ? "text-indigo-400" : "text-amber-400")} />
                            <select
                                value={speakerId}
                                onChange={(e) => setSpeakerId(e.target.value)}
                                className="bg-transparent text-[10px] font-bold uppercase tracking-wider text-white/60 focus:outline-none cursor-pointer hover:text-white transition-colors appearance-none"
                            >
                                <option value="divine" className="bg-zinc-900">Divine Voice</option>
                                <optgroup label="Talk As..." className="bg-zinc-900">
                                    {characters.map(c => (
                                        <option key={c.id} value={String(c.id)} className="bg-zinc-900">{c.name}</option>
                                    ))}
                                </optgroup>
                            </select>
                        </div>

                        <div className="h-4 w-px bg-white/10" />

                        {/* Target Selector */}
                        <div className="flex items-center gap-1.5 min-w-[120px]">
                            <MessageCircle className="w-3.5 h-3.5 text-white/20" />
                            <select
                                value={targetId}
                                onChange={(e) => setTargetId(e.target.value)}
                                className="bg-transparent text-[10px] font-bold uppercase tracking-wider text-white/40 focus:outline-none cursor-pointer hover:text-white transition-colors appearance-none"
                            >
                                <option value="" className="bg-zinc-900">Everyone (Room)</option>
                                <optgroup label="Direct Message To..." className="bg-zinc-900">
                                    {characters.map(c => (
                                        <option key={c.id} value={String(c.id)} className="bg-zinc-900">{c.name}</option>
                                    ))}
                                </optgroup>
                            </select>
                        </div>

                        {speakerId === "divine" && (
                            <>
                                <div className="h-4 w-px bg-white/10" />
                                <div className="flex items-center gap-1.5">
                                    <Globe className="w-3.5 h-3.5 text-indigo-400/50" />
                                    <select
                                        value={influenceType}
                                        onChange={(e) => setInfluenceType(e.target.value)}
                                        className="bg-indigo-500/10 border border-indigo-500/20 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-tighter text-indigo-400 focus:outline-none"
                                    >
                                        <option value="direct" className="bg-zinc-900">Direct</option>
                                        <option value="whisper" className="bg-zinc-900">Whisper</option>
                                        <option value="dream" className="bg-zinc-900">Dream</option>
                                        <option value="nudge" className="bg-zinc-900">Nudge</option>
                                        <option value="execute" className="bg-zinc-900 text-amber-400">⚡ Execute</option>
                                    </select>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Input Row */}
                    <div className="flex items-center gap-2 pl-2">
                        <input
                            id="scene-divine-input"
                            value={commandText}
                            onChange={(e) => setCommandText(e.target.value)}
                            placeholder={
                                speakerId === "divine"
                                    ? influenceType === "execute"
                                        ? `⚡ Force ${targetId ? characterMap.get(targetId)?.name : 'the scene'} to execute: ...`
                                        : `Issue a divine command to ${targetId ? characterMap.get(targetId)?.name : 'the scene'}...`
                                    : `Talk as ${characterMap.get(speakerId)?.name}...`
                            }
                            className="flex-1 bg-transparent border-none focus:outline-none text-sm text-white py-2 placeholder-white/20"
                        />
                        <button
                            type="submit"
                            disabled={!commandText.trim() || isSending}
                            className={cn(
                                "p-2 rounded-xl transition-all duration-300",
                                commandText.trim() && !isSending
                                    ? speakerId === "divine" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/25" : "bg-amber-600 text-white shadow-lg shadow-amber-600/25"
                                    : "bg-white/5 text-white/20"
                            )}
                        >
                            {isSending ? (
                                <Clock className="w-4 h-4 animate-spin" />
                            ) : (
                                <ChevronRight className="w-4 h-4" />
                            )}
                        </button>
                    </div>
                </form>
            </div>

            <StageSceneModal
                isOpen={isStageModalOpen}
                onClose={() => setIsStageModalOpen(false)}
                characters={characters}
                locations={locations}
                onStage={handleStageScene}
            />
        </div>
    );
};