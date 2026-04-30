export default {
  async fetch(request, env) {
    // Only accept POST requests to /announce-game
    const url = new URL(request.url);
    if (request.method !== "POST" || url.pathname !== "/announce-game") {
      return new Response("Not Found", { status: 404 });
    }
    try {
      // 1. Get the data from Roblox
      const data = await request.json();
      const { placeId, gameName, playersInServer, maxPlayers, totalPlaying } = data;
      if (!placeId || !gameName) {
        return new Response("Missing data", { status: 400 });
      }
      // 2. Build the Discord Embed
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
      // 3. Send securely to Discord
      const response = await fetch(env.WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(discordPayload)
      });
      if (!response.ok) {
        return new Response(`Discord rejected: ${response.status}`, { status: 500 });
      }
      return new Response("Success!", { status: 200 });
    } catch (error) {
      return new Response("Error processing request", { status: 500 });
    }
  }
};
