package com.example.v1.models.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class QuerySettingResponse {

    public long id;

    public String key;

    public String value;

    @JsonProperty("isEnabled")
    public Boolean isEnabled;

    public String description;

    public LocalDateTime createdAt;

    public LocalDateTime updatedAt;

}
