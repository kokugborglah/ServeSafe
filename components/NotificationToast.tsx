import React from 'react';
import { AppNotification } from '../types';
import { IconCheck, IconX, IconInfo, IconAlertTriangle } from '../constants';

interface NotificationToastProps {
  notifications: AppNotification[];
  onDismiss: (id: string) => void;
}

const NotificationToast: React.FC<NotificationToastProps> = ({ notifications, onDismiss }) => {
  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-20 right-4 z-[200] flex flex-col gap-3 w-80">
      {notifications.map((notification) => {
        let Icon = IconInfo;
        let bgColor = 'bg-blue-50';
        let borderColor = 'border-blue-200';
        let textColor = 'text-blue-800';
        let iconColor = 'text-blue-500';

        switch (notification.type) {
          case 'success':
            Icon = IconCheck;
            bgColor = 'bg-green-50';
            borderColor = 'border-green-200';
            textColor = 'text-green-800';
            iconColor = 'text-green-500';
            break;
          case 'warning':
            Icon = IconAlertTriangle;
            bgColor = 'bg-amber-50';
            borderColor = 'border-amber-200';
            textColor = 'text-amber-800';
            iconColor = 'text-amber-500';
            break;
          case 'error':
            Icon = IconX;
            bgColor = 'bg-red-50';
            borderColor = 'border-red-200';
            textColor = 'text-red-800';
            iconColor = 'text-red-500';
            break;
        }

        return (
          <div 
            key={notification.id}
            className={`${bgColor} border ${borderColor} rounded-xl p-4 shadow-lg flex items-start gap-3 animate-in slide-in-from-right fade-in duration-300`}
          >
            <div className={`mt-0.5 ${iconColor}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="flex-grow">
              <h4 className={`font-bold text-sm ${textColor}`}>{notification.title}</h4>
              <p className={`text-sm opacity-90 ${textColor}`}>{notification.message}</p>
            </div>
            <button 
              onClick={() => onDismiss(notification.id)}
              className={`${iconColor} hover:opacity-70 transition-opacity`}
            >
              <IconX className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default NotificationToast;