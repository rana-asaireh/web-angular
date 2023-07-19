import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PrivacyComponent } from './privacy/privacy.component';
import { TermsOfServiceComponent } from './terms-of-service/terms-of-service.component';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
	declarations: [PrivacyComponent, TermsOfServiceComponent],
	imports: [CommonModule, TranslateModule],
})
export class StaticPagesModule {}
