package com.example.v1.models.response;

import com.example.data.enums.HttpMethod;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class QueryMocksResponse {

    public long id;

    public long apiSettingId;

    public String path;

    public HttpMethod httpMethod;

    public String description;

    public String response;

    @JsonProperty("isEnabled")
    public Boolean isEnabled;


}
