import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ManPowerPlanRoutingModule } from './man-power-plan-routing.module';
import { JobPostsListComponent } from './job-posts-list/job-posts-list.component';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { JobPostSubmitFormComponent } from './job-posts-list/job-post-submit-form/job-post-submit-form.component';
import { JobPostSubmitComponent } from './job-posts-list/job-post-submit/job-post-submit.component';
import { ReactiveFormsModule } from '@angular/forms';
import { JobPostFieldComponent } from './job-posts-list/job-post-submit-form/job-post-field/job-post-field.component';

@NgModule({
	declarations: [JobPostsListComponent, JobPostSubmitFormComponent, JobPostSubmitComponent, JobPostFieldComponent],
	imports: [CommonModule, ManPowerPlanRoutingModule, SharedModule, NgbModule, ReactiveFormsModule],
})
export class ManPowerPlanModule {}
