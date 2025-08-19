// filepath: c:\Development\projects\leo\frontend\src\routes\TimeEditRoute.jsx
import { useNavigate, useLoaderData, redirect, useRouteError, Link } from "react-router-dom"
import TimeForm from "@/components/TimeForm"
import { getSession } from "@/lib/session"
import styles from "./TimeRoute.module.css"

export async function loader({ params }) {
    const session = getSession()
    if (!session?.token || !session?.user) {
        return redirect("/login")
    }

    if (session.user.role !== 'STUDENT') {
        throw new Error("Nur Studenten können Zeiten erfassen")
    }

    try {
        const response = await fetch(`http://localhost:8080/times/${params.timeId}`, {
            headers: {
                Authorization: `Bearer ${session.token}`
            }
        })

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error("Zeit-Eintrag nicht gefunden")
            }
            if (response.status === 401) {
                localStorage.removeItem("session")
                throw new Error("Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.")
            }
            throw new Error("Zeit-Eintrag konnte nicht geladen werden")
        }

        const timeEntry = await response.json()
        
        // Convert time strings to HH:mm format for the form
        const timeFields = ['startDay', 'startLunch', 'finishLunch', 'finishDay']
        timeFields.forEach(field => {
            if (timeEntry[field]) {
                timeEntry[field] = timeEntry[field].substring(0, 5)
            }
        })

        return { timeEntry }
    } catch (error) {
        throw error
    }
}

export default function TimeEditRoute() {
    const { timeEntry } = useLoaderData();
    const navigate = useNavigate();

    const goBack = () => {
        navigate("/time");
    };
    
    return (
        <main className={styles.container}>
            <h2>Zeit bearbeiten</h2>
            <TimeForm timeEntry={timeEntry} onCancel={goBack} />
            <p className={styles.note}>
                Alle Zeiten müssen in chronologischer Reihenfolge sein: 
                Arbeitsbeginn → Pausenstart → Pausenende → Arbeitsende
            </p>
        </main>
    )
}

TimeEditRoute.ErrorBoundary = function ErrorBoundary() {
    const error = useRouteError();
    const navigate = useNavigate();
    
    return (
        <div className={styles.error}>
            <h2>Zeit-Bearbeitung nicht möglich</h2>
            <p>{error.message || "Ein unerwarteter Fehler ist aufgetreten."}</p>
            <Link to="/time" className={styles.backLink}>
                Zurück zur Zeiterfassung
            </Link>
        </div>
    )
}
