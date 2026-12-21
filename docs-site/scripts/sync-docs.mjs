#!/usr/bin/env node
/**
 * 把仓库里的 Markdown 手册同步成 Docusaurus 可消费的 docs-site/docs/ 目录。
 *
 * ⚠️ docs-site/docs/ 是**生成物，不要手改**。真源只有一份：本仓的 README.md / ROADMAP.md / docs/。
 *    npm start / npm run build 前会自动跑（prestart / prebuild），CI 里同样如此。
 *
 * 站外链接（../README.en.md、scripts/、imgs/ 等）会被改写成 GitHub 绝对地址，
 * 因为站点用 onBrokenLinks: 'throw'，直接照搬会让构建失败。
 */

import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const siteRoot = path.resolve(here, '..');
const repoRoot = path.resolve(siteRoot, '..');

const REPO = process.env.DOCS_REPO ?? 'mongo-analyzer';
const BRANCH = process.env.DOCS_BRANCH ?? 'main';
const GITHUB = `https://github.com/whaleal-dev/${REPO}`;

/** 源路径（相对仓库根）→ 站点文档路径。没列出的不进站点。 */
const DOC_MAP = {
  'README.md': 'index.md',
  'docs/overview.md': 'overview.md',
  'docs/user-guide.md': 'user-guide.md',
  'docs/user-guide.en.md': 'user-guide-en.md',
  'docs/design.md': 'design.md',
  'ROADMAP.md': 'roadmap.md',
};

const srcDocs = path.join(repoRoot, 'docs');
const outDocs = path.join(siteRoot, 'docs');

function exists(rel) {
  try {
    return fs.statSync(path.join(repoRoot, rel));
  } catch {
    return null;
  }
}

/** 站点外的目标：文件给 blob，目录给 tree。 */
function githubUrl(rel) {
  const encoded = rel.split('/').map(encodeURIComponent).join('/');
  const stat = exists(rel);
  return stat?.isDirectory() ? `${GITHUB}/tree/${BRANCH}/${encoded}` : `${GITHUB}/blob/${BRANCH}/${encoded}`;
}

const stats = {docs: 0, internal: 0, external: 0, warnings: []};

/** 源相对路径 → 站点相对路径（在同步清单里才返回）。 */
function toSitePath(rel) {
  return DOC_MAP[rel] ?? null;
}

/** 改写单个链接目标。srcRel = 当前源文档相对仓库根的路径。 */
function rewriteTarget(target, srcRel) {
  if (/^(https?:|mailto:|tel:)/i.test(target)) return {target, anchor: ''};

  const hashAt = target.indexOf('#');
  const rawPath = hashAt === -1 ? target : target.slice(0, hashAt);
  const anchor = hashAt === -1 ? '' : target.slice(hashAt);
  if (rawPath === '') return {target: anchor, anchor: ''};

  // 从仓库根算起的绝对路径（如 /rds-sync/img/banner.svg 属其它站，保留）
  const baseDir = path.posix.dirname(srcRel);
  let abs = path.posix.normalize(path.posix.join(baseDir, rawPath));

  // 图片资源指向 docs/site 之外 → GitHub raw
  const image = /\.(png|jpe?g|gif|svg|webp)$/i.test(rawPath);
  if (abs.startsWith('..')) {
    stats.external += 1;
    return {target: `${githubUrl(abs)}${anchor}`, anchor: ''};
  }

  const siteTarget = toSitePath(abs);
  if (siteTarget) {
    const fromDir = path.posix.dirname(toSitePath(srcRel) ?? srcRel);
    const rel = path.posix.relative(fromDir, siteTarget) || path.posix.basename(siteTarget);
    stats.internal += 1;
    return {target: `${rel}${anchor}`, anchor: ''};
  }

  if (!exists(abs)) {
    stats.warnings.push(`${srcRel}: 链接目标不存在 -> ${rawPath}`);
    return {target, anchor: ''};
  }
  stats.external += 1;
  return {target: `${githubUrl(abs)}${anchor}`, anchor: ''};
}

function transform(markdown, srcRel) {
  // 仓库改名 mongodb-log → mongo-analyzer：所有指向旧仓库的绝对 URL 统一改新名。
  let out = markdown.replaceAll('github.com/whaleal-dev/mongodb-log', 'github.com/whaleal-dev/mongo-analyzer');
  // Markdown 链接与图片：[text](target)
  // 第三方外链（非 whaleal.com 系）统一注入 rel="nofollow noopener noreferrer"，避免权重外流影响本站 SEO。
  // whaleal.com 及其子域属自有站群，互链保留 dofollow。
  // Docusaurus 的 MDX 对 [text](url){:rel} 语法支持有限，这里直接输出 HTML 锚点更稳妥。
  out = out.replace(/(!?\[[^\]]*\]\()([^)\s]+)(\))/g, (whole, open, target, close) => {
    const {target: rewritten} = rewriteTarget(target, srcRel);
    const isImage = open.startsWith('![');
    const isExternalThirdParty = /^https?:\/\//i.test(rewritten) && !/(^|\/\/)([\w-]+\.)*whaleal\.com(\/|$)/i.test(rewritten);
    if (!isImage && isExternalThirdParty) {
      const text = open.slice(open.indexOf('[') + 1, open.indexOf(']')); // 取 [text]( 中的 text
      return `<a href="${rewritten}" rel="nofollow noopener noreferrer" target="_blank">${text}</a>`;
    }
    return `${open}${rewritten}${close}`;
  });
  return out;
}

function main() {
  if (!fs.existsSync(srcDocs)) {
    throw new Error(`手册目录不存在：${srcDocs}`);
  }

  fs.rmSync(outDocs, {recursive: true, force: true});
  fs.mkdirSync(outDocs, {recursive: true});

  for (const [srcRel, siteRel] of Object.entries(DOC_MAP)) {
    const from = path.join(repoRoot, srcRel);
    if (!fs.existsSync(from)) {
      throw new Error(`同步清单里的文件不存在：${srcRel}`);
    }
    const to = path.join(outDocs, siteRel);
    fs.mkdirSync(path.dirname(to), {recursive: true});
    const source = fs.readFileSync(from, 'utf8');
    fs.writeFileSync(to, transform(source, srcRel), 'utf8');
    stats.docs += 1;
  }

  console.log(
    `[sync-docs] README/ROADMAP/docs/ → docs-site/docs/ ：${stats.docs} 篇文档，` +
      `站内链接 ${stats.internal} 个，改写为 GitHub 绝对地址 ${stats.external} 个`,
  );
  for (const w of stats.warnings) console.warn(`[sync-docs] ⚠️ ${w}`);
}

main();
