package com.longld.commerceflow.controller.media;

import com.longld.commerceflow.common.ApiResponse;
import com.longld.commerceflow.dto.media.response.MediaUploadResponseDTO;
import com.longld.commerceflow.service.media.MediaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/admin/media")
@RequiredArgsConstructor
public class AdminMediaController {

    private final MediaService mediaService;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<MediaUploadResponseDTO>> uploadImage(
            @RequestPart("file") MultipartFile file,
            @RequestParam(value = "folder", required = false) String folder
    ) {
        MediaUploadResponseDTO result = mediaService.uploadImage(file, folder);
        return ResponseEntity.ok(ApiResponse.success("Image uploaded successfully", result));
    }

    @DeleteMapping
    public ResponseEntity<ApiResponse<Void>> deleteImage(@RequestParam("publicId") String publicId) {
        mediaService.deleteImage(publicId);
        return ResponseEntity.ok(ApiResponse.success("Image deleted successfully", null));
    }
}

