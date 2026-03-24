package com.example.v1.models.request;

import com.example.data.enums.AuthenticationType;
import jakarta.annotation.Nullable;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.util.Map;

@Builder
@Setter
@Getter
public class UpdateApiSettingRequest {

    @Nullable
    public String apiUrl;

    @Nullable
    public String friendlyMockUrl;

    @Nullable
    public AuthenticationType authenticationType;

    @Nullable
    public String token;

    @Nullable
    public Map<String, String> headers;

    @Nullable
    public String description;


}
