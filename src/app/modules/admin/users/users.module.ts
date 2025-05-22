import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { UserModalComponent } from './user-modal/user-modal.component';
import { UsersListComponent } from './users-list/users-list.component';
import { UsersComponent } from './users.component';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { UsersRoutingModule } from './users-routing.module';
import { UserItemComponent } from './users-item/users-item.component';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { UserItemDetailsComponent } from './users-details/users-item-details.component';
import { RolesChipsTagsListModalComponent } from './users-item/roles-chips-tags-list-modal/roles-chips-tags-list-modal.component';
import { DelegateUserRoleFormModalComponent } from '@v2/delegation/components/delegate-user-role-form-modal/delegate-user-role-form-modal.component';
import { DelegateUserRoleFormComponent } from '@v2/delegation/components/delegate-user-role-form/delegate-user-role-form.component';
import { UsersGroupListComponent } from './users-group-list/users-group-list.component';
import { UsersGroupItemComponent } from './users-group-item/users-group-item.component';
import { UserGroupCreateModalComponent } from './user-group-create-modal/user-group-create-modal.component';

@NgModule({
	declarations: [
		UsersComponent,
		UsersListComponent,
		UserModalComponent,
		UserItemComponent,
		UserItemDetailsComponent,
		DelegateUserRoleFormComponent,
		DelegateUserRoleFormModalComponent,
		RolesChipsTagsListModalComponent,
		UsersGroupListComponent,
		UsersGroupItemComponent,
		UserGroupCreateModalComponent,
	],
	imports: [CommonModule, NgbModule, UsersRoutingModule, SharedModule, SearchV2Module, ReactiveFormsModule],
})
export class UsersModule {}
