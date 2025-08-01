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
      <div v-if="filteredOrders.length === 0" class="empty-state">
        <p>暂无订单</p>
      </div>
      <div v-else class="orders-list">
        <div v-for="order in filteredOrders" :key="order.id" class="order-card">
          <div class="order-header">
            <div class="order-info">
              <div class="order-no">订单号：{{ order.orderNo }}</div>
              <div class="order-time">{{ order.createTime }}</div>
            </div>
            <div class="order-status" :class="order.status">
              {{ getStatusText(order.status) }}
            </div>
          </div>
          
          <div class="order-content">
            <div class="shop-info">
              <div class="shop-name">{{ order.shopName }}</div>
              <div class="activity-type">{{ getActivityTypeText(order.activityType) }}</div>
            </div>
            
            <div class="package-info">
              <div class="package-name">{{ order.packageName }}</div>
              <div class="package-desc">{{ order.packageDesc }}</div>
            </div>
            
                         <!-- 砍价活动显示价格信息 -->
             <div v-if="order.activityType === 'bargain'" class="price-info">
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
             
             <!-- 外卖/团购活动显示返现信息 -->
             <div v-if="order.activityType === 'takeout' || order.activityType === 'groupbuy'" class="rebate-info">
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
                 <span class="feedback-status" :class="{ 'submitted': order.feedbackSubmitted, 'pending': !order.feedbackSubmitted }">
                   {{ order.feedbackSubmitted ? '已反馈' : '未反馈' }}
                 </span>
               </div>
             </div>
            
            <div v-if="order.merchantReplyNote" class="merchant-reply">
              <div class="reply-label">商家回复：</div>
              <div class="reply-content">{{ order.merchantReplyNote }}</div>
              <div class="reply-time">{{ order.merchantReplyTime }}</div>
            </div>
          </div>
          
           <div class="order-actions">
             <button v-if="order.status === 'pending'" class="action-btn cancel" @click="cancelOrder(order)">
               取消订单
             </button>
             <button v-if="order.status === 'pending' && (order.activityType === 'takeout' || order.activityType === 'groupbuy')" class="action-btn primary" @click="markAsOrdered(order)">
               我已下单
             </button>
             <button v-if="order.status === 'confirmed'" class="action-btn primary" @click="completeOrder(order)">
               确认完成
             </button>
             <button v-if="order.needFeedback && order.status === 'completed'" class="action-btn feedback" @click="submitFeedback(order)">
               反馈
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
              <span class="value">{{ selectedOrder.merchantReplyTime }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 反馈弹窗 -->
    <div v-if="showFeedbackModal" class="modal-overlay" @click="closeFeedbackModal">
       <div class="modal-content" @click.stop>
         <div class="modal-header">
           <h3>提交反馈</h3>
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
                 提交反馈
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
      feedbackFile: null
    }
  },
  computed: {
    filteredOrders() {
      if (this.activeFilter === 'all') {
        return this.orders;
      }
      return this.orders.filter(order => order.status === this.activeFilter);
    }
  },
  mounted() {
    this.loadOrders();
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
    
    async loadOrders() {
      try {
        // 从数据库加载订单数据
        await this.loadOrdersFromDatabase();
        
        // 同时加载砍价记录
        await this.loadBargainOrders();
        
        // 按创建时间排序
        this.orders.sort((a, b) => new Date(b.createTime) - new Date(a.createTime));
      } catch (error) {
        console.error('加载订单失败:', error);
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
          // 转换数据库格式为前端格式
          this.orders = result.data.map(dbOrder => ({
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
            status: dbOrder.status,
            createTime: new Date(dbOrder.createTime).toLocaleString(),
            needFeedback: dbOrder.needFeedback,
            rebateRule: dbOrder.rebateRule,
            feedbackSubmitted: dbOrder.feedbackSubmitted,
            feedbackTime: dbOrder.feedbackTime ? new Date(dbOrder.feedbackTime).toLocaleString() : null,
            merchantReplyNote: dbOrder.merchantReplyNote,
            merchantReplyTime: dbOrder.merchantReplyTime ? new Date(dbOrder.merchantReplyTime).toLocaleString() : null
          }));
          
          console.log('从数据库加载的订单数据:', this.orders);
        } else {
          console.error('从数据库加载订单失败:', result.message);
          // 如果数据库加载失败，回退到localStorage
          this.loadOrdersFromLocalStorage();
        }
      } catch (error) {
        console.error('从数据库加载订单失败:', error);
        // 如果数据库加载失败，回退到localStorage
        this.loadOrdersFromLocalStorage();
      }
    },
    
    // 从localStorage加载订单（备用方案）
    loadOrdersFromLocalStorage() {
      try {
        const ordersData = localStorage.getItem('userOrders');
        if (ordersData) {
          this.orders = JSON.parse(ordersData);
          console.log('从localStorage加载的订单数据:', this.orders);
        }
      } catch (error) {
        console.error('从localStorage加载订单失败:', error);
        this.orders = [];
      }
    },
    
    async loadBargainOrders() {
      try {
        const userId = 1; // 模拟用户ID
        const response = await fetch(`/api/bargain-request/user/${userId}`, {
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        const result = await response.json();
        
        if (result.success) {
          const bargainOrders = result.data.map(request => ({
            id: `bargain_${request.id}`,
            orderNo: request.orderNo,
            activityType: 'bargain',
            shopName: request.shopName,
            packageName: request.packageName,
            packageDesc: request.packageDesc || '',
            originalPrice: request.originalPrice,
            currentPrice: request.currentPrice,
            bargainAmount: request.bargainAmount,
            requestedPrice: request.requestedPrice,
            status: request.status.toLowerCase(),
            createTime: new Date(request.bargainTime).toLocaleString(),
            merchantReplyTime: request.merchantReplyTime ? new Date(request.merchantReplyTime).toLocaleString() : null,
            merchantReplyNote: request.merchantReplyNote
          }));
          
          // 合并砍价订单到总订单列表
          this.orders = [...this.orders, ...bargainOrders];
        }
      } catch (error) {
        console.error('加载砍价订单失败:', error);
      }
    },
    
    cancelOrder(order) {
      if (confirm('确认取消该订单吗？取消后名额将恢复。')) {
        order.status = 'cancelled';
        this.saveOrders();
        
        // 同时更新数据库
        this.updateOrderToDatabase(order);
        
        // 恢复商家名额
        this.restoreShopQuota(order.shopName, order.activityType);
      }
    },
    
    completeOrder(order) {
      if (confirm('确认完成该订单吗？')) {
        order.status = 'completed';
        this.saveOrders();
        
        // 同时更新数据库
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
      localStorage.setItem('userOrders', JSON.stringify(this.orders));
    },
    
    // 更新订单到数据库
    async updateOrderToDatabase(order) {
      try {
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
          feedbackTime: order.feedbackTime,
          merchantReplyNote: order.merchantReplyNote,
          merchantReplyTime: order.merchantReplyTime
        };
        
        const response = await fetch('http://localhost:8000/api/user-order/update', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(orderData)
        });
        
        const result = await response.json();
        if (result.success) {
          console.log('订单更新到数据库成功:', result.data);
        } else {
          console.error('订单更新到数据库失败:', result.message);
        }
      } catch (error) {
        console.error('更新订单到数据库失败:', error);
      }
    },
    
    // 恢复商家名额
    restoreShopQuota(shopName, activityType) {
      try {
        // 从localStorage获取商家数据
        const allShopsData = localStorage.getItem('allShops');
        if (allShopsData) {
          const allShops = JSON.parse(allShopsData);
          const shop = allShops.find(s => s.name === shopName);
          if (shop) {
            shop.quota++;
            localStorage.setItem('allShops', JSON.stringify(allShops));
            
            // 通知首页更新数据
            window.dispatchEvent(new CustomEvent('shopQuotaUpdated', {
              detail: { shopName, newQuota: shop.quota }
            }));
          }
        }
      } catch (error) {
        console.error('恢复商家名额失败:', error);
      }
    },
    
    // 标记为已下单
    markAsOrdered(order) {
      if (confirm('确认您已完成下单操作吗？')) {
        order.status = 'confirmed';
        order.orderTime = new Date().toLocaleString();
        this.saveOrders();
        
        // 同时更新数据库
        this.updateOrderToDatabase(order);
        
        alert('订单状态已更新为"已确认"！');
      }
    },
    
    // 打开反馈弹窗
    submitFeedback(order) {
      this.feedbackOrder = order;
      this.feedbackContent = '';
      this.feedbackFile = null;
      this.showFeedbackModal = true;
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
    submitFeedbackForm() {
      
      // 创建反馈记录
      const feedback = {
        id: Date.now(),
        orderId: this.feedbackOrder.id,
        orderNo: this.feedbackOrder.orderNo,
        shopName: this.feedbackOrder.shopName,
        activityType: this.feedbackOrder.activityType,
        content: this.feedbackContent,
        fileName: this.feedbackFile ? this.feedbackFile.name : null,
        submitTime: new Date().toLocaleString()
      };
      
      // 保存反馈到localStorage
      this.saveFeedback(feedback);
      
      // 更新订单状态
      this.feedbackOrder.feedbackSubmitted = true;
      this.feedbackOrder.feedbackTime = new Date().toLocaleString();
      this.saveOrders();
      
      // 同时更新数据库
      this.updateOrderToDatabase(this.feedbackOrder);
      
      this.closeFeedbackModal();
      alert('反馈提交成功！我们会尽快处理您的返现申请。');
    },
    
    // 保存反馈
    saveFeedback(feedback) {
      try {
        const existingFeedbacks = localStorage.getItem('userFeedbacks');
        let feedbacks = [];
        
        if (existingFeedbacks) {
          feedbacks = JSON.parse(existingFeedbacks);
        }
        
        feedbacks.unshift(feedback);
        localStorage.setItem('userFeedbacks', JSON.stringify(feedbacks));
      } catch (error) {
        console.error('保存反馈失败:', error);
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
            this.saveOrders();
            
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
    }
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
  margin-bottom: 20px;
}

.filter-tabs {
  display: flex;
  background: #fff;
  border-radius: 12px;
  padding: 4px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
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