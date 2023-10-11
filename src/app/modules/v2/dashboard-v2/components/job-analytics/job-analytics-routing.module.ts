import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobAnalyticsComponent } from './job-analytics/job-analytics.component';
import { TopKeywordsSearchedComponent } from './top-keywords-searched/top-keywords-searched.component';

const routes: Routes = [
	{
		path: '',
		component: JobAnalyticsComponent,
	},
	{
		path: 'top-key-words-searched',
		component: TopKeywordsSearchedComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobAnalyticsRoutingModule {}
