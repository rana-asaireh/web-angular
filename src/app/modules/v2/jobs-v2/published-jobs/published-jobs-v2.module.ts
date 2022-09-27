import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { ManPowerPlanModule } from 'src/app/modules/admin/man-power-plan/man-power-plan.module';
import { PublishedJobsV2Component } from './components/published-jobs-v2/published-jobs-v2.component';

@NgModule({
	declarations: [PublishedJobsV2Component],
	imports: [CommonModule, SearchV2Module, ManPowerPlanModule, SharedModule, NgbModule],
})
export class PublishedJobsV2Module {}
