import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '../../shared/shared.module';
import { JobSeekerRoutingModule } from './job-seeker-routing.module';
import { CompleteRegistrationFormComponent } from './complete-registration-form/complete-registration-form.component';
import { LanguagesFormComponent } from './complete-registration-form/complete-registration-components/languages-form/languages-form.component';
import { SkillsFormComponent } from './complete-registration-form/complete-registration-components/skills-form/skills-form.component';
import { WorkExperiencesFormComponent } from './complete-registration-form/complete-registration-components/work-experiences-form/work-experiences-form.component';
import { EducationsFormComponent } from './complete-registration-form/complete-registration-components/educations-form/educations-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { SingleRegistrationFieldComponent } from './complete-registration-form/complete-registration-components/single-fields-form/single-registration-field/single-registration-field.component';
import { ProfessionalExperienceFormComponent } from './complete-registration-form/complete-registration-components/professional-experience-form/professional-experience-form.component';
import { DrivingLicenseFormComponent } from './complete-registration-form/complete-registration-components/driving-license-form/driving-license-form.component';
import { PreviousEmployeeFormComponent } from './complete-registration-form/complete-registration-components/previous-employee-form/previous-employee-form.component';
import { SingleFieldsFormComponent } from './complete-registration-form/complete-registration-components/single-fields-form/single-fields-form.component';

@NgModule({
	declarations: [
		CompleteRegistrationFormComponent,
		LanguagesFormComponent,
		SkillsFormComponent,
		WorkExperiencesFormComponent,
		EducationsFormComponent,
		SingleRegistrationFieldComponent,
		ProfessionalExperienceFormComponent,
		DrivingLicenseFormComponent,
		PreviousEmployeeFormComponent,
		SingleFieldsFormComponent,
	],
	imports: [CommonModule, JobSeekerRoutingModule, SharedModule, ReactiveFormsModule],
})
export class JobSeekerModule {}
