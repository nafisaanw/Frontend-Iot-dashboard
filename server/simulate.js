import { pubClient } from "./redis.js";


setInterval(async () => {

  const data = {

    deviceId: "esp32-01",

    temperature: Number(
      (20 + Math.random() * 10).toFixed(1)
    ),

    humidity: Number(
      (50 + Math.random() * 20).toFixed(1)
    ),

    pump: Math.random() > 0.5

  };


  console.log("Publish:", data);


  await pubClient.publish(
    "sensor-update",
    JSON.stringify(data)
  );


}, 2000);