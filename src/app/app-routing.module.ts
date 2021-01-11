import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
// import { AuthenticatedLayoutComponent } from './layout/authenticated-layout/authenticated-layout.component';
import { PageNotFoundLayoutComponent } from './layout/page-not-found-layout/page-not-found-layout.component';
import { AdminRoutingModule } from './modules/admin/admin-routing.module';


const routes: Routes = [
	{ path: 'auth', loadChildren: () => import('./modules/authentication/authentication.module').then(m => m.AuthenticationModule) },
	{ path: 'home-page', component: AppComponent },
	{ path: '', redirectTo: '/home-page', pathMatch: 'full' },
	{ path: '**', component: PageNotFoundLayoutComponent },
];

@NgModule({
	imports: [AdminRoutingModule, RouterModule.forRoot(routes)],
	exports: [RouterModule],
})
export class AppRoutingModule {}
