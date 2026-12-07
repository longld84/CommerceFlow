"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authService } from "@/services/auth.service";
import { ROUTES } from "@/constants/routes";
import { GoogleSignInButton } from "./GoogleSignInButton";

export function RegisterForm() {
  const router = useRouter();

  // Form states
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // OTP flow states
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [otpToken, setOtpToken] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  // Status & Feedback
  const [isLoadingSendOtp, setIsLoadingSendOtp] = useState(false);
  const [isLoadingVerifyOtp, setIsLoadingVerifyOtp] = useState(false);
  const [isLoadingSubmit, setIsLoadingSubmit] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Cooldown countdown
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // Step 1: Send OTP
  const handleSendOtp = async () => {
    if (!email || !email.includes("@")) {
      setErrorMessage("Vui lòng nhập định dạng email hợp lệ.");
      return;
    }

    try {
      setErrorMessage(null);
      setIsLoadingSendOtp(true);
      await authService.sendOtp({ email: email.trim().toLowerCase() });
      setIsOtpSent(true);
      setCooldown(60);
      setSuccessMessage("Mã xác thực OTP đã được gửi đến email của bạn.");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể gửi mã OTP. Vui lòng thử lại sau.");
      }
    } finally {
      setIsLoadingSendOtp(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async () => {
    if (!otp || otp.trim().length !== 6) {
      setErrorMessage("Vui lòng nhập đúng 6 chữ số mã OTP.");
      return;
    }

    try {
      setErrorMessage(null);
      setIsLoadingVerifyOtp(true);
      const res = await authService.verifyOtp({
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      });

      if (res.data?.otpToken) {
        setOtpToken(res.data.otpToken);
        setIsOtpVerified(true);
        setSuccessMessage("Xác thực email thành công! Vui lòng hoàn thành thông tin tài khoản.");
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Mã OTP không đúng hoặc đã hết hạn.");
      }
    } finally {
      setIsLoadingVerifyOtp(false);
    }
  };

  // Step 3: Complete Registration
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!isOtpVerified || !otpToken) {
      setErrorMessage("Vui lòng gửi và xác thực mã OTP trước khi đăng ký.");
      return;
    }

    if (!fullName.trim()) {
      setErrorMessage("Vui lòng nhập họ và tên.");
      return;
    }

    if (password.length < 8 || password.length > 30) {
      setErrorMessage("Mật khẩu phải từ 8 đến 30 ký tự.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Mật khẩu xác nhận không trùng khớp.");
      return;
    }

    try {
      setIsLoadingSubmit(true);
      await authService.register({
        email: email.trim().toLowerCase(),
        password,
        fullName: fullName.trim(),
        phone: phone.trim() || undefined,
        otpToken,
      });

      setSuccessMessage("Đăng ký tài khoản thành công! Đang chuyển đến trang đăng nhập...");
      setTimeout(() => {
        router.push(ROUTES.AUTH.LOGIN);
      }, 1500);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Đăng ký thất bại. Vui lòng thử lại.");
      }
    } finally {
      setIsLoadingSubmit(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-zinc-900">Tạo tài khoản mới</h2>
        <p className="mt-1 text-xs text-zinc-500">
          Trải nghiệm mua sắm nội thất & decor tối giản cùng Sunset Studio
        </p>
      </div>

      {errorMessage && (
        <div className="rounded-lg bg-red-50 p-3 text-xs text-red-600 border border-red-200">
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-700 border border-emerald-200">
          {successMessage}
        </div>
      )}

      <form className="space-y-4" onSubmit={handleSubmit}>
        {/* Email & Send OTP */}
        <div>
          <label className="block text-xs font-medium text-zinc-700">Email</label>
          <div className="mt-1 flex gap-2">
            <input
              type="email"
              required
              value={email}
              disabled={isOtpVerified || isLoadingSendOtp}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@domain.com"
              className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none disabled:bg-zinc-100"
            />
            {!isOtpVerified && (
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={cooldown > 0 || isLoadingSendOtp || !email}
                className="whitespace-nowrap rounded-lg bg-zinc-900 px-3 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50 transition"
              >
                {isLoadingSendOtp
                  ? "Đang gửi..."
                  : cooldown > 0
                  ? `Gửi lại (${cooldown}s)`
                  : isOtpSent
                  ? "Gửi lại OTP"
                  : "Gửi mã OTP"}
              </button>
            )}
          </div>
        </div>

        {/* OTP Input & Verification */}
        {isOtpSent && !isOtpVerified && (
          <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-zinc-700">
                Nhập mã 6 chữ số gửi về email:
              </label>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                disabled={isLoadingVerifyOtp}
                className="w-36 rounded-lg border border-zinc-300 px-3 py-2 text-center text-sm font-semibold tracking-widest focus:border-zinc-900 focus:outline-none bg-white"
              />
              <button
                type="button"
                onClick={handleVerifyOtp}
                disabled={isLoadingVerifyOtp || otp.length !== 6}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 transition"
              >
                {isLoadingVerifyOtp ? "Đang xác thực..." : "Xác nhận OTP"}
              </button>
            </div>
          </div>
        )}

        {isOtpVerified && (
          <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 border border-emerald-200">
            <span>✓ Email đã được xác minh thành công.</span>
          </div>
        )}

        {/* User Details (Unlocked after OTP verified) */}
        <div>
          <label className="block text-xs font-medium text-zinc-700">Họ và tên</label>
          <input
            type="text"
            required
            value={fullName}
            disabled={!isOtpVerified}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Nguyễn Văn A"
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none disabled:bg-zinc-100"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-700">Số điện thoại (tùy chọn)</label>
          <input
            type="tel"
            value={phone}
            disabled={!isOtpVerified}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0912345678"
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none disabled:bg-zinc-100"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-700">Mật khẩu (8 - 30 ký tự)</label>
          <input
            type="password"
            required
            value={password}
            disabled={!isOtpVerified}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none disabled:bg-zinc-100"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-700">Xác nhận mật khẩu</label>
          <input
            type="password"
            required
            value={confirmPassword}
            disabled={!isOtpVerified}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none disabled:bg-zinc-100"
          />
        </div>

        <button
          type="submit"
          disabled={!isOtpVerified || isLoadingSubmit}
          className="w-full rounded-lg bg-zinc-900 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 transition disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isLoadingSubmit ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              <span>Đang hoàn tất đăng ký...</span>
            </>
          ) : (
            "Đăng ký tài khoản"
          )}
        </button>
      </form>

      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-zinc-200" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-white px-2 text-zinc-500">Hoặc</span>
        </div>
      </div>

      <GoogleSignInButton onError={setErrorMessage} />

      <p className="text-center text-xs text-zinc-600">
        Đã có tài khoản?{" "}
        <Link href={ROUTES.AUTH.LOGIN} className="font-semibold text-zinc-900 hover:underline">
          Đăng nhập ngay
        </Link>
      </p>
    </div>
  );
}

