import { getSession } from "@/lib/session.js"
import { fetchGrades } from "@/lib/grades.js"
import { useLoaderData, redirect } from "react-router-dom"
import AverageGrades from "@/components/AverageGrades"
import styles from "./DashboardRouteStudent.module.css"

async function clientLoader() {
    const session = getSession();
    if (!session?.user?.studentId) {
        return redirect("/login");
    }
    
    const studentId = session.user.studentId;
    const grades = await fetchGrades(studentId);

    // Fetch today's time entry
    const today = new Date().toISOString().split('T')[0];
    let todayTime = "--:--";
    let currentEntry = null;

    try {
        const timeResponse = await fetch(`http://localhost:8080/times/student/${studentId}`, {
            headers: {
                Authorization: `Bearer ${session.token}`
            }
        });

        if (timeResponse.status === 401) {
            localStorage.removeItem("session");
            return redirect("/login");
        }

        if (timeResponse.ok) {
            const times = await timeResponse.json();
            // Filter for today's entry
            const todayEntry = times.find(entry => entry.date === today);
            if (todayEntry) {
                currentEntry = todayEntry;
                
                if (todayEntry.totalWorkMinutes !== undefined) {
                    const hours = Math.floor(todayEntry.totalWorkMinutes / 60);
                    const minutes = todayEntry.totalWorkMinutes % 60;
                    todayTime = `${hours}:${minutes.toString().padStart(2, '0')}`;
                }
            }
        }
    } catch (error) {
        console.error('Error fetching time entry:', error);
        // Let the error be handled by the error boundary
        throw new Error("Fehler beim Laden der Zeiterfassung");
    }

    return { 
        grades,
        todayTime,
        currentEntry
    };
}

export default function DashboardRouteStudent() {
    const data = useLoaderData();

    return (
        <main className={styles.container}>
            <div className={styles.timeCard}>
                <h3>Heutige Arbeitszeit</h3>
                <div className={styles.timeDisplay}>
                    <span className={styles.time}>{data.todayTime}</span>
                    <span className={styles.label}>Stunden</span>
                </div>
                {data.currentEntry && (
                    <div className={styles.timeDetails}>
                        <div className={styles.timeRow}>
                            <span>Start:</span>
                            <span>{data.currentEntry.startDay ? data.currentEntry.startDay.substring(0, 5) : '--:--'}</span>
                        </div>
                        <div className={styles.timeRow}>
                            <span>Pause:</span>
                            <span>
                                {data.currentEntry.startLunch ? data.currentEntry.startLunch.substring(0, 5) : '--:--'} - 
                                {data.currentEntry.finishLunch ? data.currentEntry.finishLunch.substring(0, 5) : '--:--'}
                            </span>
                        </div>
                        <div className={styles.timeRow}>
                            <span>Ende:</span>
                            <span>{data.currentEntry.finishDay ? data.currentEntry.finishDay.substring(0, 5) : '--:--'}</span>
                        </div>
                    </div>
                )}
            </div>

            <div className={styles.gradesSection}>
                <h3>Noten</h3>
                <AverageGrades grades={data.grades} />
            </div>
        </main>
    );
}

DashboardRouteStudent.loader = clientLoader;