package com.example.v1.models.request;


import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.annotation.Nullable;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Null;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Builder
@Setter
@Getter
public class UpdateMockIsEnabledRequest {

    @NotNull
    @JsonProperty("isEnabled")
    public boolean isEnabled;

    @NotNull
    public String description;


}
