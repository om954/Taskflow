import Joi from "joi";

/* ✅ User Register Validation */
export const registerSchema = Joi.object({
  name: Joi.string().min(2).required().messages({
    "string.empty": "Name is required",
  }),
  email: Joi.string().email().required().messages({
    "string.email": "Valid email is required",
  }),
  password: Joi.string().min(6).required().messages({
    "string.min": "Password must be at least 6 characters",
  }),
});

/* ✅ User Login Validation */
export const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    "string.email": "Valid email is required",
  }),
  password: Joi.string().required().messages({
    "string.empty": "Password is required",
  }),
});

/* ✅ Project Create/Update Validation */
// export const projectSchema = Joi.object({
//   name: Joi.string().required(),
//   description: Joi.string().allow("", null),
//   status: Joi.string().valid("Active", "Completed", "On Hold"),
//   startDate: Joi.date().allow(null).optional(),
//   endDate: Joi.date().allow(null).optional(),
// });

export const projectSchema = Joi.object({
    name: Joi.string().min(2).max(100).required().messages({
      "string.empty": "Project name is required",
      "string.min": "Project name must be at least 2 characters",
    }),
  
    description: Joi.string().allow("", null).max(500).messages({
      "string.max": "Description must be under 500 characters",
    }),
  
    status: Joi.string()
      .valid("Active", "Completed", "On Hold")
      .default("Active")
      .messages({
        "any.only": "Status must be Active, Completed or On Hold",
      }),
  
    startDate: Joi.date().optional().allow("", null).messages({
      "date.base": "Start date must be a valid date",
    }),
  
    endDate: Joi.date().optional().allow("", null).messages({
      "date.base": "End date must be a valid date",
    }),
  });

/* ✅ Invitation Validation */
export const inviteSchema = Joi.object({
  userId: Joi.string().required(),
});
