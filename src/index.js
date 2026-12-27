export default {
  async fetch(request, env, ctx) {
    const data = {
      status: "online",
      message: "API Base Operativa",
      version: "1.0.0",
    };

    return new Response(JSON.stringify(data), {
      headers: {
        "Content-Type": "application/json",
      },
    });
  },
};
