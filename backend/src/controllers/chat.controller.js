const { GoogleGenerativeAI } = require("@google/generative-ai");
const Chat = require("../models/chat.model");
require("dotenv").config();

if (!process.env.GEMINI_API_KEY) {
  console.error(
    "🚨 BÁO ĐỘNG: Không tìm thấy GEMINI_API_KEY! Bro check lại file .env nhé!",
  );
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const sendMessageToAI = async (req, res) => {
  try {
    const { chatId, message } = req.body;

    // 1. Kiểm tra đầu vào
    if (!message) {
      return res
        .status(400)
        .json({ error: "Vui lòng nhập nội dung tin nhắn!" });
    }

    // 2. Lấy lịch sử chat cũ (nếu có), hoặc tạo phiên mới
    let chatRecord = chatId
      ? await Chat.findById(chatId)
      : new Chat({ history: [] });
    if (!chatRecord) {
      return res
        .status(404)
        .json({ error: "Không tìm thấy lịch sử cuộc trò chuyện!" });
    }

    // 3. Khởi tạo cấu hình AI với "Linh hồn" (systemInstruction)
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction:
        "Bạn là một trợ lý AI xịn xò, vui tính do bro tạo ra. Hãy gọi người dùng là 'bro' và luôn trả lời nhiệt tình, ngắn gọn nhé.",
    });

    // 4. Nạp trí nhớ (lịch sử) vào AI
    const chatSession = model.startChat({
      history: chatRecord.history.map((msg) => ({
        role: msg.role,
        parts: [{ text: msg.parts[0].text }],
      })),
    });

    // 5. Gửi tin nhắn mới và nhận kết quả
    const result = await chatSession.sendMessage(message);
    const aiReply = result.response.text();

    // 6. Lưu tiến trình vào MongoDB
    chatRecord.history.push({ role: "user", parts: [{ text: message }] });
    chatRecord.history.push({ role: "model", parts: [{ text: aiReply }] });
    await chatRecord.save();

    // 7. Trả kết quả về cho Frontend
    res.json({
      chatId: chatRecord._id,
      reply: aiReply,
    });
  } catch (error) {
    // Xử lý lỗi gọn gàng, không in tràn lan ra Terminal nữa
    console.error("❌ Lỗi Controller Chat:", error.message);

    if (error.message.includes("429")) {
      return res
        .status(429)
        .json({
          error: "AI đang bị quá tải hoặc hết lượt miễn phí. Thử lại sau nhé!",
        });
    }

    res.status(500).json({ error: "Lỗi hệ thống AI. Vui lòng thử lại!" });
  }
};

module.exports = { sendMessageToAI };
