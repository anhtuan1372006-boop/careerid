import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/global.css";
import "./styles/ui.css";
import "./styles/site.css";
import "./styles/app.css";
import "./styles/cv.css";
import { db, hasData, loadDB } from "./lib/db";
import { seedDatabase } from "./lib/seed";
import App from "./App";

async function boot() {
  loadDB();
  const root = createRoot(document.getElementById("root")!);
  if (!hasData() && !db.s.meta.seedRemoved) {
    root.render(
      <div className="boot">
        <div className="spinner dark" />
        <span>Đang khởi tạo CareerID…</span>
      </div>
    );
    await seedDatabase();
  }
  root.render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
boot();
