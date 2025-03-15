import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { InterviewsV2Component } from './components/interviews-v2/interviews-v2.component';
import { ManPowerPlanModule } from 'src/app/modules/admin/man-power-plan/man-power-plan.module';
import { SuggestionDateRequestListComponent } from './components/suggestion-date-request/suggestion-date-request-list.component';
import { PendingInterviewsSchedulingComponent } from './components/pending-interviews-scheduling/pending-interviews-scheduling.component';
import { CardsModule } from '@v2/cards/cards.module';
import { TalentAcquisitionModule } from '@modules/admin/talent-acquisition/talent-acquisition.module';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
	declarations: [InterviewsV2Component, SuggestionDateRequestListComponent, PendingInterviewsSchedulingComponent],
	imports: [
		CommonModule,
		SearchV2Module,
		ManPowerPlanModule,
		SharedModule,
		NgbModule,
		CardsModule,
		TalentAcquisitionModule,
		ReactiveFormsModule,
	],
})
export class InterviewsV2Module {}
