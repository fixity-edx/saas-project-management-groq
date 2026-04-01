import React, { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { clearToken, getUser } from "../lib/auth";
import Button from "../components/Button";
import Input from "../components/Input";
import Textarea from "../components/Textarea";
import Toast from "../components/Toast";
import TaskCard from "../components/TaskCard";
import { LogOut, Plus, Search, Sparkles, FolderKanban } from "lucide-react";

function GlassBG(){
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute -top-32 -left-32 h-[420px] w-[420px] rounded-full bg-indigo-600/30 blur-3xl" />
      <div className="absolute top-40 -right-24 h-[360px] w-[360px] rounded-full bg-fuchsia-600/20 blur-3xl" />
      <div className="absolute -bottom-40 left-1/3 h-[480px] w-[480px] rounded-full bg-cyan-500/20 blur-3xl" />
    </div>
  )
}

function Modal({ open, title, children, onClose }){
  if(!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-2xl rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-glass overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="text-lg font-semibold">{title}</div>
          <button onClick={onClose} className="text-slate-300 hover:text-white">✕</button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

export default function Dashboard(){
  const user = getUser();
  const isAdmin = user?.role === "admin";

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [toast, setToast] = useState(null);
  const notify = (title, message="") => {
    setToast({ title, message });
    setTimeout(() => setToast(null), 3200);
  };

  const [search, setSearch] = useState("");
  const filteredTasks = useMemo(() => {
    if(!search.trim()) return tasks;
    const q = search.toLowerCase();
    return tasks.filter(t =>
      t.title.toLowerCase().includes(q) ||
      (t.project?.name || "").toLowerCase().includes(q) ||
      (t.assignedTo?.email || "").toLowerCase().includes(q) ||
      t.status.toLowerCase().includes(q)
    );
  }, [tasks, search]);

  const fetchAll = async () => {
    try{
      setLoading(true);
      const [p, t] = await Promise.all([
        api.get("/projects"),
        api.get("/tasks")
      ]);
      setProjects(p.data);
      setTasks(t.data);
    }catch(err){
      notify("Error", err?.response?.data?.message || err.message);
    }finally{
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const logout = async () => {
    try{ await api.post("/auth/logout", {}); }catch{}
    clearToken();
    window.location.href = "/login";
  };

  // Admin create project/task
  const [openProject, setOpenProject] = useState(false);
  const [projectName, setProjectName] = useState("");

  const createProject = async (e) => {
    e.preventDefault();
    try{
      await api.post("/projects", { name: projectName });
      notify("Created", "Project created.");
      setOpenProject(false);
      setProjectName("");
      fetchAll();
    }catch(err){
      notify("Error", err?.response?.data?.message || err.message);
    }
  };

  const [openTask, setOpenTask] = useState(false);
  const [taskForm, setTaskForm] = useState({ title:"", keywords:"", projectId:"", assignedEmail:"" });

  const createTask = async (e) => {
    e.preventDefault();
    try{
      await api.post("/tasks", taskForm);
      notify("Created", "Task created with AI description.");
      setOpenTask(false);
      setTaskForm({ title:"", keywords:"", projectId:"", assignedEmail:"" });
      fetchAll();
    }catch(err){
      notify("Error", err?.response?.data?.message || err.message);
    }
  };

  // user update status
  const updateStatus = async (task, status) => {
    try{
      await api.put(`/tasks/${task._id}/status`, { status });
      notify("Updated", "Status updated.");
      fetchAll();
    }catch(err){
      notify("Error", err?.response?.data?.message || err.message);
    }
  };

  // admin assign and ai
  const assignMember = async (task, email) => {
    try{
      await api.put(`/tasks/${task._id}/assign`, { assignedEmail: email });
      notify("Assigned", "Member assigned.");
      fetchAll();
    }catch(err){
      notify("Error", err?.response?.data?.message || err.message);
    }
  };

  const aiSummarize = async (task) => {
    try{
      notify("AI Running...", "Groq summarizing update.");
      await api.post(`/tasks/${task._id}/ai-summarize`, {});
      fetchAll();
      notify("Done", "AI summary updated.");
    }catch(err){
      notify("Error", err?.response?.data?.message || err.message);
    }
  };

  return (
    <div className="min-h-screen">
      <GlassBG />

      <div className="relative max-w-6xl mx-auto px-4 py-10">
        <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-glass p-6 md:p-8">
          <div className="flex items-start justify-between gap-4 flex-col md:flex-row">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-sm text-slate-200">
                <Sparkles size={16} />
                SaaS Project Manager
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold mt-3 tracking-tight">
                Mini Jira / Trello Tool
              </h1>
              <p className="text-slate-300 mt-2">
                Logged in as <span className="font-semibold">{user?.name}</span> ({user?.role})
              </p>
            </div>

            <div className="flex gap-2 flex-wrap">
              {isAdmin ? (
                <>
                  <Button onClick={() => setOpenProject(true)}><FolderKanban size={18}/> New Project</Button>
                  <Button onClick={() => setOpenTask(true)}><Plus size={18}/> New Task</Button>
                </>
              ) : null}
              <Button variant="secondary" onClick={logout}><LogOut size={18}/> Logout</Button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <div className="relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tasks by title/project/member/status..."
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/40 pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/60"
                />
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-sm text-slate-200">
              Projects: <b>{projects.length}</b> • Tasks: <b>{tasks.length}</b>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4">
          {loading ? <div className="text-slate-300">Loading…</div> : null}
          {filteredTasks.length === 0 ? <div className="text-slate-400">No tasks found.</div> : null}

          {filteredTasks.map(task => (
            <TaskCard
              key={task._id}
              task={task}
              isAdmin={isAdmin}
              onUpdateStatus={updateStatus}
              onAssign={assignMember}
              onAIRegen={aiSummarize}
            />
          ))}
        </div>

        <div className="text-center text-xs text-slate-500 mt-10">
          AI: Task description generated at create. Summary generated on updates.
        </div>
      </div>

      {/* Create Project */}
      <Modal open={openProject} title="Create Project (Admin)" onClose={() => setOpenProject(false)}>
        <form onSubmit={createProject} className="grid gap-4">
          <Input label="Project Name" required value={projectName} onChange={(e)=>setProjectName(e.target.value)} placeholder="Website Revamp" />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={()=>setOpenProject(false)}>Cancel</Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </Modal>

      {/* Create Task */}
      <Modal open={openTask} title="Create Task (Admin)" onClose={() => setOpenTask(false)}>
        <form onSubmit={createTask} className="grid gap-4">
          <Input label="Task Title" required value={taskForm.title} onChange={(e)=>setTaskForm(f=>({...f,title:e.target.value}))} placeholder="Implement login module" />
          <Input label="Keywords (for AI description)" value={taskForm.keywords} onChange={(e)=>setTaskForm(f=>({...f,keywords:e.target.value}))} placeholder="jwt, bcrypt, login, validation" />
          <label className="block">
            <div className="text-sm text-slate-300 mb-1">Project</div>
            <select
              required
              value={taskForm.projectId}
              onChange={(e)=>setTaskForm(f=>({...f,projectId:e.target.value}))}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/60"
            >
              <option value="" disabled>Select project</option>
              {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          </label>
          <Input label="Assign to Member Email (optional)" value={taskForm.assignedEmail} onChange={(e)=>setTaskForm(f=>({...f,assignedEmail:e.target.value}))} placeholder="member@example.com" />

          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="secondary" onClick={()=>setOpenTask(false)}>Cancel</Button>
            <Button type="submit">Create Task</Button>
          </div>
        </form>
      </Modal>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
