"use client";

import { useEffect, useState } from "react";
import type { ToastActionElement, ToastProps } from "@/components/ui/toast";

const TOAST_LIMIT = 3;

type ToasterToast = ToastProps & {
  id: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: ToastActionElement;
};

let count = 0;
function genId(): string {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return count.toString();
}

type State = { toasts: ToasterToast[] };
const listeners = new Set<(state: State) => void>();
let memoryState: State = { toasts: [] };

function notify() {
  for (const listener of listeners) {
    listener(memoryState);
  }
}

export function dismissToast(toastId?: string) {
  memoryState = {
    toasts: toastId
      ? memoryState.toasts.map((t) =>
          t.id === toastId ? { ...t, open: false } : t,
        )
      : memoryState.toasts.map((t) => ({ ...t, open: false })),
  };
  notify();
}

export function toast(props: Omit<ToasterToast, "id">) {
  const id = genId();
  const next: ToasterToast = {
    ...props,
    id,
    open: true,
    onOpenChange: (open) => {
      if (!open) dismissToast(id);
    },
  };
  memoryState = {
    toasts: [next, ...memoryState.toasts].slice(0, TOAST_LIMIT),
  };
  notify();
  return { id, dismiss: () => dismissToast(id) };
}

export function useToast() {
  const [state, setState] = useState<State>(memoryState);

  useEffect(() => {
    listeners.add(setState);
    return () => {
      listeners.delete(setState);
    };
  }, []);

  return { ...state, toast, dismiss: dismissToast };
}
