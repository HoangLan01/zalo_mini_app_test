import { randomBytes } from 'crypto';
import ExcelJS from 'exceljs';
import { Prisma, SpecialTopicStatus } from '@prisma/client';
import { prisma } from '../server';
import {
  clearSpecialTopicScoringCache,
  hashParticipantToken,
  normalizeLookupText,
} from './specialTopic.service';
import {
  DepartmentColumnMapping,
  inspectDepartmentWorkbook,
  parseDepartmentWorkbook,
} from './departmentWorkbook.service';
import { AppError } from '../utils/appError';

type TopicInput = {
  title: string;
  slug?: string;
  description?: string | null;
  order?: number;
  allowRetake?: boolean;
  timeLimitSeconds?: number | null;
  opensAt?: Date | null;
  closesAt?: Date | null;
};

type QuestionInput = {
  id?: string;
  content: string;
  points: number;
  order?: number;
  explanation?: string | null;
  options: Array<{ content: string; order?: number; isCorrect: boolean }>;
};

type DepartmentInput = {
  code?: string | null;
  name: string;
  order?: number;
  isActive?: boolean;
};

type ResultQuery = {
  topicId: string;
  departmentId?: string;
  status?: 'IN_PROGRESS' | 'SUBMITTED' | 'EXPIRED';
  search?: string;
  page: number;
  limit: number;
};

const slugify = (value: string) =>
  value
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);

const normalizeCode = (value?: string | null) => {
  const normalized = value?.trim().replace(/\s+/g, ' ').toUpperCase();
  return normalized || null;
};

const assertDraftTopic = async (id: string) => {
  const topic = await prisma.specialTopic.findUnique({
    where: { id },
    select: { id: true, status: true, archivedAt: true },
  });
  if (!topic || topic.archivedAt)
    throw new AppError('SPECIAL_TOPIC_NOT_FOUND', 'Không tìm thấy chuyên đề.', 404);
  if (topic.status !== 'DRAFT') {
    throw new AppError(
      'SPECIAL_TOPIC_CONTENT_LOCKED',
      'Chỉ chuyên đề ở trạng thái nháp mới được chỉnh sửa nội dung.',
      409
    );
  }
  return topic;
};

const validateTopicSchedule = (input: Partial<TopicInput>) => {
  if (input.opensAt && input.closesAt && input.opensAt.getTime() >= input.closesAt.getTime()) {
    throw new AppError(
      'INVALID_SPECIAL_TOPIC_SCHEDULE',
      'Thời điểm đóng phải sau thời điểm mở.',
      400
    );
  }
  if (
    input.timeLimitSeconds !== undefined &&
    input.timeLimitSeconds !== null &&
    (input.timeLimitSeconds < 30 || input.timeLimitSeconds > 86400)
  ) {
    throw new AppError(
      'INVALID_SPECIAL_TOPIC_TIME_LIMIT',
      'Thời gian làm bài phải từ 30 giây đến 24 giờ.',
      400
    );
  }
};

const handleUniqueError = (error: unknown, message: string): never => {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    throw new AppError('SPECIAL_TOPIC_DUPLICATE', message, 409);
  }
  throw error;
};

export const getAdminTopics = async () =>
  prisma.specialTopic.findMany({
    where: { archivedAt: null },
    orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    include: {
      _count: {
        select: { questions: true, participants: true, attempts: true },
      },
    },
  });

export const createAdminTopic = async (input: TopicInput) => {
  validateTopicSchedule(input);
  const slug = input.slug?.trim() || slugify(input.title);
  if (!slug)
    throw new AppError('INVALID_SPECIAL_TOPIC_SLUG', 'Không thể tạo slug từ tiêu đề.', 400);
  try {
    return await prisma.specialTopic.create({
      data: {
        slug,
        title: input.title.trim(),
        description: input.description?.trim() || null,
        order: input.order || 0,
        allowRetake: input.allowRetake ?? true,
        timeLimitSeconds: input.timeLimitSeconds ?? null,
        opensAt: input.opensAt ?? null,
        closesAt: input.closesAt ?? null,
      },
    });
  } catch (error) {
    return handleUniqueError(error, 'Slug chuyên đề đã tồn tại.');
  }
};

export const updateAdminTopic = async (id: string, input: Partial<TopicInput>) => {
  await assertDraftTopic(id);
  validateTopicSchedule(input);
  const data: Prisma.SpecialTopicUpdateInput = {
    ...(input.title !== undefined ? { title: input.title.trim() } : {}),
    ...(input.slug !== undefined ? { slug: input.slug.trim() } : {}),
    ...(input.description !== undefined ? { description: input.description?.trim() || null } : {}),
    ...(input.order !== undefined ? { order: input.order } : {}),
    ...(input.allowRetake !== undefined ? { allowRetake: input.allowRetake } : {}),
    ...(input.timeLimitSeconds !== undefined ? { timeLimitSeconds: input.timeLimitSeconds } : {}),
    ...(input.opensAt !== undefined ? { opensAt: input.opensAt } : {}),
    ...(input.closesAt !== undefined ? { closesAt: input.closesAt } : {}),
  };
  try {
    const updated = await prisma.specialTopic.update({ where: { id }, data });
    clearSpecialTopicScoringCache(id);
    return updated;
  } catch (error) {
    return handleUniqueError(error, 'Slug chuyên đề đã tồn tại.');
  }
};

const nextCloneSlug = async (baseSlug: string, version: number) => {
  const base = `${baseSlug}-ban-${version}`.slice(0, 112);
  let candidate = base;
  let suffix = 2;
  while (
    await prisma.specialTopic.findUnique({ where: { slug: candidate }, select: { id: true } })
  ) {
    candidate = `${base}-${suffix}`.slice(0, 120);
    suffix += 1;
  }
  return candidate;
};

export const cloneAdminTopic = async (id: string) => {
  const source = await prisma.specialTopic.findUnique({
    where: { id },
    include: {
      questions: {
        where: { archivedAt: null },
        orderBy: { order: 'asc' },
        include: { options: { where: { archivedAt: null }, orderBy: { order: 'asc' } } },
      },
    },
  });
  if (!source) throw new AppError('SPECIAL_TOPIC_NOT_FOUND', 'Không tìm thấy chuyên đề.', 404);
  const version = source.version + 1;
  const slug = await nextCloneSlug(source.slug, version);
  return prisma.specialTopic.create({
    data: {
      slug,
      title: `${source.title} (bản ${version})`,
      description: source.description,
      version,
      order: source.order,
      allowRetake: source.allowRetake,
      timeLimitSeconds: source.timeLimitSeconds,
      questions: {
        create: source.questions.map((question) => ({
          content: question.content,
          points: question.points,
          order: question.order,
          explanation: question.explanation,
          options: {
            create: question.options.map((option) => ({
              content: option.content,
              order: option.order,
              isCorrect: option.isCorrect,
            })),
          },
        })),
      },
    },
    include: { _count: { select: { questions: true, participants: true, attempts: true } } },
  });
};

export const publishAdminTopic = async (id: string, now = new Date()) => {
  await assertDraftTopic(id);
  const topic = await prisma.specialTopic.findUnique({
    where: { id },
    include: {
      questions: {
        where: { archivedAt: null },
        include: { options: { where: { archivedAt: null } } },
      },
    },
  });
  if (!topic) throw new AppError('SPECIAL_TOPIC_NOT_FOUND', 'Không tìm thấy chuyên đề.', 404);
  if (topic.questions.length === 0 || topic.questions.length > 100) {
    throw new AppError(
      'SPECIAL_TOPIC_INVALID_QUESTION_COUNT',
      'Chuyên đề phải có từ 1 đến 100 câu hỏi.',
      409
    );
  }
  for (const question of topic.questions) {
    if (
      question.points < 1 ||
      question.options.length < 2 ||
      question.options.length > 10 ||
      question.options.filter((option) => option.isCorrect).length !== 1
    ) {
      throw new AppError(
        'SPECIAL_TOPIC_INVALID_QUESTION',
        'Có câu hỏi hoặc đáp án chưa hợp lệ.',
        409
      );
    }
  }
  const published = await prisma.specialTopic.update({
    where: { id },
    data: { status: 'PUBLISHED', publishedAt: now, closedAt: null },
  });
  clearSpecialTopicScoringCache(id);
  return published;
};

export const closeAdminTopic = async (id: string, now = new Date()) => {
  const topic = await prisma.specialTopic.findUnique({ where: { id }, select: { status: true } });
  if (!topic) throw new AppError('SPECIAL_TOPIC_NOT_FOUND', 'Không tìm thấy chuyên đề.', 404);
  if (topic.status !== 'PUBLISHED') {
    throw new AppError(
      'SPECIAL_TOPIC_NOT_PUBLISHED',
      'Chỉ chuyên đề đang xuất bản mới có thể đóng.',
      409
    );
  }
  return prisma.specialTopic.update({ where: { id }, data: { status: 'CLOSED', closedAt: now } });
};

export const openAdminTopicNow = async (id: string, now = new Date()) => {
  const topic = await prisma.specialTopic.findUnique({
    where: { id },
    select: { status: true, archivedAt: true },
  });
  if (!topic || topic.archivedAt) {
    throw new AppError('SPECIAL_TOPIC_NOT_FOUND', 'Không tìm thấy chuyên đề.', 404);
  }
  if (topic.status !== 'PUBLISHED') {
    throw new AppError(
      'SPECIAL_TOPIC_NOT_PUBLISHED',
      'Chỉ chuyên đề đã xuất bản mới có thể mở ngay.',
      409
    );
  }
  return prisma.specialTopic.update({ where: { id }, data: { opensAt: now } });
};

export const archiveAdminTopic = async (id: string, now = new Date()) => {
  const topic = await prisma.specialTopic.findUnique({ where: { id }, select: { status: true } });
  if (!topic) throw new AppError('SPECIAL_TOPIC_NOT_FOUND', 'Không tìm thấy chuyên đề.', 404);
  if (topic.status === 'PUBLISHED') {
    throw new AppError(
      'SPECIAL_TOPIC_MUST_CLOSE_FIRST',
      'Hãy đóng chuyên đề trước khi lưu trữ.',
      409
    );
  }
  clearSpecialTopicScoringCache(id);
  return prisma.specialTopic.update({
    where: { id },
    data: { status: 'ARCHIVED', archivedAt: now },
  });
};

export const getAdminQuestions = async (topicId: string) => {
  await assertDraftTopic(topicId);
  return prisma.specialTopicQuestion.findMany({
    where: { topicId, archivedAt: null },
    orderBy: { order: 'asc' },
    include: { options: { where: { archivedAt: null }, orderBy: { order: 'asc' } } },
  });
};

const validateQuestions = (questions: QuestionInput[]) => {
  if (questions.length < 1 || questions.length > 100) {
    throw new AppError(
      'SPECIAL_TOPIC_INVALID_QUESTION_COUNT',
      'Phải có từ 1 đến 100 câu hỏi.',
      400
    );
  }
  questions.forEach((question, index) => {
    if (!question.content.trim())
      throw new AppError('SPECIAL_TOPIC_EMPTY_QUESTION', `Câu ${index + 1} chưa có nội dung.`, 400);
    if (question.points < 1)
      throw new AppError(
        'SPECIAL_TOPIC_INVALID_POINTS',
        `Câu ${index + 1} có điểm không hợp lệ.`,
        400
      );
    if (question.options.length < 2 || question.options.length > 10) {
      throw new AppError(
        'SPECIAL_TOPIC_INVALID_OPTION_COUNT',
        `Câu ${index + 1} phải có từ 2 đến 10 đáp án.`,
        400
      );
    }
    if (question.options.some((option) => !option.content.trim())) {
      throw new AppError('SPECIAL_TOPIC_EMPTY_OPTION', `Câu ${index + 1} có đáp án trống.`, 400);
    }
    if (question.options.filter((option) => option.isCorrect).length !== 1) {
      throw new AppError(
        'SPECIAL_TOPIC_CORRECT_OPTION_COUNT',
        `Câu ${index + 1} phải có đúng một đáp án đúng.`,
        400
      );
    }
  });
};

export const batchSaveAdminQuestions = async (
  topicId: string,
  input: { questions: QuestionInput[]; deletedIds: string[] }
) => {
  await assertDraftTopic(topicId);
  validateQuestions(input.questions);
  const result = await prisma.$transaction(async (tx) => {
    if (input.deletedIds.length > 0) {
      await tx.specialTopicQuestion.updateMany({
        where: { id: { in: input.deletedIds }, topicId, archivedAt: null },
        data: { archivedAt: new Date() },
      });
    }
    const saved = [];
    for (let index = 0; index < input.questions.length; index += 1) {
      const question = input.questions[index];
      const persistedId =
        question.id && !question.id.startsWith('draft-') ? question.id : undefined;
      if (persistedId) {
        const existing = await tx.specialTopicQuestion.findFirst({
          where: { id: persistedId, topicId, archivedAt: null },
          select: { id: true },
        });
        if (!existing)
          throw new AppError(
            'SPECIAL_TOPIC_QUESTION_NOT_FOUND',
            'Không tìm thấy câu hỏi cần cập nhật.',
            404
          );
        await tx.specialTopicOption.updateMany({
          where: { questionId: persistedId, archivedAt: null },
          data: { archivedAt: new Date() },
        });
        saved.push(
          await tx.specialTopicQuestion.update({
            where: { id: persistedId },
            data: {
              content: question.content.trim(),
              points: question.points,
              order: question.order ?? index,
              explanation: question.explanation?.trim() || null,
              options: {
                create: question.options.map((option, optionIndex) => ({
                  content: option.content.trim(),
                  order: option.order ?? optionIndex,
                  isCorrect: option.isCorrect,
                })),
              },
            },
            include: { options: { where: { archivedAt: null }, orderBy: { order: 'asc' } } },
          })
        );
      } else {
        saved.push(
          await tx.specialTopicQuestion.create({
            data: {
              topicId,
              content: question.content.trim(),
              points: question.points,
              order: question.order ?? index,
              explanation: question.explanation?.trim() || null,
              options: {
                create: question.options.map((option, optionIndex) => ({
                  content: option.content.trim(),
                  order: option.order ?? optionIndex,
                  isCorrect: option.isCorrect,
                })),
              },
            },
            include: { options: { orderBy: { order: 'asc' } } },
          })
        );
      }
    }
    return saved;
  });
  clearSpecialTopicScoringCache(topicId);
  return result;
};

export const getDepartments = async () =>
  prisma.department.findMany({
    orderBy: [{ isActive: 'desc' }, { order: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { participants: true } } },
  });

export const createDepartment = async (input: DepartmentInput) => {
  const name = input.name.trim().replace(/\s+/g, ' ');
  try {
    return await prisma.department.create({
      data: {
        code: normalizeCode(input.code),
        name,
        normalizedName: normalizeLookupText(name),
        order: input.order || 0,
        isActive: input.isActive ?? true,
      },
    });
  } catch (error) {
    return handleUniqueError(error, 'Mã hoặc tên đơn vị đã tồn tại.');
  }
};

export const updateDepartment = async (id: string, input: DepartmentInput) => {
  const existing = await prisma.department.findUnique({ where: { id } });
  if (!existing) throw new AppError('DEPARTMENT_NOT_FOUND', 'Không tìm thấy đơn vị.', 404);
  const name = input.name.trim().replace(/\s+/g, ' ');
  try {
    return await prisma.department.update({
      where: { id },
      data: {
        code: normalizeCode(input.code),
        name,
        normalizedName: normalizeLookupText(name),
        order: input.order ?? existing.order,
        isActive: input.isActive ?? existing.isActive,
      },
    });
  } catch (error) {
    return handleUniqueError(error, 'Mã hoặc tên đơn vị đã tồn tại.');
  }
};

export const disableDepartment = async (id: string) => {
  const result = await prisma.department.updateMany({
    where: { id },
    data: { isActive: false },
  });
  if (result.count === 0) throw new AppError('DEPARTMENT_NOT_FOUND', 'Không tìm thấy đơn vị.', 404);
  return prisma.department.findUnique({ where: { id } });
};

export const inspectDepartmentImport = inspectDepartmentWorkbook;

const buildDepartmentImportPreview = async (buffer: Buffer, mapping: DepartmentColumnMapping) => {
  const parsedRows = await parseDepartmentWorkbook(buffer, mapping);
  const existing = await prisma.department.findMany({
    select: { id: true, code: true, name: true, normalizedName: true, order: true, isActive: true },
  });
  const byCode = new Map(existing.filter((item) => item.code).map((item) => [item.code!, item]));
  const byName = new Map(existing.map((item) => [item.normalizedName, item]));
  const seenCodes = new Set<string>();
  const seenNames = new Set<string>();

  const rows = parsedRows.map((row) => {
    const normalizedName = normalizeLookupText(row.name);
    const code = normalizeCode(row.code);
    const errors = [...row.errors];
    if ((code && seenCodes.has(code)) || seenNames.has(normalizedName)) {
      errors.push('Dòng bị trùng mã hoặc tên với dòng trước trong cùng tệp');
    }
    if (code) seenCodes.add(code);
    seenNames.add(normalizedName);

    const codeMatch = code ? byCode.get(code) : undefined;
    const nameMatch = byName.get(normalizedName);
    if (codeMatch && nameMatch && codeMatch.id !== nameMatch.id) {
      errors.push('Mã đơn vị và tên đơn vị đang thuộc hai bản ghi khác nhau');
    }
    const match = codeMatch || nameMatch;
    const unchanged = Boolean(
      match &&
      match.code === code &&
      match.name === row.name &&
      match.order === row.order &&
      match.isActive === row.isActive
    );
    const status =
      errors.length > 0 ? 'ERROR' : !match ? 'CREATE' : unchanged ? 'UNCHANGED' : 'UPDATE';
    return { ...row, code, normalizedName, existingId: match?.id || null, status, errors };
  });

  return {
    rows,
    summary: {
      total: rows.length,
      create: rows.filter((row) => row.status === 'CREATE').length,
      update: rows.filter((row) => row.status === 'UPDATE').length,
      unchanged: rows.filter((row) => row.status === 'UNCHANGED').length,
      error: rows.filter((row) => row.status === 'ERROR').length,
    },
  };
};

export const previewDepartmentImport = buildDepartmentImportPreview;

export const commitDepartmentImport = async (buffer: Buffer, mapping: DepartmentColumnMapping) => {
  const preview = await buildDepartmentImportPreview(buffer, mapping);
  if (preview.summary.error > 0) {
    throw new AppError(
      'DEPARTMENT_IMPORT_HAS_ERRORS',
      'Tệp Excel còn dòng lỗi. Vui lòng sửa trước khi nhập.',
      400,
      preview
    );
  }
  try {
    await prisma.$transaction(async (tx) => {
      for (const row of preview.rows) {
        if (row.status === 'UNCHANGED') continue;
        const data = {
          code: row.code,
          name: row.name,
          normalizedName: row.normalizedName,
          order: row.order,
          isActive: row.isActive,
        };
        if (row.existingId) {
          await tx.department.update({ where: { id: row.existingId }, data });
        } else {
          await tx.department.create({ data });
        }
      }
    });
  } catch (error) {
    handleUniqueError(
      error,
      'Dữ liệu đơn vị đã thay đổi sau bước xem trước. Vui lòng kiểm tra lại tệp.'
    );
  }
  return preview.summary;
};

export const getAdminResults = async (query: ResultQuery) => {
  const where: Prisma.SpecialTopicAttemptWhereInput = {
    topicId: query.topicId,
    ...(query.status ? { status: query.status } : {}),
    participant: {
      ...(query.departmentId ? { departmentId: query.departmentId } : {}),
      ...(query.search ? { fullName: { contains: query.search.trim(), mode: 'insensitive' } } : {}),
    },
  };
  const skip = (query.page - 1) * query.limit;
  const [total, attempts, participants] = await Promise.all([
    prisma.specialTopicAttempt.count({ where }),
    prisma.specialTopicAttempt.findMany({
      where,
      skip,
      take: query.limit,
      orderBy: [{ submittedAt: 'desc' }, { startedAt: 'desc' }],
      include: {
        topic: { select: { id: true, title: true, slug: true } },
        participant: {
          select: {
            id: true,
            fullName: true,
            normalizedName: true,
            departmentId: true,
            departmentNameSnapshot: true,
          },
        },
        _count: { select: { answers: true } },
      },
    }),
    prisma.specialTopicParticipant.findMany({
      where: { topicId: query.topicId },
      select: {
        id: true,
        normalizedName: true,
        departmentId: true,
        _count: { select: { attempts: true } },
      },
    }),
  ]);

  const groupCounts = new Map<string, number>();
  participants.forEach((participant) => {
    const key = `${participant.departmentId}:${participant.normalizedName}`;
    groupCounts.set(key, (groupCounts.get(key) || 0) + 1);
  });
  const attemptCountByParticipant = new Map(
    participants.map((item) => [item.id, item._count.attempts])
  );
  const items = attempts.map((attempt) => ({
    ...attempt,
    duplicateParticipant:
      (groupCounts.get(
        `${attempt.participant.departmentId}:${attempt.participant.normalizedName}`
      ) || 0) > 1 || (attemptCountByParticipant.get(attempt.participant.id) || 0) > 1,
  }));

  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / query.limit),
    },
  };
};

export const getAdminResultSummary = async (topicId: string) => {
  const [participantCount, attemptCount, completedCount, expiredCount, averages] =
    await Promise.all([
      prisma.specialTopicParticipant.count({ where: { topicId } }),
      prisma.specialTopicAttempt.count({ where: { topicId } }),
      prisma.specialTopicAttempt.count({ where: { topicId, status: 'SUBMITTED' } }),
      prisma.specialTopicAttempt.count({ where: { topicId, status: 'EXPIRED' } }),
      prisma.specialTopicAttempt.aggregate({
        where: { topicId, status: { in: ['SUBMITTED', 'EXPIRED'] } },
        _avg: { score: true, maxScore: true, timeTaken: true },
      }),
    ]);
  return {
    participantCount,
    attemptCount,
    completedCount,
    expiredCount,
    averageScore: averages._avg.score || 0,
    averageMaxScore: averages._avg.maxScore || 0,
    averageTimeTaken: averages._avg.timeTaken || 0,
  };
};

const safeSpreadsheetText = (value: string | null | undefined) => {
  const text = value || '';
  return /^[=+\-@]/.test(text) ? `'${text}` : text;
};

const csvCell = (value: string | number | null | undefined) => {
  const text = safeSpreadsheetText(value === null || value === undefined ? '' : String(value));
  return `"${text.replace(/"/g, '""')}"`;
};

const loadExportRows = async (topicId: string) => {
  const topic = await prisma.specialTopic.findUnique({
    where: { id: topicId },
    select: { title: true, slug: true },
  });
  if (!topic) throw new AppError('SPECIAL_TOPIC_NOT_FOUND', 'Không tìm thấy chuyên đề.', 404);
  const attempts = await prisma.specialTopicAttempt.findMany({
    where: { topicId },
    orderBy: [{ submittedAt: 'asc' }, { startedAt: 'asc' }],
    include: {
      participant: { select: { fullName: true, departmentNameSnapshot: true } },
      answers: { orderBy: { createdAt: 'asc' } },
    },
  });
  return { topic, attempts };
};

export const exportAdminResults = async (topicId: string, format: 'xlsx' | 'csv') => {
  const { topic, attempts } = await loadExportRows(topicId);
  const baseName = `ket-qua-${topic.slug}`;
  if (format === 'csv') {
    const header = [
      'Họ tên',
      'Đơn vị',
      'Điểm',
      'Tổng điểm',
      'Trạng thái',
      'Thời gian (giây)',
      'Bắt đầu',
      'Nộp bài',
    ];
    const lines = attempts.map((attempt) =>
      [
        attempt.participant.fullName,
        attempt.participant.departmentNameSnapshot,
        attempt.score,
        attempt.maxScore,
        attempt.status,
        attempt.timeTaken,
        attempt.startedAt.toISOString(),
        attempt.submittedAt?.toISOString() || '',
      ]
        .map(csvCell)
        .join(',')
    );
    return {
      fileName: `${baseName}.csv`,
      contentType: 'text/csv; charset=utf-8',
      buffer: Buffer.from(
        `\uFEFF${[header.map(csvCell).join(','), ...lines].join('\r\n')}`,
        'utf8'
      ),
    };
  }

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Admin phường Tùng Thiện';
  workbook.created = new Date();
  const resultSheet = workbook.addWorksheet('Kết quả', { views: [{ state: 'frozen', ySplit: 1 }] });
  resultSheet.columns = [
    { header: 'Họ tên', key: 'fullName', width: 28 },
    { header: 'Đơn vị', key: 'department', width: 32 },
    { header: 'Điểm', key: 'score', width: 10 },
    { header: 'Tổng điểm', key: 'maxScore', width: 12 },
    { header: 'Trạng thái', key: 'status', width: 16 },
    { header: 'Thời gian (giây)', key: 'timeTaken', width: 18 },
    { header: 'Bắt đầu', key: 'startedAt', width: 22 },
    { header: 'Nộp bài', key: 'submittedAt', width: 22 },
  ];
  attempts.forEach((attempt) =>
    resultSheet.addRow({
      fullName: safeSpreadsheetText(attempt.participant.fullName),
      department: safeSpreadsheetText(attempt.participant.departmentNameSnapshot),
      score: attempt.score,
      maxScore: attempt.maxScore,
      status: attempt.status,
      timeTaken: attempt.timeTaken,
      startedAt: attempt.startedAt,
      submittedAt: attempt.submittedAt,
    })
  );
  resultSheet.autoFilter = { from: 'A1', to: 'H1' };
  resultSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  resultSheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF8F000D' } };
  resultSheet.getColumn('G').numFmt = 'yyyy-mm-dd hh:mm';
  resultSheet.getColumn('H').numFmt = 'yyyy-mm-dd hh:mm';

  const answerSheet = workbook.addWorksheet('Câu trả lời', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });
  answerSheet.columns = [
    { header: 'Họ tên', key: 'fullName', width: 28 },
    { header: 'Đơn vị', key: 'department', width: 32 },
    { header: 'Câu hỏi', key: 'question', width: 48 },
    { header: 'Đã chọn', key: 'selected', width: 32 },
    { header: 'Đáp án đúng', key: 'correct', width: 32 },
    { header: 'Kết quả', key: 'result', width: 14 },
    { header: 'Điểm nhận', key: 'points', width: 12 },
    { header: 'Lời giải', key: 'explanation', width: 48 },
  ];
  attempts.forEach((attempt) =>
    attempt.answers.forEach((answer) =>
      answerSheet.addRow({
        fullName: safeSpreadsheetText(attempt.participant.fullName),
        department: safeSpreadsheetText(attempt.participant.departmentNameSnapshot),
        question: safeSpreadsheetText(answer.questionContent),
        selected: safeSpreadsheetText(answer.selectedOptionContent),
        correct: safeSpreadsheetText(answer.correctOptionContent),
        result: answer.isCorrect ? 'Đúng' : 'Chưa đúng',
        points: answer.pointsAwarded,
        explanation: safeSpreadsheetText(answer.explanation),
      })
    )
  );
  answerSheet.autoFilter = { from: 'A1', to: 'H1' };
  answerSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  answerSheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF8F000D' } };
  answerSheet.eachRow((row) => {
    row.alignment = { vertical: 'top', wrapText: true };
  });

  return {
    fileName: `${baseName}.xlsx`,
    contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    buffer: Buffer.from(await workbook.xlsx.writeBuffer()),
  };
};

export const anonymizeParticipant = async (id: string) => {
  const participant = await prisma.specialTopicParticipant.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!participant)
    throw new AppError(
      'SPECIAL_TOPIC_PARTICIPANT_NOT_FOUND',
      'Không tìm thấy người tham gia.',
      404
    );
  return prisma.specialTopicParticipant.update({
    where: { id },
    data: {
      fullName: 'Đã ẩn danh',
      normalizedName: `an-danh-${id}`.slice(0, 100),
      accessTokenHash: hashParticipantToken(randomBytes(32).toString('base64url')),
    },
  });
};

export const permanentlyDeleteParticipant = async (id: string) =>
  prisma.$transaction(async (tx) => {
    const participant = await tx.specialTopicParticipant.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!participant)
      throw new AppError(
        'SPECIAL_TOPIC_PARTICIPANT_NOT_FOUND',
        'Không tìm thấy người tham gia.',
        404
      );
    await tx.specialTopicAnswer.deleteMany({ where: { attempt: { participantId: id } } });
    await tx.specialTopicAttempt.deleteMany({ where: { participantId: id } });
    return tx.specialTopicParticipant.delete({ where: { id } });
  });
