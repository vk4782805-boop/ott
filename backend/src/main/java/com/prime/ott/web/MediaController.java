package com.prime.ott.web;

import com.prime.ott.service.UploadService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.StreamingResponseBody;

import java.io.IOException;

@RestController
@RequiredArgsConstructor
@ConditionalOnProperty(name = "ott.storage", havingValue = "s3")
public class MediaController {

    private final UploadService uploadService;

    @GetMapping("/api/media/{kind}/{name}")
    public ResponseEntity<StreamingResponseBody> media(
            @PathVariable String kind,
            @PathVariable String name,
            @RequestHeader(value = HttpHeaders.RANGE, required = false) String range) {
        UploadService.MediaObject media = uploadService.openMedia(kind, name, range);
        ResponseEntity.BodyBuilder response = media.partial()
                ? ResponseEntity.status(HttpStatus.PARTIAL_CONTENT)
                : ResponseEntity.ok();

        response.header(HttpHeaders.ACCEPT_RANGES, "bytes");
        response.header(HttpHeaders.CACHE_CONTROL, "public, max-age=86400");
        if (media.contentLength() >= 0) {
            response.contentLength(media.contentLength());
        }
        if (media.contentType() != null) {
            response.contentType(MediaType.parseMediaType(media.contentType()));
        }
        if (media.contentRange() != null) {
            response.header(HttpHeaders.CONTENT_RANGE, media.contentRange());
        }

        StreamingResponseBody body = output -> {
            try (var stream = media.stream()) {
                stream.transferTo(output);
            } catch (IOException ex) {
                throw ex;
            }
        };
        return response.body(body);
    }
}
