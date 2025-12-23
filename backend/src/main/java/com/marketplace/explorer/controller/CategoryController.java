package com.marketplace.explorer.controller;

import com.marketplace.explorer.model.CategoryNode;
import com.marketplace.explorer.service.CategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CategoryController {

    private final CategoryService categoryService;

    @Autowired
    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping("/categories")
    public CategoryNode getCategories() {
        return categoryService.getCategoryTree();
    }

    @GetMapping("/search")
    public List<CategoryNode> searchCategories(@RequestParam String q) {
        return categoryService.searchCategories(q);
    }

    @GetMapping("/breadcrumb/{categoryId}")
    public List<String> getBreadcrumb(@PathVariable String categoryId) {
        return categoryService.getBreadcrumb(categoryId);
    }
}
