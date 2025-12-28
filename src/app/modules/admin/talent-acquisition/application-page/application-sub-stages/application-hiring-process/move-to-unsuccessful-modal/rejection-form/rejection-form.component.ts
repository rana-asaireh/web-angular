import { Component, Input } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES, REJECTION_REASON } from '@shared/constants/inputs';
import { CAUSED_BY } from '@shared/constants/stages';
import { FormGroup } from '@angular/forms';
import { ALL_OPTIONS_ID } from '@shared/constants/general';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-rejection-form',
	templateUrl: './rejection-form.component.html',
	styleUrls: ['./rejection-form.component.scss'],
})
export class RejectionFormComponent {
	@Input() formGroup: FormGroup = new FormGroup({});
	constructor(private translateService: TranslateService) {}
	ALL_OPTIONS_ID = ALL_OPTIONS_ID;
	reason: DynamicInput = {
		key: 'reason',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		label: 'talent_acquisition.reason_v2',
		validations: {
			exists: true,
		},
		config: {
			removeControllerOnDestroy: true,
		},
	};
	rejectedBy: DynamicInput = {
		label: 'talent_acquisition.rejected_by',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		key: 'caused_by',
		config: {
			radioListClasses: 'flex-row',
			removeControllerOnDestroy: true,
			hideTopLabel: false,
		},
		answer: [CAUSED_BY.APPLICANT],
		validations: {
			exists: true,
		},
		options: Object.values(CAUSED_BY).map((value: string) => {
			return {
				_id: value,
				option: value,
				label: this.translateService.instant(`talent_acquisition.${value}`),
			};
		}),
	};
	rejectionReason: DynamicInput = {
		key: 'rejection_reason',
		label: 'talent_acquisition.rejection_reason',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: REJECTION_REASON,
		validations: {
			exists: true,
		},
		config: {
			removeControllerOnDestroy: true,
		},
	};

	rejectionReasonChanged(): void {
		if (this.formGroup.value.rejection_reason !== ALL_OPTIONS_ID) {
			this.formGroup.removeControl(this.reason.key);
		}
	}
}
