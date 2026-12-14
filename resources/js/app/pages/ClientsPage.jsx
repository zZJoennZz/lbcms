import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, NavLink, useNavigate, useParams } from "react-router-dom";
import {
    analyzeClientProfile,
    acceptClientServiceRecommendation,
    assignServiceToClient,
    createClient,
    deleteClient,
    getClient,
    getClientPipelineHistory,
    getClients,
    getClientServiceRecommendations,
    getClientServiceAssignments,
    getClientGapAnalysis,
    getIndustries,
    getServices,
    generateClientServiceRecommendations,
    removeClientServiceAssignment,
    reviewClientServiceOpportunity,
    saveClientProfileInsight,
    updateClient,
} from "../services/clientApi";

const PIPELINE_STAGES = [
    "Prospect",
    "Qualification",
    "Needs Analysis",
    "Proposal Sent",
    "Negotiation",
    "Closed-Won",
    "Closed-Lost",
];

const EMPTY_CLIENT = {
    client_name: "",
    company_name: "",
    industry_id: "",
    profile_notes: "",
    pipeline_stage: "Prospect",
};

function getErrorMessage(error) {
    const errors = error.response?.data?.errors;

    if (errors) {
        return Object.values(errors).flat().join(" ");
    }

    return error.response?.data?.message || "Something went wrong. Please try again.";
}

function PageHeader({ title, description, action }) {
    return (
        <header className="lbcms-topbar">
            <div>
                <h1 className="lbcms-page-title">{title}</h1>
                <p className="lbcms-page-sub">{description}</p>
            </div>
            {action}
        </header>
    );
}

function PrimaryButton({ children, ...props }) {
    return (
        <button
            {...props}
            className="rounded-full bg-lime-500 px-5 py-2.5 text-sm font-bold text-white shadow-lime transition hover:bg-lime-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
            {children}
        </button>
    );
}

function TextField({ label, ...props }) {
    return (
        <label className="block space-y-1.5">
            <span className="text-xs font-bold text-ink-soft">{label}</span>
            <input
                {...props}
                className="w-full rounded-xl border border-surface-300 bg-white px-3.5 py-3 text-sm text-ink outline-none transition focus:border-lime-500 focus:ring-4 focus:ring-lime-500/15"
            />
        </label>
    );
}

function SelectField({ label, children, ...props }) {
    return (
        <label className="block space-y-1.5">
            <span className="text-xs font-bold text-ink-soft">{label}</span>
            <select
                {...props}
                className="w-full rounded-xl border border-surface-300 bg-white px-3.5 py-3 text-sm text-ink outline-none focus:border-lime-500 focus:ring-4 focus:ring-lime-500/15"
            >
                {children}
            </select>
        </label>
    );
}

function ErrorMessage({ children }) {
    return (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {children}
        </div>
    );
}

function AppSidebar() {
    return (
        <aside className="lbcms-sidebar">
            <Link to="/clients" className="lbcms-brand">
                <span className="lbcms-brand-logo"><i className="fa-solid fa-leaf" aria-hidden="true" /></span>
                <span>
                    <span className="lbcms-brand-name">LB<span>CMS</span></span>
                    <span className="lbcms-brand-sub block">Advisor workspace</span>
                </span>
            </Link>
            <p className="lbcms-nav-label">Workspace</p>
            <nav className="lbcms-nav">
                <NavLink to="/clients" end className={({ isActive }) => `lbcms-nav-link ${isActive ? "active" : ""}`}>
                    <i className="fa-solid fa-users" aria-hidden="true" /> Clients
                </NavLink>
                <NavLink to="/pipeline" className={({ isActive }) => `lbcms-nav-link ${isActive ? "active" : ""}`}>
                    <i className="fa-solid fa-chart-line" aria-hidden="true" /> Pipeline
                </NavLink>
                <NavLink to="/services" className={({ isActive }) => `lbcms-nav-link ${isActive ? "active" : ""}`}>
                    <i className="fa-solid fa-boxes-stacked" aria-hidden="true" /> Services & Products
                </NavLink>
                <NavLink to="/industries" className={({ isActive }) => `lbcms-nav-link ${isActive ? "active" : ""}`}>
                    <i className="fa-solid fa-industry" aria-hidden="true" /> Industries
                </NavLink>
            </nav>
            <div className="lbcms-sidebar-footer">
                <div className="lbcms-avatar">AD</div>
                <div>
                    <p className="text-xs font-bold text-ink">Advisor</p>
                    <p className="text-[11px] text-ink-light">Workspace</p>
                </div>
            </div>
        </aside>
    );
}

export function ClientsPage() {
    const [search, setSearch] = useState("");
    const [stage, setStage] = useState("");
    const [page, setPage] = useState(1);
    const queryClient = useQueryClient();

    const clientsQuery = useQuery({
        queryKey: ["clients", { search, stage, page }],
        queryFn: () => getClients({
            search: search || undefined,
            pipeline_stage: stage || undefined,
            page,
        }),
        placeholderData: (previousData) => previousData,
    });

    const removeMutation = useMutation({
        mutationFn: deleteClient,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["clients"] }),
    });

    const clients = clientsQuery.data?.data ?? [];
    const meta = clientsQuery.data?.meta;
    const links = clientsQuery.data?.links;

    return (
        <><AppSidebar /><div className="lbcms-main min-h-screen">
            <PageHeader
                title={<>Client <span className="highlight">Management</span></>}
                description="Manage client profiles and track every opportunity."
                action={<Link to="/clients/new" className="rounded-full bg-lime-500 px-5 py-2.5 text-sm font-bold text-white shadow-lime transition hover:bg-lime-600">+ Add Client</Link>}
            />

            <section className="lbcms-card">
                <div className="mb-5 flex flex-wrap items-center gap-3">
                    <div className="lbcms-search min-w-[220px] flex-1">
                        <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => {
                                setSearch(event.target.value);
                                setPage(1);
                            }}
                            placeholder="Search clients or companies..."
                            aria-label="Search clients or companies"
                        />
                    </div>
                    <select
                        value={stage}
                        onChange={(event) => {
                            setStage(event.target.value);
                            setPage(1);
                        }}
                        className="rounded-full border border-surface-300 bg-white px-4 py-2.5 text-sm font-semibold text-ink-soft"
                        aria-label="Filter by pipeline stage"
                    >
                        <option value="">All pipeline stages</option>
                        {PIPELINE_STAGES.map((item) => <option key={item} value={item}>{item}</option>)}
                    </select>
                </div>

                {clientsQuery.isPending ? (
                    <p className="py-12 text-center text-ink-soft">Loading clients...</p>
                ) : clientsQuery.isError ? (
                    <ErrorMessage>{getErrorMessage(clientsQuery.error)}</ErrorMessage>
                ) : clients.length === 0 ? (
                    <div className="py-14 text-center">
                        <p className="font-bold text-ink">No clients found</p>
                        <p className="mt-1 text-sm text-ink-soft">Try changing your search or add your first client.</p>
                        <Link className="mt-4 inline-block text-sm font-bold text-lime-700" to="/clients/new">Create a client</Link>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="lbcms-table">
                                <thead>
                                    <tr>
                                        <th>Client</th>
                                        <th>Company</th>
                                        <th>Pipeline stage</th>
                                        <th>Created</th>
                                        <th className="num">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {clients.map((client) => (
                                        <tr key={client.id}>
                                            <td>
                                                <Link to={`/clients/${client.id}`} className="font-bold text-ink hover:text-lime-700">
                                                    {client.client_name}
                                                </Link>
                                            </td>
                                            <td className="text-ink-soft">{client.company_name || "Not provided"}</td>
                                            <td><span className="rounded-full bg-lime-100 px-3 py-1 text-xs font-bold text-lime-800">{client.pipeline_stage}</span></td>
                                            <td className="text-ink-soft">{client.created_at ? new Date(client.created_at).toLocaleDateString() : "—"}</td>
                                            <td className="num">
                                                <Link className="font-semibold text-lime-700 hover:underline" to={`/clients/${client.id}/edit`}>Edit</Link>
                                                <button
                                                    type="button"
                                                    className="ml-4 font-semibold text-rose-600 hover:underline disabled:opacity-50"
                                                    disabled={removeMutation.isPending}
                                                    onClick={() => {
                                                        if (window.confirm(`Delete ${client.client_name}?`)) {
                                                            removeMutation.mutate(client.id);
                                                        }
                                                    }}
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {removeMutation.isError && <div className="mt-4"><ErrorMessage>{getErrorMessage(removeMutation.error)}</ErrorMessage></div>}
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-soft">
                            <span>
                                Showing {meta?.from ?? 0} to {meta?.to ?? clients.length} of {meta?.total ?? clients.length} clients
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={!links?.prev || clientsQuery.isFetching}
                                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                                    className="rounded-full border border-surface-300 px-4 py-2 font-semibold disabled:opacity-40"
                                >
                                    Previous
                                </button>
                                <span className="px-2 font-semibold">{meta?.current_page ?? page} / {meta?.last_page ?? 1}</span>
                                <button
                                    type="button"
                                    disabled={!links?.next || clientsQuery.isFetching}
                                    onClick={() => setPage((current) => current + 1)}
                                    className="rounded-full border border-surface-300 px-4 py-2 font-semibold disabled:opacity-40"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </section>
        </div></>
    );
}

export function ClientFormPage() {
    const { clientId } = useParams();
    const isEditing = Boolean(clientId);
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const industriesQuery = useQuery({
        queryKey: ["industries", "active"],
        queryFn: () => getIndustries({ active_only: false }),
    });

    const industries = industriesQuery.data ?? [];

    const clientQuery = useQuery({
        queryKey: ["client", clientId],
        queryFn: () => getClient(clientId),
        enabled: isEditing,
    });

    const [form, setForm] = useState(null);
    const [persistedClientId, setPersistedClientId] = useState(null);
    const values = form ?? (clientQuery.data ? {
        client_name: clientQuery.data.client_name ?? "",
        company_name: clientQuery.data.company_name ?? "",
        industry_id: clientQuery.data.industry_id ?? "",
        profile_notes: clientQuery.data.profile_notes ?? "",
        pipeline_stage: clientQuery.data.pipeline_stage ?? "Prospect",
    } : EMPTY_CLIENT);

    const analysisMutation = useMutation({
        mutationFn: analyzeClientProfile,
    });

    const saveMutation = useMutation({
        mutationFn: (payload) => {
            const targetClientId = clientId || persistedClientId;

            return targetClientId
                ? updateClient(targetClientId, payload)
                : createClient(payload);
        },
        onSuccess: (client) => {
            queryClient.invalidateQueries({ queryKey: ["clients"] });
            queryClient.setQueryData(["client", String(client.id)], client);
            navigate(`/clients/${client.id}`);
        },
    });

    const approveMutation = useMutation({
        mutationFn: async ({ clientPayload, insights }) => {
            const targetClientId = clientId || persistedClientId;
            const client = targetClientId
                ? await updateClient(targetClientId, clientPayload)
                : await createClient(clientPayload);

            try {
                const profileInsight = await saveClientProfileInsight(client.id, {
                    source_notes: clientPayload.profile_notes,
                    ...insights,
                });

                return { client, profileInsight };
            } catch (error) {
                error.savedClient = client;
                throw error;
            }
        },
        onSuccess: ({ client }) => {
            queryClient.invalidateQueries({ queryKey: ["clients"] });
            queryClient.removeQueries({ queryKey: ["client", String(client.id)] });
            navigate(`/clients/${client.id}`);
        },
        onError: (error) => {
            if (error.savedClient) {
                setPersistedClientId(String(error.savedClient.id));
                queryClient.setQueryData(["client", String(error.savedClient.id)], error.savedClient);
                queryClient.invalidateQueries({ queryKey: ["clients"] });
            }
        },
    });

    if (isEditing && clientQuery.isPending) return <div className="lbcms-main">Loading client...</div>;
    if (isEditing && clientQuery.isError) return <div className="lbcms-main"><ErrorMessage>{getErrorMessage(clientQuery.error)}</ErrorMessage></div>;

    const updateField = (field) => (event) => {
        if (field === "profile_notes") {
            analysisMutation.reset();
        }

        setForm((current) => ({
            ...(current ?? values),
            [field]: event.target.value,
        }));
    };

    const buildClientPayload = () => ({
        ...values,
        industry_id: values.industry_id === "" ? null : Number(values.industry_id),
    });

    const submit = (event) => {
        event.preventDefault();
        saveMutation.mutate(buildClientPayload());
    };

    const approveProfile = () => {
        if (!analysisMutation.data) return;

        approveMutation.mutate({
            clientPayload: buildClientPayload(),
            insights: analysisMutation.data,
        });
    };

    return (
        <><AppSidebar /><div className="lbcms-main min-h-screen">
            <PageHeader
                title={isEditing ? "Edit Client" : "Add Client"}
                description={isEditing ? "Update the client profile and pipeline stage." : "Create a client profile to start tracking the relationship."}
                action={<Link to={isEditing ? `/clients/${clientId}` : "/clients"} className="font-bold text-ink-soft hover:text-lime-700">Cancel</Link>}
            />
            <form onSubmit={submit} className="lbcms-card max-w-3xl space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                    <TextField label="Client name *" required maxLength={255} value={values.client_name} onChange={updateField("client_name")} placeholder="Full name" />
                    <TextField label="Company" maxLength={255} value={values.company_name} onChange={updateField("company_name")} placeholder="Company name" />
                    <SelectField label="Industry" value={values.industry_id} onChange={updateField("industry_id")} disabled={industriesQuery.isPending}>
                        <option value="">Not specified</option>
                        {industries.map((industry) => <option key={industry.id} value={industry.id} disabled={!industry.is_active && Number(values.industry_id) !== industry.id}>{industry.name}{industry.is_active ? "" : " (Inactive)"}</option>)}
                    </SelectField>
                    <SelectField label="Pipeline stage" value={values.pipeline_stage} onChange={updateField("pipeline_stage")}>
                        {PIPELINE_STAGES.map((item) => <option key={item} value={item}>{item}</option>)}
                    </SelectField>
                </div>
                <div className="space-y-2">
                    <label className="block space-y-1.5">
                        <span className="text-xs font-bold text-ink-soft">Profile notes</span>
                        <textarea
                            rows={6}
                            value={values.profile_notes}
                            onChange={updateField("profile_notes")}
                            placeholder="Add background, needs, goals, and other client notes..."
                            className="w-full rounded-xl border border-surface-300 bg-white px-3.5 py-3 text-sm outline-none focus:border-lime-500 focus:ring-4 focus:ring-lime-500/15"
                        />
                    </label>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-ink-light">Add at least 20 characters to generate an AI profile draft.</p>
                        <button
                            type="button"
                            onClick={() => analysisMutation.mutate(values.profile_notes)}
                            disabled={analysisMutation.isPending || values.profile_notes.trim().length < 20}
                            className="inline-flex items-center gap-2 rounded-full border border-lime-600 px-4 py-2 text-sm font-bold text-lime-800 transition hover:bg-lime-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <i className="fa-solid fa-wand-magic-sparkles" aria-hidden="true" />
                            {analysisMutation.isPending ? "Analyzing notes..." : "Generate profile draft"}
                        </button>
                    </div>
                </div>

                {analysisMutation.isError && (
                    <ErrorMessage>{getErrorMessage(analysisMutation.error)}</ErrorMessage>
                )}

                {analysisMutation.data && (
                    <section className="rounded-2xl border border-lime-200 bg-lime-50/60 p-5" aria-live="polite">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <p className="text-sm font-bold text-ink">AI profile draft</p>
                                <p className="mt-1 text-xs text-ink-soft">Review the extracted details before using them.</p>
                            </div>
                            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-lime-800 ring-1 ring-lime-200">
                                {analysisMutation.data.sentiment}
                            </span>
                        </div>

                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wide text-ink-light">Industry</p>
                                <p className="mt-1 text-sm font-semibold text-ink">{analysisMutation.data.industry || "Not identified"}</p>
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wide text-ink-light">Company size indicators</p>
                                {analysisMutation.data.company_size_indicators?.length ? (
                                    <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink">
                                        {analysisMutation.data.company_size_indicators.map((item, index) => <li key={index}>{item}</li>)}
                                    </ul>
                                ) : <p className="mt-1 text-sm text-ink-soft">Not identified</p>}
                            </div>
                            <div className="sm:col-span-2">
                                <p className="text-xs font-bold uppercase tracking-wide text-ink-light">Explicit pain points</p>
                                {analysisMutation.data.pain_points?.length ? (
                                    <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink">
                                        {analysisMutation.data.pain_points.map((item, index) => <li key={index}>{item}</li>)}
                                    </ul>
                                ) : <p className="mt-1 text-sm text-ink-soft">No explicit pain points identified.</p>}
                            </div>
                            <div className="sm:col-span-2">
                                <p className="text-xs font-bold uppercase tracking-wide text-ink-light">Executive snapshot</p>
                                <p className="mt-1 text-sm leading-relaxed text-ink">{analysisMutation.data.executive_snapshot}</p>
                            </div>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-lime-200 pt-4">
                            <p className="text-xs leading-relaxed text-ink-soft">
                                Approval saves the client details and AI-generated profile. Original notes remain unchanged.
                            </p>
                            <PrimaryButton
                                type="button"
                                onClick={approveProfile}
                                disabled={approveMutation.isPending || saveMutation.isPending}
                            >
                                {approveMutation.isPending ? "Saving approved profile..." : "Approve & save profile"}
                            </PrimaryButton>
                        </div>
                    </section>
                )}
                {approveMutation.isError && (
                    <ErrorMessage>
                        {approveMutation.error.savedClient
                            ? `Client details were saved, but the AI profile was not. ${getErrorMessage(approveMutation.error)} Retry approval to save the profile.`
                            : getErrorMessage(approveMutation.error)}
                    </ErrorMessage>
                )}
                {saveMutation.isError && <ErrorMessage>{getErrorMessage(saveMutation.error)}</ErrorMessage>}
                <div className="flex justify-end">
                    <PrimaryButton type="submit" disabled={saveMutation.isPending}>
                        {saveMutation.isPending ? "Saving..." : isEditing ? "Save changes" : "Create client"}
                    </PrimaryButton>
                </div>
            </form>
        </div></>
    );
}

export function ClientDetailPage() {
    const { clientId } = useParams();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const clientQuery = useQuery({
        queryKey: ["client", clientId],
        queryFn: () => getClient(clientId),
    });

    const removeMutation = useMutation({
        mutationFn: deleteClient,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["clients"] });
            navigate("/clients");
        },
    });

    const pipelineHistoryQuery = useQuery({
        queryKey: ["client-pipeline-history", String(clientId)],
        queryFn: () => getClientPipelineHistory(clientId),
        enabled: Boolean(clientId),
    });

    const recommendationsQuery = useQuery({
        queryKey: ["client-service-recommendations", clientId],
        queryFn: () => getClientServiceRecommendations(clientId),
        enabled: Boolean(clientId),
    });

    const generateRecommendationsMutation = useMutation({
        mutationFn: () => generateClientServiceRecommendations(clientId),
        onSuccess: (recommendations) => {
            queryClient.setQueryData(
                ["client-service-recommendations", clientId],
                recommendations,
            );
            queryClient.invalidateQueries({ queryKey: ["client-gap-analysis", clientId] });
        },
    });

    const [selectedServiceId, setSelectedServiceId] = useState("");
    const [followUpDates, setFollowUpDates] = useState({});

    const assignmentsQuery = useQuery({
        queryKey: ["client-service-assignments", clientId],
        queryFn: () => getClientServiceAssignments(clientId),
        enabled: Boolean(clientId),
    });

    const gapAnalysisQuery = useQuery({
        queryKey: ["client-gap-analysis", clientId],
        queryFn: () => getClientGapAnalysis(clientId),
        enabled: Boolean(clientId),
    });

    const activeServicesQuery = useQuery({
        queryKey: ["services", "active-for-assignment"],
        queryFn: () => getServices({ active_only: true }),
    });

    const refreshClientServices = () => {
        queryClient.invalidateQueries({ queryKey: ["client-service-assignments", clientId] });
        queryClient.invalidateQueries({ queryKey: ["client-service-recommendations", clientId] });
        queryClient.invalidateQueries({ queryKey: ["client-gap-analysis", clientId] });
    };

    const assignMutation = useMutation({
        mutationFn: () => assignServiceToClient(clientId, { service_id: Number(selectedServiceId) }),
        onSuccess: () => {
            setSelectedServiceId("");
            refreshClientServices();
        },
    });

    const acceptRecommendationMutation = useMutation({
        mutationFn: (recommendationId) => acceptClientServiceRecommendation(clientId, recommendationId),
        onSuccess: refreshClientServices,
    });

    const removeAssignmentMutation = useMutation({
        mutationFn: (assignmentId) => removeClientServiceAssignment(clientId, assignmentId),
        onSuccess: refreshClientServices,
    });

    const reviewOpportunityMutation = useMutation({
        mutationFn: ({ recommendationId, status }) => reviewClientServiceOpportunity(
            clientId,
            recommendationId,
            { status, follow_up_at: status === "declined" ? (followUpDates[recommendationId] || null) : null },
        ),
        onSuccess: refreshClientServices,
    });

    if (clientQuery.isPending) return <div className="lbcms-main">Loading client...</div>;
    if (clientQuery.isError) return <div className="lbcms-main"><ErrorMessage>{getErrorMessage(clientQuery.error)}</ErrorMessage></div>;

    const client = clientQuery.data;

    return (
        <><AppSidebar /><div className="lbcms-main min-h-screen">
            <PageHeader
                title={client.client_name}
                description={client.company_name || "Client profile"}
                action={
                    <div className="flex gap-3">
                        <Link to="/clients" className="self-center font-bold text-ink-soft hover:text-lime-700">Back</Link>
                        <Link to={`/clients/${client.id}/edit`} className="rounded-full bg-lime-500 px-5 py-2.5 text-sm font-bold text-white shadow-lime transition hover:bg-lime-600">Edit client</Link>
                    </div>
                }
            />
            <section className="lbcms-card max-w-3xl space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                    <div><p className="text-xs font-bold uppercase text-ink-light">Pipeline stage</p><p className="mt-2 font-bold text-ink">{client.pipeline_stage}</p></div>
                    <div><p className="text-xs font-bold uppercase text-ink-light">Industry</p><p className="mt-2 font-bold text-ink">{client.industry?.name || "Not assigned"}</p></div>
                    <div><p className="text-xs font-bold uppercase text-ink-light">Created</p><p className="mt-2 font-semibold text-ink">{client.created_at ? new Date(client.created_at).toLocaleString() : "Not available"}</p></div>
                    <div><p className="text-xs font-bold uppercase text-ink-light">Last updated</p><p className="mt-2 font-semibold text-ink">{client.updated_at ? new Date(client.updated_at).toLocaleString() : "Not available"}</p></div>
                </div>
                <div className="border-t border-surface-200 pt-5">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <p className="text-xs font-bold uppercase text-ink-light">Pipeline activity</p>
                            <p className="mt-1 text-xs text-ink-soft">History of changes to this client's pipeline stage.</p>
                        </div>
                        <Link to="/pipeline" className="text-xs font-bold text-lime-700 hover:underline">Open pipeline</Link>
                    </div>
                    {pipelineHistoryQuery.isPending ? (
                        <p className="mt-3 text-sm text-ink-soft">Loading activity...</p>
                    ) : pipelineHistoryQuery.isError ? (
                        <p className="mt-3 text-sm text-rose-600">{getErrorMessage(pipelineHistoryQuery.error)}</p>
                    ) : pipelineHistoryQuery.data?.length ? (
                        <ol className="mt-4 space-y-3">
                            {pipelineHistoryQuery.data.map((entry) => (
                                <li key={entry.id} className="flex flex-wrap items-start justify-between gap-2 border-l-2 border-lime-400 pl-3">
                                    <div>
                                        <p className="text-sm font-semibold text-ink">
                                            {entry.from_stage ? `${entry.from_stage} → ${entry.to_stage}` : `Entered pipeline at ${entry.to_stage}`}
                                        </p>
                                        <p className="mt-1 text-xs text-ink-light">By {entry.changed_by}</p>
                                    </div>
                                    <time className="text-xs text-ink-light">{entry.created_at ? new Date(entry.created_at).toLocaleString() : ""}</time>
                                </li>
                            ))}
                        </ol>
                    ) : (
                        <p className="mt-3 text-sm text-ink-soft">No pipeline activity recorded yet.</p>
                    )}
                </div>
                <div className="border-t border-surface-200 pt-5">
                    <p className="text-xs font-bold uppercase text-ink-light">AI-generated profile</p>
                    {client.profile_insight ? (
                        <div className="mt-3 space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="rounded-full bg-lime-100 px-3 py-1 text-xs font-bold text-lime-800">
                                    {client.profile_insight.sentiment}
                                </span>
                                <span className="text-xs text-ink-light">
                                    Updated {client.profile_insight.updated_at ? new Date(client.profile_insight.updated_at).toLocaleString() : "recently"}
                                </span>
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase text-ink-light">Executive snapshot</p>
                                <p className="mt-2 whitespace-pre-wrap leading-relaxed text-ink">{client.profile_insight.executive_snapshot}</p>
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase text-ink-light">Industry</p>
                                <p className="mt-1 text-sm text-ink">{client.profile_insight.industry || "Not identified"}</p>
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase text-ink-light">Company size indicators</p>
                                {client.profile_insight.company_size_indicators?.length ? (
                                    <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink">
                                        {client.profile_insight.company_size_indicators.map((item, index) => <li key={index}>{item}</li>)}
                                    </ul>
                                ) : <p className="mt-1 text-sm text-ink-soft">Not identified</p>}
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase text-ink-light">Pain points</p>
                                {client.profile_insight.pain_points?.length ? (
                                    <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink">
                                        {client.profile_insight.pain_points.map((item, index) => <li key={index}>{item}</li>)}
                                    </ul>
                                ) : <p className="mt-1 text-sm text-ink-soft">No explicit pain points identified.</p>}
                            </div>
                        </div>
                    ) : (
                        <p className="mt-2 text-sm text-ink-soft">No AI-generated profile has been approved yet.</p>
                    )}
                </div>
                <section className="lbcms-card max-w-3xl space-y-4">
                    <div>
                        <h2 className="text-sm font-bold text-ink">Service availment & gap analysis</h2>
                        <p className="mt-1 text-xs text-ink-soft">Compare assigned services with AI-identified opportunities that have not been availed.</p>
                    </div>
                    {gapAnalysisQuery.isPending ? (
                        <p className="text-sm text-ink-soft">Loading gap analysis...</p>
                    ) : gapAnalysisQuery.isError ? (
                        <ErrorMessage>{getErrorMessage(gapAnalysisQuery.error)}</ErrorMessage>
                    ) : (
                        <>
                            <div className="grid gap-3 sm:grid-cols-3">
                                <div className="rounded-xl bg-surface-100 p-4">
                                    <p className="text-xs font-semibold text-ink-light">Availed</p>
                                    <p className="mt-1 text-2xl font-bold text-ink">{gapAnalysisQuery.data.summary.assigned}</p>
                                </div>
                                <div className="rounded-xl bg-lime-50 p-4">
                                    <p className="text-xs font-semibold text-lime-800">Open opportunities</p>
                                    <p className="mt-1 text-2xl font-bold text-lime-800">{gapAnalysisQuery.data.summary.open}</p>
                                </div>
                                <div className="rounded-xl bg-rose-50 p-4">
                                    <p className="text-xs font-semibold text-rose-700">Declined</p>
                                    <p className="mt-1 text-2xl font-bold text-rose-700">{gapAnalysisQuery.data.summary.declined}</p>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-xs font-bold uppercase text-ink-light">Services actually availed</h3>
                                {gapAnalysisQuery.data.actual.length ? (
                                    <ul className="mt-2 divide-y divide-surface-200">
                                        {gapAnalysisQuery.data.actual.map((assignment) => (
                                            <li key={assignment.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                                                <div>
                                                    <p className="font-semibold text-ink">{assignment.service?.name || "Service"}</p>
                                                    <p className="text-xs text-ink-light">{assignment.service?.category?.name || "Uncategorized"} · {assignment.source === "ai" ? "AI assigned" : "Manually assigned"}</p>
                                                </div>
                                                <span className="rounded-full bg-lime-100 px-3 py-1 text-xs font-bold text-lime-800">Availed</span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : <p className="mt-2 text-sm text-ink-soft">No services or products have been availed yet.</p>}
                            </div>
                            <div className="border-t border-surface-200 pt-4">
                                <h3 className="text-xs font-bold uppercase text-ink-light">Unavailed opportunities</h3>
                                {gapAnalysisQuery.data.opportunities.length ? (
                                    <div className="mt-2 space-y-3">
                                        {gapAnalysisQuery.data.opportunities.map((opportunity) => (
                                            <article key={opportunity.id} className="rounded-xl border border-surface-200 p-4">
                                                <div className="flex flex-wrap items-start justify-between gap-2">
                                                    <div>
                                                        <h4 className="font-bold text-ink">{opportunity.service?.name || "Service"}</h4>
                                                        <p className="mt-1 text-xs text-ink-light">{opportunity.service?.category?.name || "Uncategorized"} · {Number(opportunity.relevance_score).toFixed(1)}% match</p>
                                                    </div>
                                                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${opportunity.status === "declined" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-800"}`}>
                                                        {opportunity.status === "declined" ? "Declined" : "Needs review"}
                                                    </span>
                                                </div>
                                                <p className="mt-3 text-sm leading-relaxed text-ink-soft">{opportunity.reason}</p>
                                                {opportunity.follow_up_days && (
                                                    <div className="mt-3 rounded-lg bg-surface-100 p-3">
                                                        <p className="text-xs font-bold text-ink">AI follow-up suggestion: in {opportunity.follow_up_days} days</p>
                                                        {opportunity.follow_up_reason && <p className="mt-1 text-xs text-ink-soft">{opportunity.follow_up_reason}</p>}
                                                    </div>
                                                )}
                                                {opportunity.follow_up_at && (
                                                    <p className="mt-2 text-xs font-semibold text-ink-light">Follow up: {new Date(opportunity.follow_up_at).toLocaleDateString()}</p>
                                                )}
                                                <div className="mt-3 flex flex-wrap items-end gap-2">
                                                    {opportunity.status === "suggested" && (
                                                        <label className="min-w-[180px] flex-1 space-y-1">
                                                            <span className="text-xs font-semibold text-ink-soft">Optional follow-up date</span>
                                                            <input
                                                                type="date"
                                                                min={new Date().toISOString().slice(0, 10)}
                                                                value={followUpDates[opportunity.id] || ""}
                                                                onChange={(event) => setFollowUpDates((current) => ({ ...current, [opportunity.id]: event.target.value }))}
                                                                className="w-full rounded-lg border border-surface-300 px-3 py-2 text-sm"
                                                            />
                                                        </label>
                                                    )}
                                                    <button
                                                        type="button"
                                                        disabled={reviewOpportunityMutation.isPending}
                                                        onClick={() => reviewOpportunityMutation.mutate({
                                                            recommendationId: opportunity.id,
                                                            status: opportunity.status === "declined" ? "suggested" : "declined",
                                                        })}
                                                        className="rounded-full border border-surface-300 px-4 py-2 text-xs font-bold text-ink-soft hover:bg-surface-100 disabled:opacity-50"
                                                    >
                                                        {opportunity.status === "declined" ? "Reopen opportunity" : "Mark declined"}
                                                    </button>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                ) : <p className="mt-2 text-sm text-ink-soft">No unavailed opportunities. Generate AI recommendations to identify potential gaps.</p>}
                            </div>
                            {reviewOpportunityMutation.isError && <ErrorMessage>{getErrorMessage(reviewOpportunityMutation.error)}</ErrorMessage>}
                        </>
                    )}
                </section>
                <section className="lbcms-card max-w-3xl space-y-4">
                    <div>
                        <h2 className="text-sm font-bold text-ink">Assigned services & products</h2>
                        <p className="mt-1 text-xs text-ink-soft">Items selected for this client, whether manually or through AI suggestions.</p>
                    </div>
                    {assignmentsQuery.isPending ? (
                        <p className="text-sm text-ink-soft">Loading assigned items...</p>
                    ) : assignmentsQuery.isError ? (
                        <ErrorMessage>{getErrorMessage(assignmentsQuery.error)}</ErrorMessage>
                    ) : assignmentsQuery.data?.length ? (
                        <div className="space-y-2">
                            {assignmentsQuery.data.map((assignment) => (
                                <article key={assignment.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-surface-200 p-3">
                                    <div>
                                        <p className="font-bold text-ink">{assignment.service?.name}</p>
                                        <p className="mt-1 text-xs capitalize text-ink-light">
                                            {assignment.service?.type} · {assignment.service?.category?.name || "Uncategorized"} · Added {assignment.source}
                                        </p>
                                        {assignment.notes && <p className="mt-2 text-sm text-ink-soft">{assignment.notes}</p>}
                                    </div>
                                    <button
                                        type="button"
                                        disabled={removeAssignmentMutation.isPending}
                                        onClick={() => {
                                            if (window.confirm(`Remove ${assignment.service?.name} from this client?`)) {
                                                removeAssignmentMutation.mutate(assignment.id);
                                            }
                                        }}
                                        className="text-sm font-semibold text-rose-600 hover:underline disabled:opacity-50"
                                    >
                                        Remove
                                    </button>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-ink-soft">No services or products assigned yet.</p>
                    )}
                    <form
                        className="flex flex-wrap items-end gap-3 border-t border-surface-200 pt-4"
                        onSubmit={(event) => {
                            event.preventDefault();
                            if (selectedServiceId) assignMutation.mutate();
                        }}
                    >
                        <label className="min-w-[220px] flex-1 space-y-1.5">
                            <span className="text-xs font-bold text-ink-soft">Manual selection</span>
                            <select
                                required
                                value={selectedServiceId}
                                onChange={(event) => setSelectedServiceId(event.target.value)}
                                className="w-full rounded-xl border border-surface-300 bg-white px-3.5 py-3 text-sm"
                            >
                                <option value="">Choose a service or product...</option>
                                {(activeServicesQuery.data ?? []).map((item) => (
                                    <option key={item.id} value={item.id}>{item.name} ({item.type})</option>
                                ))}
                            </select>
                        </label>
                        <PrimaryButton type="submit" disabled={!selectedServiceId || assignMutation.isPending || activeServicesQuery.isPending}>
                            {assignMutation.isPending ? "Assigning..." : "Assign manually"}
                        </PrimaryButton>
                    </form>
                    {assignMutation.isError && <ErrorMessage>{getErrorMessage(assignMutation.error)}</ErrorMessage>}
                    {removeAssignmentMutation.isError && <ErrorMessage>{getErrorMessage(removeAssignmentMutation.error)}</ErrorMessage>}
                    {acceptRecommendationMutation.isError && <ErrorMessage>{getErrorMessage(acceptRecommendationMutation.error)}</ErrorMessage>}
                </section>
                <section className="lbcms-card max-w-3xl space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-sm font-bold text-ink">AI service recommendations</h2>
                            <p className="mt-1 text-xs text-ink-soft">Catalog-backed suggestions based on this client's needs.</p>
                        </div>
                        <PrimaryButton
                            type="button"
                            onClick={() => generateRecommendationsMutation.mutate()}
                            disabled={generateRecommendationsMutation.isPending}
                        >
                            {generateRecommendationsMutation.isPending ? "Finding matches..." : "Generate recommendations"}
                        </PrimaryButton>
                    </div>
                    {generateRecommendationsMutation.isError && (
                        <ErrorMessage>{getErrorMessage(generateRecommendationsMutation.error)}</ErrorMessage>
                    )}
                    {recommendationsQuery.isPending ? (
                        <p className="text-sm text-ink-soft">Loading recommendations...</p>
                    ) : recommendationsQuery.isError ? (
                        <ErrorMessage>{getErrorMessage(recommendationsQuery.error)}</ErrorMessage>
                    ) : recommendationsQuery.data?.length ? (
                        <div className="space-y-3">
                            {recommendationsQuery.data.map((recommendation) => (
                                <article key={recommendation.id} className="rounded-xl border border-surface-200 p-4">
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div>
                                            <h3 className="font-bold text-ink">{recommendation.service?.name || "Service"}</h3>
                                            <p className="mt-1 text-xs text-ink-light">{recommendation.service?.category?.name || "Uncategorized"}</p>
                                        </div>
                                        <span className="rounded-full bg-lime-100 px-3 py-1 text-xs font-bold text-lime-800">
                                            {Number(recommendation.relevance_score).toFixed(1)}% match
                                        </span>
                                    </div>
                                    <p className="mt-3 text-sm leading-relaxed text-ink-soft">{recommendation.reason}</p>
                                    {recommendation.matched_triggers?.length > 0 && (
                                        <div className="mt-3">
                                            <p className="text-xs font-bold uppercase text-ink-light">Matched needs</p>
                                            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink">
                                                {recommendation.matched_triggers.map((trigger, index) => <li key={index}>{trigger}</li>)}
                                            </ul>
                                        </div>
                                    )}
                                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                                        <p className="text-xs capitalize text-ink-light">Status: {recommendation.status}</p>
                                        {recommendation.status === "suggested" && (
                                            <button
                                                type="button"
                                                disabled={acceptRecommendationMutation.isPending}
                                                onClick={() => acceptRecommendationMutation.mutate(recommendation.id)}
                                                className="rounded-full bg-lime-500 px-4 py-2 text-xs font-bold text-white hover:bg-lime-600 disabled:opacity-50"
                                            >
                                                {acceptRecommendationMutation.isPending ? "Assigning..." : "Assign to client"}
                                            </button>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-ink-soft">No recommendations yet. Generate matches when the client profile and service catalog are ready.</p>
                    )}
                </section>
                <div className="border-t border-surface-200 pt-5">
                    <p className="text-xs font-bold uppercase text-ink-light">Profile notes</p>
                    <p className="mt-2 whitespace-pre-wrap leading-relaxed text-ink-soft">{client.profile_notes || "No notes added."}</p>
                </div>
                {removeMutation.isError && <ErrorMessage>{getErrorMessage(removeMutation.error)}</ErrorMessage>}
                <div className="border-t border-surface-200 pt-5">
                    <button
                        type="button"
                        disabled={removeMutation.isPending}
                        onClick={() => {
                            if (window.confirm(`Delete ${client.client_name}?`)) removeMutation.mutate(client.id);
                        }}
                        className="text-sm font-bold text-rose-600 hover:underline disabled:opacity-50"
                    >
                        {removeMutation.isPending ? "Deleting..." : "Delete client"}
                    </button>
                </div>
            </section>
        </div></>
    );
}
