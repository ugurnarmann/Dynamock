package com.example.v1.models.request;

import com.example.data.enums.AuthenticationType;
import jakarta.annotation.Nullable;
import jakarta.validation.constraints.NotNull;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.util.Map;

@Builder
@Setter
@Getter
public class CreateApiSettingRequest {

    @NotNull
    public String apiUrl;

    @NotNull
    public String friendlyMockUrl;

    @Nullable
    public String description;


}
