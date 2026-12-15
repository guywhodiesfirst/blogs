import { Routes } from "@angular/router";
import { BlogsPageComponent } from "./features/blogs/blogs-page.component";
import { LoginComponent } from "./features/auth/login/login.component";
import { RegisterComponent } from "./features/auth/register/register.component";

export const routes: Routes = [
    { path: "", pathMatch: "full", redirectTo: "blogs" },
    { path: "blogs", component: BlogsPageComponent },
    { path: "login", component: LoginComponent },
    { path: "register", component: RegisterComponent },
    { path: "**", redirectTo: "blogs" },
];
