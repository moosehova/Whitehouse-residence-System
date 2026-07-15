import { saveDocument, seedData } from '../db';

export const loadDemoData = async () => {
  console.log("🌱 [DemoService] Force-loading complete high-fidelity White House Lodge ERP dataset...");

  try {
    for (const [col, items] of Object.entries(seedData)) {
      for (const item of items) {
        const id = item.id || item.number || `seed-${Math.random()}`;
        await saveDocument(col, id, item);
      }
    }

    console.log("✅ [DemoService] All ERP demo data successfully loaded into active database.");
    return { success: true, message: 'All high-fidelity demo data loaded successfully' };
  } catch (err) {
    console.error("❌ [DemoService] Force loading demo data failed:", err);
    throw err;
  }
};
