export interface Character {
  id: number;
  name: string;
  image: string;
  role: string;
  color: string;
  emoji: string;
  details: Record<string, string>;
  bgImage: string;
}

export interface StoryType {
  id?: number;
  title?: string;
  image?: string[];
  dialogue?: string[];
  narration?: string[];
  options?: string[];
  nextStoryPiece?: number;
}

export interface CharacterType {
  id?: number;
  image?: string;
  name?: string;
  role?: string;
  bgImage?: string;
  emoji?: string;
  details?: Record<string, string>;
  color?: string;
}

export interface Dialogue {
  character: string;
  dialogue: string;
}

export interface StoryOption {
  option: string;
  repeatedUntil?: number;
  nextPieceId?: number | null;
  effects: Condition[];
  dialogueBlocks: DialogueBlock[];
  images: StoryImage[];
}

export interface StoryImage {
  url: string;
  title?: string;
  conditions: Condition[];
}

export interface StoryPiece {
  id: number;
  title: string;
  images: StoryImage[];
  dialogueBlocks: DialogueBlock[];
  narration: string[];
  options: StoryOption[];
  nextStoryPiece: number;
}

/////////////////////////////////////////////

// ==================== Core Types ====================



export interface Condition {
  character: string;
  attribute: string;
  operator: string;
  value: string;
}

export interface Dialogue {
  character: string;
  dialogue: string;
}

export interface DialogueBlock {
  conditions: Condition[];
  dialogues: Dialogue[];
}


// ==================== State Types ====================

export interface GameState {
  currentStoryId: number;
  currentDialogueIndex: number;
  currentImageIndex: number;
  currentOptionDialogueIndex: number;
  showOptions: boolean;
  showOptionDialogue: boolean;
  suppressDefaultDialogue: boolean;
  selectedOption: StoryOption | null;
  characterStats: Record<string, Record<string, string>>;
  usedOptions: Set<string>;
  storyRandom: number;
  history: GameState[];
  showDetails: boolean;
  showSettings: boolean;
  canAdvanceDialogue: boolean;
  canAdvanceImage: boolean;
  canAdvanceOptionDialogue: boolean;
}

export interface SavedGame extends Omit<GameState, 'history' | 'usedOptions'> {
  timestamp: number;
  usedOptions: string[]; // Serialized version of Set
}

// ==================== Component Props ====================

export interface DialogueBoxProps {
  dialogue: Dialogue | undefined;
  character: Character | undefined;
  show: boolean;
}

export interface OptionsListProps {
  options: StoryOption[];
  onSelect: (option: StoryOption) => void;
}

export interface CharacterDetailsModalProps {
  isOpen: boolean;
  characters: Character[];
  characterStats: Record<string, Record<string, string>>;
  onClose: () => void;
}

export interface SettingsModalProps {
  isOpen: boolean;
  savedGames: SavedGame[];
  onClose: () => void;
  onSave: () => boolean;
  onLoad: (index: number) => SavedGame | null;
}

export interface BackgroundMediaProps {
  url: string;
  isVideo: boolean;
}

export interface CharacterCardProps {
  character: Character;
  stats: Record<string, string>;
  onClick: () => void;
}

export interface StatDisplayProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
}

// ==================== Utility Types ====================

export type OperatorType = '==' | '!=' | '>' | '<' | '>=' | '<=' | '=' | '+' | '-' | '*' | '/' | 'random' | 'mainEvent';

export type ConditionOperator = Extract<OperatorType, '==' | '!=' | '>' | '<' | '>=' | '<=' | 'random' | 'mainEvent'>;

export type EffectOperator = Extract<OperatorType, '=' | '+' | '-' | '*' | '/'>;

// ==================== Hook Return Types ====================

export interface UseGameDataReturn {
  story: StoryPiece[];
  characters: Character[];
  isLoading: boolean;
  error: string | null;
}

export interface UseDialogueManagerReturn {
  mainDialogues: Dialogue[];
  optionDialogues: Dialogue[];
}

export interface UseImageManagerReturn {
  currentImageUrl: string | undefined;
  isVideo: boolean;
  totalImages: number;
}

export interface UseGamePersistenceReturn {
  saveGame: () => boolean;
  loadGame: (index: number) => SavedGame | null;
  savedGames: SavedGame[];
  deleteSave: (index: number) => boolean;
}

// ==================== Validation Types ====================

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface StoryValidation extends ValidationResult {
  warnings: string[];
}

// ==================== Constants ====================

export const OPERATORS = {
  EQUALS: '==',
  NOT_EQUALS: '!=',
  GREATER: '>',
  LESS: '<',
  GREATER_EQUAL: '>=',
  LESS_EQUAL: '<=',
  SET: '=',
  ADD: '+',
  SUBTRACT: '-',
  MULTIPLY: '*',
  DIVIDE: '/',
  RANDOM: 'random',
  MAIN_EVENT: 'mainEvent',
} as const;

export const VIDEO_EXTENSIONS = ['.mp4', '.mkv', '.webm', '.avi', '.mov'] as const;

export const SPECIAL_ATTRIBUTES = {
  RANDOM_EVENT: '0',
} as const;

// ==================== Type Guards ====================

export const isDialogue = (obj: any): obj is Dialogue => {
  return (
    obj &&
    typeof obj === 'object' &&
    typeof obj.character === 'string' &&
    typeof obj.dialogue === 'string'
  );
};

export const isCondition = (obj: any): obj is Condition => {
  return (
    obj &&
    typeof obj === 'object' &&
    typeof obj.character === 'string' &&
    typeof obj.attribute === 'string' &&
    typeof obj.operator === 'string' &&
    typeof obj.value === 'string'
  );
};

export const isStoryPiece = (obj: any): obj is StoryPiece => {
  return (
    obj &&
    typeof obj === 'object' &&
    typeof obj.id === 'number' &&
    typeof obj.title === 'string' &&
    Array.isArray(obj.dialogueBlocks) &&
    Array.isArray(obj.images) &&
    Array.isArray(obj.options)
  );
};

export const isCharacter = (obj: any): obj is Character => {
  return (
    obj &&
    typeof obj === 'object' &&
    typeof obj.id === 'number' &&
    typeof obj.name === 'string' &&
    typeof obj.role === 'string' &&
    typeof obj.details === 'object'
  );
};

export const isStoryOption = (obj: any): obj is StoryOption => {
  return (
    obj &&
    typeof obj === 'object' &&
    typeof obj.option === 'string' &&
    (typeof obj.nextPieceId === 'number' || obj.nextPieceId === null) &&
    Array.isArray(obj.effects) &&
    Array.isArray(obj.dialogueBlocks) &&
    Array.isArray(obj.images)
  );
};

// ==================== Serialization Helpers ====================

export const serializeGameState = (state: GameState): SavedGame => {
  return {
    ...state,
    usedOptions: Array.from(state.usedOptions),
    timestamp: Date.now(),
  };
};

export const deserializeGameState = (saved: SavedGame): Partial<GameState> => {
  return {
    ...saved,
    usedOptions: new Set(saved.usedOptions),
    history: [],
  };
};