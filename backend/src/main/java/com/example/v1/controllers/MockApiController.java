package com.example.v1.controllers;

import com.example.base.controllers.BaseController;
import com.example.data.entities.*;
import com.example.data.enums.HttpMethod;
import com.speedment.jpastreamer.application.JPAStreamer;
import io.smallrye.common.annotation.Blocking;
import io.vertx.core.http.HttpServerResponse;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.transaction.UserTransaction;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.*;
import lombok.SneakyThrows;
import org.eclipse.microprofile.openapi.annotations.Operation;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDateTime;
import java.util.*;

import static com.example.costants.AppConstants.RESTRICTED_REQUEST_HEADERS;
import static com.example.costants.AppConstants.RESTRICTED_RESPONSE_HEADERS;


@Path("/v1/mock-api")
public class MockApiController extends BaseController {

    @Inject
    JPAStreamer jpaStreamer;

    @Inject
    EntityManager entityManager;

    @Inject
    UserTransaction userTransaction;

    @Context
    private UriInfo uriInfo;

    @Context
    HttpHeaders headers;

    @Context
    HttpServerResponse responseContext;



    @GET
    @Path("{friendlyMockUrl}/{any: .*}")
    @Blocking
    @Operation(summary = "Mock Apis Get", description = "If create mock data and api settings for specific path then return created mock response")
    public Response getInterceptor(String friendlyMockUrl) throws IOException, InterruptedException {

        throwExceptionIfApiIdIsNull(friendlyMockUrl);

        var subPath = getSubPath(friendlyMockUrl);

        var mockResource = getMockResource(subPath, HttpMethod.GET, friendlyMockUrl);

        applyDelayIfMockResourceHasDelay(mockResource);

        if (mockResource == null || !mockResource.isEnabled) {

            var fullPath = getFullPath(friendlyMockUrl);

            var response = getApiResponse(friendlyMockUrl, fullPath, HttpMethod.GET, null, headers);

            ifMockNullThenCreateApiResponse(friendlyMockUrl, subPath, response, HttpMethod.GET, mockResource);

            setHeaders(response);

            return Response.status(response.statusCode())
                    .entity(response.body())
                    .build();


        }

        return Response
                .status(getStatusCodeIfMockResourceHasStatusCode(mockResource))
                .entity(mockResource.response)
                .build();
    }




    @Path("{friendlyMockUrl}/{any: .*}")
    @POST
    @Operation(summary = "Mock Apis Post", description = "If create mock data and api settings for specific path then return created mock response")
    public Response postInterceptor(String friendlyMockUrl, String body) throws IOException, InterruptedException {

        throwExceptionIfApiIdIsNull(friendlyMockUrl);

        var subPath = getSubPath(friendlyMockUrl);

        var mockResource = getMockResource(subPath, HttpMethod.POST, friendlyMockUrl);

        applyDelayIfMockResourceHasDelay(mockResource);

        if (mockResource == null || !mockResource.isEnabled) {

            var fullPath = getFullPath(friendlyMockUrl);

            var response = getApiResponse(friendlyMockUrl, fullPath, HttpMethod.POST, body, headers);

            ifMockNullThenCreateApiResponse(friendlyMockUrl, subPath, response, HttpMethod.POST, mockResource);

            setHeaders(response);

            return Response.status(response.statusCode())
                    .entity(response.body())
                    .build();
        }

        return Response
                .status(getStatusCodeIfMockResourceHasStatusCode(mockResource))
                .entity(mockResource.response)
                .build();
    }

    @Path("{friendlyMockUrl}/{any: .*}")
    @PUT
    @Operation(summary = "Mock Apis Put", description = "If create mock data and api settings for specific path then return created mock response")
    public Response putInterceptor(String friendlyMockUrl, String body) throws IOException, InterruptedException {

        throwExceptionIfApiIdIsNull(friendlyMockUrl);

        var subPath = getSubPath(friendlyMockUrl);

        var mockResource = getMockResource(subPath, HttpMethod.PUT, friendlyMockUrl);

        applyDelayIfMockResourceHasDelay(mockResource);

        if (mockResource == null || !mockResource.isEnabled) {

            var fullPath = getFullPath(friendlyMockUrl);

            var response = getApiResponse(friendlyMockUrl, fullPath, HttpMethod.PUT, body, headers);

            ifMockNullThenCreateApiResponse(friendlyMockUrl, subPath, response, HttpMethod.PUT, mockResource);

            setHeaders(response);

            return Response.status(response.statusCode())
                    .entity(response.body())
                    .build();
        }

        return Response
                .status(getStatusCodeIfMockResourceHasStatusCode(mockResource))
                .entity(mockResource.response)
                .build();
    }

    @Path("{friendlyMockUrl}/{any: .*}")
    @DELETE
    @Operation(summary = "Mock Apis Delete", description = "If create mock data and api settings for specific path then return created mock response")
    public Response deleteInterceptor(String friendlyMockUrl) throws IOException, InterruptedException {

        throwExceptionIfApiIdIsNull(friendlyMockUrl);

        var subPath = getSubPath(friendlyMockUrl);

        var mockResource = getMockResource(subPath, HttpMethod.DELETE, friendlyMockUrl);

        applyDelayIfMockResourceHasDelay(mockResource);

        if (mockResource == null || !mockResource.isEnabled) {

            var fullPath = getFullPath(friendlyMockUrl);

            var response = getApiResponse(friendlyMockUrl, fullPath, HttpMethod.DELETE, null, headers);

            ifMockNullThenCreateApiResponse(friendlyMockUrl, subPath, response, HttpMethod.DELETE, mockResource);

            setHeaders(response);

            return Response.status(response.statusCode())
                    .build();
        }

        return Response
                .status(getStatusCodeIfMockResourceHasStatusCode(mockResource))
                .entity(mockResource.response)
                .build();
    }


    private Mocks getMockResource(String subPath, HttpMethod httpMethod, String friendlyMockUrl) {

        var apiSetting = getApiSetting(friendlyMockUrl);

        return jpaStreamer.stream(Mocks.class)
                .filter(Mocks$.path.equal(subPath))
                .filter(Mocks$.httpMethod.equal(httpMethod))
                .filter(Mocks$.apiSettingId.equal(apiSetting.id))
                .findFirst().orElse(null);

    }

    private String getControllerBasePath() {

        Path pathAnnotation = this.getClass().getAnnotation(Path.class);

        if (pathAnnotation != null) {

            return pathAnnotation.value();

        }

        return "";
    }


    private ApiSettings getApiSetting(String friendlyMockUrl) {

        var apiSetting = jpaStreamer.stream(ApiSettings.class)
                .filter(ApiSettings$.friendlyMockUrl.equal(friendlyMockUrl))
                .findFirst().orElse(null);

        if (apiSetting == null) {

            throw new BadRequestException("Api Setting Is Not Found");

        }

        return apiSetting;


    }

    private HttpResponse<String> getApiResponse(String friendlyMockUrl, String subPath, HttpMethod httpMethod, String body, HttpHeaders headers) throws IOException, InterruptedException {

        var apiSetting = getApiSetting(friendlyMockUrl);

        var url = URI.create(apiSetting.apiUrl + subPath);

        var client = HttpClient.newHttpClient();

        var headerList = headers.getRequestHeaders().entrySet();

        var request = HttpRequest.newBuilder()
                .uri(url);

        if (!headerList.isEmpty()) {

            for (Map.Entry<String, List<String>> entry : headerList) {

                var isRestrictedHeader = RESTRICTED_REQUEST_HEADERS.stream()
                        .anyMatch(x -> x.equalsIgnoreCase(entry.getKey()));

                if (isRestrictedHeader) {
                    continue;
                }

                for (String value : entry.getValue()) {

                    if (value != null) {

                        request.header(entry.getKey(), value);
                    }
                }

            }

        }

        HttpRequest.BodyPublisher bodyPublisher = (body == null)
                ? HttpRequest.BodyPublishers.noBody()
                : HttpRequest.BodyPublishers.ofString(body);

        switch (httpMethod) {

            case GET -> request.GET();
            case POST -> request.POST(bodyPublisher);
            case PUT -> request.PUT(bodyPublisher);
            case DELETE -> request.DELETE();
            default ->
                    throw new WebApplicationException("Internal Server Error", Response.Status.INTERNAL_SERVER_ERROR);

        }

        return client.send(request.build(), HttpResponse.BodyHandlers.ofString());

    }

    private void setHeaders(HttpResponse<String> response) {

        java.net.http.HttpHeaders headers = response.headers();
        Map<String, List<String>> headerMap = headers.map();


        for (Map.Entry<String, List<String>> entry : headerMap.entrySet()) {


            var isRestrictedHeader = RESTRICTED_RESPONSE_HEADERS.stream()
                    .anyMatch(x -> x.equalsIgnoreCase(entry.getKey()));

            if (isRestrictedHeader) {
                continue;
            }

            for (String value : entry.getValue()) {

                responseContext.headers().add(entry.getKey(), value);

            }

        }


    }


    @SneakyThrows
    public void ifMockNullThenCreateApiResponse(String friendlyMockUrl, String subPath, HttpResponse<String> response, HttpMethod httpMethod, Mocks mockResource) {

        var isSuitableCreateMock = mockResource == null && (response.statusCode() >= 200 && response.statusCode() < 300);

        if (isSuitableCreateMock) {

            userTransaction.begin();

            var apiSetting = getApiSetting(friendlyMockUrl);

            var mock = Mocks.builder()
                    .apiSettingId(apiSetting.id)
                    .path(subPath)
                    .httpMethod(httpMethod)
                    .response(response.body())
                    .description("Automatic Creation For Mock Api")
                    .createdBy("Mock Interceptor")
                    .createdAt(LocalDateTime.now())
                    .updatedBy("Mock Interceptor")
                    .updatedAt(LocalDateTime.now())
                    .build();

            entityManager.persist(mock);
            userTransaction.commit();

        }

    }

    private String getSubPath(String friendlyMockUrl) {

        var path = uriInfo.getRequestUri().getRawPath();
        var basePath = getControllerBasePath() + "/" + friendlyMockUrl;

        return path.startsWith(basePath) ? path.substring(basePath.length()) : path;


    }

    private String getFullPath(String friendlyMockUrl) {

        var path = uriInfo.getRequestUri().getRawPath();
        var query = uriInfo.getRequestUri().getRawQuery();
        var basePath = getControllerBasePath() + "/" + friendlyMockUrl;

        if (query != null && !query.isEmpty()) {

            path = path + "?" + query;

        }


        return path.startsWith(basePath) ? path.substring(basePath.length()) : path;


    }

    private void throwExceptionIfApiIdIsNull(String friendlyMockUrl) {

        if (friendlyMockUrl == null) {

            throw new BadRequestException("Api Id Is Not Empty");

        }

    }

    private void applyDelay(long delayInMillis) {

        try {

            Thread.sleep(delayInMillis);

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();

            throw new WebApplicationException("Delay interrupted", Response.Status.INTERNAL_SERVER_ERROR);
        }
    }

    private void applyDelayIfMockResourceHasDelay(Mocks mockResource) {

        if (mockResource != null){

            if (mockResource.delay != null && mockResource.delay > 0){

                applyDelay(mockResource.delay);

            }

        }
    }

    private int getStatusCodeIfMockResourceHasStatusCode(Mocks mockResource) {

        if (mockResource != null && mockResource.statusCode != null){

           return  mockResource.statusCode;

        }

        return 200;
    }

}
