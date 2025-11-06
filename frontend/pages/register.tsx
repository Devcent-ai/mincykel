"use client";

import type React from "react";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import dynamic from "next/dynamic";
import { GoogleOAuthErrorBoundary } from "@/components/GoogleOAuthErrorBoundary";
import { useAuth } from "@/context/auth.context";
import { useRouter, useSearchParams } from "next/navigation";
import authService from "@/services/auth.service";
import { toast } from "sonner";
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
  firstName: yup.string().required().label("First name"),
  lastName: yup.string().required().label("Last name"),
  personalNumber: yup.string().optional().label("Personal Nummer"),
  password: yup.string().required("Password is required").label("Passcord"),
  confirmPassword: yup
    .string()
    .required("Confirm Password is required")
    .label("Confirm Password")
    .oneOf([yup.ref("password"), null], "Passwords must match"),
});

export default function Register() {
  const form = useForm({
    resolver: yupResolver(formSchema),
    values: {
      email: "",
      password: "",
      confirmPassword: "",
      firstName: "",
      lastName: "",
      personalNumber: "",
    },
  });

  const { setCurrentUser } = useAuth();

  const router = useRouter();
  const [error, setError] = useState("");

  const searchParams = useSearchParams();

  const redirect = searchParams.get("redirect");
  const defaultEmail = searchParams.get("defaultEmail");
  const referralCode = searchParams.get("referralCode");

  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID;

  useEffect(() => {
    if (defaultEmail) {
      form.setValue("email", defaultEmail);
    }
  }, [defaultEmail]);

  const handleGoogleSuccess = async (token: string) => {
    try {
      const response: any = await authService.googleLogin({
        token,
        referralCode,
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
      const res = await authService.signUp({
        email: values.email,
        password: values.password,
        firstName: values.firstName,
        lastName: values.lastName,
        personalNumber: values.personalNumber,
        referralCode,
      });
      setCurrentUser(res);
      toast.success("Registration successful!");
      router.push(redirect || "/");
    } catch (e: any) {
      // Handle network errors
      if (!e?.response) {
        setError("Network error. Please check if the server is running.");
        toast.error("Network error. Please check if the server is running.");
        return;
      }
      
      setError(e?.response?.data?.message || "An error occured");
      const errors = e?.response?.data?.meta?.errors || {};
      Object.keys(errors)?.forEach((field: any) => {
        // Handle both array and string error formats
        const errorMessage = Array.isArray(errors[field]) 
          ? errors[field][0] 
          : errors[field];
        form.setError(field, {
          message: errorMessage,
        });
      });
      
      // Show toast for server errors
      if (e?.response?.status >= 500) {
        toast.error("Server error. Please try again later.");
      } else if (e?.response?.status === 422) {
        toast.error("Please check the form for errors.");
      }
    }
  };

  return (
    <div className="md:py-16 px-3 py-6 bg-[#F4F8F6]">
      <div className="w-full max-w-lg mx-auto border rounded-md bg-white p-8">
        <div className="mb-6 text-center">
          <h1 className="mb-2 text-xl font-semibold text-green-800">
            <span> Create account</span>
          </h1>
          <p className="text-sm max-w-xs leading-7 mx-auto text-slate-500">
            We happy to see you again, to see you ensure you should log in
            first.
          </p>
        </div>

        {googleClientId && (
          <>
            <div className="mt-4 flex justify-center space-x-4">
              <GoogleOAuthErrorBoundary>
                <GoogleLoginButton onSuccess={handleGoogleSuccess} referralCode={referralCode} />
              </GoogleOAuthErrorBoundary>
            </div>
            <div className="relative flex py-5 items-center">
              <div className="flex-grow border-t border-[#8396a753]"></div>
              <span className="flex-shrink text-sm mx-4 text-[#8396A7]">
                OR Continue with email
              </span>
              <div className="flex-grow border-t border-[#8396a756]"></div>
            </div>
          </>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="phone">First name</Label>
              <Input
                placeholder="Enter first name"
                value={form.watch("firstName")}
                onChange={(e) =>
                  form.setValue("firstName", e.target.value, {
                    shouldValidate: true,
                  })
                }
                error={form.formState?.errors["firstName"]?.message}
                className="shadow-none bg-[#e7ede682] mt-2 focus-visible:ring-green-500"
                name="firstName"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="phone">Last name</Label>
              <Input
                placeholder="Enter your last name"
                value={form.watch("lastName")}
                onChange={(e) =>
                  form.setValue("lastName", e.target.value, {
                    shouldValidate: true,
                  })
                }
                error={form.formState?.errors["lastName"]?.message}
                className="shadow-none bg-[#e7ede682] mt-2 focus-visible:ring-green-500"
                name="lastName"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <div>
              <Input
                id="email"
                value={form.watch("email")}
                onChange={(e) =>
                  form.setValue("email", e.target.value, {
                    shouldValidate: true,
                  })
                }
                error={form.formState?.errors["email"]?.message}
                className="shadow-none bg-[#e7ede682] mt-2 focus-visible:ring-green-500"
                placeholder="Enter your email"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="personalNumber">Personal Nummer</Label>
            <div>
              <Input
                id="personalNumber"
                value={form.watch("personalNumber")}
                onChange={(e) =>
                  form.setValue("personalNumber", e.target.value, {
                    shouldValidate: true,
                  })
                }
                error={form.formState?.errors["personalNumber"]?.message}
                className="shadow-none bg-[#e7ede682] mt-2 focus-visible:ring-green-500"
                placeholder="Enter your personal number (optional)"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Enter password"
              onChange={(e) =>
                form.setValue("password", e.target.value, {
                  shouldValidate: true,
                })
              }
              error={form.formState?.errors["password"]?.message}
              value={form.watch("password")}
              className="shadow-none bg-[#e7ede682] mt-2 focus-visible:ring-green-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Re-Type Password</Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="Comfirm password"
              onChange={(e) =>
                form.setValue("confirmPassword", e.target.value, {
                  shouldValidate: true,
                })
              }
              error={form.formState?.errors["confirmPassword"]?.message}
              value={form.watch("confirmPassword")}
              className="shadow-none bg-[#e7ede682] mt-2 focus-visible:ring-green-500"
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="remember"
                className="border-green-200 data-[state=checked]:bg-green-800 data-[state=checked]:text-white"
              />
              <Label htmlFor="remember" className="text-sm font-normal">
                I agree with{" "}
                <Link className="text-primary hover:underline" href="/terms">
                  Terms and Conditions
                </Link>
              </Label>
            </div>
          </div>

          <Button
            disabled={form.formState.isSubmitting}
            onClick={form.handleSubmit(submit)}
            className="w-full bg-green-800 hover:bg-green-900"
          >
            {form.formState.isSubmitting && (
              <LoaderCircle className="-ms-1 me-2 animate-spin" size={16} />
            )}
            Create your account
          </Button>
        </form>

        <div className="mt-6 text-center text-sm">
          <span className="text-gray-500">Already have an account?</span>{" "}
          <Link
            href={`/login?redirect=${redirect || ""}`}
            className="text-green-600 hover:underline"
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
