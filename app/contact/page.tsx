"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { HiLocationMarker, HiMail, HiPhone } from "react-icons/hi";
import { api } from "@/lib/api";

const input = "w-full rounded-lg border border-leaf/30 bg-white px-3 py-2";
const initial = { name: "", email: "", subject: "General question", message: "" };

export default function ContactPage() {
  const [form, setForm] = useState(initial);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.message.trim().length < 10) return toast.error("Please write at least 10 characters");

    setSending(true);
    try {
      await api("/api/contact", "POST", form);
      toast.success("Message sent");
      setForm(initial);
      setSent(true);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSending(false);
    }
  }

  const info = [
    { Icon: HiLocationMarker, text: "Dhaka, Bangladesh" },
    { Icon: HiMail, text: "hello@caterpro.example" },
    { Icon: HiPhone, text: "+880 1700 000000" },
  ];

  return (
    <section className="mx-auto grid max-w-6xl gap-12 px-4 py-16 lg:grid-cols-2">
      <div>
        <h1 className="text-4xl font-bold text-leaf">Contact us</h1>
        <p className="mt-3 text-ink/70">
          Have a question about a booking, or want to list your catering business on CaterPro? Send us a message and
          we will get back to you.
        </p>
        <ul className="mt-8 space-y-4">
          {info.map(({ Icon, text }) => (
            <li key={text} className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-marigold text-xl text-leaf-dark">
                <Icon />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-leaf/10 bg-white p-6">
        {sent ? (
          <div className="py-10 text-center">
            <h2 className="text-2xl font-bold text-leaf">Thank you!</h2>
            <p className="mt-2">We received your message and will reply by email.</p>
            <button type="button" onClick={() => setSent(false)} className="mt-6 font-semibold text-chili underline">
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">Your name
              <input required minLength={2} maxLength={80} className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label className="block">Email
              <input required type="email" className={input} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </label>
            <label className="block">Subject
              <select className={input} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
                <option>General question</option>
                <option>Booking help</option>
                <option>Become a catering partner</option>
              </select>
            </label>
            <label className="block">Message
              <textarea required rows={5} maxLength={1000} className={input} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </label>
            <button disabled={sending} className="w-full rounded-lg bg-leaf py-3 font-semibold text-white disabled:opacity-60">
              {sending ? "Sending..." : "Send message"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}