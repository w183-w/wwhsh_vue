<template>
  <div id="app">
    <!-- 只有当前路由不是 /login 时才显示导航栏 -->
    <nav class="navbar" v-if="!isLoginPage">
      <div class="nav-left">
        <span class="nav-link" @click="delayGo('/index')">首页</span>
        <span class="nav-link" @click="delayGo('/detail')">详情</span>
      </div>
      <div class="nav-right">
        <span class="nav-link nav-btn" @click="goToLogin">注册</span>
        <span class="nav-link nav-btn" @click="delayGo('/login')">登录</span>
      </div>
    </nav>
    <router-view/>
  </div>
</template>

<script>
export default {
  computed: {
    // 判断当前路由是否为登录页
    isLoginPage() {
      return this.$route.path === '/login';
    }
  },
  methods: {
    delayGo(path) {
      setTimeout(() => {
        this.$router.push(path.toLowerCase());
      }, 300);
    },
    goToLogin() {
      setTimeout(() => {
        this.$router.push('/login');
      }, 300);
    }
  }
}
</script>

<style scoped>
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #42b983;
  padding: 16px 32px;
  margin-bottom: 30px;
  box-shadow: 0 2px 8px #e0e0e0;
  border-radius: 0 0 12px 12px;
}
.nav-left {
  display: flex;
  align-items: center;
}
.nav-right {
  display: flex;
  align-items: center;
}
.nav-link {
  color: #fff;
  text-decoration: none;
  margin: 0 16px;
  font-size: 20px;
  font-weight: 500;
  padding: 8px 20px;
  border-radius: 6px;
  transition: background 0.2s, color 0.2s;
  cursor: pointer;
}
.nav-link:hover {
  background: #369870;
  color: #ffd04b;
}
.nav-btn {
  background: #fff;
  color: #42b983;
  margin-left: 12px;
  font-weight: bold;
  border: 1px solid #42b983;
  font-size: 15px;
  padding: 4px 12px;
  border-radius: 6px;
  transition: background 0.2s, color 0.2s, border 0.2s;
}
.nav-btn:hover {
  background: #ffd04b;
  color: #fff;
  border: 1px solid #ffd04b;
}
</style>
