import { getJWTToken } from "./session.js";

const URL = "http://localhost:8080";

// Function to fetch students assigned to a coach
const fetchCoachStudents = async (coachId) => {
    const response = await fetch(`${URL}/coaches/${coachId}/students`, {
        method: "GET",
        headers: {
            "content-type": "application/json",
            authorization: `Bearer ${getJWTToken()}`,
        },
    });

    if (!response.ok) {
        throw new Error("An error occurred while fetching coach students");
    }

    const data = await response.json();
    return data;
};

// Function to fetch coach by ID
const fetchCoachById = async (id) => {
    const response = await fetch(`${URL}/coaches/${id}`, {
        method: "GET",
        headers: {
            "content-type": "application/json",
            authorization: `Bearer ${getJWTToken()}`,
        },
    });

    if (!response.ok) {
        throw new Error("An error occurred while fetching coach");
    }

    const data = await response.json();
    return data;
};

// Export functions
export { fetchCoachStudents, fetchCoachById };
