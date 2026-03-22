import React, { useState, useRef } from 'react';
import { Send, Sparkles, Loader2 } from 'lucide-react';

const MessageInput = ({ onSend, isLoading }) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSend(input);
      setInput('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      handleSubmit(e);
    }
  };

  const handleChange = (e) => {
    setInput(e.target.value);
    // Auto-resize textarea
    e.target.style.height = 'auto';
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  return (
    <div className="p-4 bg-transparent border-t border-white/5">
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-accent to-blue-600 rounded-2xl blur opacity-20 group-focus-within:opacity-40 transition duration-1000 group-hover:duration-200"></div>
        <div className="relative glass rounded-2xl flex items-end gap-2 p-2 pr-4 transition-all duration-300">
          <textarea
            ref={textareaRef}
            rows="1"
            value={input}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder-white/30 text-sm py-3 px-4 resize-none max-h-48 overflow-y-auto scrollbar-hide"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className={`p-2.5 rounded-xl transition-all duration-300 ${
              input.trim() && !isLoading
                ? 'bg-accent text-white scale-100 shadow-lg shadow-accent/20'
                : 'bg-white/5 text-white/20 scale-95 cursor-not-allowed'
            }`}
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </div>
        <div className="mt-2 flex flex-col items-center gap-1">
            <p className="text-[10px] text-white/20 flex items-center gap-1 uppercase tracking-widest font-semibold">
                <Sparkles className="w-3 h-3" /> Powered by AI
            </p>
            <p className="text-[10px] tracking-tight">
                <span className="text-white/20">Created by </span>
                <span className="font-black bg-linear-to-r from-accent to-blue-400 bg-clip-text text-transparent drop-shadow-[0_0_8px_rgba(59,130,246,0.3)]">Lohith</span>
            </p>
        </div>
      </form>
    </div>
  );
};

export default MessageInput;
