// lib/utils.js
// (Utility functions if needed; minimal for now)
export function formatDateToLocalISO(date) {
  return new Date(date).toISOString().slice(0, 16); // for input[type="datetime-local"]
}
