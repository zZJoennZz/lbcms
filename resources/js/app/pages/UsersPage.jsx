import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createUser, getUsers, updateUser } from "../services/authApi";

const EMPTY = { first_name: "", last_name: "", email: "", password: "", password_confirmation: "", is_admin: false };

export function UsersPage() {
    const client = useQueryClient();
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(EMPTY);
    const [error, setError] = useState("");
    const users = useQuery({ queryKey: ["users"], queryFn: getUsers });
    const save = useMutation({
        mutationFn: () => editing ? updateUser(editing.id, form) : createUser(form),
        onSuccess: () => { client.invalidateQueries({ queryKey: ["users"] }); setEditing(null); setForm(EMPTY); setError(""); },
        onError: (e) => setError(e.response?.data?.message || Object.values(e.response?.data?.errors || {}).flat().join(" ") || "Unable to save user."),
    });

    const startEdit = (user) => {
        setEditing(user);
        setForm({ first_name: user.first_name, last_name: user.last_name, email: user.email, password: "", password_confirmation: "", is_admin: user.is_admin });
    };

    return (
        <><main className="lbcms-main min-h-screen">
            <header className="lbcms-topbar"><div><h1 className="lbcms-page-title">User <span className="highlight">Management</span></h1><p className="lbcms-page-sub">Create advisor accounts and manage workspace access.</p></div><button onClick={() => { setEditing(null); setForm(EMPTY); setError(""); }} className="rounded-full bg-lime-500 px-5 py-2.5 font-bold text-white">+ Add user</button></header>
            <section className="lbcms-card mb-5">
                <h2 className="mb-4 font-bold">{editing ? "Edit user" : "Create user"}</h2>
                <form className="grid gap-4 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); setError(""); save.mutate(); }}>
                    {["first_name", "last_name", "email"].map((field) => <label key={field} className="space-y-1.5"><span className="block text-xs font-bold capitalize text-ink-soft">{field.replace("_", " ")}</span><input required type={field === "email" ? "email" : "text"} value={form[field]} onChange={(event) => setForm((v) => ({ ...v, [field]: event.target.value }))} className="w-full rounded-xl border border-surface-300 px-3.5 py-3" /></label>)}
                    <label className="space-y-1.5"><span className="block text-xs font-bold text-ink-soft">{editing ? "New password (optional)" : "Temporary password"}</span><input type="password" required={!editing} minLength={8} autoComplete="new-password" value={form.password} onChange={(event) => setForm((v) => ({ ...v, password: event.target.value }))} className="w-full rounded-xl border border-surface-300 px-3.5 py-3" /></label>
                    <label className="space-y-1.5"><span className="block text-xs font-bold text-ink-soft">Confirm password</span><input type="password" required={Boolean(form.password)} minLength={8} autoComplete="new-password" value={form.password_confirmation} onChange={(event) => setForm((v) => ({ ...v, password_confirmation: event.target.value }))} className="w-full rounded-xl border border-surface-300 px-3.5 py-3" /></label>
                    <label className="flex items-center gap-2 self-center text-sm font-semibold"><input type="checkbox" checked={form.is_admin} onChange={(event) => setForm((v) => ({ ...v, is_admin: event.target.checked }))} /> Administrator access</label>
                    {error && <p role="alert" className="sm:col-span-2 text-sm text-rose-700">{error}</p>}
                    <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={() => { setEditing(null); setForm(EMPTY); setError(""); }} className="rounded-full border border-surface-300 px-5 py-2.5 font-semibold">Reset</button><button disabled={save.isPending} className="rounded-full bg-lime-500 px-5 py-2.5 font-bold text-white disabled:opacity-50">{save.isPending ? "Saving..." : editing ? "Save changes" : "Create account"}</button></div>
                </form>
            </section>
            <section className="lbcms-card"><h2 className="mb-4 font-bold">Accounts</h2>{users.isPending ? <p>Loading users...</p> : users.isError ? <p role="alert" className="text-rose-700">Unable to load accounts.</p> : <div className="overflow-x-auto"><table className="lbcms-table"><thead><tr><th>Name</th><th>Email</th><th>Access</th><th>Action</th></tr></thead><tbody>{users.data.map((user) => <tr key={user.id}><td className="font-semibold">{user.first_name} {user.last_name}</td><td>{user.email}</td><td>{user.is_admin ? "Administrator" : "Advisor"}</td><td><button onClick={() => startEdit(user)} className="font-bold text-lime-700">Edit</button></td></tr>)}</tbody></table></div>}</section>
        </main></>
    );
}
