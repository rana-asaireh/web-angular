import { Component, Input, OnChanges } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { TranslateService } from '@ngx-translate/core';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { yearMonthDay } from '@shared/utilities/dates';
import { apiPaths } from '@shared/api-paths';
import { downloadFile, isVideo, viewFile } from '@shared/utilities/download-file';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
	selector: 'hyr-extended-fields-items',
	templateUrl: './extended-fields-items.component.html',
	styleUrls: ['./extended-fields-items.component.scss'],
})
export class ExtendedFieldsItemsComponent implements OnChanges {
	@Input() extendedFields: DynamicInput[] = [];
	@Input() field: any;
	currentLang = this.translateService.currentLang.toUpperCase();
	inputBuilderTypes = INPUT_BUILDER_TYPES;

	constructor(private translateService: TranslateService, private router: Router, private route: ActivatedRoute) {}

	ngOnChanges(): void {
		this.extendedFields?.forEach((extendedField: DynamicInput) => {
			if (this.field && this.field[extendedField.key]?.year) {
				const formattedDate = new LocalizedDatePipe(this.translateService);
				this.field[extendedField.key] = formattedDate.transform(yearMonthDay(this.field[extendedField.key]));
			} else if (this.field && this.field[extendedField.key]?._id) {
				this.field[extendedField.key] = this.field[extendedField.key].translations?.[
					this.currentLang
				]?.job_seeker;
			}
		});
	}

	getCustomFieldFile(file: string): string {
		return apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(file));
	}

	downloadFile(fileKey: string): void {
		if (!isVideo(fileKey)) {
			viewFile(this.getCustomFieldFile(fileKey), fileKey, this.route, this.router);
		} else {
			downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileKey)));
		}
	}

	isImage(file: string): boolean {
		return (
			file?.slice(-4) === 'jpeg' ||
			file?.slice(-3) === 'jpg' ||
			file?.slice(-3) === 'png' ||
			file?.slice(-3) === 'gif'
		);
	}
}
