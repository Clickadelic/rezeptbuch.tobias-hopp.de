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

test('syncs the README version, prepares deployment, and updates the badge', () => {
    const directory = mkdtempSync(join(tmpdir(), 'rezeptbuch-version-'));
    try {
        writeFileSync(
            join(directory, 'readme.md'),
            'before\n<!-- app-version: 2.3.4-beta.1 -->\n<!-- version-badge:start -->\n<!-- version-badge:end -->\nafter\n',
        );
        run(directory, 'sync');
        assert.equal(readFileSync(join(directory, 'VERSION'), 'utf8'), '2.3.4-beta.1\n');

        const githubEnv = join(directory, 'github-env');
        run(directory, 'prepare', { GITHUB_ENV: githubEnv });
        assert.equal(readFileSync(join(directory, '.app-version'), 'utf8'), '2.3.4-beta.1');
        assert.equal(readFileSync(githubEnv, 'utf8'), 'VITE_APP_VERSION=2.3.4-beta.1\n');

        run(directory, 'badge');
        const readme = readFileSync(join(directory, 'readme.md'), 'utf8');
        assert.match(readme, /app-version: 2\.3\.4-beta\.1/);
        assert.match(readme, /version-v2\.3\.4--beta\.1-blue/);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});

test('rejects missing or invalid versions', () => {
    const directory = mkdtempSync(join(tmpdir(), 'rezeptbuch-version-'));
    try {
        writeFileSync(
            join(directory, 'readme.md'),
            '<!-- version-badge:start --><!-- version-badge:end -->',
        );
        assert.throws(() => run(directory, 'sync'));
        writeFileSync(join(directory, 'readme.md'), '<!-- app-version: bad version -->');
        assert.throws(() => run(directory, 'sync'));
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});

test('installed pre-commit hook stages the version without staging the environment', () => {
    const directory = mkdtempSync(join(tmpdir(), 'rezeptbuch-hook-'));
    const git = (...args) =>
        execFileSync('git', args, { cwd: directory, encoding: 'utf8', stdio: 'pipe' });
    try {
        git('init', '--quiet');
        git('config', 'user.name', 'Version Test');
        git('config', 'user.email', 'version-test@example.com');
        mkdirSync(join(directory, 'scripts'));
        copyFileSync(script, join(directory, 'scripts', 'version.mjs'));
        writeFileSync(
            join(directory, 'readme.md'),
            '<!-- app-version: 3.0.0 -->\n<!-- version-badge:start -->\n<!-- version-badge:end -->\n',
        );
        writeFileSync(join(directory, '.env'), 'APP_VERSION=9.9.9\nAPP_KEY=private\n');
        writeFileSync(join(directory, 'example.txt'), 'example\n');
        run(directory, 'install-hook');
        assert.throws(() => run(directory, 'install-hook'));
        git('add', 'example.txt');
        git('commit', '--quiet', '-m', 'Test version hook');
        assert.equal(git('show', 'HEAD:VERSION'), '3.0.0\n');
        assert.match(git('show', 'HEAD:readme.md'), /version-v3\.0\.0-blue/);
        assert.doesNotMatch(git('ls-tree', '-r', '--name-only', 'HEAD'), /^\.env$/m);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});
