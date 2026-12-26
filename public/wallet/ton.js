// Telegram only: TON Connect.
import { CONFIG } from "./config.js";
let ui;
const load = () => window.TON_CONNECT_UI ? Promise.resolve() : new Promise((ok, fail) => {
  const s = document.createElement("script");
  s.src = "https://cdn.jsdelivr.net/npm/@tonconnect/ui@2.0.9/dist/tonconnect-ui.min.js";
  s.onload = ok;
  s.onerror = () => { s.remove(); fail(new Error("Could not load TON Connect. Check your network.")); };
  document.head.append(s);
});
export async function connect(onChange) {
  await load();
  if (!ui) {
    ui = new window.TON_CONNECT_UI.TonConnectUI({
      manifestUrl: CONFIG.tonManifest,
      actionsConfiguration: { twaReturnUrl: CONFIG.twaReturnUrl },
    });
    ui.onStatusChange((w) => onChange(w ? w.account.address : "", "TON Connect"));
  }
  await ui.connectionRestored;
  if (ui.wallet) onChange(ui.wallet.account.address, "TON Connect");
  else await ui.openModal();
}
export async function disconnect() {
  if (ui?.wallet) await ui.disconnect();
}
