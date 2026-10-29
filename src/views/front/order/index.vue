<template>
    <div class="front-order-total-container">
        <div class="front-order-container" id="app">
            <!-- 标题 -->
            <header class="front-order-header">
                <div class="front-order-title-box">
                    <h1 class="front-order-title-text">Phantom Orders</h1>
                </div>
            </header>

            <!-- 筛选栏 -->
            <section class="front-order-filter-bar">
                <div class="front-order-input-group">
                    <input 
                        type="text" 
                        v-model="searchQuery" 
                        placeholder="SEARCH ORDER ID OR PRODUCT..." 
                        class="front-order-input"
                        @keyup.enter="handleSearch"
                    >
                </div>
                <select v-model="statusFilter" class="front-order-select">
                    <option value="">ALL STATUS</option>
                    <option value="pending">PENDING</option>
                    <option value="paid">PAID</option>
                    <option value="shipped">SHIPPED</option>
                    <option value="completed">COMPLETED</option>
                </select>
                <button @click="handleSearch" class="front-order-btn">EXECUTE</button>
            </section>

            <!-- 表格 -->
            <main class="front-order-table-wrapper">
                <table class="front-order-table">
                    <thead>
                        <tr>
                            <th class="front-order-th">Order ID</th>
                            <th class="front-order-th">Product Info</th>
                            <th class="front-order-th">Buyer</th>
                            <th class="front-order-th">Amount</th>
                            <th class="front-order-th">Date</th>
                            <th class="front-order-th">Status</th>
                            <th class="front-order-th">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="order in filteredOrders" :key="order.id" class="front-order-row">
                            <td class="front-order-td" style="font-family: 'Courier New', monospace; color: var(--p5-red); font-weight: bold;">
                                #{{ order.id }}
                            </td>
                            <td class="front-order-td">
                                <div class="front-order-product-cell">
                                    <img :src="order.productImage" :alt="order.productName + ' product image'" class="front-order-product-img">
                                    <div class="front-order-product-info">
                                        <span class="front-order-product-name">{{ order.productName }}</span>
                                        <span class="front-order-product-category">{{ order.category }}</span>
                                    </div>
                                </div>
                            </td>
                            <td class="front-order-td">{{ order.buyer }}</td>
                            <td class="front-order-td">
                                <span class="front-order-amount">¥{{ order.amount }}</span>
                            </td>
                            <td class="front-order-td" style="opacity: 0.8; font-size: 0.9rem;">{{ order.date }}</td>
                            <td class="front-order-td">
                                <span :class="['front-order-status', getStatusClass(order.status)]">
                                    {{ order.status }}
                                </span>
                            </td>
                            <td class="front-order-td" style="text-align: center;">
                                <button class="front-order-action-btn" @click="viewDetail(order)" title="View Details">
                                    <i class="fas fa-chevron-right"></i>
                                </button>
                            </td>
                        </tr>
                    </tbody>
                </table>
                
                <!-- 空状态 -->
                <div v-if="filteredOrders.length === 0" class="front-order-empty">
                    No Data Found In The Metaverse
                </div>
            </main>

            <!-- 分页 -->
            <footer class="front-order-pagination">
                <div class="front-order-page-btn" @click="changePage('prev')"><i class="fas fa-angle-left"></i></div>
                <div 
                    v-for="page in totalPages" 
                    :key="page" 
                    class="front-order-page-btn" 
                    :class="{ active: currentPage === page }"
                    @click="currentPage = page"
                >
                    {{ page }}
                </div>
                <div class="front-order-page-btn" @click="changePage('next')"><i class="fas fa-angle-right"></i></div>
            </footer>
        </div>
    </div>
</template>
<script setup>
import { ref, computed, reactive, onMounted } from 'vue'
const searchQuery = ref('');
const statusFilter = ref('');
const currentPage = ref(1);
const pageSize = 5;

// 模拟数据
const allOrders = ref([
    { id: '10086', productName: 'Metaverse Navigator', category: 'Electronics', buyer: 'Joker', amount: 2999, date: '2026-10-01', status: 'completed', productImage: 'https://picsum.photos/100/100?random=1' },
    { id: '10087', productName: 'Confidant Gift', category: 'Misc', buyer: 'Ryuji', amount: 500, date: '2026-10-02', status: 'shipped', productImage: 'https://picsum.photos/100/100?random=2' },
    { id: '10088', productName: 'Coffee Beans', category: 'Food', buyer: 'Sojiro', amount: 1200, date: '2026-10-03', status: 'pending', productImage: 'https://picsum.photos/100/100?random=3' },
    { id: '10089', productName: 'Thieves Mask', category: 'Costume', buyer: 'Morgana', amount: 8800, date: '2026-10-04', status: 'paid', productImage: 'https://picsum.photos/100/100?random=4' },
    { id: '10090', productName: 'Exam Prep Book', category: 'Books', buyer: 'Ann', amount: 300, date: '2026-10-05', status: 'completed', productImage: 'https://picsum.photos/100/100?random=5' },
    { id: '10091', productName: 'Air Gun', category: 'Weapon', buyer: 'Yusuke', amount: 4500, date: '2026-10-06', status: 'pending', productImage: 'https://picsum.photos/100/100?random=6' },
    { id: '10092', productName: 'Stethoscope', category: 'Tool', buyer: 'Haru', amount: 1500, date: '2026-10-07', status: 'shipped', productImage: 'https://picsum.photos/100/100?random=7' },
]);

// 计算过滤后的订单
const filteredOrders = computed(() => {
    let result = allOrders.value.filter(order => {
        const matchSearch = order.id.includes(searchQuery.value) || 
                            order.productName.toLowerCase().includes(searchQuery.value.toLowerCase());
        const matchStatus = statusFilter.value ? order.status === statusFilter.value : true;
        return matchSearch && matchStatus;
    });

    // 简单分页逻辑
    const start = (currentPage.value - 1) * pageSize;
    const end = start + pageSize;
    return result.slice(start, end);
});

// 计算总页数
const totalPages = computed(() => {
    const total = allOrders.value.filter(order => {
        const matchSearch = order.id.includes(searchQuery.value) || 
                            order.productName.toLowerCase().includes(searchQuery.value.toLowerCase());
        const matchStatus = statusFilter.value ? order.status === statusFilter.value : true;
        return matchSearch && matchStatus;
    }).length;
    return Math.ceil(total / pageSize) || 1;
});

const getStatusClass = (status) => {
    return `status-${status}`;
};

const handleSearch = () => {
    currentPage.value = 1; // 搜索时重置到第一页
};

const changePage = (direction) => {
    if (direction === 'prev' && currentPage.value > 1) {
        currentPage.value--;
    } else if (direction === 'next' && currentPage.value < totalPages.value) {
        currentPage.value++;
    }
};

const viewDetail = (order) => {
    alert(`Viewing details for Order #${order.id}\nProduct: ${order.productName}`);
};
</script>

<style>
/* P5R 核心变量 */
:root {
    --p5-red: #d90000;
    --p5-black: #1a1a1a;
    --p5-white: #f0f0f0;
    --p5-gray: #333333;
    --p5-accent: #ffcc00;
    --p5-blue: #00ccff;
}

.front-order-total-container{
    height: 100%;
    background-color: var(--p5-black);
    color: var(--p5-white);
    font-family: 'Arial Black', 'Helvetica Neue', sans-serif;
    overflow-x: hidden;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
}

/* 容器 */
.front-order-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
    position: relative;
}

/* 标题区域 */
.front-order-header {
    margin-bottom: 30px;
}

.front-order-title-box {
    background: var(--p5-red);
    color: var(--p5-white);
    padding: 10px 30px;
    transform: skewX(-15deg);
    display: inline-block;
    box-shadow: 5px 5px 0px var(--p5-white);
    border: 2px solid var(--p5-white);
}

.front-order-title-text {
    transform: skewX(15deg);
    font-size: 2rem;
    font-weight: 900;
    letter-spacing: 2px;
    text-transform: uppercase;
    margin: 0;
}

.front-order-sub-title {
    display: block;
    text-align: right;
    font-size: 0.9rem;
    margin-top: 5px;
    opacity: 0.8;
    font-weight: bold;
}

/* 筛选控制栏 */
.front-order-filter-bar {
    display: flex;
    gap: 15px;
    margin-bottom: 20px;
    background: rgba(255, 255, 255, 0.1);
    padding: 15px;
    border-left: 5px solid var(--p5-red);
    backdrop-filter: blur(5px);
    align-items: center;
    flex-wrap: wrap;
}

.front-order-input-group {
    flex: 1;
    min-width: 200px;
    position: relative;
}

.front-order-input {
    width: 100%;
    background: transparent;
    border: none;
    border-bottom: 2px solid var(--p5-white);
    color: var(--p5-white);
    padding: 10px 5px;
    font-size: 1rem;
    outline: none;
    transition: all 0.3s;
    font-weight: bold;
}

.front-order-input:focus {
    border-bottom-color: var(--p5-red);
    background: rgba(217, 0, 0, 0.1);
}

.front-order-select {
    background: transparent;
    border: none;
    border-bottom: 2px solid var(--p5-white);
    color: var(--p5-white);
    padding: 10px 5px;
    font-size: 1rem;
    outline: none;
    cursor: pointer;
    font-weight: bold;
    min-width: 150px;
}

.front-order-select option {
    background: var(--p5-black);
    color: var(--p5-white);
}

.front-order-btn {
    background: var(--p5-white);
    color: var(--p5-black);
    border: none;
    padding: 10px 25px;
    font-weight: 900;
    cursor: pointer;
    transform: skewX(-10deg);
    transition: all 0.2s;
    text-transform: uppercase;
    font-size: 1rem;
}

.front-order-btn:hover {
    background: var(--p5-red);
    color: var(--p5-white);
    transform: skewX(-10deg) scale(1.05);
    box-shadow: 0 0 10px var(--p5-red);
}

/* 表格区域 */
.front-order-table-wrapper {
    position: relative;
    background: var(--p5-gray);
    padding: 2px;
    clip-path: polygon(0 0, 100% 0, 100% 95%, 98% 100%, 0 100%);
    overflow-x: auto;
}

.front-order-table {
    width: 100%;
    border-collapse: collapse;
    color: var(--p5-white);
    min-width: 800px;
}

.front-order-th {
    text-align: left;
    padding: 15px;
    background: var(--p5-black);
    color: var(--p5-red);
    font-size: 1.1rem;
    text-transform: uppercase;
    border-bottom: 2px solid var(--p5-red);
    font-weight: 900;
}

.front-order-td {
    padding: 15px;
    border-bottom: 1px solid rgba(255,255,255,0.1);
    vertical-align: middle;
}

.front-order-row {
    transition: background 0.2s;
    cursor: pointer;
}

.front-order-row:hover {
    background: rgba(217, 0, 0, 0.2);
}

/* 商品展示列 */
.front-order-product-cell {
    display: flex;
    align-items: center;
    gap: 15px;
}

.front-order-product-img {
    width: 50px;
    height: 50px;
    object-fit: cover;
    border: 2px solid var(--p5-white);
    transform: rotate(5deg);
    transition: transform 0.3s;
}

.front-order-row:hover .front-order-product-img {
    transform: rotate(0deg) scale(1.1);
    border-color: var(--p5-red);
}

.front-order-product-info {
    display: flex;
    flex-direction: column;
}

.front-order-product-name {
    font-weight: bold;
    font-size: 1rem;
}

.front-order-product-category {
    font-size: 0.8rem;
    opacity: 0.7;
    text-transform: uppercase;
}

/* 状态标签 */
.front-order-status {
    padding: 4px 12px;
    font-size: 0.8rem;
    font-weight: 900;
    text-transform: uppercase;
    display: inline-block;
    transform: skewX(-10deg);
    color: var(--p5-black);
}

.status-pending { background: var(--p5-accent); }
.status-paid { background: var(--p5-white); }
.status-shipped { background: var(--p5-blue); }
.status-completed { background: var(--p5-red); color: var(--p5-white); }



/* 金额样式 */
.front-order-amount {
    color: var(--p5-accent);
    font-weight: 900;
    font-size: 1.1rem;
}

/* 操作按钮 */
.front-order-action-btn {
    background: none;
    border: none;
    color: var(--p5-white);
    cursor: pointer;
    font-size: 1.2rem;
    transition: color 0.2s;
}

.front-order-action-btn:hover {
    color: var(--p5-red);
    transform: translateX(5px);
}

/* 分页 */
.front-order-pagination {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
    gap: 10px;
}

.front-order-page-btn {
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--p5-black);
    border: 1px solid var(--p5-white);
    color: var(--p5-white);
    cursor: pointer;
    transition: all 0.2s;
    font-weight: bold;
}

.front-order-page-btn:hover {
    border-color: var(--p5-red);
    color: var(--p5-red);
}

.front-order-page-btn.active {
    background: var(--p5-red);
    border-color: var(--p5-red);
    color: var(--p5-white);
    transform: scale(1.1);
}

/* 空状态 */
.front-order-empty {
    padding: 40px;
    text-align: center;
    opacity: 0.5;
    font-size: 1.2rem;
    text-transform: uppercase;
}

/* 响应式调整 */
@media (max-width: 768px) {
    .front-order-title-text {
        font-size: 1.5rem;
    }
    .front-order-filter-bar {
        flex-direction: column;
        align-items: stretch;
    }
    .front-order-btn {
        width: 100%;
    }
}
</style>