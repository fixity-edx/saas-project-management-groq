import React from "react";
import { CheckCircle2, Clock3, PlayCircle, Sparkles } from "lucide-react";

function StatusPill({ status }){
  const map = {
    pending: "bg-amber-500/15 text-amber-200 border border-amber-500/30",
    in_progress: "bg-indigo-500/15 text-indigo-200 border border-indigo-500/30",
    completed: "bg-emerald-500/15 text-emerald-200 border border-emerald-500/30",
  };
  return <span className={"px-2 py-1 rounded-full text-xs "+(map[status]||"bg-white/10 border border-white/10")}>{status.replace("_"," ")}</span>
}

export default function TaskCard({ task, isAdmin=false, onUpdateStatus, onAssign, onAIRegen }){
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-glass p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-lg font-bold">{task.title}</div>
          <div className="text-xs text-slate-400 mt-1">
            Project: {task.project?.name || "—"} • Assigned: {task.assignedTo?.name || "—"}
          </div>
        </div>
        <StatusPill status={task.status} />
      </div>

      <div className="mt-3 text-sm text-slate-200 whitespace-pre-wrap">
        {task.description || <span className="text-slate-400">No description.</span>}
      </div>

      {task.aiSummary ? (
        <div className="mt-4 rounded-2xl border border-white/10 bg-slate-950/40 p-4">
          <div className="text-xs text-slate-400 inline-flex items-center gap-1"><Sparkles size={14}/> AI Summary</div>
          <div className="text-sm mt-1 text-slate-200 whitespace-pre-wrap">{task.aiSummary}</div>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2 justify-end">
        {!isAdmin ? (
          <>
            <button onClick={() => onUpdateStatus?.(task, "pending")} className="px-3 py-2 rounded-2xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 text-amber-100 inline-flex items-center gap-1">
              <Clock3 size={16}/> Pending
            </button>
            <button onClick={() => onUpdateStatus?.(task, "in_progress")} className="px-3 py-2 rounded-2xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/30 text-indigo-100 inline-flex items-center gap-1">
              <PlayCircle size={16}/> In Progress
            </button>
            <button onClick={() => onUpdateStatus?.(task, "completed")} className="px-3 py-2 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 text-emerald-100 inline-flex items-center gap-1">
              <CheckCircle2 size={16}/> Completed
            </button>
          </>
        ) : (
          <>
            <button onClick={() => onAIRegen?.(task)} className="px-4 py-2 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 font-semibold inline-flex items-center gap-2">
              <Sparkles size={16}/> AI Summarize
            </button>
            <button onClick={() => {
              const email = prompt("Assign to member email:");
              if(email) onAssign?.(task, email);
            }} className="px-4 py-2 rounded-2xl bg-indigo-500 hover:bg-indigo-400 font-semibold">
              Assign Member
            </button>
          </>
        )}
      </div>
    </div>
  );
}
