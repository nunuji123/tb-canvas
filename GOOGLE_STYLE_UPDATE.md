# Google Material Design 风格更新

## 🎨 设计更新概述

CanvasTable 组件已全面升级为 Google Material Design 风格，提供更现代、优雅的用户界面体验。

## ✨ 主要更新内容

### 1. 颜色方案升级
- **主色调**: 采用 Google 官方蓝色 `#1a73e8`
- **背景色**: 纯白色背景 `#ffffff`
- **文字色**: 深色主文字 `#202124`，次要文字 `#5f6368`
- **状态色**: 
  - 成功: `#34a853` (Google 绿色)
  - 警告: `#fbbc04` (Google 黄色)
  - 错误: `#ea4335` (Google 红色)
- **分割线**: 浅灰色 `#e8eaed`

### 2. 视觉设计优化
- **圆角设计**: 表格容器使用 8px 圆角
- **阴影效果**: 添加柔和的多层阴影，增强层次感
- **边框优化**: 移除粗重边框，使用细分割线
- **间距调整**: 增加行高至 48px，表头高度至 56px

### 3. 交互体验提升
- **悬停效果**: 行悬停时显示浅灰色背景
- **选中状态**: 选中行使用圆角矩形和 Google 蓝色背景
- **字体优化**: 表头使用 500 字重，增强视觉层次
- **触摸友好**: 优化触摸操作体验

### 4. 布局改进
- **表头设计**: 白色背景，深色文字，底部细分割线
- **列分割线**: 在列之间添加垂直分割线
- **行分割线**: 使用更细的水平分割线
- **内容边距**: 增加单元格内容左右边距
- **滚动条**: 右侧显示Google风格的滚动条，支持点击跳转
- **行操作**: 滚动条左侧显示固定的操作按钮列，始终可见，提升操作效率

## 🔧 技术实现

### 新增方法
```javascript
// 圆角矩形绘制
roundRect(ctx, x, y, width, height, radius)

// 字体渲染优化
optimizeFontRendering()

// 滚动条渲染
renderScrollbar()

// 滚动条点击处理
handleScrollbarClick(y)

// 行操作按钮渲染
renderRowActions(ctx, rowIndex, y, rowHeight, styles, rowActions)

// 操作按钮点击处理
handleActionButtonClick(x, y)

// 设置行操作配置
setRowActions(actions)

// 启用/禁用行操作
setRowActionsEnabled(enabled)

// 设置行操作悬停模式
setRowActionsHoverMode(showOnHover)
```

### 样式配置
```javascript
styles: {
    headerBgColor: '#ffffff',        // 白色表头背景
    headerTextColor: '#202124',      // 深色表头文字
    rowBgColor: '#ffffff',           // 白色行背景
    rowHoverColor: '#f8f9fa',       // 浅灰色悬停
    rowSelectedColor: '#e8f0fe',     // Google蓝色选中
    borderColor: '#dadce0',          // 浅灰色边框
    textColor: '#202124',            // 深色文字
    secondaryTextColor: '#5f6368',   // 次要文字颜色
    dividerColor: '#e8eaed',         // 分割线颜色
    shadowColor: 'rgba(60, 64, 67, 0.3)', // 阴影颜色
    accentColor: '#1a73e8',          // Google蓝色
    successColor: '#34a853',         // Google绿色
    warningColor: '#fbbc04',         // Google黄色
    errorColor: '#ea4335',           // Google红色
    // 操作按钮样式
    actionButtonBg: '#ffffff',       // 按钮背景色
    actionButtonBorder: '#dadce0',   // 按钮边框色
    actionButtonText: '#5f6368',     // 按钮文字色
    actionButtonHoverBg: '#f8f9fa', // 按钮悬停背景色
    actionButtonHoverBorder: '#1a73e8', // 按钮悬停边框色
    actionButtonHoverText: '#1a73e8'    // 按钮悬停文字色
}

// 行操作配置
rowActions: {
    enabled: false,                  // 是否启用行操作
    width: 120,                     // 操作按钮区域宽度
    actions: [],                    // 操作按钮列表
    buttonHeight: 28,               // 按钮高度
    buttonSpacing: 8,               // 按钮间距
    showOnHover: true               // 悬停时显示
}
```

## 📱 响应式设计

- 支持高分辨率显示器 (Retina, 4K)
- 设备像素比自动适配
- 触摸操作优化
- 移动端友好

## 🎯 使用示例

```javascript
const table = new CanvasTable('#container', {
    width: 1000,
    height: 500,
    rowHeight: 48,        // Material Design 行高
    headerHeight: 56,     // Material Design 表头高度
    columns: columns,
    // 启用行操作
    rowActions: {
        enabled: true,
        width: 120,
        actions: [
            { key: 'edit', title: '编辑' },
            { key: 'delete', title: '删除' }
        ],
        buttonHeight: 28,
        buttonSpacing: 8,
        showOnHover: true
    },
    styles: {
        // 可以覆盖默认样式
        accentColor: '#custom-blue'
    }
});

// 监听操作按钮点击事件
table.canvas.addEventListener('action:click', (event) => {
    const [actionKey, rowIndex, rowData, action] = event.detail;
    console.log('操作:', actionKey, '行:', rowIndex, '数据:', rowData);
});

// 动态设置行操作
table.setRowActions([
    { key: 'rename', title: '重命名' },
    { key: 'copy', title: '复制' },
    { key: 'delete', title: '删除' }
]);
```

## 🌟 演示文件

查看 `demo-google-style.html` 文件，体验完整的 Google Material Design 风格表格。
查看 `demo-row-actions.html` 文件，体验行操作功能。
查看 `layout-test.html` 文件，体验新的布局设计（操作按钮在滚动条左侧）。
查看 `fixed-actions-demo.html` 文件，体验固定显示的操作按钮列。

## 🔄 兼容性

- 保持原有 API 完全兼容
- 新增样式配置可选
- 向后兼容所有现有功能

## 📋 更新清单

- [x] 颜色方案升级为 Google Material Design
- [x] 圆角设计和阴影效果
- [x] 字体和排版优化
- [x] 交互状态改进
- [x] 分割线和边框优化
- [x] 响应式设计增强
- [x] 触摸操作优化
- [x] 高分辨率显示器支持
- [x] Google风格滚动条
- [x] 行操作按钮功能

## 🚀 未来计划

- [ ] 深色主题支持
- [ ] 动画过渡效果
- [ ] 更多 Material Design 组件
- [ ] 主题切换功能
- [ ] 国际化支持

---

*基于 Google Material Design 3.0 规范设计*