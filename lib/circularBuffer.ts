export interface PriceSnapshot {
  price: number;
  timestamp: number;
}

export class CircularBuffer {
  private buffer: (PriceSnapshot | null)[];
  private size: number;
  private head: number;
  private count: number;

  constructor(size: number) {
    this.size = size;
    this.buffer = new Array(size).fill(null);
    this.head = 0;
    this.count = 0;
  }

  push(price: number, timestamp: number): void {
    this.buffer[this.head] = { price, timestamp };
    this.head = (this.head + 1) % this.size;
    if (this.count < this.size) this.count++;
  }

  getAll(): PriceSnapshot[] {
    const result: PriceSnapshot[] = [];
    for (let i = 0; i < this.count; i++) {
      const index = (this.head - this.count + i + this.size) % this.size;
      const item = this.buffer[index];
      if (item) result.push(item);
    }
    return result;
  }

  getRecent(hours: number): PriceSnapshot[] {
    const cutoff = Date.now() - hours * 60 * 60 * 1000;
    return this.getAll().filter((s) => s.timestamp >= cutoff);
  }

  static fromSnapshots(snapshots: PriceSnapshot[], size = 30): CircularBuffer {
    const buffer = new CircularBuffer(size);
    for (const snap of snapshots) {
      buffer.push(snap.price, snap.timestamp);
    }
    return buffer;
  }
}
