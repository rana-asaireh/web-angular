import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { InterviewsV2Component } from './components/interviews-v2/interviews-v2.component';
import { ManPowerPlanModule } from 'src/app/modules/admin/man-power-plan/man-power-plan.module';
import { SuggestionDateRequestListComponent } from './components/suggestion-date-request/suggestion-date-request-list.component';

@NgModule({
	declarations: [InterviewsV2Component, SuggestionDateRequestListComponent],
	imports: [CommonModule, SearchV2Module, ManPowerPlanModule, SharedModule, NgbModule],
})
export class InterviewsV2Module {}
