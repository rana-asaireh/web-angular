import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PrivacyComponent } from './privacy/privacy.component';
import { TermsOfServiceComponent } from './terms-of-service/terms-of-service.component';
import { TranslateModule } from '@ngx-translate/core';
import { KabiGdpProgramComponent } from './kabi-gdp-program/kabi-gdp-program.component';
import { KabiPioneersCampaignComponent } from './kabi-pioneers-campaign/kabi-pioneers-campaign.component';
@NgModule({
	declarations: [PrivacyComponent, TermsOfServiceComponent, KabiGdpProgramComponent, KabiPioneersCampaignComponent],
	imports: [CommonModule, TranslateModule],
})
export class StaticPagesModule {}
