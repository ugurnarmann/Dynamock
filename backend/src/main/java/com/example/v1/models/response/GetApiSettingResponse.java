package com.example.v1.models.response;

import com.example.data.enums.AuthenticationType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Map;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class GetApiSettingResponse {

    public long id;

    public String apiUrl;

    public String friendlyMockUrl;

    public String description;

    public LocalDateTime createdAt;

}
