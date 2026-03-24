package com.example.v1.models.request;

import com.example.data.enums.HttpMethod;
import jakarta.annotation.Nullable;
import jakarta.validation.constraints.NotNull;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.util.HashMap;
import java.util.Map;

@Builder
@Setter
@Getter
public class CreateMockRequest {

    @NotNull
    public Long apiSettingId;

    @NotNull
    public String path;

    @NotNull
    public HttpMethod httpMethod;

    @NotNull
    public String response;

    @Nullable
    public String description;

    @Nullable
    public Integer delay;

    @Nullable
    public Integer statusCode;

}
