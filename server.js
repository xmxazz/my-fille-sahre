const express = require('express');
const multer = require('multer');
const app = express();

// 内存存储（适合 Vercel 免费版，重启会清空，但够用）
const storage = multer.memoryStorage();
const upload = multer({ storage });

// 文件存储器
const fileDB = new Map();

// 生成 6 位取件码
function getCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// 网页
app.use(express.static('public'));

// 上传
app.post('/upload', upload.single('file'), (req, res) => {
  const code = getCode();
  fileDB.set(code, {
    buffer: req.file.buffer,
    name: req.file.originalname
  });
  res.json({ code });
});

// 下载
app.get('/download/:code', (req, res) => {
  const data = fileDB.get(req.params.code);
  if (!data) return res.status(404).send("取件码无效");

  res.setHeader('Content-Disposition', 'attachment; filename=' + data.name);
  res.send(data.buffer);
});

// 启动
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("服务启动成功");
});

module.exports = app;