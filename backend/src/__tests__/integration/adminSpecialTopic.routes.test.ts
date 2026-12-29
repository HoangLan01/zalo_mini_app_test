import '../setup';
import ExcelJS from 'exceljs';
import request from 'supertest';
import app from '../../app';
import { createMockAdminUser, generateAdminToken, prismaMock } from '../setup';

const adminCookie = () => `admin_session=${generateAdminToken()}`;

describe('admin special-topic routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    prismaMock.user.findUnique.mockResolvedValue(createMockAdminUser() as any);
  });

  it('requires an authenticated Admin session', async () => {
    const response = await request(app).get('/api/admin/special-topics/topics');
    expect(response.status).toBe(401);
  });

  it('returns topics for an authenticated Admin', async () => {
    prismaMock.specialTopic.findMany.mockResolvedValue([]);
    const response = await request(app)
      .get('/api/admin/special-topics/topics')
      .set('Cookie', adminCookie());

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ success: true, data: [] });
  });

  it('rejects mutation requests from an invalid Origin', async () => {
    const response = await request(app)
      .post('/api/admin/special-topics/topics')
      .set('Cookie', adminCookie())
      .set('Origin', 'https://evil.example')
      .send({ title: 'Chuyên đề' });

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe('INVALID_ORIGIN');
  });

  it('accepts a valid .xlsx inspection request', async () => {
    const workbook = new ExcelJS.Workbook();
    workbook.addWorksheet('Data').addRow(['Tên đơn vị']);
    const buffer = Buffer.from(await workbook.xlsx.writeBuffer());
    const response = await request(app)
      .post('/api/admin/special-topics/departments/import/inspect')
      .set('Cookie', adminCookie())
      .set('Origin', 'http://admin.test')
      .attach('file', buffer, {
        filename: 'departments.xlsx',
        contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

    expect(response.status).toBe(200);
    expect(response.body.data.sheets[0].name).toBe('Data');
  });

  it('does not allow an ADMIN to anonymize a participant', async () => {
    const response = await request(app)
      .post('/api/admin/special-topics/participants/11111111-1111-4111-8111-111111111111/anonymize')
      .set('Cookie', adminCookie())
      .set('Origin', 'http://admin.test');

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe('FORBIDDEN');
    expect(prismaMock.specialTopicParticipant.update).not.toHaveBeenCalled();
  });
});
