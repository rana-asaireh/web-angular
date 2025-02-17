import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { InternalDatabaseRoutingModule } from './internal-database-routing.module';
import { InternalDatabaseBuilderComponent } from './components/internal-database-builder/internal-database-builder.component';
import { SharedModule } from '@shared/shared.module';
import { InternalDatabaseViewSectionComponent } from './components/internal-database-view-section/internal-database-view-section.component';

@NgModule({
	declarations: [InternalDatabaseBuilderComponent, InternalDatabaseViewSectionComponent],
	imports: [CommonModule, SharedModule, InternalDatabaseRoutingModule],
	exports: [InternalDatabaseViewSectionComponent],
})
export class InternalDatabaseModule {}
