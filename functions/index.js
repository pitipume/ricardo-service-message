/* 0. Initial */
// 0.1. Install dependencies
// 0.2. Rename .env.sample to .env
// 0.3. Fill out values in .env file

const {onRequest} = require("firebase-functions/https");
const line = require("./utils/line");

exports.serviceMessage = onRequest({ cors: "*" }, async (req, res) => {
  /* 1. Get and verify LIFF access token */
  // 1.1. Get LIFF access token
  const liffAccessToken = req.body.liffAccessToken;
  // 1.2. Verify LIFF access token
  const channelId = await line.verifyLiffAccessToken(liffAccessToken);
  // 1.3. Ensure LIFF access token
  if (channelId !== process.env.CHANNEL_ID) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  /* 2. Issue a channel access token */
  const channelAccessToken = await line.issueChannelAccessToken(channelId, process.env.CHANNEL_SECRET);

  /* 3. Set request headers */
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${channelAccessToken}`
  }

  /* 4. Issue a service notification token */
  const notificationToken = await line.issueServiceNotiToken(headers, liffAccessToken);

  /* 5. Send a service message */
  const response = await line.sendServiceMessage(headers, notificationToken);
  res.json(response);
});