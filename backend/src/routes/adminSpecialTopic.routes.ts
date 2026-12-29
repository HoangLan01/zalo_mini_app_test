import path from 'path';
import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import * as controller from '../controllers/adminSpecialTopic.controller';
import { auditAdminMutation } from '../middleware/adminAudit.middleware';
import { authenticateAdmin, requireAdmin, requireSuperAdmin } from '../middleware/auth.middleware';
import { verifyAdminOrigin } from '../middleware/csrf.middleware';
import { validate, validateParams, validateQuery } from '../middleware/validate.middleware';
import { AppError } from '../utils/appError';

const router = Router();

const idParams = z.object({ id: z.string().uuid() });
const nullableDate = z.preprocess(
  (value) => (value === '' || value === null ? null : value),
  z.coerce.date().nullable().optional()
);
const topicSchema = z.object({
  title: z.string().trim().min(1).max(255),
  slug: z
    .string()
    .trim()
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  description: z.string().max(5000).nullable().optional(),
  order: z.number().int().min(0).optional(),
  allowRetake: z.boolean().optional(),
  timeLimitSeconds: z.number().int().min(30).max(86400).nullable().optional(),
  opensAt: nullableDate,
  closesAt: nullableDate,
});
const optionSchema = z.object({
  content: z.string().trim().min(1).max(1000),
  order: z.number().int().min(0).optional(),
  isCorrect: z.boolean(),
});
const batchQuestionsSchema = z.object({
  questions: z
    .array(
      z.object({
        id: z.string().optional(),
        content: z.string().trim().min(1).max(5000),
        points: z.number().int().min(1).max(1000),
        order: z.number().int().min(0).optional(),
        explanation: z.string().max(5000).nullable().optional(),
        options: z.array(optionSchema).min(2).max(10),
      })
    )
    .min(1)
    .max(100),
  deletedIds: z.array(z.string().uuid()).max(100).default([]),
});
const departmentSchema = z.object({
  code: z.string().trim().max(50).nullable().optional(),
  name: z.string().trim().min(1).max(255),
  order: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});
const resultsQuery = z.object({
  topicId: z.string().uuid(),
  departmentId: z.string().uuid().optional(),
  status: z.enum(['IN_PROGRESS', 'SUBMITTED', 'EXPIRED']).optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});
const summaryQuery = z.object({ topicId: z.string().uuid() });
const exportQuery = z.object({
  topicId: z.string().uuid(),
  format: z.enum(['xlsx', 'csv']).default('xlsx'),
});

const workbookUpload = multer({
  storage: multer.memoryStorage(),
  limits: { files: 1, fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (path.extname(file.originalname).toLowerCase() !== '.xlsx') {
      callback(new AppError('INVALID_XLSX_FILE', 'Chỉ chấp nhận tệp .xlsx.', 400));
      return;
    }
    callback(null, true);
  },
});

router.use(authenticateAdmin, requireAdmin, verifyAdminOrigin, auditAdminMutation);

router.get('/topics', controller.getTopics);
router.post('/topics', validate(topicSchema), controller.createTopic);
router.patch(
  '/topics/:id',
  validateParams(idParams),
  validate(topicSchema.partial()),
  controller.updateTopic
);
router.post('/topics/:id/clone', validateParams(idParams), controller.cloneTopic);
router.post('/topics/:id/publish', validateParams(idParams), controller.publishTopic);
router.post('/topics/:id/open', validateParams(idParams), controller.openTopic);
router.post('/topics/:id/close', validateParams(idParams), controller.closeTopic);
router.delete('/topics/:id', validateParams(idParams), controller.archiveTopic);
router.get('/topics/:id/questions', validateParams(idParams), controller.getQuestions);
router.post(
  '/topics/:id/questions/batch',
  validateParams(idParams),
  validate(batchQuestionsSchema),
  controller.batchSaveQuestions
);

router.get('/departments', controller.getDepartments);
router.post('/departments', validate(departmentSchema), controller.createDepartment);
router.patch(
  '/departments/:id',
  validateParams(idParams),
  validate(departmentSchema),
  controller.updateDepartment
);
router.delete('/departments/:id', validateParams(idParams), controller.disableDepartment);
router.post('/departments/import/inspect', workbookUpload.single('file'), controller.inspectImport);
router.post('/departments/import/preview', workbookUpload.single('file'), controller.previewImport);
router.post('/departments/import/commit', workbookUpload.single('file'), controller.commitImport);

router.get('/results', validateQuery(resultsQuery), controller.getResults);
router.get('/results/summary', validateQuery(summaryQuery), controller.getResultSummary);
router.get('/results/export', validateQuery(exportQuery), controller.exportResults);
router.post(
  '/participants/:id/anonymize',
  validateParams(idParams),
  requireSuperAdmin,
  controller.anonymizeParticipant
);
router.delete(
  '/participants/:id/permanent',
  validateParams(idParams),
  requireSuperAdmin,
  controller.permanentlyDeleteParticipant
);

export default router;
