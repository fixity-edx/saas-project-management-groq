import Project from "../models/Project.js";

export async function listProjects(req, res, next){
  try{
    const items = await Project.find({}).sort({ createdAt: -1 });
    res.json(items);
  }catch(err){ next(err); }
}

export async function createProject(req, res, next){
  try{
    const { name } = req.body;
    const item = await Project.create({ name, createdBy: req.user._id });
    res.status(201).json(item);
  }catch(err){ next(err); }
}
