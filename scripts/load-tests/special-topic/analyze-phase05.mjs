import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const requiredTelemetryKeys = [
  'vcpus',
  'ramMb',
  'nodeCpuPeakPercent',
  'memoryPeakPercent',
  'pgMax',
  'pgReserved',
  'pgCurrent',
  'pgPeak',
  'instances',
  'p2024Count',
  'oomRestartCount',
  'nginxUpstreamErrorCount',
];

const metricValue = (summary, metricName, valueName) => {
  const value = summary?.metrics?.[metricName]?.values?.[valueName];
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
};

const gate = (name, actual, expected, passed) => ({ name, actual, expected, passed });

export const analyzePhase05Summary = (summary) => {
  const p95 = metricValue(summary, 'special_topic_submit_duration', 'p(95)');
  const p99 = metricValue(summary, 'special_topic_submit_duration', 'p(99)');
  const submitRequests = metricValue(summary, 'special_topic_submit_requests', 'count');
  const submitSuccesses = metricValue(summary, 'special_topic_submit_successes', 'count');
  const submitFailures = metricValue(summary, 'special_topic_submit_failures', 'count');
  const rateLimits = metricValue(summary, 'special_topic_rate_limits', 'count');
  const serverErrors = metricValue(summary, 'special_topic_server_errors', 'count');
  const resultMismatches = metricValue(summary, 'special_topic_result_mismatches', 'count');
  const droppedIterations = metricValue(summary, 'dropped_iterations', 'count') ?? 0;
  const httpFailureRate = metricValue(summary, 'http_req_failed', 'rate');

  const gates = [
    gate('submit p95', p95, '< 2000 ms', p95 !== null && p95 < 2000),
    gate('submit p99', p99, '< 5000 ms', p99 !== null && p99 < 5000),
    gate('submit requests', submitRequests, '= 300', submitRequests === 300),
    gate('submit successes', submitSuccesses, '= 300', submitSuccesses === 300),
    gate('submit failures', submitFailures, '= 0', submitFailures === 0),
    gate('rate limits', rateLimits, '= 0', rateLimits === 0),
    gate('server errors', serverErrors, '= 0', serverErrors === 0),
    gate('result mismatches', resultMismatches, '= 0', resultMismatches === 0),
    gate('dropped iterations', droppedIterations, '= 0', droppedIterations === 0),
    gate('HTTP failure rate', httpFailureRate, '= 0', httpFailureRate === 0),
  ];

  return {
    passed: gates.every((item) => item.passed),
    gates,
    metrics: {
      p95,
      p99,
      submitRequests,
      submitSuccesses,
      submitFailures,
      rateLimits,
      serverErrors,
      resultMismatches,
      droppedIterations,
      httpFailureRate,
    },
  };
};

const assertTelemetry = (telemetry) => {
  for (const key of requiredTelemetryKeys) {
    if (!Number.isFinite(telemetry[key]) || telemetry[key] < 0) {
      throw new Error(`Thiếu hoặc sai telemetry: ${key}.`);
    }
  }
  if (
    telemetry.vcpus < 1 ||
    telemetry.ramMb < 1 ||
    telemetry.pgMax < 1 ||
    telemetry.instances < 1
  ) {
    throw new Error('vcpus, ramMb, pgMax và instances phải lớn hơn 0.');
  }
};

export const calculatePoolPlan = (telemetry) => {
  assertTelemetry(telemetry);
  const available = telemetry.pgMax - telemetry.pgReserved - telemetry.pgCurrent - 20;
  const connectionLimit = Math.min(
    2 * telemetry.vcpus + 1,
    10,
    Math.floor(available / telemetry.instances)
  );
  return {
    available,
    connectionLimit,
    poolTimeoutSeconds: 10,
    safe: available > 0 && connectionLimit >= 3,
  };
};

export const buildPhase06Decision = (summary, telemetry) => {
  assertTelemetry(telemetry);
  const phase05 = analyzePhase05Summary(summary);
  const pool = calculatePoolPlan(telemetry);
  const pgUsageRatio = telemetry.pgPeak / telemetry.pgMax;

  let decision = 'INVESTIGATE_APPLICATION';
  const actions = [];
  const blockers = [];

  if (phase05.passed && pool.safe) {
    decision = 'NO_SCALE_REQUIRED';
    actions.push('Giữ nguyên PM2 một instance và cấu hình PostgreSQL hiện tại.');
    actions.push('Lưu baseline; chỉ chạy lại khi code, dữ liệu hoặc hạ tầng thay đổi đáng kể.');
  } else if ((phase05.metrics.rateLimits ?? 0) > 0) {
    decision = 'RATE_LIMIT_REVIEW';
    actions.push('Đối chiếu limiter nào phát 429; không tăng quota mù hoặc tăng tài nguyên máy.');
  } else if (telemetry.p2024Count > 0 || pgUsageRatio >= 0.7 || !pool.safe) {
    decision = 'DATABASE_FIRST';
    actions.push('Kiểm tra slow query, index và thời gian transaction trước khi tăng pool.');
    actions.push('Chỉ xem xét PgBouncer sau khi query/index và pool đã được đo lại.');
  } else if (telemetry.oomRestartCount > 0 || telemetry.memoryPeakPercent >= 85) {
    decision = 'MEMORY_FIRST';
    actions.push(
      'Tìm heap/RSS tăng bất thường; chỉ nâng RAM sau khi loại trừ leak và payload lớn.'
    );
  } else if (telemetry.nginxUpstreamErrorCount > 0) {
    decision = 'NGINX_UPSTREAM_FIRST';
    actions.push('Đối chiếu upstream timeout/reset và xác minh keep-alive trước khi scale Node.');
  } else if (telemetry.nodeCpuPeakPercent >= 80) {
    decision = 'API_SCALE_CANDIDATE';
    actions.push(
      'Benchmark lại sau tối ưu CPU; chỉ cân nhắc 2 PM2 API worker khi VPS >= 2 vCPU/4 GB.'
    );
    blockers.push('Rate-limit đang dùng memory store, chưa dùng store chia sẻ giữa PM2 worker.');
    blockers.push(
      'Reminder cron đang chạy trong API process, chưa tách thành một worker duy nhất.'
    );
    if (telemetry.vcpus < 2 || telemetry.ramMb < 4096) {
      blockers.push('VPS chưa đạt điều kiện tối thiểu 2 vCPU/4 GB để cân nhắc hai API worker.');
    }
  } else {
    actions.push(
      'Đối chiếu log ứng dụng và truy vấn chậm; số liệu hiện chưa chỉ ra CPU/RAM/DB/Nginx.'
    );
  }

  if (!pool.safe) {
    blockers.push(
      'Dư địa PostgreSQL không đủ để cấp pool tối thiểu 3 connection cho mỗi instance.'
    );
  }

  return { decision, phase05, telemetry, pool, pgUsageRatio, actions, blockers };
};

const toMarkdown = (result, sourcePath) => {
  const gateRows = result.phase05.gates
    .map(
      (item) =>
        `| ${item.name} | ${item.actual ?? 'Thiếu'} | ${item.expected} | ${item.passed ? 'Đạt' : 'Không đạt'} |`
    )
    .join('\n');
  const actionLines = result.actions.map((item) => `- ${item}`).join('\n');
  const blockerLines = result.blockers.length
    ? result.blockers.map((item) => `- ${item}`).join('\n')
    : '- Không có blocker tự động.';

  return `# Quyết định Pha 06\n\nNguồn k6: \`${sourcePath}\`\n\n## Kết luận\n\n\`${result.decision}\`\n\n## Cổng Pha 05\n\n| Chỉ số | Thực tế | Yêu cầu | Kết quả |\n| --- | ---: | --- | --- |\n${gateRows}\n\n## Pool đề xuất\n\n- Dư địa PostgreSQL: ${result.pool.available}\n- \`connection_limit\` mỗi instance: ${result.pool.connectionLimit}\n- \`pool_timeout\`: ${result.pool.poolTimeoutSeconds} giây\n- An toàn tối thiểu: ${result.pool.safe ? 'Có' : 'Không'}\n\n## Hành động\n\n${actionLines}\n\n## Blocker\n\n${blockerLines}\n`;
};

const parseCli = (argv) => {
  const values = {};
  for (let index = 0; index < argv.length; index += 2) {
    const key = argv[index];
    const value = argv[index + 1];
    if (!key?.startsWith('--') || value === undefined)
      throw new Error(`Tham số không hợp lệ: ${key}`);
    values[key.slice(2)] = value;
  }
  return values;
};

const cliTelemetryMap = {
  vcpus: 'vcpus',
  'ram-mb': 'ramMb',
  'node-cpu-peak-percent': 'nodeCpuPeakPercent',
  'memory-peak-percent': 'memoryPeakPercent',
  'pg-max': 'pgMax',
  'pg-reserved': 'pgReserved',
  'pg-current': 'pgCurrent',
  'pg-peak': 'pgPeak',
  instances: 'instances',
  'p2024-count': 'p2024Count',
  'oom-restart-count': 'oomRestartCount',
  'nginx-upstream-error-count': 'nginxUpstreamErrorCount',
};

const runCli = () => {
  const args = parseCli(process.argv.slice(2));
  if (!args.summary || !args.output) {
    throw new Error('Bắt buộc có --summary và --output.');
  }
  const telemetry = Object.fromEntries(
    Object.entries(cliTelemetryMap).map(([cliKey, resultKey]) => [resultKey, Number(args[cliKey])])
  );
  const summaryPath = resolve(args.summary);
  const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
  const result = buildPhase06Decision(summary, telemetry);
  const outputPath = resolve(args.output);
  writeFileSync(outputPath, toMarkdown(result, args.summary), 'utf8');
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  process.stdout.write(`Đã ghi báo cáo Pha 06: ${outputPath}\n`);
};

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  try {
    runCli();
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 2;
  }
}
