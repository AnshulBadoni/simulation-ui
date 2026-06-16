"use client"
import React, { useState, useEffect, useCallback } from 'react';
import { Character } from '../types';
import {
    Plus, Search, Trash2, Copy, CheckCircle, MessageSquare, GitBranch,
    Settings, X, Image as ImageIcon, Edit3, ArrowRight, Save,
    Clock, LayoutGrid, List, BarChart3, Calendar, Tag, Zap, ExternalLink
} from 'lucide-react';

// Types
interface Condition {
    character: string;
    attribute: string;
    operator: string;
    value: string;
}

interface DialogueBlock {
    conditions: Condition[];
    dialogues: { character: string; dialogue: string; }[];
}

interface StoryImage {
    conditions: Condition[];
    url: string[];
    title: string;
}

interface StoryOption {
    option: string;
    nextPieceId: number;
    effects: Condition[];
    dialogueBlocks: DialogueBlock[];
    images: StoryImage[];
    loop?: { conditions: Condition[]; }[];
    showWhen?: Condition[];
}

interface StoryPiece {
    id: number;
    title: string;
    randomEvent: number;
    dialogueBlocks: DialogueBlock[];
    images: StoryImage[];
    options: StoryOption[];
    nextStoryPiece: number | null;
    status?: 'draft' | 'published' | 'archived';
    lastModified?: number;
}

const StoryCreater = ({ characters }: { characters: Character[] }) => {
    const [storyPieces, setStoryPieces] = useState<StoryPiece[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState<string>('all');
    const [viewMode, setViewMode] = useState<'detailed' | 'minimal'>('detailed');
    const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

    // Modal states
    const [showEditor, setShowEditor] = useState(false);
    const [editingPiece, setEditingPiece] = useState<StoryPiece | null>(null);
    const [activeTab, setActiveTab] = useState<'basic' | 'dialogues' | 'images' | 'options'>('basic');
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

    // Load from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem('story');
        if (saved) {
            try {
                setStoryPieces(JSON.parse(saved));
            } catch (error) {
                console.error('Failed to load stories:', error);
            }
        }
    }, []);

    const showNotification = useCallback((type: 'success' | 'error' | 'info', message: string) => {
        setNotification({ type, message });
        setTimeout(() => setNotification(null), 3000);
    }, []);

    const createNewPiece = () => {
        const newPiece: StoryPiece = {
            id: Date.now(),
            title: 'Untitled Story',
            randomEvent: 0,
            dialogueBlocks: [],
            images: [],
            options: [],
            nextStoryPiece: null,
            status: 'draft',
            lastModified: Date.now()
        };
        setEditingPiece(newPiece);
        setShowEditor(true);
        setActiveTab('basic');
        setHasUnsavedChanges(false);
    };

    const openEditor = (piece: StoryPiece) => {
        setEditingPiece({ ...piece });
        setShowEditor(true);
        setActiveTab('basic');
        setHasUnsavedChanges(false);
    };

    const saveCurrentPiece = useCallback(() => {
        if (!editingPiece) return;

        const updated = { ...editingPiece, lastModified: Date.now() };

        setStoryPieces(prevPieces => {
            const exists = prevPieces.find(p => p.id === editingPiece.id);
            let updatedPieces;

            if (exists) {
                updatedPieces = prevPieces.map(p => p.id === editingPiece.id ? updated : p);
            } else {
                updatedPieces = [...prevPieces, updated];
            }

            localStorage.setItem('story', JSON.stringify(updatedPieces));
            return updatedPieces;
        });

        setHasUnsavedChanges(false);
        showNotification('success', 'Story saved successfully');
    }, [editingPiece, showNotification]);

    const closeEditor = () => {
        if (hasUnsavedChanges) {
            if (window.confirm('You have unsaved changes. Save before closing?')) {
                saveCurrentPiece();
            }
        }
        setShowEditor(false);
        setEditingPiece(null);
        setHasUnsavedChanges(false);
    };

    const deletePiece = (id: number) => {
        if (window.confirm('Delete this story piece?')) {
            const updated = storyPieces.filter(p => p.id !== id);
            setStoryPieces(updated);
            localStorage.setItem('story', JSON.stringify(updated));
            if (editingPiece?.id === id) {
                setShowEditor(false);
                setEditingPiece(null);
            }
            showNotification('success', 'Story deleted');
        }
    };

    const duplicatePiece = (piece: StoryPiece) => {
        const duplicate = { ...piece, id: Date.now(), title: `${piece.title} (Copy)`, lastModified: Date.now() };
        const updatedPieces = [...storyPieces, duplicate];
        setStoryPieces(updatedPieces);
        localStorage.setItem('story', JSON.stringify(updatedPieces));
        showNotification('success', 'Story duplicated');
    };

    const getAllAttributes = (characterName: string) => {
        const character = characters.find(c => c.name === characterName);
        return character?.details ? Object.keys(character.details) : [];
    };

    const filteredPieces = storyPieces.filter(p => {
        const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = filterStatus === 'all' || p.status === filterStatus;
        return matchesSearch && matchesFilter;
    });

    const getPieceStats = (piece: StoryPiece) => ({
        dialogues: piece.dialogueBlocks.reduce((acc, b) => acc + b.dialogues.length, 0),
        images: piece.images.length,
        options: piece.options.length
    });

    const getStatusColor = (status?: string) => {
        switch (status) {
            case 'published': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
            case 'archived': return 'bg-neutral-100 text-neutral-600 border-neutral-200';
            default: return 'bg-amber-50 text-amber-700 border-amber-200';
        }
    };

    // Story Block Card Component
    const StoryBlockCard = ({ piece, index }: { piece: StoryPiece; index: number }) => {
        const stats = getPieceStats(piece);

        if (viewMode === 'minimal') {
            // Minimal View
            return (
                <div className="flex flex-col bg-white rounded border border-neutral-200 p-4 hover:border-neutral-900 transition-all duration-200 group">
                    <div className="flex items-start justify-between gap-3 pb-3 border-b border-neutral-100">
                        <div className="flex flex-col gap-1.5">
                            <div className="flex items-center gap-2">
                                <div className="bg-[#ff8060] text-white px-2 py-0.5 rounded text-[10px] font-medium">
                                    [{index + 1}]
                                </div>
                                <span className="text-[10px] font-medium text-neutral-500 uppercase tracking-wide">
                                    {piece.status || 'draft'}
                                </span>
                            </div>
                            <h3 className="font-medium text-base text-neutral-900">
                                {piece.title}
                            </h3>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    openEditor(piece);
                                }}
                                className="p-1.5 hover:bg-neutral-100 rounded"
                                title="Edit"
                            >
                                <Edit3 className="w-3.5 h-3.5 text-neutral-600" />
                            </button>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    duplicatePiece(piece);
                                }}
                                className="p-1.5 hover:bg-neutral-100 rounded"
                                title="Duplicate"
                            >
                                <Copy className="w-3.5 h-3.5 text-neutral-600" />
                            </button>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    deletePiece(piece.id);
                                }}
                                className="p-1.5 hover:bg-red-50 rounded"
                                title="Delete"
                            >
                                <Trash2 className="w-3.5 h-3.5 text-red-600" />
                            </button>
                        </div>
                    </div>

                    <div
                        onClick={() => openEditor(piece)}
                        className="flex flex-col gap-3 py-3 cursor-pointer"
                    >
                        <div className="flex items-center gap-4 p-2 bg-neutral-50 rounded border border-neutral-100">
                            <div className="flex flex-col">
                                <span className="font-medium text-lg text-neutral-900">{stats.dialogues}</span>
                                <span className="text-[10px] text-neutral-500">Dialogues</span>
                            </div>
                            <div className="w-px h-8 bg-neutral-200"></div>
                            <div className="flex flex-col">
                                <span className="font-medium text-lg text-neutral-900">{stats.images}</span>
                                <span className="text-[10px] text-neutral-500">Images</span>
                            </div>
                            <div className="w-px h-8 bg-neutral-200"></div>
                            <div className="flex flex-col">
                                <span className="font-medium text-lg text-neutral-900">{stats.options}</span>
                                <span className="text-[10px] text-neutral-500">Choices</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-neutral-500">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{new Date(piece.lastModified || 0).toLocaleDateString()}</span>
                            {piece.nextStoryPiece && (
                                <>
                                    <span className="w-1 h-1 rounded-full bg-neutral-300"></span>
                                    <span>Links to next piece</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            );
        }

        // Detailed View
        return (
            <div className="flex flex-col bg-white rounded border border-neutral-200 p-6 hover:border-neutral-900 transition-all duration-200 group">
                {/* Header */}
                <div className="flex items-start justify-between gap-4 pb-6 border-b border-neutral-100">
                    <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-3">
                            <div className="bg-[#ff8060] text-white px-2 py-1 rounded text-xs font-medium">
                                [{index + 1}]
                            </div>
                            <span className="text-xs font-medium text-neutral-500 uppercase tracking-wide">
                                {piece.status || 'draft'}
                            </span>
                        </div>
                        <h3 className="font-medium text-xl text-neutral-900">
                            {piece.title}
                        </h3>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-neutral-500">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(piece.lastModified || 0).toLocaleDateString()}</span>
                    </div>
                </div>

                {/* Stats */}
                <div className="flex flex-col gap-6 py-6">
                    <div className="grid grid-cols-3 gap-4">
                        <div className="flex flex-col gap-1 p-4 bg-neutral-50 rounded border border-neutral-100">
                            <span className="font-medium text-xl text-neutral-900">{stats.dialogues}</span>
                            <span className="text-xs text-neutral-500">Dialogues</span>
                        </div>
                        <div className="flex flex-col gap-1 p-4 bg-neutral-50 rounded border border-neutral-100">
                            <span className="font-medium text-xl text-neutral-900">{stats.images}</span>
                            <span className="text-xs text-neutral-500">Images</span>
                        </div>
                        <div className="flex flex-col gap-1 p-4 bg-neutral-50 rounded border border-neutral-100">
                            <span className="font-medium text-xl text-neutral-900">{stats.options}</span>
                            <span className="text-xs text-neutral-500">Choices</span>
                        </div>
                    </div>

                    {/* Info Pills */}
                    <div className="flex flex-wrap gap-2">
                        <div className="px-3 py-1.5 bg-neutral-50 border border-neutral-200 rounded text-xs font-medium text-neutral-900 flex items-center gap-1.5">
                            <Zap className="w-3.5 h-3.5" />
                            Event: {piece.randomEvent}
                        </div>
                        {piece.nextStoryPiece && (
                            <div className="px-3 py-1.5 bg-neutral-50 border border-neutral-200 rounded text-xs font-medium text-neutral-900 flex items-center gap-1.5">
                                <ArrowRight className="w-3.5 h-3.5" />
                                Next: {storyPieces.find(p => p.id === piece.nextStoryPiece)?.title || 'Unknown'}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between gap-4 pt-6 border-t border-neutral-100">
                    <button
                        onClick={() => openEditor(piece)}
                        className="flex items-center gap-2 text-sm font-medium text-neutral-900 hover:text-neutral-600 transition-colors group/link"
                    >
                        <Edit3 className="w-4 h-4" />
                        <span>Edit Story</span>
                        <ArrowRight className="w-3 h-3 opacity-0 group-hover/link:opacity-100 group-hover/link:translate-x-0.5 transition-all duration-200" />
                    </button>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                duplicatePiece(piece);
                            }}
                            className="p-2 hover:bg-neutral-100 rounded transition-colors"
                            title="Duplicate"
                        >
                            <Copy className="w-4 h-4 text-neutral-600" />
                        </button>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                deletePiece(piece.id);
                            }}
                            className="p-2 hover:bg-red-50 rounded transition-colors"
                            title="Delete"
                        >
                            <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    // Condition Builder Component
    const ConditionBuilder = ({
        conditions,
        onChange,
        effectMode = false
    }: {
        conditions: Condition[];
        onChange: (c: Condition[]) => void;
        effectMode?: boolean;
    }) => (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-neutral-700">
                    {effectMode ? 'Effects' : 'Conditions'}
                </label>
                <button
                    onClick={() => onChange([...conditions, { character: '', attribute: '', operator: effectMode ? '=' : '==', value: '' }])}
                    className="text-xs text-neutral-600 hover:text-neutral-900 flex items-center gap-1 font-medium"
                    type="button"
                >
                    <Plus className="w-3 h-3" />
                    Add
                </button>
            </div>
            {conditions.length === 0 && (
                <div className="text-center py-6 text-xs text-neutral-400 border border-dashed border-neutral-200 rounded bg-neutral-50">
                    No {effectMode ? 'effects' : 'conditions'} set
                </div>
            )}
            {conditions.map((cond, idx) => (
                <div key={idx} className="grid grid-cols-[1fr_1fr_80px_80px_32px] gap-1.5 p-2 bg-neutral-50 rounded border border-neutral-200">
                    <select
                        value={cond.character}
                        onChange={(e) => {
                            const updated = [...conditions];
                            updated[idx] = { ...updated[idx], character: e.target.value, attribute: '' };
                            onChange(updated);
                        }}
                        className="px-2 py-1.5 text-xs border border-neutral-200 rounded focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent bg-white"
                    >
                        <option value="">Character...</option>
                        {characters.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select>
                    <select
                        value={cond.attribute}
                        onChange={(e) => {
                            const updated = [...conditions];
                            updated[idx] = { ...updated[idx], attribute: e.target.value };
                            onChange(updated);
                        }}
                        className="px-2 py-1.5 text-xs border border-neutral-200 rounded focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent bg-white"
                        disabled={!cond.character}
                    >
                        <option value="">Attribute...</option>
                        <option value="0">Event</option>
                        {cond.character && getAllAttributes(cond.character).map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                    <select
                        value={cond.operator}
                        onChange={(e) => {
                            const updated = [...conditions];
                            updated[idx] = { ...updated[idx], operator: e.target.value };
                            onChange(updated);
                        }}
                        className="px-2 py-1.5 text-xs border border-neutral-200 rounded focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent bg-white"
                    >
                        {effectMode ? (
                            <>
                                <option value="=">=</option>
                                <option value="+">+</option>
                                <option value="-">-</option>
                                <option value="random">random</option>
                            </>
                        ) : (
                            <>
                                <option value="==">==</option>
                                <option value="!=">!=</option>
                                <option value=">">&gt;</option>
                                <option value="<">&lt;</option>
                                <option value=">=">≥</option>
                                <option value="<=">≤</option>
                                <option value="random">random</option>
                            </>
                        )}
                    </select>
                    <input
                        type="text"
                        value={cond.value}
                        onChange={(e) => {
                            const updated = [...conditions];
                            updated[idx] = { ...updated[idx], value: e.target.value };
                            onChange(updated);
                        }}
                        placeholder="Value"
                        className="px-2 py-1.5 text-xs border border-neutral-200 rounded focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent bg-white"
                    />
                    <button
                        onClick={() => onChange(conditions.filter((_, i) => i !== idx))}
                        className="p-1 hover:bg-red-50 rounded flex items-center justify-center border border-transparent hover:border-red-200 transition-all"
                        type="button"
                    >
                        <X className="w-3.5 h-3.5 text-neutral-400 hover:text-red-600" />
                    </button>
                </div>
            ))}
        </div>
    );

    if (!showEditor || !editingPiece) {
        return (
            <div className="w-full max-w-7xl mx-auto px-6 lg:px-8 py-20">
                <div className="flex flex-col gap-12">

                    {/* Filters & View Toggle */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3">
                            {['all', 'draft', 'published', 'archived'].map((status) => (
                                <button
                                    key={status}
                                    onClick={() => setFilterStatus(status)}
                                    className={`px-6 py-2.5 rounded font-medium text-sm transition-all duration-200 ${filterStatus === status
                                        ? 'bg-neutral-900 text-white'
                                        : 'bg-white text-neutral-900 hover:bg-neutral-100 border border-neutral-200'
                                        }`}
                                >
                                    {status.charAt(0).toUpperCase() + status.slice(1)}
                                </button>
                            ))}
                        </div>

                        {/* View Mode Toggle */}
                        <div className="flex items-center gap-2 bg-white border border-neutral-200 rounded p-1">
                            <button
                                onClick={createNewPiece}
                                className={`flex items-center gap-2 px-4 py-2 rounded font-medium text-sm transition-all duration-20`}
                            >
                                <LayoutGrid className="w-4 h-4" />
                                <span className="hidden sm:inline">New Block</span>
                            </button>
                            <button
                                onClick={() => setViewMode('detailed')}
                                className={`flex items-center gap-2 px-4 py-2 rounded font-medium text-sm transition-all duration-200 ${viewMode === 'detailed'
                                    ? 'bg-neutral-900 text-white'
                                    : 'text-neutral-900 hover:bg-neutral-50'
                                    }`}
                            >
                                <LayoutGrid className="w-4 h-4" />
                                <span className="hidden sm:inline">Detailed</span>
                            </button>
                            <button
                                onClick={() => setViewMode('minimal')}
                                className={`flex items-center gap-2 px-4 py-2 rounded font-medium text-sm transition-all duration-200 ${viewMode === 'minimal'
                                    ? 'bg-neutral-900 text-white'
                                    : 'text-neutral-900 hover:bg-neutral-50'
                                    }`}
                            >
                                <List className="w-4 h-4" />
                                <span className="hidden sm:inline">Minimal</span>
                            </button>
                        </div>
                    </div>

                    {/* Stories Grid */}
                    {filteredPieces.length === 0 ? (
                        <div className="flex flex-col items-center gap-6 p-10 border border-neutral-200 rounded text-center bg-white">
                            <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center">
                                <LayoutGrid className="w-8 h-8 text-neutral-400" />
                            </div>
                            <div className="flex flex-col gap-2">
                                <h3 className="text-lg font-medium text-neutral-900">
                                    {searchQuery || filterStatus !== 'all' ? 'No stories found' : 'No stories yet'}
                                </h3>
                                <p className="text-sm text-neutral-600 max-w-md">
                                    {searchQuery || filterStatus !== 'all'
                                        ? 'Try adjusting your filters or search query'
                                        : 'Create your first story piece to get started'
                                    }
                                </p>
                            </div>
                            {!searchQuery && filterStatus === 'all' && (
                                <button
                                    onClick={createNewPiece}
                                    className="flex items-center gap-2 px-6 py-3 bg-neutral-900 text-white rounded font-medium text-sm hover:bg-neutral-800 transition-all duration-200"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>Create First Story</span>
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className={`grid gap-6 ${viewMode === 'detailed'
                            ? 'grid-cols-1 lg:grid-cols-2'
                            : 'grid-cols-1 lg:grid-cols-2 xl:grid-cols-3'
                            }`}>
                            {filteredPieces.map((piece, index) => (
                                <StoryBlockCard key={piece.id} piece={piece} index={index} />
                            ))}
                        </div>
                    )}

                </div>

                {/* Notification Toast */}
                {
                    notification && (
                        <div className="fixed bottom-6 right-6 z-50">
                            <div className={`px-4 py-3 rounded border flex items-center gap-2.5 ${notification.type === 'success' ? 'bg-emerald-50 text-emerald-900 border-emerald-200' :
                                notification.type === 'error' ? 'bg-red-50 text-red-900 border-red-200' :
                                    'bg-neutral-900 text-white border-neutral-800'
                                }`}>
                                <CheckCircle className="w-4 h-4" />
                                <span className="text-sm font-medium">{notification.message}</span>
                            </div>
                        </div>
                    )
                }
            </div >
        );
    }

    // EDITOR MODAL
    return (
        <>
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/20 backdrop-blur-sm p-4">
                <div className="bg-white rounded-sm w-full max-w-5xl max-h-[90vh] flex flex-col border border-neutral-200">
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 flex-shrink-0">
                        <div className="flex items-center gap-3">
                            <input
                                type="text"
                                value={editingPiece.title}
                                onChange={(e) => {
                                    setEditingPiece(prev => prev ? { ...prev, title: e.target.value } : null);
                                    setHasUnsavedChanges(true);
                                }}
                                className="text-lg font-semibold text-neutral-900 bg-transparent border-none focus:outline-none focus:ring-0"
                                placeholder="Story title..."
                            />
                            <select
                                value={editingPiece.status}
                                onChange={(e) => {
                                    setEditingPiece(prev => prev ? { ...prev, status: e.target.value as any } : null);
                                    setHasUnsavedChanges(true);
                                }}
                                className={`px-2.5 py-1 text-xs font-medium rounded border ${getStatusColor(editingPiece.status)}`}
                            >
                                <option value="draft">Draft</option>
                                <option value="published">Published</option>
                                <option value="archived">Archived</option>
                            </select>
                        </div>
                        <div className="flex items-center gap-3">
                            {hasUnsavedChanges && (
                                <div className="flex items-center gap-2 text-xs text-amber-600">
                                    <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                                    <span>Unsaved</span>
                                </div>
                            )}
                            <button
                                onClick={saveCurrentPiece}
                                className="px-4 py-2 bg-neutral-900 text-white text-sm rounded hover:bg-neutral-800 flex items-center gap-2 font-medium transition-colors"
                            >
                                <Save className="w-4 h-4" />
                                Save
                            </button>
                            <button
                                onClick={closeEditor}
                                className="p-2 hover:bg-neutral-100 rounded transition-colors"
                            >
                                <X className="w-5 h-5 text-neutral-600" />
                            </button>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex items-center gap-1 px-6 pt-2 border-b border-neutral-200 bg-neutral-50 flex-shrink-0">
                        {[
                            { id: 'basic', label: 'Basic', icon: Settings },
                            { id: 'dialogues', label: 'Dialogues', icon: MessageSquare, count: editingPiece.dialogueBlocks.length },
                            { id: 'images', label: 'Images', icon: ImageIcon, count: editingPiece.images.length },
                            { id: 'options', label: 'Choices', icon: GitBranch, count: editingPiece.options.length }
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`relative px-4 py-3 text-sm font-medium transition-all flex items-center gap-2 rounded-t ${activeTab === tab.id
                                    ? 'text-neutral-900 bg-white border-t border-x border-neutral-200'
                                    : 'text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100'
                                    }`}
                            >
                                <tab.icon className="w-4 h-4" />
                                <span>{tab.label}</span>
                                {tab.count !== undefined && tab.count > 0 && (
                                    <span className="px-1.5 py-0.5 bg-neutral-900 text-white text-[10px] rounded-full font-semibold">
                                        {tab.count}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Content - Simplified version focusing on key features */}
                    <div className="flex-1 overflow-y-auto p-6 bg-neutral-50">
                        {activeTab === 'basic' && (
                            <div className="max-w-3xl mx-auto space-y-6">
                                <div className="bg-white border border-neutral-200 rounded p-6">
                                    <h3 className="text-sm font-semibold text-neutral-900 mb-4">Story Settings</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-neutral-700 mb-2">Random Event Value</label>
                                            <input
                                                type="number"
                                                min={0}
                                                max={10}
                                                value={editingPiece.randomEvent}
                                                onChange={(e) => {
                                                    setEditingPiece(prev => prev ? { ...prev, randomEvent: parseInt(e.target.value) || 0 } : null);
                                                    setHasUnsavedChanges(true);
                                                }}
                                                className="w-full px-3 py-2 border border-neutral-200 rounded focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-neutral-700 mb-2">Default Next Piece</label>
                                            <select
                                                value={editingPiece.nextStoryPiece || ''}
                                                onChange={(e) => {
                                                    setEditingPiece(prev => prev ? { ...prev, nextStoryPiece: parseInt(e.target.value) || null } : null);
                                                    setHasUnsavedChanges(true);
                                                }}
                                                className="w-full px-3 py-2 border border-neutral-200 rounded focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
                                            >
                                                <option value="">None</option>
                                                {storyPieces.filter(p => p.id !== editingPiece.id).map(p => (
                                                    <option key={p.id} value={p.id}>{p.title}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white border border-neutral-200 rounded p-6">
                                    <h4 className="text-sm font-semibold text-neutral-900 mb-4 flex items-center gap-2">
                                        <BarChart3 className="w-4 h-4" />
                                        Content Summary
                                    </h4>
                                    <div className="grid grid-cols-3 gap-4">
                                        <div className="bg-neutral-50 rounded p-4 border border-neutral-100">
                                            <div className="text-3xl font-bold text-neutral-900 mb-1">
                                                {editingPiece.dialogueBlocks.reduce((acc, b) => acc + b.dialogues.length, 0)}
                                            </div>
                                            <div className="text-xs text-neutral-600 font-medium">Dialogues</div>
                                        </div>
                                        <div className="bg-neutral-50 rounded p-4 border border-neutral-100">
                                            <div className="text-3xl font-bold text-neutral-900 mb-1">{editingPiece.images.length}</div>
                                            <div className="text-xs text-neutral-600 font-medium">Images</div>
                                        </div>
                                        <div className="bg-neutral-50 rounded p-4 border border-neutral-100">
                                            <div className="text-3xl font-bold text-neutral-900 mb-1">{editingPiece.options.length}</div>
                                            <div className="text-xs text-neutral-600 font-medium">Choices</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'dialogues' && (
                            <div className="max-w-4xl mx-auto space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-semibold text-neutral-900">Dialogue Blocks</h3>
                                    <button
                                        onClick={() => {
                                            setEditingPiece(prev => prev ? {
                                                ...prev,
                                                dialogueBlocks: [...prev.dialogueBlocks, {
                                                    conditions: [],
                                                    dialogues: [{ character: '', dialogue: '' }]
                                                }]
                                            } : null);
                                            setHasUnsavedChanges(true);
                                        }}
                                        className="px-3 py-1.5 bg-neutral-900 text-white text-sm rounded hover:bg-neutral-800 flex items-center gap-1.5"
                                    >
                                        <Plus className="w-4 h-4" />
                                        Add Block
                                    </button>
                                </div>

                                {editingPiece.dialogueBlocks.length === 0 ? (
                                    <div className="text-center py-16 bg-white border border-neutral-200 rounded">
                                        <MessageSquare className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
                                        <p className="text-sm text-neutral-600">No dialogue blocks yet</p>
                                    </div>
                                ) : (
                                    editingPiece.dialogueBlocks.map((block, blockIdx) => (
                                        <div key={blockIdx} className="bg-white border border-neutral-200 rounded p-4">
                                            <div className="flex items-center justify-between mb-4">
                                                <span className="text-sm font-semibold">Block {blockIdx + 1}</span>
                                                <button
                                                    onClick={() => {
                                                        setEditingPiece(prev => prev ? {
                                                            ...prev,
                                                            dialogueBlocks: prev.dialogueBlocks.filter((_, i) => i !== blockIdx)
                                                        } : null);
                                                        setHasUnsavedChanges(true);
                                                    }}
                                                    className="p-1.5 hover:bg-red-50 rounded"
                                                >
                                                    <Trash2 className="w-4 h-4 text-red-600" />
                                                </button>
                                            </div>

                                            <div className="space-y-3">
                                                <ConditionBuilder
                                                    conditions={block.conditions}
                                                    onChange={(updated) => {
                                                        setEditingPiece(prev => {
                                                            if (!prev) return null;
                                                            const newBlocks = [...prev.dialogueBlocks];
                                                            newBlocks[blockIdx] = { ...newBlocks[blockIdx], conditions: updated };
                                                            return { ...prev, dialogueBlocks: newBlocks };
                                                        });
                                                        setHasUnsavedChanges(true);
                                                    }}
                                                />

                                                <div>
                                                    <div className="flex items-center justify-between mb-2">
                                                        <label className="text-xs font-medium text-neutral-700">Dialogues</label>
                                                        <button
                                                            onClick={() => {
                                                                setEditingPiece(prev => {
                                                                    if (!prev) return null;
                                                                    const newBlocks = [...prev.dialogueBlocks];
                                                                    newBlocks[blockIdx].dialogues.push({ character: '', dialogue: '' });
                                                                    return { ...prev, dialogueBlocks: newBlocks };
                                                                });
                                                                setHasUnsavedChanges(true);
                                                            }}
                                                            className="text-xs text-neutral-600 hover:text-neutral-900 font-medium"
                                                        >
                                                            + Add Dialogue
                                                        </button>
                                                    </div>
                                                    <div className="space-y-2">
                                                        {block.dialogues.map((dialogue, dialogueIdx) => (
                                                            <div key={dialogueIdx} className="grid grid-cols-[140px_1fr_32px] gap-2">
                                                                <select
                                                                    value={dialogue.character}
                                                                    onChange={(e) => {
                                                                        setEditingPiece(prev => {
                                                                            if (!prev) return null;
                                                                            const newBlocks = [...prev.dialogueBlocks];
                                                                            newBlocks[blockIdx].dialogues[dialogueIdx].character = e.target.value;
                                                                            return { ...prev, dialogueBlocks: newBlocks };
                                                                        });
                                                                        setHasUnsavedChanges(true);
                                                                    }}
                                                                    className="px-2 py-2 text-xs border border-neutral-200 rounded focus:outline-none focus:ring-2 focus:ring-neutral-900"
                                                                >
                                                                    <option value="">Character...</option>
                                                                    {characters.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                                                                </select>
                                                                <input
                                                                    type="text"
                                                                    value={dialogue.dialogue}
                                                                    onChange={(e) => {
                                                                        setEditingPiece(prev => {
                                                                            if (!prev) return null;
                                                                            const newBlocks = [...prev.dialogueBlocks];
                                                                            newBlocks[blockIdx].dialogues[dialogueIdx].dialogue = e.target.value;
                                                                            return { ...prev, dialogueBlocks: newBlocks };
                                                                        });
                                                                        setHasUnsavedChanges(true);
                                                                    }}
                                                                    placeholder="Dialogue text..."
                                                                    className="px-3 py-2 text-xs border border-neutral-200 rounded focus:outline-none focus:ring-2 focus:ring-neutral-900"
                                                                />
                                                                <button
                                                                    onClick={() => {
                                                                        setEditingPiece(prev => {
                                                                            if (!prev) return null;
                                                                            const newBlocks = [...prev.dialogueBlocks];
                                                                            newBlocks[blockIdx].dialogues = newBlocks[blockIdx].dialogues.filter((_, i) => i !== dialogueIdx);
                                                                            return { ...prev, dialogueBlocks: newBlocks };
                                                                        });
                                                                        setHasUnsavedChanges(true);
                                                                    }}
                                                                    className="p-2 hover:bg-red-50 rounded"
                                                                >
                                                                    <Trash2 className="w-3.5 h-3.5 text-red-600" />
                                                                </button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        {activeTab === 'images' && (
                            <div className="max-w-4xl mx-auto space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-semibold text-neutral-900">Story Images</h3>
                                    <button
                                        onClick={() => {
                                            setEditingPiece(prev => prev ? {
                                                ...prev,
                                                images: [...prev.images, { conditions: [], url: [''], title: '' }]
                                            } : null);
                                            setHasUnsavedChanges(true);
                                        }}
                                        className="px-3 py-1.5 bg-neutral-900 text-white text-sm rounded hover:bg-neutral-800 flex items-center gap-1.5"
                                    >
                                        <Plus className="w-4 h-4" />
                                        Add Image
                                    </button>
                                </div>

                                {editingPiece.images.length === 0 ? (
                                    <div className="text-center py-16 bg-white border border-neutral-200 rounded">
                                        <ImageIcon className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
                                        <p className="text-sm text-neutral-600">No images yet</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {editingPiece.images.map((image, imageIdx) => (
                                            <div key={imageIdx} className="bg-white border border-neutral-200 rounded p-4">
                                                <div className="flex items-center justify-between mb-4">
                                                    <span className="text-sm font-semibold">Image {imageIdx + 1}</span>
                                                    <button
                                                        onClick={() => {
                                                            setEditingPiece(prev => prev ? {
                                                                ...prev,
                                                                images: prev.images.filter((_, i) => i !== imageIdx)
                                                            } : null);
                                                            setHasUnsavedChanges(true);
                                                        }}
                                                        className="p-1.5 hover:bg-red-50 rounded"
                                                    >
                                                        <Trash2 className="w-4 h-4 text-red-600" />
                                                    </button>
                                                </div>

                                                <div className="space-y-3">
                                                    <div>
                                                        <label className="block text-xs font-medium text-neutral-700 mb-1.5">Title</label>
                                                        <input
                                                            type="text"
                                                            value={image.title}
                                                            onChange={(e) => {
                                                                setEditingPiece(prev => {
                                                                    if (!prev) return null;
                                                                    const newImages = [...prev.images];
                                                                    newImages[imageIdx].title = e.target.value;
                                                                    return { ...prev, images: newImages };
                                                                });
                                                                setHasUnsavedChanges(true);
                                                            }}
                                                            placeholder="Image title..."
                                                            className="w-full px-3 py-2 text-sm border border-neutral-200 rounded focus:outline-none focus:ring-2 focus:ring-neutral-900"
                                                        />
                                                    </div>

                                                    <div>
                                                        <label className="block text-xs font-medium text-neutral-700 mb-1.5">URL</label>
                                                        <input
                                                            type="url"
                                                            value={image.url[0] || ''}
                                                            onChange={(e) => {
                                                                setEditingPiece(prev => {
                                                                    if (!prev) return null;
                                                                    const newImages = [...prev.images];
                                                                    newImages[imageIdx].url[0] = e.target.value;
                                                                    return { ...prev, images: newImages };
                                                                });
                                                                setHasUnsavedChanges(true);
                                                            }}
                                                            placeholder="https://..."
                                                            className="w-full px-3 py-2 text-sm border border-neutral-200 rounded focus:outline-none focus:ring-2 focus:ring-neutral-900"
                                                        />
                                                    </div>

                                                    <ConditionBuilder
                                                        conditions={image.conditions}
                                                        onChange={(updated) => {
                                                            setEditingPiece(prev => {
                                                                if (!prev) return null;
                                                                const newImages = [...prev.images];
                                                                newImages[imageIdx].conditions = updated;
                                                                return { ...prev, images: newImages };
                                                            });
                                                            setHasUnsavedChanges(true);
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'options' && (
                            <div className="max-w-4xl mx-auto space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-semibold text-neutral-900">Player Choices</h3>
                                    <button
                                        onClick={() => {
                                            setEditingPiece(prev => prev ? {
                                                ...prev,
                                                options: [...prev.options, {
                                                    option: '',
                                                    nextPieceId: -1,
                                                    effects: [],
                                                    dialogueBlocks: [],
                                                    images: [],
                                                    showWhen: []
                                                }]
                                            } : null);
                                            setHasUnsavedChanges(true);
                                        }}
                                        className="px-3 py-1.5 bg-neutral-900 text-white text-sm rounded hover:bg-neutral-800 flex items-center gap-1.5"
                                    >
                                        <Plus className="w-4 h-4" />
                                        Add Choice
                                    </button>
                                </div>

                                {editingPiece.options.length === 0 ? (
                                    <div className="text-center py-16 bg-white border border-neutral-200 rounded">
                                        <GitBranch className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
                                        <p className="text-sm text-neutral-600">No player choices yet</p>
                                    </div>
                                ) : (
                                    editingPiece.options.map((option, optionIdx) => (
                                        <div key={optionIdx} className="bg-white border border-neutral-200 rounded p-4">
                                            <div className="flex items-center justify-between mb-4">
                                                <span className="text-sm font-semibold">Choice {optionIdx + 1}</span>
                                                <button
                                                    onClick={() => {
                                                        setEditingPiece(prev => prev ? {
                                                            ...prev,
                                                            options: prev.options.filter((_, i) => i !== optionIdx)
                                                        } : null);
                                                        setHasUnsavedChanges(true);
                                                    }}
                                                    className="p-1.5 hover:bg-red-50 rounded"
                                                >
                                                    <Trash2 className="w-4 h-4 text-red-600" />
                                                </button>
                                            </div>

                                            <div className="space-y-4">
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div>
                                                        <label className="block text-xs font-medium text-neutral-700 mb-1.5">Choice Text</label>
                                                        <input
                                                            type="text"
                                                            value={option.option}
                                                            onChange={(e) => {
                                                                setEditingPiece(prev => {
                                                                    if (!prev) return null;
                                                                    const newOptions = [...prev.options];
                                                                    newOptions[optionIdx].option = e.target.value;
                                                                    return { ...prev, options: newOptions };
                                                                });
                                                                setHasUnsavedChanges(true);
                                                            }}
                                                            placeholder="What the player sees..."
                                                            className="w-full px-3 py-2 text-sm border border-neutral-200 rounded focus:outline-none focus:ring-2 focus:ring-neutral-900"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-medium text-neutral-700 mb-1.5">Next Piece</label>
                                                        <select
                                                            value={option.nextPieceId}
                                                            onChange={(e) => {
                                                                setEditingPiece(prev => {
                                                                    if (!prev) return null;
                                                                    const newOptions = [...prev.options];
                                                                    newOptions[optionIdx].nextPieceId = parseInt(e.target.value) || -1;
                                                                    return { ...prev, options: newOptions };
                                                                });
                                                                setHasUnsavedChanges(true);
                                                            }}
                                                            className="w-full px-3 py-2 text-sm border border-neutral-200 rounded focus:outline-none focus:ring-2 focus:ring-neutral-900"
                                                        >
                                                            <option value={-1}>None</option>
                                                            {storyPieces.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                                                        </select>
                                                    </div>
                                                </div>

                                                <ConditionBuilder
                                                    conditions={option.showWhen || []}
                                                    onChange={(updated) => {
                                                        setEditingPiece(prev => {
                                                            if (!prev) return null;
                                                            const newOptions = [...prev.options];
                                                            newOptions[optionIdx].showWhen = updated;
                                                            return { ...prev, options: newOptions };
                                                        });
                                                        setHasUnsavedChanges(true);
                                                    }}
                                                />

                                                <ConditionBuilder
                                                    conditions={option.effects}
                                                    onChange={(updated) => {
                                                        setEditingPiece(prev => {
                                                            if (!prev) return null;
                                                            const newOptions = [...prev.options];
                                                            newOptions[optionIdx].effects = updated;
                                                            return { ...prev, options: newOptions };
                                                        });
                                                        setHasUnsavedChanges(true);
                                                    }}
                                                    effectMode={true}
                                                />
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between px-6 py-4 border-t border-neutral-200 bg-white flex-shrink-0">
                        <button
                            onClick={() => {
                                if (window.confirm('Delete this story piece?')) {
                                    deletePiece(editingPiece.id);
                                }
                            }}
                            className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded font-medium"
                        >
                            Delete Story
                        </button>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={closeEditor}
                                className="px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-100 rounded font-medium"
                            >
                                Close
                            </button>
                            <button
                                onClick={saveCurrentPiece}
                                className="px-6 py-2 bg-neutral-900 text-white text-sm rounded hover:bg-neutral-800 font-medium flex items-center gap-2"
                            >
                                <Save className="w-4 h-4" />
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Notification */}
            {notification && (
                <div className="fixed bottom-6 right-6 z-[60]">
                    <div className={`px-4 py-3 rounded border flex items-center gap-2.5 ${notification.type === 'success' ? 'bg-emerald-50 text-emerald-900 border-emerald-200' :
                        notification.type === 'error' ? 'bg-red-50 text-red-900 border-red-200' :
                            'bg-neutral-900 text-white border-neutral-800'
                        }`}>
                        <CheckCircle className="w-4 h-4" />
                        <span className="text-sm font-medium">{notification.message}</span>
                    </div>
                </div>
            )}
        </>
    );
};

export default StoryCreater;