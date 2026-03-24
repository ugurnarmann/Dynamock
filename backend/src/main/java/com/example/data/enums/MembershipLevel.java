package com.example.data.enums;

import lombok.Getter;

public enum MembershipLevel {


    Unknown(0),
    Level1 (1),
    Level2 (2);

    @Getter
    public final int value;

    MembershipLevel(int value) {
        this.value = value;
    }
}
