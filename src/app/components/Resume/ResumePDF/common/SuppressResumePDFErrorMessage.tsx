"use client";

/**
 * Suppress ResumePDF development errors.
 * See ResumePDF doc string for context.
 */
if (typeof window !== "undefined" && window.location.hostname === "localhost") {
  const consoleError = console.error;
  // react-pdf element names, and react-pdf-only props React warns about in DOM mode
  const SUPPRESSED_WARNINGS = ["DOCUMENT", "PAGE", "TEXT", "VIEW", "minPresenceAhead", "non-boolean attribute"];
  console.error = function filterWarnings(msg, ...args) {
    // Arguments aren't always strings (e.g. Error objects), so check every string part
    const text = [msg, ...args].filter((a) => typeof a === "string").join(" ");
    if (!SUPPRESSED_WARNINGS.some((entry) => text.includes(entry))) {
      consoleError(msg, ...args);
    }
  };
}

export const SuppressResumePDFErrorMessage = () => {
  return <></>;
};
