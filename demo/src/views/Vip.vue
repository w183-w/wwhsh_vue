<template>
  <div class="vip-page">
    <div class="nav-header">
      <div class="nav-back" @click="$router.go(-1)">← 返回</div>
      <div class="nav-title">会员中心</div>
    </div>

    <div class="vip-card">
      <div class="vip-icon">👑</div>
      <div class="vip-title">VIP会员</div>
      <div class="vip-desc">尊享更多专属权益</div>
    </div>

    <div class="benefits-section">
      <h3>会员权益</h3>
      <div class="benefits-list">
        <div class="benefit-item">💰 专属返现 5%</div>
        <div class="benefit-item">🚚 免配送费</div>
        <div class="benefit-item">🎁 专属优惠券</div>
        <div class="benefit-item">🎯 优先客服</div>
      </div>
    </div>

         <div class="plans-section">
       <h3>选择套餐</h3>
       <div class="plans-list">
         <div class="plan-item" :class="{ active: selectedPlan === 1 }" @click="selectPlan(1)">
           <div class="plan-name">月度会员</div>
           <div class="plan-price">¥19.9/月</div>
         </div>
         <div class="plan-item" :class="{ active: selectedPlan === 2 }" @click="selectPlan(2)">
           <div class="plan-name">季度会员</div>
           <div class="plan-price">¥49.9/季</div>
         </div>
         <div class="plan-item" :class="{ active: selectedPlan === 3 }" @click="selectPlan(3)">
           <div class="plan-name">年度会员</div>
           <div class="plan-price">¥159.9/年</div>
         </div>
       </div>
     </div>

         <button class="subscribe-btn" @click="subscribe">立即开通 {{ getSelectedPlanName() }}</button>
  </div>
</template>

<script>
export default {
  name: 'Vip',
  data() {
    return {
      selectedPlan: 2
    }
  },
  methods: {
    selectPlan(planId) {
      this.selectedPlan = planId;
    },
    getSelectedPlanName() {
      const planNames = {
        1: '月度会员',
        2: '季度会员',
        3: '年度会员'
      };
      return planNames[this.selectedPlan] || '会员';
    },
    subscribe() {
      const planName = this.getSelectedPlanName();
      alert(`开通${planName}成功！`);
    }
  }
}
</script>

<style scoped>
.vip-page {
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

.vip-card {
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%);
  border-radius: 20px;
  padding: 40px;
  text-align: center;
  margin-bottom: 30px;
  color: #fff;
}

.vip-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.vip-title {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 8px;
}

.vip-desc {
  font-size: 16px;
  opacity: 0.8;
}

.benefits-section, .plans-section {
  background: #fff;
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 20px;
}

.benefits-section h3, .plans-section h3 {
  margin-bottom: 16px;
  font-size: 18px;
  font-weight: 600;
}

.benefits-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.benefit-item {
  padding: 12px;
  background: #f5f5f5;
  border-radius: 8px;
  text-align: center;
  font-size: 14px;
  color: #333;
}

.plans-list {
  display: flex;
  gap: 12px;
}

.plan-item {
  flex: 1;
  padding: 16px;
  border: 2px solid #e8e8e8;
  border-radius: 12px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
}

.plan-item.active {
  border-color: #ff4d4f;
  background: #ff4d4f;
  color: #fff;
}

.plan-name {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
}

.plan-price {
  font-size: 14px;
}

.subscribe-btn {
  width: 100%;
  padding: 16px;
  background: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 12px;
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
}
</style> 