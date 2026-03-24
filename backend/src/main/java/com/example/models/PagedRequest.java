package com.example.models;


import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.ws.rs.QueryParam;
import lombok.Getter;
import lombok.Setter;



@Getter
@Setter
@JsonInclude(JsonInclude.Include.NON_NULL)
public class PagedRequest {

    @QueryParam("Page")
    public Integer page = 1;

    @QueryParam("PageSize")
    public Integer pageSize = 100;

}

