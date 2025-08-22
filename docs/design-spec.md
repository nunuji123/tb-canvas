# 高性能Canvas表格设计规范

## 1. 设计原则

### 1.1 设计理念
- **简洁明了**: 界面简洁，信息层次清晰
- **高效易用**: 操作高效，学习成本低
- **美观现代**: 符合现代设计趋势
- **一致性**: 保持设计元素的一致性

### 1.2 设计目标
- 提供专业的数据展示体验
- 支持长时间使用不疲劳
- 适应不同使用场景
- 支持个性化定制

## 2. 颜色主题系统

### 2.1 明亮主题 (Light Theme)

#### 2.1.1 主色调
```css
:root {
  /* 主色调 */
  --primary-50: #e3f2fd;
  --primary-100: #bbdefb;
  --primary-500: #2196f3;
  --primary-600: #1e88e5;
  --primary-700: #1976d2;
  --primary-900: #0d47a1;
  
  /* 中性色 */
  --neutral-50: #fafafa;
  --neutral-100: #f5f5f5;
  --neutral-200: #eeeeee;
  --neutral-300: #e0e0e0;
  --neutral-400: #bdbdbd;
  --neutral-500: #9e9e9e;
  --neutral-600: #757575;
  --neutral-700: #616161;
  --neutral-800: #424242;
  --neutral-900: #212121;
}
```

#### 2.1.2 功能色
```css
:root {
  /* 背景色 */
  --bg-primary: #ffffff;
  --bg-secondary: #f8f9fa;
  --bg-tertiary: #f1f3f4;
  --bg-header: #f5f5f5;
  --bg-hover: #f0f8ff;
  --bg-selected: #e3f2fd;
  --bg-disabled: #f5f5f5;
  
  /* 文字色 */
  --text-primary: #212121;
  --text-secondary: #616161;
  --text-tertiary: #9e9e9e;
  --text-disabled: #bdbdbd;
  --text-inverse: #ffffff;
  
  /* 边框色 */
  --border-primary: #e0e0e0;
  --border-secondary: #f0f0f0;
  --border-focus: #2196f3;
  --border-error: #f44336;
  --border-warning: #ff9800;
  --border-success: #4caf50;
  
  /* 状态色 */
  --status-info: #2196f3;
  --status-success: #4caf50;
  --status-warning: #ff9800;
  --status-error: #f44336;
}
```

### 2.2 暗黑主题 (Dark Theme)

#### 2.2.1 主色调
```css
:root {
  /* 主色调 */
  --primary-50: #0d47a1;
  --primary-100: #1565c0;
  --primary-500: #42a5f5;
  --primary-600: #64b5f6;
  --primary-700: #90caf9;
  --primary-900: #e3f2fd;
  
  /* 中性色 */
  --neutral-50: #212121;
  --neutral-100: #424242;
  --neutral-200: #616161;
  --neutral-300: #757575;
  --neutral-400: #9e9e9e;
  --neutral-500: #bdbdbd;
  --neutral-600: #e0e0e0;
  --neutral-700: #eeeeee;
  --neutral-800: #f5f5f5;
  --neutral-900: #fafafa;
}
```

#### 2.2.2 功能色
```css
:root {
  /* 背景色 */
  --bg-primary: #121212;
  --bg-secondary: #1e1e1e;
  --bg-tertiary: #2d2d2d;
  --bg-header: #3c3c3c;
  --bg-hover: #404040;
  --bg-selected: #1976d2;
  --bg-disabled: #2d2d2d;
  
  /* 文字色 */
  --text-primary: #ffffff;
  --text-secondary: #e0e0e0;
  --text-tertiary: #bdbdbd;
  --text-disabled: #757575;
  --text-inverse: #212121;
  
  /* 边框色 */
  --border-primary: #404040;
  --border-secondary: #2d2d2d;
  --border-focus: #42a5f5;
  --border-error: #f44336;
  --border-warning: #ff9800;
  --border-success: #4caf50;
  
  /* 状态色 */
  --status-info: #42a5f5;
  --status-success: #66bb6a;
  --status-warning: #ffb74d;
  --status-error: #ef5350;
}
```

## 3. 字体规范

### 3.1 字体族
```css
:root {
  --font-family-primary: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  --font-family-mono: 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace;
}
```

### 3.2 字体大小
```css
:root {
  --font-size-xs: 12px;
  --font-size-sm: 14px;
  --font-size-md: 16px;
  --font-size-lg: 18px;
  --font-size-xl: 20px;
  --font-size-2xl: 24px;
}
```

### 3.3 字体权重
```css
:root {
  --font-weight-light: 300;
  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;
}
```

## 4. 间距规范

### 4.1 基础间距
```css
:root {
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
  --spacing-2xl: 48px;
}
```

### 4.2 组件间距
```css
:root {
  /* 表格间距 */
  --table-padding: var(--spacing-md);
  --table-border-radius: 8px;
  --table-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  
  /* 行间距 */
  --row-height: 48px;
  --row-padding: var(--spacing-sm);
  --row-border: 1px solid var(--border-secondary);
  
  /* 列间距 */
  --column-padding: var(--spacing-sm);
  --column-min-width: 120px;
  --column-resize-handle-width: 4px;
}
```

## 5. 组件设计规范

### 5.1 表格组件

#### 5.1.1 表头设计
```css
.table-header {
  background: var(--bg-header);
  border-bottom: 1px solid var(--border-primary);
  font-weight: var(--font-weight-semibold);
  color: var(--text-secondary);
  padding: var(--spacing-md);
  height: 56px;
  display: flex;
  align-items: center;
}
```

#### 5.1.2 行设计
```css
.table-row {
  height: var(--row-height);
  border-bottom: var(--row-border);
  transition: background-color 0.2s ease;
}

.table-row:hover {
  background: var(--bg-hover);
}

.table-row.selected {
  background: var(--bg-selected);
  border-left: 4px solid var(--primary-500);
}
```

#### 5.1.3 单元格设计
```css
.table-cell {
  padding: var(--column-padding);
  border-right: 1px solid var(--border-secondary);
  display: flex;
  align-items: center;
  min-height: var(--row-height);
}

.table-cell:last-child {
  border-right: none;
}
```

### 5.2 交互组件

#### 5.2.1 按钮设计
```css
.btn {
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: 6px;
  border: 1px solid var(--border-primary);
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn:hover {
  background: var(--bg-hover);
  border-color: var(--border-focus);
}

.btn-primary {
  background: var(--primary-500);
  color: var(--text-inverse);
  border-color: var(--primary-500);
}

.btn-primary:hover {
  background: var(--primary-600);
  border-color: var(--primary-600);
}
```

#### 5.2.2 输入框设计
```css
.input {
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--border-primary);
  border-radius: 6px;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: var(--font-size-sm);
  transition: border-color 0.2s ease;
}

.input:focus {
  outline: none;
  border-color: var(--border-focus);
  box-shadow: 0 0 0 3px rgba(33, 150, 243, 0.1);
}
```

## 6. 动画规范

### 6.1 过渡动画
```css
:root {
  --transition-fast: 0.15s ease;
  --transition-normal: 0.25s ease;
  --transition-slow: 0.35s ease;
}
```

### 6.2 动画效果
```css
/* 行选择动画 */
.row-selection {
  animation: rowSelect 0.2s ease-out;
}

@keyframes rowSelect {
  0% { transform: scale(0.98); opacity: 0.8; }
  100% { transform: scale(1); opacity: 1; }
}

/* 主题切换动画 */
.theme-transition {
  transition: background-color var(--transition-normal),
              color var(--transition-normal),
              border-color var(--transition-normal);
}

/* 滚动动画 */
.smooth-scroll {
  scroll-behavior: smooth;
}
```

## 7. 响应式设计

### 7.1 断点定义
```css
:root {
  --breakpoint-xs: 480px;
  --breakpoint-sm: 768px;
  --breakpoint-md: 1024px;
  --breakpoint-lg: 1200px;
  --breakpoint-xl: 1440px;
}
```

### 7.2 响应式规则
```css
/* 移动端 */
@media (max-width: 768px) {
  .table-container {
    padding: var(--spacing-sm);
  }
  
  .table-header {
    height: 48px;
    padding: var(--spacing-sm);
  }
  
  .table-row {
    height: 40px;
  }
}

/* 平板端 */
@media (min-width: 769px) and (max-width: 1024px) {
  .table-container {
    padding: var(--spacing-md);
  }
}

/* 桌面端 */
@media (min-width: 1025px) {
  .table-container {
    padding: var(--spacing-lg);
  }
}
```

## 8. 无障碍设计

### 8.1 对比度要求
- **正常文本**: 对比度 ≥ 4.5:1
- **大文本**: 对比度 ≥ 3:1
- **UI组件**: 对比度 ≥ 3:1

### 8.2 焦点指示
```css
:focus-visible {
  outline: 2px solid var(--border-focus);
  outline-offset: 2px;
  border-radius: 4px;
}
```

### 8.3 键盘导航
- 支持Tab键导航
- 支持方向键选择
- 支持Enter键确认
- 支持Escape键取消
