import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../shared/shared.module';
import { OfferSettingsRoutingModule } from './offer-settings-routing.module';
import { SubmitOfferLetterComponent } from './offer-letter/submit-offer-letter/submit-offer-letter.component';
import { SubmitOfferLetterFormComponent } from './offer-letter/submit-offer-letter/submit-offer-letter-form/submit-offer-letter-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { OfferLettersListComponent } from './offer-letter/offer-letters-list/offer-letters-list.component';

@NgModule({
	declarations: [OfferLettersListComponent, SubmitOfferLetterComponent, SubmitOfferLetterFormComponent],
	imports: [CommonModule, SharedModule, OfferSettingsRoutingModule, ReactiveFormsModule],
})
export class OfferSettingsModule {}
