import axios from "axios";

export async function login(credentials) {
    const { data } = await axios.post("/api/login", credentials);
    return data.data;
}

export async function logout() {
    await axios.post("/api/logout");
}

export async function getCurrentUser() {
    const { data } = await axios.get("/api/me");
    return data.data;
}

export async function getUsers() {
    const { data } = await axios.get("/api/users");
    return data.data;
}

export async function createUser(payload) {
    const { data } = await axios.post("/api/users", payload);
    return data.data;
}

export async function updateUser(userId, payload) {
    const { data } = await axios.put(`/api/users/${userId}`, payload);
    return data.data;
}
