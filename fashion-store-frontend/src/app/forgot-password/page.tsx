"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <main className="min-h-screen bg-[#05060b] text-slate-100 px-6 py-12">
      <div className="max-w-md mx-auto rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur">
        <h1 className="text-2xl font-semibold mb-4 text-center">Quên mật khẩu</h1>
        <p className="text-sm text-slate-300 text-center mb-6">Nhập email để nhận hướng dẫn khôi phục tài khoản.</p>
        <form onSubmit={submit} className="space-y-4">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-white/20 bg-black/30 px-4 py-3" placeholder="Email của bạn" />
          <button className="w-full rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 py-3 font-semibold">Gửi yêu cầu</button>
        </form>
        {submitted ? <p className="mt-4 text-emerald-300 text-sm">Nếu email tồn tại, hệ thống sẽ gửi hướng dẫn đặt lại mật khẩu.</p> : null}
        <p className="text-center text-sm text-slate-300 mt-6">
          Quay lại <Link href="/login" className="font-semibold text-white">Đăng nhập</Link>
        </p>
      </div>
    </main>
  );
}
