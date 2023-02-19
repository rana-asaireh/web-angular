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
import { UsersItemRoleComponent } from './users-role-item/users-item-role.component';

@NgModule({
	declarations: [
		UsersComponent,
		UsersListComponent,
		UserModalComponent,
		UserItemComponent,
		UserItemDetailsComponent,
		UsersItemRoleComponent,
	],
	imports: [CommonModule, NgbModule, UsersRoutingModule, SharedModule, SearchV2Module, ReactiveFormsModule],
})
export class UsersModule {}
