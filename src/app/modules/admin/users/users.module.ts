import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserDetailComponent } from './user-detail/user-detail.component';
import { UsersListComponent } from './users-list/users-list.component';

@NgModule({
    declarations: [UsersListComponent, UserDetailComponent],
    imports: [CommonModule],
})
export class UsersModule {}
