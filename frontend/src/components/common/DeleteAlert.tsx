import DialogActions from "@mui/material/DialogActions";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../ui/dialog";
import { Button } from "../ui/button";
import Loader from "./Loader";

interface DeleteAlertProps {
  onDelete: () => void;
  onCancel: () => void;
  isDeleting: boolean;
  isOpen?: boolean;
}

export default function DeleteAlert({
  onCancel,
  onDelete,
  isDeleting,
  isOpen,
}: DeleteAlertProps) {
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Are you absolutely sure?</DialogTitle>
        <DialogDescription>
          This action cannot be undone. This will permanently delete your
          account and remove your data from our servers.
        </DialogDescription>
      </DialogHeader>
      <DialogActions>
        <Button variant="outline" onClick={() => onCancel()}>
          Cancel
        </Button>
        <Button
          variant={isDeleting ? "outline" : "destructive"}
          onClick={() => {
            onDelete();
          }}
        >
          {isDeleting ? <Loader /> : "Delete"} 
        </Button>
      </DialogActions>
    </DialogContent>
  );
}
