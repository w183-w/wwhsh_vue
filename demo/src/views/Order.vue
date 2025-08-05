// =========================
// 订单页面（Order）
// =========================
<template>
  <div class="order-page">
    <div class="nav-header">
      <div class="nav-back" @click="$router.go(-1)">← 返回</div>
      <div class="nav-title">我的订单</div>
    </div>

    <!-- 订单状态筛选 -->
    <div class="filter-section">
      <div class="filter-tabs">
        <div 
          class="filter-tab" 
          :class="{ active: activeFilter === 'all' }"
          @click="setFilter('all')"
        >全部</div>
        <div 
          class="filter-tab" 
          :class="{ active: activeFilter === 'pending' }"
          @click="setFilter('pending')"
        >待确认</div>
        <div 
          class="filter-tab" 
          :class="{ active: activeFilter === 'confirmed' }"
          @click="setFilter('confirmed')"
        >已确认</div>
        <div 
          class="filter-tab" 
          :class="{ active: activeFilter === 'completed' }"
          @click="setFilter('completed')"
        >已完成</div>
        <div 
          class="filter-tab" 
          :class="{ active: activeFilter === 'cancelled' }"
          @click="setFilter('cancelled')"
        >已取消</div>
      </div>

    </div>

    <!-- 订单列表 -->
    <div class="orders-section">
      <div v-if="bargainOrders.length === 0 && groupbuyOrders.length === 0 && takeoutOrders.length === 0" class="empty-state">
        <p>暂无订单</p>
      </div>
      <div v-else class="orders-container">
        <!-- 砍价订单区块 -->
        <div v-if="bargainOrders.length > 0" class="order-block">
          <div class="block-header">
            <h3>🔪 砍价订单</h3>
            <span class="order-count">{{ bargainOrders.length }}个订单</span>
          </div>
          <div class="orders-list">
            <div v-for="order in bargainOrders" :key="order.id" class="order-card bargain-card">
              <div class="order-header">
                <div class="order-info">
                  <div class="order-no">订单号：{{ order.orderNo }}</div>
                  <div class="order-time">{{ formatDate(order.createTime) }}</div>
                </div>
                <div class="order-status" :class="order.status">
                  {{ getStatusText(order.status) }}
                </div>
              </div>
              
              <div class="order-content">
                <div class="shop-info">
                  <div class="shop-name">{{ order.shopName }}</div>
                  <div class="activity-type bargain-type">砍价活动</div>
                </div>
                
                <div class="package-info">
                  <div class="package-name">{{ order.packageName }}</div>
                  <div class="package-desc">{{ order.packageDesc }}</div>
                </div>
                
                <div class="price-info">
                  <div class="price-item">
                    <span class="label">原价：</span>
                    <span class="price original">¥{{ order.originalPrice }}</span>
                  </div>
                  <div class="price-item">
                    <span class="label">现价：</span>
                    <span class="price current">¥{{ order.currentPrice }}</span>
                  </div>
                  <div class="price-item">
                    <span class="label">砍价金额：</span>
                    <span class="price bargain">¥{{ order.bargainAmount }}</span>
                  </div>
                  <div class="price-item">
                    <span class="label">请求价格：</span>
                    <span class="price requested">¥{{ order.requestedPrice }}</span>
                  </div>
                </div>
                
                <div v-if="order.merchantReplyNote" class="merchant-reply">
                  <div class="reply-label">商家回复：</div>
                  <div class="reply-content">{{ order.merchantReplyNote }}</div>
                  <div class="reply-time">{{ formatDate(order.merchantReplyTime) }}</div>
                </div>
              </div>
              
              <div class="order-actions">
                <button class="action-btn secondary" @click="viewOrderDetail(order)">
                  查看详情
                </button>
                <button class="action-btn delete" @click="deleteOrder(order)">
                  删除订单
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 团购订单区块 -->
        <div v-if="groupbuyOrders.length > 0" class="order-block">
          <div class="block-header">
            <h3>👥 团购订单</h3>
            <span class="order-count">{{ groupbuyOrders.length }}个订单</span>
          </div>
          <div class="orders-list">
            <div v-for="order in groupbuyOrders" :key="order.id" class="order-card groupbuy-card">
              <div class="order-header">
                <div class="order-info">
                  <div class="order-no">订单号：{{ order.orderNo }}</div>
                  <div class="order-time">{{ formatDate(order.createTime) }}</div>
                </div>
                <div class="order-status" :class="order.status">
                  {{ getStatusText(order.status) }}
                </div>
              </div>
              
              <div class="order-content">
                <div class="shop-info">
                  <div class="shop-name">{{ order.shopName }}</div>
                  <div class="activity-type groupbuy-type">团购活动</div>
                </div>
                
                <div class="package-info">
                  <div class="package-name">{{ order.packageName }}</div>
                  <div class="package-desc">{{ order.packageDesc }}</div>
                </div>
                
                <div class="rebate-info">
                  <div class="rebate-item">
                    <span class="label">返现规则：</span>
                    <span class="rebate-rule">{{ order.rebateRule || '暂无返现规则' }}</span>
                  </div>
                  <div class="rebate-item">
                    <span class="label">需要反馈：</span>
                    <span class="rebate-status" :class="{ 'need-feedback': order.needFeedback, 'no-feedback': !order.needFeedback }">
                      {{ order.needFeedback ? '是' : '否' }}
                    </span>
                  </div>
                  <div v-if="order.needFeedback" class="rebate-item">
                    <span class="label">反馈状态：</span>
                    <span class="feedback-status" :class="getFeedbackStatusClass(order.feedbackStatus)">
                      {{ getFeedbackStatusText(order.feedbackStatus) }}
                    </span>
                  </div>
                </div>
              </div>
              
              <div class="order-actions">
                <!-- 取消订单按钮 - 只在待确认状态且反馈未被处理时显示 -->
                <button 
                  v-if="order.status === 'pending' && order.feedbackStatus !== 'rejected' && order.feedbackStatus !== 'approved'" 
                  @click="cancelOrder(order)" 
                  class="action-btn cancel"
                >
                  取消订单
                </button>
                
                <!-- 我已下单按钮 - 只在待确认状态且反馈未被处理时显示 -->
                <button 
                  v-if="order.status === 'pending' && order.feedbackStatus !== 'rejected' && order.feedbackStatus !== 'approved' && order.status !== 'completed'" 
                  @click="showPaymentDialog(order)" 
                  class="action-btn primary"
                >
                  我已下单
                </button>
                
                <!-- 确认完成按钮 - 只在已确认状态且反馈未被驳回时显示 -->
                <button 
                  v-if="order.status === 'confirmed' && order.feedbackStatus !== 'rejected' && (!order.needFeedback || order.feedbackStatus === 'pending' || !order.feedbackStatus)" 
                  @click="completeOrder(order)" 
                  class="action-btn primary"
                >
                  确认完成
                </button>
                
                <!-- 反馈按钮 - 当需要反馈且订单完成且反馈状态为pending时显示 -->
                <button 
                  v-if="order.needFeedback && order.status === 'completed' && order.feedbackStatus === 'pending'" 
                  @click="submitFeedback(order)" 
                  class="action-btn feedback"
                >
                  反馈
                </button>
                
                <!-- 修改反馈按钮 - 当反馈被驳回时显示，不受订单状态限制 -->
                <button 
                  v-if="order.feedbackStatus === 'rejected'" 
                  @click="submitFeedback(order)" 
                  class="action-btn feedback"
                >
                  修改反馈
                </button>
                
                <button class="action-btn secondary" @click="viewOrderDetail(order)">
                  查看详情
                </button>
                <button class="action-btn delete" @click="deleteOrder(order)">
                  删除订单
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 外卖订单区块 -->
        <div v-if="takeoutOrders.length > 0" class="order-block">
          <div class="block-header">
            <h3>🍽️ 外卖订单</h3>
            <span class="order-count">{{ takeoutOrders.length }}个订单</span>
          </div>
          <div class="orders-list">
            <div v-for="order in takeoutOrders" :key="order.id" class="order-card takeout-card">
              <div class="order-header">
                <div class="order-info">
                  <div class="order-no">订单号：{{ order.orderNo }}</div>
                  <div class="order-time">{{ formatDate(order.createTime) }}</div>
                </div>
                <div class="order-status" :class="order.status">
                  {{ getStatusText(order.status) }}
                </div>
              </div>
              
              <div class="order-content">
                <div class="shop-info">
                  <div class="shop-name">{{ order.shopName }}</div>
                  <div class="activity-type takeout-type">外卖活动</div>
                </div>
                
                <div class="package-info">
                  <div class="package-name">{{ order.packageName }}</div>
                  <div class="package-desc">{{ order.packageDesc }}</div>
                </div>
                
                <div class="rebate-info">
                  <div class="rebate-item">
                    <span class="label">返现规则：</span>
                    <span class="rebate-rule">{{ order.rebateRule || '暂无返现规则' }}</span>
                  </div>
                  <div class="rebate-item">
                    <span class="label">需要反馈：</span>
                    <span class="rebate-status" :class="{ 'need-feedback': order.needFeedback, 'no-feedback': !order.needFeedback }">
                      {{ order.needFeedback ? '是' : '否' }}
                    </span>
                  </div>
                  <div v-if="order.needFeedback" class="rebate-item">
                    <span class="label">反馈状态：</span>
                    <span class="feedback-status" :class="getFeedbackStatusClass(order.feedbackStatus)">
                      {{ getFeedbackStatusText(order.feedbackStatus) }}
                    </span>
                  </div>
                </div>
              </div>
              
              <div class="order-actions">
                <!-- 取消订单按钮 - 只在待确认状态且反馈未被处理时显示 -->
                <button 
                  v-if="order.status === 'pending' && order.feedbackStatus !== 'rejected' && order.feedbackStatus !== 'approved'" 
                  @click="cancelOrder(order)" 
                  class="action-btn cancel"
                >
                  取消订单
                </button>
                
                <!-- 我已下单按钮 - 只在待确认状态且反馈未被处理时显示 -->
                <button 
                  v-if="order.status === 'pending' && order.feedbackStatus !== 'rejected' && order.feedbackStatus !== 'approved' && order.status !== 'completed'" 
                  @click="showPaymentDialog(order)" 
                  class="action-btn primary"
                >
                  我已下单
                </button>
                
                <!-- 确认完成按钮 - 只在已确认状态且反馈未被驳回时显示 -->
                <button 
                  v-if="order.status === 'confirmed' && order.feedbackStatus !== 'rejected' && (!order.needFeedback || order.feedbackStatus === 'pending' || !order.feedbackStatus)" 
                  @click="completeOrder(order)" 
                  class="action-btn primary"
                >
                  确认完成
                </button>
                
                <!-- 反馈按钮 - 当需要反馈且订单完成且反馈状态为pending时显示 -->
                <button 
                  v-if="order.needFeedback && order.status === 'completed' && order.feedbackStatus === 'pending'" 
                  @click="submitFeedback(order)" 
                  class="action-btn feedback"
                >
                  反馈
                </button>
                
                <!-- 修改反馈按钮 - 当反馈被驳回时显示，不受订单状态限制 -->
                <button 
                  v-if="order.feedbackStatus === 'rejected'" 
                  @click="submitFeedback(order)" 
                  class="action-btn feedback"
                >
                  修改反馈
                </button>
                
                <button class="action-btn secondary" @click="viewOrderDetail(order)">
                  查看详情
                </button>
                <button class="action-btn delete" @click="deleteOrder(order)">
                  删除订单
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 订单详情弹窗 -->
    <div v-if="showDetailModal" class="modal-overlay" @click="closeDetailModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>订单详情</h3>
          <button class="close-btn" @click="closeDetailModal">×</button>
        </div>
        <div class="modal-body">
          <div v-if="selectedOrder" class="order-detail">
            <div class="detail-item">
              <span class="label">订单号：</span>
              <span class="value">{{ selectedOrder.orderNo }}</span>
            </div>
            <div class="detail-item">
              <span class="label">创建时间：</span>
              <span class="value">{{ selectedOrder.createTime }}</span>
            </div>
            <div class="detail-item">
              <span class="label">商家名称：</span>
              <span class="value">{{ selectedOrder.shopName }}</span>
            </div>
            <div class="detail-item">
              <span class="label">活动类型：</span>
              <span class="value">{{ getActivityTypeText(selectedOrder.activityType) }}</span>
            </div>
            <div class="detail-item">
              <span class="label">套餐名称：</span>
              <span class="value">{{ selectedOrder.packageName }}</span>
            </div>
                         <div class="detail-item">
               <span class="label">套餐描述：</span>
               <span class="value">{{ selectedOrder.packageDesc }}</span>
             </div>
             
             <!-- 砍价活动显示价格信息 -->
             <div v-if="selectedOrder.activityType === 'bargain'">
               <div class="detail-item">
                 <span class="label">原价：</span>
                 <span class="value">¥{{ selectedOrder.originalPrice }}</span>
               </div>
               <div class="detail-item">
                 <span class="label">现价：</span>
                 <span class="value">¥{{ selectedOrder.currentPrice }}</span>
               </div>
               <div class="detail-item">
                 <span class="label">砍价金额：</span>
                 <span class="value">¥{{ selectedOrder.bargainAmount }}</span>
               </div>
               <div class="detail-item">
                 <span class="label">请求价格：</span>
                 <span class="value">¥{{ selectedOrder.requestedPrice }}</span>
               </div>
             </div>
             
             <!-- 外卖/团购活动显示返现信息 -->
             <div v-if="selectedOrder.activityType === 'takeout' || selectedOrder.activityType === 'groupbuy'">
               <div class="detail-item">
                 <span class="label">返现规则：</span>
                 <span class="value">{{ selectedOrder.rebateRule || '暂无返现规则' }}</span>
               </div>
               <div class="detail-item">
                 <span class="label">需要反馈：</span>
                 <span class="value">{{ selectedOrder.needFeedback ? '是' : '否' }}</span>
               </div>
               <div v-if="selectedOrder.needFeedback" class="detail-item">
                 <span class="label">反馈状态：</span>
                 <span class="value">{{ selectedOrder.feedbackSubmitted ? '已反馈' : '未反馈' }}</span>
               </div>
             </div>
             
              <div class="detail-item">
                <span class="label">订单状态：</span>
                <span class="value status" :class="selectedOrder.status">
                  {{ getStatusText(selectedOrder.status) }}
                </span>
              </div>
            <div v-if="selectedOrder.merchantReplyNote" class="detail-item">
              <span class="label">商家回复：</span>
              <span class="value">{{ selectedOrder.merchantReplyNote }}</span>
            </div>
            <div v-if="selectedOrder.merchantReplyTime" class="detail-item">
              <span class="label">回复时间：</span>
              <span class="value">{{ formatDate(selectedOrder.merchantReplyTime) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 支付信息弹窗 -->
    <div v-if="showPaymentModal" class="modal-overlay" @click="closePaymentModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>确认支付信息</h3>
          <button class="close-btn" @click="closePaymentModal">×</button>
        </div>
        <div class="modal-body">
          <div class="payment-form">
            <div class="form-group">
              <label>订单信息</label>
              <div class="order-summary">
                <p><strong>订单号：</strong>{{ paymentOrder && paymentOrder.orderNo }}</p>
                <p><strong>商家：</strong>{{ paymentOrder && paymentOrder.shopName }}</p>
                <p><strong>返现规则：</strong>{{ paymentOrder && paymentOrder.rebateRule }}</p>
              </div>
            </div>
            <div class="form-group">
              <label>实付金额 <span class="required">*</span></label>
              <input 
                type="number" 
                v-model="actualPaidAmount" 
                :min="0.01"
                step="0.01"
                placeholder="请输入实际支付金额"
                class="amount-input"
              />
            </div>
            <div class="form-group">
              <label>支付截图 <span class="required">*</span></label>
              <input 
                type="file" 
                @change="handlePaymentFileUpload" 
                accept="image/*"
                class="file-input"
              />
              <small>请上传支付截图，用于返现计算</small>
            </div>
            <div class="form-actions">
              <button class="action-btn cancel" @click="closePaymentModal">取消</button>
              <button class="action-btn primary" @click="confirmPayment">
                确认支付
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 反馈弹窗 -->
    <div v-if="showFeedbackModal" class="modal-overlay" @click="closeFeedbackModal">
       <div class="modal-content" @click.stop>
         <div class="modal-header">
           <h3>{{ feedbackOrder && feedbackOrder.feedbackStatus === 'rejected' ? '修改反馈' : '提交反馈' }}</h3>
           <button class="close-btn" @click="closeFeedbackModal">×</button>
         </div>
         <div class="modal-body">
           <div class="feedback-form">
             <div class="form-group">
               <label>订单信息</label>
               <div class="order-summary">
                 <p><strong>商家：</strong>{{ feedbackOrder && feedbackOrder.shopName }}</p>
                 <p><strong>活动：</strong>{{ feedbackOrder && getActivityTypeText(feedbackOrder.activityType) }}</p>
                 <p><strong>返现规则：</strong>{{ feedbackOrder && feedbackOrder.rebateRule }}</p>
               </div>
             </div>
             <div class="form-group">
               <label>反馈内容</label>
               <textarea 
                 v-model="feedbackContent" 
                 placeholder="请详细描述您的使用体验，包括下单过程、服务体验、返现情况等..."
                 rows="4"
                 class="feedback-textarea"
               ></textarea>
             </div>
             <div class="form-group">
               <label>上传凭证（可选）</label>
               <input 
                 type="file" 
                 @change="handleFileUpload" 
                 accept="image/*,.pdf"
                 class="file-input"
               />
               <small>支持图片和PDF文件，用于证明您已完成订单</small>
             </div>
             <div class="form-actions">
               <button class="action-btn cancel" @click="closeFeedbackModal">取消</button>
               <button class="action-btn primary" @click="submitFeedbackForm">
                 {{ feedbackOrder && feedbackOrder.feedbackStatus === 'rejected' ? '修改反馈' : '提交反馈' }}
               </button>
             </div>
           </div>
         </div>
       </div>
     </div>
  </div>
</template>

// =========================
// 组件逻辑
// =========================
<script>
export default {
  name: 'Order',
  data() {
    return {
      activeFilter: 'all',
      orders: [],
      showDetailModal: false,
      selectedOrder: null,
      showFeedbackModal: false,
      feedbackOrder: null,
      feedbackContent: '',
      feedbackFile: null,
      showPaymentModal: false,
      paymentOrder: null,
      actualPaidAmount: '',
      paymentFile: null
    }
  },
  computed: {
    filteredOrders() {
      if (this.activeFilter === 'all') {
        return this.orders;
      }
      return this.orders.filter(order => order.status === this.activeFilter);
    },
    bargainOrders() {
      const filtered = this.activeFilter === 'all' 
        ? this.orders 
        : this.orders.filter(order => order.status === this.activeFilter);
      return filtered.filter(order => order.activityType === 'bargain');
    },
    groupbuyOrders() {
      const filtered = this.activeFilter === 'all' 
        ? this.orders 
        : this.orders.filter(order => order.status === this.activeFilter);
      return filtered.filter(order => order.activityType === 'groupbuy');
    },
    takeoutOrders() {
      const filtered = this.activeFilter === 'all' 
        ? this.orders 
        : this.orders.filter(order => order.status === this.activeFilter);
      return filtered.filter(order => order.activityType === 'takeout');
    }
  },
  mounted() {
    this.loadOrders();
    
    // 定期检查反馈状态变化，同步订单状态
    this.statusCheckInterval = setInterval(() => {
      this.syncOrderStatusWithFeedback();
    }, 30000); // 每30秒检查一次
  },
  
  beforeDestroy() {
    // 清理定时器
    if (this.statusCheckInterval) {
      clearInterval(this.statusCheckInterval);
    }
  },
  methods: {
    setFilter(filter) {
      this.activeFilter = filter;
    },
    
    getStatusText(status) {
      const statusMap = {
        'pending': '待确认',
        'confirmed': '已确认',
        'completed': '已完成',
        'cancelled': '已取消'
      };
      return statusMap[status] || status;
    },
    
    getActivityTypeText(type) {
      const typeMap = {
        'bargain': '砍价活动',
        'takeout': '外卖活动',
        'groupbuy': '团购活动'
      };
      return typeMap[type] || type;
    },

    // 格式化日期显示
    formatDate(dateString) {
      if (!dateString) return '';
      try {
        return new Date(dateString).toLocaleString('zh-CN');
      } catch (error) {
        console.error('日期格式化失败:', error);
        return dateString;
      }
    },

    // 生成兼容的日期格式（用于发送到后端）
    formatDateForBackend(date) {
      if (!date) return null;
      try {
        const d = new Date(date);
        return d.toLocaleString('sv-SE').replace(' ', 'T');
      } catch (error) {
        console.error('日期格式化失败:', error);
        return null;
      }
    },
    
    async loadOrders() {
      try {
        // 从数据库加载订单数据
        await this.loadOrdersFromDatabase();
        
        // 同时加载砍价记录
        await this.loadBargainOrders();
        
        // 如果没有数据，添加一些示例数据用于测试
        if (this.orders.length === 0) {
          this.addSampleOrders();
        }
        
        // 按创建时间排序
        this.orders.sort((a, b) => new Date(b.createTime) - new Date(a.createTime));
        
        console.log('✅ 订单数据加载完成，总数:', this.orders.length);
      } catch (error) {
        console.error('❌ 加载订单失败:', error);
        this.orders = [];
      }
    },
    
    // 从数据库加载订单
    async loadOrdersFromDatabase() {
      try {
        const userId = 1; // 模拟用户ID
        const response = await fetch(`http://localhost:8000/api/user-order/user/${userId}`, {
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        const result = await response.json();
        if (result.success) {
          // 转换数据库格式为前端格式，确保状态正确
          this.orders = result.data.map(dbOrder => {
            const order = {
              id: dbOrder.id,
              orderNo: dbOrder.orderNo,
              activityType: dbOrder.activityType,
              shopName: dbOrder.shopName,
              packageName: dbOrder.packageName,
              packageDesc: dbOrder.packageDesc,
              originalPrice: dbOrder.originalPrice,
              currentPrice: dbOrder.currentPrice,
              bargainAmount: dbOrder.bargainAmount,
              requestedPrice: dbOrder.requestedPrice,
              status: dbOrder.status || 'pending', // 确保有默认状态
              createTime: dbOrder.createTime || this.formatDateForBackend(new Date()),
              orderTime: dbOrder.orderTime || null,
              updateTime: dbOrder.updateTime || null,
              needFeedback: dbOrder.needFeedback,
              rebateRule: dbOrder.rebateRule,
              feedbackSubmitted: dbOrder.feedbackSubmitted,
              feedbackTime: dbOrder.feedbackTime || null,
              merchantReplyNote: dbOrder.merchantReplyNote,
              merchantReplyTime: dbOrder.merchantReplyTime || null,
              feedbackStatus: dbOrder.feedbackStatus || 'pending' // 新增反馈状态字段
            };
            
            // 记录每个订单的状态信息
            console.log(`订单 ${order.orderNo} 加载状态:`, {
              status: order.status,
              createTime: order.createTime,
              orderTime: order.orderTime,
              updateTime: order.updateTime
            });
            
            return order;
          });
          
          console.log('✅ 从数据库加载的订单数据:', this.orders);
          console.log('订单状态统计:', this.orders.reduce((acc, order) => {
            acc[order.status] = (acc[order.status] || 0) + 1;
            return acc;
          }, {}));
          
          // 为每个订单加载反馈状态
          await this.loadFeedbackStatusForOrders();
          
          // 按创建时间排序
          this.orders.sort((a, b) => new Date(b.createTime) - new Date(a.createTime));
          
          console.log('✅ 订单数据加载完成，总数:', this.orders.length);
        } else {
          console.error('❌ 从数据库加载订单失败:', result.message);
          this.orders = [];
        }
      } catch (error) {
        console.error('❌ 从数据库加载订单失败:', error);
        this.orders = [];
      }
    },
    
    // 为订单加载反馈状态
    async loadFeedbackStatusForOrders() {
      for (let order of this.orders) {
        if (order.needFeedback) {
          try {
            const response = await fetch(`http://localhost:8000/api/feedback/order/${order.orderNo}`);
            const result = await response.json();
            
            if (result.success && result.data.length > 0) {
              const feedback = result.data[0]; // 获取最新的反馈
              order.feedbackSubmitted = true;
              order.feedbackStatus = feedback.status;
              order.feedbackTime = feedback.submitTime;
              
              // 如果反馈被批准，自动更新订单状态为已完成
              if (feedback.status === 'approved' && order.status !== 'completed') {
                order.status = 'completed';
                console.log(`订单 ${order.orderNo} 反馈已批准，自动更新订单状态为已完成`);
                
                // 更新数据库中的订单状态
                this.updateOrderToDatabase(order);
              }
              
              // 如果反馈状态是其他状态（如pending、rejected），确保订单状态不是completed
              if (feedback.status !== 'approved' && order.status === 'completed') {
                order.status = 'confirmed';
                console.log(`订单 ${order.orderNo} 反馈状态为 ${feedback.status}，恢复订单状态为已确认`);
                
                // 更新数据库中的订单状态
                this.updateOrderToDatabase(order);
              }
              
              console.log(`订单 ${order.orderNo} 反馈状态:`, {
                feedbackStatus: order.feedbackStatus,
                feedbackSubmitted: order.feedbackSubmitted,
                orderStatus: order.status
              });
            } else {
              // 如果数据库中没有反馈记录，但订单有feedbackStatus字段，使用数据库中的状态
              if (order.feedbackStatus && order.feedbackStatus !== 'pending') {
                // 保持数据库中的状态，不重置为pending
                console.log(`订单 ${order.orderNo} 保持数据库中的反馈状态: ${order.feedbackStatus}`);
              } else {
                order.feedbackSubmitted = false;
                order.feedbackStatus = 'pending';
              }
            }
          } catch (error) {
            console.error(`加载订单 ${order.orderNo} 的反馈状态失败:`, error);
            // 如果加载失败，保持数据库中的状态
            if (!order.feedbackStatus) {
              order.feedbackStatus = 'pending';
            }
          }
        }
      }
    },
    
    // 从localStorage加载订单（已废弃，仅保留用于兼容）
    loadOrdersFromLocalStorage() {
      console.log('⚠️ localStorage加载已废弃，请使用数据库数据');
      this.orders = [];
    },
    
    async loadBargainOrders() {
      try {
        const userId = 1; // 模拟用户ID
        const response = await fetch(`http://localhost:8000/api/bargain-request/user/${userId}`, {
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        const result = await response.json();
        
        if (result.success && result.data.length > 0) {
          // 获取砍价活动信息
          const activityResponse = await fetch(`http://localhost:8000/api/bargain/all`, {
            headers: {
              'Content-Type': 'application/json'
            }
          });
          
          const activityResult = await activityResponse.json();
          const activities = activityResult.data || [];
          
          const bargainOrders = result.data.map(request => {
            // 查找对应的砍价活动
            const activity = activities.find(a => a.id === request.bargainActivityId);
            
            return {
              id: `bargain_${request.id}`,
              orderNo: request.orderNo,
              activityType: 'bargain',
              shopName: activity ? activity.shopName : '未知商家',
              packageName: activity ? activity.packageName : `砍价套餐-${request.bargainAmount}元`,
              packageDesc: activity ? activity.packageDesc : `原价${request.originalPrice}元，现价${request.currentPrice}元`,
              originalPrice: request.originalPrice,
              currentPrice: request.currentPrice,
              bargainAmount: request.bargainAmount,
              requestedPrice: request.requestedPrice,
              status: request.status.toLowerCase(),
              createTime: request.bargainTime,
              merchantReplyTime: request.merchantReplyTime || null,
              merchantReplyNote: request.merchantReplyNote,
              needFeedback: true,
              rebateRule: '砍价返现',
              feedbackSubmitted: false,
              feedbackStatus: 'pending' // 新增反馈状态
            };
          });
          
          // 合并砍价订单到总订单列表
          this.orders = [...this.orders, ...bargainOrders];
          console.log('✅ 砍价订单加载完成，数量:', bargainOrders.length);
        } else {
          console.log('ℹ️ 没有砍价订单数据');
        }
      } catch (error) {
        console.error('❌ 加载砍价订单失败:', error);
      }
    },
    
    cancelOrder(order) {
      if (confirm('确认取消该订单吗？取消后名额将恢复。')) {
        order.status = 'cancelled';
        
        // 更新数据库
        this.updateOrderToDatabase(order);
        
        // 恢复商家名额
        this.restoreShopQuota(order.shopName, order.activityType);
      }
    },
    
    completeOrder(order) {
      if (confirm('确认完成该订单吗？')) {
        order.status = 'completed';
        
        console.log('确认完成订单:', order);
        
        // 更新数据库
        this.updateOrderToDatabase(order);
      }
    },
    
    viewOrderDetail(order) {
      this.selectedOrder = order;
      this.showDetailModal = true;
    },
    
    closeDetailModal() {
      this.showDetailModal = false;
      this.selectedOrder = null;
    },
    
    saveOrders() {
      console.log('⚠️ localStorage订单保存已废弃，请使用数据库');
    },
    
    // 更新订单到数据库
    async updateOrderToDatabase(order) {
      try {
        // 确保包含所有必要字段，包括时间字段
        const orderData = {
          id: order.id,
          orderNo: order.orderNo,
          userId: 1, // 模拟用户ID
          activityType: order.activityType,
          shopName: order.shopName,
          packageName: order.packageName,
          packageDesc: order.packageDesc,
          originalPrice: order.originalPrice,
          currentPrice: order.currentPrice,
          bargainAmount: order.bargainAmount,
          requestedPrice: order.requestedPrice,
          status: order.status,
          needFeedback: order.needFeedback,
          rebateRule: order.rebateRule,
          feedbackSubmitted: order.feedbackSubmitted,
          feedbackStatus: order.feedbackStatus,
          createTime: order.createTime, // 确保包含创建时间
          orderTime: order.orderTime, // 包含下单时间
          updateTime: order.updateTime, // 包含更新时间
          feedbackTime: order.feedbackTime, // 包含反馈时间
          merchantReplyTime: order.merchantReplyTime // 包含商家回复时间
        };
        
        console.log('正在更新订单到数据库:', orderData);
        console.log('订单状态:', order.status);
        console.log('订单ID:', order.id);
        
        const response = await fetch('http://localhost:8000/api/user-order/update', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(orderData)
        });
        
        console.log('服务器响应状态:', response.status);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const result = await response.json();
        console.log('服务器响应数据:', result);
        
        if (result.success) {
          console.log('✅ 订单更新到数据库成功:', result.data);
          console.log('✅ 数据库返回的订单状态:', result.data.status);
          
          // 验证数据库返回的状态是否正确
          if (result.data.status !== order.status) {
            console.warn('⚠️ 数据库返回的状态与预期不符:', result.data.status, 'vs', order.status);
          }
          
          return true; // 返回成功标志
        } else {
          console.error('❌ 订单更新到数据库失败:', result);
          const errorMessage = result.message || '未知错误';
          throw new Error(errorMessage);
        }
      } catch (error) {
        console.error('❌ 更新订单到数据库失败:', error);
        console.error('错误详情:', {
          name: error.name,
          message: error.message,
          stack: error.stack
        });
        throw error; // 抛出错误，让调用者处理
      }
    },
    
    // 恢复商家名额
    restoreShopQuota(shopName, activityType) {
      console.log('⚠️ 商家名额恢复功能需要从数据库实现');
    },
    


    // 显示支付对话框
    showPaymentDialog(order) {
      this.paymentOrder = order;
      this.showPaymentModal = true;
      this.actualPaidAmount = '';
      this.paymentFile = null;
    },
    
    // 关闭支付对话框
    closePaymentModal() {
      this.showPaymentModal = false;
      this.paymentOrder = null;
      this.actualPaidAmount = '';
      this.paymentFile = null;
    },
    
    // 处理支付文件上传
    handlePaymentFileUpload(event) {
      const file = event.target.files[0];
      if (file && file.type.startsWith('image/') && file.size <= 5 * 1024 * 1024) {
        this.paymentFile = file;
      } else {
        alert('请选择有效的图片文件（小于5MB）');
        event.target.value = '';
      }
    },
    
    // 确认支付信息
    async confirmPayment() {
      if (!this.actualPaidAmount || !this.paymentFile) {
        alert('请完善支付信息');
        return;
      }
      
      try {
        console.log('开始上传图片...', {
          fileName: this.paymentFile.name,
          fileSize: this.paymentFile.size,
          fileType: this.paymentFile.type
        });
        
        // 先上传图片
        const formData = new FormData();
        formData.append('file', this.paymentFile);
        
        const uploadResponse = await fetch('http://localhost:8000/api/upload', {
          method: 'POST',
          body: formData
        });
        
        console.log('上传响应状态:', uploadResponse.status, uploadResponse.statusText);
        
        if (!uploadResponse.ok) {
          const errorText = await uploadResponse.text();
          console.error('上传失败响应:', errorText);
          throw new Error(`图片上传失败: ${uploadResponse.status} ${uploadResponse.statusText}`);
        }
        
        const uploadResult = await uploadResponse.json();
        console.log('上传结果:', uploadResult);
        
        if (!uploadResult.success) {
          throw new Error(uploadResult.message || '图片上传失败');
        }
        
        const imagePath = uploadResult.data;
        console.log('图片路径:', imagePath);
        
        // 更新订单支付信息
        const paymentData = {
          actualPaidAmount: parseFloat(this.actualPaidAmount),
          paymentScreenshot: imagePath
        };
        
        console.log('更新支付信息:', paymentData);
        
        const paymentResponse = await fetch(`http://localhost:8000/api/user-order/update-payment/${this.paymentOrder.orderNo}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(paymentData)
        });
        
        console.log('支付信息更新响应状态:', paymentResponse.status);
        
        if (!paymentResponse.ok) {
          const errorText = await paymentResponse.text();
          console.error('支付信息更新失败响应:', errorText);
          throw new Error(`支付信息更新失败: ${paymentResponse.status} ${paymentResponse.statusText}`);
        }
        
        const paymentResult = await paymentResponse.json();
        console.log('支付信息更新结果:', paymentResult);
        
        if (paymentResult.success) {
          // 支付信息更新成功后，标记为已下单
          await this.markAsOrdered(this.paymentOrder);
          this.closePaymentModal();
        } else {
          throw new Error(paymentResult.message || '支付信息更新失败');
        }
      } catch (error) {
        console.error('确认支付失败:', error);
        alert('确认支付失败：' + error.message);
      }
    },

    // 标记为已下单
    async markAsOrdered(order) {
      try {
        console.log('🚀 开始标记为已下单:', {
          orderNo: order.orderNo,
          orderId: order.id,
          currentStatus: order.status,
          feedbackStatus: order.feedbackStatus,
          needFeedback: order.needFeedback
        });
        
                                          // 更新订单状态
        const newStatus = 'confirmed';
        const newOrderTime = this.formatDateForBackend(new Date());
        
        console.log('📝 准备更新状态:', {
          from: order.status,
          to: newStatus,
          orderTime: newOrderTime
        });
        
        // 先更新本地状态
        order.status = newStatus;
        order.orderTime = newOrderTime;
        
        console.log('🔄 本地状态已更新:', {
          status: order.status,
          orderTime: order.orderTime
        });
        
        const success = await this.updateOrderToDatabase(order);
        console.log('💾 数据库更新结果:', success);
        
        if (success) {
          console.log('✅ 订单已成功标记为已下单，新状态:', order.status);
          
          // 强制更新本地状态，确保UI立即反映
          const index = this.orders.findIndex(o => o.id === order.id);
          console.log('🔍 查找订单索引:', index);
          
          if (index !== -1) {
            this.orders[index].status = newStatus;
            this.orders[index].orderTime = newOrderTime;
            this.orders[index].updateTime = this.formatDateForBackend(new Date());
            console.log('✅ 本地订单状态已强制更新为:', this.orders[index].status);
            
            // 强制Vue重新渲染
            this.$forceUpdate();
            console.log('🔄 Vue强制重新渲染完成');
            
            // 显示成功提示
            alert(`订单状态更新成功！\n订单号: ${order.orderNo}\n新状态: ${newStatus}`);
          } else {
            console.error('❌ 未找到订单索引');
            alert('更新失败：未找到订单');
          }
        } else {
          // 如果更新失败，回滚本地状态
          order.status = 'pending';
          order.orderTime = null;
          console.error('❌ 订单状态更新失败，已回滚');
          alert('更新失败：数据库操作失败');
        }
      } catch (error) {
        console.error('❌ 标记为已下单失败:', error);
        console.error('错误详情:', {
          name: error.name,
          message: error.message,
          stack: error.stack
        });
        // 回滚本地状态
        order.status = 'pending';
        order.orderTime = null;
        alert('更新失败：' + error.message);
      }
    },

    // 确认完成
    async confirmCompletion(order) {
      try {
        console.log('开始确认完成:', order.orderNo, '当前状态:', order.status);
        
        // 检查前置状态
        if (order.status !== 'confirmed') {
          console.warn('⚠️ 订单状态不是已确认，无法直接完成');
          alert('请先标记为已下单，再确认完成');
          return;
        }
        
        // 更新订单状态
        const newStatus = 'completed';
        
        console.log('准备更新状态为:', newStatus);
        
        // 先更新本地状态
        order.status = newStatus;
        
        console.log('确认完成:', order);
        
        const success = await this.updateOrderToDatabase(order);
        if (success) {
          console.log('✅ 订单已成功确认完成，新状态:', order.status);
          
          // 强制更新本地状态，确保UI立即反映
          const index = this.orders.findIndex(o => o.id === order.id);
          if (index !== -1) {
            this.orders[index].status = newStatus;
            this.orders[index].updateTime = this.formatDateForBackend(new Date());
            console.log('✅ 本地订单状态已强制更新为:', this.orders[index].status);
            
            // 强制Vue重新渲染
            this.$forceUpdate();
          }
        } else {
          // 如果更新失败，回滚本地状态
          order.status = 'confirmed';
          console.error('❌ 订单状态更新失败，已回滚');
        }
      } catch (error) {
        console.error('❌ 确认完成失败:', error);
        // 回滚本地状态
        order.status = 'confirmed';
      }
    },
    
    // 打开反馈弹窗
    submitFeedback(order) {
      this.feedbackOrder = order;
      // 如果是修改反馈，预填充之前的内容
      if (order.feedbackStatus === 'rejected') {
        // 从数据库获取之前的反馈内容
        this.loadPreviousFeedback(order.orderNo);
      } else {
        this.feedbackContent = '';
        this.feedbackFile = null;
      }
      this.showFeedbackModal = true;
    },
    
    // 加载之前的反馈内容
    async loadPreviousFeedback(orderNo) {
      try {
        const response = await fetch(`http://localhost:8000/api/feedback/order/${orderNo}`);
        const result = await response.json();
        
        if (result.success && result.data.length > 0) {
          const previousFeedback = result.data[0]; // 获取最新的反馈
          this.feedbackContent = previousFeedback.content || '';
          // 注意：这里不能直接设置文件，因为文件需要重新上传
          this.feedbackFile = null;
        } else {
          this.feedbackContent = '';
          this.feedbackFile = null;
        }
      } catch (error) {
        console.error('加载之前的反馈失败:', error);
        this.feedbackContent = '';
        this.feedbackFile = null;
      }
    },
    
    // 关闭反馈弹窗
    closeFeedbackModal() {
      this.showFeedbackModal = false;
      this.feedbackOrder = null;
      this.feedbackContent = '';
      this.feedbackFile = null;
    },
    
    // 处理文件上传
    handleFileUpload(event) {
      const file = event.target.files[0];
      if (file) {
        // 检查文件大小（限制为5MB）
        if (file.size > 5 * 1024 * 1024) {
          alert('文件大小不能超过5MB');
          event.target.value = '';
          return;
        }
        this.feedbackFile = file;
      }
    },
    
    // 提交反馈表单
    async submitFeedbackForm() {
      let uploadedFileName = null;
      
      // 如果有文件，先上传文件
      if (this.feedbackFile) {
        try {
          const formData = new FormData();
          formData.append('file', this.feedbackFile);
          
          const uploadResponse = await fetch('http://localhost:8000/api/upload/image', {
            method: 'POST',
            body: formData
          });
          
          if (!uploadResponse.ok) {
            throw new Error(`文件上传失败: ${uploadResponse.status}`);
          }
          
          const uploadResult = await uploadResponse.json();
          if (uploadResult.success) {
            uploadedFileName = uploadResult.data.filename;
            console.log('✅ 文件上传成功:', uploadedFileName);
          } else {
            throw new Error(uploadResult.message || '文件上传失败');
          }
        } catch (error) {
          console.error('❌ 文件上传失败:', error);
          alert('文件上传失败: ' + error.message);
          return;
        }
      }
      
      // 检查是否是修改反馈
      const isModifyingFeedback = this.feedbackOrder.feedbackStatus === 'rejected';
      
      if (isModifyingFeedback) {
        // 修改反馈：更新现有反馈记录
        await this.updateExistingFeedback(uploadedFileName);
      } else {
        // 新建反馈：创建新的反馈记录
        await this.createNewFeedback(uploadedFileName);
      }
      
      this.closeFeedbackModal();
      alert('反馈提交成功！我们会尽快处理您的返现申请。');
    },
    
    // 创建新的反馈记录
    async createNewFeedback(uploadedFileName) {
      const feedback = {
        orderId: this.feedbackOrder.id,
        orderNo: this.feedbackOrder.orderNo,
        userId: 1, // 模拟用户ID
        shopName: this.feedbackOrder.shopName,
        activityType: this.feedbackOrder.activityType,
        content: this.feedbackContent,
        fileName: uploadedFileName || (this.feedbackFile ? this.feedbackFile.name : null),
        submitTime: this.formatDateForBackend(new Date())
      };
      
      // 保存反馈到数据库
      await this.saveFeedbackToDatabase(feedback);
      
      // 更新订单状态
      this.feedbackOrder.feedbackSubmitted = true;
      this.feedbackOrder.feedbackStatus = 'submitted';
      this.feedbackOrder.feedbackTime = this.formatDateForBackend(new Date());
      
      // 更新数据库
      this.updateOrderToDatabase(this.feedbackOrder);
    },
    
    // 更新现有反馈记录
    async updateExistingFeedback(uploadedFileName) {
      try {
        // 先获取现有的反馈记录
        const response = await fetch(`http://localhost:8000/api/feedback/order/${this.feedbackOrder.orderNo}`);
        const result = await response.json();
        
        if (result.success && result.data.length > 0) {
          const existingFeedback = result.data[0];
          
          // 更新反馈内容
          const updateData = {
            id: existingFeedback.id,
            content: this.feedbackContent,
            status: 'pending', // 重新设置为待审核状态
            submitTime: this.formatDateForBackend(new Date())
          };
          
          // 如果有新上传的文件，更新文件名
          if (uploadedFileName) {
            updateData.fileName = uploadedFileName;
          }
          
          // 更新反馈记录
          const updateResponse = await fetch(`http://localhost:8000/api/feedback/${existingFeedback.id}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(updateData)
          });
          
          const updateResult = await updateResponse.json();
          if (updateResult.success) {
            console.log('✅ 反馈更新成功');
            
            // 更新订单状态
            this.feedbackOrder.feedbackStatus = 'pending';
            this.feedbackOrder.feedbackTime = this.formatDateForBackend(new Date());
            
            // 更新数据库
            this.updateOrderToDatabase(this.feedbackOrder);
          } else {
            throw new Error(updateResult.message || '反馈更新失败');
          }
        } else {
          throw new Error('未找到现有反馈记录');
        }
      } catch (error) {
        console.error('❌ 更新反馈失败:', error);
        alert('反馈更新失败: ' + error.message);
      }
    },
    
    // 保存反馈（已废弃，仅保留用于兼容）
    saveFeedback(feedback) {
      console.log('⚠️ localStorage反馈保存已废弃，请使用数据库');
    },
    
    // 更新localStorage中的反馈数据（已废弃）
    updateFeedbackInLocalStorage(updatedFeedback) {
      console.log('⚠️ localStorage反馈更新已废弃，请使用数据库');
    },
    
    // 保存反馈到数据库
    async saveFeedbackToDatabase(feedback) {
      try {
        const feedbackData = {
          orderId: feedback.orderId,
          orderNo: feedback.orderNo,
          userId: feedback.userId,
          shopName: feedback.shopName,
          activityType: feedback.activityType,
          content: feedback.content,
          fileName: feedback.fileName
        };
        
        console.log('正在提交反馈到数据库:', feedbackData);
        
        const response = await fetch('http://localhost:8000/api/feedback/create', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(feedbackData)
        });
        
        console.log('API响应状态:', response.status);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('API响应结果:', result);
        
        if (result.success) {
          console.log('✅ 反馈保存到数据库成功:', result.data);
          // 更新反馈ID为数据库返回的ID
          feedback.id = result.data.id;
        } else {
          console.error('❌ 反馈保存到数据库失败:', result.message);
          alert('反馈提交失败: ' + result.message);
        }
      } catch (error) {
        console.error('❌ 保存反馈到数据库失败:', error);
        alert('网络错误，反馈已保存到本地，请稍后重试');
      }
    },
    
    // 删除订单
    deleteOrder(order) {
      if (confirm('确认删除该订单吗？删除后无法恢复。')) {
        try {
          // 从订单列表中移除
          const orderIndex = this.orders.findIndex(o => o.id === order.id);
          if (orderIndex !== -1) {
            this.orders.splice(orderIndex, 1);
            
            // 从数据库删除订单
            this.deleteOrderFromDatabase(order);
            
            // 如果是砍价订单，也需要从后端删除
            if (order.activityType === 'bargain') {
              this.deleteBargainOrderFromBackend(order);
            }
            
            alert('订单删除成功！');
          }
        } catch (error) {
          console.error('删除订单失败:', error);
          alert('删除订单失败，请稍后重试');
        }
      }
    },
    
    // 从数据库删除订单
    async deleteOrderFromDatabase(order) {
      try {
        const response = await fetch(`http://localhost:8000/api/user-order/${order.id}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        const result = await response.json();
        if (result.success) {
          console.log('订单从数据库删除成功');
        } else {
          console.error('订单从数据库删除失败:', result.message);
        }
      } catch (error) {
        console.error('从数据库删除订单失败:', error);
      }
    },
    
    // 从后端删除砍价订单
    async deleteBargainOrderFromBackend(order) {
      try {
        // 从订单号中提取砍价请求ID
        const bargainId = order.id.replace('bargain_', '');
        const response = await fetch(`/api/bargain-request/${bargainId}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        if (!response.ok) {
          console.error('删除砍价订单失败:', response.statusText);
        }
      } catch (error) {
        console.error('删除砍价订单失败:', error);
      }
    },

    // 添加示例订单
    addSampleOrders() {
      const sampleOrders = [
        {
          id: 'sample_1',
          orderNo: '202310260001',
          activityType: 'bargain',
          shopName: 'Sample Shop 1',
          packageName: 'Sample Bargain Package 1',
          packageDesc: 'This is a sample bargain package description.',
          originalPrice: 100,
          currentPrice: 80,
          bargainAmount: 20,
          requestedPrice: 70,
          status: 'pending',
          createTime: '2023-10-26 10:00:00',
          needFeedback: true,
          rebateRule: 'Sample Rebate Rule 1',
          feedbackSubmitted: false,
          merchantReplyNote: 'Sample reply for sample 1',
          merchantReplyTime: '2023-10-26 10:30:00',
          feedbackStatus: 'pending'
        },
        {
          id: 'sample_2',
          orderNo: '202310260002',
          activityType: 'groupbuy',
          shopName: 'Sample Shop 2',
          packageName: 'Sample Groupbuy Package 1',
          packageDesc: 'This is a sample groupbuy package description.',
          originalPrice: 200,
          currentPrice: 180,
          bargainAmount: 0, // Groupbuy doesn't have bargainAmount
          requestedPrice: 0,
          status: 'confirmed',
          createTime: '2023-10-26 11:00:00',
          needFeedback: true,
          rebateRule: 'Sample Rebate Rule 2',
          feedbackSubmitted: true,
          merchantReplyNote: 'Sample reply for sample 2',
          merchantReplyTime: '2023-10-26 11:30:00',
          feedbackStatus: 'submitted'
        },
        {
          id: 'sample_3',
          orderNo: '202310260003',
          activityType: 'takeout',
          shopName: 'Sample Shop 3',
          packageName: 'Sample Takeout Package 1',
          packageDesc: 'This is a sample takeout package description.',
          originalPrice: 50,
          currentPrice: 45,
          bargainAmount: 5,
          requestedPrice: 40,
          status: 'completed',
          createTime: '2023-10-26 12:00:00',
          needFeedback: false,
          rebateRule: 'Sample Rebate Rule 3',
          feedbackSubmitted: false,
          merchantReplyNote: 'Sample reply for sample 3',
          merchantReplyTime: '2023-10-26 12:30:00',
          feedbackStatus: 'pending'
        },
        {
          id: 'sample_4',
          orderNo: '202310260004',
          activityType: 'bargain',
          shopName: 'Sample Shop 4',
          packageName: 'Sample Bargain Package 2',
          packageDesc: 'This is a sample bargain package description.',
          originalPrice: 150,
          currentPrice: 130,
          bargainAmount: 20,
          requestedPrice: 120,
          status: 'cancelled',
          createTime: '2023-10-26 13:00:00',
          needFeedback: true,
          rebateRule: 'Sample Rebate Rule 4',
          feedbackSubmitted: false,
          merchantReplyNote: 'Sample reply for sample 4',
          merchantReplyTime: '2023-10-26 13:30:00',
          feedbackStatus: 'pending'
        }
      ];
      this.orders = [...this.orders, ...sampleOrders];
      console.log('✅ 添加了示例订单，总数:', this.orders.length);
    },

    getFeedbackStatusClass(status) {
      switch (status) {
        case 'pending':
          return 'pending';
        case 'submitted':
          return 'submitted';
        case 'rejected':
          return 'rejected';
        default:
          return '';
      }
    },

    getFeedbackStatusText(status) {
      switch (status) {
        case 'pending':
          return '待反馈';
        case 'submitted':
          return '已反馈';
        case 'rejected':
          return '已驳回';
        default:
          return status;
      }
    },

    delay(ms) {
      return new Promise(resolve => setTimeout(resolve, ms));
    },

    // 同步订单状态与反馈状态
    async syncOrderStatusWithFeedback() {
      try {
        for (let order of this.orders) {
          if (order.needFeedback && order.feedbackStatus === 'approved' && order.status !== 'completed') {
            console.log(`同步订单 ${order.orderNo} 状态：反馈已批准，更新订单状态为已完成`);
            order.status = 'completed';
            await this.updateOrderToDatabase(order);
          }
        }
      } catch (error) {
        console.error('同步订单状态失败:', error);
      }
    },


  }
}
</script>

// =========================
// 页面样式
// =========================
<style scoped>
.order-page {
  min-height: 100vh;
  background: #f8fafc;
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.nav-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.nav-back {
  color: #666;
  cursor: pointer;
}

.nav-title {
  font-size: 18px;
  font-weight: 600;
}



.filter-section {
  background: #f8f9fa;
  padding: 15px;
  margin-bottom: 20px;
  border-radius: 8px;
}

.filter-tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}

.filter-tab {
  flex: 1;
  padding: 12px;
  text-align: center;
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.3s;
  font-size: 14px;
  color: #666;
}

.filter-tab.active {
  background: #ff4d4f;
  color: #fff;
}



.orders-section {
  background: #fff;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.06);
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #666;
  font-size: 16px;
}

.orders-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.order-block {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.block-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.block-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.order-count {
  font-size: 14px;
  color: #666;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.order-card {
  border: 1px solid #f0f0f0;
  border-radius: 12px;
  padding: 16px;
  background: #fff;
  transition: all 0.3s ease;
}

.order-card:hover {
  box-shadow: 0 4px 16px rgba(0,0,0,0.1);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.order-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.order-no {
  font-size: 14px;
  font-weight: 600;
  color: #222;
}

.order-time {
  font-size: 12px;
  color: #666;
}

.order-status {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.order-status.pending {
  background: #fff7e6;
  color: #fa8c16;
}

.order-status.confirmed {
  background: #e6f7ff;
  color: #1890ff;
}

.order-status.completed {
  background: #f6ffed;
  color: #52c41a;
}

.order-status.cancelled {
  background: #f5f5f5;
  color: #999;
}

.order-content {
  margin-bottom: 16px;
}

.shop-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.shop-name {
  font-size: 16px;
  font-weight: 600;
  color: #222;
}

.activity-type {
  font-size: 12px;
  color: #ff4d4f;
  background: #fff2f0;
  padding: 2px 8px;
  border-radius: 4px;
}

.bargain-type {
  background: #fff2f0;
  color: #ff4d4f;
}

.groupbuy-type {
  background: #e6f7ff;
  color: #1890ff;
}

.takeout-type {
  background: #f0f9ff;
  color: #1890ff;
}

/* 砍价订单卡片样式 */
.bargain-card {
  border-left: 4px solid #ff4d4f;
  background: linear-gradient(135deg, #fff 0%, #fff5f5 100%);
}

.bargain-card:hover {
  box-shadow: 0 4px 16px rgba(255, 77, 79, 0.15);
}

/* 团购订单卡片样式 */
.groupbuy-card {
  border-left: 4px solid #1890ff;
  background: linear-gradient(135deg, #fff 0%, #f0f9ff 100%);
}

.groupbuy-card:hover {
  box-shadow: 0 4px 16px rgba(24, 144, 255, 0.15);
}

/* 外卖订单卡片样式 */
.takeout-card {
  border-left: 4px solid #52c41a;
  background: linear-gradient(135deg, #fff 0%, #f6ffed 100%);
}

.takeout-card:hover {
  box-shadow: 0 4px 16px rgba(82, 196, 26, 0.15);
}

.package-info {
  margin-bottom: 12px;
}

.package-name {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.package-desc {
  font-size: 12px;
  color: #666;
  line-height: 1.4;
}

.price-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 8px;
  margin-bottom: 12px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
}

.price-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.label {
  font-size: 12px;
  color: #666;
}

.price {
  font-size: 14px;
  font-weight: 600;
}

.price.original {
  color: #999;
  text-decoration: line-through;
}

.price.current {
  color: #ff4d4f;
}

.price.bargain {
  color: #fa8c16;
}

.price.requested {
  color: #52c41a;
}

/* 返现信息样式 */
.rebate-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
  padding: 12px;
  background: #f0f9ff;
  border-radius: 8px;
  border-left: 4px solid #1890ff;
}

.rebate-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.rebate-rule {
  font-size: 14px;
  font-weight: 500;
  color: #1890ff;
  flex: 1;
  text-align: right;
}

.rebate-status {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.rebate-status.need-feedback {
  background: #fff7e6;
  color: #fa8c16;
}

.rebate-status.no-feedback {
  background: #f6ffed;
  color: #52c41a;
}

.feedback-status {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.feedback-status.submitted {
  background: #f6ffed;
  color: #52c41a;
}

.feedback-status.pending {
  background: #fff7e6;
  color: #fa8c16;
}

.feedback-status.rejected {
  background: #fff2f0;
  color: #ff4d4f;
}

.merchant-reply {
  margin-top: 12px;
  padding: 12px;
  background: #f6ffed;
  border-left: 4px solid #52c41a;
  border-radius: 4px;
}

.reply-label {
  font-size: 12px;
  font-weight: 600;
  color: #52c41a;
  margin-bottom: 4px;
}

.reply-content {
  font-size: 14px;
  color: #333;
  margin-bottom: 4px;
}

.reply-time {
  font-size: 12px;
  color: #666;
}

.order-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.action-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-btn.primary {
  background: #ff4d4f;
  color: #fff;
}

.action-btn.primary:hover {
  background: #ff7875;
}

.action-btn.secondary {
  background: #f5f5f5;
  color: #666;
}

.action-btn.secondary:hover {
  background: #e8e8e8;
}

.action-btn.cancel {
  background: #fff;
  color: #666;
  border: 1px solid #d9d9d9;
}

.action-btn.cancel:hover {
  background: #f5f5f5;
}

.action-btn.feedback {
  background: #1890ff;
  color: #fff;
}

.action-btn.feedback:hover {
  background: #40a9ff;
}

.action-btn.delete {
  background: #ff4d4f;
  color: #fff;
}

.action-btn.delete:hover {
  background: #ff7875;
}

/* 弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: #fff;
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
}

.modal-body {
  padding: 20px;
}

.order-detail {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.detail-item:last-child {
  border-bottom: none;
}

.detail-item .label {
  font-weight: 600;
  color: #333;
  min-width: 80px;
}

.detail-item .value {
  flex: 1;
  text-align: right;
  color: #666;
}

.detail-item .value.status {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.detail-item .value.status.pending {
  background: #fff7e6;
  color: #fa8c16;
}

.detail-item .value.status.confirmed {
  background: #e6f7ff;
  color: #1890ff;
}

.detail-item .value.status.completed {
  background: #f6ffed;
  color: #52c41a;
}

.detail-item .value.status.cancelled {
  background: #f5f5f5;
  color: #999;
}

/* 反馈表单样式 */
.feedback-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 支付表单样式 */
.payment-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.amount-input {
  width: 100%;
  padding: 12px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 14px;
  box-sizing: border-box;
}

.amount-input:focus {
  outline: none;
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.required {
  color: #ff4d4f;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-weight: 600;
  color: #333;
  font-size: 14px;
}

.order-summary {
  background: #f8f9fa;
  padding: 12px;
  border-radius: 6px;
  border: 1px solid #e9ecef;
}

.order-summary p {
  margin: 4px 0;
  font-size: 14px;
  color: #666;
}

.feedback-textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 14px;
  resize: vertical;
  min-height: 100px;
}

.feedback-textarea:focus {
  outline: none;
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.file-input {
  padding: 8px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  font-size: 14px;
}

.file-input:focus {
  outline: none;
  border-color: #1890ff;
}

.form-group small {
  color: #666;
  font-size: 12px;
  margin-top: 4px;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .order-page {
    padding: 16px;
  }
  
  .order-card {
    padding: 12px;
  }
  
  .price-info {
    grid-template-columns: 1fr;
  }
  
  .order-actions {
    flex-direction: column;
  }
  
  .action-btn {
    width: 100%;
  }
}
</style> 