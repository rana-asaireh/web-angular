import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AdminLayoutComponent } from 'src/app/layout/admin-layout/admin-layout.component';
import { CandidateSearchV2Component } from './search/components/candidate-search-v2/candidate-search-v2.component';

const routes: Routes = [
	{ path: '', component: CandidateSearchV2Component },
	{
		path: 'v2',
		component: AdminLayoutComponent,
		children: [
			{ path: 'jobs-v2', loadChildren: () => import('./jobs/jobs-v2.module').then(m => m.JobsV2Module) },
			{
				path: 'agencies-v2',
				loadChildren: () => import('./agencies-module/agencies.module').then(m => m.AgenciesModule),
			},
		],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class V2RoutingsModule {}
