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
            rowHeight: 48, // 增加行高，更符合Material Design
            headerHeight: 56, // 增加表头高度
            rowNumWidth: 60,
            columns: [],
            // 行操作配置
            rowActions: {
                enabled: false,
                width: 120, // 操作按钮区域宽度
                actions: [], // 操作按钮列表
                buttonHeight: 28, // 按钮高度
                buttonSpacing: 8, // 按钮间距
                showOnHover: true // 悬停时显示
            },
            styles: {
                // Google Material Design 颜色方案
                headerBgColor: '#ffffff', // 白色背景
                headerTextColor: '#202124', // 深色文字
                rowBgColor: '#ffffff', // 白色行背景
                rowHoverColor: '#f8f9fa', // 浅灰色悬停
                rowSelectedColor: '#e8f0fe', // Google蓝色选中
                borderColor: '#dadce0', // 浅灰色边框
                textColor: '#202124', // 深色文字
                secondaryTextColor: '#5f6368', // 次要文字颜色
                dividerColor: '#e8eaed', // 分割线颜色
                shadowColor: 'rgba(60, 64, 67, 0.3)', // 阴影颜色
                accentColor: '#1a73e8', // Google蓝色
                successColor: '#34a853', // Google绿色
                warningColor: '#fbbc04', // Google黄色
                errorColor: '#ea4335', // Google红色
                // 操作按钮样式
                actionButtonBg: '#ffffff',
                actionButtonBorder: '#dadce0',
                actionButtonText: '#5f6368',
                actionButtonHoverBg: '#f8f9fa',
                actionButtonHoverBorder: '#1a73e8',
                actionButtonHoverText: '#1a73e8'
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
        
        // Google Material Design 样式 - 移除边框，添加阴影和圆角
        this.canvas.style.border = 'none';
        this.canvas.style.borderRadius = '8px';
        this.canvas.style.boxShadow = '0 1px 3px 0 rgba(60, 64, 67, 0.3), 0 4px 8px 3px rgba(60, 64, 67, 0.15)';
        this.canvas.style.cursor = 'default';
        this.canvas.style.backgroundColor = '#ffffff';
        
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
        this.renderScrollbar(); // 添加滚动条渲染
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
        
        // 表头背景 - 使用白色背景
        ctx.fillStyle = styles.headerBgColor;
        ctx.fillRect(0, 0, config.width, headerHeight);
        
        // 表头底部阴影线
        ctx.strokeStyle = styles.dividerColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, headerHeight - 1);
        ctx.lineTo(config.width, headerHeight - 1);
        ctx.stroke();
        
        // 行号列头
        ctx.fillStyle = styles.headerTextColor;
        ctx.font = '500 14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('#', rowNumWidth / 2, headerHeight / 2);
        
        // 数据列头
        let x = rowNumWidth;
        config.columns.forEach(column => {
            const text = column.title;
            const textWidth = ctx.measureText(text).width;
            const textX = x + (column.width - textWidth) / 2;
            
            ctx.fillStyle = styles.headerTextColor;
            ctx.font = '500 14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
            ctx.fillText(text, textX, headerHeight / 2);
            
            // 列分割线
            ctx.strokeStyle = styles.dividerColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x, 8);
            ctx.lineTo(x, headerHeight - 8);
            ctx.stroke();
            
            x += column.width;
        });
        
        // 重置字体
        ctx.font = '14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.textAlign = 'left';
    }
    
    /**
     * 渲染行号
     */
    renderRowNumbers() {
        const { ctx, config, visibleRange, scrollTop } = this;
        const { rowHeight, headerHeight, rowNumWidth, styles } = config;
        
        ctx.fillStyle = styles.secondaryTextColor;
        ctx.font = '13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.textAlign = 'center';
        
        for (let i = visibleRange.start; i < visibleRange.end; i++) {
            const y = headerHeight + (i - visibleRange.start) * rowHeight + rowHeight / 2;
            const rowNum = i + 1;
            
            ctx.fillText(rowNum.toString(), rowNumWidth / 2, y);
        }
        
        ctx.textAlign = 'left';
        ctx.font = '14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    }
    
    /**
     * 渲染数据行
     */
    renderRows() {
        const { ctx, config, visibleRange, data, hoveredRow, selectedRow } = this;
        const { rowHeight, headerHeight, rowNumWidth, styles, rowActions } = config;
        
        for (let i = visibleRange.start; i < visibleRange.end; i++) {
            const rowData = data[i];
            if (!rowData) continue;
            
            const y = headerHeight + (i - visibleRange.start) * rowHeight;
            
            // 行背景
            if (i === selectedRow) {
                // 选中行 - 使用圆角矩形和Google蓝色
                ctx.fillStyle = styles.rowSelectedColor;
                this.roundRect(ctx, 0, y, config.width, rowHeight, 4);
                ctx.fill();
            } else if (i === hoveredRow) {
                // 悬停行 - 使用浅灰色
                ctx.fillStyle = styles.rowHoverColor;
                ctx.fillRect(0, y, config.width, rowHeight);
            } else {
                // 普通行 - 使用白色背景
                ctx.fillStyle = styles.rowBgColor;
                ctx.fillRect(0, y, config.width, rowHeight);
            }
            
            // 渲染单元格数据
            let x = rowNumWidth;
            config.columns.forEach(column => {
                const cellValue = rowData[column.key];
                const cellText = this.formatCellValue(cellValue, column.type);
                
                // 文本截断
                const maxWidth = column.width - 20; // 增加左右边距
                const truncatedText = this.truncateText(cellText, maxWidth);
                
                // 根据数据类型设置颜色
                let textColor = styles.textColor;
                if (column.type === 'number') {
                    textColor = styles.accentColor;
                } else if (column.type === 'boolean') {
                    textColor = cellValue ? styles.successColor : styles.errorColor;
                }
                
                ctx.fillStyle = textColor;
                ctx.font = '14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
                ctx.fillText(truncatedText, x + 10, y + rowHeight / 2);
                
                x += column.width;
            });
            
            // 渲染行操作按钮
            if (rowActions.enabled && rowActions.actions.length > 0) {
                this.renderRowActions(ctx, i, y, rowHeight, styles, rowActions);
            }
        }
    }
    
    /**
     * 渲染网格线
     */
    renderGrid() {
        const { ctx, config, visibleRange } = this;
        const { rowHeight, headerHeight, rowNumWidth, styles, rowActions } = config;
        
        // 使用更细的分割线
        ctx.strokeStyle = styles.dividerColor;
        ctx.lineWidth = 0.5;
        
        // 计算数据区域的右边界（排除操作按钮区域和滚动条）
        const scrollbarWidth = 12;
        const actionsWidth = rowActions.enabled ? rowActions.width : 0;
        const dataRightEdge = config.width - scrollbarWidth - actionsWidth;
        
        // 垂直线 - 只在列之间绘制细线
        let x = rowNumWidth;
        config.columns.forEach(column => {
            ctx.beginPath();
            ctx.moveTo(x, headerHeight);
            ctx.lineTo(x, config.height);
            ctx.stroke();
            x += column.width;
        });
        
        // 如果启用了行操作，在操作区域左侧添加分割线
        if (rowActions.enabled) {
            ctx.beginPath();
            ctx.moveTo(dataRightEdge, headerHeight);
            ctx.lineTo(dataRightEdge, config.height);
            ctx.stroke();
        }
        
        // 水平线 - 只在行之间绘制细线
        for (let i = 1; i <= visibleRange.end - visibleRange.start; i++) {
            const y = headerHeight + i * rowHeight;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(config.width, y);
            ctx.stroke();
        }
        
        // 重置线宽
        ctx.lineWidth = 1;
    }
    
    /**
     * 绘制圆角矩形
     */
    roundRect(ctx, x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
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
        
        // 检查是否点击了滚动条
        if (this.isClickOnScrollbar(x, y)) {
            this.handleScrollbarClick(y);
            return;
        }
        
        // 检查是否点击了行操作按钮
        if (this.config.rowActions.enabled) {
            const actionClick = this.handleActionButtonClick(x, y);
            if (actionClick) {
                return;
            }
        }
        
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
     * 处理操作按钮点击
     */
    handleActionButtonClick(x, y) {
        const { rowActions, width, headerHeight, rowHeight } = this.config;
        const { buttonHeight, buttonSpacing } = rowActions;
        
        if (!rowActions.enabled || rowActions.actions.length === 0) return false;
        
        // 检查是否在操作按钮区域内（滚动条左侧）
        const scrollbarWidth = 12;
        const actionsWidth = rowActions.width;
        const actionsX = width - scrollbarWidth - actionsWidth;
        
        if (x < actionsX || x >= width - scrollbarWidth) return false;
        
        // 计算行索引
        const rowIndex = Math.floor((y - headerHeight) / rowHeight) + this.visibleRange.start;
        if (rowIndex < 0 || rowIndex >= this.data.length) return false;
        
        // 计算按钮索引
        const buttonX = x - actionsX;
        const buttonIndex = Math.floor(buttonX / (buttonHeight + buttonSpacing));
        
        if (buttonIndex >= 0 && buttonIndex < rowActions.actions.length) {
            const action = rowActions.actions[buttonIndex];
            const rowData = this.data[rowIndex];
            
            // 触发操作按钮点击事件
            this.triggerEvent('action:click', action.key, rowIndex, rowData, action);
            return true;
        }
        
        return false;
    }
    
    /**
     * 检查是否点击了滚动条
     */
    isClickOnScrollbar(x, y) {
        const { width, headerHeight } = this.config;
        const scrollbarWidth = 12;
        // 滚动条始终在最右侧
        const scrollbarX = width - scrollbarWidth;
        
        return x >= scrollbarX && y >= headerHeight;
    }
    
    /**
     * 处理滚动条点击
     */
    handleScrollbarClick(y) {
        const { headerHeight, height, rowHeight } = this.config;
        const maxScrollTop = this.getMaxScrollTop();
        
        if (maxScrollTop <= 0) return;
        
        // 计算点击位置对应的滚动位置
        const viewportHeight = height - headerHeight;
        const clickPosition = (y - headerHeight) / viewportHeight;
        const newScrollTop = Math.round(clickPosition * maxScrollTop);
        
        // 设置新的滚动位置
        this.scrollTop = Math.max(0, Math.min(newScrollTop, maxScrollTop));
        this.calculateVisibleRange();
        this.render();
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
        
        // 设置字体平滑
        this.ctx.fontSmoothingEnabled = true;
        this.ctx.fontSmoothingQuality = 'high';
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
     * 渲染滚动条
     */
    renderScrollbar() {
        const { ctx, config, scrollTop, data } = this;
        const { width, height, headerHeight, rowHeight, styles, rowActions } = config;
        
        // 只有当数据超出可视区域时才显示滚动条
        const maxScrollTop = this.getMaxScrollTop();
        if (maxScrollTop <= 0) return;
        
        const scrollbarWidth = 12;
        // 滚动条始终在最右侧
        const scrollbarX = width - scrollbarWidth;
        
        // 滚动条轨道（背景）
        ctx.fillStyle = styles.dividerColor;
        ctx.fillRect(scrollbarX, headerHeight, scrollbarWidth, height - headerHeight);
        
        // 计算滚动条滑块尺寸和位置
        const contentHeight = data.length * rowHeight;
        const viewportHeight = height - headerHeight;
        const thumbHeight = Math.max((viewportHeight / contentHeight) * viewportHeight, 30);
        const thumbY = headerHeight + (scrollTop / maxScrollTop) * (viewportHeight - thumbHeight);
        
        // 滚动条滑块
        ctx.fillStyle = styles.accentColor;
        ctx.fillRect(scrollbarX + 2, thumbY, scrollbarWidth - 4, thumbHeight);
        
        // 滚动条滑块圆角
        ctx.fillStyle = styles.accentColor;
        this.roundRect(ctx, scrollbarX + 2, thumbY, scrollbarWidth - 4, thumbHeight, 6);
        ctx.fill();
        
        // 滚动条滑块悬停效果（如果当前行被悬停）
        if (this.hoveredRow !== -1) {
            ctx.fillStyle = styles.rowHoverColor;
            this.roundRect(ctx, scrollbarX + 2, thumbY, scrollbarWidth - 4, thumbHeight, 6);
            ctx.fill();
        }
    }
    
    /**
     * 渲染行操作按钮
     */
    renderRowActions(ctx, rowIndex, y, rowHeight, styles, rowActions) {
        const { width, headerHeight } = this.config;
        const { buttonHeight, buttonSpacing, showOnHover } = rowActions;
        
        // 只有在悬停当前行时才渲染操作按钮
        if (showOnHover && this.hoveredRow !== rowIndex) {
            return;
        }
        
        // 按钮区域宽度
        const actionsWidth = rowActions.width;
        const scrollbarWidth = 12;
        
        // 操作按钮区域位置：滚动条左侧
        const actionsX = width - scrollbarWidth - actionsWidth;
        
        // 按钮容器背景
        ctx.fillStyle = styles.actionButtonBg;
        ctx.fillRect(actionsX, y, actionsWidth, rowHeight);
        
        // 按钮容器边框
        ctx.strokeStyle = styles.actionButtonBorder;
        ctx.lineWidth = 1;
        this.roundRect(ctx, actionsX, y, actionsWidth, rowHeight, 4);
        ctx.stroke();
        
        // 渲染按钮
        rowActions.actions.forEach((action, index) => {
            const buttonX = actionsX + buttonSpacing + index * (buttonHeight + buttonSpacing);
            
            // 按钮背景
            ctx.fillStyle = styles.actionButtonBg;
            this.roundRect(ctx, buttonX, y, buttonHeight, buttonHeight, 4);
            ctx.fill();
            
            // 按钮边框
            ctx.strokeStyle = styles.actionButtonBorder;
            ctx.lineWidth = 1;
            this.roundRect(ctx, buttonX, y, buttonHeight, buttonHeight, 4);
            ctx.stroke();
            
            // 按钮文本
            ctx.fillStyle = styles.actionButtonText;
            ctx.font = '14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(action.title, buttonX + buttonHeight / 2, y + buttonHeight / 2);
            
            // 按钮悬停效果（如果当前行被悬停）
            if (this.hoveredRow === rowIndex) {
                ctx.fillStyle = styles.actionButtonHoverBg;
                this.roundRect(ctx, buttonX, y, buttonHeight, buttonHeight, 4);
                ctx.fill();
                ctx.strokeStyle = styles.actionButtonHoverBorder;
                this.roundRect(ctx, buttonX, y, buttonHeight, buttonHeight, 4);
                ctx.stroke();
                ctx.fillStyle = styles.actionButtonHoverText;
                ctx.fillText(action.title, buttonX + buttonHeight / 2, y + buttonHeight / 2);
            }
        });
    }
    
    /**
     * 设置行操作配置
     */
    setRowActions(actions) {
        this.config.rowActions.actions = actions;
        this.config.rowActions.enabled = actions && actions.length > 0;
        this.render();
    }
    
    /**
     * 启用/禁用行操作
     */
    setRowActionsEnabled(enabled) {
        this.config.rowActions.enabled = enabled;
        this.render();
    }
    
    /**
     * 设置行操作悬停模式
     */
    setRowActionsHoverMode(showOnHover) {
        this.config.rowActions.showOnHover = showOnHover;
        this.render();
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
