package com.prime.ott.dto;

public final class UploadDtos {

    private UploadDtos() {
    }

    public record UploadResult(
            String url,
            String name,
            long size,
            String contentType,
            String kind) {
    }
}
