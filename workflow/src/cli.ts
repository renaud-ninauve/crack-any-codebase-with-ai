#!/usr/bin/env node
import fs from "fs";
import path from "path";

async function walk(dir: string) {
    const files = await fs.promises.readdir(dir);
    const chunks: string[][] = await Promise.all(
        files.map(async (file) => {
            const filePath = path.join(dir, file);
            const stats = await fs.promises.stat(filePath);
            if (stats.isDirectory()) return walk(filePath);
            else if (stats.isFile()) return [filePath];
            return [];
        })
    );

    return chunks.reduce((total, chunk) => total.concat(chunk), [] as string[]);
}

console.log('hello');
const nbLines = 50;
const projectDir = '/Users/reninauv/workspace/java25/fbp-pearl-apps/services/api-merch';
const files = await walk(projectDir);
const filtered = files.filter(file =>
    file.startsWith(path.join(projectDir, 'src', 'main'))
    && file.endsWith(".java")
    && !file.includes("Exception"));

const prompt: string[] = [];
for (const file of filtered) {
    prompt.push(`file: ${file.substring(projectDir.length)}`);
    const fileHandle = await fs.promises.open(file);
    try {
        const lines: string[] = [];
        for await (const line of fileHandle.readLines()) {
            if (line.startsWith('import') && !line.includes('chanel')) {
                continue;
            }
            lines.push(line);
            if (lines.length >= nbLines) {
                break;
            }
        }
        for(const line of lines) {
            prompt.push(`  ${line}`);
        }
    } finally {
        await fileHandle.close();
    }
}

const size = prompt.reduce((acc, line) => acc + line.length, 0);
for(const line of prompt) {
    console.log(line);
}
console.log(`size = ${size / 1024} Ko`);