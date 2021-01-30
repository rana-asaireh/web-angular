import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { PageNotFoundLayoutComponent } from './layout/page-not-found-layout/page-not-found-layout.component';
import { AdminRoutingModule } from './modules/admin/admin-routing.module';
import { UnauthenticatedLayoutComponent } from './layout/unauthenticated-layout/unauthenticated-layout.component';
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';
import { AuthenticatedGuard } from './guards/authenticated.guard';

const routes: Routes = [
	{
		path: 'auth',
		component: UnauthenticatedLayoutComponent,
		children: [
			{ path: '', loadChildren: () => import('./modules/auth/auth.module').then(m => m.AuthModule) }
		],
	},
	{
		path: 'admin',
		component: AdminLayoutComponent,
		canActivate: [AuthenticatedGuard],
		children: [
			{ path: '', loadChildren: () => import('./modules/admin/admin.module').then(m => m.AdminModule) },
			{ path: 'settings', loadChildren: () => import('./modules/admin/settings/settings.module').then(m => m.SettingsModule) },
<<<<<<< HEAD
=======
			{ path: 'org-structure', loadChildren: () => import('./modules/admin/org-structure/org-structure.module').then(m => m.OrgStructureModule) },
>>>>>>> 20867751dfdca5278ded392714cc6aadddf5ca2f
			{ path: 'evaluation-form', loadChildren: () => import('./modules/admin/evaluation-form/evaluation-form.module').then(m => m.EvaluationFormModule) }
		],
	},
	{ path: '', redirectTo: '/admin', pathMatch: 'full' },
	{ path: '**', component: PageNotFoundLayoutComponent },
];

@NgModule({
	imports: [AdminRoutingModule, RouterModule.forRoot(routes)],
	exports: [RouterModule],
})
export class AppRoutingModule {}
