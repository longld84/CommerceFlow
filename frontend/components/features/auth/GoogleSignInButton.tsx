"use client";

import { useEffect, useCallback, useRef, useState } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/useAuthStore";
import { ROUTES } from "@/constants/routes";

interface GoogleSignInButtonProps {
  redirectUrl?: string;
  onError?: (error: string) => void;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
        };
      };
    };
  }
}

export function GoogleSignInButton({
  redirectUrl = ROUTES.HOME,
  onError,
}: GoogleSignInButtonProps) {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [isLoading, setIsLoading] = useState(false);

  const onErrorRef = useRef(onError);
  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  const handleCredentialResponse = useCallback(
    async (response: { credential: string }) => {
      try {
        setIsLoading(true);
        const res = await authService.googleLogin({ idToken: response.credential });
        if (res.data) {
          setAuth(res.data.user, res.data.accessToken, res.data.refreshToken);
          router.push(redirectUrl);
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Đăng nhập Google thất bại";
        if (onErrorRef.current) onErrorRef.current(message);
      } finally {
        setIsLoading(false);
      }
    },
    [redirectUrl, router, setAuth]
  );

  const initGoogleGIS = useCallback(() => {
    if (typeof window !== "undefined" && window.google?.accounts?.id) {
      const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
      if (!clientId) {
        console.error("NEXT_PUBLIC_GOOGLE_CLIENT_ID is not configured.");
        return;
      }

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleCredentialResponse,
      });

      const buttonContainer = document.getElementById("google-signin-btn-container");
      if (buttonContainer) {
        buttonContainer.innerHTML = "";

        window.google.accounts.id.renderButton(buttonContainer, {
          theme: "outline",
          size: "large",
          width: 384,
          text: "continue_with",
          shape: "rectangular",
          logo_alignment: "left",
        });
      }
    }
  }, [handleCredentialResponse]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.google?.accounts?.id) {
      initGoogleGIS();
    }
  }, [initGoogleGIS]);

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onLoad={initGoogleGIS}
      />
      <div className="w-full flex justify-center">
        {isLoading ? (
          <div className="flex h-10 w-full items-center justify-center rounded-lg border border-zinc-300 bg-zinc-50 text-xs text-zinc-600">
            <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-zinc-600 border-t-transparent" />
            Đang xác thực tài khoản Google...
          </div>
        ) : (
          <div id="google-signin-btn-container" className="w-full flex justify-center min-h-[40px]" />
        )}
      </div>
    </>
  );
}

