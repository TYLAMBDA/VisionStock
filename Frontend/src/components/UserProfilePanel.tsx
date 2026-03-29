import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogOut, User, Settings, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export default function UserProfilePanel({ isOpen, onClose, onOpenProfile }: { isOpen: boolean; onClose: () => void; onOpenProfile: () => void }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
    onClose();
  };

  const handleOpenProfile = () => {
    onOpenProfile();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40"
          />
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-20 left-4 z-50 w-64 rounded-xl bg-surface dark:bg-surface-container-low p-2 shadow-xl border border-outline-variant/20"
          >
            <div className="p-3 border-b border-outline-variant/10 mb-2">
              <p className="text-sm font-bold text-on-surface">林晓云</p>
              <p className="text-xs text-on-surface-variant">超级管理员</p>
            </div>
            <div className="space-y-1">
              <button 
                onClick={handleOpenProfile}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-on-surface-variant hover:bg-surface-container-low dark:hover:bg-surface-container-high hover:text-primary rounded-lg transition-colors"
              >
                <User size={16} />
                个人主页
              </button>
              <button 
                onClick={() => {
                  toast.info('账户设置功能正在开发中');
                  onClose();
                }}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-on-surface-variant hover:bg-surface-container-low dark:hover:bg-surface-container-high hover:text-primary rounded-lg transition-colors"
              >
                <Settings size={16} />
                账户设置
              </button>
              <button 
                onClick={() => {
                  toast.info('权限管理功能正在开发中');
                  onClose();
                }}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-on-surface-variant hover:bg-surface-container-low dark:hover:bg-surface-container-high hover:text-primary rounded-lg transition-colors"
              >
                <Shield size={16} />
                权限管理
              </button>
            </div>
            <div className="mt-2 pt-2 border-t border-outline-variant/10">
              <button 
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-error hover:bg-error/10 rounded-lg transition-colors font-medium"
              >
                <LogOut size={16} />
                退出登录
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
