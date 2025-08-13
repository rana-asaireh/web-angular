import { Component, Input } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ExtraFieldValue } from '@shared/models/extra-field.model';
import { FilesService } from '@shared/services/files.service';

@Component({
	selector: 'hyr-extra-field-value',
	templateUrl: './extra-field-value.component.html',
	styleUrls: ['./extra-field-value.component.scss'],
})
export class ExtraFieldValueComponent {
	@Input() extraFieldValue!: ExtraFieldValue;
	@Input() classes?: string;
	currentUserToken = '';
	INPUT_BUILDER_TYPES = INPUT_BUILDER_TYPES;
	apiPaths = apiPaths;
	pathLink = '';

	constructor(public filesService: FilesService) {}
}
