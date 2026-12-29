import http from 'node:http';

const port = 3202;
const topic = {
  id: '11111111-1111-4111-8111-111111111111',
  slug: 'chuyen-de-mau',
  title: 'Tìm hiểu chuyển đổi số trong cộng đồng',
  description:
    'Chuyên đề mẫu giúp người tham gia củng cố kiến thức cơ bản về dịch vụ công và kỹ năng số.',
  allowRetake: true,
  timeLimitSeconds: 600,
  opensAt: null,
  closesAt: null,
  questionCount: 3,
  effectiveStatus: 'OPEN',
};
const departments = [
  {
    id: '22222222-2222-4222-8222-222222222222',
    code: 'VP',
    name: 'Văn phòng HĐND và UBND',
    order: 0,
  },
  {
    id: '33333333-3333-4333-8333-333333333333',
    code: 'VHXH',
    name: 'Phòng Văn hóa - Xã hội',
    order: 1,
  },
];
const questions = [
  {
    id: '44444444-4444-4444-8444-444444444444',
    content: 'Dịch vụ công trực tuyến giúp người dân thực hiện thủ tục theo cách nào?',
    points: 1,
    order: 0,
    options: [
      { id: '55555555-5555-4555-8555-555555555551', content: 'Qua môi trường mạng', order: 0 },
      { id: '55555555-5555-4555-8555-555555555552', content: 'Chỉ bằng hồ sơ giấy', order: 1 },
      { id: '55555555-5555-4555-8555-555555555553', content: 'Chỉ qua điện thoại', order: 2 },
      { id: '55555555-5555-4555-8555-555555555554', content: 'Không cần xác thực', order: 3 },
    ],
  },
  {
    id: '66666666-6666-4666-8666-666666666666',
    content: 'Mật khẩu an toàn nên có đặc điểm nào?',
    points: 1,
    order: 1,
    options: [
      { id: '77777777-7777-4777-8777-777777777771', content: 'Ngắn và dễ đoán', order: 0 },
      {
        id: '77777777-7777-4777-8777-777777777772',
        content: 'Dùng chung cho mọi tài khoản',
        order: 1,
      },
      {
        id: '77777777-7777-4777-8777-777777777773',
        content: 'Dài, riêng biệt và khó đoán',
        order: 2,
      },
      { id: '77777777-7777-4777-8777-777777777774', content: 'Giống số điện thoại', order: 3 },
    ],
  },
  {
    id: '88888888-8888-4888-8888-888888888888',
    content: 'Khi nhận được liên kết lạ yêu cầu cung cấp mã OTP, bạn nên làm gì?',
    points: 1,
    order: 2,
    options: [
      {
        id: '99999999-9999-4999-8999-999999999991',
        content: 'Cung cấp ngay để xác minh',
        order: 0,
      },
      {
        id: '99999999-9999-4999-8999-999999999992',
        content: 'Không cung cấp và kiểm tra nguồn gửi',
        order: 1,
      },
      {
        id: '99999999-9999-4999-8999-999999999993',
        content: 'Chuyển tiếp cho mọi người',
        order: 2,
      },
      { id: '99999999-9999-4999-8999-999999999994', content: 'Đăng công khai mã OTP', order: 3 },
    ],
  },
];

let result = null;

const send = (response, data, status = 200) => {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': 'http://localhost:3200',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  });
  response.end(JSON.stringify({ success: true, data }));
};

const readBody = async (request) => {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};
};

http
  .createServer(async (request, response) => {
    if (request.method === 'OPTIONS') return send(response, {});
    const url = new URL(request.url || '/', `http://localhost:${port}`);
    if (request.method === 'GET' && url.pathname === '/api/special-topics') {
      return send(response, [topic]);
    }
    if (request.method === 'GET' && url.pathname === '/api/special-topics/departments') {
      return send(response, departments);
    }
    if (request.method === 'GET' && url.pathname === `/api/special-topics/${topic.slug}`) {
      return send(response, topic);
    }
    if (request.method === 'POST' && url.pathname.endsWith('/participants')) {
      const body = await readBody(request);
      return send(
        response,
        {
          participantToken: 'mock-participant-token',
          participant: {
            id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
            topicId: topic.id,
            fullName: body.fullName,
            departmentId: body.departmentId,
            departmentNameSnapshot:
              departments.find((item) => item.id === body.departmentId)?.name || 'Đơn vị mẫu',
            consentAcceptedAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
          },
        },
        201
      );
    }
    if (
      request.method === 'POST' &&
      url.pathname === `/api/special-topics/${topic.slug}/attempts`
    ) {
      const body = await readBody(request);
      result = null;
      return send(
        response,
        {
          attempt: {
            id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
            topicId: topic.id,
            participantId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
            clientAttemptId: body.clientAttemptId,
            topicVersion: 1,
            score: 0,
            maxScore: 3,
            timeTaken: 0,
            status: 'IN_PROGRESS',
            startedAt: new Date().toISOString(),
            submittedAt: null,
          },
          topic,
          questions,
        },
        201
      );
    }
    if (request.method === 'POST' && url.pathname.endsWith('/submit')) {
      const body = await readBody(request);
      const correctIds = new Set([
        '55555555-5555-4555-8555-555555555551',
        '77777777-7777-4777-8777-777777777773',
        '99999999-9999-4999-8999-999999999992',
      ]);
      const submitted = new Map(
        body.answers.map((answer) => [answer.questionId, answer.selectedOptionId])
      );
      const answers = questions.map((question, index) => {
        const selectedOptionId = submitted.get(question.id);
        const selected = question.options.find((option) => option.id === selectedOptionId);
        const correct = question.options.find((option) => correctIds.has(option.id));
        return {
          id: `answer-${index + 1}`,
          questionId: question.id,
          selectedOptionId,
          isCorrect: selectedOptionId === correct?.id,
          pointsAwarded: selectedOptionId === correct?.id ? 1 : 0,
          questionContent: question.content,
          selectedOptionContent: selected?.content || null,
          correctOptionContent: correct?.content || null,
          explanation: 'Lời giải mẫu giúp người tham gia hiểu rõ đáp án đúng.',
        };
      });
      const score = answers.filter((answer) => answer.isCorrect).length;
      result = {
        attempt: {
          id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
          topicId: topic.id,
          participantId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
          status: 'SUBMITTED',
          startedAt: new Date(Date.now() - 30_000).toISOString(),
          submittedAt: new Date().toISOString(),
        },
        topic,
        score,
        maxScore: 3,
        timeTaken: 30,
        correctCount: score,
        incorrectCount: 3 - score,
        answers,
      };
      return send(response, result);
    }
    if (request.method === 'GET' && url.pathname.endsWith('/result') && result) {
      return send(response, result);
    }
    response.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(
      JSON.stringify({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Không tìm thấy dữ liệu mẫu' },
      })
    );
  })
  .listen(port, '127.0.0.1', () => {
    console.log(`Mock API ready at http://localhost:${port}`);
  });
