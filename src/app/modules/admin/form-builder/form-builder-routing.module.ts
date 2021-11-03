import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { RegistrationFormBuilderListComponent } from './registration-form-builder-list/registration-form-builder-list.component';
import { GenerateRegistrationFormComponent } from './generate-registration-form/generate-registration-form.component';

// TODO :: update guards
const routes: Routes = [
	{ path: '', component: RegistrationFormBuilderListComponent },
	{ path: 'update/:id', component: GenerateRegistrationFormComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class FormBuilderRoutingModule {}
