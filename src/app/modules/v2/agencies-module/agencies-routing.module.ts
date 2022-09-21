import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminLayoutComponent } from 'src/app/layout/admin-layout/admin-layout.component';
import { AgenciesListV2Component } from './components/agencies-list-v2/agencies-list-v2.component';

const routes: Routes = [
	{
		path: 'v2',
		component: AdminLayoutComponent,
		children: [
			{
				path: 'agencies',
				component: AgenciesListV2Component,
			},
		],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AgenciesRoutingModule {}
