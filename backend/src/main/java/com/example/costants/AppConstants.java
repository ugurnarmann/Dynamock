package com.example.costants;

import java.util.List;

public class AppConstants {

    public static final String MOCK_AUTO_DELETE_JOB_TIME = "MOCK_AUTO_DELETE_JOB_TIME";

    public static final List<String> RESTRICTED_REQUEST_HEADERS = List.of(
            "Connection",
            "Host",
            "Accept-Encoding",
            "Content-Length"

    );

    public static final List<String> RESTRICTED_RESPONSE_HEADERS = List.of(
            ":status",
            "Content-Length"

    );

    public static final List<String> RESTRICTED_ENCODE_KEYS = List.of(
            "redirect_uri"

    );

    public static final List<Integer> NO_CONTENT_STATUS_CODES = List.of(
            204,
            205,
            304

    );

}
