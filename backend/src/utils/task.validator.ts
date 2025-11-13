import Joi from "joi";

export const taskCreateSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().allow("").optional(),

  status: Joi.string()
    .valid("To Do", "In Progress", "Done")
    .default("To Do"),

  priority: Joi.string().valid("Low", "Medium", "High").default("Medium"),

  dueDate: Joi.date().allow(null).optional(),

  project: Joi.string().required(),

  assignedTo: Joi.string().allow(null).optional(),
});

export const taskUpdateSchema = Joi.object({
  title: Joi.string().optional(),
  description: Joi.string().allow("").optional(),

  status: Joi.string().valid("To Do", "In Progress", "Done").optional(),

  priority: Joi.string().valid("Low", "Medium", "High").optional(),

  dueDate: Joi.date().allow(null).optional(),

  assignedTo: Joi.string().allow(null).optional(),
});
