package com.longld.commerceflow.service.media.impl;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.longld.commerceflow.dto.media.response.MediaUploadResponseDTO;
import com.longld.commerceflow.exception.AppException;
import com.longld.commerceflow.exception.ErrorCode;
import com.longld.commerceflow.service.media.MediaService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
public class CloudinaryMediaServiceImpl implements MediaService {

    private static final long MAX_FILE_SIZE_BYTES = 5L * 1024 * 1024; // 5MB
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg",
            "image/png",
            "image/webp"
    );
    private static final String DEFAULT_FOLDER = "commerceflow/products";

    private final Cloudinary cloudinary;

    @Override
    public MediaUploadResponseDTO uploadImage(MultipartFile file, String folder) {
        validateImageFile(file);

        String targetFolder = (folder != null && !folder.isBlank()) ? folder.trim() : DEFAULT_FOLDER;
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> uploadResult = cloudinary.uploader().upload(
                    file.getBytes(),
                    ObjectUtils.asMap(
                            "folder", targetFolder,
                            "resource_type", "image",
                            "quality", "auto",
                            "fetch_format", "auto"
                    )
            );

            String url = String.valueOf(uploadResult.get("secure_url"));
            String publicId = String.valueOf(uploadResult.get("public_id"));
            return MediaUploadResponseDTO.builder()
                    .url(url)
                    .publicId(publicId)
                    .build();
        } catch (IOException e) {
            log.error("Cloudinary upload failed: {}", e.getMessage(), e);
            throw new AppException(ErrorCode.MEDIA_UPLOAD_FAILED, "Failed to upload image to Cloudinary");
        }
    }

    @Override
    public void deleteImage(String publicId) {
        if (publicId == null || publicId.isBlank()) {
            return;
        }
        String trimmed = publicId.trim();
        if (!trimmed.startsWith("commerceflow/") || trimmed.contains("..")) {
            throw new AppException(ErrorCode.INVALID_IMAGE_FILE, "Invalid Cloudinary publicId");
        }
        try {
            cloudinary.uploader().destroy(trimmed, ObjectUtils.emptyMap());
        } catch (IOException e) {
            log.error("Cloudinary delete failed for publicId={}: {}", trimmed, e.getMessage(), e);
            throw new AppException(ErrorCode.MEDIA_UPLOAD_FAILED, "Failed to delete image from Cloudinary");
        }
    }

    private void validateImageFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new AppException(ErrorCode.INVALID_IMAGE_FILE, "Image file must not be empty");
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new AppException(ErrorCode.INVALID_IMAGE_FILE, "Image file size must not exceed 5MB");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
            throw new AppException(ErrorCode.INVALID_IMAGE_FILE, "Only JPEG, PNG, and WebP images are allowed");
        }
        try {
            byte[] bytes = file.getBytes();
            if (!hasValidImageSignature(bytes)) {
                throw new AppException(ErrorCode.INVALID_IMAGE_FILE, "File content does not match a valid JPEG, PNG, or WebP image");
            }
        } catch (IOException e) {
            throw new AppException(ErrorCode.INVALID_IMAGE_FILE, "Unable to read image file");
        }
    }

    private boolean hasValidImageSignature(byte[] bytes) {
        if (bytes.length < 12) {
            return false;
        }
        // JPEG: FF D8 FF
        boolean isJpeg = (bytes[0] & 0xFF) == 0xFF
                && (bytes[1] & 0xFF) == 0xD8
                && (bytes[2] & 0xFF) == 0xFF;
        // PNG: 89 50 4E 47 0D 0A 1A 0A
        boolean isPng = (bytes[0] & 0xFF) == 0x89
                && bytes[1] == 0x50
                && bytes[2] == 0x4E
                && bytes[3] == 0x47
                && bytes[4] == 0x0D
                && bytes[5] == 0x0A
                && bytes[6] == 0x1A
                && bytes[7] == 0x0A;
        // WebP: RIFF....WEBP
        boolean isWebp = bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
                && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P';

        return isJpeg || isPng || isWebp;
    }
}

