import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { ScheduledInterviewsV2Component } from './components/scheduled-interviews-v2/scheduled-interviews-v2.component';
import { ManPowerPlanModule } from 'src/app/modules/admin/man-power-plan/man-power-plan.module';

@NgModule({
	declarations: [ScheduledInterviewsV2Component],
	imports: [CommonModule, SearchV2Module, ManPowerPlanModule, SharedModule, NgbModule],
})
export class InterviewsV2Module {}
