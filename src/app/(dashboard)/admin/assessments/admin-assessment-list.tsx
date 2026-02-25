"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toggleAssessmentActive } from "@/lib/actions/admin";
import { toast } from "sonner";
import { Eye, EyeOff, Settings, Users } from "lucide-react";

interface AssessmentInfo {
  id: string;
  version: string;
  title: string;
  description: string | null;
  isActive: boolean;
  estimatedMinutes: number;
  tierCount: number;
  questionCount: number;
  sessionCount: number;
  createdAt: string;
}

interface Props {
  assessments: AssessmentInfo[];
}

export function AdminAssessmentList({ assessments }: Props) {
  const router = useRouter();

  async function handleToggleActive(id: string, current: boolean) {
    try {
      await toggleAssessmentActive(id, !current);
      router.refresh();
      toast.success(`Assessment ${current ? "deactivated" : "activated"}.`);
    } catch {
      toast.error("Failed to update assessment.");
    }
  }

  return (
    <div className="space-y-4">
      {assessments.map((a) => (
        <div
          key={a.id}
          className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-base font-semibold text-neutral-900">
                  {a.title}
                </h3>
                <Badge
                  variant="outline"
                  className="text-xs border-neutral-200"
                >
                  v{a.version}
                </Badge>
                <Badge
                  variant={a.isActive ? "default" : "secondary"}
                  className={
                    a.isActive
                      ? "bg-success-600 text-white text-xs"
                      : "text-xs"
                  }
                >
                  {a.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
              {a.description && (
                <p className="text-sm text-neutral-500 mb-2">
                  {a.description}
                </p>
              )}
              <div className="flex gap-4 text-xs text-neutral-400">
                <span>{a.tierCount} tiers</span>
                <span>{a.questionCount} questions</span>
                <span>~{a.estimatedMinutes} min</span>
                <span className="flex items-center gap-1">
                  <Users className="h-3 w-3" /> {a.sessionCount} sessions
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleToggleActive(a.id, a.isActive)}
                className="border-neutral-200 text-neutral-600"
              >
                {a.isActive ? (
                  <EyeOff className="h-3.5 w-3.5 mr-1" />
                ) : (
                  <Eye className="h-3.5 w-3.5 mr-1" />
                )}
                {a.isActive ? "Deactivate" : "Activate"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push(`/admin/assessments/${a.id}`)}
                className="border-neutral-200 text-neutral-600"
              >
                <Settings className="h-3.5 w-3.5 mr-1" /> Edit
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
