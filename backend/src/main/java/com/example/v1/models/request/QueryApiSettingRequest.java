package com.example.v1.models.request;

import com.example.models.PagedRequest;
import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.ws.rs.QueryParam;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@JsonInclude(JsonInclude.Include.NON_NULL)
public class QueryApiSettingRequest extends PagedRequest {

    @QueryParam("Id")
    public Long id;

    @QueryParam("ApiUrl")
    public String apiUrl;

    @QueryParam("Token")
    public String token;


}