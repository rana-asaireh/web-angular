import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ManPowerPlanRoutingModule } from './man-power-plan-routing.module';
import { JobPostsListComponent } from './job-posts-list/job-posts-list.component';

@NgModule({
	declarations: [JobPostsListComponent],
	imports: [CommonModule, ManPowerPlanRoutingModule],
})
export class ManPowerPlanModule {}
