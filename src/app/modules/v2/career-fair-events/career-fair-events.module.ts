import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { CareerFairEventsRoutingModule } from './career-fair-events-routing.module';
import { CareerFairEventsListComponent } from './career-fair-events-list/career-fair-events-list.component';
import { CareerFairEventItemComponent } from './career-fair-events-list/career-fair-event-item/career-fair-event-item.component';
import { CareerFairEventsFormComponent } from './career-fair-events-form/career-fair-events-form.component';
import { QRCodeModule } from 'angularx-qrcode';
import { CareerFairEventDetailsComponent } from './career-fair-event-details/career-fair-event-details.component';
import { CareerFairEventCandidatesComponent } from './career-fair-event-details/career-fair-event-candidates/career-fair-event-candidates.component';
import { CareerFariEventCandidateItemComponent } from './career-fair-event-details/career-fair-event-candidates/career-fari-event-candidate-item/career-fari-event-candidate-item.component';

@NgModule({
	declarations: [
		CareerFairEventsListComponent,
		CareerFairEventItemComponent,
		CareerFairEventsFormComponent,
		CareerFairEventDetailsComponent,
		CareerFairEventCandidatesComponent,
		CareerFariEventCandidateItemComponent,
	],
	imports: [
		CommonModule,
		CareerFairEventsRoutingModule,
		SharedModule,
		ReactiveFormsModule,
		QRCodeModule,
		SearchV2Module,
	],
	exports: [],
})
export class CareerFairEventsModule {}
