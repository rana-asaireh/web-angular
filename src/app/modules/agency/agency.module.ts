import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AgencyRoutingModule } from './agency-routing.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { AgencyComponent } from './agency.component';
import { AgenciesListComponent } from './agencies-list/agencies-list.component';
import { AgencyItemComponent } from './agencies-list/agency-item/agency-item.component';
import { SubmitAgencyModalComponent } from './submit-agency-modal/submit-agency-modal.component';
import { SharedJobsListComponent } from './shared-jobs-list/shared-jobs-list.component';
import { SharedJobItemComponent } from './shared-jobs-list/shared-job-item/shared-job-item.component';
import { AgencyApplicationsListComponent } from './agency-applications-list/agency-applications-list.component';
import { AgencyApplicationsListItemComponent } from './agency-applications-list/agency-applications-list-item/agency-applications-list-item.component';
import { SharedJobUploadedCvsListComponent } from './shared-jobs-list/shared-job-uploaded-cvs-list/shared-job-uploaded-cvs-list.component';
import { ShareToAgencyModalComponent } from './share-to-agency-modal/share-to-agency-modal.component';
import { UploadCvSubmitComponent } from './shared-jobs-list/shared-job-item/upload-cv-submit/upload-cv-submit.component';
import { UploadCvSubmitFormComponent } from './shared-jobs-list/shared-job-item/upload-cv-submit/upload-cv-submit-form/upload-cv-submit-form.component';
import { AgencyApplicantInfoComponent } from './agency-applications-list/agency-applications-list-item/agency-applicant-info/agency-applicant-info.component';
import { AgencyEmployeesComponent } from './agency-employees/agency-employees.component';
import { EmployeeItemComponent } from './agency-employees/employee-item/employee-item.component';
import { EmployeeFormModalComponent } from './agency-employees/employee-form-modal/employee-form-modal.component';
import { AgencySharedDocumentsComponent } from './agency-shared-documents/agency-shared-documents.component';
import { AgencyDocumentModalComponent } from './agency-shared-documents/agency-document-modal/agency-document-modal.component';

@NgModule({
	declarations: [
		AgencyComponent,
		SharedJobsListComponent,
		SharedJobItemComponent,
		UploadCvSubmitComponent,
		UploadCvSubmitFormComponent,
		AgenciesListComponent,
		AgencyItemComponent,
		AgencyApplicationsListComponent,
		AgencyApplicationsListItemComponent,
		SharedJobUploadedCvsListComponent,
		AgencyApplicantInfoComponent,
		SubmitAgencyModalComponent,
		ShareToAgencyModalComponent,
		AgencyEmployeesComponent,
		EmployeeItemComponent,
		EmployeeFormModalComponent,
		AgencySharedDocumentsComponent,
		AgencyDocumentModalComponent,
	],
	imports: [CommonModule, AgencyRoutingModule, NgbModule, SharedModule, ReactiveFormsModule],
	exports: [UploadCvSubmitComponent, AgencyItemComponent],
})
export class AgencyModule {}
