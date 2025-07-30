<template>
  <div class="address-container">
    <div class="address-header">
      <div class="header-left">
        <button class="back-btn" @click="goBack">← 返回</button>
        <h1>地址管理</h1>
      </div>
      <button class="add-address-btn" @click="showAddDialog = true">
        <span>+</span> 新增地址
      </button>
    </div>

    <!-- 地址列表 -->
    <div class="address-list" v-if="addressList.length > 0">
      <div 
        v-for="(address, index) in addressList" 
        :key="address.id || index"
        class="address-item"
      >
        <div class="address-content">
          <div class="address-info">
            <div class="address-name">{{ address.address }}</div>
            <div class="contact-info">
              <span class="contact-name">{{ address.name }}</span>
              <span class="contact-phone">{{ address.phone }}</span>
            </div>
          </div>
          <div class="address-actions">
            <button class="edit-btn" @click="editAddress(address, index)">编辑</button>
            <button class="delete-btn" @click="deleteAddress(address.id || index)">删除</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div class="empty-state" v-else>
      <p>暂无保存的地址</p>
      <button class="add-first-btn" @click="showAddDialog = true">添加第一个地址</button>
    </div>

    <!-- 添加/编辑地址对话框 -->
    <div v-if="showAddDialog" class="dialog-mask" @click.self="closeDialog">
      <div class="address-dialog">
        <div class="dialog-header">
          <h3>{{ isEditing ? '编辑地址' : '新增地址' }}</h3>
          <button class="close-btn" @click="closeDialog">×</button>
        </div>
        
        <div class="dialog-body">
          <div class="form-group">
            <label>详细地址</label>
            <div class="address-selector">
              <!-- 搜索输入框 -->
              <div class="search-input-wrapper">
                <input 
                  v-model="searchKeyword" 
                  placeholder="输入地址关键词，如：餐厅、商场、小区等"
                  class="form-input search-input"
                  @input="onSearchInput"
                  @focus="showSearchResults = true"
                  @blur="handleSearchBlur"
                />
              </div>
              
              <!-- 搜索建议列表 -->
              <div v-if="showSearchResults && searchSuggestions.length > 0" class="search-suggestions">
                <div class="suggestions-header">
                  <span>搜索结果</span>
                  <span class="suggestions-count">{{ searchSuggestions.length }}个结果</span>
                </div>
                <div 
                  v-for="suggestion in searchSuggestions" 
                  :key="suggestion.id"
                  class="suggestion-item"
                  @click="selectSuggestion(suggestion)"
                >
                  <div class="suggestion-content">
                    <div class="suggestion-title">{{ suggestion.title }}</div>
                    <div class="suggestion-address">{{ suggestion.address }}</div>
                    <div class="suggestion-type">{{ suggestion.type }}</div>
                  </div>
                </div>
              </div>
              
              <!-- 当前定位选项 -->
              <div 
                v-if="showSearchResults && searchKeyword.length < 2" 
                class="current-location-option"
                :class="locationStatus"
                @click="locationStatus !== 'loading' && getCurrentLocation()"
              >
                <div class="option-content">
                  <div class="option-title">
                    <span v-if="locationStatus === 'loading'">正在获取位置...</span>
                    <span v-else-if="locationStatus === 'success'">位置获取成功</span>
                    <span v-else-if="locationStatus === 'error'">定位失败</span>
                    <span v-else>使用当前位置</span>
                  </div>
                  <div class="option-desc">
                    <span v-if="locationStatus === 'loading'">请稍候，正在获取您的位置</span>
                    <span v-else-if="locationStatus === 'success'">已自动填入当前位置</span>
                    <span v-else-if="locationStatus === 'error'">{{ locationError }}</span>
                    <span v-else>自动获取您当前所在位置</span>
                  </div>
                </div>
              </div>
              
              <!-- 无搜索结果提示 -->
              <div v-if="showSearchResults && searchKeyword.length >= 2 && searchSuggestions.length === 0 && !isSearching" class="no-results">
                <div class="no-results-content">
                  <div class="no-results-title">未找到相关地址</div>
                  <div class="no-results-desc">请尝试其他关键词或使用地图选择</div>
                </div>
              </div>
              
              <!-- 搜索中提示 -->
              <div v-if="isSearching" class="searching-indicator">
                <div class="searching-content">
                  <div class="searching-text">正在搜索...</div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="form-group">
            <label>收货人姓名</label>
            <input 
              v-model="form.name" 
              placeholder="请输入收货人姓名"
              class="form-input"
            />
          </div>
          
          <div class="form-group">
            <label>手机号码</label>
            <input 
              v-model="form.phone" 
              placeholder="请输入手机号码"
              class="form-input"
            />
          </div>
        </div>
        
        <div class="dialog-footer">
          <button class="cancel-btn" @click="closeDialog">取消</button>
          <button class="save-btn" @click="saveAddress">保存</button>
        </div>
      </div>
    </div>
    

  </div>
</template>

<script>
export default {
  name: 'Address',
  data() {
    return {
      addressList: [],
      showAddDialog: false,
      isEditing: false,
      editingIndex: -1,
      form: {
        address: '',
        name: '',
        phone: ''
      },
      // 地址选择相关
      searchKeyword: '',
      searchSuggestions: [],
      showSearchResults: false,
      isSearching: false,
      locationStatus: 'idle', // 定位状态：idle, loading, success, error
      locationError: null,
      searchTimeout: null
    }
  },
  mounted() {
    this.loadAddressList()
  },
  methods: {
    async loadAddressList() {
      try {
        const userId = localStorage.getItem('userId') || 1
        console.log('开始加载用户地址列表，用户ID:', userId)
        
        const response = await fetch(`/api/location/user-locations/${userId}`)
        console.log('加载地址响应状态:', response.status)
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        }
        
        const data = await response.json()
        console.log('加载地址响应数据:', data)
        
        if (data.success && data.data && data.data.locations) {
          // 将对象转换为数组
          const locations = data.data.locations
          console.log('原始地址数据:', locations)
          
          this.addressList = Object.values(locations).map(location => ({
            id: location.id,
            address: location.address || '',
            name: location.name || '',
            phone: location.phone || '',
            isDefault: location.isDefault || false
          }))
          console.log('地址列表加载成功，共', this.addressList.length, '条记录')
          console.log('处理后的地址列表:', this.addressList)
        } else {
          console.error('加载地址失败:', data.message || '响应数据格式错误')
          this.addressList = []
        }
      } catch (error) {
        console.error('加载地址列表失败:', error)
        this.addressList = []
        // 不显示错误提示，避免影响用户体验
        console.log('地址列表为空，可能是首次使用或网络问题')
      }
    },
    
    editAddress(address, index) {
      this.isEditing = true
      this.editingIndex = index
      this.form = {
        address: address.address,
        name: address.name,
        phone: address.phone
      }
      this.searchKeyword = address.address
      this.showAddDialog = true
    },
    
    async deleteAddress(addressId) {
      if (!confirm('确定要删除这个地址吗？')) {
        return
      }
      
      try {
        const response = await fetch(`/api/location/delete-location/${addressId}`, {
          method: 'DELETE'
        })
        const data = await response.json()
        
        if (data.success) {
          this.loadAddressList()
        } else {
          alert('删除失败: ' + (data.message || '未知错误'))
        }
      } catch (error) {
        console.error('删除地址失败:', error)
        alert('删除失败，请重试')
      }
    },
    
    async saveAddress() {
      if (!this.form.address || !this.form.name || !this.form.phone) {
        alert('请填写完整信息')
        return
      }
      
      try {
        const userId = localStorage.getItem('userId') || 1
        const requestData = {
          userId: parseInt(userId),
          address: this.form.address,
          name: this.form.name,
          phone: this.form.phone,
          latitude: 0.0,  // 默认值，后续可以通过地图选择获取
          longitude: 0.0  // 默认值，后续可以通过地图选择获取
        }
        
        // 如果是编辑模式，添加ID
        if (this.isEditing && this.addressList[this.editingIndex]) {
          requestData.id = this.addressList[this.editingIndex].id
        }
        
        console.log('保存地址数据:', requestData)
        
        const response = await fetch('/api/location/save-user-location', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestData)
        })
        
        console.log('保存地址响应状态:', response.status)
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        }
        
        const data = await response.json()
        console.log('保存地址响应数据:', data)
        
        if (data.success) {
          console.log('地址保存成功，ID:', data.data.id)
          this.loadAddressList()
          this.closeDialog()
        } else {
          console.error('保存失败:', data.message)
          alert('保存失败: ' + (data.message || '未知错误'))
        }
      } catch (error) {
        console.error('保存地址失败:', error)
        alert('保存失败，请重试: ' + error.message)
      }
    },
    
    closeDialog() {
      this.showAddDialog = false
      this.isEditing = false
      this.editingIndex = -1
      this.form = {
        address: '',
        name: '',
        phone: ''
      }
      this.searchKeyword = ''
      this.searchSuggestions = []
      this.showSearchResults = false
      this.isSearching = false
    },
    
    goBack() {
      this.$router.go(-1)
    },
    
    // 地址搜索相关方法
    async onSearchInput() {
      // 清除之前的定时器
      if (this.searchTimeout) {
        clearTimeout(this.searchTimeout)
      }
      
      // 设置防抖延迟
      this.searchTimeout = setTimeout(async () => {
        if (this.searchKeyword.trim().length < 2) {
          this.searchSuggestions = []
          this.isSearching = false
          return
        }
        
        this.isSearching = true
        console.log('开始搜索地址:', this.searchKeyword)
        
        try {
          const response = await fetch(`/api/location/search-address?keyword=${encodeURIComponent(this.searchKeyword)}`)
          console.log('搜索响应状态:', response.status)
          
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`)
          }
          
          const data = await response.json()
          console.log('搜索响应数据:', data)
          
          if (data.success) {
            this.searchSuggestions = data.data || []
            console.log('搜索建议数量:', this.searchSuggestions.length)
          } else {
            console.error('搜索失败:', data.message)
            this.searchSuggestions = []
            // 显示错误信息给用户
            if (data.message && data.message.includes('API')) {
              alert('搜索服务暂时不可用，请稍后重试')
            }
          }
        } catch (error) {
          console.error('搜索地址失败:', error)
          this.searchSuggestions = []
          
          // 根据错误类型给出不同的提示
          if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
            alert('网络连接失败，请检查网络连接或稍后重试')
          } else if (error.message.includes('HTTP 500')) {
            alert('服务器内部错误，请稍后重试')
          } else {
            alert('搜索失败，请稍后重试')
          }
        } finally {
          this.isSearching = false
        }
      }, 300) // 300ms防抖延迟
    },
    
    handleSearchBlur() {
      // 延迟隐藏搜索结果，让用户有时间点击
      setTimeout(() => {
        this.showSearchResults = false
      }, 200)
    },
    
    selectSuggestion(suggestion) {
      // 保存完整的地址信息，包括标题和详细地址
      const fullAddress = suggestion.address ? `${suggestion.title} - ${suggestion.address}` : suggestion.title
      this.form.address = fullAddress
      this.searchKeyword = suggestion.title
      this.showSearchResults = false
      this.searchSuggestions = []
    },
    
    // 检查定位权限状态
    checkLocationPermission() {
      if (!navigator.geolocation) {
        alert('您的浏览器不支持地理位置功能')
        return false
      }
      
      // 检查权限状态（仅Chrome支持）
      if (navigator.permissions && navigator.permissions.query) {
        navigator.permissions.query({ name: 'geolocation' }).then(result => {
          console.log('定位权限状态:', result.state)
          
          if (result.state === 'denied') {
            alert('定位权限已被拒绝\n\n解决方案：\n1. 点击地址栏左侧的定位图标\n2. 选择"允许"定位权限\n3. 刷新页面后重试')
          } else if (result.state === 'prompt') {
            console.log('定位权限待用户选择')
          } else if (result.state === 'granted') {
            console.log('定位权限已允许')
          }
        }).catch(error => {
          console.log('无法检查定位权限状态:', error)
        })
      }
      
      return true
    },
    
    async getCurrentLocation() {
      // 先检查定位权限
      if (!this.checkLocationPermission()) {
        return
      }
      
      // 设置定位状态为加载中
      this.locationStatus = 'loading'
      this.locationError = null
      
      if (navigator.geolocation) {
        try {
          console.log('开始获取当前位置...')
          
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: true,
              timeout: 15000,  // 增加超时时间到15秒
              maximumAge: 60000
            })
          })
          
          console.log('获取到位置信息:', position.coords)
          
          const locationData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          }
          
          console.log('发送位置数据到服务器:', locationData)
          
          const response = await fetch('/api/location/save-current-location', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(locationData)
          })
          
          const data = await response.json()
          
          if (data.success) {
            this.form.address = data.data.address
            this.searchKeyword = data.data.address
            this.showSearchResults = false
            this.locationStatus = 'success'
            console.log('位置获取成功:', data.data.address)
          } else {
            console.error('服务器返回错误:', data.message)
            this.locationStatus = 'error'
            this.locationError = '位置解析失败，请手动输入地址'
            alert('位置解析失败，请手动输入地址')
          }
        } catch (error) {
          console.error('获取位置失败:', error)
          this.locationStatus = 'error'
          
          // 根据错误类型提供不同的解决方案
          let errorMessage = '获取位置失败'
          let solution = ''
          
          if (error.code === 1) {
            errorMessage = '定位权限被拒绝'
            this.locationError = '定位权限被拒绝'
            solution = '\n\n解决方案：\n1. 点击地址栏左侧的定位图标\n2. 选择"允许"定位权限\n3. 刷新页面后重试'
          } else if (error.code === 2) {
            errorMessage = '无法获取位置信息'
            this.locationError = '无法获取位置信息'
            solution = '\n\n解决方案：\n1. 检查网络连接\n2. 确保GPS已开启\n3. 尝试在室外环境重试'
          } else if (error.code === 3) {
            errorMessage = '定位请求超时'
            this.locationError = '定位请求超时'
            solution = '\n\n解决方案：\n1. 检查网络连接\n2. 稍后重试\n3. 或手动输入地址'
          } else if (error.message.includes('NetworkError') || error.message.includes('Failed to fetch')) {
            errorMessage = '网络连接失败'
            this.locationError = '网络连接失败'
            solution = '\n\n解决方案：\n1. 检查网络连接\n2. 确保后端服务正在运行\n3. 稍后重试'
          } else {
            this.locationError = '获取位置失败'
            solution = '\n\n解决方案：\n1. 检查浏览器定位权限\n2. 刷新页面重试\n3. 或手动输入地址'
          }
          
          alert(errorMessage + solution)
        }
      } else {
        this.locationStatus = 'error'
        this.locationError = '浏览器不支持地理位置功能'
        alert('您的浏览器不支持地理位置功能\n\n解决方案：\n1. 使用现代浏览器（Chrome、Firefox、Safari等）\n2. 或手动输入地址')
      }
    },


  }
}
</script>

<style scoped>
.address-container {
  max-width: 800px;
  margin: 60px auto;
  padding: 32px;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 2px 8px #e0e0e0;
}

.address-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.back-btn {
  background: none;
  border: 1px solid #ddd;
  color: #666;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.back-btn:hover {
  background: #f5f5f5;
  border-color: #ccc;
}

.address-header h1 {
  margin: 0;
  color: #333;
  font-size: 24px;
  font-weight: 600;
}

.add-address-btn {
  background: #ff4d4f;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s;
}

.add-address-btn:hover {
  background: #ff7875;
}

.address-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.address-item {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 20px;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.address-item:hover {
  border-color: #ff4d4f;
  box-shadow: 0 2px 8px rgba(255, 77, 79, 0.1);
}

.address-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.address-info {
  flex: 1;
}

.address-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
  line-height: 1.4;
}

.contact-info {
  color: #666;
  font-size: 14px;
}

.contact-name {
  margin-right: 12px;
}

.address-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.edit-btn, .delete-btn {
  padding: 6px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
}

.edit-btn {
  color: #ff4d4f;
  border-color: #ff4d4f;
}

.edit-btn:hover {
  background: #ff4d4f;
  color: white;
}

.delete-btn {
  color: #ff4d4f;
  border-color: #ff4d4f;
}

.delete-btn:hover {
  background: #ff4d4f;
  color: white;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #999;
}

.empty-state p {
  margin: 0 0 24px 0;
  font-size: 16px;
}

.add-first-btn {
  background: #ff4d4f;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s;
}

.add-first-btn:hover {
  background: #ff7875;
}

/* 对话框样式 */
.dialog-mask {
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

.address-dialog {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.dialog-header h3 {
  margin: 0;
  color: #333;
  font-size: 18px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dialog-body {
  padding: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #333;
  font-weight: 500;
}

.form-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  box-sizing: border-box;
}

.form-input:focus {
  outline: none;
  border-color: #ff6b35;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px;
  border-top: 1px solid #f0f0f0;
}

.cancel-btn, .save-btn {
  padding: 10px 20px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  border: 1px solid;
}

.cancel-btn {
  background: white;
  color: #666;
  border-color: #ddd;
}

.save-btn {
  background: #ff4d4f;
  color: white;
  border-color: #ff4d4f;
}

.cancel-btn:hover {
  background: #f5f5f5;
}

.save-btn:hover {
  background: #ff7875;
}

/* 地址选择器样式 */
.address-selector {
  position: relative;
}

.search-input-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.search-input {
  flex: 1;
}

.map-btn {
  background: #ff4d4f;
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.2s;
  white-space: nowrap;
}

.map-btn:hover {
  background: #ff7875;
}

.search-suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  max-height: 300px;
  overflow-y: auto;
}

.suggestions-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
  font-size: 12px;
  color: #666;
}

.suggestions-count {
  color: #999;
}

.suggestion-item {
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.2s;
  border-bottom: 1px solid #f0f0f0;
}

.suggestion-item:hover {
  background: #f5f5f5;
}

.suggestion-item:last-child {
  border-bottom: none;
}

.suggestion-content {
  flex: 1;
}

.suggestion-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.suggestion-address {
  font-size: 12px;
  color: #666;
  margin-bottom: 2px;
}

.suggestion-type {
  font-size: 11px;
  color: #999;
}

.current-location-option {
  padding: 12px 16px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  margin-top: 8px;
  cursor: pointer;
  transition: all 0.2s;
  background: #f8f9fa;
}

.current-location-option:hover {
  background: #e9ecef;
  border-color: #007bff;
}

.current-location-option.loading {
  background: #fff3cd;
  border-color: #ffc107;
  cursor: not-allowed;
}

.current-location-option.success {
  background: #d4edda;
  border-color: #28a745;
}

.current-location-option.error {
  background: #f8d7da;
  border-color: #dc3545;
}

.option-content {
  flex: 1;
}

.option-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 2px;
}

.option-desc {
  font-size: 12px;
  color: #666;
}

.no-results {
  padding: 20px 16px;
  text-align: center;
  color: #999;
}

.no-results-title {
  font-size: 14px;
  margin-bottom: 4px;
}

.no-results-desc {
  font-size: 12px;
}

.searching-indicator {
  padding: 16px;
  text-align: center;
  color: #666;
}

.searching-text {
  font-size: 14px;
}


</style> 