// =========================
// 商家登录组件（MerchantLogin）
// =========================
<template>
  <div class="login-container">
    <h2>商家登录</h2>
    <!-- 用户名输入框 -->
    <div class="form-group">
      <label>用户名：</label>
      <input 
        v-model="username" 
        type="text" 
        placeholder="请输入用户名" 
        :disabled="isSubmitting"
      />
    </div>
    <!-- 密码输入框 -->
    <div class="form-group">
      <label>密码：</label>
      <input 
        v-model="password" 
        type="password" 
        placeholder="请输入密码" 
        :disabled="isSubmitting"
      />
    </div>
    <!-- 按钮区 -->
    <div class="btn-group">
      <button 
        @click="login" 
        :disabled="isSubmitting"
      >
        <span v-if="!isSubmitting">登录</span>
        <span v-if="isSubmitting">登录中...</span>
      </button>
      <button 
        class="register-btn" 
        @click="goRegister"
        :disabled="isSubmitting"
      >
        注册
      </button>
    </div>
    <!-- 消息提示 -->
    <p v-if="message" :class="messageType" class="message">{{ message }}</p>
  </div>
</template>

// =========================
// 组件逻辑
// =========================
<script>
export default {
  data () {
    return {
      username: '',
      password: '',
      message: '',
      isSubmitting: false,
      messageType: ''
    }
  },
  methods: {
    // 登录方法
    async login () {
      this.message = ''
      this.messageType = ''
      if (!this.username.trim()) {
        this.message = '请输入用户名'
        this.messageType = 'error'
        return
      }
      if (!this.password.trim()) {
        this.message = '请输入密码'
        this.messageType = 'error'
        return
      }
      this.isSubmitting = true
      try {
        const response = await this.$axios.post('/api/merchant/login', {
          username: this.username,
          password: this.password
        })
        const token = response.data.token
        const merchantData = response.data.data
        localStorage.setItem('jwtToken', token)
        localStorage.setItem('merchantId', merchantData.id)
        localStorage.setItem('merchantInfo', JSON.stringify(merchantData))
        this.message = '登录成功！即将跳转...'
        this.messageType = 'success'
        setTimeout(() => {
          this.$router.push('/merchant-index')
        }, 1000)
      } catch (error) {
        this.message = '登录失败：用户名或密码错误'
        this.messageType = 'error'
      } finally {
        this.isSubmitting = false
      }
    },
    // 跳转到注册页
    goRegister () {
      this.$router.push('/merchant-register')
    }
  }
}
</script>

// =========================
// 页面样式
// =========================
<style scoped>
.login-container {
  width: 100%;
  max-width: 500px;
  margin: 0 auto;
  padding: 40px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  min-height: 400px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

h2 {
  margin: 0 0 30px 0;
  font-size: 24px;
  font-weight: 600;
  color: #2c3e50;
  text-align: center;
}

.form-group {
  margin-bottom: 20px;
}

label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #495057;
}

input {
  width: 100%;
  padding: 12px 16px;
  box-sizing: border-box;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  font-size: 16px;
  transition: all 0.3s ease;
  background: #fff;
}

input:focus {
  outline: none;
  border-color: #d32f2f;
  box-shadow: 0 0 0 3px rgba(211, 47, 47, 0.1);
}

input:disabled {
  background-color: #f8f9fa;
  cursor: not-allowed;
  opacity: 0.6;
}

.btn-group {
  display: flex;
  gap: 12px;
  margin-top: 30px;
}

button {
  flex: 2;
  padding: 12px 0;
  background: linear-gradient(135deg, #d32f2f 0%, #b71c1c 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(211, 47, 47, 0.3);
}

button:hover:enabled {
  background: linear-gradient(135deg, #b71c1c 0%, #8e0000 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(211, 47, 47, 0.4);
}

button:disabled {
  background: #ccc;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.register-btn {
  flex: 1;
  background: #fff;
  color: #d32f2f;
  border: 2px solid #d32f2f;
}

.register-btn:hover:enabled {
  background: #d32f2f;
  color: #fff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(211, 47, 47, 0.3);
}

.register-btn:disabled {
  border-color: #ccc;
  color: #ccc;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.message {
  margin-top: 20px;
  padding: 12px 16px;
  text-align: center;
  font-size: 14px;
  border-radius: 8px;
  font-weight: 500;
}

.message.success {
  color: #2e7d32;
  background-color: #e8f5e8;
  border: 1px solid #c8e6c9;
}

.message.error {
  color: #d32f2f;
  background-color: #ffebee;
  border: 1px solid #ffcdd2;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-container {
    max-width: 100%;
    margin: 20px;
    padding: 30px 20px;
  }
}
</style> 