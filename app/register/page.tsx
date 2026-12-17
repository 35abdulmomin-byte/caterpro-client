"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";

const input = "w-full rounded-lg border border-leaf/30 bg-white px-3 py-2";

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name")).trim();
    const email = String(data.get("email")).trim();
    const image = String(data.get("image")).trim();
    const password = String(data.get("password"));

    if (!name) return toast.error("Please enter your name");
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) {
      return toast.error("Use 8+ characters with uppercase, lowercase and a number");
    }

    setLoading(true);
    const { error } = await authClient.signUp.email({ name, email, password, image: image || undefined });
    setLoading(false);

    if (error) return toast.error(error.message || "Registration failed");
    toast.success("Account created");
    router.push("/");
  }

  async function handleGoogle() {
    const { error } = await authClient.signIn.social({ provider: "google", callbackURL: "/" });
    if (error) toast.error(error.message || "Google sign up failed");
  }

  return (
    <section className="mx-auto max-w-md px-4 py-14">
      <h1 className="mb-6 text-3xl font-bold text-leaf">Create your account</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input name="name" placeholder="Full name" aria-label="Full name" required className={input} />
        <input name="email" type="email" placeholder="Email" aria-label="Email" required className={input} />
        <input name="image" type="url" placeholder="Profile image URL (optional)" aria-label="Profile image URL" className={input} />
        <input name="password" type="password" placeholder="Password" aria-label="Password" required className={input} />
        <button disabled={loading} className="w-full rounded-lg bg-leaf py-2 font-semibold text-white disabled:opacity-60">
          {loading ? "Creating account..." : "Register"}
        </button>
      </form>
      <button type="button" onClick={handleGoogle} className="mt-3 w-full rounded-lg border border-leaf py-2 font-semibold text-leaf">
        Continue with Google
      </button>
      <p className="mt-4 text-center">
        Already have an account? <Link href="/login" className="font-semibold text-chili">Login</Link>
      </p>
    </section>
  );
}