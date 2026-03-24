package com.example.data.enums;

import lombok.Getter;

public enum AuthenticationType {

    None(0),
    Bearer (1);

    @Getter
    public final int value;

    AuthenticationType(int value) {
        this.value = value;
    }
}
