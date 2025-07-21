<template>
  <div class="register-container">
    <h2>注册</h2>
    <form @submit.prevent="submitForm">
      <div class="form-group">
        <label>姓名<span class="required">*</span>：</label>
        <input v-model="form.name" type="text" placeholder="请输入姓名" required />
      </div>
      <div class="form-group">
        <label>身份证：</label>
        <input v-model="form.idCard" type="text" placeholder="请输入身份证号" />
      </div>
      <div class="form-group">
        <label>年龄：</label>
        <select v-model="form.age">
          <option value="">请选择年龄</option>
          <option v-for="n in 100" :key="n" :value="n">{{ n }}</option>
        </select>
      </div>
      <div class="form-group">
        <label>民族：</label>
        <input v-model="form.nation" type="text" placeholder="请输入民族" />
      </div>
      <div class="form-group">
        <label>职业：</label>
        <input v-model="form.job" type="text" placeholder="请输入职业" />
      </div>
      <div class="form-group">
        <label>性别<span class="required">*</span>：</label>
        <select v-model="form.gender" required>
          <option value="">请选择性别</option>
          <option value="男">男</option>
          <option value="女">女</option>
          <option value="其他">其他</option>
        </select>
      </div>
      <div class="form-group">
        <label>联系方式<span class="required">*</span>：</label>
        <input v-model="form.contact" type="text" placeholder="请输入联系方式" required />
      </div>
      <button type="submit">提交</button>
    </form>
    <p v-if="message" class="message">{{ message }}</p>
  </div>
</template>

<script>
export default {
  data() {
    return {
      form: {
        name: '',
        idCard: '',
        age: '',
        nation: '',
        job: '',
        gender: '',
        contact: ''
      },
      message: ''
    }
  },
  methods: {
    submitForm() {
      // 校验必填项
      if (!this.form.name || !this.form.gender || !this.form.contact) {
        this.message = '请填写所有必填项';
        return;
      }
      this.message = '注册成功！';
      setTimeout(() => {
        this.$router.push('/login');
      }, 300);
      // 这里可以添加后续注册逻辑
    },
  }
}
</script>

<style scoped>
.register-container {
  width: 350px;
  margin: 60px auto;
  padding: 32px;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 2px 8px #e0e0e0;
}
h2 {
  text-align: center;
  margin-bottom: 24px;
}
.form-group {
  margin-bottom: 18px;
}
label {
  display: block;
  margin-bottom: 6px;
  font-weight: 500;
}
input, select {
  width: 100%;
  padding: 8px;
  box-sizing: border-box;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 15px;
}
button {
  width: 100%;
  padding: 10px;
  background: #42b983;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  margin-top: 10px;
}
button:hover {
  background: #369870;
}
.required {
  color: #f56c6c;
  margin-left: 2px;
}
.message {
  margin-top: 18px;
  color: #42b983;
  text-align: center;
}
</style> 