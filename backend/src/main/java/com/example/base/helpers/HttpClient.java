package com.example.base.helpers;

import com.example.base.enums.HttpMethod;
import com.example.base.models.RequestHeaderModel;
import com.example.base.models.ResponseModel;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import lombok.SneakyThrows;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.StringJoiner;

public abstract class HttpClient {

    public RequestHeaderModel headers = RequestHeaderModel.builder()
            .build();

    public String url;


    public <T> ResponseModel<T> get(String path, Object query, Object body, TypeReference<T> typeRef) {

        var response = createRequestSpecification(HttpMethod.GET, query, body, path);

        return ResponseDeserializer.fromJson(response, typeRef);


    }

    public <T> ResponseModel<T> post(String path, Object query, Object body, TypeReference<T> typeRef) {

        var response = createRequestSpecification(HttpMethod.POST, query, body, path);

        return ResponseDeserializer.fromJson(response, typeRef);


    }

    public <T> ResponseModel<T> put(String path, Object query, Object body, TypeReference<T> typeRef) {

        var response = createRequestSpecification(HttpMethod.PUT, query, body, path);

        return ResponseDeserializer.fromJson(response, typeRef);


    }

    public <T> ResponseModel<T> patch(String path, Object query, Object body, TypeReference<T> typeRef) {

        var response = createRequestSpecification(HttpMethod.PATCH, query, body, path);

        return ResponseDeserializer.fromJson(response, typeRef);


    }

    public <T> ResponseModel<T> delete(String path, Object query, Object body, TypeReference<T> typeRef) {

        var response = createRequestSpecification(HttpMethod.DELETE, query, body, path);

        return ResponseDeserializer.fromJson(response, typeRef);


    }

    public <T> ResponseModel<T> head(String path, Object query, Object body, TypeReference<T> typeRef) {

        var response = createRequestSpecification(HttpMethod.HEAD, query, body, path);

        return ResponseDeserializer.fromJson(response, typeRef);


    }

    @SneakyThrows
    public HttpResponse<String> createRequestSpecification(HttpMethod httpMethod, Object query, Object body, String path) {

        java.net.http.HttpClient httpClient = java.net.http.HttpClient.newHttpClient();

        ObjectMapper mapper = new ObjectMapper().findAndRegisterModules();

        mapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
        mapper.setSerializationInclusion(JsonInclude.Include.NON_NULL);

        URI requestUri = URI.create(url + path);

        var requestSpecification = HttpRequest.newBuilder();

        if (query != null) {

            StringJoiner queryParams = new StringJoiner("&");

            Map<String, Object> queryMap = mapper.convertValue(query, new TypeReference<>() {
            });

            for (Map.Entry<String, Object> entry : queryMap.entrySet()) {

                queryParams.add(entry.getKey() + "=" + entry.getValue());

            }

            requestUri = URI.create(requestUri + "?" + queryParams);
        }

        requestSpecification.uri(requestUri);


        if (body != null) {

            if (headers != null && headers.contentType.contains("application/x-www-form-urlencoded")) {

                Map<String, String> bodyMap = mapper.convertValue(body, new TypeReference<>() {
                });

                var formData = new StringJoiner("&");

                for (var entry : bodyMap.entrySet()) {

                    var key = entry.getKey();

                    var value = entry.getValue();

                    formData.add(URLEncoder.encode(key, StandardCharsets.UTF_8) + "="
                            + URLEncoder.encode(value, StandardCharsets.UTF_8));

                }

                body = formData.toString();

            }

            requestSpecification.method(httpMethod.name(), HttpRequest.BodyPublishers.ofString(body.toString()));

        } else {

            requestSpecification.method(httpMethod.name(), HttpRequest.BodyPublishers.noBody());
        }


        if (headers != null) {

            Map<String, String> headerMap = mapper.convertValue(headers, new TypeReference<>() {
            });

            headerMap.forEach(requestSpecification::setHeader);

        }


        return httpClient.send(requestSpecification.build(), HttpResponse.BodyHandlers.ofString());

    }
}