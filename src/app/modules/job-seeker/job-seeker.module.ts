import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { JobSeekerRoutingModule } from './job-seeker-routing.module';
import { RegistrationFormComponent } from './registration-form/registration-form.component';

@NgModule({
	declarations: [RegistrationFormComponent],
	imports: [CommonModule, JobSeekerRoutingModule],
})
export class JobSeekerModule {}
