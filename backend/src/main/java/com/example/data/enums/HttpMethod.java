package com.example.data.enums;

import lombok.Getter;

public enum HttpMethod {

    GET(0),
    HEAD(1),
    POST(2),
    PUT(3),
    DELETE(4);

    @Getter
    public final int value;

    HttpMethod(int value) {
        this.value = value;
    }
}
