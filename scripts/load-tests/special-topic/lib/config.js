const readPositiveInt = (name, fallback) => {
  const raw = __ENV[name];
  if (!raw) return fallback;
  const value = Number.parseInt(raw, 10);
  if (!Number.isInteger(value) || value < 1) {
    throw new Error(`${name} phải là số nguyên dương.`);
  }
  return value;
};

const normalizeBaseUrl = (value) => value.replace(/\/+$/, '');

export const loadConfig = ({ capacity }) => {
  const baseUrl = normalizeBaseUrl(__ENV.BASE_URL || '');
  const topicSlug = __ENV.TOPIC_SLUG || '';
  const runId = __ENV.RUN_ID || '';
  const targetEnv = __ENV.TARGET_ENV || '';

  if (!/^https?:\/\/[^/]+$/i.test(baseUrl)) {
    throw new Error(
      'BASE_URL phải gồm scheme và host, không có path, ví dụ https://api.example.vn.'
    );
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(topicSlug)) {
    throw new Error('TOPIC_SLUG không đúng định dạng slug.');
  }
  if (!/^[a-zA-Z0-9-]{4,40}$/.test(runId)) {
    throw new Error('RUN_ID phải có 4-40 ký tự chữ, số hoặc dấu gạch ngang.');
  }
  if (!['local', 'staging', 'production'].includes(targetEnv)) {
    throw new Error('TARGET_ENV chỉ nhận local, staging hoặc production.');
  }
  if (__ENV.LOAD_TEST_APPROVAL !== `PHASE05-${runId}`) {
    throw new Error(`LOAD_TEST_APPROVAL phải bằng PHASE05-${runId}.`);
  }

  if (capacity) {
    if (targetEnv === 'local') {
      throw new Error('Bài capacity phải chạy từ máy ngoài tới staging hoặc production.');
    }
    if (!baseUrl.startsWith('https://')) {
      throw new Error('Bài capacity chỉ được phép chạy qua HTTPS.');
    }
    if (/localhost|127\.0\.0\.1|\[::1\]/i.test(baseUrl)) {
      throw new Error('Bài capacity không được nhắm vào loopback.');
    }
    if (__ENV.CAPACITY_TEST_APPROVED !== `500USERS-300SUBMITS-${runId}`) {
      throw new Error(
        `CAPACITY_TEST_APPROVED phải bằng 500USERS-300SUBMITS-${runId} để xác nhận bài tải đầy đủ.`
      );
    }
  }

  return {
    baseUrl,
    topicSlug,
    runId,
    targetEnv,
    departmentId: __ENV.DEPARTMENT_ID || '',
    prepareBatchSize: readPositiveInt('PREPARE_BATCH_SIZE', 20),
    prepareBatchPauseSeconds: readPositiveInt('PREPARE_BATCH_PAUSE_SECONDS', 1),
  };
};
