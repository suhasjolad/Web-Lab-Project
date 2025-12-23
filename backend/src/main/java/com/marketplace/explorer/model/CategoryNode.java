package com.marketplace.explorer.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class CategoryNode {
    private String id;
    private String name;
    private int itemCount; // Items directly in this category
    private int subTreeCount; // Items in this category + all subcategories
    private boolean isExpanded; // For UI state, though usually handled on frontend, good to have in model if persisting

    @JsonIgnore
    private CategoryNode parent;

    private List<CategoryNode> children;

    // Constructor
    public CategoryNode(String name, int itemCount) {
        this.id = UUID.randomUUID().toString();
        this.name = name;
        this.itemCount = itemCount;
        this.subTreeCount = itemCount; // Initially same as item count
        this.children = new ArrayList<>();
        this.isExpanded = false;
    }

    // OOPS: Encapsulation via Getters and Setters

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getItemCount() {
        return itemCount;
    }

    public void setItemCount(int itemCount) {
        this.itemCount = itemCount;
    }

    public int getSubTreeCount() {
        return subTreeCount;
    }

    public void setSubTreeCount(int subTreeCount) {
        this.subTreeCount = subTreeCount;
    }

    public boolean isExpanded() {
        return isExpanded;
    }

    public void setExpanded(boolean expanded) {
        isExpanded = expanded;
    }

    public CategoryNode getParent() {
        return parent;
    }

    public void setParent(CategoryNode parent) {
        this.parent = parent;
    }

    public List<CategoryNode> getChildren() {
        return children;
    }

    public void setChildren(List<CategoryNode> children) {
        this.children = children;
    }

    // Helper to add child and maintain parent reference
    public void addChild(CategoryNode child) {
        child.setParent(this);
        this.children.add(child);
    }
}
