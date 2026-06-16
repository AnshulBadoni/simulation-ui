import React from "react";
import { AlertTriangle } from "lucide-react";
import { getImageUrl } from "../constants";

export const ConfirmationModal = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = "Delete",
    variant = "danger"
}: {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    variant?: "danger" | "info";
}) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-md bg-[#09090b] border border-white/5 rounded-lg shadow-2xl p-6 animate-scale-in">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-5 ${variant === 'danger' ? 'bg-rose-500/10' : 'bg-indigo-500/10'}`}>
                    <AlertTriangle className={`w-6 h-6 ${variant === 'danger' ? 'text-rose-500' : 'text-indigo-500'}`} />
                </div>

                <h4 className="text-xl font-bold text-white mb-2">{title}</h4>
                <p className="text-sm text-zinc-400 leading-relaxed mb-8">{message}</p>

                <div className="flex items-center gap-3">
                    <button
                        onClick={onClose}
                        type="button"
                        className="flex-1 px-4 py-2.5 rounded-md text-sm font-semibold text-zinc-400 hover:text-white hover:bg-white/5 border border-zinc-800 transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        type="button"
                        className={`flex-1 px-4 py-2.5 rounded-md text-sm font-bold text-white transition-all ${variant === 'danger' ? 'bg-rose-600 hover:bg-rose-500' : 'bg-indigo-600 hover:bg-indigo-500'}`}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
};

export const SectionLabel = ({ children }: { children: React.ReactNode }) => (
    <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.18em] mb-3">
        {children}
    </p>
);

export const Panel = ({
    children,
    className = "",
}: {
    children: React.ReactNode;
    className?: string;
}) => (
    <section
        className={`rounded-lg border border-white/10 bg-[#111116] ${className}`}
    >
        {children}
    </section>
);

export const CharacterAvatar = ({
    name,
    imageUrl,
    size = "md",
    rounded = "lg",
}: {
    name: string;
    imageUrl?: string;
    size?: "sm" | "md" | "lg" | "xl";
    rounded?: "lg" | "full";
}) => {
    const cls = {
        sm: `w-8 h-8 ${rounded === "lg" ? "rounded-lg" : "rounded-full"}`,
        md: `w-11 h-11 ${rounded === "lg" ? "rounded-lg" : "rounded-full"}`,
        lg: `w-14 h-14 ${rounded === "lg" ? "rounded-lg" : "rounded-full"}`,
        xl: "w-24 h-24 rounded-lg",
    }[size];

    const isLoading = imageUrl === "loading" || imageUrl === "regenerating" || imageUrl === "updating";

    return (
        <div
            className={`${cls} overflow-hidden bg-white/5 border border-white/10 flex-shrink-0 relative flex items-center justify-center`}
        >
            {isLoading ? (
                <div className="flex flex-col items-center justify-center gap-1.5">
                    <div className="w-4 h-4 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
                    {size !== "sm" && <span className="text-[8px] font-bold text-indigo-400/50 uppercase tracking-tighter">AI</span>}
                </div>
            ) : (
                <img
                    src={getImageUrl(imageUrl) || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(
                        name
                    )}&backgroundColor=transparent`}
                    alt={name}
                    className="w-full h-full object-cover"
                />
            )}
        </div>
    );
};

export const StatBar = ({
    label,
    value,
    color,
}: {
    label: string;
    value: number;
    color: string;
}) => (
    <div>
        <div className="flex items-center justify-between mb-1">
            <span className="text-[9px] font-black uppercase tracking-wider text-white/40">
                {label}
            </span>
            <span className="text-[10px] font-bold text-white/75">
                {Math.round(value)}%
            </span>
        </div>
        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
                className={`h-full rounded-full ${color} transition-all duration-500`}
                style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
            />
        </div>
    </div>
);
