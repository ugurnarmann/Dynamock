package com.example.v1.controllers;

import com.example.base.controllers.BaseController;
import com.example.base.models.ErrorResponse;
import com.example.costants.StatusCodes;
import com.example.data.entities.*;
import com.example.models.PagedModel;
import com.example.models.PagedResponse;
import com.example.v1.models.request.CreateMockRequest;
import com.example.v1.models.request.QueryMocksRequest;
import com.example.v1.models.request.UpdateMockIsEnabledRequest;
import com.example.v1.models.response.*;
import com.speedment.jpastreamer.application.JPAStreamer;
import io.quarkus.security.Authenticated;
import io.quarkus.security.identity.SecurityIdentity;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.eclipse.microprofile.openapi.annotations.media.Content;
import org.eclipse.microprofile.openapi.annotations.media.Schema;
import org.eclipse.microprofile.openapi.annotations.responses.APIResponse;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.stream.Collectors;


@Path("/v1/mock")
public class MockController extends BaseController {

    @Inject
    JPAStreamer jpaStreamer;


    @GET
    @APIResponse(responseCode = StatusCodes.Status200OK, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = QueryMocksResponse[].class)))
    @APIResponse(responseCode = StatusCodes.Status400BadRequest, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    @APIResponse(responseCode = StatusCodes.Status500InternalServerError, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    public Response getMocks(@BeanParam QueryMocksRequest request) {


        var query = jpaStreamer.stream(Mocks.class);

        if (request.id != null) {

            query = query.filter(Mocks$.id.equal(request.id));

        }

        if (request.apiSettingId != null) {

            query = query.filter(Mocks$.apiSettingId.equal(request.apiSettingId));

        }

        if (request.friendlyMockUrl != null) {

            ApiSettings apiSetting = jpaStreamer.stream(ApiSettings.class)
                .filter(ApiSettings$.friendlyMockUrl.equal(request.friendlyMockUrl))
                .findFirst().orElse(null);

            if (apiSetting != null) {

                query = query.filter(Mocks$.apiSettingId.equal(apiSetting.id));
            }


        }

        if (request.path != null) {

            query = query.filter(Mocks$.path.equal(request.path));

        }

        if (request.isEnabled != null) {

            query = query.filter(Mocks$.isEnabled.equal(request.isEnabled));

        }

        var result = PagedModel.toPage(query
                .map(x -> QueryMocksResponse.builder()
                        .id(x.id)
                        .apiSettingId(x.apiSettingId)
                        .description(x.description)
                        .path(x.path)
                        .httpMethod(x.httpMethod)
                        .response(x.response)
                        .httpMethod(x.httpMethod)
                        .isEnabled(x.isEnabled)
                        .build())
                .sorted(Comparator.comparing(QueryMocksResponse::getId).reversed())
                .collect(Collectors.toList()), request);

        return PagedResponse.toPageResult(result);
    }

    @GET
    @Path("/{id}")
    @APIResponse(responseCode = StatusCodes.Status200OK, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = GetMocksResponse.class)))
    @APIResponse(responseCode = StatusCodes.Status404NotFound, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    @APIResponse(responseCode = StatusCodes.Status500InternalServerError, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    public Response getMockDetail(Long id) {

        throwExceptionIfMockNotFound(id);

        var mock = jpaStreamer.stream(Mocks.class)
                .filter(Mocks$.id.equal(id))
                .map(x -> GetMocksResponse.builder()
                        .id(x.id)
                        .apiSettingId(x.apiSettingId)
                        .description(x.description)
                        .path(x.path)
                        .httpMethod(x.httpMethod)
                        .response(x.response)
                        .isEnabled(x.isEnabled)
                        .delay(x.delay)
                        .statusCode(x.statusCode)
                        .createdAt(x.createdAt)
                        .updatedAt(x.updatedAt)
                        .build())
                .findFirst().orElse(null);


        return Response.ok(mock).build();

    }

    @POST
    @Transactional
    @APIResponse(responseCode = StatusCodes.Status200OK, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = CreateMocksResponse.class)))
    @APIResponse(responseCode = StatusCodes.Status404NotFound, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    @APIResponse(responseCode = StatusCodes.Status500InternalServerError, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    public Response createMock(@Valid CreateMockRequest request) {


        var mock = jpaStreamer.stream(Mocks.class)
                .filter(Mocks$.path.equal(request.path))
                .filter(Mocks$.apiSettingId.equal(request.apiSettingId))
                .filter(Mocks$.httpMethod.equal(request.httpMethod))
                .findFirst().orElse(null);

        if (mock != null) {

            mock.path = request.path;
            mock.httpMethod = request.httpMethod;
            mock.response = request.response;
            mock.apiSettingId = request.apiSettingId;
            mock.description = request.description;
            mock.delay = request.delay;
            mock.statusCode = request.statusCode;
            mock.updatedBy = MockController.class.getSimpleName();
            mock.updatedAt = LocalDateTime.now();

            Mocks.getEntityManager().merge(mock);

            var response = CreateMocksResponse.builder()
                    .id(mock.id)
                    .build();

            return Response.ok(response).build();

        }

        var createMock = Mocks.builder()
                .path(request.path)
                .httpMethod(request.httpMethod)
                .response(request.response)
                .apiSettingId(request.apiSettingId)
                .description(request.description)
                .delay(request.delay)
                .statusCode(request.statusCode)
                .isEnabled(true)
                .ipAddress(clientIp)
                .createdBy(userEmail)
                .createdAt(LocalDateTime.now())
                .updatedBy(userEmail)
                .updatedAt(LocalDateTime.now())
                .build();

        Mocks.persist(createMock);

        var response = CreateMocksResponse.builder()
                .id(createMock.id)
                .build();

        return Response.ok(response).build();

    }

    @Transactional
    @DELETE
    @Path("/{id}")
    @APIResponse(responseCode = StatusCodes.Status202Accepted, content = @Content(mediaType = MediaType.APPLICATION_JSON))
    @APIResponse(responseCode = StatusCodes.Status404NotFound, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    @APIResponse(responseCode = StatusCodes.Status500InternalServerError, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    public Response deleteMockDetail(Long id) {

        throwExceptionIfMockNotFound(id);

        var mock = jpaStreamer.stream(Mocks.class)
                .filter(Mocks$.id.equal(id))
                .findFirst().orElseThrow();

        mock.isDeleted = true;

        Mocks.flush();

        return Response.accepted().build();

    }

    @PATCH
    @Path("/{id}/is-enabled")
    @Transactional
    @APIResponse(responseCode = StatusCodes.Status204NoContent, content = @Content(mediaType = MediaType.APPLICATION_JSON))
    @APIResponse(responseCode = StatusCodes.Status404NotFound, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    @APIResponse(responseCode = StatusCodes.Status500InternalServerError, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    public Response updateMockEnable(Long id, @Valid UpdateMockIsEnabledRequest request) {

        throwExceptionIfMockNotFound(id);

        var mock = jpaStreamer.stream(Mocks.class)
                .filter(Mocks$.id.equal(id))
                .findFirst().orElseThrow();

        mock.isEnabled = request.isEnabled;
        mock.description = request.description;

        Mocks.flush();

        return Response.noContent().build();

    }

    private void throwExceptionIfMockNotFound(Long id) {

        var hasMockExist = jpaStreamer.stream(Mocks.class)
                .anyMatch(Mocks$.id.equal(id));

        if (!hasMockExist) {

            throw new WebApplicationException("Mock Not Found", Response.Status.NOT_FOUND);

        }


    }

}
