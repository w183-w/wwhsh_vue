<template>
  <div class="city-selector-mask">
    <div class="city-selector-dialog">
      <div class="city-selector-header">
        <input v-model="search" placeholder="输入城市名或者拼音" class="city-search-input" @input="onSearchInput" @focus="showSuggestions = true" @blur="onBlur" />
        <button class="close-btn" @mousedown.prevent="$emit('close')">取消</button>
        <ul v-if="showSuggestions && search && filteredSuggestions.length" class="suggestion-list">
          <li v-for="city in filteredSuggestions" :key="city" @mousedown.prevent="selectCity(city)">{{ city }}</li>
        </ul>
      </div>
      <div class="city-selector-body">
        <div class="current-location">
          <span>当前定位</span>
          <span class="current-city">{{ currentCity }}</span>
          <button class="relocate-btn" @click="getCurrentLocation">重新定位</button>
        </div>
        <div v-if="historyCities.length" class="history-section">
          <div class="section-title">历史访问城市</div>
          <div class="city-list">
            <span v-for="city in historyCities" :key="city" class="city-item" @click="selectCity(city)">{{ city }}</span>
          </div>
        </div>
        <div class="hot-section">
          <div class="section-title">热门城市</div>
          <div class="city-list">
            <span v-for="city in hotCities" :key="city" class="city-item" @click="selectCity(city)">{{ city }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
const ALL_CITIES = [
  // 这里只列举部分，实际可用完整城市列表
  '阿坝县','阿巴嘎旗','阿坝藏族羌族自治州','阿尔山市','阿合奇县','阿克塞哈萨克族自治县','阿克苏市','阿拉善左旗','阿拉善右旗','阿拉善盟','阿拉尔市','阿勒泰市','阿里地区','阿荣旗','阿图什市',
  '北京市','上海市','杭州市','广州市','深圳市','南京市','苏州市','成都市','重庆市','西安市','天津市','武汉市','福州市',
  // ... 省略 ...
];
const HOT_CITIES = ['上海市','杭州市','北京市','广州市','深圳市','南京市','苏州市','成都市','重庆市','西安市','天津市','武汉市','福州市'];

function getPinyin(city) {
  // 简单拼音映射，实际可用第三方库如 pinyin.js
  // 这里只做演示，假设城市名全拼为首字母
  return city.split('').map(c => c.charCodeAt(0) < 128 ? c : c[0]).join('').toLowerCase();
}

export default {
  name: 'CitySelectorDialog',
  props: {
    value: String // v-model 绑定当前城市
  },
  data() {
    return {
      search: '',
      currentCity: '',
      hotCities: HOT_CITIES,
      allCities: ALL_CITIES,
      historyCities: JSON.parse(localStorage.getItem('historyCities') || '[]'),
      showSuggestions: false,
      filteredSuggestions: []
    };
  },
  mounted() {
    this.getCurrentLocation();
  },
  computed: {
    filteredCities() {
      if (!this.search) return this.allCities;
      const s = this.search.toLowerCase();
      return this.allCities.filter(city => city.includes(this.search) || city.toLowerCase().includes(s));
    }
  },
  methods: {
    selectCity(city) {
      this.$emit('input', city);
      this.$emit('close');
      // 存历史
      let history = JSON.parse(localStorage.getItem('historyCities') || '[]');
      history = [city, ...history.filter(c => c !== city)].slice(0, 5);
      localStorage.setItem('historyCities', JSON.stringify(history));
    },
    filteredCitiesByLetter(letter) {
      return this.filteredCities.filter(city => city[0].toUpperCase() === letter);
    },
    scrollToLetter(letter) {
      this.$nextTick(() => {
        const el = this.$refs['letter-' + letter];
        if (el && el[0]) el[0].scrollIntoView({ behavior: 'smooth' });
      });
    },
    getCurrentLocation() {
      // 可用高德API或浏览器定位
      this.currentCity = '定位中...';
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async pos => {
          // 这里可调用后端逆地理编码接口
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const resp = await fetch('/api/location/reverse-geocode', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ latitude: lat, longitude: lng })
          });
          const data = await resp.json();
          if (data.success && data.data && data.data.city) {
            this.currentCity = data.data.city;
          } else {
            this.currentCity = '定位失败';
          }
        }, err => {
          this.currentCity = '定位失败';
        });
      } else {
        this.currentCity = '定位失败';
      }
    },
    onSearchInput() {
      const s = this.search.trim().toLowerCase();
      if (!s) {
        this.filteredSuggestions = [];
        return;
      }
      this.filteredSuggestions = this.allCities.filter(city => {
        return city.includes(this.search) || getPinyin(city).includes(s);
      });
    },
    onBlur() {
      setTimeout(() => {
        this.showSuggestions = false;
      }, 200);
    }
  }
};
</script>

<style scoped>
.city-selector-mask {
  position: fixed;
  left: 0; top: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.3);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
}
.city-selector-dialog {
  background: #fff;
  border-radius: 8px;
  width: 600px;
  max-width: 98vw;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 2px 16px rgba(0,0,0,0.15);
  padding: 0 0 24px 0;
}
.city-selector-header {
  display: flex;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid #eee;
  position: relative;
}
.city-search-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #eee;
  border-radius: 4px;
  font-size: 16px;
}
.close-btn {
  background: none;
  border: none;
  font-size: 18px;
  color: #007bff;
  margin-left: 16px;
  cursor: pointer;
}
.suggestion-list {
  position: absolute;
  left: 24px;
  right: 100px;
  top: 48px;
  background: #fff;
  border: 1px solid #eee;
  border-radius: 4px;
  z-index: 10;
  max-height: 200px;
  overflow-y: auto;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  list-style: none;
  margin: 0;
  padding: 0;
}
.suggestion-list li {
  padding: 8px 12px;
  cursor: pointer;
}
.suggestion-list li:hover {
  background: #e6f7ff;
}
.city-selector-body {
  padding: 24px;
}
.current-location {
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.current-city {
  color: #007bff;
  font-weight: bold;
  margin-left: 8px;
}
.relocate-btn {
  background: none;
  border: none;
  color: #007bff;
  cursor: pointer;
}
.section-title {
  font-weight: bold;
  margin: 16px 0 8px 0;
}
.city-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 8px;
}
.city-item {
  background: #f5f5f5;
  border-radius: 4px;
  padding: 6px 16px;
  cursor: pointer;
  font-size: 15px;
  margin-bottom: 4px;
}
.city-item:hover {
  background: #e6f7ff;
}
</style> 