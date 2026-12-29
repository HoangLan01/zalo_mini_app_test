import '../setup';
import ExcelJS from 'exceljs';
import { prismaMock } from '../setup';
import * as service from '../../services/adminSpecialTopic.service';

const createDepartmentWorkbook = async () => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Danh sách');
  sheet.addRow(['Mã', 'Tên đơn vị', 'Thứ tự', 'Hoạt động']);
  sheet.addRow(['VP', 'Văn phòng mới', 1, 'Có']);
  sheet.addRow(['VH', 'Phòng Văn hóa', 2, 'Có']);
  return Buffer.from(await workbook.xlsx.writeBuffer());
};

describe('adminSpecialTopic.service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a normalized Vietnamese slug for a draft topic', async () => {
    prismaMock.specialTopic.create.mockResolvedValue({
      id: 'topic-1',
      slug: 'chuyen-de-so',
    } as any);

    await service.createAdminTopic({ title: 'Chuyên đề số' });

    expect(prismaMock.specialTopic.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        title: 'Chuyên đề số',
        slug: 'chuyen-de-so',
        allowRetake: true,
        timeLimitSeconds: null,
      }),
    });
  });

  it('rejects an invalid topic schedule before writing', async () => {
    await expect(
      service.createAdminTopic({
        title: 'Sai lịch',
        opensAt: new Date('2026-09-02T00:00:00Z'),
        closesAt: new Date('2026-09-01T00:00:00Z'),
      })
    ).rejects.toMatchObject({ code: 'INVALID_SPECIAL_TOPIC_SCHEDULE' });
    expect(prismaMock.specialTopic.create).not.toHaveBeenCalled();
  });

  it('publishes only a valid question set', async () => {
    prismaMock.specialTopic.findUnique
      .mockResolvedValueOnce({ id: 'topic-1', status: 'DRAFT', archivedAt: null } as any)
      .mockResolvedValueOnce({
        id: 'topic-1',
        questions: [
          {
            id: 'question-1',
            points: 1,
            options: [
              { id: 'option-1', isCorrect: true },
              { id: 'option-2', isCorrect: false },
            ],
          },
        ],
      } as any);
    prismaMock.specialTopic.update.mockResolvedValue({ id: 'topic-1', status: 'PUBLISHED' } as any);

    const result = await service.publishAdminTopic('topic-1', new Date('2026-08-28T00:00:00Z'));

    expect(result.status).toBe('PUBLISHED');
    expect(prismaMock.specialTopic.update).toHaveBeenCalledWith({
      where: { id: 'topic-1' },
      data: {
        status: 'PUBLISHED',
        publishedAt: new Date('2026-08-28T00:00:00Z'),
        closedAt: null,
      },
    });
  });

  it('opens a scheduled published topic immediately', async () => {
    prismaMock.specialTopic.findUnique.mockResolvedValue({
      status: 'PUBLISHED',
      archivedAt: null,
    } as any);
    prismaMock.specialTopic.update.mockResolvedValue({ id: 'topic-1', status: 'PUBLISHED' } as any);
    const now = new Date('2026-08-28T08:00:00Z');

    await service.openAdminTopicNow('topic-1', now);

    expect(prismaMock.specialTopic.update).toHaveBeenCalledWith({
      where: { id: 'topic-1' },
      data: { opensAt: now },
    });
  });

  it('previews Excel rows as update and create without deleting old departments', async () => {
    prismaMock.department.findMany.mockResolvedValue([
      {
        id: 'department-1',
        code: 'VP',
        name: 'Văn phòng',
        normalizedName: 'van phong',
        order: 0,
        isActive: true,
      },
    ] as any);

    const preview = await service.previewDepartmentImport(await createDepartmentWorkbook(), {
      sheetName: 'Danh sách',
      codeColumn: 1,
      nameColumn: 2,
      orderColumn: 3,
      activeColumn: 4,
    });

    expect(preview.summary).toEqual({ total: 2, create: 1, update: 1, unchanged: 0, error: 0 });
    expect(preview.rows[0]).toEqual(
      expect.objectContaining({ status: 'UPDATE', existingId: 'department-1' })
    );
    expect(preview.rows[1]).toEqual(expect.objectContaining({ status: 'CREATE', code: 'VH' }));
    expect(prismaMock.department.deleteMany).not.toHaveBeenCalled();
  });

  it('commits a validated Excel import in one transaction', async () => {
    prismaMock.department.findMany.mockResolvedValue([]);
    prismaMock.department.create.mockResolvedValue({} as any);
    prismaMock.$transaction.mockImplementation(async (callback) => callback(prismaMock));

    const result = await service.commitDepartmentImport(await createDepartmentWorkbook(), {
      sheetName: 'Danh sách',
      codeColumn: 1,
      nameColumn: 2,
      orderColumn: 3,
      activeColumn: 4,
    });

    expect(result.create).toBe(2);
    expect(prismaMock.department.create).toHaveBeenCalledTimes(2);
  });

  it('marks duplicate participants or multiple attempts in paginated results', async () => {
    prismaMock.specialTopicAttempt.count.mockResolvedValue(1);
    prismaMock.specialTopicAttempt.findMany.mockResolvedValue([
      {
        id: 'attempt-1',
        participant: {
          id: 'participant-1',
          fullName: 'Nguyễn Văn A',
          normalizedName: 'nguyen van a',
          departmentId: 'department-1',
          departmentNameSnapshot: 'Văn phòng',
        },
      },
    ] as any);
    prismaMock.specialTopicParticipant.findMany.mockResolvedValue([
      {
        id: 'participant-1',
        normalizedName: 'nguyen van a',
        departmentId: 'department-1',
        _count: { attempts: 2 },
      },
    ] as any);

    const result = await service.getAdminResults({ topicId: 'topic-1', page: 1, limit: 25 });

    expect(result.items[0].duplicateParticipant).toBe(true);
    expect(result.pagination).toEqual({ page: 1, limit: 25, total: 1, totalPages: 1 });
  });

  it('exports a two-sheet workbook with result and answer data', async () => {
    prismaMock.specialTopic.findUnique.mockResolvedValue({
      title: 'Chuyên đề',
      slug: 'chuyen-de',
    } as any);
    prismaMock.specialTopicAttempt.findMany.mockResolvedValue([
      {
        id: 'attempt-1',
        score: 1,
        maxScore: 1,
        status: 'SUBMITTED',
        timeTaken: 10,
        startedAt: new Date('2026-08-28T00:00:00Z'),
        submittedAt: new Date('2026-08-28T00:00:10Z'),
        participant: { fullName: 'Nguyễn Văn A', departmentNameSnapshot: 'Văn phòng' },
        answers: [
          {
            questionContent: 'Câu hỏi?',
            selectedOptionContent: 'A',
            correctOptionContent: 'A',
            isCorrect: true,
            pointsAwarded: 1,
            explanation: 'Lời giải',
          },
        ],
      },
    ] as any);

    const output = await service.exportAdminResults('topic-1', 'xlsx');
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(output.buffer as any);

    expect(output.fileName).toBe('ket-qua-chuyen-de.xlsx');
    expect(workbook.worksheets.map((sheet) => sheet.name)).toEqual(['Kết quả', 'Câu trả lời']);
    expect(workbook.getWorksheet('Kết quả')?.getCell('A2').text).toBe('Nguyễn Văn A');
  });
});
