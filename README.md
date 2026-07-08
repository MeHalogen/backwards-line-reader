# backwards-line-reader

Memory-efficient reverse line-by-line file reader supporting async iterators.

## Usage

```ts
import { readLinesReverse } from 'backwards-line-reader';

for await (const line of readLinesReverse('large-log.txt')) {
  console.log(line);
}
```
