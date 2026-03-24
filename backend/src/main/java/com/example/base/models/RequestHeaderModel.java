package com.example.base.models;

import com.fasterxml.jackson.annotation.JsonAnySetter;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.util.HashMap;
import java.util.Map;

@Getter
@Setter
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class RequestHeaderModel {

    @Builder.Default
    @JsonProperty("Content-Type")
    public String contentType = "application/json";

    @JsonProperty("Authorization")
    public String authorization;

    public Map<String, Object> otherHeaders = new HashMap<>();

    @JsonAnySetter
    public void setOtherField(String name, Object value) {

        otherHeaders.put(name, value);

    }


}
