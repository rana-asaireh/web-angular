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

@NgModule({
	declarations: [UsersComponent, UsersListComponent, UserModalComponent, UserItemComponent],
	imports: [CommonModule, SharedModule, ReactiveFormsModule, UsersRoutingModule, NgbModule],
})
export class UsersModule {}
