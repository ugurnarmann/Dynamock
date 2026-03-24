package com.example.base.helpers;

import com.example.base.models.ErrorResponse;
import jakarta.ws.rs.WebApplicationException;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.ExceptionMapper;
import jakarta.ws.rs.ext.Provider;
import lombok.extern.slf4j.Slf4j;

import java.util.UUID;

@Provider
@Slf4j
public class ErrorMessageMapper implements ExceptionMapper<Exception> {

    @Override
    public Response toResponse(Exception exception) {

        String errorId = UUID.randomUUID().toString();

        log.error("errorId[{}]", errorId, exception);

        int code = 500;

        if (exception instanceof WebApplicationException) {

            code = ((WebApplicationException) exception).getResponse().getStatus();

        }

       //String defaultErrorMessage = ResourceBundle.getBundle("ValidationMessages").getString("System.error");

        ErrorResponse.ErrorMessage errorMessage= new ErrorResponse.ErrorMessage(null);

        if (exception.getMessage() != null) {

            errorMessage = new ErrorResponse.ErrorMessage(exception.getMessage());

        }

        ErrorResponse errorResponse = new ErrorResponse(errorId, errorMessage);

        return Response.status(code).entity(errorResponse).build();
    }

}
