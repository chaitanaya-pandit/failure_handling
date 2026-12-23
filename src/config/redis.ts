const { createClient } = require("redis");

const redisclient = createClient({
  url: "redis://localhost:6379"
});

redisclient.on("error", (error) => {
  console.error("Redis error:", error);
});

async function connectRedis() {
  if (!redisclient.isOpen) {
    await redisclient.connect();
    console.log("Redis connected");
  }
}

module.exports = {
  redisclient,
  connectRedis
};