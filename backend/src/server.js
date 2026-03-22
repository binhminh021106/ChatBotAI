const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware quan trọng cho API
app.use(cors()); // Cho phép Vue gọi API
app.use(express.json()); // Cho phép Backend đọc được dữ liệu JSON từ Vue gửi lên

// Import Routes
const chatRoutes = require('./routes/chat.route');

// Khai báo đường dẫn API gốc
app.use('/api/chat', chatRoutes);

// Kết nối Database 
const dbURI = process.env.MONGO_URI;
mongoose.connect(dbURI)
  .then(() => {
    console.log('✅ Chúc mừng! Đã kết nối MongoDB thành công!');
    app.listen(port, () => {
      console.log(`🚀 API Server đang chạy tại: http://localhost:${port}`);
    });
  })
  .catch((err) => console.log('❌ Lỗi kết nối DB:', err));