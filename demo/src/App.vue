<template>
  <div id="app">
    <!-- 只有当前路由不是 /login 时才显示导航栏 -->
    <nav class="navbar" v-if="!isLoginPage" ref="navbar">
      <div class="nav-left">
        <img src="@/assets/logo.png" alt="logo" class="nav-logo" />
        <span
          v-for="(item, idx) in navList"
          :key="item.path"
          class="nav-link"
          :class="{ active: idx === activeIndex }"
          @click="onNavClick(idx)"
        >{{ item.name }}</span>
      </div>
      <div class="nav-right">
        <input class="nav-search" type="text" placeholder="搜索店铺" v-model="searchText" @keyup.enter="onSearch" />
        <span class="nav-link nav-btn" @click="goToLogin">注册</span>
        <span class="nav-link nav-btn" @click="delayGo('/login')">登录</span>
      </div>
    </nav>
    <transition :name="transitionName" mode="out-in">
      <router-view :key="$route.path"/>
    </transition>
  </div>
</template>

<script>
export default {
  data() {
    return {
      navList: [
        { name: '首页', path: '/index' },
        { name: '详情', path: '/detail' },
        { name: '砍价捡漏', path: '/bargain' },
        { name: '订单', path: '/order' },
        { name: '能量', path: '/energy' },
        { name: '我的', path: '/mine' }
      ],
      activeIndex: 0,
      searchText: '',
      prevPath: ''
    }
  },
  computed: {
    isLoginPage() {
      return this.$route.path === '/login';
    },
    isMainPage() {
      // 只允许主页面滑动
      return this.navList.some(item => item.path === this.$route.path);
    },
    transitionName() {
      const isPrevMain = this.navList.some(item => item.path === this.prevPath);
      const isCurrentMain = this.isMainPage;
      return (isPrevMain && isCurrentMain) ? 'slide-left' : 'fade';
    }
  },
  mounted() {
    this.prevPath = this.$route.path;
    this.$nextTick(() => {
      if (this.isMainPage) {
        this.bindWheelEvent();
      }
      this.syncActiveIndex();
    });
  },
  updated() {
    this.$nextTick(() => {
      if (this.isMainPage) {
        this.bindWheelEvent();
      } else {
        this.unbindWheelEvent();
      }
    });
  },
  beforeDestroy() {
    this.unbindWheelEvent();
  },
  watch: {
    '$route.path': function(newPath, oldPath) {
      this.prevPath = oldPath;
      this.syncActiveIndex();
      this.$nextTick(() => {
        if (this.isMainPage) {
          this.bindWheelEvent();
        } else {
          this.unbindWheelEvent();
        }
      });
    }
  },
  methods: {
    bindWheelEvent() {
      if (this.$refs.navbar) {
        this.unbindWheelEvent();
        this.$refs.navbar.addEventListener('wheel', this.handleWheel, { passive: false });
      }
    },
    unbindWheelEvent() {
      if (this.$refs.navbar) {
        this.$refs.navbar.removeEventListener('wheel', this.handleWheel);
      }
    },
    handleWheel(e) {
      e.preventDefault();
      if (e.deltaY > 0 && this.activeIndex < this.navList.length - 1) {
        this.activeIndex++;
        this.switchPage();
      } else if (e.deltaY < 0 && this.activeIndex > 0) {
        this.activeIndex--;
        this.switchPage();
      }
    },
    onNavClick(idx) {
      this.activeIndex = idx;
      this.switchPage();
    },
    switchPage() {
      const path = this.navList[this.activeIndex].path;
      if (this.$route.path !== path) {
        this.$router.push(path);
      }
    },
    syncActiveIndex() {
      const idx = this.navList.findIndex(item => item.path === this.$route.path);
      if (idx !== -1) this.activeIndex = idx;
    },
    delayGo(path) {
      this.$router.push(path.toLowerCase());
    },
    goToLogin() {
      this.$router.push('/login');
    },
    onSearch() {
      alert('搜索内容：' + this.searchText);
    }
  }
}
</script>

<style scoped>
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  padding: 18px 36px;
  margin: 24px 24px 36px 24px;
  box-shadow: 0 4px 18px 0 rgba(0,0,0,0.06);
  border-radius: 18px;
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
  color: #ff4d4f;
  text-decoration: none;
  margin: 0 16px;
  font-size: 20px;
  font-weight: 500;
  padding: 8px 20px;
  border-radius: 6px;
  transition: background 0.2s, color 0.2s;
  cursor: pointer;
}
.nav-link.active {
  background: #ff4d4f;
  color: #fff;
}
.nav-link:hover {
  background: #ffeaea;
  color: #ff7875;
}
.nav-btn {
  background: #fff;
  color: #ff4d4f;
  margin-left: 12px;
  font-weight: bold;
  border: 1px solid #ff4d4f;
  font-size: 15px;
  padding: 4px 16px;
  border-radius: 10px;
  transition: background 0.2s, color 0.2s, border 0.2s;
}
.nav-btn:hover {
  background: #ff7875;
  color: #fff;
  border: 1px solid #ff7875;
}
.nav-search {
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid #ccc;
  font-size: 16px;
  margin-right: 12px;
  outline: none;
  transition: border 0.2s;
}
.nav-search:focus {
  border: 1.5px solid #42b983;
}
.nav-logo {
  height: 60px;
  margin-right: 18px;
  vertical-align: middle;
}
.slide-left-enter-active, .slide-left-leave-active {
  transition: transform 0.5s cubic-bezier(.55,0,.1,1);
  position: absolute;
  width: 100%;
}
.slide-left-enter {
  transform: translateX(100%);
}
.slide-left-leave-to {
  transform: translateX(-100%);
}
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter, .fade-leave-to {
  opacity: 0;
}
</style>
