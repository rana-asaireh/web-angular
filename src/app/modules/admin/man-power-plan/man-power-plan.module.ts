import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ManPowerPlanRoutingModule } from './man-power-plan-routing.module';
import { JobPostsListComponent } from './job-posts-list/job-posts-list.component';
import { LeftSideFilterComponent } from './job-posts-list/left-side-filter/left-side-filter.component';

@NgModule({
	declarations: [JobPostsListComponent, LeftSideFilterComponent],
	imports: [CommonModule, ManPowerPlanRoutingModule],
})
export class ManPowerPlanModule {}
