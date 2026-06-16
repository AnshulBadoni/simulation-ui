import { useState, useEffect, useCallback, useRef } from "react";
import { Character, SimulationData, AppTab, ResidentTab, ChatThread, ChatThreadMessage, ComicChapter } from "../types";
import { API_BASE, sameId } from "../constants";

export const useSimulation = (selectedStoryId: string | null) => {
    const [data, setData] = useState<SimulationData | null>(null);
    const [appTab, setAppTab] = useState<AppTab>("main");
    const [residentTab, setResidentTab] = useState<ResidentTab>("conversation");
    const [selectedThreadKey, setSelectedThreadKey] = useState<string>("divine");
    const [summary, setSummary] = useState<any>(null);
    const [isSummaryLoading, setIsSummaryLoading] = useState(false);
    const [novel, setNovel] = useState<any[]>([]);
    const [isNovelLoading, setIsNovelLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedNpcId, setSelectedNpcId] = useState<string | number | null>(null);
    const [isInspectOpen, setIsInspectOpen] = useState(false);
    const [isCreateStoryOpen, setIsCreateStoryOpen] = useState(false);
    const [isSpawnNPCOpen, setIsSpawnNPCOpen] = useState(false);
    const [stories, setStories] = useState<any[]>([]);
    const [templates, setTemplates] = useState<{ stories: string[], characters: string[] }>({ stories: [], characters: [] });
    const [chatMessage, setChatMessage] = useState("");
    const [impersonationId, setImpersonationId] = useState<string | number | "divine">("divine");
    const [isSuperDivine, setIsSuperDivine] = useState(false);
    const [waitingThreadKey, setWaitingThreadKey] = useState<string | null>(null);
    const [optimisticMessages, setOptimisticMessages] = useState<Record<string, ChatThreadMessage[]>>({});
    const [unreadNpcIds, setUnreadNpcIds] = useState<Set<string | number>>(new Set());
    const [lastSeenIndices, setLastSeenIndices] = useState<Record<string, number>>({});
    const [snapshots, setSnapshots] = useState<any[]>([]);
    const [isSnapshotLoading, setIsSnapshotLoading] = useState(false);
    const [comics, setComics] = useState<ComicChapter[]>([]);
    const [isComicLoading, setIsComicLoading] = useState(false);
    const [comicReady, setComicReady] = useState(false);
    const [generationStatus, setGenerationStatus] = useState<{
        status: "idle" | "running" | "paused" | "completed" | "failed" | "generation_started";
        current_page: number;
        total_pages: number;
        error?: string;
    }>({ status: "idle", current_page: 0, total_pages: 0 });

    const ws = useRef<WebSocket | null>(null);
    const messagesRef = useRef<HTMLDivElement>(null);

    const fetchState = useCallback(async () => {
        if (!selectedStoryId) return;
        try {
            const res = await fetch(`${API_BASE}/simulation/full-state/${selectedStoryId}`);
            if (res.ok) {
                const newState = await res.json();
                if (newState.conversations) {
                    const seen = new Set();
                    newState.conversations = newState.conversations.filter((c: any) => {
                        const id = c._id || c.id;
                        if (seen.has(id)) return false;
                        seen.add(id);
                        return true;
                    });
                }
                setData(newState);
            }
        } catch (e) {
            setError("Failed to fetch simulation state.");
        }
    }, [selectedStoryId]);

    const handleAddMemory = async (characterId: string | number, text: string) => {
        try {
            const res = await fetch(`${API_BASE}/simulation/character/${characterId}/memory`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text })
            });
            if (res.ok) fetchState();
        } catch (e) {
            setError("Failed to add memory.");
        }
    };

    const handleEditMemory = async (characterId: string | number, index: number, text: string) => {
        const newText = prompt("Edit memory entry:", text);
        if (newText === null || newText === text) return;
        
        try {
            const res = await fetch(`${API_BASE}/simulation/character/${characterId}/memory/${index}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: newText })
            });
            if (res.ok) fetchState();
        } catch (e) {
            setError("Failed to edit memory.");
        }
    };

    const fetchStories = useCallback(async () => {
        try {
            const res = await fetch(`${API_BASE}/stories`);
            if (res.ok) setStories(await res.json());
        } catch (e) {
            setError("Failed to fetch stories.");
        }
    }, []);

    const fetchSummary = useCallback(async () => {
        if (!selectedStoryId) return;
        setIsSummaryLoading(true);
        try {
            const res = await fetch(`${API_BASE}/simulation/world/${selectedStoryId}/summary`);
            if (res.ok) setSummary(await res.json());
        } catch {
            setError("Failed to fetch world summary.");
        } finally {
            setIsSummaryLoading(false);
        }
    }, [selectedStoryId]);

    const fetchNovel = useCallback(async () => {
        if (!selectedStoryId) return;
        setIsNovelLoading(true);
        try {
            const res = await fetch(`${API_BASE}/simulation/world/${selectedStoryId}/novel`);
            if (res.ok) setNovel(await res.json());
        } catch {
            setError("Failed to fetch novel.");
        } finally {
            setIsNovelLoading(false);
        }
    }, [selectedStoryId]);

    const fetchSnapshots = useCallback(async () => {
        if (!selectedStoryId) return;
        setIsSnapshotLoading(true);
        try {
            const res = await fetch(`${API_BASE}/simulation/world/${selectedStoryId}/snapshots`);
            if (res.ok) setSnapshots(await res.json());
        } catch {
            setError("Failed to fetch snapshots.");
        } finally {
            setIsSnapshotLoading(false);
        }
    }, [selectedStoryId]);

    const handleCreateSnapshot = async (name: string): Promise<boolean> => {
        if (!selectedStoryId) return false;
        try {
            const res = await fetch(`${API_BASE}/simulation/world/${selectedStoryId}/snapshot`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name })
            });
            if (res.ok) {
                fetchSnapshots();
                return true;
            }
        } catch {
            setError("Failed to create snapshot.");
        }
        return false;
    };
    const fetchComics = useCallback(async () => {
        if (!selectedStoryId) return;
        setIsComicLoading(true);
        try {
            const res = await fetch(`${API_BASE}/simulation/story/${selectedStoryId}/comics`);
            if (res.ok) setComics(await res.json());
        } catch {
            setError("Failed to fetch comics.");
        } finally {
            setIsComicLoading(false);
        }
    }, [selectedStoryId]);

    const handleGenerateComic = async () => {
        if (!selectedStoryId) return;
        setIsComicLoading(true);
        try {
            const cursor = data?.world?.comic_cursor || 0;
            const res = await fetch(`${API_BASE}/simulation/story/${selectedStoryId}/comic/generate?start_index=${cursor}`, {
                method: "POST"
            });
            if (res.ok) {
                const result = await res.json();
                setGenerationStatus({
                    status: "running",
                    current_page: 0,
                    total_pages: result.pages_count || 0
                });
            }
        } catch {
            setError("Failed to generate comic.");
        } finally {
            setIsComicLoading(false);
        }
    };

    const handleRegenerateComic = async (comicId: string) => {
        if (!selectedStoryId) return;
        setIsComicLoading(true);
        try {
            const res = await fetch(`${API_BASE}/simulation/story/${selectedStoryId}/comic/${comicId}/regenerate`, {
                method: "POST"
            });
            if (res.ok) {
                await fetchComics();
            }
        } catch {
            setError("Failed to regenerate comic.");
        } finally {
            setIsComicLoading(false);
        }
    };

    const handleRegeneratePanel = async (comicId: string, panelIdx: number, prompt: string) => {
        if (!selectedStoryId) return;
        setIsComicLoading(true);
        try {
            const res = await fetch(`${API_BASE}/simulation/story/${selectedStoryId}/comic/${comicId}/panel/${panelIdx}/regenerate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt })
            });
            if (res.ok) {
                await fetchComics();
            }
        } catch {
            setError("Failed to regenerate panel.");
        } finally {
            setIsComicLoading(false);
        }
    };

    const handleDeleteComic = async (comicId: string) => {
        if (!selectedStoryId) return;
        try {
            const res = await fetch(`${API_BASE}/simulation/story/${selectedStoryId}/comic/${comicId}`, {
                method: "DELETE"
            });
            if (res.ok) {
                await fetchComics();
                await fetchState();
            }
        } catch {
            setError("Failed to delete comic.");
        }
    };

    const handleGenerateMemoryComic = async (memoryText: string) => {
        if (!selectedStoryId) return;
        setIsComicLoading(true);
        try {
            const res = await fetch(`${API_BASE}/simulation/story/${selectedStoryId}/memory-comic`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ memory_text: memoryText })
            });
            if (res.ok) {
                const result = await res.json();
                setGenerationStatus({
                    status: "running",
                    current_page: 0,
                    total_pages: result.pages_count || 0
                });
            }
        } catch {
            setError("Failed to generate memory comic.");
        } finally {
            setIsComicLoading(false);
        }
    };

    const handlePauseComic = async () => {
        if (!selectedStoryId) return;
        try {
            await fetch(`${API_BASE}/simulation/story/${selectedStoryId}/comic/pause`, { method: "POST" });
            setGenerationStatus(prev => ({ ...prev, status: "paused" }));
        } catch {
            setError("Failed to pause generation.");
        }
    };

    const handleResumeComic = async () => {
        if (!selectedStoryId) return;
        try {
            await fetch(`${API_BASE}/simulation/story/${selectedStoryId}/comic/resume`, { method: "POST" });
            setGenerationStatus(prev => ({ ...prev, status: "running" }));
        } catch {
            setError("Failed to resume generation.");
        }
    };

    const handleCancelComic = async () => {
        if (!selectedStoryId) return;
        try {
            await fetch(`${API_BASE}/simulation/story/${selectedStoryId}/comic/cancel`, { method: "POST" });
            setGenerationStatus(prev => ({ ...prev, status: "idle" }));
        } catch {
            setError("Failed to cancel generation.");
        }
    };

    const handleRestoreSnapshot = async (snapshotId: string) => {
        try {
            const res = await fetch(`${API_BASE}/simulation/snapshot/${snapshotId}/restore`, { method: "POST" });
            if (res.ok) {
                fetchState();
                return true;
            }
        } catch {
            setError("Failed to restore snapshot.");
        }
        return false;
    };

    const handleDeleteSnapshot = async (snapshotId: string) => {
        try {
            const res = await fetch(`${API_BASE}/simulation/snapshot/${snapshotId}`, { method: "DELETE" });
            if (res.ok) {
                fetchSnapshots();
                return true;
            }
        } catch {
            setError("Failed to delete snapshot.");
        }
        return false;
    };

    const fetchTemplates = useCallback(async () => {
        try {
            const [storyRes, charRes] = await Promise.all([
                fetch(`${API_BASE}/stories/templates`),
                fetch(`${API_BASE}/characters/templates`),
            ]);
            if (storyRes.ok && charRes.ok) {
                setTemplates({
                    stories: await storyRes.json(),
                    characters: await charRes.json(),
                });
            }
        } catch (e) {
            setError("Failed to fetch templates.");
        }
    }, []);

    // WebSocket Setup
    useEffect(() => {
        if (!selectedStoryId) return;
        
        const connect = () => {
            const wsBase = API_BASE.replace(/^http/, "ws");
            const socket = new WebSocket(`${wsBase}/ws/${selectedStoryId}`);
            socket.onmessage = (event) => {
                const msg = JSON.parse(event.data);
                if (msg.type === "world_update") {
                    setData(prev => {
                        if (!prev) return null;
                        return { 
                            ...prev, 
                            world: { 
                                ...prev.world, 
                                world_state: msg.data,
                                locations: msg.data.locations || prev.world.locations
                            } 
                        };
                    });
                } else if (msg.type === "character_update") {
                    setData(prev => {
                        if (!prev) return null;
                        const newChars = prev.characters.map(c => 
                            sameId(c.id, msg.data.character_id) ? msg.data.character_data : c
                        );
                        return { ...prev, characters: newChars, events: [msg.data.last_action, ...prev.events] };
                    });
                } else if (msg.type === "conversation_update") {
                    setData(prev => {
                        if (!prev) return null;
                        const convs = [...prev.conversations];
                        const idx = convs.findIndex((c: any) => c._id === msg.data._id || (c.id && c.id === msg.data.id));
                        if (idx !== -1) {
                            convs[idx] = msg.data;
                        } else {
                            convs.unshift(msg.data);
                        }
                        return { ...prev, conversations: convs };
                    });

                    // Mark as unread for participants
                    const participants = msg.data.participant_ids || [];
                    setUnreadNpcIds(prev => {
                        const next = new Set(prev);
                        participants.forEach((pid: any) => {
                            // If it's not the currently selected NPC, mark as unread
                            if (!sameId(pid, selectedNpcId)) {
                                next.add(pid);
                            }
                        });
                        return next;
                    });
                } else if (msg.type === "location_update") {
                    setData(prev => {
                        if (!prev) return null;
                        return { 
                            ...prev, 
                            world: { 
                                ...prev.world, 
                                locations: msg.data 
                            } 
                        };
                    });
                } else if (msg.type === "comic_page_generated") {
                    setComics(prev => {
                        const exists = prev.some(c => c._id === msg.data._id);
                        if (exists) return prev;
                        return [...prev, msg.data];
                    });
                    setGenerationStatus(prev => ({
                        ...prev,
                        status: "running",
                        current_page: msg.progress.current,
                        total_pages: msg.progress.total
                    }));
                } else if (msg.type === "comic_generation_status") {
                    setGenerationStatus(prev => ({
                        ...prev,
                        status: msg.data.status,
                        error: msg.data.error
                    }));
                    if (msg.data.status === "completed") {
                        fetchState(); // Refresh world cursor
                    }
                }
            };
            socket.onclose = () => setTimeout(connect, 3000);
            ws.current = socket;
        };

        connect();
        return () => ws.current?.close();
    }, [selectedStoryId]);

    useEffect(() => {
        fetchStories();
        fetchTemplates();
    }, [fetchStories, fetchTemplates]);

    useEffect(() => {
        if (selectedStoryId) fetchState();
    }, [selectedStoryId, fetchState]);


    useEffect(() => {
        if (appTab === "novel" && selectedStoryId) {
            fetchNovel();
        }
    }, [appTab, selectedStoryId, fetchNovel]);

    useEffect(() => {
        setOptimisticMessages({});
        setWaitingThreadKey(null);
    }, [data?.conversations, data?.events]);

    // Derived Data
    const selectedChar = data?.characters.find(c => sameId(c.id, selectedNpcId)) || null;

    const threads: ChatThread[] = [];
    if (selectedChar) {
        const charName = String(selectedChar.name || "").trim();
        const charIdStr = String(selectedChar.id).trim();

        // Divine Thread - Combined from Events AND divine conversations
        const divineMessages: ChatThreadMessage[] = [];
        
        // 1. Add player_interaction events
        (data?.events || [])
            .filter(e => {
                const ev = e?.event || e;
                return ev?.type === "player_interaction" && sameId(ev?.character_id, selectedChar.id);
            })
            .forEach(e => {
                const ev = e?.event || e;
                divineMessages.push({
                    id: e?._id || ev?._id || Math.random().toString(),
                    sender: ev?.player_name || "Divine Voice",
                    text: ev?.message || "",
                    isSelf: true,
                    kind: "divine" as const,
                    timestamp: e?.timestamp || ev?.timestamp || 0,
                    createdAt: e?.created_at || ev?.created_at || e?.createdAt || ev?.createdAt,
                    imageUrl: ev?.image_url,
                    senderAvatar: ev?.player_avatar
                });
            });

        // 2. Add 'divine' conversations
        (data?.conversations || [])
            .filter(c => {
                const pids = (c.participant_ids || []).map((p: string | number) => String(p).trim());
                const participants = (c.participants || []).map((p: string) => String(p).trim());
                
                const involvesDivine = pids.includes("divine") || participants.includes("Divine Voice");
                const involvesSelectedChar = pids.some((p: string) => p === charIdStr) || participants.some((p: string) => p === charName);
                
                return involvesDivine && involvesSelectedChar;
            })
            .forEach(conv => {
                (conv.dialogue || []).forEach((d: any, idx: number) => {
                    divineMessages.push({
                        id: `${conv._id || conv.id}-${idx}`,
                        sender: d.speaker,
                        text: d.text,
                        isSelf: String(d.speaker || "").trim() !== charName,
                        kind: "divine" as const,
                        timestamp: conv.timestamp || 0,
                        createdAt: d.created_at || conv.created_at || d.createdAt || conv.createdAt,
                        imageUrl: d.image_url,
                        picPrompt: d.pic_prompt,
                        senderAvatar: data?.characters?.find((c: any) => c.name === d.speaker)?.avatar
                    });
                });
            });

        // Sort divine messages chronologically using createdAt as primary, timestamp as secondary
        divineMessages.sort((a, b) => {
            const timeA = a.createdAt ? new Date(a.createdAt).getTime() : (a.timestamp || 0);
            const timeB = b.createdAt ? new Date(b.createdAt).getTime() : (b.timestamp || 0);
            return timeA - timeB;
        });

        threads.push({
            key: "divine",
            type: "divine",
            title: "Divine Voice",
            subtitle: "System commands and gut feelings",
            messages: [...divineMessages, ...(optimisticMessages[`${selectedChar.id}-divine`] || [])],
            lastTimestamp: divineMessages[divineMessages.length - 1]?.timestamp || 0
        });

        // Social Threads - Grouped by Partner
        const grouped: Record<string, { type: string, partnerId?: any, partnerName?: string, location: string, timestamp: number, createdAt?: string, atmosphere?: any, messages: ChatThreadMessage[] }> = {};
        
        (data?.conversations || []).forEach(conv => {
            const pids = (conv.participant_ids || []).map((p: string | number) => String(p).trim());
            
            // Must involve selected character but NOT be a divine interaction
            const involvesMe = pids.some((p: string) => p === charIdStr);
            const isDivineInteraction = pids.includes("divine");
            const isGroup = conv.type === "group_conversation" || pids.length > 2;

            // Divine Voice sees all group conversations. Characters only see what they involve in.
            if (impersonationId !== "divine" && !involvesMe) return;
            
            // One-on-one divine interactions go to the special "Divine Voice" thread.
            // But GROUP conversations involving divine should stay in the group thread.
            if (isDivineInteraction && !isGroup) return;

            const key = isGroup ? `group-${conv.location_id || conv.location || "unknown"}` : `partner-${conv.participant_ids.find((pid: any) => String(pid).trim() !== charIdStr)}`;
            const type = isGroup ? "group" : "partner";
            
            const convMessages = (conv.dialogue || []).map((d: any, idx: number) => ({
                id: `${conv._id || conv.id}-${idx}`,
                sender: d.speaker,
                text: d.text,
                isSelf: String(d.speaker || "").trim() === charName,
                kind: d.type === "meta" ? "meta" : ("conversation" as const),
                imageUrl: d.image_url,
                picPrompt: d.pic_prompt,
                senderAvatar: data?.characters?.find((c: any) => c.name === d.speaker)?.avatar || data?.characters?.find((c: any) => c.name === d.speaker)?.portrait_url,
                timestamp: d.timestamp || conv.timestamp,
                createdAt: d.created_at || conv.created_at || d.createdAt || conv.createdAt
            }));

            if (!grouped[key]) {
                const partnerId = !isGroup ? conv.participant_ids.find((pid: any) => String(pid).trim() !== charIdStr) : undefined;
                const partnerName = !isGroup ? (conv.participants || []).find((p: string) => String(p).trim() !== charName) : undefined;
                
                // Resolve location name
                const locId = conv.location_id || conv.location;
                const loc = data?.world?.locations?.find((l: any) => String(l.id) === String(locId));
                const resolvedLocation = loc?.name || conv.location_name || conv.location || "Unknown";

                grouped[key] = {
                    type,
                    partnerId,
                    partnerName: partnerName || "Unknown",
                    location: resolvedLocation,
                    timestamp: conv.timestamp || 0,
                    createdAt: conv.created_at,
                    atmosphere: conv.atmosphere,
                    messages: convMessages
                };
            } else {
                const isNewer = conv.created_at && grouped[key].createdAt 
                    ? new Date(conv.created_at).getTime() > new Date(grouped[key].createdAt!).getTime()
                    : (conv.timestamp || 0) > grouped[key].timestamp;

                if (isNewer) {
                    grouped[key].timestamp = conv.timestamp;
                    grouped[key].createdAt = conv.created_at;
                    const locId = conv.location_id || conv.location;
                    const loc = data?.world?.locations?.find((l: any) => String(l.id) === String(locId));
                    grouped[key].location = loc?.name || conv.location_name || conv.location || grouped[key].location;
                }
                grouped[key].messages.push(...convMessages);
            }
        });

        // Convert grouped objects to ChatThread items
        Object.entries(grouped).forEach(([key, g]) => {
            const sortedMessages = g.messages.sort((a, b) => {
                if (a.createdAt && b.createdAt) return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
                return (a.timestamp || 0) - (b.timestamp || 0);
            });
            const optKey = `${selectedChar?.id || 'room'}-${key}`;
            const finalMessages = [...sortedMessages, ...(optimisticMessages[optKey] || [])];

            threads.push({
                key,
                type: g.type as any,
                title: g.type === "group" ? `${g.location} Group` : g.partnerName || "Unknown",
                subtitle: g.type === "group" ? "Multi-character scene" : `Last seen at ${g.location}`,
                partnerId: g.partnerId,
                partnerName: g.partnerName,
                avatar_url: g.type === "group" ? undefined : (data?.characters?.find(c => sameId(c.id, g.partnerId))?.avatar || data?.characters?.find(c => sameId(c.id, g.partnerId))?.portrait_url),
                messages: finalMessages,
                lastTimestamp: g.timestamp,
                atmosphere: g.atmosphere
            });
        });

        // Sort social threads by last activity
        threads.sort((a, b) => {
            if (a.key === "divine") return -1;
            if (b.key === "divine") return 1;
            return (b.lastTimestamp || 0) - (a.lastTimestamp || 0);
        });

        // Dynamic Group Thread for Current Room (if not already exists)
        const currentLocId = selectedChar.current_state?.location_id;
        if (currentLocId) {
            const groupKey = `group-${currentLocId}`;
            const hasExisting = threads.some(t => t.key === groupKey);
            
            if (!hasExisting) {
                const othersInRoom = data?.characters.filter(c => 
                    sameId(c.current_state?.location_id, currentLocId) && 
                    !sameId(c.id, selectedChar.id)
                ) || [];
                
                if (othersInRoom.length > 0) {
                    const loc = data?.world?.locations?.find((l: any) => String(l.id) === String(currentLocId));
                    threads.push({
                        key: groupKey,
                        type: "group",
                        title: `${loc?.name || currentLocId} Group`,
                        subtitle: `Start group chat with ${othersInRoom.length} people nearby`,
                        messages: optimisticMessages[`${selectedChar.id}-${groupKey}`] || [],
                        lastTimestamp: 0
                    });
                }
            }
        }
    }

    const selectedThread = threads.find(t => t.key === selectedThreadKey) || null;

    // Scroll to bottom when new messages arrive
    useEffect(() => {
        if (messagesRef.current) {
            setTimeout(() => {
                if (messagesRef.current) {
                    messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
                }
            }, 100);
        }
    }, [selectedThread?.messages.length, residentTab]);

    // Handlers
    const handleStartStop = async (action: "start" | "stop") => {
        if (!selectedStoryId) return;
        await fetch(`${API_BASE}/simulation/${action}/${selectedStoryId}`, { method: "POST" });
        fetchState();
    };

    const handleTalk = async (
        imageUrl: string | null = null,
        responseLength: "short" | "medium" | "long" | "storytelling" | "flashback" = "medium",
        influenceType: string = "direct",
        messageOverride: string | null = null,
        picPrompt: string | null = null,
        forcedLocationId?: string | number | null,
        forcedCharacterId?: string | number | null
    ) => {
        const msg = messageOverride !== null ? messageOverride : (chatMessage || "...");
        setChatMessage(""); // Clear immediately for reactivity
        
        const targetId = forcedCharacterId !== undefined ? forcedCharacterId : (selectedChar?.id || null);
        const isGroupThread = forcedLocationId ? true : (selectedThread?.type === 'group');
        const locationId = forcedLocationId || (isGroupThread 
            ? selectedThread?.key.replace('group-', '') 
            : selectedChar?.current_state?.location_id);
        
        const playerName = impersonationId === "divine" ? "Divine Voice" : data?.characters.find(c => sameId(c.id, impersonationId))?.name || "Someone";
        
        const payload = {
            character_id: targetId,
            location_id: locationId,
            broadcast: isGroupThread,
            message: msg,
            player_name: playerName,
            player_id: impersonationId,
            is_divine: impersonationId === "divine" && !isSuperDivine,
            is_command: isSuperDivine && impersonationId === "divine",
            image_url: imageUrl,
            pic_prompt: picPrompt,
            response_length: responseLength,
            influence_type: influenceType
        };

        // Optimistic Update
        const playerAvatar = impersonationId === "divine" ? undefined : (data?.characters.find(c => sameId(c.id, impersonationId)) as any)?.avatar;

        const tempMsg: ChatThreadMessage = {
            id: `temp-${Date.now()}`,
            sender: playerName,
            text: msg,
            isSelf: true,
            kind: selectedThread?.type === "divine" ? "divine" : "conversation",
            imageUrl: imageUrl || undefined,
            picPrompt: picPrompt || undefined,
            senderAvatar: playerAvatar,
        };

        const threadKey = forcedLocationId ? `group-${forcedLocationId}` : selectedThreadKey;

        setOptimisticMessages(prev => ({
            ...prev,
            [`${selectedChar?.id || 'room'}-${threadKey}`]: [...(prev[`${selectedChar?.id || 'room'}-${threadKey}`] || []), tempMsg]
        }));
        setWaitingThreadKey(`${selectedChar?.id || 'room'}-${threadKey}`);

        try {
            const res = await fetch(`${API_BASE}/simulation/talk/${selectedStoryId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                // Refresh state immediately
                await fetchState();
            }
        } catch (e) {
            setError("Failed to send message.");
            setWaitingThreadKey(null);
            setOptimisticMessages({});
        }
    };

    const handleDivineCommand = async (speakerId: string, targetId: string, message: string, influenceType: string = "direct") => {
        if (!selectedStoryId) return;
        
        const isDivine = speakerId === "divine";
        const speaker = !isDivine ? data?.characters.find(c => String(c.id || (c as any)._id) === String(speakerId)) : null;
        
        const payload = {
            character_id: targetId || null,
            message: message,
            player_name: isDivine ? "Divine Voice" : (speaker?.name || "Someone"),
            player_id: speakerId,
            is_divine: isDivine,
            is_command: isDivine,
            influence_type: influenceType,
            response_length: "medium"
        };

        try {
            const res = await fetch(`${API_BASE}/simulation/talk/${selectedStoryId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                await fetchState();
            }
        } catch (e) {
            console.error("Failed to send command:", e);
        }
    };


    const handleDeleteMemory = async (characterId: string | number, index: number) => {
        try {
            const res = await fetch(`${API_BASE}/simulation/character/${characterId}/memory/${index}`, {
                method: "DELETE"
            });
            if (res.ok) fetchState();
        } catch (e) {
            setError("Failed to delete memory.");
        }
    };

    const handleClearLogs = async () => {
        if (!selectedStoryId) return;
        try {
            const res = await fetch(`${API_BASE}/simulation/world/${selectedStoryId}/clear-logs`, {
                method: "POST"
            });
            if (res.ok) fetchState();
        } catch (e) {
            setError("Failed to clear logs.");
        }
    };

    const handleDeleteEvent = async (eventId: string) => {
        try {
            const res = await fetch(`${API_BASE}/simulation/event/${eventId}`, {
                method: "DELETE"
            });
            if (res.ok) fetchState();
        } catch (e) {
            setError("Failed to delete event.");
        }
    };

    const handleGenerateSceneImage = async (eventId: string, prompt: string) => {
        if (!selectedStoryId) return;

        // Optimistic update
        setData(prev => {
            if (!prev) return null;
            const events = prev.events.map(e => 
                (String(e._id || e.id) === eventId) ? { ...e, image_url: "loading" } : e
            );
            return { ...prev, events };
        });

        try {
            const res = await fetch(`${API_BASE}/simulation/generate-scene-image/${selectedStoryId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    prompt, 
                    type: "scene",
                    event_id: eventId // We will support this in the backend
                })
            });

            if (res.ok) {
                const d = await res.json();
                // Update in DB (in case the backend doesn't do it yet)
                await fetch(`${API_BASE}/simulation/event/${eventId}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ image_url: d.image_url })
                });
                
                // Final local update
                setData(prev => {
                    if (!prev) return null;
                    const events = prev.events.map(e => 
                        (String(e._id || e.id) === eventId) ? { ...e, image_url: d.image_url } : e
                    );
                    return { ...prev, events };
                });
            }
        } catch (e) {
            setError("Failed to generate scene image.");
            setData(prev => {
                if (!prev) return null;
                const events = prev.events.map(e => 
                    (String(e._id || e.id) === eventId) ? { ...e, image_url: undefined } : e
                );
                return { ...prev, events };
            });
        }
    };

    const handleResetCharacter = async (characterId: string | number) => {
        try {
            const res = await fetch(`${API_BASE}/simulation/character/${characterId}/reset`, {
                method: "POST"
            });
            if (res.ok) fetchState();
        } catch (e) {
            setError("Failed to reset character.");
        }
    };

    const handleStageScene = async ({ char_ids, location_id, situation }: { char_ids: string[]; location_id: string; situation: string }) => {
        if (!selectedStoryId) return;
        
        try {
            // 1. Move characters to location
            await Promise.all(char_ids.map(id => 
                fetch(`${API_BASE}/characters/${id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ 
                        current_state: { location_id: location_id, narrative: "is arriving at the scene." } 
                    })
                })
            ));

            // 2. Set world situation
            await fetch(`${API_BASE}/simulation/world/${selectedStoryId}/update`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    current_situation: [situation] 
                })
            });

            // 3. Trigger immediate tick
            await fetch(`${API_BASE}/simulation/world/${selectedStoryId}/tick`, {
                method: "POST"
            });

            // 4. Refresh
            await fetchState();
        } catch (e) {
            setError("Failed to stage scene.");
        }
    };

    const handleGenerateNovelChapter = async (overrides?: any) => {
        if (!selectedStoryId) return;
        setIsNovelLoading(true);
        try {
            const res = await fetch(`${API_BASE}/simulation/world/${selectedStoryId}/generate-novel`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: overrides ? JSON.stringify(overrides) : undefined
            });
            if (res.ok) {
                await fetchNovel();
            }
        } catch {
            setError("Failed to generate novel chapter.");
        } finally {
            setIsNovelLoading(false);
        }
    };
    
    const handleDeleteNovelChapter = async (index: number) => {
        if (!selectedStoryId) return;
        if (!confirm(`Delete Chapter ${index + 1}? This cannot be undone.`)) return;
        
        try {
            const res = await fetch(`${API_BASE}/simulation/world/${selectedStoryId}/novel/${index}`, {
                method: "DELETE"
            });
            if (res.ok) {
                await fetchNovel();
            }
        } catch {
            setError("Failed to delete novel chapter.");
        }
    };

    const handleCreateStory = async (story: any, templateName?: string) => {
        const url = templateName ? `${API_BASE}/stories/from-template/${templateName}` : `${API_BASE}/stories`;
        
        const payload = {
            systems: [],
            character_ids: [],
            factions: [],
            setup_events: [],
            ...story,
            id: (story.id && story.id !== 1 && story.id !== "1") ? story.id : Date.now(),
            simulation_status: "stopped"
        };

        try {
            const res = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                setIsCreateStoryOpen(false);
                fetchStories();
            }
        } catch (e) {
            setError("Failed to create world.");
        }
    };

    const handleAddLocation = async (location: any) => {
        if (!selectedStoryId) return;
        try {
            const res = await fetch(`${API_BASE}/simulation/location/${selectedStoryId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(location)
            });
            if (res.ok) fetchState();
        } catch (e) {
            setError("Failed to add location.");
        }
    };

    const handleUpdateLocation = async (locationId: string, updates: any) => {
        if (!selectedStoryId) return;
        try {
            const res = await fetch(`${API_BASE}/simulation/location/${selectedStoryId}/${locationId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updates)
            });
            if (res.ok) fetchState();
        } catch (e) {
            setError("Failed to update location.");
        }
    };

    const handleDeleteLocation = async (locationId: string) => {
        if (!selectedStoryId) return;
        try {
            const res = await fetch(`${API_BASE}/simulation/location/${selectedStoryId}/${locationId}`, {
                method: "DELETE"
            });
            if (res.ok) fetchState();
        } catch (e) {
            setError("Failed to delete location.");
        }
    };

    const handleDeleteCharacter = async (characterId: string | number) => {
        try {
            const res = await fetch(`${API_BASE}/simulation/character/${characterId}?story_id=${selectedStoryId}`, {
                method: "DELETE"
            });
            if (res.ok) {
                setSelectedNpcId(null);
                fetchState();
            }
        } catch (e) {
            setError("Failed to delete character.");
        }
    };

    const handleMoveComic = async (comicId: string, direction: "up" | "down") => {
        if (!selectedStoryId) return;
        try {
            const res = await fetch(`${API_BASE}/simulation/story/${selectedStoryId}/comic/${comicId}/move?direction=${direction}`, {
                method: "POST"
            });
            if (res.ok) fetchComics();
        } catch (e) {
            setError("Failed to move comic.");
        }
    };
    
    const handleRegenerateChatImage = async (messageId: string, charId: string, picPrompt: string) => {
        if (!selectedStoryId) return;

        // Immediately clear the image in the UI so the user knows it's being regenerated
        setData(prev => {
            if (!prev) return null;
            const convs = [...prev.conversations];
            const convId = messageId.split("-")[0];
            const idx = parseInt(messageId.split("-")[1]);
            const cIdx = convs.findIndex(c => String(c._id || c.id) === convId);
            if (cIdx !== -1 && convs[cIdx].dialogue && convs[cIdx].dialogue[idx]) {
                convs[cIdx].dialogue[idx].image_url = "loading"; // Special flag for UI
            }
            return { ...prev, conversations: convs };
        });

        try {
            const res = await fetch(`${API_BASE}/simulation/chat/regenerate-image`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    story_id: selectedStoryId,
                    character_id: String(charId),
                    pic_prompt: picPrompt,
                    art_style: data?.art_style
                })
            });
            if (res.ok) {
                const d = await res.json();
                // Update the local data.conversations state to show the new image immediately
                setData(prev => {
                    if (!prev) return null;
                    const convs = [...prev.conversations];
                    // We need to find which conversation this message belongs to
                    // messageId is usually `${convId}-${idx}`
                    const convId = messageId.split("-")[0];
                    const idx = parseInt(messageId.split("-")[1]);
                    
                    const cIdx = convs.findIndex(c => String(c._id || c.id) === convId);
                    if (cIdx !== -1 && convs[cIdx].dialogue && convs[cIdx].dialogue[idx]) {
                        convs[cIdx].dialogue[idx].image_url = d.image_url;
                    }
                    return { ...prev, conversations: convs };
                });
            }
        } catch (e) {
            console.error("Failed to regenerate image:", e);
        }
    };

    return {
        data, setData,
        appTab, setAppTab,
        residentTab, setResidentTab,
        selectedThreadKey, setSelectedThreadKey,
        summary, setSummary,
        isSummaryLoading,
        error, setError,
        selectedNpcId, setSelectedNpcId,
        isInspectOpen, setIsInspectOpen,
        isCreateStoryOpen, setIsCreateStoryOpen,
        isSpawnNPCOpen, setIsSpawnNPCOpen,
        stories, setStories,
        templates,
        chatMessage, setChatMessage,
        impersonationId, setImpersonationId,
        isSuperDivine, setIsSuperDivine,
        messagesRef,
        selectedChar,
        threads,
        selectedThread,
        isWaitingForReply: waitingThreadKey === `${selectedChar?.id}-${selectedThreadKey}`,
        handleStartStop,
        handleTalk,
        handleDivineCommand,
        handleDeleteMemory,
        handleAddMemory,
        handleEditMemory,
        handleClearLogs,
        handleDeleteEvent,
        handleGenerateSceneImage,
        handleCreateStory,
        fetchState,
        fetchStories,
        fetchSummary,
        fetchNovel,
        novel,
        isNovelLoading,
        handleGenerateNovelChapter,
        handleDeleteNovelChapter,
        handleStageScene,
        handleAddLocation,
        handleUpdateLocation,
        handleDeleteLocation,
        snapshots,
        isSnapshotLoading,
        fetchSnapshots,
        handleCreateSnapshot,
        handleRestoreSnapshot,
        handleDeleteSnapshot,
        handleDeleteCharacter,
        handleResetCharacter,
        comics,
        isComicLoading,
        fetchComics,
        handleGenerateComic,
        handleRegenerateComic,
        handleRegeneratePanel,
        handleDeleteComic,
        handleMoveComic,
        handleGenerateMemoryComic,
        handleRegenerateChatImage,
        handlePauseComic,
        handleResumeComic,
        handleCancelComic,
        generationStatus,
        comicReady,
        setComicReady,
        unreadNpcIds,
        lastSeenIndices,
        markThreadAsRead: (threadKey: string, index: number) => {
            setLastSeenIndices(prev => ({ ...prev, [threadKey]: index }));
        },
        markNpcAsRead: (id: string | number) => {
            setUnreadNpcIds(prev => {
                if (!prev.has(id)) return prev;
                const next = new Set(prev);
                next.delete(id);
                return next;
            });
        }
    };
};
