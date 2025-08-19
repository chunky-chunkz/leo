import { redirect, useLoaderData, useNavigate, useRouteError } from "react-router-dom"
import { getSession } from "@/lib/session"
import EditProfileForm from "../components/EditProfileForm"
import styles from "./EditProfileRoute.module.css"

function getAuthInfo() {
    const session = getSession()
    if (!session?.user) return null
    return {
        token: session.token,
        user: session.user
    }
}

export async function loader() {
    const auth = getAuthInfo()
    if (!auth) return redirect("/login")

    const session = getSession()
    
    // Different API endpoints for student and coach
    if (auth.user.role === 'COACH' && auth.user.coachId) {
        const res = await fetch(`http://localhost:8080/coaches/${auth.user.coachId}`, {
            headers: {
                Authorization: `Bearer ${auth.token}`
            }
        })

        if (!res.ok) {
            if (res.status === 404) {
                throw new Error("Coach-Profil nicht gefunden. Bitte melde dich erneut an.")
            }
            throw new Error("Coach-Profil konnte nicht geladen werden.")
        }
        
        const coachData = await res.json()
        return {
            ...coachData,
            email: auth.user.email,
            isCoach: true
        }
    } else if (auth.user.studentId) {
        const res = await fetch(`http://localhost:8080/students/${auth.user.studentId}`, {
            headers: {
                Authorization: `Bearer ${auth.token}`
            }
        })

        if (!res.ok) {
            if (res.status === 404) {
                throw new Error("Profil nicht gefunden. Bitte melde dich erneut an.")
            }
            throw new Error("Profil konnte nicht geladen werden.")
        }
        
        const userData = await res.json()
        return {
            ...userData,
            email: auth.user.email,
            isCoach: false
        }
    }

    throw new Error("Ungültiger Benutzertyp")
}

export async function action({ request }) {
    const auth = getAuthInfo()
    if (!auth) return redirect("/login")

    const formData = await request.formData()
    const updates = Object.fromEntries(formData)
    
    try {
        const session = getSession()

        if (auth.user.role === 'COACH' && auth.user.coachId) {
            // Handle coach profile updates
            delete updates.bms // Remove student-specific fields
            
            const res = await fetch(`http://localhost:8080/coaches/${auth.user.coachId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${session.token}`,
                },
                body: JSON.stringify({
                    birthdate: updates.birthdate,
                    city: updates.city,
                    team: updates.team,
                    specialization: updates.specialization,
                    phone: updates.phone
                }),
            })

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}))
                throw new Error(errorData.message || "Fehler beim Speichern der Coach-Daten.")
            }
        } else if (auth.user.studentId) {
            // Handle student profile updates
            updates.bms = formData.get("bms") === "on"
            if (!updates.password) {
                delete updates.password // Remove password if empty
            }

            const res = await fetch(`http://localhost:8080/students/${auth.user.studentId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${session.token}`,
                },
                body: JSON.stringify(updates),
            })

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}))
                throw new Error(errorData.message || "Fehler beim Speichern der Änderungen.")
            }
        } else {
            throw new Error("Ungültiger Benutzertyp")
        }

        return redirect("/profile")
    } catch (error) {
        throw error
    }
}

export default function EditProfileRoute() {
    const data = useLoaderData()
    
    return (
        <div className={styles.container}>
            <EditProfileForm user={data} />
        </div>
    )
}

EditProfileRoute.ErrorBoundary = function ErrorBoundary() {
    const error = useRouteError()
    const navigate = useNavigate()
    
    return (
        <div className={styles.error}>
            <h1>Oops!</h1>
            <p>{error.message || "Ein unerwarteter Fehler ist aufgetreten."}</p>
            <button onClick={() => navigate("/profile")} className={styles.button}>
                Zurück zum Profil
            </button>
        </div>
    )
}
