import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getPipelineClients, updateClient } from "../services/clientApi";

const PIPELINE_STAGES = [
    "Prospect",
    "Qualification",
    "Needs Analysis",
    "Proposal Sent",
    "Negotiation",
    "Closed-Won",
    "Closed-Lost",
];

function getErrorMessage(error) {
    const errors = error.response?.data?.errors;

    if (errors) return Object.values(errors).flat().join(" ");

    return error.response?.data?.message || "Something went wrong. Please try again.";
}

function PipelineSidebar() {
    return (
        <aside className="lbcms-sidebar">
            <Link to="/clients" className="lbcms-brand">
                <span className="lbcms-brand-logo"><i className="fa-solid fa-leaf" aria-hidden="true" /></span>
                <span><span className="lbcms-brand-name">LB<span>CMS</span></span><span className="lbcms-brand-sub block">Advisor workspace</span></span>
            </Link>
            <p className="lbcms-nav-label">Workspace</p>
            <nav className="lbcms-nav">
                <Link to="/clients" className="lbcms-nav-link"><i className="fa-solid fa-users" aria-hidden="true" /> Clients</Link>
                <Link to="/pipeline" className="lbcms-nav-link active"><i className="fa-solid fa-chart-kanban" aria-hidden="true" /> Pipeline</Link>
                <Link to="/services" className="lbcms-nav-link"><i className="fa-solid fa-boxes-stacked" aria-hidden="true" /> Services & Products</Link>
                <Link to="/industries" className="lbcms-nav-link"><i className="fa-solid fa-industry" aria-hidden="true" /> Industries</Link>
            </nav>
            <div className="lbcms-sidebar-footer"><div className="lbcms-avatar">AD</div><div><p className="text-xs font-bold text-ink">Advisor</p><p className="text-[11px] text-ink-light">Workspace</p></div></div>
        </aside>
    );
}

export function PipelinePage() {
    const queryClient = useQueryClient();
    const [page, setPage] = useState(1);
    const [draggedClientId, setDraggedClientId] = useState(null);

    const clientsQuery = useQuery({
        queryKey: ["pipeline-clients", page],
        queryFn: () => getPipelineClients({ page, per_page: 100 }),
    });

    const moveMutation = useMutation({
        mutationFn: ({ clientId, pipeline_stage }) => updateClient(clientId, { pipeline_stage }),
        onSuccess: (client) => {
            queryClient.setQueryData(["client", String(client.id)], client);
            queryClient.invalidateQueries({ queryKey: ["pipeline-clients"] });
            queryClient.invalidateQueries({ queryKey: ["clients"] });
            queryClient.invalidateQueries({ queryKey: ["client-pipeline-history", String(client.id)] });
        },
    });

    const clients = clientsQuery.data?.data ?? [];
    const meta = clientsQuery.data?.meta;

    const moveClient = (clientId, pipeline_stage) => {
        const client = clients.find((item) => item.id === Number(clientId));
        if (!client || client.pipeline_stage === pipeline_stage) return;
        moveMutation.mutate({ clientId, pipeline_stage });
    };

    return (
        <>
            <PipelineSidebar />
            <main className="lbcms-main min-h-screen">
                <header className="lbcms-topbar">
                    <div>
                        <h1 className="lbcms-page-title">Sales <span className="highlight">Pipeline</span></h1>
                        <p className="lbcms-page-sub">Track opportunities and move clients through each stage.</p>
                    </div>
                    <Link to="/clients/new" className="rounded-full bg-lime-500 px-5 py-2.5 text-sm font-bold text-white shadow-lime transition hover:bg-lime-600">+ Add Client</Link>
                </header>

                {moveMutation.isError && <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{getErrorMessage(moveMutation.error)}</div>}
                {clientsQuery.isPending ? (
                    <section className="lbcms-card py-12 text-center text-sm text-ink-soft">Loading pipeline...</section>
                ) : clientsQuery.isError ? (
                    <section className="lbcms-card text-sm text-rose-700">{getErrorMessage(clientsQuery.error)}</section>
                ) : (
                    <>
                        <section className="overflow-x-auto pb-4">
                            <div className="grid min-w-[2100px] grid-cols-7 gap-3">
                                {PIPELINE_STAGES.map((stage) => {
                                    const stageClients = clients.filter((client) => client.pipeline_stage === stage);

                                    return (
                                        <section
                                            key={stage}
                                            className="min-h-[65vh] rounded-2xl bg-surface-100 p-3"
                                            onDragOver={(event) => event.preventDefault()}
                                            onDrop={(event) => {
                                                event.preventDefault();
                                                if (draggedClientId) moveClient(draggedClientId, stage);
                                                setDraggedClientId(null);
                                            }}
                                        >
                                            <header className="mb-3 flex items-center justify-between gap-2">
                                                <h2 className="text-sm font-extrabold text-ink">{stage}</h2>
                                                <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-ink-soft">{stageClients.length}</span>
                                            </header>
                                            <div className="space-y-2">
                                                {stageClients.map((client) => (
                                                    <article
                                                        key={client.id}
                                                        draggable
                                                        onDragStart={(event) => {
                                                            setDraggedClientId(String(client.id));
                                                            event.dataTransfer.effectAllowed = "move";
                                                            event.dataTransfer.setData("text/plain", String(client.id));
                                                        }}
                                                        onDragEnd={() => setDraggedClientId(null)}
                                                        className="rounded-xl border border-surface-200 bg-white p-3 shadow-sm transition hover:border-lime-400"
                                                    >
                                                        <div className="mb-2 flex items-start justify-between gap-2">
                                                            <Link to={`/clients/${client.id}`} className="font-bold leading-snug text-ink hover:text-lime-700">
                                                                {client.client_name}
                                                            </Link>
                                                            <span title="Drag to move" className="cursor-grab text-ink-light" aria-label="Drag client card">
                                                                <i className="fa-solid fa-grip-vertical" aria-hidden="true" />
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-ink-soft">{client.company_name || "No company provided"}</p>
                                                        <p className="mt-1 text-xs text-ink-light">{client.industry?.name || "Industry not set"}</p>
                                                        <select
                                                            aria-label={`Move ${client.client_name} to another stage`}
                                                            value={client.pipeline_stage}
                                                            disabled={moveMutation.isPending}
                                                            onChange={(event) => moveClient(client.id, event.target.value)}
                                                            className="mt-3 w-full rounded-lg border border-surface-300 bg-white px-2 py-2 text-xs font-semibold text-ink-soft"
                                                        >
                                                            {PIPELINE_STAGES.map((option) => <option key={option} value={option}>{option}</option>)}
                                                        </select>
                                                    </article>
                                                ))}
                                                {stageClients.length === 0 && <p className="rounded-xl border border-dashed border-surface-300 px-3 py-6 text-center text-xs text-ink-light">Drop a client here</p>}
                                            </div>
                                        </section>
                                    );
                                })}
                            </div>
                        </section>
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-soft">
                            <span>Showing {meta?.from ?? 0} to {meta?.to ?? clients.length} of {meta?.total ?? clients.length} clients</span>
                            <div className="flex items-center gap-2">
                                <button type="button" disabled={!meta?.current_page || meta.current_page <= 1 || clientsQuery.isFetching} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded-full border border-surface-300 px-4 py-2 font-semibold disabled:opacity-40">Previous</button>
                                <span className="px-2 font-semibold">{meta?.current_page ?? 1} / {meta?.last_page ?? 1}</span>
                                <button type="button" disabled={!meta || meta.current_page >= meta.last_page || clientsQuery.isFetching} onClick={() => setPage((current) => current + 1)} className="rounded-full border border-surface-300 px-4 py-2 font-semibold disabled:opacity-40">Next</button>
                            </div>
                        </div>
                    </>
                )}
            </main>
        </>
    );
}
