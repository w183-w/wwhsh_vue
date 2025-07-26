// =========================
// 商家首页（MerchantIndex）
// =========================
<template>
  <div class="merchant-index">
    <!-- 页面头部 -->
    <div class="header">
      <h2>商家管理平台</h2>
      <div class="merchant-info">
        <span>欢迎，{{ merchantInfo.username }}</span>
        <span>联系方式：{{ merchantInfo.contact }}</span>
      </div>
    </div>

    <!-- 操作区域 -->
    <div class="actions">
      <button @click="showAddShopModal = true" class="add-btn">
        添加店铺
      </button>
    </div>

    <!-- 店铺列表 -->
    <div class="shop-list">
      <h3>我的店铺</h3>
      <div v-if="shops.length === 0" class="empty-state">
        <p>暂无店铺，点击上方按钮添加第一个店铺</p>
      </div>
      <div v-else class="shop-grid">
        <div v-for="shop in shops" :key="shop.id" class="shop-card">
          <div class="shop-image">
            <img v-if="shop.imageUrl" :src="getImageUrl(shop.imageUrl)" :alt="shop.name" @error="handleImageError">
            <div v-else class="no-image">暂无图片</div>
          </div>
          <div class="shop-info">
            <h4>{{ shop.name }}</h4>
            <p class="description">{{ shop.description || '暂无描述' }}</p>
            <div class="shop-details">
              <span class="platform">{{ shop.platform }}</span>
              <span class="quota">名额：{{ shop.quota }}</span>
              <span class="rebate">{{ shop.rebateRule }}</span>
              <span v-if="shop.address" class="address">地址：{{ shop.address }}</span>
              <span v-if="shop.highRebate" class="high-rebate">高返现</span>
              <span v-if="shop.bigBrand" class="big-brand">大牌</span>
              <span v-if="shop.types" class="types">类型：{{ shop.types }}</span>
              <span v-if="shop.activityType" class="activity-type">活动：{{ shop.activityType }}</span>
            </div>
            <div class="shop-actions">
              <button @click="editShop(shop)" class="edit-btn">编辑</button>
              <button @click="deleteShop(shop.id)" class="delete-btn">删除</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 添加店铺模态框 -->
    <div v-if="showAddShopModal" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>添加新店铺</h3>
          <button @click="closeModal" class="close-btn">&times;</button>
        </div>
        
        <form @submit.prevent="addShop" class="shop-form">
          <div class="form-group">
            <label for="shopName">店铺名称 *</label>
            <input 
              id="shopName"
              v-model="newShop.name" 
              type="text" 
              required
              placeholder="请输入店铺名称"
            >
          </div>

          <div class="form-group">
            <label for="shopDescription">店铺描述</label>
            <textarea 
              id="shopDescription"
              v-model="newShop.description" 
              placeholder="请输入店铺描述"
              rows="3"
            ></textarea>
          </div>

          <div class="form-group">
            <label for="shopImage">店铺海报</label>
            <input 
              id="shopImage"
              type="file" 
              @change="handleImageUpload"
              accept="image/*"
            >
            <div v-if="imagePreview" class="image-preview">
              <img :src="imagePreview" alt="预览">
            </div>
          </div>

          <div class="form-group">
            <label for="shopPlatform">平台 *</label>
            <select id="shopPlatform" v-model="newShop.platform" required>
              <option value="">请选择平台</option>
              <option value="美团">美团</option>
              <option value="饿了么">饿了么</option>
              <option value="抖音">抖音</option>
              <option value="京东">京东</option>
              <option value="淘宝闪购">淘宝闪购</option>
            </select>
          </div>

          <div class="form-group">
            <label for="shopFeedback">反馈要求 *</label>
            <select id="shopFeedback" v-model="newShop.needFeedback" required>
              <option value="">请选择反馈要求</option>
              <option :value="true">需要反馈</option>
              <option :value="false">不需要反馈</option>
            </select>
          </div>

          <div class="form-group">
            <label for="shopQuota">活动名额 *</label>
            <input 
              id="shopQuota"
              v-model.number="newShop.quota" 
              type="number" 
              required
              min="1"
              placeholder="请输入活动名额"
            >
          </div>

          <div class="form-group">
            <label for="shopRebate">返现规则 *</label>
            <input 
              id="shopRebate"
              v-model="newShop.rebateRule" 
              type="text" 
              required
              placeholder="例如：25返10"
            >
          </div>

          <div class="form-group">
            <label for="shopAddress">店铺地址 *</label>
            <input 
              id="shopAddress"
              v-model="newShop.address" 
              type="text" 
              required
              placeholder="请输入店铺地址"
            >
            <button type="button" @click="getLocation" class="location-btn">获取当前位置</button>
          </div>

          <div class="form-group">
            <label for="shopHighRebate">是否高返现</label>
            <select id="shopHighRebate" v-model="newShop.highRebate">
              <option :value="true">是</option>
              <option :value="false">否</option>
            </select>
          </div>

          <div class="form-group">
            <label for="shopBigBrand">是否大牌</label>
            <select id="shopBigBrand" v-model="newShop.bigBrand">
              <option :value="true">是</option>
              <option :value="false">否</option>
            </select>
          </div>

          <div class="form-group">
            <label for="shopTypes">店铺类型（多选）</label>
            <div class="checkbox-group">
              <label v-for="type in shopTypes" :key="type">
                <input type="checkbox" :value="type" v-model="newShop.selectedTypes">
                {{ type }}
              </label>
            </div>
          </div>

          <div class="form-group">
            <label for="shopActivityType">活动类型</label>
            <select id="shopActivityType" v-model="newShop.activityType">
              <option value="">请选择活动类型</option>
              <option value="汪汪霸王餐">汪汪霸王餐</option>
              <option value="美团试吃官">美团试吃官</option>
              <option value="饿了么美食探">饿了么美食探</option>
            </select>
          </div>

          <div class="form-group">
            <label for="shopServiceType">服务类型 *</label>
            <select id="shopServiceType" v-model="newShop.serviceType" required>
              <option value="">请选择服务类型</option>
              <option value="外卖上门">外卖上门</option>
              <option value="到店团购">到店团购</option>
            </select>
          </div>

          <div class="form-actions">
            <button type="button" @click="closeModal" class="cancel-btn">取消</button>
            <button type="submit" class="submit-btn" :disabled="isSubmitting">
              {{ isSubmitting ? '添加中...' : '添加店铺' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- 编辑店铺模态框 -->
    <div v-if="showEditShopModal" class="modal-overlay" @click="closeEditModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>编辑店铺</h3>
          <button @click="closeEditModal" class="close-btn">&times;</button>
        </div>
        
        <form @submit.prevent="updateShop" class="shop-form">
          <div class="form-group">
            <label for="editShopName">店铺名称 *</label>
            <input 
              id="editShopName"
              v-model="editingShop.name" 
              type="text" 
              required
              placeholder="请输入店铺名称"
            >
          </div>

          <div class="form-group">
            <label for="editShopDescription">店铺描述</label>
            <textarea 
              id="editShopDescription"
              v-model="editingShop.description" 
              placeholder="请输入店铺描述"
              rows="3"
            ></textarea>
          </div>

          <div class="form-group">
            <label for="editShopImage">店铺海报</label>
            <input 
              id="editShopImage"
              type="file" 
              @change="handleEditImageUpload"
              accept="image/*"
            >
            <div v-if="editImagePreview" class="image-preview">
              <img :src="editImagePreview" alt="预览">
            </div>
            <div v-if="editingShop.imageUrl" class="current-image">
              <p>当前图片：</p>
              <img :src="getImageUrl(editingShop.imageUrl)" alt="当前图片" style="max-width: 200px;">
            </div>
          </div>

          <div class="form-group">
            <label for="editShopPlatform">平台 *</label>
            <select id="editShopPlatform" v-model="editingShop.platform" required>
              <option value="">请选择平台</option>
              <option value="美团">美团</option>
              <option value="饿了么">饿了么</option>
              <option value="抖音">抖音</option>
              <option value="京东">京东</option>
              <option value="淘宝闪购">淘宝闪购</option>
            </select>
          </div>

          <div class="form-group">
            <label for="editShopFeedback">反馈要求 *</label>
            <select id="editShopFeedback" v-model="editingShop.needFeedback" required>
              <option value="">请选择反馈要求</option>
              <option :value="true">需要反馈</option>
              <option :value="false">不需要反馈</option>
            </select>
          </div>

          <div class="form-group">
            <label for="editShopQuota">活动名额 *</label>
            <input 
              id="editShopQuota"
              v-model.number="editingShop.quota" 
              type="number" 
              required
              min="1"
              placeholder="请输入活动名额"
            >
          </div>

          <div class="form-group">
            <label for="editShopRebate">返现规则 *</label>
            <input 
              id="editShopRebate"
              v-model="editingShop.rebateRule" 
              type="text" 
              required
              placeholder="例如：25返10"
            >
          </div>

          <div class="form-group">
            <label for="editShopAddress">店铺地址 *</label>
            <input 
              id="editShopAddress"
              v-model="editingShop.address" 
              type="text" 
              required
              placeholder="请输入店铺地址"
            >
            <button type="button" @click="getEditLocation" class="location-btn">获取当前位置</button>
          </div>

          <div class="form-group">
            <label for="editShopHighRebate">是否高返现</label>
            <select id="editShopHighRebate" v-model="editingShop.highRebate">
              <option :value="true">是</option>
              <option :value="false">否</option>
            </select>
          </div>

          <div class="form-group">
            <label for="editShopBigBrand">是否大牌</label>
            <select id="editShopBigBrand" v-model="editingShop.bigBrand">
              <option :value="true">是</option>
              <option :value="false">否</option>
            </select>
          </div>

          <div class="form-group">
            <label for="editShopTypes">店铺类型（多选）</label>
            <div class="checkbox-group">
              <label v-for="type in shopTypes" :key="type">
                <input type="checkbox" :value="type" v-model="editingShop.selectedTypes">
                {{ type }}
              </label>
            </div>
          </div>

          <div class="form-group">
            <label for="editShopActivityType">活动类型</label>
            <select id="editShopActivityType" v-model="editingShop.activityType">
              <option value="">请选择活动类型</option>
              <option value="汪汪霸王餐">汪汪霸王餐</option>
              <option value="美团试吃官">美团试吃官</option>
              <option value="饿了么美食探">饿了么美食探</option>
            </select>
          </div>

          <div class="form-group">
            <label for="editShopServiceType">服务类型 *</label>
            <select id="editShopServiceType" v-model="editingShop.serviceType" required>
              <option value="">请选择服务类型</option>
              <option value="外卖上门">外卖上门</option>
              <option value="到店团购">到店团购</option>
            </select>
          </div>

          <div class="form-actions">
            <button type="button" @click="closeEditModal" class="cancel-btn">取消</button>
            <button type="submit" class="submit-btn" :disabled="isSubmitting">
              {{ isSubmitting ? '更新中...' : '更新店铺' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'MerchantIndex',
  data() {
    return {
      merchantInfo: {
        username: 'admin',
        contact: '13800138000'
      },
      shops: [],
      showAddShopModal: false,
      isSubmitting: false,
      imagePreview: null,
      newShop: {
        name: '',
        description: '',
        imageUrl: '',
        platform: '',
        needFeedback: null,
        quota: null,
        rebateRule: '',
        address: '',
        highRebate: false,
        bigBrand: false,
        selectedTypes: [],
        activityType: '',
        serviceType: ''
      },
      showEditShopModal: false,
      editingShop: {
        id: null,
        name: '',
        description: '',
        imageUrl: '',
        platform: '',
        needFeedback: null,
        quota: null,
        rebateRule: '',
        address: '',
        highRebate: false,
        bigBrand: false,
        selectedTypes: [],
        activityType: '',
        serviceType: ''
      },
      editImagePreview: null,
      shopTypes: ['餐饮', '零售', '服务', '娱乐', '生活服务', '其他']
    }
  },
  mounted() {
    this.loadShops()
  },
  methods: {
    async loadShops() {
      try {
        const merchantId = 2 // 当前登录的商家ID
        const response = await fetch(`http://localhost:8000/api/shop/merchant/${merchantId}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`, // 修正token键名
            'Content-Type': 'application/json'
          }
        })
        
        if (response.ok) {
          const result = await response.json()
          this.shops = result.data || []
        } else {
          console.error('获取店铺列表失败')
        }
      } catch (error) {
        console.error('获取店铺列表出错:', error)
      }
    },

    handleImageUpload(event) {
      const file = event.target.files[0]
      if (file) {
        // 创建预览
        const reader = new FileReader()
        reader.onload = (e) => {
          this.imagePreview = e.target.result
        }
        reader.readAsDataURL(file)
        
        // 上传文件到服务器
        this.uploadFile(file)
      }
    },

    async uploadFile(file) {
      try {
        const formData = new FormData()
        formData.append('file', file)
        
        const response = await fetch('http://localhost:8000/api/upload/image', {
          method: 'POST',
          body: formData
        })
        
        if (response.ok) {
          const result = await response.json()
          if (result.success) {
            // 设置图片URL为服务器返回的URL
            this.newShop.imageUrl = result.data.url
            console.log('图片上传成功:', this.newShop.imageUrl)
          } else {
            alert('图片上传失败：' + result.message)
          }
        } else {
          alert('图片上传失败，请重试')
        }
      } catch (error) {
        console.error('图片上传出错:', error)
        alert('图片上传失败，请检查网络连接')
      }
    },

    async addShop() {
      if (this.isSubmitting) return
      
      this.isSubmitting = true
      try {
        const shopData = {
          ...this.newShop,
          types: this.newShop.selectedTypes.join(','), // 将多选类型转为逗号分隔字符串
          merchantId: 2 // 当前登录的商家ID
        }

        const response = await fetch('http://localhost:8000/api/shop/add', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(shopData)
        })

        if (response.ok) {
          const result = await response.json()
          if (result.success) {
            alert('店铺添加成功！')
            this.closeModal()
            this.loadShops() // 重新加载店铺列表
          } else {
            alert('添加失败：' + result.message)
          }
        } else {
          alert('添加失败，请重试')
        }
      } catch (error) {
        console.error('添加店铺出错:', error)
        alert('添加失败，请检查网络连接')
      } finally {
        this.isSubmitting = false
      }
    },

    closeModal() {
      this.showAddShopModal = false
      this.resetForm()
    },

    resetForm() {
      this.newShop = {
        name: '',
        description: '',
        imageUrl: '',
        platform: '',
        needFeedback: null,
        quota: null,
        rebateRule: '',
        address: '',
        highRebate: false,
        bigBrand: false,
        selectedTypes: [],
        activityType: '',
        serviceType: ''
      }
      this.imagePreview = null
    },

    getLocation() {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;
            this.newShop.address = `${latitude},${longitude}`;
            console.log('当前位置:', this.newShop.address);
          },
          (error) => {
            console.error('获取位置失败:', error);
            alert('获取位置失败，请手动输入或检查权限。');
          }
        );
      } else {
        alert('您的浏览器不支持获取位置功能。');
      }
    },

    getEditLocation() {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;
            this.editingShop.address = `${latitude},${longitude}`;
            console.log('当前位置:', this.editingShop.address);
          },
          (error) => {
            console.error('获取位置失败:', error);
            alert('获取位置失败，请手动输入或检查权限。');
          }
        );
      } else {
        alert('您的浏览器不支持获取位置功能。');
      }
    },

    getImageUrl(url) {
      if (!url) {
        return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjVmNWY1Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuekuuS+i+WbvueJhzwvdGV4dD48L3N2Zz4=' // 返回一个内联的SVG图片作为默认图片
      }
      
      // 如果URL已经是完整路径，直接返回
      if (url.startsWith('http://') || url.startsWith('https://')) {
        return url
      }
      
      // 如果是相对路径，添加服务器地址
      if (url.startsWith('/')) {
        return `http://localhost:8000${url}`
      }
      
      // 默认添加服务器地址
      return `http://localhost:8000/${url}`
    },

    handleImageError(event) {
      console.log('图片加载失败:', event.target.src)
      // 设置一个内联的SVG图片作为默认图片
      event.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjVmNWY1Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuekuuS+i+WbvueJhzwvdGV4dD48L3N2Zz4='
      event.target.onerror = null // 防止无限循环
    },

    editShop(shop) {
      this.editingShop = { 
        ...shop,
        selectedTypes: shop.types ? shop.types.split(',') : [], // 将逗号分隔字符串转为数组
        serviceType: shop.serviceType || '' // 将服务类型从逗号分隔字符串转为单个值
      }
      this.showEditShopModal = true
      this.editImagePreview = null // 清空预览
    },

    closeEditModal() {
      this.showEditShopModal = false
      this.resetEditForm()
    },

    resetEditForm() {
      this.editingShop = {
        id: null,
        name: '',
        description: '',
        imageUrl: '',
        platform: '',
        needFeedback: null,
        quota: null,
        rebateRule: '',
        address: '',
        highRebate: false,
        bigBrand: false,
        selectedTypes: [],
        activityType: '',
        serviceType: ''
      }
      this.editImagePreview = null
    },

    async handleEditImageUpload(event) {
      const file = event.target.files[0]
      if (file) {
        // 创建预览
        const reader = new FileReader()
        reader.onload = (e) => {
          this.editImagePreview = e.target.result
        }
        reader.readAsDataURL(file)
        
        // 上传文件到服务器
        await this.uploadEditFile(file)
      }
    },

    async uploadEditFile(file) {
      try {
        const formData = new FormData()
        formData.append('file', file)
        
        const response = await fetch('http://localhost:8000/api/upload/image', {
          method: 'POST',
          body: formData
        })
        
        if (response.ok) {
          const result = await response.json()
          if (result.success) {
            // 设置图片URL为服务器返回的URL
            this.editingShop.imageUrl = result.data.url
            console.log('编辑图片上传成功:', this.editingShop.imageUrl)
          } else {
            alert('图片上传失败：' + result.message)
          }
        } else {
          alert('图片上传失败，请重试')
        }
      } catch (error) {
        console.error('图片上传出错:', error)
        alert('图片上传失败，请检查网络连接')
      }
    },

    async updateShop() {
      if (this.isSubmitting) return
      
      this.isSubmitting = true
      try {
        const shopData = {
          ...this.editingShop,
          types: this.editingShop.selectedTypes.join(','), // 将多选类型转为逗号分隔字符串
          merchantId: 2 // 当前登录的商家ID
        }

        const response = await fetch(`http://localhost:8000/api/shop/${this.editingShop.id}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(shopData)
        })

        if (response.ok) {
          const result = await response.json()
          if (result.success) {
            alert('店铺更新成功！')
            this.closeEditModal()
            this.loadShops() // 重新加载店铺列表
            
            // 通知用户端刷新数据
            this.notifyUserRefresh()
          } else {
            alert('更新失败：' + result.message)
          }
        } else {
          alert('更新失败，请重试')
        }
      } catch (error) {
        console.error('更新店铺出错:', error)
        alert('更新失败，请检查网络连接')
      } finally {
        this.isSubmitting = false
      }
    },

    async deleteShop(shopId) {
      if (confirm('确定要删除此店铺吗？')) {
        try {
          const response = await fetch(`http://localhost:8000/api/shop/${shopId}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`,
              'Content-Type': 'application/json'
            }
          })

          if (response.ok) {
            const result = await response.json()
            if (result.success) {
              alert('店铺删除成功！')
              this.loadShops() // 重新加载店铺列表
              
              // 通知用户端刷新数据
              this.notifyUserRefresh()
            } else {
              alert('删除失败：' + result.message)
            }
          } else {
            alert('删除失败，请重试')
          }
        } catch (error) {
          console.error('删除店铺出错:', error)
          alert('删除失败，请检查网络连接')
        }
      }
    },

    // 通知用户端刷新数据
    notifyUserRefresh() {
      // 使用localStorage作为简单的消息传递机制
      const refreshMessage = {
        type: 'shop-update',
        timestamp: Date.now(),
        action: 'refresh'
      }
      localStorage.setItem('shopUpdateMessage', JSON.stringify(refreshMessage))
      
      console.log('已发送店铺更新通知')
    }
  }
}
</script>

<style scoped>
.merchant-index {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 2px solid #eee;
}

.header h2 {
  margin: 0;
  color: #333;
}

.merchant-info {
  display: flex;
  gap: 20px;
  color: #666;
}

.actions {
  margin-bottom: 30px;
}

.add-btn {
  background: #ff4d4f;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 16px;
  transition: background-color 0.2s;
}

.add-btn:hover {
  background: #ff7875;
}

.shop-list h3 {
  margin-bottom: 20px;
  color: #333;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #666;
  background: #f9f9f9;
  border-radius: 8px;
}

.shop-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.shop-card {
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
  background: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.shop-image {
  height: 200px;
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

.description {
  color: #666;
  margin-bottom: 15px;
  line-height: 1.4;
}

.shop-details {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.shop-details span {
  background: #f0f0f0;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: #666;
}

.high-rebate {
  background: #ff4d4f !important;
  color: white !important;
}

.big-brand {
  background: #1890ff !important;
  color: white !important;
}

.shop-actions {
  display: flex;
  gap: 10px;
  margin-top: 15px;
}

.shop-actions button {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.edit-btn {
  background: #888;
  color: white;
}

.edit-btn:hover {
  background: #555;
}

.delete-btn {
  background: #f44336;
  color: white;
}

.delete-btn:hover {
  background: #d32f2f;
}

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #eee;
}

.modal-header h3 {
  margin: 0;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
}

.close-btn:hover {
  color: #333;
}

.shop-form {
  padding: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: #4CAF50;
}

.image-preview {
  margin-top: 10px;
  max-width: 200px;
}

.image-preview img {
  width: 100%;
  border-radius: 4px;
}

.current-image {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #eee;
}

.current-image p {
  margin-bottom: 5px;
  color: #666;
}

.form-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 30px;
}

.cancel-btn {
  padding: 10px 20px;
  border: 1px solid #ddd;
  background: white;
  color: #666;
  border-radius: 4px;
  cursor: pointer;
}

.submit-btn {
  padding: 10px 20px;
  background: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.submit-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.submit-btn:hover:not(:disabled) {
  background: #45a049;
}

.location-btn {
  background: #1890ff;
  color: white;
  padding: 8px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.location-btn:hover {
  background: #40a9ff;
}

.checkbox-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
  cursor: pointer;
}

.checkbox-group input[type="checkbox"] {
  margin-right: 8px;
  transform: scale(1.2);
}
</style> 