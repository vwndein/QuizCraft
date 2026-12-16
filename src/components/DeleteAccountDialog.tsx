"use client";

import React from "react";
import axios from "axios";
import { signOut } from "next-auth/react";
import { Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from "@/lib/utils";

const CONFIRM_WORD = "DELETE";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const DeleteAccountDialog = ({ open, onOpenChange }: Props) => {
  const { toast } = useToast();
  const [confirmText, setConfirmText] = React.useState("");
  const [isDeleting, setIsDeleting] = React.useState(false);

  const canDelete = confirmText.trim().toUpperCase() === CONFIRM_WORD;

  async function handleDelete() {
    if (!canDelete || isDeleting) return;
    setIsDeleting(true);
    try {
      await axios.delete("/api/account");
      await signOut({ callbackUrl: "/?deleted=1" });
    } catch (error) {
      setIsDeleting(false);
      toast({
        title: "Could not delete your account",
        description: getErrorMessage(error, "Please try again."),
        variant: "destructive",
      });
    }
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (isDeleting) return;
        if (!next) setConfirmText("");
        onOpenChange(next);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete your account?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes your account and all of your quizzes,
            answers and statistics. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleDelete();
          }}
          className="space-y-2"
        >
          <label htmlFor="confirm-delete" className="text-sm">
            Type <strong>{CONFIRM_WORD}</strong> to confirm
          </label>
          <Input
            id="confirm-delete"
            autoComplete="off"
            value={confirmText}
            disabled={isDeleting}
            onChange={(e) => setConfirmText(e.target.value)}
          />
        </form>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={!canDelete || isDeleting}
            onClick={handleDelete}
          >
            {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isDeleting ? "Deleting..." : "Delete account"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteAccountDialog;
