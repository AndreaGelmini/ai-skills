import { createHash } from 'node:crypto';
import { lstat, mkdir, readFile, readdir, mkdtemp, writeFile, link, rename, rm, rmdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';

export const hash = (value: string | Buffer) => createHash('sha256').update(value).digest('hex');
export const json = (value: unknown) => JSON.stringify(value, null, 2) + '\n';
export const absent = (error: unknown) => (error as NodeJS.ErrnoException)?.code === 'ENOENT';
export function expect(ok: unknown, message: string): asserts ok { if (!ok) throw new Error(message); }

// Only validated workspace-relative components; never follow managed symlinks.
export class ManagedFiles {
  readonly root: string;
  constructor(workspace: string) { this.root = resolve(workspace); }
  private parts(relative: string): string[] {
    if (!relative) return [];
    const parts = relative.split('/');
    expect(parts.every(p => p && p !== '.' && p !== '..' && !/[\\\u0000-\u001f]/.test(p) && (process.platform !== 'win32' || !p.includes(':'))), 'Invalid managed relative path');
    return parts;
  }
  async dir(relative: string, create = false): Promise<string> {
    let path = this.root; expect((await lstat(path)).isDirectory(), 'Invalid workspace directory');
    for (const part of this.parts(relative)) {
      path = join(path, part);
      if (create) { try { await mkdir(path, { mode: 0o700 }); } catch (e) { if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e; } }
      expect((await lstat(path)).isDirectory(), `Invalid managed directory: ${relative}`);
    }
    return path;
  }
  async path(relative: string, create = false): Promise<string> {
    const parts = this.parts(relative); const name = parts.pop(); expect(name, 'Missing managed file name');
    const parent = await this.dir(parts.join('/'), create); const target = join(parent, name);
    try { expect((await lstat(target)).isFile(), `Invalid managed file: ${relative}`); } catch (e) { if (!absent(e)) throw e; }
    return target;
  }
  async read(relative: string): Promise<string> { return readFile(await this.path(relative), 'utf8'); }
  async list(relative: string): Promise<string[]> { return readdir(await this.dir(relative)); }
  async write(relative: string, raw: string, immutable = false): Promise<void> {
    const target = await this.path(relative, true); const parent = await this.dir(this.parts(relative).slice(0, -1).join('/'));
    const temp = await mkdtemp(join(parent, '.write-'));
    try { const file = join(temp, 'data'); await writeFile(file, raw, { flag: 'wx', mode: 0o600 });
      if (immutable) await link(file, target); else await rename(file, target);
    } finally { await rm(temp, { recursive: true, force: true }); }
  }
  async lock<T>(relative: string, fn: () => Promise<T>, label: string): Promise<T> {
    const parts = this.parts(relative); const name = parts.pop(); expect(name, 'Missing lock name');
    const lock = join(await this.dir(parts.join('/'), true), name);
    try { await mkdir(lock, { mode: 0o700 }); } catch (e) { if ((e as NodeJS.ErrnoException).code === 'EEXIST') throw new Error(`${label} writer locked; inspect before recovery`); throw e; }
    try { return await fn(); } finally { await rmdir(lock); }
  }
}
