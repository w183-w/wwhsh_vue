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
        localStorage.setItem('jwtToken', token)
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
  width: 300px;
  margin: 100px auto;
  padding: 30px;
  border: 1px solid #eee;
  border-radius: 8px;
  box-shadow: 0 2px 8px #f0f1f2;
  background: #fff;
}
.form-group {
  margin-bottom: 15px;
}
label {
  display: block;
  margin-bottom: 5px;
  font-size: 14px;
}
input {
  width: 100%;
  padding: 8px;
  box-sizing: border-box;
  border: 1px solid #ddd;
  border-radius: 4px;
}
input:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
}
.btn-group {
  display: flex;
  justify-content: space-between;
  margin-top: 10px;
  gap: 10px;
}
button {
  flex: 1;
  padding: 8px 0;
  background: #42b983;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  transition: background 0.2s;
}
button:disabled {
  background: #ccc;
  cursor: not-allowed;
}
button:hover:enabled {
  background: #369870;
}
.register-btn {
  background: #fff;
  color: #42b983;
  border: 1px solid #42b983;
}
.register-btn:hover:enabled {
  background: #f0f9f4;
}
.message {
  margin-top: 15px;
  padding: 5px;
  text-align: center;
  font-size: 14px;
}
.message.success {
  color: #42b983;
  background-color: #f0f9f4;
  border: 1px solid #e6f7ef;
}
.message.error {
  color: #f56c6c;
  background-color: #fef0f0;
  border: 1px solid #fee2e2;
}
</style> 