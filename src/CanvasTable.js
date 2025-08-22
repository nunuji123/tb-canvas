/**
 * 高性能Canvas表格组件
 * 支持大数据量渲染和虚拟滚动
 */
class CanvasTable {
    constructor(container, config = {}) {
        this.container = typeof container === 'string' ? document.querySelector(container) : container;
        this.config = this.mergeConfig(config);
        this.data = [];
        this.visibleRange = { start: 0, end: 0 };
        this.scrollTop = 0;
        this.scrollLeft = 0;
        this.selectedRow = -1;
        this.hoveredRow = -1;
        
        // 初始化组件
        this.init();
    }
    
    /**
     * 合并配置
     */
    mergeConfig(config) {
        return {
            width: 800,
            height: 600,
            rowHeight: 32,
            headerHeight: 40,
            rowNumWidth: 60,
            columns: [],
            styles: {
                headerBgColor: '#f5f5f5',
                rowBgColor: '#ffffff',
                rowHoverColor: '#f0f8ff',
                rowSelectedColor: '#e3f2fd',
                borderColor: '#e0e0e0',
                textColor: '#333333',
                headerTextColor: '#666666'
            },
            performance: {
                bufferSize: 5,
                enableCache: true,
                enablePreRender: true
            },
            ...config
        };
    }
    
    /**
     * 初始化表格
     */
    init() {
        this.createCanvas();
        this.bindEvents();
        this.render();
    }
    
    /**
     * 创建Canvas元素
     */
    createCanvas() {
        // 创建主Canvas
        this.canvas = document.createElement('canvas');
        
        // 获取设备像素比，解决高分辨率显示器文字模糊问题
        this.devicePixelRatio = window.devicePixelRatio || 1;
        
        // 设置Canvas的实际尺寸（物理像素）
        this.canvas.width = this.config.width * this.devicePixelRatio;
        this.canvas.height = this.config.height * this.devicePixelRatio;
        
        // 设置Canvas的CSS尺寸（逻辑像素）
        this.canvas.style.width = this.config.width + 'px';
        this.canvas.style.height = this.config.height + 'px';
        
        this.canvas.style.border = `1px solid ${this.config.styles.borderColor}`;
        this.canvas.style.cursor = 'default';
        
        // 获取2D上下文
        this.ctx = this.canvas.getContext('2d');
        
        // 根据设备像素比缩放上下文
        this.ctx.scale(this.devicePixelRatio, this.devicePixelRatio);
        
        // 设置字体
        this.ctx.font = '14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        this.ctx.textBaseline = 'middle';
        
        // 优化字体渲染
        this.optimizeFontRendering();
        
        // 添加到容器
        this.container.appendChild(this.canvas);
        
        // 计算可视行数
        this.visibleRows = Math.ceil((this.config.height - this.config.headerHeight) / this.config.rowHeight);
    }
    
    /**
     * 绑定事件
     */
    bindEvents() {
        // 鼠标事件
        this.canvas.addEventListener('mousemove', this.handleMouseMove.bind(this));
        this.canvas.addEventListener('click', this.handleClick.bind(this));
        this.canvas.addEventListener('wheel', this.handleWheel.bind(this));
        
        // 触摸事件（移动端支持）
        this.canvas.addEventListener('touchstart', this.handleTouchStart.bind(this));
        this.canvas.addEventListener('touchmove', this.handleTouchMove.bind(this));
        
        // 窗口大小变化
        window.addEventListener('resize', this.handleResize.bind(this));
    }
    
    /**
     * 设置数据
     */
    setData(data) {
        this.data = data;
        this.calculateVisibleRange();
        this.render();
    }
    
    /**
     * 计算可视范围
     */
    calculateVisibleRange() {
        const start = Math.floor(this.scrollTop / this.config.rowHeight);
        const end = Math.min(start + this.visibleRows + this.config.performance.bufferSize, this.data.length);
        
        this.visibleRange = { start, end };
    }
    
    /**
     * 渲染表格
     */
    render() {
        // 确保设备像素比设置正确
        this.ensureDevicePixelRatio();
        
        this.clear();
        this.renderHeader();
        this.renderRowNumbers();
        this.renderRows();
        this.renderGrid();
    }
    
    /**
     * 清空Canvas
     */
    clear() {
        // 在缩放后的上下文中，需要使用逻辑像素尺寸
        this.ctx.clearRect(0, 0, this.config.width, this.config.height);
    }
    
    /**
     * 渲染表头
     */
    renderHeader() {
        const { ctx, config } = this;
        const { headerHeight, rowNumWidth, styles } = config;
        
        // 表头背景
        ctx.fillStyle = styles.headerBgColor;
        ctx.fillRect(0, 0, config.width, headerHeight);
        
        // 行号列头
        ctx.fillStyle = styles.headerTextColor;
        ctx.fillText('#', rowNumWidth / 2, headerHeight / 2);
        
        // 数据列头
        let x = rowNumWidth;
        config.columns.forEach(column => {
            const text = column.title;
            const textWidth = ctx.measureText(text).width;
            const textX = x + (column.width - textWidth) / 2;
            
            ctx.fillText(text, textX, headerHeight / 2);
            x += column.width;
        });
        
        // 表头边框
        ctx.strokeStyle = styles.borderColor;
        ctx.lineWidth = 1;
        ctx.strokeRect(0, 0, config.width, headerHeight);
    }
    
    /**
     * 渲染行号
     */
    renderRowNumbers() {
        const { ctx, config, visibleRange, scrollTop } = this;
        const { rowHeight, headerHeight, rowNumWidth, styles } = config;
        
        ctx.fillStyle = styles.textColor;
        ctx.textAlign = 'center';
        
        for (let i = visibleRange.start; i < visibleRange.end; i++) {
            const y = headerHeight + (i - visibleRange.start) * rowHeight + rowHeight / 2;
            const rowNum = i + 1;
            
            ctx.fillText(rowNum.toString(), rowNumWidth / 2, y);
        }
        
        ctx.textAlign = 'left';
    }
    
    /**
     * 渲染数据行
     */
    renderRows() {
        const { ctx, config, visibleRange, data, hoveredRow, selectedRow } = this;
        const { rowHeight, headerHeight, rowNumWidth, styles } = config;
        
        for (let i = visibleRange.start; i < visibleRange.end; i++) {
            const rowData = data[i];
            if (!rowData) continue;
            
            const y = headerHeight + (i - visibleRange.start) * rowHeight;
            
            // 行背景
            if (i === selectedRow) {
                ctx.fillStyle = styles.rowSelectedColor;
            } else if (i === hoveredRow) {
                ctx.fillStyle = styles.rowHoverColor;
            } else {
                ctx.fillStyle = styles.rowBgColor;
            }
            
            ctx.fillRect(0, y, config.width, rowHeight);
            
            // 渲染单元格数据
            let x = rowNumWidth;
            config.columns.forEach(column => {
                const cellValue = rowData[column.key];
                const cellText = this.formatCellValue(cellValue, column.type);
                
                // 文本截断
                const maxWidth = column.width - 10;
                const truncatedText = this.truncateText(cellText, maxWidth);
                
                ctx.fillStyle = styles.textColor;
                ctx.fillText(truncatedText, x + 5, y + rowHeight / 2);
                
                x += column.width;
            });
        }
    }
    
    /**
     * 渲染网格线
     */
    renderGrid() {
        const { ctx, config, visibleRange } = this;
        const { rowHeight, headerHeight, rowNumWidth, styles } = config;
        
        ctx.strokeStyle = styles.borderColor;
        ctx.lineWidth = 1;
        
        // 垂直线
        let x = rowNumWidth;
        config.columns.forEach(column => {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, config.height);
            ctx.stroke();
            x += column.width;
        });
        
        // 水平线
        for (let i = 0; i <= visibleRange.end - visibleRange.start; i++) {
            const y = headerHeight + i * rowHeight;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(config.width, y);
            ctx.stroke();
        }
    }
    
    /**
     * 格式化单元格值
     */
    formatCellValue(value, type) {
        if (value === null || value === undefined) return '';
        
        switch (type) {
            case 'number':
                return typeof value === 'number' ? value.toString() : value;
            case 'date':
                return value instanceof Date ? value.toLocaleDateString() : value;
            case 'boolean':
                return value ? '是' : '否';
            default:
                return String(value);
        }
    }
    
    /**
     * 文本截断
     */
    truncateText(text, maxWidth) {
        const { ctx } = this;
        if (ctx.measureText(text).width <= maxWidth) return text;
        
        let truncated = text;
        while (ctx.measureText(truncated + '...').width > maxWidth && truncated.length > 0) {
            truncated = truncated.slice(0, -1);
        }
        
        return truncated + '...';
    }
    
    /**
     * 处理鼠标移动
     */
    handleMouseMove(event) {
        const rect = this.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        
        // 计算行索引
        if (y > this.config.headerHeight) {
            const rowIndex = Math.floor((y - this.config.headerHeight) / this.config.rowHeight) + this.visibleRange.start;
            if (rowIndex !== this.hoveredRow && rowIndex < this.data.length) {
                this.hoveredRow = rowIndex;
                this.render();
            }
        } else {
            if (this.hoveredRow !== -1) {
                this.hoveredRow = -1;
                this.render();
            }
        }
    }
    
    /**
     * 处理点击
     */
    handleClick(event) {
        const rect = this.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        
        if (y > this.config.headerHeight) {
            const rowIndex = Math.floor((y - this.config.headerHeight) / this.config.rowHeight) + this.visibleRange.start;
            if (rowIndex < this.data.length) {
                this.selectedRow = rowIndex;
                this.render();
                
                // 触发行选择事件
                this.triggerEvent('row:select', rowIndex, this.data[rowIndex]);
            }
        }
    }
    
    /**
     * 处理滚轮
     */
    handleWheel(event) {
        event.preventDefault();
        
        const delta = event.deltaY;
        const newScrollTop = this.scrollTop + delta;
        
        if (newScrollTop >= 0 && newScrollTop <= this.getMaxScrollTop()) {
            this.scrollTop = newScrollTop;
            this.calculateVisibleRange();
            this.render();
        }
    }
    
    /**
     * 处理触摸开始
     */
    handleTouchStart(event) {
        this.touchStartY = event.touches[0].clientY;
        this.touchStartScrollTop = this.scrollTop;
    }
    
    /**
     * 处理触摸移动
     */
    handleTouchMove(event) {
        if (!this.touchStartY) return;
        
        event.preventDefault();
        
        const deltaY = this.touchStartY - event.touches[0].clientY;
        const newScrollTop = this.touchStartScrollTop + deltaY;
        
        if (newScrollTop >= 0 && newScrollTop <= this.getMaxScrollTop()) {
            this.scrollTop = newScrollTop;
            this.calculateVisibleRange();
            this.render();
        }
    }
    
    /**
     * 处理窗口大小变化
     */
    handleResize() {
        // 重新计算尺寸
        this.render();
    }
    
    /**
     * 更新Canvas尺寸（支持动态调整）
     */
    updateCanvasSize(width, height) {
        this.config.width = width;
        this.config.height = height;
        
        // 更新设备像素比
        this.devicePixelRatio = window.devicePixelRatio || 1;
        
        // 设置Canvas的实际尺寸（物理像素）
        this.canvas.width = width * this.devicePixelRatio;
        this.canvas.height = height * this.devicePixelRatio;
        
        // 设置Canvas的CSS尺寸（逻辑像素）
        this.canvas.style.width = width + 'px';
        this.canvas.style.height = height + 'px';
        
        // 重新获取上下文（这会重置所有上下文状态）
        this.ctx = this.canvas.getContext('2d');
        
        // 重新设置上下文缩放
        this.ctx.scale(this.devicePixelRatio, this.devicePixelRatio);
        
        // 重新设置字体和基线
        this.ctx.font = '14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        this.ctx.textBaseline = 'middle';
        
        // 重新应用字体渲染优化
        this.optimizeFontRendering();
        
        // 重新计算可视行数
        this.visibleRows = Math.ceil((height - this.config.headerHeight) / this.config.rowHeight);
        
        // 重新渲染
        this.render();
    }
    
    /**
     * 优化字体渲染
     */
    optimizeFontRendering() {
        // 设置字体渲染优化
        this.ctx.textRenderingOptimization = true;
        
        // 对于高分辨率显示器，使用更清晰的字体
        if (this.devicePixelRatio > 1) {
            // 在高分辨率显示器上使用更清晰的字体设置
            this.ctx.font = '14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
        } else {
            this.ctx.font = '14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        }
        
        // 设置文本抗锯齿
        this.ctx.imageSmoothingEnabled = true;
        this.ctx.imageSmoothingQuality = 'high';
    }
    
    /**
     * 确保设备像素比设置正确
     */
    ensureDevicePixelRatio() {
        // 不需要每次都重新设置缩放，因为createCanvas中已经设置过了
        // 这个方法现在只是作为占位符，保持接口一致性
        // 如果将来需要动态调整设备像素比，可以在这里添加逻辑
    }
    
    /**
     * 获取最大滚动距离
     */
    getMaxScrollTop() {
        return Math.max(0, this.data.length * this.config.rowHeight - (this.config.height - this.config.headerHeight));
    }
    
    /**
     * 触发事件
     */
    triggerEvent(eventName, ...args) {
        const event = new CustomEvent(eventName, { detail: args });
        this.canvas.dispatchEvent(event);
    }
    
    /**
     * 设置列宽
     */
    setColumnWidth(columnKey, width) {
        const column = this.config.columns.find(col => col.key === columnKey);
        if (column) {
            column.width = width;
            this.render();
        }
    }
    
    /**
     * 排序数据
     */
    sort(columnKey, direction = 'asc') {
        const column = this.config.columns.find(col => col.key === columnKey);
        if (!column || !column.sortable) return;
        
        this.data.sort((a, b) => {
            let aVal = a[columnKey];
            let bVal = b[columnKey];
            
            if (column.type === 'number') {
                aVal = Number(aVal) || 0;
                bVal = Number(bVal) || 0;
            } else {
                aVal = String(aVal || '');
                bVal = String(bVal || '');
            }
            
            if (direction === 'asc') {
                return aVal > bVal ? 1 : -1;
            } else {
                return aVal < bVal ? 1 : -1;
            }
        });
        
        this.render();
        this.triggerEvent('data:sort', columnKey, direction);
    }
    
    /**
     * 过滤数据
     */
    filter(columnKey, value) {
        if (!value) {
            this.filteredData = null;
        } else {
            this.filteredData = this.data.filter(row => {
                const cellValue = String(row[columnKey] || '');
                return cellValue.toLowerCase().includes(value.toLowerCase());
            });
        }
        
        this.render();
        this.triggerEvent('data:filter', columnKey, value);
    }
    
    /**
     * 销毁表格
     */
    destroy() {
        // 移除事件监听器
        this.canvas.removeEventListener('mousemove', this.handleMouseMove);
        this.canvas.removeEventListener('click', this.handleClick);
        this.canvas.removeEventListener('wheel', this.handleWheel);
        this.canvas.removeEventListener('touchstart', this.handleTouchStart);
        this.canvas.removeEventListener('touchmove', this.handleTouchMove);
        
        // 移除Canvas元素
        if (this.canvas.parentNode) {
            this.canvas.parentNode.removeChild(this.canvas);
        }
    }
}

// 导出到全局
if (typeof window !== 'undefined') {
    window.CanvasTable = CanvasTable;
}

// 支持ES6模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CanvasTable;
}
