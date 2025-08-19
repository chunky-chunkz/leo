import { Form, useNavigate } from "react-router-dom"
import Input from "./Input"
import Button from "./Button"
import ButtonGroup from "./ButtonGroup"
import styles from "./EditProfileForm.module.css"

export default function EditProfileForm({ user = {}, errors = {} }) {
    const navigate = useNavigate()

    const handleCancel = () => {
        navigate('/profile')
    }

    return (
        <Form method="post" noValidate className={styles.form}>
            <h2 className={styles.formTitle}>PROFIL BEARBEITEN</h2>            <div className={styles.formContent}>
                <div className={styles.formSection}>
                    <h3>Persönliche Informationen</h3>
                    {user.isCoach ? (
                        <>
                            <Input
                                type="email"
                                name="email"
                                placeholder="E-MAIL"
                                error={errors.email}
                                defaultValue={user.email}
                                disabled
                            />
                            <Input
                                type="tel"
                                name="phone"
                                placeholder="TELEFON"
                                error={errors.phone}
                                defaultValue={user.phone}
                            />
                            <Input
                                type="date"
                                name="birthdate"
                                placeholder="GEBURTSDATUM"
                                error={errors.birthdate}
                                defaultValue={user.birthdate?.split('T')[0]}
                            />
                            <div className={styles.passwordSection}>
                                <h4>PASSWORT ÄNDERN</h4>
                                <p className={styles.passwordNote}>Leer lassen, wenn das Passwort nicht geändert werden soll</p>
                                <Input
                                    type="password"
                                    name="password"
                                    placeholder="NEUES PASSWORT"
                                    error={errors.password}
                                />
                            </div>
                        </>
                    ) : (
                        <>
                            <div className={styles.formRow}>
                                <Input
                                    type="text"
                                    name="firstName"
                                    placeholder="VORNAME"
                                    error={errors.firstName}
                                    defaultValue={user.firstName}
                                />
                                <Input
                                    type="text"
                                    name="lastName"
                                    placeholder="NACHNAME"
                                    error={errors.lastName}
                                    defaultValue={user.lastName}
                                />
                            </div>
                            <Input
                                type="email"
                                name="email"
                                placeholder="E-MAIL"
                                error={errors.email}
                                defaultValue={user.email}
                            />
                            <Input
                                type="text"
                                name="company"
                                placeholder="FIRMA"
                                error={errors.company}
                                defaultValue={user.company}
                            />
                            <div className={styles.passwordSection}>
                                <h4>PASSWORT ÄNDERN</h4>
                                <p className={styles.passwordNote}>Leer lassen, wenn das Passwort nicht geändert werden soll</p>
                                <Input
                                    type="password"
                                    name="password"
                                    placeholder="NEUES PASSWORT"
                                    error={errors.password}
                                />
                            </div>
                        </>
                    )}
                </div>

                {user.isCoach ? (
                    <div className={styles.formSection}>
                        <h3>Coach Informationen</h3>
                        <Input
                            type="text"
                            name="team"
                            placeholder="TEAM"
                            error={errors.team}
                            defaultValue={user.team}
                        />
                        <Input
                            type="text"
                            name="specialization"
                            placeholder="FACHBEREICH"
                            error={errors.specialization}
                            defaultValue={user.specialization}
                        />
                        <Input
                            type="text"
                            name="city"
                            placeholder="ORT"
                            error={errors.city}
                            defaultValue={user.city}
                        />
                    </div>
                ) : (
                    <>
                        <div className={styles.formSection}>
                            <h3>Schulinformationen</h3>
                            <Input
                                type="text"
                                name="schoolClass"
                                placeholder="KLASSE"
                                error={errors.schoolClass}
                                defaultValue={user.schoolClass}
                            />
                            <div className={styles.checkboxContainer}>
                                <input
                                    type="checkbox"
                                    name="bms"
                                    id="bms"
                                    className={styles.checkbox}
                                    defaultChecked={user.bms}
                                />
                                <label htmlFor="bms" className={styles.checkboxLabel}>
                                    BMS (Berufsmaturitätsschule)
                                </label>
                            </div>
                        </div>

                        <div className={styles.formSection}>
                            <h3>Adresse</h3>
                            <div className={styles.formRow}>
                                <Input
                                    type="text"
                                    name="postnumber"
                                    placeholder="PLZ"
                                    error={errors.postnumber}
                                    defaultValue={user.postnumber}
                                />
                                <Input
                                    type="text"
                                    name="city"
                                    placeholder="ORT"
                                    error={errors.city}
                                    defaultValue={user.city}
                                />
                            </div>
                        </div>
                    </>
                )}

                <div className={styles.formActions}>
                    <button type="submit" className={styles.saveButton}>
                        SPEICHERN
                    </button>
                    <button type="button" onClick={handleCancel} className={styles.cancelButton}>
                        ABBRECHEN
                    </button>
                </div>
            </div>
        </Form>
    )
}