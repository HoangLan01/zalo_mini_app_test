import http from 'k6/http';
import { check, sleep } from 'k6';
import exec from 'k6/execution';
import { Counter, Trend } from 'k6/metrics';
import { prepareAttempts, authenticatedParams } from './lib/api.js';
import { loadConfig } from './lib/config.js';

const ACTIVE_USERS = 500;
const SUBMIT_COUNT = 300;
const RETRY_PROBE_COUNT = 20;
const config = loadConfig({ capacity: true });

const submitRequests = new Counter('special_topic_submit_requests');
const submitSuccesses = new Counter('special_topic_submit_successes');
const submitFailures = new Counter('special_topic_submit_failures');
const rateLimits = new Counter('special_topic_rate_limits');
const serverErrors = new Counter('special_topic_server_errors');
const resultMismatches = new Counter('special_topic_result_mismatches');
const submitDuration = new Trend('special_topic_submit_duration', true);

const parseJson = (response) => {
  try {
    return response.json();
  } catch {
    return null;
  }
};

export const options = {
  setupTimeout: '15m',
  batchPerHost: config.prepareBatchSize,
  scenarios: {
    active_sessions: {
      executor: 'per-vu-iterations',
      exec: 'holdActiveSession',
      vus: ACTIVE_USERS,
      iterations: 1,
      maxDuration: '35s',
      gracefulStop: '0s',
    },
    burst_submit: {
      executor: 'constant-arrival-rate',
      exec: 'submitAttempt',
      rate: 30,
      timeUnit: '1s',
      duration: '10s',
      preAllocatedVUs: SUBMIT_COUNT,
      maxVUs: SUBMIT_COUNT,
      startTime: '5s',
      gracefulStop: '10s',
    },
    verify_results: {
      executor: 'per-vu-iterations',
      exec: 'verifyResult',
      vus: SUBMIT_COUNT,
      iterations: 1,
      startTime: '20s',
      maxDuration: '10s',
      gracefulStop: '5s',
    },
    retry_probe: {
      executor: 'per-vu-iterations',
      exec: 'retrySubmittedAttempt',
      vus: RETRY_PROBE_COUNT,
      iterations: 1,
      startTime: '31s',
      maxDuration: '10s',
      gracefulStop: '5s',
    },
  },
  thresholds: {
    checks: ['rate==1'],
    http_req_failed: ['rate==0'],
    dropped_iterations: ['count==0'],
    special_topic_submit_requests: [`count==${SUBMIT_COUNT}`],
    special_topic_submit_successes: [`count==${SUBMIT_COUNT}`],
    special_topic_submit_failures: ['count==0'],
    special_topic_rate_limits: ['count==0'],
    special_topic_server_errors: ['count==0'],
    special_topic_result_mismatches: ['count==0'],
    special_topic_submit_duration: ['p(95)<2000', 'p(99)<5000'],
  },
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)', 'count'],
};

export const setup = () => prepareAttempts(config, ACTIVE_USERS);

const credentialAt = (data, index) => {
  const credential = data.credentials[index];
  if (!credential) exec.test.abort(`Không có credential cho index ${index}.`);
  return credential;
};

const classifyFailure = (response) => {
  submitFailures.add(1);
  if (response.status === 429) rateLimits.add(1);
  if (response.status >= 500) serverErrors.add(1);
};

const validResult = (payload, credential, questionCount) =>
  payload?.success === true &&
  payload.data?.attempt?.id === credential.attemptId &&
  ['SUBMITTED', 'EXPIRED'].includes(payload.data.attempt.status) &&
  Array.isArray(payload.data.answers) &&
  payload.data.answers.length === questionCount;

export function holdActiveSession(data) {
  const index = exec.scenario.iterationInTest;
  const credential = credentialAt(data, index);
  const response = http.get(
    `${config.baseUrl}/api/special-topics/attempts/${credential.attemptId}`,
    authenticatedParams('GET /api/special-topics/attempts/:id', credential.participantToken, 'hold')
  );

  check(response, {
    'active session loaded': (item) => item.status === 200 && parseJson(item)?.success === true,
  });
  sleep(30);
}

export function submitAttempt(data) {
  const index = exec.scenario.iterationInTest;
  const credential = credentialAt(data, index);
  submitRequests.add(1);
  const response = http.post(
    `${config.baseUrl}/api/special-topics/attempts/${credential.attemptId}/submit`,
    JSON.stringify({ answers: data.answers }),
    authenticatedParams(
      'POST /api/special-topics/attempts/:id/submit',
      credential.participantToken,
      'submit'
    )
  );
  submitDuration.add(response.timings.duration);

  const payload = parseJson(response);

  const valid = response.status === 200 && validResult(payload, credential, data.questionCount);
  if (valid) submitSuccesses.add(1);
  else classifyFailure(response);
  check(response, { 'submit committed once with full result': () => valid });
}

export function verifyResult(data) {
  const index = exec.scenario.iterationInTest;
  const credential = credentialAt(data, index);
  const response = http.get(
    `${config.baseUrl}/api/special-topics/attempts/${credential.attemptId}/result`,
    authenticatedParams(
      'GET /api/special-topics/attempts/:id/result',
      credential.participantToken,
      'verify'
    )
  );

  const payload = parseJson(response);
  const valid = response.status === 200 && validResult(payload, credential, data.questionCount);
  if (!valid) resultMismatches.add(1);
  check(response, { 'stored result matches submitted attempt': () => valid });
}

export function retrySubmittedAttempt(data) {
  const index = exec.scenario.iterationInTest;
  const credential = credentialAt(data, index);
  const response = http.post(
    `${config.baseUrl}/api/special-topics/attempts/${credential.attemptId}/submit`,
    JSON.stringify({ answers: data.answers }),
    authenticatedParams(
      'POST /api/special-topics/attempts/:id/submit retry',
      credential.participantToken,
      'retry'
    )
  );

  const payload = parseJson(response);
  const valid = response.status === 200 && validResult(payload, credential, data.questionCount);
  if (!valid) resultMismatches.add(1);
  check(response, { 'idempotent retry returns the committed result': () => valid });
}

export function handleSummary(data) {
  const summaryPath = `scripts/load-tests/special-topic/results/${config.runId}-capacity-summary.json`;
  return {
    stdout: `\nĐã ghi summary Phase 05: ${summaryPath}\n`,
    [summaryPath]: JSON.stringify(data, null, 2),
  };
}
