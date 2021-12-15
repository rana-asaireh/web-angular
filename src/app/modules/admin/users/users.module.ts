import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { UserDetailComponent } from './user-detail/user-detail.component';
import { UsersListComponent } from './users-list/users-list.component';
import { UsersComponent } from './users.component';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { UsersRoutingModule } from './users-routing.module';

@NgModule({
	declarations: [UsersComponent, UsersListComponent, UserDetailComponent],
	imports: [CommonModule, SharedModule, ReactiveFormsModule, UsersRoutingModule, NgbModule],
})
export class UsersModule {}
