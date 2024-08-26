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
import { DelegateFormComponent } from './delegate-form/delegate-form.component';
import { DelegateFormModalComponent } from './delegate-form-modal/delegate-form-modal.component';
import { RolesChipsTagsListModalComponent } from './users-item/roles-chips-tags-list-modal/roles-chips-tags-list-modal.component';

@NgModule({
	declarations: [
		UsersComponent,
		UsersListComponent,
		UserModalComponent,
		UserItemComponent,
		UserItemDetailsComponent,
		DelegateFormComponent,
		DelegateFormModalComponent,
		RolesChipsTagsListModalComponent,
	],
	imports: [CommonModule, NgbModule, UsersRoutingModule, SharedModule, SearchV2Module, ReactiveFormsModule],
})
export class UsersModule {}
