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
      <button @click="showAddBargainModal = true" class="add-bargain-btn">
        添加砍价活动
      </button>
      <button @click="goToBargainRequests" class="bargain-requests-btn">
        砍价请求管理
      </button>
      <button @click="refreshQuotas" class="refresh-quota-btn" :disabled="isRefreshingQuotas">
        {{ isRefreshingQuotas ? '刷新中...' : '刷新名额' }}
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

    <!-- 砍价活动列表 -->
    <div class="bargain-list">
      <h3>我的砍价活动</h3>
      <div v-if="bargainActivities.length === 0" class="empty-state">
        <p>暂无砍价活动，点击上方按钮添加第一个砍价活动</p>
      </div>
      <div v-else class="bargain-grid">
        <div v-for="activity in bargainActivities" :key="activity.id" class="bargain-card">
          <div class="bargain-image">
            <img v-if="activity.imageUrl" :src="getImageUrl(activity.imageUrl)" :alt="activity.shopName" @error="handleImageError">
            <div v-else class="no-image">暂无图片</div>
          </div>
          <div class="bargain-info">
            <h4>{{ activity.shopName }}</h4>
            <p class="package-name">{{ activity.packageName }}</p>
            <p class="package-desc">{{ activity.packageDesc || '暂无描述' }}</p>
            <div class="bargain-details">
              <span class="category">{{ activity.category }}</span>
              <span class="original-price">原价：¥{{ activity.originalPrice }}</span>
              <span class="current-price">现价：¥{{ activity.currentPrice }}</span>
              <span class="discount-rate">优惠：{{ ((activity.originalPrice - activity.currentPrice) / activity.originalPrice * 100).toFixed(1) }}%</span>
              <span v-if="activity.address" class="address">地址：{{ activity.address }}</span>
            </div>
            <div class="bargain-actions">
              <button @click="editBargainActivity(activity)" class="edit-btn">编辑</button>
              <button @click="deleteBargainActivity(activity.id)" class="delete-btn">删除</button>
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
                  <!-- 显示选中的地址 -->
                  <div v-if="newShop.address" class="selected-address-display">
                    <span class="selected-address-text">{{ newShop.address }}</span>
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
            <div v-if="newShop.latitude && newShop.longitude" class="coordinates-info">
              坐标: {{ newShop.latitude.toFixed(6) }}, {{ newShop.longitude.toFixed(6) }}
            </div>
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
            <div class="address-selector">
                                <!-- 搜索输入框 -->
                  <div class="search-input-wrapper">
              <input 
                      v-model="editSearchKeyword" 
                      placeholder="输入地址关键词，如：餐厅、商场、小区等"
                      class="form-input search-input"
                      @input="onEditSearchInput"
                      @focus="showEditSearchResults = true"
                      @blur="handleEditSearchBlur"
                    />
                  </div>
              
              <!-- 搜索建议列表 -->
              <div v-if="showEditSearchResults && editSearchSuggestions.length > 0" class="search-suggestions">
                <div class="suggestions-header">
                  <span>搜索结果</span>
                  <span class="suggestions-count">{{ editSearchSuggestions.length }}个结果</span>
                </div>
                <div 
                  v-for="suggestion in editSearchSuggestions" 
                  :key="suggestion.id"
                  class="suggestion-item"
                  @click="selectEditSuggestion(suggestion)"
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
                v-if="showEditSearchResults && editSearchKeyword.length < 2" 
                class="current-location-option"
                :class="editLocationStatus"
                @click="editLocationStatus !== 'loading' && getEditCurrentLocation()"
              >
                <div class="option-content">
                  <div class="option-title">
                    <span v-if="editLocationStatus === 'loading'">正在获取位置...</span>
                    <span v-else-if="editLocationStatus === 'success'">位置获取成功</span>
                    <span v-else-if="editLocationStatus === 'error'">定位失败</span>
                    <span v-else>使用当前位置</span>
                  </div>
                  <div class="option-desc">
                    <span v-if="editLocationStatus === 'loading'">请稍候，正在获取您的位置</span>
                    <span v-else-if="editLocationStatus === 'success'">已自动填入当前位置</span>
                    <span v-else-if="editLocationStatus === 'error'">{{ editLocationError }}</span>
                    <span v-else>自动获取您当前所在位置</span>
                  </div>
                </div>
                </div>
                
              <!-- 无搜索结果提示 -->
              <div v-if="showEditSearchResults && editSearchKeyword.length >= 2 && editSearchSuggestions.length === 0 && !isEditSearching" class="no-results">
                <div class="no-results-content">
                  <div class="no-results-title">未找到相关地址</div>
                  <div class="no-results-desc">请尝试其他关键词或使用地图选择</div>
                      </div>
                    </div>
              
              <!-- 搜索中提示 -->
              <div v-if="isEditSearching" class="searching-indicator">
                <div class="searching-content">
                  <div class="searching-text">正在搜索...</div>
                  </div>
                </div>
              </div>
            <div v-if="editingShop.latitude && editingShop.longitude" class="coordinates-info">
              坐标: {{ editingShop.latitude.toFixed(6) }}, {{ editingShop.longitude.toFixed(6) }}
            </div>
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

    <!-- 砍价活动模态框（添加/编辑） -->
    <div v-if="showAddBargainModal" class="modal-overlay" @click="closeBargainModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ isEditingBargain ? '编辑砍价活动' : '添加砍价活动' }}</h3>
          <button @click="closeBargainModal" class="close-btn">&times;</button>
        </div>
        
        <form @submit.prevent="isEditingBargain ? updateBargainActivity() : addBargainActivity()" class="bargain-form">
          <div class="form-group">
            <label for="bargainPackageName">套餐名称 *</label>
            <input 
              id="bargainPackageName"
              v-model="isEditingBargain ? editingBargain.packageName : newBargain.packageName" 
              type="text" 
              required
              placeholder="请输入套餐名称"
            >
          </div>

          <div class="form-group">
            <label for="bargainPackageDesc">套餐描述</label>
            <textarea 
              id="bargainPackageDesc"
              v-model="isEditingBargain ? editingBargain.packageDesc : newBargain.packageDesc" 
              placeholder="请输入套餐描述"
              rows="3"
            ></textarea>
          </div>

          <div class="form-group">
            <label for="bargainImage">活动图片</label>
            <input 
              id="bargainImage"
              type="file" 
              @change="handleEditBargainImageUpload"
              accept="image/*"
            >
            <div v-if="(isEditingBargain ? editBargainImagePreview : bargainImagePreview)" class="image-preview">
              <img :src="isEditingBargain ? editBargainImagePreview : bargainImagePreview" alt="预览">
            </div>
            <!-- 显示当前图片（编辑模式） -->
            <div v-if="isEditingBargain && editingBargain.imageUrl && !editBargainImagePreview" class="current-image">
              <p>当前图片：</p>
              <img :src="getImageUrl(editingBargain.imageUrl)" alt="当前图片" style="max-width: 200px;">
            </div>
          </div>

          <div class="form-group">
            <label for="bargainShopName">店铺名称 *</label>
            <input 
              id="bargainShopName"
              v-model="isEditingBargain ? editingBargain.shopName : newBargain.shopName" 
              type="text" 
              required
              placeholder="请输入店铺名称"
            >
          </div>

          <div class="form-group">
            <label for="bargainCategory">店铺分类 *</label>
            <select id="bargainCategory" v-model="isEditingBargain ? editingBargain.category : newBargain.category" required>
              <option value="">请选择分类</option>
              <option value="美食">美食</option>
              <option value="服务">服务</option>
              <option value="零售">零售</option>
            </select>
          </div>

          <div class="form-group">
            <label for="bargainOriginalPrice">正常团购价格 *</label>
            <input 
              id="bargainOriginalPrice"
              v-model.number="isEditingBargain ? editingBargain.originalPrice : newBargain.originalPrice" 
              type="number" 
              required
              min="0"
              step="0.01"
              placeholder="请输入正常团购价格"
            >
          </div>

          <div class="form-group">
            <label for="bargainCurrentPrice">商家出价 *</label>
            <input 
              id="bargainCurrentPrice"
              v-model.number="isEditingBargain ? editingBargain.currentPrice : newBargain.currentPrice" 
              type="number" 
              required
              min="0"
              step="0.01"
              placeholder="请输入商家出价"
            >
          </div>

          <div class="form-group">
            <label for="bargainAddress">店铺地址 *</label>
            <div class="address-selector">
              <!-- 搜索输入框 -->
              <div class="search-input-wrapper">
                <input 
                  v-model="isEditingBargain ? editBargainSearchKeyword : bargainSearchKeyword" 
                  placeholder="输入地址关键词，如：餐厅、商场、小区等"
                  class="form-input search-input"
                  @input="isEditingBargain ? onEditBargainSearchInput : onBargainSearchInput"
                  @focus="isEditingBargain ? showEditBargainSearchResults = true : showBargainSearchResults = true"
                  @blur="isEditingBargain ? handleEditBargainSearchBlur : handleBargainSearchBlur"
                />
              </div>
              <!-- 显示选中的地址 -->
              <div v-if="(isEditingBargain ? editingBargain.address : newBargain.address)" class="selected-address-display">
                <span class="selected-address-text">{{ isEditingBargain ? editingBargain.address : newBargain.address }}</span>
              </div>
              
              <!-- 搜索建议列表 -->
              <div v-if="(isEditingBargain ? showEditBargainSearchResults : showBargainSearchResults) && (isEditingBargain ? editBargainSearchSuggestions : bargainSearchSuggestions).length > 0" class="search-suggestions">
                <div class="suggestions-header">
                  <span>搜索结果</span>
                  <span class="suggestions-count">{{ (isEditingBargain ? editBargainSearchSuggestions : bargainSearchSuggestions).length }}个结果</span>
                </div>
                <div 
                  v-for="suggestion in (isEditingBargain ? editBargainSearchSuggestions : bargainSearchSuggestions)" 
                  :key="suggestion.id"
                  class="suggestion-item"
                  @click="isEditingBargain ? selectEditBargainSuggestion(suggestion) : selectBargainSuggestion(suggestion)"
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
                v-if="(isEditingBargain ? showEditBargainSearchResults : showBargainSearchResults) && (isEditingBargain ? editBargainSearchKeyword : bargainSearchKeyword).length < 2" 
                class="current-location-option"
                :class="isEditingBargain ? editBargainLocationStatus : bargainLocationStatus"
                @click="(isEditingBargain ? editBargainLocationStatus : bargainLocationStatus) !== 'loading' && (isEditingBargain ? getEditBargainCurrentLocation() : getBargainCurrentLocation())"
              >
                <div class="option-content">
                  <div class="option-title">
                    <span v-if="(isEditingBargain ? editBargainLocationStatus : bargainLocationStatus) === 'loading'">正在获取位置...</span>
                    <span v-else-if="(isEditingBargain ? editBargainLocationStatus : bargainLocationStatus) === 'success'">位置获取成功</span>
                    <span v-else-if="(isEditingBargain ? editBargainLocationStatus : bargainLocationStatus) === 'error'">定位失败</span>
                    <span v-else>使用当前位置</span>
                  </div>
                  <div class="option-desc">
                    <span v-if="(isEditingBargain ? editBargainLocationStatus : bargainLocationStatus) === 'loading'">请稍候，正在获取您的位置</span>
                    <span v-else-if="(isEditingBargain ? editBargainLocationStatus : bargainLocationStatus) === 'success'">已自动填入当前位置</span>
                    <span v-else-if="(isEditingBargain ? editBargainLocationStatus : bargainLocationStatus) === 'error'">{{ isEditingBargain ? editBargainLocationError : bargainLocationError }}</span>
                    <span v-else>自动获取您当前所在位置</span>
                  </div>
                </div>
              </div>
              
              <!-- 无搜索结果提示 -->
              <div v-if="(isEditingBargain ? showEditBargainSearchResults : showBargainSearchResults) && (isEditingBargain ? editBargainSearchKeyword : bargainSearchKeyword).length >= 2 && (isEditingBargain ? editBargainSearchSuggestions : bargainSearchSuggestions).length === 0 && !(isEditingBargain ? isEditBargainSearching : isBargainSearching)" class="no-results">
                <div class="no-results-content">
                  <div class="no-results-title">未找到相关地址</div>
                  <div class="no-results-desc">请尝试其他关键词或使用地图选择</div>
                </div>
              </div>
              
              <!-- 搜索中提示 -->
              <div v-if="isEditingBargain ? isEditBargainSearching : isBargainSearching" class="searching-indicator">
                <div class="searching-content">
                  <div class="searching-text">正在搜索...</div>
                </div>
              </div>
            </div>
            <div v-if="(isEditingBargain ? editingBargain.latitude : newBargain.latitude) && (isEditingBargain ? editingBargain.longitude : newBargain.longitude)" class="coordinates-info">
              坐标: {{ (isEditingBargain ? editingBargain.latitude : newBargain.latitude).toFixed(6) }}, {{ (isEditingBargain ? editingBargain.longitude : newBargain.longitude).toFixed(6) }}
            </div>
          </div>

          <div class="form-actions">
            <button type="button" @click="closeBargainModal" class="cancel-btn">取消</button>
            <button type="submit" class="submit-btn" :disabled="isSubmitting">
              {{ isSubmitting ? (isEditingBargain ? '更新中...' : '添加中...') : (isEditingBargain ? '更新砍价活动' : '添加砍价活动') }}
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
        contact: '13800138000',
        id: null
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
        serviceType: '',
        latitude: null,
        longitude: null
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
        serviceType: '',
        latitude: null,
        longitude: null
      },
      editImagePreview: null,
      shopTypes: ['餐饮', '零售', '服务', '娱乐', '生活服务', '其他'],
      // 新增店铺地址选择相关数据
      searchKeyword: '',
      searchSuggestions: [],
      showSearchResults: false,
      isSearching: false,
      locationStatus: 'idle', // 定位状态：idle, loading, success, error
      locationError: null,
      searchTimeout: null,
      
      // 编辑店铺地址选择相关数据
      editSearchKeyword: '',
      editSearchSuggestions: [],
      showEditSearchResults: false,
      isEditSearching: false,
      editLocationStatus: 'idle',
      editLocationError: null,
      editSearchTimeout: null,
      
      // 旧的地址选择数据（保留兼容性）
      showMapModal: false,
      mapSearchAddress: '',
      tempLatitude: null,
      tempLongitude: null,
      showEditMapModal: false,
      editMapSearchAddress: '',
      editTempLatitude: null,
      editTempLongitude: null,
      
      // 砍价活动相关数据
      showAddBargainModal: false,
      newBargain: {
        packageName: '',
        packageDesc: '',
        shopName: '',
        category: '',
        originalPrice: null,
        currentPrice: null,
        address: '',
        latitude: null,
        longitude: null,
        imageUrl: ''
      },
      bargainSearchKeyword: '',
      bargainSearchSuggestions: [],
      showBargainSearchResults: false,
      isBargainSearching: false,
      bargainLocationStatus: 'idle',
      bargainLocationError: null,
      bargainSearchTimeout: null,
      
      // 砍价活动列表数据
      bargainActivities: [],
      bargainImagePreview: null,
      
      // 编辑砍价活动相关数据
      isEditingBargain: false,
      editingBargain: {
        id: null,
        packageName: '',
        packageDesc: '',
        shopName: '',
        category: '',
        originalPrice: null,
        currentPrice: null,
        address: '',
        latitude: null,
        longitude: null,
        imageUrl: ''
      },
      editBargainImagePreview: null,
      editBargainSearchKeyword: '',
      editBargainSearchSuggestions: [],
      showEditBargainSearchResults: false,
      isEditBargainSearching: false,
      editBargainLocationStatus: 'idle',
      editBargainLocationError: null,
      editBargainSearchTimeout: null,
      isRefreshingQuotas: false
    }
  },
  mounted() {
    this.loadMerchantInfo()
    this.loadShops()
    this.loadBargainActivities()
  },
  methods: {
    loadMerchantInfo() {
      console.log('开始加载商家信息...')
      const merchantInfoStr = localStorage.getItem('merchantInfo')
      console.log('localStorage中的merchantInfo:', merchantInfoStr)
      
      if (merchantInfoStr) {
        try {
          this.merchantInfo = JSON.parse(merchantInfoStr)
          console.log('解析后的商家信息:', this.merchantInfo)
        } catch (error) {
          console.error('解析商家信息失败:', error)
          // 解析失败时清空商家信息
          this.merchantInfo = null
        }
      }
      
      const merchantId = localStorage.getItem('merchantId')
      console.log('localStorage中的merchantId:', merchantId)
      
      // 如果没有商家信息，说明未登录或登录信息丢失
      if (!this.merchantInfo || !this.merchantInfo.id) {
        console.error('商家信息不完整，请重新登录')
        alert('登录信息已失效，请重新登录')
        this.$router.push('/merchant-login')
        return
      }
      
      console.log('最终商家信息:', this.merchantInfo)
    },
    
    async loadShops() {
      try {
        // 确保有商家信息
        if (!this.merchantInfo || !this.merchantInfo.id) {
          console.error('商家信息不完整，无法加载店铺')
          return
        }
        
        const merchantId = this.merchantInfo.id
        console.log('加载店铺，商家ID:', merchantId)
        const response = await fetch(`/api/shop/merchant/${merchantId}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`, // 修正token键名
            'Content-Type': 'application/json'
          }
        })
        
        if (response.ok) {
          const result = await response.json()
          console.log('获取到的店铺数据:', result.data)
          this.shops = result.data || []
          console.log('更新后的shops数组:', this.shops)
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
        
        const response = await fetch('/api/upload/image', {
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
        // 确保有商家信息
        if (!this.merchantInfo || !this.merchantInfo.id) {
          alert('商家信息不完整，请重新登录')
          this.$router.push('/merchant-login')
          return
        }
        
        const shopData = {
          ...this.newShop,
          types: this.newShop.selectedTypes.join(','), // 将多选类型转为逗号分隔字符串
          merchantId: this.merchantInfo.id
        }

        const response = await fetch('/api/shop/add', {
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
        serviceType: '',
        latitude: null,
        longitude: null
      }
      this.imagePreview = null
      // 重置地址选择相关数据
      this.searchKeyword = ''
      this.searchSuggestions = []
      this.showSearchResults = false
      this.isSearching = false
      this.locationStatus = 'idle'
      this.locationError = null
    },

    getLocation() {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;
            this.newShop.address = `${latitude},${longitude}`;
            this.newShop.latitude = latitude;
            this.newShop.longitude = longitude;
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
            this.editingShop.latitude = latitude;
            this.editingShop.longitude = longitude;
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
        serviceType: shop.serviceType || '', // 将服务类型从逗号分隔字符串转为单个值
        latitude: shop.latitude || null,
        longitude: shop.longitude || null
      }
      // 初始化编辑地址选择相关数据
      this.editSearchKeyword = shop.address || ''
      this.editSearchSuggestions = []
      this.showEditSearchResults = false
      this.isEditSearching = false
      this.editLocationStatus = 'idle'
      this.editLocationError = null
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
        serviceType: '',
        latitude: null,
        longitude: null
      }
      this.editImagePreview = null
      // 重置编辑地址选择相关数据
      this.editSearchKeyword = ''
      this.editSearchSuggestions = []
      this.showEditSearchResults = false
      this.isEditSearching = false
      this.editLocationStatus = 'idle'
      this.editLocationError = null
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
        
        const response = await fetch('/api/upload/image', {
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
        // 确保有商家信息
        if (!this.merchantInfo || !this.merchantInfo.id) {
          alert('商家信息不完整，请重新登录')
          this.$router.push('/merchant-login')
          return
        }
        
        const shopData = {
          ...this.editingShop,
          types: this.editingShop.selectedTypes.join(','), // 将多选类型转为逗号分隔字符串
          merchantId: this.merchantInfo.id
        }

        const response = await fetch(`/api/shop/${this.editingShop.id}`, {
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
          const response = await fetch(`/api/shop/${shopId}`, {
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
    },

    searchAddress() {
      if (this.mapSearchAddress) {
        // 模拟地址搜索，实际项目中可以集成地图API
        const mockAddresses = [
          { address: '北京市朝阳区望京SOHO', lat: 39.999, lng: 116.481 },
          { address: '上海市静安区南京西路', lat: 31.230, lng: 121.473 },
          { address: '广州市天河区珠江新城', lat: 23.129, lng: 113.264 },
          { address: '深圳市南山区科技园', lat: 22.540, lng: 113.934 },
          { address: '杭州市西湖区文三路', lat: 30.274, lng: 120.155 }
        ];
        
        // 根据搜索关键词匹配地址
        const matchedAddress = mockAddresses.find(addr => 
          addr.address.includes(this.mapSearchAddress)
        );
        
        if (matchedAddress) {
          this.tempLatitude = matchedAddress.lat;
          this.tempLongitude = matchedAddress.lng;
          this.mapSearchAddress = matchedAddress.address;
        } else {
          // 如果没有匹配到，使用默认坐标
          this.tempLatitude = 39.999;
          this.tempLongitude = 116.481;
        }
      }
    },

    confirmMapLocation() {
      if (this.tempLatitude && this.tempLongitude) {
        this.newShop.latitude = parseFloat(this.tempLatitude);
        this.newShop.longitude = parseFloat(this.tempLongitude);
        // 根据坐标设置地址
        const mockAddresses = [
          { lat: 39.999, lng: 116.481, address: '北京市朝阳区望京SOHO' },
          { lat: 31.230, lng: 121.473, address: '上海市静安区南京西路' },
          { lat: 23.129, lng: 113.264, address: '广州市天河区珠江新城' },
          { lat: 22.540, lng: 113.934, address: '深圳市南山区科技园' },
          { lat: 30.274, lng: 120.155, address: '杭州市西湖区文三路' }
        ];
        
        // 找到最接近的地址
        const closestAddress = mockAddresses.reduce((closest, addr) => {
          const distance = Math.sqrt(
            Math.pow(addr.lat - this.newShop.latitude, 2) + 
            Math.pow(addr.lng - this.newShop.longitude, 2)
          );
          if (!closest || distance < closest.distance) {
            return { ...addr, distance };
          }
          return closest;
        }, null);
        
        this.newShop.address = closestAddress ? closestAddress.address : `${this.newShop.latitude},${this.newShop.longitude}`;
        this.showMapModal = false;
        console.log('地图位置已确认:', this.newShop.latitude, this.newShop.longitude);
      } else {
        alert('请先选择地图上的位置。');
      }
    },

    searchEditAddress() {
      if (this.editMapSearchAddress) {
        // 模拟地址搜索，实际项目中可以集成地图API
        const mockAddresses = [
          { address: '北京市朝阳区望京SOHO', lat: 39.999, lng: 116.481 },
          { address: '上海市静安区南京西路', lat: 31.230, lng: 121.473 },
          { address: '广州市天河区珠江新城', lat: 23.129, lng: 113.264 },
          { address: '深圳市南山区科技园', lat: 22.540, lng: 113.934 },
          { address: '杭州市西湖区文三路', lat: 30.274, lng: 120.155 }
        ];
        
        // 根据搜索关键词匹配地址
        const matchedAddress = mockAddresses.find(addr => 
          addr.address.includes(this.editMapSearchAddress)
        );
        
        if (matchedAddress) {
          this.editTempLatitude = matchedAddress.lat;
          this.editTempLongitude = matchedAddress.lng;
          this.editMapSearchAddress = matchedAddress.address;
        } else {
          // 如果没有匹配到，使用默认坐标
          this.editTempLatitude = 39.999;
          this.editTempLongitude = 116.481;
        }
      }
    },

    confirmEditMapLocation() {
      if (this.editTempLatitude && this.editTempLongitude) {
        this.editingShop.latitude = parseFloat(this.editTempLatitude);
        this.editingShop.longitude = parseFloat(this.editTempLongitude);
        // 根据坐标设置地址
        const mockAddresses = [
          { lat: 39.999, lng: 116.481, address: '北京市朝阳区望京SOHO' },
          { lat: 31.230, lng: 121.473, address: '上海市静安区南京西路' },
          { lat: 23.129, lng: 113.264, address: '广州市天河区珠江新城' },
          { lat: 22.540, lng: 113.934, address: '深圳市南山区科技园' },
          { lat: 30.274, lng: 120.155, address: '杭州市西湖区文三路' }
        ];
        
        // 找到最接近的地址
        const closestAddress = mockAddresses.reduce((closest, addr) => {
          const distance = Math.sqrt(
            Math.pow(addr.lat - this.editingShop.latitude, 2) + 
            Math.pow(addr.lng - this.editingShop.longitude, 2)
          );
          if (!closest || distance < closest.distance) {
            return { ...addr, distance };
          }
          return closest;
        }, null);
        
        this.editingShop.address = closestAddress ? closestAddress.address : `${this.editingShop.latitude},${this.editingShop.longitude}`;
        this.showEditMapModal = false;
        console.log('地图位置已确认:', this.editingShop.latitude, this.editingShop.longitude);
      } else {
        alert('请先选择地图上的位置。');
      }
    },

    // =========================
    // 新增店铺地址选择相关方法
    // =========================
    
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
      this.newShop.address = fullAddress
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
            this.newShop.address = data.data.address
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



    // =========================
    // 编辑店铺地址选择相关方法
    // =========================
    
    // 编辑店铺地址搜索相关方法
    async onEditSearchInput() {
      // 清除之前的定时器
      if (this.editSearchTimeout) {
        clearTimeout(this.editSearchTimeout)
      }
      
      // 设置防抖延迟
      this.editSearchTimeout = setTimeout(async () => {
        if (this.editSearchKeyword.trim().length < 2) {
          this.editSearchSuggestions = []
          this.isEditSearching = false
          return
        }
        
        this.isEditSearching = true
        console.log('开始搜索编辑地址:', this.editSearchKeyword)
        
        try {
          const response = await fetch(`/api/location/search-address?keyword=${encodeURIComponent(this.editSearchKeyword)}`)
          console.log('编辑搜索响应状态:', response.status)
          
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`)
          }
          
          const data = await response.json()
          console.log('编辑搜索响应数据:', data)
          
          if (data.success) {
            this.editSearchSuggestions = data.data || []
            console.log('编辑搜索建议数量:', this.editSearchSuggestions.length)
          } else {
            console.error('编辑搜索失败:', data.message)
            this.editSearchSuggestions = []
          }
        } catch (error) {
          console.error('编辑搜索地址失败:', error)
          this.editSearchSuggestions = []
        } finally {
          this.isEditSearching = false
        }
      }, 300) // 300ms防抖延迟
    },
    
    handleEditSearchBlur() {
      // 延迟隐藏搜索结果，让用户有时间点击
      setTimeout(() => {
        this.showEditSearchResults = false
      }, 200)
    },
    
    selectEditSuggestion(suggestion) {
      // 保存完整的地址信息，包括标题和详细地址
      const fullAddress = suggestion.address ? `${suggestion.title} - ${suggestion.address}` : suggestion.title
      this.editingShop.address = fullAddress
      this.editSearchKeyword = suggestion.title
      this.showEditSearchResults = false
      this.editSearchSuggestions = []
    },
    
    async getEditCurrentLocation() {
      // 先检查定位权限
      if (!this.checkLocationPermission()) {
        return
      }
      
      // 设置定位状态为加载中
      this.editLocationStatus = 'loading'
      this.editLocationError = null
      
      if (navigator.geolocation) {
        try {
          console.log('开始获取编辑当前位置...')
          
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: true,
              timeout: 15000,
              maximumAge: 60000
            })
          })
          
          console.log('获取到编辑位置信息:', position.coords)
          
          const locationData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          }
          
          console.log('发送编辑位置数据到服务器:', locationData)
          
          const response = await fetch('/api/location/save-current-location', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(locationData)
          })
          
          const data = await response.json()
          
          if (data.success) {
            this.editingShop.address = data.data.address
            this.editSearchKeyword = data.data.address
            this.showEditSearchResults = false
            this.editLocationStatus = 'success'
            console.log('编辑位置获取成功:', data.data.address)
          } else {
            console.error('编辑服务器返回错误:', data.message)
            this.editLocationStatus = 'error'
            this.editLocationError = '位置解析失败，请手动输入地址'
            alert('位置解析失败，请手动输入地址')
          }
        } catch (error) {
          console.error('获取编辑位置失败:', error)
          this.editLocationStatus = 'error'
          this.editLocationError = '获取位置失败'
          alert('获取位置失败，请手动输入地址')
        }
      } else {
        this.editLocationStatus = 'error'
        this.editLocationError = '浏览器不支持地理位置功能'
        alert('您的浏览器不支持地理位置功能')
      }
    },

    // =========================
    // 砍价活动相关方法
    // =========================
    
    closeBargainModal() {
      this.showAddBargainModal = false
      this.resetBargainForm()
    },

    resetBargainForm() {
      this.newBargain = {
        packageName: '',
        packageDesc: '',
        shopName: '',
        category: '',
        originalPrice: null,
        currentPrice: null,
        address: '',
        latitude: null,
        longitude: null,
        imageUrl: ''
      }
      this.bargainSearchKeyword = ''
      this.bargainSearchSuggestions = []
      this.showBargainSearchResults = false
      this.isBargainSearching = false
      this.bargainLocationStatus = 'idle'
      this.bargainLocationError = null
      this.bargainImagePreview = null
    },



    // 砍价活动地址搜索相关方法
    async onBargainSearchInput() {
      if (this.bargainSearchTimeout) {
        clearTimeout(this.bargainSearchTimeout)
      }
      
      this.bargainSearchTimeout = setTimeout(async () => {
        if (this.bargainSearchKeyword.trim().length < 2) {
          this.bargainSearchSuggestions = []
          this.isBargainSearching = false
          return
        }
        
        this.isBargainSearching = true
        console.log('开始搜索砍价活动地址:', this.bargainSearchKeyword)
        
        try {
          const response = await fetch(`/api/location/search-address?keyword=${encodeURIComponent(this.bargainSearchKeyword)}`)
          
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`)
          }
          
          const data = await response.json()
          
          if (data.success) {
            this.bargainSearchSuggestions = data.data || []
          } else {
            this.bargainSearchSuggestions = []
          }
        } catch (error) {
          console.error('搜索砍价活动地址失败:', error)
          this.bargainSearchSuggestions = []
        } finally {
          this.isBargainSearching = false
        }
      }, 300)
    },
    
    handleBargainSearchBlur() {
      setTimeout(() => {
        this.showBargainSearchResults = false
      }, 200)
    },
    
    selectBargainSuggestion(suggestion) {
      const fullAddress = suggestion.address ? `${suggestion.title} - ${suggestion.address}` : suggestion.title
      this.newBargain.address = fullAddress
      this.bargainSearchKeyword = suggestion.title
      this.showBargainSearchResults = false
      this.bargainSearchSuggestions = []
    },
    
    async getBargainCurrentLocation() {
      if (!this.checkLocationPermission()) {
        return
      }
      
      this.bargainLocationStatus = 'loading'
      this.bargainLocationError = null
      
      if (navigator.geolocation) {
        try {
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: true,
              timeout: 15000,
              maximumAge: 60000
            })
          })
          
          const locationData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          }
          
          const response = await fetch('/api/location/save-current-location', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(locationData)
          })
          
          const data = await response.json()
          
          if (data.success) {
            this.newBargain.address = data.data.address
            this.bargainSearchKeyword = data.data.address
            this.showBargainSearchResults = false
            this.bargainLocationStatus = 'success'
            console.log('砍价活动位置获取成功:', data.data.address)
          } else {
            this.bargainLocationStatus = 'error'
            this.bargainLocationError = '位置解析失败，请手动输入地址'
            alert('位置解析失败，请手动输入地址')
          }
        } catch (error) {
          console.error('获取砍价活动位置失败:', error)
          this.bargainLocationStatus = 'error'
          this.bargainLocationError = '获取位置失败'
          alert('获取位置失败，请手动输入地址')
        }
      } else {
        this.bargainLocationStatus = 'error'
        this.bargainLocationError = '浏览器不支持地理位置功能'
        alert('您的浏览器不支持地理位置功能')
      }
    },

    // =========================
    // 砍价活动列表相关方法
    // =========================
    
    async loadBargainActivities() {
      try {
        // 确保有商家信息
        if (!this.merchantInfo || !this.merchantInfo.id) {
          console.error('商家信息不完整，无法加载砍价活动')
          return
        }
        
        const merchantId = this.merchantInfo.id
        const response = await fetch(`/api/bargain/merchant/${merchantId}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`,
            'Content-Type': 'application/json'
          }
        })
        
        if (response.ok) {
          const result = await response.json()
          this.bargainActivities = result.data || []
        } else {
          console.error('获取砍价活动列表失败')
        }
      } catch (error) {
        console.error('获取砍价活动列表出错:', error)
      }
    },

    async addBargainActivity() {
      if (this.isSubmitting) return
      
      // 验证价格
      if (this.newBargain.currentPrice >= this.newBargain.originalPrice) {
        alert('商家出价必须低于正常团购价格')
        return
      }
      
      this.isSubmitting = true
      try {
        // 确保有商家信息
        if (!this.merchantInfo || !this.merchantInfo.id) {
          alert('商家信息不完整，请重新登录')
          this.$router.push('/merchant-login')
          return
        }
        
        const bargainData = {
          ...this.newBargain,
          merchantId: this.merchantInfo.id
        }

        const response = await fetch('/api/bargain/add', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(bargainData)
        })

        if (response.ok) {
          const result = await response.json()
          if (result.success) {
            alert('砍价活动添加成功！')
            this.closeBargainModal()
            this.loadBargainActivities() // 重新加载砍价活动列表
          } else {
            alert('添加失败：' + result.message)
          }
        } else {
          alert('添加失败，请重试')
        }
      } catch (error) {
        console.error('添加砍价活动出错:', error)
        if (error.message.includes('Failed to fetch')) {
          alert('无法连接到服务器，请确保后端服务正在运行')
        } else {
          alert('添加失败，请检查网络连接')
        }
      } finally {
        this.isSubmitting = false
      }
    },

    editBargainActivity(activity) {
      // 设置编辑模式
      this.isEditingBargain = true
      this.editingBargain = { ...activity }
      // 只有当有图片URL时才设置预览，否则保持为null
      this.editBargainImagePreview = null // 清空预览，让模板逻辑处理显示
      this.editBargainSearchKeyword = activity.address || ''
      this.showAddBargainModal = true
      
      // 添加调试信息
      console.log('=== 编辑砍价活动 ===')
      console.log('isEditingBargain:', this.isEditingBargain)
      console.log('editingBargain:', this.editingBargain)
      console.log('showAddBargainModal:', this.showAddBargainModal)
    },

    async deleteBargainActivity(activityId) {
      if (confirm('确定要删除此砍价活动吗？')) {
        try {
          const response = await fetch(`/api/bargain/${activityId}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`,
              'Content-Type': 'application/json'
            }
          })

          if (response.ok) {
            const result = await response.json()
            if (result.success) {
              alert('砍价活动删除成功！')
              this.loadBargainActivities() // 重新加载砍价活动列表
            } else {
              alert('删除失败：' + result.message)
            }
          } else {
            alert('删除失败，请重试')
          }
        } catch (error) {
          console.error('删除砍价活动出错:', error)
          alert('删除失败，请检查网络连接')
        }
      }
    },

    handleBargainImageUpload(event) {
      const file = event.target.files[0]
      if (file) {
        // 创建预览
        const reader = new FileReader()
        reader.onload = (e) => {
          this.bargainImagePreview = e.target.result
        }
        reader.readAsDataURL(file)
        
        // 上传文件到服务器
        this.uploadBargainFile(file)
      }
    },

    async uploadBargainFile(file) {
      try {
        const formData = new FormData()
        formData.append('file', file)
        
        const response = await fetch('/api/upload/image', {
          method: 'POST',
          body: formData
        })
        
        if (response.ok) {
          const result = await response.json()
          if (result.success) {
            // 设置图片URL为服务器返回的URL
            this.newBargain.imageUrl = result.data.url
            console.log('砍价活动图片上传成功:', this.newBargain.imageUrl)
          } else {
            alert('图片上传失败：' + result.message)
          }
        } else {
          alert('图片上传失败，请重试')
        }
      } catch (error) {
        console.error('砍价活动图片上传出错:', error)
        alert('图片上传失败，请检查网络连接')
      }
    },

    // 编辑砍价活动相关方法
    handleEditBargainImageUpload(event) {
      console.log('=== 图片上传事件被触发 ===')
      console.log('事件对象:', event)
      console.log('isEditingBargain:', this.isEditingBargain)
      
      const file = event.target.files[0]
      console.log('选择的文件:', file)
      
      if (file) {
        console.log('文件信息:', {
          name: file.name,
          size: file.size,
          type: file.type
        })
        
        // 创建预览
        const reader = new FileReader()
        reader.onload = (e) => {
          console.log('文件预览创建成功')
          this.editBargainImagePreview = e.target.result
        }
        reader.readAsDataURL(file)
        
        // 上传文件到服务器
        console.log('开始上传文件到服务器...')
        this.uploadEditBargainFile(file)
      } else {
        console.log('没有选择文件')
      }
    },

    async uploadEditBargainFile(file) {
      try {
        const formData = new FormData()
        formData.append('file', file)
        
        const response = await fetch('/api/upload/image', {
          method: 'POST',
          body: formData
        })
        
        if (response.ok) {
          const result = await response.json()
          console.log('图片上传响应:', result)
          if (result.success) {
            // 设置图片URL为服务器返回的URL
            this.editingBargain.imageUrl = result.data.url
            console.log('编辑砍价活动图片上传成功:', this.editingBargain.imageUrl)
            console.log('当前editingBargain对象:', this.editingBargain)
          } else {
            alert('图片上传失败：' + result.message)
          }
        } else {
          alert('图片上传失败，请重试')
        }
      } catch (error) {
        console.error('编辑砍价活动图片上传出错:', error)
        alert('图片上传失败，请检查网络连接')
      }
    },

    async updateBargainActivity() {
      try {
        this.isSubmitting = true
        
        // 验证必填字段
        if (!this.editingBargain.packageName || !this.editingBargain.shopName || 
            !this.editingBargain.category || !this.editingBargain.originalPrice || 
            !this.editingBargain.currentPrice || !this.editingBargain.address) {
          alert('请填写所有必填字段')
          return
        }

        // 验证价格
        if (this.editingBargain.currentPrice >= this.editingBargain.originalPrice) {
          alert('商家出价必须低于正常团购价格')
          return
        }

        // 添加调试日志
        console.log('编辑砍价活动数据:', this.editingBargain)
        console.log('图片URL:', this.editingBargain.imageUrl)
        
        const bargainData = {
          packageName: this.editingBargain.packageName,
          packageDesc: this.editingBargain.packageDesc,
          shopName: this.editingBargain.shopName,
          category: this.editingBargain.category,
          originalPrice: this.editingBargain.originalPrice,
          currentPrice: this.editingBargain.currentPrice,
          address: this.editingBargain.address,
          latitude: this.editingBargain.latitude,
          longitude: this.editingBargain.longitude,
          imageUrl: this.editingBargain.imageUrl,
          merchantId: this.merchantInfo.id
        }
        
        console.log('发送到后端的数据:', bargainData)

        const response = await fetch(`/api/bargain/${this.editingBargain.id}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(bargainData)
        })
        
        if (response.ok) {
          const result = await response.json()
          if (result.success) {
            alert('砍价活动更新成功！')
            this.closeBargainModal()
            this.loadBargainActivities() // 重新加载砍价活动列表
          } else {
            alert('更新失败：' + result.message)
          }
        } else {
          alert('更新失败，请重试')
        }
      } catch (error) {
        console.error('更新砍价活动出错:', error)
        alert('更新失败，请检查网络连接')
      } finally {
        this.isSubmitting = false
      }
    },

    // 编辑砍价活动地址搜索相关方法
    onEditBargainSearchInput() {
      const keyword = this.editBargainSearchKeyword.trim()
      if (keyword.length < 2) {
        this.editBargainSearchSuggestions = []
        this.showEditBargainSearchResults = false
        return
      }

      // 清除之前的定时器
      if (this.editBargainSearchTimeout) {
        clearTimeout(this.editBargainSearchTimeout)
      }

      // 设置新的定时器
      this.editBargainSearchTimeout = setTimeout(() => {
        this.searchEditBargainAddress(keyword)
      }, 500)
    },

    async searchEditBargainAddress(keyword) {
      try {
        this.isEditBargainSearching = true
        this.showEditBargainSearchResults = true

        const response = await fetch(`https://restapi.amap.com/v3/place/text?key=YOUR_AMAP_KEY&keywords=${encodeURIComponent(keyword)}&city=杭州&output=json`)
        const data = await response.json()

        if (data.status === '1' && data.pois) {
          this.editBargainSearchSuggestions = data.pois.map(poi => ({
            id: poi.id,
            title: poi.name,
            address: poi.address,
            type: poi.type,
            location: poi.location
          }))
        } else {
          this.editBargainSearchSuggestions = []
        }
      } catch (error) {
        console.error('搜索编辑砍价活动地址出错:', error)
        this.editBargainSearchSuggestions = []
      } finally {
        this.isEditBargainSearching = false
      }
    },

    selectEditBargainSuggestion(suggestion) {
      this.editingBargain.address = suggestion.title
      const [lng, lat] = suggestion.location.split(',').map(Number)
      this.editingBargain.longitude = lng
      this.editingBargain.latitude = lat
      this.editBargainSearchKeyword = suggestion.title
      this.showEditBargainSearchResults = false
    },

    handleEditBargainSearchBlur() {
      setTimeout(() => {
        this.showEditBargainSearchResults = false
      }, 200)
    },

    async getEditBargainCurrentLocation() {
      try {
        this.editBargainLocationStatus = 'loading'
        this.editBargainLocationError = null

        if (!navigator.geolocation) {
          this.editBargainLocationStatus = 'error'
          this.editBargainLocationError = '浏览器不支持地理定位'
          return
        }

        const position = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 60000
          })
        })

        this.editingBargain.latitude = position.coords.latitude
        this.editingBargain.longitude = position.coords.longitude

        // 根据坐标获取地址
        try {
          const response = await fetch(`https://restapi.amap.com/v3/geocode/regeo?key=YOUR_AMAP_KEY&location=${position.coords.longitude},${position.coords.latitude}&output=json`)
          const data = await response.json()

          if (data.status === '1' && data.regeocode) {
            this.editingBargain.address = data.regeocode.formatted_address
            this.editBargainSearchKeyword = data.regeocode.formatted_address
          } else {
            this.editingBargain.address = `纬度: ${position.coords.latitude.toFixed(6)}, 经度: ${position.coords.longitude.toFixed(6)}`
            this.editBargainSearchKeyword = this.editingBargain.address
          }
        } catch (error) {
          console.error('获取编辑砍价活动地址出错:', error)
          this.editingBargain.address = `纬度: ${position.coords.latitude.toFixed(6)}, 经度: ${position.coords.longitude.toFixed(6)}`
          this.editBargainSearchKeyword = this.editingBargain.address
        }

        this.editBargainLocationStatus = 'success'
      } catch (error) {
        console.error('获取编辑砍价活动当前位置出错:', error)
        this.editBargainLocationStatus = 'error'
        this.editBargainLocationError = error.message
      }
    },

    resetBargainForm() {
      this.newBargain = {
        packageName: '',
        packageDesc: '',
        shopName: '',
        category: '',
        originalPrice: null,
        currentPrice: null,
        address: '',
        latitude: null,
        longitude: null,
        imageUrl: ''
      }
      this.bargainSearchKeyword = ''
      this.bargainSearchSuggestions = []
      this.showBargainSearchResults = false
      this.isBargainSearching = false
      this.bargainLocationStatus = 'idle'
      this.bargainLocationError = null
      this.bargainImagePreview = null
      
      // 重置编辑相关数据
      this.isEditingBargain = false
      this.editingBargain = {
        id: null,
        packageName: '',
        packageDesc: '',
        shopName: '',
        category: '',
        originalPrice: null,
        currentPrice: null,
        address: '',
        latitude: null,
        longitude: null,
        imageUrl: ''
      }
      this.editBargainImagePreview = null
      this.editBargainSearchKeyword = ''
      this.editBargainSearchSuggestions = []
      this.showEditBargainSearchResults = false
      this.isEditBargainSearching = false
      this.editBargainLocationStatus = 'idle'
      this.editBargainLocationError = null
    },

    closeBargainModal() {
      this.showAddBargainModal = false
      this.resetBargainForm()
    },

    goToBargainRequests() {
      this.$router.push('/merchant-bargain-requests');
    },

    async refreshQuotas() {
      if (!confirm('确定要刷新所有店铺的名额吗？\n\n这将把所有店铺的名额恢复到数据库中的初始数量。\n\n外婆家：3个名额\n肯德基：5个名额\n麦当劳：1个名额\n其他店铺：根据活动类型设置\n\n⚠️ 此操作不可撤销！')) {
        return;
      }

      this.isRefreshingQuotas = true;

      try {
        const merchantId = this.merchantInfo.id;
        const response = await fetch(`/api/user-quota/refresh/${merchantId}`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`,
            'Content-Type': 'application/json'
          }
        });

        const result = await response.json();
        if (result.success) {
          // 重新加载店铺列表以获取最新的名额数据
          await this.loadShops();
          
          // 触发店铺数据更新事件，通知首页更新数据
          window.dispatchEvent(new CustomEvent('shopsUpdated'));
          
          alert(`✅ 名额刷新成功！\n\n已重置 ${result.refreshedCount} 个店铺的名额。\n\n外婆家：3个名额\n肯德基：5个名额\n麦当劳：1个名额\n其他店铺：根据活动类型设置\n\n所有店铺的名额都已恢复到初始配置。`);
          console.log('✅ 名额刷新成功，重置了', result.refreshedCount, '个活动');
        } else {
          alert('❌ 刷新名额失败: ' + result.message);
          console.error('❌ 刷新名额失败:', result.message);
        }
      } catch (error) {
        alert('❌ 网络错误，刷新名额失败。\n\n请检查网络连接或稍后重试。');
        console.error('❌ 刷新名额失败:', error);
      } finally {
        this.isRefreshingQuotas = false;
      }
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

/* ========================= */
/* 地址选择器样式 */
/* ========================= */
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
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 30px;
  flex-wrap: wrap;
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

.add-bargain-btn {
  background: #ff4d4f;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 16px;
  transition: background-color 0.2s;
  margin-left: 12px;
}

.add-bargain-btn:hover {
  background: #ff7875;
}

.bargain-requests-btn {
  background: #ff4d4f;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 16px;
  transition: background-color 0.2s;
  margin-left: 12px;
}

.bargain-requests-btn:hover {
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

/* 砍价活动列表样式 */
.bargain-list {
  margin-top: 40px;
}

.bargain-list h3 {
  margin-bottom: 20px;
  color: #333;
}

.bargain-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.bargain-card {
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
  background: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.bargain-image {
  height: 200px;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bargain-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.bargain-info {
  padding: 15px;
}

.bargain-info h4 {
  margin: 0 0 10px 0;
  color: #333;
  font-size: 16px;
}

.package-name {
  color: #ff4d4f;
  font-weight: 600;
  margin-bottom: 8px;
  font-size: 14px;
}

.package-desc {
  color: #666;
  margin-bottom: 15px;
  line-height: 1.4;
  font-size: 12px;
}

.bargain-details {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 15px;
}

.bargain-details span {
  background: #f0f0f0;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: #666;
}

.bargain-details .category {
  background: #ff4d4f;
  color: white;
}

.bargain-details .original-price {
  color: #999;
  text-decoration: line-through;
}

.bargain-details .current-price {
  color: #ff4d4f;
  font-weight: 600;
}

.bargain-details .discount-rate {
  background: #fff2f0;
  color: #ff4d4f;
  font-weight: 500;
}

.bargain-actions {
  display: flex;
  gap: 10px;
}

.bargain-actions button {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.2s;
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

/* 地图模态框样式 */
.map-modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1001;
}

.map-modal {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 800px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.map-modal .modal-header {
  padding: 15px 20px;
  border-bottom: 1px solid #eee;
  background: #f9f9f9;
}

.map-modal .modal-header h3 {
  margin: 0;
  color: #333;
}

.map-modal .close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
}

.map-modal .close-btn:hover {
  color: #333;
}

.map-content {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  padding: 20px;
}

.map-search {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.map-search .search-input {
  flex-grow: 1;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.map-search .search-input:focus {
  outline: none;
  border-color: #4CAF50;
}

.map-search .search-btn {
  padding: 10px 15px;
  background: #1890ff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.map-search .search-btn:hover {
  background: #40a9ff;
}

.map-container {
  flex-grow: 1;
  background: #eee;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.map-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
  padding: 20px;
}

.map-placeholder h4 {
  margin-bottom: 10px;
  color: #333;
}

.map-placeholder p {
  color: #666;
  margin-bottom: 15px;
  text-align: center;
}

.map-coordinates {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

.map-coordinates .coord-input {
  width: 100px;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.map-coordinates .coord-input:focus {
  outline: none;
  border-color: #4CAF50;
}

.map-placeholder .confirm-btn {
  padding: 10px 20px;
  background: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  transition: background-color 0.2s;
}

.map-placeholder .confirm-btn:hover {
  background: #45a049;
}

/* 地址输入组样式 */
.address-input-group {
  display: flex;
  gap: 10px;
  align-items: center;
}

.address-input-group input {
  flex: 1;
}

.map-select-btn {
  padding: 8px 16px;
  background: #1890ff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.map-select-btn:hover {
  background: #40a9ff;
}

.coordinates-info {
  margin-top: 8px;
  font-size: 12px;
  color: #666;
  background: #f5f5f5;
  padding: 6px 10px;
  border-radius: 4px;
}

.refresh-quota-btn {
  background: #ff4d4f;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 16px;
  transition: background-color 0.2s;
  margin-left: 12px;
}

.refresh-quota-btn:hover {
  background: #ff7875;
}

.refresh-quota-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}
</style> 