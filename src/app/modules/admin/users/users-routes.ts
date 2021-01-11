import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { UserDetailComponent } from './user-detail/user-detail.component';
import { UsersListComponent } from './users-list/users-list.component';
import { UsersComponent } from './users.component';

const routes: Routes = [
    {
        path: 'users',
        component: UsersComponent,
        children: [
            {
                path: 'users-list',
                component: UsersListComponent,
            },
            {
                path: 'user-detail',
                component: UserDetailComponent,
            },
        ],
    },
];

export default routes;
