import http from 'k6/http';
import { check } from 'k6';
import { prepareAttempts, authenticatedParams } from './lib/api.js';
import { loadConfig } from './lib/config.js';

const config = loadConfig({ capacity: false });

const parseJson = (response) => {
  try {
    return response.json();
  } catch {
    return null;
  }
};

export const options = {
  vus: 1,
  iterations: 1,
  setupTimeout: '2m',
  thresholds: {
    checks: ['rate==1'],
    http_req_failed: ['rate==0'],
  },
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(95)', 'p(99)', 'count'],
};

export const setup = () => prepareAttempts(config, 1);

export default function (data) {
  const credential = data.credentials[0];
  const submitResponse = http.post(
    `${config.baseUrl}/api/special-topics/attempts/${credential.attemptId}/submit`,
    JSON.stringify({ answers: data.answers }),
    authenticatedParams(
      'POST /api/special-topics/attempts/:id/submit',
      credential.participantToken,
      'smoke'
    )
  );
  const resultResponse = http.get(
    `${config.baseUrl}/api/special-topics/attempts/${credential.attemptId}/result`,
    authenticatedParams(
      'GET /api/special-topics/attempts/:id/result',
      credential.participantToken,
      'smoke'
    )
  );

  check(submitResponse, {
    'smoke submit succeeds': (response) =>
      response.status === 200 && parseJson(response)?.data?.attempt?.id === credential.attemptId,
  });
  check(resultResponse, {
    'smoke result is complete': (response) =>
      response.status === 200 && parseJson(response)?.data?.answers?.length === data.questionCount,
  });
}

export function handleSummary(data) {
  const summaryPath = `scripts/load-tests/special-topic/results/${config.runId}-smoke-summary.json`;
  return {
    stdout: `\nĐã ghi smoke summary Phase 05: ${summaryPath}\n`,
    [summaryPath]: JSON.stringify(data, null, 2),
  };
}
