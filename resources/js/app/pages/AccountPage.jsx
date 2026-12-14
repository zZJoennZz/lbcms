import { useContext, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { AuthContext } from "../contexts/AuthContext";
import { updateUser } from "../services/authApi";

export function AccountPage() {
    const { user, setUser } = useContext(AuthContext);
    const [form, setForm] = useState({ first_name: user.first_name, last_name: user.last_name, email: user.email, password: "", password_confirmation: "" });
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const mutation = useMutation({
        mutationFn: () => updateUser(user.id, form),
        onSuccess: (updated) => { setUser(updated); setForm((current) => ({ ...current, ...updated, password: "", password_confirmation: "" })); setMessage("Account updated."); setError(""); },
        onError: (e) => { setError(e.response?.data?.message || Object.values(e.response?.data?.errors || {}).flat().join(" ") || "Unable to update account."); setMessage(""); },
    });

    return <main className="lbcms-main min-h-screen"><header className="lbcms-topbar"><div><h1 className="lbcms-page-title">My <span className="highlight">Account</span></h1><p className="lbcms-page-sub">Update your personal details and password.</p></div></header><section className="lbcms-card max-w-2xl"><form className="grid gap-4 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); mutation.mutate(); }}>{["first_name", "last_name", "email"].map((field) => <label key={field} className="space-y-1.5"><span className="block text-xs font-bold capitalize text-ink-soft">{field.replace("_", " ")}</span><input required type={field === "email" ? "email" : "text"} value={form[field]} onChange={(event) => setForm((v) => ({ ...v, [field]: event.target.value }))} className="w-full rounded-xl border border-surface-300 px-3.5 py-3" /></label>)}<label className="space-y-1.5"><span className="block text-xs font-bold text-ink-soft">New password (optional)</span><input type="password" minLength={8} autoComplete="new-password" value={form.password} onChange={(event) => setForm((v) => ({ ...v, password: event.target.value }))} className="w-full rounded-xl border border-surface-300 px-3.5 py-3" /></label><label className="space-y-1.5"><span className="block text-xs font-bold text-ink-soft">Confirm new password</span><input type="password" minLength={8} autoComplete="new-password" value={form.password_confirmation} onChange={(event) => setForm((v) => ({ ...v, password_confirmation: event.target.value }))} className="w-full rounded-xl border border-surface-300 px-3.5 py-3" /></label>{message && <p className="sm:col-span-2 text-sm text-lime-700">{message}</p>}{error && <p role="alert" className="sm:col-span-2 text-sm text-rose-700">{error}</p>}<div className="sm:col-span-2 flex justify-end"><button disabled={mutation.isPending} className="rounded-full bg-lime-500 px-5 py-2.5 font-bold text-white disabled:opacity-50">{mutation.isPending ? "Saving..." : "Save account"}</button></div></form></section></main>;
}
