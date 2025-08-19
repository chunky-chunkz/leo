import { Link } from "react-router-dom"
import { useCurrentUser } from "@/lib/session"
import Button from "@/components/Button"
import styles from "./IndexRoute.module.css"

export async function loader() {
    // No special loading logic needed for index route
    return null
}

export default function IndexRoute() {
    const user = useCurrentUser()

    return (
        <main className={styles.index}>
            <h1>LEO Zeiterfassung</h1>
            <div className={styles.comingSoon}>
                {user?.role === 'STUDENT' ? (
                    <>
                        <h2>Willkommen zurück!</h2>
                        <p>Hier können Sie Ihre Arbeitszeiten erfassen und verwalten.</p>
                        <Link to="/time">
                            <Button secondary>Zeiten verwalten</Button>
                        </Link>
                    </>
                ) : (
                    <>
                        <h2>Willkommen</h2>
                        <p>Bitte melden Sie sich an, um Ihre Arbeitszeiten zu verwalten.</p>
                        <Link to="/login">
                            <Button secondary>Zur Anmeldung</Button>
                        </Link>
                    </>
                )}
            </div>
        </main>
    )
}

IndexRoute.ErrorBoundary = function ErrorBoundary() {
    return (
        <main className={styles.index}>
            <h1>LEO Zeiterfassung</h1>
            <div className={styles.comingSoon}>
                <h2>Fehler</h2>
                <p>Ein unerwarteter Fehler ist aufgetreten.</p>
                <Link to="/login">
                    <Button secondary>Zur Anmeldung</Button>
                </Link>
            </div>
        </main>
    )
}