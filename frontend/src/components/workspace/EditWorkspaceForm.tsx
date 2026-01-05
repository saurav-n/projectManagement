"use client";

import type React from "react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronLeft, Copy, CopyCheck, Loader, Share2, Trash } from "lucide-react";
import { useAppSelector, useAppDispatch } from "@/hooks/reduxHook";
import { setSelectedWorkspace } from "@/redux/features/workspace-slice";
import { useUploadWorkspaceAvatarMutation } from "@/redux/services/workspace/workspace-api";
import { toast } from "sonner";
import { AppError } from "@/types/AppError";
import {
  Form,
  FormControl,
  FormField,
  FormLabel,
  FormItem,
  FormMessage,
} from "../ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UpdateWorkspaceSchema } from "@/schema/UpdateWorkspace";
import { Textarea } from "../ui/textarea";
import z, { set } from "zod";
import FormLoader from "../common/Loader";
import { useUpdateWorkspaceMutation } from "@/redux/services/workspace/workspace-api";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import DeleteAlert from "../common/DeleteAlert";
import { useDeleteWorkspaceMutation } from "@/redux/services/workspace/workspace-api";
import { useGetWorkspacesQuery } from "@/redux/services/workspace/workspace-api";
import { useGetWorkspaceInviteTokenQuery } from "@/redux/services/workspace/workspace-api";
import {
  FacebookMessengerShareButton,
  FacebookMessengerIcon,
  WhatsappIcon,
  WhatsappShareButton,
  TelegramShareButton,
  TelegramIcon,
  TwitterShareButton,
  TwitterIcon,
} from "react-share";
import { useGetUserRoleQuery } from "@/redux/services/workspace/workspace-api";
import { useAuth } from "@/context/AuthContext";
import BackButton from "../common/BackButton";

export default function WorkspaceEditForm() {
  const { user } = useAuth();
  const [updateWorkspace, { isLoading: isUpdatingWorkspace }] =
    useUpdateWorkspaceMutation();
  const [deleteWorkspace, { isLoading: isDeletingWorkspace }] =
    useDeleteWorkspaceMutation();
  const { refetch } = useGetWorkspacesQuery();
  const dispatch = useAppDispatch();
  const [uploadAvatar, { isLoading }] = useUploadWorkspaceAvatarMutation();
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const { data: inviteTokenData } = useGetWorkspaceInviteTokenQuery(
    selectedWorkspace?._id ?? ""
  );
  const [workspaceName, setWorkspaceName] = useState(
    selectedWorkspace?.name ?? ""
  );
  const {data:roleData}=useGetUserRoleQuery({
    workspaceId:selectedWorkspace?._id ?? "",
    userId:user?._id ?? ""
  });
  const [inviteLink, setInviteLink] = useState("");
  const [isDeleteWorkspaceOpen, setIsDeleteWorkspaceOpen] = useState(false);
  const [icon, setIcon] = useState<string | null>(
    selectedWorkspace?.avatar.url ?? null
  );
  const [isDirty, setIsDirty] = useState(false);
  const [isShareDialogOpen, setShareDialogOpen] = useState(false);
  const [isLinkCopied, setIsLinkCopied] = useState(false);

  const form = useForm<z.infer<typeof UpdateWorkspaceSchema>>({
    defaultValues: {
      name: selectedWorkspace?.name ?? "",
      description: selectedWorkspace?.description ?? "",
    },
    resolver: zodResolver(UpdateWorkspaceSchema),
  });

  useEffect(() => {
    if (selectedWorkspace) {
      form.setValue("name", selectedWorkspace?.name ?? "");
      form.setValue("description", selectedWorkspace?.description ?? "");
      setIcon(selectedWorkspace?.avatar.url ?? null);
      setWorkspaceName(selectedWorkspace?.name ?? "");
    }
  }, [selectedWorkspace]);

  useEffect(() => {
    if (inviteTokenData?.data) {
      setInviteLink(
        `${window.location.origin}/join/${selectedWorkspace?._id}/${inviteTokenData.data.token}`
      );
    }
  }, [inviteTokenData]);

  const onSubmit = async (data: z.infer<typeof UpdateWorkspaceSchema>) => {
    console.log(data);
    try {
      await updateWorkspace({
        workspaceId: selectedWorkspace?._id ?? "",
        name: data.name,
        description: data.description,
      }).unwrap();
      toast.success("Workspace updated successfully", {
        description: new Date().toLocaleString(),
      });
    } catch (error) {
      const errMsg = (error as AppError)?.data?.message ?? "";
      toast.error(errMsg, {
        description: new Date().toLocaleString(),
      });
    }
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setWorkspaceName(e.target.value);
    setIsDirty(true);
  };

  const handleIconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      console.log("reading file", file);
      reader.onload = async (event) => {
        try {
          setIcon(event.target?.result as string);
          setIsDirty(true);
          const formData = new FormData();
          formData.append("avatar", file);
          const result = await uploadAvatar({
            workspaceId: selectedWorkspace?._id ?? "",
            formData,
          }).unwrap();
          if (result.data && selectedWorkspace?._id) {
            console.log('avatar updated',result.data.workspace.avatar)
            dispatch(
              setSelectedWorkspace({
                ...selectedWorkspace,
                _id: selectedWorkspace._id,
                avatar: result.data.workspace.avatar,
              })
            );
            toast.success("Avatar updated successfully", {
              description: new Date().toLocaleString(),
            });
          } else {
            setIcon(selectedWorkspace?.avatar.url ?? "");
          }
        } catch (error) {
          const errMsg = (error as AppError)?.data?.message ?? "";
          toast.error(errMsg, {
            description: new Date().toLocaleString(),
          });
          setIcon(selectedWorkspace?.avatar.url ?? "");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteWorkspace = async () => {
    try {
      await deleteWorkspace(selectedWorkspace?._id ?? "").unwrap();
      toast.success("Workspace deleted successfully", {
        description: new Date().toLocaleString(),
      });
      const response = await refetch().unwrap();
      dispatch(setSelectedWorkspace(response.data.workspaces[0]));
      setIsDeleteWorkspaceOpen(false);
    } catch (error) {
      const errMsg = (error as AppError)?.data?.message ?? "";
      toast.error(errMsg, {
        description: new Date().toLocaleString(),
      });
    }
  };

  const handleCancelDeleteWorkspace = () => {
    setIsDeleteWorkspaceOpen(false);
  };

  const handleRemoveImage = () => {
    setIcon(null);
    setIsDirty(true);
  };

  const handleSave = () => {
    // Handle save logic here
    setIsDirty(false);
  };

  const handleCopyLink =async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      toast.success("Link copied to clipboard", {
        description: new Date().toLocaleString(),
      });
      setIsLinkCopied(true);
      // revert back after a short delay
      setTimeout(() => setIsLinkCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <div className="w-full flex flex-col items-center justify-center gap-5">
      <div className="w-full max-w-2xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
          <div className="flex items-center gap-3">
            <BackButton />
            <h1 className="text-2xl font-bold text-foreground">
              {selectedWorkspace?.name}
            </h1>
          </div>
          <Dialog
            open={isDeleteWorkspaceOpen}
            onOpenChange={setIsDeleteWorkspaceOpen}
          >
            <DialogTrigger>
              <Button 
              variant={"destructive"}
              disabled={roleData?.data?.role!=="owner"}
              >
                Delete Workspace
              </Button>
            </DialogTrigger>
            <DeleteAlert
              isDeleting={isDeletingWorkspace}
              onDelete={() => {
                handleDeleteWorkspace();
              }}
              isOpen={isDeleteWorkspaceOpen}
              onCancel={() => {
                handleCancelDeleteWorkspace();
              }}
            />
          </Dialog>
        </div>

        {/* Divider */}
        <div className="border-b border-border mb-4" />

        {/* Workspace Name Section */}
        <div className="mb-6 space-x-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Name Field */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-sm font-semibold text-foreground mb-2">
                      Name
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter workspace name"
                        {...field}
                        className="w-full h-10 text-sm bg-background border-2 border-foreground text-foreground placeholder:text-muted-foreground"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-sm font-semibold text-foreground mb-2">
                      Description
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter workspace name"
                        {...field}
                        className="w-full h-10 text-sm bg-background border-2 border-foreground text-foreground placeholder:text-muted-foreground"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {/* Submit Button */}
              <Button
                variant={isUpdatingWorkspace ? "outline" : "default"}
                type="submit"
                disabled={roleData?.data?.role!=="owner"}
                className="w-fit text-primary-foreground font-medium py-2.5 rounded-lg transition-colors"
              >
                {isUpdatingWorkspace ? <FormLoader /> : "Save Changes"}
              </Button>
            </form>
          </Form>
        </div>

        {/* Divider */}
        <div className="border-b border-border mb-4" />

        {/* Workspace Icon Section */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-foreground mb-3">
            Workspace Icon
          </label>

          <div className="flex items-start gap-4">
            {/* Icon Preview */}
            <div className="shrink-0">
              {icon ? (
                <>
                  {!isLoading && (
                    <div className="relative w-20 h-20 rounded-lg flex items-center justify-center">
                      <Image
                        src={icon || "/placeholder.svg"}
                        alt="Workspace icon"
                        fill
                        className="absolute inset-0 rounded-lg object-cover border border-border"
                      />
                    </div>
                  )}
                  {isLoading && (
                    <div className="w-20 h-20 rounded-lg flex items-center justify-center relative">
                      <Image
                        src={icon || ""}
                        alt="Workspace icon"
                        fill
                        className="absolute inset-0 rounded-lg object-cover border border-border"
                      />
                      <span className="absolute inset-0 rounded-lg w-full overflow-hidden backdrop-blur-md flex items-center justify-center">
                        <Loader className="w-4 h-4 animate-spin" />
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <div className="w-20 h-20 rounded-lg bg-muted border border-border flex items-center justify-center">
                  <span className="text-muted-foreground text-xs">No icon</span>
                </div>
              )}
            </div>

            {/* Icon Info and Actions */}
            <div className="flex-1">
              <div className="mb-3">
                <p className="text-xs text-muted-foreground">
                  400px, JPG or PNG, max 200kb
                </p>
              </div>

              {/* <div className="flex gap-2">
              <label>
                <input type="file" accept="image/jpeg,image/png" onChange={handleIconUpload} className="hidden" />
                <Button
                  asChild
                  variant="default"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer text-sm px-4 py-1.5"
                >
                  <span>Upload Image</span>
                </Button>
              </label> */}
              {icon && (
                <label className="relative">
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    onChange={handleIconUpload}
                    disabled={roleData?.data?.role!=="owner"}
                    className="opacity-0 w-full h-full absolute inset-0 cursor-pointer"
                  />
                  <Button
                    variant="default"
                    disabled={roleData?.data?.role!=="owner"}
                    className="text-primary-foreground cursor-pointer text-sm px-4 py-1.5"
                  >
                    <span>Upload Image</span>
                  </Button>
                </label>
              )}
              {/* </div> */}
            </div>
          </div>
        </div>
      </div>
      <div className="w-full max-w-2xl mx-auto px-4 py-6 flex flex-col gap-4">
        <span>
          <h3 className="text-lg font-semibold">Invite Members</h3>
          <p className="text-sm text-muted-foreground">
            You can invite members to your workspace by sharing the link below.
          </p>
        </span>
        <div className="w-full flex items-center gap-2">
          <Input
            placeholder="Enter workspace name"
            className="w-full max-w-lg h-10 text-sm bg-background border-2 border-foreground text-foreground placeholder:text-muted-foreground"
            disabled
            value={inviteLink}
          />
          <Dialog open={isShareDialogOpen} onOpenChange={setShareDialogOpen}>
            <DialogTrigger>
              <Button variant={"outline"} className="rounded-full">
                <Share2 className="w-4 h-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogTitle>Use the buttons to share the link</DialogTitle>
              <div className="flex items-center justify-center gap-4">
                <WhatsappShareButton url={inviteLink} title="Share">
                  <WhatsappIcon size={32} round />
                </WhatsappShareButton>
                <FacebookMessengerShareButton url={inviteLink} title="Share" appId={process.env.NEXT_PUBLIC_FACEBOOK_APP_ID || ""}>
                  <FacebookMessengerIcon size={32} round />
                </FacebookMessengerShareButton>
                <TwitterShareButton url={inviteLink} title="Share">
                  <TwitterIcon size={32} round />
                </TwitterShareButton>
                <TelegramShareButton url={inviteLink} title="Share">
                  <TelegramIcon size={32} round />
                </TelegramShareButton>
              </div>
            </DialogContent>
          </Dialog>
          <Button
            variant={"outline"}
            className="rounded-full"
            onClick={handleCopyLink}
          >
            {isLinkCopied && <CopyCheck className="w-4 h-4 text-green-400" />}
            {!isLinkCopied && <Copy className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
