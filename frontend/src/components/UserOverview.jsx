import { useState, useEffect } from 'react'
import { getAllUsers, deleteUser } from '../lib/auth'
import { FaTrash } from 'react-icons/fa'
import styles from './UserOverview.module.css'

export default function UserOverview() {
    const [users, setUsers] = useState({ students: [], coaches: [] })
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [successMessage, setSuccessMessage] = useState('')
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(null) // {id, type, name} für den zu löschenden Benutzer

    const fetchUsers = async () => {
        try {
            setLoading(true)
            setError(null)
            const usersData = await getAllUsers()
            setUsers(usersData)
        } catch (error) {
            console.error('Fehler beim Abrufen der Benutzer:', error)
            setError(`${error.message || 'Fehler beim Laden der Benutzerdaten. Bitte versuchen Sie es später erneut.'}`)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchUsers()
    }, [])

    const handleRetry = () => {
        fetchUsers()
    }

    const handleDeleteUser = async () => {
        if (!showDeleteConfirm) return;
        
        try {
            setLoading(true)
            setError(null)
            setSuccessMessage('')
            
            const { id, entityId, type } = showDeleteConfirm;
            
            console.log(`Attempting to delete ${type} with ID: ${id}, entityId: ${entityId}`);
            
            // Rufe die API auf, um den Benutzer zu löschen
            await deleteUser(id, entityId, type);
            
            // Bei Erfolg zeige eine Erfolgsmeldung an
            setSuccessMessage(`${type === 'STUDENT' ? 'Student' : 'Coach'} wurde erfolgreich gelöscht.`)
            
            // Aktualisiere die Benutzerdaten
            await fetchUsers()
            
            // Löschbestätigung schließen
            setShowDeleteConfirm(null)
        } catch (error) {
            console.error('Fehler beim Löschen des Benutzers:', error)
            setError(`Löschen fehlgeschlagen: ${error.message}`)
            setShowDeleteConfirm(null)
        } finally {
            setLoading(false)
        }
    }

    // Lösch-Bestätigungsdialog
    const renderDeleteConfirmation = () => {
        if (!showDeleteConfirm) return null;
        
        const { name, type } = showDeleteConfirm;
        
        return (
            <div className={styles.confirmDialog}>
                <div className={styles.confirmContent}>
                    <h4>Benutzer löschen</h4>
                    <p>Sind Sie sicher, dass Sie diesen {type === 'STUDENT' ? 'Student' : 'Coach'} wirklich löschen möchten?</p>
                    <p><strong>{name}</strong></p>
                    <div className={styles.confirmButtons}>
                        <button 
                            className={styles.confirmButton} 
                            onClick={handleDeleteUser}
                        >
                            Ja, löschen
                        </button>
                        <button 
                            className={styles.cancelButton} 
                            onClick={() => setShowDeleteConfirm(null)}
                        >
                            Abbrechen
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    if (loading) {
        return <div className={styles.loading}>Benutzer werden geladen...</div>
    }

    if (error) {
        return (
            <div className={styles.errorContainer}>
                <div className={styles.error}>{error}</div>
                <button className={styles.retryButton} onClick={handleRetry}>
                    Erneut versuchen
                </button>
            </div>
        )
    }

    return (
        <div className={styles.userOverview}>
            <div className={styles.userSection}>
                <h3>Studenten ({users.students?.length || 0})</h3>
                {users.students?.length > 0 ? (
                    <div className={styles.userList}>
                        <table className={styles.userTable}>
                            <thead>
                                <tr>
                                    <th>Benutzername</th>
                                    <th>E-Mail</th>
                                    <th>Name</th>
                                    <th>Klasse</th>
                                    <th>Aktionen</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.students.map(student => (
                                    <tr key={student.id}>
                                        <td>{student.username}</td>
                                        <td>{student.email}</td>
                                        <td>
                                            {student.student?.firstName} {student.student?.lastName}
                                        </td>
                                        <td>{student.student?.schoolClass}</td>
                                        <td>
                                            <button 
                                                className={styles.deleteButton} 
                                                onClick={() => setShowDeleteConfirm({ 
                                                    id: student.id, 
                                                    entityId: student.student?.id, 
                                                    type: 'STUDENT', 
                                                    name: `${student.student?.firstName || ''} ${student.student?.lastName || ''} (${student.username})` 
                                                })}
                                            >
                                                <FaTrash />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className={styles.noUsers}>Keine Studenten vorhanden</p>
                )}
            </div>

            <div className={styles.userSection}>
                <h3>Coaches ({users.coaches?.length || 0})</h3>
                {users.coaches?.length > 0 ? (
                    <div className={styles.userList}>
                        <table className={styles.userTable}>
                            <thead>
                                <tr>
                                    <th>Benutzername</th>
                                    <th>E-Mail</th>
                                    <th>Fachbereich</th>
                                    <th>Aktionen</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.coaches.map(coach => (
                                    <tr key={coach.id}>
                                        <td>{coach.username}</td>
                                        <td>{coach.email}</td>
                                        <td>{coach.coach?.specialization || '-'}</td>
                                        <td>
                                            <button 
                                                className={styles.deleteButton} 
                                                onClick={() => setShowDeleteConfirm({ 
                                                    id: coach.id, 
                                                    entityId: coach.coach?.id, 
                                                    type: 'COACH', 
                                                    name: `${coach.username} (${coach.email})` 
                                                })}
                                            >
                                                <FaTrash />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className={styles.noUsers}>Keine Coaches vorhanden</p>
                )}
            </div>

            {renderDeleteConfirmation()}

            {successMessage && (
                <div className={styles.successMessage}>
                    {successMessage}
                </div>
            )}
        </div>
    )
}