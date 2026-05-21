"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/auth-context";
import toast from "react-hot-toast";

type LoginPayload = {
  email: string;
  password: string;
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [payload, setPayload] = useState<LoginPayload>({ email: "", password: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof LoginPayload, string>>>({});

  const canSubmit = useMemo(() => payload.email.trim() && payload.password.trim(), [payload.email, payload.password]);

  const validate = () => {
    const nextErrors: Partial<Record<keyof LoginPayload, string>> = {};
    if (!payload.email.trim()) {
      nextErrors.email = "Vui lòng nhập email.";
    } else if (!emailRegex.test(payload.email.trim())) {
      nextErrors.email = "Email không hợp lệ.";
    }

    if (!payload.password.trim()) {
      nextErrors.password = "Vui lòng nhập mật khẩu.";
    } else if (payload.password.length < 8) {
      nextErrors.password = "Mật khẩu cần tối thiểu 8 ký tự.";
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    if (!validate()) return;

    try {
      setIsSubmitting(true);
      await login({
        email: payload.email.trim(),
        password: payload.password,
      });
      toast.success("Chào mừng bạn quay trở lại!");
      router.replace("/");
      router.refresh();
    } catch (error: unknown) {
      const maybeAxiosError = error as {
        response?: { data?: { message?: string; detail?: string } };
        message?: string;
      };

      const msg = maybeAxiosError.response?.data?.message ||
          maybeAxiosError.response?.data?.detail ||
          maybeAxiosError.message ||
          "Đăng nhập thất bại. Vui lòng thử lại.";
      
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex justify-center items-start pt-[60px] pb-[80px] px-5 bg-white min-h-[70vh]">
      <div className="w-full max-w-[420px] mx-auto">
        <h1 className="text-center text-2xl font-medium tracking-wide mb-10 text-black">Đăng nhập</h1>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-5">
            <label htmlFor="email" className="block text-[13px] font-medium mb-2 text-black tracking-wide">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              placeholder="Email của bạn"
              value={payload.email}
              onChange={(event) => setPayload((prev) => ({ ...prev, email: event.target.value }))}
              className="w-full p-3.5 border border-[#d0d0d0] rounded-none text-[14px] bg-white text-black outline-none focus:border-black transition-colors placeholder:text-[#999]"
            />
            {fieldErrors.email && <p className="mt-1 text-xs text-red-500">{fieldErrors.email}</p>}
          </div>

          <div className="mb-5">
            <label htmlFor="password" className="block text-[13px] font-medium mb-2 text-black tracking-wide">
              Mật khẩu <span className="text-red-500">*</span>
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="Mật khẩu"
              value={payload.password}
              onChange={(event) => setPayload((prev) => ({ ...prev, password: event.target.value }))}
              className="w-full p-3.5 border border-[#d0d0d0] rounded-none text-[14px] bg-white text-black outline-none focus:border-black transition-colors placeholder:text-[#999]"
            />
            {fieldErrors.password && <p className="mt-1 text-xs text-red-500">{fieldErrors.password}</p>}
          </div>

          <div className="text-center mb-5">
            <Link href="/forgot-password" className="text-[13px] text-black hover:text-gray-600 transition-colors">
              Quên mật khẩu?
            </Link>
          </div>

          {errorMessage && (
            <div className="mb-5 p-3 border border-red-200 bg-red-50 text-red-600 text-[13px]">
              {errorMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={!canSubmit || isSubmitting}
            className="w-full p-3.5 bg-black text-white rounded-none text-[14px] font-medium tracking-wide transition-colors hover:bg-[#222] disabled:opacity-50 disabled:cursor-not-allowed mt-4"
          >
            {isSubmitting ? "ĐANG XỬ LÝ..." : "ĐĂNG NHẬP"}
          </button>

          <div className="text-center text-[14px] mt-6 text-black">
            Khách hàng mới?{" "}
            <Link href="/register" className="font-bold underline hover:text-gray-600 transition-colors">
              Tạo tài khoản
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
