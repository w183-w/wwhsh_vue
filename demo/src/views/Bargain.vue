// =========================
// 砍价捡漏页面（Bargain）
// =========================
<template>
  <div class="bargain-page">
    <div class="nav-header">
      <div class="nav-back" @click="$router.go(-1)">← 返回</div>
      <div class="nav-title">砍价捡漏</div>
    </div>

    <!-- 搜索栏 -->
    <div class="search-section">
      <input 
        type="text" 
        v-model="searchKeyword" 
        placeholder="搜索商家或套餐名称"
        class="search-input"
      />
    </div>

    <!-- 筛选栏 -->
    <div class="filter-section">
      <div class="filter-tabs">
        <div 
          class="filter-tab" 
          :class="{ active: activeFilter === 'all' }"
          @click="setFilter('all')"
        >全部</div>
        <div 
          class="filter-tab" 
          :class="{ active: activeFilter === 'food' }"
          @click="setFilter('food')"
        >美食</div>
        <div 
          class="filter-tab" 
          :class="{ active: activeFilter === 'service' }"
          @click="setFilter('service')"
        >服务</div>
        <div 
          class="filter-tab" 
          :class="{ active: activeFilter === 'retail' }"
          @click="setFilter('retail')"
        >零售</div>
      </div>
    </div>

    <!-- 商家列表 -->
    <div class="shops-section">
      <h3>可砍价商家</h3>
      <div class="shops-list">
        <div v-for="shop in filteredShops" :key="shop.id" class="shop-card">
          <!-- 添加图片显示区域 -->
          <div class="shop-image">
            <img v-if="shop.imageUrl" :src="getImageUrl(shop.imageUrl)" :alt="shop.name" @error="handleImageError" />
            <div v-else class="no-image">示例图片</div>
          </div>
          
          <div class="shop-header">
            <div class="shop-name">{{ shop.name }}</div>
            <div class="shop-category">{{ shop.category }}</div>
          </div>
          
          <div class="package-info">
            <div class="package-title">{{ shop.packageName }}</div>
            <div class="package-desc">{{ shop.packageDesc }}</div>
          </div>
          
          <div class="price-section">
            <span class="original-price">原价：¥{{ shop.originalPrice }}</span>
            <span class="current-price">现价：¥{{ shop.currentPrice }}</span>
            <span class="discount-rate">优惠：{{ ((shop.originalPrice - shop.currentPrice) / shop.originalPrice * 100).toFixed(1) }}%</span>
          </div>
          
          <div class="shop-address">📍 {{ shop.address }}</div>
          
          <div class="bargain-section">
            <div class="bargain-input-group">
              <input 
                type="number" 
                v-model="shop.bargainAmount" 
                placeholder="输入砍价金额"
                class="bargain-input"
                :max="shop.currentPrice * 0.5"
                min="0"
                step="0.01"
              />
              <button class="bargain-btn" @click="submitBargain(shop)">
                提交砍价
              </button>
            </div>
            <div class="bargain-tip">
              最大砍价金额：¥{{ (shop.currentPrice * 0.5).toFixed(2) }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 砍价记录 -->
    <div class="records-section">
      <h3>我的砍价记录</h3>
      <div class="records-list">
        <div v-for="record in bargainRecords" :key="record.id" class="record-item">
          <div class="record-info">
            <div class="record-header">
              <div class="record-shop">{{ record.shopName }}</div>
              <div class="record-order-no">单号：{{ record.orderNo }}</div>
            </div>
            <div class="record-package">{{ record.packageName }}</div>
            <div class="record-details">
              <span class="record-price">砍价金额：¥{{ record.bargainAmount }}</span>
              <span class="record-requested-price">请求价格：¥{{ record.requestedPrice }}</span>
            </div>
            <div class="record-time">砍价时间：{{ record.time }}</div>
            <div v-if="record.merchantReplyTime" class="record-reply-time">
              商家回复时间：{{ record.merchantReplyTime }}
            </div>
            <div v-if="record.merchantReplyNote" class="record-reply-note">
              商家回复：{{ record.merchantReplyNote }}
            </div>
          </div>
          <div class="record-status" :class="record.status">
            {{ record.statusText }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Bargain',
  data() {
    return {
      searchKeyword: '',
      activeFilter: 'all',
      shops: [],
      bargainRecords: []
    }
  },
  computed: {
    filteredShops() {
      let shops = this.shops;
      
      if (this.activeFilter !== 'all') {
        const categoryMap = {
          'food': '美食',
          'service': '服务',
          'retail': '零售'
        };
        shops = shops.filter(shop => shop.category === categoryMap[this.activeFilter]);
      }
      
      if (this.searchKeyword) {
        shops = shops.filter(shop => 
          shop.name.includes(this.searchKeyword) || 
          shop.packageName.includes(this.searchKeyword)
        );
      }
      
      return shops;
    }
  },
  mounted() {
    this.loadBargainActivities()
    this.loadUserBargainRecords()
  },
  methods: {
    async loadBargainActivities() {
      try {
        const response = await fetch('/api/bargain/all', {
          headers: {
            'Content-Type': 'application/json'
          }
        })
        
        if (response.ok) {
          const result = await response.json()
          
          if (result.success) {
            // 转换后端数据格式为前端格式
            this.shops = result.data.map(activity => ({
              id: activity.id,
              name: activity.shopName,
              category: activity.category,
              packageName: activity.packageName,
              packageDesc: activity.packageDesc,
              originalPrice: activity.originalPrice,
              currentPrice: activity.currentPrice,
              address: activity.address,
              imageUrl: activity.imageUrl, // 添加图片URL
              bargainAmount: ''
            }))
          } else {
            console.error('获取砍价活动失败:', result.message)
          }
        } else {
          console.error('获取砍价活动失败，状态码:', response.status)
        }
      } catch (error) {
        console.error('获取砍价活动出错:', error)
      }
    },
    
    setFilter(filter) {
      this.activeFilter = filter;
    },
    
    // 处理图片URL
    getImageUrl(imageUrl) {
      if (!imageUrl) {
        return '';
      }
      // 如果是相对路径，添加后端服务器地址
      if (imageUrl.startsWith('/')) {
        const fullUrl = `http://localhost:8000${imageUrl}`;
        return fullUrl;
      }
      return imageUrl;
    },
    
    // 处理图片加载错误
    handleImageError(event) {
      event.target.style.display = 'none';
      // 可以在这里设置默认图片
    },
    
    submitBargain(shop) {
      if (!shop.bargainAmount || shop.bargainAmount <= 0) {
        alert('请输入有效的砍价金额');
        return;
      }
      
      if (shop.bargainAmount >= shop.currentPrice) {
        alert('砍价金额不能大于等于当前价格');
        return;
      }
      
      // 验证砍价金额是否合理（不能超过原价的50%）
      const maxBargainAmount = shop.originalPrice * 0.5;
      if (shop.bargainAmount > maxBargainAmount) {
        alert(`砍价金额不能超过原价的50%（¥${maxBargainAmount}）`);
        return;
      }
      
      const bargainPrice = shop.currentPrice - shop.bargainAmount;
      const discountRate = ((shop.originalPrice - bargainPrice) / shop.originalPrice * 100).toFixed(1);
      
      if (confirm(`确认向${shop.name}砍价吗？\n\n原价：¥${shop.originalPrice}\n现价：¥${shop.currentPrice}\n砍价金额：¥${shop.bargainAmount}\n砍价后价格：¥${bargainPrice}\n总优惠：${discountRate}%`)) {
        // 提交砍价请求到后端
        this.submitBargainRequest(shop);
      }
    },
    
    async submitBargainRequest(shop) {
      try {
        // 这里应该从用户登录信息中获取，暂时使用模拟数据
        const userId = 1; // 模拟用户ID
        const userName = '测试用户'; // 模拟用户名
        const userPhone = '13800138000'; // 模拟用户电话
        
        const requestData = {
          bargainActivityId: shop.id,
          userId: userId,
          userName: userName,
          userPhone: userPhone,
          bargainAmount: shop.bargainAmount
        };
        
        const response = await fetch('/api/bargain-request/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestData)
        });
        
        const result = await response.json();
        
        if (result.success) {
          // 添加到砍价记录
          this.bargainRecords.unshift({
            id: result.data.id,
            orderNo: result.data.orderNo,
            shopName: shop.name,
            packageName: shop.packageName,
            time: new Date().toLocaleString(),
            status: 'pending',
            statusText: '等待商家回复',
            bargainAmount: shop.bargainAmount,
            requestedPrice: result.data.requestedPrice
          });
          
          // 同时创建订单
          this.createBargainOrder(shop, result.data);
          
          shop.bargainAmount = '';
          alert('砍价申请已提交，请等待商家回复！');
        } else {
          alert('砍价申请提交失败：' + result.message);
        }
      } catch (error) {
        console.error('提交砍价请求失败:', error);
        alert('砍价申请提交失败，请稍后重试');
      }
    },
    
    // 加载用户的砍价记录
    async loadUserBargainRecords() {
      try {
        // 这里应该从用户登录信息中获取，暂时使用模拟数据
        const userId = 1;
        
        const response = await fetch(`/api/bargain-request/user/${userId}`, {
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        const result = await response.json();
        
        if (result.success) {
          this.bargainRecords = result.data.map(request => ({
            id: request.id,
            orderNo: request.orderNo,
            shopName: request.shopName,
            packageName: request.packageName,
            time: new Date(request.bargainTime).toLocaleString(),
            status: request.status.toLowerCase(),
            statusText: request.status === 'PENDING' ? '等待商家回复' : 
                       request.status === 'ACCEPTED' ? '砍价成功' : '砍价失败',
            bargainAmount: request.bargainAmount,
            requestedPrice: request.requestedPrice,
            merchantReplyTime: request.merchantReplyTime ? new Date(request.merchantReplyTime).toLocaleString() : null,
            merchantReplyNote: request.merchantReplyNote
          }));
        }
      } catch (error) {
        console.error('加载砍价记录失败:', error);
      }
    },
    
    // 创建砍价订单
    createBargainOrder(shop, bargainData) {
      try {
        // 创建订单对象
        const order = {
          id: Date.now(),
          orderNo: bargainData.orderNo,
          activityType: 'bargain',
          shopName: shop.name,
          packageName: shop.packageName,
          packageDesc: shop.packageDesc,
          originalPrice: shop.originalPrice,
          currentPrice: shop.currentPrice,
          status: 'pending',
          createTime: new Date().toLocaleString(),
          bargainAmount: shop.bargainAmount,
          requestedPrice: bargainData.requestedPrice
        };
        
        // 保存到localStorage
        this.saveOrderToStorage(order);
      } catch (error) {
        console.error('创建砍价订单失败:', error);
      }
    },
    
    // 保存订单到localStorage
    saveOrderToStorage(order) {
      try {
        const existingOrders = localStorage.getItem('userOrders');
        let orders = [];
        
        if (existingOrders) {
          orders = JSON.parse(existingOrders);
        }
        
        orders.unshift(order);
        localStorage.setItem('userOrders', JSON.stringify(orders));
      } catch (error) {
        console.error('保存订单失败:', error);
      }
    }
  }
}
</script>

<style scoped>
.bargain-page {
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

.search-section {
  margin-bottom: 20px;
}

.search-input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  font-size: 16px;
  outline: none;
  background: #fff;
}

.search-input:focus {
  border-color: #ff4d4f;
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

.shops-section, .records-section {
  background: #fff;
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.06);
}

.shops-section h3, .records-section h3 {
  margin-bottom: 16px;
  font-size: 18px;
  font-weight: 600;
  color: #222;
}

.shops-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.shop-card {
  border: 1px solid #f0f0f0;
  border-radius: 12px;
  padding: 16px;
  background: #fff;
  overflow: hidden;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.shop-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0,0,0,0.12);
}

.shop-image {
  width: 100%;
  height: 180px;
  margin-bottom: 16px;
  border-radius: 8px;
  overflow: hidden;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.shop-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.shop-image:hover img {
  transform: scale(1.05);
}

.no-image {
  color: #999;
  font-size: 14px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background: linear-gradient(135deg, #f5f5f5 0%, #e8e8e8 100%);
}

.shop-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.shop-name {
  font-size: 16px;
  font-weight: 600;
  color: #222;
  flex: 1;
}

.shop-category {
  font-size: 12px;
  color: #666;
  background: #f5f5f5;
  padding: 4px 8px;
  border-radius: 4px;
  white-space: nowrap;
  margin-left: 8px;
}

.package-info {
  margin-bottom: 12px;
}

.package-title {
  font-size: 14px;
  font-weight: 600;
  color: #222;
  margin-bottom: 4px;
}

.package-desc {
  font-size: 12px;
  color: #666;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.price-section {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.original-price {
  font-size: 14px;
  color: #999;
  text-decoration: line-through;
}

.current-price {
  font-size: 16px;
  font-weight: 600;
  color: #ff4d4f;
}

.discount-rate {
  font-size: 12px;
  color: #ff4d4f;
  background: #fff2f0;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 500;
}

.shop-address {
  font-size: 12px;
  color: #666;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.bargain-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.bargain-input-group {
  display: flex;
  gap: 8px;
  align-items: center;
}

.bargain-tip {
  font-size: 12px;
  color: #666;
  margin-top: 4px;
}

.bargain-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  min-width: 0;
}

.bargain-input:focus {
  border-color: #ff4d4f;
}

.bargain-btn {
  padding: 8px 16px;
  background: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.3s ease;
}

.bargain-btn:hover {
  background: #ff7875;
}

.records-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.record-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
}

.record-info {
  flex: 1;
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.record-shop {
  font-size: 14px;
  font-weight: 600;
  color: #222;
}

.record-order-no {
  font-size: 12px;
  color: #666;
  font-weight: 500;
}

.record-package {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.record-details {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.record-price, .record-requested-price {
  font-weight: 500;
}

.record-time {
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
}

.record-reply-time, .record-reply-note {
  font-size: 12px;
  color: #666;
  margin-top: 4px;
}

.record-status {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.record-status.pending {
  background: #fff7e6;
  color: #fa8c16;
}

.record-status.accepted {
  background: #fff2f0;
  color: #ff4d4f;
}

.record-status.rejected {
  background: #f5f5f5;
  color: #999;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .shops-list {
    grid-template-columns: 1fr;
  }
  
  .bargain-page {
    padding: 16px;
  }
  
  .shop-card {
    padding: 12px;
  }
  
  .shop-image {
    height: 150px;
  }
}

@media (min-width: 769px) and (max-width: 1024px) {
  .shops-list {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1025px) {
  .shops-list {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style> 