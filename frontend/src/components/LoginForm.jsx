import { Form, Link } from "react-router-dom"
import Input from "./Input"
import Button from "./Button"
import styles from "./LoginForm.module.css"
import { useState } from "react"

export default function LoginForm({ errors = {}, onCancel }) {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    })

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    }

    return (
        <Form method="post" className={styles.loginForm}>
            <h2>LOGIN</h2>
            <div className={styles.inputGroup}>
                <Input
                    type="text"
                    name="email"
                    placeholder="E-MAIL"
                    error={errors.email}
                    value={formData.email}
                    onChange={handleChange}
                />
                <Input
                    type="password"
                    name="password"
                    placeholder="PASSWORT"
                    error={errors.password}
                    value={formData.password}
                    onChange={handleChange}
                />
            </div>
            <button type="submit" className={styles.continueButton}>
                CONTINUE
            </button>
            <div className={styles.registerLink}>
                <span>Don't have an account?</span>
                <Link to="/register" className={styles.registerButton}>
                    CREATE ACCOUNT
                </Link>
            </div>
        </Form>
    )
}