const args = Object.fromEntries(
  process.argv.slice(2).reduce((pairs, value, index, values) => {
    if (index % 2 === 0) pairs.push([value.replace(/^--/, ''), values[index + 1]]);
    return pairs;
  }, [])
);

const expectedLimit = Number(args['expected-connection-limit']);
const databaseUrl = process.env.DATABASE_URL || '';

if (!Number.isInteger(expectedLimit) || expectedLimit < 1) {
  throw new Error('--expected-connection-limit phải là số nguyên dương.');
}
if (!databaseUrl) throw new Error('DATABASE_URL chưa được nạp vào process environment.');

let parsed;
try {
  parsed = new URL(databaseUrl);
} catch {
  throw new Error('DATABASE_URL không phải URL hợp lệ.');
}

if (!['postgresql:', 'postgres:'].includes(parsed.protocol)) {
  throw new Error('DATABASE_URL không dùng PostgreSQL.');
}

const connectionLimit = Number(parsed.searchParams.get('connection_limit'));
const poolTimeout = Number(parsed.searchParams.get('pool_timeout'));
const problems = [];

if (connectionLimit !== expectedLimit) {
  problems.push(
    `connection_limit phải bằng ${expectedLimit}, hiện là ${connectionLimit || 'thiếu'}.`
  );
}
if (poolTimeout !== 10) {
  problems.push(`pool_timeout phải bằng 10, hiện là ${poolTimeout || 'thiếu'}.`);
}

process.stdout.write(`protocol=${parsed.protocol}\n`);
process.stdout.write(`connection_limit=${connectionLimit || 'missing'}\n`);
process.stdout.write(`pool_timeout=${poolTimeout || 'missing'}\n`);
process.stdout.write('database host, user, password và database name đã được ẩn.\n');

if (problems.length) {
  for (const problem of problems) process.stderr.write(`${problem}\n`);
  process.exitCode = 2;
} else {
  process.stdout.write('capacity_database_url=valid\n');
}
