import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export default function ReusableModal({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }) {
  // Listen for Escape key to close modal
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
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          {/* Backdrop Layer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Content Drawer */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.15 }}
            className={`w-full ${maxWidth} glass-card p-6 md:p-8 rounded-2xl relative z-10 overflow-hidden max-h-[90vh] flex flex-col`}
          >
            {/* Ambient subtle light blur */}
            <div className="absolute -top-20 -left-20 w-48 h-48 rounded-full bg-[#6b62f2]/10 filter blur-2xl pointer-events-none"></div>

            {/* Header */}
            <div className="flex justify-between items-center pb-4 border-b border-white/5 relative z-10 shrink-0">
              <h2 className="text-xl font-bold font-heading text-white">{title}</h2>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg bg-white/5 border border-white/5 text-gray-400 hover:text-white hover:border-[#6b62f2]/30 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto pr-1 py-4 relative z-10 scrollbar-thin">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
