import React, { useState } from "react";
import { MapPin, Plus, Trash2, Edit2, X, Sparkles, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { API_BASE, getImageUrl } from "../constants";

interface Location {
    id: string;
    name: string;
    description: string;
    type: string;
    image_url?: string;
    owner_id?: string;
    allowed_entry_ids?: string[];
}

interface LocationManagerProps {
    locations: Location[];
    storyId: string | number;
    onAdd: (location: Omit<Location, "id">) => void;
    onUpdate: (id: string, updates: Partial<Location>) => void;
    onDelete: (id: string) => void;
    onOpenLocation: (id: string | number) => void;
    characters?: any[];
}

const LOCATION_TYPES = [
    { value: "indoor", label: "Indoor" },
    { value: "outdoor", label: "Outdoor" },
    { value: "public", label: "Public Space" },
    { value: "private", label: "Private Residence" },
    { value: "transit", label: "Transit Hub" },
];

export const LocationManager: React.FC<LocationManagerProps> = ({
    locations,
    storyId,
    onAdd,
    onUpdate,
    onDelete,
    onOpenLocation,
    characters = []
}) => {
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState<Partial<Location>>({});
    const [generatingIds, setGeneratingIds] = useState<Set<string>>(new Set());

    const resetForm = () => {
        setFormData({});
        setIsAdding(false);
        setEditingId(null);
    };

    const handleAdd = () => {
        if (!formData.name?.trim()) return;
        onAdd({
            name: formData.name.trim(),
            description: formData.description?.trim() || "",
            type: formData.type || "indoor",
            owner_id: formData.owner_id,
            allowed_entry_ids: formData.allowed_entry_ids || []
        } as any);
        resetForm();
    };

    const handleUpdate = (id: string) => {
        if (!formData.name?.trim()) return;
        onUpdate(id, {
            name: formData.name.trim(),
            description: formData.description?.trim() || "",
            type: formData.type || "indoor",
            owner_id: formData.owner_id,
            allowed_entry_ids: formData.allowed_entry_ids || []
        });
        resetForm();
    };

    const handleGenerateImage = async (locId: string) => {
        setGeneratingIds(prev => new Set(prev).add(locId));
        try {
            const res = await fetch(`${API_BASE}/simulation/location/${storyId}/${locId}/generate-image`, {
                method: "POST"
            });
            if (res.ok) {
                const data = await res.json();
                onUpdate(locId, { image_url: data.image_url });
            }
        } catch (e) {
            console.error("Failed to generate location image:", e);
        } finally {
            setGeneratingIds(prev => {
                const next = new Set(prev);
                next.delete(locId);
                return next;
            });
        }
    };

    const startEditing = (loc: Location) => {
        setEditingId(loc.id);
        setFormData(loc);
        setIsAdding(false);
    };

    const inputClasses = "w-full bg-white/[0.03] border border-white/5 rounded-md px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-white/10 transition-all";

    return (
        <div className="flex h-full flex-col bg-[#0a0a0b] text-zinc-300">

            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/5 px-6 py-4">
                <div>
                    <h2 className="text-sm font-medium text-zinc-100">Locations</h2>
                    <p className="text-xs text-zinc-500 mt-0.5">Define the world your characters inhabit</p>
                </div>
                <button
                    onClick={() => {
                        setIsAdding(true);
                        setEditingId(null);
                        setFormData({ type: "indoor" });
                    }}
                    className="flex items-center gap-2 px-3 py-1.5 bg-white/[0.05] hover:bg-white/[0.08] text-zinc-400 hover:text-zinc-200 text-xs font-medium rounded-md transition-colors border border-white/5"
                >
                    <Plus className="w-3.5 h-3.5" />
                    Add Location
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
                <div className="mx-auto p-6 space-y-6">

                    {/* Add Form */}
                    {isAdding && (
                        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-5 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">Name</label>
                                    <input
                                        autoFocus
                                        className={inputClasses}
                                        placeholder="The Crimson Spire"
                                        value={formData.name || ""}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        onKeyDown={e => e.key === 'Enter' && handleAdd()}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">Type</label>
                                    <select
                                        className={cn(inputClasses, "cursor-pointer")}
                                        value={formData.type || "indoor"}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                    >
                                        {LOCATION_TYPES.map(t => (
                                            <option key={t.value} value={t.value} className="bg-zinc-900">{t.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">Description</label>
                                    <input
                                        className={inputClasses}
                                        placeholder="Brief description..."
                                        value={formData.description || ""}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        onKeyDown={e => e.key === 'Enter' && handleAdd()}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">Owner (Private Residence)</label>
                                    <select
                                        className={cn(inputClasses, "cursor-pointer")}
                                        value={formData.owner_id || ""}
                                        onChange={(e) => setFormData({ ...formData, owner_id: e.target.value || undefined })}
                                    >
                                        <option value="" className="bg-zinc-900">None (Public Space)</option>
                                        {characters.map(c => (
                                            <option key={c.id} value={c.id} className="bg-zinc-900">{c.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">Allowed Entry (Restricted Access)</label>
                                    <div className="flex flex-wrap gap-2 p-2 bg-white/[0.01] border border-white/5 rounded-md max-h-24 overflow-y-auto">
                                        {characters.map(c => {
                                            const isChecked = (formData.allowed_entry_ids || []).includes(String(c.id));
                                            return (
                                                <label key={c.id} className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        checked={isChecked}
                                                        onChange={(e) => {
                                                            const current = formData.allowed_entry_ids || [];
                                                            const next = e.target.checked
                                                                ? [...current, String(c.id)]
                                                                : current.filter(id => id !== String(c.id));
                                                            setFormData({ ...formData, allowed_entry_ids: next });
                                                        }}
                                                        className="rounded border-white/10 bg-black/40 text-indigo-500 focus:ring-0 focus:ring-offset-0"
                                                    />
                                                    {c.name}
                                                </label>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button onClick={resetForm} className="px-3 py-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors">
                                    Cancel
                                </button>
                                <button onClick={handleAdd} className="px-3 py-1.5 bg-zinc-100 hover:bg-white text-black text-xs font-medium rounded-md transition-colors">
                                    Create
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Locations Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {locations.map((loc) => {
                            const owner = characters.find(c => String(c.id) === String(loc.owner_id));
                            return (
                                <div
                                    key={loc.id}
                                    className="group rounded-lg border border-white/5 bg-white/[0.02] overflow-hidden transition-colors hover:bg-white/[0.04]"
                                >
                                {editingId === loc.id ? (
                                    /* Edit Mode */
                                    <div className="p-4 space-y-4">
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">Name</label>
                                            <input
                                                autoFocus
                                                className={inputClasses}
                                                value={formData.name || ""}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                onKeyDown={e => e.key === 'Enter' && handleUpdate(loc.id)}
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">Type</label>
                                            <select
                                                className={cn(inputClasses, "cursor-pointer")}
                                                value={formData.type || "indoor"}
                                                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                            >
                                                {LOCATION_TYPES.map(t => (
                                                    <option key={t.value} value={t.value} className="bg-zinc-900">{t.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">Description</label>
                                            <textarea
                                                className={cn(inputClasses, "h-20 resize-none")}
                                                value={formData.description || ""}
                                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">Owner (Private Residence)</label>
                                            <select
                                                className={cn(inputClasses, "cursor-pointer")}
                                                value={formData.owner_id || ""}
                                                onChange={(e) => setFormData({ ...formData, owner_id: e.target.value || undefined })}
                                            >
                                                <option value="" className="bg-zinc-900">None (Public Space)</option>
                                                {characters.map(c => (
                                                    <option key={c.id} value={c.id} className="bg-zinc-900">{c.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">Allowed Entry (Restricted Access)</label>
                                            <div className="flex flex-wrap gap-2 p-2 bg-white/[0.01] border border-white/5 rounded-md max-h-24 overflow-y-auto">
                                                {characters.map(c => {
                                                    const isChecked = (formData.allowed_entry_ids || []).includes(String(c.id));
                                                    return (
                                                        <label key={c.id} className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer">
                                                            <input
                                                                type="checkbox"
                                                                checked={isChecked}
                                                                onChange={(e) => {
                                                                    const current = formData.allowed_entry_ids || [];
                                                                    const next = e.target.checked
                                                                        ? [...current, String(c.id)]
                                                                        : current.filter(id => id !== String(c.id));
                                                                    setFormData({ ...formData, allowed_entry_ids: next });
                                                                }}
                                                                className="rounded border-white/10 bg-black/40 text-indigo-500 focus:ring-0 focus:ring-offset-0"
                                                            />
                                                            {c.name}
                                                        </label>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                        <div className="flex justify-end gap-2 pt-2">
                                            <button onClick={resetForm} className="px-3 py-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors">
                                                Cancel
                                            </button>
                                            <button onClick={() => handleUpdate(loc.id)} className="px-3 py-1.5 bg-zinc-100 hover:bg-white text-black text-xs font-medium rounded-md transition-colors">
                                                Save
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    /* View Mode */
                                    <div 
                                        className="cursor-pointer h-full"
                                        onClick={() => onOpenLocation(loc.id)}
                                    >
                                        <div className="relative aspect-[16/9] bg-zinc-900 overflow-hidden">
                                            {loc.image_url ? (
                                                <img
                                                    src={getImageUrl(loc.image_url)}
                                                    alt={loc.name}
                                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-zinc-700">
                                                    <MapPin className="w-6 h-6" />
                                                </div>
                                            )}

                                            {/* Generation Overlay */}
                                            <div className={cn(
                                                "absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center transition-opacity",
                                                generatingIds.has(loc.id) ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                                            )}>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleGenerateImage(loc.id);
                                                    }}
                                                    disabled={generatingIds.has(loc.id)}
                                                    className="px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 border border-white/10 text-white text-xs font-medium flex items-center gap-2 transition-all disabled:cursor-not-allowed"
                                                >
                                                    {generatingIds.has(loc.id) ? (
                                                        <RefreshCw className="w-3 h-3 animate-spin" />
                                                    ) : (
                                                        <Sparkles className="w-3 h-3" />
                                                    )}
                                                    {generatingIds.has(loc.id) ? "Generating..." : loc.image_url ? "Regenerate" : "Generate"}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="p-4 space-y-3">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0 flex-1">
                                                    <h3 className="text-sm font-medium text-zinc-200 truncate">{loc.name}</h3>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider capitalize">
                                                            {loc.type}
                                                        </span>
                                                        {owner && (
                                                            <>
                                                                <span className="text-zinc-700 text-[10px]">·</span>
                                                                <span className="text-[10px] text-amber-500 font-medium truncate">
                                                                    Owner: {owner.name}
                                                                </span>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            startEditing(loc);
                                                        }}
                                                        className="p-1.5 rounded-md hover:bg-white/5 text-zinc-500 hover:text-zinc-200 transition-colors"
                                                    >
                                                        <Edit2 className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onDelete(loc.id);
                                                        }}
                                                        className="p-1.5 rounded-md hover:bg-red-500/10 text-zinc-500 hover:text-red-400 transition-colors"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </div>
                                            <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed min-h-[32px]">
                                                {loc.description || "No description"}
                                            </p>

                                            {/* Characters Present */}
                                            {characters.some(c => c.current_state?.location_id === loc.id) && (
                                                <div className="flex flex-wrap gap-1.5 pt-1">
                                                    {characters
                                                        .filter(c => c.current_state?.location_id === loc.id)
                                                        .map(c => (
                                                            <div 
                                                                key={c.id} 
                                                                className="relative group/avatar"
                                                                title={c.name}
                                                            >
                                                                <div className="w-6 h-6 rounded-full border border-white/10 overflow-hidden bg-zinc-800">
                                                                    {(c.avatar || c.image_url) ? (
                                                                        <img src={getImageUrl(c.avatar || c.image_url)} className="w-full h-full object-cover" alt={c.name} />
                                                                    ) : (
                                                                        <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-zinc-500">
                                                                            {c.name?.charAt(0)}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-zinc-900 border border-white/10 rounded text-[10px] whitespace-nowrap opacity-0 group-hover/avatar:opacity-100 transition-opacity pointer-events-none z-10">
                                                                    {c.name}
                                                                </div>
                                                            </div>
                                                        ))
                                                    }
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )})}
                    </div>

                    {/* Empty State */}
                    {locations.length === 0 && !isAdding && (
                        <div className="flex flex-col items-center justify-center py-24 text-center">
                            <div className="w-12 h-12 rounded-full bg-white/[0.03] border border-white/5 flex items-center justify-center mb-4">
                                <MapPin className="w-5 h-5 text-zinc-700" />
                            </div>
                            <h3 className="text-sm font-medium text-zinc-400 mb-1">No locations yet</h3>
                            <p className="text-xs text-zinc-600 max-w-xs mb-6">
                                Create locations to build the world your characters will explore.
                            </p>
                            <button
                                onClick={() => {
                                    setIsAdding(true);
                                    setFormData({ type: "indoor" });
                                }}
                                className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.08] text-zinc-400 hover:text-zinc-200 text-xs font-medium rounded-md transition-colors border border-white/5"
                            >
                                Add Location
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};