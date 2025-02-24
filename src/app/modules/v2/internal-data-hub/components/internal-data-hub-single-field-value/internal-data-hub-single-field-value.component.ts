import { Component, Input, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { InternalDataHubFieldView } from '@shared/models/internal-data-hub.model';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';

@Component({
	selector: 'hyr-internal-data-hub-single-field-value',
	templateUrl: './internal-data-hub-single-field-value.component.html',
	styleUrls: ['./internal-data-hub-single-field-value.component.scss'],
})
export class InternalDataHubSingleFieldValueComponent implements OnInit {
	@Input() InternalDataHubFieldView!: InternalDataHubFieldView;
	@Input() internalDataHubFieldsValue!: any;
	INPUT_BUILDER_TYPES = INPUT_BUILDER_TYPES;
	apiPaths = apiPaths;
	fieldValue = '';
	translationPrefix = '';

	constructor(private getFieldTranslation: getFieldTranslationPipe) {}

	ngOnInit(): void {
		this.initializeValues();
		if (
			[INPUT_BUILDER_TYPES.DROPDOWN_LIST, INPUT_BUILDER_TYPES.DROPDOWN_VALUES].includes(
				this.InternalDataHubFieldView.type,
			)
		) {
			this.modifyFieldValue();
		}
	}

	initializeValues(): void {
		this.fieldValue = this.internalDataHubFieldsValue[this.InternalDataHubFieldView.key];
		this.translationPrefix = this.InternalDataHubFieldView?.translationsPrefix
			? `${this.InternalDataHubFieldView?.translationsPrefix}.`
			: '';
	}

	modifyFieldValue(): void {
		if (
			[INPUT_BUILDER_TYPES.DROPDOWN_LIST, INPUT_BUILDER_TYPES.DROPDOWN_VALUES].includes(
				this.InternalDataHubFieldView.type,
			)
		) {
			const translatedValue = this.getFieldTranslation.transform(this.fieldValue, 'job_seeker');
			this.fieldValue = translatedValue || this.getFieldTranslation.transform(this.fieldValue, 'name');
		}
	}
}
