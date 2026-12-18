import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const script = resolve('scripts/version.mjs');

function run(directory, command, env = {}) {
    return execFileSync(process.execPath, [script, command], {
        cwd: directory,
        env: { ...process.env, ...env },
        encoding: 'utf8',
        stdio: 'pipe',
    });
}

test('syncs the local version, prepares deployment, and updates the badge', () => {
    const directory = mkdtempSync(join(tmpdir(), 'rezeptbuch-version-'));
    try {
        writeFileSync(join(directory, '.env'), 'APP_VERSION="2.3.4-beta.1"\nAPP_KEY=private\n');
        run(directory, 'sync');
        assert.equal(readFileSync(join(directory, 'VERSION'), 'utf8'), '2.3.4-beta.1\n');

        const githubEnv = join(directory, 'github-env');
        run(directory, 'prepare', { GITHUB_ENV: githubEnv });
        assert.equal(readFileSync(join(directory, '.app-version'), 'utf8'), '2.3.4-beta.1');
        assert.equal(readFileSync(githubEnv, 'utf8'), 'VITE_APP_VERSION=2.3.4-beta.1\n');

        writeFileSync(join(directory, 'readme.md'), 'before\n<!-- version-badge:start -->\n<!-- version-badge:end -->\nafter\n');
        run(directory, 'badge');
        assert.match(readFileSync(join(directory, 'readme.md'), 'utf8'), /version-v2\.3\.4--beta\.1-blue/);
        assert.doesNotMatch(readFileSync(join(directory, 'readme.md'), 'utf8'), /private/);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});

test('rejects missing or invalid versions', () => {
    const directory = mkdtempSync(join(tmpdir(), 'rezeptbuch-version-'));
    try {
        writeFileSync(join(directory, '.env'), 'APP_KEY=private\n');
        assert.throws(() => run(directory, 'sync'));
        writeFileSync(join(directory, '.env'), 'APP_VERSION="bad version"\n');
        assert.throws(() => run(directory, 'sync'));
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});

test('installed pre-commit hook stages the version without staging the environment', () => {
    const directory = mkdtempSync(join(tmpdir(), 'rezeptbuch-hook-'));
    const git = (...args) => execFileSync('git', args, { cwd: directory, encoding: 'utf8', stdio: 'pipe' });
    try {
        git('init', '--quiet');
        git('config', 'user.name', 'Version Test');
        git('config', 'user.email', 'version-test@example.com');
        mkdirSync(join(directory, 'scripts'));
        copyFileSync(script, join(directory, 'scripts', 'version.mjs'));
        writeFileSync(join(directory, '.env'), 'APP_VERSION=3.0.0\nAPP_KEY=private\n');
        writeFileSync(join(directory, 'example.txt'), 'example\n');
        run(directory, 'install-hook');
        assert.throws(() => run(directory, 'install-hook'));
        git('add', 'example.txt');
        git('commit', '--quiet', '-m', 'Test version hook');
        assert.equal(git('show', 'HEAD:VERSION'), '3.0.0\n');
        assert.doesNotMatch(git('ls-tree', '-r', '--name-only', 'HEAD'), /^\.env$/m);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});
