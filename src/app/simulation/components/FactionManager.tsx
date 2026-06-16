import React, { useState } from "react";
import {
    Users,
    Shield,
    Eye,
    EyeOff,
    Plus,
    Trash2,
    ChevronRight,
    ScrollText,
    Target,
    X,
    Save,
    Crown,
    BookMarked
} from "lucide-react";
import { Faction, Character } from "../types";
import { API_BASE, sameId } from "../constants";

const cn = (...classes: Array<string | false | undefined>) =>
    classes.filter(Boolean).join(" ");

interface FactionManagerProps {
    storyId: string | number;
    factions: Faction[];
    characters: Character[];
    onRefresh: () => void;
}

export const FactionManager = ({ storyId, factions, characters, onRefresh }: FactionManagerProps) => {
    const [selectedFaction, setSelectedFaction] = useState<Faction | null>(null);
    const [isCreating, setIsCreating] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [formData, setFormData] = useState<Partial<Faction>>({});

    const handleCreate = async () => {
        try {
            const res = await fetch(`${API_BASE}/factions/${storyId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                setIsCreating(false);
                setFormData({});
                onRefresh();
            }
        } catch (e) { console.error(e); }
    };

    const handleUpdate = async () => {
        if (!selectedFaction) return;
        try {
            const res = await fetch(`${API_BASE}/factions/${selectedFaction.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                setEditMode(false);
                onRefresh();
                setSelectedFaction({ ...selectedFaction, ...formData } as Faction);
            }
        } catch (e) { console.error(e); }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Disband this faction?")) return;
        try {
            const res = await fetch(`${API_BASE}/factions/${id}`, { method: "DELETE" });
            if (res.ok) {
                setSelectedFaction(null);
                onRefresh();
            }
        } catch (e) { console.error(e); }
    };

    const availableCharacters = characters.filter(c =>
        !formData.members?.some(m => sameId(m, c.id))
    );

    return (
        <div className="flex h-full bg-[#0a0a0b] text-zinc-300">
            {/* Sidebar */}
            <div className="w-72 border-r border-white/5 flex flex-col bg-[#09090a]">
                <div className="p-5 border-b border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="p-1.5 rounded-lg bg-white/5">
                            <Shield className="w-4 h-4 text-zinc-400" />
                        </div>
                        <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Factions</span>
                    </div>
                    <button
                        onClick={() => {
                            setIsCreating(true);
                            setSelectedFaction(null);
                            setFormData({ members: [], lore: [], goals: [], is_secret: false });
                        }}
                        className="p-2 rounded-lg hover:bg-white/5 text-zinc-500 hover:text-zinc-200 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-1">
                    {factions.map(faction => (
                        <button
                            key={faction.id}
                            onClick={() => {
                                setSelectedFaction(faction);
                                setFormData(faction);
                                setEditMode(false);
                                setIsCreating(false);
                            }}
                            className={cn(
                                "w-full flex items-center gap-3 p-3 rounded-lg transition-all text-left group",
                                sameId(selectedFaction?.id, faction.id)
                                    ? "bg-white/[0.06] text-zinc-100"
                                    : "hover:bg-white/[0.03] text-zinc-500 hover:text-zinc-300"
                            )}
                        >
                            <div className={cn(
                                "w-8 h-8 rounded-md flex items-center justify-center text-xs font-medium transition-colors",
                                sameId(selectedFaction?.id, faction.id)
                                    ? "bg-zinc-700 text-zinc-200"
                                    : "bg-white/[0.04] text-zinc-600 group-hover:text-zinc-400"
                            )}>
                                {faction.name[0]}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                    <span className="text-sm font-medium truncate">{faction.name}</span>
                                    {faction.is_secret && (
                                        <EyeOff className="w-3 h-3 text-zinc-600" />
                                    )}
                                </div>
                                <span className="text-[10px] text-zinc-600">
                                    {faction.members.length} members
                                </span>
                            </div>
                            <ChevronRight className={cn(
                                "w-4 h-4 transition-all",
                                sameId(selectedFaction?.id, faction.id)
                                    ? "text-zinc-400 opacity-100"
                                    : "opacity-0 group-hover:opacity-50"
                            )} />
                        </button>
                    ))}

                    {factions.length === 0 && (
                        <div className="py-12 text-center">
                            <p className="text-xs text-zinc-700">No factions yet</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {!selectedFaction && !isCreating ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                        <div className="w-16 h-16 rounded-full bg-white/[0.03] border border-white/5 flex items-center justify-center mb-6">
                            <Users className="w-6 h-6 text-zinc-700" />
                        </div>
                        <h3 className="text-lg font-medium text-zinc-400 mb-2">Select a faction</h3>
                        <p className="text-sm text-zinc-600 max-w-sm mb-8">
                            View details, manage members, and edit secret lore
                        </p>
                        <button
                            onClick={() => {
                                setIsCreating(true);
                                setFormData({ members: [], lore: [], goals: [], is_secret: false });
                            }}
                            className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.08] text-zinc-400 hover:text-zinc-200 text-sm rounded-lg transition-colors border border-white/5"
                        >
                            Create New Faction
                        </button>
                    </div>
                ) : (
                    <div className="flex-1 overflow-y-auto">
                        <div className="max-w-3xl mx-auto p-8 space-y-8">

                            {/* Header */}
                            <div className="space-y-6">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1 space-y-4">
                                        {editMode || isCreating ? (
                                            <input
                                                value={formData.name || ""}
                                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                                placeholder="Faction Name"
                                                className="w-full bg-transparent text-3xl font-semibold text-zinc-100 placeholder:text-zinc-800 focus:outline-none border-b border-transparent focus:border-white/10 pb-2 transition-colors"
                                            />
                                        ) : (
                                            <h1 className="text-3xl font-semibold text-zinc-100">{selectedFaction?.name}</h1>
                                        )}

                                        {editMode || isCreating ? (
                                            <textarea
                                                value={formData.description || ""}
                                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                                placeholder="Description..."
                                                className="w-full bg-white/[0.03] rounded-lg p-3 text-sm text-zinc-300 placeholder:text-zinc-700 focus:outline-none focus:ring-1 focus:ring-white/10 resize-none h-24"
                                            />
                                        ) : (
                                            <p className="text-sm text-zinc-500 leading-relaxed">
                                                {selectedFaction?.description || "No description"}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {isCreating ? (
                                            <>
                                                <button
                                                    onClick={() => setIsCreating(false)}
                                                    className="px-4 py-2 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={handleCreate}
                                                    className="px-4 py-2 bg-zinc-100 hover:bg-white text-black text-xs font-medium rounded-lg transition-colors"
                                                >
                                                    Create
                                                </button>
                                            </>
                                        ) : editMode ? (
                                            <>
                                                <button
                                                    onClick={() => setEditMode(false)}
                                                    className="px-4 py-2 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={handleUpdate}
                                                    className="px-4 py-2 bg-zinc-100 hover:bg-white text-black text-xs font-medium rounded-lg transition-colors flex items-center gap-2"
                                                >
                                                    <Save className="w-3.5 h-3.5" />
                                                    Save
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button
                                                    onClick={() => setEditMode(true)}
                                                    className="px-4 py-2 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(selectedFaction!.id)}
                                                    className="p-2 text-zinc-600 hover:text-red-400 transition-colors"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>

                                {/* Privacy Badge */}
                                <div className="flex items-center gap-3">
                                    <button
                                        disabled={!editMode && !isCreating}
                                        onClick={() => setFormData({ ...formData, is_secret: !formData.is_secret })}
                                        className={cn(
                                            "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all border",
                                            formData.is_secret
                                                ? "bg-zinc-900/50 border-zinc-800 text-zinc-500"
                                                : "bg-zinc-900/50 border-zinc-800 text-zinc-500",
                                            (editMode || isCreating) && "hover:border-zinc-700 cursor-pointer"
                                        )}
                                    >
                                        {formData.is_secret ? (
                                            <><EyeOff className="w-3 h-3" /> Secret</>
                                        ) : (
                                            <><Eye className="w-3 h-3" /> Public</>
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Members Section */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-xs font-medium text-zinc-600 uppercase tracking-wider flex items-center gap-2">
                                        <Users className="w-3.5 h-3.5" />
                                        Members
                                    </h3>
                                    {(editMode || isCreating) && availableCharacters.length > 0 && (
                                        <select
                                            onChange={(e) => {
                                                if (e.target.value) {
                                                    setFormData({
                                                        ...formData,
                                                        members: [...(formData.members || []), e.target.value]
                                                    });
                                                    e.target.value = "";
                                                }
                                            }}
                                            className="bg-transparent text-xs text-zinc-500 border border-white/10 rounded px-2 py-1 focus:outline-none"
                                            value=""
                                        >
                                            <option value="">Add member...</option>
                                            {availableCharacters.map(c => (
                                                <option key={c.id} value={String(c.id)}>{c.name}</option>
                                            ))}
                                        </select>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                    {(formData.members || []).map(mid => {
                                        const char = characters.find(c => sameId(c.id, mid));
                                        return (
                                            <div
                                                key={mid}
                                                className="flex items-center gap-3 p-3 rounded-lg bg-white/[0.03] group"
                                            >
                                                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-medium text-zinc-400">
                                                    {char?.name?.[0] || "?"}
                                                </div>
                                                <span className="text-sm text-zinc-300 flex-1 truncate">
                                                    {char?.name || "Unknown"}
                                                </span>
                                                {(editMode || isCreating) && (
                                                    <button
                                                        onClick={() => setFormData({
                                                            ...formData,
                                                            members: formData.members?.filter(m => m !== mid)
                                                        })}
                                                        className="opacity-0 group-hover:opacity-100 p-1 text-zinc-600 hover:text-red-400 transition-all"
                                                    >
                                                        <X className="w-3.5 h-3.5" />
                                                    </button>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                                {(!formData.members || formData.members.length === 0) && (
                                    <p className="text-xs text-zinc-700 italic">No members</p>
                                )}
                            </div>

                            {/* Lore & Goals Grid */}
                            <div className="grid grid-cols-2 gap-8">
                                {/* Lore */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-xs font-medium text-zinc-600 uppercase tracking-wider flex items-center gap-2">
                                            <BookMarked className="w-3.5 h-3.5" />
                                            Lore
                                        </h3>
                                        {(editMode || isCreating) && (
                                            <button
                                                onClick={() => setFormData({ ...formData, lore: [...(formData.lore || []), ""] })}
                                                className="p-1 text-zinc-600 hover:text-zinc-300 transition-colors"
                                            >
                                                <Plus className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        {(formData.lore || []).map((lore, idx) => (
                                            <div key={idx} className="group relative">
                                                {editMode || isCreating ? (
                                                    <div className="flex gap-2">
                                                        <textarea
                                                            value={lore}
                                                            onChange={e => {
                                                                const newLore = [...(formData.lore || [])];
                                                                newLore[idx] = e.target.value;
                                                                setFormData({ ...formData, lore: newLore });
                                                            }}
                                                            className="flex-1 bg-white/[0.03] rounded-lg p-3 text-xs text-zinc-300 placeholder:text-zinc-700 focus:outline-none focus:ring-1 focus:ring-white/10 resize-none h-20"
                                                            placeholder="Secret knowledge..."
                                                        />
                                                        <button
                                                            onClick={() => setFormData({ ...formData, lore: formData.lore?.filter((_, i) => i !== idx) })}
                                                            className="self-start p-2 text-zinc-700 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="p-3 rounded-lg bg-white/[0.02] border-l-2 border-zinc-800 text-xs text-zinc-500 leading-relaxed">
                                                        {lore}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                        {(!formData.lore || formData.lore.length === 0) && (
                                            <p className="text-xs text-zinc-700 italic">No lore entries</p>
                                        )}
                                    </div>
                                </div>

                                {/* Goals */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-xs font-medium text-zinc-600 uppercase tracking-wider flex items-center gap-2">
                                            <Target className="w-3.5 h-3.5" />
                                            Goals
                                        </h3>
                                        {(editMode || isCreating) && (
                                            <button
                                                onClick={() => setFormData({ ...formData, goals: [...(formData.goals || []), ""] })}
                                                className="p-1 text-zinc-600 hover:text-zinc-300 transition-colors"
                                            >
                                                <Plus className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        {(formData.goals || []).map((goal, idx) => (
                                            <div key={idx} className="group relative">
                                                {editMode || isCreating ? (
                                                    <div className="flex gap-2">
                                                        <input
                                                            value={goal}
                                                            onChange={e => {
                                                                const newGoals = [...(formData.goals || [])];
                                                                newGoals[idx] = e.target.value;
                                                                setFormData({ ...formData, goals: newGoals });
                                                            }}
                                                            className="flex-1 bg-white/[0.03] rounded-lg px-3 py-2.5 text-xs text-zinc-300 placeholder:text-zinc-700 focus:outline-none focus:ring-1 focus:ring-white/10"
                                                            placeholder="Objective..."
                                                        />
                                                        <button
                                                            onClick={() => setFormData({ ...formData, goals: formData.goals?.filter((_, i) => i !== idx) })}
                                                            className="self-center p-2 text-zinc-700 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-white/[0.02]">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-zinc-700" />
                                                        <span className="text-xs text-zinc-400">{goal}</span>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                        {(!formData.goals || formData.goals.length === 0) && (
                                            <p className="text-xs text-zinc-700 italic">No goals set</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};