const fs = require('fs');
const path = require('path');

const sourceRoot = path.resolve(__dirname, '../src');
const maximumLines = 2000;
const oversized = [];

const visit = directory => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const entryPath = path.join(directory, entry.name);
        if (entry.isDirectory()) {
            visit(entryPath);
        } else if (/\.(tsx|jsx)$/.test(entry.name)) {
            const lineCount = fs.readFileSync(entryPath, 'utf8').split(/\r?\n/).length;
            if (lineCount > maximumLines) oversized.push([path.relative(sourceRoot, entryPath), lineCount]);
        }
    }
};

visit(sourceRoot);

if (oversized.length) {
    console.error(`Components must not exceed ${maximumLines} lines:`);
    oversized.forEach(([file, lines]) => console.error(`  ${file}: ${lines}`));
    process.exit(1);
}

console.log(`Component size check passed (maximum ${maximumLines} lines).`);
