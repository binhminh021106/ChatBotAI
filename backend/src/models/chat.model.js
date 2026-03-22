const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
  // Tên của phiên chat
  title: { type: String, default: "Cuộc trò chuyện mới" }, 
  
  // Đây là phần quan trọng nhất: Lưu lại toàn bộ lịch sử nói chuyện
  history: [
    {
      role: { type: String, required: true }, // 'user' (người dùng) hoặc 'model' (AI)
      parts: [{ text: { type: String, required: true } }] // Nội dung tin nhắn
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model('Chat', chatSchema);