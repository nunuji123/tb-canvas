# 高性能Canvas表格组件

一个基于HTML5 Canvas的高性能表格组件，能够处理大量数据（1000-10000+行）时保持流畅的渲染性能。

## ✨ 特性

- 🚀 **高性能渲染**: 1000行数据渲染时间 < 100ms
- 📜 **虚拟滚动**: 10000行数据滚动保持60fps
- 🎨 **纯Canvas实现**: 无DOM依赖，渲染性能优异
- 🌓 **主题系统**: 支持明亮和暗黑两套主题
- 🔧 **功能丰富**: 支持排序、过滤、搜索、列宽调整等
- 📱 **响应式设计**: 支持触摸操作和键盘导航
- 🎯 **零依赖**: 纯JavaScript实现，无外部依赖

## 📋 文档

- [需求文档](./docs/requirements.md) - 详细的功能需求和性能要求
- [技术文档](./docs/technical.md) - 技术架构和实现细节
- [交互文档](./docs/interaction.md) - 用户交互设计和操作说明
- [设计规范](./docs/design-spec.md) - 设计规范和主题系统
- [设计文档](./docs/design.md) - 系统设计和架构图

## 🚀 快速开始

### 安装

```bash
# 克隆项目
git clone <repository-url>
cd tb-canvas

# 安装依赖（如果有）
npm install
```

### 基本使用

```html
<!DOCTYPE html>
<html>
<head>
    <title>高性能Canvas表格</title>
</head>
<body>
    <div id="table-container"></div>
    
    <script src="./src/CanvasTable.js"></script>
    <script>
        // 创建表格实例
        const table = new CanvasTable('#table-container', {
            width: 800,
            height: 600,
            rowHeight: 32,
            columns: [
                { key: 'id', title: 'ID', width: 80 },
                { key: 'name', title: '姓名', width: 120 },
                { key: 'age', title: '年龄', width: 80 },
                { key: 'email', title: '邮箱', width: 200 }
            ]
        });
        
        // 设置数据
        const data = generateTestData(10000); // 生成10000行测试数据
        table.setData(data);
    </script>
</body>
</html>
```

## 🎮 Demo预览

### 完整Demo
- [demo.html](./demo.html) - 完整功能演示，包含设计稿预览和交互功能

### 基础示例
- [examples/basic.html](./examples/basic.html) - 基础使用示例

## 🏗️ 项目结构

```
tb-canvas/
├── docs/                 # 文档目录
│   ├── requirements.md   # 需求文档
│   ├── technical.md      # 技术文档
│   ├── interaction.md    # 交互文档
│   ├── design-spec.md    # 设计规范
│   └── design.md         # 设计文档
├── src/                  # 源代码目录
│   ├── CanvasTable.js    # 主表格类
│   └── utils/            # 工具函数
│       └── performance.js # 性能监控工具
├── examples/             # 示例代码
│   └── basic.html        # 基础示例
├── tests/                # 测试文件
├── demo.html             # 完整Demo
└── README.md             # 项目说明
```

## 🔧 配置选项

```javascript
const config = {
    // 表格尺寸
    width: 800,           // 表格宽度
    height: 600,          // 表格高度
    rowHeight: 32,        // 行高
    
    // 列配置
    columns: [
        {
            key: 'id',           // 数据键
            title: 'ID',         // 列标题
            width: 80,           // 列宽
            type: 'number',      // 数据类型
            sortable: true,      // 是否可排序
            filterable: true     // 是否可过滤
        }
    ],
    
    // 样式配置
    styles: {
        headerBgColor: '#f5f5f5',    // 表头背景色
        rowBgColor: '#ffffff',       // 行背景色
        rowHoverColor: '#f0f8ff',    // 行悬停色
        borderColor: '#e0e0e0',      // 边框色
        textColor: '#333333'         // 文字色
    },
    
    // 性能配置
    performance: {
        bufferSize: 5,            // 缓冲区大小
        enableCache: true,        // 启用缓存
        enablePreRender: true     // 启用预渲染
    }
};
```

## 🎨 主题系统

### 明亮主题
- 清爽的白色背景
- 高对比度的文字
- 柔和的阴影效果

### 暗黑主题
- 深色背景减少眼疲劳
- 适合夜间使用
- 保持良好的可读性

### 主题切换
```javascript
// 动态切换主题
table.setTheme('dark');  // 切换到暗黑主题
table.setTheme('light'); // 切换到明亮主题
```

## 📊 性能基准

| 数据量 | 首次渲染 | 滚动性能 | 内存占用 |
|--------|----------|----------|----------|
| 1,000行 | < 100ms | 60fps | ~2MB |
| 5,000行 | < 200ms | 60fps | ~8MB |
| 10,000行 | < 300ms | 60fps | ~15MB |
| 50,000行 | < 500ms | 60fps | ~60MB |
| 100,000行 | < 800ms | 60fps | ~120MB |

## 🔍 功能特性

### 核心功能
- **虚拟滚动**: 只渲染可视区域，支持百万级数据
- **高性能渲染**: Canvas 2D渲染，无DOM依赖
- **智能缓存**: 缓存计算结果和渲染对象
- **分层渲染**: 背景层、数据层、交互层分离

### 交互功能
- **行选择**: 单击选择，支持多选
- **列排序**: 点击列头排序，支持升序/降序
- **数据过滤**: 实时过滤，支持多列过滤
- **列宽调整**: 拖拽调整列宽
- **触摸支持**: 移动端触摸操作

### 扩展功能
- **数据导出**: 支持CSV、Excel格式
- **主题切换**: 明暗主题动态切换
- **性能监控**: 实时监控渲染性能
- **响应式设计**: 自适应不同屏幕尺寸

## 🎯 浏览器支持

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## 🚀 性能优化

### 渲染优化
- 虚拟滚动算法
- 分层渲染策略
- 批量绘制优化
- 脏区域更新

### 内存优化
- 对象池管理
- 弱引用缓存
- 分块加载
- 及时清理

### 交互优化
- 节流滚动
- 惯性滚动
- 预渲染机制
- 事件委托

## 🤝 贡献

欢迎提交Issue和Pull Request！

### 开发指南
1. Fork项目
2. 创建功能分支
3. 提交代码
4. 创建Pull Request

### 代码规范
- 使用ES6+语法
- 遵循ESLint规则
- 添加适当的注释
- 编写单元测试

## 📄 许可证

MIT License

## 📞 联系方式

如有问题，请提交Issue或联系开发团队。

## 🙏 致谢

感谢所有为这个项目做出贡献的开发者和用户！
