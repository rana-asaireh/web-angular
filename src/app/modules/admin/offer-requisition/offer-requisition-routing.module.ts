import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { OfferRequisitionSubmitComponent } from './offer-requisition-submit/offer-requisition-submit.component';
import { OfferRequisitionComponent } from './offer-requisition/offer-requisition.component';

const routes: Routes = [
	{
		path: '',
		component: OfferRequisitionComponent,
	},
	{
		path: 'create',
		component: OfferRequisitionSubmitComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class OfferRequisitionRoutingModule {}
