// =========================
// 用户多身份注册组件（UserRegister）
// =========================
<template>
  <div class="register-container">
    <!-- 身份选择区 -->
    <div class="identity-select">
      <div 
        v-for="item in identities" 
        :key="item.value" 
        :class="['identity-item', {active: identity === item.value}]"
        @click="identity = item.value"
      >
        {{ item.label }}
      </div>
    </div>
    <h2>{{ identities.find(i => i.value === identity).label }}注册</h2>
    <form @submit.prevent="submitForm">
      <!-- 用户名输入 -->
      <div class="form-group">
        <label>用户名<span class="required">*</span>：</label>
        <input v-model="form.username" type="text" placeholder="请输入用户名" required autocomplete="off" />
        <div v-if="!form.username && submitted" class="error-msg">用户名不能为空</div>
      </div>
      <!-- 密码输入 -->
      <div class="form-group">
        <label>密码<span class="required">*</span>：</label>
        <input v-model="form.password" type="password" placeholder="请输入密码" required autocomplete="off" />
        <div v-if="!form.password && submitted" class="error-msg">密码不能为空</div>
      </div>
      <!-- 性别选择 -->
      <div class="form-group">
        <label>性别<span class="required">*</span>：</label>
        <select v-model="form.gender" required>
          <option value="">请选择性别</option>
          <option value="男">男</option>
          <option value="女">女</option>
          <option value="其他">其他</option>
        </select>
        <div v-if="!form.gender && submitted" class="error-msg">性别不能为空</div>
      </div>
      <!-- 手机号输入 -->
      <div class="form-group">
        <label>手机号<span class="required">*</span>：</label>
        <input 
          v-model="form.phone" 
          type="tel" 
          placeholder="请输入手机号" 
          required 
          @input="validatePhone"
        />
        <div v-if="(phoneError || !form.phone) && submitted" class="error-msg">
          {{ phoneError || '手机号不能为空' }}
        </div>
      </div>
      <!-- 提交按钮 -->
      <button 
        type="submit" 
        :disabled="!form.gender || !form.phone || !form.username || !form.password || isSubmitting"
      >
        <span v-if="!isSubmitting">提交</span>
        <span v-if="isSubmitting">提交中...</span>
      </button>
    </form>
    <!-- 消息提示 -->
    <p v-if="message" :class="messageType" class="message">{{ message }}</p>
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
      form: {
        gender: '',
        phone: '',
        username: '',
        password: ''
      },
      message: '',
      messageType: '', // success 或 error
      submitted: false, // 标记是否提交过表单
      phoneError: '', // 手机号验证错误信息
      isSubmitting: false, // 防止重复提交
      identity: 'user',
      identities: [
        { label: '用户', value: 'user' },
        { label: '商家', value: 'merchant' },
        { label: '管理员', value: 'admin' }
      ]
    }
  },
  methods: {
    // 验证手机号格式
    validatePhone() {
      const reg = /^1[3-9]\d{9}$/
      if (this.form.phone && !reg.test(this.form.phone)) {
        this.phoneError = '请输入正确的手机号'
      } else {
        this.phoneError = ''
      }
    },
    // 表单提交（根据身份切换接口）
    submitForm () {
      this.submitted = true
      this.message = ''
      // 校验必填项
      if (!this.form.gender || !this.form.username || !this.form.password || !this.form.phone) {
        this.message = '请填写所有必填项'
        this.messageType = 'error'
        return
      }
      // 校验手机号格式
      if (this.phoneError) {
        this.message = this.phoneError
        this.messageType = 'error'
        return
      }
      this.isSubmitting = true
      // 根据身份切换接口
      let url = '/api/register'
      if (this.identity === 'merchant') {
        url = '/api/merchant/register'
      } else if (this.identity === 'admin') {
        url = '/api/admin/register'
      }
      axios.post(url, {
        gender: this.form.gender,
        phone: this.form.phone,
        username: this.form.username,
        password: this.form.password
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      })
        .then(response => {
          this.message = '注册成功！即将跳转到登录页...'
          this.messageType = 'success'
          setTimeout(() => {
            this.$router.push('/login')
          }, 1500)
        })
        .catch(error => {
          this.messageType = 'error'
          if (error.response) {
            this.message = `注册失败：${error.response.data.message || error.response.statusText}`
          } else if (error.request) {
            this.message = '注册失败：无法连接到服务器'
          } else {
            this.message = `注册失败：${error.message}`
          }
        })
        .finally(() => {
          this.isSubmitting = false
        })
    }
  }
}
</script>

// =========================
// 页面样式
// =========================
<style scoped>
.register-container {
  position: relative;
  width: 350px;
  margin: 60px auto;
  padding: 32px;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 2px 8px #e0e0e0;
}
.identity-select {
  display: flex;
  flex-direction: column;
  position: absolute;
  left: -110px;
  top: 0;
  height: 100%;
  justify-content: center;
  gap: 18px;
}
.identity-item {
  padding: 12px 18px;
  border-radius: 8px 0 0 8px;
  background: #f7f7fa;
  color: #888;
  cursor: pointer;
  font-size: 16px;
  text-align: center;
  transition: background 0.2s, color 0.2s;
}
.identity-item.active {
  background: #42b983;
  color: #fff;
  font-weight: bold;
}
h2 {
  text-align: center;
  margin-bottom: 24px;
}
.form-group {
  margin-bottom: 18px;
}
label {
  display: block;
  margin-bottom: 6px;
  font-weight: 500;
}
input, select {
  width: 100%;
  padding: 8px;
  box-sizing: border-box;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 15px;
}
.error-msg {
  color: #f56c6c;
  font-size: 12px;
  margin-top: 4px;
}
button {
  width: 100%;
  padding: 10px;
  background: #42b983;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  margin-top: 10px;
  transition: background 0.3s;
}
button:hover:enabled {
  background: #369870;
}
button:disabled {
  background: #cccccc;
  cursor: not-allowed;
}
.required {
  color: #f56c6c;
  margin-left: 2px;
}
.message {
  margin-top: 18px;
  text-align: center;
  padding: 8px;
  border-radius: 4px;
}
.message.success {
  color: #42b983;
  background-color: #f0f9f4;
}
.message.error {
  color: #f56c6c;
  background-color: #fef0f0;
}
</style>
