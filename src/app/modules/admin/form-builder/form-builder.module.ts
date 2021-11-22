import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilderRoutingModule } from './form-builder-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { RegistrationFormBuilderListComponent } from './registration-form-builder-list/registration-form-builder-list.component';
import { RegistrationFormStepsGeneratorComponent } from './registration-form-builder/components/registration-form-steps-generator/registration-form-steps-generator.component';
import { DndModule } from 'ngx-drag-drop';
import { FormBuilderStepsContainerComponent } from './registration-form-builder/components/form-builder-steps-container/form-builder-steps-container.component';
import { FormBuilderStepTemplateComponent } from './registration-form-builder/components/form-builder-steps-container/form-builder-step-template/form-builder-step-template.component';
import { FormBuilderAvailableInputsListComponent } from './registration-form-builder/components/form-builder-available-inputs-list/form-builder-available-inputs-list.component';
import { FormBuilderInputConfigModalComponent } from './registration-form-builder/components/form-builder-input-config-modal/form-builder-input-config-modal.component';
import { FormBuilderSectionConfigModalComponent } from './registration-form-builder/components/form-builder-section-config-modal/form-builder-section-config-modal.component';
import { FieldsBuilderComponent } from './fields-builder/fields-builder.component';
import { CompositeFieldBuilderSubmitFormComponent } from './fields-builder/components/composite-field-builder-submit-form/composite-field-builder-submit-form.component';
import { CustomSingleFieldBuilderFormComponent } from './fields-builder/components/custom-single-field-builder-form/custom-single-field-builder-form.component';
import { RegistrationFormBuilderComponent } from './registration-form-builder/registration-form-builder.component';
import { NgbNavModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { RegistrationFormSettingsModalComponent } from './registration-form-builder/components/registration-form-settings-modal/registration-form-settings-modal.component';

@NgModule({
	declarations: [
		RegistrationFormBuilderListComponent,
		RegistrationFormStepsGeneratorComponent,
		RegistrationFormBuilderComponent,
		FormBuilderStepsContainerComponent,
		FormBuilderStepTemplateComponent,
		FormBuilderAvailableInputsListComponent,
		FormBuilderInputConfigModalComponent,
		FormBuilderSectionConfigModalComponent,
		FieldsBuilderComponent,
		CompositeFieldBuilderSubmitFormComponent,
		CustomSingleFieldBuilderFormComponent,
		RegistrationFormSettingsModalComponent,
	],
	imports: [
		CommonModule,
		FormBuilderRoutingModule,
		SharedModule,
		ReactiveFormsModule,
		DndModule,
		NgbNavModule,
		NgbTooltipModule,
	],
})
export class FormBuilderModule {}
