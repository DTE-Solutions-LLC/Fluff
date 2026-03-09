import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase';
import { Round } from '../types';

/**
 * Handicap Engine: Calculates a simplified USGA Handicap index.
 * It takes the average of the differentials (Score - Par) for the last 20 rounds.
 */
export async function calculateHandicap(userId: string): Promise<number> {
  const roundsRef = collection(db, 'rounds');
  const q = query(
    roundsRef,
    where('userId', '==', userId),
    orderBy('date', 'desc'),
    limit(20)
  );

  try {
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) return 0;

    const rounds = querySnapshot.docs.map(doc => doc.data() as Round);
    const differentials = rounds.map(r => r.totalScore - r.totalPar);
    
    // USGA-lite: average the best 8 of the last 20 (or scale for fewer)
    const sortedDifferentials = differentials.sort((a, b) => a - b);
    const numToInclude = Math.max(1, Math.floor(sortedDifferentials.length * 0.4));
    const bestDifferentials = sortedDifferentials.slice(0, numToInclude);
    
    const sum = bestDifferentials.reduce((a, b) => a + b, 0);
    const rawHandicap = sum / bestDifferentials.length;

    // Return with one decimal place
    return parseFloat(rawHandicap.toFixed(1));
  } catch (error) {
    console.error('Handicap calc error:', error);
    return 0;
  }
}
