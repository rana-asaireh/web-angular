import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { InternalDatabaseRoutingModule } from './internal-data-hub-routing.module';
import { SharedModule } from '@shared/shared.module';
import { InternalDataHubViewSectionComponent } from './components/internal-data-hub-view-section/internal-data-hub-view-section.component';
import { GetVisibleValidValues } from './pipes/has-visible-valid-values.pipe';
import { InternalDataHubSingleFieldValueFormCompositeComponent } from './components/internal-data-hub-single-field-value-form-composite/internal-data-hub-single-field-value-form-composite.component';
import { InternalDataHubSingleFieldValueComponent } from './components/internal-data-hub-single-field-value/internal-data-hub-single-field-value.component';
import { InternalDataHubBuilderComponent } from './components/internal-data-hub-builder/internal-data-hub-builder.component';
import { InternalDataHubCollapseBarComponent } from './components/internal-data-hub-collapse-bar/internal-data-hub-collapse-bar.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

@NgModule({
	declarations: [
		InternalDataHubBuilderComponent,
		InternalDataHubViewSectionComponent,
		GetVisibleValidValues,
		InternalDataHubSingleFieldValueComponent,
		InternalDataHubSingleFieldValueFormCompositeComponent,
		InternalDataHubCollapseBarComponent,
	],
	imports: [CommonModule, SharedModule, NgbModule, InternalDatabaseRoutingModule],
	exports: [InternalDataHubViewSectionComponent, InternalDataHubCollapseBarComponent],
})
export class InternalDataHubModule {}
