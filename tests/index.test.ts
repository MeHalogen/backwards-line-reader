import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import { readLinesReverse } from '../src/index.js';

describe('backwards-line-reader', () => {
  it('should read file backwards line by line', async () => {
    const tempFile = './temp-backwards.txt';
    fs.writeFileSync(tempFile, 'line1\nline2\nline3\nline4');
    
    try {
      const lines: string[] = [];
      for await (const line of readLinesReverse(tempFile)) {
        lines.push(line);
      }
      expect(lines).toEqual(['line4', 'line3', 'line2', 'line1']);
    } finally {
      fs.unlinkSync(tempFile);
    }
  });
});
