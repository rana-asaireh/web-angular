import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PrivacyComponent } from './privacy/privacy.component';
import { TermsOfServiceComponent } from './terms-of-service/terms-of-service.component';
import { TranslateModule } from '@ngx-translate/core';
import { KabiGdpProgramComponent } from './kabi-gdp-program/kabi-gdp-program.component';
import { SharedModule } from '@shared/shared.module';

@NgModule({
	declarations: [PrivacyComponent, TermsOfServiceComponent, KabiGdpProgramComponent],
	imports: [CommonModule, TranslateModule, SharedModule],
})
export class StaticPagesModule {}
