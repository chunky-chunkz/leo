const URL = "http://localhost:8080"

import { getJWTToken } from "./session"

export async function fetchGrades(studentId, coachId = null) {
    const url = coachId 
        ? `${URL}/grades/student/${studentId}?coachId=${coachId}`
        : `${URL}/grades/student/${studentId}`;

    const response = await fetch(url,
        {
            method: "GET",
            headers: {
                "content-type": "application/json",
                authorization: `Bearer ${getJWTToken()}`,
            },
        }
    )
    

    if (!response.ok) {
        throw new Error("An error occured while fetching")
    }

    const data = await response.json()
    return data
}



export async function fetchGradeById(id) {
    const response = await fetch(`${URL}/grades/${id}`)

    if (!response.ok) {
        throw new Error("An error occured while fetching")
    }

    const data = await response.json()
    return data
}

export async function createGrade(grade) {
    const response = await fetch(`${URL}/grades`, {
        method: "POST",
        headers: {
            "content-type": "application/json",
            authorization: `Bearer ${getJWTToken()}`,
        },
        body: JSON.stringify(grade),
    });    let responseData;
    try {
        responseData = await response.json();
    } catch (e) {
        responseData = { message: "Could not parse server response" };
    }

    if (!response.ok) {
        console.error("Server error response:", responseData);
        throw new Error(responseData.message || `Failed to create grade: ${response.status} ${response.statusText}`);
    }

    return responseData;
}

export async function updateGrade(grade) {
    const response = await fetch(`${URL}/grades/${grade.id}`, {
        method: "PUT",
        headers: {
            "content-type": "application/json",
            authorization: `Bearer ${getJWTToken()}`,
        },
        body: JSON.stringify(grade),
    })

    if (!response.ok) {
        throw new Error("An error occured while fetching")
    }

    const data = await response.json()
    return data
}

export async function deleteGrade(id) {
    const response = await fetch(`${URL}/grades/${id}`, {
        method: "DELETE",
        headers: {
            authorization: `Bearer ${getJWTToken()}`,
        },
    })

    if (!response.ok) {
        throw new Error("An error occured while fetching")
    }
}

// Coach-specific grade functions
export async function createGradeAsCoach(gradeData) {
    const response = await fetch(`${URL}/grades/coach`, {
        method: "POST",
        headers: {
            "content-type": "application/json",
            authorization: `Bearer ${getJWTToken()}`,
        },
        body: JSON.stringify(gradeData),
    });

    let responseData;
    try {
        responseData = await response.json();
    } catch (e) {
        responseData = { message: "Could not parse server response" };
    }

    if (!response.ok) {
        console.error("Server error response:", responseData);
        throw new Error(responseData.message || `Failed to create grade as coach: ${response.status} ${response.statusText}`);
    }

    return responseData;
}



