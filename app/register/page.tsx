"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { FcGoogle } from "react-icons/fc";
import { HiCheckCircle } from "react-icons/hi";
import { AuthShell, PasswordInput, authInput } from "@/components/AuthShell";
import { authClient } from "@/lib/auth-client";

const rules: [string, RegExp][] = [
  ["At least 8 characters", /.{8,}/],
  ["An uppercase letter", /[A-Z]/],
  ["A lowercase letter", /[a-z]/],
  ["A number", /\d/],
];

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", image: "", password: "" });
  const [loading, setLoading] = useState(false);

  const set = (key: keyof typeof form, value: string) => setForm({ ...form, [key]: value });
  const passwordOk = rules.every(([, regex]) => regex.test(form.password));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Please enter your name");
    if (!passwordOk) return toast.error("Your password does not meet all the rules");

    setLoading(true);
    const { error } = await authClient.signUp.email({
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      image: form.image.trim() || undefined,
    });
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
    <AuthShell title="Create your account" subtitle="Join CaterPro and book catering for your next event.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input required value={form.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" placeholder="Full name" aria-label="Full name" className={authInput} />
        <input required type="email" value={form.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" placeholder="Email" aria-label="Email" className={authInput} />
        <input type="url" value={form.image} onChange={(e) => set("image", e.target.value)} placeholder="Profile image URL (optional)" aria-label="Profile image URL" className={authInput} />
        <PasswordInput value={form.password} onChange={(v) => set("password", v)} autoComplete="new-password" />

        <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
          {rules.map(([label, regex]) => (
            <li key={label} className={`flex items-center gap-1 transition ${regex.test(form.password) ? "text-leaf" : "text-ink/50"}`}>
              <HiCheckCircle className={regex.test(form.password) ? "text-leaf" : "text-ink/25"} /> {label}
            </li>
          ))}
        </ul>

        <button disabled={loading} className="w-full rounded-xl bg-leaf py-3 font-semibold text-white transition hover:bg-leaf-dark disabled:opacity-60">
          {loading ? "Creating account..." : "Register"}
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
        Already have an account? <Link href="/login" className="font-semibold text-chili underline">Login</Link>
      </p>
    </AuthShell>
  );
}