package com.prime.ott.service;

/**
 * Placeholder media helper.
 *
 * <p>The demo catalog used to point at Google's public {@code gtv-videos-bucket}
 * samples, which now answer {@code 403 Forbidden}. Rather than rewriting rows in
 * the database, responses replace those dead links with a few public sample
 * clips that still support byte-range requests. Real uploads (S3, local media,
 * any other host) are passed through untouched.</p>
 */
public final class DemoMedia {

    private static final String DEAD_HOST = "gtv-videos-bucket";

    private static final String[] SAMPLES = {
            "https://media.w3.org/2010/05/sintel/trailer.mp4",
            "https://media.w3.org/2010/05/bunny/trailer.mp4",
            "https://media.w3.org/2010/05/bunny/movie.mp4",
            "https://mdn.github.io/shared-assets/videos/flower.mp4",
            "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_1MB.mp4"
    };

    private DemoMedia() {
    }

    /** Returns a playable URL for a stored media link, or the original value. */
    public static String resolve(String url, String key) {
        if (url == null || url.isBlank() || !url.contains(DEAD_HOST)) {
            return url;
        }
        int index = Math.floorMod(key == null ? 0 : key.hashCode(), SAMPLES.length);
        return SAMPLES[index];
    }
}
