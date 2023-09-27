import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { CareerFairRoutingModule } from './career-fair-routing.module';
import { CareerFairEventsListComponent } from './career-fair-events-list/career-fair-events-list.component';
import { CareerFairEventItemComponent } from './career-fair-events-list/career-fair-event-item/career-fair-event-item.component';
import { CareerFairEventsFormComponent } from './career-fair-events-form/career-fair-events-form.component';
import { QRCodeModule } from 'angularx-qrcode';
import { CareerFairEventDetailsComponent } from './career-fair-event-details/career-fair-event-details.component';
import { CareerFairEventCandidatesComponent } from './career-fair-event-details/career-fair-event-candidates/career-fair-event-candidates.component';
import { CareerFairEventCandidateItemComponent } from './career-fair-event-details/career-fair-event-candidates/career-fair-event-candidate-item/career-fair-event-candidate-item.component';
import { QrCodeModalComponent } from './qr-code-modal/qr-code-modal.component';
import { CopyUrlModalComponent } from './copy-url-modal/copy-url-modal.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

@NgModule({
	declarations: [
		CareerFairEventsListComponent,
		CareerFairEventItemComponent,
		CareerFairEventsFormComponent,
		CareerFairEventDetailsComponent,
		CareerFairEventCandidatesComponent,
		CareerFairEventCandidateItemComponent,
		QrCodeModalComponent,
		CopyUrlModalComponent,
	],
	imports: [
		CommonModule,
		CareerFairRoutingModule,
		SharedModule,
		ReactiveFormsModule,
		QRCodeModule,
		SearchV2Module,
		NgbModule,
	],
	exports: [],
})
export class CareerFairModule {}
