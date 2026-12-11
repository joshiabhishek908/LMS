let activeSession = null

export function setAuthSession(session) {
  activeSession = session
}

export function getAuthSession() {
  return activeSession
}

export function clearAuthSession() {
  activeSession = null
}
