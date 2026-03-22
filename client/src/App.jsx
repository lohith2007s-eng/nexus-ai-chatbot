import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Message from './components/Message';
import MessageInput from './components/MessageInput';
import AboutModal from './components/AboutModal';
import { v4 as uuidv4 } from 'uuid';
import { Sparkles, Bot, Clock, User } from 'lucide-react';

const App = () => {
  const [sessions, setSessions] = useState(() => {
    const saved = localStorage.getItem('chat_sessions');
    return saved ? JSON.parse(saved) : [];
  });
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [typedTitle, setTypedTitle] = useState('');
  const scrollRef = useRef(null);

  // Initialize current session if empty
  useEffect(() => {
    if (sessions.length > 0 && !currentSessionId) {
      setCurrentSessionId(sessions[0].id);
    }
  }, [sessions, currentSessionId]);

  // Persist sessions to LocalStorage
  useEffect(() => {
    localStorage.setItem('chat_sessions', JSON.stringify(sessions));
  }, [sessions]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [sessions, currentSessionId, isLoading]);

  const currentSession = sessions.find((s) => s.id === currentSessionId);
  const messages = currentSession?.messages || [];

  const handleNewChat = () => {
    const newSession = {
      id: uuidv4(),
      title: 'New Conversation',
      messages: [],
      timestamp: Date.now(),
    };
    setSessions([newSession, ...sessions]);
    setCurrentSessionId(newSession.id);
  };

  const handleSelectSession = (id) => {
    if (id === 'about') {
      setIsAboutOpen(true);
      return;
    }
    setCurrentSessionId(id);
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear all conversations?')) {
      setSessions([]);
      setCurrentSessionId(null);
      localStorage.removeItem('chat_sessions');
    }
  };

  const updateSessionMessages = (sessionId, newMessages) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, messages: newMessages } : s))
    );
  };

  const updateSessionTitle = (sessionId, firstMessage) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id === sessionId && s.title === 'New Conversation') {
          return { ...s, title: firstMessage.length > 30 ? firstMessage.substring(0, 30) + '...' : firstMessage };
        }
        return s;
      })
    );
  };

  const handleSend = async (content) => {
    let activeSessionId = currentSessionId;
    
    // Create new session if none exists
    if (!activeSessionId) {
      const newId = uuidv4();
      const newSession = {
        id: newId,
        title: content.substring(0, 30),
        messages: [],
        timestamp: Date.now(),
      };
      setSessions([newSession]);
      setCurrentSessionId(newId);
      activeSessionId = newId;
    }

    const userMessage = { id: uuidv4(), role: 'user', content, timestamp: Date.now() };
    const updatedMessages = [...(sessions.find(s => s.id === activeSessionId)?.messages || []), userMessage];
    
    updateSessionMessages(activeSessionId, updatedMessages);
    updateSessionTitle(activeSessionId, content);
    setIsLoading(true);

    try {
      const apiUrl = import.meta.env.PROD ? '/api/chat' : 'http://localhost:5000/api/chat';
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updatedMessages.map(({ role, content }) => ({ role, content })) }),
      });

      if (!response.ok) throw new Error('API request failed');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantContent = '';
      const assistantId = uuidv4();

      // Add a placeholder message for the assistant
      const initialAssistantMessage = { 
        id: assistantId, 
        role: 'assistant', 
        content: '', 
        timestamp: Date.now() 
      };
      
      let finalMessages = [...updatedMessages, initialAssistantMessage];
      updateSessionMessages(activeSessionId, finalMessages);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.replace('data: ', '');
            if (dataStr === '[DONE]') break;
            
            try {
              const { content: delta } = JSON.parse(dataStr);
              assistantContent += delta;
              
              // Update state with partial content
              setSessions(prev => prev.map(s => {
                if (s.id === activeSessionId) {
                  return {
                    ...s,
                    messages: s.messages.map(m => 
                      m.id === assistantId ? { ...m, content: assistantContent } : m
                    )
                  };
                }
                return s;
              }));
            } catch (e) {
              // Ignore parse errors for partial chunks
            }
          }
        }
      }
    } catch (error) {
      console.error('Chat Error:', error);
      const errorMessage = { 
        id: uuidv4(), 
        role: 'assistant', 
        content: 'Sorry, I encountered an error connecting to the AI. Please make sure the backend is running and your API key is set.', 
        timestamp: Date.now() 
      };
      setSessions(prev => prev.map(s => 
        s.id === activeSessionId ? { ...s, messages: [...s.messages, errorMessage] } : s
      ));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-screen bg-[#0a0a0a] text-white overflow-hidden font-sans selection:bg-accent/40">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent/10 rounded-full blur-[120px] animate-pulse-slow"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-900/10 rounded-full blur-[120px] delay-1000 animate-pulse-slow"></div>
      </div>

      <Sidebar
        sessions={sessions}
        currentSessionId={currentSessionId}
        onNewChat={handleNewChat}
        onSelectSession={handleSelectSession}
        onClearHistory={handleClearHistory}
      />

      <div className="flex-1 flex flex-col relative z-10 glass-gradient border-l border-white/5">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-8 border-b border-white/5 glass z-30">
          <div className="flex items-center gap-3">
             <div className="p-1.5 bg-accent/20 border border-accent/40 rounded-lg">
                <Bot className="w-5 h-5 text-accent" />
             </div>
             <h1 className="text-sm font-bold tracking-tight bg-gradient-to-r from-white to-white/50 bg-clip-text text-transparent">
                NEXUS AI <span className="text-[10px] bg-accent/20 text-accent px-2 py-0.5 rounded-full ml-2">BETA</span>
             </h1>
          </div>
          <div className="flex items-center gap-4 text-white/40 text-xs">
             <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>Last updated: {new Date().toLocaleDateString()}</span>
             </div>
          </div>
        </header>

        {/* Chat Area */}
        <main 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 md:p-8 space-y-2 scrollbar-hide"
        >
          <div className="max-w-4xl mx-auto py-8">
            {messages.length === 0 ? (
              <div className="h-[60vh] flex flex-col items-center justify-center text-center animate-fade-in">
                 <div className="w-20 h-20 bg-accent/10 rounded-3xl flex items-center justify-center mb-6 border border-accent/20 shadow-2xl shadow-accent/20 animate-bounce-subtle">
                    <Sparkles className="w-10 h-10 text-accent" />
                 </div>
                 <h2 className="text-3xl font-bold mb-4 bg-gradient-to-b from-white to-white/40 bg-clip-text text-transparent">How can I help you today?</h2>
                 <p className="text-white/40 text-sm max-w-md leading-relaxed">
                    Nexus is your futuristic AI companion, ready to assist with coding, creative writing, or exploring new ideas.
                 </p>
                 <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl px-4">
                    {[
                        "Explain quantum computing in simple terms",
                        "Write a React hook for local storage",
                        "Design a minimalist landing page UI",
                        "Help me debug a Node.js streaming issue"
                    ].map((suggestion, i) => (
                        <button 
                            key={i}
                            onClick={() => handleSend(suggestion)}
                            className="p-4 rounded-2xl glass hover:bg-white/10 transition-all text-left text-sm text-white/60 hover:text-white border border-white/5 hover:border-white/20 active:scale-95 duration-200"
                        >
                            "{suggestion}"
                        </button>
                    ))}
                 </div>
              </div>
            ) : (
              messages.map((msg) => (
                <Message key={msg.id} {...msg} />
              ))
            )}
            {isLoading && !messages[messages.length - 1]?.content && (
                <div className="flex justify-start mb-6 animate-fade-in">
                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
                        <Bot className="w-4 h-4 text-blue-400 animate-pulse" />
                    </div>
                    <div className="ml-3 px-4 py-3 rounded-2xl glass rounded-tl-none flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                </div>
            )}
          </div>
        </main>

        {/* Input Area */}
        <MessageInput onSend={handleSend} isLoading={isLoading} />
      </div>

      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />
    </div>
  );
};

export default App;
