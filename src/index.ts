import * as fs from 'node:fs';

export interface ReverseLineReaderOptions {
  bufferSize?: number;
  separator?: string;
}

export async function* readLinesReverse(
  filePath: string,
  options: ReverseLineReaderOptions = {}
): AsyncGenerator<string, void, unknown> {
  const bufferSize = options.bufferSize ?? 4096;
  const separator = options.separator ?? '\n';
  
  const fd = await new Promise<number>((resolve, reject) => {
    fs.open(filePath, 'r', (err, fd) => {
      if (err) reject(err);
      else resolve(fd);
    });
  });

  try {
    const stats = await new Promise<fs.Stats>((resolve, reject) => {
      fs.fstat(fd, (err, stats) => {
        if (err) reject(err);
        else resolve(stats);
      });
    });

    let position = stats.size;
    let carry = '';

    const buffer = Buffer.alloc(bufferSize);

    while (position > 0) {
      const length = Math.min(bufferSize, position);
      position -= length;

      await new Promise<number>((resolve, reject) => {
        fs.read(fd, buffer, 0, length, position, (err, bytesRead) => {
          if (err) reject(err);
          else resolve(bytesRead);
        });
      });

      const chunk = buffer.toString('utf8', 0, length) + carry;
      const lines = chunk.split(separator);
      
      // The first element might be incomplete since we read backward
      carry = lines.shift() ?? '';

      for (let i = lines.length - 1; i >= 0; i--) {
        yield lines[i]!;
      }
    }

    if (carry) {
      yield carry;
    }
  } finally {
    await new Promise<void>((resolve, reject) => {
      fs.close(fd, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
}
