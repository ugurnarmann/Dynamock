package com.example.data.enums;

import lombok.Getter;

public enum IdentityCardType {

    Unknown(0),
    NufusCuzdani (1),
    TCKK (2),
    MaviKart(3),
    YabanciKimlik(4);

    @Getter
    public final int value;

    IdentityCardType(int value) {
        this.value = value;
    }
}
