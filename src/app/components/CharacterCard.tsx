interface Character {
    id: number;
    name: string;
    role: string;
    image: string;
    bgImage?: string;
    color?: string;
    emoji?: string;
    details: {
        money: string;
        potion: string;
        [key: string]: string; // For other potential details
    };
}

export const CharacterCard = ({ character, onStatsClick, onDelete }: { character: Character; onStatsClick: () => void; onDelete?: () => void }) => {
    return (
        <div className="bg-gray-500/20 rounded-sm shadow-lg overflow-hidden flex flex-col h-full relative group">
            {onDelete && (
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete();
                    }}
                    className="absolute top-2 right-2 z-10 bg-red-600/80 hover:bg-red-700 text-white p-1.5 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity"
                >
                    🗑️
                </button>
            )}
            <div className="h-48 overflow-hidden relative">
                <img
                    loading="lazy"
                    src={character.bgImage !== '' ? character.bgImage : character.image ? character.image : 'https://static.vecteezy.com/system/resources/previews/002/104/350/non_2x/abstract-dynamic-3d-gradient-color-wave-shape-background-vector.jpg'}
                    alt={character.name}
                    className="w-full h-full object-cover"
                />

                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2">
                    <h3 className="font-semibold text-lg text-white">
                        {character.emoji || '👤'} {character.name}
                    </h3>
                    <p className="text-sm text-gray-300">{character.role}</p>
                </div>
            </div>
            <div className="p-4 flex-grow">
                <button
                    onClick={onStatsClick}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-sm transition-colors mt-2"
                >
                    View Stats
                </button>
            </div>
        </div>
    );
};

export const CharacterStatsModal = ({ character, onClose }: { character: Character; onClose: () => void }) => {
    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-lg z-[60] flex items-center justify-center p-4">
            <div className="bg-gray-800/90 border border-gray-700 rounded-sm shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
                <div className="flex items-center justify-between p-6 border-b border-gray-700">
                    <h2 className="text-2xl font-bold text-white">
                        {character.emoji || '👤'} {character.name}'s Stats
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-gray-700 text-gray-300 hover:text-white"
                    >
                        ❌
                    </button>
                </div>

                <div className="p-6 overflow-y-auto">
                    <div className="flex flex-col md:flex-row gap-6">
                        <div className="w-full md:w-1/3">
                            <img
                                src={character.image}
                                alt={character.name}
                                className="w-full h-auto rounded-sm object-cover shadow-lg"
                            />
                            <div className={`mt-4 p-3 rounded-sm text-center ${character.color || 'bg-gray-700'}`}>
                                <p className="text-lg font-semibold">{character.role}</p>
                            </div>
                        </div>

                        <div className="w-full md:w-2/3 space-y-4">
                            <div className="bg-gray-700/50 p-4 rounded-sm">
                                <h3 className="font-semibold text-lg text-yellow-400 mb-2">Details</h3>
                                <div className="grid grid-cols-2 gap-3">
                                    {Object.entries(character.details).map(([key, value]) => (
                                        <div key={key} className="bg-gray-600/50 p-3 rounded">
                                            <p className="text-sm text-gray-300 capitalize">{key}</p>
                                            <p className="text-lg font-medium text-white">{value}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-gray-700/50 p-4 rounded-sm">
                                <h3 className="font-semibold text-lg text-yellow-400 mb-2">Inventory</h3>
                                <div className="flex flex-wrap gap-2">
                                    {/* Example items - customize based on your actual data */}
                                    <div className="bg-gray-600/50 px-3 py-2 rounded-full flex items-center gap-1">
                                        <span>💰</span>
                                        <span>Gold: {character.details.money}</span>
                                    </div>
                                    <div className="bg-gray-600/50 px-3 py-2 rounded-full flex items-center gap-1">
                                        <span>🧪</span>
                                        <span>Potions: {character.details.potion}</span>
                                    </div>
                                    {/* Add more inventory items as needed */}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-4 border-t border-gray-700 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-sm"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};
