import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
    createService,
    deleteService,
    getServiceCategories,
    getServices,
    updateService,
} from "../services/clientApi";

function getErrorMessage(error) {
    const errors = error.response?.data?.errors;

    if (errors) {
        return Object.values(errors).flat().join(" ");
    }

    return error.response?.data?.message || "Something went wrong. Please try again.";
}

function slugify(value) {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

const EMPTY_FORM = {
    service_category_id: "",
    type: "service",
    name: "",
    slug: "",
    description: "",
    semantic_keywords: "",
    trigger_conditions: "",
    is_active: true,
};

export function ServicesPage() {
    const queryClient = useQueryClient();
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [formError, setFormError] = useState("");

    const servicesQuery = useQuery({
        queryKey: ["services", { search, type: typeFilter }],
        queryFn: () => getServices({
            search: search || undefined,
            type: typeFilter || undefined,
            active_only: false,
        }),
    });

    const categoriesQuery = useQuery({
        queryKey: ["service-categories"],
        queryFn: getServiceCategories,
    });

    const resetForm = () => {
        setEditingId(null);
        setForm(EMPTY_FORM);
        setFormError("");
    };

    const saveMutation = useMutation({
        mutationFn: (payload) => editingId
            ? updateService(editingId, payload)
            : createService(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["services"] });
            resetForm();
        },
        onError: (error) => setFormError(getErrorMessage(error)),
    });

    const deleteMutation = useMutation({
        mutationFn: deleteService,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["services"] }),
    });

    const services = servicesQuery.data ?? [];
    const categories = categoriesQuery.data ?? [];

    const stats = useMemo(() => ({
        total: services.length,
        products: services.filter((item) => item.type === "product").length,
        service: services.filter((item) => item.type === "service").length,
        inactive: services.filter((item) => !item.is_active).length,
    }), [services]);

    const startEdit = (item) => {
        setEditingId(item.id);
        setForm({
            service_category_id: item.service_category_id ?? "",
            type: item.type,
            name: item.name,
            slug: item.slug,
            description: item.description,
            semantic_keywords: (item.semantic_keywords ?? []).join("\n"),
            trigger_conditions: (item.trigger_conditions ?? []).join("\n"),
            is_active: Boolean(item.is_active),
        });
        setFormError("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const updateField = (field, value) => {
        setForm((current) => ({
            ...current,
            [field]: value,
            ...(field === "name" && !editingId ? { slug: slugify(value) } : {}),
        }));
    };

    const submit = (event) => {
        event.preventDefault();
        setFormError("");

        saveMutation.mutate({
            service_category_id: form.service_category_id === "" ? null : Number(form.service_category_id),
            type: form.type,
            name: form.name.trim(),
            slug: slugify(form.slug || form.name),
            description: form.description.trim(),
            semantic_keywords: form.semantic_keywords.split("\n").map((item) => item.trim()).filter(Boolean),
            trigger_conditions: form.trigger_conditions.split("\n").map((item) => item.trim()).filter(Boolean),
            is_active: form.is_active,
        });
    };

    return (
        <><aside className="lbcms-sidebar">
            <Link to="/clients" className="lbcms-brand">
                <span className="lbcms-brand-logo"><i className="fa-solid fa-leaf" aria-hidden="true" /></span>
                <span><span className="lbcms-brand-name">LB<span>CMS</span></span><span className="lbcms-brand-sub block">Advisor workspace</span></span>
            </Link>
            <p className="lbcms-nav-label">Workspace</p>
            <nav className="lbcms-nav">
                <Link to="/clients" className="lbcms-nav-link"><i className="fa-solid fa-users" aria-hidden="true" /> Clients</Link>
                <Link to="/pipeline" className="lbcms-nav-link"><i className="fa-solid fa-chart-kanban" aria-hidden="true" /> Pipeline</Link>
                <Link to="/services" className="lbcms-nav-link active"><i className="fa-solid fa-boxes-stacked" aria-hidden="true" /> Services & Products</Link>
                <Link to="/industries" className="lbcms-nav-link"><i className="fa-solid fa-industry" aria-hidden="true" /> Industries</Link>
            </nav>
            <div className="lbcms-sidebar-footer"><div className="lbcms-avatar">AD</div><div><p className="text-xs font-bold text-ink">Advisor</p><p className="text-[11px] text-ink-light">Workspace</p></div></div>
        </aside>
        <main className="lbcms-main min-h-screen">
            <header className="lbcms-topbar">
                <div>
                    <h1 className="lbcms-page-title">Services <span className="highlight">& Products</span></h1>
                    <p className="lbcms-page-sub">Manage the catalog used for manual client assignment and AI recommendations.</p>
                </div>
                <button type="button" onClick={resetForm} className="rounded-full bg-lime-500 px-5 py-2.5 text-sm font-bold text-white shadow-lime transition hover:bg-lime-600">+ Add catalog item</button>
            </header>

            <section className="mb-5 grid gap-4 sm:grid-cols-4">
                {[
                    ["Catalog items", stats.total],
                    ["Services", stats.service],
                    ["Products", stats.products],
                    ["Inactive", stats.inactive],
                ].map(([label, value]) => (
                    <div key={label} className="lbcms-card">
                        <p className="text-xs font-bold uppercase text-ink-light">{label}</p>
                        <p className="mt-2 text-2xl font-bold text-ink">{value}</p>
                    </div>
                ))}
            </section>

            <section className="lbcms-card mb-5">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="font-bold text-ink">{editingId ? "Edit catalog item" : "New catalog item"}</h2>
                        <p className="mt-1 text-xs text-ink-soft">Add the information the AI uses to match catalog items to client needs.</p>
                    </div>
                    {editingId && <button type="button" onClick={resetForm} className="text-sm font-bold text-ink-soft hover:text-ink">Cancel edit</button>}
                </div>
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block space-y-1.5">
                            <span className="text-xs font-bold text-ink-soft">Item type *</span>
                            <select required value={form.type} onChange={(event) => updateField("type", event.target.value)} className="w-full rounded-xl border border-surface-300 bg-white px-3.5 py-3 text-sm">
                                <option value="service">Service</option><option value="product">Product</option>
                            </select>
                        </label>
                        <label className="block space-y-1.5">
                            <span className="text-xs font-bold text-ink-soft">Category</span>
                            <select value={form.service_category_id} onChange={(event) => updateField("service_category_id", event.target.value)} className="w-full rounded-xl border border-surface-300 bg-white px-3.5 py-3 text-sm">
                                <option value="">No category</option>
                                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                            </select>
                        </label>
                        <label className="block space-y-1.5">
                            <span className="text-xs font-bold text-ink-soft">Name *</span>
                            <input required maxLength={255} value={form.name} onChange={(event) => updateField("name", event.target.value)} className="w-full rounded-xl border border-surface-300 bg-white px-3.5 py-3 text-sm" placeholder="e.g. Fleet Insurance" />
                        </label>
                        <label className="block space-y-1.5">
                            <span className="text-xs font-bold text-ink-soft">Slug *</span>
                            <input required maxLength={255} value={form.slug} onChange={(event) => updateField("slug", event.target.value)} className="w-full rounded-xl border border-surface-300 bg-white px-3.5 py-3 text-sm" placeholder="fleet-insurance" />
                        </label>
                    </div>
                    <label className="block space-y-1.5">
                        <span className="text-xs font-bold text-ink-soft">Description *</span>
                        <textarea required rows={3} maxLength={10000} value={form.description} onChange={(event) => updateField("description", event.target.value)} className="w-full rounded-xl border border-surface-300 bg-white px-3.5 py-3 text-sm" placeholder="Describe what the service or product provides." />
                    </label>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block space-y-1.5">
                            <span className="text-xs font-bold text-ink-soft">Semantic keywords * (one per line)</span>
                            <textarea required rows={4} value={form.semantic_keywords} onChange={(event) => updateField("semantic_keywords", event.target.value)} className="w-full rounded-xl border border-surface-300 bg-white px-3.5 py-3 text-sm" placeholder={"fleet\nvehicles\nrisk coverage"} />
                        </label>
                        <label className="block space-y-1.5">
                            <span className="text-xs font-bold text-ink-soft">Trigger conditions * (one per line)</span>
                            <textarea required rows={4} value={form.trigger_conditions} onChange={(event) => updateField("trigger_conditions", event.target.value)} className="w-full rounded-xl border border-surface-300 bg-white px-3.5 py-3 text-sm" placeholder={"Operates multiple vehicles\nMentions fleet risk"} />
                        </label>
                    </div>
                    <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                        <input type="checkbox" checked={form.is_active} onChange={(event) => updateField("is_active", event.target.checked)} />
                        Active and available for recommendations
                    </label>
                    {formError && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{formError}</div>}
                    <div className="flex justify-end">
                        <button type="submit" disabled={saveMutation.isPending} className="rounded-full bg-lime-500 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">
                            {saveMutation.isPending ? "Saving..." : editingId ? "Save changes" : "Create catalog item"}
                        </button>
                    </div>
                </form>
            </section>

            <section className="lbcms-card">
                <div className="mb-5 flex flex-wrap gap-3">
                    <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search catalog..." className="min-w-[220px] flex-1 rounded-full border border-surface-300 px-4 py-2.5 text-sm" />
                    <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className="rounded-full border border-surface-300 bg-white px-4 py-2.5 text-sm">
                        <option value="">All types</option><option value="service">Services</option><option value="product">Products</option>
                    </select>
                </div>
                {servicesQuery.isPending ? <p className="py-10 text-center text-sm text-ink-soft">Loading catalog...</p> : servicesQuery.isError ? (
                    <p role="alert" className="text-sm text-rose-700">{getErrorMessage(servicesQuery.error)}</p>
                ) : services.length === 0 ? (
                    <p className="py-10 text-center text-sm text-ink-soft">No catalog items found.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="lbcms-table">
                            <thead><tr><th>Name</th><th>Type</th><th>Category</th><th>Status</th><th className="num">Actions</th></tr></thead>
                            <tbody>
                                {services.map((item) => (
                                    <tr key={item.id}>
                                        <td><p className="font-bold text-ink">{item.name}</p><p className="mt-1 max-w-md text-xs text-ink-light">{item.description}</p></td>
                                        <td><span className="rounded-full bg-surface-100 px-3 py-1 text-xs font-bold capitalize">{item.type}</span></td>
                                        <td className="text-ink-soft">{item.category?.name || "Uncategorized"}</td>
                                        <td><span className={item.is_active ? "rounded-full bg-lime-100 px-3 py-1 text-xs font-bold text-lime-800" : "rounded-full bg-surface-100 px-3 py-1 text-xs font-bold text-ink-light"}>{item.is_active ? "Active" : "Inactive"}</span></td>
                                        <td className="num whitespace-nowrap">
                                            <button type="button" onClick={() => startEdit(item)} className="font-semibold text-lime-700 hover:underline">Edit</button>
                                            <button type="button" disabled={deleteMutation.isPending} onClick={() => {
                                                if (window.confirm(`Delete ${item.name}? This cannot be undone.`)) deleteMutation.mutate(item.id);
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
        </main></>
    );
}
