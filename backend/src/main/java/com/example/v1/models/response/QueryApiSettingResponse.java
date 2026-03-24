package com.example.v1.models.response;

import com.example.data.enums.AuthenticationType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class QueryApiSettingResponse {

    public long id;

    public String apiUrl;

    public String friendlyMockUrl;

    public AuthenticationType authenticationType;

    public String token;

    public Map<String, String> headers;

    public String description;


}
