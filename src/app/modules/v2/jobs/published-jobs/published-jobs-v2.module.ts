import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { ManPowerPlanModule } from 'src/app/modules/admin/man-power-plan/man-power-plan.module';
import { PublishedJobsComponent } from './components/published-jobs/published-jobs.component';

@NgModule({
	declarations: [PublishedJobsComponent],
	imports: [CommonModule, SearchV2Module, ManPowerPlanModule, SharedModule, NgbModule],
})
export class PublishedJobsV2Module {}
