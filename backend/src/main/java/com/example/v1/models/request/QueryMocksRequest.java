package com.example.v1.models.request;

import com.example.models.PagedRequest;
import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.ws.rs.QueryParam;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@JsonInclude(JsonInclude.Include.NON_NULL)
public class QueryMocksRequest extends PagedRequest {

    @QueryParam("Id")
    public Long id;

    @QueryParam("ApiId")
    public Long apiSettingId;

    @QueryParam("Path")
    public String path;

    @QueryParam("FriendlyMockUrl")
    public String friendlyMockUrl;

    @QueryParam("IsEnabled")
    public Boolean isEnabled;


}