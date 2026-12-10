import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import assert from "node:assert/strict";
import { create, extract } from "tar";

test("extract unpacks a gzipped tarball with strip=1", async () => {
  const root = await mkdtemp(join(tmpdir(), "lopkg-tar-"));
  const archive = join(root, "archive.tgz");
  const sourceDir = join(root, "src");
  const pkgDir = join(sourceDir, "pkg");
  const nestedFile = join(pkgDir, "hello.txt");

  try {
    await mkdir(pkgDir, { recursive: true });
    await writeFile(nestedFile, "hello from tarball");

    await create({ file: archive, gzip: true, cwd: sourceDir }, ["pkg"]);

    const extractTo = join(root, "out");
    await mkdir(extractTo, { recursive: true });
    await extract({ file: archive, strip: 1, cwd: extractTo });

    const content = await readFile(join(extractTo, "hello.txt"), "utf8");
    assert.equal(content, "hello from tarball");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("create and extract round-trip nested paths", async () => {
  const root = await mkdtemp(join(tmpdir(), "lopkg-tar-"));
  const archive = join(root, "nested.tar");
  const sourceDir = join(root, "src");
  const nested = join(sourceDir, "a", "b", "deep.txt");

  try {
    await mkdir(join(sourceDir, "a", "b"), { recursive: true });
    await writeFile(nested, "nested");

    await create({ file: archive, cwd: sourceDir }, ["a"]);

    const extractTo = join(root, "dest");
    await mkdir(extractTo, { recursive: true });
    await extract({ file: archive, cwd: extractTo });

    const content = await readFile(join(extractTo, "a", "b", "deep.txt"), "utf8");
    assert.equal(content, "nested");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});