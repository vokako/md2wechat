# md2wechat 测试文档

## 二级标题示例

### 三级标题示例

这是一个普通段落，用来测试**加粗**、*斜体*和~~删除线~~的渲染效果。

## 代码块

```javascript
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log(fibonacci(10)); // 55
```

```python
def hello(name: str) -> str:
    """Say hello."""
    return f"Hello, {name}!"
```

行内代码测试：使用 `npm install` 安装依赖，然后运行 `node src/index.js`。

## 引用

> 这是一段引用文字。微信公众号的排版非常重要，好的排版能让读者更愿意阅读。
>
> 引用可以有多个段落。

## 链接

这是一个 [GitHub](https://github.com) 链接，还有 [Google](https://google.com) 和 [MDN Web Docs](https://developer.mozilla.org)。

## 图片

远程图片：

![远程图片](https://picsum.photos/id/180/600/300)

本地图片：

![本地图片](./test-image.jpg)

## 列表

### 无序列表

- 第一项内容
- 第二项内容
- 第三项内容

### 有序列表

1. 步骤一：安装工具
2. 步骤二：编写 Markdown
3. 步骤三：运行转换

## 表格

| 功能 | 状态 | 说明 |
|------|------|------|
| 标题 | ✅ | h1-h4 支持 |
| 代码块 | ✅ | 语法高亮 |
| 表格 | ✅ | 带边框样式 |
| 链接 | ✅ | 脚注格式 |

## 分割线

---

## Mermaid 图表

```mermaid
graph LR
    A[Markdown] --> B[marked 解析]
    B --> C{mermaid?}
    C -->|是| D[mmdc 渲染 SVG]
    C -->|否| E[inline style HTML]
    D --> F[base64 img]
    F --> G[微信公众号]
    E --> G
```

以上就是全部测试内容。
