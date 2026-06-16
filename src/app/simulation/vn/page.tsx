"use client";

import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  MapPin,
  Package,
  Users,
  BookOpen,
  ChevronRight,
  ArrowLeft,
  Send,
  Scroll,
  Heart,
  Sun,
  Cloud,
  CloudRain,
  Snowflake,
  Wind,
  Star,
  AlertTriangle,
  Info,
  X,
  Menu,
  Brain,
  User,
} from "lucide-react";

import { API_BASE, getImageUrl, sameId } from "../constants";

// ─── Types ────────────────────────────────────────────────────

interface RPGCharacter {
  id: string | number;
  name: string;
  image?: string;
  current_state?: {
    location_id?: string | number;
    mood?: string;
    energy?: number;
    health?: number;
    activity?: string;
  };
  personality?: string;
  backstory?: string;
  relationships?: Record<string, any>;
  memories?: any[];
  inventory?: string[];
  knowledge?: string[];
  objectives?: Objective[];
}

interface NPCPresent {
  id: string | number;
  name: string;
  image?: string;
  mood?: string;
  disposition?: string;
  activity?: string;
  known: boolean;
}

interface Location {
  id: string | number;
  name: string;
  description?: string;
  image_url?: string;
  type?: string;
  connected_locations?: Array<{ id: string | number; name: string }>;
}

interface Objective {
  id: string;
  title: string;
  description: string;
  status: "active" | "completed" | "failed" | "updated";
  source?: string;
  clues?: string[];
  updated_at?: string;
}

interface SceneBeat {
  type: "narration" | "dialogue" | "action_result" | "notification" | "thought";
  speaker?: string;
  speaker_image?: string;
  text: string;
  mood?: string;
  choices?: ActionChoice[];
}

interface ActionChoice {
  id: string;
  label: string;
  type:
    | "talk"
    | "investigate"
    | "travel"
    | "wait"
    | "use"
    | "custom"
    | "combat"
    | "sneak"
    | "persuade";
  target?: string | number;
  icon?: string;
  disabled?: boolean;
  hint?: string;
}

interface GameState {
  player: RPGCharacter;
  location: Location;
  npcs_present: NPCPresent[];
  scene_beats: SceneBeat[];
  available_actions: ActionChoice[];
  time: {
    day: number;
    time_of_day: string;
    day_of_week: string;
    weather: string;
  };
  notifications?: string[];
}

// ─── Helpers ──────────────────────────────────────────────────

const cn = (...classes: Array<string | false | undefined>) =>
  classes.filter(Boolean).join(" ");

const normalizeIdentity = (value: any) =>
  String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const looksUnknownName = (name: string | undefined) =>
  !name || /^(unknown|unknown figure|someone|\?\?\?)$/i.test(name.trim());

const getRelationshipDisplayName = (
  player: RPGCharacter | null | undefined,
  npc: NPCPresent | null | undefined,
) => {
  if (!player || !npc) return null;

  const relationships = player.relationships || {};
  const npcName = normalizeIdentity(npc.name);
  const npcId = normalizeIdentity(npc.id);

  for (const [key, rel] of Object.entries(relationships) as Array<
    [string, any]
  >) {
    const keyId = normalizeIdentity(key);
    const relName =
      rel && typeof rel === "object"
        ? rel.name || rel.character_name || rel.npc_name || rel.display_name
        : null;
    const relIds =
      rel && typeof rel === "object"
        ? [rel.id, rel.character_id, rel.npc_id, rel.target_id].map(
            normalizeIdentity,
          )
        : [];

    const matchesByName =
      npcName.length > 1 &&
      keyId.length > 1 &&
      (keyId === npcName || keyId.includes(npcName) || npcName.includes(keyId));
    const matchesById = !!npcId && (keyId === npcId || relIds.includes(npcId));

    if (matchesByName || matchesById) {
      if (relName && !looksUnknownName(String(relName))) return String(relName);
      if (key && !looksUnknownName(key) && keyId !== npcId) return key;
      if (!looksUnknownName(npc.name)) return npc.name;
    }
  }

  return null;
};

const playerHasRelationshipWithNpc = (
  player: RPGCharacter | null | undefined,
  npc: NPCPresent | null | undefined,
) => {
  if (!player || !npc) return false;
  if (npc.known) return true;
  return !!getRelationshipDisplayName(player, npc);
};

const getNpcDisplayName = (
  npc: NPCPresent,
  player?: RPGCharacter | null,
  fallback: string = "Unknown Figure",
) => {
  if (npc.known && !looksUnknownName(npc.name)) return npc.name;
  const relationshipName = getRelationshipDisplayName(player, npc);
  if (relationshipName) return relationshipName;
  return !looksUnknownName(npc.name) &&
    playerHasRelationshipWithNpc(player, npc)
    ? npc.name
    : fallback;
};

const weatherIcons: Record<string, any> = {
  sunny: Sun,
  clear: Sun,
  cloudy: Cloud,
  rain: CloudRain,
  rainy: CloudRain,
  storm: CloudRain,
  snow: Snowflake,
  snowy: Snowflake,
  windy: Wind,
  foggy: Cloud,
};

const timeGradients: Record<string, string> = {
  dawn: "from-amber-900/30 via-rose-900/20 to-indigo-950/40",
  morning: "from-sky-800/20 via-blue-900/10 to-transparent",
  afternoon: "from-amber-800/15 via-orange-900/10 to-transparent",
  evening: "from-orange-900/30 via-rose-950/20 to-indigo-950/30",
  night: "from-indigo-950/50 via-slate-950/40 to-black/60",
  midnight: "from-black/60 via-indigo-950/50 to-slate-950/40",
};

// ─── Typewriter Hook ──────────────────────────────────────────

function useTypewriter(
  text: string,
  speed: number = 22,
  enabled: boolean = true,
) {
  const [displayed, setDisplayed] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!enabled) {
      setDisplayed(text);
      setIsComplete(true);
      return;
    }
    setDisplayed("");
    setIsComplete(false);
    let i = 0;
    intervalRef.current = setInterval(() => {
      i++;
      if (i >= text.length) {
        setDisplayed(text);
        setIsComplete(true);
        clearInterval(intervalRef.current!);
      } else setDisplayed(text.slice(0, i));
    }, speed);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [text, speed, enabled]);

  const skip = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setDisplayed(text);
    setIsComplete(true);
  }, [text]);

  return { displayed, isComplete, skip };
}

// ─── Dialogue Box ─────────────────────────────────────────────

function DialogueBox({
  beat,
  characterImage,
  characterName,
}: {
  beat: SceneBeat;
  characterImage?: string;
  characterName?: string;
}) {
  const { displayed, isComplete, skip } = useTypewriter(beat.text, 20, true);
  const name =
    characterName ||
    beat.speaker ||
    (beat.type === "narration" ? "Narrator" : "");
  const image = characterImage || beat.speaker_image;

  return (
    <div
      onClick={() => {
        if (!isComplete) skip();
      }}
      className="bg-zinc-900/75 backdrop-blur-md rounded-2xl overflow-hidden border border-zinc-800/50 shadow-2xl cursor-pointer"
    >
      <div className="p-7">
        <div className="flex items-start gap-5">
          {name && (
            <div className="shrink-0">
              {image ? (
                <img
                  src={getImageUrl(image) || ""}
                  alt={name}
                  className="w-[5.7rem] h-[5.7rem] rounded-full object-cover border-[3px] border-zinc-800 ring-2 ring-zinc-700"
                  draggable={false}
                />
              ) : (
                <div className="w-[5.7rem] h-[5.7rem] rounded-full bg-zinc-800 flex items-center justify-center border-[3px] border-zinc-800 ring-2 ring-zinc-700">
                  <User className="w-9 h-9 text-zinc-500" />
                </div>
              )}
            </div>
          )}

          <div className="flex-1 min-w-0">
            {name && (
              <h3 className="text-[23px] font-bold text-white mb-3.5 capitalize tracking-wide">
                {name}
              </h3>
            )}
            <p className="text-zinc-100 text-[17px] leading-relaxed">
              {beat.type === "dialogue" && (
                <span className="text-zinc-400">“</span>
              )}
              {displayed}
              {beat.type === "dialogue" && isComplete && (
                <span className="text-zinc-400">”</span>
              )}
              {!isComplete && (
                <span className="inline-block w-[2px] h-[19px] bg-zinc-200 ml-1 rounded-full align-middle animate-pulse" />
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Scene View ───────────────────────────────────────────────

function SceneView({
  gameState,
  displayedBeats,
  currentBeatIndex,
  beatQueue,
  advanceBeat,
  performAction,
  performCustomAction,
  isActing,
  onEnterDialogue,
  onOpenMenu,
}: {
  gameState: GameState;
  displayedBeats: SceneBeat[];
  currentBeatIndex: number;
  beatQueue: SceneBeat[];
  advanceBeat: () => void;
  performAction: (action: ActionChoice) => void;
  performCustomAction: (text: string, target?: string | number) => void;
  isActing: boolean;
  onEnterDialogue: (npc: NPCPresent) => void;
  onOpenMenu: () => void;
}) {
  const {
    player,
    location,
    npcs_present = [],
    time,
    available_actions = [],
  } = gameState;
  const currentBeat = displayedBeats[displayedBeats.length - 1];
  const isLastBeat =
    beatQueue.length === 0 || currentBeatIndex === beatQueue.length - 1;
  const hasCurrentChoices = !!currentBeat?.choices?.length;
  const WeatherIcon = weatherIcons[time.weather?.toLowerCase()] || Sun;

  const [commandText, setCommandText] = useState("");
  const [isTalkPickerOpen, setIsTalkPickerOpen] = useState(false);
  const [isLocationPickerOpen, setIsLocationPickerOpen] = useState(false);
  const [dialogueEnded, setDialogueEnded] = useState(false);

  useEffect(() => {
    setDialogueEnded(false);
  }, [currentBeatIndex, currentBeat?.text]);

  const speakerName = currentBeat?.speaker?.toLowerCase();
  const cleanSpeakerName = speakerName?.replace(/[^a-z0-9]/g, "") || "";
  const matchedNpc = npcs_present.find((npc) => {
    const cleanNpcName = npc.name.toLowerCase().replace(/[^a-z0-9]/g, "");
    return (
      playerHasRelationshipWithNpc(player, npc) &&
      cleanSpeakerName &&
      (cleanNpcName === cleanSpeakerName ||
        cleanNpcName.includes(cleanSpeakerName) ||
        cleanSpeakerName.includes(cleanNpcName))
    );
  });
  const featuredNpc =
    matchedNpc ||
    (currentBeat?.type === "dialogue" && npcs_present.length === 1
      ? npcs_present[0]
      : null);
  const fallbackNpcWithImage =
    currentBeat?.type === "dialogue"
      ? npcs_present.find((npc) => !!npc.image)
      : null;
  const characterImage =
    currentBeat?.speaker_image ||
    featuredNpc?.image ||
    fallbackNpcWithImage?.image;
  const characterName =
    currentBeat?.speaker || featuredNpc?.name || fallbackNpcWithImage?.name;

  const sceneSummary = [
    location.description || `You are at ${location.name}.`,
    npcs_present.length > 0
      ? `${npcs_present
          .slice(0, 3)
          .map((npc) => getNpcDisplayName(npc, player, "someone"))
          .join(", ")} ${npcs_present.length === 1 ? "is" : "are"} nearby.`
      : "No one else is nearby.",
  ].join(" ");

  const contextActions: ActionChoice[] = [];
  const travelActions: ActionChoice[] = [];
  const seenActions = new Set<string>();
  const seenTravelActions = new Set<string>();

  const pushAction = (action: ActionChoice) => {
    if (["talk", "travel"].includes(action.type)) return;
    const key = `${action.type}:${action.target ?? action.id}`;
    if (seenActions.has(key)) return;
    seenActions.add(key);
    contextActions.push(action);
  };

  const pushTravelAction = (action: ActionChoice) => {
    const key = `${action.target ?? action.id}`;
    if (seenTravelActions.has(key)) return;
    seenTravelActions.add(key);
    travelActions.push(action);
  };

  available_actions.forEach((action) => {
    if (action.type === "travel") pushTravelAction(action);
    else pushAction(action);
  });

  if (!available_actions.some((action) => action.type === "investigate")) {
    pushAction({
      id: "investigate-area",
      label: "Examine the area",
      type: "investigate",
    });
  }

  location.connected_locations?.forEach((loc) =>
    pushTravelAction({
      id: `travel-${loc.id}`,
      label: `Go to ${loc.name}`,
      type: "travel",
      target: loc.id,
    }),
  );

  if (!available_actions.some((action) => action.type === "wait")) {
    pushAction({
      id: "wait-short",
      label: "Wait a while",
      type: "wait",
    });
  }

  const handleTalk = () => {
    if (npcs_present.length === 1) {
      onEnterDialogue(npcs_present[0]);
      return;
    }
    setIsTalkPickerOpen(true);
  };

  const handleCommand = () => {
    if (!commandText.trim() || isActing) return;
    performCustomAction(commandText.trim());
    setCommandText("");
  };

  const handleNext = () => {
    if (!currentBeat) return;
    if (!isLastBeat) advanceBeat();
    else setDialogueEnded(true);
  };

  const showDialogue = !!currentBeat && !dialogueEnded && !isActing;
  const showBeatOptions =
    !!currentBeat && dialogueEnded && hasCurrentChoices && !isActing;
  const showActionOptions =
    !isActing &&
    (!currentBeat || (dialogueEnded && isLastBeat && !hasCurrentChoices));
  const showFallback =
    !currentBeat &&
    !isActing &&
    contextActions.length === 0 &&
    npcs_present.length === 0;

  const actionOptions: ActionChoice[] = [
    ...(npcs_present.length > 0
      ? [
          {
            id: "talk-nearby",
            label:
              npcs_present.length === 1
                ? `Talk to ${getNpcDisplayName(npcs_present[0], player)}`
                : "Talk to someone",
            type: "talk" as const,
          },
        ]
      : []),
    ...(travelActions.length > 0
      ? [
          {
            id: "move-location",
            label: "Move to another location",
            type: "travel" as const,
          },
        ]
      : []),
    ...contextActions,
  ];

  const renderOptions = (
    options: ActionChoice[],
    onSelect: (option: ActionChoice) => void,
  ) => {
    const isSingle = options.length === 1;
    return (
      <div
        className={`flex flex-wrap justify-center gap-3 ${isSingle ? "justify-center" : ""}`}
      >
        {options.map((option, index) => (
          <button
            key={`${option.id}-${index}`}
            onClick={() => onSelect(option)}
            disabled={option.disabled}
            className={cn(
              "bg-zinc-900/95 hover:bg-zinc-800/95 backdrop-blur-md border border-zinc-800/50 hover:border-zinc-700 rounded-xl p-5 transition-all text-left group shadow-lg",
              isSingle
                ? "w-auto max-w-[950px]"
                : "flex-1 min-w-[285px] max-w-[1140px]",
              option.disabled &&
                "opacity-40 cursor-not-allowed hover:bg-zinc-900/95 hover:border-zinc-800/50",
            )}
          >
            <div className="flex items-center justify-between">
              <span className="text-zinc-100 font-medium text-[17px] pr-4">
                {option.label}
              </span>
              <ChevronRight className="w-[19px] h-[19px] text-zinc-600 group-hover:text-zinc-400 group-hover:translate-x-1 transition-all shrink-0" />
            </div>
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="relative flex-1 overflow-hidden bg-zinc-950">
      {/* Background */}
      <div className="absolute inset-0">
        {location.image_url ? (
          <img
            src={getImageUrl(location.image_url) || ""}
            alt={location.name || "Scene background"}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-zinc-950" />
        )}
      </div>

      <div className="relative z-10 min-h-full flex flex-col">
        {/* TopBar */}
        <div className="p-5">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="hidden sm:flex items-center gap-2 bg-zinc-900/90 text-zinc-300 px-3.5 py-2 rounded-lg backdrop-blur-sm border border-zinc-800 max-w-[360px]">
                <MapPin className="w-4 h-4 shrink-0" />
                <span className="text-sm font-medium truncate">
                  {location.name}
                </span>
              </div>
              <div className="hidden md:flex items-center gap-2 bg-zinc-900/90 text-zinc-400 px-3.5 py-2 rounded-lg backdrop-blur-sm border border-zinc-800">
                <span className="text-sm font-medium">Day {time.day}</span>
                <span className="text-zinc-600">•</span>
                <span className="text-sm font-medium capitalize">
                  {time.time_of_day}
                </span>
                <span className="text-zinc-600">•</span>
                <WeatherIcon className="w-4 h-4" />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsTalkPickerOpen(true)}
                className="flex items-center gap-2 bg-zinc-900/90 hover:bg-zinc-800/90 text-zinc-300 hover:text-white px-3.5 py-2 rounded-lg transition-all backdrop-blur-sm border border-zinc-800"
              >
                <User className="w-4 h-4" />
                <span className="text-sm font-medium">Characters</span>
              </button>
              <button
                onClick={onOpenMenu}
                className="bg-zinc-900/90 hover:bg-zinc-800/90 text-zinc-300 hover:text-white p-2 rounded-lg transition-all backdrop-blur-sm border border-zinc-800"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom PlayerUI */}
        <div className="flex-1 flex items-end p-5 pb-10">
          <div className="w-full max-w-5xl mx-auto space-y-5">
            <div className="bg-zinc-900/70 backdrop-blur-md rounded-xl border border-zinc-800/50 px-5 py-3 text-zinc-300 text-sm leading-relaxed shadow-lg">
              <p
                style={{
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {sceneSummary}
              </p>
            </div>

            {showDialogue && currentBeat && (
              <DialogueBox
                beat={currentBeat}
                characterImage={characterImage}
                characterName={characterName}
              />
            )}

            {showFallback && (
              <div className="bg-zinc-900/75 backdrop-blur-md rounded-2xl overflow-hidden border border-zinc-800/50 shadow-2xl p-7">
                <h3 className="text-[23px] font-bold text-white mb-3.5 capitalize tracking-wide">
                  {location.name}
                </h3>
                <p className="text-zinc-100 text-[17px] leading-relaxed">
                  {location.description ||
                    "The scene waits for your next move."}
                </p>
              </div>
            )}

            {isActing && (
              <div className="bg-zinc-900/75 backdrop-blur-md rounded-2xl overflow-hidden border border-zinc-800/50 shadow-2xl p-7 flex items-center gap-3 text-zinc-200 text-[17px]">
                <div className="w-5 h-5 border-2 border-zinc-700 border-t-zinc-100 rounded-full animate-spin" />
                The world responds...
              </div>
            )}

            {showBeatOptions &&
              currentBeat?.choices &&
              renderOptions(currentBeat.choices, (choice) =>
                performAction(choice),
              )}

            {showActionOptions &&
              actionOptions.length > 0 &&
              renderOptions(actionOptions, (option) => {
                if (option.type === "talk") handleTalk();
                else if (option.type === "travel")
                  setIsLocationPickerOpen(true);
                else performAction(option);
              })}

            {showActionOptions && (
              <div className="bg-zinc-900/95 backdrop-blur-md border border-zinc-800/50 rounded-xl p-3 shadow-lg">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={commandText}
                    onChange={(e) => setCommandText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleCommand();
                      if (e.key === "Escape") setCommandText("");
                    }}
                    placeholder="What do you want to do?"
                    className="min-w-0 flex-1 bg-transparent px-4 py-2.5 text-zinc-100 placeholder:text-zinc-500 focus:outline-none text-[15px]"
                  />
                  <button
                    onClick={handleCommand}
                    disabled={!commandText.trim()}
                    className="bg-zinc-100 hover:bg-black text-zinc-900 hover:text-white px-5 py-2.5 rounded-xl font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}

            {showDialogue && (
              <div className="flex justify-end">
                <button
                  onClick={handleNext}
                  className="bg-zinc-100 hover:bg-black text-zinc-900 hover:text-white max-h-[3.8rem] px-9 py-3.5 rounded-xl font-semibold transition-all flex items-center gap-3 shadow-lg text-[17px]"
                >
                  <span>Continue</span>
                  <ChevronRight className="w-[19px] h-[19px]" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Characters modal */}
      {isTalkPickerOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setIsTalkPickerOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-950/95 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-[23px] font-bold text-white">Characters</h3>
                <p className="mt-1 text-sm text-zinc-400">
                  Select a character to start talking.
                </p>
              </div>
              <button
                onClick={() => setIsTalkPickerOpen(false)}
                className="rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white p-2 transition-all border border-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
              {npcs_present.length === 0 ? (
                <div className="col-span-full rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 text-center text-zinc-400">
                  No characters nearby.
                </div>
              ) : (
                npcs_present.map((npc) => (
                  <button
                    key={`${npc.id}`}
                    onClick={() => {
                      setIsTalkPickerOpen(false);
                      onEnterDialogue(npc);
                    }}
                    className="flex items-center gap-3.5 rounded-xl border border-zinc-800 bg-zinc-900/80 hover:bg-zinc-800/90 p-3.5 text-left transition-all"
                  >
                    {npc.image ? (
                      <img
                        src={getImageUrl(npc.image) || ""}
                        alt={getNpcDisplayName(npc, player)}
                        className={cn(
                          "h-[3.8rem] w-[3.8rem] rounded-full object-cover border-[3px] border-zinc-800 ring-2 ring-zinc-700",
                          !playerHasRelationshipWithNpc(player, npc) &&
                            "grayscale brightness-50 blur-[1px]",
                        )}
                      />
                    ) : (
                      <div className="h-[3.8rem] w-[3.8rem] rounded-full bg-zinc-800 border-[3px] border-zinc-800 ring-2 ring-zinc-700 flex items-center justify-center">
                        <User className="w-6 h-6 text-zinc-500" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold text-zinc-100 truncate">
                        {getNpcDisplayName(npc, player)}
                      </p>
                      {npc.activity && (
                        <p className="mt-1 text-sm text-zinc-400 truncate">
                          {npc.activity}
                        </p>
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Location picker modal */}
      {isLocationPickerOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setIsLocationPickerOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-950/95 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-[23px] font-bold text-white">
                  Move to location
                </h3>
                <p className="mt-1 text-sm text-zinc-400">
                  Choose where you want to go next.
                </p>
              </div>
              <button
                onClick={() => setIsLocationPickerOpen(false)}
                className="rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white p-2 transition-all border border-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
              {travelActions.length === 0 ? (
                <div className="col-span-full rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 text-center text-zinc-400">
                  No connected locations available.
                </div>
              ) : (
                travelActions.map((action) => (
                  <button
                    key={action.id}
                    onClick={() => {
                      setIsLocationPickerOpen(false);
                      performAction(action);
                    }}
                    disabled={action.disabled}
                    className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/80 hover:bg-zinc-800/90 p-4 text-left transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <span className="font-semibold text-zinc-100 truncate">
                      {action.label.replace(/^Go to\s+/i, "")}
                    </span>
                    <ChevronRight className="w-[19px] h-[19px] text-zinc-600 shrink-0" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Dialogue Mode ────────────────────────────────────────────

function DialogueMode({
  npc,
  player,
  location,
  time,
  messages,
  choices,
  onChoice,
  onFreeInput,
  onLeave,
  isWaiting,
}: {
  npc: NPCPresent;
  player: RPGCharacter;
  location: Location;
  time: GameState["time"];
  messages: Array<{ speaker: string; text: string; isPlayer: boolean }>;
  choices: string[];
  onChoice: (choice: string) => void;
  onFreeInput: (text: string) => void;
  onLeave: () => void;
  isWaiting: boolean;
}) {
  const [freeText, setFreeText] = useState("");
  const [messageEnded, setMessageEnded] = useState(false);
  const lastMessage = messages[messages.length - 1];
  const WeatherIcon = weatherIcons[time.weather?.toLowerCase()] || Sun;

  useEffect(() => {
    setMessageEnded(false);
  }, [lastMessage?.text, isWaiting]);

  const handleSend = () => {
    if (!freeText.trim() || isWaiting) return;
    onFreeInput(freeText.trim());
    setFreeText("");
  };

  const speakerName = lastMessage?.speaker || getNpcDisplayName(npc, player);
  const speakerImage = lastMessage?.isPlayer ? player.image : npc.image;
  const messageBeat: SceneBeat = {
    type: "dialogue",
    speaker: speakerName,
    speaker_image: speakerImage,
    text: lastMessage?.text || "...",
  };

  const hasMessages = messages.length > 0;
  const showDialogue = isWaiting || (hasMessages && !messageEnded);
  const showResponseOptions = !isWaiting && (!hasMessages || messageEnded);

  const renderResponseOptions = () => {
    const isSingle = choices.length === 1;
    return (
      <div
        className={`flex flex-wrap justify-center gap-3 ${isSingle ? "justify-center" : ""}`}
      >
        {choices.map((choice, index) => (
          <button
            key={index}
            onClick={() => onChoice(choice)}
            className={cn(
              "bg-zinc-900/95 hover:bg-zinc-800/95 backdrop-blur-md border border-zinc-800/50 hover:border-zinc-700 rounded-xl p-5 transition-all text-left group shadow-lg",
              isSingle
                ? "w-auto max-w-[950px]"
                : "flex-1 min-w-[285px] max-w-[1140px]",
            )}
          >
            <div className="flex items-center justify-between">
              <span className="text-zinc-100 font-medium text-[17px] pr-4">
                {choice}
              </span>
              <ChevronRight className="w-[19px] h-[19px] text-zinc-600 group-hover:text-zinc-400 group-hover:translate-x-1 transition-all shrink-0" />
            </div>
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="relative flex-1 overflow-hidden bg-zinc-950">
      {/* Same background treatment as main player */}
      <div className="absolute inset-0">
        {location.image_url ? (
          <img
            src={getImageUrl(location.image_url) || ""}
            alt={location.name || "Scene background"}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-zinc-950" />
        )}
      </div>

      <div className="relative z-10 min-h-full flex flex-col">
        {/* TopBar style */}
        <div className="p-5">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <button
              onClick={onLeave}
              className="flex items-center gap-2 bg-zinc-900/90 hover:bg-zinc-800/90 text-zinc-300 hover:text-white px-3.5 py-2 rounded-lg transition-all backdrop-blur-sm border border-zinc-800"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm font-medium">Back</span>
            </button>

            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2 bg-zinc-900/90 text-zinc-400 px-3.5 py-2 rounded-lg backdrop-blur-sm border border-zinc-800">
                <span className="text-sm font-medium">Day {time.day}</span>
                <span className="text-zinc-600">•</span>
                <span className="text-sm font-medium capitalize">
                  {time.time_of_day}
                </span>
                <span className="text-zinc-600">•</span>
                <WeatherIcon className="w-4 h-4" />
              </div>
              <div className="flex items-center gap-2 bg-zinc-900/90 text-zinc-300 px-3.5 py-2 rounded-lg backdrop-blur-sm border border-zinc-800">
                <User className="w-4 h-4" />
                <span className="text-sm font-medium truncate max-w-[180px]">
                  {getNpcDisplayName(npc, player)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Same bottom PlayerUI flow as main page */}
        <div className="flex-1 flex items-end p-5 pb-10">
          <div className="w-full max-w-5xl mx-auto space-y-5">
            <div className="bg-zinc-900/70 backdrop-blur-md rounded-xl border border-zinc-800/50 px-5 py-3 text-zinc-300 text-sm leading-relaxed shadow-lg">
              {messages.length === 0
                ? `${player.name} is with ${getNpcDisplayName(
                    npc,
                    player,
                    "an unknown figure",
                  )} at ${location.name}. Choose how the conversation begins.`
                : `${player.name} is talking with ${getNpcDisplayName(
                    npc,
                    player,
                    "an unknown figure",
                  )} at ${location.name}. ${
                    lastMessage?.speaker || "Someone"
                  } just spoke.`}
            </div>

            {showDialogue &&
              (isWaiting ? (
                <div className="bg-zinc-900/75 backdrop-blur-md rounded-2xl overflow-hidden border border-zinc-800/50 shadow-2xl p-7 flex items-center gap-5 text-zinc-200 text-[17px]">
                  {npc.image ? (
                    <img
                      src={getImageUrl(npc.image) || ""}
                      alt={getNpcDisplayName(npc, player)}
                      className="w-[5.7rem] h-[5.7rem] rounded-full object-cover border-[3px] border-zinc-800 ring-2 ring-zinc-700"
                    />
                  ) : (
                    <div className="w-[5.7rem] h-[5.7rem] rounded-full bg-zinc-800 flex items-center justify-center border-[3px] border-zinc-800 ring-2 ring-zinc-700">
                      <User className="w-9 h-9 text-zinc-500" />
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-zinc-700 border-t-zinc-100 rounded-full animate-spin" />
                    Waiting for reply...
                  </div>
                </div>
              ) : (
                <DialogueBox
                  beat={messageBeat}
                  characterImage={speakerImage}
                  characterName={speakerName}
                />
              ))}

            {showResponseOptions &&
              choices.length > 0 &&
              renderResponseOptions()}

            {showResponseOptions && (
              <div className="bg-zinc-900/95 backdrop-blur-md border border-zinc-800/50 rounded-xl p-3 shadow-lg">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={freeText}
                    onChange={(e) => setFreeText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSend();
                      if (e.key === "Escape") setFreeText("");
                    }}
                    placeholder="Say something..."
                    className="min-w-0 flex-1 bg-transparent px-4 py-2.5 text-zinc-100 placeholder:text-zinc-500 focus:outline-none text-[15px]"
                  />
                  <button
                    onClick={handleSend}
                    disabled={!freeText.trim()}
                    className="bg-zinc-100 hover:bg-black text-zinc-900 hover:text-white px-5 py-2.5 rounded-xl font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}

            {showDialogue && !isWaiting && (
              <div className="flex justify-end">
                <button
                  onClick={() => setMessageEnded(true)}
                  className="bg-zinc-100 hover:bg-black text-zinc-900 hover:text-white max-h-[3.8rem] px-9 py-3.5 rounded-xl font-semibold transition-all flex items-center gap-3 shadow-lg text-[17px]"
                >
                  <span>Continue</span>
                  <ChevronRight className="w-[19px] h-[19px]" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Side Panel ───────────────────────────────────────────────

function SidePanel({
  player,
  isOpen,
  onClose,
  activeTab,
  onTabChange,
  isAutoPlay,
  onToggleAuto,
  onShowHistory,
  onSkipToLatest,
}: {
  player: RPGCharacter;
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  isAutoPlay: boolean;
  onToggleAuto: () => void;
  onShowHistory: () => void;
  onSkipToLatest: () => void;
}) {
  const tabs = [
    { key: "status", label: "Status", icon: Heart },
    { key: "journal", label: "Journal", icon: BookOpen },
    { key: "inventory", label: "Items", icon: Package },
    { key: "relationships", label: "People", icon: Users },
    { key: "knowledge", label: "Lore", icon: Brain },
  ];

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/80 z-40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="fixed inset-3 md:inset-8 bg-[#0a0a0f]/[0.97] backdrop-blur-2xl border border-white/[0.08] rounded-2xl z-50 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-7 py-5 border-b border-white/[0.06]">
          <div className="flex items-center gap-4">
            <div className="relative">
              {player.image ? (
                <img
                  src={getImageUrl(player.image) || ""}
                  className="w-14 h-14 rounded-xl object-cover border-2 border-white/10"
                  alt={player.name}
                />
              ) : (
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-500/25 to-purple-500/25 flex items-center justify-center border border-indigo-500/15">
                  <Star className="w-7 h-7 text-indigo-400/60" />
                </div>
              )}
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">{player.name}</h3>
              <p className="text-sm text-white/35 capitalize">
                {player.current_state?.mood || "Calm"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 rounded-xl text-white/25 hover:text-white/50 hover:bg-white/[0.06] transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Gameplay utilities */}
        <div className="flex flex-wrap items-center gap-2 px-7 py-3 border-b border-white/[0.06]">
          <button
            onClick={() => {
              onClose();
              onShowHistory();
            }}
            className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-4 py-2 text-sm font-medium text-white/55 hover:bg-white/[0.08] hover:text-white/80 transition-all"
          >
            History
          </button>
          <button
            onClick={onToggleAuto}
            className={cn(
              "rounded-lg border px-4 py-2 text-sm font-medium transition-all hover:bg-white/[0.08]",
              isAutoPlay
                ? "border-amber-400/[0.22] bg-amber-400/[0.08] text-amber-100/[0.86]"
                : "border-white/[0.08] bg-white/[0.04] text-white/55 hover:text-white/80",
            )}
          >
            {isAutoPlay ? "Auto on" : "Auto"}
          </button>
          <button
            onClick={() => {
              onSkipToLatest();
              onClose();
            }}
            className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-4 py-2 text-sm font-medium text-white/55 hover:bg-white/[0.08] hover:text-white/80 transition-all"
          >
            Skip
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/[0.06] px-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => onTabChange(tab.key)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-3.5 text-xs font-semibold transition-all relative",
                  activeTab === tab.key
                    ? "text-white/90"
                    : "text-white/25 hover:text-white/40",
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
                {activeTab === tab.key && (
                  <div className="absolute bottom-0 left-1/4 right-1/4 h-0.5 bg-amber-400/60 rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === "status" && (
            <div className="space-y-5">
              {[
                {
                  label: "Health",
                  value: player.current_state?.health ?? 100,
                  from: "from-red-500",
                  to: "to-rose-500",
                },
                {
                  label: "Energy",
                  value: player.current_state?.energy ?? 80,
                  from: "from-amber-500",
                  to: "to-yellow-500",
                },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-white/50 uppercase tracking-wider">
                      {stat.label}
                    </span>
                    <span className="text-sm font-bold text-white/80 tabular-nums">
                      {stat.value}%
                    </span>
                  </div>
                  <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-700 ease-out bg-gradient-to-r",
                        stat.from,
                        stat.to,
                      )}
                      style={{ width: `${stat.value}%` }}
                    />
                  </div>
                </div>
              ))}

              {player.current_state?.activity && (
                <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4">
                  <h4 className="text-[10px] font-bold text-white/35 uppercase tracking-widest mb-2">
                    Current Activity
                  </h4>
                  <p className="text-sm text-white/65 font-medium">
                    {player.current_state.activity}
                  </p>
                </div>
              )}
              {player.personality && (
                <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4">
                  <h4 className="text-[10px] font-bold text-white/35 uppercase tracking-widest mb-2">
                    Personality
                  </h4>
                  <p className="text-sm text-white/55 leading-relaxed">
                    {player.personality}
                  </p>
                </div>
              )}
              {player.backstory && (
                <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4">
                  <h4 className="text-[10px] font-bold text-white/35 uppercase tracking-widest mb-2">
                    Backstory
                  </h4>
                  <p className="text-sm text-white/45 leading-relaxed italic">
                    {player.backstory}
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === "journal" && (
            <div className="space-y-3">
              {(player.objectives || []).length === 0 ? (
                <div className="text-center py-20">
                  <BookOpen className="w-12 h-12 text-white/[0.07] mx-auto mb-3" />
                  <p className="text-sm text-white/25">
                    No objectives yet. Explore the world.
                  </p>
                </div>
              ) : (
                player.objectives?.map((obj) => (
                  <div
                    key={obj.id}
                    className={cn(
                      "bg-white/[0.03] border rounded-xl p-5",
                      obj.status === "active"
                        ? "border-amber-500/12"
                        : obj.status === "completed"
                          ? "border-emerald-500/12"
                          : obj.status === "failed"
                            ? "border-red-500/12"
                            : "border-white/[0.06]",
                    )}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="text-sm font-bold text-white/85">
                        {obj.title}
                      </h4>
                      <span
                        className={cn(
                          "text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full",
                          obj.status === "active"
                            ? "text-amber-300/80 bg-amber-500/10"
                            : obj.status === "completed"
                              ? "text-emerald-300/80 bg-emerald-500/10"
                              : obj.status === "failed"
                                ? "text-red-300/80 bg-red-500/10"
                                : "text-blue-300/80 bg-blue-500/10",
                        )}
                      >
                        {obj.status}
                      </span>
                    </div>
                    <p className="text-xs text-white/45 leading-relaxed mb-3">
                      {obj.description}
                    </p>
                    {obj.clues && obj.clues.length > 0 && (
                      <div className="space-y-1.5 pt-3 border-t border-white/[0.04]">
                        {obj.clues.map((clue, i) => (
                          <p
                            key={i}
                            className="text-[11px] text-indigo-300/50 flex items-start gap-2"
                          >
                            <Info className="w-3 h-3 mt-0.5 shrink-0 text-indigo-400/30" />
                            {clue}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "inventory" && (
            <div className="space-y-2">
              {(player.inventory || []).length === 0 ? (
                <div className="text-center py-20">
                  <Package className="w-12 h-12 text-white/[0.07] mx-auto mb-3" />
                  <p className="text-sm text-white/25">
                    Your pockets are empty.
                  </p>
                </div>
              ) : (
                player.inventory?.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 px-5 py-4 bg-white/[0.03] border border-white/[0.06] rounded-xl hover:bg-white/[0.05] transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-white/[0.05] flex items-center justify-center">
                      <Package className="w-5 h-5 text-white/25" />
                    </div>
                    <span className="text-sm text-white/65 font-medium">
                      {item}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "relationships" && (
            <div className="space-y-2">
              {Object.entries(player.relationships || {}).length === 0 ? (
                <div className="text-center py-20">
                  <Users className="w-12 h-12 text-white/[0.07] mx-auto mb-3" />
                  <p className="text-sm text-white/25">
                    You haven't met anyone yet.
                  </p>
                </div>
              ) : (
                Object.entries(player.relationships || {}).map(
                  ([name, rel]: [string, any]) => (
                    <div
                      key={name}
                      className="flex items-center justify-between px-5 py-4 bg-white/[0.03] border border-white/[0.06] rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/15 to-purple-500/15 flex items-center justify-center border border-indigo-500/10">
                          <User className="w-5 h-5 text-indigo-400/40" />
                        </div>
                        <span className="text-sm text-white/65 font-medium">
                          {name}
                        </span>
                      </div>
                      <span
                        className={cn(
                          "text-[11px] font-bold px-2.5 py-0.5 rounded-full",
                          typeof rel === "string"
                            ? "text-white/30 bg-white/[0.04]"
                            : rel?.disposition === "friendly"
                              ? "text-emerald-300/70 bg-emerald-500/10"
                              : rel?.disposition === "hostile"
                                ? "text-red-300/70 bg-red-500/10"
                                : "text-white/30 bg-white/[0.04]",
                        )}
                      >
                        {typeof rel === "string"
                          ? rel
                          : rel?.disposition || "neutral"}
                      </span>
                    </div>
                  ),
                )
              )}
            </div>
          )}

          {activeTab === "knowledge" && (
            <div className="space-y-2">
              {(player.knowledge || []).length === 0 ? (
                <div className="text-center py-20">
                  <Brain className="w-12 h-12 text-white/[0.07] mx-auto mb-3" />
                  <p className="text-sm text-white/25">Nothing learned yet.</p>
                </div>
              ) : (
                player.knowledge?.map((fact, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-4 px-5 py-4 bg-white/[0.03] border border-white/[0.06] rounded-xl"
                  >
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center shrink-0 border border-indigo-500/10">
                      <Brain className="w-5 h-5 text-indigo-400/35" />
                    </div>
                    <span className="text-sm text-white/55 leading-relaxed pt-1.5">
                      {fact}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// ─── Main RPG View ────────────────────────────────────────────

export function RPGView({
  storyId,
  characterId,
  onExit,
}: {
  storyId: string;
  characterId: string | number;
  onExit: () => void;
}) {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [beatQueue, setBeatQueue] = useState<SceneBeat[]>([]);
  const [currentBeatIndex, setCurrentBeatIndex] = useState(0);
  const [displayedBeats, setDisplayedBeats] = useState<SceneBeat[]>([]);

  const [talkingTo, setTalkingTo] = useState<NPCPresent | null>(null);
  const [dialogueMessages, setDialogueMessages] = useState<
    Array<{ speaker: string; text: string; isPlayer: boolean }>
  >([]);
  const [dialogueChoices, setDialogueChoices] = useState<string[]>([]);
  const [isWaitingForReply, setIsWaitingForReply] = useState(false);

  const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
  const [sidePanelTab, setSidePanelTab] = useState("status");
  const [isActing, setIsActing] = useState(false);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [pendingDisplayedBeats, setPendingDisplayedBeats] = useState<
    SceneBeat[]
  >([]);

  const sceneRef = useRef<HTMLDivElement>(null);

  const fetchGameState = useCallback(async () => {
    try {
      const res = await fetch(
        `${API_BASE}/rpg/${storyId}/state/${characterId}`,
      );
      if (!res.ok) throw new Error("Failed to fetch game state");
      const state: GameState = await res.json();
      setGameState(state);
      if (state.scene_beats?.length > 0) {
        setBeatQueue(state.scene_beats);
        setCurrentBeatIndex(0);
        setDisplayedBeats([state.scene_beats[0]]);
        setPendingDisplayedBeats([state.scene_beats[0]]);
      }
      setIsLoading(false);
    } catch (e: any) {
      setError(e.message);
      setIsLoading(false);
    }
  }, [storyId, characterId]);

  useEffect(() => {
    fetchGameState();
  }, [fetchGameState]);

  useEffect(() => {
    if (!isAutoPlay || !gameState || talkingTo) return;
    const currentBeat = displayedBeats[displayedBeats.length - 1];
    if (currentBeat?.choices && currentBeat.choices.length > 0) return;
    const timer = setTimeout(() => advanceBeat(), 3000);
    return () => clearTimeout(timer);
  }, [isAutoPlay, displayedBeats, gameState, talkingTo]);

  const advanceBeat = () => {
    if (currentBeatIndex < beatQueue.length - 1) {
      const next = currentBeatIndex + 1;
      setCurrentBeatIndex(next);
      setDisplayedBeats((prev) => [...prev, beatQueue[next]]);
      setPendingDisplayedBeats((prev) => [...prev, beatQueue[next]]);
    }
  };

  const performAction = async (action: ActionChoice) => {
    if (isActing) return;
    if (action.type === "talk" && action.target) {
      const npc = gameState?.npcs_present.find((n) =>
        sameId(n.id, action.target!),
      );
      if (npc) {
        enterDialogue(npc);
        return;
      }
    }
    setIsActing(true);
    setDisplayedBeats([]);
    try {
      const res = await fetch(`${API_BASE}/rpg/${storyId}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          character_id: characterId,
          action_type: action.type,
          action_id: action.id,
          target: action.target,
        }),
      });
      if (!res.ok) throw new Error("Action failed");
      const result = await res.json();
      setGameState(result.game_state);
      if (result.scene_beats?.length > 0) {
        setBeatQueue(result.scene_beats);
        setCurrentBeatIndex(0);
        setDisplayedBeats([result.scene_beats[0]]);
        setPendingDisplayedBeats([result.scene_beats[0]]);
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsActing(false);
    }
  };

  const performCustomAction = async (
    text: string,
    target?: string | number,
  ) => {
    setIsActing(true);
    setDisplayedBeats([]);
    try {
      const res = await fetch(`${API_BASE}/rpg/${storyId}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          character_id: characterId,
          action_type: "custom",
          custom_text: text,
          target,
        }),
      });
      if (!res.ok) throw new Error("Action failed");
      const result = await res.json();
      setGameState(result.game_state);
      if (result.scene_beats?.length > 0) {
        setBeatQueue(result.scene_beats);
        setCurrentBeatIndex(0);
        setDisplayedBeats([result.scene_beats[0]]);
        setPendingDisplayedBeats([result.scene_beats[0]]);
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsActing(false);
    }
  };

  const enterDialogue = async (npc: NPCPresent) => {
    setTalkingTo(npc);
    setDialogueMessages([]);
    setDialogueChoices([]);
    setIsWaitingForReply(true);
    try {
      const res = await fetch(`${API_BASE}/rpg/${storyId}/dialogue/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ player_id: characterId, npc_id: npc.id }),
      });
      if (!res.ok) throw new Error("Failed to start dialogue");
      await res.json();
      const npcName = getNpcDisplayName(
        npc,
        gameState?.player,
        "the unknown figure",
      );
      setDialogueMessages([]);
      setDialogueChoices([
        `Greet ${npcName}`,
        `Ask ${npcName} what they are doing`,
        `Start a conversation with ${npcName}`,
      ]);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsWaitingForReply(false);
    }
  };

  const sendDialogue = async (text: string, isChoice: boolean = false) => {
    if (!talkingTo) return;
    const playerName = gameState?.player.name || "You";
    setDialogueMessages((prev) => [
      ...prev,
      { speaker: playerName, text, isPlayer: true },
    ]);
    setDialogueChoices([]);
    setIsWaitingForReply(true);
    try {
      const res = await fetch(`${API_BASE}/rpg/${storyId}/dialogue/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          player_id: characterId,
          npc_id: talkingTo.id,
          message: text,
          is_choice: isChoice,
        }),
      });
      if (!res.ok) throw new Error("Dialogue failed");
      const result = await res.json();
      if (result.npc_reply)
        setDialogueMessages((prev) => [
          ...prev,
          { speaker: talkingTo!.name, text: result.npc_reply, isPlayer: false },
        ]);
      setDialogueChoices(result.choices || []);
      if (result.game_state_update)
        setGameState((prev) =>
          prev ? { ...prev, ...result.game_state_update } : prev,
        );
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsWaitingForReply(false);
    }
  };

  const leaveDialogue = async () => {
    if (talkingTo) {
      try {
        await fetch(`${API_BASE}/rpg/${storyId}/dialogue/end`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            player_id: characterId,
            npc_id: talkingTo.id,
          }),
        });
      } catch {}
    }
    setTalkingTo(null);
    setDialogueMessages([]);
    setDialogueChoices([]);
    fetchGameState();
  };

  const skipToLatest = () => {
    if (beatQueue.length > 0) {
      setCurrentBeatIndex(beatQueue.length - 1);
      setDisplayedBeats([...beatQueue]);
      setPendingDisplayedBeats([...beatQueue]);
    }
  };

  // Loading
  if (isLoading) {
    return (
      <div className="h-screen bg-black flex items-center justify-center">
        <div className="text-center space-y-5">
          <div className="relative">
            <div className="w-16 h-16 border-2 border-white/10 border-t-amber-400/50 rounded-full animate-spin mx-auto" />
            <div className="absolute inset-0 w-16 h-16 border-2 border-transparent border-b-indigo-400/30 rounded-full animate-spin mx-auto [animation-direction:reverse] [animation-duration:2s]" />
          </div>
          <div>
            <p className="text-lg font-light text-white/50 tracking-widest uppercase">
              Entering the world
            </p>
            <p className="text-xs text-white/20 mt-2">Loading scene...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!gameState) {
    return (
      <div className="h-screen bg-black flex items-center justify-center">
        <div className="text-center space-y-5">
          <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto border border-red-500/15">
            <AlertTriangle className="w-8 h-8 text-red-400/50" />
          </div>
          <div>
            <p className="text-lg font-light text-white/50">
              Failed to load game state
            </p>
            <p className="text-xs text-white/25 mt-1">
              {error || "Unknown error"}
            </p>
          </div>
          <button
            onClick={onExit}
            className="px-6 py-3 text-sm text-white/50 bg-white/[0.05] rounded-xl hover:bg-white/10 transition-all border border-white/[0.08]"
          >
            Return to simulation
          </button>
        </div>
      </div>
    );
  }

  const { player } = gameState;

  return (
    <div className="h-screen bg-black text-white flex flex-col overflow-hidden font-sans antialiased select-none">
      {talkingTo ? (
        <DialogueMode
          npc={talkingTo}
          player={player}
          location={gameState.location}
          time={gameState.time}
          messages={dialogueMessages}
          choices={dialogueChoices}
          onChoice={(choice) =>
            sendDialogue(choice, dialogueMessages.length > 0)
          }
          onFreeInput={(text) => sendDialogue(text, false)}
          onLeave={leaveDialogue}
          isWaiting={isWaitingForReply}
        />
      ) : (
        <SceneView
          gameState={gameState}
          displayedBeats={displayedBeats}
          currentBeatIndex={currentBeatIndex}
          beatQueue={beatQueue}
          advanceBeat={advanceBeat}
          performAction={performAction}
          performCustomAction={performCustomAction}
          isActing={isActing}
          onEnterDialogue={enterDialogue}
          onOpenMenu={() => setIsSidePanelOpen(true)}
        />
      )}

      {/* Side Panel */}
      <SidePanel
        player={player}
        isOpen={isSidePanelOpen}
        onClose={() => setIsSidePanelOpen(false)}
        activeTab={sidePanelTab}
        onTabChange={setSidePanelTab}
        isAutoPlay={isAutoPlay}
        onToggleAuto={() => setIsAutoPlay(!isAutoPlay)}
        onShowHistory={() => setShowHistory(true)}
        onSkipToLatest={skipToLatest}
      />

      {/* History Panel */}
      {showHistory && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[80vh] bg-[#0d0d12] border border-white/[0.08] rounded-2xl flex flex-col">
            <div className="flex items-center justify-between px-7 py-5 border-b border-white/[0.06]">
              <h3 className="text-sm font-bold text-white/70 uppercase tracking-widest">
                History
              </h3>
              <button
                onClick={() => setShowHistory(false)}
                className="p-2 rounded-lg text-white/25 hover:text-white/50 hover:bg-white/[0.06] transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-7 space-y-5">
              {(pendingDisplayedBeats.length > 0
                ? pendingDisplayedBeats
                : displayedBeats
              ).map((beat, i) => (
                <div key={i} className="space-y-1.5">
                  {beat.speaker && (
                    <p className="text-[10px] font-bold text-amber-400/60 uppercase tracking-widest">
                      {beat.speaker}
                    </p>
                  )}
                  <p className="text-sm text-white/55 leading-relaxed">
                    {beat.text}
                  </p>
                  {i <
                    (pendingDisplayedBeats.length > 0
                      ? pendingDisplayedBeats
                      : displayedBeats
                    ).length -
                      1 && <div className="h-px bg-white/[0.04] my-4" />}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Notifications */}
      {gameState.notifications?.map((note, i) => (
        <div
          key={i}
          className="fixed top-24 left-1/2 -translate-x-1/2 z-[100]"
          style={{ animationDelay: `${i * 200}ms` }}
        >
          <div className="bg-amber-500/10 border border-amber-500/20 backdrop-blur-xl rounded-xl px-5 py-3 flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-500">
            <Scroll className="w-4 h-4 text-amber-400/70" />
            <p className="text-sm text-amber-200/80 font-medium">{note}</p>
          </div>
        </div>
      ))}

      {/* Error Toast */}
      {error && (
        <div className="fixed bottom-8 right-6 z-[100] animate-in slide-in-from-bottom-4">
          <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 flex items-center gap-3 backdrop-blur-md">
            <AlertTriangle className="w-5 h-5 text-rose-400/70 shrink-0" />
            <p className="text-sm text-rose-200/80">{error}</p>
            <button
              onClick={() => setError(null)}
              className="p-1 hover:bg-white/5 rounded-full transition-colors shrink-0"
            >
              <X className="w-4 h-4 text-rose-400/40" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function RPGPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const storyId = searchParams.get("story_id");
  const characterId = searchParams.get("character_id");

  if (!storyId || !characterId) {
    return (
      <div className="h-screen bg-black flex items-center justify-center">
        <div className="text-center space-y-4">
          <AlertTriangle className="w-12 h-12 text-amber-400/30 mx-auto" />
          <p className="text-sm text-white/40">
            Missing story_id or character_id in URL.
          </p>
        </div>
      </div>
    );
  }

  return (
    <RPGView
      storyId={storyId}
      characterId={characterId}
      onExit={() => router.push(`/simulation?story_id=${storyId}`)}
    />
  );
}

export default function RPGPage() {
  return (
    <Suspense
      fallback={
        <div className="h-screen bg-black flex items-center justify-center">
          <div className="text-center space-y-5">
            <div className="relative">
              <div className="w-16 h-16 border-2 border-white/10 border-t-amber-400/50 rounded-full animate-spin mx-auto" />
              <div className="absolute inset-0 w-16 h-16 border-2 border-transparent border-b-indigo-400/30 rounded-full animate-spin mx-auto [animation-direction:reverse] [animation-duration:2s]" />
            </div>
            <p className="text-sm text-white/30 font-light tracking-widest uppercase">
              Loading
            </p>
          </div>
        </div>
      }
    >
      <RPGPageContent />
    </Suspense>
  );
}
