import { Component, Input } from '@angular/core';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { apiPaths } from '@shared/api-paths';
import { InternalDataHubFormFetcherService } from '../../services/internal-data-hub-form-fetcher.service';

@Component({
	selector: 'hyr-internal-data-hub-view-section',
	templateUrl: './internal-data-hub-view-section.component.html',
	styleUrls: ['./internal-data-hub-view-section.component.scss'],
})
export class InternalDataHubViewSectionComponent {
	@Input() internalDataHubFieldsValue: any;
	@Input() isProfile = false;
	INPUT_BUILDER_TYPES = INPUT_BUILDER_TYPES;
	apiPaths = apiPaths;

	constructor(public internalDataHubFormFetcherService: InternalDataHubFormFetcherService) {}
}
