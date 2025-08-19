import { Link, redirect, useActionData, useNavigate, useRouteError } from "react-router-dom"
import RegisterForm from "@/components/RegisterForm"
import styles from "./RegisterRoute.module.css"
import { validateRegistration } from "@/lib/validateRegistration"
import { signUp } from "@/lib/auth"

function ErrorBoundary() {
    const error = useRouteError()
    return (
        <div>
            <h2>Registrierung fehlgeschlagen</h2>
            <p>{error.message}</p>
            <Link to="/register">Erneut versuchen</Link>
        </div>
    )
}

async function clientAction({ request }) {
    const formData = await request.formData()
    const user = Object.fromEntries(formData)
    
    // Convert checkbox value to boolean
    user.bms = formData.get('bms') === 'on'

    const { errors, isValid } = validateRegistration(user)
    if (!isValid) {
        return errors
    }    try {
        await signUp(user, 'student')
        return redirect("/login")
    } catch (error) {
        throw error
    }
}

export const action = clientAction

export default function RegisterRoute() {
    const errors = useActionData()
    const navigate = useNavigate()

    return (
        <div className={styles.container}>
            <div className={styles.registerForm}>
                <RegisterForm errors={errors} onCancel={() => navigate('/login')} />
            </div>
        </div>
    )
}

RegisterRoute.action = clientAction
RegisterRoute.ErrorBoundary = ErrorBoundary
