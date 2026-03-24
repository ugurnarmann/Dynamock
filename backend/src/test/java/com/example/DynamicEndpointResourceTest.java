package com.example;

import io.quarkus.test.junit.QuarkusTest;
import org.junit.jupiter.api.Test;

import static io.restassured.RestAssured.given;
import static org.hamcrest.CoreMatchers.is;

@QuarkusTest
class DynamicEndpointResourceTest {
    @Test
    void testHelloEndpoint() {
        given()
          .when().get("/v1/mock")
          .then()
             .statusCode(200);
    }

}