import React from 'react';
import { User, Cpu } from 'lucide-react';
import { motion } from 'framer-motion';

const Message = ({ role, content, timestamp }) => {
  const isUser = role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div className={`flex max-w-[80%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
          isUser ? 'bg-accent/20 border border-accent/40' : 'bg-white/10 border border-white/20'
        }`}>
          {isUser ? <User className="w-4 h-4 text-accent" /> : <Cpu className="w-4 h-4 text-blue-400" />}
        </div>
        
        <div className="flex flex-col gap-1">
          <div className={`px-4 py-3 rounded-2xl glass ${
            isUser 
              ? 'bg-accent/10 border-accent/20 text-white rounded-tr-none' 
              : 'bg-white/5 border-white/10 text-white/90 rounded-tl-none'
          }`}>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{content}</p>
          </div>
          <span className={`text-[10px] text-white/30 px-1 ${isUser ? 'text-right' : 'text-left'}`}>
            {new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default Message;
