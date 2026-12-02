"use client"

import {toast} from "@/components/ui/toast";

export function useToast({title, description, variant}: {title: string, description?: string, variant?: 'default' | 'destructive'}) {
  return { toast };
}