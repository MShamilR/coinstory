import * as React from "react";
import { toast as sonnerToast } from "sonner";

// Type definitions to match your existing interface
export type ToastProps = {
  id?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  cancel?: React.ReactNode;
  duration?: number;
  dismissible?: boolean;
  onDismiss?: (toast: unknown) => void;
  onAutoClose?: (toast: unknown) => void;
};

// Enhanced toast function
function toast({ ...props }: ToastProps) {
  const { title, description, action, cancel, ...options } = props;

  return sonnerToast(title, {
    description,
    action: action
      ? {
          label: action,
          onClick: () => {},
        }
      : undefined,
    cancel: cancel
      ? {
          label: cancel,
          onClick: () => {},
        }
      : undefined,
    ...options,
  });
}

// Toast variants
toast.success = (title: React.ReactNode, opts?: Omit<ToastProps, "title">) => {
  const { description, action, cancel, ...options } = opts || {};
  return sonnerToast.success(title, {
    description,
    action: action ? { label: action, onClick: () => {} } : undefined,
    cancel: cancel ? { label: cancel, onClick: () => {} } : undefined,
    ...options,
  });
};

toast.error = (title: React.ReactNode, opts?: Omit<ToastProps, "title">) => {
  const { description, action, cancel, ...options } = opts || {};
  return sonnerToast.error(title, {
    description,
    action: action ? { label: action, onClick: () => {} } : undefined,
    cancel: cancel ? { label: cancel, onClick: () => {} } : undefined,
    ...options,
  });
};

toast.warning = (title: React.ReactNode, opts?: Omit<ToastProps, "title">) => {
  const { description, action, cancel, ...options } = opts || {};
  return sonnerToast.warning(title, {
    description,
    action: action ? { label: action, onClick: () => {} } : undefined,
    cancel: cancel ? { label: cancel, onClick: () => {} } : undefined,
    ...options,
  });
};

toast.info = (title: React.ReactNode, opts?: Omit<ToastProps, "title">) => {
  const { description, action, cancel, ...options } = opts || {};
  return sonnerToast.info(title, {
    description,
    action: action ? { label: action, onClick: () => {} } : undefined,
    cancel: cancel ? { label: cancel, onClick: () => {} } : undefined,
    ...options,
  });
};

toast.loading = (title: React.ReactNode, opts?: Omit<ToastProps, "title">) => {
  const { description, action, cancel, ...options } = opts || {};
  return sonnerToast.loading(title, {
    description,
    action: action ? { label: action, onClick: () => {} } : undefined,
    cancel: cancel ? { label: cancel, onClick: () => {} } : undefined,
    ...options,
  });
};

toast.promise = sonnerToast.promise;
toast.custom = sonnerToast.custom;

// Dismiss function
toast.dismiss = (toastId?: string | number) => {
  if (toastId) {
    sonnerToast.dismiss(toastId);
  } else {
    sonnerToast.dismiss();
  }
};

// Hook that provides the same interface as your original useToast
function useToast() {
  return {
    toast,
    dismiss: toast.dismiss,
  };
}

export { useToast, toast };
