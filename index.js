const express = require('express');
const app = express();
app.use(express.json());
const DISCORD_WEBHOOK_URL = process.env.WEBHOOK_URL; 
const rateLimits = new Map();
app.post('/announce-game', async (req, res) => {
    const ip = req.ip || req.headers['x-forwarded-for'];
    const now = Date.now();
    if (rateLimits.has(ip) && (now - rateLimits.get(ip)) < 10000) {
        return res.status(429).json({ error: "Rate limited. Try again later." });
    }
    rateLimits.set(ip, now);
    const { placeId, gameName, playersInServer, maxPlayers, totalPlaying, joinedPlayer } = req.body;
    if (!placeId || !gameName) {
         return res.status(400).json({ error: "Missing required data" });
    }
    const discordPayload = {
        embeds: [{
            title: "Game Discovery Network",
            url: `https://www.roblox.com/games/${placeId}`,
            description: "A developer's server is looking for players!",
            color: 3447003,
            fields: [
                { name: "**Game Name**", value: `\`${String(gameName).substring(0, 100)}\``, inline: true },
                { name: "**Players in Server**", value: `\`${parseInt(playersInServer) || 0} / ${parseInt(maxPlayers) || 0}\``, inline: true },
                { name: "**Total Playing**", value: `\`${parseInt(totalPlaying) || 0}\``, inline: true },
                { name: "**Place ID**", value: `\`${parseInt(placeId) || 0}\``, inline: true }
            ],
            footer: { text: "Discovery Network API" },
            timestamp: new Date().toISOString()
        }]
    };
    try {
        const response = await fetch(DISCORD_WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(discordPayload)
        });
        // THIS IS THE NEW PART: Ask Discord why it rejected it
        if (!response.ok) {
            const discordError = await response.text();
            throw new Error(`Discord Error Code ${response.status}: ${discordError}`);
        }
        res.status(200).json({ success: true, message: "Announced to Discord!" });
    } catch (error) {
        console.error("Webhook Error:", error);
        res.status(500).json({ error: "Failed to connect to Discord" });
    }
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Discovery API is running on port ${PORT}`);
});
