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
	extraFieldsParser = {
		[INPUT_BUILDER_TYPES.TEXT_INPUT]: (field: ExtraField) => {
			return field.value;
		},
		[INPUT_BUILDER_TYPES.FREE_TEXT]: (field: ExtraField) => {
			return field.value;
		},
		[INPUT_BUILDER_TYPES.PHONE]: (field: ExtraField) => {
			return field.value;
		},
		[INPUT_BUILDER_TYPES.DROPDOWN_LIST]: (field: ExtraField) => this.parseDropdownValue(field),
		[INPUT_BUILDER_TYPES.DROPDOWN_VALUES]: (field: ExtraField) => this.parseDropdownValue(field),
		[INPUT_BUILDER_TYPES.DATE]: (field: ExtraField) =>
			this.localizedDate.transform(field.value, DEFAULT_DATE_FORMAT) + '',
		[INPUT_BUILDER_TYPES.UPLOAD]: (field: ExtraField) =>
			`<a href='${apiPaths.files.getFile.replace('{file_key}', field.value)}' target='_blank'>${field.value}</a>`,
	};

	constructor(private translateService: TranslateService) {}

	ngOnInit(): void {
		this.initModal();
		this.prepareValues();
	}

	initModal(): void {
		this.modalSchema = {
			title: this.title,
			type: 'danger',
			isCloseButtonShown: true,
			isSubmitButtonShown: false,
			withPadding: false,
			isHeaderWithBorder: true,
		};
	}

	prepareValues(): void {
		this.extraFieldValues.forEach(field => {
			this.parsedValues.push({
				label: field.input.label,
				value: this.parseFieldValue(field.input),
			});
		});
	}

	parseDropdownValue(field: ExtraField): string {
		return (Array.isArray(field.value) ? field.value : [field.value])
			.map(dropdown => dropdown.job_seeker)
			.join(',');
	}

	parseFieldValue(field: ExtraField): string {
		if (!field.value) {
			return this.translateService.instant('job_seeker.empty_section');
		}

		let value = this.extraFieldsParser[field.type] ? this.extraFieldsParser[field.type](field) : field.value;

		if (field.comment) {
			value += ' - ' + field.comment;
		}

		return value;
	}
}
