import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApplicationCardComponent } from './components/application-card/application-card.component';
import { AnalyticsModule } from '@shared/components/analytics/analytics.module';
import { ProfileV2Module } from '@v2/profile-v2/profile-v2.module';
import { SharedModule } from '@shared/shared.module';
import { TranslateModule } from '@ngx-translate/core';
import { NgbModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { ApplicantActionsModule } from '@v2/applicant-v2/applicant-actions/applicant-actions.module';
import { SharedJobseekerCardComponent } from './components/shared-jobseeker-card/shared-jobseeker-card.component';
import { AdvancedApplicationDetailsComponent } from '@modules/admin/talent-acquisition/stages/advanced-application-details/advanced-application-details.component';

const components = [ApplicationCardComponent, SharedJobseekerCardComponent, AdvancedApplicationDetailsComponent];
@NgModule({
	declarations: [components],
	imports: [
		CommonModule,
		AnalyticsModule,
		ProfileV2Module,
		SharedModule,
		TranslateModule,
		NgbTooltipModule,
		ApplicantActionsModule,
		NgbModule,
	],
	exports: [components],
})
export class SharedCardsModule {}
