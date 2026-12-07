package com.longld.commerceflow.service.media;

import com.cloudinary.Cloudinary;
import com.cloudinary.Uploader;
import com.longld.commerceflow.dto.media.response.MediaUploadResponseDTO;
import com.longld.commerceflow.exception.AppException;
import com.longld.commerceflow.exception.ErrorCode;
import com.longld.commerceflow.service.media.impl.CloudinaryMediaServiceImpl;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import java.io.IOException;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyMap;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CloudinaryMediaServiceImplTest {

    @Mock
    private Cloudinary cloudinary;

    @Mock
    private Uploader uploader;

    @InjectMocks
    private CloudinaryMediaServiceImpl mediaService;

    private byte[] createFakeJpegBytes() {
        byte[] bytes = new byte[16];
        bytes[0] = (byte) 0xFF;
        bytes[1] = (byte) 0xD8;
        bytes[2] = (byte) 0xFF;
        bytes[3] = (byte) 0xE0;
        return bytes;
    }

    private byte[] createFakePngBytes() {
        return new byte[]{
                (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A,
                0x00, 0x00, 0x00, 0x0D
        };
    }

    @Test
    @DisplayName("uploadImage succeeds for valid JPEG file and returns url + publicId")
    void uploadImage_ValidJpeg_ReturnsUrlAndPublicId() throws IOException {
        MockMultipartFile file = new MockMultipartFile(
                "file", "lamp.jpg", "image/jpeg", createFakeJpegBytes()
        );
        when(cloudinary.uploader()).thenReturn(uploader);
        when(uploader.upload(any(byte[].class), anyMap())).thenReturn(Map.of(
                "secure_url", "https://res.cloudinary.com/demo/image/upload/v1/commerceflow/products/lamp.jpg",
                "public_id", "commerceflow/products/lamp"
        ));

        MediaUploadResponseDTO result = mediaService.uploadImage(file, null);

        assertEquals("https://res.cloudinary.com/demo/image/upload/v1/commerceflow/products/lamp.jpg", result.getUrl());
        assertEquals("commerceflow/products/lamp", result.getPublicId());
        verify(uploader).upload(any(byte[].class), anyMap());
    }

    @Test
    @DisplayName("uploadImage succeeds for valid PNG file")
    void uploadImage_ValidPng_ReturnsUrlAndPublicId() throws IOException {
        MockMultipartFile file = new MockMultipartFile(
                "file", "vase.png", "image/png", createFakePngBytes()
        );
        when(cloudinary.uploader()).thenReturn(uploader);
        when(uploader.upload(any(byte[].class), anyMap())).thenReturn(Map.of(
                "secure_url", "https://res.cloudinary.com/demo/image/upload/v1/vase.png",
                "public_id", "commerceflow/categories/vase"
        ));

        MediaUploadResponseDTO result = mediaService.uploadImage(file, "commerceflow/categories");

        assertEquals("commerceflow/categories/vase", result.getPublicId());
    }

    @Test
    @DisplayName("uploadImage throws INVALID_IMAGE_FILE when file is empty")
    void uploadImage_EmptyFile_ThrowsInvalidImageFile() {
        MockMultipartFile emptyFile = new MockMultipartFile("file", "empty.jpg", "image/jpeg", new byte[0]);

        AppException ex = assertThrows(AppException.class, () -> mediaService.uploadImage(emptyFile, null));
        assertEquals(ErrorCode.INVALID_IMAGE_FILE, ex.getErrorCode());
    }

    @Test
    @DisplayName("uploadImage throws INVALID_IMAGE_FILE when file exceeds 5MB")
    void uploadImage_OversizedFile_ThrowsInvalidImageFile() {
        byte[] oversized = new byte[5 * 1024 * 1024 + 1];
        oversized[0] = (byte) 0xFF;
        oversized[1] = (byte) 0xD8;
        oversized[2] = (byte) 0xFF;
        MockMultipartFile file = new MockMultipartFile("file", "huge.jpg", "image/jpeg", oversized);

        AppException ex = assertThrows(AppException.class, () -> mediaService.uploadImage(file, null));
        assertEquals(ErrorCode.INVALID_IMAGE_FILE, ex.getErrorCode());
    }

    @Test
    @DisplayName("uploadImage throws INVALID_IMAGE_FILE for disallowed MIME type")
    void uploadImage_DisallowedMimeType_ThrowsInvalidImageFile() {
        MockMultipartFile svgFile = new MockMultipartFile("file", "xss.svg", "image/svg+xml", "<svg></svg>".getBytes());

        AppException ex = assertThrows(AppException.class, () -> mediaService.uploadImage(svgFile, null));
        assertEquals(ErrorCode.INVALID_IMAGE_FILE, ex.getErrorCode());
    }

    @Test
    @DisplayName("uploadImage throws INVALID_IMAGE_FILE when content bytes do not match image magic header")
    void uploadImage_SpoofedContentType_ThrowsInvalidImageFile() {
        MockMultipartFile spoofed = new MockMultipartFile(
                "file", "fake.jpg", "image/jpeg", "MZ_EXECUTABLE_CONTENT_FAKE".getBytes()
        );

        AppException ex = assertThrows(AppException.class, () -> mediaService.uploadImage(spoofed, null));
        assertEquals(ErrorCode.INVALID_IMAGE_FILE, ex.getErrorCode());
    }

    @Test
    @DisplayName("deleteImage skips Cloudinary call when publicId is blank")
    void deleteImage_BlankPublicId_DoesNothing() {
        mediaService.deleteImage("   ");
        verifyNoInteractions(cloudinary);
    }

    @Test
    @DisplayName("deleteImage calls Cloudinary destroy when publicId is valid")
    void deleteImage_ValidPublicId_CallsDestroy() throws IOException {
        when(cloudinary.uploader()).thenReturn(uploader);

        mediaService.deleteImage("commerceflow/products/lamp");

        verify(uploader).destroy(eq("commerceflow/products/lamp"), anyMap());
    }

    @Test
    @DisplayName("deleteImage throws INVALID_IMAGE_FILE when publicId is outside commerceflow prefix")
    void deleteImage_InvalidPrefix_ThrowsInvalidImageFile() {
        AppException ex = assertThrows(AppException.class,
                () -> mediaService.deleteImage("other-app/secret"));
        assertEquals(ErrorCode.INVALID_IMAGE_FILE, ex.getErrorCode());
        verifyNoInteractions(cloudinary);
    }
}

