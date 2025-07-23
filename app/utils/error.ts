/**
 * Safely extracts error message from different error object formats
 * Handles Nuxt error objects, API errors, and standard Error objects
 *
 * @param error - The error object to extract message from
 * @param fallback - Fallback message if no valid message is found
 * @returns A safe string error message
 */
export function extractErrorMessage(error: any, fallback: string = 'Unknown error occurred'): string {
  if (typeof error === 'string') {
    return error;
  }

  if (!error || typeof error !== 'object') {
    return fallback;
  }

  // Try different error message properties in order of preference
  const messagePaths = [
    'message',
    'statusMessage',
    'data.message',
    'data.statusMessage',
    'data.error',
    'error',
    'reason'
  ];

  for (const path of messagePaths) {
    const value = getNestedProperty(error, path);
    if (typeof value === 'string' && value.trim().length > 0) {
      return value;
    }
  }

  return fallback;
}

/**
 * Gets a nested property from an object using dot notation
 * @param obj - Object to get property from
 * @param path - Dot notation path (e.g., 'data.message')
 * @returns The value at the path or undefined
 */
function getNestedProperty(obj: any, path: string): any {
  return path.split('.').reduce((current, key) => {
    return current && current[key] !== undefined ? current[key] : undefined;
  }, obj);
}

/**
 * Creates a standardized error object with safe message extraction
 * @param error - The original error
 * @param fallback - Fallback message
 * @returns A new Error object with extracted message
 */
export function createSafeError(error: any, fallback: string = 'Unknown error occurred'): Error {
  const message = extractErrorMessage(error, fallback);
  const safeError = new Error(message);

  // Preserve original error data for debugging
  if (error && typeof error === 'object') {
    (safeError as any).originalError = error;
  }

  return safeError;
}