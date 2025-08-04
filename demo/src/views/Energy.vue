<template>
  <div class="energy-page">
    <div class="energy-header">
             <div class="energy-info">
         <div class="energy-text">
           <div class="energy-value">{{ totalEnergy }}</div>
           <div class="energy-label">总能量</div>
         </div>
       </div>
      <div class="energy-stats">
        <div class="stat-item">
          <span class="stat-value">{{ todayEnergy }}</span>
          <span class="stat-label">今日获得</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ availableEnergy }}</span>
          <span class="stat-label">可领取</span>
        </div>
      </div>
    </div>

    <div class="energy-collection-area">
             <div class="collection-title">
         <h3>能量收集</h3>
         <p>砍价成功或下单外卖/团购即可领取能量，点击能量球开始收集！</p>
        <div class="order-stats">
          <div class="stat-item">
            <span class="stat-label">今日订单：</span>
            <span class="stat-value">{{ todayOrders.length }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">已完成：</span>
            <span class="stat-value">{{ completedOrders.length }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">能量球：</span>
            <span class="stat-value">{{ energyBalls.length }}</span>
          </div>
        </div>
      </div>
      
      <div class="energy-balls-container">
        <div 
          v-for="(energy, index) in energyBalls" 
          :key="index"
          :class="['energy-ball', energy.status, energy.type]"
          :style="{ left: energy.x + 'px', top: energy.y + 'px' }"
          @click="collectEnergy(energy, index)"
          :title="`${getActivityTypeText(energy.activityType)} - ${energy.shopName} (订单: ${energy.orderNo})`"
        >
                   <div class="energy-value">{{ energy.value }}</div>
         <div class="energy-order-info">{{ energy.shopName }}</div>
        </div>
      </div>

      <div class="collect-button-area">
                 <button 
           v-if="availableEnergy > 0"
           @click="collectAllEnergy" 
           class="collect-all-btn"
           :disabled="isCollecting"
         >
           一键收集 ({{ availableEnergy }})
         </button>
         <div v-else class="no-energy-message">
           暂无能量可收集，快去砍价或下单吧！
         </div>
         <button @click="refreshOrders" class="refresh-orders-btn">
           刷新订单
         </button>
      </div>
    </div>

    <div class="energy-records">
             <div class="records-header">
         <h3>能量记录</h3>
         <button @click="refreshRecords" class="refresh-btn">刷新</button>
       </div>
      
             <div class="debug-info" v-if="energyBalls.length > 0">
         <h4>能量球详情</h4>
         <div class="debug-list">
           <div v-for="ball in energyBalls" :key="ball.id" class="debug-item">
             <span class="debug-text">{{ ball.shopName }} - {{ getActivityTypeText(ball.activityType) }}</span>
             <span class="debug-energy">+{{ ball.value }}</span>
             <span class="debug-status" :class="ball.status">{{ ball.status === 'available' ? '可收集' : '已收集' }}</span>
           </div>
         </div>
       </div>
      
      <div class="records-list">
        <div 
          v-for="record in energyRecords" 
          :key="record.id"
          class="record-item"
        >
                     <div class="record-info">
             <div class="record-details">
               <div class="record-title">{{ record.title }}</div>
               <div class="record-time">{{ record.time }}</div>
             </div>
           </div>
          <div class="record-energy">
            <span class="energy-plus">+{{ record.energy }}</span>
          </div>
        </div>
      </div>
    </div>

    <div 
      v-for="(animation, index) in collectAnimations" 
      :key="'animation-' + index"
      class="collect-animation"
      :style="{ left: animation.x + 'px', top: animation.y + 'px' }"
    >
      +{{ animation.value }}
    </div>
  </div>
</template>

<script>
export default {
  name: 'Energy',
  data() {
    return {
      totalEnergy: 0,
      todayEnergy: 0,
      availableEnergy: 0,
      energyBalls: [],
      energyRecords: [],
      collectAnimations: [],
      isCollecting: false,
      userOrders: []
    }
  },
  computed: {
    todayOrders() {
      const today = new Date().toDateString();
      return this.userOrders.filter(order => {
        const orderDate = new Date(order.createTime).toDateString();
        return orderDate === today;
      });
    },
    completedOrders() {
      const today = new Date().toDateString();
      return this.userOrders.filter(order => {
        const orderDate = new Date(order.createTime).toDateString();
        const isToday = orderDate === today;
        // 修复状态判断逻辑
        const isCompleted = order.status === 'completed' || 
                          (order.activityType === 'bargain' && order.status === 'confirmed') ||
                          (order.feedbackStatus === 'approved') ||
                          (order.activityType === 'bargain' && order.status === 'accepted');
        return isToday && isCompleted;
      });
    }
  },
  mounted() {
    this.loadEnergyData();
    this.loadUserOrders();
    this.loadEnergyRecords();
  },
  methods: {
    loadEnergyData() {
      const savedData = localStorage.getItem('energyData');
      if (savedData) {
        const data = JSON.parse(savedData);
        this.totalEnergy = data.totalEnergy || 0;
        this.todayEnergy = data.todayEnergy || 0;
        this.availableEnergy = data.availableEnergy || 0;
      }
    },

    saveEnergyData() {
      const data = {
        totalEnergy: this.totalEnergy,
        todayEnergy: this.todayEnergy,
        availableEnergy: this.availableEnergy,
        lastUpdate: new Date().toISOString()
      };
      localStorage.setItem('energyData', JSON.stringify(data));
    },

    async loadUserOrders() {
      try {
        // 加载外卖/团购订单
        const response = await fetch('http://localhost:8000/api/user-order/user/1');
        if (response.ok) {
          const result = await response.json();
          if (result.success && result.data) {
            this.userOrders = result.data;
            console.log('✅ 成功加载外卖/团购订单:', this.userOrders.length, '个订单');
          } else {
            console.error('❌ 加载外卖/团购订单失败:', result.message);
            this.userOrders = [];
          }
        } else {
          console.error('❌ 外卖/团购订单API请求失败:', response.status);
          this.userOrders = [];
        }
        
        // 加载砍价订单
        try {
          const bargainResponse = await fetch('http://localhost:8000/api/bargain-request/user/1');
          if (bargainResponse.ok) {
            const bargainResult = await bargainResponse.json();
            if (bargainResult.success && bargainResult.data) {
                                            // 将砍价订单转换为统一格式
                const bargainOrders = bargainResult.data.map(bargain => ({
                  id: bargain.id,
                  orderNo: bargain.orderNo,
                  shopName: (bargain.bargainActivity && bargain.bargainActivity.shopName) || '砍价活动',
                  activityType: 'bargain',
                  status: bargain.status === 'ACCEPTED' ? 'confirmed' : bargain.status.toLowerCase(),
                  createTime: bargain.createdAt,
                  currentPrice: bargain.currentPrice,
                  originalPrice: bargain.originalPrice,
                  bargainAmount: bargain.bargainAmount,
                  feedbackStatus: bargain.status === 'ACCEPTED' ? 'approved' : 'pending'
                }));
              
              this.userOrders = [...this.userOrders, ...bargainOrders];
              console.log('✅ 成功加载砍价订单:', bargainOrders.length, '个砍价订单');
            }
          }
        } catch (bargainError) {
          console.error('❌ 加载砍价订单失败:', bargainError);
        }
        
        console.log('✅ 总订单数:', this.userOrders.length);
        this.checkAndGenerateEnergy();
        
      } catch (error) {
        console.error('❌ 加载订单数据失败:', error);
        this.userOrders = [];
      }
    },

    checkAndGenerateEnergy() {
      const today = new Date().toDateString();
      const processedOrders = JSON.parse(localStorage.getItem('processedEnergyOrders') || '[]');
      
      console.log('🔍 检查订单数据:', {
        totalOrders: this.userOrders.length,
        today: today,
        processedOrders: processedOrders.length
      });
      
      // 显示所有订单的详细信息
      this.userOrders.forEach(order => {
        const orderDate = new Date(order.createTime).toDateString();
        const isToday = orderDate === today;
        const isCompleted = order.status === 'completed' || 
                          (order.activityType === 'bargain' && order.status === 'confirmed') ||
                          (order.feedbackStatus === 'approved');
        
        console.log(`订单 ${order.orderNo}:`, {
          activityType: order.activityType,
          status: order.status,
          feedbackStatus: order.feedbackStatus,
          createTime: order.createTime,
          isToday: isToday,
          isCompleted: isCompleted,
          notProcessed: !processedOrders.includes(order.id)
        });
      });
      
      // 筛选今天完成的订单（砍价成功、外卖/团购已完成）
      const completedOrders = this.userOrders.filter(order => {
        const orderDate = new Date(order.createTime).toDateString();
        const isToday = orderDate === today;
        // 修复状态判断逻辑
        const isCompleted = order.status === 'completed' || 
                          (order.activityType === 'bargain' && order.status === 'confirmed') ||
                          (order.feedbackStatus === 'approved') ||
                          (order.activityType === 'bargain' && order.status === 'accepted');
        const notProcessed = !processedOrders.includes(order.id);
        
        return isToday && isCompleted && notProcessed;
      });

      console.log(`✅ 找到 ${completedOrders.length} 个新完成的订单需要生成能量球`);

      // 为每个完成的订单生成能量球
      completedOrders.forEach(order => {
        this.generateEnergyForOrder(order);
        processedOrders.push(order.id);
      });

      localStorage.setItem('processedEnergyOrders', JSON.stringify(processedOrders));
      
      // 更新能量球数量显示
      this.availableEnergy = this.energyBalls.filter(ball => ball.status === 'available').length;
      
      console.log('📊 能量统计:', {
        totalEnergy: this.totalEnergy,
        todayEnergy: this.todayEnergy,
        availableEnergy: this.availableEnergy,
        energyBalls: this.energyBalls.length
      });
    },

    generateEnergyForOrder(order) {
      const energyValue = Math.floor(Math.random() * 50) + 1;
      const energyType = this.getEnergyTypeFromOrder(order);
      
      const energy = {
        id: Date.now() + Math.random(),
        value: energyValue,
        x: Math.random() * 240,
        y: Math.random() * 140,
        status: 'available',
        type: energyType,
        orderId: order.id,
        orderNo: order.orderNo,
        shopName: order.shopName,
        activityType: order.activityType
      };
      
      this.energyBalls.push(energy);
      this.availableEnergy++;
      this.saveEnergyData();
      
      console.log(`为订单 ${order.orderNo} (${order.shopName}) 生成能量球: ${energyValue} 能量`);
    },

    getEnergyTypeFromOrder(order) {
      switch (order.activityType) {
        case 'bargain':
          return 'bargain';
        case 'takeout':
          return 'takeout';
        case 'groupbuy':
          return 'groupbuy';
        default:
          return 'general';
      }
    },



    async collectEnergy(energy, index) {
      if (energy.status !== 'available' || this.isCollecting) return;

      this.isCollecting = true;
      energy.status = 'collecting';

      this.createCollectAnimation(energy.x, energy.y, energy.value);
      await this.delay(800);

      this.totalEnergy += energy.value;
      this.todayEnergy += energy.value;
      this.availableEnergy = Math.max(0, this.availableEnergy - 1);

      energy.status = 'collected';
      
      const orderInfo = this.userOrders.find(order => order.id === energy.orderId);
      const title = orderInfo ? 
        `${this.getActivityTypeText(orderInfo.activityType)} - ${orderInfo.shopName}` : 
        '收集能量球';
      
      this.addEnergyRecord(title, energy.value, energy.type);
      this.saveEnergyData();

      this.isCollecting = false;
    },

    async collectAllEnergy() {
      if (this.isCollecting || this.availableEnergy <= 0) return;

      this.isCollecting = true;
      const availableBalls = this.energyBalls.filter(ball => ball.status === 'available');
      
      for (let i = 0; i < availableBalls.length; i++) {
        const ball = availableBalls[i];
        
        this.createCollectAnimation(ball.x, ball.y, ball.value);
        this.totalEnergy += ball.value;
        this.todayEnergy += ball.value;
        ball.status = 'collected';
        
        const orderInfo = this.userOrders.find(order => order.id === ball.orderId);
        const title = orderInfo ? 
          `${this.getActivityTypeText(orderInfo.activityType)} - ${orderInfo.shopName}` : 
          '收集能量球';
        
        this.addEnergyRecord(title, ball.value, ball.type);
        await this.delay(200);
      }

      this.availableEnergy = 0;
      this.saveEnergyData();
      this.isCollecting = false;
    },

    createCollectAnimation(x, y, value) {
      const animation = {
        x: x + 30,
        y: y + 30,
        value: value
      };
      
      this.collectAnimations.push(animation);
      
      setTimeout(() => {
        const index = this.collectAnimations.indexOf(animation);
        if (index > -1) {
          this.collectAnimations.splice(index, 1);
        }
      }, 3000);
    },

    addEnergyRecord(title, energy, type = 'general') {
      const record = {
        id: Date.now(),
        title: title,
        energy: energy,
        type: type,
        time: new Date().toLocaleString()
      };
      
      this.energyRecords.unshift(record);
      
      if (this.energyRecords.length > 20) {
        this.energyRecords = this.energyRecords.slice(0, 20);
      }
      
      localStorage.setItem('energyRecords', JSON.stringify(this.energyRecords));
    },

    loadEnergyRecords() {
      const savedRecords = localStorage.getItem('energyRecords');
      if (savedRecords) {
        this.energyRecords = JSON.parse(savedRecords);
      }
    },

    refreshRecords() {
      this.loadEnergyRecords();
    },

    getActivityTypeText(type) {
      const typeMap = {
        bargain: '砍价活动',
        takeout: '外卖活动',
        groupbuy: '团购活动'
      };
      return typeMap[type] || '未知活动';
    },

    delay(ms) {
      return new Promise(resolve => setTimeout(resolve, ms));
    },

    async refreshOrders() {
      console.log('🔄 开始刷新订单...');
      this.userOrders = []; // Clear existing orders
      this.energyBalls = []; // Clear existing energy balls
      localStorage.removeItem('processedEnergyOrders'); // Clear processed orders
      await this.loadUserOrders(); // Reload orders from backend
      this.checkAndGenerateEnergy(); // Regenerate energy for completed orders
      this.saveEnergyData(); // Save updated data
      console.log('✅ 订单已刷新');
    }
  }
}
</script>

<style scoped>
.energy-page {
  padding: 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  min-height: 100vh;
  color: #2c3e50;
}

.energy-header {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 20px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.15);
  backdrop-filter: blur(10px);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.energy-info {
  display: flex;
  align-items: center;
  gap: 15px;
}



.energy-value {
  font-size: 32px;
  font-weight: bold;
  color: #e74c3c;
}

.energy-label {
  font-size: 14px;
  opacity: 0.7;
  color: #7f8c8d;
}

.energy-stats {
  display: flex;
  gap: 20px;
}

.stat-item {
  text-align: center;
}

.stat-value {
  display: block;
  font-size: 24px;
  font-weight: bold;
  color: #e74c3c;
}

.stat-label {
  font-size: 12px;
  opacity: 0.7;
  color: #7f8c8d;
}

.energy-collection-area {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 20px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.15);
  backdrop-filter: blur(10px);
}

.collection-title {
  text-align: center;
  margin-bottom: 20px;
}

.collection-title h3 {
  margin: 0 0 10px 0;
  font-size: 24px;
  color: #2c3e50;
}

.collection-title p {
  margin: 0;
  opacity: 0.7;
  color: #7f8c8d;
}

.order-stats {
  display: flex;
  justify-content: space-around;
  margin-top: 15px;
  padding: 10px 0;
  border-top: 1px solid #eee;
  border-bottom: 1px solid #eee;
}

.stat-item {
  text-align: center;
}

.stat-label {
  font-size: 14px;
  opacity: 0.7;
  color: #7f8c8d;
}

.stat-value {
  font-size: 18px;
  font-weight: bold;
  color: #e74c3c;
}

.energy-balls-container {
  position: relative;
  height: 200px;
  margin: 20px 0;
  border: 2px dashed rgba(231, 76, 60, 0.3);
  border-radius: 15px;
  overflow: hidden;
  background: rgba(231, 76, 60, 0.05);
}

.energy-ball {
  position: absolute;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  animation: float 3s ease-in-out infinite;
  border: 2px solid #fff;
}

.energy-ball.available {
  background: linear-gradient(45deg, #e74c3c, #c0392b);
  box-shadow: 0 0 20px rgba(231, 76, 60, 0.6);
}

.energy-ball.available.bargain {
  background: linear-gradient(45deg, #e74c3c, #c0392b);
}

.energy-ball.available.takeout {
  background: linear-gradient(45deg, #3498db, #2980b9);
}

.energy-ball.available.groupbuy {
  background: linear-gradient(45deg, #27ae60, #229954);
}

.energy-ball.collecting {
  transform: scale(1.2);
  box-shadow: 0 0 30px rgba(231, 76, 60, 0.8);
  animation: collect 0.8s ease-out;
}

.energy-ball.collected {
  opacity: 0.3;
  transform: scale(0.8);
  pointer-events: none;
}

.energy-value {
  font-size: 16px;
  font-weight: bold;
  color: #fff;
  z-index: 2;
}



.energy-order-info {
  position: absolute;
  bottom: -20px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.6);
  color: white;
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 10px;
  white-space: nowrap;
  z-index: 1;
}

.collect-button-area {
  text-align: center;
  margin: 20px 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
}

.collect-all-btn {
  background: linear-gradient(45deg, #e74c3c, #c0392b);
  border: none;
  border-radius: 25px;
  padding: 15px 30px;
  color: white;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(231, 76, 60, 0.4);
}

.collect-all-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(231, 76, 60, 0.6);
}

.collect-all-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}



.no-energy-message {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(231, 76, 60, 0.1);
  border-radius: 15px;
  font-size: 16px;
  color: #7f8c8d;
}



.energy-records {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 20px;
  padding: 20px;
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.15);
  backdrop-filter: blur(10px);
}

.records-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.records-header h3 {
  margin: 0;
  font-size: 20px;
  color: #2c3e50;
}

.refresh-btn {
  background: rgba(231, 76, 60, 0.1);
  border: none;
  border-radius: 20px;
  padding: 8px 15px;
  color: #e74c3c;
  cursor: pointer;
  transition: all 0.3s ease;
}

.refresh-btn:hover {
  background: rgba(231, 76, 60, 0.2);
  transform: rotate(180deg);
}

.records-list {
  max-height: 300px;
  overflow-y: auto;
}

.record-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  margin-bottom: 8px;
  background: rgba(231, 76, 60, 0.05);
  border-radius: 10px;
  transition: all 0.3s ease;
}

.record-item:hover {
  background: rgba(231, 76, 60, 0.1);
  transform: translateX(5px);
}

.record-info {
  display: flex;
  align-items: center;
}



.record-title {
  font-weight: bold;
  margin-bottom: 4px;
  color: #2c3e50;
}

.record-time {
  font-size: 12px;
  opacity: 0.7;
  color: #7f8c8d;
}

.record-energy {
  font-weight: bold;
  color: #e74c3c;
}

.energy-plus {
  font-size: 18px;
}

.collect-animation {
  position: fixed;
  pointer-events: none;
  z-index: 1000;
  font-weight: bold;
  color: #e74c3c;
  font-size: 20px;
  animation: collectFloat 3s ease-out forwards;
}

.refresh-orders-btn {
  background: linear-gradient(45deg, #3498db, #2980b9);
  border: none;
  border-radius: 20px;
  padding: 10px 20px;
  color: white;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 10px rgba(52, 152, 219, 0.4);
}

.refresh-orders-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(52, 152, 219, 0.6);
}

.debug-info {
  margin-bottom: 20px;
  padding: 15px;
  background: rgba(231, 76, 60, 0.05);
  border-radius: 10px;
  border: 1px solid rgba(231, 76, 60, 0.2);
}

.debug-info h4 {
  margin-top: 0;
  margin-bottom: 10px;
  font-size: 18px;
  color: #2c3e50;
}

.debug-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.debug-item {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #555;
}



.debug-text {
  flex-grow: 1;
}

.debug-energy {
  font-weight: bold;
  color: #e74c3c;
}

.debug-status {
  font-size: 12px;
  padding: 3px 8px;
  border-radius: 5px;
  font-weight: bold;
}

.debug-status.available {
  background-color: #e74c3c;
  color: white;
}

.debug-status.collected {
  background-color: #27ae60;
  color: white;
}



@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}



@keyframes collect {
  0% { transform: scale(1); }
  50% { transform: scale(1.3); }
  100% { transform: scale(0.8); opacity: 0.3; }
}

@keyframes collectFloat {
  0% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  50% {
    opacity: 0.8;
    transform: translateY(-50px) scale(1.2);
  }
  100% {
    opacity: 0;
    transform: translateY(-100px) scale(0.8);
  }
}

@media (max-width: 768px) {
  .energy-header {
    flex-direction: column;
    gap: 15px;
  }
  
  .energy-stats {
    gap: 30px;
  }
  
  .energy-balls-container {
    height: 150px;
  }
  
  .energy-ball {
    width: 50px;
    height: 50px;
  }
  
  .energy-value {
    font-size: 14px;
  }
}
</style> 