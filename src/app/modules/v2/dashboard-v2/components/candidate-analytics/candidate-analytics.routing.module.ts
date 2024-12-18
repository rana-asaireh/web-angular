import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CandidateAnalyticsWrapperComponent } from './candidate-analytics-wrapper/candidate-analytics-wrapper.component';

const routes: Routes = [
	{
		path: '',
		component: CandidateAnalyticsWrapperComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class CandidateAnalyticsRoutingModule {}
