import React, { useState } from "react";
import { Users, Brain, Fingerprint, Heart, DollarSign, AlertTriangle, X, Save, Plus, Trash2, ChevronDown, Sparkles, Clock, Shirt, Shield, Eye, EyeOff, Package } from "lucide-react";
import { Character, Faction } from "../types";
import { CharacterAvatar, SectionLabel } from "./SharedUI";
import { API_BASE, sameId } from "../constants";

const cn = (...classes: Array<string | false | undefined>) => classes.filter(Boolean).join(" ");
const optStyle = { backgroundColor: '#09090b', color: '#f4f4f5' };

const Label = ({ children }: { children: React.ReactNode }) => (
    <label className="block text-xs font-medium text-zinc-400 mb-1.5">{children}</label>
);

const InputField = ({ value, onChange, placeholder, type = "text", ...rest }: any) => (
    <input
        type={type}
        value={value ?? ""}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full bg-zinc-900 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none transition-all"
        {...rest}
    />
);

const TextArea = ({ value, onChange, placeholder, rows = 3, className = "" }: any) => (
    <textarea
        rows={rows}
        value={value ?? ""}
        onChange={onChange}
        placeholder={placeholder}
        className={cn("w-full bg-zinc-900 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none transition-all resize-none", className)}
    />
);

const SelectField = ({ value, onChange, children }: any) => (
    <div className="relative">
        <select
            value={value ?? ""}
            onChange={onChange}
            className="w-full appearance-none bg-zinc-900 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 pr-9 text-sm text-white focus:outline-none transition-all"
        >
            {children}
        </select>
        <ChevronDown className="w-4 h-4 text-zinc-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
    </div>
);

export const InspectorModal = ({
    isOpen, char, onClose, onSave, onDelete, onClearMemory, onChange, availableCharacters, availableLocations, onRegenerateImage, storyId,
    factions = [], onRefresh
}: {
    isOpen: boolean;
    char: Character;
    onClose: () => void;
    onSave: (char: any) => void | Promise<void>;
    onDelete: () => void | Promise<void>;
    onClearMemory: () => void | Promise<void>;
    onRegenerateImage: () => void | Promise<void>;
    onChange: (char: Character) => void;
    availableCharacters: Character[];
    availableLocations: any[];
    storyId: string | null;
    factions?: Faction[];
    onRefresh?: () => void;
}) => {
    if (!isOpen) return null;
    const [activeTab, setActiveTab] = useState<
        "identity" | "goals" | "beliefs" | "personality" | "behavior" | "relationships" | "stats" | "factions" | "danger" | "memories" | "inventory"
    >("identity");
    const [memoryFilter, setMemoryFilter] = useState<"all" | "saw/heard" | "news" | "chat" | "actions">("all");
    const [memorySearch, setMemorySearch] = useState("");
    const [isRegenerating, setIsRegenerating] = useState(false);
    const [isUpdatingWardrobe, setIsUpdatingWardrobe] = useState(false);

    const handleRegenerate = async () => {
        setIsRegenerating(true);
        try {
            await onRegenerateImage();
        } finally {
            setTimeout(() => setIsRegenerating(false), 3000);
        }
    };

    const handleUpdateWardrobe = async () => {
        if (isUpdatingWardrobe || !storyId) return;
        
        const reason = window.prompt("Reason for changing outfit? (e.g. 'after a bath', 'for the party', 'to look professional')", "");
        
        setIsUpdatingWardrobe(true);
        try {
            const res = await fetch(`${API_BASE}/simulation/character/${char.id}/update-wardrobe`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    story_id: String(storyId),
                    reason: reason || undefined 
                })
            });
            if (res.ok) {
                const data = await res.json();
                onChange({
                    ...char,
                    identity: {
                        ...char.identity,
                        outfit: data.outfit
                    }
                });
                // Image regeneration is triggered by backend, but we'll show loading state
                setIsRegenerating(true);
                setTimeout(() => setIsRegenerating(false), 5000);
            }
        } catch (e) {
            console.error("Failed to update wardrobe:", e);
        } finally {
            setIsUpdatingWardrobe(false);
        }
    };

    const tabs = [
        { id: "identity", label: "Identity", icon: Users },
        { id: "memories", label: "Memories", icon: Brain },
        { id: "factions", label: "Societies", icon: Shield },
        { id: "goals", label: "Goals", icon: Sparkles },
        { id: "beliefs", label: "Beliefs", icon: Brain },
        { id: "personality", label: "Personality", icon: Fingerprint },
        { id: "behavior", label: "Behavior", icon: Brain },
        { id: "relationships", label: "Relationships", icon: Heart },
        { id: "stats", label: "Stats & Needs", icon: DollarSign },
        { id: "inventory", label: "Inventory", icon: Package },
        { id: "danger", label: "Danger", icon: AlertTriangle },
    ] as const;

    const addRelationship = () => {
        const currentRels = char.relationships || [];
        const other = availableCharacters.find(c => String(c.id) !== String(char.id) && !currentRels.some(r => r.target_id === String(c.id)));
        if (!other) return;
        onChange({ ...char, relationships: [...currentRels, { target_id: String(other.id), relation: "Acquaintance", score: 0.5 }] });
    };

    const removeRelationship = (targetId: string) => {
        onChange({ ...char, relationships: (char.relationships || []).filter(r => r.target_id !== targetId) });
    };

    const updateRelationship = (targetId: string, field: string, value: any) => {
        onChange({ ...char, relationships: (char.relationships || []).map(r => r.target_id === targetId ? { ...r, [field]: value } : r) });
    };

    const [isDeleting, setIsDeleting] = useState(false);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center md:p-6">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

            {/* Confirmation Modal (Vercel/Tailwind style) */}
            {isDeleting && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-md" onClick={() => setIsDeleting(false)} />
                    <div className="relative w-full max-w-md bg-[#09090b] border border-rose-500/20 rounded-2xl shadow-2xl p-6 animate-scale-in">
                        <div className="w-12 h-12 rounded-full bg-rose-500/10 flex items-center justify-center mb-5">
                            <AlertTriangle className="w-6 h-6 text-rose-500" />
                        </div>

                        <h4 className="text-xl font-bold text-white mb-2">Delete Character</h4>
                        <p className="text-sm text-zinc-400 leading-relaxed mb-8">
                            Are you sure you want to delete <span className="text-white font-semibold">{char.name}</span>?
                            This action is permanent and will wipe all their memories, relationships, and history from the simulation.
                        </p>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setIsDeleting(false)}
                                className="flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold text-zinc-400 hover:text-white hover:bg-white/5 border border-zinc-800 transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={async () => {
                                    await onDelete();
                                    setIsDeleting(false);
                                }}
                                className="flex-1 px-4 py-2.5 rounded-lg text-sm font-bold text-white bg-rose-600 hover:bg-rose-500 shadow-lg shadow-rose-900/20 transition-all"
                            >
                                Delete Forever
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="relative w-full h-full md:max-w-5xl md:h-[90vh] bg-[#09090b] md:border border-zinc-800 md:rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-2xl animate-scale-in">
                {/* Sidebar */}
                <aside className="w-full md:w-64 bg-[#09090b] border-b md:border-b-0 md:border-r border-zinc-800 flex flex-col shrink-0">
                    <div className="flex items-center gap-3 p-4 md:mb-2 border-b md:border-b-0 border-zinc-800/50">
                        <div className="relative shrink-0">
                            <CharacterAvatar
                                name={char.name}
                                imageUrl={(char as any).avatar || (char as any).portrait_url || (char as any).image_url}
                                size="md"
                            />
                            <button
                                onClick={handleRegenerate}
                                disabled={isRegenerating}
                                className={cn(
                                    "absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center transition-all border shadow-lg",
                                    isRegenerating
                                        ? "bg-zinc-800 text-zinc-500 border-zinc-700"
                                        : "bg-indigo-500 hover:bg-indigo-400 text-white border-indigo-400"
                                )}
                            >
                                <Sparkles className={cn("w-3 h-3", isRegenerating && "animate-pulse")} />
                            </button>
                        </div>
                        <div className="min-w-0 flex-1">
                            <h2 className="text-sm font-semibold text-white truncate">{char.name}</h2>
                            <p className="text-[10px] text-zinc-500 truncate uppercase tracking-wider font-medium">{char.identity.occupation}</p>
                        </div>
                        <button onClick={onClose} className="md:hidden p-2 rounded-lg text-zinc-500 hover:text-white">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="flex md:flex-col overflow-x-auto md:overflow-y-auto no-scrollbar p-2 md:p-3 gap-1 md:space-y-1">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={cn(
                                    "flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-all duration-150 whitespace-nowrap shrink-0",
                                    activeTab === tab.id
                                        ? tab.id === "danger"
                                            ? "bg-rose-500/10 text-rose-400"
                                            : "bg-white/10 text-white"
                                        : "text-zinc-400 hover:text-zinc-200 hover:bg-white/5"
                                )}
                            >
                                <tab.icon className={cn(
                                    "w-4 h-4",
                                    activeTab === tab.id
                                        ? tab.id === "danger" ? "text-rose-400" : "text-indigo-400"
                                        : "text-zinc-600"
                                )} />
                                <span className="text-xs md:text-sm font-medium">{tab.label}</span>
                            </button>
                        ))}
                    </div>
                </aside>

                {/* Main Content */}
                <section className="flex-1 flex flex-col min-w-0 bg-[#0c0c0e]">
                    <header className="hidden md:flex h-14 px-6 border-b border-zinc-800 items-center justify-between flex-shrink-0">
                        <h3 className="text-sm font-semibold text-white">Character Inspector</h3>
                        <button onClick={onClose} className="p-2 rounded-lg text-zinc-500 hover:text-white hover:bg-white/5 transition-colors">
                            <X className="w-4 h-4" />
                        </button>
                    </header>

                    <div className="flex-1 overflow-y-auto p-6 no-scrollbar">
                        {activeTab === "identity" && (
                            <div className="space-y-5">
                                <div>
                                    <Label>Full Name</Label>
                                    <InputField value={char.name} onChange={(e: any) => onChange({ ...char, name: e.target.value })} />
                                </div>
                                <div>
                                    <Label>Aliases / Nicknames</Label>
                                    <InputField 
                                        value={char.identity.aliases?.join(", ") || ""} 
                                        onChange={(e: any) => {
                                            const val = e.target.value;
                                            const aliasList = val.split(",").map((s: string) => s.trim()).filter(Boolean);
                                            onChange({ ...char, identity: { ...char.identity, aliases: aliasList } });
                                        }} 
                                        placeholder="e.g. Ronnie, Little R, Big Ron (comma separated)"
                                    />
                                    <p className="text-[10px] text-zinc-600 mt-1">Prevents the engine from creating duplicate characters for these nicknames.</p>
                                </div>
                                <div>
                                    <Label>Occupation</Label>
                                    <InputField value={char.identity.occupation} onChange={(e: any) => onChange({ ...char, identity: { ...char.identity, occupation: e.target.value } })} />
                                </div>
                                <div>
                                    <Label>Current Location</Label>
                                    <SelectField
                                        value={char.current_state?.location_id || ""}
                                        onChange={(e: any) => onChange({ ...char, current_state: { ...(char.current_state || {}), location_id: e.target.value } })}
                                    >
                                        <option value="" disabled style={optStyle}>Select a location</option>
                                        {availableLocations.map((loc) => (
                                            <option key={loc.id} value={loc.id} style={optStyle}>{loc.name}</option>
                                        ))}
                                    </SelectField>
                                </div>
                                <div>
                                    <Label>Background</Label>
                                    <TextArea rows={4} value={char.identity.description || ""} onChange={(e: any) => onChange({ ...char, identity: { ...char.identity, description: e.target.value } })} placeholder="Who is this character and what defines them..." />
                                </div>
                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <Label>Physical Features (Locked)</Label>
                                        <span className="text-[10px] text-zinc-600 font-medium uppercase tracking-wider">Permanent traits</span>
                                    </div>
                                    <TextArea
                                        rows={3}
                                        value={char.identity.physical_features || char.identity.appearance || ""}
                                        onChange={(e: any) => onChange({ ...char, identity: { ...char.identity, physical_features: e.target.value } })}
                                        placeholder="Facial features, hair, eyes, height..."
                                    />
                                </div>
                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <Label>Current Outfit (Dynamic)</Label>
                                        <button
                                            onClick={handleUpdateWardrobe}
                                            disabled={isUpdatingWardrobe}
                                            className={cn(
                                                "flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold transition-all",
                                                isUpdatingWardrobe
                                                    ? "text-zinc-600 cursor-not-allowed"
                                                    : "text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10"
                                            )}
                                        >
                                            <Shirt className={cn("w-3 h-3", isUpdatingWardrobe && "animate-bounce")} />
                                            {isUpdatingWardrobe ? "Thinking..." : "Evolve Wardrobe"}
                                        </button>
                                    </div>
                                    <TextArea
                                        rows={3}
                                        value={char.identity.outfit || ""}
                                        onChange={(e: any) => onChange({ ...char, identity: { ...char.identity, outfit: e.target.value } })}
                                        placeholder="Current clothing, accessories, items..."
                                    />
                                    <p className="text-[10px] text-zinc-600 mt-2 italic">Clothing changes automatically based on personality shifts.</p>
                                </div>

                                <div className="pt-6 border-t border-zinc-800 space-y-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Shield className="w-4 h-4 text-indigo-400" />
                                        <span className="text-[10px] font-bold text-white uppercase tracking-widest">System Constraints</span>
                                    </div>

                                    <div>
                                        <Label>Wardrobe Style Constraint</Label>
                                        <InputField
                                            value={char.wardrobe_style || ""}
                                            onChange={(e: any) => onChange({ ...char, wardrobe_style: e.target.value })}
                                            placeholder="e.g. 'only wears sarees', 'always in uniform', 'Gothic style'..."
                                        />
                                        <p className="text-[10px] text-zinc-600 mt-1">Forces AI to stay within this style when evolving wardrobe.</p>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-center justify-between">
                                            <div>
                                                <span className="text-xs font-medium text-zinc-400">Lock Portrait</span>
                                                <p className="text-[10px] text-zinc-500">Prevent image from changing</p>
                                            </div>
                                            <button
                                                onClick={() => onChange({ ...char, locked_portrait: !char.locked_portrait })}
                                                className={cn(
                                                    "w-11 h-6 rounded-full flex items-center px-0.5 transition-all duration-200",
                                                    char.locked_portrait ? "bg-indigo-500" : "bg-zinc-800"
                                                )}
                                            >
                                                <div className={cn(
                                                    "w-5 h-5 rounded-full bg-white transition-all duration-200 shadow-sm",
                                                    char.locked_portrait ? "translate-x-5" : "translate-x-0"
                                                )} />
                                            </button>
                                        </div>

                                        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-center justify-between">
                                            <div>
                                                <span className="text-xs font-medium text-zinc-400">Restrict Movement</span>
                                                <p className="text-[10px] text-zinc-500">NPC will stay in their current room</p>
                                            </div>
                                            <button
                                                onClick={() => onChange({ ...char, is_stationary: !char.is_stationary })}
                                                className={cn(
                                                    "w-11 h-6 rounded-full flex items-center px-0.5 transition-all duration-200",
                                                    char.is_stationary ? "bg-indigo-500" : "bg-zinc-800"
                                                )}
                                            >
                                                <div className={cn(
                                                    "w-5 h-5 rounded-full bg-white transition-all duration-200 shadow-sm",
                                                    char.is_stationary ? "translate-x-5" : "translate-x-0"
                                                )} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "goals" && (
                            <div className="space-y-6">
                                <div>
                                    <Label>Long-term Purpose</Label>
                                    <TextArea rows={4} value={char.goal.long_term || ""} onChange={(e: any) => onChange({ ...char, goal: { ...char.goal, long_term: e.target.value } })} placeholder="What drives this character in the long run..." />
                                </div>
                                <div>
                                    <Label>Immediate Objective</Label>
                                    <TextArea rows={3} value={char.goal.short_term || ""} onChange={(e: any) => onChange({ ...char, goal: { ...char.goal, short_term: e.target.value } })} placeholder="What are they currently focused on..." />
                                </div>
                                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="text-xs font-medium text-zinc-400">Goal Priority</span>
                                        <span className="text-sm font-semibold text-indigo-400">Level {char.goal.priority || 1}</span>
                                    </div>
                                    <input type="range" min="1" max="5" step="1" value={char.goal.priority || 1} onChange={(e) => onChange({ ...char, goal: { ...char.goal, priority: parseInt(e.target.value) } })} className="w-full accent-indigo-500 cursor-pointer" />
                                    <p className="text-xs text-zinc-600 mt-2">Higher priority makes the character ignore distractions.</p>
                                </div>

                                <div className="pt-4 border-t border-zinc-800">
                                    <Label>Strategic Plan</Label>
                                    <p className="text-[10px] text-zinc-500 mb-3 uppercase tracking-wider font-semibold">Step-by-step logic followed by the AI</p>
                                    <div className="space-y-2 mt-2">
                                        {(char.goal.plan || []).map((step: string, idx: number) => (
                                            <div key={idx} className={cn("flex items-center gap-3 p-2.5 rounded-lg border transition-all", char.goal.current_step === idx ? 'bg-indigo-500/10 border-indigo-500/30 ring-1 ring-indigo-500/20' : 'bg-black/20 border-zinc-800/50 hover:border-zinc-700')}>
                                                <div className={cn("w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-[10px] font-mono font-bold", char.goal.current_step === idx ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'bg-zinc-800 text-zinc-500')}>
                                                    {idx + 1}
                                                </div>
                                                <input
                                                    className="bg-transparent border-none text-sm text-zinc-300 focus:ring-0 w-full p-0 h-auto"
                                                    value={step ?? ""}
                                                    onChange={(e) => {
                                                        const newPlan = [...(char.goal.plan || [])];
                                                        newPlan[idx] = e.target.value;
                                                        onChange({ ...char, goal: { ...char.goal, plan: newPlan } });
                                                    }}
                                                />
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        onClick={() => onChange({ ...char, goal: { ...char.goal, current_step: idx } })}
                                                        title="Mark as current step"
                                                        className={cn("p-1.5 rounded-md transition-all", char.goal.current_step === idx ? 'text-indigo-400 bg-indigo-500/20' : 'text-zinc-600 hover:text-zinc-400 hover:bg-zinc-800')}
                                                    >
                                                        <Sparkles className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            const newPlan = (char.goal.plan || []).filter((_: any, i: number) => i !== idx);
                                                            onChange({ ...char, goal: { ...char.goal, plan: newPlan } });
                                                        }}
                                                        className="p-1.5 rounded-md text-zinc-600 hover:text-red-400 hover:bg-red-500/10 transition-all"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                        <button
                                            onClick={() => onChange({ ...char, goal: { ...char.goal, plan: [...(char.goal.plan || []), "New step..."] } })}
                                            className="w-full py-2.5 rounded-lg border border-dashed border-zinc-800 text-zinc-500 text-[10px] uppercase tracking-widest font-bold hover:border-zinc-700 hover:text-zinc-400 hover:bg-white/[0.02] transition-all flex items-center justify-center gap-2"
                                        >
                                            <Plus className="w-3.5 h-3.5" /> Add Strategic Step
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "personality" && (
                            <div className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    {[
                                        { key: "kindness", label: "Kindness", color: "text-emerald-400" },
                                        { key: "aggression", label: "Aggression", color: "text-rose-400" },
                                        { key: "sociability", label: "Sociability", color: "text-sky-400" },
                                        { key: "discipline", label: "Discipline", color: "text-amber-400" },
                                        { key: "curiosity", label: "Curiosity", color: "text-indigo-400" },
                                        { key: "anxiety", label: "Anxiety", color: "text-purple-400" },
                                        { key: "corruption", label: "Corruption", color: "text-red-400" },
                                    ].map((trait) => {
                                        const stats = char.personality_stats || {};
                                        const val = (stats as any)[trait.key] ?? 0.5;
                                        return (
                                            <div key={trait.key} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                                                <div className="flex items-center justify-between mb-3">
                                                    <span className="text-xs font-medium text-zinc-400">{trait.label}</span>
                                                    <span className={cn("text-sm font-semibold tabular-nums", trait.color)}>
                                                        {Math.round(val * 100)}%
                                                    </span>
                                                </div>
                                                <input type="range" min="0" max="1" step="0.01" value={val} onChange={(e) => {
                                                    onChange({
                                                        ...char, personality_stats: {
                                                            ...stats, [trait.key]: parseFloat(e.target.value)
                                                        } as any
                                                    });
                                                }} className="w-full accent-indigo-500 cursor-pointer" />
                                            </div>
                                        );
                                    })}
                                </div>

                                <div>
                                    <Label>Global Interaction Style</Label>
                                    <TextArea rows={3} value={char.interaction_style || ""} onChange={(e: any) => onChange({ ...char, interaction_style: e.target.value })} placeholder="Default communication style (e.g. Polite, formal, distant)..." />
                                </div>

                                <div>
                                    <Label>Behavioral Notes</Label>
                                    <TextArea rows={5} value={char.personality || ""} onChange={(e: any) => onChange({ ...char, personality: e.target.value })} placeholder="Describe their temperament, quirks, and how they interact..." />
                                </div>
                            </div>
                        )}

                        {activeTab === "memories" && (
                            <div className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-sm font-semibold text-white mb-1">Memory Timeline</h3>
                                        <p className="text-xs text-zinc-500">History of experiences, observations, and news.</p>
                                    </div>
                                    <button
                                        onClick={onClearMemory}
                                        className="px-3 py-1.5 rounded-lg text-[10px] font-bold text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 transition-all uppercase tracking-wider"
                                    >
                                        Reset Character
                                    </button>
                                </div>
                                <div className="relative mb-3">
                                    <input
                                        type="text"
                                        placeholder="Search memories or characters..."
                                        value={memorySearch}
                                        onChange={(e) => setMemorySearch(e.target.value)}
                                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3.5 py-2 text-xs text-white/80 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/30 transition-all"
                                    />
                                    {memorySearch && (
                                        <button onClick={() => setMemorySearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-400">
                                            <X className="w-3 h-3" />
                                        </button>
                                    )}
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
                                                "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap",
                                                memoryFilter === f.id
                                                    ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20"
                                                    : "bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-zinc-800"
                                            )}
                                        >
                                            {f.label}
                                        </button>
                                    ))}
                                </div>

                                <div className="space-y-3">
                                    {(char.memory || [])
                                        .map((mem: any, i: number) => ({ ...mem, originalIndex: i }))
                                        .filter((mem: any) => {
                                            if (memorySearch) {
                                                const searchLower = memorySearch.toLowerCase();
                                                const text = (mem.narrative || mem.event || mem.reason || "").toLowerCase();
                                                const charName = (mem.character_name || "").toLowerCase();
                                                if (!text.includes(searchLower) && !charName.includes(searchLower)) return false;
                                            }

                                            if (memoryFilter === "all") return true;
                                            const event = (mem.event || mem.narrative || "").toLowerCase();
                                            const action = (mem.action_taken || "").toLowerCase();

                                            if (memoryFilter === "news") return event.startsWith("news:");
                                            if (memoryFilter === "saw/heard") return action === "overheard_room_event" || event.startsWith("saw/heard");
                                            if (memoryFilter === "chat") return action.startsWith("received_") || ["talk", "confront", "whisper", "chat"].includes(action);
                                            if (memoryFilter === "actions") {
                                                const isNews = event.startsWith("news:");
                                                const isOverheard = action === "overheard_room_event" || event.startsWith("saw/heard");
                                                const isChat = action.startsWith("received_") || ["talk", "confront", "whisper", "chat"].includes(action);
                                                return !isNews && !isOverheard && !isChat;
                                            }
                                            return true;
                                        })
                                        .reverse()
                                        .map((mem: any) => (
                                            <div key={mem.originalIndex} className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4">
                                                <div className="flex items-center gap-2 mb-2 text-[10px] font-mono text-zinc-500">
                                                    <Clock className="w-3 h-3" />
                                                    <span>Day {Math.floor((mem.timestamp || 0) / 24) + 1}, {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][Math.floor(((mem.timestamp || 0) / 24) % 7)]} ({Math.floor(mem.timestamp || 0)}h)</span>
                                                    <span className="text-zinc-800">·</span>
                                                    <span className="text-indigo-400/60 uppercase font-bold tracking-tight">
                                                        {mem.action_taken === "overheard_room_event" ? "Observation" :
                                                            (mem.event || "").toLowerCase().startsWith("news:") ? "News" :
                                                                mem.action_taken?.startsWith("received_") ? "Social" : "Action"}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-zinc-300 leading-relaxed">
                                                    {mem.narrative || mem.event || mem.reason || "Observation recorded."}
                                                </p>
                                            </div>
                                        ))}

                                    {(char.memory || []).length === 0 && (
                                        <div className="py-12 flex flex-col items-center justify-center text-center">
                                            <Brain className="w-10 h-10 text-zinc-800 mb-3" />
                                            <p className="text-sm text-zinc-500 font-medium">Their mind is a blank slate.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === "beliefs" && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                                <div>
                                    <h3 className="text-sm font-semibold text-white mb-1">Belief System</h3>
                                    <p className="text-xs text-zinc-500">Internal truths and convictions distilled from memory and interactions.</p>
                                </div>

                                <div className="space-y-3">
                                    {Object.entries(char.beliefs || {}).map(([statement, certainty], idx) => (
                                        <div key={idx} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 group transition-all hover:border-indigo-500/30">
                                            <div className="flex items-start justify-between gap-4 mb-4">
                                                <div className="flex-1">
                                                    <textarea
                                                        className="bg-transparent border-none text-sm text-white focus:ring-0 w-full font-medium p-0 resize-none min-h-[40px]"
                                                        value={statement ?? ""}
                                                        onChange={(e) => {
                                                            const newBeliefs = { ...(char.beliefs || {}) };
                                                            delete newBeliefs[statement];
                                                            newBeliefs[e.target.value] = certainty;
                                                            onChange({ ...char, beliefs: newBeliefs });
                                                        }}
                                                    />
                                                </div>
                                                <button
                                                    onClick={() => {
                                                        const newBeliefs = { ...(char.beliefs || {}) };
                                                        delete newBeliefs[statement];
                                                        onChange({ ...char, beliefs: newBeliefs });
                                                    }}
                                                    className="p-1 rounded-md text-zinc-600 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>

                                            <div className="space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <div className={cn("w-2 h-2 rounded-full", certainty > 0.7 ? "bg-emerald-500" : certainty > 0.4 ? "bg-amber-500" : "bg-zinc-600")} />
                                                        <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Conviction / Certainty</span>
                                                    </div>
                                                    <span className={cn("text-xs font-mono font-bold", certainty > 0.7 ? "text-emerald-400" : certainty > 0.4 ? "text-amber-400" : "text-zinc-500")}>
                                                        {Math.round(certainty * 100)}%
                                                    </span>
                                                </div>
                                                <input
                                                    type="range"
                                                    min="0"
                                                    max="1"
                                                    step="0.01"
                                                    value={certainty}
                                                    onChange={(e) => {
                                                        const newBeliefs = { ...(char.beliefs || {}) };
                                                        newBeliefs[statement] = parseFloat(e.target.value);
                                                        onChange({ ...char, beliefs: newBeliefs });
                                                    }}
                                                    className="w-full accent-indigo-500 cursor-pointer h-1.5 bg-zinc-800 rounded-lg appearance-none"
                                                />
                                            </div>
                                        </div>
                                    ))}

                                    <button
                                        onClick={() => onChange({ ...char, beliefs: { ...(char.beliefs || {}), "New belief statement...": 0.5 } })}
                                        className="w-full py-4 rounded-xl border border-dashed border-zinc-800 text-zinc-500 text-xs font-medium hover:border-indigo-500/50 hover:text-indigo-400 hover:bg-indigo-500/[0.02] transition-all flex items-center justify-center gap-2"
                                    >
                                        <Plus className="w-4 h-4" /> Add New Conviction
                                    </button>
                                </div>
                            </div>
                        )}

                        {activeTab === "behavior" && (
                            <div className="space-y-8">
                                <div className="space-y-3">
                                    <Label>Behavioral Guidelines</Label>
                                    <div className="space-y-2">
                                        {(char.behavior_guidelines || []).map((g, idx) => (
                                            <div key={idx} className="group flex items-center gap-2">
                                                <InputField value={g} onChange={(e: any) => {
                                                    const next = [...(char.behavior_guidelines || [])];
                                                    next[idx] = e.target.value;
                                                    onChange({ ...char, behavior_guidelines: next });
                                                }} />
                                                <button onClick={() => {
                                                    onChange({ ...char, behavior_guidelines: (char.behavior_guidelines || []).filter((_, i) => i !== idx) });
                                                }} className="p-2 rounded-lg text-zinc-600 hover:text-rose-400 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-all">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                        <button onClick={() => onChange({ ...char, behavior_guidelines: [...(char.behavior_guidelines || []), ""] })} className="w-full py-2.5 border border-dashed border-zinc-800 hover:border-zinc-700 rounded-lg text-xs text-zinc-500 hover:text-white transition-all flex items-center justify-center gap-2">
                                            <Plus className="w-4 h-4" /> Add Guideline
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    <div className="space-y-3">
                                        <Label>Decision Context</Label>
                                        <div className="space-y-3">
                                            <div>
                                                <p className="text-xs text-zinc-500 mb-1">Primary Drive</p>
                                                <SelectField value={char.decision_context?.primary_drive || "goal"} onChange={(e: any) => onChange({ ...char, decision_context: { ...(char.decision_context || { primary_drive: "goal", secondary_drive: "needs" }), primary_drive: e.target.value } })}>
                                                    <option value="goal" style={optStyle}>Goal-Oriented</option>
                                                    <option value="needs" style={optStyle}>Need-Oriented</option>
                                                    <option value="social" style={optStyle}>Social-Oriented</option>
                                                </SelectField>
                                            </div>
                                            <div>
                                                <p className="text-xs text-zinc-500 mb-1">Secondary Drive</p>
                                                <SelectField value={char.decision_context?.secondary_drive || "needs"} onChange={(e: any) => onChange({ ...char, decision_context: { ...(char.decision_context || { primary_drive: "goal", secondary_drive: "needs" }), secondary_drive: e.target.value } })}>
                                                    <option value="goal" style={optStyle}>Goal-Oriented</option>
                                                    <option value="needs" style={optStyle}>Need-Oriented</option>
                                                    <option value="social" style={optStyle}>Social-Oriented</option>
                                                </SelectField>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <Label>Tone Rules</Label>
                                        <div className="space-y-3">
                                            {["low", "medium", "high"].map((level) => (
                                                <div key={level}>
                                                    <p className="text-xs text-zinc-500 mb-1 capitalize">{level} Closeness</p>
                                                    <InputField value={(char.relationship_score_rules as any)?.[level] || ""} onChange={(e: any) => onChange({ ...char, relationship_score_rules: { ...(char.relationship_score_rules || { low: "", medium: "", high: "" }), [level]: e.target.value } })} placeholder={`Tone when ${level} closeness...`} />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <Label>Primary Target</Label>
                                    <SelectField value={char.primary_target_id || ""} onChange={(e: any) => onChange({ ...char, primary_target_id: e.target.value })}>
                                        <option value="" style={optStyle}>No specific target</option>
                                        {availableCharacters.filter(c => String(c.id) !== String(char.id)).map(c => (
                                            <option key={String(c.id)} value={String(c.id)} style={optStyle}>{c.name} — {c.identity.occupation}</option>
                                        ))}
                                    </SelectField>
                                </div>

                                <div>
                                    <Label>Action Strategies (JSON)</Label>
                                    <textarea
                                        rows={8}
                                        value={JSON.stringify(char.action_strategies || {}, null, 2)}
                                        onChange={(e) => { try { onChange({ ...char, action_strategies: JSON.parse(e.target.value) }); } catch { } }}
                                        className="w-full bg-zinc-950 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500 rounded-lg p-4 font-mono text-xs text-indigo-300 focus:outline-none transition-all resize-none"
                                    />
                                </div>
                            </div>
                        )}

                        {activeTab === "relationships" && (
                            <div className="space-y-5">
                                <div className="flex items-center justify-between">
                                    <Label>Relationships</Label>
                                    <button onClick={addRelationship} className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/15 text-indigo-400 rounded-lg text-xs font-medium transition-all">
                                        <Plus className="w-3.5 h-3.5" /> Add
                                    </button>
                                </div>

                                {(char.relationships || []).length === 0 ? (
                                    <div className="py-12 flex flex-col items-center justify-center border border-dashed border-zinc-800 rounded-xl">
                                        <Heart className="w-8 h-8 text-zinc-700 mb-2" />
                                        <p className="text-sm text-zinc-600">No relationships</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {(char.relationships || []).map((rel: any) => {
                                            const target = availableCharacters.find(c => String(c.id) === rel.target_id);
                                            const targetName = target?.name || "Unknown";
                                            return (
                                                <div key={rel.target_id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2.5">
                                                            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 text-xs font-semibold">
                                                                {targetName.charAt(0)}
                                                            </div>
                                                            <span className="text-sm font-semibold text-white">{targetName}</span>
                                                        </div>
                                                        <button onClick={() => removeRelationship(rel.target_id)} className="p-1.5 rounded-lg text-zinc-600 hover:text-rose-400 hover:bg-rose-500/10 transition-all">
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-3">
                                                        <div>
                                                            <p className="text-xs text-zinc-500 mb-1">Relation Label</p>
                                                            <InputField value={rel.relation || ""} onChange={(e: any) => updateRelationship(rel.target_id, "relation", e.target.value)} />
                                                        </div>
                                                        <div>
                                                            <p className="text-xs text-zinc-500 mb-1">Logic Type</p>
                                                            <SelectField value={rel.relation_type || "none"} onChange={(e: any) => updateRelationship(rel.target_id, "relation_type", e.target.value)}>
                                                                <option value="none" style={optStyle}>None</option>
                                                                <option value="family" style={optStyle}>Family / Blood</option>
                                                                <option value="romantic" style={optStyle}>Romantic</option>
                                                                <option value="friend" style={optStyle}>Friendship</option>
                                                                <option value="rival" style={optStyle}>Rivalry</option>
                                                                <option value="work" style={optStyle}>Professional</option>
                                                            </SelectField>
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-zinc-500 mb-1">Interaction Style</p>
                                                        <TextArea rows={2} value={rel.interaction_style || ""} onChange={(e: any) => updateRelationship(rel.target_id, "interaction_style", e.target.value)} placeholder="How they speak to this person..." />
                                                    </div>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                                                        <div>
                                                            <div className="flex items-center justify-between mb-1">
                                                                <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Affection (General)</p>
                                                                <p className="text-xs font-semibold text-indigo-400 tabular-nums">{Math.round(rel.score * 100)}%</p>
                                                            </div>
                                                            <input type="range" min="0" max="1" step="0.05" value={rel.score} onChange={(e) => updateRelationship(rel.target_id, "score", parseFloat(e.target.value))} className="w-full accent-indigo-500" />
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center justify-between mb-1">
                                                                <p className="text-[10px] uppercase font-bold text-rose-500 tracking-wider">Attraction (Romantic)</p>
                                                                <p className="text-xs font-semibold text-rose-400 tabular-nums">{Math.round((rel.romance_score || 0) * 100)}%</p>
                                                            </div>
                                                            <input type="range" min="0" max="1" step="0.05" value={rel.romance_score || 0} onChange={(e) => updateRelationship(rel.target_id, "romance_score", parseFloat(e.target.value))} className="w-full accent-rose-500" />
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === "stats" && (
                            <div className="space-y-6">
                                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
                                    <Label>Cash Balance</Label>
                                    <div className="flex items-center gap-3 bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 mt-2">
                                        <DollarSign className="w-5 h-5 text-emerald-400" />
                                        <input
                                            type="number"
                                            value={char.finance.cash ?? 0}
                                            onChange={(e) => onChange({ ...char, finance: { cash: parseInt(e.target.value) || 0 } })}
                                            className="bg-transparent focus:outline-none text-white text-2xl font-semibold flex-1 tabular-nums"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Label>Condition & States</Label>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                                        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-center justify-between">
                                            <div>
                                                <span className="text-xs font-medium text-zinc-400">Fainted / Unconscious</span>
                                                <p className="text-[10px] text-zinc-500">NPC will not interact until recovery</p>
                                            </div>
                                            <button
                                                onClick={() => onChange({ ...char, current_state: { ...char.current_state, is_fainted: !char.current_state?.is_fainted } })}
                                                className={cn(
                                                    "w-11 h-6 rounded-full flex items-center px-0.5 transition-all duration-200",
                                                    char.current_state?.is_fainted ? "bg-rose-500" : "bg-zinc-800"
                                                )}
                                            >
                                                <div className={cn(
                                                    "w-5 h-5 rounded-full bg-white transition-all duration-200 shadow-sm",
                                                    char.current_state?.is_fainted ? "translate-x-5" : "translate-x-0"
                                                )} />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <Label>Needs</Label>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                                        {Object.entries(char.needs).map(([need, val]) => (
                                            <div key={need} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="text-xs font-medium text-zinc-400 capitalize">{need}</span>
                                                    <div className="flex items-center gap-2">
                                                        <input
                                                            type="number"
                                                            value={Math.round(val as number)}
                                                            onChange={(e) => onChange({ ...char, needs: { ...char.needs, [need]: parseFloat(e.target.value) || 0 } })}
                                                            className="w-12 bg-black/40 border border-zinc-800 rounded px-1.5 py-0.5 text-[10px] text-white focus:outline-none focus:border-indigo-500"
                                                        />
                                                        <span className="text-[10px] font-semibold text-white/40">%</span>
                                                    </div>
                                                </div>
                                                <input type="range" min="0" max="100" step="1" value={val as number} onChange={(e) => onChange({ ...char, needs: { ...char.needs, [need]: parseFloat(e.target.value) } })} className="w-full accent-indigo-500 cursor-pointer" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "inventory" && (
                            <div className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-sm font-semibold text-white mb-1">Character Inventory</h3>
                                        <p className="text-xs text-zinc-500">Items and resources carried by the character.</p>
                                    </div>
                                    <button
                                        onClick={() => {
                                            const newInv = { ...(char.inventory || {}) };
                                            const itemName = `Item_${Object.keys(newInv).length + 1}`;
                                            newInv[itemName] = { quantity: 1, effects: {} };
                                            onChange({ ...char, inventory: newInv });
                                        }}
                                        className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 rounded-lg text-xs font-bold transition-all uppercase tracking-wider"
                                    >
                                        <Plus className="w-3.5 h-3.5" /> Add Item
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 gap-4">
                                    {Object.entries(char.inventory || {}).map(([name, item]: [string, any], idx) => (
                                        <div key={idx} className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 group transition-all hover:border-indigo-500/30">
                                            <div className="flex items-start justify-between gap-4 mb-4">
                                                <div className="flex-1 flex gap-3">
                                                    <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-500">
                                                        <Package className="w-5 h-5" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <input
                                                            className="bg-transparent border-none text-sm text-white font-semibold focus:ring-0 w-full p-0"
                                                            value={name}
                                                            onChange={(e) => {
                                                                const newInv = { ...(char.inventory || {}) };
                                                                const oldItem = newInv[name];
                                                                delete newInv[name];
                                                                newInv[e.target.value] = oldItem;
                                                                onChange({ ...char, inventory: newInv });
                                                            }}
                                                            placeholder="Item Name"
                                                        />
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <span className="text-[10px] text-zinc-500 uppercase font-bold">Qty:</span>
                                                            <input
                                                                type="number"
                                                                className="bg-black/20 border-none text-[10px] text-indigo-400 font-bold focus:ring-0 w-12 p-0"
                                                                value={item.quantity || 0}
                                                                onChange={(e) => {
                                                                    const newInv = { ...(char.inventory || {}) };
                                                                    newInv[name] = { ...item, quantity: parseInt(e.target.value) || 0 };
                                                                    onChange({ ...char, inventory: newInv });
                                                                }}
                                                            />
                                                            <button
                                                                onClick={() => {
                                                                    const newInv = { ...(char.inventory || {}) };
                                                                    newInv[name] = { ...item, is_hidden: !item.is_hidden };
                                                                    onChange({ ...char, inventory: newInv });
                                                                }}
                                                                className={cn(
                                                                    "flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase transition-all",
                                                                    item.is_hidden ? "bg-amber-500/10 text-amber-500" : "bg-zinc-800 text-zinc-500"
                                                                )}
                                                                title={item.is_hidden ? "Hidden from others" : "Visible to others"}
                                                            >
                                                                {item.is_hidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                                                                {item.is_hidden ? "Hidden" : "Public"}
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => {
                                                        const newInv = { ...(char.inventory || {}) };
                                                        delete newInv[name];
                                                        onChange({ ...char, inventory: newInv });
                                                    }}
                                                    className="p-1.5 rounded-lg text-zinc-600 hover:text-rose-400 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-all"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>

                                            <div className="space-y-3 pt-3 border-t border-zinc-800/50">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Effects</span>
                                                    <button
                                                        onClick={() => {
                                                            const newInv = { ...(char.inventory || {}) };
                                                            const effects = { ...(item.effects || {}) };
                                                            effects["health"] = 10;
                                                            newInv[name] = { ...item, effects };
                                                            onChange({ ...char, inventory: newInv });
                                                        }}
                                                        className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold"
                                                    >
                                                        + Add Effect
                                                    </button>
                                                </div>
                                                <div className="grid grid-cols-2 gap-2">
                                                    {Object.entries(item.effects || {}).map(([stat, val]: [string, any], eIdx) => (
                                                        <div key={eIdx} className="flex items-center gap-2 bg-black/20 rounded-md px-2 py-1">
                                                            <select
                                                                className="bg-transparent border-none text-[10px] text-zinc-400 focus:ring-0 p-0"
                                                                value={stat}
                                                                onChange={(e) => {
                                                                    const newInv = { ...(char.inventory || {}) };
                                                                    const effects = { ...(item.effects || {}) };
                                                                    const oldVal = effects[stat];
                                                                    delete effects[stat];
                                                                    effects[e.target.value] = oldVal;
                                                                    newInv[name] = { ...item, effects };
                                                                    onChange({ ...char, inventory: newInv });
                                                                }}
                                                            >
                                                                <option value="health" style={optStyle}>Health</option>
                                                                <option value="hunger" style={optStyle}>Hunger</option>
                                                                <option value="energy" style={optStyle}>Energy</option>
                                                                <option value="stress" style={optStyle}>Stress</option>
                                                                <option value="cash" style={optStyle}>Cash</option>
                                                            </select>
                                                            <input
                                                                type="number"
                                                                className="bg-transparent border-none text-[10px] text-white font-bold focus:ring-0 w-8 p-0 text-right"
                                                                value={val}
                                                                onChange={(e) => {
                                                                    const newInv = { ...(char.inventory || {}) };
                                                                    const effects = { ...(item.effects || {}) };
                                                                    effects[stat] = parseInt(e.target.value) || 0;
                                                                    newInv[name] = { ...item, effects };
                                                                    onChange({ ...char, inventory: newInv });
                                                                }}
                                                            />
                                                            <button
                                                                onClick={() => {
                                                                    const newInv = { ...(char.inventory || {}) };
                                                                    const effects = { ...(item.effects || {}) };
                                                                    delete effects[stat];
                                                                    newInv[name] = { ...item, effects };
                                                                    onChange({ ...char, inventory: newInv });
                                                                }}
                                                                className="text-zinc-600 hover:text-rose-400"
                                                            >
                                                                <X className="w-3 h-3" />
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    {Object.keys(char.inventory || {}).length === 0 && (
                                        <div className="py-12 flex flex-col items-center justify-center border border-dashed border-zinc-800 rounded-xl text-center">
                                            <Package className="w-10 h-10 text-zinc-800 mb-3" />
                                            <p className="text-sm text-zinc-500">Inventory is empty.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === "factions" && (
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-sm font-semibold text-white mb-1">Societies & Factions</h3>
                                    <p className="text-xs text-zinc-500">Hidden group memberships and shared secret lore.</p>
                                </div>

                                <div className="grid grid-cols-1 gap-3">
                                    {factions.map(faction => {
                                        const isMember = faction.members.includes(String(char.id));
                                        return (
                                            <div key={faction.id} className={cn(
                                                "p-4 rounded-xl border transition-all flex items-center justify-between group",
                                                isMember ? "bg-indigo-500/5 border-indigo-500/20" : "bg-zinc-900/50 border-zinc-800"
                                            )}>
                                                <div className="flex items-center gap-4">
                                                    <div className={cn(
                                                        "w-10 h-10 rounded-lg flex items-center justify-center transition-colors",
                                                        isMember ? "bg-indigo-500 text-white" : "bg-zinc-800 text-zinc-500"
                                                    )}>
                                                        <Shield className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-sm font-semibold text-white">{faction.name}</span>
                                                            {faction.is_secret && <EyeOff className="w-3 h-3 text-rose-400" />}
                                                        </div>
                                                        <p className="text-[11px] text-zinc-500 line-clamp-1 max-w-[300px]">{faction.description}</p>
                                                    </div>
                                                </div>

                                                <button
                                                    onClick={async () => {
                                                        const newMembers = isMember
                                                            ? faction.members.filter(m => m !== String(char.id))
                                                            : [...faction.members, String(char.id)];

                                                        try {
                                                            const res = await fetch(`${API_BASE}/factions/${faction.id}`, {
                                                                method: "PATCH",
                                                                headers: { "Content-Type": "application/json" },
                                                                body: JSON.stringify({ members: newMembers })
                                                            });
                                                            if (res.ok && onRefresh) onRefresh();
                                                        } catch (e) { console.error(e); }
                                                    }}
                                                    className={cn(
                                                        "px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all border",
                                                        isMember
                                                            ? "bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/20"
                                                            : "bg-indigo-500/10 text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/20"
                                                    )}
                                                >
                                                    {isMember ? "Leave Society" : "Induct Character"}
                                                </button>
                                            </div>
                                        );
                                    })}

                                    {factions.length === 0 && (
                                        <div className="py-12 flex flex-col items-center justify-center border border-dashed border-zinc-800 rounded-xl text-center">
                                            <Shield className="w-10 h-10 text-zinc-800 mb-3" />
                                            <p className="text-sm text-zinc-500">No societies defined in this world yet.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === "danger" && (
                            <div className="space-y-4">
                                <div className="bg-zinc-900 border border-amber-500/20 rounded-xl p-5 flex items-start justify-between gap-5">
                                    <div>
                                        <p className="text-sm font-semibold text-amber-300 mb-1">Clear Memory</p>
                                        <p className="text-xs text-zinc-400 leading-relaxed">Wipes all stored experiences and memories from this character.</p>
                                    </div>
                                    <button onClick={onClearMemory} className="flex-shrink-0 px-4 py-2 bg-amber-500/10 hover:bg-amber-500 text-amber-400 hover:text-white border border-amber-500/20 hover:border-amber-500 rounded-lg text-xs font-medium transition-all">
                                        Clear
                                    </button>
                                </div>

                                <div className="bg-zinc-900 border border-rose-500/20 rounded-xl p-5 flex items-start justify-between gap-5">
                                    <div>
                                        <p className="text-sm font-semibold text-rose-400 mb-1">Delete Character</p>
                                        <p className="text-xs text-zinc-400 leading-relaxed">Permanently removes this character from the simulation. This cannot be undone.</p>
                                    </div>
                                    <button onClick={() => setIsDeleting(true)} className="flex-shrink-0 px-4 py-2 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/20 hover:border-rose-500 rounded-lg text-xs font-medium transition-all">
                                        Delete
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <footer className="px-4 md:px-6 py-3 border-t border-zinc-800 flex items-center justify-end gap-3 flex-shrink-0 bg-[#0c0c0e]">
                        <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-400 hover:text-white transition-colors">
                            Cancel
                        </button>
                        <button
                            onClick={async () => {
                                await onSave(char);
                                onClose();
                            }}
                            className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-all"
                        >
                            <Save className="w-4 h-4" />
                            Save Changes
                        </button>
                    </footer>
                </section>
            </div>
        </div>
    );
};