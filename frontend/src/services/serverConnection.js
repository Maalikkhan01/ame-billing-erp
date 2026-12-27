import { createConnectionStore, healthUrl, probeServer } from "./connectionStore";

export const serverConnection = createConnectionStore({
  probe: () => probeServer(healthUrl(import.meta.env.VITE_API_URL, window.location.origin)),
});
