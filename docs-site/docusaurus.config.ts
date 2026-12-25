import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

/** 公开文档站：https://docs.whaleal.com/mongo-analyzer/ */
const siteUrl = process.env.DOCS_SITE_URL ?? 'https://docs.whaleal.com';
const siteBaseUrl = process.env.DOCS_SITE_BASE_URL ?? '/mongo-analyzer/';

const config: Config = {
  title: 'MongoDB 日志诊断',
  tagline: 'MongoDB 日志与 FTDC 指标离线分析工具 · 慢查询分区间统计 · 不连库不上传',
  favicon: 'img/favicon.png',
  future: {v4: true},
  headTags: [
    {
      tagName: 'script',
      attributes: {type: 'application/ld+json'},
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'MongoDB 日志诊断平台（mongo-analyzer）',
        url: 'https://docs.whaleal.com/mongo-analyzer/',
        inLanguage: 'zh-CN',
        description: 'mongo-analyzer 是本地离线 MongoDB 日志与 FTDC 指标诊断工具，慢查询分区间统计、执行计划分析，不连库不上传，提供 Docker 镜像。',
      }),
    },
    {
      // 百度统计（docs.whaleal.com 站点）：docs 域各站共用同一 ID。
      tagName: 'script',
      attributes: {},
      innerHTML: `var _hmt = _hmt || [];
if (location.hostname === 'docs.whaleal.com') {
(function() {
var hm = document.createElement("script");
hm.src = "https://hm.baidu.com/hm.js?a592df7e4a0c989182fad01e4332e365";
var s = document.getElementsByTagName("script")[0];
s.parentNode.insertBefore(hm, s);
})();
}`,
    },
  ],
  url: siteUrl,
  baseUrl: siteBaseUrl,
  organizationName: 'whaleal-dev',
  projectName: 'mongo-analyzer',
  // GA4：Docusaurus SPA 站内跳转不整页刷新，用 clientModule 的 onRouteDidUpdate
  // 统一上报 page_view（与 www/console 共用 G-JPFTDT5XS2，报表按 hostname 区分）。
  // GA4 + 百度统计 SPA 站内路由补报（百度统计首屏由 <head> hm.js 上报，故仅补站内跳转）
  clientModules: [
    require.resolve('./src/client/analytics.ts'),
    require.resolve('./src/client/baidu-tongji.ts'),
  ],
  onBrokenLinks: 'throw',

  // 手册是纯 GFM Markdown，正文含原生 HTML 横幅与 <placeholder> 文本，按 MDX 解析会构建失败。
  markdown: {format: 'md'},

  i18n: {
    defaultLocale: 'zh-Hans',
    locales: ['zh-Hans'],
  },
  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: 'docs',
          sidebarPath: './sidebars.ts',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
        sitemap: {
          // 搜索页自带 noindex, follow，不能同时出现在 sitemap 里（信号自相矛盾）。
          ignorePatterns: ['**/search'],
        },
      } satisfies Preset.Options,
    ],
  ],
  themes: [
    [
      require.resolve('@easyops-cn/docusaurus-search-local'),
      {
        hashed: true,
        language: ['zh', 'en'],
        indexDocs: true,
        indexBlog: false,
        docsRouteBasePath: 'docs',
        searchResultLimits: 10,
        searchResultContextMaxLength: 80,
      },
    ],
  ],
  themeConfig: {
    image: 'https://docs.whaleal.com/img/social-card.svg',
    navbar: {
      title: 'mongo-analyzer · Whaleal',
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'tutorialSidebar',
          position: 'left',
          label: '使用手册',
        },
        {type: 'search', position: 'right'},
        {href: 'https://www.whaleal.com', label: '官网', position: 'right'},
        {href: 'https://console.whaleal.com', label: '控制台', position: 'right'},
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: '手册',
          items: [
            {label: '手册首页', to: '/docs/'},
            {label: '使用方法与限制', to: '/docs/user-guide'},
            {label: '项目设计', to: '/docs/design'},
          ],
        },
        {
          title: '资源',
          items: [
            {label: '作者简介', href: 'https://docs.whaleal.com/resume-site/'},
          ],
        },
        {
          title: '独立子站',
          items: [
            {label: 'quick-sms', href: 'https://docs.whaleal.com/quick-sms/'},
            {label: 'aihub', href: 'https://docs.whaleal.com/aihub/'},
            {label: 'mongo-sync', href: 'https://docs.whaleal.com/mongo-sync/'},
            {label: 'rds-sync', href: 'https://docs.whaleal.com/rds-sync/'},
            {label: 'mongo-analyzer', href: 'https://docs.whaleal.com/mongo-analyzer/'},
            {label: 'mongodb-exam-web', href: 'https://docs.whaleal.com/mongodb-exam-web/'},
            {label: 'IELTS 雅思学习', href: 'https://ielts.whaleal.com/'},
          ],
        },
        {
          title: 'Whaleal 站点',
          items: [
            {label: '官网', href: 'https://www.whaleal.com'},
            {label: '产品', href: 'https://www.whaleal.com/zh/products/'},
            {label: '消息平台', href: 'https://www.whaleal.com/zh/platform/'},
            {label: '渠道集成', href: 'https://www.whaleal.com/zh/integrations/'},
            {label: '定价', href: 'https://www.whaleal.com/zh/pricing/'},
            {label: '帮助中心', href: 'https://www.whaleal.com/zh/help/cart/'},
            {label: '控制台', href: 'https://console.whaleal.com'},
            {label: '弃单挽回', href: 'https://www.whaleal.com/install/'},
          ],
        },
      ],
      copyright: `Copyright (c) ${new Date().getFullYear()} Whaleal. All rights reserved. · 沪ICP备16014802号-2`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['java', 'bash', 'json', 'properties'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
