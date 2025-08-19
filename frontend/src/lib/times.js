const URL = "http://localhost:8080"

import { getJWTToken } from "./session"

// Function to fetch time entries by student ID
export async function fetchTimeEntriesByStudentId(studentId) {
    const token = getJWTToken();
    if (!token) {
        throw new Error("Kein Authentifizierungstoken vorhanden");
    }

    try {
        const response = await fetch(`${URL}/times/student/${studentId}`, {
            method: "GET",
            headers: {
                "content-type": "application/json",
                authorization: `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            throw new Error(`An error occurred while fetching time entries: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Error fetching time entries:", error);
        throw error;
    }
}

// Function to create a new time entry
export async function createTimeEntry(timeData) {
    const response = await fetch(`${URL}/times`, {
        method: "POST",
        headers: {
            "content-type": "application/json",
            authorization: `Bearer ${getJWTToken()}`,
        },
        body: JSON.stringify(timeData),
    });

    let responseData;
    try {
        responseData = await response.json();
    } catch (e) {
        responseData = { message: "Could not parse server response" };
    }

    if (!response.ok) {
        console.error("Server error response:", responseData);
        throw new Error(responseData.message || `Failed to create time entry: ${response.status} ${response.statusText}`);
    }

    return responseData;
}

// Function to update a time entry
export async function updateTimeEntry(timeId, timeData) {
    const response = await fetch(`${URL}/times/${timeId}`, {
        method: "PUT",
        headers: {
            "content-type": "application/json",
            authorization: `Bearer ${getJWTToken()}`,
        },
        body: JSON.stringify(timeData),
    });

    let responseData;
    try {
        responseData = await response.json();
    } catch (e) {
        responseData = { message: "Could not parse server response" };
    }

    if (!response.ok) {
        console.error("Server error response:", responseData);
        throw new Error(responseData.message || `Failed to update time entry: ${response.status} ${response.statusText}`);
    }

    return responseData;
}

// Function to delete a time entry
export async function deleteTimeEntry(timeId) {
    const response = await fetch(`${URL}/times/${timeId}`, {
        method: "DELETE",
        headers: {
            authorization: `Bearer ${getJWTToken()}`,
        },
    });

    if (!response.ok) {
        throw new Error(`An error occurred while deleting time entry: ${response.status} ${response.statusText}`);
    }
}
