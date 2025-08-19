import { useState, useEffect } from 'react'
import { getAllUsers, assignCoach } from '../lib/auth'
import Button from './Button'
import styles from './StudentCoachAssignment.module.css'

export default function StudentCoachAssignment() {
    const [users, setUsers] = useState({ students: [], coaches: [] })
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [successMessage, setSuccessMessage] = useState('')
    const [selectedStudent, setSelectedStudent] = useState('')
    const [selectedCoach, setSelectedCoach] = useState('')

    const fetchUsers = async () => {
        try {
            setLoading(true)
            setError(null)
            const usersData = await getAllUsers()
            
            // Keine Validierung mehr - alle Benutzer akzeptieren
            setUsers({
                coaches: usersData.coaches || [],
                students: usersData.students || []
            });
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

    const handleStudentChange = (e) => {
        setSelectedStudent(e.target.value)
    }

    const handleCoachChange = (e) => {
        setSelectedCoach(e.target.value)
    }

    const handleAssign = async () => {
        if (!selectedStudent || !selectedCoach) {
            setError('Bitte wähle einen Studenten und einen Coach aus.')
            return
        }

        try {
            setLoading(true)
            setError(null)
            setSuccessMessage('')
            
            // Konvertiere IDs zu Integer
            const studentId = parseInt(selectedStudent, 10);
            const coachId = parseInt(selectedCoach, 10);
            
            // Überprüfen ob die IDs numerisch sind
            if (isNaN(studentId) || isNaN(coachId)) {
                throw new Error("Ungültige ID für Student oder Coach");
            }
            
            // Prüfen, ob der Student bereits einem Coach zugewiesen ist
            // Flexiblere Suche, die mit verschiedenen Datenstrukturen umgehen kann
            const selectedStudentObj = users.students.find(s => {
                const id = s.studentResponseDTO?.id || s.studentId || s.id;
                return id === studentId;
            });
            
            let existingCoachId = null;
            if (selectedStudentObj?.studentResponseDTO?.coach) {
                existingCoachId = selectedStudentObj.studentResponseDTO.coach.id;
            } else if (selectedStudentObj?.coach) {
                existingCoachId = selectedStudentObj.coach.id;
            }
            
            if (existingCoachId !== null) {
                if (existingCoachId === coachId) {
                    throw new Error(`Der Student ist bereits diesem Coach zugewiesen.`);
                } else {
                    // Warnung, aber trotzdem fortfahren
                    console.warn(`Student ist bereits Coach ${existingCoachId} zugewiesen, wird jetzt zu Coach ${coachId} gewechselt.`);
                }
            }
            
            console.log(`Sende Anfrage: studentId=${studentId}, coachId=${coachId}`);
            
            // Rufe die API auf, um die Zuweisung zu machen
            try {
                await assignCoach(studentId, coachId);
                
                // Bei Erfolg zeige eine Erfolgsmeldung an
                setSuccessMessage('Student wurde erfolgreich dem Coach zugewiesen.')
                
                // Aktualisiere die Benutzerdaten
                await fetchUsers()
                
                // Zurücksetzen der Auswahl
                setSelectedStudent('')
                setSelectedCoach('')
            } catch (apiError) {
                // Spezifische API-Fehler abfangen
                if (apiError.message.includes('500')) {
                    throw new Error(`Der Server konnte die Zuweisung nicht durchführen. Möglicherweise besteht bereits eine Verbindung zwischen diesem Studenten und Coach oder es gibt ein Problem mit der Datenbank.`);
                } else {
                    throw apiError;
                }
            }
        } catch (error) {
            console.error('Fehler bei der Zuweisung:', error)
            setError(`Zuweisung fehlgeschlagen: ${error.message}`)
        } finally {
            setLoading(false)
        }
    }

    if (loading && !users.students.length && !users.coaches.length) {
        return <div className={styles.loading}>Daten werden geladen...</div>
    }

    return (
        <div className={styles.assignmentContainer}>
            <h3>Coach-Zuweisung</h3>
            
            {error && (
                <div className={styles.error}>{error}</div>
            )}
            
            {successMessage && (
                <div className={styles.success}>{successMessage}</div>
            )}
            
            <div className={styles.formGroup}>
                <label htmlFor="student-select">Student:</label>
                <select 
                    id="student-select"
                    value={selectedStudent}
                    onChange={handleStudentChange}
                    className={styles.select}
                >
                    <option value="">-- Student auswählen --</option>
                    {users.students?.map(student => {
                        // Flexiblere ID-Bestimmung, die mit verschiedenen Datenstrukturen umgehen kann
                        const id = student.studentResponseDTO?.id || student.studentId || student.id;
                        if (!id) return null;
                        
                        // Flexiblere Namensbestimmung
                        const firstName = student.studentResponseDTO?.firstName || student.firstName || '';
                        const lastName = student.studentResponseDTO?.lastName || student.lastName || '';
                        const username = student.username || student.email || 'Unbekannt';
                        
                        // Zeige aktuellen Coach-Status, falls vorhanden
                        let hasCoach = '';
                        if (student.studentResponseDTO?.coach) {
                            hasCoach = ` (Aktueller Coach: ${student.studentResponseDTO.coach.id})`;
                        } else if (student.coach) {
                            hasCoach = ` (Aktueller Coach: ${student.coach.id})`;
                        }
                        
                        return (
                            <option key={id} value={id}>
                                {username} - {firstName} {lastName} (ID: {id}){hasCoach}
                            </option>
                        );
                    })}
                </select>
            </div>
            
            <div className={styles.formGroup}>
                <label htmlFor="coach-select">Coach:</label>
                <select 
                    id="coach-select"
                    value={selectedCoach}
                    onChange={handleCoachChange}
                    className={styles.select}
                >
                    <option value="">-- Coach auswählen --</option>
                    {users.coaches?.map(coach => {
                        // Flexiblere ID-Bestimmung, die mit verschiedenen Datenstrukturen umgehen kann
                        const id = coach.coachResponseDTO?.id || coach.coachId || coach.id;
                        if (!id) return null;
                        
                        // Flexiblere Informationsbestimmung
                        const username = coach.username || coach.email || 'Unbekannt';
                        const email = coach.email || 'Keine E-Mail';
                        
                        // Flexiblere Bestimmung der zugewiesenen Studenten
                        let studentCount = 0;
                        if (coach.coachResponseDTO?.students) {
                            studentCount = coach.coachResponseDTO.students.length;
                        } else if (coach.students) {
                            studentCount = coach.students.length;
                        }
                        
                        const studentsInfo = studentCount > 0 ? 
                            ` (${studentCount} Studenten)` : ' (Keine Studenten)';
                        
                        return (
                            <option key={id} value={id}>
                                {username} - {email} (ID: {id}){studentsInfo}
                            </option>
                        );
                    })}
                </select>
            </div>
            
            <Button 
                type="button" 
                onClick={handleAssign} 
                disabled={loading || !selectedStudent || !selectedCoach}
            >
                {loading ? 'Wird zugewiesen...' : 'Coach zuweisen'}
            </Button>
            
            {/* Anzeige des aktuellen Status */}
            {selectedStudent && (
                <div className={styles.selectionInfo}>
                    <h4>Ausgewählter Student:</h4>
                    {(() => {
                        // Flexiblere Suche nach dem Student
                        const studentId = parseInt(selectedStudent, 10);
                        const selectedStudentObj = users.students.find(s => {
                            const id = s.studentResponseDTO?.id || s.studentId || s.id;
                            return id === studentId;
                        });
                        
                        // Prüfen, ob der Student schon einem Coach zugewiesen ist
                        let existingCoachId = null;
                        if (selectedStudentObj?.studentResponseDTO?.coach) {
                            existingCoachId = selectedStudentObj.studentResponseDTO.coach.id;
                        } else if (selectedStudentObj?.coach) {
                            existingCoachId = selectedStudentObj.coach.id;
                        }
                        
                        if (existingCoachId !== null) {
                            return (
                                <p className={styles.warning}>
                                    Dieser Student ist bereits Coach {existingCoachId} zugewiesen.
                                </p>
                            );
                        }
                        return <p>Dieser Student ist bisher keinem Coach zugewiesen.</p>;
                    })()}
                </div>
            )}
        </div>
    )
}