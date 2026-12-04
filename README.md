# 哔哩哔哩 for YesPlayMusic

在 [YesPlayMusic](https://github.com/qier222/YesPlayMusic) (3.0.0+) 中收听 B 站视频的音轨：搜索、粘贴链接、B 站音乐榜、分区排行、多 P 分集和合集、收藏夹、历史记录、评论与回复、字幕歌词与电台。仅供个人收听，与哔哩哔哩官方无关；基于网页端接口，B 站调整接口时可能失效。

移植并适配自 [GentleM4dman/mygo-music-bilibili](https://github.com/GentleM4dman/mygo-music-bilibili)。

[English](#english)

## 安装

### 从 GitHub 安装（推荐）

1. 打开 YesPlayMusic → **设置 → 插件 → 安装插件**。
2. 粘贴 `GuMengYu/ypm-plugin-bilibili` 或 `https://github.com/GuMengYu/ypm-plugin-bilibili`。
3. 在 **设置 → 插件 → 音乐来源**（或侧边栏左下角头像）中切换到 **哔哩哔哩**。

### 从本地文件夹安装

1. 打开 YesPlayMusic → **设置 → 插件 → 从本地文件夹安装…**。
2. 选择本仓库文件夹（包含 `plugin.json` 的目录）。
3. 在 **设置 → 插件 → 音乐来源**（或侧边栏左下角头像）中切换到 **哔哩哔哩**。

### 开发调试（软链接）

开发时可将插件目录软链接到 YesPlayMusic 的插件目录，然后在 **设置 → 插件** 点击「重新加载」：

- **macOS**：
  ```bash
  ln -s /path/to/ypm-plugin-bilibili "$HOME/Library/Application Support/YesPlayMusic/plugins/bilibili"
  ```
- **Windows**：将文件夹放到 `%APPDATA%\YesPlayMusic\plugins\bilibili\`
- **Linux**：软链接到 `~/.local/share/YesPlayMusic/plugins/bilibili`

## 音频播放（无需 ffmpeg）

YesPlayMusic 内置 `libmpv` 播放引擎，原生支持直接从 B 站服务器读取并解码分段 MP4 中的 **AAC-LC**、**HE-AAC** 以及 Hi-Res 稿件的 **FLAC** 音轨，不需要安装 `ffmpeg`，也无需授予本机程序运行权限。

- **标准 (`standard`)**：优先选取约 132 kbps 档位。
- **高音质 (`high`)**：选取最高码率 AAC 音轨。
- **无损 (`lossless`)**：优先选取 Hi-Res FLAC（需要大会员），拿不到时自动回退高音质。

## 功能概览

- **未登录**：
  - 搜索视频、专辑（多 P 视频）、UP 主；支持在搜索框直接粘贴 `bilibili.com/video/...`、`b23.tv/...`、`bili2233.cn/...`、BV 号或 av 号（带 `?p=3` 时该分 P 排在首位）；热搜与搜索联想。
  - **首页**：私人/相关推荐电台卡片（`modes`）、B 站音乐榜（周榜）、音乐区热门、音乐区新鲜投稿。
  - **发现页**：顶部标签页切换「排行榜 / 收藏合集 / 关注」，支持筛选全站排行榜、综合热门、入站必刷等榜单。
  - **专辑与歌手页**：多 P 视频作为专辑按分 P 列出；单 P 所属合集展示完整合集；UP 主主页展示最新投稿（最多 500 个）与合集/系列。
  - **播放页**：相关推荐电台、相似歌曲、评论第一页、歌曲右键菜单（「播放相关推荐电台」「在 B 站打开」）。
- **登录后**（支持 B 站网页登录与 App 扫码登录，可在插件设置里切换）：
  - 默认收藏夹作为「我喜欢的音乐」，支持红心喜欢/取消；其他收藏夹及订阅的合集作为歌单（自动展开多 P 视频），支持创建、重命名、删除及增删歌曲；订阅合集同时展示在「收藏的专辑」中。
  - **个人主页**：等级、大会员标识、关注/粉丝数与自建收藏夹。
  - **发现页 → 收藏合集**：按收藏夹展示卡片，可在插件设置「收藏合集顺序」中自定义置顶顺序（只影响本地展示，不修改 B 站收藏夹）。
  - **发现页 → 关注**：关注 UP 主的最新投稿与关注列表，支持关注/取消关注。
  - **历史与评论**：最近播放历史；全部分页评论、点赞评论、发表/回复评论。
  - **字幕歌词**：自动读取视频自带 CC 字幕或 AI 字幕；同时有外语与中文字幕时，自动按时间轴配对作为原文与翻译。

## 隐私说明

登录后的会话 Cookie 仅保存在本机 YesPlayMusic 的插件数据目录中，并仅发送给 B 站域名。退出登录会清除本地记录；如需在服务端注销设备，请在哔哩哔哩手机 App 的登录设备管理中下线。

## 开发与测试

需要 Node.js 22+：

```bash
npm run check       # 语法检查
npm test            # 运行离线单元测试（登录、歌词、流媒体、歌单、评论、首页与发现页）
npm run test:live   # 运行未登录状态下的真实 B 站接口集成测试与分页去重测试
```

---

## English

Listen to the audio of Bilibili videos in [YesPlayMusic](https://github.com/qier222/YesPlayMusic) (3.0.0+). Ported from [GentleM4dman/mygo-music-bilibili](https://github.com/GentleM4dman/mygo-music-bilibili). For personal listening; not affiliated with Bilibili.

- **No ffmpeg required**: YesPlayMusic uses `libmpv`, which natively decodes AAC-LC, HE-AAC, and FLAC in fragmented MP4 directly from Bilibili CDN URLs with custom headers.
- **Signed out**: search videos/uploaders/links (`bilibili.com`, `b23.tv`, `bili2233.cn`, BV/av IDs), hot searches, suggestions, Home modes & song grids, Discover charts, multi-part & collection albums, uploader pages, first-page comments, similar tracks, and Related Radio.
- **Signed in**: WebView sign-in or QR code prompt (configurable in plugin settings), Liked tracks (default favorites folder), playlists with multi-part expansion (create, rename, delete, add/remove tracks), Saved Collections with custom order, Saved Albums, Following feed & list, Profile stats, history, paginated comments & replies, and subtitle lyrics with bilingual translation pairing.

## License

MIT
