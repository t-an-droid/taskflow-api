const Task = require('../models/Task');
const { sendSuccess, sendError } = require('../utils/response');

const getTasks = async (req, res, next) => {
  try {
    const { status, priority, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Admins see all tasks; regular users see only their own
    const filter = req.user.role === 'admin' ? {} : { owner: req.user._id };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate('owner', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Task.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Tasks retrieved', {
      tasks,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

const getTask = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.role !== 'admin') filter.owner = req.user._id;

    const task = await Task.findOne(filter).populate('owner', 'name email');
    if (!task) return sendError(res, 404, 'Task not found');

    return sendSuccess(res, 200, 'Task retrieved', { task });
  } catch (err) {
    next(err);
  }
};

const createTask = async (req, res, next) => {
  try {
    const task = await Task.create({
      ...req.body,
      owner: req.user._id,
    });

    return sendSuccess(res, 201, 'Task created', { task });
  } catch (err) {
    next(err);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.role !== 'admin') filter.owner = req.user._id;

    const task = await Task.findOneAndUpdate(
      filter,
      { $set: req.body },
      { new: true, runValidators: true }
    ).populate('owner', 'name email');

    if (!task) return sendError(res, 404, 'Task not found');

    return sendSuccess(res, 200, 'Task updated', { task });
  } catch (err) {
    next(err);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.role !== 'admin') filter.owner = req.user._id;

    const task = await Task.findOneAndDelete(filter);
    if (!task) return sendError(res, 404, 'Task not found');

    return sendSuccess(res, 200, 'Task deleted');
  } catch (err) {
    next(err);
  }
};

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask };
