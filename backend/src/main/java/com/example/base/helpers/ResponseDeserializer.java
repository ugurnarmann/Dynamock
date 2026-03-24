package com.example.base.helpers;

import com.example.base.models.ResponseModel;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.SneakyThrows;

import java.net.http.HttpResponse;

import static com.example.costants.AppConstants.NO_CONTENT_STATUS_CODES;

public class ResponseDeserializer {

    private static final ObjectMapper MAPPER = new ObjectMapper();

    @SneakyThrows
    public static <T> ResponseModel<T> fromJson(HttpResponse<String> response, TypeReference<T> responseType) {

        if (NO_CONTENT_STATUS_CODES.contains(response.statusCode()) || response.body().isEmpty()) {

            return new ResponseModel<>(null, response.headers(), response.statusCode());

        }

        T body = MAPPER.readValue(response.body(), responseType);

        MAPPER.configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

        return new <T>ResponseModel<T>(body, response.headers(), response.statusCode());

    }

}
