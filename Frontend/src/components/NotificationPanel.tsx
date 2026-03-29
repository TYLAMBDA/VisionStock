import React, { useEffect, useState } from 'react';
import { X, Bell, AlertTriangle, Package, Info, CheckCircle2 } from 'lucide-react';
import { OPEN_NOTIFICATIONS_EVENT } from '../lib/events';
import { motion, AnimatePresence } from 'motion/react';

type Notification = {
  id: string;
  title: string;
  description: string;
  time: string;
  type: 'alert' | 'inventory' | 'system';
  read: boolean;
};

const initialNotifications: Notification[] = [
  {
    id: '1',
    title: '库存异常警报',
    description: 'B-区货架环境湿度超过 65%，可能影响高支棉线质量。',
    time: '10 分钟前',
    type: 'alert',
    read: false,
  },
  {
    id: '2',
    title: '低库存预警',
    description: '莫兰迪粉粗毛线剩余 2 卷，已低于警戒阈值。',
    time: '1 小时前',
    type: 'inventory',
    read: false,
  },
  {
    id: '3',
    title: '系统更新完成',
    description: 'AI 识别模型已升级至 v4.2.0，识别准确率提升 15%。',
    time: '2 小时前',
    type: 'system',
    read: true,
  },
  {
    id: '4',
    title: '入库任务完成',
    description: '采购单 PO-20231024 已全部入库完毕。',
    time: '昨天 15:30',
    type: 'inventory',
    read: true,
  },
];

export default function NotificationPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [activeTab, setActiveTab] = useState<'all' | 'unread'>('all');

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener(OPEN_NOTIFICATIONS_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_NOTIFICATIONS_EVENT, handleOpen);
  }, []);

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const filteredNotifications = notifications.filter((n) =>
    activeTab === 'unread' ? !n.read : true
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%', opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0.5 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed bottom-0 right-0 top-0 z-[70] flex w-full max-w-md flex-col bg-surface dark:bg-surface-container-low shadow-2xl sm:w-[400px] border-l border-outline-variant/20"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-outline-variant/10 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Bell size={20} />
                </div>
                <div>
                  <h2 className="font-headline text-lg font-bold text-on-surface">通知中心</h2>
                  <p className="text-xs text-on-surface-variant">
                    您有 {unreadCount} 条未读消息
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="rounded-full p-2 text-on-surface-variant transition-colors hover:bg-surface-container-low dark:hover:bg-surface-container-high hover:text-on-surface"
              >
                <X size={20} />
              </button>
            </div>

            {/* Tabs & Actions */}
            <div className="flex items-center justify-between border-b border-outline-variant/10 px-6 py-3">
              <div className="flex gap-4">
                <button
                  onClick={() => setActiveTab('all')}
                  className={`text-sm font-bold transition-colors ${
                    activeTab === 'all' ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  全部
                </button>
                <button
                  onClick={() => setActiveTab('unread')}
                  className={`text-sm font-bold transition-colors ${
                    activeTab === 'unread' ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  未读
                </button>
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                >
                  <CheckCircle2 size={14} />
                  全部已读
                </button>
              )}
            </div>

            {/* Notification List */}
            <div className="flex-1 overflow-y-auto p-4">
              {filteredNotifications.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-on-surface-variant">
                  <Bell size={48} className="mb-4 opacity-20" />
                  <p className="text-sm font-medium">暂无通知</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <AnimatePresence>
                    {filteredNotifications.map((notification) => (
                      <motion.div
                        key={notification.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        onClick={() => markAsRead(notification.id)}
                        className={`group relative cursor-pointer rounded-xl border p-4 transition-all hover:shadow-md ${
                          notification.read
                            ? 'border-outline-variant/10 bg-surface dark:bg-surface-container-low'
                            : 'border-primary/20 bg-primary/5'
                        }`}
                      >
                        {!notification.read && (
                          <span className="absolute right-4 top-4 h-2 w-2 rounded-full bg-primary" />
                        )}
                        <div className="flex gap-4">
                          <div
                            className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                              notification.type === 'alert'
                                ? 'bg-error/10 text-error'
                                : notification.type === 'inventory'
                                ? 'bg-secondary/10 text-secondary'
                                : 'bg-primary/10 text-primary'
                            }`}
                          >
                            {notification.type === 'alert' && <AlertTriangle size={18} />}
                            {notification.type === 'inventory' && <Package size={18} />}
                            {notification.type === 'system' && <Info size={18} />}
                          </div>
                          <div className="flex-1 pr-4">
                            <h4
                              className={`text-sm font-bold ${
                                notification.read ? 'text-on-surface-variant' : 'text-on-surface'
                              }`}
                            >
                              {notification.title}
                            </h4>
                            <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
                              {notification.description}
                            </p>
                            <span className="mt-2 block text-[10px] font-medium text-on-surface-variant/70">
                              {notification.time}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-outline-variant/10 p-4">
              <button className="w-full rounded-xl bg-surface-container-lowest dark:bg-surface-container py-3 text-sm font-bold text-on-surface-variant transition-colors hover:bg-surface-container-low dark:hover:bg-surface-container-high hover:text-primary">
                查看全部历史记录
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
