import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { InternalDatabaseRoutingModule } from './internal-database-routing.module';
import { InternalDatabaseBuilderComponent } from './components/internal-database-builder/internal-database-builder.component';
import { SharedModule } from '@shared/shared.module';

@NgModule({
	declarations: [InternalDatabaseBuilderComponent],
	imports: [CommonModule, SharedModule, InternalDatabaseRoutingModule],
})
export class InternalDatabaseModule {}
