import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CandidateAnalyticsComponent } from './candidate-analytics/candidate-analytics.component';

const routes: Routes = [
	{
		path: '',
		component: CandidateAnalyticsComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class CandidateAnalyticsRoutingModule {}
