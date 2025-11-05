"use client";

import { useState } from "react";
import { useGoogleLogin } from "@react-oauth/google";
import { Button } from "@/components/ui/button";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";

interface GoogleLoginButtonProps {
  onSuccess: (token: string) => Promise<void>;
  disabled?: boolean;
  referralCode?: string | null;
}

export function GoogleLoginButton({
  onSuccess,
  disabled = false,
  referralCode,
}: GoogleLoginButtonProps) {
  const [googleLoading, setGoogleLoading] = useState(false);

  const login = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        setGoogleLoading(true);
        await onSuccess(tokenResponse.access_token);
        setGoogleLoading(false);
      } catch (error) {
        setGoogleLoading(false);
      }
    },
    onError: (error) => {
      toast.error("Login with google failed");
      console.log(error);
      setGoogleLoading(false);
    },
    flow: "implicit",
  });

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      login();
    } catch (error) {
      setGoogleLoading(false);
      toast.error("Google login is not available. Please use email/password.");
      console.error("Google OAuth error:", error);
    }
  };

  return (
    <Button
      variant="outline"
      className="flex items-center space-x-2 bg-[#1A1D21] hover:bg-[#1A1D21] rounded-full border px-4"
      onClick={handleGoogleLogin}
      disabled={googleLoading || disabled}
    >
      {googleLoading ? (
        <>
          <LoaderCircle className="ml-0 mr-2 text-white animate-spin" size={16} />
        </>
      ) : (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          width="18"
          height="18"
        >
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
      )}
      <span className="text-[#CCDB3A]">Continue With Google</span>
    </Button>
  );
}

