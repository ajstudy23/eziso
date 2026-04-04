/**
 * Extracts a human-readable error message from an API error response.
 * When the backend returns Joi validation errors with a `details` array,
 * this surfaces the specific field messages instead of the generic "Validation failed".
 *
 * @param {Error} error - The caught axios error
 * @param {string} fallback - Default message if nothing more specific is found
 * @returns {string}
 */
export function extractApiError(error, fallback = 'An error occurred') {
  const apiError = error.response?.data?.error;
  if (!apiError) return error.message || fallback;

  if (apiError.details?.length) {
    return apiError.details
      .map(d => d.message.replace(/^"[^"]*"\s*/, ''))
      .join(' · ');
  }

  return apiError.message || error.message || fallback;
}
