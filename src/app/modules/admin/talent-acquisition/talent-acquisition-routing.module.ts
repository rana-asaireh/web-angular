import { ApplicationPageComponent } from './application-page/application-page.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { FoldersComponent } from './folders/folders.component';
import { ApplicantAnalysisComponent } from './applicant-analysis/applicant-analysis.component';
import { SuggestedCandidatesComponent } from './suggested-candidates/suggested-candidates.component';
import { AccessGuard } from './guards/access.guard';
import { FoldersListGuard } from './guards/folders-list.guard';
import { CandidateSearchGuard } from './candidate-search/guards/candidate-search.guard';
import { CandidateProfileGuard } from './guards/candidate-profile.guard';
import { SuggestedCandidatesGuard } from './guards/suggested-candidates.guard';
import { ApplicantAnalysisGuard } from './guards/applicant-analysis.guard';
import { ApplicantDetailsGuard } from './guards/applicant-details.guard';
import { CandidateSearchV2Component } from '@v2/search/components/candidate-search-v2/candidate-search-v2.component';
import { StagesV2Component } from '@v2/jobs-v2/stages-v2/stages-v2.component';
import { CourseStagesV2Component } from '@v2/jobs-v2/course-stages-v2/course-stages-v2.component';
import { ProfileV2Component } from '@v2/profile-v2/components/profile-v2/profile-v2.component';
import { CanDeactivateGuard } from '@shared/guards/can-deactivate-guard.guard';
import { EligibleCandidatesComponent } from '@modules/v2/search/components/eligible-candidates/eligible-candidates.component';
import { EligibleCandidatesGuard } from './guards/eligible-candidates.guard';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';
import { CourseApplicationPageComponent } from './course-application-page/course-application-page.component';
import { ScreenVisibilityGuard } from '@shared/guards/screen-visibility.guard';
import { SCREEN_KEYS } from '@shared/constants/screen-visibility';
import { IsAdminGuard } from '../guards/isAdmin.guard';

const routes: Routes = [
	{
		path: 'suggested-candidates/:jobId',
		component: SuggestedCandidatesComponent,
		canActivate: [IsAdminGuard, SuggestedCandidatesGuard],
	},
	{
		path: 'eligible-candidates/:jobId',
		component: EligibleCandidatesComponent,
		canActivate: [IsAdminGuard, EligibleCandidatesGuard],
	},
	{
		path: 'folders',
		component: FoldersComponent,
		canActivate: [IsAdminGuard, FoldersListGuard, NewVersionNavigationGuard, ScreenVisibilityGuard],
		data: { screenKey: SCREEN_KEYS.FOLDERS },
	},
	{
		path: 'folders/folder/:id',
		component: CandidateSearchV2Component,
		canActivate: [IsAdminGuard, FoldersListGuard, ScreenVisibilityGuard],
		data: { isFolderRelated: true, isShowCandidatesByDefault: true, screenKey: SCREEN_KEYS.FOLDERS },
	},
	{
		path: 'applicant-analysis/:jobId',
		component: ApplicantAnalysisComponent,
		canActivate: [IsAdminGuard, ApplicantAnalysisGuard],
	},
	{
		path: 'application/:jobId',
		canActivate: [IsAdminGuard, ScreenVisibilityGuard, AccessGuard],
		canDeactivate: [CanDeactivateGuard],
		data: { screenKey: SCREEN_KEYS.JOB_SCREEN },
		component: StagesV2Component,
	},
	{
		path: 'course-application/:jobId',
		canActivate: [IsAdminGuard, ScreenVisibilityGuard],
		canDeactivate: [CanDeactivateGuard],
		data: { screenKey: SCREEN_KEYS.COURSES },

		component: CourseStagesV2Component,
	},
	{
		path: 'application-details/:applicationId',
		canActivate: [IsAdminGuard, ScreenVisibilityGuard, ApplicantDetailsGuard],
		data: { screenKey: SCREEN_KEYS.JOB_SCREEN },
		component: ApplicationPageComponent,
	},
	{
		path: 'course-application-details/:applicationId',
		canActivate: [IsAdminGuard, ScreenVisibilityGuard, ApplicantDetailsGuard],
		data: { screenKey: SCREEN_KEYS.COURSES },

		component: CourseApplicationPageComponent,
	},
	{
		path: 'candidate-search',
		canActivate: [IsAdminGuard, CandidateSearchGuard, ScreenVisibilityGuard],
		data: { screenKey: SCREEN_KEYS.CANDIDATES_SEARCH },
		component: CandidateSearchV2Component,
	},
	{
		path: 'candidate-search/profile/:id',
		canActivate: [CandidateProfileGuard],
		component: ProfileV2Component,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class TalentAcquisitionRoutingModule {}
