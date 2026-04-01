import Task from "../models/Task.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import { generateTaskDescription, summarizeTaskUpdate } from "../services/groqService.js";
import { sendEmail } from "../services/resendService.js";

export async function listTasks(req, res, next){
  try{
    const filter = (req.user.role === "user") ? { assignedTo: req.user._id } : {};
    const items = await Task.find(filter)
      .populate("project", "name")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });

    res.json(items);
  }catch(err){ next(err); }
}

export async function createTask(req, res, next){
  try{
    const { title, keywords, projectId, assignedEmail } = req.body;

    const project = await Project.findById(projectId);
    if(!project){ res.status(400); throw new Error("Invalid project"); }

    const desc = await generateTaskDescription({ title, keywords });

    let assignedTo = null;
    if(assignedEmail){
      const u = await User.findOne({ email: assignedEmail });
      if(!u){ res.status(400); throw new Error("Assigned user not found"); }
      assignedTo = u._id;
    }

    const task = await Task.create({
      title,
      keywords: keywords || "",
      description: desc,
      project: project._id,
      assignedTo,
      createdBy: req.user._id
    });

    if(assignedEmail){
      await sendEmail({
        to: assignedEmail,
        subject: "New Task Assigned ✅",
        html: `<p>You have a new task: <b>${title}</b></p>`
      }).catch(()=>{});
    }

    res.status(201).json(task);
  }catch(err){ next(err); }
}

export async function assignTask(req, res, next){
  try{
    const { id } = req.params;
    const { assignedEmail } = req.body;

    const task = await Task.findById(id);
    if(!task){ res.status(404); throw new Error("Task not found"); }

    const u = await User.findOne({ email: assignedEmail });
    if(!u){ res.status(400); throw new Error("User not found"); }

    task.assignedTo = u._id;
    await task.save();

    await sendEmail({
      to: assignedEmail,
      subject: "Task Assigned ✅",
      html: `<p>You have been assigned task: <b>${task.title}</b></p>`
    }).catch(()=>{});

    res.json({ message: "Assigned" });
  }catch(err){ next(err); }
}

export async function updateStatus(req, res, next){
  try{
    const { id } = req.params;
    const { status } = req.body;

    const task = await Task.findById(id).populate("assignedTo", "email");
    if(!task){ res.status(404); throw new Error("Task not found"); }

    // only assigned user can update
    if(req.user.role === "user" && String(task.assignedTo?._id) !== String(req.user._id)){
      res.status(403);
      throw new Error("Forbidden: not your task");
    }

    task.status = status;

    // auto AI summary every update
    task.aiSummary = await summarizeTaskUpdate({
      title: task.title,
      status,
      description: task.description
    });

    await task.save();

    res.json(task);
  }catch(err){ next(err); }
}

export async function aiSummarize(req, res, next){
  try{
    const { id } = req.params;
    const task = await Task.findById(id);
    if(!task){ res.status(404); throw new Error("Task not found"); }

    task.aiSummary = await summarizeTaskUpdate({
      title: task.title,
      status: task.status,
      description: task.description
    });

    await task.save();

    res.json({ message: "AI updated" });
  }catch(err){ next(err); }
}
