import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { ManPowerPlanModule } from 'src/app/modules/admin/man-power-plan/man-power-plan.module';
import { AdvancedSharedApplicantsV2Component } from './components/advanced-shared-applicants-v2/advanced-shared-applicants-v2.component';
import { TalentAcquisitionModule } from 'src/app/modules/admin/talent-acquisition/talent-acquisition.module';
import { ApplicantActionsModule } from '@v2/applicant-v2/applicant-actions/applicant-actions.module';
import { ProfileV2Module } from '@v2/profile-v2/profile-v2.module';
import { AnalyticsModule } from '@shared/components/analytics/analytics.module';
import { SharedCardsModule } from '@modules/v2/jobs-v2/interviews/components/cards/cards.module';

@NgModule({
	declarations: [AdvancedSharedApplicantsV2Component],
	imports: [
		CommonModule,
		ApplicantActionsModule,
		SearchV2Module,
		ManPowerPlanModule,
		SharedModule,
		NgbModule,
		TalentAcquisitionModule,
		ProfileV2Module,
		AnalyticsModule,
		SharedCardsModule,
	],
})
export class SharedApplicantsV2Module {}
