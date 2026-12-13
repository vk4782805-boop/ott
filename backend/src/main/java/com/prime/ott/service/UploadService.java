package com.prime.ott.service;

import com.prime.ott.dto.UploadDtos;
import com.prime.ott.web.ApiException;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.core.exception.SdkException;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.core.sync.ResponseTransformer;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/**
 * Stores uploaded media locally or in Neon Object Storage and returns public
 * URLs. Only URLs + metadata are saved in the database, never the binary payload.
 */
@Service
public class UploadService {

    private static final Set<String> KINDS = Set.of("image", "video", "subtitle", "audio");

    private static final Map<String, Set<String>> ALLOWED_EXTENSIONS = Map.of(
            "image", Set.of("jpg", "jpeg", "png", "webp", "gif", "avif"),
            "video", Set.of("mp4", "webm", "mov", "m4v", "ogv"),
            "subtitle", Set.of("srt", "vtt"),
            "audio", Set.of("mp3", "m4a", "aac", "wav", "ogg"));

    private static final Map<String, Long> MAX_BYTES = Map.of(
            "image", 15L * 1024 * 1024,
            "video", 2048L * 1024 * 1024,
            "subtitle", 2L * 1024 * 1024,
            "audio", 120L * 1024 * 1024);

    private final Path root;
    private final String storage;
    private final String bucket;
    private final S3Client s3Client;

    public UploadService(
            @Value("${ott.upload-dir:uploads}") String uploadDir,
            @Value("${ott.storage:local}") String storage,
            @Value("${ott.storage.bucket:ott-media}") String bucket,
            ObjectProvider<S3Client> s3ClientProvider) {
        this.root = Path.of(uploadDir).toAbsolutePath().normalize();
        this.storage = storage.trim().toLowerCase(Locale.ROOT);
        this.bucket = bucket;
        this.s3Client = "s3".equals(this.storage)
                ? s3ClientProvider.getIfAvailable()
                : null;
        if ("s3".equals(this.storage) && this.s3Client == null) {
            throw new IllegalStateException("Neon Object Storage requires an S3 client");
        }
    }

    public Path getRoot() {
        return root;
    }

    @PostConstruct
    public void init() {
        if (!"local".equals(storage)) {
            return;
        }
        try {
            for (String kind : KINDS) {
                Files.createDirectories(root.resolve(kind));
            }
        } catch (IOException ex) {
            throw new IllegalStateException("Could not create upload directory " + root, ex);
        }
    }

    public UploadDtos.UploadResult store(MultipartFile file, String requestedKind) {
        if (file == null || file.isEmpty()) {
            throw ApiException.badRequest("Please choose a file to upload");
        }
        String kind = normalizeKind(requestedKind);
        String originalName = file.getOriginalFilename() == null ? "upload" : file.getOriginalFilename();
        String extension = extensionOf(originalName);
        Set<String> allowed = ALLOWED_EXTENSIONS.get(kind);
        if (!allowed.contains(extension)) {
            throw ApiException.badRequest("Unsupported " + kind + " format ." + extension
                    + ". Allowed: " + String.join(", ", allowed));
        }
        long maxBytes = MAX_BYTES.get(kind);
        if (file.getSize() > maxBytes) {
            throw ApiException.badRequest("File is too large. Maximum for " + kind + " is "
                    + (maxBytes / (1024 * 1024)) + " MB");
        }

        String storedName = UUID.randomUUID().toString().replace("-", "") + "." + extension;
        String key = kind + "/" + storedName;
        if ("s3".equals(storage)) {
            try (InputStream input = file.getInputStream()) {
                PutObjectRequest request = PutObjectRequest.builder()
                        .bucket(bucket)
                        .key(key)
                        .contentType(file.getContentType())
                        .contentLength(file.getSize())
                        .build();
                s3Client.putObject(request, RequestBody.fromInputStream(input, file.getSize()));
            } catch (IOException | SdkException ex) {
                throw new IllegalStateException("Could not store the uploaded file", ex);
            }
        } else {
            storeLocally(kind, storedName, file);
        }

        return new UploadDtos.UploadResult(
                "/api/media/" + key,
                originalName,
                file.getSize(),
                file.getContentType() == null ? "" : file.getContentType(),
                kind);
    }

    private void storeLocally(String kind, String storedName, MultipartFile file) {
        Path target = root.resolve(kind).resolve(storedName).normalize();
        if (!target.startsWith(root)) {
            throw ApiException.badRequest("Invalid upload path");
        }
        try (InputStream in = file.getInputStream()) {
            Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not store the uploaded file", ex);
        }
    }

    public void delete(String url) {
        if (url == null || !url.startsWith("/api/media/")) {
            return;
        }
        String relative = url.substring("/api/media/".length());
        validateMediaKey(relative);
        if ("s3".equals(storage)) {
            try {
                s3Client.deleteObject(builder -> builder.bucket(bucket).key(relative));
            } catch (SdkException ex) {
                throw new IllegalStateException("Could not delete the uploaded file", ex);
            }
            return;
        }
        Path target = root.resolve(relative).normalize();
        if (!target.startsWith(root)) {
            throw ApiException.badRequest("Invalid media path");
        }
        try {
            Files.deleteIfExists(target);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not delete the uploaded file", ex);
        }
    }

    public MediaObject openMedia(String kind, String name, String range) {
        if (!"s3".equals(storage)) {
            throw new IllegalStateException("Media streaming requires S3 storage");
        }
        String key = normalizeKind(kind) + "/" + name;
        validateMediaKey(key);
        GetObjectRequest.Builder request = GetObjectRequest.builder()
                .bucket(bucket)
                .key(key);
        if (range != null && !range.isBlank()) {
            request.range(range);
        }
        try {
            ResponseInputStream<GetObjectResponse> response = s3Client.getObject(
                    request.build(), ResponseTransformer.toInputStream());
            GetObjectResponse metadata = response.response();
            return new MediaObject(
                    response,
                    metadata.contentType(),
                    metadata.contentLength(),
                    metadata.contentRange(),
                    range != null && !range.isBlank());
        } catch (SdkException ex) {
            throw new IllegalStateException("Could not read the uploaded file", ex);
        }
    }

    private void validateMediaKey(String relative) {
        String[] parts = relative.split("/");
        if (parts.length != 2 || !KINDS.contains(parts[0]) || parts[1].isBlank()
                || ".".equals(parts[1]) || "..".equals(parts[1])) {
            throw ApiException.badRequest("Invalid media URL");
        }
    }

    public record MediaObject(
            ResponseInputStream<GetObjectResponse> stream,
            String contentType,
            long contentLength,
            String contentRange,
            boolean partial) {
    }

    private String normalizeKind(String kind) {
        String normalized = kind == null ? "" : kind.trim().toLowerCase(Locale.ROOT);
        if (!KINDS.contains(normalized)) {
            throw ApiException.badRequest("Upload kind must be one of image, video, subtitle, audio");
        }
        return normalized;
    }

    private String extensionOf(String filename) {
        int dot = filename.lastIndexOf('.');
        if (dot < 0 || dot == filename.length() - 1) {
            throw ApiException.badRequest("The file must have a valid extension");
        }
        return filename.substring(dot + 1).toLowerCase(Locale.ROOT);
    }
}
