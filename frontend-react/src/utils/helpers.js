// ─────────────────────────────────────────────────────────────
// helpers.js — Utility functions used across the entire app
// ─────────────────────────────────────────────────────────────

// extractArray: safely pulls a plain JS array out of whatever the backend returns.
// The .NET JSON serializer sometimes wraps arrays as { $values: [...] } instead of a plain [].
// This function handles both cases so every page gets a normal array.
export const extractArray = (data) => {
  // If it's already a normal array, return it as-is
  if (Array.isArray(data)) {
    return data;
  }
  // If it's a .NET $values object, extract the inner array
  if (data?.$values) {
    return data.$values;
  }
  // If the data is wrapped in a .data property
  if (data?.data) {
    return data.data;
  }
  // Fallback: return empty array so the app never crashes
  return [];
};

// extractErrorMessage: pulls a readable error string from any Axios error shape.
// The backend can return errors in many different formats, so this checks each one.
export const extractErrorMessage = (err) => {
  return (
    // ASP.NET validation errors come as { errors: { field: ["message"] } }
    err?.response?.data?.errors
      ? Object.values(err.response.data.errors).flat().join(', ')
      // Standard API error message
      : err?.response?.data?.message ||
        // ASP.NET problem details title
        err?.response?.data?.title ||
        // Raw response body string
        err?.response?.data ||
        // Generic network/JS error
        err?.message ||
        'Something went wrong'
  );
};

export default {
  extractArray,
  extractErrorMessage,
};
