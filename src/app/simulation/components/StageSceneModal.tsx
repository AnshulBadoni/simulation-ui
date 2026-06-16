import React, { useState } from "react";
import { X, Sparkles, User, MapPin, Zap, AlertCircle } from "lucide-react";
import { Character } from "../types";
import { CharacterAvatar } from "./SharedUI";

const cn = (...c: any[]) => c.filter(Boolean).join(" ");

export const StageSceneModal = ({
    isOpen,
    onClose,
    characters,
    locations,
    onStage
}: {
    isOpen: boolean;
    onClose: () => void;
    characters: Character[];
    locations: any[];
    onStage: (data: { char_ids: string[]; location_id: string; situation: string }) => Promise<void>;
}) => {
    const [selectedChars, setSelectedChars] = useState<string[]>([]);
    const [selectedLoc, setSelectedLoc] = useState<string>("");
    const [situation, setSituation] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async () => {
        if (selectedChars.length < 1 || !selectedLoc || !situation) return;
        setIsSubmitting(true);
        try {
            await onStage({
                char_ids: selectedChars,
                location_id: selectedLoc,
                situation: situation
            });
            onClose();
        } finally {
            setIsSubmitting(false);
        }
    };

    const toggleChar = (id: string) => {
        setSelectedChars(prev => 
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
            
            <div className="relative w-full max-w-2xl bg-[#131316] border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
                            <Sparkles className="w-5 h-5 text-indigo-400" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white tracking-tight">Stage a New Scene</h2>
                            <p className="text-[11px] text-white/40 uppercase tracking-widest font-semibold">Force interactions & create drama</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-white/40 hover:text-white transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto no-scrollbar">
                    {/* Step 1: Characters */}
                    <div className="space-y-3">
                        <label className="text-xs font-bold text-white/60 uppercase tracking-wider flex items-center gap-2">
                            <User className="w-3 h-3" /> Select Characters (Min 1)
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {characters.map(char => (
                                <button
                                    key={char.id}
                                    onClick={() => toggleChar(String(char.id))}
                                    className={cn(
                                        "flex items-center gap-3 p-2 rounded-xl border transition-all text-left",
                                        selectedChars.includes(String(char.id))
                                            ? "bg-indigo-500/20 border-indigo-500/40 ring-1 ring-indigo-500/40"
                                            : "bg-white/[0.03] border-white/5 hover:bg-white/5"
                                    )}
                                >
                                    <CharacterAvatar 
                                        name={char.name} 
                                        imageUrl={char.avatar || char.portrait_url} 
                                        size="sm" 
                                    />
                                    <span className={cn(
                                        "text-xs font-medium truncate",
                                        selectedChars.includes(String(char.id)) ? "text-indigo-200" : "text-white/60"
                                    )}>{char.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Step 2: Location */}
                    <div className="space-y-3">
                        <label className="text-xs font-bold text-white/60 uppercase tracking-wider flex items-center gap-2">
                            <MapPin className="w-3 h-3" /> Where should this happen?
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {locations.map(loc => (
                                <button
                                    key={loc.id}
                                    onClick={() => setSelectedLoc(String(loc.id))}
                                    className={cn(
                                        "flex items-center gap-3 p-3 rounded-xl border transition-all text-left",
                                        selectedLoc === String(loc.id)
                                            ? "bg-emerald-500/20 border-emerald-500/40 ring-1 ring-emerald-500/40"
                                            : "bg-white/[0.03] border-white/5 hover:bg-white/5"
                                    )}
                                >
                                    <div className={cn(
                                        "w-2 h-2 rounded-full",
                                        selectedLoc === String(loc.id) ? "bg-emerald-400" : "bg-white/20"
                                    )} />
                                    <span className={cn(
                                        "text-xs font-medium truncate",
                                        selectedLoc === String(loc.id) ? "text-emerald-200" : "text-white/60"
                                    )}>{loc.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Step 3: Situation */}
                    <div className="space-y-3">
                        <label className="text-xs font-bold text-white/60 uppercase tracking-wider flex items-center gap-2">
                            <Zap className="w-3 h-3" /> The Situation
                        </label>
                        <div className="relative">
                            <textarea
                                value={situation}
                                onChange={(e) => setSituation(e.target.value)}
                                placeholder="Example: They are arguing over a mysterious iron rod found in the mines. John is aggressive, Peter is defensive."
                                className="w-full h-32 bg-white/[0.02] border border-white/10 rounded-xl p-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-indigo-500/50 transition-colors resize-none"
                            />
                            <div className="absolute bottom-3 right-3 flex items-center gap-1.5 text-[10px] text-white/20">
                                <AlertCircle className="w-3 h-3" />
                                <span>LLM will interpret this context</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-white/[0.02] border-t border-white/5 flex items-center justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-xl text-sm font-medium text-white/40 hover:text-white hover:bg-white/5 transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        disabled={selectedChars.length < 1 || !selectedLoc || !situation || isSubmitting}
                        onClick={handleSubmit}
                        className="flex items-center gap-2 px-6 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 disabled:hover:bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-600/20 transition-all active:scale-95"
                    >
                        {isSubmitting ? "Staging..." : "Manifest Scene"}
                        <Sparkles className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};
