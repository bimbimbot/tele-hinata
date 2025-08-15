const CHANNELS = [
  { handle: "@chgrubmutualan", url: "https://t.me/chgrubmutualan" },
  { handle: "@temanonlineterus", url: "https://t.me/temanonlineterus" },
  { handle: "@temantapionline", url: "https://t.me/temantapionline" },
  { handle: "@WARUNGBUJAS", url: "https://t.me/WARUNGBUJAS" },
  { handle: "@Zbimx", url: "https://t.me/Zbimx" }
];

const CALLBACK_URL = "https://t.me/+t6GrGDnWVw0zYWI1";

export default {
  async fetch(request, env) {
    if (request.method !== "POST") {
      return new Response("Bot aktif di Cloudflare Workers ✅", { status: 200 });
    }

    let update;
    try {
      update = await request.json();
    } catch {
      return new Response("Bad Request", { status: 400 });
    }

    const msg = update.message;
    if (!msg) return new Response("OK", { status: 200 });

    const chatId = msg.chat.id;
    const userId = msg.from.id;
    const name = msg.from.first_name || "Kak";
    const uname = msg.from.username ? ` (@${msg.from.username})` : "";
    const fullName = `${name}${uname}`;
    const text = (msg.text || "").trim();

    const sendMessage = (payload) =>
      fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

    const joinKeyboard = () => {
      const rows = [];
      for (let i = 0; i < CHANNELS.length; i += 2) {
        const row = [];
        row.push({ text: `Join ${i + 1}`, url: CHANNELS[i].url });
        if (CHANNELS[i + 1]) row.push({ text: `Join ${i + 2}`, url: CHANNELS[i + 1].url });
        rows.push(row);
      }
      rows.push([{ text: "✅ Lanjut", url: CALLBACK_URL }]);
      return { inline_keyboard: rows };
    };

    const checkAllJoined = async () => {
      const notJoined = [];
      for (const ch of CHANNELS) {
        const res = await fetch(
          `https://api.telegram.org/bot${env.BOT_TOKEN}/getChatMember?chat_id=${encodeURIComponent(
            ch.handle
          )}&user_id=${userId}`
        );
        const data = await res.json();
        const status = data?.result?.status;
        if (!status || status === "left" || status === "kicked") {
          notJoined.push(ch);
        }
      }
      return notJoined;
    };

    if (text.startsWith("/start")) {
      const notJoined = await checkAllJoined();
      if (notJoined.length > 0) {
        await sendMessage({
          chat_id: chatId,
          text: `👋 Halo ${fullName}\n\n⚠️ Wajib join semua channel/grup:\n${CHANNELS.map(
            (c) => `• ${c.url}`
          ).join("\n")}`,
          reply_markup: joinKeyboard(),
          disable_web_page_preview: true
        });
      } else {
        await sendMessage({
          chat_id: chatId,
          text: `✅ Mantap ${fullName}! Kamu sudah join semua. Klik tombol untuk lanjut:`,
          reply_markup: { inline_keyboard: [[{ text: "🚀 Lanjut", url: CALLBACK_URL }]] },
          disable_web_page_preview: true
        });
      }
    } else {
      await sendMessage({
        chat_id: chatId,
        text: `Ketik /start untuk memulai verifikasi, ${name}.`,
        reply_markup: joinKeyboard(),
        disable_web_page_preview: true
      });
    }

    return new Response("OK", { status: 200 });
  }
};