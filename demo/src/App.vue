<template>
  <div id="app">
    <!-- 只在主页面显示导航栏 -->
    <nav class="navbar" v-if="showNavBar && !hideNavBar" ref="navbar">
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
        <div class="nav-location" @click="showLocationSelectModal">
          <span class="location-text">{{ currentLocation }}</span>
        </div>
        <input class="nav-search" type="text" placeholder="搜索店铺" v-model="searchText" @keyup.enter="onSearch" />
        <span class="nav-link nav-btn" @click="goToLogin">注册</span>
        <span class="nav-link nav-btn" @click="delayGo('/login')">登录</span>
      </div>
    </nav>
    <transition :name="transitionName" mode="out-in">
      <router-view :key="$route.path"/>
    </transition>
    
        <!-- 位置选择模态框 -->
    <div v-if="showLocationModal" class="location-modal-mask" @click.self="showLocationModal = false">
      <div class="location-modal">
        <!-- 头部 -->
        <div class="modal-header">
          <div class="header-left">
            <button @click="showLocationModal = false" class="close-btn">×</button>
            <h3>选择收货地址</h3>
          </div>
          <button class="add-address-btn" @click="addNewAddress">新增地址</button>
        </div>
        
        <!-- 城市选择和搜索 -->
        <div class="location-search">
          <div class="city-selector" @click="showCityDialog = true">
            <span>{{ selectedCity }}</span>
            <span class="arrow-down" :class="{ 'rotated': showCitySelector }">▼</span>
          </div>
          <city-selector-dialog v-if="showCityDialog" :value="selectedCity" @input="onCitySelected" @close="showCityDialog = false" />
          
          <!-- 城市选择下拉框 -->
          <div v-if="showCitySelector" class="city-dropdown">
            <div 
              v-for="city in cities" 
              :key="city"
              class="city-item"
              :class="{ 'selected': city === selectedCity }"
              @click="selectCity(city)"
            >
              {{ city }}
            </div>
          </div>
          
          <div class="search-box">
            <span class="search-icon">🔍</span>
            <input 
              v-model="searchKeyword" 
              placeholder="请输入你的收货地址"
              class="search-input"
              @input="onSearchInput"
            >
          </div>
        </div>
        
        <!-- 当前定位 -->
        <div class="current-location">
          <div class="location-info">
            <span class="location-icon">📍</span>
            <span class="location-text">{{ currentLocationDetail || '正在获取位置...' }}</span>
          </div>
          <button @click="getCurrentLocation" class="relocate-btn">重新定位</button>
        </div>
        
        <!-- 收货地址 -->
        <div class="delivery-addresses">
          
          <div class="address-list">
            <div v-if="filteredSavedAddresses.length === 0" class="no-results">
              <span>没有找到相关地址</span>
            </div>
            <div 
              v-for="(addr, index) in filteredSavedAddresses" 
              :key="index" 
              class="address-item"
              :class="{ selected: currentLocation === addr.address }"
              @click="selectSavedLocation(addr)"
            >
              <div class="radio-btn">
                <div class="radio-inner" v-if="currentLocation === addr.address"></div>
              </div>
              <div class="address-content">
                <div class="address-header">
                  <span v-if="index === 0" class="common-tag">常用</span>
                  <span v-if="addr.address.includes('英子土菜馆')" class="home-tag">家</span>
                  <span class="address-name">{{ addr.address }}</span>
                </div>
                <div class="contact-info">
                  <span class="contact-name">{{ addr.contact }}</span>
                  <span class="contact-phone">{{ addr.phone }}</span>
                </div>
              </div>
            </div>
          </div>
          

        </div>
        

      </div>
    </div>
    <address-dialog v-if="showAddressDialog" @close="showAddressDialog = false" />
  </div>
</template>

<script>
import AddressDialog from './components/AddressDialog.vue';
import CitySelectorDialog from './components/CitySelectorDialog.vue';
export default {
  components: { AddressDialog, CitySelectorDialog },
  data () {
    return {
      navList: [
        { name: '首页', path: '/index' },
        { name: '地址管理', path: '/address' },
        { name: '砍价捡漏', path: '/bargain' },
        { name: '订单', path: '/order' },
        { name: '能量', path: '/energy' },
        { name: '我的', path: '/mine' }
      ],
      activeIndex: 0,
      searchText: '',
      prevPath: '',
      hideNavBar: false, // 新增
      // 位置相关数据
      showLocationModal: false,
      currentLocation: '正在获取位置...',
      manualAddress: '',
      selectedCity: '杭州市',
      currentLocationDetail: '正在获取位置...',
      showCitySelector: false,
      showAddAddress: false,
      searchKeyword: '',
      savedAddresses: [],

      cities: ['杭州市', '上海市', '北京市', '广州市', '深圳市'],
      filteredAddresses: [],
      showAddressDialog: false,
      showCityDialog: false,
    }
  },
  computed: {
    isCommonAddress() {
      // 检查当前地址是否在常用地址列表中，并且不是默认的"选择位置"
      return this.currentLocation && 
             this.currentLocation !== '选择位置' && 
             this.savedAddresses.some(addr => addr.address === this.currentLocation);
    },
    filteredSavedAddresses() {
      if (!this.searchKeyword) return this.savedAddresses;
      return this.savedAddresses.filter(addr => 
        addr.address.toLowerCase().includes(this.searchKeyword.toLowerCase()) ||
        addr.contact.toLowerCase().includes(this.searchKeyword.toLowerCase())
      );
    },

    showNavBar() {
      // 只在主页面显示导航栏，注册/登录页和商家/管理员首页都不显示
      const noNavRoutes = [
        '/login', '/register',
        '/merchant-login', '/merchant-register', '/merchant-index', '/merchant-bargain-requests',
        '/admin-login', '/admin-register', '/admin-index'
      ]
      return !noNavRoutes.includes(this.$route.path)
    },
    isLoginPage () {
      return this.$route.path === '/login'
    },
    isMainPage () {
      // 只允许主页面滑动
      return this.navList.some(item => item.path === this.$route.path)
    },
    transitionName () {
      // 统一使用fade切入方式，不使用滑动切换
      return 'fade'
    }
  },
  mounted () {
    this.prevPath = this.$route.path
    this.$nextTick(() => {
      this.syncActiveIndex()
    })
    // 监听全局事件，动态隐藏导航栏
    this.$root.$on('hideNavBar', val => {
      this.hideNavBar = val
    })
    
    // 自动获取用户位置
    this.initLocation()
    
    // 加载用户保存的地址
    this.loadUserAddresses()
    
    // 监听来自其他页面的位置设置请求
    window.addEventListener('openLocationModal', () => {
      this.showLocationModal = true
    })
  },
  updated () {
    this.$nextTick(() => {
      // nothing
    })
  },
  beforeDestroy () {
    // nothing
  },
  watch: {
    '$route.path': function (newPath, oldPath) {
      this.prevPath = oldPath
      this.syncActiveIndex()
    }
  },
  methods: {
    onNavClick (idx) {
      this.activeIndex = idx
      this.switchPage()
    },
    switchPage () {
      const path = this.navList[this.activeIndex].path
      if (this.$route.path !== path) {
        this.$router.push(path)
      }
    },
    syncActiveIndex () {
      const idx = this.navList.findIndex(item => item.path === this.$route.path)
      if (idx !== -1) this.activeIndex = idx
    },
    delayGo (path) {
      this.$router.push(path.toLowerCase())
    },
    goToLogin () {
      this.$router.push('/login')
    },
    onSearch () {
      alert('搜索内容：' + this.searchText)
    },
    // 初始化位置
    async initLocation() {
      // 检查是否已经有保存的位置
      const savedLocation = localStorage.getItem('userLocation')
      if (savedLocation) {
        try {
          const locationData = JSON.parse(savedLocation)
          // 检查位置是否过期（24小时）
          const now = Date.now()
          const locationAge = now - locationData.timestamp
          const maxAge = 24 * 60 * 60 * 1000 // 24小时
          
          if (locationAge < maxAge) {
            this.currentLocation = locationData.address
            this.currentLocationDetail = locationData.address
            console.log('使用保存的位置:', locationData.address)
            return
          } else {
            console.log('保存的位置已过期，重新获取')
            localStorage.removeItem('userLocation')
          }
        } catch (error) {
          console.error('解析保存的位置失败:', error)
          localStorage.removeItem('userLocation')
        }
      }
      
      // 如果没有保存的位置或位置已过期，自动获取当前位置
      await this.getCurrentLocation()
    },
    
    // 清除位置缓存
    clearLocationCache() {
      localStorage.removeItem('userLocation')
      this.currentLocation = '正在获取位置...'
      this.currentLocationDetail = '正在获取位置...'
    },
    
    // 位置相关方法
    async getCurrentLocation() {
      if (navigator.geolocation) {
        try {
          console.log('开始获取位置...');
          // 清除旧的位置缓存
          this.clearLocationCache()
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: true,
              timeout: 10000,
              maximumAge: 60000
            });
          });
          
          console.log('获取到位置:', position.coords);
          
          // 前端获取到位置后，直接保存到后端
          const locationData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy || null
          };
          
          console.log('发送位置数据到后端:', locationData);
          
          // 调用后端API保存位置并获取解析后的地址
          const response = await fetch('http://localhost:8000/api/location/save-current-location', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(locationData)
          });
          
          console.log('后端响应状态:', response.status);
          
          if (response.ok) {
            const result = await response.json();
            console.log('后端响应数据:', result);
            
            if (result.success) {
              this.currentLocation = result.data.address;
              this.currentLocationDetail = result.data.address;
              // 保存位置到localStorage作为当前选择的位置
              localStorage.setItem('currentLocation', JSON.stringify({
                address: result.data.address,
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                timestamp: Date.now()
              }));
              console.log('位置设置成功:', result.data.address);
              // 触发地址变化事件，通知其他页面重新计算距离
              window.dispatchEvent(new CustomEvent('addressChanged'));
            } else {
              console.error('后端返回错误:', result.message);
              this.currentLocation = '地址解析失败，请手动输入';
              this.currentLocationDetail = '地址解析失败，请手动输入';
            }
          } else {
            console.error('HTTP请求失败:', response.status, response.statusText);
            this.currentLocation = '定位失败，点击重新定位';
            this.currentLocationDetail = '定位失败，点击重新定位';
          }
          
          this.showLocationModal = false;
        } catch (error) {
          console.error('获取位置失败:', error);
          this.currentLocation = '定位失败，点击重新定位';
          this.currentLocationDetail = '定位失败，点击重新定位';
        }
      } else {
        console.error('浏览器不支持地理位置API');
        this.currentLocation = '浏览器不支持定位，请手动输入';
        this.currentLocationDetail = '浏览器不支持定位，请手动输入';
      }
    },
    
    async setManualLocation() {
      if (this.manualAddress) {
        try {
          console.log('手动输入地址:', this.manualAddress);
          
          // 调用后端API进行地理编码并保存
          const response = await fetch('http://localhost:8000/api/location/save-manual-location', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              address: this.manualAddress
            })
          });
          
          console.log('后端响应状态:', response.status);
          
          if (response.ok) {
            const result = await response.json();
            console.log('后端响应数据:', result);
            
            if (result.success) {
              this.currentLocation = result.data.address;
              this.currentLocationDetail = result.data.address;
              console.log('地址设置成功:', result.data.address);
              
              // 更新localStorage中的当前选择位置
              localStorage.setItem('currentLocation', JSON.stringify({
                address: result.data.address,
                latitude: result.data.latitude,
                longitude: result.data.longitude
              }));
              
              // 触发地址变化事件，通知其他页面重新计算距离
              window.dispatchEvent(new CustomEvent('addressChanged'));
            } else {
              console.error('后端返回错误:', result.message);
              this.currentLocation = this.manualAddress;
              this.currentLocationDetail = this.manualAddress;
            }
          } else {
            console.error('HTTP请求失败:', response.status, response.statusText);
            this.currentLocation = this.manualAddress;
            this.currentLocationDetail = this.manualAddress;
          }
          
          this.showLocationModal = false;
        } catch (error) {
          console.error('地址解析失败:', error);
          this.currentLocation = this.manualAddress;
          this.currentLocationDetail = this.manualAddress;
        }
      } else {
        alert('请输入详细地址');
      }
    },
    
    // 加载用户保存的地址
    async loadUserAddresses() {
      try {
        const userId = localStorage.getItem('userId') || 1
        console.log('开始加载用户地址列表，用户ID:', userId)
        
        const response = await fetch(`/api/location/user-locations/${userId}`)
        
        if (response.ok) {
          const data = await response.json()
          console.log('加载到的地址数据:', data)
          
          if (data.success && data.data && data.data.locations) {
            // 转换数据格式以匹配现有的savedAddresses结构
            this.savedAddresses = Object.values(data.data.locations).map(item => ({
              address: item.address || '',
              contact: item.name || '',
              phone: item.phone || '',
              latitude: item.latitude,
              longitude: item.longitude,
              isDefault: item.isDefault || false
            }))
            console.log('转换后的地址列表:', this.savedAddresses)
          } else {
            console.log('没有找到用户地址或加载失败:', data.message)
            this.savedAddresses = []
          }
        } else {
          console.error('加载地址列表失败，HTTP状态:', response.status)
          this.savedAddresses = []
        }
      } catch (error) {
        console.error('加载用户地址失败:', error)
        this.savedAddresses = []
      }
    },
    
    async selectSavedLocation(address) {
      this.currentLocation = address.address;
      this.currentLocationDetail = address.address;
      
      try {
        // 调用后端API设置当前选择的位置
        const response = await fetch('http://localhost:8000/api/location/set-current-location', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            address: address.address,
            latitude: address.latitude || 39.9042,
            longitude: address.longitude || 116.4074
          })
        });
        
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            console.log('位置设置成功');
            // 触发地址变化事件，通知其他页面重新计算距离
            window.dispatchEvent(new CustomEvent('addressChanged'));
            // 同时更新localStorage，触发storage事件
            localStorage.setItem('currentLocation', JSON.stringify({
              address: address.address,
              latitude: address.latitude || 39.9042,
              longitude: address.longitude || 116.4074
            }));
          } else {
            console.error('位置设置失败:', result.message);
          }
        } else {
          console.error('位置设置失败');
        }
        
        this.showLocationModal = false;
      } catch (error) {
        console.error('位置设置失败:', error);
        this.showLocationModal = false;
      }
    },
    

    
    // 选择城市
    selectCity(city) {
      this.selectedCity = city;
      this.showCitySelector = false;
      // 这里可以添加切换城市后的逻辑，比如重新获取该城市的地址列表
    },
    
    // 搜索输入处理
    onSearchInput() {
      // 搜索逻辑已经在computed中处理
      console.log('搜索关键词:', this.searchKeyword);
    },
    
    // 显示位置选择模态框并重新加载地址
    async showLocationSelectModal() {
      // 先重新加载用户地址
      await this.loadUserAddresses()
      // 然后显示模态框
      this.showLocationModal = true
    },
    
    addNewAddress() {
      // 关闭地址选择弹窗
      this.showLocationModal = false;
      // 跳转到地址管理页面
      this.$router.push('/address');
    },
    

    


    onCitySelected(city) {
      this.selectedCity = city;
      this.showCityDialog = false;
    },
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
  margin: 24px 12px 36px 12px;
  box-shadow: 0 4px 18px 0 rgba(0,0,0,0.06);
  border-radius: 18px;
  min-height: 80px;
  max-width: 1400px;
  margin-left: auto;
  margin-right: auto;
}
.nav-left {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
}
.nav-right {
  display: flex;
  align-items: center;
  flex: 1;
  justify-content: flex-end;
  min-width: 0;
}
.nav-link {
  color: #ff4d4f;
  text-decoration: none;
  margin: 0 12px;
  font-size: 18px;
  font-weight: 500;
  padding: 6px 16px;
  border-radius: 6px;
  transition: background 0.2s, color 0.2s;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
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
  font-size: 14px;
  padding: 4px 16px;
  border-radius: 10px;
  transition: background 0.2s, color 0.2s, border 0.2s;
  white-space: nowrap;
  flex-shrink: 0;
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
  width: 180px;
  min-width: 150px;
  max-width: 250px;
  flex-shrink: 0;
}
.nav-search:focus {
  border: 1.5px solid #42b983;
}
.nav-location {
  display: flex;
  align-items: center;
  margin-right: 12px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: background 0.2s;
  max-width: 250px;
  min-width: 150px;
  flex-shrink: 0;
}

.nav-location:hover {
  background: #f5f5f5;
}

.common-tag {
  background: #ff6b35;
  color: white;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 10px;
  margin-right: 6px;
  font-weight: bold;
}

.location-text {
  color: #333;
  font-size: 14px;
  font-weight: 500;
  margin-right: 4px;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex-shrink: 1;
}

.location-arrow {
  color: #999;
  font-size: 10px;
  margin-left: 2px;
}
.nav-logo {
  height: 50px;
  margin-right: 16px;
  vertical-align: middle;
  flex-shrink: 0;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter, .fade-leave-to {
  opacity: 0;
}

/* 位置模态框样式 */
.location-modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  justify-content: center;
  align-items: center;
}

.location-modal {
  background: white;
  width: 100%;
  height: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

/* 头部样式 */
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  background: white;
  position: sticky;
  top: 0;
  z-index: 10;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  color: #666;
  cursor: pointer;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-header h3 {
  margin: 0;
  color: #333;
  font-size: 18px;
  font-weight: 600;
}

.add-address-btn {
  background: none;
  border: none;
  color: #ff6b35;
  font-size: 14px;
  cursor: pointer;
  padding: 8px 12px;
}

/* 城市选择和搜索 */
.location-search {
  padding: 16px 20px;
  background: white;
  border-bottom: 1px solid #f0f0f0;
}

.city-selector {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 12px;
  color: #333;
  font-size: 14px;
  font-weight: 500;
}

.arrow-down {
  font-size: 10px;
  color: #999;
}

.search-box {
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border-radius: 8px;
  padding: 8px 12px;
  gap: 8px;
}

.search-icon {
  font-size: 14px;
  color: #999;
}

.search-input {
  flex: 1;
  border: none;
  background: none;
  outline: none;
  font-size: 14px;
  color: #333;
}

.search-input::placeholder {
  color: #999;
}

/* 当前定位 */
.current-location {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 16px 20px;
  background: white;
  border-bottom: 1px solid #f0f0f0;
  gap: 12px;
}

.location-info {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
}

.location-icon {
  font-size: 16px;
  color: #ff4d4f;
}

.location-text {
  color: #333;
  font-size: 14px;
  font-weight: 500;
  word-wrap: break-word;
  word-break: break-all;
  white-space: normal;
  line-height: 1.4;
}

.relocate-btn {
  background: none;
  border: none;
  color: #666;
  font-size: 12px;
  cursor: pointer;
  padding: 4px 8px;
  flex-shrink: 0;
  white-space: nowrap;
}

/* 收货地址 */
.delivery-addresses {
  background: white;
  border-bottom: 1px solid #f0f0f0;
}



.address-list {
  padding: 0 20px;
}

.address-item {
  display: flex;
  align-items: flex-start;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background 0.2s;
}

.address-item:hover {
  background: #f9f9f9;
}

.address-item.selected {
  background: #f0f8ff;
}

.radio-btn {
  width: 18px;
  height: 18px;
  border: 2px solid #ddd;
  border-radius: 50%;
  margin-right: 12px;
  margin-top: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.radio-inner {
  width: 8px;
  height: 8px;
  background: #ff6b35;
  border-radius: 50%;
}

.address-content {
  flex: 1;
  min-width: 0;
  overflow: hidden;
}

.address-header {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 4px;
  min-width: 0;
}

.common-tag {
  background: #ff6b35;
  color: white;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 10px;
  font-weight: bold;
}

.home-tag {
  background: #4a90e2;
  color: white;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 10px;
  font-weight: bold;
}

.address-name {
  color: #333;
  font-size: 14px;
  font-weight: 500;
  word-wrap: break-word;
  word-break: break-all;
  white-space: normal;
  line-height: 1.4;
  flex: 1;
  min-width: 0;
}

.contact-info {
  color: #666;
  font-size: 12px;
}

.contact-name {
  margin-right: 8px;
}





/* 城市选择下拉框 */
.city-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 100;
  max-height: 200px;
  overflow-y: auto;
}

.city-item {
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.2s;
}

.city-item:hover {
  background: #f5f5f5;
}

.city-item.selected {
  background: #ff6b35;
  color: white;
}

.arrow-down.rotated {
  transform: rotate(180deg);
}

/* 距离显示 */
.distance {
  color: #999;
  font-size: 12px;
  margin-left: 8px;
}

/* 无结果提示 */
.no-results {
  padding: 20px;
  text-align: center;
  color: #999;
  font-size: 14px;
}

/* 城市选择器定位 */
.city-selector {
  position: relative;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .navbar {
    padding: 12px 20px;
    margin: 12px;
    flex-direction: column;
    gap: 12px;
  }
  
  .nav-left, .nav-right {
    width: 100%;
    justify-content: center;
  }
  
  .nav-location {
    max-width: 150px;
    min-width: 100px;
  }
  
  .location-text {
    max-width: 100px;
  }
  
  .nav-search {
    width: 120px;
    min-width: 100px;
  }
  
  .nav-link {
    font-size: 16px;
    padding: 4px 12px;
    margin: 0 4px;
  }
  
  .nav-btn {
    font-size: 12px;
    padding: 3px 8px;
    margin-left: 4px;
  }
}
</style>
