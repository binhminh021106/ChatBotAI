<template>
  <div class="gemini-container">
    <!-- Header tối giản -->
    <header class="chat-header">
      <div class="logo">
        <span class="sparkle-icon">✨</span>
        <h1>Trợ lý AI Code Bro</h1>
      </div>
      <button @click="resetChat" class="btn-new-chat">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Chat mới
      </button>
    </header>

    <!-- Khu vực hiển thị tin nhắn -->
    <main class="chat-window" ref="chatWindow">
      <div v-if="messages.length === 0" class="empty-state">
        <h2>Xin chào, bro!</h2>
        <p>Hôm nay tôi có thể giúp gì cho bro nào?</p>
      </div>

      <div 
        v-for="(msg, index) in messages" 
        :key="index" 
        :class="['message-row', msg.role]"
      >
        <div class="message-content">
          <!-- Avatar AI -->
          <div v-if="msg.role === 'ai'" class="avatar ai-avatar">
            ✨
          </div>
          
          <!-- Nội dung tin nhắn -->
          <div class="message-bubble">
            {{ msg.text }}
          </div>
        </div>
      </div>

      <!-- Hiệu ứng AI đang suy nghĩ -->
      <div v-if="isLoading" class="message-row ai">
        <div class="message-content">
          <div class="avatar ai-avatar">✨</div>
          <div class="message-bubble loading-dots">
            <span>.</span><span>.</span><span>.</span>
          </div>
        </div>
      </div>
    </main>

    <!-- Khu vực nhập tin nhắn (Input trôi nổi) -->
    <footer class="input-container">
      <div class="input-box">
        <textarea 
          v-model="currentMessage" 
          @keydown.enter.prevent="sendMessage"
          placeholder="Nhập câu hỏi tại đây..." 
          :disabled="isLoading"
          rows="1"
        ></textarea>
        <button 
          @click="sendMessage" 
          :disabled="isLoading || !currentMessage.trim()"
          class="send-btn"
          :class="{ active: currentMessage.trim() }"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
        </button>
      </div>
      <p class="disclaimer">AI có thể đưa ra thông tin không chính xác, vui lòng kiểm chứng.</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue';
import axios from 'axios';

const messages = ref([]);
const currentMessage = ref('');
const chatId = ref(null);
const isLoading = ref(false);
const chatWindow = ref(null);

const scrollToBottom = async () => {
  await nextTick();
  if (chatWindow.value) {
    chatWindow.value.scrollTop = chatWindow.value.scrollHeight;
  }
};

const sendMessage = async () => {
  if (!currentMessage.value.trim()) return;

  const userText = currentMessage.value;
  messages.value.push({ role: 'user', text: userText });
  currentMessage.value = ''; 
  isLoading.value = true; 
  scrollToBottom();

  try {
    const response = await axios.post('http://localhost:3000/api/chat', {
      message: userText,
      chatId: chatId.value 
    });

    chatId.value = response.data.chatId; 
    messages.value.push({ role: 'ai', text: response.data.reply });

  } catch (error) {
    console.error(error);
    messages.value.push({ 
      role: 'ai', 
      text: '❌ Lỗi hệ thống: Không thể kết nối tới não bộ AI. Vui lòng thử lại sau.' 
    });
  } finally {
    isLoading.value = false; 
    scrollToBottom();
  }
};

const resetChat = () => {
  messages.value = [];
  chatId.value = null;
};
</script>

<style scoped>
/* Reset và font chữ hiện đại */
* {
  box-sizing: border-box;
}

.gemini-container {
  display: flex;
  flex-direction: column;
  height: 100vh; /* Chiếm toàn màn hình */
  background-color: #ffffff;
  font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  color: #1f1f1f;
}

/* Header mượt mà */
.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background-color: #ffffff;
  /* Bỏ viền dưới để giống phong cách phẳng */
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sparkle-icon {
  font-size: 24px;
}

.chat-header h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 500;
  color: #444746;
}

.btn-new-chat {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 20px;
  border: none;
  background-color: #f0f4f9;
  color: #444746;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-new-chat:hover {
  background-color: #e8eaed;
}

/* Khu vực Chat Window rộng rãi */
.chat-window {
  flex: 1;
  overflow-y: auto;
  padding: 24px 0;
  display: flex;
  flex-direction: column;
  scroll-behavior: smooth;
}

.empty-state {
  margin: auto;
  text-align: center;
  color: #444746;
}

.empty-state h2 {
  font-size: 2.5rem;
  background: -webkit-linear-gradient(45deg, #4285f4, #d96570, #9b72cb);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: 10px;
}

.empty-state p {
  font-size: 1.2rem;
  color: #8e8e8e;
}

/* Từng dòng tin nhắn căn giữa màn hình */
.message-row {
  display: flex;
  justify-content: center;
  padding: 12px 24px;
  width: 100%;
}

.message-content {
  display: flex;
  gap: 16px;
  max-width: 800px;
  width: 100%;
}

/* User Message: Căn phải, bong bóng xám */
.message-row.user .message-content {
  justify-content: flex-end;
}

.message-row.user .message-bubble {
  background-color: #f0f4f9;
  color: #1f1f1f;
  padding: 12px 20px;
  border-radius: 24px;
  border-bottom-right-radius: 4px; /* Vát góc nhẹ giống Messenger/Gemini */
  max-width: 80%;
  font-size: 16px;
  line-height: 1.5;
  white-space: pre-wrap; /* Giữ lại các dấu xuống dòng */
}

/* AI Message: Căn trái, không bong bóng, có avatar */
.message-row.ai .message-content {
  justify-content: flex-start;
}

.ai-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #a8c7fa, #fce8e6);
  font-size: 16px;
  flex-shrink: 0;
  margin-top: 4px; /* Căn chỉnh với dòng text đầu tiên */
}

.message-row.ai .message-bubble {
  color: #1f1f1f;
  padding: 4px 0;
  font-size: 16px;
  line-height: 1.6;
  max-width: 90%;
  white-space: pre-wrap;
}

/* Khu vực nhập liệu (Footer) */
.input-container {
  padding: 16px 24px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: linear-gradient(180deg, rgba(255,255,255,0) 0%, #ffffff 20%);
}

.input-box {
  display: flex;
  align-items: center;
  background-color: #f0f4f9;
  border-radius: 32px;
  padding: 12px 16px;
  max-width: 800px;
  width: 100%;
  box-shadow: 0 2px 6px rgba(0,0,0,0.05);
  transition: box-shadow 0.2s;
}

.input-box:focus-within {
  background-color: #ffffff;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
  border: 1px solid #ddd;
}

.input-box textarea {
  flex: 1;
  border: none;
  background: transparent;
  outline: none;
  font-size: 16px;
  font-family: inherit;
  resize: none;
  padding: 4px 8px;
  line-height: 1.5;
  color: #1f1f1f;
}

.send-btn {
  background: transparent;
  border: none;
  color: #444746;
  cursor: pointer;
  padding: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s;
}

.send-btn.active {
  color: #0b57d0; /* Chuyển màu xanh khi có text */
}

.send-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.send-btn.active:hover {
  background-color: #e8f0fe;
}

.disclaimer {
  font-size: 12px;
  color: #5f6368;
  margin-top: 12px;
  text-align: center;
}

/* Hiệu ứng gõ phím */
.loading-dots span {
  animation: blink 1.4s infinite both;
  font-size: 24px;
  line-height: 10px;
}
.loading-dots span:nth-child(2) { animation-delay: 0.2s; }
.loading-dots span:nth-child(3) { animation-delay: 0.4s; }

@keyframes blink {
  0% { opacity: 0.2; }
  20% { opacity: 1; }
  100% { opacity: 0.2; }
}

/* Tùy chỉnh thanh cuộn */
::-webkit-scrollbar {
  width: 8px;
}
::-webkit-scrollbar-track {
  background: transparent; 
}
::-webkit-scrollbar-thumb {
  background: #dadce0; 
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: #bdc1c6; 
}
</style>