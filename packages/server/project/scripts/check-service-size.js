import fs from 'node:fs';
import path from 'node:path';

const MAX_LINES = 2000;
const root = path.resolve('core');
const oversized = [];

function walk(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const filePath = path.join(directory, entry.name);
        if (entry.isDirectory()) walk(filePath);
        if (!entry.isFile() || !entry.name.endsWith('.service.js')) continue;

        const lines = fs.readFileSync(filePath, 'utf8').split('\n').length;
        if (lines > MAX_LINES) oversized.push(`${path.relative(process.cwd(), filePath)} (${lines} lines)`);
    }
}

walk(root);
if (oversized.length) {
    console.error(`Service files must stay below ${MAX_LINES} lines:\n${oversized.join('\n')}`);
    process.exitCode = 1;
}
