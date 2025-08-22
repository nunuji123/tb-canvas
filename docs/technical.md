# 高性能Canvas表格技术文档

## 1. 技术架构

### 1.1 核心技术栈
- **渲染引擎**: HTML5 Canvas 2D Context
- **语言**: 纯JavaScript ES6+
- **性能优化**: RequestAnimationFrame, 虚拟滚动, 分层渲染
- **主题系统**: CSS变量 + JavaScript动态切换
- **事件系统**: 自定义事件 + 事件委托

### 1.2 架构设计
```
┌─────────────────────────────────────────┐
│                UI Layer                 │
│  ┌─────────────┐  ┌─────────────────┐  │
│  │ Theme System│  │ Responsive UI   │  │
│  └─────────────┘  └─────────────────┘  │
├─────────────────────────────────────────┤
│            Canvas Manager               │
│  ┌─────────────┐  ┌─────────────────┐  │
│  │Renderer     │  │ Layer Manager   │  │
│  └─────────────┘  └─────────────────┘  │
├─────────────────────────────────────────┤
│         Virtual Scrolling Engine        │
│  ┌─────────────┐  ┌─────────────────┐  │
│  │Scroll Calc  │  │ Buffer Manager  │  │
│  └─────────────┘  └─────────────────┘  │
├─────────────────────────────────────────┤
│           Data Manager                 │
│  ┌─────────────┐  ┌─────────────────┐  │
│  │Data Cache   │  │ Sort/Filter     │  │
│  └─────────────┘  └─────────────────┘  │
├─────────────────────────────────────────┤
│            Event Handler                │
│  ┌─────────────┐  ┌─────────────────┐  │
│  │Mouse Events │  │ Touch/Keyboard  │  │
│  └─────────────┘  └─────────────────┘  │
└─────────────────────────────────────────┘
```

### 1.3 模块职责
- **UI Layer**: 主题管理、响应式布局、用户界面
- **Canvas Manager**: Canvas渲染、图层管理、性能优化
- **Virtual Scrolling Engine**: 虚拟滚动算法、缓冲区管理
- **Data Manager**: 数据缓存、排序过滤、数据操作
- **Event Handler**: 事件处理、交互逻辑、用户输入

## 2. 关键技术实现

### 2.1 虚拟滚动算法
```javascript
class VirtualScroller {
    constructor(config) {
        this.rowHeight = config.rowHeight;
        this.visibleHeight = config.height - config.headerHeight;
        this.bufferSize = config.performance.bufferSize;
    }
    
    calculateVisibleRange(scrollTop, totalRows) {
        // 计算可视区域起始行
        const start = Math.floor(scrollTop / this.rowHeight);
        
        // 计算可视区域结束行（包含缓冲区）
        const visibleRows = Math.ceil(this.visibleHeight / this.rowHeight);
        const end = Math.min(start + visibleRows + this.bufferSize, totalRows);
        
        return { start, end, visibleRows };
    }
    
    updateScrollPosition(deltaY) {
        const newScrollTop = this.scrollTop + deltaY;
        const maxScrollTop = this.getMaxScrollTop();
        
        // 边界检查
        if (newScrollTop >= 0 && newScrollTop <= maxScrollTop) {
            this.scrollTop = newScrollTop;
            return true;
        }
        return false;
    }
}
```

### 2.2 分层渲染策略
```javascript
class LayerRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.layers = new Map();
    }
    
    // 背景层：表格网格线、背景色
    renderBackgroundLayer() {
        const { ctx, config } = this;
        
        // 使用Path2D批量绘制网格线
        const gridPath = new Path2D();
        
        // 垂直线
        let x = config.rowNumWidth;
        config.columns.forEach(column => {
            gridPath.moveTo(x, 0);
            gridPath.lineTo(x, this.canvas.height);
            x += column.width;
        });
        
        // 水平线
        for (let i = 0; i <= this.visibleRange.end - this.visibleRange.start; i++) {
            const y = config.headerHeight + i * config.rowHeight;
            gridPath.moveTo(0, y);
            gridPath.lineTo(this.canvas.width, y);
        }
        
        ctx.stroke(gridPath);
    }
    
    // 数据层：单元格内容、文字
    renderDataLayer() {
        // 只渲染可视区域的数据
        for (let i = this.visibleRange.start; i < this.visibleRange.end; i++) {
            this.renderRow(i);
        }
    }
    
    // 交互层：选中状态、hover效果
    renderInteractionLayer() {
        if (this.selectedRow !== -1) {
            this.renderSelectionHighlight();
        }
        if (this.hoveredRow !== -1) {
            this.renderHoverHighlight();
        }
    }
}
```

### 2.3 主题系统实现
```javascript
class ThemeManager {
    constructor() {
        this.currentTheme = 'light';
        this.themes = {
            light: {
                '--bg-primary': '#ffffff',
                '--bg-secondary': '#f8f9fa',
                '--bg-header': '#f5f5f5',
                '--bg-hover': '#f0f8ff',
                '--bg-selected': '#e3f2fd',
                '--text-primary': '#333333',
                '--text-secondary': '#666666',
                '--border-color': '#e0e0e0',
                '--shadow-color': 'rgba(0,0,0,0.1)'
            },
            dark: {
                '--bg-primary': '#1e1e1e',
                '--bg-secondary': '#2d2d2d',
                '--bg-header': '#3c3c3c',
                '--bg-hover': '#404040',
                '--bg-selected': '#0078d4',
                '--text-primary': '#ffffff',
                '--text-secondary': '#cccccc',
                '--border-color': '#404040',
                '--shadow-color': 'rgba(255,255,255,0.1)'
            }
        };
    }
    
    switchTheme(themeName) {
        if (this.themes[themeName]) {
            this.currentTheme = themeName;
            this.applyTheme();
            this.triggerEvent('theme:change', themeName);
        }
    }
    
    applyTheme() {
        const theme = this.themes[this.currentTheme];
        Object.entries(theme).forEach(([property, value]) => {
            document.documentElement.style.setProperty(property, value);
        });
    }
    
    getThemeColor(colorKey) {
        return this.themes[this.currentTheme][colorKey] || 
               this.themes.light[colorKey];
    }
}
```

### 2.4 性能优化技术

#### 2.4.1 渲染优化
```javascript
class RenderOptimizer {
    constructor() {
        this.renderQueue = [];
        this.isRendering = false;
        this.lastRenderTime = 0;
        this.targetFPS = 60;
        this.frameInterval = 1000 / this.targetFPS;
    }
    
    // 批量渲染优化
    batchRender() {
        if (this.isRendering) return;
        
        this.isRendering = true;
        requestAnimationFrame(() => {
            const now = performance.now();
            
            if (now - this.lastRenderTime >= this.frameInterval) {
                this.processRenderQueue();
                this.lastRenderTime = now;
            }
            
            this.isRendering = false;
        });
    }
    
    // 脏区域更新
    updateDirtyRegion(x, y, width, height) {
        this.renderQueue.push({ x, y, width, height });
        this.batchRender();
    }
}
```

#### 2.4.2 内存优化
```javascript
class MemoryManager {
    constructor() {
        this.objectPool = new Map();
        this.cache = new WeakMap();
        this.maxCacheSize = 1000;
    }
    
    // 对象池管理
    getFromPool(key) {
        if (this.objectPool.has(key)) {
            const pool = this.objectPool.get(key);
            return pool.length > 0 ? pool.pop() : null;
        }
        return null;
    }
    
    returnToPool(key, obj) {
        if (!this.objectPool.has(key)) {
            this.objectPool.set(key, []);
        }
        
        const pool = this.objectPool.get(key);
        if (pool.length < this.maxCacheSize) {
            pool.push(obj);
        }
    }
    
    // 缓存管理
    setCache(key, value) {
        this.cache.set(key, value);
    }
    
    getCache(key) {
        return this.cache.get(key);
    }
}
```

## 3. 数据结构设计

### 3.1 表格数据结构
```javascript
class TableData {
    constructor(columns, rows) {
        this.columns = columns;        // 列定义
        this.rows = rows;             // 行数据
        this.filteredRows = [];       // 过滤后的行
        this.sortedRows = [];         // 排序后的行
        this.visibleRange = {         // 可视范围
            start: 0,
            end: 0
        };
        this.selection = new Set();   // 选中的行
        this.sortState = {            // 排序状态
            column: null,
            direction: 'asc'
        };
    }
    
    // 数据操作
    addRow(rowData) {
        this.rows.push(rowData);
        this.updateVisibleRange();
    }
    
    removeRow(rowIndex) {
        this.rows.splice(rowIndex, 1);
        this.updateVisibleRange();
    }
    
    updateRow(rowIndex, rowData) {
        this.rows[rowIndex] = { ...this.rows[rowIndex], ...rowData };
    }
    
    // 排序操作
    sort(columnKey, direction = 'asc') {
        this.sortState = { column: columnKey, direction };
        
        this.sortedRows = [...this.rows].sort((a, b) => {
            const aVal = this.getValue(a, columnKey);
            const bVal = this.getValue(b, columnKey);
            
            if (direction === 'asc') {
                return this.compareValues(aVal, bVal);
            } else {
                return this.compareValues(bVal, aVal);
            }
        });
    }
    
    // 过滤操作
    filter(columnKey, filterValue) {
        if (!filterValue) {
            this.filteredRows = [];
            return;
        }
        
        this.filteredRows = this.rows.filter(row => {
            const cellValue = String(this.getValue(row, columnKey) || '');
            return cellValue.toLowerCase().includes(filterValue.toLowerCase());
        });
    }
}
```

### 3.2 列定义结构
```javascript
class Column {
    constructor(key, title, width, type = 'text') {
        this.key = key;               // 数据键
        this.title = title;           // 列标题
        this.width = width;           // 列宽
        this.type = type;             // 数据类型
        this.sortable = true;         // 是否可排序
        this.filterable = true;       // 是否可过滤
        this.resizable = true;        // 是否可调整宽度
        this.visible = true;          // 是否可见
        this.frozen = false;          // 是否冻结列
        this.align = 'left';          // 文本对齐方式
        this.formatter = null;        // 自定义格式化函数
        this.renderer = null;         // 自定义渲染器
    }
    
    // 获取格式化后的值
    getFormattedValue(value) {
        if (this.formatter) {
            return this.formatter(value);
        }
        
        switch (this.type) {
            case 'number':
                return this.formatNumber(value);
            case 'date':
                return this.formatDate(value);
            case 'boolean':
                return value ? '是' : '否';
            default:
                return String(value || '');
        }
    }
    
    // 数字格式化
    formatNumber(value) {
        if (typeof value !== 'number') return '';
        return value.toLocaleString();
    }
    
    // 日期格式化
    formatDate(value) {
        if (!value) return '';
        const date = new Date(value);
        return date.toLocaleDateString();
    }
}
```

## 4. 性能指标

### 4.1 渲染性能
- **首次渲染**: 1000行 < 100ms
- **滚动渲染**: 10000行保持60fps
- **内存占用**: 可视行数 × 行高度 × 列数

### 4.2 交互性能
- **排序**: 10000行排序 < 50ms
- **过滤**: 10000行过滤 < 30ms
- **列宽调整**: 实时响应，无延迟
- **主题切换**: < 16ms

### 4.3 扩展性能
- **100万行数据**: 支持流畅操作
- **100+列**: 支持横向滚动
- **并发操作**: 支持多用户同时操作

## 5. 兼容性要求

### 5.1 浏览器支持
- Chrome 80+ (支持Canvas 2D Context)
- Firefox 75+ (支持Canvas 2D Context)
- Safari 13+ (支持Canvas 2D Context)
- Edge 80+ (支持Canvas 2D Context)

### 5.2 设备要求
- **CPU**: 双核及以上
- **内存**: 4GB及以上
- **GPU**: 支持硬件加速的显卡
- **屏幕**: 支持触摸操作（移动端）

### 5.3 特性检测
```javascript
class FeatureDetector {
    static checkCanvasSupport() {
        const canvas = document.createElement('canvas');
        return !!(canvas.getContext && canvas.getContext('2d'));
    }
    
    static checkTouchSupport() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }
    
    static checkPerformanceAPI() {
        return 'performance' in window && 'now' in performance;
    }
    
    static checkRequestAnimationFrame() {
        return 'requestAnimationFrame' in window;
    }
}
```
