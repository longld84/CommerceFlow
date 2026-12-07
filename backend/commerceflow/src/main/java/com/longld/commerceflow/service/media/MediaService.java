package com.longld.commerceflow.service.media;

import com.longld.commerceflow.dto.media.response.MediaUploadResponseDTO;
import org.springframework.web.multipart.MultipartFile;

public interface MediaService {

    /**
     * Validates and uploads an image file to Cloudinary.
     */
    MediaUploadResponseDTO uploadImage(MultipartFile file, String folder);

    /**
     * Deletes an image from Cloudinary by its publicId.
     */
    void deleteImage(String publicId);
}

