package com.refind.util;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;

public final class TextSimilarityUtil {

    private static final Set<String> STOP_WORDS = Set.of(
            "the", "and", "for", "with", "that", "this", "from", "was", "were",
            "have", "has", "had", "near", "around", "lost", "found", "item", "very"
    );

    private TextSimilarityUtil() {}

    public static Set<String> tokenize(String text) {
        if (text == null || text.isBlank()) {
            return Set.of();
        }
        return Arrays.stream(text.toLowerCase().replaceAll("[^a-z0-9\\s]", " ").split("\\s+"))
                .filter(token -> token.length() >= 3 && !STOP_WORDS.contains(token))
                .collect(Collectors.toSet());
    }

    /**
     * Computes Jaccard + overlap coefficient blend in [0.0, 1.0] between two text descriptions.
     */
    public static double computeSimilarity(String first, String second) {
        Set<String> tokensA = tokenize(first);
        Set<String> tokensB = tokenize(second);
        if (tokensA.isEmpty() || tokensB.isEmpty()) {
            return 0.0;
        }
        Set<String> intersection = new HashSet<>(tokensA);
        intersection.retainAll(tokensB);

        Set<String> union = new HashSet<>(tokensA);
        union.addAll(tokensB);

        double jaccard = (double) intersection.size() / union.size();
        double overlap = (double) intersection.size() / Math.min(tokensA.size(), tokensB.size());
        return Math.min(1.0, (jaccard * 0.6) + (overlap * 0.4));
    }
}
