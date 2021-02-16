import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ManPowerPlanRoutingModule } from './man-power-plan-routing.module';
import { JobPostsListComponent } from './job-posts-list/job-posts-list.component';
import { LeftSideFilterComponent } from './job-posts-list/left-side-filter/left-side-filter.component';
import { SharedModule } from '@shared/shared.module';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { ReactiveFormsModule } from '@angular/forms';
import { AccordionContentComponent } from './job-posts-list/left-side-filter/accordion-content/accordion-content.component';

@NgModule({
	declarations: [JobPostsListComponent, LeftSideFilterComponent, AccordionContentComponent],
	imports: [CommonModule, ManPowerPlanRoutingModule, SharedModule, AccordionModule.forRoot(), ReactiveFormsModule],
	exports: [AccordionModule],
})
export class ManPowerPlanModule {}
