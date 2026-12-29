import http from 'k6/http';
import { fail, sleep } from 'k6';

const jsonHeaders = { 'Content-Type': 'application/json' };

const responseData = (response, label, expectedStatus) => {
  if (response.status !== expectedStatus) {
    fail(`${label}: HTTP ${response.status}; ${String(response.body).slice(0, 300)}`);
  }

  let payload;
  try {
    payload = response.json();
  } catch {
    fail(`${label}: response không phải JSON.`);
  }

  if (!payload?.success || payload.data === undefined) {
    fail(`${label}: response không đúng hợp đồng success/data.`);
  }
  return payload.data;
};

const requestParams = (name, token) => ({
  headers: token ? { ...jsonHeaders, Authorization: `Bearer ${token}` } : jsonHeaders,
  tags: { name, phase: 'prepare' },
  timeout: '30s',
});

const uuidV4 = () =>
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (character) => {
    const random = Math.floor(Math.random() * 16);
    const value = character === 'x' ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });

export const prepareAttempts = (config, count) => {
  const topicsResponse = http.get(`${config.baseUrl}/api/special-topics`, {
    tags: { name: 'GET /api/special-topics', phase: 'preflight' },
  });
  const topics = responseData(topicsResponse, 'Danh sách chuyên đề', 200);
  const selectedTopic = topics.find((topic) => topic.slug === config.topicSlug);
  if (!selectedTopic || selectedTopic.effectiveStatus !== 'OPEN') {
    fail(`Chuyên đề ${config.topicSlug} không tồn tại hoặc chưa ở trạng thái OPEN.`);
  }

  const departmentsResponse = http.get(`${config.baseUrl}/api/special-topics/departments`, {
    tags: { name: 'GET /api/special-topics/departments', phase: 'preflight' },
  });
  const departments = responseData(departmentsResponse, 'Danh sách đơn vị', 200);
  const department = config.departmentId
    ? departments.find((item) => item.id === config.departmentId)
    : departments[0];
  if (!department) {
    fail('Không tìm thấy đơn vị hoạt động để chuẩn bị dữ liệu tải.');
  }

  const credentials = [];
  let answers = null;

  for (let offset = 0; offset < count; offset += config.prepareBatchSize) {
    const batchCount = Math.min(config.prepareBatchSize, count - offset);
    const registrations = http.batch(
      Array.from({ length: batchCount }, (_, batchIndex) => {
        const participantNumber = offset + batchIndex + 1;
        return {
          method: 'POST',
          url: `${config.baseUrl}/api/special-topics/${config.topicSlug}/participants`,
          body: JSON.stringify({
            fullName: `K6 P05 ${config.runId} ${participantNumber}`,
            departmentId: department.id,
            consentAccepted: true,
          }),
          params: requestParams('POST /api/special-topics/:slug/participants'),
        };
      })
    );

    const participants = registrations.map((response, batchIndex) => {
      const participantNumber = offset + batchIndex + 1;
      return responseData(response, `Đăng ký participant ${participantNumber}`, 201);
    });

    const starts = http.batch(
      participants.map((participant) => ({
        method: 'POST',
        url: `${config.baseUrl}/api/special-topics/${config.topicSlug}/attempts`,
        body: JSON.stringify({ clientAttemptId: uuidV4() }),
        params: requestParams(
          'POST /api/special-topics/:slug/attempts',
          participant.participantToken
        ),
      }))
    );

    starts.forEach((response, batchIndex) => {
      const participantNumber = offset + batchIndex + 1;
      const attemptData = responseData(response, `Tạo attempt ${participantNumber}`, 201);
      if (!attemptData.attempt?.id || !Array.isArray(attemptData.questions)) {
        fail(`Tạo attempt ${participantNumber}: thiếu attempt hoặc questions.`);
      }
      const participantToken = participants[batchIndex].participantToken;
      credentials.push({ attemptId: attemptData.attempt.id, participantToken });

      if (!answers) {
        answers = attemptData.questions.map((question) => {
          if (!question.id || !question.options?.[0]?.id) {
            fail('Câu hỏi chuẩn bị tải không có đáp án hợp lệ.');
          }
          return { questionId: question.id, selectedOptionId: question.options[0].id };
        });
      }
    });

    if (offset + batchCount < count) sleep(config.prepareBatchPauseSeconds);
  }

  if (credentials.length !== count || !answers?.length) {
    fail(`Chuẩn bị dữ liệu không đủ: ${credentials.length}/${count} attempts.`);
  }

  return {
    runId: config.runId,
    questionCount: answers.length,
    answers,
    credentials,
  };
};

export const authenticatedParams = (name, token, phase) => ({
  headers: { ...jsonHeaders, Authorization: `Bearer ${token}` },
  tags: { name, phase },
  timeout: '15s',
});
