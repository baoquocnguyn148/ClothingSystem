"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import apiClient, { getApiErrorMessage } from "@/lib/axios";
import toast from "react-hot-toast";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    const trimmedFullName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPassword = password;

    if (trimmedPassword.length < 8) {
      setError("Mật khẩu phải có ít nhất 8 ký tự.");
      return;
    }

    setLoading(true);
    try {
      await apiClient.post("/auth/register", { 
        fullName: trimmedFullName, 
        phoneNumber: phoneNumber.trim(), 
        email: trimmedEmail, 
        password: trimmedPassword 
      });
      toast.success("Đăng ký tài khoản thành công!");
      router.push("/login?registered=1");
    } catch (error: unknown) {
      const msg = getApiErrorMessage(error, "Đăng ký thất bại. Vui lòng thử lại.");
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-start pt-[60px] pb-[80px] px-5 bg-white min-h-[70vh]">
      <div className="w-full max-w-[420px] mx-auto">
        <h1 className="text-center text-2xl font-medium tracking-wide mb-10 text-black">Tạo tài khoản</h1>

        <form onSubmit={submit} noValidate>
          <div className="mb-5">
            <label className="block text-[13px] font-medium mb-2 text-black tracking-wide">
              Họ và tên <span className="text-red-500">*</span>
            </label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full p-3.5 border border-[#d0d0d0] rounded-none text-[14px] bg-white text-black outline-none focus:border-black transition-colors"
            />
          </div>

          <div className="mb-5">
            <label className="block text-[13px] font-medium mb-2 text-black tracking-wide">
              Số điện thoại
            </label>
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full p-3.5 border border-[#d0d0d0] rounded-none text-[14px] bg-white text-black outline-none focus:border-black transition-colors"
            />
          </div>

          <div className="mb-5">
            <label className="block text-[13px] font-medium mb-2 text-black tracking-wide">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3.5 border border-[#d0d0d0] rounded-none text-[14px] bg-white text-black outline-none focus:border-black transition-colors"
            />
          </div>

          <div className="mb-5">
            <label className="block text-[13px] font-medium mb-2 text-black tracking-wide">
              Mật khẩu <span className="text-red-500">*</span>
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3.5 border border-[#d0d0d0] rounded-none text-[14px] bg-white text-black outline-none focus:border-black transition-colors"
            />
          </div>

          {error && (
            <div className="mb-5 p-3 border border-red-200 bg-red-50 text-red-600 text-[13px]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !email || !password || !fullName}
            className="w-full p-3.5 bg-black text-white rounded-none text-[14px] font-medium tracking-wide transition-colors hover:bg-[#222] disabled:opacity-50 disabled:cursor-not-allowed mt-4"
          >
            {loading ? "ĐANG XỬ LÝ..." : "ĐĂNG KÝ"}
          </button>

          <div className="text-center text-[14px] mt-6 text-black">
            Đã có tài khoản?{" "}
            <Link href="/login" className="font-bold underline hover:text-gray-600 transition-colors">
              Đăng nhập
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
