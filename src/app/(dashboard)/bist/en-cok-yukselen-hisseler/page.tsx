import { ScoreRankingPage, rankingLiveMetadata } from '@/components/seo/ScoreRankingPage';
import { RANKINGS } from '@/lib/seo/rankings';

export const revalidate = 900;

export function generateMetadata() {
  return rankingLiveMetadata(RANKINGS.bistGainers);
}

export default function Page() {
  return <ScoreRankingPage cfg={RANKINGS.bistGainers} />;
}
