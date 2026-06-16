"use client"
import React, { useState } from 'react';
import Characters from './components/Characters';
import { Character } from './types';
import StoryCreater from './components/StoryCreater';

const Page = () => {
  const [characters, setCharacters] = useState<Character[]>([]);

  return (
    <>
      <header className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700 text-white px-6 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="text-2xl">🐲</div>
          <h1 className="text-2xl font-bold">Story Creation</h1>
        </div>
        <Characters characters={characters} setCharacters={setCharacters} />
      </header>
      <StoryCreater characters={characters} />
    </>
  );
};

export default Page;
