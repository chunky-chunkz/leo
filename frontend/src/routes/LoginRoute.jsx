import { Link, useNavigate, useActionData, redirect, useRouteError } from "react-router-dom"
import LoginForm from "@/components/LoginForm"
import styles from "./LoginRoute.module.css"
import { saveSession, getSession } from "@/lib/session"
import { signIn } from "@/lib/auth"
import { validateUser } from "@/lib/validateUser"

function ErrorBoundary() {
    const error = useRouteError()
    return (
        <div>
            <h2>Anmeldung fehlgeschlagen</h2>
            <p>
                {error.message === "Error while fetching, status: 401, message: undefined"
                    ? "E-Mail oder Passwort ist falsch."
                    : error.message || "Ein unerwarteter Fehler ist aufgetreten."}
            </p>
            <Link to="/login">Erneut versuchen</Link>
        </div>
    )
}

export async function loader() {
    const session = getSession()
    if (session?.user) {
        // Role-based redirect for already logged in users
        if (session.user.role === 'ADMIN') {
            return redirect('/dashboard')
        } else {
            return redirect('/')
        }
    }
    return null
}

async function clientAction({ request }) {
    const formData = await request.formData()
    const user = Object.fromEntries(formData)

    const { errors, isValid } = validateUser(user)
    if (!isValid) {
        return errors
    }    try {
        const response = await signIn(user)
        if (!response.token || !response.user) {
            throw new Error("Invalid response from server")
        }
        saveSession(response)
        
        // Check for custom redirect parameter first
        const params = new URLSearchParams(window.location.search)
        const redirectTo = params.get("redirectTo")
        
        if (redirectTo) {
            return redirect(redirectTo)
        }
        
        // Role-based redirect: Admins go to dashboard, others to home
        if (response.user.role === 'ADMIN') {
            return redirect("/dashboard")
        } else {
            return redirect("/")
        }
    } catch (error) {
        throw error
    }
}

export const action = clientAction

export default function LoginRoute() {
    const errors = useActionData()
    const navigate = useNavigate()

    const goBack = () => {
        navigate("/")
    }

    return (
        <div className={styles.login}>
            <LoginForm onCancel={goBack} errors={errors} />
        </div>
    )
}

LoginRoute.action = clientAction
LoginRoute.loader = loader
LoginRoute.ErrorBoundary = ErrorBoundary