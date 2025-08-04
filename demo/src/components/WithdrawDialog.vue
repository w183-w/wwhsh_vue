<template>
  <div v-if="visible" class="withdraw-dialog-overlay" @click="closeDialog">
    <div class="withdraw-dialog" @click.stop>
      <div class="dialog-header">
        <h3>申请提现</h3>
        <button class="close-btn" @click="closeDialog">×</button>
      </div>
      
      <div class="dialog-content">
        <div class="balance-info">
          <span class="balance-label">可提现余额：</span>
          <span class="balance-amount">¥{{ availableBalance }}</span>
        </div>
        
        <div class="form-group">
          <label>提现金额</label>
          <input 
            type="number" 
            v-model="amount" 
            :max="availableBalance"
            :min="0.01"
            step="0.01"
            placeholder="请输入提现金额"
            class="amount-input"
          />
          <div class="amount-hint">最低提现0.01元</div>
        </div>
        
        <div class="form-group">
          <label>提现方式</label>
          <select v-model="withdrawMethod" class="method-select">
            <option value="">请选择提现方式</option>
            <option value="支付宝">支付宝</option>
            <option value="微信">微信</option>
            <option value="银行卡">银行卡</option>
          </select>
        </div>
        
        <div class="form-group">
          <label>账户信息</label>
          <input 
            type="text" 
            v-model="accountInfo" 
            :placeholder="getAccountPlaceholder()"
            class="account-input"
          />
        </div>
        
        <div class="form-group">
          <label>真实姓名</label>
          <input 
            type="text" 
            v-model="realName" 
            placeholder="请输入真实姓名"
            class="name-input"
          />
        </div>
      </div>
      
      <div class="dialog-footer">
        <button class="cancel-btn" @click="closeDialog">取消</button>
        <button class="confirm-btn" @click="confirmWithdraw" :disabled="!isFormValid">
          确认提现
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'WithdrawDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    availableBalance: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      amount: '',
      withdrawMethod: '',
      accountInfo: '',
      realName: ''
    }
  },
  computed: {
    isFormValid() {
      return this.amount > 0 && 
             this.amount <= this.availableBalance && 
             this.withdrawMethod && 
             this.accountInfo && 
             this.realName;
    }
  },
  methods: {
    closeDialog() {
      this.$emit('close');
      this.resetForm();
    },
    
    resetForm() {
      this.amount = '';
      this.withdrawMethod = '';
      this.accountInfo = '';
      this.realName = '';
    },
    
    getAccountPlaceholder() {
      switch (this.withdrawMethod) {
        case '支付宝':
          return '请输入支付宝手机号';
        case '微信':
          return '请输入微信号';
        case '银行卡':
          return '请输入银行卡号';
        default:
          return '请输入账户信息';
      }
    },
    
    confirmWithdraw() {
      if (!this.isFormValid) {
        alert('请完善提现信息');
        return;
      }
      
      this.$emit('confirm', {
        amount: parseFloat(this.amount),
        withdrawMethod: this.withdrawMethod,
        accountInfo: this.accountInfo,
        realName: this.realName
      });
      
      this.closeDialog();
    }
  }
}
</script>

<style scoped>
.withdraw-dialog-overlay {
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

.withdraw-dialog {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 400px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 20px 0 20px;
  border-bottom: 1px solid #e9ecef;
  padding-bottom: 15px;
}

.dialog-header h3 {
  margin: 0;
  color: #2c3e50;
  font-size: 18px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  color: #6c757d;
  cursor: pointer;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color 0.3s;
}

.close-btn:hover {
  background: #f8f9fa;
}

.dialog-content {
  padding: 20px;
}

.balance-info {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 20px;
  text-align: center;
}

.balance-label {
  color: #6c757d;
  font-size: 14px;
}

.balance-amount {
  color: #007bff;
  font-size: 20px;
  font-weight: bold;
  margin-left: 10px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #495057;
  font-weight: 500;
}

.amount-input,
.method-select,
.account-input,
.name-input {
  width: 100%;
  padding: 12px;
  border: 1px solid #ced4da;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.3s;
  box-sizing: border-box;
}

.amount-input:focus,
.method-select:focus,
.account-input:focus,
.name-input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.amount-hint {
  font-size: 12px;
  color: #6c757d;
  margin-top: 5px;
}

.dialog-footer {
  display: flex;
  gap: 10px;
  padding: 20px;
  border-top: 1px solid #e9ecef;
}

.cancel-btn,
.confirm-btn {
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.cancel-btn {
  background: #6c757d;
  color: white;
}

.cancel-btn:hover {
  background: #5a6268;
}

.confirm-btn {
  background: #007bff;
  color: white;
}

.confirm-btn:hover:not(:disabled) {
  background: #0056b3;
}

.confirm-btn:disabled {
  background: #6c757d;
  cursor: not-allowed;
  opacity: 0.6;
}
</style> 