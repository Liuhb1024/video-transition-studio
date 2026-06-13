export type PromptVariables = Record<string, string | number | boolean | null | undefined>;

export function renderPromptTemplate(template: string, variables: PromptVariables) {
  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (match, key: string) => {
    const value = variables[key];
    if (value === undefined || value === null || value === "") {
      return match;
    }
    return String(value);
  });
}

export function extractPromptVariables(template: string) {
  const variables = new Set<string>();
  for (const match of template.matchAll(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g)) {
    variables.add(match[1]);
  }
  return Array.from(variables);
}
