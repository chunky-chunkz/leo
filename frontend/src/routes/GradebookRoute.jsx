import GradeBox from "@/components/GradeBox"
import AverageGrades from "@/components/AverageGrades"
import styles from "./GradebookRoute.module.css"
import { fetchGrades } from "@/lib/grades.js"
import { useLoaderData, useNavigate, useRouteError } from "react-router-dom"
import { getSession } from "@/lib/session.js"
import { Link } from "react-router-dom"
import Button from "@/components/Button"

async function clientLoader({ params }) {
    const session = getSession();
    if (!session?.token) {
        throw new Error("Sie müssen angemeldet sein, um Noten einzusehen");
    }
    
    const { studentId } = params;
    let isCurrentUserStudent = false;
    let targetStudentId;
    let studentData = null;

    // Check user role and permissions
    if (session.user.role === 'STUDENT') {
        // Students can only view their own grades
        isCurrentUserStudent = true;
        targetStudentId = session.user.studentId;
        
        // If a studentId was provided in the URL, verify it matches the student's ID
        if (studentId && studentId !== session.user.studentId.toString()) {
            throw new Error("Sie können nur Ihre eigenen Noten einsehen");
        }
    } else if (session.user.role === 'COACH' || session.user.role === 'ADMIN') {
        // Coaches and admins can view student grades
        if (!studentId) {
            throw new Error("Keine Studenten-ID gefunden");
        }
        
        targetStudentId = studentId;
        
        // For coaches, verify the student is assigned to them
        if (session.user.role === 'COACH') {
            try {
                // Get coach ID
                const coachId = session.user.coachResponseDTO?.id || session.user.coachId;
                
                if (!coachId) {
                    throw new Error("Coach-ID konnte nicht ermittelt werden");
                }
                
                // Fetch student details to verify coach assignment
                const response = await fetch(`http://localhost:8080/students/${studentId}`, {
                    headers: {
                        'Authorization': `Bearer ${session.token}`,
                        'Content-Type': 'application/json'
                    }
                });
                
                if (!response.ok) {
                    throw new Error("Fehler beim Laden der Studentendaten");
                }
                
                studentData = await response.json();
                
                // Check if the student is assigned to this coach
                if (!studentData.coach || studentData.coach.id !== coachId) {
                    throw new Error("Dieser Student ist Ihnen nicht zugewiesen");
                }
            } catch (error) {
                console.error("Error verifying student-coach relationship:", error);
                throw error;
            }
        } else if (session.user.role === 'ADMIN') {
            // Admins can view any student's grades, fetch student data
            try {
                const response = await fetch(`http://localhost:8080/students/${studentId}`, {
                    headers: {
                        'Authorization': `Bearer ${session.token}`,
                        'Content-Type': 'application/json'
                    }
                });
                
                if (!response.ok) {
                    throw new Error("Fehler beim Laden der Studentendaten");
                }
                
                studentData = await response.json();
            } catch (error) {
                console.error("Error fetching student data:", error);
                throw error;
            }
        }
    } else {
        throw new Error("Sie haben keine Berechtigung, um Noten einzusehen");
    }
      // Fetch the grades for the target student
    try {
        let grades;
        if (session.user.role === 'COACH') {
            // For coaches, pass the coachId to ensure authorization
            const coachId = session.user.coachResponseDTO?.id || session.user.coachId;
            grades = await fetchGrades(targetStudentId, coachId);
        } else {
            // For students and admins, no coachId needed
            grades = await fetchGrades(targetStudentId);
        }
        
        return { 
            grades, 
            student: studentData,
            isCurrentUserStudent,
            userRole: session.user.role
        };
    } catch (error) {
        console.error("Error fetching grades:", error);
        throw new Error("Fehler beim Laden der Noten: " + error.message);
    }
}

function ErrorBoundary() {
    const error = useRouteError();
    const navigate = useNavigate();
    
    return (
        <div className={styles.errorContainer}>
            <div className={styles.error}>
                <h2>Fehler beim Laden der Noten</h2>
                <p>{error.message || "Ein unerwarteter Fehler ist aufgetreten."}</p>
                <Button onClick={() => navigate("/dashboard")}>
                    Zurück zum Dashboard
                </Button>
            </div>
        </div>
    );
}

export default function GradebookRoute() {
    const { grades, student, isCurrentUserStudent, userRole } = useLoaderData();
    const navigate = useNavigate();

    const title = isCurrentUserStudent ? "Meine Noten" : `Noten: ${student?.firstName || ''} ${student?.lastName || ''}`;

    return (
        <main className={styles.mainContainer}>
            <div className={styles.header}>
                <h2>{title}</h2>
                {!isCurrentUserStudent && (
                    <Link to="/dashboard" className={styles.backLink}>
                        <Button type="button">Zurück zum Dashboard</Button>
                    </Link>
                )}
            </div>

            {isCurrentUserStudent && (
                <div className={styles.tabNavigation}>
                    <button 
                        className={`${styles.tabButton}`}
                        onClick={() => navigate("/dashboard")}
                    >
                        Dashboard
                    </button>
                    <button 
                        className={`${styles.tabButton}`}
                        onClick={() => navigate("/time")}
                    >
                        Arbeitszeiten
                    </button>
                    <button 
                        className={`${styles.tabButton} ${styles.activeTab}`}
                    >
                        Noten
                    </button>
                </div>
            )}
            
            <div className={styles.contentContainer}>
                <div className={styles.gradeContainer}>
                    {Object.entries(grades.reduce((acc, grade) => {
                        // Group grades by subject
                        if (!acc[grade.subject]) {
                            acc[grade.subject] = [];
                        }
                        acc[grade.subject].push({
                            id: grade.id,
                            score: grade.score,
                            date: grade.date,
                            type: grade.type,
                            weight: grade.weight,
                            comment: grade.comment
                        });
                        return acc;
                    }, {})).map(([subject, subjectGrades]) => (
                        <GradeBox
                            key={subject}
                            subject={subject}
                            grades={subjectGrades}
                        />
                    ))}
                </div>
                <div className={styles.averagesSection}>
                    <AverageGrades grades={grades} />
                </div>
            </div>
              {(isCurrentUserStudent || userRole === 'COACH') && (
                <Link 
                    to={isCurrentUserStudent ? "/gradeInsert" : `/gradeInsert?studentId=${student?.id}`} 
                    className={styles.addButton}
                >
                    Note hinzufügen
                </Link>
            )}
        </main>
    );
}

GradebookRoute.loader = clientLoader;
GradebookRoute.ErrorBoundary = ErrorBoundary;

