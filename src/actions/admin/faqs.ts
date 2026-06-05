"use server";

import { requireAdminSession } from "@/lib/auth/session";
import {
  createFaqItem,
  getFaqs,
  reorderFaqs,
  saveFaqs,
  type FaqItem,
  type FaqsData,
} from "@/lib/cms";

export type ActionState = {
  success?: boolean;
  error?: string;
};

export async function saveFaqsAction(data: FaqsData): Promise<ActionState> {
  await requireAdminSession();

  try {
    if (data.items.some((item) => !item.question.trim() || !item.answer.trim())) {
      return { error: "All FAQs must have a question and answer." };
    }

    await saveFaqs(data);
    return { success: true };
  } catch {
    return { error: "Failed to save FAQs." };
  }
}

export async function loadFaqsAction(): Promise<FaqsData> {
  await requireAdminSession();
  return getFaqs();
}

export async function addFaqAction(
  question: string,
  answer: string,
): Promise<ActionState & { data?: FaqsData }> {
  await requireAdminSession();

  const faqs = await getFaqs();
  faqs.items.push(createFaqItem(question, answer));
  await saveFaqs(faqs);
  return { success: true, data: faqs };
}

export async function deleteFaqAction(id: string): Promise<ActionState> {
  await requireAdminSession();

  const faqs = await getFaqs();
  faqs.items = faqs.items.filter((item) => item.id !== id);
  await saveFaqs(faqs);
  return { success: true };
}

export async function reorderFaqsAction(
  orderedIds: string[],
): Promise<ActionState> {
  await requireAdminSession();

  const faqs = await getFaqs();
  faqs.items = reorderFaqs(faqs.items, orderedIds);
  await saveFaqs(faqs);
  return { success: true };
}

export async function updateFaqAction(item: FaqItem): Promise<ActionState> {
  await requireAdminSession();

  const faqs = await getFaqs();
  faqs.items = faqs.items.map((faq) => (faq.id === item.id ? item : faq));
  await saveFaqs(faqs);
  return { success: true };
}
