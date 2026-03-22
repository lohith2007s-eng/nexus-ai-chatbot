import React from 'react';
import { X, Mail, Phone, User, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AboutModal = ({ isOpen, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 h-screen w-screen overflow-hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-md glass p-8 rounded-3xl border border-white/10 shadow-2xl z-10"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5 text-white/50" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-accent/20 border border-accent/40 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-accent/20">
                <User className="w-10 h-10 text-accent" />
              </div>
              
              <h2 className="text-2xl font-bold mb-1 bg-linear-to-r from-white to-white/50 bg-clip-text text-transparent">Lohith S</h2>
              <p className="text-accent text-sm font-medium mb-8 tracking-widest uppercase">Lead Developer</p>

              <div className="w-full space-y-4">
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all group">
                  <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400 group-hover:scale-110 transition-transform">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] text-white/40 uppercase font-bold tracking-tighter">Email</p>
                    <p className="text-sm text-white/80">lohith2007s@gmail.com</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all group">
                  <div className="p-2 bg-green-500/20 rounded-lg text-green-400 group-hover:scale-110 transition-transform">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] text-white/40 uppercase font-bold tracking-tighter">Phone</p>
                    <p className="text-sm text-white/80">+91 7338499165</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 w-full">
                <p className="text-xs text-white/30 italic">
                  Nexus AI - A futuristic vision of human-AI collaboration.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AboutModal;
