  "use client";
  
  import React, { useState, useEffect } from "react";
  import {
    Activity,
    Plus,
    Play,
    Square,
    AlertCircle,
    X,
    RotateCcw,
    Sparkles,
    Calendar,
    Menu,
    Camera,
  } from "lucide-react";
  
  import { useSimulation } from "./hooks/useSimulation";
  import {
    API_BASE,
    TimeOfDayGradient,
    WeatherConfig,
    ProviderOptions,
    ArtStyleOptions,
    sameId,
    getImageUrl,
  } from "./constants";
  import { ConfirmationModal } from "./components/SharedUI";
  import { CharacterCard } from "./components/CharacterCard";
  import { EventLog } from "./components/EventLog";
  import { InspectorModal } from "./components/InspectorModal";
  import { ResidentChatWindow } from "./components/ResidentChatWindow";
  import { StoryCreationModal } from "./components/StoryCreationModal";
  import { CharacterCreationModal } from "./components/CharacterCreationModal";
  import { WorldSummaryView } from "./components/WorldSummaryView";
  import { NovelView } from "./components/NovelView";
  import { LocationManager } from "./components/LocationManager";
  import { SnapshotModal } from "./components/SnapshotModal";
  import ComicView from "./components/ComicView";
  import { FactionManager } from "./components/FactionManager";
  import WorldSettings from "./components/WorldSettings";
  import CinematicLibrary from "./components/CinematicLibrary";
  import { LocationWindow } from "./components/LocationWindow";
  import { SceneView } from "./components/SceneView";
  
  const cn = (...classes: Array<string | false | undefined>) =>
    classes.filter(Boolean).join(" ");
  
  const formatDate = (dateString?: string) => {
    if (!dateString) return "Recently";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year:
          date.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
      });
    } catch {
      return "Recently";
    }
  };
  
  export default function SimulationDashboard() {
    const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
    const {
      data,
      setData,
      appTab,
      setAppTab,
      residentTab,
      setResidentTab,
      selectedThreadKey,
      setSelectedThreadKey,
      summary,
      isSummaryLoading,
      error,
      setError,
      selectedNpcId,
      setSelectedNpcId,
      isInspectOpen,
      setIsInspectOpen,
      isCreateStoryOpen,
      setIsCreateStoryOpen,
      isSpawnNPCOpen,
      setIsSpawnNPCOpen,
      stories,
      setStories,
      templates,
      chatMessage,
      setChatMessage,
      impersonationId,
      setImpersonationId,
      isSuperDivine,
      setIsSuperDivine,
      messagesRef,
      selectedChar,
      threads,
      selectedThread,
      isWaitingForReply,
      handleStartStop,
      handleTalk,
      handleDeleteMemory,
      handleAddMemory,
      handleEditMemory,
      handleClearLogs,
      handleCreateStory,
      fetchState,
      fetchStories,
      fetchSummary,
      fetchNovel,
      novel,
      isNovelLoading,
      comics,
      isComicLoading,
      fetchComics,
      handleGenerateComic,
      handleRegenerateComic,
      handleRegenerateChatImage,
      handleRegeneratePanel,
      handleDeleteComic,
      handleMoveComic,
      handleGenerateMemoryComic,
      handlePauseComic,
      handleResumeComic,
      handleCancelComic,
      generationStatus,
      handleGenerateNovelChapter,
      handleDeleteNovelChapter,
      comicReady,
      setComicReady,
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
      handleDeleteEvent,
      handleGenerateSceneImage,
      handleStageScene,
      handleDivineCommand,
      unreadNpcIds,
      lastSeenIndices,
      markThreadAsRead,
      markNpcAsRead,
    } = useSimulation(selectedStoryId);
  
    const [selectedLocationId, setSelectedLocationId] = useState<
      string | number | null
    >(null);
    const [isGeneratingLocationImage, setIsGeneratingLocationImage] = useState<
      string | null
    >(null);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isSnapshotOpen, setIsSnapshotOpen] = useState(false);
    const [isChronicleExpanded, setIsChronicleExpanded] = useState(false);
    const [touchStart, setTouchStart] = useState<number | null>(null);
  
    const [confirmModal, setConfirmModal] = useState<{
      isOpen: boolean;
      title: string;
      message: string;
      onConfirm: () => void;
      onClose: () => void;
      confirmText?: string;
      variant?: "danger" | "info";
    }>({
      isOpen: false,
      title: "",
      message: "",
      onConfirm: () => {},
      onClose: () => {},
    });
  
    const ask = (
      title: string,
      message: string,
      variant: "danger" | "info" = "danger",
      confirmText = "Confirm",
    ) => {
      return new Promise<boolean>((resolve) => {
        setConfirmModal({
          isOpen: true,
          title,
          message,
          variant,
          confirmText,
          onConfirm: () => {
            setConfirmModal((prev) => ({ ...prev, isOpen: false }));
            resolve(true);
          },
          onClose: () => {
            setConfirmModal((prev) => ({ ...prev, isOpen: false }));
            resolve(false);
          },
        });
      });
    };
  
    const handleUpdateWorld = async (update: any) => {
      if (!selectedStoryId) return;
      try {
        const res = await fetch(
          `${API_BASE}/simulation/world/${selectedStoryId}/update`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(update),
          },
        );
        if (res.ok) fetchState();
      } catch {
        setError("Failed to update world settings.");
      }
    };
  
    const handleTriggerEvent = async () => {
      if (!selectedStoryId) return;
      const eventText = prompt(
        "What world event would you like to trigger?",
        "A mysterious celestial alignment has occurred...",
      );
      if (!eventText) return;
  
      try {
        const res = await fetch(
          `${API_BASE}/simulation/event/${selectedStoryId}/trigger`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(eventText),
          },
        );
        if (res.ok) fetchState();
      } catch {
        setError("Failed to trigger event.");
      }
    };
  
    const handleResetWorld = async () => {
      if (!selectedStoryId) return;
      if (
        await ask(
          "Reset Simulation",
          "This will reset all NPCs, memories, and conversations. This action is permanent and cannot be undone.",
          "danger",
          "Reset Everything",
        )
      ) {
        try {
          const res = await fetch(
            `${API_BASE}/simulation/world/${selectedStoryId}/reset`,
            { method: "POST" },
          );
          if (res.ok) {
            setSelectedNpcId(null);
            fetchState();
          }
        } catch {
          setError("Failed to reset world.");
        }
      }
    };
  
    const handleClearChronicles = async () => {
      if (!selectedStoryId) return;
      if (
        await ask(
          "Clear Chronicles",
          "Wipe the entire narrative history for this world? This cannot be undone.",
          "danger",
        )
      ) {
        try {
          const res = await fetch(
            `${API_BASE}/simulation/world/${selectedStoryId}/clear-events`,
            { method: "POST" },
          );
          if (res.ok) fetchState();
        } catch {
          setError("Failed to clear chronicles.");
        }
      }
    };
  
    const handleClearAllLogs = async () => {
      if (!selectedStoryId) return;
      if (
        await ask(
          "Clear All Logs",
          "Permanently delete all events and logs for this world? This cannot be undone.",
          "danger",
          "Clear All Logs",
        )
      ) {
        try {
          const res = await fetch(
            `${API_BASE}/simulation/world/${selectedStoryId}/clear-all-logs`,
            { method: "POST" },
          );
          if (res.ok) {
            fetchState();
            setError("Logs cleared successfully.");
          }
        } catch {
          setError("Failed to clear events.");
        }
      }
    };
  
    const handleClearAllConversations = async () => {
      if (!selectedStoryId) return;
      if (
        await ask(
          "Clear Conversations",
          "This will permanently delete all conversation logs between NPCs. Are you sure?",
          "danger",
          "Wipe Conversations",
        )
      ) {
        try {
          const res = await fetch(
            `${API_BASE}/simulation/world/${selectedStoryId}/clear-conversations`,
            { method: "POST" },
          );
          if (res.ok) fetchState();
        } catch {
          setError("Failed to clear conversations.");
        }
      }
    };
  
    const handleDeleteStory = async () => {
      if (!selectedStoryId) return;
      if (
        await ask(
          "Delete World",
          "Are you sure you want to delete this entire world permanently? All characters, settings, and history will be lost forever.",
          "danger",
          "Delete Permanently",
        )
      ) {
        try {
          const res = await fetch(`${API_BASE}/stories/${selectedStoryId}`, {
            method: "DELETE",
          });
          if (res.ok) {
            setSelectedStoryId(null);
            fetchStories();
          }
        } catch {
          setError("Failed to delete world.");
        }
      }
    };
  
    const handleUpdateCharacter = async (updated: any) => {
      if (!updated || typeof updated !== "object" || !updated.id) {
        console.warn("handleUpdateCharacter called with invalid data:", updated);
        return;
      }
  
      setData((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          characters: prev.characters.map((c) =>
            sameId(c.id, updated.id) ? updated : c,
          ),
        };
      });
  
      try {
        await fetch(`${API_BASE}/characters/${updated.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: (() => {
            const seen = new WeakSet();
            return JSON.stringify(updated, (key, value) => {
              if (typeof value === "object" && value !== null) {
                if (seen.has(value)) return undefined;
                seen.add(value);
              }
              return value;
            });
          })(),
        });
      } catch (e) {
        console.error("Failed to persist character update", e);
        setError("Failed to save character settings.");
      }
    };
  
    const [isGeneratingCover, setIsGeneratingCover] = useState<string | null>(
      null,
    );
    const [selectedCharsForCover, setSelectedCharsForCover] = useState<string[]>(
      [],
    );
  
    useEffect(() => {
      if (data?.characters && selectedCharsForCover.length === 0) {
        setSelectedCharsForCover(
          data.characters.slice(0, 4).map((c) => String(c.id)),
        );
      }
    }, [data?.characters]);
  
    const handleGenerateCover = async (
      storyId: string | number,
      orientation: "portrait" | "landscape" | "both" = "portrait",
    ) => {
      setIsGeneratingCover(String(storyId));
      try {
        const res = await fetch(
          `${API_BASE}/simulation/world/${storyId}/generate-cover`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              char_ids: selectedCharsForCover,
              orientation: orientation,
            }),
          },
        );
        if (res.ok) {
          const coverData = await res.json();
          setStories((prev) =>
            prev.map((s) => {
              if (String(s.id || s._id) === String(storyId)) {
                const updates: any = {
                  cover_image_url: coverData.cover_image_url,
                };
                if (coverData.poster_portrait)
                  updates.poster_portrait = coverData.poster_portrait;
                if (coverData.poster_landscape)
                  updates.poster_landscape = coverData.poster_landscape;
                return { ...s, ...updates };
              }
              return s;
            }),
          );
          // Also update current data if it's the selected story
          if (String(selectedStoryId) === String(storyId)) {
            setData((prev) => {
              if (!prev) return null;
              const updates: any = {};
              if (coverData.poster_portrait)
                updates.poster_portrait = coverData.poster_portrait;
              if (coverData.poster_landscape)
                updates.poster_landscape = coverData.poster_landscape;
              return { ...prev, ...updates };
            });
          }
        }
      } catch (e) {
        console.error("Failed to generate cover", e);
      } finally {
        setIsGeneratingCover(null);
      }
    };
  
    if (!selectedStoryId) {
      return (
        <div className="min-h-screen bg-[#0a0a0a] text-[#e3e3e3] font-sans antialiased">
          {stories.length > 0 ? (
            <>
              {(() => {
                const featuredId = selectedStoryId || "";
                const featured =
                  stories.find(
                    (s) => String(s.id || s._id) === String(selectedStoryId),
                  ) || stories[0];
  
                return (
                  <>
                    <CinematicLibrary
                      stories={stories}
                      featuredId={featuredId}
                      featured={featured}
                      setSelectedStoryId={setSelectedStoryId}
                      setIsCreateStoryOpen={setIsCreateStoryOpen}
                      getImageUrl={(url: string | undefined) =>
                        getImageUrl(url) || ""
                      }
                      onClearAllLogs={handleClearLogs}
                      onOpenLocation={setSelectedLocationId}
                    />
                  </>
                );
              })()}
            </>
          ) : (
            <div className="h-screen flex flex-col items-center justify-center px-6">
              <div className="w-16 h-16 bg-[#0f2d4d] rounded-md flex items-center justify-center mb-6">
                <Plus className="w-7 h-7 text-[#5ba3e0]" />
              </div>
              <h2 className="text-2xl font-semibold text-[#f0f0f0] mb-2">
                Your library is empty
              </h2>
              <p className="text-sm text-[#7b7e82] mb-8 text-center max-w-[360px]">
                Create your first visual novel and it will appear here
              </p>
              <button
                onClick={() => setIsCreateStoryOpen(true)}
                className="px-6 py-3 bg-[#0078d4] hover:bg-[#1a86d9] text-white rounded-md text-sm font-medium transition-colors"
              >
                Create first story
              </button>
            </div>
          )}
          {isCreateStoryOpen && (
            <StoryCreationModal
              onClose={() => setIsCreateStoryOpen(false)}
              onSave={handleCreateStory}
              templates={templates.stories}
            />
          )}
        </div>
      );
    }
  
    /* ── Dashboard Logic ────────────────────────────────────────── */
    const world = data?.world;
    const worldState: any = (world as any)?.world_state || {};
    const weather = worldState?.weather
      ? WeatherConfig[worldState.weather as keyof typeof WeatherConfig] ||
        WeatherConfig.Sunny
      : WeatherConfig.Sunny;
    const todGradient = worldState?.time_of_day
      ? (TimeOfDayGradient as any)[worldState.time_of_day] ||
        TimeOfDayGradient.morning
      : TimeOfDayGradient.morning;
  
    const handleTouchStart = (e: React.TouchEvent) =>
      setTouchStart(e.targetTouches[0].clientY);
    const handleTouchMove = (e: React.TouchEvent) => {
      if (touchStart === null) return;
      const currentTouch = e.targetTouches[0].clientY;
      if (touchStart - currentTouch > 50) setIsChronicleExpanded(true);
      if (currentTouch - touchStart > 50) setIsChronicleExpanded(false);
    };
  
    return (
      <div className="h-screen bg-black text-white flex flex-col overflow-hidden font-sans antialiased">
        {/* ── Header ─────────────────────────────────────────────── */}
        <header className="h-14 border-b border-white/[0.06] px-6 flex items-center justify-between z-50 backdrop-blur-md shrink-0">
          <div className="flex items-center gap-4 md:gap-8">
            <button
              onClick={() => setSelectedStoryId(null)}
              type="button"
              className="flex items-center gap-2 group"
            >
              <Activity className="w-4 h-4 text-white/40 group-hover:text-white/70 transition-colors" />
              <span className="text-sm font-medium text-white/60 group-hover:text-white transition-colors">
                Sims
              </span>
            </button>
  
            <nav className="hidden md:flex items-center gap-1">
              {[
                { key: "main", label: "Simulation" },
                { key: "locations", label: "Locations" },
                { key: "settings", label: "Settings" },
                { key: "summary", label: "Summary" },
                { key: "novel", label: "Novel" },
                { key: "scenes", label: "Scenes" },
                { key: "comic", label: "Comic" },
                { key: "factions", label: "Societies" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setAppTab(tab.key as any)}
                  type="button"
                  className={cn(
                    "px-3 py-1.5 rounded-sm text-[13px] font-medium transition-all duration-200",
                    appTab === tab.key
                      ? "bg-white/[0.08] text-white"
                      : "text-white/40 hover:text-white/70 hover:bg-white/[0.04]",
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
  
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="flex md:hidden p-1.5 text-white/40 hover:text-white hover:bg-white/[0.04] rounded-md transition-colors"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
  
          <div className="flex items-center gap-4">
            {worldState && (
              <div className="hidden sm:flex items-center gap-3 text-[12px] text-white/40 pr-4 border-r border-white/[0.06]">
                <div className="flex items-center gap-1.5 font-medium text-white/60">
                  <Calendar className="w-3.5 h-3.5 text-white/30" />
                  <span>Day {worldState.day}</span>
                  <span className="opacity-50 font-normal">
                    ({worldState.day_of_week})
                  </span>
                </div>
                <span className="text-white/20">·</span>
                <div className="flex items-center gap-1.5">
                  {weather.icon && (
                    <weather.icon className={cn("w-3.5 h-3.5", weather.color)} />
                  )}
                  <span className="capitalize">{worldState.weather}</span>
                </div>
                <span className="text-white/20">·</span>
                <span className="capitalize">{worldState.time_of_day}</span>
              </div>
            )}
            <button
              onClick={() => setIsSpawnNPCOpen(true)}
              type="button"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] text-white/50 hover:text-white/80 bg-white/[0.03] hover:bg-white/[0.06] transition-all duration-150"
            >
              <Plus className="w-3 h-3" />
              <span className="hidden lg:inline">Add Character</span>
            </button>
            <button
              onClick={() => {
                setIsSnapshotOpen(true);
                fetchSnapshots();
              }}
              type="button"
              className="p-2 rounded-md text-white/40 hover:text-white/70 hover:bg-white/[0.04] transition-all duration-200"
              title="Snapshots"
            >
              <Camera className="w-4 h-4" />
            </button>
            <button
              onClick={handleResetWorld}
              type="button"
              className="p-2 rounded-md text-white/40 hover:text-white/70 hover:bg-white/[0.04] transition-all duration-200"
              title="Reset world"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleStartStop(data?.running ? "stop" : "start")}
              type="button"
              className={cn(
                "flex items-center gap-2 px-4 py-1.5 rounded-md text-[13px] font-medium transition-all duration-200",
                data?.running
                  ? "bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20"
                  : "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20",
              )}
            >
              {data?.running ? (
                <>
                  <Square className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Stop</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Start</span>
                </>
              )}
            </button>
          </div>
        </header>
  
        {/* Mobile Navigation Overlay */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 top-14 bg-black/95 backdrop-blur-xl z-[100] md:hidden animate-in fade-in slide-in-from-top-4 duration-200">
            <div className="p-6 flex flex-col gap-2">
              {[
                { key: "main", label: "Simulation" },
                { key: "settings", label: "Settings" },
                { key: "summary", label: "Summary" },
                { key: "scenes", label: "Scenes" },
                { key: "novel", label: "Novel" },
                { key: "comic", label: "Comic" },
                { key: "locations", label: "Locations" },
                { key: "factions", label: "Societies" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => {
                    setAppTab(tab.key as any);
                    setIsMobileMenuOpen(false);
                  }}
                  className={cn(
                    "w-full px-4 py-4 rounded-xl text-lg font-semibold text-left transition-all",
                    appTab === tab.key
                      ? "bg-white/[0.1] text-white shadow-lg"
                      : "text-white/50 hover:bg-white/[0.05] hover:text-white",
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        )}
  
        <main className="flex-1 relative overflow-hidden flex flex-col">
          <div
            className={cn(
              "absolute inset-0 bg-gradient-to-b pointer-events-none opacity-15",
              todGradient,
              "to-transparent",
            )}
          />
  
          {appTab === "summary" && (
            <div className="flex-1 overflow-hidden animate-fade-in">
              <WorldSummaryView
                summary={summary}
                onRefresh={fetchSummary}
                isLoading={isSummaryLoading}
                poster={getImageUrl(
                  stories.find(
                    (s) => String(s.id || s._id) === String(selectedStoryId),
                  )?.cover_image_url ||
                    stories.find(
                      (s) => String(s.id || s._id) === String(selectedStoryId),
                    )?.image,
                )}
              />
            </div>
          )}
  
          {appTab === "novel" && (
            <div className="flex-1 overflow-hidden animate-fade-in">
              <NovelView
                novel={novel}
                onGenerate={handleGenerateNovelChapter}
                onDeleteChapter={async (idx: number) => {
                  if (
                    await ask(
                      `Delete Chapter ${idx + 1}`,
                      "Remove this chapter from the chronicle? This cannot be undone.",
                      "danger",
                    )
                  )
                    await handleDeleteNovelChapter(idx);
                }}
                isLoading={isNovelLoading}
                initialStyle={{
                  writing_style: data?.story?.writing_style,
                  pov: data?.story?.pov,
                  pacing: data?.story?.pacing,
                }}
              />
            </div>
          )}
  
          {appTab === "scenes" && (
            <div className="flex-1 overflow-hidden animate-fade-in">
              <SceneView
                events={data?.events || []}
                characters={data?.characters || []}
                locations={data?.world?.locations || []}
                onOpenLocation={setSelectedLocationId}
                onStageScene={handleStageScene}
                onDeleteEvent={handleDeleteEvent}
                onGenerateImage={handleGenerateSceneImage}
                onDivineCommand={handleDivineCommand}
              />
            </div>
          )}
  
          {appTab === "comic" && (
            <div className="flex-1 overflow-hidden animate-fade-in">
              <ComicView
                comics={comics}
                isComicLoading={isComicLoading}
                onGenerate={handleGenerateComic}
                onRegenerate={handleRegenerateComic}
                onRegeneratePanel={handleRegeneratePanel}
                onFetch={fetchComics}
                onDelete={async (id: string) => {
                  if (
                    await ask(
                      "Delete Chapter",
                      "Remove this chapter and reset the story cursor? This allows you to regenerate from this point.",
                      "danger",
                    )
                  )
                    await handleDeleteComic(id);
                }}
                onMove={handleMoveComic}
                onPause={handlePauseComic}
                onResume={handleResumeComic}
                onCancel={handleCancelComic}
                generationStatus={generationStatus}
              />
            </div>
          )}
  
          {appTab === "locations" && (
            <div className="flex-1 overflow-hidden animate-fade-in">
              <LocationManager
                storyId={selectedStoryId!}
                locations={data?.world?.locations || []}
                characters={data?.characters || []}
                onAdd={handleAddLocation}
                onUpdate={handleUpdateLocation}
                onDelete={handleDeleteLocation}
                onOpenLocation={(id: string | number) =>
                  setSelectedLocationId(id)
                }
              />
            </div>
          )}
  
          {appTab === "factions" && (
            <div className="flex-1 overflow-hidden animate-fade-in">
              <FactionManager
                storyId={selectedStoryId!}
                factions={data?.factions || []}
                characters={data?.characters || []}
                onRefresh={fetchState}
              />
            </div>
          )}
  
          {appTab === "main" && (
            <div className="relative z-10 flex-1 flex flex-col md:flex-row overflow-hidden">
              <section className="flex-1 flex flex-col overflow-hidden min-w-0">
                <div className="flex-1 overflow-y-auto p-5 no-scrollbar pb-24 md:pb-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
                    {data?.characters.map((char) => (
                      <div
                        key={char.id}
                        className="rounded-md border border-white/[0.06] bg-gradient-to-br from-[#141418] to-[#0c0c0f] hover:border-white/[0.12] shadow-[0_8px_25px_rgba(0,0,0,0.35)] transition-all duration-200"
                      >
                        <CharacterCard
                          char={char}
                          selectedChar={selectedChar}
                          isSelected={sameId(char.id, selectedNpcId)}
                          hasNewMessage={unreadNpcIds.has(char.id)}
                          locationName={
                            data?.world?.locations?.find(
                              (l: any) =>
                                l.id === char.current_state?.location_id,
                            )?.name
                          }
                          onClick={() => {
                            setSelectedNpcId(char.id);
                            markNpcAsRead(char.id);
                          }}
                          onDelete={async () => {
                            if (
                              await ask(
                                "Delete Character",
                                `Are you sure you want to permanently delete ${char.name}? This action cannot be undone.`,
                                "danger",
                              )
                            ) {
                              handleDeleteCharacter(char.id);
                            }
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </section>
  
              {/* Chronicle Drawer */}
              <aside
                className={cn(
                  "shrink-0 border-t md:border-t-0 md:border-l border-white/[0.05] bg-neutral-950 flex flex-col transition-all duration-500 ease-in-out z-40 shadow-[0_-20px_50px_rgba(0,0,0,0.5)]",
                  "w-full md:w-[400px] md:h-full",
                  "fixed bottom-0 left-0 right-0 md:relative",
                  isChronicleExpanded
                    ? "h-[85vh] rounded-t-3xl"
                    : "h-[70px] md:h-full rounded-t-none",
                )}
              >
                {/* Drag Handle / Header */}
                <header
                  className="relative flex items-center justify-between px-5 pt-6 pb-3 shrink-0 cursor-pointer select-none"
                  onClick={() => setIsChronicleExpanded(!isChronicleExpanded)}
                  onTouchStart={handleTouchStart}
                  onTouchMove={handleTouchMove}
                >
                  <div className="md:hidden absolute top-2.5 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-white/10 rounded-full" />
  
                  <div>
                    <h2 className="text-[15px] font-semibold text-white tracking-tight flex items-center gap-2">
                      Chronicle
                      {isChronicleExpanded && (
                        <span className="md:hidden text-[10px] font-normal text-white/20 bg-white/5 px-2 py-0.5 rounded-full uppercase tracking-widest">
                          Active
                        </span>
                      )}
                    </h2>
                    <p
                      className={cn(
                        "text-[11px] text-white/30 mt-0.5",
                        !isChronicleExpanded && "hidden md:block",
                      )}
                    >
                      {(data?.events?.length || 0) +
                        (data?.conversations?.length || 0)}{" "}
                      moments recorded
                    </p>
                  </div>
  
                  <div className="flex items-center gap-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTriggerEvent();
                      }}
                      className="group flex items-center gap-1.5 text-[12px] font-medium text-white/50 hover:text-indigo-300 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-full bg-white/[0.04] group-hover:bg-indigo-500/15 border border-white/[0.06] group-hover:border-indigo-500/30 flex items-center justify-center transition-all">
                        <Sparkles className="w-3.5 h-3.5" />
                      </div>
                      <span className="hidden sm:inline">Advance</span>
                    </button>
  
                    {isChronicleExpanded && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsChronicleExpanded(false);
                        }}
                        className="md:hidden w-8 h-8 flex items-center justify-center rounded-full bg-white/5 text-white/40 hover:text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </header>
  
                <div
                  className={cn(
                    "flex-1 min-h-0 overflow-y-auto pb-10 md:pb-5 transition-opacity duration-300",
                    !isChronicleExpanded &&
                      "opacity-0 md:opacity-100 pointer-events-none md:pointer-events-auto",
                  )}
                >
                  <EventLog
                    events={data?.events || []}
                    conversations={data?.conversations || []}
                    onDeleteEvent={async (id: string | number) => {
                      if (
                        await ask(
                          "Delete Event",
                          "Remove this event from the history? This cannot be undone.",
                          "danger",
                        )
                      ) {
                        await fetch(`${API_BASE}/simulation/event/${id}`, {
                          method: "DELETE",
                        });
                        fetchState();
                      }
                    }}
                    onEditEvent={async (id: string | number, text: string) => {
                      const t = prompt("Edit event:", text);
                      if (t === null) return;
                      await fetch(`${API_BASE}/simulation/event/${id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ message: t }),
                      });
                      fetchState();
                    }}
                    onDeleteConversation={async (id: string | number) => {
                      if (
                        await ask(
                          "Delete Conversation",
                          "Remove this entire conversation log? This cannot be undone.",
                          "danger",
                        )
                      ) {
                        await fetch(`${API_BASE}/simulation/conversation/${id}`, {
                          method: "DELETE",
                        });
                        fetchState();
                      }
                    }}
                    onEditConversation={async (id: string | number, log: any) => {
                      const t = prompt(
                        "Edit JSON:",
                        JSON.stringify(log.dialogue),
                      );
                      if (!t) return;
                      try {
                        const parsed = JSON.parse(t);
                        await fetch(`${API_BASE}/simulation/conversation/${id}`, {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ dialogue: parsed }),
                        });
                        fetchState();
                      } catch {
                        alert("Invalid JSON");
                      }
                    }}
                    onClearAllLogs={async () => {
                      if (
                        await ask(
                          "Clear History",
                          "Wipe all simulation logs and conversation history? This will delete everything recorded so far.",
                          "danger",
                        )
                      )
                        await handleClearLogs();
                    }}
                    onOpenLocation={(id: string | number) =>
                      setSelectedLocationId(id)
                    }
                  />
                </div>
              </aside>
            </div>
          )}
  
          {appTab === "settings" && (
            <WorldSettings
              worldState={worldState}
              data={data}
              stories={stories}
              selectedStoryId={selectedStoryId}
              sameId={sameId}
              handleUpdateWorld={handleUpdateWorld}
              fetchState={fetchState}
              selectedCharsForCover={selectedCharsForCover}
              setSelectedCharsForCover={setSelectedCharsForCover}
              handleGenerateCover={handleGenerateCover}
              isGeneratingCover={isGeneratingCover}
              handleTriggerEvent={handleTriggerEvent}
              handleResetWorld={handleResetWorld}
              handleDeleteStory={handleDeleteStory}
              WeatherConfig={WeatherConfig}
              TimeOfDayGradient={TimeOfDayGradient}
              ProviderOptions={ProviderOptions}
              ArtStyleOptions={ArtStyleOptions}
              getImageUrl={getImageUrl}
            />
          )}
        </main>
  
        {/* Overlays */}
        {selectedChar && (
          <ResidentChatWindow
            selectedChar={selectedChar}
            data={data}
            selectedStoryId={selectedStoryId}
            threads={threads}
            comics={comics}
            selectedThread={selectedThread}
            selectedThreadKey={selectedThreadKey}
            unreadNpcIds={unreadNpcIds}
            setSelectedThreadKey={setSelectedThreadKey}
            residentTab={residentTab}
            setResidentTab={setResidentTab}
            chatMessage={chatMessage}
            setChatMessage={setChatMessage}
            impersonationId={impersonationId}
            setImpersonationId={setImpersonationId}
            handleTalk={handleTalk}
            onClose={() => setSelectedNpcId(null)}
            onOpenInspect={() => setIsInspectOpen(true)}
            onOpenLocation={setSelectedLocationId}
            onDeleteMemory={handleDeleteMemory}
            onEditMemory={handleEditMemory}
            onAddMemory={handleAddMemory}
            onDeleteMessage={async (msg: any) => {
              if (
                await ask(
                  "Delete Message",
                  "Remove this message from the conversation? This cannot be undone.",
                  "danger",
                )
              ) {
                try {
                  const [convId, msgIndex] = msg.id.split("-");
                  const conv = data?.conversations?.find(
                    (c: any) => c._id === convId,
                  );
                  if (conv) {
                    const newDialogue = conv.dialogue.filter(
                      (_: any, idx: number) => idx !== parseInt(msgIndex),
                    );
                    await fetch(`${API_BASE}/simulation/conversation/${convId}`, {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ dialogue: newDialogue }),
                    });
                    fetchState();
                  }
                } catch (e) {
                  console.error("Failed to delete message", e);
                }
              }
            }}
            onClearConversation={async (partnerId: any, locationId?: string) => {
              if (!selectedStoryId || (!selectedChar && !locationId)) return;
              const title = locationId
                ? "Wipe Group Conversation"
                : "Wipe Conversation";
              const message = locationId
                ? "Wipe all group conversation history at this location? This cannot be undone."
                : "Wipe all conversation history with this partner? This cannot be undone.";
              if (await ask(title, message, "danger")) {
                try {
                  const payload: any = {};
                  if (locationId) payload.location_id = locationId;
                  else {
                    payload.char1_id = String(selectedChar?.id);
                    payload.char2_id = String(partnerId);
                  }
                  const res = await fetch(
                    `${API_BASE}/simulation/world/${selectedStoryId}/clear-conversation`,
                    {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(payload),
                    },
                  );
                  if (res.ok) fetchState();
                } catch (e) {
                  console.error("Failed to clear conversation", e);
                }
              }
            }}
            onSave={handleUpdateCharacter}
            onGenerateMemoryComic={handleGenerateMemoryComic}
            onRegenerateComic={handleRegenerateComic}
            onRegenerateChatImage={handleRegenerateChatImage}
            onDeleteComic={handleDeleteComic}
            onMoveComic={handleMoveComic}
            messagesRef={messagesRef}
            isSuperDivine={isSuperDivine}
            setIsSuperDivine={setIsSuperDivine}
            isWaitingForReply={isWaitingForReply}
            lastSeenIndices={lastSeenIndices}
            markThreadAsRead={markThreadAsRead}
          />
        )}
  
        {isInspectOpen && selectedChar && (
          <InspectorModal
            isOpen={isInspectOpen}
            onClose={() => setIsInspectOpen(false)}
            char={selectedChar}
            onChange={handleUpdateCharacter}
            onSave={handleUpdateCharacter}
            onDelete={() => {
              handleDeleteCharacter(selectedChar.id);
              setIsInspectOpen(false);
            }}
            onClearMemory={async () => {
              if (
                await ask(
                  "Reset Character",
                  `Are you sure you want to reset ${selectedChar.name}? This will wipe all their memories, beliefs, goals, and conversation history.`,
                  "danger",
                  "Reset Character",
                )
              )
                await handleResetCharacter(selectedChar.id);
            }}
            onRegenerateImage={async () => {
              try {
                const res = await fetch(
                  `${API_BASE}/simulation/suggest-scene-prompt/${selectedChar.id}`,
                );
                const d = await res.json();
                await fetch(
                  `${API_BASE}/simulation/generate-scene-image/${selectedStoryId}`,
                  {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      prompt: d.suggestion,
                      character_id: String(selectedChar.id),
                    }),
                  },
                );
                fetchState();
              } catch (e) {
                console.error(e);
              }
            }}
            availableCharacters={data?.characters || []}
            availableLocations={data?.world?.locations || []}
            storyId={selectedStoryId}
            factions={data?.factions || []}
            onRefresh={fetchState}
          />
        )}
  
        {isSpawnNPCOpen && (
          <CharacterCreationModal
            onClose={() => setIsSpawnNPCOpen(false)}
            templates={templates.characters}
            storyId={selectedStoryId || undefined}
            onSpawn={async (npc) => {
              try {
                const res = await fetch(
                  `${API_BASE}/simulation/character/spawn/${selectedStoryId}`,
                  {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(npc),
                  },
                );
                if (res.ok) {
                  setIsSpawnNPCOpen(false);
                  fetchState();
                }
              } catch {
                setError("Failed to spawn character.");
              }
            }}
          />
        )}
  
        <SnapshotModal
          isOpen={isSnapshotOpen}
          onClose={() => setIsSnapshotOpen(false)}
          snapshots={snapshots}
          isLoading={isSnapshotLoading}
          onCreate={handleCreateSnapshot}
          onRestore={async (id) => {
            if (
              await ask(
                "Restore Snapshot",
                "This will revert the world to this exact state, overwriting all current progress. Proceed?",
                "info",
                "Restore State",
              )
            ) {
              const success = await handleRestoreSnapshot(id);
              if (success) setIsSnapshotOpen(false);
              return success;
            }
            return false;
          }}
          onDelete={async (id) => {
            if (
              await ask(
                "Delete Snapshot",
                "Permanently delete this snapshot?",
                "danger",
              )
            )
              return await handleDeleteSnapshot(id);
            return false;
          }}
        />
  
        {comicReady && (
          <div className="fixed bottom-6 right-6 z-[100] animate-in slide-in-from-right-10 duration-500">
            <button
              onClick={() => {
                setAppTab("comic");
                setComicReady(false);
              }}
              className="group relative bg-[#0a0a0c] border border-indigo-500/30 rounded-xl p-4 pr-12 flex items-center gap-4 backdrop-blur-xl shadow-2xl shadow-indigo-500/20 overflow-hidden transition-all hover:border-indigo-500/50 hover:scale-[1.02] active:scale-[0.98]"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/0 via-indigo-600/5 to-indigo-600/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
              <div className="relative w-10 h-10 bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center rounded-lg">
                <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
              </div>
              <div className="relative text-left">
                <h4
                  className="text-xs font-black text-white uppercase tracking-widest mb-0.5"
                  style={{ fontFamily: "'Bangers', cursive" }}
                >
                  Comic Ready
                </h4>
                <p className="text-[10px] text-white/50 leading-tight max-w-[160px]">
                  A new story chronicle is complete and ready for reading.
                </p>
              </div>
              <div
                className="absolute right-0 top-0 bottom-0 w-8 flex items-center justify-center border-l border-white/5 hover:bg-white/5 transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  setComicReady(false);
                }}
              >
                <X className="w-3.5 h-3.5 text-white/20" />
              </div>
            </button>
          </div>
        )}
  
        {error && (
          <div className="fixed bottom-6 right-6 z-[100] animate-in slide-in-from-bottom-4">
            <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 flex items-center gap-3 backdrop-blur-md">
              <AlertCircle className="w-5 h-5 text-rose-400" />
              <p className="text-sm text-rose-200">{error}</p>
              <button
                onClick={() => setError(null)}
                className="p-1 hover:bg-white/5 rounded-full transition-colors"
              >
                <X className="w-4 h-4 text-rose-400/50" />
              </button>
            </div>
          </div>
        )}
  
        {selectedLocationId &&
          data?.world?.locations?.find(
            (l: any) => l.id === selectedLocationId,
          ) && (
            <LocationWindow
              location={data.world.locations.find(
                (l: any) => l.id === selectedLocationId,
              )}
              data={data}
              selectedStoryId={selectedStoryId}
              threads={threads}
              onClose={() => setSelectedLocationId(null)}
              onClearConversation={async (partnerId, locationId) => {
                if (!selectedStoryId || !locationId) return;
                if (
                  await ask(
                    "Wipe Group Conversation",
                    "Wipe all group conversation history at this location? This cannot be undone.",
                    "danger",
                  )
                ) {
                  try {
                    await fetch(
                      `${API_BASE}/simulation/world/${selectedStoryId}/clear-conversation`,
                      {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ location_id: locationId }),
                      },
                    );
                    fetchState();
                  } catch (e) {
                    console.error("Failed to clear conversation", e);
                  }
                }
              }}
              handleTalk={(img, len, inf, msg, pic) =>
                handleTalk(img, len, inf, msg, pic, selectedLocationId)
              }
              onGenerateLocationImage={async (locId) => {
                setIsGeneratingLocationImage(locId);
                try {
                  const res = await fetch(
                    `${API_BASE}/simulation/location/${selectedStoryId}/${locId}/generate-image`,
                    { method: "POST" },
                  );
                  if (res.ok) {
                    const d = await res.json();
                    handleUpdateLocation(locId, { image_url: d.image_url });
                  }
                } catch (e) {
                  console.error(e);
                } finally {
                  setIsGeneratingLocationImage(null);
                }
              }}
              isGeneratingImage={isGeneratingLocationImage === selectedLocationId}
              impersonationId={impersonationId}
              setImpersonationId={setImpersonationId}
              chatMessage={chatMessage}
              setChatMessage={setChatMessage}
              isWaitingForReply={isWaitingForReply}
              messagesRef={messagesRef}
            />
          )}
  
        {confirmModal.isOpen && (
          <ConfirmationModal
            isOpen={confirmModal.isOpen}
            title={confirmModal.title}
            message={confirmModal.message}
            confirmText={confirmModal.confirmText}
            variant={confirmModal.variant}
            onConfirm={confirmModal.onConfirm}
            onClose={confirmModal.onClose}
          />
        )}
      </div>
    );
  }
