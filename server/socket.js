export function setupSocket(io, subClient) {

  io.on("connection", (socket) => {

    console.log("Client connected:", socket.id);


    socket.on("subscribe", ({ deviceId }) => {

      socket.join(deviceId);

      console.log(
        `${socket.id} subscribed to ${deviceId}`
      );

    });


    socket.on("disconnect", () => {

      console.log(
        "Client disconnected:",
        socket.id
      );

    });

  });


  subClient.subscribe("sensor-update", (message) => {

    const payload = JSON.parse(message);


    io.to(payload.deviceId).emit(
      "sensor-update",
      payload
    );

  });

}