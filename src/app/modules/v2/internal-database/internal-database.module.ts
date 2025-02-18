import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { InternalDatabaseRoutingModule } from './internal-database-routing.module';
import { InternalDatabaseBuilderComponent } from './components/internal-database-builder/internal-database-builder.component';
import { SharedModule } from '@shared/shared.module';
import { InternalDatabaseViewSectionComponent } from './components/internal-database-view-section/internal-database-view-section.component';
import { GetVisibleValidValues } from './pipes/has-visible-valid-values.pipe';
import { InternalDatabaseSingleFieldValueComponent } from './components/internal-database-single-field-value/internal-database-single-field-value.component';
import { InternalDatabaseSingleFieldValueFormCompositeComponent } from './components/internal-database-single-field-value-form-composite/internal-database-single-field-value-form-composite.component';

@NgModule({
	declarations: [
		InternalDatabaseBuilderComponent,
		InternalDatabaseViewSectionComponent,
		GetVisibleValidValues,
		InternalDatabaseSingleFieldValueComponent,
		InternalDatabaseSingleFieldValueFormCompositeComponent,
	],
	imports: [CommonModule, SharedModule, InternalDatabaseRoutingModule],
	exports: [InternalDatabaseViewSectionComponent],
})
export class InternalDatabaseModule {}
