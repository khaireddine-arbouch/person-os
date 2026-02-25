"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { updateAssessmentMeta, updateQuestion, updateQuestionOption } from "@/lib/actions/admin";
import { toast } from "sonner";
import { Save, ChevronDown, ChevronRight } from "lucide-react";

interface QuestionOption {
  id: string;
  text: string;
  value: string;
  weight: number;
  order: number;
}

interface QuestionData {
  id: string;
  type: string;
  text: string;
  description: string;
  order: number;
  isRequired: boolean;
  isAttentionCheck: boolean;
  expectedAnswer: string;
  scoringConfig: any;
  options: QuestionOption[];
}

interface TierData {
  id: string;
  number: number;
  title: string;
  description: string;
  questions: QuestionData[];
}

interface AssessmentEditorProps {
  assessment: {
    id: string;
    title: string;
    description: string;
    version: string;
    estimatedMinutes: number;
    tiers: TierData[];
  };
}

export function AssessmentEditor({ assessment }: AssessmentEditorProps) {
  const router = useRouter();
  const [title, setTitle] = useState(assessment.title);
  const [description, setDescription] = useState(assessment.description);
  const [estimatedMinutes, setEstimatedMinutes] = useState(assessment.estimatedMinutes);
  const [expandedTier, setExpandedTier] = useState<string | null>(null);
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSaveMeta() {
    setSaving(true);
    try {
      await updateAssessmentMeta(assessment.id, {
        title,
        description,
        estimatedMinutes,
      });
      toast.success("Assessment metadata updated.");
      router.refresh();
    } catch {
      toast.error("Failed to save.");
    }
    setSaving(false);
  }

  async function handleSaveQuestion(q: QuestionData) {
    try {
      await updateQuestion(q.id, {
        text: q.text,
        description: q.description || undefined,
        isRequired: q.isRequired,
        isAttentionCheck: q.isAttentionCheck,
        expectedAnswer: q.expectedAnswer || undefined,
        scoringConfig: q.scoringConfig,
      });
      toast.success("Question updated.");
    } catch {
      toast.error("Failed to save question.");
    }
  }

  async function handleSaveOption(o: QuestionOption) {
    try {
      await updateQuestionOption(o.id, {
        text: o.text,
        value: o.value,
        weight: o.weight,
      });
      toast.success("Option updated.");
    } catch {
      toast.error("Failed to save option.");
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Meta */}
      <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h3 className="text-base font-semibold text-neutral-900 mb-4">
          Assessment Details
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label className="text-sm text-neutral-700">Title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label className="text-sm text-neutral-700">
              Estimated Minutes
            </Label>
            <Input
              type="number"
              value={estimatedMinutes}
              onChange={(e) => setEstimatedMinutes(parseInt(e.target.value) || 0)}
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label className="text-sm text-neutral-700">Description</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[80px]"
            />
          </div>
        </div>
        <Button
          onClick={handleSaveMeta}
          disabled={saving}
          className="mt-4 bg-brand-600 hover:bg-brand-500 text-white"
        >
          <Save className="h-4 w-4 mr-1" /> {saving ? "Saving..." : "Save"}
        </Button>
      </div>

      {/* Tiers and Questions */}
      {assessment.tiers.map((tier) => (
        <div
          key={tier.id}
          className="rounded-xl border border-neutral-200 bg-white shadow-sm"
        >
          <button
            onClick={() =>
              setExpandedTier(expandedTier === tier.id ? null : tier.id)
            }
            className="flex w-full items-center justify-between p-6 text-left"
          >
            <div className="flex items-center gap-3">
              {expandedTier === tier.id ? (
                <ChevronDown className="h-4 w-4 text-neutral-400" />
              ) : (
                <ChevronRight className="h-4 w-4 text-neutral-400" />
              )}
              <div>
                <span className="text-sm font-semibold text-neutral-900">
                  Tier {tier.number}: {tier.title}
                </span>
                <span className="ml-2 text-xs text-neutral-400">
                  {tier.questions.length} questions
                </span>
              </div>
            </div>
          </button>

          {expandedTier === tier.id && (
            <div className="border-t border-neutral-100 p-4 space-y-3">
              {tier.questions.map((q) => (
                <div
                  key={q.id}
                  className="rounded-lg border border-neutral-100 bg-neutral-50/50"
                >
                  <button
                    onClick={() =>
                      setExpandedQuestion(
                        expandedQuestion === q.id ? null : q.id
                      )
                    }
                    className="flex w-full items-center justify-between px-4 py-3 text-left"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs text-neutral-400 shrink-0">
                        #{q.order}
                      </span>
                      <Badge variant="outline" className="text-xs shrink-0">
                        {q.type}
                      </Badge>
                      <span className="text-sm text-neutral-700 truncate">
                        {q.text}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      {q.isAttentionCheck && (
                        <Badge className="bg-warning-500 text-white text-xs">
                          Attn
                        </Badge>
                      )}
                    </div>
                  </button>

                  {expandedQuestion === q.id && (
                    <div className="border-t border-neutral-100 p-4 space-y-3">
                      <div className="space-y-2">
                        <Label className="text-xs text-neutral-500">
                          Question Text
                        </Label>
                        <Textarea
                          defaultValue={q.text}
                          onBlur={(e) => {
                            q.text = e.target.value;
                            handleSaveQuestion(q);
                          }}
                          className="text-sm min-h-[60px]"
                        />
                      </div>
                      {q.options.length > 0 && (
                        <div className="space-y-2">
                          <Label className="text-xs text-neutral-500">
                            Options
                          </Label>
                          {q.options.map((o) => (
                            <div
                              key={o.id}
                              className="flex gap-2 items-center"
                            >
                              <Input
                                defaultValue={o.text}
                                onBlur={(e) => {
                                  o.text = e.target.value;
                                  handleSaveOption(o);
                                }}
                                className="text-sm flex-1"
                                placeholder="Option text"
                              />
                              <Input
                                defaultValue={o.value}
                                onBlur={(e) => {
                                  o.value = e.target.value;
                                  handleSaveOption(o);
                                }}
                                className="text-sm w-24"
                                placeholder="Value"
                              />
                              <Input
                                type="number"
                                step="0.1"
                                defaultValue={o.weight}
                                onBlur={(e) => {
                                  o.weight = parseFloat(e.target.value) || 0;
                                  handleSaveOption(o);
                                }}
                                className="text-sm w-20"
                                placeholder="Weight"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="space-y-2">
                        <Label className="text-xs text-neutral-500">
                          Scoring Config (JSON)
                        </Label>
                        <Textarea
                          defaultValue={
                            q.scoringConfig
                              ? JSON.stringify(q.scoringConfig, null, 2)
                              : ""
                          }
                          onBlur={(e) => {
                            try {
                              q.scoringConfig = JSON.parse(e.target.value);
                              handleSaveQuestion(q);
                            } catch {
                              toast.error("Invalid JSON");
                            }
                          }}
                          className="text-xs font-mono min-h-[60px]"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
