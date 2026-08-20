import { NextFunction, Request, Response } from 'express';
import { getOAArticleDetail, getOAArticles } from '../services/article.service';
import { sendSuccess } from '../utils/apiResponse';
import { AppError } from '../utils/appError';

export const getArticles = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const offset = Math.max(0, Number.parseInt(req.query.offset as string, 10) || 0);
    const limit = Math.min(10, Math.max(1, Number.parseInt(req.query.limit as string, 10) || 10));

    const data = await getOAArticles(offset, limit);
    return sendSuccess(res, data);
  } catch (error) {
    return next(error);
  }
};

export const getArticleDetail = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const articleId = req.params.id?.trim();
    if (!articleId) {
      throw new AppError('VALIDATION_ERROR', 'Thiếu mã bài viết.', 400);
    }

    const article = await getOAArticleDetail(articleId);
    if (!article) {
      throw new AppError('ARTICLE_NOT_FOUND', 'Không tìm thấy bài viết.', 404);
    }

    return sendSuccess(res, article);
  } catch (error) {
    return next(error);
  }
};
