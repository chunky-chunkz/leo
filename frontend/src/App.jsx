import { Outlet, useNavigate, Link, useLocation } from "react-router-dom"
import { useCurrentUser } from "@/lib/session"
import { removeSession } from "@/lib/session"
import styles from "./App.module.css"
import Button from "./components/Button"
import ButtonGroup from "./components/ButtonGroup"

export default function App() {
    const user = useCurrentUser()
    const navigate = useNavigate()
    const location = useLocation()

    const handleLogout = () => {
        removeSession()
        navigate("/login")
    }

    const isAuthRoute = ["/login", "/register"].includes(location.pathname)
    const isDashboardRoute = location.pathname === "/dashboard"

    return (
        <div className={styles.app}>
            {!isAuthRoute && !isDashboardRoute && (
                <>
                    <header className={styles.header}>
                        <div className={styles.headerContent}>
                            <div className={styles.logoContainer}>
                                <img src="/ChatGPT Image 19. Mai 2025, 14_22_20 (1).png" alt="LEO - Lernende Erfassen Online" className={styles.logo} />
                            </div>
                            {user && (
                                <div className={styles.userInfo}>
                                    <span>Angemeldet als: {user.firstName} {user.lastName}</span>
                                    <ButtonGroup>
                                        <Link to="/profile">
                                            <Button type="button" secondary>Profil</Button>
                                        </Link>
                                        <Button type="button" onClick={handleLogout}>Abmelden</Button>
                                    </ButtonGroup>
                                </div>
                            )}
                        </div>
                    </header>
                    {user && (
                        <nav className={styles.nav}>
                            {user.role === 'STUDENT' ? (
                                // Buttons für Studenten
                                <>
                                    <Button type="button" onClick={() => navigate("/time")}>
                                        Arbeitszeiten
                                    </Button>                                    <Button type="button" onClick={() => navigate("/grades/student/" + user.studentId)}>
                                        Noten
                                    </Button>
                                    <Button type="button" onClick={() => navigate("/map")}>
                                        Karte
                                    </Button>
                                    <Button type="button" onClick={() => navigate("/dashboard")}>
                                        Dashboard
                                    </Button>
                                </>
                            ) : (
                                // Dashboard-Button für alle anderen Rollen (ADMIN, COACH)
                                <Button type="button" onClick={() => navigate("/dashboard")}>
                                    Dashboard
                                </Button>
                            )}
                        </nav>
                    )}
                </>
            )}
            <main className={styles.main}>
                <Outlet />
            </main>
        </div>
    )
}
