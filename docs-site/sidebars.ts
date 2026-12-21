import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

/**
 * 侧边栏对应手册章节。文档由 scripts/sync-docs.mjs 从仓库 README.md / ROADMAP.md / docs/ 生成。
 */
const sidebars: SidebarsConfig = {
  tutorialSidebar: [
    'index',
    'overview',
    {
      type: 'category',
      label: '使用指南',
      items: ['user-guide', 'user-guide-en'],
    },
    {
      type: 'category',
      label: '项目参考',
      items: ['design', 'roadmap'],
    },
  ],
};

export default sidebars;
