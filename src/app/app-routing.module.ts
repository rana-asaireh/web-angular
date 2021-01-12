import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
// import { AuthenticatedLayoutComponent } from './layout/authenticated-layout/authenticated-layout.component';
import { PageNotFoundLayoutComponent } from './layout/page-not-found-layout/page-not-found-layout.component';
import { AdminRoutingModule } from './modules/admin/admin-routing.module';
import { UnauthenticatedLayoutComponent } from './layout/unauthenticated-layout/unauthenticated-layout.component';


const routes: Routes = [
	{
		path: 'auth',
		component: UnauthenticatedLayoutComponent,
		children: [
			{ path: '', loadChildren: () => import('./modules/auth/auth.module').then(m => m.AuthModule) },

		]
	},
	{ path: 'home-page', component: AppComponent },
	{ path: '', redirectTo: '/home-page', pathMatch: 'full' },
	{ path: '**', component: PageNotFoundLayoutComponent },
];

@NgModule({
	imports: [AdminRoutingModule, RouterModule.forRoot(routes)],
	exports: [RouterModule],
})
export class AppRoutingModule {}
