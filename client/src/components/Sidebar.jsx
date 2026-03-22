import React from 'react';
import { Plus, MessageSquare, Trash2, Github, User } from 'lucide-react';

const Sidebar = ({ sessions, currentSessionId, onNewChat, onSelectSession, onClearHistory }) => {
  return (
    <div className="w-64 h-full glass border-r border-white/10 flex flex-col p-4 z-20 transition-all duration-300">
      <button
        onClick={onNewChat}
        className="flex items-center gap-2 w-full p-3 rounded-xl bg-accent/20 border border-accent/30 hover:bg-accent/30 transition-all mb-6 group"
      >
        <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
        <span className="font-medium text-sm">New Chat</span>
      </button>

      <div className="flex-1 overflow-y-auto scrollbar-hide space-y-2">
        <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider px-2 mb-2">History</h3>
        {sessions.length === 0 ? (
          <p className="px-2 text-sm text-white/30 italic">No recent chats</p>
        ) : (
          sessions.map((session) => (
            <button
              key={session.id}
              onClick={() => onSelectSession(session.id)}
              className={`flex items-center gap-3 w-full p-3 rounded-xl transition-all text-left group ${
                currentSessionId === session.id
                  ? 'bg-white/10 border border-white/20'
                  : 'hover:bg-white/5 border border-transparent'
              }`}
            >
              <MessageSquare className="w-4 h-4 text-white/50" />
              <span className="text-sm truncate flex-1">{session.title || 'Untitled Chat'}</span>
            </button>
          ))
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-white/10 space-y-1">
        <button
          onClick={onClearHistory}
          className="flex items-center gap-2 w-full p-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-400/10 transition-all text-sm"
        >
          <Trash2 className="w-4 h-4" />
          <span>Clear Conversations</span>
        </button>
        <button
          onClick={() => onSelectSession('about')}
          className="flex items-center gap-2 w-full p-2 rounded-lg text-white/40 hover:text-accent hover:bg-accent/10 transition-all text-sm"
        >
          <User className="w-4 h-4" />
          <span>About Developer</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
