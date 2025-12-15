import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AgencyRoutingModule } from './agency-routing.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { AgencyItemComponent } from './agencies-list/agency-item/agency-item.component';
import { SubmitAgencyModalComponent } from './submit-agency-modal/submit-agency-modal.component';
import { SharedJobItemComponent } from './shared-jobs-list/shared-job-item/shared-job-item.component';
import { AgencyApplicationsListItemComponent } from './agency-applications-list/agency-applications-list-item/agency-applications-list-item.component';
import { ShareToAgencyModalComponent } from './share-to-agency-modal/share-to-agency-modal.component';
import { UploadCvSubmitComponent } from './shared-jobs-list/shared-job-item/upload-cv-submit/upload-cv-submit.component';
import { UploadCvSubmitFormComponent } from './shared-jobs-list/shared-job-item/upload-cv-submit/upload-cv-submit-form/upload-cv-submit-form.component';
import { AgencyEmployeesComponent } from './agency-employees/agency-employees.component';
import { EmployeeItemComponent } from './agency-employees/employee-item/employee-item.component';
import { EmployeeFormModalComponent } from './agency-employees/employee-form-modal/employee-form-modal.component';
import { AgencySharedDocumentsComponent } from './agency-shared-documents/agency-shared-documents.component';
import { AgencyDocumentModalComponent } from './agency-shared-documents/agency-document-modal/agency-document-modal.component';
import { CertificatesModalComponent } from './shared-jobs-list/shared-job-item/certificates-modal/certificates-modal.component';
import { CertificateEditDeleteContainerComponent } from './shared-jobs-list/shared-job-item/certificates/certificate-edit-delete-container/certificate-edit-delete-container.component';
import { SafeHtmlPipe } from '@shared/pipes/safe-html.pipe';
@NgModule({
	declarations: [
		SharedJobItemComponent,
		UploadCvSubmitComponent,
		UploadCvSubmitFormComponent,
		AgencyItemComponent,
		AgencyApplicationsListItemComponent,
		SubmitAgencyModalComponent,
		ShareToAgencyModalComponent,
		AgencyEmployeesComponent,
		EmployeeItemComponent,
		EmployeeFormModalComponent,
		AgencySharedDocumentsComponent,
		AgencyDocumentModalComponent,
		CertificatesModalComponent,
		CertificateEditDeleteContainerComponent,
	],
	imports: [CommonModule, AgencyRoutingModule, NgbModule, SharedModule, ReactiveFormsModule],
	exports: [
		UploadCvSubmitComponent,
		AgencyItemComponent,
		SharedJobItemComponent,
		AgencyApplicationsListItemComponent,
		AgencyEmployeesComponent,
		AgencySharedDocumentsComponent,
	],
	providers: [SafeHtmlPipe],
})
export class AgencyModule {}
