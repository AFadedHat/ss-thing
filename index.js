export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== "POST" || url.pathname !== "/announce-game") {
      return new Response("Not Found", { status: 404 });
    }
    try {
      const data = await request.json();
      const { placeId, gameName, playersInServer, maxPlayers, totalPlaying } = data;
      if (!placeId || !gameName) {
        return new Response("Missing data", { status: 400 });
      }
      const discordPayload = {
        embeds: [{
          title: "HatClient Server Side | Click here to join.",
          url: `https://www.roblox.com/games/${placeId}`,
          description: "HatClient Server Side",
          color: 3447003,
          fields: [
            { name: "**Game Name**", value: `\`${String(gameName).substring(0, 100)}\``, inline: true },
            { name: "**Players in Server**", value: `\`${parseInt(playersInServer) || 0} / ${parseInt(maxPlayers) || 0}\``, inline: true },
            { name: "**Total Playing**", value: `\`${parseInt(totalPlaying) || 0}\``, inline: true },
            { name: "**Place ID**", value: `\`${parseInt(placeId) || 0}\``, inline: true }
          ],
          footer: { text: "HatClient Server Side" },
          timestamp: new Date().toISOString()
        }]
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
