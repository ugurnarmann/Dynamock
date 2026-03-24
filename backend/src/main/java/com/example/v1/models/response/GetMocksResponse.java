package com.example.v1.models.response;

import com.example.data.enums.HttpMethod;
import com.fasterxml.jackson.annotation.JsonProperty;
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
public class GetMocksResponse {

    public long id;

    public long apiSettingId;

    public String path;

    public HttpMethod httpMethod;

    public String response;

    public String description;

    @JsonProperty("isEnabled")
    public Boolean isEnabled;

    public Integer delay;

    public Integer statusCode;

    public LocalDateTime createdAt;

    public LocalDateTime updatedAt;

}
