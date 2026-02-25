"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

async function verifyAdmin() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  if (user?.role !== "ADMIN") throw new Error("Not authorized");

  return session.user.id;
}

export async function toggleAssessmentActive(id: string, isActive: boolean) {
  await verifyAdmin();
  await prisma.assessmentVersion.update({
    where: { id },
    data: { isActive },
  });
  revalidatePath("/admin/assessments");
  revalidatePath("/assessment");
}

export async function updateAssessmentMeta(
  id: string,
  data: {
    title?: string;
    description?: string;
    estimatedMinutes?: number;
  }
) {
  await verifyAdmin();
  await prisma.assessmentVersion.update({
    where: { id },
    data,
  });
  revalidatePath("/admin/assessments");
}

export async function updateQuestion(
  questionId: string,
  data: {
    text?: string;
    description?: string;
    isRequired?: boolean;
    isAttentionCheck?: boolean;
    expectedAnswer?: string;
    scoringConfig?: any;
  }
) {
  await verifyAdmin();
  await prisma.question.update({
    where: { id: questionId },
    data,
  });
  revalidatePath("/admin/questions");
}

export async function updateQuestionOption(
  optionId: string,
  data: { text?: string; value?: string; weight?: number }
) {
  await verifyAdmin();
  await prisma.questionOption.update({
    where: { id: optionId },
    data,
  });
  revalidatePath("/admin/questions");
}

export async function addQuestion(
  tierId: string,
  data: {
    type: string;
    text: string;
    description?: string;
    order: number;
    isRequired?: boolean;
    isAttentionCheck?: boolean;
    scoringConfig?: any;
    options?: { text: string; value: string; weight: number; order: number }[];
  }
) {
  await verifyAdmin();

  await prisma.question.create({
    data: {
      tierId,
      type: data.type as any,
      text: data.text,
      description: data.description,
      order: data.order,
      isRequired: data.isRequired ?? true,
      isAttentionCheck: data.isAttentionCheck ?? false,
      scoringConfig: data.scoringConfig,
      options: data.options
        ? { create: data.options }
        : undefined,
    },
  });

  revalidatePath("/admin/questions");
}

export async function deleteQuestion(questionId: string) {
  await verifyAdmin();
  await prisma.question.delete({ where: { id: questionId } });
  revalidatePath("/admin/questions");
}
