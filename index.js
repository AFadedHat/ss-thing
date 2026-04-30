const express = require('express');
const app = express();
// Parse JSON data sent from Roblox
app.use(express.json());
// Securely store your Discord webhook URL in environment variables
const DISCORD_WEBHOOK_URL = process.env.WEBHOOK_URL; 
// Simple rate limiter to prevent spam (Max 1 request every 10 seconds per server IP)
const rateLimits = new Map();
app.post('/announce-game', async (req, res) => {
    // 1. Check Rate Limit
    const ip = req.ip || req.headers['x-forwarded-for'];
    const now = Date.now();
    if (rateLimits.has(ip) && (now - rateLimits.get(ip)) < 10000) {
        return res.status(429).json({ error: "Rate limited. Try again later." });
    }
    rateLimits.set(ip, now);
    // 2. Extract the data sent from the Roblox script
    const { placeId, gameName, playersInServer, maxPlayers, totalPlaying, joinedPlayer } = req.body;
    // Validate that required data was sent
    if (!placeId || !gameName) {
         return res.status(400).json({ error: "Missing required data" });
    }
    // 3. Construct the Discord Embed HERE ON THE SERVER.
    // This makes it impossible for exploiters to send custom/offensive text to your Discord.
    const discordPayload = {
        embeds: [{
            title: "Game Discovery Network",
            url: `https://www.roblox.com/games/${placeId}`,
            description: "A developer's server is looking for players!",
            color: 3447003, // Blue color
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
        // 4. Send the safely formatted data to Discord
        const response = await fetch(DISCORD_WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(discordPayload)
        });
        if (!response.ok) throw new Error("Discord API rejected request");
        res.status(200).json({ success: true, message: "Announced to Discord!" });
    } catch (error) {
        console.error("Webhook Error:", error);
        res.status(500).json({ error: "Failed to connect to Discord" });
    }
});
// Start the API server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Discovery API is running on port ${PORT}`);
});
