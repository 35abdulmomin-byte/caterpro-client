"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { FcGoogle } from "react-icons/fc";
import { AuthShell, PasswordInput, authInput } from "@/components/AuthShell";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await authClient.signIn.email({ email: email.trim(), password });
    setLoading(false);

    if (error) return toast.error(error.message || "Invalid email or password");
    toast.success("Welcome back");
    router.push("/");
  }

  async function handleGoogle() {
    const { error } = await authClient.signIn.social({ provider: "google", callbackURL: "/" });
    if (error) toast.error(error.message || "Google login failed");
  }

  return (
    <AuthShell title="Welcome back" subtitle="Login to manage your bookings and events.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          placeholder="Email"
          aria-label="Email"
          className={authInput}
        />
        <PasswordInput value={password} onChange={setPassword} autoComplete="current-password" />
        <button disabled={loading} className="w-full rounded-xl bg-leaf py-3 font-semibold text-white transition hover:bg-leaf-dark disabled:opacity-60">
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <p className="my-5 text-center text-sm text-ink/60">or</p>

      <button
        type="button"
        onClick={handleGoogle}
        className="flex w-full items-center justify-center gap-3 rounded-xl border border-leaf/30 bg-white py-3 font-semibold text-ink transition hover:bg-leaf/5"
      >
        <FcGoogle className="text-2xl" /> Continue with Google
      </button>

      <p className="mt-6 text-center">
        New to CaterPro? <Link href="/register" className="font-semibold text-chili underline">Create an account</Link>
      </p>
    </AuthShell>
  );
}