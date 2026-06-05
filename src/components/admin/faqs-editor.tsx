"use client";

import {
  deleteFaqAction,
  reorderFaqsAction,
  saveFaqsAction,
} from "@/actions/admin/faqs";
import { AdminCard, AdminFieldGroup } from "@/components/admin/admin-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { FaqsData } from "@/lib/cms";
import { ArrowDown, ArrowUp, Loader2, Plus, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

type FaqsEditorProps = {
  initialData: FaqsData;
};

export function FaqsEditor({ initialData }: FaqsEditorProps) {
  const [data, setData] = useState(initialData);
  const [pending, startTransition] = useTransition();

  const save = () => {
    startTransition(async () => {
      const result = await saveFaqsAction(data);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("FAQs saved successfully.");
    });
  };

  const move = (index: number, direction: -1 | 1) => {
    const next = [...data.items];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setData({ ...data, items: next });
  };

  const reorderOnServer = (items: FaqsData["items"]) => {
    startTransition(async () => {
      await reorderFaqsAction(items.map((item) => item.id));
    });
  };

  return (
    <div className="space-y-6">
      {data.items.map((item, index) => (
        <AdminCard key={item.id} className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-muted-foreground">
              FAQ #{index + 1}
            </p>
            <div className="flex gap-1">
              <Button
                type="button"
                variant="outline"
                size="icon"
                disabled={index === 0}
                onClick={() => {
                  move(index, -1);
                  const next = [...data.items];
                  [next[index], next[index - 1]] = [next[index - 1], next[index]];
                  setData({ ...data, items: next });
                  reorderOnServer(next);
                }}
              >
                <ArrowUp className="size-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                disabled={index === data.items.length - 1}
                onClick={() => {
                  move(index, 1);
                  const next = [...data.items];
                  [next[index], next[index + 1]] = [next[index + 1], next[index]];
                  setData({ ...data, items: next });
                  reorderOnServer(next);
                }}
              >
                <ArrowDown className="size-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => {
                  startTransition(async () => {
                    await deleteFaqAction(item.id);
                    setData({
                      ...data,
                      items: data.items.filter((faq) => faq.id !== item.id),
                    });
                    toast.success("FAQ deleted.");
                  });
                }}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </div>
          <AdminFieldGroup>
            <Label>Question</Label>
            <Input
              value={item.question}
              onChange={(e) => {
                const items = data.items.map((faq) =>
                  faq.id === item.id ? { ...faq, question: e.target.value } : faq,
                );
                setData({ ...data, items });
              }}
            />
          </AdminFieldGroup>
          <AdminFieldGroup>
            <Label>Answer</Label>
            <Textarea
              rows={3}
              value={item.answer}
              onChange={(e) => {
                const items = data.items.map((faq) =>
                  faq.id === item.id ? { ...faq, answer: e.target.value } : faq,
                );
                setData({ ...data, items });
              }}
            />
          </AdminFieldGroup>
        </AdminCard>
      ))}

      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          variant="outline"
          className="gap-2"
          onClick={() =>
            setData({
              ...data,
              items: [
                ...data.items,
                {
                  id: crypto.randomUUID(),
                  question: "New question",
                  answer: "New answer",
                },
              ],
            })
          }
        >
          <Plus className="size-4" /> Add FAQ
        </Button>
        <Button
          type="button"
          disabled={pending}
          onClick={save}
          className="btn-primary-gradient border-0"
        >
          {pending ? <Loader2 className="size-4 animate-spin" /> : "Save all FAQs"}
        </Button>
      </div>
    </div>
  );
}
