export const hospitalThemes = {
  clinical: { light: "#0E7490", dark: "#14B8A6" },
  cardiology: { light: "#BE123C", dark: "#FDA4AF" },
  wellness: { light: "#047857", dark: "#6EE7B7" },
  diagnostic: { light: "#4338CA", dark: "#A5B4FC" },
} as const

export type HospitalTheme = keyof typeof hospitalThemes
export type ThemeMode = "light" | "dark"
