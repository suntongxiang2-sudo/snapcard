"use client";

import { useState } from "react";
import Link from "next/link";

type IssuedRecord = {
  code: string;
  plan: "quick" | "designer";
  time: string;
};

export default function AdminCodeGeneratorPage() {
  const [password, setPassword] = useState("");
  const [loadingPlan, setLoadingPlan] = useState<"quick" | "designer" | null>(null);
  const [error, setError] = useState("");
  const [issued, setIssued] = useState<IssuedRecord[]>([]);
  const [copiedCode, setCopiedCode] = useState("");

  async function generateCode(plan: "quick" | "designer") {
    if (!password.trim()) {
      setError("请先输入站长密码（在 Vercel 环境变量 ADMIN_PASS 中设置）。");
      return;
    }
    setLoadingPlan(plan);
    setError("");
    try {
      const res = await fetch("/api/admin/codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, plan }),
      });
      const data = await res.json();
      if (!res.ok || !data?.code) {
        setError(data?.error || "生成失败，请检查密码。");
        return;
      }
      const next: IssuedRecord = {
        code: data.code,
        plan: data.plan,
        time: new Date().toLocaleTimeString("zh-CN", { hour12: false }),
      };
      setIssued((prev) => [next, ...prev]);
    } catch {
      setError("网络错误，请稍后重试。");
    } finally {
      setLoadingPlan(null);
    }
  }

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(""), 1800);
    } catch {
      setCopiedCode("");
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0] px-5 py-10">
      <div className="mx-auto max-w-lg rounded-3xl border border-[#E5DAC8] bg-white p-6 sm:p-8 shadow-xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B4332] text-sm font-bold text-[#FAF6F0]">
              帧
            </span>
            <div>
              <h1 className="font-display text-xl font-semibold text-[#182820]">
                帧心 · 站长发码后台
              </h1>
              <p className="text-xs text-[#6B5B4B]">一单一码，买家解锁后自动销毁作废</p>
            </div>
          </div>
          <Link href="/" className="text-xs font-semibold text-[#1B4332] hover:underline">
            返回首页
          </Link>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold text-[#4E463D]">
            站长管理员密码（ADMIN_PASS）
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="输入你在 Vercel 环境变量里设置的 ADMIN_PASS"
            className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-4 py-3 text-sm text-[#182820] focus:border-[#1B4332] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            disabled={loadingPlan !== null}
            onClick={() => generateCode("quick")}
            className="rounded-2xl border-2 border-[#1B4332] bg-white px-4 py-4 text-sm font-bold text-[#1B4332] hover:bg-[#1B4332] hover:text-white transition disabled:opacity-50 cursor-pointer"
          >
            {loadingPlan === "quick" ? "生成中..." : "+ 生成 ￥3.9 一次性码"}
          </button>

          <button
            type="button"
            disabled={loadingPlan !== null}
            onClick={() => generateCode("designer")}
            className="rounded-2xl bg-[#B5382A] px-4 py-4 text-sm font-bold text-white shadow-md hover:bg-[#992C20] transition disabled:opacity-50 cursor-pointer"
          >
            {loadingPlan === "designer" ? "生成中..." : "+ 生成 ￥9.9 一次性码"}
          </button>
        </div>

        {error && (
          <p className="rounded-xl bg-[#B5382A]/10 px-4 py-2.5 text-xs font-semibold text-[#B5382A]">
            {error}
          </p>
        )}

        {issued.length > 0 && (
          <div className="space-y-2.5 pt-2 border-t border-[#EFE7DB]">
            <p className="text-xs font-bold text-[#6B5B4B]">
              本次生成的解锁码（点右侧复制发给买家，用完即废）：
            </p>
            {issued.map((item, i) => (
              <div
                key={`${item.code}-${i}`}
                className="flex items-center justify-between rounded-2xl border border-[#E5DAC8] bg-[#FAF6F0] px-4 py-3"
              >
                <div>
                  <span className="font-mono text-lg font-extrabold tracking-widest text-[#182820]">
                    {item.code}
                  </span>
                  <div className="text-[11px] text-[#6B5B4B]">
                    {item.plan === "designer" ? "￥9.9 全套包" : "￥3.9 单卡版"} · {item.time}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => copyCode(item.code)}
                  className="rounded-xl bg-[#1B4332] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#143326] transition cursor-pointer"
                >
                  {copiedCode === item.code ? "已复制 ✓" : "复制给买家"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
