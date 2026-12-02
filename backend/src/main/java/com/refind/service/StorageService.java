package com.refind.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.refind.exception.BadRequestException;
import com.refind.validation.FileValidationUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;

@Service
public class StorageService {

    private static final Logger log = LoggerFactory.getLogger(StorageService.class);

    private final String cloudName;
    private final String apiKey;
    private final String apiSecret;
    private final Path localDir;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient = HttpClient.newHttpClient();

    public StorageService(
            @Value("${refind.cloudinary.cloud-name:}") String cloudName,
            @Value("${refind.cloudinary.api-key:}") String apiKey,
            @Value("${refind.cloudinary.api-secret:}") String apiSecret,
            @Value("${refind.storage.local-dir:./uploads}") String localDir,
            ObjectMapper objectMapper) {
        this.cloudName = cloudName;
        this.apiKey = apiKey;
        this.apiSecret = apiSecret;
        this.localDir = Paths.get(localDir).toAbsolutePath().normalize();
        this.objectMapper = objectMapper;
    }

    public boolean isCloudinaryConfigured() {
        return cloudName != null && !cloudName.isBlank()
                && apiKey != null && !apiKey.isBlank()
                && apiSecret != null && !apiSecret.isBlank();
    }

    public String uploadImage(MultipartFile file, String folder) {
        FileValidationUtil.validateImageFile(file);
        if (isCloudinaryConfigured()) {
            return uploadToCloudinary(file, folder);
        }
        return saveLocally(file, folder);
    }

    private String uploadToCloudinary(MultipartFile file, String folder) {
        try {
            long timestamp = Instant.now().getEpochSecond();
            String safeFolder = "refind/" + (folder != null ? folder : "items");
            String toSign = "folder=" + safeFolder + "&timestamp=" + timestamp + apiSecret;
            MessageDigest sha1 = MessageDigest.getInstance("SHA-1");
            String signature = HexFormat.of().formatHex(sha1.digest(toSign.getBytes(StandardCharsets.UTF_8)));

            String base64 = Base64.getEncoder().encodeToString(file.getBytes());
            String dataUri = "data:" + file.getContentType() + ";base64," + base64;

            String boundary = "----ReFindBoundary" + UUID.randomUUID();
            StringBuilder body = new StringBuilder();
            appendFormField(body, boundary, "file", dataUri);
            appendFormField(body, boundary, "api_key", apiKey);
            appendFormField(body, boundary, "timestamp", String.valueOf(timestamp));
            appendFormField(body, boundary, "folder", safeFolder);
            appendFormField(body, boundary, "signature", signature);
            body.append("--").append(boundary).append("--\r\n");

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.cloudinary.com/v1_1/" + cloudName + "/image/upload"))
                    .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                    .POST(HttpRequest.BodyPublishers.ofString(body.toString()))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                JsonNode json = objectMapper.readTree(response.body());
                return json.get("secure_url").asText();
            }
            log.error("Cloudinary upload failed with status {}: {}", response.statusCode(), response.body());
            throw new BadRequestException("Image upload to Cloudinary failed");
        } catch (BadRequestException ex) {
            throw ex;
        } catch (Exception ex) {
            log.error("Cloudinary upload error: {}", ex.getMessage());
            throw new BadRequestException("Image upload failed: " + ex.getMessage());
        }
    }

    private void appendFormField(StringBuilder sb, String boundary, String name, String value) {
        sb.append("--").append(boundary).append("\r\n");
        sb.append("Content-Disposition: form-data; name=\"").append(name).append("\"\r\n\r\n");
        sb.append(value).append("\r\n");
    }

    private String saveLocally(MultipartFile file, String folder) {
        try {
            String safeFolder = folder != null && !folder.isBlank() ? folder.replaceAll("[^a-zA-Z0-9_-]", "") : "items";
            Path targetDir = localDir.resolve(safeFolder);
            Files.createDirectories(targetDir);

            String ext = getExtension(file.getOriginalFilename(), file.getContentType());
            String filename = UUID.randomUUID() + ext;
            Path targetPath = targetDir.resolve(filename);
            Files.write(targetPath, file.getBytes());
            return "/uploads/" + safeFolder + "/" + filename;
        } catch (IOException ex) {
            throw new BadRequestException("Failed to store uploaded image locally");
        }
    }

    private String getExtension(String originalFilename, String contentType) {
        if (originalFilename != null && originalFilename.contains(".")) {
            String ext = originalFilename.substring(originalFilename.lastIndexOf(".")).toLowerCase();
            if (ext.equals(".jpg") || ext.equals(".jpeg") || ext.equals(".png") || ext.equals(".webp")) {
                return ext;
            }
        }
        if ("image/png".equalsIgnoreCase(contentType)) return ".png";
        if ("image/webp".equalsIgnoreCase(contentType)) return ".webp";
        return ".jpg";
    }
}
