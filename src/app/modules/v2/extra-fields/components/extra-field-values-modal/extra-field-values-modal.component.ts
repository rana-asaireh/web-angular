import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { DEFAULT_DATE_FORMAT } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ExtraField, ExtraFieldValue } from '@shared/models/extra-field.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';

@Component({
	selector: 'hyr-extra-field-values-modal',
	templateUrl: './extra-field-values-modal.component.html',
	styleUrls: ['./extra-field-values-modal.component.scss'],
})
export class ExtraFieldValuesModalComponent implements OnInit {
	@Input() extraFieldValues: ExtraFieldValue[] = [];
	@Input() title!: string;
	modalSchema!: ModalWrapper;
	parsedValues: { label: string; value: string }[] = [];
	localizedDate = new LocalizedDatePipe(this.translateService);

	constructor(private translateService: TranslateService) {}

	ngOnInit(): void {
		this.modalSchema = {
			title: this.title,
			type: 'danger',
			isCloseButtonShown: true,
			isSubmitButtonShown: false,
			withPadding: false,
			isHeaderWithBorder: true,
		};
		this.prepareValues();
	}

	prepareValues(): void {
		console.log('Preparing');
		this.extraFieldValues.forEach(field => {
			this.parsedValues.push({
				label: field.input.label,
				value: this.parseFieldValue(field.input),
			});
		});
	}

	parseFieldValue(field: ExtraField): string {
		if (!field.value) {
			return this.translateService.instant('job_seeker.empty_section');
		}

		let value = '';
		switch (field.type) {
			case INPUT_BUILDER_TYPES.TEXT_INPUT:
			case INPUT_BUILDER_TYPES.FREE_TEXT:
			case INPUT_BUILDER_TYPES.PHONE:
				value = field.value;
				break;
			case INPUT_BUILDER_TYPES.DROPDOWN_LIST:
			case INPUT_BUILDER_TYPES.DROPDOWN_VALUES:
				value = (Array.isArray(field.value) ? field.value : [field.value])
					.map(dropdown => dropdown.job_seeker)
					.join(',');
				break;
			case INPUT_BUILDER_TYPES.DATE:
				value = this.localizedDate.transform(field.value, DEFAULT_DATE_FORMAT) + '';
				break;
			case INPUT_BUILDER_TYPES.UPLOAD:
				return `<a href='${apiPaths.files.getFile.replace('{file_key}', field.value)}' target='_blank'>${
					field.value
				}</a>`;
			default:
				value = field.value;
				break;
		}

		if (field.comment) {
			value += ' - ' + field.comment;
		}

		return value;
	}
}
