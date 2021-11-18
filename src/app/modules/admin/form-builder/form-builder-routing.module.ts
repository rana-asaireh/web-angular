import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { RegistrationFormBuilderListComponent } from './registration-form-builder-list/registration-form-builder-list.component';
import { FieldsBuilderComponent } from './fields-builder/fields-builder.component';
import { RegistrationFormBuilderComponent } from './registration-form-builder/registration-form-builder.component';

// TODO :: update guards
const routes: Routes = [
	{ path: '', component: RegistrationFormBuilderListComponent },
	{ path: 'create', component: RegistrationFormBuilderComponent },
	{ path: 'update/:id', component: RegistrationFormBuilderComponent },
	{ path: 'fields-builder', component: FieldsBuilderComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class FormBuilderRoutingModule {}
