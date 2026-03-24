package com.example.models;


import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@Builder
public class PagedModel<T> {

    public List<T> items;

    public int index;
    public int size;
    public int totalCount;
    public int totalPages;
    public boolean hasPreviousPage;
    public boolean hasNextPage;


    public PagedModel(List<T> items,
                      int index,
                      int size,
                      int totalCount,
                      int totalPages,
                      boolean hasPreviousPage,
                      boolean hasNextPage) {

        this.items = items;
        this.index = index;
        this.size = size;
        this.totalCount = totalCount;
        this.totalPages = totalPages;
        this.hasPreviousPage = hasPreviousPage;
        this.hasNextPage = hasNextPage;

    }

    public static <T> PagedModel<T> toPage(List<T> source, int pageIndex, int pageSize) {

        if (source == null) {
            throw new IllegalArgumentException("Source cannot be null.");
        }

        int skip = (pageIndex - 1) * pageSize;
        int take = pageSize;
        int totalRecords = source.size();

        int totalPages = 0;
        if (pageSize > 0) {
            totalPages = totalRecords / pageSize;

            if (totalRecords % pageSize > 0) {
                totalPages++;
            }
        }

        boolean hasPreviousPage = pageIndex > 1;
        boolean hasNextPage = pageIndex < totalPages;

        List<T> items = source.subList(skip, Math.min(skip + take, totalRecords));

        return new PagedModel<>(items, pageIndex, pageSize, totalRecords, totalPages, hasPreviousPage, hasNextPage);
    }

    public static <T> PagedModel<T> toPage(List<T> source, PagedRequest request) {

        return toPage(source, request.page, request.pageSize);

    }

}

