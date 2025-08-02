import type { Request, Response, NextFunction } from "express"
import * as Joi from "joi"

export const validateBody = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body)
    if (error) {
      return res.status(400).json({
        error: "Validation error",
        details: error.details.map((d) => d.message),
      })
    }
    next()
  }
}

export const validateParams = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.params)
    if (error) {
      return res.status(400).json({
        error: "Validation error",
        details: error.details.map((d) => d.message),
      })
    }
    next()
  }
}

// Common validation schemas
export const schemas = {
  ticketCreate: Joi.object({
    subject: Joi.string().min(3).max(200).required(),
    description: Joi.string().min(10).max(5000).required(),
    category: Joi.string().required(),
    priority: Joi.string().valid("low", "medium", "high").default("medium"),
    attachments: Joi.array().items(Joi.string().uri()).optional(),
  }),

  ticketStatusUpdate: Joi.object({
    status: Joi.string().valid("open", "in-progress", "resolved", "closed").required(),
  }),

  commentCreate: Joi.object({
    content: Joi.string().min(1).max(2000).required(),
  }),

  categoryCreate: Joi.object({
    name: Joi.string().min(2).max(50).required(),
    description: Joi.string().max(200).optional(),
    color: Joi.string()
      .pattern(/^#[0-9A-F]{6}$/i)
      .default("#3B82F6"),
  }),

  userRoleUpdate: Joi.object({
    role: Joi.string().valid("user", "agent", "admin").required(),
  }),

  idParam: Joi.object({
    id: Joi.string().required(),
  }),
}
