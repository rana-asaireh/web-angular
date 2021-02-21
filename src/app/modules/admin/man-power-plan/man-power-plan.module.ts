import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ManPowerPlanRoutingModule } from './man-power-plan-routing.module';
import { JobPostsListComponent } from './job-posts-list/job-posts-list.component';
import { LeftSideFilterComponent } from './job-posts-list/left-side-filter/left-side-filter.component';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { JobPostSubmitFormComponent } from './job-posts-list/job-post-submit-form/job-post-submit-form.component';
import { JobPostSubmitComponent } from './job-posts-list/job-post-submit/job-post-submit.component';
import { ReactiveFormsModule } from '@angular/forms';
import { ExtraDetailsFieldsComponent } from './job-posts-list/job-post-submit-form/extra-details-fields/extra-details-fields.component';
import { JobPostFieldComponent } from './job-posts-list/job-post-submit-form/job-post-field/job-post-field.component';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { JobPostAccordionContentComponent } from './job-posts-list/left-side-filter/job-post-accordion-content/job-post-accordion-content.component';

@NgModule({
	declarations: [
		JobPostsListComponent,
		LeftSideFilterComponent,
		JobPostSubmitFormComponent,
		JobPostSubmitComponent,
		ExtraDetailsFieldsComponent,
		JobPostFieldComponent,
		JobPostAccordionContentComponent,
	],
	imports: [
		CommonModule,
		ManPowerPlanRoutingModule,
		SharedModule,
		NgbModule,
		ReactiveFormsModule,
		AccordionModule.forRoot(),
	],
	exports: [AccordionModule],
})
export class ManPowerPlanModule {}
