import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CompleteRegistrationFormComponent } from './complete-registration-form/complete-registration-form.component';

const routes: Routes = [{ path: '', component: CompleteRegistrationFormComponent }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobSeekerRoutingModule {}
