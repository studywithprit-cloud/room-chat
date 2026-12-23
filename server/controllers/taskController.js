const Task = require("../models/Task");

// Create task
exports.createTask = async (req, res) => {
  const { title } = req.body;

  const task = await Task.create({
    userId: req.user.id,
    title,
  });

  res.json(task);
};

// Get all tasks
exports.getTasks = async (req, res) => {
  const tasks = await Task.find({ userId: req.user.id });
  res.json(tasks);
};

// Delete task
exports.deleteTask = async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.json({ msg: "Task deleted" });
};