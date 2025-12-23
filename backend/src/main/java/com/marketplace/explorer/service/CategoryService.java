package com.marketplace.explorer.service;

import com.marketplace.explorer.model.CategoryNode;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
public class CategoryService {

    private CategoryNode root;

    @PostConstruct
    public void init() {
        // Initialize with some dummy data
        root = new CategoryNode("Marketplace", 0);

        CategoryNode electronics = new CategoryNode("Electronics", 50);
        CategoryNode fashion = new CategoryNode("Fashion", 100);
        CategoryNode home = new CategoryNode("Home & Garden", 30);

        root.addChild(electronics);
        root.addChild(fashion);
        root.addChild(home);

        // Electronics subcategories
        CategoryNode phones = new CategoryNode("Mobile Phones", 200);
        CategoryNode laptops = new CategoryNode("Laptops", 150);
        electronics.addChild(phones);
        electronics.addChild(laptops);

        CategoryNode android = new CategoryNode("Android", 120);
        CategoryNode ios = new CategoryNode("iOS", 80);
        phones.addChild(android);
        phones.addChild(ios);

        // Fashion subcategories
        CategoryNode men = new CategoryNode("Men", 60);
        CategoryNode women = new CategoryNode("Women", 140);
        fashion.addChild(men);
        fashion.addChild(women);

        CategoryNode shirts = new CategoryNode("Shirts", 40);
        CategoryNode pants = new CategoryNode("Pants", 30);
        men.addChild(shirts);
        men.addChild(pants);

        // Calculate initial subtree counts
        calculateSubTreeCounts(root);
    }

    public CategoryNode getCategoryTree() {
        return root;
    }

    // DSA: Post-order traversal to calculate subtree item counts
    // Time Complexity: O(N) where N is total nodes
    // Space Complexity: O(H) where H is height of tree (recursion stack)
    private int calculateSubTreeCounts(CategoryNode node) {
        if (node == null)
            return 0;

        int total = node.getItemCount();
        for (CategoryNode child : node.getChildren()) {
            total += calculateSubTreeCounts(child);
        }
        node.setSubTreeCount(total);
        return total;
    }

    // DSA: DFS for searching categories
    // Time Complexity: O(N)
    // Space Complexity: O(H)
    public List<CategoryNode> searchCategories(String query) {
        List<CategoryNode> results = new ArrayList<>();
        if (query == null || query.isEmpty())
            return results;
        searchHelper(root, query.toLowerCase(), results);
        return results;
    }

    private void searchHelper(CategoryNode node, String query, List<CategoryNode> results) {
        if (node == null)
            return;

        if (node.getName().toLowerCase().contains(query)) {
            results.add(node);
        }

        for (CategoryNode child : node.getChildren()) {
            searchHelper(child, query, results);
        }
    }

    // DSA: Parent pointer traversal for breadcrumbs
    // Time Complexity: O(H) where H is depth of the node
    // Space Complexity: O(H) for the list
    public List<String> getBreadcrumb(String categoryId) {
        CategoryNode target = findNodeById(root, categoryId);
        List<String> breadcrumb = new ArrayList<>();

        if (target == null)
            return breadcrumb;

        CategoryNode current = target;
        while (current != null) {
            breadcrumb.add(current.getName());
            current = current.getParent();
        }
        Collections.reverse(breadcrumb);
        return breadcrumb;
    }

    private CategoryNode findNodeById(CategoryNode node, String id) {
        if (node.getId().equals(id))
            return node;

        for (CategoryNode child : node.getChildren()) {
            CategoryNode found = findNodeById(child, id);
            if (found != null)
                return found;
        }
        return null;
    }
}
