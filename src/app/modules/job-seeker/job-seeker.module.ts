import { AgePipe } from '@shared/pipes/age.pipe';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '@shared/shared.module';
import { JobSeekerRoutingModule } from './job-seeker-routing.module';

import { ReactiveFormsModule } from '@angular/forms';
import { NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { RegistrationFormsListComponent } from './registration-form/components/registration-forms-list/registration-forms-list.component';
import { RegistrationFormsListContainerComponent } from './registration-form/components/registration-forms-list-container/registration-forms-list-container.component';
import { RegistrationFormComponent } from './registration-form/registration-form.component';
import { FormBuilderModule } from '../technical-settings/form-builder/form-builder.module';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { AiCvDownloadOptionsModalComponent } from './profile/profile-components/general-information/ai-cv-download-options-modal/ai-cv-download-options-modal.component';
import { UserConfirmationComponent } from './user-confirmation/user-confirmation.component';
import { RegistrationFormFillTypeComponent } from './registration-form/components/registration-form-fill-type/registration-form-fill-type.component';

const components = [
	RegistrationFormsListComponent,
	RegistrationFormsListContainerComponent,
	RegistrationFormComponent,
	AiCvDownloadOptionsModalComponent,
	UserConfirmationComponent,
	RegistrationFormFillTypeComponent,
];
@NgModule({
	declarations: [components],
	imports: [
		CommonModule,
		JobSeekerRoutingModule,
		SharedModule,
		ReactiveFormsModule,
		NgbNavModule,
		NgbModule,
		FormBuilderModule,
	],
	providers: [AgePipe, LocalizedDatePipe],
	exports: [components],
})
export class JobSeekerModule {}
