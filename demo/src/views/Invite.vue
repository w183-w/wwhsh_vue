// =========================
// 邀请有奖页面（Invite）
// =========================
<template>
  <div class="invite-page">
    <!-- 顶部导航栏 -->
    <div class="nav-header">
      <div class="nav-back" @click="$router.go(-1)">
        <span class="back-icon">←</span>
        <span>返回</span>
      </div>
      <div class="nav-title">邀请有奖</div>
      <div class="nav-right">
        <span class="share-btn" @click="showShareModal = true">分享</span>
      </div>
    </div>

    <!-- 邀请奖励卡片 -->
    <div class="reward-card">
      <div class="reward-header">
        <div class="reward-icon">🎁</div>
        <div class="reward-title">邀请好友注册</div>
        <div class="reward-subtitle">双方均可获得奖励</div>
      </div>
      <div class="reward-amount">
        <span class="amount-number">¥{{ inviteReward }}</span>
        <span class="amount-unit">现金红包</span>
      </div>
      <div class="reward-desc">
        每邀请1位好友注册，您和好友都能获得{{ inviteReward }}元现金红包
      </div>
    </div>

    <!-- 邀请统计 -->
    <div class="stats-section">
      <div class="stats-card">
        <div class="stats-number">{{ totalInvites }}</div>
        <div class="stats-label">累计邀请</div>
      </div>
      <div class="stats-card">
        <div class="stats-number">{{ totalReward }}</div>
        <div class="stats-label">累计奖励(元)</div>
      </div>
      <div class="stats-card">
        <div class="stats-number">{{ pendingReward }}</div>
        <div class="stats-label">待领取(元)</div>
      </div>
    </div>

    <!-- 邀请链接 -->
    <div class="invite-link-section">
      <div class="section-title">我的邀请链接</div>
      <div class="link-card">
        <div class="link-input">
          <input type="text" :value="inviteLink" readonly />
          <button class="copy-btn" @click="copyLink">复制</button>
        </div>
        <div class="link-tip">分享此链接给好友，好友注册后双方均可获得奖励</div>
      </div>
    </div>

    <!-- 邀请记录 -->
    <div class="invite-records">
      <div class="section-title">邀请记录</div>
      <div v-if="inviteRecords.length === 0" class="empty-records">
        <div class="empty-icon">📝</div>
        <div class="empty-text">暂无邀请记录</div>
        <div class="empty-desc">快去邀请好友吧！</div>
      </div>
      <div v-else class="records-list">
        <div v-for="record in inviteRecords" :key="record.id" class="record-item">
          <div class="record-avatar">
            <img :src="record.avatar" :alt="record.name" />
          </div>
          <div class="record-info">
            <div class="record-name">{{ record.name }}</div>
            <div class="record-time">{{ record.time }}</div>
          </div>
          <div class="record-status" :class="record.status">
            {{ record.statusText }}
          </div>
        </div>
      </div>
    </div>

    <!-- 奖励规则 -->
    <div class="rules-section">
      <div class="section-title">奖励规则</div>
      <div class="rules-list">
        <div class="rule-item">
          <div class="rule-icon">1</div>
          <div class="rule-content">
            <div class="rule-title">邀请好友注册</div>
            <div class="rule-desc">通过您的专属邀请链接邀请新用户注册</div>
          </div>
        </div>
        <div class="rule-item">
          <div class="rule-icon">2</div>
          <div class="rule-content">
            <div class="rule-title">好友完成注册</div>
            <div class="rule-desc">好友需要完成手机号验证和基本信息填写</div>
          </div>
        </div>
        <div class="rule-item">
          <div class="rule-icon">3</div>
          <div class="rule-content">
            <div class="rule-title">双方获得奖励</div>
            <div class="rule-desc">您和好友都将获得{{ inviteReward }}元现金红包</div>
          </div>
        </div>
        <div class="rule-item">
          <div class="rule-icon">4</div>
          <div class="rule-content">
            <div class="rule-title">奖励自动到账</div>
            <div class="rule-desc">奖励将在24小时内自动发放到您的账户余额</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 分享弹窗 -->
    <div v-if="showShareModal" class="share-modal" @click.self="showShareModal = false">
      <div class="share-content">
        <div class="share-title">分享邀请链接</div>
        <div class="share-options">
          <div class="share-option" @click="shareToWechat">
            <div class="share-icon wechat">💬</div>
            <div class="share-name">微信</div>
          </div>
          <div class="share-option" @click="shareToQQ">
            <div class="share-icon qq">🐧</div>
            <div class="share-name">QQ</div>
          </div>
          <div class="share-option" @click="shareToWeibo">
            <div class="share-icon weibo">📱</div>
            <div class="share-name">微博</div>
          </div>
          <div class="share-option" @click="copyLink">
            <div class="share-icon copy">📋</div>
            <div class="share-name">复制链接</div>
          </div>
        </div>
        <button class="share-cancel" @click="showShareModal = false">取消</button>
      </div>
    </div>
  </div>
</template>

// =========================
// 组件逻辑
// =========================
<script>
export default {
  name: 'Invite',
  data() {
    return {
      inviteReward: 5, // 邀请奖励金额
      totalInvites: 12, // 累计邀请人数
      totalReward: 60, // 累计奖励金额
      pendingReward: 15, // 待领取金额
      inviteLink: 'https://example.com/invite?code=ABC123', // 邀请链接
      showShareModal: false, // 是否显示分享弹窗
      inviteRecords: [
        {
          id: 1,
          name: '张三',
          avatar: 'https://img.icons8.com/color/48/000000/user.png',
          time: '2024-01-15 14:30',
          status: 'success',
          statusText: '已注册'
        },
        {
          id: 2,
          name: '李四',
          avatar: 'https://img.icons8.com/color/48/000000/user.png',
          time: '2024-01-14 09:15',
          status: 'success',
          statusText: '已注册'
        },
        {
          id: 3,
          name: '王五',
          avatar: 'https://img.icons8.com/color/48/000000/user.png',
          time: '2024-01-13 16:45',
          status: 'pending',
          statusText: '待注册'
        }
      ]
    }
  },
  methods: {
    // 复制邀请链接
    copyLink() {
      navigator.clipboard.writeText(this.inviteLink).then(() => {
        alert('邀请链接已复制到剪贴板');
      }).catch(() => {
        // 降级方案
        const textArea = document.createElement('textarea');
        textArea.value = this.inviteLink;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        alert('邀请链接已复制到剪贴板');
      });
    },
    // 分享到微信
    shareToWechat() {
      this.showShareModal = false;
      alert('请手动分享到微信');
    },
    // 分享到QQ
    shareToQQ() {
      this.showShareModal = false;
      alert('请手动分享到QQ');
    },
    // 分享到微博
    shareToWeibo() {
      this.showShareModal = false;
      alert('请手动分享到微博');
    }
  }
}
</script>

// =========================
// 页面样式
// =========================
<style scoped>
.invite-page {
  min-height: 100vh;
  background: #f8fafc;
  padding-bottom: 40px;
  max-width: 800px;
  margin: 0 auto;
}

/* 顶部导航栏 */
.nav-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  position: sticky;
  top: 0;
  z-index: 100;
  max-width: 800px;
  margin: 0 auto;
}

.nav-back {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #666;
  font-size: 16px;
  cursor: pointer;
}

.back-icon {
  font-size: 20px;
  font-weight: bold;
}

.nav-title {
  font-size: 18px;
  font-weight: 600;
  color: #222;
}

.share-btn {
  color: #ff4d4f;
  font-size: 16px;
  cursor: pointer;
}

/* 邀请奖励卡片 */
.reward-card {
  margin: 20px;
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%);
  border-radius: 20px;
  padding: 32px 24px;
  text-align: center;
  color: #fff;
  box-shadow: 0 8px 24px rgba(255,77,79,0.2);
  max-width: 800px;
  margin: 20px auto;
}

.reward-header {
  margin-bottom: 24px;
}

.reward-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.reward-title {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 8px;
}

.reward-subtitle {
  font-size: 16px;
  opacity: 0.9;
}

.reward-amount {
  margin-bottom: 16px;
}

.amount-number {
  font-size: 48px;
  font-weight: bold;
  margin-right: 8px;
}

.amount-unit {
  font-size: 18px;
  opacity: 0.9;
}

.reward-desc {
  font-size: 16px;
  opacity: 0.9;
  line-height: 1.5;
}

/* 邀请统计 */
.stats-section {
  display: flex;
  margin: 20px auto;
  gap: 12px;
  max-width: 800px;
}

.stats-card {
  flex: 1;
  background: #fff;
  border-radius: 16px;
  padding: 20px 16px;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0,0,0,0.06);
}

.stats-number {
  font-size: 28px;
  font-weight: bold;
  color: #ff4d4f;
  margin-bottom: 8px;
}

.stats-label {
  font-size: 14px;
  color: #666;
}

/* 邀请链接 */
.invite-link-section {
  margin: 20px auto;
  max-width: 800px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #222;
  margin-bottom: 16px;
}

.link-card {
  background: #fff;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.06);
}

.link-input {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.link-input input {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  font-size: 14px;
  background: #fafafa;
}

.copy-btn {
  padding: 12px 20px;
  background: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  white-space: nowrap;
}

.link-tip {
  font-size: 14px;
  color: #666;
  line-height: 1.4;
}

/* 邀请记录 */
.invite-records {
  margin: 20px auto;
  max-width: 800px;
}

.empty-records {
  background: #fff;
  border-radius: 16px;
  padding: 60px 20px;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0,0,0,0.06);
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 18px;
  color: #666;
  margin-bottom: 8px;
}

.empty-desc {
  font-size: 14px;
  color: #999;
}

.records-list {
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0,0,0,0.06);
}

.record-item {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.record-item:last-child {
  border-bottom: none;
}

.record-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 16px;
}

.record-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.record-info {
  flex: 1;
}

.record-name {
  font-size: 16px;
  font-weight: 500;
  color: #222;
  margin-bottom: 4px;
}

.record-time {
  font-size: 14px;
  color: #999;
}

.record-status {
  padding: 6px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.record-status.success {
  background: #fff2f0;
  color: #ff4d4f;
}

.record-status.pending {
  background: #fff7e6;
  color: #fa8c16;
}

/* 奖励规则 */
.rules-section {
  margin: 20px auto;
  max-width: 800px;
}

.rules-list {
  background: #fff;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.06);
}

.rule-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 20px;
}

.rule-item:last-child {
  margin-bottom: 0;
}

.rule-icon {
  width: 32px;
  height: 32px;
  background: #ff4d4f;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: bold;
  margin-right: 16px;
  flex-shrink: 0;
}

.rule-content {
  flex: 1;
}

.rule-title {
  font-size: 16px;
  font-weight: 600;
  color: #222;
  margin-bottom: 4px;
}

.rule-desc {
  font-size: 14px;
  color: #666;
  line-height: 1.4;
}

/* 分享弹窗 */
.share-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: flex-end;
  z-index: 1000;
}

.share-content {
  width: 100%;
  background: #fff;
  border-radius: 20px 20px 0 0;
  padding: 32px 24px 24px;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.share-title {
  text-align: center;
  font-size: 18px;
  font-weight: 600;
  color: #222;
  margin-bottom: 24px;
}

.share-options {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.share-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
}

.share-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  margin-bottom: 8px;
  background: #f5f5f5;
}

.share-name {
  font-size: 14px;
  color: #666;
}

.share-cancel {
  width: 100%;
  padding: 16px;
  background: #f5f5f5;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  color: #666;
  cursor: pointer;
}
</style> 