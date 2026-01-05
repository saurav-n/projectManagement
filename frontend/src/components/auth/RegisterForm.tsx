"use client";

import type React from "react";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { RegisterSchema } from "@/schema/Register";
import { OTPSchema } from "@/schema/OTP";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  useRegisterMutation,
  useVerifyCodeMutation,
  useResendCodeMutation,
} from "@/redux/services/auth/auth-api";
import { toast } from "sonner";
import { AppError } from "@/types/AppError";
import { useRouter } from "next/navigation";
import Loader from "../common/Loader";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import OTPForm from "./OTPForm";
import { useTheme } from "next-themes";

export default function RegisterForm() {
  const { theme } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isOTPDialogOpen, setIsOTPDialogOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [register, { isLoading }] = useRegisterMutation();
  const [verifyCode, { isLoading: verifyCodeLoading }] =
    useVerifyCodeMutation();
  const [resendCode, { isLoading: resendCodeLoading }] =
    useResendCodeMutation();
  const form = useForm<z.infer<typeof RegisterSchema>>({
    resolver: zodResolver(RegisterSchema),
  });
  const router = useRouter();
  const email = form.watch("email");

  const submitHandler = async (data: z.infer<typeof RegisterSchema>) => {
    console.log(data);
    try {
      await register(data).unwrap();
      toast.success("User registered successfully", {
        description: new Date().toLocaleString(),
      });
      setIsOTPDialogOpen(true);
    } catch (error) {
      const errMsg = (error as AppError).data?.message;
      toast.error(errMsg, {
        description: new Date().toLocaleString(),
      });
    }
  };

  const onResendOTP = async () => {
    await resendCode({ email }).unwrap();
    try {
    } catch (error) {
      throw error;
    }
  };

  const onOTPSubmit = async (data: z.infer<typeof OTPSchema>) => {
    try {
      const res = await verifyCode({
        code: data.code,
        email: email,
      }).unwrap();
      console.log(res);
      toast.success("User verified successfully", {
        description: new Date().toLocaleString(),
        action: {
          label: "Login",
          onClick: () => {
            router.push("/login");
          },
        },
      });
    } catch (error) {
      console.log(error);
      const errMsg = (error as AppError).data?.message;
      const id = toast.error(errMsg, {
        description: new Date().toLocaleString(),
        position: "top-center",
        duration: Infinity,
        closeButton: true,
        action: {
          label: resendCodeLoading ? "Resending..." : "Resend",
          onClick: async () => {
            try {
              await onResendOTP();
              toast.dismiss(id);
              toast.success("OTP sent successfully", {
                description: new Date().toLocaleString(),
              });
              setIsOTPDialogOpen(true);
            } catch (error) {
              const errMsg = (error as AppError).data?.message;
              toast.error(errMsg, {
                description: new Date().toLocaleString(),
              });
            }
          },
          actionButtonStyle: {
            backgroundColor: "var(--primary)",
            color: theme === "dark" ? "#fff" : "#000",
            fontWeight: "400",
            fontSize: "0.8rem",
            borderRadius: "var(--radius)",
            transition: "all 0.2s ease-in-out",
          },
        },
      });
    } finally {
      setIsOTPDialogOpen(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 lg:p-8 bg-muted/30">
      <div className="w-full max-w-6xl bg-background rounded-[1.25rem] shadow-xl overflow-hidden">
        <div className="grid lg:grid-cols-[400px_1fr] min-h-[600px]">
          {/* Left side - Login Form */}
          <div className="p-8 lg:p-12 flex flex-col justify-center">
            <div className="space-y-6">
              <div className="space-y-2">
                <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                  <span className="text-lg">✦</span> Register
                </h1>
                <p className="text-sm text-muted-foreground">
                  Free forever. No credit card needed.
                </p>
              </div>

              {/* Social Login Buttons */}
              <div className="space-y-3">
                <Button
                  variant="outline"
                  type="button"
                  className="w-full justify-start gap-3 bg-transparent"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    />
                  </svg>
                  Sign in with Google
                </Button>
                <Button
                  variant="outline"
                  type="button"
                  className="w-full justify-start gap-3 bg-transparent"
                >
                  <svg
                    className="h-5 w-5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 0C5.373 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.5 11.5 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.565 21.795 24 17.297 24 12c0-6.627-5.373-12-12-12z" />
                  </svg>
                  Sign in with Apple
                </Button>
              </div>

              {/* Divider */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    OR
                  </span>
                </div>
              </div>

              {/* Form Fields */}
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(submitHandler)}
                  className="space-y-4"
                >
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem className="space-y-2">
                        <FormLabel htmlFor={field.name}>Email</FormLabel>
                        <FormControl>
                          <Input
                            id={field.name}
                            placeholder="Enter your email"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="userName"
                    render={({ field }) => (
                      <FormItem className="space-y-2">
                        <FormLabel htmlFor={field.name}>Username</FormLabel>
                        <FormControl>
                          <Input
                            id={field.name}
                            placeholder="Enter your username"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="space-y-2">
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem className="space-y-2">
                          <FormLabel htmlFor={field.name}>Password</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input
                                id={field.name}
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                {...field}
                              />
                              <Button
                                type="button"
                                variant={"ghost"}
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none"
                                aria-label={
                                  showPassword
                                    ? "Hide password"
                                    : "Show password"
                                }
                              >
                                {showPassword ? (
                                  <EyeOffIcon className="h-4 w-4" />
                                ) : (
                                  <EyeIcon className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <FormField
                      control={form.control}
                      name="confirmPassword"
                      render={({ field }) => (
                        <FormItem className="space-y-2">
                          <FormLabel htmlFor={field.name}>
                            Confirm Password
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input
                                id={field.name}
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password again"
                                {...field}
                              />
                              <Button
                                type="button"
                                variant={"ghost"}
                                onClick={() =>
                                  setShowConfirmPassword(!showConfirmPassword)
                                }
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none"
                                aria-label={
                                  showConfirmPassword
                                    ? "Hide password"
                                    : "Show password"
                                }
                              >
                                {showPassword ? (
                                  <EyeOffIcon className="h-4 w-4" />
                                ) : (
                                  <EyeIcon className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  {/* Submit Button */}
                  <Button
                    variant={isLoading ? "outline" : "default"}
                    type="submit"
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                    disabled={isLoading}
                  >
                    {isLoading ? <Loader /> : "Register"}
                  </Button>
                </form>
              </Form>

              {/* Sign Up Link */}
              <p className="text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link
                  href="/auth/login"
                  className="text-primary hover:underline font-medium"
                >
                  Login
                </Link>
              </p>
            </div>
          </div>

          {/* Right side - Preview/Dashboard */}
          <div className="hidden lg:flex items-center justify-center bg-muted/50 p-12">
            <div className="w-full max-w-lg space-y-6">
              {/* Dashboard Card */}
              <div className="bg-background rounded-[1.25rem] p-6 shadow-sm border border-border">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-foreground">
                    Deals Closed vs Goal
                  </h3>
                  <button className="text-muted-foreground hover:text-foreground">
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                      />
                    </svg>
                  </button>
                </div>

                {/* Chart Placeholder */}
                <div className="relative h-64 flex items-end justify-between gap-2 border-l border-b border-border pl-8 pb-8">
                  {/* Y-axis labels */}
                  <div className="absolute left-0 top-0 bottom-8 flex flex-col justify-between text-xs text-muted-foreground">
                    <span>1250</span>
                    <span>1000</span>
                    <span>750</span>
                    <span>500</span>
                    <span>250</span>
                    <span>0</span>
                  </div>

                  {/* Chart bars/lines simulation */}
                  {["Mar", "May", "Jul", "Sep", "Nov", "Jan"].map(
                    (month, i) => (
                      <div
                        key={month}
                        className="flex-1 flex flex-col items-center gap-2"
                      >
                        <div className="w-full relative h-48">
                          <div
                            className="absolute bottom-0 w-full bg-primary/20 rounded-t"
                            style={{
                              height: `${[45, 60, 85, 70, 65, 55][i]}%`,
                            }}
                          />
                          <div
                            className="absolute bottom-0 w-full border-t-2 border-accent"
                            style={{
                              height: `${[40, 55, 80, 75, 70, 60][i]}%`,
                            }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {month}
                        </span>
                      </div>
                    )
                  )}
                </div>
              </div>

              {/* Marketing Text */}
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold text-foreground">
                  Fixem CRM 100% it's free forever.
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed
                  do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Dialog onOpenChange={setIsOTPDialogOpen} open={isOTPDialogOpen}>
        <DialogContent>
          <OTPForm onOTPSubmit={onOTPSubmit} isSubmitting={verifyCodeLoading} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
