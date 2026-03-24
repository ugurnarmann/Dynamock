package com.example.v1.controllers;


import com.example.base.controllers.BaseController;
import com.example.base.models.ErrorResponse;
import com.example.costants.StatusCodes;
import com.example.data.entities.Settings;
import com.example.data.entities.Settings$;
import com.example.models.PagedModel;
import com.example.models.PagedResponse;
import com.example.v1.models.request.*;
import com.example.v1.models.response.QuerySettingResponse;
import com.speedment.jpastreamer.application.JPAStreamer;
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
import java.util.stream.Collectors;


@Path("/v1/setting")
public class SettingController extends BaseController {

    @Inject
    JPAStreamer jpaStreamer;


    @GET
    @APIResponse(responseCode = StatusCodes.Status200OK, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = QuerySettingResponse[].class)))
    @APIResponse(responseCode = StatusCodes.Status400BadRequest, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    @APIResponse(responseCode = StatusCodes.Status500InternalServerError, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    public Response getSettings(@BeanParam QuerySettingsRequest request) {

        var query = jpaStreamer.stream(Settings.class);

        if (request.isEnabled != null) {

            query = query.filter(Settings$.isEnabled.equal(request.isEnabled));

        }

        if (request.key != null) {

            query = query.filter(Settings$.key.equal(request.key));

        }

        var result = PagedModel.toPage(query
                .map(x -> QuerySettingResponse.builder()
                        .id(x.id)
                        .key(x.key)
                        .value(x.value)
                        .isEnabled(x.isEnabled)
                        .description(x.description)
                        .build())
                .collect(Collectors.toList()), request);

        return PagedResponse.toPageResult(result);
    }


    @PUT
    @Path("/{id}")
    @Transactional
    @APIResponse(responseCode = StatusCodes.Status204NoContent, content = @Content(mediaType = MediaType.APPLICATION_JSON))
    @APIResponse(responseCode = StatusCodes.Status404NotFound, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    @APIResponse(responseCode = StatusCodes.Status500InternalServerError, content = @Content(mediaType = MediaType.APPLICATION_JSON, schema = @Schema(implementation = ErrorResponse.class)))
    public Response updateSettingValue(Long id, @Valid UpdateSettingRequest request) {

        throwExceptionIfSettingsNotFound(id);

        var setting = jpaStreamer.stream(Settings.class)
                .filter(Settings$.id.equal(id))
                .findFirst().orElseThrow();

        setting.value = request.value;
        setting.description = request.description;
        setting.updatedAt = LocalDateTime.now();
        setting.updatedBy = userEmail;

        Settings.flush();

        return Response.noContent().build();

    }

    private void throwExceptionIfSettingsNotFound(Long id) {

        var hasSettingsExist = jpaStreamer.stream(Settings.class)
                .anyMatch(Settings$.id.equal(id));

        if (!hasSettingsExist) {

            throw new WebApplicationException("Settings Not Found", Response.Status.NOT_FOUND);

        }


    }

}
