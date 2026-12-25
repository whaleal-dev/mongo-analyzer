import type {ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import Heading from '@theme/Heading';

import styles from './index.module.css';

const quickRoutes = [
  {
    title: '使用方法与限制',
    description: '启动、分析 MongoDB 日志与 FTDC 指标文件、管理本地数据，以及使用前必须了解的能力边界。',
    to: '/docs/user-guide',
  },
  {
    title: '项目设计',
    description: '架构、解析算法、存储、API、资源边界与技术权衡，供维护者核对当前事实。',
    to: '/docs/design',
  },
  {
    title: '落地状态与路线',
    description: '已公开版本、发布验证记录与后续路线。',
    to: '/docs/roadmap',
  },
];

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <Heading as="h1" className="hero__title">
          MongoDB 日志诊断平台（mongo-analyzer）
        </Heading>
        <p className="hero__subtitle">{siteConfig.tagline}</p>
        <div className={styles.buttons}>
          <Link className="button button--secondary button--lg" to="/docs/">
            开始阅读手册
          </Link>
          <Link className="button button--outline button--secondary button--lg" to="/docs/user-guide">
            快速上手
          </Link>
        </div>
      </div>
    </header>
  );
}

function QuickNavigation() {
  return (
    <section className={styles.quickRoutes} aria-labelledby="quick-routes-heading">
      <div className="container">
        <Heading as="h2" id="quick-routes-heading">
          按任务进入
        </Heading>
        <p className={styles.quickRoutesIntro}>
          MongoDB 日志诊断平台：本地离线分析 MongoDB 日志与 FTDC 指标，慢查询分区间精确统计、执行计划与运行诊断；本地优先、不连库、不自动上传，提供 Docker 镜像。
        </p>
        <div className={styles.quickRouteGrid}>
          {quickRoutes.map((route) => (
            <Link className={styles.quickRoute} key={route.to} to={route.to}>
              <Heading as="h3">{route.title}</Heading>
              <p>{route.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={siteConfig.title}
      description="mongo-analyzer 是本地离线 MongoDB 日志与 FTDC 指标诊断工具，慢查询统计、执行计划分析，不连库不上传，提供 Docker 镜像。">
      {/* 首页 title 固定完整定位标题，不受文档页站点短名后缀影响 */}
      <Head><title>MongoDB 日志诊断平台（mongo-analyzer）</title></Head>
      <HomepageHeader />
      <main>
        <QuickNavigation />
      </main>
    </Layout>
  );
}
