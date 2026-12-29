import { NextFunction, Request, Response } from 'express';
import * as specialTopicService from '../services/specialTopic.service';
import { sendSuccess } from '../utils/apiResponse';

export const getTopics = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await specialTopicService.getPublicTopics());
  } catch (error) {
    next(error);
  }
};

export const getTopic = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await specialTopicService.getPublicTopic(req.params.slug));
  } catch (error) {
    next(error);
  }
};

export const getDepartments = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await specialTopicService.getActiveDepartments());
  } catch (error) {
    next(error);
  }
};

export const registerParticipant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(
      res,
      await specialTopicService.registerParticipant(req.params.slug, req.body),
      201
    );
  } catch (error) {
    next(error);
  }
};

export const startAttempt = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(
      res,
      await specialTopicService.startAttempt(
        req.params.slug,
        req.specialTopicParticipant!.participantId,
        req.specialTopicParticipant!.topicId,
        req.body.clientAttemptId
      ),
      201
    );
  } catch (error) {
    next(error);
  }
};

export const submitAttempt = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(
      res,
      await specialTopicService.submitAttempt(
        req.params.attemptId,
        req.specialTopicParticipant!.participantId,
        req.body
      )
    );
  } catch (error) {
    next(error);
  }
};

export const getAttempt = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(
      res,
      await specialTopicService.getAttempt(
        req.params.attemptId,
        req.specialTopicParticipant!.participantId
      )
    );
  } catch (error) {
    next(error);
  }
};

export const getResult = async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(
      res,
      await specialTopicService.getResult(
        req.params.attemptId,
        req.specialTopicParticipant!.participantId
      )
    );
  } catch (error) {
    next(error);
  }
};
