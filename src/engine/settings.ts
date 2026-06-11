const SETTINGS_KEY = 'katakana-reader-settings-v1'

export interface Settings {
  /** Blur the answer options until the user says they've read the word. */
  hideAnswers: boolean
}

const defaults: Settings = { hideAnswers: false }

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (raw) return { ...defaults, ...JSON.parse(raw) }
  } catch {
    // corrupted — fall back to defaults
  }
  return { ...defaults }
}

export function saveSettings(s: Settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s))
}
