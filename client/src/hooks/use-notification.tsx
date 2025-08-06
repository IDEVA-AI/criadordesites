import React, { createContext, useContext, useState, ReactNode } from "react";
import { NotificationModal, NotificationType } from "@/components/ui/notification-modal";

interface NotificationConfig {
  type: NotificationType;
  title: string;
  description: string;
  confirmText?: string;
  showCancel?: boolean;
  onConfirm?: () => void;
  autoClose?: boolean;
  autoCloseDelay?: number;
}

interface NotificationContextType {
  showNotification: (config: NotificationConfig) => void;
  showSuccess: (title: string, description: string, autoClose?: boolean) => void;
  showError: (title: string, description: string) => void;
  showWarning: (title: string, description: string) => void;
  showInfo: (title: string, description: string) => void;
  showConfirm: (title: string, description: string, onConfirm: () => void) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notification, setNotification] = useState<NotificationConfig | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const showNotification = (config: NotificationConfig) => {
    setNotification(config);
    setIsOpen(true);
  };

  const closeNotification = () => {
    setIsOpen(false);
    setTimeout(() => setNotification(null), 200); // Wait for animation
  };

  const showSuccess = (title: string, description: string, autoClose = true) => {
    showNotification({
      type: "success",
      title,
      description,
      autoClose,
      autoCloseDelay: 3000,
    });
  };

  const showError = (title: string, description: string) => {
    showNotification({
      type: "error",
      title,
      description,
      autoClose: false,
    });
  };

  const showWarning = (title: string, description: string) => {
    showNotification({
      type: "warning",
      title,
      description,
      autoClose: false,
    });
  };

  const showInfo = (title: string, description: string) => {
    showNotification({
      type: "info",
      title,
      description,
      autoClose: false,
    });
  };

  const showConfirm = (title: string, description: string, onConfirm: () => void) => {
    showNotification({
      type: "warning",
      title,
      description,
      showCancel: true,
      confirmText: "Confirmar",
      onConfirm,
      autoClose: false,
    });
  };

  return (
    <NotificationContext.Provider
      value={{
        showNotification,
        showSuccess,
        showError,
        showWarning,
        showInfo,
        showConfirm,
      }}
    >
      {children}
      {notification && (
        <NotificationModal
          isOpen={isOpen}
          onClose={closeNotification}
          type={notification.type}
          title={notification.title}
          description={notification.description}
          confirmText={notification.confirmText}
          showCancel={notification.showCancel}
          onConfirm={notification.onConfirm}
          autoClose={notification.autoClose}
          autoCloseDelay={notification.autoCloseDelay}
        />
      )}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error("useNotification must be used within a NotificationProvider");
  }
  return context;
}