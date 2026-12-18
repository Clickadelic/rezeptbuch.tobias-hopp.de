import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { execFileSync } from 'node:child_process';

function validateVersion(version) {
    if (!version || !/^[0-9][0-9A-Za-z.+_-]*$/.test(version)) {
        throw new Error('APP_VERSION must start with a digit and contain only letters, digits, dots, plus signs, underscores, or hyphens.');
    }

    return version;
}

const command = process.argv[2];

if (command === 'sync') {
    const version = validateVersion(parseEnv(readFileSync('.env', 'utf8')).APP_VERSION);
    writeFileSync('VERSION', `${version}\n`);
    console.log(`Synced version ${version} to VERSION.`);
} else if (command === 'install-hook') {
    const hook = execFileSync('git', ['rev-parse', '--git-path', 'hooks/pre-commit'], { encoding: 'utf8' }).trim();
    writeFileSync(hook, '#!/bin/sh\nset -e\ncd "$(git rev-parse --show-toplevel)"\nnode scripts/version.mjs sync\ngit add -- VERSION\n', { flag: 'wx', mode: 0o755 });
    console.log(`Installed pre-commit hook at ${hook}.`);
} else if (command === 'prepare') {
    const version = validateVersion(readFileSync('VERSION', 'utf8').trim());
    if (!process.env.GITHUB_ENV) {
        throw new Error('GITHUB_ENV is required to prepare a deployment.');
    }
    writeFileSync('.app-version', version);
    appendFileSync(process.env.GITHUB_ENV, `VITE_APP_VERSION=${version}\n`);
} else if (command === 'badge') {
    const version = validateVersion(readFileSync('VERSION', 'utf8').trim());
    const readme = readFileSync('readme.md', 'utf8');
    const marker = /<!-- version-badge:start -->[\s\S]*?<!-- version-badge:end -->/g;
    if ([...readme.matchAll(marker)].length !== 1) {
        throw new Error('Expected exactly one version badge marker in readme.md.');
    }
    const badgeVersion = encodeURIComponent(version.replaceAll('-', '--').replaceAll('_', '__'));
    const badge = `<!-- version-badge:start -->\n![Version](https://img.shields.io/badge/version-v${badgeVersion}-blue)\n<!-- version-badge:end -->`;
    writeFileSync('readme.md', readme.replace(marker, () => badge));
} else {
    throw new Error('Expected sync, install-hook, prepare, or badge.');
}
