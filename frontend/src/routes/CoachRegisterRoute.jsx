import { Link, redirect, useActionData, useNavigate, useRouteError } from "react-router-dom"
import CoachRegisterForm from "@/components/CoachRegisterForm"
import styles from "./RegisterRoute.module.css" // Wiederverwendung des bestehenden CSS
import { signUpCoach } from "@/lib/auth"
import { useCurrentUser } from "@/lib/session"
import { useEffect } from "react"

function ErrorBoundary() {
    const error = useRouteError()
    return (
        <div>
            <h2>Coach-Registrierung fehlgeschlagen</h2>
            <p>{error.message}</p>
            <Link to="/coach-register">Erneut versuchen</Link>
        </div>
    )
}

async function clientAction({ request }) {
    const formData = await request.formData()
    const coach = Object.fromEntries(formData)
    
    // Grundlegende Validierung
    const errors = {}
    if (!coach.username) errors.username = "Benutzername ist erforderlich"
    if (!coach.email) errors.email = "E-Mail ist erforderlich"
    if (!coach.password) errors.password = "Passwort ist erforderlich"
    if (coach.password && coach.password.length < 6) errors.password = "Passwort muss mindestens 6 Zeichen haben"
    if (!coach.birthdate) errors.birthdate = "Geburtsdatum ist erforderlich"
    if (!coach.city) errors.city = "Ort ist erforderlich"
    if (!coach.team) errors.team = "Team ist erforderlich"
    if (!coach.specialization) errors.specialization = "Fachbereich ist erforderlich"
    if (!coach.phone) errors.phone = "Telefonnummer ist erforderlich"
    
    if (Object.keys(errors).length > 0) {
        return errors
    }

    try {
        await signUpCoach(coach)
        return redirect("/dashboard?coachCreated=true")
    } catch (error) {
        throw error
    }
}

// Loader zur Überprüfung der Administratorrechte
export async function loader({ request }) {
    const session = localStorage.getItem("session")
    if (!session) {
        return redirect("/login")
    }
    
    const user = JSON.parse(session).user
    if (user.role !== 'ADMIN') {
        return redirect("/dashboard")
    }
    
    return null
}

export const action = clientAction

export default function CoachRegisterRoute() {
    const errors = useActionData()
    const navigate = useNavigate()
    const currentUser = useCurrentUser()
    
    // Überprüfung, ob der Benutzer ein Administrator ist
    useEffect(() => {
        if (!currentUser || currentUser.role !== 'ADMIN') {
            navigate('/dashboard')
        }
    }, [currentUser, navigate])

    return (
        <div className={styles.container}>
            <div className={styles.registerForm}>
                <CoachRegisterForm errors={errors} />
            </div>
        </div>
    )
}

CoachRegisterRoute.action = clientAction
CoachRegisterRoute.loader = loader
CoachRegisterRoute.ErrorBoundary = ErrorBoundary