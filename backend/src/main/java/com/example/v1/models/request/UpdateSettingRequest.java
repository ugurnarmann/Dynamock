package com.example.v1.models.request;


import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotNull;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Builder
@Setter
@Getter
public class UpdateSettingRequest {

    @NotNull
    public String value;

    @NotNull
    public String description;


}
