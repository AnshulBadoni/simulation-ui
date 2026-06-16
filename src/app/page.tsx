"use client"
import React, { useState } from 'react';
import Characters from './components/Characters';
import { Character } from './types';
import StoryCreater from './components/StoryCreater';

const Page = () => {
    const [characters, setCharacters] = useState<Character[]>([]);

    return (
        <div className="min-h-screen bg-[#fafafa]">
            {/* Navigation Bar */}
            <nav className="fixed top-0 left-0 right-0 h-14 bg-white border-b border-neutral-200 z-50">
                <div className="h-full max-w-7xl mx-auto px-6 lg:px-8 flex items-center justify-between">
                    {/* Logo */}
                    <div className="flex items-center gap-8">
                        <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 bg-neutral-900 rounded flex items-center justify-center">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-white">
                                    <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                            <span className="font-medium text-sm text-neutral-900">StoryForge</span>
                        </div>
                        <div className="h-4 w-px bg-neutral-200"></div>
                        <nav className="flex items-center gap-6">
                            <a href="/" className="text-sm font-medium text-neutral-900 border-b-2 border-neutral-900 h-14 flex items-center">Editor</a>
                            <a href="/simulation" className="text-sm font-medium text-neutral-500 hover:text-neutral-900 h-14 flex items-center transition-colors">Simulation</a>
                        </nav>
                    </div>

                    {/* Right Actions */}
                    <Characters characters={characters} setCharacters={setCharacters} />
                </div>
            </nav>

            {/* Content */}
            <div >
                <StoryCreater characters={characters} />
            </div>
        </div >
    );
};

export default Page;