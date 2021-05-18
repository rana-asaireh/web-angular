import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { RolesListComponent } from './roles-list/roles-list.component';
import { RolesComponent } from './roles.component';
import { RolesSubmitComponent } from './roles-submit/roles-submit.component';
import { RolesSubmitFormComponent } from './roles-submit/roles-submit-form/roles-submit-form.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { PermissionsListComponent } from './roles-submit/permissions-list/permissions-list.component';
import { RolesRoutingModule } from './roles-routing.module';
@NgModule({
	declarations: [
		RolesListComponent,
		RolesComponent,
		RolesSubmitComponent,
		RolesSubmitFormComponent,
		PermissionsListComponent,
	],
	imports: [CommonModule, RouterModule, SharedModule, ReactiveFormsModule, NgbModule, RolesRoutingModule],
})
export class RolesModule {}
