// URL hash state management utilities

const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{3,6}$/;
const MAX_HASH_SIZE = 10000; // 10KB limit
const DANGEROUS_KEYS = ['__proto__', 'constructor', 'prototype'];

export function serializeState(state: any): string {
  try {
    const json = JSON.stringify(state);
    return btoa(json);
  } catch (e) {
    console.error('Failed to serialize state:', e);
    return '';
  }
}

export function deserializeState(hash: string): any | null {
  try {
    // Remove leading #/ if present
    const cleaned = hash.replace(/^#\/?/, '');

    if (!cleaned) return null;
    if (cleaned.length > MAX_HASH_SIZE) {
      console.warn('Hash too large, ignoring');
      return null;
    }

    const json = atob(cleaned);
    const parsed = JSON.parse(json);

    return validateState(parsed);
  } catch (e) {
    console.error('Failed to deserialize hash:', e);
    return null;
  }
}

function validateState(state: any): any | null {
  if (!state || typeof state !== 'object') return null;

  // Validate numeric properties
  const rows = Number(state.rows);
  const cols = Number(state.cols);
  const selectedPattern = Number(state.selectedPattern);

  if (!isValidNumber(rows, 1, 100)) return null;
  if (!isValidNumber(cols, 1, 100)) return null;
  if (!isValidNumber(selectedPattern, 0, 10000)) return null;

  // Validate patterns
  const patterns = validatePatterns(state.patterns);
  if (!patterns) return null;

  // Validate mappings
  const mappings = validateMappings(state.mappings);
  if (!mappings) return null;

  // Validate selected
  const selected = validateSelected(state.selected);
  if (!selected) return null;

  return {
    rows,
    cols,
    selectedPattern,
    patterns,
    mappings,
    selected
  };
}

function isValidNumber(val: any, min: number, max: number): boolean {
  return typeof val === 'number' && !isNaN(val) && val >= min && val <= max;
}

function validatePatterns(patterns: any): Record<number, string> | null {
  if (!patterns || typeof patterns !== 'object') return null;

  const validated: Record<number, string> = {};

  for (const [key, value] of Object.entries(patterns)) {
    // Check for dangerous keys
    if (DANGEROUS_KEYS.includes(key)) continue;

    const numKey = Number(key);
    if (!isValidNumber(numKey, 0, 10000)) continue;
    if (typeof value !== 'string') continue;
    if (!HEX_COLOR_REGEX.test(value)) continue;

    validated[numKey] = value;
  }

  return validated;
}

function validateMappings(mappings: any): Record<string, number> | null {
  if (!mappings || typeof mappings !== 'object') return null;

  const validated: Record<string, number> = {};

  for (const [key, value] of Object.entries(mappings)) {
    // Check for dangerous keys
    if (DANGEROUS_KEYS.includes(key)) continue;

    // Validate coordinate format "x,y"
    if (typeof key !== 'string' || !/^\d+,\d+$/.test(key)) continue;

    const numValue = Number(value);
    if (!isValidNumber(numValue, 0, 10000)) continue;

    validated[key] = numValue;
  }

  return validated;
}

function validateSelected(selected: any): Record<string, boolean> | null {
  if (!selected || typeof selected !== 'object') return null;

  const validated: Record<string, boolean> = {};

  for (const [key, value] of Object.entries(selected)) {
    // Check for dangerous keys
    if (DANGEROUS_KEYS.includes(key)) continue;

    // Validate coordinate format "x,y"
    if (typeof key !== 'string' || !/^\d+,\d+$/.test(key)) continue;
    if (typeof value !== 'boolean') continue;

    validated[key] = value;
  }

  return validated;
}
