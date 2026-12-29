import { NextFunction, Request, Response } from 'express';
import { prisma } from '../server';
import { hashParticipantToken } from '../services/specialTopic.service';
import { sendError } from '../utils/apiResponse';

export const authenticateSpecialTopicParticipant = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authorization = req.get('authorization');
  const token = authorization?.startsWith('Bearer ') ? authorization.slice(7).trim() : '';
  if (!token) {
    return sendError(res, 'SPECIAL_TOPIC_UNAUTHORIZED', 'Phiên tham gia không hợp lệ.', 401);
  }

  try {
    const participant = await prisma.specialTopicParticipant.findUnique({
      where: { accessTokenHash: hashParticipantToken(token) },
      select: { id: true, topicId: true },
    });
    if (!participant) {
      return sendError(res, 'SPECIAL_TOPIC_UNAUTHORIZED', 'Phiên tham gia không hợp lệ.', 401);
    }

    req.specialTopicParticipant = {
      participantId: participant.id,
      topicId: participant.topicId,
    };
    next();
  } catch (error) {
    next(error);
  }
};
