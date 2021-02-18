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
import { JobPostItemComponent } from './job-posts-list/job-post-item/job-post-item.component';
import { InfoSectionComponent } from './job-posts-list/job-post-item/info-section/info-section.component';
import { JobPostDetailsComponent } from './job-posts-list/job-post-item/job-post-details/job-post-details.component';
import { JobPostApproversComponent } from './job-posts-list/job-post-item/job-post-approvers/job-post-approvers.component';
import { JobPostStatusComponent } from './job-posts-list/job-post-item/job-post-status/job-post-status.component';
import { ArrowsComponent } from './job-posts-list/job-post-item/arrows/arrows.component';

@NgModule({
	declarations: [
		JobPostsListComponent,
		LeftSideFilterComponent,
		JobPostSubmitFormComponent,
		JobPostSubmitComponent,
		ExtraDetailsFieldsComponent,
		JobPostFieldComponent,
		JobPostItemComponent,
		InfoSectionComponent,
		JobPostDetailsComponent,
		JobPostApproversComponent,
		JobPostStatusComponent,
		ArrowsComponent,
	],
	imports: [CommonModule, ManPowerPlanRoutingModule, SharedModule, NgbModule, ReactiveFormsModule],
})
export class ManPowerPlanModule {}
