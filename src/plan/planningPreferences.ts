export const GOPHER_PROTECTION_KEY = 'garden-grid.gopher-protection-confirmed'

export function readGopherProtectionConfirmed() {
  if (typeof window === 'undefined') return false
  return window.localStorage.getItem(GOPHER_PROTECTION_KEY) === 'true'
}
