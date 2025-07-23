<template>
  <div class="index-bg-decor">
    <div class="bg-decor-shape bg-decor-blue"></div>
    <div class="bg-decor-shape bg-decor-yellow"></div>
    <div class="bg-decor-shape bg-decor-pink"></div>
    <div class="bg-decor-shape bg-decor-green"></div>
    <div class="bg-decor-shape bg-decor-cyan"></div>
    <div class="bg-decor-shape bg-decor-orange"></div>
    <div class="index-container">
      <!-- 左侧竖向锚点导航栏 -->
      <div class="anchor-navbar-vertical">
        <div class="anchor-item-vertical" @click="scrollToAnchor('coupon')">去领券</div>
        <div class="anchor-item-vertical" @click="scrollToAnchor('invite')">去邀请</div>
        <div class="anchor-item-vertical" @click="scrollToAnchor('vip')">购买会员</div>
        <div class="anchor-item-vertical" @click="scrollToAnchor('subsidy')">官方补贴</div>
        <div class="anchor-item-vertical" @click="scrollToAnchor('order')">去下单</div>
      </div>
      <!-- 轮播图区域，使用 Swiper 实现 3D Coverflow 效果 -->
      <div class="swiper-container my-swiper" id="coupon">
        <swiper ref="mySwiper" :options="swiperOption">
          <swiper-slide v-for="(img, idx) in images" :key="idx" @click="onBannerClick(idx)">
            <img :src="img" class="banner-img" />
          </swiper-slide>
          <div class="swiper-pagination" slot="pagination"></div>
        </swiper>
      </div>

      <!-- 时间轴卡片区（带滑动特效） -->
      <div class="timeline-card-wrap">
        <transition name="slide-fade" mode="out-in">
          <div class="timeline-card" :key="activeIdx">
            <div class="timeline-card-img">
              <img :src="quickBtns[activeIdx].bigImg" alt="平台大图" />
            </div>
            <div class="timeline-card-desc">
              <div class="timeline-card-title">{{ quickBtns[activeIdx].text }}</div>
              <div class="timeline-card-detail">{{ quickBtns[activeIdx].desc }}</div>
            </div>
          </div>
        </transition>
      </div>

      <!-- 时间轴入口区（独占一行） -->
      <div class="timeline-bar">
        <div class="timeline-line"></div>
        <div class="timeline-nodes">
          <div class="timeline-node"
               v-for="(btn, idx) in quickBtns"
               :key="btn.text"
               @mouseenter="activeIdx = idx"
               @click="goTo(btn.key)">
            <img :src="btn.icon" class="timeline-icon" />
            <div class="timeline-text">{{ btn.text }}</div>
          </div>
        </div>
      </div>

      <!-- 内容卡片区（交错排列） -->
      <div class="feature-section">
        <div
          class="feature-card-wrap"
          v-for="(item, idx) in features"
          :key="item.title"
          :id="item.link && item.link.replace('/', '')"
        >
          <div v-if="item.title==='邀请有奖'" class="feature-bg feature-bg-invite"></div>
          <div v-if="item.title==='购买会员'" class="feature-bg feature-bg-vip"></div>
          <div v-if="item.title==='官方补贴'" class="feature-bg feature-bg-subsidy"></div>
          <div
            class="feature-card"
            :class="{ reverse: idx % 2 === 1 }"
          >
            <div class="feature-img">
              <img :src="item.img" :alt="item.title" />
            </div>
            <div class="feature-desc">
              <div class="feature-title">{{ item.title }}</div>
              <div class="feature-sub">{{ item.sub }}</div>
              <div class="feature-detail">{{ item.detail }}</div>
              <div class="feature-link-row" @click="goFeatureLink(item.link)">
                <span class="feature-link-text">{{ item.linkText }}</span>
                <span class="feature-link-arrow">→</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 服务类型选择区（单选+高亮） -->
      <div class="service-type">
        <button
          class="service-btn"
          :class="{ active: serviceType === 'takeout' }"
          @click="serviceType = 'takeout'"
        >外卖上门</button>
        <button
          class="service-btn"
          :class="{ active: serviceType === 'group' }"
          @click="serviceType = 'group'"
        >到店团购</button>
      </div>

      <!-- 筛选选项区 -->
      <div class="filter-options" v-if="serviceType === 'takeout'">
        <button class="filter-btn">距离</button>
        <button class="filter-btn">高返现</button>
        <button class="filter-btn">无需反馈</button>
        <button class="filter-btn">大牌</button>
        <button class="filter-btn">筛选</button>
        <button class="filter-btn">只看可抢</button>
      </div>
      <div class="filter-options" v-if="serviceType === 'group'">
        <button class="filter-btn">距离</button>
        <button class="filter-btn">高返现</button>
        <button class="filter-btn">无需反馈</button>
        <button class="filter-btn">大牌</button>
        <button class="filter-btn">筛选</button>
        <button class="filter-btn">只看可抢</button>
      </div>

      <!-- 商家列表区 -->
      <div class="shop-list" v-if="serviceType === 'takeout'" id="order">
        <div class="shop-card">外卖商家1信息</div>
        <div class="shop-card">外卖商家2信息</div>
        <div class="shop-card">外卖商家3信息</div>
      </div>
      <div class="shop-list" v-if="serviceType === 'group'">
        <div class="shop-card">团购商家1信息</div>
        <div class="shop-card">团购商家2信息</div>
        <div class="shop-card">团购商家3信息</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data () {
    return {
      images: [
        require('@/assets/banner1.png'),
        require('@/assets/banner2.png'),
        require('@/assets/banner3.png'),
        require('@/assets/banner1.png'), // 測試多圖
        require('@/assets/banner2.png'),
        require('@/assets/banner3.png')
      ],
      swiperOption: {
        effect: 'coverflow',
        grabCursor: true,
        centeredSlides: true,
        slidesPerView: 'auto', // 支持多圖
        spaceBetween: 40, // 增加間距
        initialSlide: 0,
        autoplay: {
          delay: 2500,
          disableOnInteraction: false
        },
        coverflowEffect: {
          rotate: 0,
          stretch: 60, // 拉伸更大
          depth: 200, // 深度更大
          modifier: 1.2, // 視覺更立體
          slideShadows: true
        },
        loop: true,
        pagination: {
          el: '.swiper-pagination'
        }
      },
      serviceType: 'takeout',
      activeIdx: 0,
      quickBtns: [
        { key: 'meituan', text: '美团领券', icon: 'https://img.icons8.com/color/48/000000/taobao.png', bigImg: 'https://img.icons8.com/color/144/000000/taobao.png', desc: '美团外卖专属优惠券，点外卖更省钱！' },
        { key: 'eleme', text: '饿了么领券', icon: 'https://img.icons8.com/color/48/000000/taobao.png', bigImg: 'https://img.icons8.com/color/144/000000/taobao.png', desc: '饿了么外卖红包天天领，吃喝玩乐享不停。' },
        { key: 'jd', text: '京东领券', icon: 'https://img.icons8.com/color/48/000000/taobao.png', bigImg: 'https://img.icons8.com/color/144/000000/taobao.png', desc: '京东电商优惠券，购物返现，限时抢购。' },
        { key: 'taobao', text: '淘宝闪购', icon: 'https://img.icons8.com/color/48/000000/taobao.png', bigImg: 'https://img.icons8.com/color/144/000000/taobao.png', desc: '淘宝限时闪购券，低价好物等你来抢。' },
        { key: 'tmall', text: '天猫领券', icon: 'https://img.icons8.com/color/48/000000/taobao.png', bigImg: 'https://img.icons8.com/color/144/000000/taobao.png', desc: '天猫品牌补贴券，正品保障，省钱购物。' },
        { key: 'redpacket', text: '领取红包', icon: 'https://img.icons8.com/color/48/000000/taobao.png', bigImg: 'https://img.icons8.com/color/144/000000/taobao.png', desc: '淘宝红包天天领，购物更优惠。' }
      ],
      features: [
        {
          title: '邀请有奖',
          sub: '邀请好友注册，双方均可获得奖励',
          detail: '通过您的专属邀请链接邀请新用户注册，您和好友都能获得现金红包或会员奖励。',
          img: require('@/assets/invite.png'),
          link: '/invite',
          linkText: '查看邀请奖励详情'
        },
        {
          title: '购买会员',
          sub: '尊享更多专属权益',
          detail: '开通会员享受专属优惠、返现、优先客服等多重特权，助力省钱省心。',
          img: require('@/assets/vip.png'),
          link: '/vip',
          linkText: '了解会员权益'
        },
        {
          title: '官方补贴',
          sub: '平台官方限时补贴',
          detail: '参与官方补贴活动，享受限时大额优惠，买得多省得多。',
          img: require('@/assets/subsidy.png'),
          link: '/subsidy',
          linkText: '查看补贴活动'
        }
      ],
      // currentSlide: 0, // 不再需要自定義圓點高亮
    }
  },
  mounted() {
    // 監聽swiper切換事件，更新currentSlide
    // 無需監聽currentSlide
  },
  methods: {
    goTo(platform) {
      const urls = {
        meituan: 'https://h5.waimai.meituan.com/waimai/mindex/home',
        eleme: 'https://h5.ele.me/activities/',
        jd: 'https://passport.jd.com/new/login.aspx?ReturnUrl=https%3A%2F%2Fhome.jd.com%2Findex.html',
        taobao: 'https://www.taobao.com/',
        tmall: 'https://www.tmall.com/',
        redpacket: 'https://taoquan.taobao.com/'
      }
      window.open(urls[platform], '_blank')
    },
    onBannerClick(idx) {
      // 點擊圖片切換到該圖片
      if (this.$refs.mySwiper && this.$refs.mySwiper.swiper) {
        // 修正：swiper的realIndex和loop模式下slideTo的idx對應
        // 需用slideTo(idx+1)（因loop模式下第一張是複製的）
        this.$refs.mySwiper.swiper.slideToLoop(idx, 500, false);
      }
    },
    goFeatureLink(link) {
      // 跳轉到新頁面（可根據實際情況用router或window.open）
      if (link.startsWith('http')) {
        window.open(link, '_blank');
      } else {
        this.$router.push(link);
      }
    },
    scrollToAnchor(anchor) {
      // 平滑滚动到指定锚点
      this.$nextTick(() => {
        const el = document.getElementById(anchor);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    },
    // goToSlide(idx) {
    //   // 點擊圓點切換
    //   if (this.$refs.mySwiper && this.$refs.mySwiper.swiper) {
    //     this.$refs.mySwiper.swiper.slideToLoop(idx);
    //   }
    // }
  }
}
</script>

<style scoped>
/* 背景装饰（随页面滚动） */
.index-bg-decor {
  position: relative;
  min-height: 100vh;
  background: #f8fafc;
  overflow-x: hidden;
}
/* 让背景色块随内容滚动（非fixed） */
.bg-decor-shape {
  position: absolute;
  pointer-events: none;
  z-index: 0;
  will-change: transform, opacity;
  transition: opacity 0.3s;
}
.bg-decor-blue {
  left: -180px;
  top: -120px;
  width: 520px;
  height: 520px;
  background: radial-gradient(circle at 60% 40%, #e6f7ff 70%, #bae7ff 100%, transparent 100%);
  border-radius: 50%;
  opacity: 0.85;
  filter: blur(2px);
}
.bg-decor-yellow {
  right: -160px;
  top: 320px;
  width: 420px;
  height: 420px;
  background: radial-gradient(circle at 40% 60%, #fffbe6 70%, #ffe58f 100%, transparent 100%);
  border-radius: 50%;
  opacity: 0.7;
  filter: blur(2px);
}
/* 新增下方装饰色块 */
.bg-decor-pink {
  left: 10vw;
  bottom: -180px;
  width: 340px;
  height: 340px;
  background: radial-gradient(circle at 60% 60%, #fff0f6 70%, #ffadd2 100%, transparent 100%);
  border-radius: 50%;
  opacity: 0.6;
  filter: blur(2px);
}
.bg-decor-green {
  right: 8vw;
  bottom: -120px;
  width: 280px;
  height: 280px;
  background: radial-gradient(circle at 40% 60%, #f6ffed 70%, #b7eb8f 100%, transparent 100%);
  border-radius: 50%;
  opacity: 0.5;
  filter: blur(2px);
}
/* 中间区域装饰色块 */
.bg-decor-cyan {
  left: 38vw;
  top: 48vh;
  width: 180px;
  height: 180px;
  background: radial-gradient(circle at 60% 60%, #e6fffb 70%, #87e8de 100%, transparent 100%);
  border-radius: 50%;
  opacity: 0.45;
  filter: blur(1.5px);
}
.bg-decor-orange {
  right: 32vw;
  top: 62vh;
  width: 120px;
  height: 120px;
  background: radial-gradient(circle at 40% 60%, #fff7e6 70%, #ffd591 100%, transparent 100%);
  border-radius: 50%;
  opacity: 0.38;
  filter: blur(1.5px);
}
.index-container {
  position: relative;
  z-index: 1;
}
.my-swiper {
  width: 1200px;
  max-width: 100vw;
  margin: 0 auto 48px auto;
}
.my-swiper >>> .swiper-slide {
  width: 340px !important; /* 固定每張卡片寬度，適合多圖 */
  border-radius: 24px;
  overflow: hidden;
}
.banner-img {
  width: 100%;
  border-radius: 24px;
  box-shadow: 0 6px 24px rgba(0,0,0,0.12);
}
.slide-fade-enter-active, .slide-fade-leave-active {
  transition: all 0.4s cubic-bezier(.55,0,.1,1);
  width: 100%;
}
.slide-fade-enter {
  opacity: 0;
  transform: translateX(60px);
}
.slide-fade-leave-to {
  opacity: 0;
  transform: translateX(-60px);
}
.timeline-card-wrap {
  width: 800px;
  margin: 0 auto 48px auto;
  display: flex;
  justify-content: center;
  position: relative;
  height: 120px;
  box-sizing: border-box;
  overflow: hidden;
}
.timeline-card {
  display: flex;
  flex-direction: row;
  align-items: center;
  background: #fff;
  border-radius: 24px;
  box-shadow: 0 6px 24px rgba(0,0,0,0.10);
  padding: 0 40px 0 0;
  min-height: 120px;
  min-width: 500px;
  max-width: 800px;
  width: 100%;
  margin-bottom: 24px;
  box-sizing: border-box;
}
.timeline-card-img {
  width: 130px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 24px 0 0 24px;
  overflow: hidden;
  background: #f5f5f5;
  margin-right: 32px;
}
.timeline-card-img img {
  width: 90px;
  height: 90px;
  object-fit: contain;
}
.timeline-card-desc {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: 120px;
  overflow: hidden;
}
.timeline-card-title {
  font-size: 26px;
  font-weight: bold;
  color: #222;
  margin-bottom: 10px;
}
.timeline-card-detail {
  font-size: 18px;
  color: #666;
}
.timeline-bar {
  position: relative;
  width: 900px;
  margin: 60px auto 48px auto;
  height: 120px;
}
.timeline-line {
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 4px;
  background: #f0f0f0;
  z-index: 1;
  border-radius: 2px;
}
.timeline-nodes {
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  z-index: 2;
  height: 120px;
}
.timeline-node {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: transform 0.2s;
  background: #fff;
  border-radius: 50%;
  padding: 8px;
  box-shadow: 0 2px 8px rgba(250,173,20,0.08);
}
.timeline-node:hover {
  transform: scale(1.15);
  background: #fffbe6;
}
.timeline-icon {
  width: 40px;
  height: 40px;
  margin-bottom: 6px;
}
.timeline-text {
  font-size: 14px;
  color: #d48806;
  font-weight: 500;
  text-align: center;
}
.quick-entry-desc {
  text-align: left;
  font-size: 18px;
  color: #faad14;
  margin-bottom: 10px;
  font-weight: 500;
  margin-left: 0;
}
.banner-col {
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-width: 260px;
  margin: 0 auto;
}
.invite-banner img, .vip-banner img, .subsidy-banner img {
  width: 100%;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}
.service-type {
  display: flex;
  justify-content: center;
  gap: 60px;
  margin: 60px 0 24px 0;
  font-size: 20px;
}
.service-btn {
  padding: 10px 38px;
  border-radius: 24px;
  border: none;
  background: #f7f7fa;
  color: #222;
  font-size: 22px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s, color 0.2s, box-shadow 0.2s;
  box-shadow: 0 2px 8px rgba(255,77,79,0.03);
  letter-spacing: 1px;
}
.service-btn.active {
  background: #ff4d4f;
  color: #fff;
  box-shadow: 0 4px 16px rgba(255,77,79,0.10);
}
.filter-options {
  display: flex;
  justify-content: center;
  gap: 32px;
  margin-bottom: 40px;
}
.filter-btn {
  padding: 12px 32px;
  border-radius: 16px;
  background: #f7f7fa;
  border: none;
  color: #ff4d4f;
  font-size: 18px;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
  font-weight: 500;
}
.filter-btn:hover {
  background: #fff1b8;
  color: #ff4d4f;
}
.shop-list {
  width: 900px;
  margin: 0 auto 48px auto;
  display: flex;
  flex-direction: column;
  gap: 32px;
}
.shop-card {
  background: #fff;
  border-radius: 18px;
  box-shadow: 0 4px 18px rgba(0,0,0,0.06);
  padding: 32px 40px;
  font-size: 22px;
}
.feature-section {
  width: 100%;
  max-width: 1200px;
  margin: 80px auto 0 auto;
  display: flex;
  flex-direction: column;
  gap: 80px;
}
/* feature卡片区域独立背景装饰 */
.feature-card-wrap {
  position: relative;
}
.feature-bg {
  position: absolute;
  z-index: 0;
  border-radius: 50%;
  pointer-events: none;
}
.feature-bg-invite {
  left: -80px;
  top: 40px;
  width: 220px;
  height: 220px;
  background: radial-gradient(circle at 60% 40%, #e6f7ff 70%, #bae7ff 100%, transparent 100%);
  opacity: 0.38;
  filter: blur(1.5px);
}
.feature-bg-vip {
  right: -60px;
  top: 60px;
  width: 180px;
  height: 180px;
  background: radial-gradient(circle at 40% 60%, #fffbe6 70%, #ffe58f 100%, transparent 100%);
  opacity: 0.32;
  filter: blur(1.5px);
}
.feature-bg-subsidy {
  left: 50%;
  bottom: -60px;
  transform: translateX(-50%);
  width: 160px;
  height: 160px;
  background: radial-gradient(circle at 50% 60%, #f6ffed 70%, #b7eb8f 100%, transparent 100%);
  opacity: 0.28;
  filter: blur(1.5px);
}
.feature-card {
  display: flex;
  align-items: center; /* 垂直居中 */
  background: #fff;
  border-radius: 32px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.10);
  overflow: hidden;
  min-height: 320px;
  justify-content: center;
}
.feature-card.reverse {
  flex-direction: row-reverse;
}
.feature-img {
  flex: 1;
  min-width: 320px;
  max-width: 400px;
  height: 320px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 24px;
  overflow: hidden;
}
.feature-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 24px;
}
.feature-desc {
  flex: 1;
  padding: 60px 64px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.feature-title {
  font-size: 40px;
  font-weight: bold;
  color: #222;
  margin-bottom: 24px;
}
.feature-sub {
  font-size: 24px;
  color: #888;
  margin-bottom: 18px;
}
.feature-detail {
  font-size: 18px;
  color: #444;
  line-height: 1.8;
}
.feature-link-row {
  display: flex;
  align-items: center;
  margin-top: 18px;
  font-size: 18px;
  color: #ff4d4f;
  cursor: pointer;
  font-weight: 500;
  transition: color 0.2s;
}
.feature-link-row:hover .feature-link-text {
  color: #d4380d;
}
.feature-link-arrow {
  margin-left: 8px;
  font-size: 22px;
  transition: transform 0.2s;
}
.feature-link-row:hover .feature-link-arrow {
  transform: translateX(4px);
}
/* .custom-pagination {
  display: flex;
  justify-content: center;
  margin-top: 16px;
}
.dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #eee;
  margin: 0 6px;
  cursor: pointer;
  transition: background 0.2s;
}
.dot.active {
  background: #ff4d4f;
} */
/* 左侧竖向锚点导航栏样式 */
.anchor-navbar-vertical {
  position: fixed;
  top: 50%;
  left: 32px;
  transform: translateY(-50%);
  z-index: 20;
  background: #fff;
  border-radius: 18px;
  box-shadow: 0 2px 16px rgba(0,0,0,0.08);
  padding: 18px 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 108px;
  align-items: center;
 }
.anchor-item-vertical {
  font-size: 16px;
  color: #ff4d4f;
  background: transparent;
  border-radius: 12px;
  padding: 8px 18px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.18s, color 0.18s;
  text-align: center;
  width: 100%;
 }
.anchor-item-vertical:hover {
  background: #fff1b8;
  color: #d4380d;
 }
</style>