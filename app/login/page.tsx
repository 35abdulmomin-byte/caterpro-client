"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";

const input = "w-full rounded-lg border border-leaf/30 bg-white px-3 py-2";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);

    setLoading(true);
    const { error } = await authClient.signIn.email({
      email: String(data.get("email")).trim(),
      password: String(data.get("password")),
    });
    setLoading(false);

    if (error) return toast.error(error.message || "Invalid email or password");
    toast.success("Logged in");
    router.push("/");
  }

  async function handleGoogle() {
    const { error } = await authClient.signIn.social({ provider: "google", callbackURL: "/" });
    if (error) toast.error(error.message || "Google login failed");
  }

  return (
    <section className="mx-auto max-w-md px-4 py-14">
      <h1 className="mb-6 text-3xl font-bold text-leaf">Welcome back</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input name="email" type="email" placeholder="Email" aria-label="Email" required className={input} />
        <input name="password" type="password" placeholder="Password" aria-label="Password" required className={input} />
        <button disabled={loading} className="w-full rounded-lg bg-leaf py-2 font-semibold text-white disabled:opacity-60">
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
      <button type="button" onClick={handleGoogle} className="mt-3 w-full rounded-lg border border-leaf py-2 font-semibold text-leaf">
        Continue with Google
      </button>
      <p className="mt-4 text-center">
        New here? <Link href="/register" className="font-semibold text-chili">Register</Link>
      </p>
    </section>
  );
}