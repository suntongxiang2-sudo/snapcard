"use client";

import { FormEvent, useState } from "react";

type Props = {
  buttonLabel?: string;
  compact?: boolean;
};

export default function WaitlistForm({
  buttonLabel = "Get Early Access",
  compact = false,
}: Props) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setFeedback("");

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Please enter a valid email address.");
        return;
      }

      setStatus("success");
      setFeedback(data.message || "You're on the waitlist!");
      setEmail("");
    } catch {
      setStatus("error");
      setFeedback("Network error. Please try again.");
    }
  }

  return (
    <div className="w-full">
      <form
        onSubmit={handleSubmit}
        className={`flex flex-col sm:flex-row gap-2.5 ${compact ? "max-w-md" : "max-w-lg"}`}
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          aria-label="Email address"
          className="flex-1 rounded-xl border border-[#D8CEBE] bg-white px-4 py-3.5 text-sm text-[#1F2421] placeholder:text-[#8A7F70] shadow-xs focus:border-[#1B4332] focus:outline-none"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="rounded-xl bg-[#B5382A] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#992C20] transition disabled:opacity-60 cursor-pointer whitespace-nowrap"
        >
          {status === "loading" ? "Joining..." : buttonLabel}
        </button>
      </form>

      {feedback && (
        <p
          role="status"
          className={`mt-2.5 text-sm font-medium ${
            status === "success" ? "text-[#1B4332]" : "text-[#B5382A]"
          }`}
        >
          {feedback}
        </p>
      )}
    </div>
  );
}
