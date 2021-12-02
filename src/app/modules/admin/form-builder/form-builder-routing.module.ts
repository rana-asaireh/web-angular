import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { RegistrationFormBuilderListComponent } from './registration-form-builder/registration-form-builder-list/registration-form-builder-list.component';
import { RegistrationFormBuilderSubmitFormComponent } from './registration-form-builder/registration-form-builder-submit-form/registration-form-builder-submit-form.component';
import { JobSeekerFieldsListComponent } from './fields-builder/job-seeker-fields-list/job-seeker-fields-list.component';
import { CompositeFieldBuilderSubmitFormComponent } from './fields-builder/composite-field-builder-submit-form/composite-field-builder-submit-form.component';

// TODO :: update guards
const routes: Routes = [
	{ path: '', component: RegistrationFormBuilderListComponent },
	{ path: 'create', component: RegistrationFormBuilderSubmitFormComponent },
	{ path: 'update/:id', component: RegistrationFormBuilderSubmitFormComponent },
	{ path: 'fields-builder', component: JobSeekerFieldsListComponent },
	{ path: 'fields-builder/create', component: CompositeFieldBuilderSubmitFormComponent },
	{ path: 'fields-builder/update/:id', component: CompositeFieldBuilderSubmitFormComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class FormBuilderRoutingModule {}
