import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, AlertCircle, Info } from "lucide-react";

export type NotificationType = "success" | "error" | "warning" | "info";

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: NotificationType;
  title: string;
  description: string;
  confirmText?: string;
  showCancel?: boolean;
  onConfirm?: () => void;
  autoClose?: boolean;
  autoCloseDelay?: number;
}

export function NotificationModal({
  isOpen,
  onClose,
  type,
  title,
  description,
  confirmText = "OK",
  showCancel = false,
  onConfirm,
  autoClose = false,
  autoCloseDelay = 3000,
}: NotificationModalProps) {
  React.useEffect(() => {
    if (autoClose && isOpen) {
      const timer = setTimeout(() => {
        onClose();
      }, autoCloseDelay);

      return () => clearTimeout(timer);
    }
  }, [autoClose, autoCloseDelay, isOpen, onClose]);

  const getIcon = () => {
    switch (type) {
      case "success":
        return <CheckCircle className="h-6 w-6 text-green-600" />;
      case "error":
        return <XCircle className="h-6 w-6 text-red-600" />;
      case "warning":
        return <AlertCircle className="h-6 w-6 text-yellow-600" />;
      case "info":
      default:
        return <Info className="h-6 w-6 text-blue-600" />;
    }
  };

  const getStyles = () => {
    switch (type) {
      case "success":
        return {
          headerBg: "bg-green-50 dark:bg-green-950/20",
          headerBorder: "border-l-4 border-green-400",
          titleColor: "text-green-800 dark:text-green-400",
        };
      case "error":
        return {
          headerBg: "bg-red-50 dark:bg-red-950/20",
          headerBorder: "border-l-4 border-red-400",
          titleColor: "text-red-800 dark:text-red-400",
        };
      case "warning":
        return {
          headerBg: "bg-yellow-50 dark:bg-yellow-950/20",
          headerBorder: "border-l-4 border-yellow-400",
          titleColor: "text-yellow-800 dark:text-yellow-400",
        };
      case "info":
      default:
        return {
          headerBg: "bg-blue-50 dark:bg-blue-950/20",
          headerBorder: "border-l-4 border-blue-400",
          titleColor: "text-blue-800 dark:text-blue-400",
        };
    }
  };

  const styles = getStyles();

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className={`${styles.headerBg} ${styles.headerBorder} -m-6 mb-4 p-6 rounded-t-lg`}>
          <div className="flex items-center gap-3">
            {getIcon()}
            <div>
              <DialogTitle className={`${styles.titleColor} text-lg font-semibold`}>
                {title}
              </DialogTitle>
              <DialogDescription className="text-gray-600 dark:text-gray-400 mt-1">
                {description}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="flex justify-end gap-3 mt-6">
          {showCancel && (
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
          )}
          <Button
            onClick={handleConfirm}
            variant={type === "error" ? "destructive" : "default"}
            className={
              type === "success"
                ? "bg-green-600 hover:bg-green-700 text-white"
                : type === "warning"
                ? "bg-yellow-600 hover:bg-yellow-700 text-white"
                : type === "info"
                ? "bg-blue-600 hover:bg-blue-700 text-white"
                : ""
            }
          >
            {confirmText}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}