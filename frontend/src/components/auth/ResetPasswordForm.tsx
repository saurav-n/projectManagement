"use client";

interface ResetPasswordFormProps {
  restetToken: string;
}

import { ResetPasswordSchema } from "@/schema/ResetPassword";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useResetPasswordMutation } from "@/redux/services/auth/auth-api";
import Loader from "../common/Loader";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AppError } from "@/types/AppError";
import { Card, CardContent, CardHeader } from "../ui/card";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import Link from "next/link";

export function ResetPasswordForm({ restetToken }: ResetPasswordFormProps) {
  const [resetPassword, { isLoading }] = useResetPasswordMutation();
  const form = useForm<z.infer<typeof ResetPasswordSchema>>({
    resolver: zodResolver(ResetPasswordSchema),
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();

  const onSubmit = async (data: z.infer<typeof ResetPasswordSchema>) => {
    try {
      await resetPassword({
        newPassword: data.newPassword,
        token: restetToken,
      }).unwrap();

      toast.success("Password reset successfully!", {
        description: new Date().toLocaleTimeString(),
        action: {
          label: "Login",
          onClick: () => router.push("/login"),
        },
      });
    } catch (error) {
      const errMsg = (error as AppError).data?.message;
      toast.error(errMsg==="Token expired"?"Link expired":errMsg, {
        description: new Date().toLocaleTimeString(),
        action: { label: "Try again", onClick: () => router.push("/forgot-password") },
      });
    }
  };

  return (
    <Card className="w-full max-w-md bg-background rounded-[1.25rem] shadow-xl overflow-hidden">
      <CardHeader>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <span className="text-lg">✦</span> Reset Password
          </h1>
          <p className="text-sm text-muted-foreground">
            To reset password, enter a new password below.
          </p>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="newPassword"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel>New Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            id={field.name}
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your new password"
                            {...field}
                          />
                          <Button
                            type="button"
                            variant={"ghost"}
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none"
                            aria-label={
                              showPassword ? "Hide password" : "Show password"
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
                <FormField
                  control={form.control}
                  name="confirmNewPassword"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel>Confirm New Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            id={field.name}
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="Confirm your new password"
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
                            {showConfirmPassword ? (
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
                <Button
                  type="submit"
                  variant={isLoading ? "outline" : "default"}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {isLoading ? <Loader /> : "Continue"}
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                  Done?{" "}
                  <Link
                    href="/login"
                    className="text-primary hover:underline font-medium"
                  >
                    Back to login
                  </Link>
                </p>
              </div>
            </form>
          </Form>
        </div>
      </CardContent>
    </Card>
  );
}
