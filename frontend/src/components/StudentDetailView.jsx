import { useState, useEffect } from 'react';
import { fetchGrades } from '../lib/grades';
import { fetchTimeEntriesByStudentId } from '../lib/times';
import styles from './StudentDetailView.module.css';

// Helper functions for time data
function formatWorkTime(totalMinutes) {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}h ${minutes}min`;
}

function formatMonthYear(monthKey) {
    const [year, month] = monthKey.split('-');
    const date = new Date(Number(year), Number(month) - 1);
    return date.toLocaleDateString('de-CH', { month: 'long', year: 'numeric' });
}

function groupEntriesByMonth(entries) {
    const grouped = entries.reduce((acc, entry) => {
        const date = new Date(entry.date);
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        
        if (!acc[key]) {
            acc[key] = {
                entries: [],
                totalWorkMinutes: 0,
                totalAbsenceMinutes: 0
            };
        }
        
        acc[key].entries.push(entry);
        acc[key].totalWorkMinutes += entry.totalWorkMinutes || 0;
        acc[key].totalAbsenceMinutes += entry.absenceMinutes || 0;
        
        return acc;
    }, {});

    return Object.entries(grouped)
        .sort((a, b) => b[0].localeCompare(a[0])) // Sort by date, newest first
        .map(([month, data]) => ({
            month,
            ...data
        }));
}

// Helper function for grades
function calculateSubjectAverages(grades) {
    const subjectGrades = {};
    let overallSum = 0;
    let overallWeightSum = 0;

    grades.forEach(grade => {
        const subject = grade.subject;
        
        if (!subjectGrades[subject]) {
            subjectGrades[subject] = {
                grades: [],
                sum: 0,
                weightSum: 0,
                average: 0
            };
        }
        
        const weight = grade.weight || 1;
        subjectGrades[subject].grades.push(grade);
        subjectGrades[subject].sum += grade.score * weight;
        subjectGrades[subject].weightSum += weight;
        
        overallSum += grade.score * weight;
        overallWeightSum += weight;
    });

    // Calculate averages for each subject
    Object.keys(subjectGrades).forEach(subject => {
        const data = subjectGrades[subject];
        data.average = data.weightSum > 0 ? (data.sum / data.weightSum).toFixed(2) : 0;
    });

    // Calculate overall average
    const overallAverage = overallWeightSum > 0 ? (overallSum / overallWeightSum).toFixed(2) : 0;

    return {
        subjects: subjectGrades,
        overall: overallAverage
    };
}

export default function StudentDetailView({ student }) {
    const [expanded, setExpanded] = useState(false);
    const [loading, setLoading] = useState(false);
    const [timeEntries, setTimeEntries] = useState([]);
    const [grades, setGrades] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Only load data when the view is expanded
        if (expanded && student?.id) {
            const fetchStudentData = async () => {
                setLoading(true);
                setError(null);
                
                try {
                    // Fetch both time entries and grades in parallel
                    const [timeData, gradesData] = await Promise.all([
                        fetchTimeEntriesByStudentId(student.id),
                        fetchGrades(student.id)
                    ]);
                    
                    setTimeEntries(Array.isArray(timeData) ? timeData : []);
                    setGrades(Array.isArray(gradesData) ? gradesData : []);
                } catch (err) {
                    console.error('Error fetching student data:', err);
                    setError('Fehler beim Laden der Daten: ' + err.message);
                } finally {
                    setLoading(false);
                }
            };
            
            fetchStudentData();
        }
    }, [expanded, student?.id]);

    // Process time entries data
    const monthlyTimeData = groupEntriesByMonth(timeEntries);
    
    // Process grades data
    const gradeAverages = calculateSubjectAverages(grades);

    const toggleExpanded = () => {
        setExpanded(!expanded);
    };

    return (
        <div className={styles.studentDetail}>
            <div className={styles.studentHeader} onClick={toggleExpanded}>
                <h3>{student.firstName} {student.lastName}</h3>
                <button className={styles.expandButton}>
                    {expanded ? '▲' : '▼'}
                </button>
            </div>
            
            {expanded && (
                <div className={styles.detailContent}>
                    {loading ? (
                        <div className={styles.loading}>Daten werden geladen...</div>
                    ) : error ? (
                        <div className={styles.error}>{error}</div>
                    ) : (
                        <>
                            <div className={styles.detailSection}>
                                <h4>Monatsübersicht - Zeiten</h4>
                                {monthlyTimeData.length > 0 ? (
                                    <div className={styles.monthList}>
                                        {monthlyTimeData.map(({ month, entries, totalWorkMinutes, totalAbsenceMinutes }) => (
                                            <div key={month} className={styles.monthCard}>
                                                <div className={styles.monthHeader}>
                                                    <h5>{formatMonthYear(month)}</h5>
                                                </div>
                                                <div className={styles.monthStats}>
                                                    <div className={styles.stat}>
                                                        <span className={styles.label}>Arbeitszeit:</span>
                                                        <span className={styles.value}>{formatWorkTime(totalWorkMinutes)}</span>
                                                    </div>
                                                    {totalAbsenceMinutes > 0 && (
                                                        <div className={styles.stat}>
                                                            <span className={styles.label}>Abwesenheit:</span>
                                                            <span className={styles.value}>{formatWorkTime(totalAbsenceMinutes)}</span>
                                                        </div>
                                                    )}
                                                    <div className={styles.stat}>
                                                        <span className={styles.label}>Total:</span>
                                                        <span className={styles.value}>
                                                            {formatWorkTime(totalWorkMinutes + totalAbsenceMinutes)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className={styles.noData}>Keine Zeiteinträge vorhanden</p>
                                )}
                            </div>
                            
                            <div className={styles.detailSection}>
                                <h4>Noten</h4>
                                {grades.length > 0 ? (
                                    <>
                                        <div className={styles.overallGrade}>
                                            <span className={styles.label}>Gesamtdurchschnitt:</span>
                                            <span className={styles.value}>{gradeAverages.overall}</span>
                                        </div>
                                        <div className={styles.subjectGrades}>
                                            {Object.entries(gradeAverages.subjects).map(([subject, data]) => (
                                                <div key={subject} className={styles.subjectCard}>
                                                    <div className={styles.subjectHeader}>
                                                        <h5>{subject}</h5>
                                                        <span className={styles.average}>{data.average}</span>
                                                    </div>
                                                    <div className={styles.gradeList}>
                                                        {data.grades.map((grade, index) => (
                                                            <div key={index} className={styles.grade}>
                                                                <span className={styles.score}>{grade.score}</span>
                                                                <span className={styles.type}>{grade.type}</span>
                                                                <span className={styles.date}>
                                                                    {new Date(grade.date).toLocaleDateString('de-CH')}
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                ) : (
                                    <p className={styles.noData}>Keine Noten vorhanden</p>
                                )}
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}