// =========================
// 管理员首页（AdminIndex）
// =========================
<template>
  <div class="admin-container">
    <!-- 顶部导航 -->
    <div class="admin-header">
      <h1>管理员后台</h1>
      <div class="admin-nav">
        <button 
          :class="['nav-btn', { active: activeTab === 'accounts' }]" 
          @click="activeTab = 'accounts'"
        >
          账号管理
        </button>
        <button 
          :class="['nav-btn', { active: activeTab === 'business' }]" 
          @click="activeTab = 'business'"
        >
          业务信息
        </button>
        <button 
          :class="['nav-btn', { active: activeTab === 'feedback' }]" 
          @click="activeTab = 'feedback'"
        >
          反馈审核
        </button>
      </div>
    </div>

    <!-- 账号管理页面 -->
    <div v-if="activeTab === 'accounts'" class="tab-content">
      <div class="section-header">
        <h2>账号管理</h2>
        <div class="filter-tabs">
          <button 
            :class="['filter-btn', { active: accountType === 'users' }]" 
            @click="accountType = 'users'"
          >
            用户账号
          </button>
          <button 
            :class="['filter-btn', { active: accountType === 'merchants' }]" 
            @click="accountType = 'merchants'"
          >
            商家账号
          </button>
        </div>
      </div>

      <!-- 用户账号管理 -->
      <div v-if="accountType === 'users'" class="account-section">
        <div class="search-bar">
          <input 
            v-model="userSearchKey" 
            placeholder="搜索用户名或手机号" 
            class="search-input"
          />
          <button @click="searchUsers" class="search-btn">搜索</button>
        </div>
        
        <div class="account-list">
          <div v-for="user in filteredUsers" :key="user.id" class="account-card">
            <div class="account-info">
              <div class="account-header">
                <h3>{{ user.username }}</h3>
                <span :class="['status-badge', user.status]">
                  {{ user.status === 'normal' ? '正常' : '已封禁' }}
                </span>
              </div>
              <p><strong>手机号：</strong>{{ user.phone }}</p>
              <p><strong>性别：</strong>{{ user.gender }}</p>
              <p><strong>注册时间：</strong>{{ user.registerTime }}</p>
            </div>
            <div class="account-actions">
              <button @click="resetUserPassword(user)" class="action-btn primary">重置密码</button>
              <button 
                v-if="user.status === 'normal'" 
                @click="banUser(user)" 
                class="action-btn danger"
              >
                封禁账号
              </button>
              <button 
                v-else 
                @click="unbanUser(user)" 
                class="action-btn success"
              >
                解封账号
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 商家账号管理 -->
      <div v-if="accountType === 'merchants'" class="account-section">
        <div class="search-bar">
          <input 
            v-model="merchantSearchKey" 
            placeholder="搜索商家用户名、店铺名称或手机号" 
            class="search-input"
          />
          <button @click="searchMerchants" class="search-btn">搜索</button>
        </div>
        
        <div class="account-list">
          <div v-for="merchant in filteredMerchants" :key="merchant.id" class="account-card">
            <div class="account-info">
              <div class="account-header">
                <h3>{{ merchant.username }}</h3>
                <span :class="['status-badge', merchant.status]">
                  {{ merchant.status === 'normal' ? '正常' : '已封禁' }}
                </span>
              </div>
              <p><strong>店铺名称：</strong>{{ merchant.shopName }}</p>
              <p><strong>手机号：</strong>{{ merchant.phone }}</p>
              <p><strong>注册时间：</strong>{{ merchant.registerTime }}</p>
            </div>
            <div class="account-actions">
              <button @click="resetMerchantPassword(merchant)" class="action-btn primary">重置密码</button>
              <button 
                v-if="merchant.status === 'normal'" 
                @click="banMerchant(merchant)" 
                class="action-btn danger"
              >
                封禁账号
              </button>
              <button 
                v-else 
                @click="unbanMerchant(merchant)" 
                class="action-btn success"
              >
                解封账号
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 业务信息页面 -->
    <div v-if="activeTab === 'business'" class="tab-content">
      <div class="section-header">
        <h2>业务信息</h2>
        <div class="filter-tabs">
          <button 
            :class="['filter-btn', { active: businessType === 'shops' }]" 
            @click="businessType = 'shops'"
          >
            店铺信息
          </button>
          <button 
            :class="['filter-btn', { active: businessType === 'orders' }]" 
            @click="businessType = 'orders'"
          >
            订单信息
          </button>
        </div>
      </div>

      <!-- 店铺信息 -->
      <div v-if="businessType === 'shops'" class="business-section">
        <div class="search-bar">
          <input 
            v-model="shopSearchKey" 
            placeholder="搜索店铺名称" 
            class="search-input"
          />
          <button @click="searchShops" class="search-btn">搜索</button>
        </div>
        
        <div class="shop-list">
          <div v-for="shop in filteredShops" :key="shop.id" class="shop-card">
            <div class="shop-info">
              <div class="shop-header">
                <h3>{{ shop.name }}</h3>
                <span class="shop-type">{{ shop.type }}</span>
              </div>
              <p><strong>平台：</strong>{{ shop.platform }}</p>
              <p><strong>地址：</strong>{{ shop.address }}</p>
              <p><strong>返现规则：</strong>{{ shop.rebateRule }}</p>
              <p><strong>需要反馈：</strong>{{ shop.needFeedback ? '是' : '否' }}</p>
              <p><strong>剩余名额：</strong>{{ shop.quota }}</p>
            </div>
            <div class="shop-actions">
              <button @click="editShop(shop)" class="action-btn primary">编辑</button>
              <button @click="deleteShop(shop)" class="action-btn danger">删除</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 订单信息 -->
      <div v-if="businessType === 'orders'" class="business-section">
        <div class="order-filters">
          <select v-model="orderStatusFilter" class="filter-select">
            <option value="all">全部状态</option>
            <option value="pending">待确认</option>
            <option value="confirmed">已确认</option>
            <option value="completed">已完成</option>
            <option value="cancelled">已取消</option>
          </select>
          <select v-model="orderTypeFilter" class="filter-select">
            <option value="all">全部类型</option>
            <option value="bargain">砍价活动</option>
            <option value="takeout">外卖活动</option>
            <option value="groupbuy">团购活动</option>
          </select>
          <input 
            v-model="orderSearchKey" 
            placeholder="搜索订单号或商家名称" 
            class="search-input"
          />
          <button @click="searchOrders" class="search-btn">搜索</button>
        </div>
        
        <div class="order-list">
          <div v-for="order in filteredOrders" :key="order.id" class="order-card">
            <div class="order-info">
              <div class="order-header">
                <h3>订单号：{{ order.orderNo }}</h3>
                <span :class="['status-badge', order.status]">
                  {{ getStatusText(order.status) }}
                </span>
              </div>
              <p><strong>商家：</strong>{{ order.shopName }}</p>
              <p><strong>活动类型：</strong>{{ getActivityTypeText(order.activityType) }}</p>
              <p><strong>创建时间：</strong>{{ order.createTime }}</p>
              <p v-if="order.orderTime"><strong>下单时间：</strong>{{ order.orderTime }}</p>
              <p v-if="order.actualPaidAmount"><strong>实付金额：</strong>¥{{ order.actualPaidAmount }}</p>
              <p v-if="order.paymentScreenshot"><strong>支付截图：</strong>
                <img 
                  :src="getImageUrl(order.paymentScreenshot)" 
                  :alt="order.paymentScreenshot"
                  @click="previewImage(order.paymentScreenshot)"
                  class="payment-screenshot"
                />
              </p>
            </div>
            <div class="order-actions">
              <button @click="viewOrderDetail(order)" class="action-btn secondary">查看详情</button>
              <button @click="deleteOrder(order)" class="action-btn danger">删除</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 反馈审核页面 -->
    <div v-if="activeTab === 'feedback'" class="tab-content">
      <div class="section-header">
        <h2>反馈审核</h2>
        <div class="filter-tabs">
          <button 
            :class="['filter-btn', { active: feedbackStatus === 'pending' }]" 
            @click="feedbackStatus = 'pending'"
          >
            待审核
          </button>
          <button 
            :class="['filter-btn', { active: feedbackStatus === 'approved' }]" 
            @click="feedbackStatus = 'approved'"
          >
            已通过
          </button>
          <button 
            :class="['filter-btn', { active: feedbackStatus === 'rejected' }]" 
            @click="feedbackStatus = 'rejected'"
          >
            已驳回
          </button>
        </div>
      </div>

      <div class="feedback-list">
        <div v-for="feedback in filteredFeedbacks" :key="feedback.id" class="feedback-card">
          <div class="feedback-info">
            <div class="feedback-header">
              <h3>反馈ID：{{ feedback.id }}</h3>
              <span :class="['status-badge', feedback.status]">
                {{ getFeedbackStatusText(feedback.status) }}
              </span>
            </div>
            <p><strong>订单号：</strong>{{ feedback.orderNo }}</p>
            <p><strong>商家：</strong>{{ feedback.shopName }}</p>
            <p><strong>活动类型：</strong>{{ getActivityTypeText(feedback.activityType) }}</p>
            <p><strong>提交时间：</strong>{{ feedback.submitTime }}</p>
            <p v-if="feedback.content"><strong>反馈内容：</strong>{{ feedback.content }}</p>
            <p v-if="feedback.fileName"><strong>评论图片：</strong>{{ feedback.fileName }}</p>
            <div v-if="feedback.fileName" class="feedback-image-section">
              <div class="image-preview">
                <img 
                  :src="getImageUrl(feedback.fileName)" 
                  :alt="feedback.fileName"
                  @click="previewImage(feedback.fileName)"
                  class="feedback-image"
                  @error="handleImageError"
                />
              </div>
            </div>
            
            <!-- 显示付款图片 -->
            <div v-if="feedback.orderNo" class="payment-image-section">
              <p><strong>付款信息：</strong></p>
              <div v-if="getOrderPaymentInfo(feedback.orderNo)" class="payment-info">
                <p v-if="getOrderPaymentInfo(feedback.orderNo).actualPaidAmount">
                  <strong>实付金额：</strong>¥{{ getOrderPaymentInfo(feedback.orderNo).actualPaidAmount }}
                </p>
                <p v-if="getOrderPaymentInfo(feedback.orderNo).paymentScreenshot">
                  <strong>付款截图：</strong>
                </p>
                <div v-if="getOrderPaymentInfo(feedback.orderNo).paymentScreenshot" class="payment-image-preview">
                  <img 
                    :src="getImageUrl(getOrderPaymentInfo(feedback.orderNo).paymentScreenshot)" 
                    :alt="getOrderPaymentInfo(feedback.orderNo).paymentScreenshot"
                    @click="previewImage(getOrderPaymentInfo(feedback.orderNo).paymentScreenshot)"
                    class="payment-image"
                    @error="handleImageError"
                  />
                </div>
              </div>
            </div>
            <p v-if="feedback.reviewNote"><strong>审核备注：</strong>{{ feedback.reviewNote }}</p>
          </div>
          <div v-if="feedback.status === 'pending'" class="feedback-actions">
            <button @click="approveFeedback(feedback)" class="action-btn success">通过</button>
            <button @click="rejectFeedback(feedback)" class="action-btn danger">驳回</button>
            <button @click="viewFeedbackDetail(feedback)" class="action-btn secondary">查看详情</button>
            <button @click="deleteFeedback(feedback)" class="action-btn danger">删除</button>
          </div>
          <div v-else-if="feedback.status === 'rejected'" class="feedback-actions">
            <button @click="approveFeedback(feedback)" class="action-btn success">同意</button>
            <button @click="rejectFeedback(feedback)" class="action-btn danger">驳回</button>
            <button @click="viewFeedbackDetail(feedback)" class="action-btn secondary">查看详情</button>
            <button @click="deleteFeedback(feedback)" class="action-btn danger">删除</button>
          </div>
          <div v-else class="feedback-actions">
            <button @click="viewFeedbackDetail(feedback)" class="action-btn secondary">查看详情</button>
            <button @click="deleteFeedback(feedback)" class="action-btn danger">删除</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 反馈详情弹窗 -->
    <div v-if="showFeedbackDetailModal" class="modal-overlay">
      <div class="modal-content">
        <div class="modal-header">
          <h3>反馈详情</h3>
          <button @click="closeFeedbackDetailModal" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <div class="feedback-detail">
            <p><strong>反馈ID：</strong>{{ selectedFeedback.id }}</p>
            <p><strong>订单号：</strong>{{ selectedFeedback.orderNo }}</p>
            <p><strong>商家：</strong>{{ selectedFeedback.shopName }}</p>
            <p><strong>活动类型：</strong>{{ getActivityTypeText(selectedFeedback.activityType) }}</p>
            <p><strong>提交时间：</strong>{{ selectedFeedback.submitTime }}</p>
            <p v-if="selectedFeedback.content"><strong>反馈内容：</strong></p>
            <div v-if="selectedFeedback.content" class="feedback-content">
              {{ selectedFeedback.content }}
            </div>
            <p v-if="selectedFeedback.fileName"><strong>评论图片：</strong>{{ selectedFeedback.fileName }}</p>
            <div v-if="selectedFeedback.fileName" class="feedback-image-section">
              <p><strong>图片预览：</strong></p>
              <div class="image-preview">
                <img 
                  :src="getImageUrl(selectedFeedback.fileName)" 
                  :alt="selectedFeedback.fileName"
                  @click="previewImage(selectedFeedback.fileName)"
                  class="feedback-image"
                  @error="handleImageError"
                />
              </div>
            </div>
            
            <!-- 显示付款图片 -->
            <div v-if="selectedFeedback.orderNo" class="payment-image-section">
              <p><strong>付款信息：</strong></p>
              <div v-if="getOrderPaymentInfo(selectedFeedback.orderNo)" class="payment-info">
                <p v-if="getOrderPaymentInfo(selectedFeedback.orderNo).actualPaidAmount">
                  <strong>实付金额：</strong>¥{{ getOrderPaymentInfo(selectedFeedback.orderNo).actualPaidAmount }}
                </p>
                <p v-if="getOrderPaymentInfo(selectedFeedback.orderNo).paymentScreenshot">
                  <strong>付款截图：</strong>
                </p>
                <div v-if="getOrderPaymentInfo(selectedFeedback.orderNo).paymentScreenshot" class="payment-image-preview">
                  <img 
                    :src="getImageUrl(getOrderPaymentInfo(selectedFeedback.orderNo).paymentScreenshot)" 
                    :alt="getOrderPaymentInfo(selectedFeedback.orderNo).paymentScreenshot"
                    @click="previewImage(getOrderPaymentInfo(selectedFeedback.orderNo).paymentScreenshot)"
                    class="payment-image"
                    @error="handleImageError"
                  />
                </div>
              </div>
            </div>
            <p v-if="selectedFeedback.reviewNote"><strong>审核备注：</strong>{{ selectedFeedback.reviewNote }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 驳回反馈弹窗 -->
    <div v-if="showRejectModal" class="modal-overlay">
      <div class="modal-content">
        <div class="modal-header">
          <h3>驳回反馈</h3>
          <button @click="closeRejectModal" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>驳回原因</label>
            <textarea 
              v-model="rejectReason" 
              placeholder="请输入驳回原因..."
              rows="4"
              class="reject-textarea"
            ></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeRejectModal" class="action-btn cancel">取消</button>
          <button @click="confirmRejectFeedback" class="action-btn danger">确认驳回</button>
        </div>
      </div>
    </div>

    <!-- 图片预览弹窗 -->
    <div v-if="showImagePreviewModal" class="modal-overlay image-preview-overlay">
      <div class="image-preview-modal">
        <div class="image-preview-header">
          <h3>图片预览</h3>
          <button @click="closeImagePreviewModal" class="close-btn">&times;</button>
        </div>
        <div class="image-preview-body">
          <img 
            :src="previewImageUrl" 
            :alt="previewImageName"
            class="preview-image"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AdminIndex',
  data() {
    return {
      activeTab: 'accounts',
      accountType: 'users',
      businessType: 'shops',
      feedbackStatus: 'pending',
      
      // 搜索关键词
      userSearchKey: '',
      merchantSearchKey: '',
      shopSearchKey: '',
      orderSearchKey: '',
      
      // 筛选条件
      orderStatusFilter: 'all',
      orderTypeFilter: 'all',
      
      // 数据列表
      users: [],
      merchants: [],
      shops: [],
      orders: [],
      feedbacks: [],
      
      // 弹窗控制
      showFeedbackDetailModal: false,
      showRejectModal: false,
      showImagePreviewModal: false,
      selectedFeedback: null,
      rejectReason: '',
      previewImageUrl: '',
      previewImageName: ''
    }
  },
  computed: {
    filteredUsers() {
      if (!this.userSearchKey) return this.users;
      return this.users.filter(user => 
        user.username.includes(this.userSearchKey) || 
        user.phone.includes(this.userSearchKey)
      );
    },
    filteredMerchants() {
      if (!this.merchantSearchKey) return this.merchants;
      return this.merchants.filter(merchant => 
        merchant.username.includes(this.merchantSearchKey) || 
        merchant.shopName.includes(this.merchantSearchKey) ||
        merchant.phone.includes(this.merchantSearchKey)
      );
    },
    filteredShops() {
      if (!this.shopSearchKey) return this.shops;
      return this.shops.filter(shop => 
        shop.name.includes(this.shopSearchKey)
      );
    },
    filteredOrders() {
      let orders = this.orders;
      
      if (this.orderStatusFilter !== 'all') {
        orders = orders.filter(order => order.status === this.orderStatusFilter);
      }
      
      if (this.orderTypeFilter !== 'all') {
        orders = orders.filter(order => order.activityType === this.orderTypeFilter);
      }
      
      if (this.orderSearchKey) {
        orders = orders.filter(order => 
          order.orderNo.includes(this.orderSearchKey) || 
          order.shopName.includes(this.orderSearchKey)
        );
      }
      
      return orders;
    },
    filteredFeedbacks() {
      if (this.feedbackStatus === 'all') return this.feedbacks;
      return this.feedbacks.filter(feedback => feedback.status === this.feedbackStatus);
    }
  },
  mounted() {
    this.loadAllData();
  },
  methods: {
    // 加载所有数据
    async loadAllData() {
      await Promise.all([
        this.loadUsers(),
        this.loadMerchants(),
        this.loadShops(),
        this.loadOrders(),
        this.loadFeedbacks()
      ]);
    },
    
         // 加载用户数据
     async loadUsers() {
       try {
         const response = await fetch('http://localhost:8000/api/admin/users');
         const result = await response.json();
         
         if (result.success) {
           this.users = result.users.map(user => ({
             id: user.id,
             username: user.username,
             phone: user.phone || '未设置',
             gender: user.gender || '未设置',
             registerTime: '2024-01-15 10:30:00', // 由于User实体没有注册时间，使用默认值
             status: user.status || 'normal' // 使用数据库中的状态字段
           }));
         } else {
           console.error('加载用户数据失败:', result.message);
           this.users = [];
         }
       } catch (error) {
         console.error('加载用户数据失败:', error);
         this.users = [];
       }
     },
    
                  // 加载商家数据
     async loadMerchants() {
       try {
         const response = await fetch('http://localhost:8000/api/admin/merchants');
         const result = await response.json();
         
         if (result.success) {
           this.merchants = result.merchants.map(merchant => ({
             id: merchant.id,
             username: merchant.username,
             shopName: merchant.shopName || '未设置店铺名',
             phone: merchant.phone || '未设置',
             registerTime: '2024-01-10 08:00:00', // 由于Merchant实体没有注册时间，使用默认值
             status: merchant.status || 'normal' // 使用数据库中的状态字段
           }));
         } else {
           console.error('加载商家数据失败:', result.message);
           this.merchants = [];
         }
       } catch (error) {
         console.error('加载商家数据失败:', error);
         this.merchants = [];
       }
     },
    
         // 加载店铺数据
     async loadShops() {
       try {
         const response = await fetch('http://localhost:8000/api/admin/shops');
         const result = await response.json();
         
         if (result.success) {
           this.shops = result.shops.map(shop => ({
             id: shop.id,
             name: shop.name,
             type: shop.activityType || '未知',
             platform: shop.platform || '未知',
             address: shop.address || '未设置',
             rebateRule: shop.rebateRule || shop.rebate || '无返现规则',
             needFeedback: shop.needFeedback || false,
             quota: shop.quota || 0
           }));
         } else {
           console.error('加载店铺数据失败:', result.message);
           this.shops = [];
         }
       } catch (error) {
         console.error('加载店铺数据失败:', error);
         this.shops = [];
       }
     },
    
         // 加载订单数据
     async loadOrders() {
       try {
         const response = await fetch('http://localhost:8000/api/admin/orders');
         const result = await response.json();
         
         if (result.success) {
           // 合并用户订单和砍价订单
           const allOrders = [];
           
           // 处理用户订单
           if (result.userOrders) {
             result.userOrders.forEach(order => {
               allOrders.push({
                 id: order.id,
                 orderNo: order.orderNo,
                 shopName: order.shopName,
                 activityType: order.activityType,
                 status: order.status,
                 createTime: order.createTime,
                 orderTime: order.orderTime,
                 actualPaidAmount: order.actualPaidAmount,
                 paymentScreenshot: order.paymentScreenshot,
                 type: 'user_order'
               });
             });
           }
           
           // 处理砍价订单
           if (result.bargainRequests) {
             result.bargainRequests.forEach(order => {
               allOrders.push({
                 id: order.id,
                 orderNo: order.orderNo || `BARGAIN${order.id}`,
                 shopName: order.shopName,
                 activityType: 'bargain',
                 status: order.status || 'pending',
                 createTime: order.createTime,
                 type: 'bargain_order'
               });
             });
           }
           
           this.orders = allOrders;
         } else {
           console.error('加载订单数据失败:', result.message);
           this.orders = [];
         }
       } catch (error) {
         console.error('加载订单数据失败:', error);
         this.orders = [];
       }
     },
    
         // 加载反馈数据
     async loadFeedbacks() {
       try {
         // 首先尝试从数据库加载
         const response = await fetch('http://localhost:8000/api/admin/feedbacks');
         const result = await response.json();
         
         if (result.success && result.feedbacks && result.feedbacks.length > 0) {
           this.feedbacks = result.feedbacks.map(feedback => {
             return {
               id: feedback.id,
               orderNo: feedback.orderNo,
               shopName: feedback.shopName,
               activityType: feedback.activityType,
               content: feedback.content,
               status: feedback.status || 'pending',
               submitTime: feedback.submitTime,
               reviewTime: feedback.reviewTime,
               reviewNote: feedback.reviewNote,
               fileName: feedback.fileName
             };
           });
         } else {
           console.log('数据库中没有反馈数据，尝试从localStorage加载');
           // 如果数据库中没有数据，尝试从localStorage加载
           this.loadFeedbacksFromLocalStorage();
         }
       } catch (error) {
         console.error('从数据库加载反馈数据失败:', error);
         // 如果数据库加载失败，尝试从localStorage加载
         this.loadFeedbacksFromLocalStorage();
       }
     },
    
    // 从localStorage加载反馈数据
    loadFeedbacksFromLocalStorage() {
      try {
        const feedbacksData = localStorage.getItem('userFeedbacks');
        if (feedbacksData) {
          const localFeedbacks = JSON.parse(feedbacksData);
          console.log('从localStorage加载到反馈数据:', localFeedbacks);
          
          this.feedbacks = localFeedbacks.map(feedback => ({
            id: feedback.id || Date.now() + Math.random(),
            orderNo: feedback.orderNo,
            shopName: feedback.shopName,
            activityType: feedback.activityType,
            content: feedback.content,
            status: feedback.status || 'pending',
            submitTime: feedback.submitTime,
            reviewTime: feedback.reviewTime,
            reviewNote: feedback.reviewNote,
            fileName: feedback.fileName
          }));
        } else {
          console.log('localStorage中没有反馈数据');
          this.feedbacks = [];
        }
      } catch (error) {
        console.error('从localStorage加载反馈数据失败:', error);
        this.feedbacks = [];
      }
    },
    
    // 搜索方法
    searchUsers() {
      // 搜索逻辑已在computed中实现
    },
    searchMerchants() {
      // 搜索逻辑已在computed中实现
    },
    searchShops() {
      // 搜索逻辑已在computed中实现
    },
    searchOrders() {
      // 搜索逻辑已在computed中实现
    },
    
    // 用户账号管理
    async resetUserPassword(user) {
      if (confirm(`确认重置用户 ${user.username} 的密码吗？`)) {
        try {
          const response = await fetch(`http://localhost:8000/api/admin/users/${user.id}/reset-password`, {
            method: 'POST'
          });
          const result = await response.json();
          if (result.success) {
            alert('密码重置成功！');
          } else {
            alert('密码重置失败：' + result.message);
          }
        } catch (error) {
          console.error('重置密码失败:', error);
          alert('重置密码失败，请稍后重试');
        }
      }
    },
    
    async banUser(user) {
      if (confirm(`确认封禁用户 ${user.username} 吗？`)) {
        try {
          const response = await fetch(`http://localhost:8000/api/admin/users/${user.id}/ban`, {
            method: 'POST'
          });
          const result = await response.json();
          if (result.success) {
            alert('用户已封禁！');
            // 重新加载用户数据以显示最新状态
            await this.loadUsers();
          } else {
            alert('封禁失败：' + result.message);
          }
        } catch (error) {
          console.error('封禁用户失败:', error);
          alert('封禁失败，请稍后重试');
        }
      }
    },
    
    async unbanUser(user) {
      if (confirm(`确认解封用户 ${user.username} 吗？`)) {
        try {
          const response = await fetch(`http://localhost:8000/api/admin/users/${user.id}/unban`, {
            method: 'POST'
          });
          const result = await response.json();
          if (result.success) {
            alert('用户已解封！');
            // 重新加载用户数据以显示最新状态
            await this.loadUsers();
          } else {
            alert('解封失败：' + result.message);
          }
        } catch (error) {
          console.error('解封用户失败:', error);
          alert('解封失败，请稍后重试');
        }
      }
    },
    
    // 商家账号管理
    async resetMerchantPassword(merchant) {
      if (confirm(`确认重置商家 ${merchant.username} 的密码吗？`)) {
        try {
          const response = await fetch(`http://localhost:8000/api/admin/merchants/${merchant.id}/reset-password`, {
            method: 'POST'
          });
          const result = await response.json();
          if (result.success) {
            alert('密码重置成功！');
          } else {
            alert('密码重置失败：' + result.message);
          }
        } catch (error) {
          console.error('重置密码失败:', error);
          alert('重置密码失败，请稍后重试');
        }
      }
    },
    
    async banMerchant(merchant) {
      if (confirm(`确认封禁商家 ${merchant.username} 吗？`)) {
        try {
          const response = await fetch(`http://localhost:8000/api/admin/merchants/${merchant.id}/ban`, {
            method: 'POST'
          });
          const result = await response.json();
          if (result.success) {
            alert('商家已封禁！');
            // 重新加载商家数据以显示最新状态
            await this.loadMerchants();
          } else {
            alert('封禁失败：' + result.message);
          }
        } catch (error) {
          console.error('封禁商家失败:', error);
          alert('封禁失败，请稍后重试');
        }
      }
    },
    
    async unbanMerchant(merchant) {
      if (confirm(`确认解封商家 ${merchant.username} 吗？`)) {
        try {
          const response = await fetch(`http://localhost:8000/api/admin/merchants/${merchant.id}/unban`, {
            method: 'POST'
          });
          const result = await response.json();
          if (result.success) {
            alert('商家已解封！');
            // 重新加载商家数据以显示最新状态
            await this.loadMerchants();
          } else {
            alert('解封失败：' + result.message);
          }
        } catch (error) {
          console.error('解封商家失败:', error);
          alert('解封失败，请稍后重试');
        }
      }
    },
    
    // 店铺管理
    editShop(shop) {
      // 编辑店铺功能
      alert('编辑店铺功能待实现');
    },
    
    async deleteShop(shop) {
      if (confirm(`确认删除店铺 ${shop.name} 吗？`)) {
        try {
          const response = await fetch(`http://localhost:8000/api/shop/${shop.id}`, {
            method: 'DELETE'
          });
          const result = await response.json();
          if (result.success) {
            this.shops = this.shops.filter(s => s.id !== shop.id);
            alert('店铺删除成功！');
          } else {
            alert('删除失败：' + result.message);
          }
        } catch (error) {
          console.error('删除店铺失败:', error);
          alert('删除失败，请稍后重试');
        }
      }
    },
    
    // 订单管理
    viewOrderDetail(order) {
      // 查看订单详情功能
      alert('查看订单详情功能待实现');
    },
    
    async deleteOrder(order) {
      if (confirm(`确认删除订单 ${order.orderNo} 吗？`)) {
        try {
          const response = await fetch(`http://localhost:8000/api/user-order/${order.id}`, {
            method: 'DELETE'
          });
          const result = await response.json();
          if (result.success) {
            this.orders = this.orders.filter(o => o.id !== order.id);
            alert('订单删除成功！');
          } else {
            alert('删除失败：' + result.message);
          }
        } catch (error) {
          console.error('删除订单失败:', error);
          alert('删除失败，请稍后重试');
        }
      }
    },
    
    // 反馈审核
    async approveFeedback(feedback) {
      if (confirm('确认通过此反馈吗？')) {
        try {
          // 尝试更新数据库
          const response = await fetch(`http://localhost:8000/api/feedback/${feedback.id}/approve`, {
            method: 'POST'
          });
          const result = await response.json();
          
          if (result.success) {
            feedback.status = 'approved';
            feedback.reviewTime = new Date().toLocaleString();
            alert('反馈已通过！');
          } else {
            // 如果数据库操作失败，更新localStorage中的数据
            console.log('数据库操作失败，更新localStorage数据');
            feedback.status = 'approved';
            feedback.reviewTime = new Date().toLocaleString();
            this.updateFeedbackInLocalStorage(feedback);
            alert('反馈已通过！');
          }
        } catch (error) {
          console.error('通过反馈失败:', error);
          // 如果网络错误，更新localStorage中的数据
          feedback.status = 'approved';
          feedback.reviewTime = new Date().toLocaleString();
          this.updateFeedbackInLocalStorage(feedback);
          alert('反馈已通过！');
        }
      }
    },
    
    rejectFeedback(feedback) {
      this.selectedFeedback = feedback;
      this.showRejectModal = true;
    },
    
    async confirmRejectFeedback() {
      if (!this.rejectReason.trim()) {
        alert('请输入驳回原因');
        return;
      }
      
      try {
        const response = await fetch(`http://localhost:8000/api/feedback/${this.selectedFeedback.id}/reject`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            reason: this.rejectReason
          })
        });
        const result = await response.json();
        
        if (result.success) {
          this.selectedFeedback.status = 'rejected';
          this.selectedFeedback.reviewNote = this.rejectReason;
          this.selectedFeedback.reviewTime = new Date().toLocaleString();
          this.closeRejectModal();
          alert('反馈已驳回！');
        } else {
          // 如果数据库操作失败，更新localStorage中的数据
          console.log('数据库操作失败，更新localStorage数据');
          this.selectedFeedback.status = 'rejected';
          this.selectedFeedback.reviewNote = this.rejectReason;
          this.selectedFeedback.reviewTime = new Date().toLocaleString();
          this.updateFeedbackInLocalStorage(this.selectedFeedback);
          this.closeRejectModal();
          alert('反馈已驳回！');
        }
      } catch (error) {
        console.error('驳回反馈失败:', error);
        // 如果网络错误，更新localStorage中的数据
        this.selectedFeedback.status = 'rejected';
        this.selectedFeedback.reviewNote = this.rejectReason;
        this.selectedFeedback.reviewTime = new Date().toLocaleString();
        this.updateFeedbackInLocalStorage(this.selectedFeedback);
        this.closeRejectModal();
        alert('反馈已驳回！');
      }
    },
    
    async deleteFeedback(feedback) {
      if (confirm(`确认删除反馈ID ${feedback.id} 吗？删除后无法恢复。`)) {
        try {
          const response = await fetch(`http://localhost:8000/api/feedback/${feedback.id}`, {
            method: 'DELETE'
          });
          const result = await response.json();
          
          if (result.success) {
            // 从列表中移除反馈
            this.feedbacks = this.feedbacks.filter(f => f.id !== feedback.id);
            alert('反馈删除成功！');
          } else {
            // 如果数据库操作失败，从localStorage中删除
            console.log('数据库操作失败，从localStorage删除');
            this.feedbacks = this.feedbacks.filter(f => f.id !== feedback.id);
            this.saveFeedbackToLocalStorage();
            alert('反馈删除成功！');
          }
        } catch (error) {
          console.error('删除反馈失败:', error);
          // 如果网络错误，从localStorage中删除
          this.feedbacks = this.feedbacks.filter(f => f.id !== feedback.id);
          this.saveFeedbackToLocalStorage();
          alert('反馈删除成功！');
        }
      }
    },
    
    viewFeedbackDetail(feedback) {
      this.selectedFeedback = feedback;
      this.showFeedbackDetailModal = true;
    },
    
    closeFeedbackDetailModal() {
      this.showFeedbackDetailModal = false;
      this.selectedFeedback = null;
    },
    
    closeRejectModal() {
      this.showRejectModal = false;
      this.selectedFeedback = null;
      this.rejectReason = '';
    },
    
    // 图片相关方法
    getImageUrl(fileName) {
      if (!fileName) return '';
      // 支持多种图片格式
      const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'];
      const hasImageExtension = imageExtensions.some(ext => 
        fileName.toLowerCase().endsWith(ext)
      );
      
      if (hasImageExtension) {
        // 从后端文件上传目录获取图片
        return `http://localhost:8000/uploads/${fileName}`;
      }
      return '';
    },
    
    // 获取订单付款信息
    getOrderPaymentInfo(orderNo) {
      if (!orderNo || !this.orders) return null;
      const order = this.orders.find(o => o.orderNo === orderNo);
      if (order && (order.actualPaidAmount || order.paymentScreenshot)) {
        return {
          actualPaidAmount: order.actualPaidAmount,
          paymentScreenshot: order.paymentScreenshot
        };
      }
      return null;
    },
    
    // 处理图片加载错误
    handleImageError(event) {
      console.error('图片加载失败:', event.target.src);
      event.target.style.display = 'none';
      // 可以显示一个占位符图片
      const placeholder = document.createElement('div');
      placeholder.className = 'image-placeholder';
      placeholder.textContent = '图片加载失败';
      placeholder.style.cssText = `
        width: 100px;
        height: 100px;
        background: #f0f0f0;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #999;
        font-size: 12px;
        border: 1px dashed #ccc;
      `;
      event.target.parentNode.appendChild(placeholder);
    },
    
    previewImage(fileName) {
      if (!fileName) return;
      
      this.previewImageUrl = this.getImageUrl(fileName);
      this.previewImageName = fileName;
      this.showImagePreviewModal = true;
    },
    
    closeImagePreviewModal() {
      this.showImagePreviewModal = false;
      this.previewImageUrl = '';
      this.previewImageName = '';
    },
    
    // 保存反馈到localStorage
    saveFeedbackToLocalStorage() {
      try {
        localStorage.setItem('userFeedbacks', JSON.stringify(this.feedbacks));
      } catch (error) {
        console.error('保存反馈失败:', error);
      }
    },
    
    // 更新localStorage中的反馈数据
    updateFeedbackInLocalStorage(updatedFeedback) {
      try {
        const feedbacksData = localStorage.getItem('userFeedbacks');
        if (feedbacksData) {
          let feedbacks = JSON.parse(feedbacksData);
          const index = feedbacks.findIndex(f => f.id === updatedFeedback.id);
          if (index !== -1) {
            feedbacks[index] = updatedFeedback;
            localStorage.setItem('userFeedbacks', JSON.stringify(feedbacks));
            console.log('localStorage中的反馈数据已更新');
          }
        }
      } catch (error) {
        console.error('更新localStorage中的反馈数据失败:', error);
      }
    },
    
    // 工具方法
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
    
    getFeedbackStatusText(status) {
      const statusMap = {
        'pending': '待审核',
        'approved': '已通过',
        'rejected': '已驳回'
      };
      return statusMap[status] || status;
    }
  }
}
</script>

<style scoped>
.admin-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  background: #f5f5f5;
  min-height: 100vh;
}

.admin-header {
  background: white;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.admin-header h1 {
  margin: 0 0 20px 0;
  color: #333;
  font-size: 24px;
}

.admin-nav {
  display: flex;
  gap: 10px;
}

.nav-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  background: #f0f0f0;
  color: #666;
  cursor: pointer;
  transition: all 0.3s;
}

.nav-btn.active {
  background: #1890ff;
  color: white;
}

.nav-btn:hover {
  background: #40a9ff;
  color: white;
}

.tab-content {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.section-header h2 {
  margin: 0;
  color: #333;
}

.filter-tabs {
  display: flex;
  gap: 10px;
}

.filter-btn {
  padding: 8px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  background: white;
  color: #666;
  cursor: pointer;
  transition: all 0.3s;
}

.filter-btn.active {
  background: #1890ff;
  color: white;
  border-color: #1890ff;
}

.search-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.search-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
}

.search-btn {
  padding: 8px 16px;
  background: #1890ff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.search-btn:hover {
  background: #40a9ff;
}

.order-filters {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  align-items: center;
}

.filter-select {
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  background: white;
}

.account-list, .shop-list, .order-list, .feedback-list {
  display: grid;
  gap: 15px;
}

.account-card, .shop-card, .order-card, .feedback-card {
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 15px;
  background: white;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.account-info, .shop-info, .order-info, .feedback-info {
  flex: 1;
}

.account-header, .shop-header, .order-header, .feedback-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.account-header h3, .shop-header h3, .order-header h3, .feedback-header h3 {
  margin: 0;
  color: #333;
  font-size: 16px;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: bold;
}

.status-badge.active {
  background: #f6ffed;
  color: #52c41a;
}

.status-badge.banned {
  background: #fff2f0;
  color: #ff4d4f;
}

.status-badge.pending {
  background: #fff7e6;
  color: #fa8c16;
}

.status-badge.confirmed {
  background: #e6f7ff;
  color: #1890ff;
}

.status-badge.completed {
  background: #f6ffed;
  color: #52c41a;
}

.status-badge.cancelled {
  background: #f5f5f5;
  color: #999;
}

.status-badge.approved {
  background: #f6ffed;
  color: #52c41a;
}

.status-badge.rejected {
  background: #fff2f0;
  color: #ff4d4f;
}

.shop-type {
  padding: 2px 6px;
  background: #f0f0f0;
  color: #666;
  border-radius: 4px;
  font-size: 12px;
}

.account-actions, .shop-actions, .order-actions, .feedback-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-left: 15px;
}

.action-btn {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.3s;
}

.action-btn.primary {
  background: #1890ff;
  color: white;
}

.action-btn.primary:hover {
  background: #40a9ff;
}

.action-btn.secondary {
  background: #f0f0f0;
  color: #666;
}

.action-btn.secondary:hover {
  background: #d9d9d9;
}

.action-btn.danger {
  background: #ff4d4f;
  color: white;
}

.action-btn.danger:hover {
  background: #ff7875;
}

.action-btn.success {
  background: #52c41a;
  color: white;
}

.action-btn.success:hover {
  background: #73d13d;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  max-width: 600px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
  max-width: 500px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-header {
  padding: 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  margin: 0;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
}

.close-btn:hover {
  color: #666;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  padding: 20px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.feedback-detail p {
  margin: 8px 0;
  line-height: 1.5;
}

.feedback-content {
  background: #f5f5f5;
  padding: 10px;
  border-radius: 4px;
  margin: 10px 0;
  white-space: pre-wrap;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
  color: #333;
}

.reject-textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  resize: vertical;
  font-family: inherit;
}

.action-btn.cancel {
  background: #f0f0f0;
  color: #666;
}

.action-btn.cancel:hover {
  background: #d9d9d9;
}

/* 图片预览相关样式 */
.feedback-image-section {
  margin: 15px 0;
}

.image-preview {
  margin-top: 10px;
}

.feedback-image {
  max-width: 200px;
  max-height: 150px;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  transition: transform 0.2s;
}

.feedback-image:hover {
  transform: scale(1.05);
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}

/* 付款图片相关样式 */
.payment-image-section {
  margin: 15px 0;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 6px;
  border-left: 4px solid #007bff;
}

.payment-info {
  margin-top: 10px;
}

.payment-image-preview {
  margin-top: 10px;
}

.payment-image {
  max-width: 200px;
  max-height: 150px;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  transition: transform 0.2s;
}

.payment-image:hover {
  transform: scale(1.05);
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}

.image-placeholder {
  width: 100px;
  height: 100px;
  background: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 12px;
  border: 1px dashed #ccc;
  border-radius: 4px;
}

.payment-screenshot {
  max-width: 150px;
  max-height: 100px;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  transition: transform 0.2s;
  margin-left: 10px;
}

.payment-screenshot:hover {
  transform: scale(1.05);
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}

/* 图片预览弹窗样式 */
.image-preview-overlay {
  background: rgba(0,0,0,0.8);
}

.image-preview-modal {
  background: white;
  border-radius: 8px;
  max-width: 90vw;
  max-height: 90vh;
  width: auto;
  height: auto;
  display: flex;
  flex-direction: column;
}

.image-preview-header {
  padding: 15px 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.image-preview-header h3 {
  margin: 0;
  color: #333;
}

.image-preview-body {
  padding: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  max-height: 70vh;
  overflow: auto;
}

.preview-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.3);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .feedback-image {
    max-width: 150px;
    max-height: 100px;
  }
  
  .image-preview-modal {
    max-width: 95vw;
    max-height: 95vh;
  }
}
</style> 