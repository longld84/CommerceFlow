package com.longld.commerceflow.dto.media.response;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MediaUploadResponseDTO {
    private String url;
    private String publicId;
}

