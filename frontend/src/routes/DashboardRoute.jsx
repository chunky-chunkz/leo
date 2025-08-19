import { useLoaderData, redirect, Link, useNavigate } from "react-router-dom"
import { getSession, useCurrentUser, removeSession } from "@/lib/session"
import { fetchGrades } from "@/lib/grades"
import { useState, useEffect } from "react"
import styles from "./DashboardRoute.module.css"
import appStyles from "../App.module.css"
import UserOverview from "@/components/UserOverview"
import StudentCoachAssignment from "@/components/StudentCoachAssignment"
import CoachStudentList from "@/components/CoachStudentList"
import AverageGrades from "@/components/AverageGrades"
import Button from "@/components/Button"
import ButtonGroup from "@/components/ButtonGroup"

export async function loader() {
    const session = getSession()
    if (!session?.token || !session?.user) {
        return redirect("/login")
    }

    // Je nach Benutzerrolle Daten zurückgeben
    if (session.user.role === 'ADMIN') {
        return {
            user: session.user,
            isAdmin: true,
            isCoach: false
        }
    } else if (session.user.role === 'COACH') {
        return {
            user: session.user,
            isAdmin: false,
            isCoach: true
        }
    }

    // Fetch student data including current time entries
    const studentResponse = await fetch(`http://localhost:8080/students/${session.user.studentId}`, {
        headers: {
            Authorization: `Bearer ${session.token}`
        }
    })

    if (!studentResponse.ok) {
        throw new Error("Fehler beim Laden der Benutzerdaten")
    }

    const student = await studentResponse.json()    // Get today's date in YYYY-MM-DD format
    const today = new Date().toISOString().split('T')[0]
    const timeResponse = await fetch(`http://localhost:8080/times/student/${session.user.studentId}?date=${today}`, {
        headers: {
            Authorization: `Bearer ${session.token}`
        }
    })

    if (!timeResponse.ok) {
        throw new Error("Fehler beim Laden der Zeiteinträge")
    }

    const times = await timeResponse.json()

    // Calculate total time for today
    let currentTimeString = "--:--"
    
    if (times.length > 0) {
        const entry = times[0]
        
        // Ensure the entry is from today
        const entryDate = new Date(entry.date).toISOString().split('T')[0]
        if (entryDate === today) {
            if (entry.totalWorkMinutes !== undefined && entry.finishDay) {
                // For completed days, use the stored total work minutes
                const hours = Math.floor(entry.totalWorkMinutes / 60)
                const minutes = Math.floor(entry.totalWorkMinutes % 60)
                currentTimeString = `${hours}:${minutes.toString().padStart(2, '0')}`
            } else if (entry.startDay) {
                // For ongoing days, calculate time until now
                const now = new Date()
                const start = new Date(`${today}T${entry.startDay}`)
                let diff = (now - start) / 1000 / 60 // Convert to minutes
                
                // Handle lunch break
                if (entry.startLunch && entry.finishLunch) {
                    const lunchStart = new Date(`${today}T${entry.startLunch}`)
                    const lunchEnd = new Date(`${today}T${entry.finishLunch}`)
                    // Only subtract lunch break if we've passed it
                    if (now > lunchEnd) {
                        diff -= (lunchEnd - lunchStart) / 1000 / 60
                    } else if (now > lunchStart) {
                        // If we're in lunch break, subtract time since lunch started
                        diff -= (now - lunchStart) / 1000 / 60
                    }
                }
                
                diff = Math.max(0, diff)
                
                // Format calculated time as HH:mm
                const hours = Math.floor(diff / 60)
                const minutes = Math.floor(diff % 60)
                currentTimeString = `${hours}:${minutes.toString().padStart(2, '0')}`
            }
        }
    }

    // Fetch grades for the student
    let grades = []
    try {
        grades = await fetchGrades(session.user.studentId)
    } catch (error) {
        console.error("Error fetching grades:", error)
        // Don't throw an error, just continue with empty grades
    }

    return {
        student,
        todayTime: currentTimeString,
        currentEntry: times[0] || null,
        user: session.user,
        grades,
        isAdmin: false,
        isCoach: false
    }
}

function Header() {
    const user = useCurrentUser();
    const navigate = useNavigate();
    
    const handleLogout = () => {
        removeSession();
        navigate("/login");
    };
    
    return (
        <header className={appStyles.header}>
            <div className={appStyles.headerContent}>
                <div className={appStyles.logoContainer}>
                    <img src="/ChatGPT Image 19. Mai 2025, 14_22_20 (1).png" alt="LEO - Lernende Erfassen Online" className={appStyles.logo} />
                </div>
                {user && (
                    <div className={appStyles.userInfo}>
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
    );
}

function AdminDashboard() {
    const searchParams = new URLSearchParams(window.location.search);
    const coachCreated = searchParams.get('coachCreated');
    
    return (
        <div className={styles.dashboard}>
            <h1 className={styles.title}>Admin Dashboard</h1>
            
            {coachCreated && (
                <div className={styles.successMessage}>
                    Coach wurde erfolgreich registriert!
                </div>
            )}
            
            <div className={styles.adminPanel}>
                <div className={styles.adminCard}>
                    <h3 className={styles.cardTitle}>Benutzerübersicht</h3>
                    <UserOverview />
                </div>
                
                <div className={styles.adminSidebar}>
                    <div className={styles.adminCard}>
                        <h3 className={styles.cardTitle}>Coach Management</h3>
                        <div className={styles.adminActions}>
                            <Link to="/coach-register" className={styles.adminButton}>
                                Neuen Coach registrieren
                            </Link>
                        </div>
                    </div>
                    
                    <div className={styles.adminCard}>
                        <StudentCoachAssignment />
                    </div>
                    
                    <div className={styles.adminCard}>
                        <h3 className={styles.cardTitle}>Admin Aktionen</h3>
                        <div className={styles.adminActions}>
                            <Link to="/dashboard" className={styles.adminButton}>
                                Dashboard aktualisieren
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

function CoachDashboard({ data }) {
    const navigate = useNavigate();
    const [currentTab, setCurrentTab] = useState('students');
    const [teamStats, setTeamStats] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    
    useEffect(() => {
        // Fetch team statistics when the stats tab is selected
        if (currentTab === 'stats') {
            fetchTeamStatistics();
        }
    }, [currentTab]);
      const fetchTeamStatistics = async () => {
        setIsLoading(true);
        setError(null);
        
        try {
            console.log("Fetching team statistics...");
            const session = getSession();
            if (!session?.token || !session?.user) {
                throw new Error("Nicht angemeldet");
            }            // Get coach ID - try various possible paths
            let coachId = session.user.coachResponseDTO?.id || 
                          session.user.coachId || 
                          session.user.id;
            
            console.log("Coach ID:", coachId);
            console.log("User object:", session.user);
            
            if (!coachId) {
                throw new Error("Coach-ID konnte nicht ermittelt werden");
            }
              // Try first with query parameter approach
            console.log("Fetching students with coachId query parameter...");
            let studentsResponse = await fetch(`http://localhost:8080/students?coachId=${coachId}`, {
                headers: {
                    'Authorization': `Bearer ${session.token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            // If that fails, try the alternative path-based endpoint
            if (!studentsResponse.ok && studentsResponse.status === 404) {
                console.log("Trying alternative endpoint...");
                studentsResponse = await fetch(`http://localhost:8080/coaches/${coachId}/students`, {
                    headers: {
                        'Authorization': `Bearer ${session.token}`,
                        'Content-Type': 'application/json'
                    }
                });
            }
              if (!studentsResponse.ok) {
                // More detailed error message with status code
                throw new Error(`Fehler beim Laden der Studenten (Status: ${studentsResponse.status})`);
            }
              const students = await studentsResponse.json();
            
            // Check if we got data in the expected format
            if (!Array.isArray(students)) {
                console.error("Unexpected data format:", students);
                throw new Error("Unerwartetes Datenformat: Keine Liste von Lernenden erhalten");
            }
              console.log(`Received ${students.length} students for coach ID ${coachId}`);
            
            // Apply same filtering as in CoachStudentList.jsx to get only students assigned to this coach
            const assignedStudents = students.filter(student => 
                student.coach && student.coach.id === coachId
            );
            
            console.log(`After filtering, found ${assignedStudents.length} assigned students for coach ID ${coachId}`);
            
            // For each student, fetch grades, time entries, and absences
            const studentsWithData = await Promise.all(assignedStudents.map(async (student) => {
                // Fetch grades
                let grades = [];
                try {
                    grades = await fetchGrades(student.id);
                } catch (error) {
                    console.error(`Error fetching grades for student ${student.id}:`, error);
                }
                
                // Fetch time entries (last 30 days)
                let timeEntries = [];
                try {
                    const thirtyDaysAgo = new Date();
                    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                    const fromDate = thirtyDaysAgo.toISOString().split('T')[0];
                    
                    const timeResponse = await fetch(`http://localhost:8080/times?fromDate=${fromDate}&studentId=${student.id}`, {
                        headers: {
                            'Authorization': `Bearer ${session.token}`
                        }
                    });
                    
                    if (timeResponse.ok) {
                        timeEntries = await timeResponse.json();
                    }
                } catch (error) {
                    console.error(`Error fetching time entries for student ${student.id}:`, error);
                }
                
                // Calculate total absences
                const absenceDays = timeEntries.filter(entry => entry.absenceReason).length;
                
                return {
                    ...student,
                    grades,
                    timeEntries,
                    absenceDays
                };
            }));
            
            // Process and aggregate statistics
            const stats = processTeamStatistics(studentsWithData);
            setTeamStats(stats);
        } catch (error) {
            console.error("Error fetching team statistics:", error);
            setError(error.message);
        } finally {
            setIsLoading(false);
        }
    };
    
    const processTeamStatistics = (studentsWithData) => {
        // Skip processing if no students found
        if (!studentsWithData || studentsWithData.length === 0) {
            return {
                gradeAverages: {},
                overallGradeAverage: 0,
                timeStats: {
                    averageHoursPerDay: 0,
                    totalHours: 0,
                    daysTracked: 0
                },
                absenceStats: {
                    totalAbsences: 0,
                    absencePercentage: 0
                },
                studentCount: 0
            };
        }
        
        // Calculate grade statistics
        const gradesBySubject = {};
        let totalGradeWeightedSum = 0;
        let totalGradeWeight = 0;
        
        studentsWithData.forEach(student => {
            student.grades.forEach(grade => {
                // Skip if no subject
                if (!grade.subject) return;
                
                if (!gradesBySubject[grade.subject]) {
                    gradesBySubject[grade.subject] = {
                        weightedSum: 0,
                        totalWeight: 0,
                        count: 0
                    };
                }
                
                const score = parseFloat(grade.score);
                const weight = parseFloat(grade.weight) || 1.0;
                
                if (!isNaN(score) && !isNaN(weight)) {
                    gradesBySubject[grade.subject].weightedSum += score * weight;
                    gradesBySubject[grade.subject].totalWeight += weight;
                    gradesBySubject[grade.subject].count += 1;
                    
                    totalGradeWeightedSum += score * weight;
                    totalGradeWeight += weight;
                }
            });
        });
        
        // Calculate subject averages
        const gradeAverages = Object.entries(gradesBySubject).reduce((acc, [subject, data]) => {
            if (data.totalWeight > 0) {
                acc[subject] = (data.weightedSum / data.totalWeight).toFixed(2);
            }
            return acc;
        }, {});
        
        // Calculate overall grade average
        const overallGradeAverage = totalGradeWeight > 0 
            ? (totalGradeWeightedSum / totalGradeWeight).toFixed(2) 
            : 0;
        
        // Calculate time statistics
        let totalMinutes = 0;
        let daysTracked = 0;
        
        studentsWithData.forEach(student => {
            // Nur Einträge ohne Absenzen für Arbeitszeitberechnung verwenden
            const completedWorkEntries = student.timeEntries.filter(entry => 
                entry.finishDay && entry.totalWorkMinutes !== undefined && !entry.absenceReason
            );
            
            completedWorkEntries.forEach(entry => {
                totalMinutes += entry.totalWorkMinutes;
            });
            
            daysTracked += completedWorkEntries.length;
        });
        
        const totalHours = (totalMinutes / 60).toFixed(1);
        const averageHoursPerDay = daysTracked > 0 
            ? ((totalMinutes / daysTracked) / 60).toFixed(1) 
            : 0;
        
        // Calculate absence statistics
        const totalAbsences = studentsWithData.reduce(
            (sum, student) => sum + student.absenceDays, 0
        );
        
        const workDays = daysTracked + totalAbsences;
        const absencePercentage = workDays > 0 
            ? ((totalAbsences / workDays) * 100).toFixed(1) 
            : 0;
        
        return {
            gradeAverages,
            overallGradeAverage,
            timeStats: {
                averageHoursPerDay,
                totalHours,
                daysTracked
            },
            absenceStats: {
                totalAbsences,
                absencePercentage
            },
            studentCount: studentsWithData.length
        };
    };
    
    return (
        <div className={styles.modernDashboard}>            <div className={styles.dashboardHeader}>
                <h1 className={styles.dashboardTitle}>Coach Dashboard</h1>                <div className={styles.headerIcons}>
                    <button 
                        className={styles.iconButton}
                        onClick={() => navigate("/profile")}
                        title="Profil"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={styles.icon}>
                            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                        </svg>
                    </button>
                </div>
            </div>              <div className={styles.tabNavigation}>
                <button 
                    className={`${styles.tabButton} ${currentTab === 'students' ? styles.activeTab : ''}`}
                    onClick={() => setCurrentTab('students')}
                >
                    Lernende
                </button>
                <button 
                    className={`${styles.tabButton} ${currentTab === 'stats' ? styles.activeTab : ''}`}
                    onClick={() => setCurrentTab('stats')}
                >
                    Team Statistik
                </button>
            </div>              <div className={styles.dashboardContent}>
                {currentTab === 'students' ? (
                    <div className={styles.coachDashboardContent}>
                        <CoachStudentList />
                    </div>
                ) : (
                    <div className={styles.teamStatsContainer}>
                        {isLoading ? (
                            <div className={styles.loadingIndicator}>Daten werden geladen...</div>
                        ) : error ? (                            <div className={styles.errorMessage}>
                                <p>Fehler beim Laden der Statistiken:</p>
                                <p>{error}</p>
                                <button
                                    className={styles.retryButton}
                                    onClick={() => fetchTeamStatistics()}
                                >
                                    Erneut versuchen
                                </button>
                            </div>
                        ) : !teamStats ? (
                            <div className={styles.emptyState}>
                                Keine Daten verfügbar. Klicken Sie auf "Team Statistik", um die Daten zu laden.
                            </div>
                        ) : (
                            <>                                <div className={styles.statsSummary}>
                                    <div className={styles.summaryCard}>                                        <h3>Mein Team - Übersicht</h3><div className={styles.summaryItem}>
                                            <span>Anzahl zugewiesene Lernende:</span>
                                            <strong>{teamStats.studentCount}</strong>
                                        </div>
                                        <div className={styles.summaryItem}>
                                            <span>Gesamt-Notenschnitt:</span>
                                            <strong>{teamStats.overallGradeAverage}</strong>
                                        </div>
                                        <div className={styles.summaryItem}>
                                            <span>Durchschnittliche Arbeitszeit:</span>
                                            <strong>{teamStats.timeStats.averageHoursPerDay} Std/Tag</strong>
                                        </div>
                                        <div className={styles.summaryItem}>
                                            <span>Abwesenheitsquote:</span>
                                            <strong>{teamStats.absenceStats.absencePercentage}%</strong>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className={styles.statsGrid}>
                                    <div className={styles.statsCard}>
                                        <h3>Noten nach Fach</h3>
                                        <div className={styles.gradesChart}>
                                            {Object.entries(teamStats.gradeAverages).map(([subject, average]) => (
                                                <div key={subject} className={styles.gradeBar}>
                                                    <div className={styles.gradeBarLabel}>{subject}</div>
                                                    <div className={styles.gradeBarContainer}>
                                                        <div 
                                                            className={styles.gradeBarFill} 
                                                            style={{ 
                                                                width: `${Math.min(parseFloat(average) * 16.67, 100)}%`,
                                                                backgroundColor: parseFloat(average) >= 4 ? '#4caf50' : '#f44336'
                                                            }}
                                                        ></div>
                                                    </div>
                                                    <div className={styles.gradeBarValue}>{average}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    
                                    <div className={styles.statsCard}>
                                        <h3>Arbeitszeiten & Absenzen</h3>
                                        <div className={styles.timeAbsenceStats}>
                                            <div className={styles.timeStatsSection}>
                                                <div className={styles.statCircle}>
                                                    <svg viewBox="0 0 36 36" className={styles.circularChart}>
                                                        <path className={styles.circleBg}
                                                            d="M18 2.0845
                                                            a 15.9155 15.9155 0 0 1 0 31.831
                                                            a 15.9155 15.9155 0 0 1 0 -31.831"
                                                        />
                                                        <path className={styles.circleProgress}
                                                            strokeDasharray={`${Math.min(parseFloat(teamStats.timeStats.averageHoursPerDay) * 10, 100)}, 100`}
                                                            d="M18 2.0845
                                                            a 15.9155 15.9155 0 0 1 0 31.831
                                                            a 15.9155 15.9155 0 0 1 0 -31.831"
                                                        />
                                                        <text x="18" y="20.35" className={styles.circleText}>{teamStats.timeStats.averageHoursPerDay}</text>
                                                    </svg>
                                                    <div className={styles.statLabel}>Std/Tag</div>
                                                </div>
                                                <div className={styles.timeDetails}>
                                                    <div className={styles.timeDetail}>
                                                        <span>Erfasste Tage:</span>
                                                        <strong>{teamStats.timeStats.daysTracked}</strong>
                                                    </div>
                                                    <div className={styles.timeDetail}>
                                                        <span>Gesamtstunden:</span>
                                                        <strong>{teamStats.timeStats.totalHours}</strong>
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <div className={styles.absenceStatsSection}>
                                                <div className={styles.statCircle}>
                                                    <svg viewBox="0 0 36 36" className={styles.circularChart}>
                                                        <path className={styles.circleBg}
                                                            d="M18 2.0845
                                                            a 15.9155 15.9155 0 0 1 0 31.831
                                                            a 15.9155 15.9155 0 0 1 0 -31.831"
                                                        />
                                                        <path className={`${styles.circleProgress} ${styles.circleProgressRed}`}
                                                            strokeDasharray={`${Math.min(parseFloat(teamStats.absenceStats.absencePercentage), 100)}, 100`}
                                                            d="M18 2.0845
                                                            a 15.9155 15.9155 0 0 1 0 31.831
                                                            a 15.9155 15.9155 0 0 1 0 -31.831"
                                                        />
                                                        <text x="18" y="20.35" className={styles.circleText}>{teamStats.absenceStats.absencePercentage}%</text>
                                                    </svg>
                                                    <div className={styles.statLabel}>Absenzen</div>
                                                </div>
                                                <div className={styles.absenceDetails}>
                                                    <div className={styles.absenceDetail}>
                                                        <span>Fehlende Tage:</span>
                                                        <strong>{teamStats.absenceStats.totalAbsences}</strong>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

function StudentDashboard({ data }) {
    const navigate = useNavigate();
    const [currentTab, setCurrentTab] = useState('overview');
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [showCalendar, setShowCalendar] = useState(false);
    const [currentGradeIndex, setCurrentGradeIndex] = useState(0);
    
    // Generate subject average data for the carousel
    const [subjectAverages, setSubjectAverages] = useState([]);
    
    useEffect(() => {
        // Calculate weighted averages for each subject
        const averagesBySubject = data.grades.reduce((acc, grade) => {
            if (!acc[grade.subject]) {
                acc[grade.subject] = {
                    weightedSum: 0,
                    totalWeight: 0
                };
            }
            const score = parseFloat(grade.score);
            const weight = parseFloat(grade.weight || 1.0);
            acc[grade.subject].weightedSum += score * weight;
            acc[grade.subject].totalWeight += weight;
            return acc;
        }, {});

        // Convert to array of subject averages
        const averages = Object.entries(averagesBySubject).map(([subject, data]) => ({
            subject,
            average: (data.weightedSum / data.totalWeight).toFixed(2)
        }));
        
        setSubjectAverages(averages);
    }, [data.grades]);
    
    const handlePrevGrade = () => {
        setCurrentGradeIndex(prev => 
            prev === 0 ? subjectAverages.length - 1 : prev - 1
        );
    };
    
    const handleNextGrade = () => {
        setCurrentGradeIndex(prev => 
            prev === subjectAverages.length - 1 ? 0 : prev + 1
        );
    };
    
    // Format date for display
    const formattedDate = new Intl.DateTimeFormat('de-DE', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
    }).format(selectedDate);
    
    const monthYear = new Intl.DateTimeFormat('de-DE', {
        month: 'long',
        year: 'numeric'
    }).format(selectedDate);
    
    // Calendar grid generation
    const generateCalendarDays = () => {
        const year = selectedDate.getFullYear();
        const month = selectedDate.getMonth();
        
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        
        const daysInMonth = lastDay.getDate();
        const startDayOfWeek = firstDay.getDay() || 7; // Convert Sunday (0) to 7 for European calendar
        
        const calendarDays = [];
        
        // Add empty cells for days before the first day of the month
        for (let i = 1; i < startDayOfWeek; i++) {
            calendarDays.push({ day: '', disabled: true });
        }
        
        // Add the days of the month
        for (let i = 1; i <= daysInMonth; i++) {
            const date = new Date(year, month, i);
            const isToday = new Date().toDateString() === date.toDateString();
            
            calendarDays.push({
                day: i,
                date,
                isToday,
                selected: selectedDate.toDateString() === date.toDateString()
            });
        }
        
        return calendarDays;
    };
    
    const handleDateSelect = (date) => {
        setSelectedDate(date);
        setShowCalendar(false);
    };

    const handlePrevMonth = () => {
        setSelectedDate(prevDate => new Date(prevDate.getFullYear(), prevDate.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setSelectedDate(prevDate => new Date(prevDate.getFullYear(), prevDate.getMonth() + 1, 1));
    };
    
    return (
        <div className={styles.modernDashboard}>
            <div className={styles.dashboardHeader}>
                <h1 className={styles.dashboardTitle}>Dashboard Lernende</h1>
                <div className={styles.headerIcons}>
                    <button 
                        className={styles.iconButton} 
                        onClick={() => navigate("/editprofile")}
                        title="Einstellungen"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={styles.icon}>
                            <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22l-1.92 3.32c-.12.21-.07.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>
                        </svg>
                    </button>
                    <button 
                        className={styles.iconButton}
                        onClick={() => navigate("/profile")}
                        title="Profil"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={styles.icon}>
                            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                        </svg>
                    </button>
                </div>
            </div>
            
            <div className={styles.tabNavigation}>
                <button 
                    className={`${styles.tabButton} ${currentTab === 'overview' ? styles.activeTab : ''}`}
                    onClick={() => setCurrentTab('overview')}
                >
                    Dashboard
                </button>
                <button 
                    className={`${styles.tabButton} ${currentTab === 'time' ? styles.activeTab : ''}`}
                    onClick={() => navigate("/time")}
                >
                    Arbeitszeiten
                </button>
                <button 
                    className={`${styles.tabButton} ${currentTab === 'grades' ? styles.activeTab : ''}`}
                    onClick={() => navigate("/grades/student/" + data.user.studentId)}
                >
                    Noten
                </button>
            </div>
            
            <div className={styles.dashboardContent}>
                <div className={styles.dashboardGrid}>
                    <div className={styles.timeCard}>
                        <div className={styles.cardLabel}>Deine aktuelle Zeit heute:</div>
                        <div className={styles.timeValue}>{data.todayTime}</div>
                        <div className={styles.cardLabel}>Deine Sollzeit:</div>
                        <div className={styles.targetTime}>8:12</div>
                    </div>
                    
                    <div className={styles.gradeCard}>
                        <div className={styles.cardLabel}>
                            Dein momentaner Notenschnitt :
                        </div>
                        <div className={styles.gradeNavigation}>
                            <button 
                                className={styles.gradeNavButton}
                                onClick={handlePrevGrade}
                                disabled={subjectAverages.length <= 1}
                            >
                                ◀
                            </button>
                            <div className={styles.gradeDisplay}>
                                {subjectAverages.length > 0 ? (
                                    <div>
                                        <div className={styles.gradeSubject}>
                                            {subjectAverages[currentGradeIndex]?.subject}
                                        </div>
                                        <div className={styles.gradeValue}>
                                            {subjectAverages[currentGradeIndex]?.average}
                                        </div>
                                    </div>
                                ) : (
                                    <div className={styles.gradeValue}>--.--</div>
                                )}
                            </div>
                            <button 
                                className={styles.gradeNavButton}
                                onClick={handleNextGrade}
                                disabled={subjectAverages.length <= 1}
                            >
                                ▶
                            </button>
                        </div>
                    </div>
                    
                    <div className={styles.feedbackCard}>
                        <h2 className={styles.cardTitle}>Feedback von deinem Coach</h2>
                        <div className={styles.feedbackContent}>
                            <p className={styles.noFeedback}>
                                Noch kein Feedback vorhanden
                            </p>
                        </div>
                    </div>
                    
                    <div className={styles.calendarCard}>
                        {showCalendar ? (
                            <div className={styles.calendarPopup}>
                                <div className={styles.calendarHeader}>
                                    <div className={styles.calendarTitle}>Select date</div>
                                    <button 
                                        className={styles.calendarEditButton}
                                        onClick={() => setShowCalendar(false)}
                                    >
                                        ✏️
                                    </button>
                                </div>
                                
                                <div className={styles.calendarDate}>
                                    {formattedDate}
                                </div>
                                
                                <div className={styles.calendarNavigation}>
                                    <span className={styles.monthYearDisplay}>
                                        {monthYear}
                                    </span>
                                    <div className={styles.calendarControls}>
                                        <button 
                                            className={styles.calendarNavButton}
                                            onClick={handlePrevMonth}
                                        >
                                            &lt;
                                        </button>
                                        <button 
                                            className={styles.calendarNavButton}
                                            onClick={handleNextMonth}
                                        >
                                            &gt;
                                        </button>
                                    </div>
                                </div>
                                
                                <div className={styles.calendarGrid}>
                                    <div className={styles.weekdayLabels}>
                                        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                                            <div key={index} className={styles.weekdayLabel}>{day}</div>
                                        ))}
                                    </div>
                                    <div className={styles.calendarDays}>
                                        {generateCalendarDays().map((day, index) => (
                                            <button
                                                key={index}
                                                className={`${styles.calendarDay} ${
                                                    day.isToday ? styles.today : ''
                                                } ${day.selected ? styles.selected : ''} ${
                                                    day.disabled ? styles.disabled : ''
                                                }`}
                                                onClick={() => day.date && handleDateSelect(day.date)}
                                                disabled={day.disabled}
                                            >
                                                {day.day}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                
                                <div className={styles.calendarActions}>
                                    <button 
                                        className={styles.calendarActionButton}
                                        onClick={() => setShowCalendar(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        className={styles.calendarActionButton}
                                        onClick={() => {
                                            setSelectedDate(selectedDate);
                                            setShowCalendar(false);
                                        }}
                                    >
                                        OK
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button 
                                className={styles.calendarPlaceholder}
                                onClick={() => setShowCalendar(true)}
                            >
                                <div className={styles.calendarIcon}>📅</div>
                                <div className={styles.calendarText}>Kalender öffnen</div>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function DashboardRoute() {
    const data = useLoaderData();
    
    return (
        <>
            <Header />
            {data.isAdmin ? (
                <AdminDashboard />
            ) : data.isCoach ? (
                <CoachDashboard data={data} />
            ) : (
                <StudentDashboard data={data} />
            )}
        </>
    );
}