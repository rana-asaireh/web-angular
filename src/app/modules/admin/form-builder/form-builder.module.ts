import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilderRoutingModule } from './form-builder-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { RegistrationFormBuilderListComponent } from './registration-form-builder-list/registration-form-builder-list.component';
import { AddRegistrationFormModalComponent } from './add-registration-form-modal/add-registration-form-modal.component';
import { GenerateRegistrationFormComponent } from './generate-registration-form/generate-registration-form.component';
import { FormComponentsListComponent } from './generate-registration-form/components/form-components-list/form-components-list.component';
import { RegistrationFormTemplateComponent } from './generate-registration-form/components/registration-form-template/registration-form-template.component';
import { RegistrationFormStepsGeneratorComponent } from './generate-registration-form/components/registration-form-steps-generator/registration-form-steps-generator.component';

@NgModule({
	declarations: [
		RegistrationFormBuilderListComponent,
		AddRegistrationFormModalComponent,
		FormComponentsListComponent,
		RegistrationFormTemplateComponent,
		RegistrationFormStepsGeneratorComponent,
		GenerateRegistrationFormComponent,
	],
	imports: [CommonModule, FormBuilderRoutingModule, SharedModule, ReactiveFormsModule],
})
export class FormBuilderModule {}
