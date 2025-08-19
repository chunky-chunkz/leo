import { Link, useNavigate, useLoaderData, redirect, useRouteError } from "react-router-dom"
import { getSession, removeSession } from "@/lib/session"
import Button from "@/components/Button"
import ButtonGroup from "@/components/ButtonGroup"
import styles from "./ProfileRoute.module.css"

export async function loader() {
    const session = getSession()
    if (!session?.token || !session?.user) {
        return redirect("/login")
    }

    // Handle different profile types based on user role
    if (session.user.role === 'COACH' && session.user.coachId) {
        const response = await fetch(`http://localhost:8080/coaches/${session.user.coachId}`, {
            headers: {
                Authorization: `Bearer ${session.token}`
            }
        })

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error("Coach-Profil nicht gefunden. Bitte melde dich erneut an.")
            }
            throw new Error("Coach-Profil konnte nicht geladen werden")
        }

        const coachData = await response.json()
        return {
            ...coachData,
            email: session.user.email,
            isCoach: true
        }
    } else if (session.user.studentId) {
        const response = await fetch(`http://localhost:8080/students/${session.user.studentId}`, {
            headers: {
                Authorization: `Bearer ${session.token}`
            }
        })

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error("Profil nicht gefunden. Bitte melde dich erneut an.")
            }
            throw new Error("Profil konnte nicht geladen werden")
        }

        const profileData = await response.json()
        return {
            ...profileData,
            email: session.user.email,
            isCoach: false
        }
    }

    throw new Error("Ungültiger Benutzertyp")
}

export default function ProfileRoute() {
    const user = useLoaderData()
    const navigate = useNavigate()

    const handleLogout = () => {
        removeSession()
        navigate("/login")
    }

    return (
        <div className={styles.container}>
            <h2 className={styles.title}>Mein Profil</h2>
              <div className={styles.profileCard}>
                <div className={styles.profileSection}>
                    <h3>Persönliche Informationen</h3>
                    <div className={styles.profileInfo}>
                        {user.isCoach ? (
                            <>
                                <div className={styles.infoRow}>
                                    <span className={styles.label}>E-Mail:</span>
                                    <span>{user.email}</span>
                                </div>
                                <div className={styles.infoRow}>
                                    <span className={styles.label}>Telefon:</span>
                                    <span>{user.phone}</span>
                                </div>
                                <div className={styles.infoRow}>
                                    <span className={styles.label}>Geburtstag:</span>
                                    <span>{new Date(user.birthdate).toLocaleDateString()}</span>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className={styles.infoRow}>
                                    <span className={styles.label}>Name:</span>
                                    <span>{user.firstName} {user.lastName}</span>
                                </div>
                                <div className={styles.infoRow}>
                                    <span className={styles.label}>E-Mail:</span>
                                    <span>{user.email}</span>
                                </div>
                                <div className={styles.infoRow}>
                                    <span className={styles.label}>Firma:</span>
                                    <span>{user.company}</span>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {user.isCoach ? (
                    <div className={styles.profileSection}>
                        <h3>Coach Informationen</h3>
                        <div className={styles.profileInfo}>
                            <div className={styles.infoRow}>
                                <span className={styles.label}>Team:</span>
                                <span>{user.team}</span>
                            </div>
                            <div className={styles.infoRow}>
                                <span className={styles.label}>Fachbereich:</span>
                                <span>{user.specialization}</span>
                            </div>
                            <div className={styles.infoRow}>
                                <span className={styles.label}>Stadt:</span>
                                <span>{user.city}</span>
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        <div className={styles.profileSection}>
                            <h3>Schulinformationen</h3>
                            <div className={styles.profileInfo}>
                                <div className={styles.infoRow}>
                                    <span className={styles.label}>Klasse:</span>
                                    <span>{user.schoolClass}</span>
                                </div>
                                <div className={styles.infoRow}>
                                    <span className={styles.label}>BMS:</span>
                                    <span>{user.bms ? "Ja" : "Nein"}</span>
                                </div>
                            </div>
                        </div>

                        <div className={styles.profileSection}>
                            <h3>Adresse</h3>
                            <div className={styles.profileInfo}>
                                <div className={styles.infoRow}>
                                    <span className={styles.label}>PLZ:</span>
                                    <span>{user.postnumber}</span>
                                </div>
                                <div className={styles.infoRow}>
                                    <span className={styles.label}>Ort:</span>
                                    <span>{user.city}</span>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                <ButtonGroup className={styles.actions}>
                    <Link to="/editprofile">
                        <Button >Profil bearbeiten</Button>
                    </Link>
                    <Button onClick={handleLogout}>Abmelden</Button>
                </ButtonGroup>
            </div>
        </div>
    )
}

ProfileRoute.ErrorBoundary = function ErrorBoundary() {
    const error = useRouteError()
    const navigate = useNavigate()
    
    return (
        <div className={styles.error}>
            <h1>Oops!</h1>
            <p>{error.message || "Ein unerwarteter Fehler ist aufgetreten."}</p>
            <button onClick={() => navigate("/")} className={styles.button}>
                Zurück zur Startseite
            </button>
        </div>
    )
}