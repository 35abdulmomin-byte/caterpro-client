"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { api } from "@/lib/api";

function Result() {
  const sessionId = useSearchParams().get("session_id");
  const [message, setMessage] = useState("Verifying your payment...");

  useEffect(() => {
    api("/api/payments/confirm", "POST", { sessionId })
      .then(() => setMessage("Payment successful. Thank you!"))
      .catch((e) => setMessage(e.message));
  }, [sessionId]);

  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-bold text-leaf">{message}</h1>
      <Link href="/dashboard/customer/payments" className="mt-4 inline-block text-chili underline">View payment history</Link>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<p className="py-20 text-center">Loading...</p>}>
      <Result />
    </Suspense>
  );
}