import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PrivacyComponent } from './privacy/privacy.component';
import { TermsOfServiceComponent } from './terms-of-service/terms-of-service.component';
import { TranslateModule } from '@ngx-translate/core';
import { KabiGdpProgramComponent } from './kabi-gdp-program/kabi-gdp-program.component';
import { KabiPioneersCampaignComponent } from './kabi-pioneers-campaign/kabi-pioneers-campaign.component';
import { TalentHubSubmissionComponent } from './talent-hub-submission/talent-hub-submission.component';
import { SharedModule } from '@shared/shared.module';
import { LandingPageModule } from '../../landing-page/landing-page.module';
import { TalentHubEmployersComponent } from './talent-hub-employers/talent-hub-employers.component';
@NgModule({
	declarations: [
		PrivacyComponent,
		TermsOfServiceComponent,
		KabiGdpProgramComponent,
		KabiPioneersCampaignComponent,
		TalentHubSubmissionComponent,
		TalentHubEmployersComponent,
	],
	imports: [CommonModule, TranslateModule, SharedModule, LandingPageModule],
})
export class StaticPagesModule {}
