package com.example.data.enums;

import lombok.Getter;

public enum Gender {

    Unknown(0),
    Male (1),
    Female (2);
    @Getter
    public final int value;

    Gender(int value) {
        this.value = value;
    }
}
