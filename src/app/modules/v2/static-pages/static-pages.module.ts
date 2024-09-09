import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PrivacyComponent } from './privacy/privacy.component';
import { TermsOfServiceComponent } from './terms-of-service/terms-of-service.component';
import { TranslateModule } from '@ngx-translate/core';
import { KabiGdpProgramComponent } from './kabi-gdp-program/kabi-gdp-program.component';
import { KabiPioneersCampaignComponent } from './kabi-pioneers-campaign/kabi-pioneers-campaign.component';
import { TalentHubSubmissionComponent } from './talent-hub-submission/talent-hub-submission.component';
import { SharedModule } from '@shared/shared.module';
@NgModule({
	declarations: [
		PrivacyComponent,
		TermsOfServiceComponent,
		KabiGdpProgramComponent,
		KabiPioneersCampaignComponent,
		TalentHubSubmissionComponent,
	],
	imports: [CommonModule, TranslateModule, SharedModule],
})
export class StaticPagesModule {}
