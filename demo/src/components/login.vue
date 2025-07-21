<template>
  <div class="login-container">
    <h2>登录</h2>
    <div class="form-group">
      <label>用户名：</label>
      <input v-model="username" type="text" placeholder="请输入用户名" />
    </div>
    <div class="form-group">
      <label>密码：</label>
      <input v-model="password" type="password" placeholder="请输入密码" />
    </div>
    <div class="btn-group">
      <button @click="login">登录</button>
      <button class="register-btn" @click="goRegister">注册</button>
    </div>
    <p v-if="message">{{ message }}</p>
  </div>
</template>

<script>
export default {
  data() {
    return {
      username: '',
      password: '',
      message: ''
    }
  },
  methods: {
    login() {
      if (this.username === 'admin' && this.password === '123456') {
        this.message = '登录成功！';
        setTimeout(() => {
          this.$router.push('/index');
        }, 300);
      } else {
        this.message = '用户名或密码错误';
      }
    },
    goRegister() {
      setTimeout(() => {
        this.$router.push('/register');
      }, 300);
    }
  }
}
</script>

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
}
input {
  width: 100%;
  padding: 8px;
  box-sizing: border-box;
}
.btn-group {
  display: flex;
  justify-content: space-between;
  margin-top: 10px;
}
button {
  width: 48%;
  padding: 10px;
  background: #42b983;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  transition: background 0.2s;
}
button:hover {
  background: #369870;
}
.register-btn {
  background: #fff;
  color: #42b983;
  border: 1px solid #42b983;
  font-weight: bold;
}
.register-btn:hover {
  background: #ffd04b;
  color: #fff;
  border: 1px solid #ffd04b;
}
</style>