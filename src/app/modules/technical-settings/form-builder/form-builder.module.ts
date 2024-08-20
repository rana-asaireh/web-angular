import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilderRoutingModule } from './form-builder-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { RegistrationFormBuilderListComponent } from './registration-form-builder/registration-form-builder-list/registration-form-builder-list.component';
import { RegistrationFormStepsGeneratorComponent } from './registration-form-builder/components/registration-form-steps-generator/registration-form-steps-generator.component';
import { DndModule } from 'ngx-drag-drop';
import { FormBuilderStepsContainerComponent } from './registration-form-builder/components/form-builder-steps-container/form-builder-steps-container.component';
import { FormBuilderStepTemplateComponent } from './registration-form-builder/components/form-builder-steps-container/form-builder-step-template/form-builder-step-template.component';
import { FormBuilderAvailableInputsListComponent } from './registration-form-builder/components/form-builder-available-inputs-list/form-builder-available-inputs-list.component';
import { CompositeFieldBuilderSubmitFormComponent } from './fields-builder/composite-field-builder-submit-form/composite-field-builder-submit-form.component';
import { RegistrationFormBuilderSubmitFormComponent } from './registration-form-builder/registration-form-builder-submit-form/registration-form-builder-submit-form.component';
import { NgbNavModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { RegistrationFormSettingsModalComponent } from './registration-form-builder/components/registration-form-settings-modal/registration-form-settings-modal.component';
import { JobSeekerFieldsListComponent } from './fields-builder/job-seeker-fields-list/job-seeker-fields-list.component';
import { RegistrationFormCategoriesListComponent } from './registration-form-categories/components/registration-form-categories-list/registration-form-categories-list.component';
import { RegistrationFormCategoryModalComponent } from './registration-form-categories/components/registration-form-category-modal/registration-form-category-modal.component';

@NgModule({
	declarations: [
		RegistrationFormBuilderListComponent,
		RegistrationFormStepsGeneratorComponent,
		RegistrationFormBuilderSubmitFormComponent,
		FormBuilderStepsContainerComponent,
		FormBuilderStepTemplateComponent,
		FormBuilderAvailableInputsListComponent,
		CompositeFieldBuilderSubmitFormComponent,
		RegistrationFormSettingsModalComponent,
		JobSeekerFieldsListComponent,
		RegistrationFormCategoriesListComponent,
		RegistrationFormCategoryModalComponent,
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
	exports: [RegistrationFormStepsGeneratorComponent],
})
export class FormBuilderModule {}
