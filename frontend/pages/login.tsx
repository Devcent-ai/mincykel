"use client";

import type React from "react";

import { useEffect, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import authService from "@/services/auth.service";
import { useAuth } from "@/context/auth.context";
import { useRouter } from "next/router";
import { useSearchParams } from "next/navigation";
import { yupResolver } from "@hookform/resolvers/yup";
import dynamic from "next/dynamic";
import { GoogleOAuthErrorBoundary } from "@/components/GoogleOAuthErrorBoundary";
import { toast } from "sonner";
import Link from "next/link";
import Alert from "@/components/ui/alert";
import { LoaderCircle } from "lucide-react";

// Dynamically import GoogleLoginButton only when needed
const GoogleLoginButton = dynamic(
  () => import("@/components/GoogleLoginButton").then((mod) => mod.GoogleLoginButton),
  { ssr: false }
);

const formSchema = yup.object().shape({
  email: yup
    .string()
    .email()
    .required("Phone number is required")
    .label("Email"),
  password: yup.string().required("Password is required").label("Passcord"),
});

export default function Login() {
  const router = useRouter();

  const form = useForm({
    resolver: yupResolver(formSchema),
    values: {
      email: "",
      password: "",
    },
  });

  const searchParams = useSearchParams();

  const redirect = searchParams.get("redirect");
  const defaultEmail = searchParams.get("defaultEmail");

  useEffect(() => {
    if (defaultEmail) {
      form.setValue("email", defaultEmail);
    }
  }, [defaultEmail]);

  const { setCurrentUser } = useAuth();

  const [error, setError] = useState("");

  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID;

  const handleGoogleSuccess = async (token: string) => {
    try {
      const response: any = await authService.googleLogin({
        token,
        platform: "web",
      });

      setCurrentUser(response);

      router.push(redirect || "/");

      toast.success("Login with google successful");
    } catch (error) {
      throw error;
    }
  };

  const submit = async (values: any) => {
    setError("");
    try {
      setError("");
      const res = await authService.signIn({
        email: values.email,
        password: values.password,
      });
      setCurrentUser(res);
      router.push(redirect || "/");
      form.reset();
    } catch (e) {
      setError(e?.response?.data?.message || "An error occured");
      const errors = e?.response?.data?.meta?.errors || {};
      Object.keys(errors)?.forEach((field: any) => {
        form.setError(field, {
          message: errors[field],
        });
      });
    }
  };

  return (
    <div>
      <div className="md:py-16 py-6 p-4 bg-[#F4F8F6]">
        <div className="w-full max-w-md mx-auto border rounded-md bg-white p-8">
          <div className="mb-6 text-center">
            <h1 className="mb-2 text-xl font-semibold text-green-800">
              Welcome Back!
            </h1>
            <p className="text-sm max-w-xs leading-7 mx-auto text-slate-500">
              We happy to see you again, to see you ensure you should log in
              first
            </p>
          </div>

          <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
            {error && !Object.keys(form.formState?.errors).length && (
              <div className="mb-4">
                <Alert variant="danger">{error}</Alert>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <div>
                <Input
                  id="email"
                  type="email"
                  placeholder="example@email.com"
                  value={form.watch("email")}
                  onChange={(e) => form.setValue("email", e.target.value)}
                  error={form.formState?.errors["email"]?.message}
                  className="shadow-none bg-[#e7ede682] mt-2 focus-visible:ring-green-500"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                placeholder="Enter password"
                value={form.watch("password")}
                onChange={(e) => form.setValue("password", e.target.value)}
                type="password"
                error={form.formState?.errors["password"]?.message}
                className="shadow-none bg-[#e7ede682] mt-2 focus-visible:ring-green-500"
                required
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="remember"
                  className="border-green-200 data-[state=checked]:bg-green-800 data-[state=checked]:text-white"
                />
                <Label htmlFor="remember" className="text-sm font-normal">
                  Remember Me
                </Label>
              </div>
              <Link
                href="/forgot-password"
                className="text-sm text-green-600 hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <Button
              disabled={form.formState.isSubmitting}
              onClick={form.handleSubmit(submit)}
              className="w-full bg-green-800 hover:bg-green-900"
            >
              {form.formState.isSubmitting && (
                <LoaderCircle className="-ms-1 me-2 animate-spin" size={16} />
              )}
              Login your account
            </Button>
          </form>

          {googleClientId && (
            <>
              <div className="mt-6 text-center text-sm text-gray-500">
                Or log in with social accounts
              </div>

              <div className="mt-4 flex justify-center space-x-4">
                <GoogleOAuthErrorBoundary>
                  <GoogleLoginButton onSuccess={handleGoogleSuccess} />
                </GoogleOAuthErrorBoundary>
              </div>
            </>
          )}

          <div className="mt-6 text-center text-sm">
            <span className="text-gray-500">Don&apos;t have an account?</span>{" "}
            <Link
              href={`/register?redirect=${redirect || ""}`}
              className="text-green-600 hover:underline"
            >
              Sign up
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
