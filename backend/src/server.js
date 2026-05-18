import 'dotenv/config';
import app from './app.js';
import { initDatabase } from './config/db.js';

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await initDatabase();
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('❌ Startup error:', err);
    process.exit(1);
  }
})();
