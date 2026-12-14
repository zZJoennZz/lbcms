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

export async function getPipelineClients(params = {}) {
    const { data } = await axios.get("/api/pipeline", { params });

    return data;
}

export async function getClientPipelineHistory(clientId) {
    const { data } = await axios.get(`${clientEndpoint}/${clientId}/pipeline-history`);

    return data.data;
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

export async function getIndustries(params = {}) {
    const { data } = await axios.get("/api/industries", { params });

    return data.data;
}

export async function createIndustry(payload) {
    const { data } = await axios.post("/api/industries", payload);

    return data.data;
}

export async function updateIndustry(industryId, payload) {
    const { data } = await axios.put(`/api/industries/${industryId}`, payload);

    return data.data;
}

export async function deleteIndustry(industryId) {
    await axios.delete(`/api/industries/${industryId}`);
}

export async function getServices(params = {}) {
    const { data } = await axios.get("/api/services", { params });

    return data.data;
}

export async function getServiceCategories() {
    const { data } = await axios.get("/api/service-categories");

    return data.data;
}

export async function createService(payload) {
    const { data } = await axios.post("/api/services", payload);

    return data.data;
}

export async function updateService(serviceId, payload) {
    const { data } = await axios.put(`/api/services/${serviceId}`, payload);

    return data.data;
}

export async function deleteService(serviceId) {
    await axios.delete(`/api/services/${serviceId}`);
}

export async function getClientServiceAssignments(clientId) {
    const { data } = await axios.get(
        `${clientEndpoint}/${clientId}/service-assignments`,
    );

    return data.data;
}

export async function assignServiceToClient(clientId, payload) {
    const { data } = await axios.post(
        `${clientEndpoint}/${clientId}/service-assignments`,
        payload,
    );

    return data.data;
}

export async function acceptClientServiceRecommendation(clientId, recommendationId) {
    const { data } = await axios.post(
        `${clientEndpoint}/${clientId}/service-recommendations/${recommendationId}/accept`,
    );

    return data.data;
}

export async function removeClientServiceAssignment(clientId, assignmentId) {
    await axios.delete(
        `${clientEndpoint}/${clientId}/service-assignments/${assignmentId}`,
    );
}

export async function getClientGapAnalysis(clientId) {
    const { data } = await axios.get(`${clientEndpoint}/${clientId}/gap-analysis`);

    return data.data;
}

export async function reviewClientServiceOpportunity(clientId, recommendationId, payload) {
    const { data } = await axios.put(
        `${clientEndpoint}/${clientId}/service-recommendations/${recommendationId}/review`,
        payload,
    );

    return data.data;
}
