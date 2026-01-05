'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useParams } from "next/navigation";
import { AuthProvider } from "@/context/AuthContext";
import { useJoinWorkspaceMutation } from "@/redux/services/workspace/workspace-api";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AppError } from "@/types/AppError";
import { useAppSelector } from "@/hooks/reduxHook";
import Loader from "@/components/common/Loader";

export default function JoinPage() {
  const { token,workspaceId } = useParams();
  console.log(token);
  const router = useRouter();
  const [joinWorkspace, { isLoading }] = useJoinWorkspaceMutation();
  const {selectedWorkspace}=useAppSelector((state)=>state.workspace)

  const handleJoinWorkspace = async () => {
    try {
      console.log('workspace id',selectedWorkspace?._id)  
      await joinWorkspace({
        inviteToken: token?.toString()??'',
        workspaceId: workspaceId?.toString()??'',
      }).unwrap();
      toast.success("Workspace joined successfully", {
        description: new Date().toLocaleString(),
      });
      router.push("/");
    } catch (error) {
      const errMsg = (error as AppError).data?.message;
      toast.error(errMsg, {
        description: new Date().toLocaleString(),
      });
    }
  };
  return (
    <AuthProvider>
      <div className="mx-auto max-w-7xl space-y-8 mt-4 p-2">
        <div className="w-full h-full flex items-center justify-center">
          <Card className="w-full max-w-md">
            <CardContent>
              <div className="flex flex-col items-center justify-center">
                <h1 className="text-xl font-bold">Join</h1>
                <p className="text-foreground text-base">
                  Join the workspace and start collaborating with your team.
                </p>
                <Button 
                variant={`${isLoading ? 'outline' : 'default'}`}
                onClick={()=>handleJoinWorkspace()}
                >
                  {isLoading && <Loader />}
                  {!isLoading && 'Join Workspace'}
                </Button>
              </div>
            </CardContent>
            <CardContent />
          </Card>
        </div>
      </div>
    </AuthProvider>
  );
}
