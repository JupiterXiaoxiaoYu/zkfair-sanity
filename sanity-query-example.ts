/**
 * zkfair Sanity Query 示例
 *
 * 正确的查询方式
 */

import { createClient } from '@sanity/client';

// 1. 创建 Sanity Client
const sanityClient = createClient({
  projectId: 'hi0ztzip',
  dataset: 'production',      // ✅ dataset 名称在这里配置
  apiVersion: '2024-01-01',
  useCdn: true,               // 使用 CDN 加速
});

// 2. 查询单个 Topic（通过 topicId）
async function getTopicById(topicId: number) {
  const query = `
    *[_type == "topic" && topicId == $topicId][0] {
      topicId,
      title,
      description,
      "imageUrl": image.asset->url,
      category,
      tags,
      status,
      createdAt
    }
  `;

  const topic = await sanityClient.fetch(query, { topicId });
  return topic;
}

// 3. 查询所有已发布的 Topics
async function getAllPublishedTopics() {
  const query = `
    *[_type == "topic" && status == "published"] | order(topicId asc) {
      topicId,
      title,
      description,
      "imageUrl": image.asset->url,
      category,
      tags,
      duration,
      createdAt
    }
  `;

  const topics = await sanityClient.fetch(query);
  return topics;
}

// 4. 查询所有 Topics（包括 draft）
async function getAllTopics() {
  const query = `
    *[_type == "topic"] | order(topicId asc) {
      topicId,
      title,
      description,
      "imageUrl": image.asset->url,
      category,
      tags,
      status,
      duration,
      createdAt
    }
  `;

  const topics = await sanityClient.fetch(query);
  return topics;
}

// 5. 按分类查询 Topics
async function getTopicsByCategory(category: string) {
  const query = `
    *[_type == "topic" && category == $category && status == "published"] | order(topicId asc) {
      topicId,
      title,
      description,
      "imageUrl": image.asset->url,
      category,
      tags
    }
  `;

  const topics = await sanityClient.fetch(query, { category });
  return topics;
}

// 6. 搜索 Topics（标题或描述包含关键词）
async function searchTopics(keyword: string) {
  const query = `
    *[_type == "topic" && status == "published" && (
      title match $keyword ||
      description match $keyword
    )] | order(topicId desc) {
      topicId,
      title,
      description,
      "imageUrl": image.asset->url,
      category,
      tags
    }
  `;

  const topics = await sanityClient.fetch(query, { keyword: `*${keyword}*` });
  return topics;
}

// 7. 获取 Topic 数量
async function getTopicCount() {
  const query = `count(*[_type == "topic" && status == "published"])`;
  const count = await sanityClient.fetch(query);
  return count;
}

// 8. 获取最新的 N 个 Topics
async function getLatestTopics(limit: number = 10) {
  const query = `
    *[_type == "topic" && status == "published"] | order(createdAt desc) [0...$limit] {
      topicId,
      title,
      description,
      "imageUrl": image.asset->url,
      category,
      tags,
      createdAt
    }
  `;

  const topics = await sanityClient.fetch(query, { limit });
  return topics;
}

// 示例用法
async function examples() {
  console.log('=== Sanity Query 示例 ===\n');

  // 1. 获取 Topic 1
  console.log('1. 获取 Topic 1:');
  const topic1 = await getTopicById(1);
  console.log(topic1);
  console.log();

  // 2. 获取所有已发布的 Topics
  console.log('2. 获取所有已发布的 Topics:');
  const allTopics = await getAllPublishedTopics();
  console.log(`找到 ${allTopics.length} 个 Topics`);
  console.log(allTopics);
  console.log();

  // 3. 按分类查询
  console.log('3. 按分类查询 (technology):');
  const techTopics = await getTopicsByCategory('technology');
  console.log(techTopics);
  console.log();

  // 4. 搜索
  console.log('4. 搜索关键词 "fair":');
  const searchResults = await searchTopics('fair');
  console.log(searchResults);
  console.log();

  // 5. 获取总数
  console.log('5. 获取 Topic 总数:');
  const count = await getTopicCount();
  console.log(`总共 ${count} 个已发布的 Topics`);
  console.log();

  // 6. 获取最新 5 个 Topics
  console.log('6. 获取最新 5 个 Topics:');
  const latestTopics = await getLatestTopics(5);
  console.log(latestTopics);
}

// 导出函数
export {
  sanityClient,
  getTopicById,
  getAllPublishedTopics,
  getAllTopics,
  getTopicsByCategory,
  searchTopics,
  getTopicCount,
  getLatestTopics,
};

// 运行示例
if (import.meta.url === `file://${process.argv[1]}`) {
  examples().catch(console.error);
}
