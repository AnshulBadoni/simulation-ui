import React, { useState, useCallback } from "react";
import {
    X,
    Sparkles,
    User,
    Briefcase,
    Eye,
    BookOpen,
    Brain,
    Target,
    Flag,
    DollarSign,
    Loader2,
    Wand2,
    ChevronRight,
    Check,
    AlertCircle,
    Zap,
    Package,
    Trash2,
    EyeOff,
} from "lucide-react";
import { API_BASE } from "../constants";

const cn = (...c: any[]) => c.filter(Boolean).join(" ");

/* ─── Step definitions ──────────────────────────────────────── */

type Step = "archetype" | "identity" | "personality" | "goals" | "inventory" | "behavior";

const STEPS: { key: Step; label: string; icon: React.ElementType }[] = [
    { key: "archetype", label: "Archetype", icon: Wand2 },
    { key: "identity", label: "Identity", icon: User },
    { key: "personality", label: "Character", icon: Brain },
    { key: "goals", label: "Purpose", icon: Target },
    { key: "inventory", label: "Inventory", icon: Package },
    { key: "behavior", label: "Behavior", icon: Brain },
];

/* ─── Reusable input ────────────────────────────────────────── */

const FormInput = ({
    value,
    onChange,
    placeholder,
    label,
    icon: Icon,
    type = "text",
    prefix,
    required,
    autoFocus,
}: {
    value: string | number;
    onChange: (val: string) => void;
    placeholder: string;
    label: string;
    icon?: React.ElementType;
    type?: string;
    prefix?: string;
    required?: boolean;
    autoFocus?: boolean;
}) => {
    const [focused, setFocused] = useState(false);
    const hasValue = String(value).trim().length > 0;

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    {Icon && (
                        <Icon
                            className={cn(
                                "w-3.5 h-3.5 transition-colors duration-200",
                                focused ? "text-indigo-400/70" : "text-white/15"
                            )}
                        />
                    )}
                    <label className="text-[11px] font-medium text-white/40 tracking-wide">
                        {label}
                    </label>
                </div>
                {required && !hasValue && (
                    <span className="text-[9px] font-medium text-white/15 uppercase tracking-wider">
                        Required
                    </span>
                )}
            </div>
            <div className="relative">
                {prefix && (
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[13px] text-white/20 font-medium pointer-events-none">
                        {prefix}
                    </span>
                )}
                <input
                    type={type}
                    value={value ?? ""}
                    onChange={(e) => onChange(e.target.value)}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    placeholder={placeholder}
                    autoFocus={autoFocus}
                    className={cn(
                        "w-full bg-white/[0.02] border rounded-xl py-3 text-[13px] text-white/85 placeholder-white/15",
                        "focus:outline-none transition-all duration-200",
                        focused
                            ? "border-indigo-500/25 bg-indigo-500/[0.02] ring-1 ring-indigo-500/10"
                            : "border-white/[0.06] hover:border-white/[0.1]",
                        prefix ? "pl-8 pr-4" : "px-4"
                    )}
                />
            </div>
        </div>
    );
};

/* ─── Reusable textarea ─────────────────────────────────────── */

const FormTextArea = ({
    value,
    onChange,
    placeholder,
    label,
    icon: Icon,
    rows = 3,
    hint,
}: {
    value: string;
    onChange: (val: string) => void;
    placeholder: string;
    label: string;
    icon?: React.ElementType;
    rows?: number;
    hint?: string;
}) => {
    const [focused, setFocused] = useState(false);

    return (
        <div className="space-y-2">
            <div className="flex items-center gap-2">
                {Icon && (
                    <Icon
                        className={cn(
                            "w-3.5 h-3.5 transition-colors duration-200",
                            focused ? "text-indigo-400/70" : "text-white/15"
                        )}
                    />
                )}
                <label className="text-[11px] font-medium text-white/40 tracking-wide">
                    {label}
                </label>
            </div>
            <textarea
                value={value ?? ""}
                onChange={(e) => onChange(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                placeholder={placeholder}
                rows={rows}
                className={cn(
                    "w-full bg-white/[0.02] border rounded-xl px-4 py-3 text-[13px] text-white/85 placeholder-white/15",
                    "focus:outline-none resize-none transition-all duration-200 leading-relaxed",
                    focused
                        ? "border-indigo-500/25 bg-indigo-500/[0.02] ring-1 ring-indigo-500/10"
                        : "border-white/[0.06] hover:border-white/[0.1]"
                )}
            />
            {hint && (
                <p className="text-[10px] text-white/20 px-1 leading-relaxed">
                    {hint}
                </p>
            )}
        </div>
    );
};

/* ─── Main Component ────────────────────────────────────────── */

export const CharacterCreationModal = ({
    onClose,
    onSpawn,
    templates,
    storyId,
}: {
    onClose: () => void;
    onSpawn: (npc: any) => void;
    templates: string[];
    storyId?: string;
}) => {
    const [step, setStep] = useState<Step>("archetype");
    const [name, setName] = useState("");
    const [template, setTemplate] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const [occupation, setOccupation] = useState("");
    const [description, setDescription] = useState("");
    const [appearance, setAppearance] = useState("");
    const [personality, setPersonality] = useState("");
    const [interactionStyle, setInteractionStyle] = useState("Neutral and balanced.");
    const [longTermGoal, setLongTermGoal] = useState("");
    const [shortTermGoal, setShortTermGoal] = useState("");
    const [cash, setCash] = useState(100);
    const [guidelines, setGuidelines] = useState<string[]>([]);
    const [primaryDrive, setPrimaryDrive] = useState("goal");
    const [secondaryDrive, setSecondaryDrive] = useState("needs");
    const [inventory, setInventory] = useState<Record<string, any>>({});

    const [aiPrompt, setAiPrompt] = useState("");
    const [isGeneratingAI, setIsGeneratingAI] = useState(false);
    const [relationships, setRelationships] = useState<any[]>([]);

    const handleGenerateAI = async () => {
        if (!aiPrompt.trim()) return;
        setIsGeneratingAI(true);
        try {
            const url = new URL(`${API_BASE}/characters/generate`);
            if (storyId) url.searchParams.append("story_id", storyId);
            const res = await fetch(url.toString(), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt: aiPrompt })
            });
            if (res.ok) {
                const data = await res.json();
                setName(data.name || "");
                setOccupation(data.identity?.occupation || "");
                setDescription(data.identity?.description || "");
                setAppearance(data.identity?.appearance || "");
                if (data.personality) setPersonality(data.personality);
                if (data.interaction_style) setInteractionStyle(data.interaction_style);
                if (data.goal) {
                    setLongTermGoal(data.goal.long_term || "");
                    setShortTermGoal(data.goal.short_term || "");
                }
                if (data.finance) setCash(data.finance.cash || 100);
                if (data.relationships) setRelationships(data.relationships);

                // Move to next step automatically if data is received
                if (data.name) setStep("identity");
            }
        } catch (e) {
            console.error("AI Generation failed:", e);
        } finally {
            setIsGeneratingAI(false);
        }
    };

    const handleQuickSpawn = async () => {
        if (!aiPrompt.trim()) return;
        setIsGeneratingAI(true);
        try {
            const url = new URL(`${API_BASE}/characters/generate`);
            if (storyId) url.searchParams.append("story_id", storyId);
            const res = await fetch(url.toString(), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt: aiPrompt })
            });
            if (res.ok) {
                const data = await res.json();
                onSpawn({
                    name: data.name || aiPrompt.trim().split(/[,.]/)[0] || "Unnamed Character",
                    identity: data.identity,
                    personality: data.personality,
                    interaction_style: data.interaction_style || "Neutral and balanced.",
                    goal: {
                        long_term: data.goal?.long_term || "survive",
                        short_term: data.goal?.short_term || "explore",
                        priority: 1,
                        progress: 0.0,
                        stage: "active"
                    },
                    finance: data.finance || { cash: 100 },
                    inventory: data.inventory || {},
                    current_state: { location_id: "main_hall", action: "idle" },
                    behavior_guidelines: [],
                    decision_context: {
                        primary_drive: "goal",
                        secondary_drive: "needs",
                    },
                    action_strategies: {},
                    relationship_score_rules: {
                        low: "hostile or aggressive tone",
                        medium: "neutral or situational tone",
                        high: "friendly or cooperative tone",
                    },
                    relationships: data.relationships || []
                });
                onClose();
            }
        } catch (e) {
            console.error("Quick Spawn failed:", e);
        } finally {
            setIsGeneratingAI(false);
        }
    };

    const handleCancel = () => {
        if (name.trim() && !window.confirm("You have unsaved character data. Closing will discard this character. Are you sure?")) {
            return;
        }
        onClose();
    };

    const currentStepIndex = STEPS.findIndex((s) => s.key === step);

    const handleTemplateChange = async (tName: string) => {
        if (tName === template) {
            setTemplate("");
            return;
        }
        setTemplate(tName);
        if (!tName) return;

        setIsLoading(true);
        try {
            const res = await fetch(`${API_BASE}/characters/templates/${tName}`);
            if (res.ok) {
                const data = await res.json();
                setName(data.name || "");
                setOccupation(data.identity?.occupation || "");
                setDescription(data.identity?.description || "");
                setAppearance(data.identity?.appearance || "");
                if (data.personality) setPersonality(data.personality);
                if (data.interaction_style) setInteractionStyle(data.interaction_style);
                if (data.goal) {
                    setLongTermGoal(data.goal.long_term || "");
                    setShortTermGoal(data.goal.short_term || "");
                }
                if (data.finance) setCash(data.finance.cash || 100);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = useCallback(() => {
        if (!name.trim()) return;
        onSpawn({
            name,
            identity: { occupation, description, appearance },
            personality,
            interaction_style: interactionStyle,
            goal: { long_term: longTermGoal, short_term: shortTermGoal, priority: 1, progress: 0.0, stage: "active" },
            finance: { cash },
            inventory: inventory,
            current_state: { location_id: "main_hall", action: "idle" },
            behavior_guidelines: guidelines,
            decision_context: {
                primary_drive: primaryDrive,
                secondary_drive: secondaryDrive,
            },
            action_strategies: {},
            relationship_score_rules: {
                low: "hostile or aggressive tone",
                medium: "neutral or situational tone",
                high: "friendly or cooperative tone",
            },
            relationships: relationships
        });
        onClose();
    }, [
        name,
        occupation,
        description,
        appearance,
        personality,
        longTermGoal,
        shortTermGoal,
        cash,
        onSpawn,
        onClose,
        relationships
    ]);

    const goNext = () => {
        const idx = currentStepIndex;
        if (idx < STEPS.length - 1) setStep(STEPS[idx + 1].key);
    };

    const goPrev = () => {
        const idx = currentStepIndex;
        if (idx > 0) setStep(STEPS[idx - 1].key);
    };

    const isLastStep = currentStepIndex === STEPS.length - 1;
    const isFirstStep = currentStepIndex === 0;
    const canProceed =
        step === "archetype" ? name.trim().length > 0 : true;

    /* ── Completeness indicators ────────────────────── */
    const stepComplete: Record<Step, boolean> = {
        archetype: name.trim().length > 0,
        identity: occupation.trim().length > 0,
        personality:
            description.trim().length > 0 || personality.trim().length > 0,
        goals:
            shortTermGoal.trim().length > 0 || longTermGoal.trim().length > 0,
        inventory: true,
        behavior: true,
    };

    /* ── Character preview data ─────────────────────── */
    const filledFields = [
        name,
        occupation,
        appearance,
        description,
        personality,
        shortTermGoal,
        longTermGoal,
    ].filter((f) => f.trim().length > 0).length;
    const completionPercent = Math.round((filledFields / 7) * 100);

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center md:p-6">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-md"
                onClick={handleCancel}
            />

            {/* Modal */}
            <div className="relative w-full h-full md:max-w-[960px] md:max-h-[88vh] overflow-hidden flex flex-col md:flex-row bg-[#0b0b0f] md:border border-white/[0.06] md:rounded-2xl shadow-2xl shadow-black/60 animate-scale-in">
                {/* ── Left: Step Navigation ──────────────────── */}
                <div className="w-full md:w-[220px] bg-[#08080c] border-b md:border-b-0 md:border-r border-white/[0.05] flex flex-col flex-shrink-0">
                    {/* Brand */}
                    <div className="px-5 pt-5 md:pt-6 pb-4 md:pb-5 border-b border-white/[0.04] flex items-center justify-between md:block">
                        <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                                <Wand2 className="w-4 h-4 text-indigo-400" />
                            </div>
                            <div>
                                <p className="text-[12px] md:text-[13px] font-semibold text-white/85 tracking-tight">
                                    New Character
                                </p>
                                <p className="text-[9px] md:text-[10px] text-white/25 mt-0.5">
                                    {completionPercent}% complete
                                </p>
                            </div>
                        </div>

                        {/* Progress bar */}
                        <div className="hidden md:block mt-4 h-1 bg-white/[0.04] rounded-full overflow-hidden">
                            <div
                                className="h-full bg-indigo-500/60 rounded-full transition-all duration-500 ease-out"
                                style={{ width: `${completionPercent}%` }}
                            />
                        </div>

                        <button onClick={handleCancel} className="md:hidden p-2 text-white/30 hover:text-white">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Steps */}
                    <nav className="flex md:flex-col overflow-x-auto md:overflow-y-auto no-scrollbar py-2 md:py-3 px-3 gap-1 md:space-y-1">
                        {STEPS.map((s, i) => {
                            const isActive = step === s.key;
                            const isDone = stepComplete[s.key];
                            const Icon = s.icon;

                            return (
                                <button
                                    key={s.key}
                                    onClick={() => setStep(s.key)}
                                    className={cn(
                                        "flex items-center gap-3 px-3 py-2 md:py-2.5 rounded-xl text-left transition-all duration-200 relative whitespace-nowrap shrink-0",
                                        isActive
                                            ? "bg-white/[0.06]"
                                            : "hover:bg-white/[0.03]"
                                    )}
                                >
                                    {isActive && (
                                        <div className="hidden md:block absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-indigo-400" />
                                    )}

                                    <div
                                        className={cn(
                                            "w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-200",
                                            isActive
                                                ? "bg-indigo-500/15 text-indigo-400"
                                                : isDone
                                                    ? "bg-emerald-500/10 text-emerald-400"
                                                    : "bg-white/[0.03] text-white/20"
                                        )}
                                    >
                                        {isDone && !isActive ? (
                                            <Check className="w-3.5 h-3.5" />
                                        ) : (
                                            <Icon className="w-3.5 h-3.5" />
                                        )}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <p
                                            className={cn(
                                                "text-[11px] md:text-[12px] font-medium transition-colors",
                                                isActive
                                                    ? "text-white/90"
                                                    : "text-white/35"
                                            )}
                                        >
                                            {s.label}
                                        </p>
                                    </div>
                                </button>
                            );
                        })}
                    </nav>

                    {/* Live preview */}
                    {name.trim() && (
                        <div className="px-4 py-4 border-t border-white/[0.04]">
                            <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-3.5">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/10 flex items-center justify-center flex-shrink-0">
                                        <span className="text-[14px] font-bold text-indigo-300">
                                            {name.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[12px] font-semibold text-white/75 truncate">
                                            {name}
                                        </p>
                                        {occupation && (
                                            <p className="text-[10px] text-white/30 truncate mt-0.5">
                                                {occupation}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                {(shortTermGoal || longTermGoal) && (
                                    <div className="mt-2.5 space-y-1">
                                        {shortTermGoal && (
                                            <div className="flex items-center gap-1.5">
                                                <Flag className="w-2.5 h-2.5 text-amber-500/40" />
                                                <span className="text-[9px] text-white/25 truncate">
                                                    {shortTermGoal}
                                                </span>
                                            </div>
                                        )}
                                        {longTermGoal && (
                                            <div className="flex items-center gap-1.5">
                                                <Target className="w-2.5 h-2.5 text-indigo-500/40" />
                                                <span className="text-[9px] text-white/25 truncate">
                                                    {longTermGoal}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Right: Content Area ────────────────────── */}
                <div className="flex-1 flex flex-col min-h-0">
                    {/* Step header */}
                    <div className="px-6 md:px-8 pt-6 md:pt-7 pb-0 flex-shrink-0">
                        <div className="flex items-center gap-2 text-[10px] text-white/20 font-medium uppercase tracking-[0.15em] mb-2">
                            <span>
                                Step {currentStepIndex + 1} of {STEPS.length}
                            </span>
                        </div>
                        <h2 className="text-[18px] md:text-[22px] font-semibold text-white/90 tracking-tight">
                            {step === "archetype" && "Choose a starting point"}
                            {step === "identity" && "Define their identity"}
                            {step === "personality" && "Shape their character"}
                            {step === "goals" && "Set their purpose"}
                            {step === "inventory" && "Initial Inventory"}
                            {step === "behavior" && "Advanced Logic"}
                        </h2>
                        <p className="hidden md:block text-[13px] text-white/30 mt-1.5 leading-relaxed">
                            {step === "archetype" &&
                                "Select a template to pre-fill details, or start from scratch with a name."}
                            {step === "identity" &&
                                "What do they do? How do they look? Ground them in the world."}
                            {step === "personality" &&
                                "Describe their inner life — backstory, temperament, and behavior patterns."}
                            {step === "goals" &&
                                "What drives them? Define immediate needs and long-term ambitions."}
                            {step === "inventory" &&
                                "Give them items, tools, or resources they carry in this world."}
                            {step === "behavior" &&
                                "Define specific behavioral guidelines and decision-making priorities."}
                        </p>
                    </div>

                    {/* Step content */}
                    <div className="flex-1 overflow-y-auto px-6 md:px-8 py-6 scrollbar-thin scrollbar-thumb-white/5">
                        {/* ─ Step: Archetype ────────────────────── */}
                        {step === "archetype" && (
                            <div className="space-y-6">
                                {templates.length > 0 && (
                                    <div className="space-y-3">
                                        <p className="text-[11px] font-medium text-white/30">
                                            Templates
                                        </p>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                            {templates.map((t) => (
                                                <button
                                                    key={t}
                                                    onClick={() => handleTemplateChange(t)}
                                                    disabled={isLoading}
                                                    className={cn(
                                                        "relative px-4 py-3.5 rounded-xl text-left transition-all duration-200 border group",
                                                        template === t
                                                            ? "bg-indigo-500/8 border-indigo-500/25"
                                                            : "bg-white/[0.01] border-white/[0.05] hover:bg-white/[0.03] hover:border-white/[0.08]",
                                                        isLoading &&
                                                        template !== t &&
                                                        "opacity-40 cursor-wait"
                                                    )}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <span
                                                            className={cn(
                                                                "text-[12px] font-medium",
                                                                template === t
                                                                    ? "text-indigo-300"
                                                                    : "text-white/50 group-hover:text-white/70"
                                                            )}
                                                        >
                                                            {t}
                                                        </span>
                                                        {template === t && (
                                                            <div className="w-5 h-5 rounded-full bg-indigo-500/20 flex items-center justify-center">
                                                                <Check className="w-3 h-3 text-indigo-400" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    {isLoading && template === t && (
                                                        <div className="absolute inset-0 flex items-center justify-center bg-[#0b0b0f]/60 rounded-xl">
                                                            <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
                                                        </div>
                                                    )}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {templates.length > 0 && (
                                    <div className="flex items-center gap-4">
                                        <div className="flex-1 h-px bg-white/[0.04]" />
                                        <span className="text-[10px] text-white/15 font-medium uppercase tracking-wider">
                                            or
                                        </span>
                                        <div className="flex-1 h-px bg-white/[0.04]" />
                                    </div>
                                )}

                                <div className="space-y-4">
                                    <div className="flex items-center gap-2 mb-1">
                                        <div className="w-5 h-5 rounded-md bg-indigo-500/10 flex items-center justify-center">
                                            <Sparkles className="w-3 h-3 text-indigo-400" />
                                        </div>
                                        <p className="text-[11px] font-medium text-white/40 uppercase tracking-wider">
                                            AI Generation
                                        </p>
                                    </div>
                                    <div className="flex flex-col sm:flex-row gap-2">
                                        <input
                                            value={aiPrompt}
                                            onChange={(e) => setAiPrompt(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleGenerateAI()}
                                            placeholder="e.g. A grumpy old wizard who hates children..."
                                            className="flex-1 bg-white/[0.02] border border-white/[0.06] rounded-xl px-4 py-3 text-[13px] text-white focus:outline-none focus:border-indigo-500/30 transition-colors"
                                        />
                                        <button
                                            onClick={handleGenerateAI}
                                            disabled={!aiPrompt.trim() || isGeneratingAI}
                                            className={cn(
                                                "px-6 py-3 rounded-xl flex items-center gap-2 transition-all duration-200",
                                                aiPrompt.trim() && !isGeneratingAI
                                                    ? "bg-white/[0.06] hover:bg-white/[0.1] text-white/80"
                                                    : "bg-white/[0.04] text-white/20 cursor-not-allowed"
                                            )}
                                        >
                                            {isGeneratingAI ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : (
                                                <>
                                                    <Wand2 className="w-4 h-4" />
                                                    <span className="text-[12px] font-semibold">Generate & Review</span>
                                                </>
                                            )}
                                        </button>
                                        <button
                                            onClick={handleQuickSpawn}
                                            disabled={!aiPrompt.trim() || isGeneratingAI}
                                            className={cn(
                                                "px-6 py-3 rounded-xl flex items-center gap-2 transition-all duration-200",
                                                aiPrompt.trim() && !isGeneratingAI
                                                    ? "bg-indigo-500 hover:bg-indigo-400 text-white shadow-lg shadow-indigo-500/10"
                                                    : "bg-white/[0.04] text-white/20 cursor-not-allowed"
                                            )}
                                        >
                                            {isGeneratingAI ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : (
                                                <>
                                                    <Zap className="w-4 h-4" />
                                                    <span className="text-[12px] font-semibold">Quick Spawn</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                    <p className="text-[10px] text-white/20 px-1 italic">
                                        Describe any character concept. <b>Generate & Review</b> lets you tweak details, while <b>Quick Spawn</b> creates them immediately.
                                    </p>
                                </div>

                                <div className="flex items-center gap-4">
                                    <div className="flex-1 h-px bg-white/[0.04]" />
                                    <span className="text-[10px] text-white/15 font-medium uppercase tracking-wider">
                                        or start fresh
                                    </span>
                                    <div className="flex-1 h-px bg-white/[0.04]" />
                                </div>

                                <FormInput
                                    value={name}
                                    onChange={setName}
                                    placeholder="Enter character name…"
                                    label="Character Name"
                                    icon={User}
                                    required
                                    autoFocus
                                />

                                {!name.trim() && (
                                    <div className="flex items-start gap-2.5 px-1 py-2">
                                        <AlertCircle className="w-3.5 h-3.5 text-amber-500/40 flex-shrink-0 mt-0.5" />
                                        <p className="text-[11px] text-white/25 leading-relaxed">
                                            A name is required to proceed. Choose a template or
                                            type a name to continue.
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ─ Step: Identity ─────────────────────── */}
                        {step === "identity" && (
                            <div className="space-y-5">
                                <FormInput
                                    value={occupation}
                                    onChange={setOccupation}
                                    placeholder="e.g. Blacksmith, Scholar, Merchant…"
                                    label="Occupation"
                                    icon={Briefcase}
                                    autoFocus
                                />

                                <FormTextArea
                                    value={appearance}
                                    onChange={setAppearance}
                                    placeholder="Tall, weathered face, calloused hands from years of work…"
                                    label="Physical Appearance"
                                    icon={Eye}
                                    rows={3}
                                    hint="How would someone describe them at first glance?"
                                />

                                <div className="pt-1">
                                    <FormInput
                                        value={cash}
                                        onChange={(v) => setCash(parseInt(v) || 0)}
                                        placeholder="100"
                                        label="Starting Funds"
                                        icon={DollarSign}
                                        type="number"
                                        prefix="$"
                                    />
                                </div>
                            </div>
                        )}

                        {/* ─ Step: Personality ──────────────────── */}
                        {step === "personality" && (
                            <div className="space-y-5">
                                <FormTextArea
                                    value={description}
                                    onChange={setDescription}
                                    placeholder="Born in a small village, they learned their trade from…"
                                    label="Background & Story"
                                    icon={BookOpen}
                                    rows={5}
                                    hint="Their history, origin, and the events that shaped them."
                                />

                                <FormTextArea
                                    value={personality}
                                    onChange={setPersonality}
                                    placeholder="Reserved but observant. Speaks carefully. Has a dry sense of humor…"
                                    label="Personality & Behavior"
                                    icon={Brain}
                                    rows={5}
                                    hint="How they act, react, speak, and relate to others."
                                />

                                <FormTextArea
                                    value={interactionStyle}
                                    onChange={setInteractionStyle}
                                    placeholder="Polite, formal, and slightly distant. Uses 'sir' and 'madam' frequently..."
                                    label="Interaction Style"
                                    icon={Sparkles}
                                    rows={3}
                                    hint="The 'skin' of their communication. This overrides personality in conversations."
                                />
                            </div>
                        )}

                        {/* ─ Step: Goals ────────────────────────── */}
                        {step === "goals" && (
                            <div className="space-y-5">
                                <FormInput
                                    value={shortTermGoal}
                                    onChange={setShortTermGoal}
                                    placeholder="Find a place to stay for the night…"
                                    label="Immediate Goal"
                                    icon={Flag}
                                    autoFocus
                                />

                                <FormInput
                                    value={longTermGoal}
                                    onChange={setLongTermGoal}
                                    placeholder="Open their own workshop and train apprentices…"
                                    label="Long-term Ambition"
                                    icon={Target}
                                />

                                {/* Final summary */}
                                {name.trim() && (
                                    <div className="mt-4 bg-white/[0.02] border border-white/[0.05] rounded-2xl p-5 space-y-4">
                                        <div className="flex items-center gap-2">
                                            <Sparkles className="w-3.5 h-3.5 text-indigo-400/60" />
                                            <span className="text-[11px] font-semibold text-white/40">
                                                Character Summary
                                            </span>
                                        </div>

                                        <div className="flex items-start gap-4">
                                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500/15 to-purple-500/10 flex items-center justify-center flex-shrink-0">
                                                <span className="text-[18px] font-bold text-indigo-300">
                                                    {name.charAt(0).toUpperCase()}
                                                </span>
                                            </div>
                                            <div className="flex-1 min-w-0 space-y-2">
                                                <div>
                                                    <p className="text-[15px] font-semibold text-white/85">
                                                        {name}
                                                    </p>
                                                    {occupation && (
                                                        <p className="text-[12px] text-white/35 mt-0.5">
                                                            {occupation}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="grid grid-cols-2 gap-3 pt-1">
                                                    {[
                                                        {
                                                            label: "Background",
                                                            value: description,
                                                            icon: BookOpen,
                                                        },
                                                        {
                                                            label: "Personality",
                                                            value: personality,
                                                            icon: Brain,
                                                        },
                                                        {
                                                            label: "Near goal",
                                                            value: shortTermGoal,
                                                            icon: Flag,
                                                        },
                                                        {
                                                            label: "Far goal",
                                                            value: longTermGoal,
                                                            icon: Target,
                                                        },
                                                    ].map(
                                                        (item) =>
                                                            item.value && (
                                                                <div
                                                                    key={item.label}
                                                                    className="bg-white/[0.02] rounded-lg px-3 py-2"
                                                                >
                                                                    <div className="flex items-center gap-1.5 mb-1">
                                                                        <item.icon className="w-2.5 h-2.5 text-white/15" />
                                                                        <span className="text-[9px] font-medium text-white/25 uppercase tracking-wider">
                                                                            {item.label}
                                                                        </span>
                                                                    </div>
                                                                    <p className="text-[11px] text-white/50 leading-relaxed line-clamp-2">
                                                                        {item.value}
                                                                    </p>
                                                                </div>
                                                            )
                                                    )}
                                                </div>
                                            </div>

                                            <div className="text-right flex-shrink-0">
                                                <span className="text-[11px] text-emerald-400/50 font-medium tabular-nums">
                                                    ${cash}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {step === "inventory" && (
                            <div className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <p className="text-[11px] font-medium text-white/30 uppercase tracking-wider">Starting Items</p>
                                    <button
                                        onClick={() => {
                                            const newInv = { ...inventory };
                                            const name = `Item_${Object.keys(newInv).length + 1}`;
                                            newInv[name] = { quantity: 1, effects: {} };
                                            setInventory(newInv);
                                        }}
                                        className="px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 rounded-lg text-[10px] font-bold transition-all uppercase tracking-wider"
                                    >
                                        + Add Item
                                    </button>
                                </div>

                                <div className="space-y-3">
                                    {Object.entries(inventory).map(([name, item]: [string, any], idx) => (
                                        <div key={idx} className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-4 space-y-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex-1">
                                                    <input
                                                        className="bg-transparent border-none text-[13px] text-white font-semibold focus:ring-0 w-full p-0"
                                                        value={name}
                                                        onChange={(e) => {
                                                            const newInv = { ...inventory };
                                                            const old = newInv[name];
                                                            delete newInv[name];
                                                            newInv[e.target.value] = old;
                                                            setInventory(newInv);
                                                        }}
                                                        placeholder="Item name..."
                                                    />
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] text-white/20 uppercase font-bold">Qty</span>
                                                    <input
                                                        type="number"
                                                        className="bg-black/20 border-none text-[11px] text-indigo-400 font-bold focus:ring-0 w-10 p-0"
                                                        value={item.quantity}
                                                        onChange={(e) => {
                                                            const newInv = { ...inventory };
                                                            newInv[name] = { ...item, quantity: parseInt(e.target.value) || 0 };
                                                            setInventory(newInv);
                                                        }}
                                                    />
                                                    <button
                                                        onClick={() => {
                                                            const newInv = { ...inventory };
                                                            newInv[name] = { ...item, is_hidden: !item.is_hidden };
                                                            setInventory(newInv);
                                                        }}
                                                        className={cn(
                                                            "flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase transition-all",
                                                            item.is_hidden ? "bg-amber-500/10 text-amber-500" : "bg-white/10 text-white/40"
                                                        )}
                                                        title={item.is_hidden ? "Hidden from others" : "Visible to others"}
                                                    >
                                                        {item.is_hidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                                                        {item.is_hidden ? "Hidden" : "Public"}
                                                    </button>
                                                </div>
                                                <button onClick={() => {
                                                    const newInv = { ...inventory };
                                                    delete newInv[name];
                                                    setInventory(newInv);
                                                }} className="text-white/10 hover:text-rose-400 transition-colors">
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>

                                            <div className="pt-3 border-t border-white/[0.03]">
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="text-[9px] text-white/20 uppercase font-bold tracking-widest">Stat Effects</span>
                                                    <button
                                                        onClick={() => {
                                                            const newInv = { ...inventory };
                                                            const effects = { ...(item.effects || {}) };
                                                            effects["health"] = 10;
                                                            newInv[name] = { ...item, effects };
                                                            setInventory(newInv);
                                                        }}
                                                        className="text-[9px] text-indigo-400/60 hover:text-indigo-400 font-bold"
                                                    >
                                                        + Effect
                                                    </button>
                                                </div>
                                                <div className="flex flex-wrap gap-2">
                                                    {Object.entries(item.effects || {}).map(([stat, val]: [string, any], eIdx) => (
                                                        <div key={eIdx} className="bg-black/40 rounded-lg px-2 py-1 flex items-center gap-2 border border-white/[0.03]">
                                                            <select
                                                                className="bg-transparent border-none text-[10px] text-white/40 focus:ring-0 p-0"
                                                                value={stat}
                                                                onChange={(e) => {
                                                                    const newInv = { ...inventory };
                                                                    const effects = { ...(item.effects || {}) };
                                                                    const oldVal = effects[stat];
                                                                    delete effects[stat];
                                                                    effects[e.target.value] = oldVal;
                                                                    newInv[name] = { ...item, effects };
                                                                    setInventory(newInv);
                                                                }}
                                                            >
                                                                <option value="health">Health</option>
                                                                <option value="hunger">Hunger</option>
                                                                <option value="energy">Energy</option>
                                                                <option value="stress">Stress</option>
                                                                <option value="cash">Cash</option>
                                                            </select>
                                                            <input
                                                                type="number"
                                                                className="bg-transparent border-none text-[10px] text-white font-bold focus:ring-0 w-8 p-0 text-right"
                                                                value={val}
                                                                onChange={(e) => {
                                                                    const newInv = { ...inventory };
                                                                    const effects = { ...(item.effects || {}) };
                                                                    effects[stat] = parseInt(e.target.value) || 0;
                                                                    newInv[name] = { ...item, effects };
                                                                    setInventory(newInv);
                                                                }}
                                                            />
                                                            <button
                                                                onClick={() => {
                                                                    const newInv = { ...inventory };
                                                                    const effects = { ...(item.effects || {}) };
                                                                    delete effects[stat];
                                                                    newInv[name] = { ...item, effects };
                                                                    setInventory(newInv);
                                                                }}
                                                                className="text-white/10 hover:text-rose-400"
                                                            >
                                                                <X className="w-2.5 h-2.5" />
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    {Object.keys(inventory).length === 0 && (
                                        <div className="py-10 text-center border border-dashed border-white/[0.05] rounded-2xl">
                                            <Package className="w-8 h-8 text-white/5 mx-auto mb-2" />
                                            <p className="text-[11px] text-white/15">Start with an empty inventory or add items manually.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {step === "behavior" && (
                            <div className="space-y-6">
                                <div className="space-y-4">
                                    <label className="text-[11px] font-medium text-white/40 tracking-wide block">Behavioral Guidelines</label>
                                    <div className="space-y-2">
                                        {guidelines.map((g, idx) => (
                                            <div key={idx} className="flex gap-2">
                                                <input
                                                    value={g ?? ""}
                                                    onChange={(e) => {
                                                        const next = [...guidelines];
                                                        next[idx] = e.target.value;
                                                        setGuidelines(next);
                                                    }}
                                                    className="flex-1 bg-white/[0.02] border border-white/[0.06] rounded-xl px-4 py-2 text-[13px] text-white focus:outline-none"
                                                />
                                                <button onClick={() => setGuidelines(guidelines.filter((_, i) => i !== idx))} className="text-white/20 hover:text-rose-400">
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                        <button
                                            onClick={() => setGuidelines([...guidelines, ""])}
                                            className="w-full py-2.5 border border-dashed border-white/[0.06] rounded-xl text-[11px] text-white/30 hover:text-white/50 transition-colors"
                                        >
                                            + Add Guideline
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[11px] font-medium text-white/40 tracking-wide block">Primary Drive</label>
                                        <select
                                            value={primaryDrive ?? ""}
                                            onChange={(e) => setPrimaryDrive(e.target.value)}
                                            className="w-full bg-white/[0.02] border border-white/[0.06] rounded-xl px-4 py-2.5 text-[13px] text-white outline-none"
                                        >
                                            <option value="goal">Goal-Oriented</option>
                                            <option value="needs">Need-Oriented</option>
                                            <option value="social">Social-Oriented</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[11px] font-medium text-white/40 tracking-wide block">Secondary Drive</label>
                                        <select
                                            value={secondaryDrive ?? ""}
                                            onChange={(e) => setSecondaryDrive(e.target.value)}
                                            className="w-full bg-white/[0.02] border border-white/[0.06] rounded-xl px-4 py-2.5 text-[13px] text-white outline-none"
                                        >
                                            <option value="goal">Goal-Oriented</option>
                                            <option value="needs">Need-Oriented</option>
                                            <option value="social">Social-Oriented</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ── Footer / Navigation ──────────────────── */}
                    <footer className="px-8 py-5 border-t border-white/[0.05] flex items-center justify-between flex-shrink-0 bg-[#09090d]">
                        <div>
                            {!isFirstStep && (
                                <button
                                    onClick={goPrev}
                                    className="text-[12px] font-medium text-white/35 hover:text-white/60 transition-colors duration-200"
                                >
                                    ← Back
                                </button>
                            )}
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={handleCancel}
                                className="px-5 py-2.5 rounded-xl text-[12px] font-medium text-white/35 hover:text-white/60 hover:bg-white/[0.03] transition-all duration-200"
                            >
                                Cancel
                            </button>

                            {isLastStep ? (
                                <button
                                    onClick={handleSubmit}
                                    disabled={!name.trim() || isLoading}
                                    className={cn(
                                        "px-6 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-200",
                                        "flex items-center gap-2",
                                        name.trim() && !isLoading
                                            ? "bg-indigo-500 hover:bg-indigo-400 text-white shadow-lg"
                                            : "bg-white/[0.04] text-white/20 cursor-not-allowed"
                                    )}
                                >
                                    <Sparkles className="w-4 h-4" />
                                    Create Character
                                </button>
                            ) : (
                                <button
                                    onClick={goNext}
                                    disabled={!canProceed}
                                    className={cn(
                                        "px-6 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-200",
                                        "flex items-center gap-2",
                                        canProceed
                                            ? "bg-white/[0.06] hover:bg-white/[0.1] text-white/80"
                                            : "bg-white/[0.02] text-white/15 cursor-not-allowed"
                                    )}
                                >
                                    Continue
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </footer>
                </div>
            </div>
        </div>
    );
};