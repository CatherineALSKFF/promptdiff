export interface VariableInfo {
  name: string;
  pattern: string;
  count: number;
  positions: number[];
}

const VARIABLE_PATTERNS = [
  /\{\{([a-zA-Z_][a-zA-Z0-9_]*)\}\}/g,
  /\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g,
];

export function extractVariables(text: string): VariableInfo[] {
  const variableMap = new Map<string, VariableInfo>();

  for (const pattern of VARIABLE_PATTERNS) {
    const regex = new RegExp(pattern.source, pattern.flags);
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      const name = match[1];
      const fullMatch = match[0];

      if (variableMap.has(name)) {
        const existing = variableMap.get(name)!;
        existing.count++;
        existing.positions.push(match.index);
      } else {
        variableMap.set(name, {
          name,
          pattern: fullMatch,
          count: 1,
          positions: [match.index],
        });
      }
    }
  }

  return Array.from(variableMap.values());
}

export function highlightVariables(text: string): string {
  return text
    .replace(
      /\{\{([a-zA-Z_][a-zA-Z0-9_]*)\}\}/g,
      '<span class="variable-highlight">{{$1}}</span>',
    )
    .replace(
      /\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g,
      '<span class="variable-highlight">{$1}</span>',
    );
}

export const VARIABLE_REGEX = /(\{\{[a-zA-Z_][a-zA-Z0-9_]*\}\}|\{[a-zA-Z_][a-zA-Z0-9_]*\})/g;
