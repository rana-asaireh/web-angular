import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { InternalDatabaseRoutingModule } from './internal-database-routing.module';
import { InternalDatabaseListComponent } from './internal-database-list/internal-database-list.component';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
	declarations: [InternalDatabaseListComponent],
	imports: [CommonModule, InternalDatabaseRoutingModule, SharedModule, ReactiveFormsModule],
})
export class InternalDatabaseModule {}
