import { Router } from 'express';
import { z } from 'zod';
import * as specialTopicController from '../controllers/specialTopic.controller';
import { authenticateSpecialTopicParticipant } from '../middleware/specialTopicAuth.middleware';
import {
  publicContentRateLimiter,
  specialTopicRegistrationIpRateLimiter,
  specialTopicStartIpRateLimiter,
  specialTopicSubmitIpRateLimiter,
  specialTopicSubmitTokenRateLimiter,
} from '../middleware/rateLimit.middleware';
import { validate, validateParams } from '../middleware/validate.middleware';

const router = Router();

const slugParamsSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
});

const attemptParamsSchema = z.object({
  attemptId: z.string().uuid(),
});

const participantSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .refine((value) => !/[<>\u0000-\u001f]/.test(value), 'Họ tên chứa ký tự không hợp lệ'),
  departmentId: z.string().uuid(),
  consentAccepted: z.literal(true),
});

const startAttemptSchema = z.object({
  clientAttemptId: z.string().uuid(),
});

const submitAttemptSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().uuid(),
        selectedOptionId: z.string().uuid(),
      })
    )
    .max(100),
});

router.get('/', publicContentRateLimiter, specialTopicController.getTopics);
router.get('/departments', publicContentRateLimiter, specialTopicController.getDepartments);
router.get(
  '/attempts/:attemptId',
  validateParams(attemptParamsSchema),
  authenticateSpecialTopicParticipant,
  specialTopicController.getAttempt
);
router.get(
  '/attempts/:attemptId/result',
  validateParams(attemptParamsSchema),
  authenticateSpecialTopicParticipant,
  specialTopicController.getResult
);
router.post(
  '/attempts/:attemptId/submit',
  specialTopicSubmitIpRateLimiter,
  specialTopicSubmitTokenRateLimiter,
  validateParams(attemptParamsSchema),
  authenticateSpecialTopicParticipant,
  validate(submitAttemptSchema),
  specialTopicController.submitAttempt
);
router.get(
  '/:slug',
  publicContentRateLimiter,
  validateParams(slugParamsSchema),
  specialTopicController.getTopic
);
router.post(
  '/:slug/participants',
  specialTopicRegistrationIpRateLimiter,
  validateParams(slugParamsSchema),
  validate(participantSchema),
  specialTopicController.registerParticipant
);
router.post(
  '/:slug/attempts',
  specialTopicStartIpRateLimiter,
  validateParams(slugParamsSchema),
  authenticateSpecialTopicParticipant,
  validate(startAttemptSchema),
  specialTopicController.startAttempt
);

export default router;
