import { setupServer } from "msw/node";

export const server = setupServer();

/** Every request the app made, as "METHOD /path" with the /api prefix removed. */
const log: string[] = [];

server.events.on("request:start", ({ request }) => {
  const { pathname } = new URL(request.url);
  log.push(`${request.method} ${pathname.replace(/^\/api/, "")}`);
});

export const requests = () => [...log];
export const resetRequests = () => {
  log.length = 0;
};
