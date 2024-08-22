import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { RegistrationFormBuilderListComponent } from './registration-form-builder/registration-form-builder-list/registration-form-builder-list.component';
import { RegistrationFormBuilderSubmitFormComponent } from './registration-form-builder/registration-form-builder-submit-form/registration-form-builder-submit-form.component';
import { JobSeekerFieldsListComponent } from './fields-builder/job-seeker-fields-list/job-seeker-fields-list.component';
import { CompositeFieldBuilderSubmitFormComponent } from './fields-builder/composite-field-builder-submit-form/composite-field-builder-submit-form.component';
import { CreateGuard } from './registration-form-builder/guards/create.guard';
import { UpdateGuard } from './registration-form-builder/guards/update.guard';
import { ListRegistrationFieldGuard } from './fields-builder/guards/list-registration-field.guard';
import { CreateRegistrationFieldGuard } from './fields-builder/guards/create-registration-field.guard';
import { UpdateRegistrationFieldGuard } from './fields-builder/guards/update-registration-field.guard';
import { RegistrationFormCategoriesListComponent } from './registration-form-categories/components/registration-form-categories-list/registration-form-categories-list.component';
import { IsSystemUserGuard } from '../guards/is-system-user.guard';

const routes: Routes = [
	{ path: 'registration-form', component: RegistrationFormBuilderListComponent },
	{
		path: 'registration-form/create',
		component: RegistrationFormBuilderSubmitFormComponent,
		canActivate: [CreateGuard],
	},
	{
		path: 'registration-form/update/:id',
		component: RegistrationFormBuilderSubmitFormComponent,
		canActivate: [UpdateGuard],
	},
	{ path: 'fields-builder', component: JobSeekerFieldsListComponent, canActivate: [ListRegistrationFieldGuard] },
	{
		path: 'fields-builder/create',
		component: CompositeFieldBuilderSubmitFormComponent,
		canActivate: [CreateRegistrationFieldGuard],
	},
	{
		path: 'fields-builder/update/:id',
		component: CompositeFieldBuilderSubmitFormComponent,
		canActivate: [UpdateRegistrationFieldGuard],
	},
	{
		path: 'categories',
		canActivate: [IsSystemUserGuard],
		component: RegistrationFormCategoriesListComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class FormBuilderRoutingModule {}
