<template>
  <div class="address-dialog-mask">
    <div class="address-dialog">
      <div class="address-dialog-header">
        <span>收货地址管理</span>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>
      <div class="address-dialog-body">
        <!-- 新增/编辑地址表单 -->
        <div class="add-address-section">
          <label v-if="editIndex === null">新增地址：</label>
          <label v-else>编辑地址：</label>
          <input v-model="form.address" placeholder="详细地址" />
          <input v-model="form.name" placeholder="收货人姓名" />
          <input v-model="form.phone" placeholder="手机号" />
          <button v-if="editIndex === null" @click="addAddress">添加</button>
          <button v-else @click="updateAddress">保存</button>
          <button v-if="editIndex !== null" @click="cancelEdit" style="margin-left:8px;">取消</button>
        </div>
        <!-- 地址列表 -->
        <div class="address-list-section">
          <h4>收货地址列表</h4>
          <ul>
            <li v-for="(addr, idx) in addressList" :key="addr.id">
              <span>{{ addr.address }} | {{ addr.name }} | {{ addr.phone }}</span>
              <button @click="editAddress(idx)">编辑</button>
              <button @click="deleteAddress(idx)">删除</button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AddressDialog',
  data() {
    return {
      addressList: [],
      userId: localStorage.getItem('userId') || 1, // 默认1，实际应从localStorage获取
      form: { address: '', name: '', phone: '' },
      editIndex: null, // 当前编辑的地址索引，null表示新增
      editId: null // 当前编辑的地址id
    };
  },
  mounted() {
    this.loadAddressList();
  },
  methods: {
    async loadAddressList() {
      if (!this.userId) return;
      const resp = await fetch(`/api/location/user-locations/${this.userId}`);
      const data = await resp.json();
      if (data.success && data.data && data.data.locations) {
        const locationsObj = data.data.locations;
        this.addressList = Object.values(locationsObj).map(loc => ({
          id: loc.id,
          address: loc.address,
          name: loc.name || '',
          phone: loc.phone || ''
        }));
      }
    },
    async addAddress() {
      if (!this.form.address || !this.form.name || !this.form.phone) {
        alert('请填写完整信息');
        return;
      }
      const resp = await fetch('/api/location/save-user-location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: this.userId,
          address: this.form.address,
          name: this.form.name,
          phone: this.form.phone
        })
      });
      const data = await resp.json();
      if (data.success) {
        this.loadAddressList();
        this.form = { address: '', name: '', phone: '' };
      } else {
        alert('添加失败: ' + (data.message || '未知错误'));
      }
    },
    editAddress(idx) {
      const addr = this.addressList[idx];
      this.form = { address: addr.address, name: addr.name, phone: addr.phone };
      this.editIndex = idx;
      this.editId = addr.id;
    },
    async updateAddress() {
      if (!this.form.address || !this.form.name || !this.form.phone) {
        alert('请填写完整信息');
        return;
      }
      const resp = await fetch('/api/location/save-user-location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: this.userId,
          id: this.editId,
          address: this.form.address,
          name: this.form.name,
          phone: this.form.phone
        })
      });
      const data = await resp.json();
      if (data.success) {
        this.loadAddressList();
        this.form = { address: '', name: '', phone: '' };
        this.editIndex = null;
        this.editId = null;
      } else {
        alert('保存失败: ' + (data.message || '未知错误'));
      }
    },
    cancelEdit() {
      this.form = { address: '', name: '', phone: '' };
      this.editIndex = null;
      this.editId = null;
    },
    async deleteAddress(idx) {
      const addr = this.addressList[idx];
      const resp = await fetch(`/api/location/delete-location/${addr.id}`, {
        method: 'DELETE'
      });
      const data = await resp.json();
      if (data.success) {
        this.loadAddressList();
      } else {
        alert('删除失败: ' + (data.message || '未知错误'));
      }
    }
  }
};
</script>

<style scoped>
.address-dialog-mask {
  position: fixed;
  left: 0; top: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.3);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
}
.address-dialog {
  background: #fff;
  border-radius: 8px;
  width: 500px;
  max-width: 90vw;
  box-shadow: 0 2px 16px rgba(0,0,0,0.15);
  padding: 0;
}
.address-dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid #eee;
  font-size: 18px;
  font-weight: bold;
}
.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
}
.address-dialog-body {
  padding: 24px;
}
.add-address-section {
  margin-bottom: 24px;
  display: flex;
  gap: 8px;
  align-items: center;
}
.add-address-section input {
  padding: 6px 10px;
  border: 1px solid #eee;
  border-radius: 4px;
  font-size: 15px;
}
.address-list-section ul {
  list-style: none;
  padding: 0;
}
.address-list-section li {
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 8px;
}
</style> 