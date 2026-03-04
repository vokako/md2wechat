# md2wechat

Markdown 转微信公众号富文本的 CLI 工具。转换后自动复制到剪贴板，Cmd+V 粘贴到微信编辑器即可，样式完整保留。

## 安装

```bash
npm install
npm link  # 全局可用 md2wechat 命令
```

## 使用

```bash
md2wechat article.md                        # 转换并复制到剪贴板
md2wechat article.md -o out.html            # 同时输出 HTML 文件
md2wechat article.md --preview              # 浏览器预览
md2wechat article.md -t green -f serif      # 指定主题和字体
md2wechat --list-themes                     # 查看可用主题和字体
```

### 选项

| 选项 | 说明 | 默认值 |
|------|------|--------|
| `-t, --theme <name>` | 颜色主题 | `default` |
| `-f, --font <name>` | 字体风格 | `sans` |
| `-o, --output <path>` | 输出 HTML 文件 | - |
| `--preview` | 浏览器预览 | - |
| `--list-themes` | 列出可用主题和字体 | - |

## 主题

4 种颜色主题，可与字体自由组合：

| 主题 | 风格 |
|------|------|
| `default` / `blue` | 蓝色，技术文章 |
| `green` | 绿色，清新自然 |
| `orange` | 橙色，温暖活力 |

2 种字体：

| 字体 | 说明 |
|------|------|
| `sans` | 无衬线（系统默认） |
| `serif` | 衬线（Georgia / Noto Serif） |

### 自定义主题

在 `themes/` 下新建 JSON 文件即可，结构参考 `themes/default.json`。

在 `fonts/` 下新建 JSON 文件添加字体：

```json
{ "name": "kai", "fontFamily": "'LXGW WenKai','楷体',cursive" }
```

## 支持的 Markdown 元素

- **标题**：h1 跳过（作为文章标题），h2 居中+下划线装饰，h3 左侧竖线，h4 加粗
- **段落**：15px 字号，1.8 行高，适合手机阅读
- **代码块**：语法高亮（highlight.js），暗色主题，缩进完整保留
- **行内代码**：accent 色背景标注
- **引用块**：左边框 + 浅色背景 + 斜体
- **链接**：自动转脚注格式（微信不支持外链）
- **图片**：远程图片保持 URL，本地图片自动转 base64 内嵌
- **表格**：居中对齐，accent 色表头
- **列表**：有序/无序，正常缩进
- **Mermaid 图表**：通过 [mmdr](https://github.com/1jehuang/mermaid-rs-renderer) 渲染为 PNG 内嵌
- **加粗/斜体/删除线/分割线**

## Mermaid 支持

需要安装 [mmdr](https://github.com/1jehuang/mermaid-rs-renderer)：

```bash
brew tap 1jehuang/mmdr && brew install mmdr
```

Markdown 中的 mermaid 代码块会自动渲染为 PNG 图片内嵌到文章中。

## 剪贴板

macOS 上通过 Swift 脚本将 HTML 写入 `NSPasteboard`，同时写入 `public.html` 和 `public.string` 两种格式，确保微信编辑器识别富文本，中文 UTF-8 无乱码。

## 项目结构

```
md2wechat/
├── src/
│   ├── index.js        # CLI 入口
│   ├── converter.js    # Markdown → 微信 HTML
│   ├── clipboard.js    # macOS 富文本剪贴板
│   ├── mermaid.js      # Mermaid 图表渲染
│   └── theme.js        # 主题/字体加载
├── themes/             # 颜色主题 (JSON)
├── fonts/              # 字体配置 (JSON)
└── package.json
```

## License

MIT
