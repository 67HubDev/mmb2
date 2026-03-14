export default async function handler(req, res) {
    // Chỉ chấp nhận POST request
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    // Kiểm tra Key bảo mật từ Header do Script gửi lên
    const clientKey = req.headers['x-api-key'];
    const SERVER_KEY = process.env.SECURE_KEY; // Key định nghĩa trên Vercel

    if (!clientKey || clientKey !== SERVER_KEY) {
        return res.status(401).json({ error: 'Unauthorized: Sai hoặc thiếu Key' });
    }

    // Lấy link Webhook Discord từ biến môi trường
    const webhookUrl = process.env.DISCORD_WEBHOOK;

    if (!webhookUrl) {
        return res.status(500).json({ error: 'Server misconfiguration' });
    }

    try {
        // Forward toàn bộ nội dung (payload) từ Script sang Discord
        const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(req.body)
        });

        if (response.ok) {
            return res.status(200).json({ success: true, message: 'Đã gửi Feedback' });
        } else {
            return res.status(response.status).json({ error: 'Discord API Error' });
        }
    } catch (error) {
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}
