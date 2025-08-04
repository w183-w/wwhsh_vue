// =========================
// 首页主页面（Index.vue）
// =========================
<template>
  <!-- 页面整体装饰与容器 -->
  <div class="index-bg-decor">
    <div class="index-container">

      <!-- ========================= -->
      <!-- 左侧竖向锚点导航栏（快速跳转各区块） -->
      <!-- ========================= -->
      <div class="anchor-navbar-vertical">
        <div class="anchor-item-vertical" @click="scrollToAnchor('coupon')">去领券</div>
        <div class="anchor-item-vertical" @click="scrollToAnchor('invite')">去邀请</div>
        <div class="anchor-item-vertical" @click="scrollToAnchor('vip')">购买会员</div>
        <div class="anchor-item-vertical" @click="scrollToAnchor('subsidy')">官方补贴</div>
        <div class="anchor-item-vertical" @click="scrollToAnchor('order')">去下单</div>
      </div>
      <!-- ========================= -->
      <!-- 轮播图区（Swiper 3D效果） -->
      <!-- ========================= -->
      <div class="swiper-container my-swiper" id="coupon">
        <swiper ref="mySwiper" :options="swiperOption">
          <swiper-slide v-for="(img, idx) in images" :key="idx" @click="onBannerClick(idx)">
            <img :src="img" class="banner-img" />
          </swiper-slide>
          <div class="swiper-pagination" slot="pagination"></div>
        </swiper>
      </div>
      <!-- ========================= -->
      <!-- 时间轴卡片区（平台特色入口） -->
      <!-- ========================= -->
      <div class="timeline-card-wrap">
        <transition name="fade" mode="out-in">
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
      <!-- ========================= -->
      <!-- 时间轴快捷入口区（各平台） -->
      <!-- ========================= -->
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
      <!-- ========================= -->
      <!-- 功能卡片区（邀请/会员/补贴） -->
      <!-- ========================= -->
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
      <!-- ========================= -->
      <!-- 服务类型切换区（外卖/团购） -->
      <!-- ========================= -->
      <div class="service-type">
        <button
          class="service-btn"
          :class="{ active: selectedServiceType === '外卖上门' }"
          @click="selectServiceType('外卖上门')"
        >外卖上门</button>
        <button
          class="service-btn"
          :class="{ active: selectedServiceType === '到店团购' }"
          @click="selectServiceType('到店团购')"
        >到店团购</button>
        <button
          class="service-btn"
          :class="{ active: selectedServiceType === '' }"
          @click="selectServiceType('')"
        >全部</button>
      </div>
      <!-- ========================= -->
      <!-- 筛选栏（排序/高返现/大牌等） -->
      <!-- ========================= -->
      <div class="filter-bar">
        <div class="filter-select" @click="showSortDropdown = !showSortDropdown">
          {{ sortTypeLabel }}
          <span class="arrow-down"></span>
          <div v-if="showSortDropdown" class="dropdown-menu">
            <div class="dropdown-item" v-for="item in sortTypes" :key="item.value" @click.stop="selectSortType(item.value)">
              {{ item.label }}
            </div>
          </div>
        </div>
        <button class="filter-btn" :class="{active: filters.highRebate}" @click="toggleFilter('highRebate')">高返现</button>
        <button class="filter-btn" :class="{active: filters.noFeedback}" @click="toggleFilter('noFeedback')">无需反馈</button>
        <button class="filter-btn" :class="{active: filters.brand}" @click="toggleFilter('brand')">大牌</button>
        <button class="filter-btn" @click="showFilterPanel = true">
          筛选 <span class="icon-filter"></span>
        </button>
        <label class="switch-label">
          <input type="checkbox" v-model="filters.onlyAvailable" />
          <span class="switch-slider"></span>
          <span class="switch-text">只看可抢</span>
        </label>
      </div>
      <!-- ========================= -->
      <!-- 服务类型筛选 -->
      <!-- ========================= -->
      <!-- 已删除 -->
      <!-- ========================= -->
      <!-- 大筛选弹窗（多条件多选） -->
      <!-- ========================= -->
      <div v-if="showFilterPanel" class="filter-panel-mask" @click.self="showFilterPanel = false">
        <div class="filter-panel">
          <!-- 品类筛选 -->
          <div class="filter-section">
            <div class="filter-title">品类</div>
            <div class="filter-group">
              <button v-for="item in categories" :key="item" class="filter-chip" :class="{selected: selectedCategories.includes(item)}" @click="toggleCategory(item)">
                {{ item }}
              </button>
            </div>
          </div>
          <!-- 平台筛选 -->
          <div class="filter-section">
            <div class="filter-title">平台</div>
            <div class="filter-group">
              <button v-for="item in platforms" :key="item" class="filter-chip" :class="{selected: selectedPlatforms.includes(item)}" @click="togglePlatform(item)">
                {{ item }}
              </button>
            </div>
          </div>
          <!-- 活动类型筛选 -->
          <div class="filter-section">
            <div class="filter-title">活动类型</div>
            <div class="filter-group">
              <button v-for="item in activityTypes" :key="item" class="filter-chip" :class="{selected: selectedActivityTypes.includes(item)}" @click="toggleActivityType(item)">
                {{ item }}
              </button>
            </div>
          </div>
          <!-- 距离筛选 -->
          <div class="filter-section">
            <div class="filter-title">距离</div>
            <div v-if="!hasUserLocation" class="location-tip">
              <span class="tip-text">请先设置您的位置以使用距离筛选</span>
              <button class="set-location-btn" @click="goToLocationSetting">设置位置</button>
            </div>
            <div v-else class="filter-group">
              <button v-for="item in distances" :key="item" class="filter-chip" :class="{selected: selectedDistance === item}" @click="selectDistance(item)">
                {{ item }}
              </button>
            </div>
          </div>
          <div class="filter-panel-footer">
            <button class="filter-reset-btn" @click="resetFilterPanel">重置</button>
            <button class="filter-confirm-btn" @click="applyFilterPanel">完成</button>
          </div>
        </div>
      </div>
      <!-- 商家列表区（只显示一块，根据顶部按钮切换内容） -->
      <div class="shop-list" id="order">
        <div v-if="finalFilteredShops.length === 0" class="empty-state">
          <p>暂无店铺</p>
        </div>
        <div v-else class="media-shop-list">
          <div v-for="shop in finalFilteredShops" :key="shop.id" class="media-shop-card">
            <div class="media-shop-image">
              <img v-if="shop.imageUrl" :src="getImageUrl(shop.imageUrl)" :alt="shop.name" @error="handleImageError">
              <div v-else class="no-image">暂无图片</div>
            </div>
            <div class="media-shop-info">
              <h4>{{ shop.name }}</h4>
              <p class="description">{{ shop.description || '暂无描述' }}</p>
              <div class="shop-details">
                <span>平台：{{ shop.platform }}</span>
                <span>名额：{{ shop.quota }}</span>
                <span>返现规则：{{ shop.rebateRule }}</span>
                <span>反馈要求：{{ shop.needFeedback ? '需要' : '不需要' }}</span>
                <span v-if="shop.address">地址：{{ shop.address }}</span>
                <div class="distance-action-row">
                  <span v-if="shop.distance" class="distance-info">距离：{{ shop.distance }}</span>
                  <button class="join-activity-btn" @click="joinActivity(shop)">
                    参加活动
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- 所有店铺展示区 -->
      <!-- 已删除 -->
      <div class="address-manage-entry">
        <button @click="showAddressDialog = true">管理收货地址</button>
      </div>
      <address-dialog v-if="showAddressDialog" @close="showAddressDialog = false" />
    </div>
  </div>
</template>

// =========================
// 组件逻辑与数据
// =========================
<script>
import AddressDialog from '../components/AddressDialog.vue';
export default {
  // 首页页面组件
  components: {
    AddressDialog,
  },
  data() {
    return {
      // 轮播图图片列表
      images: [
        require('@/assets/banner1.png'),
        require('@/assets/banner2.png'),
        require('@/assets/banner3.png'),
        require('@/assets/banner1.png'), // 测试多图
        require('@/assets/banner2.png'),
        require('@/assets/banner3.png')
      ],
      // Swiper 轮播配置
      swiperOption: {
        effect: 'coverflow', // 3D效果
        grabCursor: true, // 鼠标手势
        centeredSlides: true, // 居中显示
        slidesPerView: 'auto', // 支持多图
        spaceBetween: 40, // 增加间距
        initialSlide: 0,
        autoplay: {
          delay: 2500,
          disableOnInteraction: false
        },
        coverflowEffect: {
          rotate: 0,
          stretch: 60, // 拉伸更大
          depth: 200, // 深度更大
          modifier: 1.2, // 视觉更立体
          slideShadows: true
        },
        loop: true,
        pagination: {
          el: '.swiper-pagination'
        }
      },
      // 服务类型，外卖/团购切换
      selectedServiceType: '', // 服务类型筛选
      // 时间轴当前高亮索引
      activeIdx: 0,
      // 快捷入口按钮数据
      quickBtns: [
        { key: 'meituan', text: '美团领券', icon: 'https://img.icons8.com/color/48/000000/taobao.png', bigImg: 'https://img.icons8.com/color/144/000000/taobao.png', desc: '美团外卖专属优惠券，点外卖更省钱！' },
        { key: 'eleme', text: '饿了么领券', icon: 'https://img.icons8.com/color/48/000000/taobao.png', bigImg: 'https://img.icons8.com/color/144/000000/taobao.png', desc: '饿了么外卖红包天天领，吃喝玩乐享不停。' },
        { key: 'jd', text: '京东领券', icon: 'https://img.icons8.com/color/48/000000/taobao.png', bigImg: 'https://img.icons8.com/color/144/000000/taobao.png', desc: '京东电商优惠券，购物返现，限时抢购。' },
        { key: 'taobao', text: '淘宝闪购', icon: 'https://img.icons8.com/color/48/000000/taobao.png', bigImg: 'https://img.icons8.com/color/144/000000/taobao.png', desc: '淘宝限时闪购券，低价好物等你来抢。' },
        { key: 'tmall', text: '天猫领券', icon: 'https://img.icons8.com/color/48/000000/taobao.png', bigImg: 'https://img.icons8.com/color/144/000000/taobao.png', desc: '天猫品牌补贴券，正品保障，省钱购物。' },
        { key: 'redpacket', text: '领取红包', icon: 'https://img.icons8.com/color/48/000000/taobao.png', bigImg: 'https://img.icons8.com/color/144/000000/taobao.png', desc: '淘宝红包天天领，购物更优惠。' }
      ],
      // 功能卡片区数据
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
      // 筛选相关数据
      showSortDropdown: false, // 是否显示排序下拉
      sortType: 'default', // 当前排序类型
      sortTypes: [
        { label: '默认排序', value: 'default' },
        { label: '距离优先', value: 'distance' },
        { label: '返利优先', value: 'rebate' }
      ],
      filters: {
        highRebate: false, // 高返现
        noFeedback: false, // 无需反馈
        brand: false, // 大牌
        onlyAvailable: false // 只看可抢
      },
      showFilterPanel: false, // 是否显示大筛选弹窗
      categories: ['餐饮', '零售', '服务', '娱乐', '生活服务', '其他'], // 品类
      selectedCategories: [], // 已选品类
      platforms: ['美团', '饿了么', '抖音', '京东', '淘宝闪购'], // 平台
      selectedPlatforms: [], // 已选平台
      activityTypes: ['汪汪霸王餐', '美团试吃官', '饿了么美食探'], // 活动类型
      selectedActivityTypes: [], // 已选活动类型
      distances: ['1km内', '2km内', '3km内', '5km内', '5km以上'], // 距离
      selectedDistance: '', // 已选距离
      allShops: [],
      finalFilteredShops: [], // 最终筛选后的店铺（包含距离筛选）
      lastLocationKey: '', // 上次的位置键值，用于检测地址变化
      showAddressDialog: false,
      distanceCache: new Map(), // 添加距离缓存
    }
  },
  // =========================
  // 计算属性
  // =========================
  computed: {
    // 当前排序类型的显示文本
    sortTypeLabel() {
      const found = this.sortTypes.find(i => i.value === this.sortType);
      return found ? found.label : '排序';
    },
    // 多条件筛选后的店铺列表
    filteredShops() {
      return this.allShops.filter(shop => {
        // 平台筛选
        if (this.selectedPlatforms.length && !this.selectedPlatforms.includes(shop.platform)) return false;
        // 类型多选
        if (this.selectedCategories.length) {
          const shopTypes = (shop.types || '').split(',');
          if (!this.selectedCategories.some(type => shopTypes.includes(type))) return false;
        }
        // 活动类型多选
        if (this.selectedActivityTypes.length && !this.selectedActivityTypes.includes(shop.activityType)) return false;
        // 服务类型
        if (this.selectedServiceType && shop.serviceType !== this.selectedServiceType) return false;
        // 高返现
        if (this.filters.highRebate && !shop.highRebate) return false;
        // 大牌
        if (this.filters.brand && !shop.bigBrand) return false;
        // 无需反馈
        if (this.filters.noFeedback && shop.needFeedback) return false;
        // 只看可抢（余量大于0）
        if (this.filters.onlyAvailable && (!shop.quota || shop.quota <= 0)) return false;
        // 距离筛选（暂时禁用，因为需要异步获取位置）
        // 距离筛选将在applyFilterPanel方法中处理
        return true;
      });
    },
    // 外卖店铺列表
    takeoutShops() {
      return this.filteredShops.filter(shop => shop.serviceType === '外卖上门');
    },
    // 团购店铺列表
    groupBuyShops() {
      return this.filteredShops.filter(shop => shop.serviceType === '到店团购');
    },
    
    // 检查用户是否有位置信息
    hasUserLocation() {
      const userLocation = localStorage.getItem('userLocation');
      if (!userLocation) return false;
      
      try {
        const locationData = JSON.parse(userLocation);
        return !!(locationData.latitude && locationData.longitude);
      } catch (error) {
        return false;
      }
    }
  },
  // =========================
  // 监听器
  // =========================
  watch: {
    // 监听"只看可抢"开关变化
    'filters.onlyAvailable': function(newVal, oldVal) {
      if (newVal !== oldVal) {
        this.applyFilterPanel();
      }
    }
  },
  // =========================
  // 生命周期钩子
  // =========================
  async   mounted() {
    // 这里可监听swiper事件等
    await this.loadAllShops()
    
    // 调试：检查当前位置信息
    console.log('=== 页面初始化调试信息 ===');
    const currentLocation = localStorage.getItem('currentLocation');
    const userLocation = localStorage.getItem('userLocation');
    console.log('localStorage中的currentLocation:', currentLocation);
    console.log('localStorage中的userLocation:', userLocation);
    
    // 初始化距离计算
    await this.applyFilterPanel()
    
    // 监听localStorage变化，实现实时推送
    this.setupShopUpdateListener()
    
    // 监听地址变化事件
    this.setupAddressChangeListener()
    
    // 监听商家名额更新事件
    this.setupQuotaUpdateListener()
    
    // 自动获取用户位置（已移到App.vue中）
    // this.getCurrentLocation()
  },
  
  // 组件销毁前清理
  beforeDestroy() {
    // 移除地址变化监听器
    window.removeEventListener('addressChanged', this.handleAddressChange);
    // 移除店铺更新监听器
    window.removeEventListener('shopsUpdated', this.handleShopsUpdate);
    console.log('事件监听器已移除');
  },
  
  // =========================
  // 主要方法
  // =========================
  methods: {
    // 跳转到平台对应链接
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
    // 轮播图点击切换到指定图片
    onBannerClick(idx) {
      if (this.$refs.mySwiper && this.$refs.mySwiper.swiper) {
        this.$refs.mySwiper.swiper.slideToLoop(idx, 500, false);
      }
    },
    // 跳转到功能卡片详情页
    goFeatureLink(link) {
      if (link.startsWith('http')) {
        window.open(link, '_blank');
      } else {
        this.$router.push(link);
      }
    },
    // 平滑滚动到指定锚点
    scrollToAnchor(anchor) {
      this.$nextTick(() => {
        const el = document.getElementById(anchor);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    },
    // 选择排序类型
    selectSortType(val) {
      this.sortType = val;
      this.showSortDropdown = false;
      this.applyFilterPanel(); // 点击后立即触发筛选更新
    },
    // 切换筛选项
    toggleFilter(key) {
      this.filters[key] = !this.filters[key];
      this.applyFilterPanel(); // 点击后立即触发筛选更新
    },
    // 多选品类
    toggleCategory(item) {
      const idx = this.selectedCategories.indexOf(item);
      if (idx > -1) this.selectedCategories.splice(idx, 1);
      else this.selectedCategories.push(item);
    },
    // 多选平台
    togglePlatform(item) {
      const idx = this.selectedPlatforms.indexOf(item);
      if (idx > -1) this.selectedPlatforms.splice(idx, 1);
      else this.selectedPlatforms.push(item);
    },
    // 多选活动类型
    toggleActivityType(item) {
      const idx = this.selectedActivityTypes.indexOf(item);
      if (idx > -1) this.selectedActivityTypes.splice(idx, 1);
      else this.selectedActivityTypes.push(item);
    },
    // 单选距离
    selectDistance(item) {
      this.selectedDistance = item;
      this.applyFilterPanel(); // 点击后立即触发筛选更新
    },
    // 重置筛选弹窗
    resetFilterPanel() {
      this.selectedCategories = [];
      this.selectedPlatforms = [];
      this.selectedActivityTypes = [];
      this.selectedDistance = '';
    },
    // 应用筛选条件
    async applyFilterPanel() {
      this.showFilterPanel = false;
      
      // 获取当前选择的位置
      const currentLocation = this.getCurrentSelectedLocation();
      console.log('applyFilterPanel - 当前选择的位置:', currentLocation);
      
      // 重新应用所有筛选条件
      let shops = this.allShops.filter(shop => {
        // 平台筛选
        if (this.selectedPlatforms.length && !this.selectedPlatforms.includes(shop.platform)) return false;
        // 类型多选
        if (this.selectedCategories.length) {
          const shopTypes = (shop.types || '').split(',');
          if (!this.selectedCategories.some(type => shopTypes.includes(type))) return false;
        }
        // 活动类型多选
        if (this.selectedActivityTypes.length && !this.selectedActivityTypes.includes(shop.activityType)) return false;
        // 服务类型
        if (this.selectedServiceType && shop.serviceType !== this.selectedServiceType) return false;
        // 高返现
        if (this.filters.highRebate && !shop.highRebate) return false;
        // 大牌
        if (this.filters.brand && !shop.bigBrand) return false;
        // 无需反馈
        if (this.filters.noFeedback && shop.needFeedback) return false;
        // 只看可抢（余量大于0）
        if (this.filters.onlyAvailable && (!shop.quota || shop.quota <= 0)) return false;
        
        return true;
      });
      
      // 距离计算和筛选
      if (currentLocation && currentLocation.address) {
        console.log('开始计算距离，用户地址:', currentLocation.address);
        const shopsWithDistance = [];
        
        for (const shop of shops) {
          if (shop.address) {
            console.log(`计算店铺 ${shop.name} 的距离，店铺地址: ${shop.address}`);
            // 只使用高德API计算距离
            const distance = await this.calculateDistanceWithAddress(currentLocation.address, shop.address);
            
            if (distance !== null) {
              // 设置店铺距离显示
              if (distance < 1) {
                shop.distance = `${(distance * 1000).toFixed(0)}m`;
              } else {
                shop.distance = `${distance.toFixed(1)}km`;
              }
              console.log(`店铺 ${shop.name} 距离计算完成: ${shop.distance}`);
              
              // 距离筛选
              let shouldInclude = true;
              if (this.selectedDistance) {
                if (this.selectedDistance.includes('km内')) {
                  const maxDistance = parseInt(this.selectedDistance.replace('km内', ''));
                  if (distance > maxDistance) shouldInclude = false;
                } else if (this.selectedDistance.includes('km以上')) {
                  const minDistance = parseInt(this.selectedDistance.replace('km以上', ''));
                  if (distance < minDistance) shouldInclude = false;
                }
              }
              
              if (shouldInclude) {
                shopsWithDistance.push(shop);
              }
            } else {
              // 如果高德API计算失败，显示距离计算中
              shop.distance = '距离计算中...';
              shopsWithDistance.push(shop);
            }
          } else {
            // 如果店铺没有地址，显示距离计算中
            shop.distance = '距离计算中...';
            shopsWithDistance.push(shop);
          }
        }
        
        shops = shopsWithDistance;
      }
      
      // 排序
      if (this.sortType === 'distance' && currentLocation && currentLocation.address) {
        shops = shops.slice().sort((a, b) => {
          // 提取距离数值进行排序
          const getDistanceNum = (distanceStr) => {
            if (!distanceStr || distanceStr === '距离计算中...') return Infinity;
            if (distanceStr.includes('m')) {
              return parseFloat(distanceStr.replace('m', '')) / 1000;
            } else if (distanceStr.includes('km')) {
              return parseFloat(distanceStr.replace('km', ''));
            }
            return Infinity;
          };
          
          const distanceA = getDistanceNum(a.distance);
          const distanceB = getDistanceNum(b.distance);
          return distanceA - distanceB;
        });
      } else if (this.sortType === 'rebate') {
        shops = shops.slice().sort((a, b) => {
          // 返现规则字段可能是百分比或金额，简单处理
          const getNum = v => {
            if (!v) return 0;
            if (v.includes('%')) return parseFloat(v);
            return parseFloat(v.replace(/[^\d.]/g, ''));
          };
          return getNum(b.rebateRule) - getNum(a.rebateRule);
        });
      }
      
      this.finalFilteredShops = shops;
      console.log('筛选完成，最终店铺数量:', this.finalFilteredShops.length);
    },
    async loadAllShops() {
      try {
        // 从API加载最新数据，不使用localStorage缓存
        const response = await fetch('http://localhost:8000/api/shop/all')
        if (response.ok) {
          const result = await response.json()
          this.allShops = result.data || []
          // 保存到localStorage作为备份
          localStorage.setItem('allShops', JSON.stringify(this.allShops));
          // 初始化finalFilteredShops
          this.finalFilteredShops = [...this.allShops]
          console.log('✅ 从数据库加载店铺数据成功，共', this.allShops.length, '个店铺');
        } else {
          console.log('后端服务不可用，尝试从localStorage加载备份数据');
          // 如果API不可用，尝试从localStorage加载备份数据
          const savedShops = localStorage.getItem('allShops');
          if (savedShops) {
            this.allShops = JSON.parse(savedShops);
            this.finalFilteredShops = [...this.allShops];
            console.log('⚠️ 使用localStorage备份数据，共', this.allShops.length, '个店铺');
          } else {
            this.allShops = []
            this.finalFilteredShops = []
            console.log('❌ 无法加载店铺数据');
          }
        }
      } catch (e) {
        console.log('加载店铺数据失败，尝试从localStorage加载备份数据:', e);
        // 如果API调用失败，尝试从localStorage加载备份数据
        const savedShops = localStorage.getItem('allShops');
        if (savedShops) {
          this.allShops = JSON.parse(savedShops);
          this.finalFilteredShops = [...this.allShops];
          console.log('⚠️ 使用localStorage备份数据，共', this.allShops.length, '个店铺');
        } else {
          this.allShops = []
          this.finalFilteredShops = []
          console.log('❌ 无法加载店铺数据');
        }
      }
    },
    
    // 设置店铺更新监听器
    setupShopUpdateListener() {
      // 监听店铺数据更新事件
      window.addEventListener('shopsUpdated', this.handleShopsUpdate);
    },
    
    // 处理店铺数据更新事件
    handleShopsUpdate() {
      console.log('收到店铺数据更新事件，重新加载店铺数据');
      this.loadAllShops();
    },
    
    // 强制刷新店铺数据
    async forceRefreshShops() {
      console.log('强制刷新店铺数据');
      // 清除localStorage缓存
      localStorage.removeItem('allShops');
      // 重新加载数据
      await this.loadAllShops();
    },
    
    getImageUrl(url) {
      if (!url) {
        return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjVmNWY1Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuekuuS+i+WbvueJhzwvdGV4dD48L3N2Zz4=';
      }
      if (url.startsWith('http://') || url.startsWith('https://')) {
        return url
      }
      if (url.startsWith('/')) {
        return `http://localhost:8000${url}`
      }
      return `http://localhost:8000/${url}`
    },
    handleImageError(event) {
      event.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjVmNWY1Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuekuuS+i+WbvueJhzwvdGV4dD48L3N2Zz4=';
      event.target.onerror = null
    },


    
    // 简单的距离计算方法
    calculateDistance(lat1, lon1, lat2, lon2) {
      const R = 6371; // 地球半径，单位公里
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLon = (lon2 - lon1) * Math.PI / 180;
      
      const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);
      
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distance = R * c; // 距离，单位公里
      return distance;
    },
    
    // 使用高德API计算距离
    async calculateDistanceWithAddress(userAddress, shopAddress) {
      try {
        console.log('使用高德API计算距离:', userAddress, '->', shopAddress);
        
        const cacheKey = `${userAddress}-${shopAddress}`;
        if (this.distanceCache.has(cacheKey)) {
          console.log(`从缓存加载距离: ${cacheKey}`);
          return this.distanceCache.get(cacheKey);
        }

        // 添加重试机制
        const maxRetries = 3;
        let lastError = null;
        
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
          try {
            console.log(`距离计算尝试 ${attempt}/${maxRetries}`);
            
            const response = await fetch('http://localhost:8000/api/location/calculate-distance-by-address', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                address1: userAddress,
                address2: shopAddress
              })
            });
            
            if (response.ok) {
              const result = await response.json();
              console.log('距离计算API响应:', result);
              
              if (result.success) {
                console.log(`距离计算成功: ${result.distance}km`);
                this.distanceCache.set(cacheKey, result.distance);
                return result.distance;
              } else {
                console.error(`距离计算失败: ${result.message}`);
                lastError = result.message;
                
                // 如果是并发限制错误，等待后重试
                if (result.message && result.message.includes('CUQPS_HAS_EXCEEDED_THE_LIMIT')) {
                  if (attempt < maxRetries) {
                    const delay = 1000 * attempt; // 递增延迟
                    console.log(`遇到并发限制，等待 ${delay}ms 后重试...`);
                    await new Promise(resolve => setTimeout(resolve, delay));
                    continue;
                  }
                }
                
                // 其他错误不重试
                break;
              }
            } else {
              const errorText = await response.text();
              console.error(`距离计算API错误 (${response.status}):`, errorText);
              lastError = `HTTP ${response.status}: ${errorText}`;
              
              if (attempt < maxRetries) {
                const delay = 500 * attempt;
                console.log(`HTTP错误，等待 ${delay}ms 后重试...`);
                await new Promise(resolve => setTimeout(resolve, delay));
                continue;
              }
            }
          } catch (error) {
            console.error(`距离计算异常 (尝试 ${attempt}/${maxRetries}):`, error);
            lastError = error.message;
            
            if (attempt < maxRetries) {
              const delay = 500 * attempt;
              console.log(`异常错误，等待 ${delay}ms 后重试...`);
              await new Promise(resolve => setTimeout(resolve, delay));
              continue;
            }
          }
        }
        
        // 所有重试都失败了
        console.error('距离计算最终失败:', lastError);
        this.distanceCache.set(cacheKey, null);
        return null;
        
      } catch (error) {
        console.error('距离计算异常:', error);
        const cacheKey = `${userAddress}-${shopAddress}`;
        this.distanceCache.set(cacheKey, null);
        return null;
      }
    },
    
    // 跳转到位置设置
    goToLocationSetting() {
      this.showFilterPanel = false;
      // 触发App.vue中的位置选择模态框
      window.dispatchEvent(new CustomEvent('openLocationModal'));
    },
    
    // 获取当前选择的地址位置信息
    getCurrentSelectedLocation() {
      try {
        // 优先从localStorage获取当前选择的位置
        const currentLocation = localStorage.getItem('currentLocation');
        if (currentLocation) {
          const locationData = JSON.parse(currentLocation);
          console.log('获取到当前选择的位置:', locationData);
          return locationData;
        }
        
        // 如果没有当前选择的位置，尝试从localStorage获取用户位置
        const userLocation = localStorage.getItem('userLocation');
        if (userLocation) {
          const locationData = JSON.parse(userLocation);
          console.log('获取到用户位置:', locationData);
          return locationData;
        }
        
        // 如果都没有，返回默认位置
        const defaultLocation = {
          address: '浙江省杭州市上城区',
          latitude: 30.2741,
          longitude: 120.1551
        };
        console.log('使用默认位置:', defaultLocation);
        return defaultLocation;
        
      } catch (error) {
        console.error('获取当前选择位置失败:', error);
        // 返回默认位置
        return {
          address: '浙江省杭州市上城区',
          latitude: 30.2741,
          longitude: 120.1551
        };
      }
    },
    
    // 设置地址变化监听器
    setupAddressChangeListener() {
      // 移除可能存在的旧监听器
      window.removeEventListener('addressChanged', this.handleAddressChange);
      
      // 添加新的监听器
      window.addEventListener('addressChanged', this.handleAddressChange);
      
      console.log('地址变化监听器已设置');
    },
    
    // 处理地址变化的方法
    async handleAddressChange() {
      console.log('检测到地址变化，重新计算距离...');
      
      // 清理距离缓存
      this.distanceCache.clear();
      
      // 等待一下确保localStorage已更新
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // 重新应用筛选条件，更新距离
      await this.applyFilterPanel();
      
      // 强制更新视图
      this.$forceUpdate();
      
      console.log('地址变化处理完成');
    },
    
    // 选择服务类型
    selectServiceType(type) {
      this.selectedServiceType = type;
      this.applyFilterPanel(); // 点击后立即触发筛选更新
    },
    
    // 参加活动
    async joinActivity(shop) {
      const activityType = shop.serviceType === '外卖上门' ? 'takeout' : 'groupbuy';
      const activityTypeText = shop.serviceType === '外卖上门' ? '外卖活动' : '团购活动';
      
      // 检查名额
      if (shop.quota <= 0) {
        alert('抱歉，该活动名额已满！');
        return;
      }
      
      if (confirm(`确认参加${shop.name}的${activityTypeText}吗？\n\n平台：${shop.platform}\n返现规则：${shop.rebateRule}\n反馈要求：${shop.needFeedback ? '需要' : '不需要'}\n剩余名额：${shop.quota}`)) {
        // 减少名额
        shop.quota--;
        
        // 更新本地存储中的商家数据
        this.updateShopQuota(shop);
        
        await this.createOrder(shop, activityType);
      }
    },
    
    // 创建订单
    async createOrder(shop, activityType) {
      try {
        // 生成订单号
        const orderNo = this.generateOrderNo();
        
        // 获取返现规则
        const rebateRule = shop.rebateRule || shop.rebate || '';
        
        // 创建订单对象
        const order = {
          id: Date.now(),
          orderNo: orderNo,
          activityType: activityType,
          shopName: shop.name,
          packageName: shop.platform + '活动',
          packageDesc: shop.description || '暂无描述',
          originalPrice: 0, // 外卖/团购活动没有原价概念
          currentPrice: 0, // 外卖/团购活动没有现价概念
          status: 'pending',
          createTime: new Date().toLocaleString(),
          bargainAmount: 0,
          requestedPrice: 0,
          needFeedback: shop.needFeedback || false,
          rebateRule: rebateRule,
          feedbackSubmitted: false
        };
        

        
        // 保存到localStorage
        this.saveOrderToStorage(order);
        
        // 同时保存到数据库
        await this.saveOrderToDatabase(order);
        
        alert(`订单创建成功！\n订单号：${orderNo}\n请到订单页面查看详情。`);
      } catch (error) {
        console.error('创建订单失败:', error);
        alert('创建订单失败，请稍后重试');
      }
    },
    
    // 生成订单号
    generateOrderNo() {
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 1000);
      return `ORDER${timestamp}${random}`;
    },
    
    // 保存订单到localStorage
    saveOrderToStorage(order) {
      try {
        const existingOrders = localStorage.getItem('userOrders');
        let orders = [];
        
        if (existingOrders) {
          orders = JSON.parse(existingOrders);
        }
        
        orders.unshift(order);
        localStorage.setItem('userOrders', JSON.stringify(orders));
      } catch (error) {
        console.error('保存订单失败:', error);
      }
    },
    
    // 保存订单到数据库
    async saveOrderToDatabase(order) {
      try {
        const orderData = {
          orderNo: order.orderNo,
          userId: 1, // 模拟用户ID
          activityType: order.activityType,
          shopName: order.shopName,
          packageName: order.packageName,
          packageDesc: order.packageDesc,
          originalPrice: order.originalPrice,
          currentPrice: order.currentPrice,
          bargainAmount: order.bargainAmount,
          requestedPrice: order.requestedPrice,
          status: order.status,
          needFeedback: order.needFeedback,
          rebateRule: order.rebateRule,
          feedbackSubmitted: order.feedbackSubmitted
        };
        
        const response = await fetch('http://localhost:8000/api/user-order/create', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(orderData)
        });
        
        const result = await response.json();
        if (result.success) {
          console.log('订单保存到数据库成功:', result.data);
        } else {
          console.error('订单保存到数据库失败:', result.message);
        }
      } catch (error) {
        console.error('保存订单到数据库失败:', error);
      }
    },
    
    // 更新商家名额
    updateShopQuota(shop) {
      try {
        // 更新allShops中的对应商家
        const shopIndex = this.allShops.findIndex(s => s.id === shop.id);
        if (shopIndex !== -1) {
          this.allShops[shopIndex].quota = shop.quota;
        }
        
        // 保存到localStorage
        localStorage.setItem('allShops', JSON.stringify(this.allShops));
      } catch (error) {
        console.error('更新商家名额失败:', error);
      }
    },
    
    // 恢复商家名额
    restoreShopQuota(shopName, activityType) {
      try {
        // 从allShops中找到对应商家
        const shop = this.allShops.find(s => s.name === shopName);
        if (shop) {
          shop.quota++;
          localStorage.setItem('allShops', JSON.stringify(this.allShops));
        }
      } catch (error) {
        console.error('恢复商家名额失败:', error);
      }
    },
    
    // 设置商家名额更新监听器
    setupQuotaUpdateListener() {
      window.addEventListener('shopQuotaUpdated', (event) => {
        const { shopName, newQuota } = event.detail;
        
        // 更新allShops中的对应商家
        const shop = this.allShops.find(s => s.name === shopName);
        if (shop) {
          shop.quota = newQuota;
        }
        
        // 重新应用筛选，更新显示
        this.applyFilterPanel();
      });
    }
  }
}
</script>

// =========================
// 页面样式
// =========================
<style scoped>
/* 背景装饰已移除 */
.index-bg-decor {
  position: relative;
  background: #f8fafc;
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
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter, .fade-leave-to {
  opacity: 0;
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
  background: #ff4d4f !important;
  color: #fff !important;
  box-shadow: 0 4px 16px rgba(255,77,79,0.10);
}
.filter-options {
  display: flex;
  justify-content: center;
  gap: 32px;
  margin-bottom: 40px;
}
.filter-btn {
  padding: 10px 24px;
  border-radius: 16px;
  background: #f7f7fa;
  border: none;
  color: #222;
  font-size: 16px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.2s, color 0.2s;
}
.filter-btn.active {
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
.filter-bar {
  display: flex;
  align-items: center;
  gap: 18px;
  margin: 32px auto 24px auto;
  font-size: 18px;
  position: relative;
  z-index: 10;
  justify-content: center;
  max-width: 900px;
  width: 100%;
}
.filter-select {
  position: relative;
  background: #f7f7fa;
  border-radius: 16px;
  padding: 10px 32px 10px 18px;
  color: #222;
  cursor: pointer;
  font-weight: 500;
  min-width: 90px;
  user-select: none;
  transition: color 0.2s;
}
.filter-select.active {
  color: #ff4d4f;
}
.arrow-down {
  display: inline-block;
  margin-left: 8px;
  border: solid #222;
  border-width: 0 2px 2px 0;
  padding: 3px;
  transform: rotate(45deg);
  transition: border-color 0.2s;
}
.filter-select.active .arrow-down {
  border-color: #ff4d4f;
}
.dropdown-menu {
  position: absolute;
  left: 0;
  top: 110%;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.08);
  min-width: 120px;
  z-index: 100;
}
.dropdown-item {
  padding: 12px 18px;
  cursor: pointer;
  color: #222;
  transition: background 0.18s;
}
.dropdown-item:hover {
  background: #fff1b8;
  color: #ff4d4f;
}
.filter-btn {
  padding: 10px 24px;
  border-radius: 16px;
  background: #f7f7fa;
  border: none;
  color: #222;
  font-size: 16px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.2s, color 0.2s;
}
.filter-btn.active, .filter-btn:active {
  background: #ff4d4f !important;
  color: #fff !important;
  box-shadow: 0 4px 16px rgba(255,77,79,0.10);
}
.icon-filter {
  display: inline-block;
  width: 18px;
  height: 18px;
  background: url('data:image/svg+xml;utf8,<svg fill="%23222" viewBox="0 0 1024 1024" width="18" height="18" xmlns="http://www.w3.org/2000/svg"><path d="M128 192h768v64H128zm128 192h512v64H256zm128 192h256v64H384z"/></svg>') no-repeat center/contain;
  vertical-align: middle;
  margin-left: 4px;
  transition: background 0.2s;
}
.filter-btn.active .icon-filter {
  background: url('data:image/svg+xml;utf8,<svg fill="%23fff" viewBox="0 0 1024 1024" width="18" height="18" xmlns="http://www.w3.org/2000/svg"><path d="M128 192h768v64H128zm128 192h512v64H256zm128 192h256v64H384z"/></svg>') no-repeat center/contain;
}
.switch-label {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: 12px;
  font-size: 14px;
  color: #aaa;
  user-select: none;
}
.switch-label input[type="checkbox"] {
  display: none;
}
.switch-slider {
  width: 36px;
  height: 20px;
  background: #eee;
  border-radius: 12px;
  position: relative;
  display: inline-block;
  transition: background 0.2s;
}
.switch-label input[type="checkbox"]:checked + .switch-slider {
  background: #ff4d4f;
}
.switch-slider:after {
  content: '';
  position: absolute;
  left: 2px;
  top: 2px;
  width: 16px;
  height: 16px;
  background: #fff;
  border-radius: 50%;
  transition: left 0.2s;
}
.switch-label input[type="checkbox"]:checked + .switch-slider:after {
  left: 18px;
}
.switch-text {
  margin-left: 4px;
  color: #aaa;
}
.filter-panel-mask {
  position: fixed;
  left: 0; top: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.18);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.filter-panel {
  width: 100vw;
  max-width: 600px;
  background: #fff;
  border-radius: 24px 24px 0 0;
  padding: 32px 24px 18px 24px;
  box-shadow: 0 -2px 24px rgba(0,0,0,0.10);
  animation: slideUp 0.28s;
}
@keyframes slideUp {
  from { transform: translateY(100%);}
  to { transform: translateY(0);}
}
.filter-section {
  margin-bottom: 24px;
}
.filter-title {
  font-size: 18px;
  font-weight: 600;
  color: #222;
  margin-bottom: 12px;
}
.filter-group {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 18px;
}
.filter-chip {
  padding: 10px 24px;
  border-radius: 14px;
  background: #f7f7fa;
  border: none;
  color: #222;
  font-size: 16px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.18s, color 0.18s;
}
.filter-chip.selected {
  background: #ff4d4f;
  color: #fff;
}
.filter-panel-footer {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  margin-top: 18px;
}
.filter-reset-btn {
  flex: 1;
  padding: 12px 0;
  border-radius: 16px;
  background: #f7f7fa;
  border: none;
  color: #888;
  font-size: 18px;
  font-weight: 500;
  cursor: pointer;
  margin-right: 12px;
}
.filter-confirm-btn {
  flex: 2;
  padding: 12px 0;
  border-radius: 16px;
  background: #ff4d4f;
  border: none;
  color: #fff;
  font-size: 20px;
  font-weight: 600;
  cursor: pointer;
}
.all-shops-section {
  margin-top: 60px;
  padding-bottom: 40px;
}
.all-shops-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}
.shop-card {
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
  background: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.08);
}
.shop-image {
  height: 180px;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
}
.shop-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.no-image {
  color: #999;
  font-size: 14px;
}
.shop-info {
  padding: 15px;
}
.shop-info h4 {
  margin: 0 0 10px 0;
  color: #333;
}
.shop-details {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}
.shop-details span {
  background: #f0f0f0;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: #666;
}
.media-shop-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-bottom: 40px;
}
.media-shop-card {
  display: flex;
  align-items: flex-start;
  background: #fff;
  border: 1px solid #eee;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  padding: 18px 24px;
  gap: 24px;
}
.media-shop-image {
  width: 120px;
  height: 120px;
  background: #f5f5f5;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
}
.media-shop-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.media-shop-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.media-shop-info h4 {
  margin: 0 0 8px 0;
  font-size: 20px;
  color: #222;
}
.media-shop-info .description {
  color: #666;
  margin-bottom: 10px;
  font-size: 14px;
}
.media-shop-info .shop-details {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.media-shop-info .shop-details span {
  background: #f0f0f0;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: #666;
}

.distance-info {
  background: #fff2f0 !important;
  color: #ff4d4f !important;
  font-weight: 500;
  border: 1px solid #ffccc7;
}

.distance-action-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.join-activity-btn {
  padding: 6px 12px;
  background: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.join-activity-btn:hover {
  background: #ff7875;
  transform: translateY(-1px);
}

.location-tip {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  background: #fff7e6;
  border: 1px solid #ffd591;
  border-radius: 6px;
  margin-top: 8px;
}

.tip-text {
  font-size: 12px;
  color: #d46b08;
}

.set-location-btn {
  background: #ff4d4f;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.2s;
  align-self: flex-start;
}

.set-location-btn:hover {
  background: #ff7875;
}

/* 新增区域标题样式 */
.shop-section {
  margin-bottom: 40px;
}

.section-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid #e74c3c;
  position: relative;
}

.section-title::before {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 60px;
  height: 2px;
  background: #e74c3c;
}

.high-rebate {
  background: #ff4d4f !important;
  color: white !important;
}

.big-brand {
  background: #1890ff !important;
  color: white !important;
}


</style>