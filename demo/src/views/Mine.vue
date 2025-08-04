<template>
  <div class="mine-page">
    <!-- 提现对话框 -->
    <WithdrawDialog 
      :visible="showWithdrawDialog"
      :availableBalance="userStats.withdrawablePoints || 0"
      @close="showWithdrawDialog = false"
      @confirm="handleWithdrawConfirm"
    />
    <!-- 用户资料卡片 -->
    <div class="profile-card">
      <div class="profile-header">
        <div class="profile-info">
          <div class="avatar">
            <img src="https://via.placeholder.com/80x80/4CAF50/FFFFFF?text=用户" alt="用户头像" />
          </div>
          <div class="user-details">
            <div class="username">{{ userInfo.username || '用户' }}</div>
            <div class="user-id">ID: {{ userInfo.id || 'N/A' }}</div>
            <div class="user-rating">
              <span class="star">★</span>
              <span class="star">★</span>
              <span class="star">★</span>
            </div>
          </div>
        </div>
        <div class="profile-actions">
          <button class="action-btn settings-btn" @click="openSettings">
            设置
          </button>
          <button class="action-btn message-btn" @click="openMessages">
            消息
            <span v-if="unreadMessages > 0" class="badge">{{ unreadMessages }}</span>
          </button>
        </div>
      </div>
      
      <div class="level-info">
        <div class="level-text">
          <span class="current-level">当前等级{{ userStats.userLevel || 'V1' }}</span>
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: (userStats.nextLevelProgress || 0) + '%' }"></div>
          </div>
          <span class="progress-text">距离{{ getNextLevel(userStats.userLevel) }}还需要{{ getRequiredProgress(userStats.userLevel) }}成长值</span>
        </div>
        <button class="upgrade-btn" @click="upgradeLevel">立即升级</button>
      </div>
    </div>

    <!-- 快捷导航 -->
    <div class="quick-nav">
      <div class="nav-item" @click="goToFootprints">
        <span class="nav-text">我的足迹</span>
        <span class="nav-arrow">></span>
      </div>
      <div class="nav-item" @click="goToCollections">
        <span class="nav-text">我的收藏</span>
        <span class="nav-arrow">></span>
      </div>
    </div>

    <!-- 我的返现 -->
    <div class="stats-card">
      <div class="card-header">
        <h3>我的返现</h3>
        <button class="help-btn" @click="showRebateHelp">?</button>
      </div>
      <div class="stats-content">
        <div class="stat-item">
          <span class="stat-label">可提现积分</span>
          <span class="stat-value">{{ userStats.withdrawablePoints || 0.00 }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">累计返现</span>
          <span class="stat-value">{{ userStats.totalRebate || 0.00 }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">累计单量</span>
          <span class="stat-value">{{ userStats.totalOrders || 0 }}</span>
        </div>
        <button class="withdraw-btn" @click="withdraw" :disabled="(userStats.withdrawablePoints || 0) <= 0">
          提现
        </button>
      </div>
    </div>

    <!-- 我的邀请 -->
    <div class="stats-card">
      <div class="card-header">
        <h3>我的邀请</h3>
        <button class="help-btn" @click="showInviteHelp">?</button>
      </div>
      <div class="stats-content">
        <div class="stat-item">
          <span class="stat-label">我的收益</span>
          <span class="stat-value">{{ userStats.teamEarnings || 0.00 }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">我的团员</span>
          <span class="stat-value">{{ userStats.teamMembers || 0 }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">团员订单</span>
          <span class="stat-value">{{ userStats.teamOrders || 0 }}</span>
        </div>
      </div>
    </div>

    <!-- 我的服务 -->
    <div class="services-card">
      <h3>我的服务</h3>
      <div class="services-grid">
        <div class="service-item" @click="goToFeedback">
          <span class="service-text">意见反馈</span>
        </div>
        <div class="service-item" @click="goToMerchantJoin">
          <span class="service-text">商家入驻</span>
        </div>
        <div class="service-item" @click="goToRedPacketRecord">
          <span class="service-text">红包记录</span>
        </div>
        <div class="service-item" @click="contactCustomerService">
          <span class="service-text">联系客服</span>
        </div>
        <div class="service-item" @click="showFAQ">
          <span class="service-text">常见问题</span>
        </div>
        <div class="service-item" @click="showSecretCode">
          <span class="service-text">晓晓暗号</span>
        </div>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-overlay">
      <div class="loading-spinner"></div>
      <span>加载中...</span>
    </div>
  </div>
</template>

<script>
import WithdrawDialog from '@/components/WithdrawDialog.vue'

export default {
  name: 'Mine',
  components: {
    WithdrawDialog
  },
  data() {
    return {
      loading: false,
      userInfo: {},
      userStats: {},
      unreadMessages: 0,
      showWithdrawDialog: false
    }
  },
  mounted() {
    this.loadUserData();
  },
  methods: {
    async loadUserData() {
      this.loading = true;
      try {
        // 获取用户信息
        const userResponse = await fetch(`http://localhost:8000/api/user/profile/1`);
        if (userResponse.ok) {
          const userResult = await userResponse.json();
          if (userResult.success) {
            this.userInfo = userResult.data;
          }
        }

        // 获取用户统计数据
        const statsResponse = await fetch(`http://localhost:8000/api/user/stats/1`);
        if (statsResponse.ok) {
          const statsResult = await statsResponse.json();
          if (statsResult.success) {
            this.userStats = statsResult.data;
          }
        }
      } catch (error) {
        console.error('加载用户数据失败:', error);
      } finally {
        this.loading = false;
      }
    },

    getNextLevel(currentLevel) {
      const levelMap = {
        'V1': 'V2',
        'V2': 'V3',
        'V3': 'V4',
        'V4': 'V5',
        'V5': 'V5'
      };
      return levelMap[currentLevel] || 'V2';
    },

    getRequiredProgress(currentLevel) {
      const progressMap = {
        'V1': 10,
        'V2': 10,
        'V3': 30,
        'V4': 50,
        'V5': 0
      };
      return progressMap[currentLevel] || 10;
    },

    openSettings() {
      alert('设置功能开发中...');
    },

    openMessages() {
      alert('消息功能开发中...');
    },

    upgradeLevel() {
      alert('升级功能开发中...');
    },

    goToFootprints() {
      alert('我的足迹功能开发中...');
    },

    goToCollections() {
      alert('我的收藏功能开发中...');
    },

    showRebateHelp() {
      alert('返现说明：\n- 可提现积分：当前可提现的积分余额\n- 累计返现：历史累计获得的返现金额\n- 累计单量：历史累计完成的订单数量');
    },

    showInviteHelp() {
      alert('邀请说明：\n- 我的收益：通过邀请好友获得的收益\n- 我的团员：成功邀请的好友数量\n- 团员订单：团员完成的订单数量');
    },

    withdraw() {
      if ((this.userStats.withdrawablePoints || 0) <= 0) {
        alert('暂无可提现积分');
        return;
      }
      this.showWithdrawDialog = true;
    },
    
    async handleWithdrawConfirm(withdrawData) {
      try {
        const response = await fetch(`http://localhost:8000/api/user/withdraw/1`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: withdrawData.amount,
            withdrawMethod: withdrawData.withdrawMethod,
            accountInfo: withdrawData.accountInfo,
            realName: withdrawData.realName
          })
        });
        
        const result = await response.json();
        if (result.success) {
          alert(result.message);
          // 重新加载用户数据
          this.loadUserData();
        } else {
          alert('提现失败：' + result.message);
        }
      } catch (error) {
        console.error('提现请求失败:', error);
        alert('提现请求失败，请稍后重试');
      }
    },

    goToFeedback() {
      this.$router.push('/feedback');
    },

    goToMerchantJoin() {
      this.$router.push('/merchant-register');
    },

    goToRedPacketRecord() {
      alert('红包记录功能开发中...');
    },

    contactCustomerService() {
      alert('客服联系方式：\n电话：400-123-4567\n微信：xiaoxiao_service');
    },

    showFAQ() {
      alert('常见问题：\n1. 如何砍价？\n2. 如何获得返现？\n3. 订单状态说明\n4. 如何联系客服？');
    },

    showSecretCode() {
      alert('晓晓暗号：XIAOXIAO2024\n使用暗号可获得额外优惠！');
    }
  }
}
</script>

<style scoped>
.mine-page {
  min-height: 100vh;
  background: #f8f9fa;
  padding: 20px;
  padding-bottom: 100px;
}

.profile-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.profile-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.profile-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.avatar img {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  border: 3px solid #007bff;
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.username {
  font-size: 20px;
  font-weight: bold;
  color: #2c3e50;
}

.user-id {
  font-size: 12px;
  color: #7f8c8d;
  font-family: monospace;
}

.user-rating {
  display: flex;
  gap: 2px;
}

.star {
  color: #ffc107;
  font-size: 16px;
}

.profile-actions {
  display: flex;
  gap: 10px;
}

.action-btn {
  position: relative;
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  padding: 8px;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.action-btn:hover {
  background: rgba(0, 0, 0, 0.1);
}

.badge {
  position: absolute;
  top: 0;
  right: 0;
  background: #e74c3c;
  color: white;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 16px;
  text-align: center;
}

.level-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: linear-gradient(45deg, #007bff, #0056b3);
  border-radius: 12px;
  color: white;
}

.level-text {
  flex: 1;
}

.current-level {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 10px;
  display: block;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  margin: 8px 0;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #fff;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 12px;
  opacity: 0.9;
}

.upgrade-btn {
  background: #28a745;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
}

.upgrade-btn:hover {
  background: #218838;
  transform: translateY(-1px);
}

.quick-nav {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
}

.nav-item {
  flex: 1;
  background: white;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.nav-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}



.nav-text {
  flex: 1;
  font-weight: bold;
  color: #2c3e50;
}

.nav-arrow {
  color: #7f8c8d;
  font-weight: bold;
}

.stats-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.card-header h3 {
  margin: 0;
  font-size: 18px;
  color: #2c3e50;
}

.help-btn {
  background: rgba(0, 123, 255, 0.1);
  border: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  color: #007bff;
  cursor: pointer;
  font-weight: bold;
  transition: all 0.3s ease;
}

.help-btn:hover {
  background: rgba(0, 123, 255, 0.2);
}

.stats-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
}

.stat-label {
  font-size: 12px;
  color: #7f8c8d;
  margin-bottom: 5px;
}

.stat-value {
  font-size: 18px;
  font-weight: bold;
  color: #007bff;
}

.withdraw-btn {
  background: #28a745;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
}

.withdraw-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(40, 167, 69, 0.3);
}

.withdraw-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.services-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.services-card h3 {
  margin: 0 0 20px 0;
  font-size: 18px;
  color: #2c3e50;
}

.services-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;
}

.service-item {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 15px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid #e9ecef;
}

.service-item:hover {
  background: rgba(0, 123, 255, 0.1);
  transform: translateY(-1px);
  border-color: #007bff;
}



.service-text {
  font-size: 14px;
  color: #495057;
  text-align: center;
}

.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #007bff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 10px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@media (max-width: 768px) {
  .mine-page {
    padding: 15px;
  }
  
  .quick-nav {
    flex-direction: column;
  }
  
  .stats-content {
    flex-direction: column;
    gap: 20px;
  }
  
  .services-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .level-info {
    flex-direction: column;
    gap: 15px;
    text-align: center;
  }
}
</style> 