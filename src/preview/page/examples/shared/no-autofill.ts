/**
 * For text fields. Nobody has an account on the example pages, so the browser
 * and password managers should not offer to fill in or save anything there.
 */
export const noAutofill = {
  autoComplete: "off",
  "data-1p-ignore": true, // 1Password
  "data-bwignore": true, // Bitwarden
  "data-form-type": "other", // Dashlane
  "data-lpignore": true, // LastPass
} as const
