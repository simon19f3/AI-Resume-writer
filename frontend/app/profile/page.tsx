"use client";
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import { Save, Plus, X, Award, Briefcase, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

export default function ProfilePage() {
  const [skills, setSkills] = useState<string[]>(['Python', 'Next.js', 'PyTorch']);
  const [experience, setExperience] = useState('Senior Software Engineer: Led development of AI-driven tools...');
  const [newSkill, setNewSkill] = useState('');
  
  // UI States
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSync = async () => {
    setStatus('loading');
    setErrorMessage('');

    try {
      const response = await fetch('http://localhost:8000/profile/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skills: skills,
          experience: experience
        }),
      });

      const data = await response.json();

      if (response.ok && data.status === 'success') {
        setStatus('success');
        // Reset to idle after 3 seconds
        setTimeout(() => setStatus('idle'), 3000);
      } else {
        throw new Error(data.message || "Failed to sync profile");
      }
    } catch (err: any) {
      console.error("Sync Error:", err);
      setStatus('error');
      setErrorMessage(err.message || "Could not connect to the backend server.");
    }
  };

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)] transition-colors duration-300">
      <Navbar pageName="My Profile" />
      
      <div className="max-w-4xl mx-auto p-6 md:p-12 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="text-4xl font-black tracking-tight">Profile Hub</h1>
            <p className="text-[var(--primary)] font-medium opacity-80 uppercase text-xs tracking-widest mt-1">
              Your AI Knowledge Base
            </p>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            <button 
              onClick={handleSync}
              disabled={status === 'loading'}
              className={`
                flex items-center gap-2 px-8 py-3 rounded-2xl font-bold transition-all shadow-lg active:scale-95
                ${status === 'success' ? 'bg-green-500 text-white' : 
                  status === 'error' ? 'bg-red-500 text-white' : 
                  'bg-[var(--primary)] text-[var(--background)] hover:shadow-[0_0_20px_-5px_var(--primary)]'}
                ${status === 'loading' ? 'opacity-70 cursor-not-allowed' : ''}
              `}
            >
              {status === 'loading' ? <Loader2 className="animate-spin" size={18} /> : 
               status === 'success' ? <CheckCircle2 size={18} /> : 
               status === 'error' ? <AlertCircle size={18} /> : <Save size={18} />}
              
              {status === 'loading' ? "Syncing..." : 
               status === 'success' ? "Profile Synced!" : 
               status === 'error' ? "Retry Sync" : "Sync AI Agent"}
            </button>
            {status === 'error' && <span className="text-xs text-red-500 font-medium">{errorMessage}</span>}
          </div>
        </div>

        <div className="grid gap-8">
          {/* --- Skills Section --- */}
          <div className="bg-[var(--surface)] border border-[var(--glass-border)] rounded-3xl p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-[var(--surface-hover)] rounded-lg text-[var(--primary)]">
                <Award size={20} />
              </div>
              <h2 className="text-xl font-bold">Technical Skills</h2>
            </div>
            
            <div className="flex flex-wrap gap-2 mb-6">
              {skills.map(skill => (
                <div key={skill} className="group flex items-center gap-2 px-4 py-2 bg-[var(--background)] border border-[var(--glass-border)] text-sm font-semibold rounded-xl hover:border-[var(--primary)] transition-all">
                  {skill}
                  <button 
                    onClick={() => setSkills(skills.filter(s => s !== skill))}
                    className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-500 transition-opacity"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input 
                type="text" 
                className="flex-1 p-4 bg-[var(--background)] border border-[var(--glass-border)] rounded-2xl outline-none focus:ring-2 focus:ring-[var(--primary)] transition-all"
                placeholder="Add skill (e.g. LangChain)..."
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addSkill()}
              />
              <button 
                onClick={addSkill}
                className="p-4 bg-[var(--surface-hover)] text-[var(--primary)] rounded-2xl hover:bg-[var(--primary)] hover:text-[var(--background)] transition-all active:scale-95"
              >
                <Plus size={24} />
              </button>
            </div>
          </div>

          {/* --- Experience Section --- */}
          <div className="bg-[var(--surface)] border border-[var(--glass-border)] rounded-3xl p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-[var(--surface-hover)] rounded-lg text-[var(--primary)]">
                <Briefcase size={20} />
              </div>
              <h2 className="text-xl font-bold">Experience Logs</h2>
            </div>
            <textarea 
              className="w-full h-48 p-4 bg-[var(--background)] border border-[var(--glass-border)] rounded-2xl outline-none focus:ring-2 focus:ring-[var(--primary)] transition-all resize-none text-sm leading-relaxed"
              placeholder="Detail your professional journey. This text is used by the AI to build your documents..."
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
            />
          </div>
        </div>
      </div>
    </main>
  );
}