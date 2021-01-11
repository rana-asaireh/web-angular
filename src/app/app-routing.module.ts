import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
import { AuthenticatedLayoutComponent } from './layout/authenticated-layout/authenticated-layout.component';
import { PageNotFoundLayoutComponent } from './layout/page-not-found-layout/page-not-found-layout.component';
import { AdminRoutingModule } from './modules/admin/admin-routing.module';
import { LoginComponent } from './modules/login/login/login.component';

const routes: Routes = [
	{ path: 'login', component: LoginComponent },
	{ path: 'home-page', component: AppComponent },
	{ path: '', redirectTo: '/home-page', pathMatch: 'full' },
	{ path: '**', component: PageNotFoundLayoutComponent },
];

@NgModule({
	imports: [AdminRoutingModule, RouterModule.forRoot(routes)],
	exports: [RouterModule],
})
export class AppRoutingModule {}
