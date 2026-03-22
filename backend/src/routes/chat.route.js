const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chat.controller');

// Khi có người gửi lệnh POST tới thư mục gốc của route này, gọi hàm sendMessageToAI
router.post('/', chatController.sendMessageToAI);

module.exports = router;