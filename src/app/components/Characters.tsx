import React, { useState, useEffect } from 'react';
import { Character } from '../types';
import { Plus, X, Trash2, Edit3, User, Image as ImageIcon, Palette, Grid, ChevronDown, ChevronRight } from 'lucide-react';

const Characters = ({
  characters,
  setCharacters,
}: {
  characters: Character[];
  setCharacters: React.Dispatch<React.SetStateAction<Character[]>>;
}) => {
  const [showModal, setShowModal] = useState(false);
  const [editingCharacter, setEditingCharacter] = useState<Character | null>(null);
  const [charName, setCharName] = useState('');
  const [charRole, setCharRole] = useState('');
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [showCharacters, setShowCharacters] = useState(false);
  const [charDetails, setCharDetails] = useState<Record<string, string>>({});
  const [newFieldName, setNewFieldName] = useState('');
  const [charImage, setCharImage] = useState('');
  const [bgImage, setBgImage] = useState('');
  const [color, setColor] = useState('');
  const [emoji, setEmoji] = useState('👤');

  const roles = ['hero', 'mom', 'sister', 'brother', 'father', 'aunt', 'cousin', 'friend', 'girlfriend', 'boyfriend', 'wife', 'husband', 'daughter', 'son', 'grandmother', 'grandfather', 'enemy', 'bully', 'boss', 'cop', 'villain', 'gang', 'criminal', 'model', 'pornstar', 'narrator', 'nurse', 'doctor', 'teacher', 'student', 'principle', 'sidekick', 'pet', 'robot', 'alien', 'monster', 'ghost', 'zombie', 'slave', 'king', 'queen', 'prince', 'princess', 'knight', 'wizard', 'witch', 'pirate', 'vampire', 'werewolf', 'angel', 'demon'];
  const emojis = ['👤', '👨', '👩', '🧙', '🦸', '🧝', '🧛', '🧟', '🧚', '🧜', '🧞', '🧌', '👹', '👺', '💂', '👼', '🦹', '🦸‍♀️', '🦹‍♀️'];

  const colors = [
    { name: 'Slate', value: 'bg-slate-100', border: 'border-slate-300', text: 'text-slate-700' },
    { name: 'Blue', value: 'bg-blue-100', border: 'border-blue-300', text: 'text-blue-700' },
    { name: 'Purple', value: 'bg-purple-100', border: 'border-purple-300', text: 'text-purple-700' },
    { name: 'Green', value: 'bg-green-100', border: 'border-green-300', text: 'text-green-700' },
    { name: 'Amber', value: 'bg-amber-100', border: 'border-amber-300', text: 'text-amber-700' },
    { name: 'Red', value: 'bg-red-100', border: 'border-red-300', text: 'text-red-700' },
  ];

  useEffect(() => {
    const savedChars = localStorage.getItem('characters');
    if (savedChars) {
      setCharacters(JSON.parse(savedChars));
    }
  }, []);

  useEffect(() => {
    if (characters.length > 0) {
      localStorage.setItem('characters', JSON.stringify(characters));
    }
  }, [characters]);

  const getRandomColor = () => {
    return colors[Math.floor(Math.random() * colors.length)].value;
  };

  const getRandomEmoji = () => {
    return emojis[Math.floor(Math.random() * emojis.length)];
  };

  const openEditModal = (character: Character) => {
    setEditingCharacter(character);
    setCharName(character.name);
    setCharRole(character.role);
    setCharDetails(character.details || {});
    setCharImage(character.image || '');
    setBgImage(character.bgImage || '');
    setColor(character.color || getRandomColor());
    setEmoji(character.emoji || getRandomEmoji());
    setShowMoreDetails(Object.keys(character.details || {}).length > 0);
    setShowModal(true);
  };

  const openCreateModal = () => {
    setEditingCharacter(null);
    setCharName('');
    setCharRole('');
    setCharDetails({});
    setCharImage('');
    setBgImage('');
    setColor(getRandomColor());
    setEmoji(getRandomEmoji());
    setShowMoreDetails(false);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!charName.trim() || !charRole) return;

    const characterData: Character = {
      id: editingCharacter?.id || Date.now(),
      name: charName.trim(),
      role: charRole,
      color: color,
      emoji: emoji,
      details: charDetails,
      image: charImage,
      bgImage: bgImage
    };

    if (editingCharacter) {
      setCharacters(prev => prev.map(char =>
        char.id === editingCharacter.id ? characterData : char
      ));
    } else {
      setCharacters(prev => [...prev, characterData]);
    }

    closeModal();
  };

  const deleteCharacter = (id: number) => {
    if (window.confirm('Are you sure you want to delete this character?')) {
      setCharacters(prev => prev.filter(char => char.id !== id));
    }
  };

  const toggleCharactersView = () => {
    setShowCharacters(!showCharacters);
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={openCreateModal}
        className="px-3 py-1.5 text-xs bg-slate-900 text-white rounded-sm hover:bg-slate-800 transition-colors font-medium flex items-center gap-1.5"
      >
        <Plus className="w-3.5 h-3.5" />
        Add Character
      </button>

      {characters.length > 0 && (
        <button
          onClick={toggleCharactersView}
          className="px-3 py-1.5 text-xs border border-slate-200 text-slate-700 rounded-sm hover:bg-slate-50 transition-colors font-medium flex items-center gap-1.5"
        >
          <User className="w-3.5 h-3.5" />
          {characters.length}
        </button>
      )}

      {/* Characters Grid Modal */}
      {showCharacters && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm p-4">
          <div className="bg-white rounded-sm w-full max-w-6xl max-h-[90vh] flex flex-col shadow-xl border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Characters</h2>
                <p className="text-xs text-slate-500 mt-0.5">{characters.length} total</p>
              </div>
              <button
                onClick={toggleCharactersView}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {characters.length === 0 ? (
                <div className="text-center py-12">
                  <User className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm text-slate-600 mb-4">No characters yet</p>
                  <button
                    onClick={openCreateModal}
                    className="px-4 py-2 bg-slate-900 text-white text-sm rounded-lg hover:bg-slate-800"
                  >
                    Create First Character
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {characters.map((character) => (
                    <CharacterCard
                      key={character.id}
                      character={character}
                      onEdit={() => {
                        openEditModal(character);
                        setShowCharacters(false);
                      }}
                      onDelete={() => deleteCharacter(character.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Character Form Modal */}
      {showModal && (
        <CharacterFormModal
          isEditing={!!editingCharacter}
          charName={charName}
          setCharName={setCharName}
          charRole={charRole}
          setCharRole={setCharRole}
          charImage={charImage}
          setCharImage={setCharImage}
          bgImage={bgImage}
          setBgImage={setBgImage}
          color={color}
          setColor={setColor}
          emoji={emoji}
          setEmoji={setEmoji}
          showMoreDetails={showMoreDetails}
          setShowMoreDetails={setShowMoreDetails}
          charDetails={charDetails}
          setCharDetails={setCharDetails}
          newFieldName={newFieldName}
          setNewFieldName={setNewFieldName}
          roles={roles}
          emojis={emojis}
          colors={colors}
          onClose={closeModal}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
};

// Character Card Component
const CharacterCard = ({
  character,
  onEdit,
  onDelete
}: {
  character: Character;
  onEdit: () => void;
  onDelete: () => void;
}) => {
  return (
    <div className="group relative bg-white border border-slate-200 rounded-lg hover:border-slate-300 transition-all overflow-hidden">
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className={`w-12 h-12 rounded-lg ${character.color} flex items-center justify-center text-2xl border border-slate-200`}>
            {character.image ? (
              <img
                src={character.image}
                alt={character.name}
                className="w-full h-full object-cover rounded-lg"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <span>{character.emoji}</span>
            )}
          </div>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="p-1 hover:bg-slate-100 rounded-sm"
              title="Edit"
            >
              <Edit3 className="w-3.5 h-3.5 text-slate-600" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="p-1 hover:bg-red-50 rounded-sm"
              title="Delete"
            >
              <Trash2 className="w-3.5 h-3.5 text-red-600" />
            </button>
          </div>
        </div>

        <h3 className="font-semibold text-slate-900 text-sm mb-1 truncate">{character.name}</h3>
        <p className="text-xs text-slate-500 capitalize truncate">{character.role}</p>

        {character.details && Object.keys(character.details).length > 0 && (
          <div className="mt-3 pt-3 border-t border-slate-100">
            <span className="text-xs text-slate-500">
              {Object.keys(character.details).length} attribute{Object.keys(character.details).length !== 1 ? 's' : ''}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

// Character Form Modal Component
const CharacterFormModal = ({
  isEditing,
  charName,
  setCharName,
  charRole,
  setCharRole,
  charImage,
  setCharImage,
  bgImage,
  setBgImage,
  color,
  setColor,
  emoji,
  setEmoji,
  showMoreDetails,
  setShowMoreDetails,
  charDetails,
  setCharDetails,
  newFieldName,
  setNewFieldName,
  roles,
  emojis,
  colors,
  onClose,
  onSubmit
}: {
  isEditing: boolean;
  charName: string;
  setCharName: React.Dispatch<React.SetStateAction<string>>;
  charRole: string;
  setCharRole: React.Dispatch<React.SetStateAction<string>>;
  charImage: string;
  setCharImage: React.Dispatch<React.SetStateAction<string>>;
  bgImage: string;
  setBgImage: React.Dispatch<React.SetStateAction<string>>;
  color: string;
  setColor: React.Dispatch<React.SetStateAction<string>>;
  emoji: string;
  setEmoji: React.Dispatch<React.SetStateAction<string>>;
  showMoreDetails: boolean;
  setShowMoreDetails: React.Dispatch<React.SetStateAction<boolean>>;
  charDetails: Record<string, string>;
  setCharDetails: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  newFieldName: string;
  setNewFieldName: React.Dispatch<React.SetStateAction<string>>;
  roles: string[];
  emojis: string[];
  colors: any[];
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm p-4">
      <div className="bg-white rounded-sm w-full max-w-4xl max-h-[90vh] flex flex-col shadow-xl border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {isEditing ? 'Edit Character' : 'Create Character'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEditing ? 'Update character information' : 'Add a new character to your story'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-600" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={onSubmit} className="flex-1 overflow-y-auto p-6">
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Preview Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-6">
              <label className="block text-xs font-medium text-slate-700 mb-3">Preview</label>
              <div className="flex items-center gap-4">
                <div className={`w-16 h-16 rounded-lg ${color} flex items-center justify-center text-3xl border border-slate-200`}>
                  {charImage ? (
                    <img
                      src={charImage}
                      alt="Preview"
                      className="w-full h-full object-cover rounded-lg"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <span>{emoji}</span>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900">{charName || 'Character Name'}</h3>
                  <p className="text-sm text-slate-500 capitalize">{charRole || 'Role'}</p>
                </div>
              </div>
            </div>

            {/* Basic Information */}
            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <h3 className="text-sm font-semibold text-slate-900 mb-4">Basic Information</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Name *</label>
                  <input
                    type="text"
                    value={charName}
                    onChange={(e) => setCharName(e.target.value)}
                    placeholder="Enter character name..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                    required
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Role *</label>
                  <select
                    value={charRole}
                    onChange={(e) => setCharRole(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                    required
                  >
                    <option value="">Select a role...</option>
                    {roles.map(role => (
                      <option key={role} value={role} className="capitalize">
                        {role}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Appearance */}
            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <h3 className="text-sm font-semibold text-slate-900 mb-4">Appearance</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Icon</label>
                    <select
                      value={emoji}
                      onChange={(e) => setEmoji(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                    >
                      {emojis.map(e => (
                        <option key={e} value={e}>{e} {e}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Color</label>
                    <select
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                    >
                      {colors.map(c => (
                        <option key={c.value} value={c.value}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Character Image URL</label>
                  <input
                    type="url"
                    value={charImage}
                    onChange={(e) => setCharImage(e.target.value)}
                    placeholder="https://example.com/character.jpg"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                  />
                  <p className="text-xs text-slate-500 mt-1">Optional: Add an image URL</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Background Image URL</label>
                  <input
                    type="url"
                    value={bgImage}
                    onChange={(e) => setBgImage(e.target.value)}
                    placeholder="https://example.com/background.jpg"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                  />
                  <p className="text-xs text-slate-500 mt-1">Optional: Background for card hover</p>
                </div>
              </div>
            </div>

            {/* Additional Attributes */}
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() => setShowMoreDetails(!showMoreDetails)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-2">
                  {showMoreDetails ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  <span className="text-sm font-semibold text-slate-900">Custom Attributes</span>
                  {Object.keys(charDetails).length > 0 && (
                    <span className="px-2 py-0.5 bg-slate-900 text-white text-xs rounded-full">
                      {Object.keys(charDetails).length}
                    </span>
                  )}
                </div>
              </button>

              {showMoreDetails && (
                <div className="px-6 py-4 border-t border-slate-200 space-y-4">
                  {Object.entries(charDetails).map(([key, value]) => (
                    <div key={key} className="flex gap-2">
                      <div className="flex-1">
                        <label className="block text-xs font-medium text-slate-700 mb-1.5 capitalize">
                          {key}
                        </label>
                        <input
                          type="text"
                          value={value}
                          onChange={(e) =>
                            setCharDetails(prev => ({ ...prev, [key]: e.target.value }))
                          }
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = { ...charDetails };
                          delete updated[key];
                          setCharDetails(updated);
                        }}
                        className="mt-6 p-2 hover:bg-red-50 rounded-lg"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  ))}

                  <div className="flex gap-2 pt-2">
                    <input
                      type="text"
                      placeholder="Attribute name (e.g. level, health)"
                      value={newFieldName}
                      onChange={(e) => setNewFieldName(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const trimmed = newFieldName.trim();
                          if (trimmed && !charDetails[trimmed]) {
                            setCharDetails(prev => ({ ...prev, [trimmed]: '' }));
                            setNewFieldName('');
                          }
                        }
                      }}
                      className="flex-1 px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const trimmed = newFieldName.trim();
                        if (trimmed && !charDetails[trimmed]) {
                          setCharDetails(prev => ({ ...prev, [trimmed]: '' }));
                          setNewFieldName('');
                        }
                      }}
                      className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      Add
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onSubmit}
            className="px-6 py-2 bg-slate-900 text-white text-sm rounded-lg hover:bg-slate-800 font-medium transition-colors"
          >
            {isEditing ? 'Save Changes' : 'Create Character'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Characters;