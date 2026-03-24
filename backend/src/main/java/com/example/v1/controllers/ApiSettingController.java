package com.example.v1.controllers;

import com.example.base.controllers.BaseController;
import com.example.base.models.ErrorResponse;
import com.example.costants.StatusCodes;
import com.example.data.entities.*;
import com.example.models.PagedModel;
import com.example.models.PagedResponse;
import com.example.v1.models.request.*;
import com.example.v1.models.response.*;
import com.speedment.jpastreamer.application.JPAStreamer;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.eclipse.microprofile.openapi.annotations.Operation;
import org.eclipse.microprofile.openapi.annotations.media.Content;
import org.eclipse.microprofile.openapi.annotations.media.Schema;
import org.eclipse.microprofile.openapi.annotations.responses.APIResponse;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.stream.Collectors;


@Path("/v1/api-setting")
public class ApiSettingController extends BaseController {

    @Inject
    JPAStreamer jpaStreamer;

    @GET
    @Operation(summary = "Get Real Api Configurations", description = "Returns a real api configurations")
    @APIResponse(responseCode = StatusCodes.Status200OK, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = QueryApiSettingResponse[].class)))
    @APIResponse(responseCode = StatusCodes.Status400BadRequest, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    @APIResponse(responseCode = StatusCodes.Status500InternalServerError, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    public Response getApiSettings(@BeanParam QueryApiSettingRequest request) {

        var query = jpaStreamer.stream(ApiSettings.class);

        if (request.id != null) {

            query = query.filter(ApiSettings$.id.equal(request.id));

        }

        if (request.apiUrl != null) {

            query = query.filter(ApiSettings$.apiUrl.equal(request.apiUrl));

        }

        var result = PagedModel.toPage(query
                .map(x -> QueryApiSettingResponse.builder()
                        .id(x.id)
                        .apiUrl(x.apiUrl)
                        .friendlyMockUrl(x.friendlyMockUrl)
                        .description(x.description)
                        .build())
                .sorted(Comparator.comparing(QueryApiSettingResponse::getId).reversed())
                .collect(Collectors.toList()), request);

        return PagedResponse.toPageResult(result);
    }

    @GET
    @Path("/{id}")
    @Operation(summary = "Get Real Api Configurations Detail", description = "Returns a real api configurations detail")
    @APIResponse(responseCode = StatusCodes.Status200OK, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = GetApiSettingResponse.class)))
    @APIResponse(responseCode = StatusCodes.Status404NotFound, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    @APIResponse(responseCode = StatusCodes.Status500InternalServerError, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    public Response getApiSettingDetail(Long id) {

        throwExceptionIfApiSettingNotFound(id);

        var mock = jpaStreamer.stream(ApiSettings.class)
                .filter(ApiSettings$.id.equal(id))
                .map(x -> GetApiSettingResponse.builder()
                        .id(x.id)
                        .apiUrl(x.apiUrl)
                        .friendlyMockUrl(x.friendlyMockUrl)
                        .description(x.description)
                        .createdAt(x.createdAt)
                        .build())
                .findFirst().orElse(null);


        return Response.ok(mock).build();

    }

    @POST
    @Transactional
    @Operation(summary = "Create Real Api Configurations", description = "Create a real api configurations")
    @APIResponse(responseCode = StatusCodes.Status200OK, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = CreateApiSettingResponse.class)))
    @APIResponse(responseCode = StatusCodes.Status404NotFound, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    @APIResponse(responseCode = StatusCodes.Status500InternalServerError, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    public Response createApiSetting(@Valid CreateApiSettingRequest request) {

        var isExist = jpaStreamer.stream(ApiSettings.class)
                .anyMatch(ApiSettings$.friendlyMockUrl.equal(request.friendlyMockUrl));

        if (isExist){

            throw new WebApplicationException("Api Setting Already Exist", Response.Status.CONFLICT);
        }

        var apiSetting = ApiSettings.builder()
                .apiUrl(request.apiUrl)
                .friendlyMockUrl(request.friendlyMockUrl)
                .description(request.description)
                .ipAddress(clientIp)
                .createdBy(ApiSettingController.class.getSimpleName())
                .createdAt(LocalDateTime.now())
                .updatedBy(ApiSettingController.class.getSimpleName())
                .updatedAt(LocalDateTime.now())
                .build();

        ApiSettings.persist(apiSetting);

        var response = CreateApiSettingResponse.builder()
                .id(apiSetting.id)
                .build();

        return Response.ok(response).build();

    }

    @PATCH
    @Path("/{id}")
    @Transactional
    @Operation(summary = "Update Real Api Configurations", description = "Update a real api configurations")
    @APIResponse(responseCode = StatusCodes.Status204NoContent, content = @Content(mediaType = MediaType.APPLICATION_JSON))
    @APIResponse(responseCode = StatusCodes.Status404NotFound, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    @APIResponse(responseCode = StatusCodes.Status500InternalServerError, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    public Response updateApiSetting(Long id, @Valid UpdateApiSettingRequest request) {

        throwExceptionIfApiSettingNotFound(id);

        var apiSetting = jpaStreamer.stream(ApiSettings.class)
                .filter(ApiSettings$.id.equal(id))
                .findFirst().orElseThrow();

        if (request.apiUrl != null) {

            apiSetting.apiUrl = request.apiUrl;

        }

        if (request.friendlyMockUrl != null) {

            apiSetting.friendlyMockUrl = request.friendlyMockUrl;

        }


        if (request.description != null) {

            apiSetting.description = request.description;

        }

        apiSetting.updatedBy = userEmail;
        apiSetting.updatedAt = LocalDateTime.now();

        ApiSettings.getEntityManager().merge(apiSetting);

        return Response.noContent().build();

    }

    @Transactional
    @DELETE
    @Path("/{id}")
    @Operation(summary = "Delete Real Api Configurations", description = "Delete a real api configurations")
    @APIResponse(responseCode = StatusCodes.Status202Accepted, content = @Content(mediaType = MediaType.APPLICATION_JSON))
    @APIResponse(responseCode = StatusCodes.Status404NotFound, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    @APIResponse(responseCode = StatusCodes.Status500InternalServerError, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    public Response deleteApiSetting(Long id) {

        throwExceptionIfApiSettingNotFound(id);

        var apiSetting = jpaStreamer.stream(ApiSettings.class)
                .filter(ApiSettings$.id.equal(id))
                .findFirst().orElseThrow();

        apiSetting.isDeleted = true;
        ApiSettings.flush();

        return Response.accepted().build();

    }


    private void throwExceptionIfApiSettingNotFound(Long id) {

        var hasApiSettingExist = jpaStreamer.stream(ApiSettings.class)
                .anyMatch(ApiSettings$.id.equal(id));

        if (!hasApiSettingExist) {

            throw new WebApplicationException("Api Setting Not Found", Response.Status.CONFLICT);

        }


    }

}
