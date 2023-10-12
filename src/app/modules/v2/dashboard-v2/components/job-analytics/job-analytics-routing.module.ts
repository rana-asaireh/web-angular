import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobAnalyticsComponent } from './job-analytics/job-analytics.component';
import { TopKeywordsSearchedComponent } from './top-keywords-searched/top-keywords-searched.component';
import { VacancyAnalysisComponent } from './job-analytics/vacancy-analysis/vacancy-analysis.component';
import { RecruitmentConversionsComponent } from './job-analytics/recruitment-conversions/recruitment-conversions.component';

const routes: Routes = [
	{
		path: '',
		component: JobAnalyticsComponent,
	},
	{
		path: 'top-key-words-searched',
		component: TopKeywordsSearchedComponent,
	},
	{ path: 'vacancyDetails', component: VacancyAnalysisComponent },
	{ path: 'recruiterConversions', component: RecruitmentConversionsComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobAnalyticsRoutingModule {}
