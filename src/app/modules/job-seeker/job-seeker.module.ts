import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '../../shared/shared.module';
import { JobSeekerRoutingModule } from './job-seeker-routing.module';
import { CompleteRegistrationFormComponent } from './complete-registration-form/complete-registration-form.component';
import { LanguagesFormComponent } from './complete-registration-form/complete-registration-components/languages-form/languages-form.component';
import { SkillsFormComponent } from './complete-registration-form/complete-registration-components/skills-form/skills-form.component';
import { WorkExperiencesFormComponent } from './complete-registration-form/complete-registration-components/work-experiences-form/work-experiences-form.component';
import { EducationsFormComponent } from './complete-registration-form/complete-registration-components/educations-form/educations-form.component';

@NgModule({
	declarations: [
		CompleteRegistrationFormComponent,
		LanguagesFormComponent,
		SkillsFormComponent,
		WorkExperiencesFormComponent,
		EducationsFormComponent,
	],
	imports: [CommonModule, JobSeekerRoutingModule, SharedModule],
})
export class JobSeekerModule {}
