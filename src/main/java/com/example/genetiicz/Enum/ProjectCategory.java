package com.example.genetiicz.Enum;


import java.util.ArrayList;
import java.util.List;

public enum ProjectCategory {
    SOFTWARE,
    HARDWARE,
    OTHER;

    public enum SubProjectCateogory {
        Java(SOFTWARE),
        C(SOFTWARE);

        private final ProjectCategory projectCategory;

        SubProjectCateogory(ProjectCategory projectCategory) {
            this.projectCategory = projectCategory;
        }

        public ProjectCategory getProjectCategory() {
            return projectCategory;
        }

        //List to retrieve all child categories to parent
        public static List<SubProjectCateogory> getSubByParent(ProjectCategory projectCategory) {
            List<SubProjectCateogory> matchingCategories = new ArrayList<>();
            for (SubProjectCateogory sub : values()) {
                if (sub.projectCategory == projectCategory) {
                    matchingCategories.add(sub);
                }
            }
            return  matchingCategories;
        }
    }
}


