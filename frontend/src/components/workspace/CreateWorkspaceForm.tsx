"use client";

import type React from "react";

import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { CreateWorkspaceSchema } from "@/schema/CreateWorkspace";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateWorkspaceMutation } from "@/redux/services/workspace/workspace-api";
import { toast } from "sonner";
import Loader from "../common/Loader";

interface CreateWorkspaceFormProps {
  onWorkspaceCreated: () => void;
}

export function CreateWorkspaceForm({
  onWorkspaceCreated,
}: CreateWorkspaceFormProps) {
  const [createWorkspace, { isLoading }] = useCreateWorkspaceMutation();
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<z.infer<typeof CreateWorkspaceSchema>>({
    defaultValues: {
      name: "",
      description: "",
    },
    resolver: zodResolver(CreateWorkspaceSchema),
  });

  const handleAvatarChange = (file: File | null) => {
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      form.setValue("avatar", file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleAvatarChange(files[0]);
    }
  };

  const onSubmit = async (data: z.infer<typeof CreateWorkspaceSchema>) => {
    console.log(data);
    if (!data.avatar) {
      form.setError("avatar", { message: "Avatar is required." });
      return;
    }
    try {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("description", data.description);
      formData.append("avatar", data.avatar);
      await createWorkspace(
        formData as unknown as {
          name: string;
          description: string;
          avatar: File;
        }
      ).unwrap();
      toast.success("Workspace created successfully!", {
        description: new Date().toLocaleTimeString(),
      });
      onWorkspaceCreated();
    } catch (error) {
      const errMsg =
        (error as { data?: { message?: string } }).data?.message ||
        "An error occurred while creating the workspace.";
      toast.error(errMsg, {
        description: new Date().toLocaleTimeString(),
      });
    }
  };

  const clearAvatar = () => {
    setAvatarPreview(null);
    form.setValue("avatar", null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-2">
          Create Workspace
        </h1>
        <p className="text-muted-foreground text-sm">
          Set up a new workspace for your team
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Name Field */}
          <FormField
            control={form.control}
            name="name"
            rules={{ required: "Workspace name is required" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground font-medium">
                  Name
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter workspace name"
                    {...field}
                    className="bg-input/30 border-input placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/50"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Description Field */}
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground font-medium">
                  Description
                </FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Describe your workspace..."
                    {...field}
                    className="bg-input/30 border-input placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/50 min-h-24"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Avatar Upload Field */}
          <FormItem>
            <FormLabel className="text-foreground font-medium">
              Avatar
            </FormLabel>
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "relative w-full h-32 rounded-lg border-2 border-dashed transition-all duration-200 cursor-pointer",
                "flex items-center justify-center flex-col gap-2",
                "bg-input/20",
                isDragging
                  ? "border-primary/50 bg-primary/10"
                  : "border-input hover:border-primary/30 hover:bg-input/30"
              )}
            >
              {avatarPreview ? (
                <>
                  <img
                    src={avatarPreview || "/placeholder.svg"}
                    alt="Avatar preview"
                    className="w-20 h-20 rounded-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      clearAvatar();
                    }}
                    className="absolute top-2 right-2 p-1 rounded-full bg-destructive/20 hover:bg-destructive/30 transition-colors"
                  >
                    <X className="w-4 h-4 text-destructive" />
                  </button>
                </>
              ) : (
                <>
                  <Upload className="w-6 h-6 text-muted-foreground" />
                  <div className="text-center">
                    <p className="text-sm font-medium text-foreground">
                      Drag and drop your image
                    </p>
                    <p className="text-xs text-muted-foreground">
                      or click to browse
                    </p>
                  </div>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) =>
                  handleAvatarChange(e.target.files?.[0] || null)
                }
                className="hidden"
              />
            </div>
            {form.formState.errors.avatar && (
              <p className="text-destructive text-sm mt-1">
                {form.formState.errors.avatar.message}
              </p>
            )}
          </FormItem>

          {/* Submit Button */}
          <Button
            variant={isLoading?'outline':'default'}
            type="submit"
            className="w-full text-primary-foreground font-medium py-2.5 rounded-lg transition-colors"
          >
            {isLoading ? <Loader /> : "Create Workspace"}
          </Button>
        </form>
      </Form>
    </div>
  );
}
