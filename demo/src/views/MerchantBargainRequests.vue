<template>
  <div class="merchant-bargain-requests">
    <div class="header">
      <h2>砍价请求管理</h2>
      <div class="header-actions">
        <div class="filter-section">
          <select v-model="statusFilter" @change="loadBargainRequests">
            <option value="">全部状态</option>
            <option value="PENDING">等待处理</option>
            <option value="ACCEPTED">已同意</option>
            <option value="REJECTED">已拒绝</option>
          </select>
        </div>
        <button @click="cleanDeadData" class="clean-btn">清理死数据</button>
        <button @click="showCleanupOptions" class="clean-all-btn">批量清理</button>
        <button @click="cleanAllDeadData" class="clean-all-dead-btn">一键清理所有死数据</button>
      </div>
    </div>

    <div class="requests-container">
      <div v-if="loading" class="loading">加载中...</div>
      <div v-else-if="bargainRequests.length === 0" class="no-data">暂无砍价请求</div>
      <div v-else class="requests-list">
        <div v-for="request in bargainRequests" :key="request.id" class="request-card">
          <div class="request-header">
            <div class="order-info">
              <span class="order-no">订单号：{{ request.orderNo }}</span>
              <span class="status" :class="getStatusClass(request.status)">
                {{ getStatusText(request.status) }}
              </span>
            </div>
            <div class="time-info">
              <div>砍价时间：{{ formatTime(request.bargainTime) }}</div>
              <div v-if="request.merchantReplyTime">回复时间：{{ formatTime(request.merchantReplyTime) }}</div>
            </div>
          </div>

          <div class="request-content">
            <div class="shop-info">
              <h3>{{ request.shopName }}</h3>
              <p class="package-name">{{ request.packageName }}</p>
              <p class="package-desc">{{ request.packageDesc }}</p>
            </div>

            <div class="user-info">
              <p><strong>用户：</strong>{{ request.userName }}</p>
              <p><strong>电话：</strong>{{ request.userPhone }}</p>
            </div>

            <div class="price-info">
              <div class="price-item">
                <span class="label">原价：</span>
                <span class="price">¥{{ request.originalPrice }}</span>
              </div>
              <div class="price-item">
                <span class="label">现价：</span>
                <span class="price">¥{{ request.currentPrice }}</span>
              </div>
              <div class="price-item">
                <span class="label">砍价金额：</span>
                <span class="price bargain-amount">-¥{{ request.bargainAmount }}</span>
              </div>
              <div class="price-item">
                <span class="label">请求价格：</span>
                <span class="price requested-price">¥{{ request.requestedPrice }}</span>
              </div>
            </div>

            <div v-if="request.merchantReplyNote" class="reply-note">
              <strong>商家回复：</strong>{{ request.merchantReplyNote }}
            </div>
          </div>

          <div v-if="request.status === 'PENDING'" class="action-buttons">
            <button @click="processRequest(request.id, 'ACCEPTED')" class="accept-btn">同意砍价</button>
            <button @click="processRequest(request.id, 'REJECTED')" class="reject-btn">拒绝砍价</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "MerchantBargainRequests",
  data() {
    return {
      bargainRequests: [],
      loading: false,
      statusFilter: ""
    }
  },
  mounted() {
    this.loadBargainRequests()
  },
  methods: {
    async loadBargainRequests() {
      this.loading = true
      try {
        const merchantId = localStorage.getItem('merchantId')
        console.log('商家ID:', merchantId)
        
        // 确保merchantId存在且有效
        if (!merchantId || merchantId === 'null') {
          console.error('商家ID不存在，请重新登录')
          alert('登录信息已失效，请重新登录')
          this.$router.push('/merchant-login')
          return
        }
        
        let url = `/api/bargain-request/merchant/${merchantId}`
        console.log('请求URL:', url)
        
        if (this.statusFilter) {
          url = `/api/bargain-request/merchant/${merchantId}/status/${this.statusFilter}`
        }
        
        const response = await fetch(url, {
          headers: { 'Content-Type': 'application/json' }
        })
        const result = await response.json()
        
        console.log('API响应:', result)
        
        if (result.success) {
          this.bargainRequests = result.data
          console.log('砍价请求数据:', this.bargainRequests)
        } else {
          console.error('加载砍价请求失败:', result.message)
        }
      } catch (error) {
        console.error('加载砍价请求失败:', error)
      } finally {
        this.loading = false
      }
    },
    
    processRequest(requestId, status) {
      const request = this.bargainRequests.find(r => r.id === requestId)
      const action = status === 'ACCEPTED' ? '同意' : '拒绝'
      const replyNote = prompt(`请输入${action}砍价的回复备注（可选）：`)
      
      this.submitProcessRequest(requestId, status, replyNote || '')
    },
    
    async submitProcessRequest(requestId, status, replyNote) {
      try {
        const response = await fetch('/api/bargain-request/process', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            requestId: requestId,
            status: status,
            replyNote: replyNote
          })
        })
        
        const result = await response.json()
        if (result.success) {
          const action = status === 'ACCEPTED' ? '同意' : '拒绝'
          alert(`砍价请求已${action}！`)
          this.loadBargainRequests()
        } else {
          alert('处理失败：' + result.message)
        }
      } catch (error) {
        console.error('处理砍价请求失败:', error)
        alert('处理失败，请稍后重试')
      }
    },
    
    getStatusClass(status) {
      switch (status) {
        case 'PENDING': return 'status-pending'
        case 'ACCEPTED': return 'status-accepted'
        case 'REJECTED': return 'status-rejected'
        default: return ''
      }
    },
    
    getStatusText(status) {
      switch (status) {
        case 'PENDING': return '等待处理'
        case 'ACCEPTED': return '已同意'
        case 'REJECTED': return '已拒绝'
        default: return status
      }
    },
    
    formatTime(timeStr) {
      if (!timeStr) return ''
      const date = new Date(timeStr)
      return date.toLocaleString('zh-CN')
    },

    async cleanDeadData() {
      if (!confirm('确定要清理所有已过期或无效的砍价请求数据吗？这将删除所有状态为“PENDING”且超过24小时的请求。')) {
        return
      }

      try {
        const merchantId = localStorage.getItem('merchantId')
        if (!merchantId || merchantId === 'null') {
          alert('商家ID不存在，请重新登录')
          this.$router.push('/merchant-login')
          return
        }

        const response = await fetch(`/api/bargain-request/clean-dead-data/${merchantId}`, {
          method: 'DELETE'
        })
        const result = await response.json()

        if (result.success) {
          alert('已清理所有过期砍价请求！')
          this.loadBargainRequests()
        } else {
          alert('清理失败：' + result.message)
        }
      } catch (error) {
        console.error('清理砍价请求失败:', error)
        alert('清理失败，请稍后重试')
      }
    },

    showCleanupOptions() {
      const options = {
        deleteRequests: confirm('确定要删除所有砍价请求吗？这将删除所有状态为“PENDING”且超过24小时的请求。'),
        deleteOrders: confirm('确定要删除所有订单吗？'),
        deleteFeedbacks: confirm('确定要删除所有反馈吗？')
      };

      if (options.deleteRequests) {
        this.deleteAllBargainRequests();
      }
      if (options.deleteOrders) {
        this.deleteAllOrders();
      }
      if (options.deleteFeedbacks) {
        this.deleteAllFeedbacks();
      }
    },

    async deleteAllBargainRequests() {
      try {
        const merchantId = localStorage.getItem('merchantId');
        if (!merchantId || merchantId === 'null') {
          alert('商家ID不存在，请重新登录');
          this.$router.push('/merchant-login');
          return;
        }
        const response = await fetch(`/api/bargain-request/delete-all/${merchantId}`, {
          method: 'DELETE'
        });
        const result = await response.json();
        if (result.success) {
          alert('已删除所有砍价请求！');
          this.loadBargainRequests();
        } else {
          alert('删除砍价请求失败：' + result.message);
        }
      } catch (error) {
        console.error('删除砍价请求失败:', error);
        alert('删除砍价请求失败，请稍后重试');
      }
    },

    async deleteAllOrders() {
      try {
        const merchantId = localStorage.getItem('merchantId');
        if (!merchantId || merchantId === 'null') {
          alert('商家ID不存在，请重新登录');
          this.$router.push('/merchant-login');
          return;
        }
        const response = await fetch(`/api/order/delete-all/${merchantId}`, {
          method: 'DELETE'
        });
        const result = await response.json();
        if (result.success) {
          alert('已删除所有订单！');
          this.loadBargainRequests(); // Reload to update order numbers
        } else {
          alert('删除订单失败：' + result.message);
        }
      } catch (error) {
        console.error('删除订单失败:', error);
        alert('删除订单失败，请稍后重试');
      }
    },

    async deleteAllFeedbacks() {
      try {
        const merchantId = localStorage.getItem('merchantId');
        if (!merchantId || merchantId === 'null') {
          alert('商家ID不存在，请重新登录');
          this.$router.push('/merchant-login');
          return;
        }
        const response = await fetch(`/api/feedback/delete-all/${merchantId}`, {
          method: 'DELETE'
        });
        const result = await response.json();
        if (result.success) {
          alert('已删除所有反馈！');
          this.loadBargainRequests(); // Reload to update feedback counts
        } else {
          alert('删除反馈失败：' + result.message);
        }
      } catch (error) {
        console.error('删除反馈失败:', error);
        alert('删除反馈失败，请稍后重试');
      }
    },

    async cleanAllDeadData() {
      if (!confirm('⚠️ 警告：这将删除所有砍价请求数据！\n\n此操作不可恢复，确定要继续吗？')) {
        return;
      }

      try {
        const merchantId = localStorage.getItem('merchantId');
        if (!merchantId || merchantId === 'null') {
          alert('商家ID不存在，请重新登录');
          this.$router.push('/merchant-login');
          return;
        }

        // 直接删除所有砍价请求
        const response = await fetch(`/api/bargain-request/merchant/${merchantId}`, {
          method: 'DELETE'
        });
        
        if (response.ok) {
          alert('✅ 已成功清理所有砍价请求数据！');
          this.bargainRequests = []; // 清空本地数据
        } else {
          const result = await response.json();
          alert('清理失败：' + (result.message || '未知错误'));
        }
      } catch (error) {
        console.error('清理砍价请求失败:', error);
        alert('清理失败，请稍后重试');
      }
    }
  }
}
</script>

<style scoped>
.merchant-bargain-requests {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid #f0f0f0;
}

.header h2 {
  margin: 0;
  color: #333;
  font-size: 24px;
}

.header-actions {
  display: flex;
  gap: 15px;
  align-items: center;
}

.filter-section select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  background: white;
}

.clean-btn {
  padding: 8px 15px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  background: #e74c3c;
  color: white;
  transition: all 0.3s ease;
}

.clean-btn:hover {
  background: #c0392b;
}

.clean-all-btn {
  padding: 8px 15px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  background: #f39c12;
  color: white;
  transition: all 0.3s ease;
}

.clean-all-btn:hover {
  background: #d68910;
}

.clean-all-dead-btn {
  padding: 8px 15px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  background: #8e44ad;
  color: white;
  transition: all 0.3s ease;
}

.clean-all-dead-btn:hover {
  background: #7d3c98;
}

.requests-container {
  min-height: 400px;
}

.loading, .no-data {
  text-align: center;
  padding: 40px;
  color: #666;
  font-size: 16px;
}

.requests-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.request-card {
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  transition: all 0.3s ease;
}

.request-card:hover {
  box-shadow: 0 4px 16px rgba(0,0,0,0.15);
  transform: translateY(-2px);
}

.request-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #f0f0f0;
}

.order-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.order-no {
  font-weight: bold;
  color: #333;
  font-size: 16px;
}

.status {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: bold;
  text-align: center;
  display: inline-block;
  width: fit-content;
}

.status-pending {
  background: #fff3cd;
  color: #856404;
  border: 1px solid #ffeaa7;
}

.status-accepted {
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.status-rejected {
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.time-info {
  font-size: 12px;
  color: #666;
  text-align: right;
}

.request-content {
  margin-bottom: 20px;
}

.shop-info h3 {
  margin: 0 0 8px 0;
  color: #333;
  font-size: 18px;
}

.package-name {
  font-weight: bold;
  color: #555;
  margin: 5px 0;
}

.package-desc {
  color: #666;
  font-size: 14px;
  margin: 5px 0;
}

.user-info {
  margin: 15px 0;
  padding: 10px;
  background: #f8f9fa;
  border-radius: 4px;
}

.user-info p {
  margin: 5px 0;
  font-size: 14px;
}

.price-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 10px;
  margin: 15px 0;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 4px;
}

.price-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.label {
  font-weight: bold;
  color: #555;
}

.price {
  font-weight: bold;
  color: #333;
}

.bargain-amount {
  color: #e74c3c;
}

.requested-price {
  color: #27ae60;
  font-size: 16px;
}

.reply-note {
  margin-top: 15px;
  padding: 10px;
  background: #e8f5e8;
  border-left: 4px solid #27ae60;
  border-radius: 4px;
  font-size: 14px;
}

.action-buttons {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #f0f0f0;
}

.accept-btn, .reject-btn {
  padding: 8px 20px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
}

.accept-btn {
  background: #27ae60;
  color: white;
}

.accept-btn:hover {
  background: #229954;
}

.reject-btn {
  background: #e74c3c;
  color: white;
}

.reject-btn:hover {
  background: #c0392b;
}

@media (max-width: 768px) {
  .merchant-bargain-requests {
    padding: 10px;
  }
  
  .header {
    flex-direction: column;
    gap: 15px;
    align-items: stretch;
  }

  .header-actions {
    flex-direction: column;
    gap: 10px;
  }
  
  .request-header {
    flex-direction: column;
    gap: 10px;
  }
  
  .time-info {
    text-align: left;
  }
  
  .price-info {
    grid-template-columns: 1fr;
  }
  
  .action-buttons {
    flex-direction: column;
  }
}
</style> 