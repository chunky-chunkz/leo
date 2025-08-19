import { atom, useAtom } from "jotai"
import { useEffect } from "react"

const STORAGE_KEY = "session"
const SESSION_EVENT = "session-changed"
const sessionAtom = atom(null)

export function getJWTToken() {
    const session = getSession()
    return session?.token
}

export function getSession() {
    const session = localStorage.getItem(STORAGE_KEY)
    return session ? JSON.parse(session) : null
}

export function saveSession(session) {
    if (!session || !session.token || !session.user) {
        console.error("Invalid session data", session)
        return
    }
    // Add expiration time (24 hours from now)
    session.expiresAt = new Date().getTime() + 24 * 60 * 60 * 1000
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    sessionStorage.setItem("token", session.token)
    sessionStorage.setItem("user", JSON.stringify(session.user))
    window.dispatchEvent(new CustomEvent(SESSION_EVENT, { detail: session }))
}

export function removeSession() {
    localStorage.removeItem(STORAGE_KEY)
    sessionStorage.removeItem("token")
    sessionStorage.removeItem("user")
    window.dispatchEvent(new CustomEvent(SESSION_EVENT, { detail: null }))
}

export function useSession() {
    const [session, setSession] = useAtom(sessionAtom)

    useEffect(() => {
        const savedSession = localStorage.getItem(STORAGE_KEY)
        if (savedSession) {
            try {
                const sessionValues = JSON.parse(savedSession)
                // Check if session is expired
                if (sessionValues.expiresAt && new Date().getTime() > sessionValues.expiresAt) {
                    removeSession()
                    setSession(null)
                } else {
                    setSession(sessionValues)
                    // Sync with sessionStorage
                    sessionStorage.setItem("token", sessionValues.token)
                    sessionStorage.setItem("user", JSON.stringify(sessionValues.user))
                }
            } catch (e) {
                console.error(e)
                removeSession()
                setSession(null)
            }
        }

        const handleStorageChange = (event) => {
            if (event.key === STORAGE_KEY) {
                try {
                    if (event.newValue) {
                        const newSession = JSON.parse(event.newValue)
                        setSession(newSession)
                        // Sync with sessionStorage
                        sessionStorage.setItem("token", newSession.token)
                        sessionStorage.setItem("user", JSON.stringify(newSession.user))
                    } else {
                        setSession(null)
                        sessionStorage.removeItem("token")
                        sessionStorage.removeItem("user")
                    }
                } catch (e) {
                    console.error(e)
                    removeSession()
                    setSession(null)
                }
            }
        }

        const handleCustomSessionChange = (event) => {
            setSession(event.detail)
        }

        window.addEventListener("storage", handleStorageChange)
        window.addEventListener(SESSION_EVENT, handleCustomSessionChange)

        return () => {
            window.removeEventListener("storage", handleStorageChange)
            window.removeEventListener(SESSION_EVENT, handleCustomSessionChange)
        }
    }, [])

    return session
}

export function useCurrentUser() {
    const session = useSession()
    return session?.user
}
