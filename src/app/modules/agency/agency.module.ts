import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AgencyRoutingModule } from './agency-routing.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { AgencyComponent } from './agency.component';
import { AgenciesListComponent } from './agencies-list/agencies-list.component';
import { AgencyItemComponent } from './agencies-list/agency-item/agency-item.component';
import { AddAgencyModalComponent } from './add-agency-modal/add-agency-modal.component';
import { SharedJobsListComponent } from './shared-jobs-list/shared-jobs-list.component';
import { SharedApplicationsListComponent } from './shared-applications-list/shared-applications-list.component';
import { SharedJobItemComponent } from './shared-jobs-list/shared-job-item/shared-job-item.component';
import { UploadCvSubmitComponent } from './shared-jobs-list/shared-job-item/upload-cv-submit/upload-cv-submit.component';
import { UploadCvSubmitFormComponent } from './shared-jobs-list/shared-job-item/upload-cv-submit/upload-cv-submit-form/upload-cv-submit-form.component';

@NgModule({
	declarations: [
		AgencyComponent,
		SharedJobsListComponent,
		SharedApplicationsListComponent,
		SharedJobItemComponent,
		UploadCvSubmitComponent,
		UploadCvSubmitFormComponent,
		AgenciesListComponent,
		AgencyItemComponent,
		SharedApplicationsListComponent,
		AddAgencyModalComponent,
		SharedJobItemComponent,
	],
	imports: [CommonModule, AgencyRoutingModule, NgbModule, SharedModule, ReactiveFormsModule],
	exports: [UploadCvSubmitComponent],
})
export class AgencyModule {}
