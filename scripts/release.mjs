import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import process from 'node:process';
import readline from 'node:readline/promises';

const MAIN_BRANCH = 'master';
const REMOTE = 'origin';
const TAG_PREFIX = 'app-v';
const ACTIONS_URL = 'https://github.com/nightwaveplaza/plaza/actions';
const VERSION_MANIFEST_URL = new URL('../version_manifest.json', import.meta.url);

function runGit(args, options = {}) {
  return execFileSync('git', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    ...options,
  }).trim();
}

function runCommand(cmd, args) {
  const result = spawnSync(cmd, args, { stdio: 'inherit' });
  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function fail(message) {
  console.error(`\n[release] Error: ${message}`);
  process.exit(1);
}

function printHelp() {
  console.log(`Usage: yarn release [options]

Options:
  --dry-run         Run checks and print release info without creating or pushing a tag
  --yes, -y         Skip confirmation prompt
  --skip-checks     Skip local yarn typecheck
  --version <N>     Use explicit numeric version instead of auto-incrementing
  --help, -h        Show this help message`);
}

function parseVersionArg(raw) {
  const normalized = raw.startsWith(TAG_PREFIX) ? raw.slice(TAG_PREFIX.length) : raw;
  if (!/^\d+$/.test(normalized) || Number(normalized) <= 0) {
    fail(`Invalid version "${raw}". Expected a positive integer (e.g. 278 or ${TAG_PREFIX}278).`);
  }
  return Number(normalized);
}

function parseArgs(argv) {
  const opts = {
    dryRun: false,
    yes: false,
    skipChecks: false,
    version: null,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      opts.dryRun = true;
    } else if (arg === '--yes' || arg === '-y') {
      opts.yes = true;
    } else if (arg === '--skip-checks') {
      opts.skipChecks = true;
    } else if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--version') {
      const next = argv[i + 1];
      if (!next) {
        fail('Missing value for --version.');
      }
      opts.version = parseVersionArg(next);
      i += 1;
    } else if (arg.startsWith('--version=')) {
      opts.version = parseVersionArg(arg.slice('--version='.length));
    } else {
      fail(`Unknown option: ${arg}. Use --help to see supported options.`);
    }
  }

  return opts;
}

function readMinBridgeApi() {
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(VERSION_MANIFEST_URL, 'utf8'));
  } catch (err) {
    fail(`Failed to read version_manifest.json: ${err.message}`);
  }

  const value = manifest?.min_bridge_api;
  if (!Number.isInteger(value) || value < 1) {
    fail(
      `Invalid min_bridge_api in version_manifest.json: expected a positive integer, got ${JSON.stringify(value)}.`,
    );
  }

  return value;
}

function getLatestTagNumber() {
  const rawTags = runGit(['tag', '--list', `${TAG_PREFIX}*`]);
  if (!rawTags) {
    return null;
  }

  let max = null;
  for (const tag of rawTags.split('\n')) {
    const match = /^app-v(\d+)$/.exec(tag.trim());
    if (!match) continue;
    const num = Number(match[1]);
    if (max === null || num > max) {
      max = num;
    }
  }
  return max;
}

function checkGitState() {
  try {
    runGit(['rev-parse', '--is-inside-work-tree']);
  } catch {
    fail('Current directory is not a git repository.');
  }

  const branch = runGit(['branch', '--show-current']);
  if (branch !== MAIN_BRANCH) {
    fail(
      `Releases must be created from "${MAIN_BRANCH}" (current branch: "${branch || 'detached HEAD'}").`,
    );
  }

  const dirtyTracked = runGit(['status', '--porcelain', '--untracked-files=no']);
  if (dirtyTracked) {
    fail(`Working tree has uncommitted changes. Commit or stash changes first:\n${dirtyTracked}`);
  }

  const untracked = runGit(['status', '--porcelain'])
    .split('\n')
    .filter(line => line.startsWith('?? '))
    .join('\n');
  if (untracked) {
    console.log(`[release] Warning: untracked files present:\n${untracked}`);
  }

  console.log(`[release] Fetching ${REMOTE}/${MAIN_BRANCH} and tags...`);
  try {
    runCommand('git', ['fetch', REMOTE, MAIN_BRANCH, '--tags']);
  } catch (err) {
    fail(`Failed to fetch from ${REMOTE}: ${err.message}`);
  }

  const localHead = runGit(['rev-parse', 'HEAD']);
  const remoteHead = runGit(['rev-parse', `${REMOTE}/${MAIN_BRANCH}`]);

  if (localHead !== remoteHead) {
    const counts = runGit([
      'rev-list',
      '--left-right',
      '--count',
      `HEAD...${REMOTE}/${MAIN_BRANCH}`,
    ]);
    const [ahead, behind] = counts.split(/\s+/).map(Number);
    if (ahead > 0 && behind > 0) {
      fail(
        `Local ${MAIN_BRANCH} diverged from ${REMOTE}/${MAIN_BRANCH} (${ahead} ahead, ${behind} behind).`,
      );
    }
    if (ahead > 0) {
      fail(
        `Local ${MAIN_BRANCH} has ${ahead} unpushed commit(s). Push to ${REMOTE} before releasing.`,
      );
    }
    fail(
      `Local ${MAIN_BRANCH} is ${behind} commit(s) behind ${REMOTE}/${MAIN_BRANCH}. Pull latest changes first.`,
    );
  }
}

function ensureTagDoesNotExist(tagName) {
  const localMatch = runGit(['tag', '--list', tagName]);
  if (localMatch === tagName) {
    fail(`Tag ${tagName} already exists locally.`);
  }

  const remoteMatch = runGit(['ls-remote', '--tags', REMOTE, `refs/tags/${tagName}`]);
  if (remoteMatch) {
    fail(`Tag ${tagName} already exists on ${REMOTE}.`);
  }
}

async function confirmRelease(tagName) {
  if (!process.stdin.isTTY) {
    fail('Cannot prompt for confirmation in a non-interactive terminal. Pass --yes to proceed.');
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    const answer = await rl.question(`\nCreate and push tag ${tagName}? [y/N] `);
    return ['y', 'yes'].includes(answer.trim().toLowerCase());
  } finally {
    rl.close();
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  checkGitState();

  const latestNum = getLatestTagNumber();
  const nextNum = opts.version ?? (latestNum !== null ? latestNum + 1 : 1);
  const nextTag = `${TAG_PREFIX}${nextNum}`;
  const prevTag = latestNum !== null ? `${TAG_PREFIX}${latestNum}` : null;

  ensureTagDoesNotExist(nextTag);
  const minBridgeApi = readMinBridgeApi();

  console.log(`\n[release] Latest tag:     ${prevTag ?? 'none'}`);
  console.log(`[release] Next tag:       ${nextTag}`);
  console.log(`[release] min_bridge_api: ${minBridgeApi}`);

  if (prevTag) {
    const commits = runGit(['log', `${prevTag}..HEAD`, '--oneline', '--no-decorate']);
    if (!commits) {
      console.log(`\n[release] Warning: no new commits since ${prevTag}.`);
    } else {
      console.log(`\n[release] Commits since ${prevTag}:\n${commits}`);
    }
  }

  if (!opts.skipChecks) {
    console.log('\n[release] Running yarn typecheck...');
    runCommand('yarn', ['typecheck']);
  } else {
    console.log('\n[release] Skipping typecheck (--skip-checks).');
  }

  if (opts.dryRun) {
    console.log(`\n[release] Dry run complete. Would create and push ${nextTag} to ${REMOTE}.`);
    return;
  }

  if (!opts.yes) {
    const confirmed = await confirmRelease(nextTag);
    if (!confirmed) {
      console.log('[release] Aborted.');
      return;
    }
  }

  console.log(`\n[release] Creating and pushing ${nextTag}...`);
  runCommand('git', ['tag', '-a', nextTag, '-m', `Release ${nextTag}`]);
  runCommand('git', ['push', REMOTE, nextTag]);

  console.log(`\n[release] Done! Tag ${nextTag} pushed to ${REMOTE}.`);
  console.log(`[release] Track the build at: ${ACTIONS_URL}`);
}

main().catch(err => {
  fail(err instanceof Error ? err.message : String(err));
});
