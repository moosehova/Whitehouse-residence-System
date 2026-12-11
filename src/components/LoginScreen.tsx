import { FormEvent, useState } from "react";
import { LockKeyhole, Mail, ShieldCheck, LoaderCircle } from "lucide-react";
import { signIn } from "../lib/auth-client";

export function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await signIn.email({ email: email.trim(), password });
      if (result.error) setError(result.error.message || "Unable to sign in. Check your details.");
    } catch {
      setError("Unable to reach the sign-in service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-10">
      <section className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white text-xl font-black shadow-lg shadow-indigo-950/40">WH</div>
          <p className="text-xs font-semibold tracking-[0.24em] uppercase text-cyan-300">White House Lodge</p>
          <h1 className="mt-3 text-3xl font-semibold text-white">Welcome back</h1>
          <p className="mt-2 text-sm text-slate-400">Sign in to your management workspace</p>
        </div>
        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-800 bg-slate-900/90 p-7 shadow-2xl shadow-black/30">
          <div className="mb-6 flex items-center gap-2 text-sm text-slate-300">
            <ShieldCheck size={17} className="text-emerald-400" />
            Secure staff access
          </div>
          <label className="mb-2 block text-sm font-medium text-slate-300" htmlFor="staff-email">Email address</label>
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950 px-3 focus-within:border-cyan-500">
            <Mail size={17} className="text-slate-500" />
            <input id="staff-email" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@whitehouselodge.com" className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-slate-600" />
          </div>
          <label className="mb-2 block text-sm font-medium text-slate-300" htmlFor="staff-password">Password</label>
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950 px-3 focus-within:border-cyan-500">
            <LockKeyhole size={17} className="text-slate-500" />
            <input id="staff-password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-slate-600" />
          </div>
          {error && <p role="alert" className="mb-4 rounded-lg border border-rose-900 bg-rose-950/50 px-3 py-2 text-sm text-rose-300">{error}</p>}
          <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60">
            {busy ? <LoaderCircle size={17} className="animate-spin" /> : <LockKeyhole size={17} />}
            {busy ? "Signing in..." : "Sign in securely"}
          </button>
          <p className="mt-5 text-center text-xs leading-5 text-slate-500">Access is restricted to authorised staff. Contact your system administrator if you need an account or password reset.</p>
        </form>
        <p className="mt-6 text-center text-[11px] tracking-wide text-slate-600">POWERED BY PEBBLES HOSPITALITY CLOUD</p>
      </section>
    </main>
  );
}
