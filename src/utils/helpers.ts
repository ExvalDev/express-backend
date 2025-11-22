import { Language } from '@/types/enums/Language';

/**
 * Safely parses a JSON-encoded filter string to an object.
 *
 * @param {string} filterString - The JSON string to parse (may be empty/undefined).
 * @returns {Record<string, any>} Parsed object; empty object if input is falsy.
 * @throws {Error} When the string is not valid JSON.
 */
export function parseFilterString(filterString: string): Record<string, any> {
  try {
    return filterString ? JSON.parse(filterString) : {};
  } catch {
    throw new Error('Invalid JSON format in filter parameter.');
  }
}

/**
 * Validates a language string against supported languages.
 *
 * @param {string} language - Candidate language code.
 * @returns {string} The same language if supported; otherwise the default (EN).
 */
export function checkLanguage(language: string): string {
  const supportedLanguages: string[] = Object.values(Language);
  return supportedLanguages.includes(language) ? language : Language.EN;
}

export function getCurrentDate(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}