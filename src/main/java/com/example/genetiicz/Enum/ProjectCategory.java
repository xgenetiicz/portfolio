package com.example.genetiicz.Enum;


import java.util.ArrayList;
import java.util.List;

public enum ProjectCategory {
    SOFTWARE,
    HARDWARE,
    OTHER;

    public enum SubProjectCategory {
        Java(SOFTWARE),
        C(SOFTWARE);

        private final ProjectCategory projectCategory;

        SubProjectCategory(ProjectCategory projectCategory) {
            this.projectCategory = projectCategory;
        }

        public ProjectCategory getProjectCategory() {
            return projectCategory;
        }

        //List to retrieve all child categories to parent
        public static List<SubProjectCategory> getSubByParent(ProjectCategory projectCategory) {
            List<SubProjectCategory> matchingCategories = new ArrayList<>();
            for (SubProjectCategory sub : values()) {
                if (sub.projectCategory == projectCategory) {
                    matchingCategories.add(sub);
                }
            }
            return  matchingCategories;
        }
    }
}


