// components/AppHeader.tsx
'use client';

import React from 'react';
import { Save, Play, Download, Settings } from 'lucide-react';

export const AppHeader = () => {
    return (
        <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4">
            <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-sm flex items-center justify-center">
                        <span className="text-white text-lg">📖</span>
                    </div>
                    <h1 className="text-lg font-semibold text-gray-900">Visual Novel Creator</h1>
                </div>
            </div>

            <div className="flex items-center gap-2">
                <button className="px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-sm transition-colors flex items-center gap-1.5">
                    <Save className="w-4 h-4" />
                    Save
                </button>
                <button className="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-sm transition-colors flex items-center gap-1.5">
                    <Play className="w-4 h-4" />
                    Preview
                </button>
                <button className="p-1.5 text-gray-700 hover:bg-gray-100 rounded-sm transition-colors">
                    <Settings className="w-4 h-4" />
                </button>
            </div>
        </header>
    );
};