"use client";
import { useState } from 'react';
import Navbar from '@/components/Navbar';
import { Send, Sparkles, Briefcase, Bot } from 'lucide-react';

export default function ChatPage() {
  const [jobDescription, setJobDescription] = useState('');
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: string, content: string}[]>([]);

const handleSendMessage = async () => {
    if (!message ) return;

    const userMessage = message;
    const currentJob = jobDescription;

    // 1. Update UI Optimistically
    setChatHistory(prev => [...prev, { role: 'user', content: userMessage }]);
    setMessage('');
    // setIsLoading(true);

    try {
      // 2. API Call to Backend
      const response = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: userMessage, 
          job_description: currentJob,
          thread_id: "user_session_simon" // In a real app, generate a unique ID
        }),
      });

      if (!response.ok) throw new Error("Backend server error");

      const data = await response.json();

      // 3. Update UI with Bot Response
      setChatHistory(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch (error) {
      console.error("Chat Error:", error);
      setChatHistory(prev => [...prev, { 
        role: 'assistant', 
        content: "⚠️ I'm having trouble connecting to my brain. Please make sure the backend server (server.py) is running on port 8000." 
      }]);
    } // finally {
    //   setIsLoading(false);
    // }
  };

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)] transition-colors duration-300">
      <Navbar pageName="AI Career Agent" />
      
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 md:p-8">
        
        {/* --- Left Column: Job Context --- */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[var(--surface)] border border-[var(--glass-border)] rounded-3xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-[var(--primary)] rounded-xl">
                <Briefcase className="w-5 h-5 text-[var(--background)]" />
              </div>
              <h2 className="font-bold text-lg tracking-tight">Job Context</h2>
            </div>
            <textarea
  className="
    w-full h-[500px] p-4
    bg-[var(--background)]
    border border-[var(--glass-border)]
    rounded-2xl
    focus:ring-2 focus:ring-[var(--primary)]
    outline-none transition-all
    text-sm resize-none
    placeholder:text-gray-400
    focus:placeholder:text-gray-500
  "
  placeholder="Paste the job description or requirements here..."
  value={jobDescription}
  onChange={(e) => setJobDescription(e.target.value)}
/>

          </div>
        </div>

        {/* --- Right Column: Smart Chat --- */}
        <div className="lg:col-span-8 flex flex-col h-[calc(100vh-160px)] bg-[var(--surface)] rounded-3xl border border-[var(--glass-border)] overflow-hidden shadow-xl">
          
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-[var(--primary)]">
            {chatHistory.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-60">
                <div className="relative">
                  <div className="absolute inset-0 bg-[var(--primary)] blur-3xl opacity-20 animate-pulse"></div>
                  <Bot className="w-16 h-16 text-[var(--primary)] relative z-10" />
                </div>
                <div className="max-w-xs">
                  <h3 className="text-xl font-bold">Hello, Simon</h3>
                  <p className="text-sm">Enter a job description on the left to start generating tailored documents.</p>
                </div>
              </div>
            )}

            {chatHistory.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2`}>
                <div className={`max-w-[85%] p-5 rounded-2xl shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-[var(--primary)] text-[var(--background)] font-medium rounded-tr-none' 
                    : 'bg-[var(--surface-hover)] border border-[var(--glass-border)] rounded-tl-none'
                }`}>
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{msg.content}</pre>
                </div>
              </div>
            ))}
          </div>

          {/* Input Area */}
          <div className="p-6 bg-[var(--glass-bg)] backdrop-blur-md border-t border-[var(--glass-border)]">
            <div className="relative flex items-center gap-3">
              <input
                type="text"
                className="flex-1 p-4 bg-[var(--background)] border border-[var(--glass-border)] rounded-2xl focus:ring-2 focus:ring-[var(--primary)] outline-none transition-all pr-14"
                placeholder="Write a cover letter / improve my resume..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              />
              <button 
                onClick={handleSendMessage}
                className="p-4 bg-[var(--primary)] text-[var(--background)] rounded-xl hover:shadow-[0_0_20px_-5px_var(--primary)] transition-all active:scale-95"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}