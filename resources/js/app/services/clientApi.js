import axios from "axios";

const clientEndpoint = "/api/clients";
const profileAnalysisEndpoint = `${clientEndpoint}/analyze-profile`;

export async function analyzeClientProfile(notes) {
    const { data } = await axios.post(profileAnalysisEndpoint, { notes });

    return data.data;
}

export async function saveClientProfileInsight(clientId, payload) {
    const { data } = await axios.put(
        `${clientEndpoint}/${clientId}/profile-insight`,
        payload,
    );

    return data.data;
}

export async function getClients(params = {}) {
    const { data } = await axios.get(clientEndpoint, { params });

    return data;
}

export async function getClient(clientId) {
    const { data } = await axios.get(`${clientEndpoint}/${clientId}`);

    return data.data ?? data;
}

export async function createClient(payload) {
    const { data } = await axios.post(clientEndpoint, payload);

    return data.data ?? data;
}

export async function updateClient(clientId, payload) {
    const { data } = await axios.put(`${clientEndpoint}/${clientId}`, payload);

    return data.data ?? data;
}

export async function deleteClient(clientId) {
    await axios.delete(`${clientEndpoint}/${clientId}`);
}

export async function getClientServiceRecommendations(clientId) {
    const { data } = await axios.get(
        `${clientEndpoint}/${clientId}/service-recommendations`,
    );

    return data.data;
}

export async function generateClientServiceRecommendations(clientId) {
    const { data } = await axios.post(
        `${clientEndpoint}/${clientId}/service-recommendations/generate`,
    );

    return data.data;
}

export async function getServices(params = {}) {
    const { data } = await axios.get("/api/services", { params });

    return data.data;
}
