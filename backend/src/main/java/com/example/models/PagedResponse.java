package com.example.models;


import jakarta.ws.rs.core.Response;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class PagedResponse<T> {


    public PagedModel<T> page;


    public PagedResponse(PagedModel<T> page) {

        this.page = page;

    }

    public static <T> Response toPageResult(PagedModel<T> page) {

        return Response.ok()
                .entity(page.items)
                .header("index", String.valueOf(page.index))
                .header("size", String.valueOf(page.size))
                .header("totalCount", String.valueOf(page.totalCount))
                .header("x-total-pages", String.valueOf(page.totalPages))
                .header("hasPreviousPage", page.hasPreviousPage)
                .header("hasNextPage", page.hasNextPage)
                .build();

    }


}

