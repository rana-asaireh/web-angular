import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobAnalyticsComponent } from './job-analytics/job-analytics.component';
import { TopKeywordsSearchedComponent } from './top-keywords-searched/top-keywords-searched.component';
import { VacancyAnalysisComponent } from './vacancy-analysis/vacancy-analysis.component';
import { RecruitmentConversionsComponent } from './recruitment-conversions/recruitment-conversions.component';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{
		path: '',
		component: JobAnalyticsComponent,
		canActivate: [NewVersionNavigationGuard],
	},
	{
		path: 'top-key-words-searched',
		component: TopKeywordsSearchedComponent,
	},
	{ path: 'vacancy-details', component: VacancyAnalysisComponent },
	{ path: 'recruiter-conversions', component: RecruitmentConversionsComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobAnalyticsRoutingModule {}
