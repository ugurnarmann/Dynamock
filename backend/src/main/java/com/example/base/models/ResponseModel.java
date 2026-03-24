package com.example.base.models;

import lombok.Getter;
import lombok.Setter;

import java.net.http.HttpHeaders;
import java.net.http.HttpResponse;

@Getter
@Setter
public class ResponseModel<T> {

    public HttpResponse<String> response;

    public T body;

    public HttpHeaders headers;

    public int statusCode;

    public boolean isSuccessStatusCode()

    {

        return statusCode >= 200 && statusCode <= 299;

    }

    public ResponseModel(T body,
                         HttpHeaders headers,
                         int statusCode) {

        this.body = body;
        this.headers = headers;
        this.statusCode = statusCode;

    }


}
