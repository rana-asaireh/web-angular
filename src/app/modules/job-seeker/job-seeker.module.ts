import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '@shared/shared.module';
import { JobSeekerRoutingModule } from './job-seeker-routing.module';
import { CompleteRegistrationFormComponent } from './complete-registration-form/complete-registration-form.component';
import { LanguagesFormComponent } from './complete-registration-form/profile-forms-components/languages-form/languages-form.component';
import { SkillsFormComponent } from './complete-registration-form/profile-forms-components/skills-form/skills-form.component';
import { WorkExperiencesFormComponent } from './complete-registration-form/profile-forms-components/work-experiences-form/work-experiences-form.component';
import { EducationsFormComponent } from './complete-registration-form/profile-forms-components/educations-form/educations-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { SingleProfileFieldComponent } from './complete-registration-form/profile-forms-components/personal-information-form/single-profile-field/single-profile-field.component';
import { ProfessionalExperienceFormComponent } from './complete-registration-form/profile-forms-components/professional-experience-form/professional-experience-form.component';
import { DrivingLicenseFormComponent } from './complete-registration-form/profile-forms-components/driving-license-form/driving-license-form.component';
import { PreviousEmployeeFormComponent } from './complete-registration-form/profile-forms-components/previous-employee-form/previous-employee-form.component';
import { PersonalInformationFormComponent } from './complete-registration-form/profile-forms-components/personal-information-form/personal-information-form.component';
import { HighestEducationFormComponent } from './complete-registration-form/profile-forms-components/highest-education-form/highest-education-form.component';
import { VisualInformationFormComponent } from './complete-registration-form/profile-forms-components/visual-information-form/visual-information-form.component';
import { NgbNavModule } from '@ng-bootstrap/ng-bootstrap';

@NgModule({
	declarations: [
		CompleteRegistrationFormComponent,
		LanguagesFormComponent,
		SkillsFormComponent,
		WorkExperiencesFormComponent,
		EducationsFormComponent,
		SingleProfileFieldComponent,
		ProfessionalExperienceFormComponent,
		DrivingLicenseFormComponent,
		PreviousEmployeeFormComponent,
		PersonalInformationFormComponent,
		HighestEducationFormComponent,
		VisualInformationFormComponent,
	],
	imports: [CommonModule, JobSeekerRoutingModule, SharedModule, ReactiveFormsModule, NgbNavModule],
})
export class JobSeekerModule {}
