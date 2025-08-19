import React from 'react'
import { Form, redirect, useRouteError, useNavigate } from "react-router-dom"
import GradebookForm from "../components/GradebookForm"
import { createGrade, createGradeAsCoach } from "@/lib/grades.js"
import { getSession } from "@/lib/session.js"
import Button from "@/components/Button"
import ButtonGroup from "@/components/ButtonGroup"
import styles from "./GradebookInsertRoute.module.css"

async function clientAction({ request }) {
    const formData = await request.formData();
    const url = new URL(request.url);
    const studentIdParam = url.searchParams.get('studentId');
    const session = getSession();
    
    if (!session?.user) {
        throw new Error("You must be logged in to add grades");
    }
    
    let targetStudentId;
    
    // Determine which student the grade is for
    if (session.user.role === 'STUDENT') {
        // Students can only add grades for themselves
        if (!session.user.studentId) {
            throw new Error("Student ID not found in session");
        }
        targetStudentId = session.user.studentId;
    } else if (session.user.role === 'COACH') {
        // Coaches can add grades for students specified in URL parameter
        if (!studentIdParam) {
            throw new Error("Student ID is required for coaches");
        }
        targetStudentId = parseInt(studentIdParam);
    } else {
        throw new Error("Access denied: Insufficient permissions to add grades");
    }
      
    // Convert form data to proper types
    const score = parseFloat(formData.get("grade"));
    const weight = formData.get("weight") ? parseFloat(formData.get("weight")) : 1.0;
      
    const grade = {
        subject: formData.get("name"),
        score: score,
        date: formData.get("date") || new Date().toISOString().split('T')[0],
        type: formData.get("type") || "Test",
        weight: weight,
        comment: formData.get("comment") || "-",
        studentId: targetStudentId
    };

    // Validate required fields
    if (!grade.subject || !grade.score || isNaN(grade.score)) {
        throw new Error("Subject and score are required");
    }    // Validate score range
    if (grade.score < 1.0 || grade.score > 6.0) {
        throw new Error("Score must be between 1.0 and 6.0");
    }

    // Use appropriate create function based on user role
    if (session.user.role === 'COACH') {
        // For coaches, use coach-specific endpoint with proper DTO format
        const coachGradeData = {
            subject: grade.subject,
            grade: grade.score,        // frontend field name for backend score
            date: grade.date,
            examType: grade.type,      // frontend type maps to backend examType
            weight: grade.weight,
            comment: grade.comment,
            studentId: targetStudentId,
            coachId: session.user.coachId || session.user.id
        };
        await createGradeAsCoach(coachGradeData);
    } else {
        // For students, use regular endpoint
        await createGrade(grade);
    }
    return redirect(`/grades/student/${targetStudentId}`);
}

export default function GradebookInsertRoute() {
    const navigate = useNavigate();
    const session = getSession();
    
    // Get studentId from URL parameters (for coaches) or session (for students)
    const urlParams = new URLSearchParams(window.location.search);
    const studentIdParam = urlParams.get('studentId');
    
    const targetStudentId = session?.user?.role === 'COACH' && studentIdParam 
        ? parseInt(studentIdParam)
        : session?.user?.studentId;

    const handleCancel = () => {
        navigate(`/grades/student/${targetStudentId}`);
    };

    return (
        <main>
            <h1>Note hinzufügen</h1>
            <GradebookForm onCancel={handleCancel} />
        </main>
    )
}

function ErrorBoundary() {
    const error = useRouteError();
    console.error("Grade insertion error:", error);
    return (
        <div className={styles.error}>
            <h1>Oops! Something went wrong</h1>
            <p>{error.message}</p>
            <ButtonGroup>
                <Button onClick={() => window.history.back()}>Go Back</Button>
            </ButtonGroup>
        </div>
    );
}

GradebookInsertRoute.action = clientAction;
GradebookInsertRoute.ErrorBoundary = ErrorBoundary;