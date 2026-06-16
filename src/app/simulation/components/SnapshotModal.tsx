import React, { useState, useEffect } from "react";
import { Camera, Trash2, RotateCcw, X, Clock, Loader2, Plus } from "lucide-react";

const cn = (...classes: any[]) => classes.filter(Boolean).join(" ");

export const SnapshotModal = ({
    isOpen,
    onClose,
    snapshots,
    isLoading,
    onCreate,
    onRestore,
    onDelete
}: {
    isOpen: boolean;
    onClose: () => void;
    snapshots: any[];
    isLoading: boolean;
    onCreate: (name: string) => Promise<boolean>;
    onRestore: (id: string) => Promise<boolean>;
    onDelete: (id: string) => Promise<boolean>;
}) => {
    const [newName, setNewName] = useState("");
    const [isCreating, setIsCreating] = useState(false);

    if (!isOpen) return null;

    const handleCreate = async () => {
        if (!newName.trim()) return;
        setIsCreating(true);
        const success = await onCreate(newName);
        if (success) {
            setNewName("");
            setIsCreating(false);
        } else {
            setIsCreating(false);
        }
    };

    const formatDate = (dateStr: string) => {
        const d = new Date(dateStr);
        return d.toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
            
            <div className="relative w-full max-w-2xl bg-[#0c0c0e] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-in fade-in zoom-in duration-200">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-white/5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                            <Camera className="w-5 h-5 text-indigo-400" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">Story Snapshots</h2>
                            <p className="text-xs text-white/40">Capture and restore world states</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-white/5 transition-colors">
                        <X className="w-5 h-5 text-white/40" />
                    </button>
                </div>

                {/* Create Section */}
                <div className="p-4 md:p-6 bg-white/[0.02] border-b border-white/5">
                    <div className="flex flex-col sm:flex-row gap-3">
                        <input
                            type="text"
                            placeholder="Snapshot name (e.g., 'Before the Big Battle')"
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                            className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all"
                        />
                        <button
                            onClick={handleCreate}
                            disabled={isCreating || !newName.trim()}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-indigo-500/20"
                        >
                            {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                            Capture
                        </button>
                    </div>
                </div>

                {/* List Section */}
                <div className="flex-1 overflow-y-auto p-6 space-y-3 custom-scrollbar">
                    {isLoading ? (
                        <div className="py-20 flex flex-col items-center justify-center text-white/20">
                            <Loader2 className="w-8 h-8 animate-spin mb-4" />
                            <p className="text-sm">Loading snapshots...</p>
                        </div>
                    ) : snapshots.length > 0 ? (
                        snapshots.map((s) => (
                            <div key={s._id} className="group relative bg-white/[0.03] hover:bg-white/[0.05] border border-white/5 hover:border-white/10 rounded-xl p-4 transition-all duration-200">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1 min-w-0 pr-4">
                                        <h3 className="text-sm font-semibold text-white/90 mb-1 truncate">{s.name}</h3>
                                        <div className="flex items-center gap-3 text-[10px] text-white/30 font-mono">
                                            <div className="flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                {formatDate(s.created_at)}
                                            </div>
                                            <span className="text-white/10">•</span>
                                            <span>Story ID: {s.story_id}</span>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => onRestore(s._id)}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all"
                                        >
                                            <RotateCcw className="w-3 h-3" />
                                            Restore
                                        </button>
                                        <button
                                            onClick={() => onDelete(s._id)}
                                            className="p-1.5 text-white/20 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="py-20 flex flex-col items-center justify-center text-center px-10">
                            <div className="w-16 h-16 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-center mb-6">
                                <Camera className="w-8 h-8 text-white/10" />
                            </div>
                            <h3 className="text-white/80 font-semibold mb-2">No snapshots found</h3>
                            <p className="text-xs text-white/30 leading-relaxed max-w-[240px]">
                                Take a snapshot of your story to save its current state. You can revert back anytime.
                            </p>
                        </div>
                    )}
                </div>

                <div className="p-6 bg-indigo-500/5 border-t border-indigo-500/10">
                    <p className="text-[10px] text-indigo-400/60 leading-relaxed italic text-center">
                        Note: Restoring a snapshot will overwrite all current characters, memories, and world progress for this story.
                    </p>
                </div>
            </div>
        </div>
    );
};
