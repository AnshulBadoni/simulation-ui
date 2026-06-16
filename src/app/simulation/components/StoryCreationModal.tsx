import React, { useState, useEffect } from "react";
import {
    X, Globe, ChevronDown, Shield, MapPin,
    Code, Sparkles, Brain, AlertCircle, Plus, Trash2,
    ChevronRight, Check, Loader2, Sun, Cloud, Clock,
    Building2, Crosshair, Eye, Skull, Scale, DollarSign,
    Zap, CloudRain, Calendar, Shirt, Fingerprint
} from "lucide-react";
import { API_BASE, ProviderOptions, ArtStyleOptions } from "../constants";
import { SectionLabel } from "./SharedUI";

const cn = (...c: any[]) => c.filter(Boolean).join(" ");

/* ─── Types ─────────────────────────────────────────────────── */

interface StoryData {
    name: string;
    theme: string;
    tone: string;
    description: string;
    ai_provider: string;
    art_style: string;
    world_state: {
        stability: number;
        tension: number;
        control: number;
    };
    world_context_rules: {
        stability: { low: string; medium: string; high: string };
        tension: { low: string; medium: string; high: string };
        control: { low: string; medium: string; high: string };
    };
    current_situation: string[];
    world_rules: {
        violence_allowed: boolean;
        law_enforcement_active: boolean;
        economy_enabled: boolean;
        morality_enforced: boolean;
        death_permanent: boolean;
        auto_wardrobe: boolean;
        enforce_location_privacy: boolean;
    };
    environment: {
        city: string;
        time_cycle: boolean;
        weather_cycle: boolean;
        month: string;
        day: number;
        day_of_week: string;
        time: string;
        weather: string;
        locations: string[];
    };
    factions: any[];
    setup_events: any[];
    systems: string[];
    character_ids: any[];
    simulation_status: string;
    grounded_mode: boolean;
    writing_style?: string;
    pov?: string;
    pacing?: string;
}

const DEFAULT_STORY: StoryData = {
    name: "",
    theme: "Custom",
    tone: "raw",
    description: "",
    ai_provider: "perchance",
    art_style: "Professional Photo",
    simulation_status: "stopped",
    grounded_mode: false,
    world_state: {
        stability: 0.5,
        tension: 0.5,
        control: 0.5
    },
    world_context_rules: {
        stability: {
            low: "unstable, arguments and chaos are common",
            medium: "some order but underlying issues exist",
            high: "structured and predictable"
        },
        tension: {
            low: "peaceful, relaxed interactions",
            medium: "underlying emotional friction",
            high: "arguments, secrets, confrontations likely"
        },
        control: {
            low: "no one is fully in control, power is contested",
            medium: "shared influence",
            high: "one or more individuals dominate decisions"
        }
    },
    current_situation: [],
    systems: ["basic_needs", "social_interaction"],
    character_ids: [],
    world_rules: {
        violence_allowed: true,
        law_enforcement_active: true,
        economy_enabled: true,
        morality_enforced: false,
        death_permanent: true,
        auto_wardrobe: true,
        enforce_location_privacy: true
    },
    environment: {
        city: "Metro City",
        time_cycle: true,
        weather_cycle: true,
        month: "April",
        day: 1,
        day_of_week: "Monday",
        time: "8:00 AM",
        weather: "Sunny",
        locations: []
    },
    factions: [],
    setup_events: [],
    writing_style: "Cinematic, descriptive, and emotionally rich",
    pov: "Third Person Limited",
    pacing: "Balanced, allowing for both introspection and action",
};

/* ─── Step config ───────────────────────────────────────────── */

type Step = "general" | "rules" | "environment" | "advanced";

const STEPS: { key: Step; label: string; icon: React.ElementType }[] = [
    { key: "general", label: "Foundation", icon: Globe },
    { key: "rules", label: "World Rules", icon: Shield },
    { key: "environment", label: "Environment", icon: MapPin },
    { key: "advanced", label: "Advanced", icon: Code },
];

/* ─── Reusable field ────────────────────────────────────────── */

const Field = ({
    label,
    children,
    hint,
}: {
    label: string;
    children: React.ReactNode;
    hint?: string;
}) => (
    <div className="space-y-2">
        <label className="text-[11px] font-medium text-white/35 tracking-wide block">
            {label}
        </label>
        {children}
        {hint && (
            <p className="text-[10px] text-white/18 leading-relaxed px-0.5">
                {hint}
            </p>
        )}
    </div>
);

const inputClass = cn(
    "w-full bg-white/[0.025] border border-white/[0.07] rounded-xl px-4 py-3 text-[13px] text-white/85 placeholder-white/18",
    "focus:outline-none focus:border-white/[0.15] hover:border-white/[0.1]",
    "transition-all duration-200"
);

const selectClass = cn(
    "w-full appearance-none bg-white/[0.025] border border-white/[0.07] rounded-xl px-4 py-3 pr-10 text-[13px] text-white/85",
    "focus:outline-none focus:border-white/[0.15] hover:border-white/[0.1]",
    "transition-all duration-200 cursor-pointer"
);

/* ─── Main Component ────────────────────────────────────────── */

export const StoryCreationModal = ({
    onClose,
    onSave,
    templates,
}: {
    onClose: () => void;
    onSave: (story: any, templateName?: string) => void;
    templates: string[];
}) => {
    const [storyData, setStoryData] = useState<StoryData>(DEFAULT_STORY);
    const [selectedTemplate, setSelectedTemplate] = useState("");
    const [step, setStep] = useState<Step>("general");
    const [jsonError, setJsonError] = useState<string | null>(null);
    const [jsonInput, setJsonInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const currentStepIndex = STEPS.findIndex((s) => s.key === step);

    useEffect(() => {
        if (step === "advanced") {
            setJsonInput(JSON.stringify(storyData, null, 2));
        }
    }, [step, storyData]);

    const handleTemplateChange = async (templateName: string) => {
        setSelectedTemplate(templateName);
        if (!templateName) {
            setStoryData(DEFAULT_STORY);
            return;
        }

        setIsLoading(true);
        try {
            const res = await fetch(`${API_BASE}/stories/templates/${templateName}`);
            if (res.ok) {
                const data = await res.json();
                // Strip IDs from template to prevent collisions on creation
                delete data.id;
                delete data._id;
                
                setStoryData({
                    ...DEFAULT_STORY,
                    ...data,
                    world_rules: { ...DEFAULT_STORY.world_rules, ...data.world_rules },
                    environment: { ...DEFAULT_STORY.environment, ...data.environment }
                });
            }
        } catch (e) {
            console.error("Failed to fetch story template", e);
        } finally {
            setIsLoading(false);
        }
    };

    const updateData = (path: string, value: any) => {
        setStoryData(prev => {
            const next = { ...prev };
            const parts = path.split('.');
            let current: any = next;
            for (let i = 0; i < parts.length - 1; i++) {
                current[parts[i]] = { ...current[parts[i]] };
                current = current[parts[i]];
            }
            current[parts[parts.length - 1]] = value;
            return next;
        });
    };

    const handleJsonSave = () => {
        try {
            const parsed = JSON.parse(jsonInput);
            setStoryData(parsed);
            setJsonError(null);
            setStep("general");
        } catch (e: any) {
            setJsonError(e.message);
        }
    };

    const addLocation = () => {
        updateData("environment.locations", [
            ...storyData.environment.locations,
            "new_location"
        ]);
    };

    const removeLocation = (index: number) => {
        updateData("environment.locations", storyData.environment.locations.filter((_, i) => i !== index));
    };

    const updateLocation = (index: number, value: string) => {
        const next = [...storyData.environment.locations];
        next[index] = value;
        updateData("environment.locations", next);
    };

    const goNext = () => {
        if (currentStepIndex < STEPS.length - 1) setStep(STEPS[currentStepIndex + 1].key);
    };

    const goPrev = () => {
        if (currentStepIndex > 0) setStep(STEPS[currentStepIndex - 1].key);
    };

    const isLastStep = currentStepIndex === STEPS.length - 1;
    const isFirstStep = currentStepIndex === 0;
    const isValid = storyData.name.trim().length > 0;

    const stepComplete: Record<Step, boolean> = {
        general: storyData.name.trim().length > 0,
        rules: true,
        environment: storyData.environment.locations.length > 0,
        advanced: true,
    };

    const filledFields = [
        storyData.name, storyData.theme, storyData.tone,
        storyData.description, storyData.environment.city
    ].filter(f => typeof f === "string" && f.trim().length > 0).length;
    const completionPercent = Math.round((filledFields / 5) * 100);

    const RULES_CONFIG = [
        {
            key: "violence_allowed",
            label: "Violence",
            desc: "Characters can choose to harm others",
            icon: Crosshair,
        },
        {
            key: "law_enforcement_active",
            label: "Law Enforcement",
            desc: "Police respond to criminal activity",
            icon: Shield,
        },
        {
            key: "economy_enabled",
            label: "Economy",
            desc: "Characters manage money and trade",
            icon: DollarSign,
        },
        {
            key: "morality_enforced",
            label: "Enforced Morality",
            desc: "System punishes immoral choices",
            icon: Scale,
        },
        {
            key: "death_permanent",
            label: "Permadeath",
            desc: "Death removes characters permanently",
            icon: Skull,
        },
        {
            key: "grounded_mode",
            label: "Grounded Mode",
            desc: "Strict logical consistency and realism",
            icon: Brain,
        },
        {
            key: "auto_wardrobe",
            label: "AI Wardrobe",
            desc: "Characters change clothes logically",
            icon: Shirt,
        },
        {
            key: "enforce_location_privacy",
            label: "Privacy Enforcement",
            desc: "Strict access control to private spaces",
            icon: Fingerprint,
        },
    ];

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center md:p-6">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

            <div className="relative w-full h-full md:max-w-[980px] md:max-h-[88vh] overflow-hidden flex flex-col md:flex-row bg-[#0b0b0f] md:border border-white/[0.06] md:rounded-2xl shadow-2xl shadow-black/60 animate-scale-in">
                {/* ── Left sidebar ────────────────────────── */}
                <div className="w-full md:w-[230px] bg-[#08080c] border-b md:border-b-0 md:border-r border-white/[0.05] flex flex-col flex-shrink-0">
                    {/* Brand */}
                    <div className="px-5 pt-5 md:pt-6 pb-4 md:pb-5 border-b border-white/[0.04] flex items-center justify-between md:block">
                        <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg border border-white/[0.08] bg-white/[0.03] flex items-center justify-center">
                                <Globe className="w-4 h-4 text-white/55" />
                            </div>
                            <div>
                                <p className="text-[12px] md:text-[13px] font-semibold text-white/85 tracking-tight">
                                    New World
                                </p>
                                <p className="text-[9px] md:text-[10px] text-white/25 mt-0.5">
                                    {completionPercent}% configured
                                </p>
                            </div>
                        </div>

                        <div className="hidden md:block mt-4 h-1 bg-white/[0.04] rounded-full overflow-hidden">
                            <div
                                className="h-full bg-white/20 rounded-full transition-all duration-500 ease-out"
                                style={{ width: `${completionPercent}%` }}
                            />
                        </div>

                        <button onClick={onClose} className="md:hidden p-2 text-white/30 hover:text-white">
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
                                        isActive ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"
                                    )}
                                >
                                    {isActive && (
                                        <div className="hidden md:block absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-white/40" />
                                    )}
                                    <div className={cn(
                                        "w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-200",
                                        isActive ? "bg-white/[0.08] text-white/70" :
                                            isDone && !isActive ? "bg-white/[0.04] text-white/40" :
                                                "bg-white/[0.03] text-white/20"
                                    )}>
                                        {isDone && !isActive ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                                    </div>
                                    <p className={cn(
                                        "text-[11px] md:text-[12px] font-medium transition-colors",
                                        isActive ? "text-white/90" : "text-white/35"
                                    )}>
                                        {s.label}
                                    </p>
                                </button>
                            );
                        })}
                    </nav>

                    {/* Preview */}
                    {storyData.name.trim() && (
                        <div className="px-4 py-4 border-t border-white/[0.04]">
                            <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-3.5">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-9 h-9 rounded-xl border border-white/[0.08] bg-white/[0.03] flex items-center justify-center">
                                        <span className="text-[14px] font-semibold text-white/60">
                                            {storyData.name.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[12px] font-semibold text-white/75 truncate">
                                            {storyData.name}
                                        </p>
                                        {storyData.theme && (
                                            <p className="text-[10px] text-white/30 truncate mt-0.5">
                                                {storyData.theme}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    {storyData.environment.city && (
                                        <div className="flex items-center gap-1.5">
                                            <Building2 className="w-2.5 h-2.5 text-white/20" />
                                            <span className="text-[9px] text-white/25 truncate">{storyData.environment.city}</span>
                                        </div>
                                    )}
                                    <div className="flex items-center gap-1.5">
                                        <MapPin className="w-2.5 h-2.5 text-white/20" />
                                        <span className="text-[9px] text-white/25">{storyData.environment.locations.length} locations</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Right content ───────────────────────── */}
                <div className="flex-1 flex flex-col min-h-0">
                    {/* Step header */}
                    <div className="px-6 md:px-8 pt-6 md:pt-7 pb-4 md:pb-5 flex-shrink-0 flex items-start justify-between">
                        <div>
                            <div className="flex items-center gap-2 text-[10px] text-white/20 font-medium uppercase tracking-[0.15em] mb-2">
                                <span>Step {currentStepIndex + 1} of {STEPS.length}</span>
                            </div>
                            <h2 className="text-[18px] md:text-[22px] font-semibold text-white/90 tracking-tight">
                                {step === "general" && "World foundation"}
                                {step === "rules" && "Define the rules"}
                                {step === "environment" && "Shape the environment"}
                                {step === "advanced" && "Raw configuration"}
                            </h2>
                            <p className="hidden md:block text-[13px] text-white/30 mt-1.5 leading-relaxed">
                                {step === "general" && "Name your world, set its tone, and choose how it thinks and looks."}
                                {step === "rules" && "Toggle what's possible in this world — violence, economy, consequences."}
                                {step === "environment" && "Define the city, weather, time, and the locations characters inhabit."}
                                {step === "advanced" && "Edit the raw JSON structure directly. For experienced users."}
                            </p>
                        </div>

                        <button
                            onClick={onClose}
                            className="hidden md:flex p-2.5 hover:bg-white/[0.04] text-white/25 hover:text-white/60 rounded-xl transition-all duration-200 flex-shrink-0"
                        >
                            <X className="w-[18px] h-[18px]" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto px-6 md:px-8 pb-6 scrollbar-thin scrollbar-thumb-white/5">
                        {/* ── General ───────────────────────── */}
                        {step === "general" && (
                            <div className="space-y-6 max-w-2xl">
                                {/* Templates */}
                                {templates.length > 0 && (
                                    <div className="space-y-3">
                                        <p className="text-[11px] font-medium text-white/30">
                                            Start from a template
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {templates.map((t) => (
                                                <button
                                                    key={t}
                                                    onClick={() => handleTemplateChange(t)}
                                                    disabled={isLoading}
                                                    className={cn(
                                                        "relative px-4 py-2.5 rounded-xl text-[12px] font-medium transition-all duration-200 border",
                                                        selectedTemplate === t
                                                            ? "bg-white/[0.06] border-white/[0.14] text-white/80"
                                                            : "bg-white/[0.015] border-white/[0.06] text-white/40 hover:bg-white/[0.035] hover:text-white/65",
                                                        isLoading && selectedTemplate !== t && "opacity-40 cursor-wait"
                                                    )}
                                                >
                                                    {selectedTemplate === t && (
                                                        <Check className="inline w-3 h-3 mr-1.5 -mt-0.5" />
                                                    )}
                                                    {t}
                                                    {isLoading && selectedTemplate === t && (
                                                        <Loader2 className="inline w-3 h-3 ml-2 animate-spin" />
                                                    )}
                                                </button>
                                            ))}
                                        </div>

                                        <div className="flex items-center gap-4 pt-2">
                                            <div className="flex-1 h-px bg-white/[0.04]" />
                                            <span className="text-[10px] text-white/15 font-medium">
                                                or configure manually
                                            </span>
                                            <div className="flex-1 h-px bg-white/[0.04]" />
                                        </div>
                                    </div>
                                )}

                                {/* Name + Theme */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                    <Field label="World Name">
                                        <input
                                            value={storyData.name ?? ""}
                                            onChange={(e) => updateData("name", e.target.value)}
                                            placeholder="Name this world…"
                                            className={inputClass}
                                            autoFocus
                                        />
                                    </Field>
                                    <Field label="Theme / Genre">
                                        <input
                                            value={storyData.theme ?? ""}
                                            onChange={(e) => updateData("theme", e.target.value)}
                                            placeholder="e.g. Noir, Cyberpunk, Fantasy…"
                                            className={inputClass}
                                        />
                                    </Field>
                                </div>

                                {/* Tone */}
                                <Field label="Tone" hint="Keywords that shape the narrative voice">
                                    <input
                                        value={storyData.tone ?? ""}
                                        onChange={(e) => updateData("tone", e.target.value)}
                                        placeholder="e.g. dark, tense, gritty, realistic"
                                        className={inputClass}
                                    />
                                </Field>

                                {/* AI + Art */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                    <Field label="AI Engine">
                                        <div className="relative">
                                            <select
                                                value={storyData.ai_provider ?? ""}
                                                onChange={(e) => updateData("ai_provider", e.target.value)}
                                                className={selectClass}
                                            >
                                                {ProviderOptions.map(opt => (
                                                    <option key={opt.id} value={opt.id}>{opt.label} ({opt.sub})</option>
                                                ))}
                                            </select>
                                            <ChevronDown className="w-4 h-4 text-white/25 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                        </div>
                                    </Field>
                                    <Field label="Visual Style">
                                        <div className="relative">
                                            <select
                                                value={storyData.art_style ?? ""}
                                                onChange={(e) => updateData("art_style", e.target.value)}
                                                className={selectClass}
                                            >
                                                {ArtStyleOptions.map(opt => (
                                                    <option key={opt.id} value={opt.id}>{opt.label}</option>
                                                ))}
                                            </select>
                                            <ChevronDown className="w-4 h-4 text-white/25 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                        </div>
                                    </Field>
                                </div>

                                {/* World State Metrics */}
                                <div className="space-y-4 py-2">
                                    <SectionLabel>Initial World State</SectionLabel>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                                        {["stability", "tension", "control"].map((key) => (
                                            <div key={key} className="space-y-2">
                                                <div className="flex justify-between items-center">
                                                    <p className="text-[11px] font-medium text-white/40 capitalize">{key}</p>
                                                    <span className="text-[10px] text-white/25 font-mono">
                                                        {(storyData.world_state as any)[key].toFixed(1)}
                                                    </span>
                                                </div>
                                                <input
                                                    type="range"
                                                    min="0" max="1" step="0.1"
                                                    value={(storyData.world_state as any)[key] ?? 0}
                                                    onChange={(e) => updateData(`world_state.${key}`, parseFloat(e.target.value))}
                                                    className="w-full accent-white/30 h-1 bg-white/[0.05] rounded-full appearance-none cursor-pointer"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Novel Style */}
                                <div className="space-y-4 py-2">
                                    <SectionLabel>Novel Narrative Style</SectionLabel>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                        <Field label="Point of View">
                                            <input
                                                value={storyData.pov ?? ""}
                                                onChange={(e) => updateData("pov", e.target.value)}
                                                placeholder="e.g. Third Person Limited"
                                                className={inputClass}
                                            />
                                        </Field>
                                        <Field label="Pacing">
                                            <input
                                                value={storyData.pacing ?? ""}
                                                onChange={(e) => updateData("pacing", e.target.value)}
                                                placeholder="e.g. Fast-paced, slow burn"
                                                className={inputClass}
                                            />
                                        </Field>
                                    </div>
                                    <Field label="Writing Style" hint="Detailed instructions for the narrative voice">
                                        <textarea
                                            value={storyData.writing_style ?? ""}
                                            onChange={(e) => updateData("writing_style", e.target.value)}
                                            placeholder="e.g. Noir, poetic, minimalist..."
                                            className={cn(inputClass, "h-20 resize-none")}
                                        />
                                    </Field>
                                </div>

                                {/* Description */}
                                <Field label="World Description" hint="The context that shapes how AI understands this world">
                                    <textarea
                                        value={storyData.description ?? ""}
                                        onChange={(e) => updateData("description", e.target.value)}
                                        placeholder="Describe the state of the world, its history, and what makes it unique…"
                                        rows={4}
                                        className={cn(inputClass, "resize-none leading-relaxed")}
                                    />
                                </Field>
                            </div>
                        )}

                        {/* ── Rules ─────────────────────────── */}
                        {step === "rules" && (
                            <div className="max-w-2xl space-y-3">
                                {RULES_CONFIG.map((rule) => {
                                    const isOn = rule.key === "grounded_mode"
                                        ? (storyData as any).grounded_mode
                                        : (storyData.world_rules as any)[rule.key];
                                    const Icon = rule.icon;

                                    return (
                                        <button
                                            key={rule.key}
                                            onClick={() => {
                                                if (rule.key === "grounded_mode") {
                                                    updateData("grounded_mode", !isOn);
                                                } else {
                                                    updateData(`world_rules.${rule.key}`, !isOn);
                                                }
                                            }}
                                            className={cn(
                                                "w-full flex items-center gap-4 p-4 rounded-xl border text-left transition-all duration-200",
                                                isOn
                                                    ? "bg-white/[0.04] border-white/[0.1]"
                                                    : "bg-white/[0.01] border-white/[0.05] hover:bg-white/[0.025]"
                                            )}
                                        >
                                            <div className={cn(
                                                "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors",
                                                isOn ? "bg-white/[0.06] text-white/60" : "bg-white/[0.02] text-white/18"
                                            )}>
                                                <Icon className="w-4.5 h-4.5" />
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <p className={cn(
                                                    "text-[13px] font-medium transition-colors",
                                                    isOn ? "text-white/85" : "text-white/45"
                                                )}>
                                                    {rule.label}
                                                </p>
                                                <p className={cn(
                                                    "text-[11px] mt-0.5 transition-colors",
                                                    isOn ? "text-white/35" : "text-white/18"
                                                )}>
                                                    {rule.desc}
                                                </p>
                                            </div>

                                            <div className={cn(
                                                "w-10 h-6 rounded-full flex items-center px-1 transition-all duration-200",
                                                isOn ? "bg-white/20 justify-end" : "bg-white/[0.06] justify-start"
                                            )}>
                                                <div className={cn(
                                                    "w-4 h-4 rounded-full transition-all duration-200",
                                                    isOn ? "bg-white/80" : "bg-white/20"
                                                )} />
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {/* ── Environment ───────────────────── */}
                        {step === "environment" && (
                            <div className="max-w-3xl space-y-8">
                                {/* City + Time + Weather */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <Field label="City">
                                        <div className="relative">
                                            <Building2 className="w-3.5 h-3.5 text-white/18 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                            <input
                                                value={storyData.environment.city ?? ""}
                                                onChange={(e) => updateData("environment.city", e.target.value)}
                                                className={cn(inputClass, "pl-9")}
                                                placeholder="Metro City"
                                            />
                                        </div>
                                    </Field>
                                    <Field label="Starting Time">
                                        <div className="relative">
                                            <Clock className="w-3.5 h-3.5 text-white/18 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                            <input
                                                value={storyData.environment.time ?? ""}
                                                onChange={(e) => updateData("environment.time", e.target.value)}
                                                className={cn(inputClass, "pl-9")}
                                                placeholder="8:00 AM"
                                            />
                                        </div>
                                    </Field>
                                    <Field label="Weather">
                                        <div className="relative">
                                            <Cloud className="w-3.5 h-3.5 text-white/18 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                            <input
                                                value={storyData.environment.weather ?? ""}
                                                onChange={(e) => updateData("environment.weather", e.target.value)}
                                                className={cn(inputClass, "pl-9")}
                                                placeholder="Sunny"
                                            />
                                        </div>
                                    </Field>
                                </div>

                                {/* Day + Weekday */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <Field label="Starting Day">
                                        <div className="relative">
                                            <Calendar className="w-3.5 h-3.5 text-white/18 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                            <input
                                                type="number"
                                                value={storyData.environment.day ?? 1}
                                                onChange={(e) => updateData("environment.day", parseInt(e.target.value))}
                                                className={cn(inputClass, "pl-9")}
                                                placeholder="1"
                                            />
                                        </div>
                                    </Field>
                                    <Field label="Starting Weekday">
                                        <div className="relative">
                                            <div className="relative">
                                                <Clock className="w-3.5 h-3.5 text-white/18 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                <select
                                                    value={storyData.environment.day_of_week ?? "Monday"}
                                                    onChange={(e) => updateData("environment.day_of_week", e.target.value)}
                                                    className={cn(selectClass, "pl-9")}
                                                >
                                                    {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(d => (
                                                        <option key={d} value={d}>{d}</option>
                                                    ))}
                                                </select>
                                                <ChevronDown className="w-4 h-4 text-white/25 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                            </div>
                                        </div>
                                    </Field>
                                </div>

                                {/* Cycles */}
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => updateData("environment.time_cycle", !storyData.environment.time_cycle)}
                                        className={cn(
                                            "flex items-center gap-3 p-4 rounded-xl border text-left transition-all duration-200",
                                            storyData.environment.time_cycle
                                                ? "bg-white/[0.04] border-white/[0.1]"
                                                : "bg-white/[0.01] border-white/[0.05] hover:bg-white/[0.025]"
                                        )}
                                    >
                                        <div className={cn(
                                            "w-9 h-9 rounded-lg flex items-center justify-center",
                                            storyData.environment.time_cycle ? "bg-white/[0.06] text-white/55" : "bg-white/[0.02] text-white/18"
                                        )}>
                                            <Sun className="w-4 h-4" />
                                        </div>
                                        <div className="flex-1">
                                            <p className={cn("text-[12px] font-medium", storyData.environment.time_cycle ? "text-white/80" : "text-white/40")}>
                                                Time Cycle
                                            </p>
                                            <p className="text-[10px] text-white/22 mt-0.5">Day and night progression</p>
                                        </div>
                                        <div className={cn(
                                            "w-9 h-5 rounded-full flex items-center px-0.5 transition-all duration-200",
                                            storyData.environment.time_cycle ? "bg-white/20 justify-end" : "bg-white/[0.06] justify-start"
                                        )}>
                                            <div className={cn("w-3.5 h-3.5 rounded-full transition-all", storyData.environment.time_cycle ? "bg-white/80" : "bg-white/20")} />
                                        </div>
                                    </button>

                                    <button
                                        onClick={() => updateData("environment.weather_cycle", !storyData.environment.weather_cycle)}
                                        className={cn(
                                            "flex items-center gap-3 p-4 rounded-xl border text-left transition-all duration-200",
                                            storyData.environment.weather_cycle
                                                ? "bg-white/[0.04] border-white/[0.1]"
                                                : "bg-white/[0.01] border-white/[0.05] hover:bg-white/[0.025]"
                                        )}
                                    >
                                        <div className={cn(
                                            "w-9 h-9 rounded-lg flex items-center justify-center",
                                            storyData.environment.weather_cycle ? "bg-white/[0.06] text-white/55" : "bg-white/[0.02] text-white/18"
                                        )}>
                                            <CloudRain className="w-4 h-4" />
                                        </div>
                                        <div className="flex-1">
                                            <p className={cn("text-[12px] font-medium", storyData.environment.weather_cycle ? "text-white/80" : "text-white/40")}>
                                                Weather Cycle
                                            </p>
                                            <p className="text-[10px] text-white/22 mt-0.5">Dynamic weather changes</p>
                                        </div>
                                        <div className={cn(
                                            "w-9 h-5 rounded-full flex items-center px-0.5 transition-all duration-200",
                                            storyData.environment.weather_cycle ? "bg-white/20 justify-end" : "bg-white/[0.06] justify-start"
                                        )}>
                                            <div className={cn("w-3.5 h-3.5 rounded-full transition-all", storyData.environment.weather_cycle ? "bg-white/80" : "bg-white/20")} />
                                        </div>
                                    </button>
                                </div>

                                {/* Locations */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-[11px] font-medium text-white/35 tracking-wide">
                                                Locations
                                            </p>
                                            <p className="text-[10px] text-white/18 mt-0.5">
                                                Places characters can visit and interact
                                            </p>
                                        </div>
                                        <button
                                            onClick={addLocation}
                                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.025] text-[11px] font-medium text-white/50 hover:bg-white/[0.05] hover:text-white/75 transition-all duration-200"
                                        >
                                            <Plus className="w-3 h-3" />
                                            Add location
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                        {storyData.environment.locations.map((loc, idx) => (
                                            <div
                                                key={idx}
                                                className="group relative rounded-xl border border-white/[0.06] bg-white/[0.015] p-3 hover:border-white/[0.1] transition-all duration-200"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <MapPin className="w-3.5 h-3.5 text-white/20" />
                                                    <input
                                                        value={loc ?? ""}
                                                        onChange={(e) => updateLocation(idx, e.target.value)}
                                                        className="bg-transparent text-[13px] font-medium text-white/80 focus:outline-none flex-1 min-w-0"
                                                    />
                                                    <button
                                                        onClick={() => removeLocation(idx)}
                                                        className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-rose-500/10 text-white/20 hover:text-rose-400 transition-all"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ── Advanced JSON ─────────────────── */}
                        {step === "advanced" && (
                            <div className="space-y-4 max-w-3xl">
                                <div className="flex items-center gap-3 p-3 rounded-xl border border-white/[0.06] bg-white/[0.02]">
                                    <AlertCircle className="w-4 h-4 text-white/30 flex-shrink-0" />
                                    <p className="text-[12px] text-white/35 leading-relaxed">
                                        Direct JSON editing. Changes apply when you click "Apply Changes" below.
                                    </p>
                                </div>

                                <div className="relative">
                                    <textarea
                                        value={jsonInput ?? ""}
                                        onChange={(e) => {
                                            setJsonInput(e.target.value);
                                            setJsonError(null);
                                        }}
                                        className={cn(
                                            "w-full h-[400px] bg-[#08080c] border rounded-xl p-5 text-[12px] text-white/70 font-mono",
                                            "focus:outline-none resize-none leading-relaxed",
                                            jsonError
                                                ? "border-rose-500/30 focus:border-rose-500/50"
                                                : "border-white/[0.06] focus:border-white/[0.12]"
                                        )}
                                        spellCheck={false}
                                    />
                                    {jsonError && (
                                        <div className="absolute bottom-3 left-3 right-3 p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg flex items-center gap-2">
                                            <AlertCircle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
                                            <p className="text-[11px] text-rose-300">{jsonError}</p>
                                        </div>
                                    )}
                                </div>

                                <div className="flex justify-end">
                                    <button
                                        onClick={handleJsonSave}
                                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/[0.1] bg-white/[0.04] text-[12px] font-medium text-white/65 hover:bg-white/[0.07] hover:text-white/85 transition-all duration-200"
                                    >
                                        <Check className="w-3.5 h-3.5" />
                                        Apply Changes
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ── Footer ──────────────────────────── */}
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
                                onClick={onClose}
                                className="px-5 py-2.5 rounded-xl text-[12px] font-medium text-white/35 hover:text-white/60 hover:bg-white/[0.03] transition-all duration-200"
                            >
                                Cancel
                            </button>

                            {isLastStep ? (
                                <button
                                    onClick={() => {
                                        onSave(storyData, selectedTemplate);
                                        onClose();
                                    }}
                                    disabled={!isValid}
                                    className={cn(
                                        "px-6 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-200",
                                        "flex items-center gap-2",
                                        isValid
                                            ? "bg-white/[0.08] hover:bg-white/[0.12] text-white/85 border border-white/[0.1]"
                                            : "bg-white/[0.02] text-white/20 cursor-not-allowed border border-white/[0.04]"
                                    )}
                                >
                                    <Globe className="w-4 h-4" />
                                    Create World
                                </button>
                            ) : (
                                <button
                                    onClick={goNext}
                                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-[13px] font-semibold bg-white/[0.06] hover:bg-white/[0.1] text-white/80 border border-white/[0.08] transition-all duration-200"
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