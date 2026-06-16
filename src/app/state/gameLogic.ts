import type { Condition, DialogueBlock, Dialogue } from '../types';

const OPERATORS = {
  EQUALS: '==',
  NOT_EQUALS: '!=',
  GREATER: '>',
  LESS: '<',
  GREATER_EQUAL: '>=',
  LESS_EQUAL: '<=',
  RANDOM: 'random',
  MAIN_EVENT: 'mainEvent',
} as const;

const RANDOM_ATTRIBUTE = '0';

export const checkConditions = (
  conditions: Condition[] | undefined,
  characterStats: Record<string, Record<string, string>>,
  storyRandom: number
): boolean => {
  if (!conditions || conditions.length === 0) return true;

  return conditions.every(condition => {
    try {
      return checkSingleCondition(condition, characterStats, storyRandom);
    } catch (error) {
      console.error('Error checking condition:', condition, error);
      return false;
    }
  });
};

const checkSingleCondition = (
  condition: Condition,
  characterStats: Record<string, Record<string, string>>,
  storyRandom: number
): boolean => {
  const { character, attribute, operator, value } = condition;

  // Validate condition structure
  if (!operator) return true;
  if (operator !== OPERATORS.RANDOM && (!character || !attribute || value === undefined)) {
    return true;
  }

  // Handle random event conditions
  if (attribute === RANDOM_ATTRIBUTE) {
    return compareValues(storyRandom, parseFloat(value), operator);
  }

  // Get character stat value
  const currentValue = characterStats[character]?.[attribute];
  if (currentValue === undefined) {
    console.warn(`Stat not found: ${character}.${attribute}`);
    return false;
  }

  // Handle random operator
  if (operator === OPERATORS.RANDOM) {
    const threshold = parseFloat(value);
    return !isNaN(threshold) && Math.random() * 10 <= threshold;
  }

  // Compare values
  const numericValue = parseFloat(value);
  const numericCurrent = parseFloat(currentValue);

  if (!isNaN(numericValue) && !isNaN(numericCurrent)) {
    return compareValues(numericCurrent, numericValue, operator);
  }

  // String comparison fallback
  return operator === OPERATORS.EQUALS 
    ? currentValue == value 
    : currentValue != value;
};

const compareValues = (
  current: number,
  target: number,
  operator: string
): boolean => {
  switch (operator) {
    case OPERATORS.EQUALS: return current === target;
    case OPERATORS.NOT_EQUALS: return current !== target;
    case OPERATORS.GREATER: return current > target;
    case OPERATORS.LESS: return current < target;
    case OPERATORS.GREATER_EQUAL: return current >= target;
    case OPERATORS.LESS_EQUAL: return current <= target;
    default: return false;
  }
};

export const applyEffects = (
  effects: Condition[],
  characterStats: Record<string, Record<string, string>>
): Record<string, Record<string, string>> => {
  if (!effects || effects.length === 0) return characterStats;

  const newStats = JSON.parse(JSON.stringify(characterStats));

  effects.forEach(effect => {
    try {
      applySingleEffect(effect, newStats);
    } catch (error) {
      console.error('Error applying effect:', effect, error);
    }
  });

  return newStats;
};

const applySingleEffect = (
  effect: Condition,
  stats: Record<string, Record<string, string>>
): void => {
  const { character, attribute, operator, value } = effect;

  if (!character || !attribute || value === undefined) return;
  if (!stats[character]) {
    console.warn(`Character not found: ${character}`);
    return;
  }

  const characterStat = stats[character];
  const currentValue = characterStat[attribute] ?? '0';
  const isNumeric = !isNaN(parseFloat(currentValue));

  if (isNumeric) {
    applyNumericEffect(characterStat, attribute, currentValue, operator, value);
  } else {
    applyStringEffect(characterStat, attribute, currentValue, operator, value);
  }
};

const applyNumericEffect = (
  stat: Record<string, string>,
  attribute: string,
  currentValue: string,
  operator: string,
  value: string
): void => {
  const numCurrent = parseFloat(currentValue);
  const numValue = parseFloat(value);

  if (isNaN(numValue)) return;

  let result = numCurrent;

  switch (operator) {
    case '=': result = numValue; break;
    case '+': result = numCurrent + numValue; break;
    case '-': result = Math.max(0, numCurrent - numValue); break;
    case '*': result = numCurrent * numValue; break;
    case '/': result = numValue !== 0 ? Math.floor(numCurrent / numValue) : numCurrent; break;
  }

  stat[attribute] = result.toString();
};

const applyStringEffect = (
  stat: Record<string, string>,
  attribute: string,
  currentValue: string,
  operator: string,
  value: string
): void => {
  switch (operator) {
    case '=': stat[attribute] = value; break;
    case '+': stat[attribute] = currentValue + value; break;
  }
};

export const getValidBlocks = (
  blocks: DialogueBlock[] | undefined,
  characterStats: Record<string, Record<string, string>>,
  storyRandom: number
): DialogueBlock[] => {
  if (!blocks) return [];
  
  return blocks.filter(block => 
    checkConditions(block.conditions, characterStats, storyRandom)
  );
};

export const selectRandomDialogue = (
  blocks: DialogueBlock[],
  characterStats: Record<string, Record<string, string>>,
  storyRandom: number
): Dialogue[] => {
  const validBlocks = getValidBlocks(blocks, characterStats, storyRandom);
  
  return validBlocks
    .filter(block => block.dialogues && block.dialogues.length > 0)
    .map(block => {
      const randomIndex = Math.floor(Math.random() * block.dialogues.length);
      return block.dialogues[randomIndex];
    });
};