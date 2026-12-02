package com.refind.util;

import java.util.Set;

public final class GeoLocationUtil {

    private GeoLocationUtil() {}

    /**
     * Computes location proximity score in [0.0, 1.0] using city match and location token overlap.
     */
    public static double computeLocationProximity(String cityA, String locA, String cityB, String locB) {
        if (cityA == null || cityB == null) {
            return 0.0;
        }
        String normCityA = cityA.trim().toLowerCase();
        String normCityB = cityB.trim().toLowerCase();

        if (!normCityA.equals(normCityB)) {
            return 0.0;
        }

        // Same city gives a strong base proximity of 0.65, plus up to 0.35 for specific venue/neighborhood overlap
        Set<String> tokensA = TextSimilarityUtil.tokenize(locA);
        Set<String> tokensB = TextSimilarityUtil.tokenize(locB);
        if (tokensA.isEmpty() || tokensB.isEmpty()) {
            return 0.65;
        }
        double locSim = TextSimilarityUtil.computeSimilarity(locA, locB);
        return Math.min(1.0, 0.65 + (0.35 * locSim));
    }
}
