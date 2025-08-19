import { useState, useEffect } from 'react'
import { getStudentsForCoach } from '../lib/auth'
import { getSession } from '../lib/session'
import { Link } from 'react-router-dom'
import styles from './CoachStudentList.module.css'
import Button from './Button'
import StudentDetailView from './StudentDetailView'

export default function CoachStudentList() {
    const [students, setStudents] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [coachDetails, setCoachDetails] = useState(null)
    
    useEffect(() => {
        const fetchStudents = async () => {
            try {
                setLoading(true)
                setError(null)
                
                const session = getSession()
                
                // Debug-Informationen
                console.log("Session Daten für Coach:", session?.user);
                
                // Coache ID wird in coachResponseDTO.id oder direkt in coachId gespeichert
                const coachId = session?.user?.coachResponseDTO?.id || session?.user?.coachId;
                
                setCoachDetails({
                    coachId: coachId,
                    coachEmail: session?.user?.email,
                    username: session?.user?.username,
                    firstName: session?.user?.firstName || "",
                    lastName: session?.user?.lastName || ""
                });
                
                if (!coachId) {
                    setError("Keine Coach-ID gefunden in der Session. Bitte melden Sie sich erneut an.");
                    setLoading(false);
                    return;
                }

                try {
                    // Versuche alle Studenten abzurufen, um sie manuell zu filtern
                    const allStudents = await getStudentsForCoach(coachId);
                    console.log("Erhaltene Studenten:", allStudents);
                    
                    // Filter students where coach.id matches the current coach ID
                    const assignedStudents = allStudents.filter(student => 
                        student.coach && student.coach.id === coachId
                    );
                    
                    console.log(`Gefundene ${assignedStudents.length} zugewiesene Studenten für Coach ${coachId}:`, assignedStudents);
                    setStudents(assignedStudents);
                } catch (apiError) {
                    console.error('API Fehler:', apiError);
                    
                    // Generische Fehlermeldung
                    setError(apiError.message || 'Fehler beim Laden der zugewiesenen Studenten');
                }
            } catch (error) {
                console.error('Fehler beim Laden der Studenten:', error)
                setError(error.message || 'Fehler beim Laden der zugewiesenen Studenten')
            } finally {
                setLoading(false)
            }
        }
        
        fetchStudents()
    }, [])
    
    if (loading) {
        return <div className={styles.loading}>Studenten werden geladen...</div>
    }
    
    if (error) {
        return (
            <div className={styles.errorContainer}>
                <div className={styles.error}>
                    <h3>Hinweis</h3>
                    <p>{error}</p>
                    {coachDetails && (
                        <div className={styles.coachDetails}>
                            <h4>Ihre Coach-Informationen:</h4>
                            <p><strong>Name:</strong> {coachDetails.firstName} {coachDetails.lastName}</p>
                            <p><strong>E-Mail:</strong> {coachDetails.coachEmail}</p>
                            <p><strong>Coach-ID:</strong> {coachDetails.coachId || "Nicht verfügbar"}</p>
                        </div>
                    )}
                    <p className={styles.hint}>
                        Wenn Sie ein Coach sind und diese Meldung sehen, kontaktieren Sie bitte einen Administrator.
                    </p>
                    <Link to="/dashboard" className={styles.backButton}>
                        <Button type="button">Zurück zum Dashboard</Button>
                    </Link>
                </div>
            </div>
        )
    }
    
    if (students.length === 0) {
        return (
            <div className={styles.noStudentsContainer}>
                <div className={styles.noStudents}>
                    <h3>Ihnen wurden noch keine Studenten zugewiesen.</h3>
                    <p>Sobald Ihnen Studenten zugewiesen werden, erscheinen sie hier.</p>
                    {coachDetails && (
                        <div className={styles.coachDetails}>
                            <h4>Ihre Coach-Informationen:</h4>
                            <p><strong>Name:</strong> {coachDetails.firstName} {coachDetails.lastName}</p>
                            <p><strong>E-Mail:</strong> {coachDetails.coachEmail}</p>
                            <p><strong>Coach-ID:</strong> {coachDetails.coachId || "Nicht verfügbar"}</p>
                        </div>
                    )}
                </div>
            </div>
        )
    }
    
    return (
        <div className={styles.studentList}>
            <h3>Ihre zugewiesenen Studenten</h3>
            <div className={styles.studentDetailList}>
                {students.map(student => (
                    <StudentDetailView key={student.id} student={student} />
                ))}
            </div>
            
            <div className={styles.studentGrid}>
                {students.map(student => (
                    <div key={`card-${student.id}`} className={styles.studentCard}>
                        <h4>{student.firstName || ''} {student.lastName || ''}</h4>
                        <div className={styles.studentInfo}>
                            <p><strong>Klasse:</strong> {student.schoolClass || 'Nicht angegeben'}</p>
                            <p><strong>Firma:</strong> {student.company || 'Nicht angegeben'}</p>
                            <p><strong>E-Mail:</strong> {student.user?.email || 'Nicht angegeben'}</p>
                        </div>
                        <div className={styles.studentActions}>
                            <Link to={`/time/student/${student.id}`} className={styles.viewButton}>
                                <Button type="button">Zeiten anzeigen</Button>
                            </Link>
                            <Link to={`/grades/student/${student.id}`} className={styles.viewButton}>
                                <Button type="button">Noten anzeigen</Button>
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}