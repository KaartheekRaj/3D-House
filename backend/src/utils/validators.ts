import Joi from 'joi';

export const schemas = {
  // Auth Schemas
  loginSchema: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
  }),

  // Student Schemas
  createStudentSchema: Joi.object({
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
    dateOfBirth: Joi.date().required(),
    gender: Joi.string().valid('Male', 'Female', 'Other').required(),
    joiningDate: Joi.date().required(),
    batchId: Joi.string().required(),
    fatherName: Joi.string().required(),
    motherName: Joi.string().required(),
    email: Joi.string().email().required(),
    mobileNumber: Joi.string().pattern(/^[0-9]{10}$/).required(),
    whatsappNumber: Joi.string().pattern(/^[0-9]{10}$/).required(),
    address: Joi.string().optional(),
    city: Joi.string().optional(),
    state: Joi.string().optional(),
    pincode: Joi.string().optional(),
  }),

  updateStudentSchema: Joi.object({
    firstName: Joi.string().optional(),
    lastName: Joi.string().optional(),
    dateOfBirth: Joi.date().optional(),
    gender: Joi.string().valid('Male', 'Female', 'Other').optional(),
    joiningDate: Joi.date().optional(),
    batchId: Joi.string().optional(),
    status: Joi.string().valid('Active', 'Inactive').optional(),
  }),

  // Batch Schemas
  createBatchSchema: Joi.object({
    batchName: Joi.string().required(),
    description: Joi.string().optional(),
    monthlyFee: Joi.number().min(0).required(),
  }),

  // Payment Schemas
  createPaymentSchema: Joi.object({
    studentId: Joi.string().required(),
    parentId: Joi.string().required(),
    amount: Joi.number().min(0).required(),
    paymentMethod: Joi.string().optional(),
  }),

  // Pagination
  paginationSchema: Joi.object({
    page: Joi.number().min(1).default(1),
    limit: Joi.number().min(1).max(100).default(10),
  }),
};

export const validate = (schema: Joi.Schema, data: any) => {
  return schema.validate(data, { abortEarly: false });
};
