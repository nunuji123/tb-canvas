/**
 * 性能监控工具
 * 用于监控Canvas表格的渲染性能
 */
class PerformanceMonitor {
    constructor() {
        this.metrics = {
            renderTimes: [],
            memoryUsage: [],
            fps: [],
            scrollPerformance: []
        };
        
        this.startTime = performance.now();
        this.frameCount = 0;
        this.lastFrameTime = performance.now();
        
        this.init();
    }
    
    /**
     * 初始化性能监控
     */
    init() {
        // 监控FPS
        this.monitorFPS();
        
        // 监控内存使用
        this.monitorMemory();
    }
    
    /**
     * 监控FPS
     */
    monitorFPS() {
        const measureFPS = () => {
            const now = performance.now();
            const delta = now - this.lastFrameTime;
            
            if (delta > 0) {
                const fps = 1000 / delta;
                this.metrics.fps.push({
                    timestamp: now,
                    fps: fps
                });
                
                // 保持最近100帧的数据
                if (this.metrics.fps.length > 100) {
                    this.metrics.fps.shift();
                }
            }
            
            this.lastFrameTime = now;
            this.frameCount++;
            
            requestAnimationFrame(measureFPS);
        };
        
        requestAnimationFrame(measureFPS);
    }
    
    /**
     * 监控内存使用
     */
    monitorMemory() {
        if (performance.memory) {
            setInterval(() => {
                const memory = performance.memory;
                this.metrics.memoryUsage.push({
                    timestamp: performance.now(),
                    used: memory.usedJSHeapSize,
                    total: memory.totalJSHeapSize,
                    limit: memory.jsHeapSizeLimit
                });
                
                // 保持最近100次的数据
                if (this.metrics.memoryUsage.length > 100) {
                    this.metrics.memoryUsage.shift();
                }
            }, 1000);
        }
    }
    
    /**
     * 记录渲染时间
     */
    recordRenderTime(renderTime) {
        this.metrics.renderTimes.push({
            timestamp: performance.now(),
            renderTime: renderTime
        });
        
        // 保持最近100次的数据
        if (this.metrics.renderTimes.length > 100) {
            this.metrics.renderTimes.shift();
        }
    }
    
    /**
     * 记录滚动性能
     */
    recordScrollPerformance(scrollTime, dataSize) {
        this.metrics.scrollPerformance.push({
            timestamp: performance.now(),
            scrollTime: scrollTime,
            dataSize: dataSize
        });
        
        // 保持最近100次的数据
        if (this.metrics.scrollPerformance.length > 100) {
            this.metrics.scrollPerformance.shift();
        }
    }
    
    /**
     * 获取平均渲染时间
     */
    getAverageRenderTime() {
        if (this.metrics.renderTimes.length === 0) return 0;
        
        const total = this.metrics.renderTimes.reduce((sum, metric) => sum + metric.renderTime, 0);
        return total / this.metrics.renderTimes.length;
    }
    
    /**
     * 获取平均FPS
     */
    getAverageFPS() {
        if (this.metrics.fps.length === 0) return 0;
        
        const total = this.metrics.fps.reduce((sum, metric) => sum + metric.fps, 0);
        return total / this.metrics.fps.length;
    }
    
    /**
     * 获取内存使用统计
     */
    getMemoryStats() {
        if (this.metrics.memoryUsage.length === 0) return null;
        
        const latest = this.metrics.memoryUsage[this.metrics.memoryUsage.length - 1];
        const avgUsed = this.metrics.memoryUsage.reduce((sum, metric) => sum + metric.used, 0) / this.metrics.memoryUsage.length;
        
        return {
            current: latest,
            average: avgUsed,
            peak: Math.max(...this.metrics.memoryUsage.map(m => m.used))
        };
    }
    
    /**
     * 生成性能报告
     */
    generateReport() {
        const report = {
            timestamp: new Date().toISOString(),
            uptime: performance.now() - this.startTime,
            totalFrames: this.frameCount,
            averageFPS: this.getAverageFPS(),
            averageRenderTime: this.getAverageRenderTime(),
            memoryStats: this.getMemoryStats(),
            renderCount: this.metrics.renderTimes.length,
            scrollCount: this.metrics.scrollPerformance.length
        };
        
        return report;
    }
    
    /**
     * 导出性能数据
     */
    exportData() {
        return {
            metrics: this.metrics,
            report: this.generateReport()
        };
    }
    
    /**
     * 重置监控数据
     */
    reset() {
        this.metrics = {
            renderTimes: [],
            memoryUsage: [],
            fps: [],
            scrollPerformance: []
        };
        
        this.startTime = performance.now();
        this.frameCount = 0;
        this.lastFrameTime = performance.now();
    }
    
    /**
     * 销毁监控器
     */
    destroy() {
        // 清理定时器等资源
        this.metrics = null;
    }
}

/**
 * 性能测试工具
 */
class PerformanceTester {
    constructor(table) {
        this.table = table;
        this.monitor = new PerformanceMonitor();
    }
    
    /**
     * 测试渲染性能
     */
    async testRenderPerformance(dataSizes = [1000, 5000, 10000, 20000]) {
        const results = [];
        
        console.log('开始渲染性能测试...');
        
        for (const size of dataSizes) {
            const testData = this.generateTestData(size);
            
            // 预热
            this.table.setData(testData.slice(0, 100));
            
            // 实际测试
            const startTime = performance.now();
            this.table.setData(testData);
            const endTime = performance.now();
            
            const renderTime = endTime - startTime;
            this.monitor.recordRenderTime(renderTime);
            
            results.push({
                dataSize: size,
                renderTime: renderTime,
                fps: this.monitor.getAverageFPS()
            });
            
            console.log(`${size}行数据渲染时间: ${renderTime.toFixed(2)}ms`);
            
            // 等待一下再进行下一次测试
            await this.sleep(100);
        }
        
        return results;
    }
    
    /**
     * 测试滚动性能
     */
    async testScrollPerformance(dataSize = 10000, scrollSteps = 10) {
        const testData = this.generateTestData(dataSize);
        this.table.setData(testData);
        
        const results = [];
        const scrollDistance = this.table.getMaxScrollTop() / scrollSteps;
        
        console.log('开始滚动性能测试...');
        
        for (let i = 0; i < scrollSteps; i++) {
            const startTime = performance.now();
            
            // 模拟滚动
            this.table.scrollTop = i * scrollDistance;
            this.table.calculateVisibleRange();
            this.table.render();
            
            const endTime = performance.now();
            const scrollTime = endTime - startTime;
            
            this.monitor.recordScrollPerformance(scrollTime, dataSize);
            
            results.push({
                step: i,
                scrollTime: scrollTime,
                scrollPosition: i * scrollDistance
            });
            
            await this.sleep(50);
        }
        
        return results;
    }
    
    /**
     * 测试排序性能
     */
    async testSortPerformance(dataSize = 10000) {
        const testData = this.generateTestData(dataSize);
        this.table.setData(testData);
        
        const results = [];
        const columns = this.table.config.columns.filter(col => col.sortable);
        
        console.log('开始排序性能测试...');
        
        for (const column of columns) {
            const startTime = performance.now();
            this.table.sort(column.key, 'asc');
            const endTime = performance.now();
            
            const sortTime = endTime - startTime;
            
            results.push({
                column: column.key,
                sortTime: sortTime,
                dataSize: dataSize
            });
            
            console.log(`按${column.title}排序耗时: ${sortTime.toFixed(2)}ms`);
            
            await this.sleep(100);
        }
        
        return results;
    }
    
    /**
     * 生成测试数据
     */
    generateTestData(size) {
        const data = [];
        for (let i = 0; i < size; i++) {
            data.push({
                id: i + 1,
                name: `用户${i + 1}`,
                age: Math.floor(Math.random() * 50) + 20,
                email: `user${i + 1}@example.com`,
                phone: `138${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}`,
                city: ['北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '西安'][Math.floor(Math.random() * 8)],
                company: `公司${Math.floor(Math.random() * 100) + 1}`,
                salary: Math.floor(Math.random() * 50000) + 10000
            });
        }
        return data;
    }
    
    /**
     * 延时函数
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    /**
     * 生成完整性能报告
     */
    async generateFullReport() {
        console.log('开始生成完整性能报告...');
        
        const renderResults = await this.testRenderPerformance();
        const scrollResults = await this.testScrollPerformance();
        const sortResults = await this.testSortPerformance();
        
        const report = {
            timestamp: new Date().toISOString(),
            renderPerformance: renderResults,
            scrollPerformance: scrollResults,
            sortPerformance: sortResults,
            monitorReport: this.monitor.generateReport()
        };
        
        console.log('性能测试完成:', report);
        return report;
    }
    
    /**
     * 销毁测试器
     */
    destroy() {
        this.monitor.destroy();
    }
}

// 导出到全局
if (typeof window !== 'undefined') {
    window.PerformanceMonitor = PerformanceMonitor;
    window.PerformanceTester = PerformanceTester;
}

// 支持ES6模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PerformanceMonitor, PerformanceTester };
}
