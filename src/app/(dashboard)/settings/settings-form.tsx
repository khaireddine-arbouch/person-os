"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateUserProfile, deleteAllUserData } from "@/lib/actions/user";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

interface SettingsFormProps {
  name: string;
  email: string;
  createdAt: string;
}

export function SettingsForm({ name, email, createdAt }: SettingsFormProps) {
  const [currentName, setCurrentName] = useState(name);
  const [saving, setSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      await updateUserProfile(currentName);
      toast.success("Profile updated.");
    } catch {
      toast.error("Failed to update profile.");
    }
    setSaving(false);
  }

  async function handleDelete() {
    if (deleteConfirmText !== "DELETE") return;
    setDeleting(true);
    try {
      await deleteAllUserData();
    } catch {
      toast.error("Failed to delete data.");
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h3 className="text-base font-semibold text-neutral-900 mb-4">
          Profile
        </h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm text-neutral-700">Full Name</Label>
            <Input
              value={currentName}
              onChange={(e) => setCurrentName(e.target.value)}
              className="h-10"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm text-neutral-700">Email</Label>
            <Input value={email} disabled className="h-10 bg-neutral-50" />
          </div>
          <div className="space-y-2">
            <Label className="text-sm text-neutral-700">Member Since</Label>
            <Input
              value={new Date(createdAt).toLocaleDateString()}
              disabled
              className="h-10 bg-neutral-50"
            />
          </div>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="bg-brand-600 hover:bg-brand-500 text-white"
          >
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-error-600/20 bg-white p-6 shadow-sm">
        <h3 className="text-base font-semibold text-error-600 mb-2 flex items-center gap-2">
          <Trash2 className="h-4 w-4" /> Danger Zone
        </h3>
        <p className="text-sm text-neutral-500 mb-4">
          Permanently delete your account and all associated data. This action
          cannot be undone.
        </p>
        {!showDeleteConfirm ? (
          <Button
            variant="outline"
            onClick={() => setShowDeleteConfirm(true)}
            className="border-error-600/30 text-error-600 hover:bg-error-50"
          >
            Delete My Data
          </Button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-neutral-600">
              Type <strong>DELETE</strong> to confirm:
            </p>
            <Input
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="Type DELETE"
              className="h-10 max-w-xs"
            />
            <div className="flex gap-2">
              <Button
                onClick={handleDelete}
                disabled={deleteConfirmText !== "DELETE" || deleting}
                className="bg-error-600 hover:bg-error-600/90 text-white"
              >
                {deleting ? "Deleting..." : "Confirm Delete"}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeleteConfirmText("");
                }}
                className="border-neutral-200"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
