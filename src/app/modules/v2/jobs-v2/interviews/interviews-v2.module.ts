import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { InterviewsV2Component } from './components/interviews-v2/interviews-v2.component';
import { ManPowerPlanModule } from 'src/app/modules/admin/man-power-plan/man-power-plan.module';
import { SuggestionDateRequestListComponent } from './components/suggestion-date-request/suggestion-date-request-list.component';
import { PendingInterviewsSchedulingComponent } from './components/pending-interviews-scheduling/pending-interviews-scheduling.component';
import { TalentAcquisitionModule } from '@modules/admin/talent-acquisition/talent-acquisition.module';
import { SharedCardsModule } from './components/cards/cards.module';
import { InterviewCounterComponent } from './components/shared/interview-list-summary/interview-list-summary.component';

@NgModule({
	declarations: [
		InterviewsV2Component,
		SuggestionDateRequestListComponent,
		PendingInterviewsSchedulingComponent,
		InterviewCounterComponent,
	],
	imports: [
		CommonModule,
		SearchV2Module,
		ManPowerPlanModule,
		SharedModule,
		NgbModule,
		SharedCardsModule,
		TalentAcquisitionModule,
	],
})
export class InterviewsV2Module {}
