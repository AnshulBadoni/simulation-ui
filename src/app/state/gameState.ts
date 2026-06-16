import type { StoryOption } from "../types";

export enum GameActionType {
  SAVE_HISTORY = 'SAVE_HISTORY',
  GO_BACK = 'GO_BACK',
  NEXT_DIALOGUE = 'NEXT_DIALOGUE',
  NEXT_IMAGE = 'NEXT_IMAGE',
  NEXT_OPTION_DIALOGUE = 'NEXT_OPTION_DIALOGUE',
  SHOW_OPTIONS = 'SHOW_OPTIONS',
  SELECT_OPTION = 'SELECT_OPTION',
  START_OPTION_DIALOGUE = 'START_OPTION_DIALOGUE',
  END_OPTION_DIALOGUE = 'END_OPTION_DIALOGUE',
  SUPPRESS_DEFAULT_DIALOGUE = 'SUPPRESS_DEFAULT_DIALOGUE',
  MOVE_TO_PIECE = 'MOVE_TO_PIECE',
  TOGGLE_DETAILS = 'TOGGLE_DETAILS',
  TOGGLE_SETTINGS = 'TOGGLE_SETTINGS',
}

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

export const initialGameState: GameState = {
  currentStoryId: 0,
  currentDialogueIndex: 0,
  currentImageIndex: 0,
  currentOptionDialogueIndex: 0,
  showOptions: false,
  showOptionDialogue: false,
  suppressDefaultDialogue: false,
  selectedOption: null,
  characterStats: {},
  usedOptions: new Set(),
  storyRandom: 0,
  history: [],
  showDetails: false,
  showSettings: false,
  canAdvanceDialogue: false,
  canAdvanceImage: false,
  canAdvanceOptionDialogue: false,
};

type GameAction =
  | { type: GameActionType.SAVE_HISTORY }
  | { type: GameActionType.GO_BACK }
  | { type: GameActionType.NEXT_DIALOGUE }
  | { type: GameActionType.NEXT_IMAGE }
  | { type: GameActionType.NEXT_OPTION_DIALOGUE }
  | { type: GameActionType.SHOW_OPTIONS }
  | { type: GameActionType.SELECT_OPTION; payload: { option: StoryOption; stats: Record<string, Record<string, string>> } }
  | { type: GameActionType.START_OPTION_DIALOGUE }
  | { type: GameActionType.END_OPTION_DIALOGUE }
  | { type: GameActionType.SUPPRESS_DEFAULT_DIALOGUE }
  | { type: GameActionType.MOVE_TO_PIECE; payload: { pieceId: number; randomEvent?: number } }
  | { type: GameActionType.TOGGLE_DETAILS }
  | { type: GameActionType.TOGGLE_SETTINGS };

export const gameReducer = (state: GameState, action: GameAction): GameState => {
  switch (action.type) {
    case GameActionType.SAVE_HISTORY:
      return {
        ...state,
        history: [...state.history, { ...state }],
      };

    case GameActionType.GO_BACK:
      if (state.history.length === 0) return state;
      const previous = state.history[state.history.length - 1];
      return {
        ...previous,
        history: state.history.slice(0, -1),
      };

    case GameActionType.NEXT_DIALOGUE:
      return {
        ...state,
        currentDialogueIndex: state.currentDialogueIndex + 1,
      };

    case GameActionType.NEXT_IMAGE:
      return {
        ...state,
        currentImageIndex: state.currentImageIndex + 1,
      };

    case GameActionType.NEXT_OPTION_DIALOGUE:
      return {
        ...state,
        currentOptionDialogueIndex: state.currentOptionDialogueIndex + 1,
      };

    case GameActionType.SHOW_OPTIONS:
      return {
        ...state,
        showOptions: true,
        showOptionDialogue: false,
      };

    case GameActionType.SELECT_OPTION:
      const optionKey = `${state.currentStoryId}::${action.payload.option.option}`;
      return {
        ...state,
        selectedOption: action.payload.option,
        characterStats: action.payload.stats,
        usedOptions: new Set([...state.usedOptions, optionKey]),
        showOptions: false,
        currentImageIndex: 0,
      };

    case GameActionType.START_OPTION_DIALOGUE:
      return {
        ...state,
        showOptionDialogue: true,
        currentOptionDialogueIndex: 0,
      };

    case GameActionType.END_OPTION_DIALOGUE:
      return {
        ...state,
        showOptionDialogue: false,
        selectedOption: null,
      };

    case GameActionType.SUPPRESS_DEFAULT_DIALOGUE:
      return {
        ...state,
        suppressDefaultDialogue: true,
      };

    case GameActionType.MOVE_TO_PIECE:
      return {
        ...state,
        currentStoryId: action.payload.pieceId,
        currentDialogueIndex: 0,
        currentImageIndex: 0,
        currentOptionDialogueIndex: 0,
        showOptions: false,
        showOptionDialogue: false,
        suppressDefaultDialogue: false,
        selectedOption: null,
        usedOptions: new Set(),
        storyRandom: action.payload.randomEvent
          ? Math.floor(Math.random() * action.payload.randomEvent)
          : 0,
      };

    case GameActionType.TOGGLE_DETAILS:
      return {
        ...state,
        showDetails: !state.showDetails,
      };

    case GameActionType.TOGGLE_SETTINGS:
      return {
        ...state,
        showSettings: !state.showSettings,
      };

    default:
      return state;
  }
};