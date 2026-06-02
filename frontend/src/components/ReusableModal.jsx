import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export default function ReusableModal({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="modal-backdrop z-[60]"
            aria-hidden
          />
        <div className="fixed inset-0 z-[61] flex items-end sm:items-center justify-center p-0 sm:p-4 pointer-events-none">
          <motion.div
            pointerEvents="auto"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: 'spring', duration: 0.45, bounce: 0.12 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={(e) => e.stopPropagation()}
            className={`w-full ${maxWidth} max-w-[100vw] modal-panel rounded-t-2xl sm:rounded-2xl relative max-h-[92dvh] sm:max-h-[88vh] flex flex-col mx-0 sm:mx-auto pointer-events-auto`}
          >
            <div className="modal-mobile-handle sm:hidden" aria-hidden />
            <div className="absolute -top-24 -right-24 w-48 h-48 rounded-full opacity-60 pointer-events-none" style={{ background: 'var(--ambient-1)', filter: 'blur(40px)' }} />

            <div
              className="flex justify-between items-start sm:items-center gap-3 px-4 sm:px-6 py-4 shrink-0"
              style={{ borderBottom: '1px solid var(--border-subtle)' }}
            >
              <h2 id="modal-title" className="text-base sm:text-lg font-bold font-heading text-primary min-w-0 leading-snug">
                {title}
              </h2>
              <button type="button" onClick={onClose} className="icon-btn shrink-0 touch-target" aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 sm:px-6 py-4 sm:py-5">{children}</div>
          </motion.div>
        </div>
        </>
      )}
    </AnimatePresence>
  );
}
