# Nevatal 应用文档

## 概述
Nevatal 是包含 React 前端和 Django 后端的开源 AI 工具平台，支持 OpenAI、Google Gemini 和 OpenRouter。

## 国际化
- 使用 `i18next` 和 `react-i18next`
- 翻译按语言和命名空间存放在 `src/locales/<locale>/`
- `en` 为默认和回退语言
- 语言选择保存在浏览器，并同步到后端会话

## 本地化路径
本地化页面使用 `/zh-CN/` 等语言前缀。切换语言时保留当前等效页面。

## SEO
每个本地化页面都有本地化标题、描述、规范 URL 和 hreflang。站点地图包含可索引的本地化静态页面。

## 翻译规范
- 不翻译代码、枚举值、API 字段、URL 和数据库字段
- 保留插值占位符
- 不自动翻译用户内容
- 未审核翻译不得标记为已审核

## 验证
运行 `npm --prefix hub run i18n:check` 检查翻译键、空值和占位符。
