package com.medical.ecommerce.service;

import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ProductImageStorageService {

    private static final String PUBLIC_PATH = "/uploads/product-images/";
    private final Path uploadRoot = Paths.get("uploads", "product-images").toAbsolutePath().normalize();

    public Set<String> storeImages(List<MultipartFile> files) {
        if (files == null || files.isEmpty()) {
            return Set.of();
        }

        return files.stream()
                .filter(file -> file != null && !file.isEmpty())
                .map(this::storeImage)
                .collect(Collectors.toCollection(java.util.LinkedHashSet::new));
    }

    private String storeImage(MultipartFile file) {
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new IllegalArgumentException("Only image uploads are allowed");
        }

        try {
            Files.createDirectories(uploadRoot);
            String originalName = StringUtils.cleanPath(file.getOriginalFilename() == null ? "" : file.getOriginalFilename());
            String extension = getExtension(originalName);
            String filename = UUID.randomUUID() + extension;
            Path destination = uploadRoot.resolve(filename).normalize();

            if (!destination.startsWith(uploadRoot)) {
                throw new IllegalArgumentException("Invalid image filename");
            }

            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(inputStream, destination, StandardCopyOption.REPLACE_EXISTING);
            }

            return PUBLIC_PATH + filename;
        } catch (IOException ex) {
            throw new IllegalStateException("Unable to save product image", ex);
        }
    }

    private String getExtension(String filename) {
        int dotIndex = filename.lastIndexOf('.');
        if (dotIndex < 0 || dotIndex == filename.length() - 1) {
            return "";
        }
        return filename.substring(dotIndex).toLowerCase();
    }
}
