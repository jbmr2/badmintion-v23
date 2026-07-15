const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs } = require('firebase/firestore');

const config = require('./firebase-applet-config.json');
const app = initializeApp(config);
const db = getFirestore(app, config.firestoreDatabaseId);

async function findUndefined() {
  const tSnap = await getDocs(collection(db, 'tournaments'));
  for (const doc of tSnap.docs) {
    const tId = doc.id;
    const t = doc.data();

    // Fixtures
    const fSnap = await getDocs(collection(db, `tournaments/${tId}/fixtures`));
    fSnap.docs.forEach(fd => {
      const f = fd.data();
      // Look for empty or null/undefined player names
      const issues = [];
      if (f.isDoubles) {
        if (!f.player1aId) issues.push("missing player1aId");
        if (!f.player1aName) issues.push("missing player1aName");
        if (!f.player2aId) issues.push("missing player2aId");
        if (!f.player2aName) issues.push("missing player2aName");
      } else {
        if (!f.player1Id) issues.push("missing player1Id");
        if (!f.player1Name) issues.push("missing player1Name");
        if (!f.player2Id) issues.push("missing player2Id");
        if (!f.player2Name) issues.push("missing player2Name");
      }
      if (issues.length > 0) {
        console.log(`Fixture ID=${fd.id} in Tournament ID=${tId} (${t.name}) has issues: ${issues.join(', ')}`);
        console.log(`  Raw:`, JSON.stringify(f));
      }
    });

    // Players
    const pSnap = await getDocs(collection(db, `tournaments/${tId}/players`));
    pSnap.docs.forEach(pd => {
      const p = pd.data();
      if (!p.name || p.name === 'undefined') {
        console.log(`Player ID=${pd.id} in Tournament ID=${tId} has issue: missing or 'undefined' name`, p);
      }
    });
  }
}

findUndefined().then(() => console.log("Done")).catch(console.error);
