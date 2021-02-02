import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../shared/shared.module';
import { OfferLetterRoutingModule } from './offer-letter-routing.module';
import { SubmitOfferLetterComponent } from './submit-offer-letter/submit-offer-letter.component';
import { SubmitOfferLetterFormComponent } from './submit-offer-letter/submit-offer-letter-form/submit-offer-letter-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { OfferLettersListComponent } from './offer-letters-list/offer-letters-list.component';

@NgModule({
	declarations: [OfferLettersListComponent, SubmitOfferLetterComponent, SubmitOfferLetterFormComponent],
	imports: [CommonModule, SharedModule, OfferLetterRoutingModule, ReactiveFormsModule],
})
export class OfferLetterModule {}
