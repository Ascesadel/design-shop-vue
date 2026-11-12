<template>
    <div class="p5-page p5-orders front-order-total-container">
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
                <!-- 状态筛选：自实现下拉（原生 select 的文字会贴边被裁） -->
                <div class="front-order-select-wrap" :class="{ 'is-open': statusOpen }">
                    <button
                        type="button"
                        class="front-order-select"
                        aria-haspopup="listbox"
                        :aria-expanded="statusOpen ? 'true' : 'false'"
                        @click.stop="statusOpen = !statusOpen"
                    >
                        <span class="front-order-select__text">{{ statusLabel }}</span>
                        <i class="front-order-select__caret" aria-hidden="true"></i>
                    </button>
                    <div v-if="statusOpen" class="front-order-select__menu" role="listbox">
                        <button
                            v-for="opt in statusOptions"
                            :key="opt.value"
                            type="button"
                            role="option"
                            class="front-order-select__option"
                            :class="{ 'is-active': statusFilter === opt.value }"
                            :aria-selected="statusFilter === opt.value ? 'true' : 'false'"
                            @click.stop="selectStatus(opt.value)"
                        >{{ opt.label }}</button>
                    </div>
                </div>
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
                        <!-- 外层遍历订单 -->
                        <template v-for="order in tableData" :key="order.orderSn">
                            <!-- 内层遍历子项 (childrenList) -->
                            <!-- 如果 childrenList 为空，至少渲染一行主订单信息 -->
                            <tr 
                                v-for="(child, index) in (order.childrenList && order.childrenList.length ? order.childrenList : [{}])" 
                                :key="`${order.orderSn}-${index}`" 
                                class="front-order-row"
                            >
                                <!-- Order ID: 只在第一行显示，或使用 rowspan 合并 (这里简化为每行显示，或通过 CSS/逻辑控制) -->
                                <td class="front-order-td">
                                    <!-- 如果是子项循环的第一项，显示订单号，否则留空或显示相同订单号 -->
                                    <span v-if="index === 0">#{{ order.orderSn }}</span>
                                    <span v-else class="is-dim">#{{ order.orderSn }}</span>
                                </td>
                                
                                <!-- Product Info: 显示子项的具体产品信息 -->
                                <td class="front-order-td">
                                    <div class="front-order-product-cell">                                      
                                        <div>
                                            <el-image v-if="child.imgUrl" class="front-order-product-img" :src="getServerUrl() + child.imgUrl" fit="cover" :alt="child.goodName" >
                                            <template #error>
                                                <div class="image-slot">
                                                <img src="@/assets/logo.png" width="125" height="125" />
                                                </div>
                                            </template>
                                            </el-image>
                                        </div>
                                        <div class="front-order-product-info">
                                            <span class="front-order-product-name">{{ child.goodName }}</span>
                                            <span class="front-order-product-category">{{ child.category || order.category }}</span>
                                        </div>
                                    </div>
                                </td>
                                
                                <!-- Buyer: 通常属于父级订单，每行重复显示或合并 -->
                                <td class="front-order-td">{{ order.buyer }}</td>
                                
                                <!-- Amount: 显示子项金额或父级总金额 -->
                                <td class="front-order-td">
                                    <span class="front-order-amount">¥{{ child.actualPrice }}</span>
                                </td>
                                
                                <!-- Date -->
                                <td class="front-order-td">{{ order.addTime }}</td>
                                
                                <!-- Status -->
                                <td class="front-order-td">
                                    <span :class="['front-order-status', getStatusClass(order.orderStatus)]">
                                        {{ statusTextOf(order.orderStatus) }}
                                    </span>
                                </td>
                                
                                <!-- Action -->
                                <td class="front-order-td p5-orders__td--action">
                                    <button class="front-order-action-btn" @click="viewDetail(order, child)" title="View Details">
                                        <i class="fas fa-chevron-right"></i>
                                    </button>
                                </td>
                            </tr>
                        </template>
                    </tbody>
                </table>
                
                <!-- 空状态 -->
                <div v-if="tableData.length === 0" class="front-order-empty">
                    No Data Found In The Metaverse
                </div>
            </main>

            <!-- 分页 -->
            <footer class="front-order-pagination">
                <el-pagination v-model:currentPage="queryForm.pageNum" v-model:page-size="queryForm.pageSize" :page-sizes="[5, 10, 15, 20]" layout="total, sizes, prev, pager, next, jumper" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange" />
            </footer>
        </div>
    </div>
</template>
<script setup>
import { ref, computed, reactive, onMounted, onBeforeUnmount } from 'vue';
import { ElMessage } from 'element-plus';
import requestUtil, { getServerUrl } from "@/util/request";



/**
 * 封装的分页查询参数
 */
const tableData = ref([]);
const total = ref(0)
const queryForm = ref({
  userSn: '',
  userName: '',
  addressMemo: '',
  consigneeName: '',
  isDefault: '',
  pageNum: 1,
  pageSize: 10
})

const queryParams = reactive({
  userSn: '',
  userName: '',
  addressMemo: '',
  consigneeName: '',
  isDefault: '',
})

/**
 * 分页查询
 */
const initList = async () => {
  const res = await requestUtil.post("mall/order/user/page/list", queryForm.value);
  let data = res.data;
  if (data.code == 200) {
    tableData.value = res.data.data.list.records;
    total.value = res.data.data.list.total;
  } else {
    ElMessage.error(res ? data.msg : "请求失败");
  }
}
const handleSizeChange = (pageSize) => {
  queryForm.value.pageNum = 1;
  queryForm.value.pageSize = pageSize;
  initList()
}
const handleCurrentChange = (pageNum) => {
  queryForm.value.pageNum = pageNum;
  initList()
}

/**
 * 初始化
 */
onMounted(() => {
  initList();
  document.addEventListener('click', closeStatusOnOutside);
  document.addEventListener('keydown', closeStatusOnEsc);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', closeStatusOnOutside);
  document.removeEventListener('keydown', closeStatusOnEsc);
});

const searchQuery = ref('');
const statusFilter = ref('');
const currentPage = ref(1);
const pageSize = 5;

/* ---------- 状态筛选项（自实现下拉） ---------- */
const statusOptions = [
  { label: 'ALL STATUS', value: '' },
  { label: 'PENDING', value: 'pending' },
  { label: 'PAID', value: 'paid' },
  { label: 'SHIPPED', value: 'shipped' },
  { label: 'COMPLETED', value: 'completed' }
];
const statusOpen = ref(false);
const statusLabel = computed(() => {
  const hit = statusOptions.find((opt) => opt.value === statusFilter.value);
  return hit ? hit.label : statusOptions[0].label;
});
const selectStatus = (value) => {
  statusFilter.value = value;
  statusOpen.value = false;
};
const closeStatusOnOutside = () => {
  statusOpen.value = false;
};
const closeStatusOnEsc = (event) => {
  if (event.key === 'Escape') statusOpen.value = false;
};

/* ---------- 订单状态码 → 文案 ---------- */
const orderStatusMap = {
  0: '待付款',
  100: '已过期',
  101: '已取消',
  102: '已删除',
  201: '待发货',
  300: '已发货',
  301: '已收货',
  400: '退款中',
  401: '已退款',
  402: '已退货'
};
const statusTextOf = (status) => {
  const key = String(status ?? '');
  if (!key) return '—';
  if (orderStatusMap[key]) return orderStatusMap[key];
  return /^\d+$/.test(key) ? '未知状态' : key;
};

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

// 计算过滤后的总条数（供 el-pagination 使用）
const totalItems = computed(() => {
    return allOrders.value.filter(order => {
        const matchSearch = order.id.includes(searchQuery.value) || 
                            order.productName.toLowerCase().includes(searchQuery.value.toLowerCase());
        const matchStatus = statusFilter.value ? order.status === statusFilter.value : true;
        return matchSearch && matchStatus;
    }).length;
});

const getStatusClass = (status) => {
    const code = String(status ?? '');
    if (code === '0') return 'status-pending';
    if (code === '201') return 'status-paid';
    if (code === '300') return 'status-shipped';
    if (code === '301') return 'status-completed';
    if (code === '400' || code === '401' || code === '402') return 'status-refund';
    if (code === '100' || code === '101' || code === '102') return 'status-closed';
    return 'status-idle';
};

const handleSearch = () => {
    currentPage.value = 1; // 搜索时重置到第一页
};

const viewDetail = (order) => {
    alert(`Viewing details for Order #${order.id}\nProduct: ${order.productName}`);
};
</script>

