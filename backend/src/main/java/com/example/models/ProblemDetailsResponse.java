package com.example.models;

import com.fasterxml.jackson.annotation.JsonAnyGetter;
import com.fasterxml.jackson.annotation.JsonAnySetter;
import lombok.*;

import java.util.HashMap;
import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class ProblemDetailsResponse extends Throwable {

    public int status;

    public String type;

    public String title;

    public String detail;

    public Map<String,Object> extensions = new HashMap<>();

    @JsonAnyGetter
    public Map<String, Object> otherFields() {

        return extensions;

    }

    @JsonAnySetter
    public void setOtherField(String name, Object value) {

        extensions.put(name, value);

    }

}
