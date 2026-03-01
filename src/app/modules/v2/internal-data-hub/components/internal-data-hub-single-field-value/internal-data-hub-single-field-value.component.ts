import { Component, Input, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { InternalDataHubFieldView } from '@shared/models/internal-data-hub.model';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { getCurrentLanguage } from '@shared/utilities/helpers';

@Component({
	selector: 'hyr-internal-data-hub-single-field-value',
	templateUrl: './internal-data-hub-single-field-value.component.html',
	styleUrls: ['./internal-data-hub-single-field-value.component.scss'],
})
export class InternalDataHubSingleFieldValueComponent implements OnInit {
	@Input() InternalDataHubFieldView!: InternalDataHubFieldView;
	@Input() internalDataHubFieldsValue!: any;
	INPUT_BUILDER_TYPES = INPUT_BUILDER_TYPES;
	fieldValue = '';
	translationPrefix = '';
	currentLanguage = getCurrentLanguage();
	fileUrl = '';

	constructor(private getFieldTranslation: getFieldTranslationPipe) {}

	ngOnInit(): void {
		this.initializeValues();
	}

	initializeValues(): void {
		this.translationPrefix = this.InternalDataHubFieldView?.translationsPrefix
			? `${this.InternalDataHubFieldView?.translationsPrefix}.`
			: '';
		let value = this.internalDataHubFieldsValue[this.InternalDataHubFieldView.key];
		if (
			[INPUT_BUILDER_TYPES.DROPDOWN_LIST, INPUT_BUILDER_TYPES.DROPDOWN_VALUES].includes(
				this.InternalDataHubFieldView.type,
			)
		) {
			value =
				this.getFieldTranslation.transform(value, 'job_seeker') ||
				this.getFieldTranslation.transform(value, 'name');
		}
		this.fieldValue = value;

		if (this.InternalDataHubFieldView.type === INPUT_BUILDER_TYPES.UPLOAD) {
			this.fileUrl = apiPaths.files.downloadFile({ fileKey: value, lang: this.currentLanguage });
		}
	}
}
