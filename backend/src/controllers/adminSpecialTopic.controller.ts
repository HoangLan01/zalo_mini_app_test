import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import * as service from '../services/adminSpecialTopic.service';
import { DepartmentColumnMapping } from '../services/departmentWorkbook.service';
import { AppError } from '../utils/appError';
import { sendSuccess } from '../utils/apiResponse';

const importMappingSchema = z.object({
  sheetName: z.string().min(1).max(100),
  nameColumn: z.number().int().min(1),
  codeColumn: z.number().int().min(1).optional(),
  orderColumn: z.number().int().min(1).optional(),
  activeColumn: z.number().int().min(1).optional(),
});

const getImportFile = (req: Request) => {
  if (!req.file) throw new AppError('XLSX_FILE_REQUIRED', 'Vui lòng chọn tệp .xlsx.', 400);
  return req.file.buffer;
};

const getImportMapping = (req: Request): DepartmentColumnMapping => {
  try {
    const raw =
      typeof req.body.mapping === 'string' ? JSON.parse(req.body.mapping) : req.body.mapping;
    const parsed = importMappingSchema.safeParse(raw);
    if (!parsed.success) throw new Error(parsed.error.message);
    return parsed.data;
  } catch {
    throw new AppError('INVALID_XLSX_MAPPING', 'Ánh xạ cột Excel không hợp lệ.', 400);
  }
};

export const getTopics = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await service.getAdminTopics());
  } catch (error) {
    next(error);
  }
};

export const createTopic = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await service.createAdminTopic(req.body), 201);
  } catch (error) {
    next(error);
  }
};

export const updateTopic = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await service.updateAdminTopic(req.params.id, req.body));
  } catch (error) {
    next(error);
  }
};

export const cloneTopic = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await service.cloneAdminTopic(req.params.id), 201);
  } catch (error) {
    next(error);
  }
};

export const publishTopic = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await service.publishAdminTopic(req.params.id));
  } catch (error) {
    next(error);
  }
};

export const closeTopic = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await service.closeAdminTopic(req.params.id));
  } catch (error) {
    next(error);
  }
};

export const openTopic = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await service.openAdminTopicNow(req.params.id));
  } catch (error) {
    next(error);
  }
};

export const archiveTopic = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await service.archiveAdminTopic(req.params.id));
  } catch (error) {
    next(error);
  }
};

export const getQuestions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await service.getAdminQuestions(req.params.id));
  } catch (error) {
    next(error);
  }
};

export const batchSaveQuestions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await service.batchSaveAdminQuestions(req.params.id, req.body));
  } catch (error) {
    next(error);
  }
};

export const getDepartments = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await service.getDepartments());
  } catch (error) {
    next(error);
  }
};

export const createDepartment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await service.createDepartment(req.body), 201);
  } catch (error) {
    next(error);
  }
};

export const updateDepartment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await service.updateDepartment(req.params.id, req.body));
  } catch (error) {
    next(error);
  }
};

export const disableDepartment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await service.disableDepartment(req.params.id));
  } catch (error) {
    next(error);
  }
};

export const inspectImport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await service.inspectDepartmentImport(getImportFile(req)));
  } catch (error) {
    next(error);
  }
};

export const previewImport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(
      res,
      await service.previewDepartmentImport(getImportFile(req), getImportMapping(req))
    );
  } catch (error) {
    next(error);
  }
};

export const commitImport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(
      res,
      await service.commitDepartmentImport(getImportFile(req), getImportMapping(req))
    );
  } catch (error) {
    next(error);
  }
};

export const getResults = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await service.getAdminResults(req.query as any));
  } catch (error) {
    next(error);
  }
};

export const getResultSummary = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await service.getAdminResultSummary(String(req.query.topicId)));
  } catch (error) {
    next(error);
  }
};

export const exportResults = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const output = await service.exportAdminResults(
      String(req.query.topicId),
      req.query.format as 'xlsx' | 'csv'
    );
    res.setHeader('Content-Type', output.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${output.fileName}"`);
    return res.status(200).send(output.buffer);
  } catch (error) {
    next(error);
  }
};

export const anonymizeParticipant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await service.anonymizeParticipant(req.params.id));
  } catch (error) {
    next(error);
  }
};

export const permanentlyDeleteParticipant = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    return sendSuccess(res, await service.permanentlyDeleteParticipant(req.params.id));
  } catch (error) {
    next(error);
  }
};
