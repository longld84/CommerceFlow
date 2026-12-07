package com.longld.commerceflow.controller.media;

import com.longld.commerceflow.dto.media.response.MediaUploadResponseDTO;
import com.longld.commerceflow.exception.AppException;
import com.longld.commerceflow.exception.ErrorCode;
import com.longld.commerceflow.exception.GlobalExceptionHandler;
import com.longld.commerceflow.service.media.MediaService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class AdminMediaControllerTest {

    private MockMvc mockMvc;

    @Mock
    private MediaService mediaService;

    @InjectMocks
    private AdminMediaController adminMediaController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(adminMediaController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    @DisplayName("POST /admin/media/upload returns 200 OK with url and publicId")
    void uploadImage_ValidFile_Returns200() throws Exception {
        MockMultipartFile file = new MockMultipartFile("file", "chair.jpg", "image/jpeg", new byte[]{1, 2, 3});
        when(mediaService.uploadImage(any(), isNull())).thenReturn(
                MediaUploadResponseDTO.builder()
                        .url("https://res.cloudinary.com/demo/chair.jpg")
                        .publicId("commerceflow/products/chair")
                        .build()
        );

        mockMvc.perform(multipart("/admin/media/upload").file(file))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(1000))
                .andExpect(jsonPath("$.data.url").value("https://res.cloudinary.com/demo/chair.jpg"))
                .andExpect(jsonPath("$.data.publicId").value("commerceflow/products/chair"));
    }

    @Test
    @DisplayName("POST /admin/media/upload returns 400 Bad Request when MediaService rejects file")
    void uploadImage_InvalidFile_Returns400() throws Exception {
        MockMultipartFile file = new MockMultipartFile("file", "bad.txt", "text/plain", "bad".getBytes());
        when(mediaService.uploadImage(any(), isNull())).thenThrow(new AppException(ErrorCode.INVALID_IMAGE_FILE));

        mockMvc.perform(multipart("/admin/media/upload").file(file))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(ErrorCode.INVALID_IMAGE_FILE.getCode()));
    }

    @Test
    @DisplayName("DELETE /admin/media deletes image by publicId and returns 200 OK")
    void deleteImage_ValidPublicId_Returns200() throws Exception {
        mockMvc.perform(delete("/admin/media").param("publicId", "commerceflow/products/chair"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(1000));

        verify(mediaService).deleteImage("commerceflow/products/chair");
    }
}

