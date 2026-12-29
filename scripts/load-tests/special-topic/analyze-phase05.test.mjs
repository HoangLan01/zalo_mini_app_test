import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzePhase05Summary,
  buildPhase06Decision,
  calculatePoolPlan,
} from './analyze-phase05.mjs';

const passingSummary = {
  metrics: {
    special_topic_submit_duration: { values: { 'p(95)': 900, 'p(99)': 1400 } },
    special_topic_submit_requests: { values: { count: 300 } },
    special_topic_submit_successes: { values: { count: 300 } },
    special_topic_submit_failures: { values: { count: 0 } },
    special_topic_rate_limits: { values: { count: 0 } },
    special_topic_server_errors: { values: { count: 0 } },
    special_topic_result_mismatches: { values: { count: 0 } },
    dropped_iterations: { values: { count: 0 } },
    http_req_failed: { values: { rate: 0 } },
  },
};

const telemetry = {
  vcpus: 2,
  ramMb: 4096,
  nodeCpuPeakPercent: 55,
  memoryPeakPercent: 60,
  pgMax: 100,
  pgReserved: 3,
  pgCurrent: 7,
  pgPeak: 20,
  instances: 1,
  p2024Count: 0,
  oomRestartCount: 0,
  nginxUpstreamErrorCount: 0,
};

test('accepts a complete passing Phase 05 summary', () => {
  const result = analyzePhase05Summary(passingSummary);
  assert.equal(result.passed, true);
  assert.equal(result.metrics.submitSuccesses, 300);
});

test('calculates the bounded Prisma pool from audited PostgreSQL capacity', () => {
  assert.deepEqual(calculatePoolPlan(telemetry), {
    available: 70,
    connectionLimit: 5,
    poolTimeoutSeconds: 10,
    safe: true,
  });
});

test('keeps one instance when Phase 05 passes', () => {
  const result = buildPhase06Decision(passingSummary, telemetry);
  assert.equal(result.decision, 'NO_SCALE_REQUIRED');
  assert.equal(result.blockers.length, 0);
});

test('marks high Node CPU as a cluster candidate but preserves blockers', () => {
  const failingSummary = structuredClone(passingSummary);
  failingSummary.metrics.special_topic_submit_duration.values['p(95)'] = 2400;
  const result = buildPhase06Decision(failingSummary, {
    ...telemetry,
    nodeCpuPeakPercent: 92,
  });
  assert.equal(result.decision, 'API_SCALE_CANDIDATE');
  assert.equal(result.blockers.length, 2);
});

test('rejects incomplete telemetry instead of guessing a pool size', () => {
  assert.throws(() => calculatePoolPlan({ ...telemetry, pgMax: Number.NaN }), /pgMax/);
});
