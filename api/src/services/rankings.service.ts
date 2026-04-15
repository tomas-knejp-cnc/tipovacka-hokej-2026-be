import { getRankings } from "../queries/rankings/getRankings";
import { Rankings } from "../types/queries/rankings/Rankings";
import { getVipAndIsportRankings } from "../queries/rankings/getVipAndIsportRankings";

export class RankingsService {
    /**
     * Get rankings of all users
     * @returns Rankings object containing all users with their positions
     */
    async getRankings(): Promise<Rankings> {
        return getRankings();
    }

    /**
     * Get rankings of users with tag that is not null
     * @returns Rankings object containing all users with their positions
     */
    async getVipAndIsportRankings(): Promise<Rankings> {
        return getVipAndIsportRankings();
    }
} 