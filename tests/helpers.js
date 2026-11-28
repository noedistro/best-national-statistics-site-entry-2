// Test helpers: a minimal Chrome DevTools Protocol driver (Node stdlib only)
// plus a local-server starter. No Playwright, no Puppeteer, nothing installed.
import { spawn } from "node:child_process";
import fs from "node:fs";

const HOME = process.env.HOME || "";
export const CHROME =
  `${HOME}/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell`;
export const CHROME_FALLBACK =
  `${HOME}/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`;
export const TEST_PORT = 8901;

export async function waitFor(fn, timeoutMs = 20000, label = "condition") {
  const started = Date.now();
  let lastError = null;
  for (;;) {
    try {
      const value = await fn();
      if (value) return value;
    } catch (error) {
      lastError = error;
    }
    if (Date.now() - started > timeoutMs) {
      throw new Error(`Timed out waiting for ${label}: ${lastError ? lastError.message : "still false"}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
}

export function startServer(repoDir, port = TEST_PORT) {
  const proc = spawn("node", ["serve.ts", "--port", String(port)], {
    cwd: repoDir,
    stdio: ["ignore", "pipe", "pipe"],
  });
  return proc;
}

export async function waitServerUp(port = TEST_PORT, timeoutMs = 20000) {
  return waitFor(async () => {
    const response = await fetch(`http://127.0.0.1:${port}/`);
    return response.ok ? true : null;
  }, timeoutMs, `server on port ${port}`);
}

// Minimal CDP driver over the global WebSocket (Node 22+).
export class Browser {
  constructor() {
    this.proc = null;
    this.ws = null;
    this.id = 0;
    this.pending = new Map();
  }

  async launch() {
    const binary = fs.existsSync(CHROME) ? CHROME : CHROME_FALLBACK;
    this.proc = spawn(binary, [
      "--headless",
      "--disable-gpu",
      "--no-sandbox",
      "--force-device-scale-factor=1",
      "--remote-debugging-port=9223",
      "about:blank",
    ], { stdio: ["ignore", "pipe", "pipe"] });
    const target = await waitFor(async () => {
      const response = await fetch("http://127.0.0.1:9223/json/list");
      if (!response.ok) return null;
      const list = await response.json();
      return list.find((entry) => entry.type === "page") || null;
    }, 20000, "chrome devtools target");
    this.ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      this.ws.onopen = resolve;
      this.ws.onerror = reject;
    });
    this.ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.id && this.pending.has(message.id)) {
        const { resolve, reject } = this.pending.get(message.id);
        this.pending.delete(message.id);
        if (message.error) reject(new Error(`CDP ${message.error.message}`));
        else resolve(message.result);
      }
    };
  }

  async send(method, params = {}) {
    const id = ++this.id;
    const result = new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`CDP timeout: ${method}`));
        }
      }, 20000);
    });
    this.ws.send(JSON.stringify({ id, method, params }));
    return result;
  }

  async evaluate(expression) {
    const outcome = await this.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (outcome.exceptionDetails) {
      throw new Error(`evaluate failed: ${JSON.stringify(outcome.exceptionDetails).slice(0, 500)}`);
    }
    return outcome.result.value;
  }

  async navigate(url) {
    await this.send("Page.enable");
    await this.send("Page.navigate", { url });
    await waitFor(async () => {
      try {
        return await this.evaluate("window.__shotReady === true");
      } catch {
        return false;
      }
    }, 15000, `__shotReady at ${url}`);
  }

  async setViewport(width, height) {
    await this.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width < 500,
    });
  }

  async screenshot(path) {
    const shot = await this.send("Page.captureScreenshot", { format: "jpeg", quality: 80 });
    fs.writeFileSync(path, Buffer.from(shot.data, "base64"));
  }

  async close() {
    try { this.ws?.close(); } catch { /* already closed */ }
    try { this.proc?.kill(); } catch { /* already dead */ }
  }
}
