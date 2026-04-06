"use client";

import { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "assistant" | "system";
  content: string;
  actions?: { id: string; type: string; service: string; description: string; status: string; requiresStepUp?: boolean }[];
}

export default function DashboardClient({ userEmail }: { userEmail: string }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "system", content: "Welcome to AgentGuard! I can help manage your GitHub repos and calendar — all secured by Auth0 Token Vault. Try: 'Show my open PRs' or 'What meetings do I have today?'" },
  ]);
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "permissions" | "audit">("chat");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isProcessing) return;
    const msg = input.trim();
    setInput("");
    setMessages(p => [...p, { role: "user", content: msg }]);
    setIsProcessing(true);
    try {
      const res = await fetch("/api/agent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: msg }) });
      const data = await res.json();
      setMessages(p => [...p, { role: "assistant", content: data.response, actions: data.actions }]);
    } catch {
      setMessages(p => [...p, { role: "assistant", content: "Something went wrong. Please try again." }]);
    }
    setIsProcessing(false);
  };

  return (
    <div className="flex h-screen">
      <aside className="w-64 border-r border-gray-800 bg-gray-900/50 flex flex-col">
        <div className="p-4 border-b border-gray-800">
          <h1 className="text-lg font-bold">Agent<span className="text-emerald-400">Guard</span></h1>
          <p className="text-xs text-gray-500 mt-1">{userEmail}</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {(["chat", "permissions", "audit"] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === tab ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "text-gray-400 hover:text-gray-200 hover:bg-gray-800"}`}>
              {tab === "chat" ? "💬 Agent Chat" : tab === "permissions" ? "🔐 Permissions" : "📋 Audit Log"}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-800 space-y-1">
          <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Connected</p>
          <div className="flex items-center gap-2 py-1 text-sm"><span>🐙</span><span>GitHub</span><span className="ml-auto w-2 h-2 rounded-full bg-emerald-400" /></div>
          <div className="flex items-center gap-2 py-1 text-sm"><span>📅</span><span>Google Calendar</span><span className="ml-auto w-2 h-2 rounded-full bg-emerald-400" /></div>
        </div>
        <div className="p-4 border-t border-gray-800"><a href="/auth/logout" className="text-xs text-gray-500 hover:text-gray-300">Sign out</a></div>
      </aside>

      <main className="flex-1 flex flex-col">
        {activeTab === "chat" && (
          <>
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[70%] rounded-2xl px-4 py-3 ${m.role === "user" ? "bg-emerald-500 text-white" : "bg-gray-800 text-gray-200"}`}>
                    <p className="text-sm whitespace-pre-wrap">{m.content}</p>
                    {m.actions?.map(a => (
                      <div key={a.id} className={`mt-2 border rounded-lg p-2 text-xs ${a.type === "destructive" ? "border-red-500/30 bg-red-500/5" : "border-gray-700 bg-gray-900/50"}`}>
                        <div className="flex justify-between"><span>{a.description}</span><span className={`px-1.5 py-0.5 rounded ${a.status === "executed" ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"}`}>{a.status}</span></div>
                        {a.requiresStepUp && <p className="mt-1 text-amber-400">🔐 Step-up auth required</p>}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {isProcessing && <div className="flex justify-start"><div className="bg-gray-800 rounded-2xl px-4 py-3 flex gap-1"><span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" /><span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{animationDelay:"150ms"}} /><span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{animationDelay:"300ms"}} /></div></div>}
              <div ref={endRef} />
            </div>
            <div className="border-t border-gray-800 p-4">
              <div className="flex gap-2 max-w-3xl mx-auto">
                <input type="text" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSend()}
                  placeholder="Ask your agent... (e.g., 'Show my open PRs')"
                  className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 placeholder-gray-500" />
                <button onClick={handleSend} disabled={isProcessing}
                  className="px-4 py-3 bg-emerald-500 text-white rounded-xl font-medium hover:bg-emerald-400 disabled:opacity-50 transition-colors">Send</button>
              </div>
            </div>
          </>
        )}
        {activeTab === "permissions" && (
          <div className="p-6 space-y-6 overflow-y-auto">
            <h2 className="text-2xl font-bold">Permission Dashboard</h2>
            <p className="text-gray-400">All tokens managed by Auth0 Token Vault — credentials never touch this app.</p>
            {[{name:"GitHub",icon:"🐙",scopes:["repo:read","issues:write","pull_requests:read"]},{name:"Google Calendar",icon:"📅",scopes:["calendar:read","calendar:write"]}].map(s => (
              <div key={s.name} className="border border-gray-800 rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-3"><span className="text-2xl">{s.icon}</span><h3 className="font-semibold text-lg">{s.name}</h3><span className="ml-auto px-3 py-1 rounded-full text-xs bg-emerald-500/10 text-emerald-400">Connected</span></div>
                <div className="flex flex-wrap gap-2">{s.scopes.map(sc => <span key={sc} className={`px-2 py-1 rounded text-xs font-mono ${sc.includes("write") ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" : "bg-blue-500/10 text-blue-400 border border-blue-500/20"}`}>{sc}</span>)}</div>
              </div>
            ))}
            <div className="border border-amber-500/20 bg-amber-500/5 rounded-xl p-4 flex gap-3">
              <span className="text-xl">⚠️</span>
              <div><h4 className="font-semibold text-amber-400">Step-Up Authentication</h4><p className="text-sm text-gray-400 mt-1">Destructive actions (merge, delete, modify calendar) require re-authentication.</p></div>
            </div>
          </div>
        )}
        {activeTab === "audit" && (
          <div className="p-6 space-y-6 overflow-y-auto">
            <h2 className="text-2xl font-bold">Audit Log</h2>
            <div className="border border-gray-800 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead><tr className="bg-gray-900 text-gray-400"><th className="px-4 py-3 text-left">Time</th><th className="px-4 py-3 text-left">Action</th><th className="px-4 py-3 text-left">Service</th><th className="px-4 py-3 text-left">Type</th></tr></thead>
                <tbody>
                  {[{t:"07:52",a:"Listed open PRs",s:"GitHub",type:"read"},{t:"07:51",a:"Read calendar events",s:"Google",type:"read"},{t:"07:48",a:"Fetched repo metadata",s:"GitHub",type:"read"}].map((e,i) => (
                    <tr key={i} className="border-t border-gray-800"><td className="px-4 py-3 text-gray-500 font-mono text-xs">{e.t}</td><td className="px-4 py-3">{e.a}</td><td className="px-4 py-3 text-gray-400">{e.s}</td><td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs ${e.type==="read"?"bg-blue-500/10 text-blue-400":"bg-amber-500/10 text-amber-400"}`}>{e.type}</span></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
