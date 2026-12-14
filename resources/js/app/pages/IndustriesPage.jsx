import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
    createIndustry,
    deleteIndustry,
    getIndustries,
    updateIndustry,
} from "../services/clientApi";

const EMPTY_FORM = {
    name: "",
    slug: "",
    code: "",
    description: "",
    icon: "",
    color: "lime",
    sort_order: 0,
    is_active: true,
};

function getErrorMessage(error) {
    const errors = error.response?.data?.errors;

    if (errors) return Object.values(errors).flat().join(" ");

    return error.response?.data?.message || "Something went wrong. Please try again.";
}

function slugify(value) {
    return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function IndustriesPage() {
    const queryClient = useQueryClient();
    const [search, setSearch] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [formError, setFormError] = useState("");

    const industriesQuery = useQuery({
        queryKey: ["industries", { search, active_only: false }],
        queryFn: () => getIndustries({ search: search || undefined, active_only: false }),
    });

    const resetForm = () => {
        setEditingId(null);
        setForm(EMPTY_FORM);
        setFormError("");
    };

    const saveMutation = useMutation({
        mutationFn: (payload) => editingId
            ? updateIndustry(editingId, payload)
            : createIndustry(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["industries"] });
            resetForm();
        },
        onError: (error) => setFormError(getErrorMessage(error)),
    });

    const deleteMutation = useMutation({
        mutationFn: deleteIndustry,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["industries"] }),
    });

    const industries = industriesQuery.data ?? [];
    const updateField = (field, value) => setForm((current) => ({
        ...current,
        [field]: value,
        ...(field === "name" && !editingId ? { slug: slugify(value) } : {}),
    }));

    const startEdit = (industry) => {
        setEditingId(industry.id);
        setForm({
            name: industry.name ?? "",
            slug: industry.slug ?? "",
            code: industry.code ?? "",
            description: industry.description ?? "",
            icon: industry.icon ?? "",
            color: industry.color ?? "lime",
            sort_order: industry.sort_order ?? 0,
            is_active: Boolean(industry.is_active),
        });
        setFormError("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const submit = (event) => {
        event.preventDefault();
        setFormError("");
        saveMutation.mutate({
            ...form,
            name: form.name.trim(),
            slug: slugify(form.slug || form.name),
            code: form.code.trim() || null,
            description: form.description.trim() || null,
            icon: form.icon.trim() || null,
            color: form.color.trim() || "lime",
            sort_order: Number(form.sort_order) || 0,
        });
    };

    return (
        <>
            <aside className="lbcms-sidebar">
                <Link to="/clients" className="lbcms-brand">
                    <span className="lbcms-brand-logo"><i className="fa-solid fa-leaf" aria-hidden="true" /></span>
                    <span><span className="lbcms-brand-name">LB<span>CMS</span></span><span className="lbcms-brand-sub block">Advisor workspace</span></span>
                </Link>
                <p className="lbcms-nav-label">Workspace</p>
                <nav className="lbcms-nav">
                    <Link to="/clients" className="lbcms-nav-link"><i className="fa-solid fa-users" aria-hidden="true" /> Clients</Link>
                    <Link to="/pipeline" className="lbcms-nav-link"><i className="fa-solid fa-chart-kanban" aria-hidden="true" /> Pipeline</Link>
                <Link to="/services" className="lbcms-nav-link"><i className="fa-solid fa-boxes-stacked" aria-hidden="true" /> Services & Products</Link>
                    <Link to="/industries" className="lbcms-nav-link active"><i className="fa-solid fa-industry" aria-hidden="true" /> Industries</Link>
                </nav>
                <div className="lbcms-sidebar-footer"><div className="lbcms-avatar">AD</div><div><p className="text-xs font-bold text-ink">Advisor</p><p className="text-[11px] text-ink-light">Workspace</p></div></div>
            </aside>
            <main className="lbcms-main min-h-screen">
                <header className="lbcms-topbar">
                    <div>
                        <h1 className="lbcms-page-title">Industry <span className="highlight">Management</span></h1>
                        <p className="lbcms-page-sub">Manage the industries available when creating client profiles.</p>
                    </div>
                </header>

                <section className="lbcms-card mb-5">
                    <div className="mb-5 flex items-center justify-between gap-3">
                        <div>
                            <h2 className="font-bold text-ink">{editingId ? "Edit industry" : "New industry"}</h2>
                            <p className="mt-1 text-xs text-ink-soft">Add or update an industry option.</p>
                        </div>
                        {editingId && <button type="button" onClick={resetForm} className="text-sm font-bold text-ink-soft hover:text-ink">Cancel edit</button>}
                    </div>
                    <form onSubmit={submit} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <label className="block space-y-1.5">
                                <span className="text-xs font-bold text-ink-soft">Name *</span>
                                <input required maxLength={255} value={form.name} onChange={(event) => updateField("name", event.target.value)} className="w-full rounded-xl border border-surface-300 px-3.5 py-3 text-sm" placeholder="e.g. Agriculture" />
                            </label>
                            <label className="block space-y-1.5">
                                <span className="text-xs font-bold text-ink-soft">Slug</span>
                                <input maxLength={255} value={form.slug} onChange={(event) => updateField("slug", event.target.value)} className="w-full rounded-xl border border-surface-300 px-3.5 py-3 text-sm" placeholder="agriculture" />
                            </label>
                            <label className="block space-y-1.5">
                                <span className="text-xs font-bold text-ink-soft">Code</span>
                                <input maxLength={20} value={form.code} onChange={(event) => updateField("code", event.target.value)} className="w-full rounded-xl border border-surface-300 px-3.5 py-3 text-sm" placeholder="AGRICULTURE" />
                            </label>
                            <label className="block space-y-1.5">
                                <span className="text-xs font-bold text-ink-soft">Icon class</span>
                                <input maxLength={255} value={form.icon} onChange={(event) => updateField("icon", event.target.value)} className="w-full rounded-xl border border-surface-300 px-3.5 py-3 text-sm" placeholder="fas fa-wheat-awn" />
                            </label>
                            <label className="block space-y-1.5">
                                <span className="text-xs font-bold text-ink-soft">Color</span>
                                <input maxLength={20} value={form.color} onChange={(event) => updateField("color", event.target.value)} className="w-full rounded-xl border border-surface-300 px-3.5 py-3 text-sm" placeholder="lime" />
                            </label>
                            <label className="block space-y-1.5">
                                <span className="text-xs font-bold text-ink-soft">Sort order</span>
                                <input type="number" min="0" max="4294967295" value={form.sort_order} onChange={(event) => updateField("sort_order", event.target.value)} className="w-full rounded-xl border border-surface-300 px-3.5 py-3 text-sm" />
                            </label>
                        </div>
                        <label className="block space-y-1.5">
                            <span className="text-xs font-bold text-ink-soft">Description</span>
                            <textarea rows={3} maxLength={10000} value={form.description} onChange={(event) => updateField("description", event.target.value)} className="w-full rounded-xl border border-surface-300 px-3.5 py-3 text-sm" placeholder="Describe this industry." />
                        </label>
                        <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                            <input type="checkbox" checked={form.is_active} onChange={(event) => updateField("is_active", event.target.checked)} />
                            Active and available in client forms
                        </label>
                        {formError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{formError}</p>}
                        <div className="flex justify-end">
                            <button type="submit" disabled={saveMutation.isPending} className="rounded-full bg-lime-500 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">
                                {saveMutation.isPending ? "Saving..." : editingId ? "Save changes" : "Create industry"}
                            </button>
                        </div>
                    </form>
                </section>

                <section className="lbcms-card">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <div><h2 className="font-bold text-ink">Industries</h2><p className="mt-1 text-xs text-ink-soft">{industries.length} total</p></div>
                        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search industries..." className="min-w-[220px] rounded-full border border-surface-300 px-4 py-2.5 text-sm" />
                    </div>
                    {industriesQuery.isPending ? <p className="py-10 text-center text-sm text-ink-soft">Loading industries...</p> : industriesQuery.isError ? (
                        <p role="alert" className="text-sm text-rose-700">{getErrorMessage(industriesQuery.error)}</p>
                    ) : industries.length === 0 ? (
                        <p className="py-10 text-center text-sm text-ink-soft">No industries found.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="lbcms-table">
                                <thead><tr><th>Name</th><th>Code</th><th>Sort order</th><th>Status</th><th className="num">Actions</th></tr></thead>
                                <tbody>
                                    {industries.map((industry) => (
                                        <tr key={industry.id}>
                                            <td><p className="font-bold text-ink">{industry.name}</p><p className="mt-1 text-xs text-ink-light">{industry.description || industry.slug}</p></td>
                                            <td className="text-ink-soft">{industry.code || "—"}</td>
                                            <td className="text-ink-soft">{industry.sort_order}</td>
                                            <td><span className={industry.is_active ? "rounded-full bg-lime-100 px-3 py-1 text-xs font-bold text-lime-800" : "rounded-full bg-surface-100 px-3 py-1 text-xs font-bold text-ink-light"}>{industry.is_active ? "Active" : "Inactive"}</span></td>
                                            <td className="num whitespace-nowrap">
                                                <button type="button" onClick={() => startEdit(industry)} className="font-semibold text-lime-700 hover:underline">Edit</button>
                                                <button type="button" disabled={deleteMutation.isPending} onClick={() => {
                                                    if (window.confirm(`Delete ${industry.name}? Industries assigned to clients cannot be deleted.`)) deleteMutation.mutate(industry.id);
                                                }} className="ml-4 font-semibold text-rose-600 hover:underline disabled:opacity-50">Delete</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    {deleteMutation.isError && <p role="alert" className="mt-4 text-sm text-rose-700">{getErrorMessage(deleteMutation.error)}</p>}
                </section>
            </main>
        </>
    );
}
