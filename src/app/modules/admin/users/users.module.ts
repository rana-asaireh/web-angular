import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserDetailComponent } from './user-detail/user-detail.component';
import { UsersListComponent } from './users-list/users-list.component';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { UsersComponent } from './users.component';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
	declarations: [UsersComponent, UsersListComponent, UserDetailComponent],
	imports: [CommonModule, BrowserModule, RouterModule, SharedModule],
})
export class UsersModule {}
