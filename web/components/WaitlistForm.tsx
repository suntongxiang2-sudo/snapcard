"use client";

import { FormEvent, useState } from "react";

type Props = {
  buttonLabel?: string;
  compact?: boolean;
};

export default function WaitlistForm({
  buttonLabel = "订阅上新",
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
        setFeedback(data.error || "请输入有效的邮箱地址。");
        return;
      }

      setStatus("success");
      setFeedback(data.message || "订阅成功！有新主题会第一时间通知你。");
      setEmail("");
    } catch {
      setStatus("error");
      setFeedback("网络异常，请稍后再试。");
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
          placeholder="输入你的常用邮箱"
          aria-label="邮箱地址"
          className="flex-1 rounded-xl border border-[#D8CEBE] bg-white px-4 py-3.5 text-sm text-[#1F2421] placeholder:text-[#8A7F70] shadow-xs focus:border-[#1B4332] focus:outline-none"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="rounded-xl bg-[#B5382A] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#992C20] transition disabled:opacity-60 cursor-pointer whitespace-nowrap"
        >
          {status === "loading" ? "提交中..." : buttonLabel}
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
