import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { OfferRequisitionRoutingModule } from './offer-requisition-routing.module';
import { OfferRequisitionComponent } from './offer-requisition/offer-requisition.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { OfferRequisitionSubmitComponent } from './offer-requisition-submit/offer-requisition-submit.component';
import { OfferRequisitionSubmitFormComponent } from './offer-requisition-submit/offer-requisition-submit-form/offer-requisition-submit-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { OfferRequisitionOrgModalComponent } from './offer-requisition/offer-requisition-org-modal/offer-requisition-org-modal.component';

@NgModule({
	declarations: [
		OfferRequisitionComponent,
		OfferRequisitionSubmitComponent,
		OfferRequisitionSubmitFormComponent,
		OfferRequisitionOrgModalComponent,
	],
	imports: [CommonModule, OfferRequisitionRoutingModule, SharedModule, ReactiveFormsModule],
})
export class OfferRequisitionModule {}
