const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  title: { type: String, required: true },     // Tên khoản chi (vd: Ăn sáng)
  amount: { type: Number, required: true },    // Số tiền (vd: 35000)
  category: { type: String, required: true },  // Danh mục (vd: Ăn uống)
  date: { type: Date, default: Date.now }      // Ngày tháng (mặc định là hôm nay)
}, { timestamps: true }); // Tự động thêm createdAt và updatedAt

module.exports = mongoose.model('Expense', expenseSchema);