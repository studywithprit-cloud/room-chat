const Task = require("../models/Task");

function handle(action) {
  return async (req,res) => {
    const userId = req.user?.id;
    if (typeof userId !== "string" || !userId) return res.sendStatus(401);
    try {
      return await action(req, res, userId);
    } catch {
      return res.status(503).json({msg:"Task storage unavailable."});
    }
  };
}

exports.createTask = handle(async (req,res,userId)=>{
  const title = req.body?.title;
  if (typeof title !== "string" || !title.trim() || title.length > 500)
    return res.status(400).json({msg:"Enter a task of 1 to 500 characters."});
  return res.json(await Task.create({userId, title:title.trim()}));
});

exports.getTasks = handle(async (_,res,userId)=>res.json(await Task.find({userId})));

exports.deleteTask = handle(async (req,res,userId)=>{
  const id = req.params.id;
  if (!/^[a-f0-9]{24}$/i.test(id)) return res.sendStatus(400);
  const removed = await Task.findOneAndDelete({_id:id, userId});
  if (!removed) return res.status(404).json({msg:"Task not found."});
  return res.json({msg:"Task deleted"});
});
