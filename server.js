const express = require("express");
const cors = require("cors");

const app = express();
app.use(express.json({ limit: "20kb" }));

const allowedOrigin = process.env.SITE_ORIGIN || "https://jalyuzi-premium.onrender.com";
app.use(cors({
  origin: allowedOrigin,
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type"]
}));

app.get("/", (_req, res) => {
  res.status(200).send("Jalyuzi Premium order API is running.");
});

app.post("/order", async (req, res) => {
  try {
    const { name, phone, product, message } = req.body || {};

    if (!name || !phone) {
      return res.status(400).json({ ok: false, error: "Ism va telefon raqami kerak." });
    }

    const token = process.env.BOT_TOKEN;
    const chatId = process.env.CHAT_ID;

    if (!token || !chatId) {
      console.error("BOT_TOKEN or CHAT_ID is not configured.");
      return res.status(500).json({ ok: false, error: "Server sozlamalari to'liq emas." });
    }

    const text = [
      "🛍 YANGI BUYURTMA — JALYUZI PREMIUM",
      "",
      `👤 Ism: ${String(name).slice(0, 120)}`,
      `📞 Telefon: ${String(phone).slice(0, 60)}`,
      `🪟 Mahsulot: ${String(product || "Ko'rsatilmagan").slice(0, 200)}`,
      `💬 Izoh: ${String(message || "Yo'q").slice(0, 1000)}`
    ].join("\n");

    const telegramResponse = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text })
    });

    const result = await telegramResponse.json();

    if (!telegramResponse.ok || !result.ok) {
      console.error("Telegram sendMessage failed:", result);
      return res.status(502).json({ ok: false, error: "Telegramga yuborib bo'lmadi." });
    }

    return res.json({ ok: true });
  } catch (error) {
    console.error("Order error:", error);
    return res.status(500).json({ ok: false, error: "Serverda xatolik yuz berdi." });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Order API listening on ${port}`));
