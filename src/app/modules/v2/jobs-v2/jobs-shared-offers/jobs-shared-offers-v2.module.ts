import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { ManPowerPlanModule } from 'src/app/modules/admin/man-power-plan/man-power-plan.module';
import { TranslateModule } from '@ngx-translate/core';
import { NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@shared/shared.module';
import { TalentAcquisitionModule } from 'src/app/modules/admin/talent-acquisition/talent-acquisition.module';
import { JobsSharedOffersListV2Component } from './components/jobs-shared-offers-list-v2/jobs-shared-offers-list-v2.component';
import { JobsSharedOffersItemV2Component } from './components/jobs-shared-offers-item-v2/jobs-shared-offers-item-v2.component';
import { JobsSharedOffersActionsModalV2Component } from './components/jobs-shared-offers-actions-modal-v2/jobs-shared-offers-actions-modal-v2.component';
import { ApproversModalV2Component } from './components/approvers-modal-v2/approvers-modal-v2.component';
import { JobsSharedOffersGroupV2Component } from './components/jobs-shared-offers-group-v2/jobs-shared-offers-group-v2.component';
import { OfferRequisitionV2Component } from './components/offer-requisition-page/offer-requisition-v2.component';
import { OffersSharedWithCandidatesV2Component } from './components/offers-shared-with-candidates/offers-shared-with-candidates-v2.component';

@NgModule({
	declarations: [
		JobsSharedOffersListV2Component,
		JobsSharedOffersItemV2Component,
		JobsSharedOffersActionsModalV2Component,
		ApproversModalV2Component,
		JobsSharedOffersGroupV2Component,
		OfferRequisitionV2Component,
		OffersSharedWithCandidatesV2Component,
	],
	imports: [
		CommonModule,
		SearchV2Module,
		ManPowerPlanModule,
		TranslateModule,
		NgbNavModule,
		RouterModule,
		SharedModule,
		TalentAcquisitionModule,
	],
	exports: [],
})
export class JobsSharedOffersV2Module {}
