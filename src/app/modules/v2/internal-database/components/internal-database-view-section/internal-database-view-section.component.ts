import { Component, Input } from '@angular/core';
import { InternalDatabaseFormFetcherService } from '../../services/internal-database-form-fetcher.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-internal-database-view-section',
	templateUrl: './internal-database-view-section.component.html',
	styleUrls: ['./internal-database-view-section.component.scss'],
})
export class InternalDatabaseViewSectionComponent {
	@Input() internalDatabaseFieldsValue: any;
	@Input() isProfile = false;
	INPUT_BUILDER_TYPES = INPUT_BUILDER_TYPES;
	apiPaths = apiPaths;

	constructor(public internalDatabaseService: InternalDatabaseFormFetcherService) {}
}
