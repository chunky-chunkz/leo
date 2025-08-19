import styles from "./AverageGrades.module.css";

export default function AverageGrades({ grades }) {
    // Calculate weighted averages for each subject
    const averagesBySubject = grades.reduce((acc, grade) => {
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

    // Convert to array and calculate weighted averages
    const averages = Object.entries(averagesBySubject).map(([subject, data]) => ({
        subject,
        average: (data.weightedSum / data.totalWeight).toFixed(2)
    }));

    return (
        <div className={styles.averagesContainer}>
            <h3>Durchschnitte</h3>
            <div className={styles.averagesList}>
                {averages.map(({ subject, average }) => (
                    <div key={subject} className={styles.averageItem}>
                        <span className={styles.subject}>{subject}</span>
                        <span className={styles.average}>∅ {average}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
