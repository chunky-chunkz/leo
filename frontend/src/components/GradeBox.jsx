import React from "react";
import { Link } from "react-router-dom";
import styles from "./GradeBox.module.css";

export default function GradeBox({ subject, grades }) {
    // Map the grades array to include all attributes
    const gradeDetails = Array.isArray(grades) ? grades : [grades];
    
    const average =
        gradeDetails.length > 0
        ? (gradeDetails.reduce((sum, g) => sum + (g.score * g.weight), 0) / 
           gradeDetails.reduce((sum, g) => sum + g.weight, 0)).toFixed(2)
        : "-";

    return (
        <article className={styles.gradeBox}>
            <div className={styles.subjectName}>{subject}</div>
            <div className={styles.gradeInfo}>
                <div className={styles.grades}>
                    {gradeDetails.map((grade, index) => (
                        <div key={index} className={styles.gradeDetail}>
                            <span className={styles.grade}>{grade.score}</span>
                            <div className={styles.gradeMetadata}>
                                <span className={styles.date}>{new Date(grade.date).toLocaleDateString()}</span>
                                <span className={styles.type}>{grade.type}</span>
                                <span className={styles.weight}>× {grade.weight}</span>
                            </div>
                        </div>
                    ))}
                </div>
                <span className={`${styles.grade} ${styles.average}`}>∅ {average}</span>
            </div>
        </article>
    );
}
