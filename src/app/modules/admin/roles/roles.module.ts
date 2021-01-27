import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { RolesListComponent } from './roles-list/roles-list.component';
import { RolesComponent } from './roles.component';

@NgModule({
	declarations: [RolesListComponent, RolesComponent],
	imports: [CommonModule, RouterModule, SharedModule, ReactiveFormsModule],
})

export class RolesModule { }


