import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { ResetPasswordComponent } from './auth/reset-password/reset-password.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { AdminComponent } from './pages/admin/admin.component';
import { FavoritesComponent } from './pages/favorites/favorites.component';
import { CategoriaComponent } from './pages/categoria/categoria.component';
import { GestionLaboratoriosComponent } from './pages/gestion-laboratorios/gestion-laboratorios.component';

const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'reset-password', component: ResetPasswordComponent },
  { path: 'mi-perfil', component: ProfileComponent },
  { path: 'admin', component: AdminComponent },
  { path: 'favoritos', component: FavoritesComponent },
  { path: 'categoria/:tipo', component: CategoriaComponent },
  { path: 'gestion-laboratorios', component: GestionLaboratoriosComponent },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
