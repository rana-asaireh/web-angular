import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilderRoutingModule } from './form-builder-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { RegistrationFormBuilderListComponent } from './registration-form-builder-list/registration-form-builder-list.component';
import { AddRegistrationFormModalComponent } from './add-registration-form-modal/add-registration-form-modal.component';
import { GenerateRegistrationFormComponent } from './generate-registration-form/generate-registration-form.component';
import { RegistrationFormStepsGeneratorComponent } from './generate-registration-form/components/registration-form-steps-generator/registration-form-steps-generator.component';
import { DndModule } from 'ngx-drag-drop';
import { FormBuilderStepsContainerComponent } from './generate-registration-form/components/form-builder-steps-container/form-builder-steps-container.component';
import { FormBuilderStepTemplateComponent } from './generate-registration-form/components/form-builder-steps-container/form-builder-step-template/form-builder-step-template.component';
import { FormBuilderAvailableInputsListComponent } from './generate-registration-form/components/form-builder-available-inputs-list/form-builder-available-inputs-list.component';
import { FormBuilderInputConfigModalComponent } from './generate-registration-form/components/form-builder-input-config-modal/form-builder-input-config-modal.component';
import { FormBuilderSectionConfigModalComponent } from './generate-registration-form/components/form-builder-section-config-modal/form-builder-section-config-modal.component';

@NgModule({
	declarations: [
		RegistrationFormBuilderListComponent,
		AddRegistrationFormModalComponent,
		RegistrationFormStepsGeneratorComponent,
		GenerateRegistrationFormComponent,
		FormBuilderStepsContainerComponent,
		FormBuilderStepTemplateComponent,
		FormBuilderAvailableInputsListComponent,
		FormBuilderInputConfigModalComponent,
		FormBuilderSectionConfigModalComponent,
	],
	imports: [CommonModule, FormBuilderRoutingModule, SharedModule, ReactiveFormsModule, DndModule],
})
export class FormBuilderModule {}
