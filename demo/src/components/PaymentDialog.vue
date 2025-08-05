<template>
  <div v-if="visible" class="payment-dialog-overlay" @click="closeDialog">
    <div class="payment-dialog" @click.stop>
      <div class="dialog-header">
        <h3>确认支付信息</h3>
        <button class="close-btn" @click="closeDialog">×</button>
      </div>
      
      <div class="dialog-content">
        <div class="order-info">
          <div class="order-detail">
            <span class="label">订单号：</span>
            <span class="value">{{ orderInfo.orderNo }}</span>
          </div>
          <div class="order-detail">
            <span class="label">店铺：</span>
            <span class="value">{{ orderInfo.shopName }}</span>
          </div>
          <div class="order-detail">
            <span class="label">返现规则：</span>
            <span class="value rebate-rule">{{ orderInfo.rebateRule || '暂无返现规则' }}</span>
          </div>
        </div>
        
        <div class="form-group">
          <label>实付金额 <span class="required">*</span></label>
          <input 
            type="number" 
            v-model="actualPaidAmount" 
            :min="0.01"
            step="0.01"
            placeholder="请输入实际支付金额"
            class="amount-input"
          />
        </div>
        
        <div class="form-group">
          <label>支付截图 <span class="required">*</span></label>
          <div class="upload-area" @click="triggerFileUpload" :class="{ 'has-file': selectedFile }">
            <input 
              ref="fileInput"
              type="file" 
              accept="image/*"
              @change="handleFileSelect"
              style="display: none;"
            />
            <div v-if="!selectedFile" class="upload-placeholder">
              <div class="upload-icon">📷</div>
              <div class="upload-text">点击上传支付截图</div>
            </div>
            <div v-else class="file-preview">
              <img :src="filePreview" alt="支付截图预览" class="preview-image" />
              <button class="remove-file" @click.stop="removeFile">删除</button>
            </div>
          </div>
        </div>
      </div>
      
      <div class="dialog-footer">
        <button class="cancel-btn" @click="closeDialog">取消</button>
        <button class="confirm-btn" @click="confirmPayment" :disabled="!isFormValid">
          确认支付
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PaymentDialog',
  props: {
    visible: { type: Boolean, default: false },
    orderInfo: { type: Object, default: () => ({}) }
  },
  data() {
    return {
      actualPaidAmount: '',
      selectedFile: null,
      filePreview: null
    }
  },
  computed: {
    isFormValid() {
      return this.actualPaidAmount > 0 && this.selectedFile;
    }
  },
  methods: {
    closeDialog() {
      this.$emit('close');
      this.resetForm();
    },
    
    resetForm() {
      this.actualPaidAmount = '';
      this.selectedFile = null;
      this.filePreview = null;
    },
    
    triggerFileUpload() {
      this.$refs.fileInput.click();
    },
    
    handleFileSelect(event) {
      const file = event.target.files[0];
      if (file && file.type.startsWith('image/') && file.size <= 5 * 1024 * 1024) {
        this.selectedFile = file;
        const reader = new FileReader();
        reader.onload = (e) => {
          this.filePreview = e.target.result;
        };
        reader.readAsDataURL(file);
      } else {
        alert('请选择有效的图片文件（小于5MB）');
      }
    },
    
    removeFile() {
      this.selectedFile = null;
      this.filePreview = null;
      this.$refs.fileInput.value = '';
    },
    
    async confirmPayment() {
      if (!this.isFormValid) {
        alert('请完善支付信息');
        return;
      }
      
      try {
        // 上传图片
        const formData = new FormData();
        formData.append('file', this.selectedFile);
        
        const uploadResponse = await fetch('http://localhost:8000/api/upload', {
          method: 'POST',
          body: formData
        });
        
        if (!uploadResponse.ok) {
          throw new Error('图片上传失败');
        }
        
        const uploadResult = await uploadResponse.json();
        const imagePath = uploadResult.data;
        
        // 更新订单支付信息
        const paymentResponse = await fetch(`http://localhost:8000/api/user-order/update-payment/${this.orderInfo.orderNo}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            actualPaidAmount: parseFloat(this.actualPaidAmount),
            paymentScreenshot: imagePath
          })
        });
        
        if (!paymentResponse.ok) {
          throw new Error('支付信息更新失败');
        }
        
        const paymentResult = await paymentResponse.json();
        
        if (paymentResult.success) {
          this.$emit('confirm', {
            actualPaidAmount: parseFloat(this.actualPaidAmount),
            paymentScreenshot: imagePath
          });
          this.closeDialog();
        } else {
          throw new Error(paymentResult.message);
        }
      } catch (error) {
        console.error('确认支付失败:', error);
        alert('确认支付失败：' + error.message);
      }
    }
  }
}
</script>

<style scoped>
.payment-dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.payment-dialog {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 20px 0 20px;
  border-bottom: 1px solid #e9ecef;
  padding-bottom: 15px;
}

.dialog-header h3 {
  margin: 0;
  color: #2c3e50;
  font-size: 18px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  color: #6c757d;
  cursor: pointer;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color 0.3s;
}

.close-btn:hover {
  background: #f8f9fa;
}

.dialog-content {
  padding: 20px;
}

.order-info {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.order-detail {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.order-detail:last-child {
  margin-bottom: 0;
}

.order-detail .label {
  color: #6c757d;
  font-size: 14px;
}

.order-detail .value {
  color: #2c3e50;
  font-weight: 500;
}

.rebate-rule {
  color: #007bff;
  font-weight: bold;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #495057;
  font-weight: 500;
}

.required {
  color: #dc3545;
}

.amount-input {
  width: 100%;
  padding: 12px;
  border: 1px solid #ced4da;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.3s;
  box-sizing: border-box;
}

.amount-input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.upload-area {
  border: 2px dashed #ced4da;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
}

.upload-area:hover {
  border-color: #007bff;
  background: rgba(0, 123, 255, 0.05);
}

.upload-area.has-file {
  border-style: solid;
  border-color: #28a745;
  background: rgba(40, 167, 69, 0.05);
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.upload-icon {
  font-size: 32px;
  color: #6c757d;
}

.upload-text {
  font-size: 16px;
  color: #495057;
  font-weight: 500;
}

.file-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.preview-image {
  max-width: 200px;
  max-height: 150px;
  border-radius: 6px;
  object-fit: cover;
}

.remove-file {
  background: #dc3545;
  color: white;
  border: none;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
}

.dialog-footer {
  display: flex;
  gap: 10px;
  padding: 20px;
  border-top: 1px solid #e9ecef;
}

.cancel-btn,
.confirm-btn {
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.cancel-btn {
  background: #6c757d;
  color: white;
}

.cancel-btn:hover {
  background: #5a6268;
}

.confirm-btn {
  background: #007bff;
  color: white;
}

.confirm-btn:hover:not(:disabled) {
  background: #0056b3;
}

.confirm-btn:disabled {
  background: #6c757d;
  cursor: not-allowed;
  opacity: 0.6;
}
</style> 