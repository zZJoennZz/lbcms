import { useContext, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { AuthContext } from "../contexts/AuthContext";
import { login } from "../services/authApi";

export function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { setUser } = useContext(AuthContext);
    const [form, setForm] = useState({ email: "", password: "", remember: false });
    const [error, setError] = useState("");

    const mutation = useMutation({
        mutationFn: login,
        onSuccess: (user) => { setUser(user); navigate(location.state?.from?.pathname || "/clients", { replace: true }); },
        onError: (requestError) => setError(requestError.response?.data?.message || "Unable to sign in. Check your credentials."),
    });

    const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

    return (
        <main className="grid min-h-screen place-items-center bg-surface-100 px-4">
            <section className="w-full max-w-md rounded-2xl border border-surface-300 bg-white p-8 shadow-card">
                <div className="mb-8 text-center">
                    <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-xl bg-lime-500 text-xl font-black text-white">LB</div>
                    <h1 className="text-2xl font-extrabold">Welcome back</h1>
                    <p className="mt-2 text-sm text-ink-soft">Sign in to your advisor workspace.</p>
                </div>
                <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); setError(""); mutation.mutate(form); }}>
                    <label className="block space-y-1.5"><span className="text-sm font-semibold">Email</span><input type="email" required autoComplete="username" value={form.email} onChange={(event) => update("email", event.target.value)} className="w-full rounded-xl border border-surface-300 px-4 py-3" /></label>
                    <label className="block space-y-1.5"><span className="text-sm font-semibold">Password</span><input type="password" required autoComplete="current-password" value={form.password} onChange={(event) => update("password", event.target.value)} className="w-full rounded-xl border border-surface-300 px-4 py-3" /></label>
                    <label className="flex items-center gap-2 text-sm text-ink-soft"><input type="checkbox" checked={form.remember} onChange={(event) => update("remember", event.target.checked)} /> Remember me</label>
                    {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
                    <button disabled={mutation.isPending} className="w-full rounded-full bg-lime-500 px-5 py-3 font-bold text-white disabled:opacity-50">{mutation.isPending ? "Signing in..." : "Sign in"}</button>
                </form>
            </section>
        </main>
    );
}
