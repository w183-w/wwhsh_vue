<template>
  <div class="subsidy-page">
    <div class="nav-header">
      <div class="nav-back" @click="$router.go(-1)">← 返回</div>
      <div class="nav-title">官方补贴</div>
    </div>

    <div class="subsidy-card">
      <div class="subsidy-icon">💰</div>
      <div class="subsidy-title">官方补贴</div>
      <div class="subsidy-desc">参与官方补贴活动，享受限时大额优惠</div>
    </div>

    <div class="stats-section">
      <div class="stats-card">
        <div class="stats-number">¥{{ totalSubsidy }}</div>
        <div class="stats-label">累计补贴</div>
      </div>
      <div class="stats-card">
        <div class="stats-number">{{ completedTasks }}/{{ totalTasks }}</div>
        <div class="stats-label">完成任务</div>
      </div>
    </div>

    <div class="tasks-section">
      <h3>补贴任务</h3>
      <div class="tasks-list">
        <div v-for="task in tasks" :key="task.id" class="task-item">
          <div class="task-info">
            <div class="task-icon">{{ task.icon }}</div>
            <div class="task-content">
              <div class="task-title">{{ task.title }}</div>
              <div class="task-desc">{{ task.description }}</div>
            </div>
          </div>
          <div class="task-reward">
            <div class="reward-amount">¥{{ task.reward }}</div>
            <button 
              class="task-btn" 
              :class="{ completed: task.completed }"
              @click="completeTask(task)"
            >
              {{ task.completed ? '已完成' : '去完成' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="records-section">
      <h3>补贴记录</h3>
      <div class="records-list">
        <div v-for="record in subsidyRecords" :key="record.id" class="record-item">
          <div class="record-info">
            <div class="record-title">{{ record.title }}</div>
            <div class="record-time">{{ record.time }}</div>
          </div>
          <div class="record-amount">+¥{{ record.amount }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Subsidy',
  data() {
    return {
      totalSubsidy: 45.5,
      completedTasks: 3,
      totalTasks: 6,
      tasks: [
        {
          id: 1,
          icon: '🛒',
          title: '完成首单购物',
          description: '在平台完成第一笔订单',
          reward: 10,
          completed: true
        },
        {
          id: 2,
          icon: '👥',
          title: '邀请好友注册',
          description: '成功邀请1位好友注册',
          reward: 15,
          completed: true
        },
        {
          id: 3,
          icon: '⭐',
          title: '评价订单',
          description: '对已完成的订单进行评价',
          reward: 5,
          completed: true
        },
        {
          id: 4,
          icon: '💳',
          title: '绑定银行卡',
          description: '绑定银行卡并完成实名认证',
          reward: 20,
          completed: false
        },
        {
          id: 5,
          icon: '📱',
          title: '分享活动',
          description: '分享活动到朋友圈或微信群',
          reward: 8,
          completed: false
        },
        {
          id: 6,
          icon: '🎁',
          title: '连续签到7天',
          description: '连续7天登录签到',
          reward: 12,
          completed: false
        }
      ],
      subsidyRecords: [
        {
          id: 1,
          title: '完成首单购物',
          time: '2024-01-15 14:30',
          amount: 10
        },
        {
          id: 2,
          title: '邀请好友注册',
          time: '2024-01-14 09:15',
          amount: 15
        },
        {
          id: 3,
          title: '评价订单',
          time: '2024-01-13 16:45',
          amount: 5
        }
      ]
    }
  },
  methods: {
    completeTask(task) {
      if (task.completed) return;
      
      if (confirm(`确认完成任务"${task.title}"吗？将获得¥${task.reward}补贴`)) {
        task.completed = true;
        this.completedTasks++;
        this.totalSubsidy += task.reward;
        
        this.subsidyRecords.unshift({
          id: Date.now(),
          title: task.title,
          time: new Date().toLocaleString(),
          amount: task.reward
        });
        
        alert(`恭喜完成任务！获得¥${task.reward}补贴`);
      }
    }
  }
}
</script>

<style scoped>
.subsidy-page {
  min-height: 100vh;
  background: #f8fafc;
  padding: 20px;
  max-width: 800px;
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

.subsidy-card {
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%);
  border-radius: 20px;
  padding: 40px;
  text-align: center;
  color: #fff;
  margin-bottom: 20px;
}

.subsidy-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.subsidy-title {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 8px;
}

.subsidy-desc {
  font-size: 16px;
  opacity: 0.9;
}

.stats-section {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.stats-card {
  flex: 1;
  background: #fff;
  border-radius: 16px;
  padding: 20px;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0,0,0,0.06);
}

.stats-number {
  font-size: 24px;
  font-weight: bold;
  color: #ff4d4f;
  margin-bottom: 8px;
}

.stats-label {
  font-size: 14px;
  color: #666;
}

.tasks-section, .records-section {
  background: #fff;
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 20px;
}

.tasks-section h3, .records-section h3 {
  margin-bottom: 16px;
  font-size: 18px;
  font-weight: 600;
}

.tasks-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.task-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border: 1px solid #f0f0f0;
  border-radius: 12px;
}

.task-info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.task-icon {
  font-size: 24px;
  width: 40px;
  text-align: center;
}

.task-content {
  flex: 1;
}

.task-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
}

.task-desc {
  font-size: 14px;
  color: #666;
}

.task-reward {
  text-align: right;
}

.reward-amount {
  font-size: 18px;
  font-weight: bold;
  color: #ff4d4f;
  margin-bottom: 8px;
}

.task-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.task-btn.completed {
  background: #fff2f0;
  color: #ff4d4f;
  cursor: default;
}

.task-btn:not(.completed) {
  background: #ff4d4f;
  color: #fff;
}

.task-btn:not(.completed):hover {
  background: #ff7875;
}

.records-list {
  max-height: 300px;
  overflow-y: auto;
}

.record-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.record-item:last-child {
  border-bottom: none;
}

.record-title {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 4px;
}

.record-time {
  font-size: 12px;
  color: #999;
}

.record-amount {
  font-size: 16px;
  font-weight: bold;
  color: #ff4d4f;
}
</style> 