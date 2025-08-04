// =========================
// 用户多身份登录组件（Userlogin）
// =========================
<template>
  <div class="login-container">
    <!-- 身份选择区 -->
    <div class="identity-select">
      <div 
        v-for="item in identities" 
        :key="item.value" 
        :class="['identity-item', {active: identity === item.value}]"
        @click="identity = item.value"
      >
        <span class="identity-icon">{{ item.icon }}</span>
        <span class="identity-text">{{ item.label }}</span>
      </div>
    </div>
    
    <!-- 登录表单区 -->
    <div class="login-form">
      <h2 class="form-title">{{ identities.find(i => i.value === identity).label }}</h2>
      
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
          class="login-btn"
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
  </div>
</template>

// =========================
// 组件逻辑
// =========================
<script>
import axios from 'axios'
export default {
  data () {
    return {
      username: '',
      password: '',
      message: '',
      isSubmitting: false,
      messageType: '',
      identity: 'user',
      identities: [
        { label: '用户登录', value: 'user', icon: '👤' },
        { label: '商家登录', value: 'merchant', icon: '🏪' },
        { label: '管理员登录', value: 'admin', icon: '⚙️' }
      ]
    }
  },
  methods: {
    // 登录方法（根据身份切换接口和跳转）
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
      let url = '/api/user/login'
      let redirect = '/index'
      if (this.identity === 'merchant') {
        url = '/api/merchant/login'
        redirect = '/merchant-index'
      } else if (this.identity === 'admin') {
        url = '/api/admin/login'
        redirect = '/admin-index'
      }
      try {
        const response = await this.$axios.post(url, {
          username: this.username,
          password: this.password
        })
        
        // 检查响应格式
        if (response.data.token) {
          // 新格式：包含token的响应
          const token = response.data.token
          localStorage.setItem('jwtToken', token)
          if (response.data.data && response.data.data.id) {
            localStorage.setItem('userId', response.data.data.id)
          }
          this.message = '登录成功！即将跳转...'
          this.messageType = 'success'
          setTimeout(() => {
            this.$router.push(redirect)
          }, 1000)
        } else if (response.data.success) {
          // 新格式：包含success字段的响应
          const token = response.data.token
          localStorage.setItem('jwtToken', token)
          if (response.data.data && response.data.data.id) {
            localStorage.setItem('userId', response.data.data.id)
          }
          this.message = response.data.message || '登录成功！即将跳转...'
          this.messageType = 'success'
          setTimeout(() => {
            this.$router.push(redirect)
          }, 1000)
        } else {
          this.message = response.data.message || '登录失败'
          this.messageType = 'error'
        }
      } catch (error) {
        console.error('登录错误:', error)
        if (error.response && error.response.data) {
          this.message = error.response.data.message || error.response.data || '登录失败：用户名或密码错误'
        } else {
          this.message = '登录失败：网络错误或服务器无响应'
        }
        this.messageType = 'error'
      } finally {
        this.isSubmitting = false
      }
    },
    // 跳转到注册页（根据身份）
    goRegister () {
      if (this.identity === 'user') {
        this.$router.push('/register')
      } else if (this.identity === 'merchant') {
        this.$router.push('/merchant-register')
      } else if (this.identity === 'admin') {
        this.$router.push('/admin-register')
      }
    }
  }
}
</script>

// =========================
// 样式定义
// =========================
<style scoped>
.login-container {
  display: flex;
  position: relative;
  width: 100%;
  max-width: 600px;
  margin: 30px auto;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.12);
  overflow: hidden;
  min-height: 450px;
}

.identity-select {
  display: flex;
  flex-direction: column;
  position: absolute;
  left: -120px;
  top: 50%;
  transform: translateY(-50%);
  gap: 12px;
  z-index: 10;
}

.identity-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 12px;
  border-radius: 12px 0 0 12px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  color: #6c757d;
  cursor: pointer;
  font-size: 13px;
  text-align: center;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  border: 2px solid transparent;
  min-width: 100px;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.1);
  position: relative;
}

.identity-item::before {
  content: '';
  position: absolute;
  right: -2px;
  top: 0;
  width: 2px;
  height: 100%;
  background: transparent;
  transition: all 0.3s ease;
}

.identity-item:hover {
  background: linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%);
  color: #e53935;
  transform: translateX(4px);
  box-shadow: 0 6px 20px rgba(229, 57, 53, 0.25);
}

.identity-item:hover::before {
  background: #e53935;
}

.identity-item.active {
  background: linear-gradient(135deg, #e53935 0%, #c62828 100%);
  color: #fff;
  font-weight: 600;
  transform: translateX(8px);
  box-shadow: 0 8px 24px rgba(229, 57, 53, 0.4);
  border-color: #fff;
}

.identity-item.active::before {
  background: #e53935;
}

.identity-icon {
  font-size: 20px;
  margin-bottom: 6px;
  display: block;
}

.identity-text {
  font-size: 12px;
  line-height: 1.2;
  font-weight: 500;
}

.login-form {
  flex: 1;
  padding: 40px 35px;
  margin-left: 25px;
  min-height: 450px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  background: linear-gradient(135deg, #fff 0%, #fafafa 100%);
}

.form-title {
  margin: 0 0 30px 0;
  font-size: 26px;
  font-weight: 700;
  color: #2c3e50;
  text-align: center;
  position: relative;
}

.form-title::after {
  content: '';
  position: absolute;
  bottom: -8px;
  left: 50%;
  transform: translateX(-50%);
  width: 50px;
  height: 3px;
  background: linear-gradient(90deg, #e53935 0%, #c62828 100%);
  border-radius: 2px;
}

.form-group {
  margin-bottom: 22px;
}

label {
  display: block;
  margin-bottom: 8px;
  font-size: 15px;
  font-weight: 600;
  color: #2c3e50;
}

input {
  width: 100%;
  padding: 14px 16px;
  box-sizing: border-box;
  border: 2px solid #e9ecef;
  border-radius: 10px;
  font-size: 15px;
  transition: all 0.3s ease;
  background: #fff;
  font-weight: 500;
}

input:focus {
  outline: none;
  border-color: #e53935;
  box-shadow: 0 0 0 3px rgba(229, 57, 53, 0.1);
  transform: translateY(-1px);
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

.login-btn {
  flex: 2;
  padding: 14px 0;
  background: linear-gradient(135deg, #e53935 0%, #c62828 100%);
  color: #fff;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 6px 20px rgba(229, 57, 53, 0.3);
  position: relative;
  overflow: hidden;
}

.login-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s;
}

.login-btn:hover:enabled::before {
  left: 100%;
}

.login-btn:hover:enabled {
  background: linear-gradient(135deg, #c62828 0%, #b71c1c 100%);
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(229, 57, 53, 0.4);
}

.login-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.register-btn {
  flex: 1;
  padding: 14px 0;
  background: #fff;
  color: #e53935;
  border: 2px solid #e53935;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.register-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: #e53935;
  transition: left 0.3s;
  z-index: -1;
}

.register-btn:hover:enabled::before {
  left: 0;
}

.register-btn:hover:enabled {
  color: #fff;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(229, 57, 53, 0.3);
}

.register-btn:disabled {
  border-color: #ccc;
  color: #ccc;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.message {
  margin-top: 25px;
  padding: 14px 16px;
  text-align: center;
  font-size: 15px;
  border-radius: 10px;
  font-weight: 600;
  border: 2px solid transparent;
}

.message.success {
  color: #2e7d32;
  background: linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%);
  border-color: #4caf50;
}

.message.error {
  color: #e53935;
  background: linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%);
  border-color: #e53935;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-container {
    flex-direction: column;
    max-width: 100%;
    margin: 20px;
    min-height: auto;
  }
  
  .identity-select {
    position: static;
    flex-direction: row;
    justify-content: center;
    margin-bottom: 25px;
    transform: none;
    left: auto;
    gap: 10px;
  }
  
  .identity-item {
    border-radius: 12px;
    min-width: 90px;
    padding: 14px 10px;
  }
  
  .identity-item.active {
    transform: translateY(-3px);
  }
  
  .identity-item:hover {
    transform: translateY(-1px);
  }
  
  .login-form {
    margin-left: 0;
    padding: 30px 25px;
    min-height: auto;
  }
  
  .form-title {
    font-size: 24px;
    margin-bottom: 25px;
  }
  
  .btn-group {
    flex-direction: column;
    gap: 10px;
  }
  
  .login-btn, .register-btn {
    flex: none;
  }
}
</style>
    