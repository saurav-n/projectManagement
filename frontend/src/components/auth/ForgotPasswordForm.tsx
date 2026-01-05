"use client";

import { Card, CardContent, CardHeader } from "../ui/card";
import { ForgotPasswordSchema } from "@/schema/ForgotPassword";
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
import { useForgotPasswordMutation } from "@/redux/services/auth/auth-api";
import Loader from "../common/Loader";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { useState } from "react";
import { toast } from "sonner";
import { AppError } from "@/types/AppError";

export function ForgotPasswordForm() {
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();
  const form = useForm<z.infer<typeof ForgotPasswordSchema>>({
    resolver: zodResolver(ForgotPasswordSchema),
  });
  const [isMsgDialogOpen, setIsMsgDialogOpen] = useState(false);

  const onSubmit = async (data: z.infer<typeof ForgotPasswordSchema>) => {
    try {
      const response = await forgotPassword(data).unwrap();
      setIsMsgDialogOpen(true);
    } catch (error) {
      const errMsg = (error as AppError).data?.message;
      toast.error(errMsg, { description: new Date().toLocaleTimeString() });
    }
  };
  return (
    <>
      <Card className="w-full max-w-md bg-background rounded-[1.25rem] shadow-xl overflow-hidden">
        <CardHeader>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <span className="text-lg">✦</span> Forgot Password
            </h1>
            <p className="text-sm text-muted-foreground">
              To get started, enter your email address and we will send you a
              link to reset your password.
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          id={field.name}
                          placeholder="Your E-mail"
                          {...field}
                        />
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
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
      <Dialog open={isMsgDialogOpen} onOpenChange={setIsMsgDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Email Sent</DialogTitle>
            <DialogDescription>
              Check your email for the password reset link.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => setIsMsgDialogOpen(false)}
            >
              Okay
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
