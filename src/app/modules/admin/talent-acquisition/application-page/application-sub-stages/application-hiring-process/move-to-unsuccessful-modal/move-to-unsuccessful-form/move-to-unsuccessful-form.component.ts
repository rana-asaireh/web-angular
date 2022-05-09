import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { ALL_OPTIONS_ID, CAUSED_BY, INPUT_BUILDER_TYPES, REJECTION_REASON } from '@shared/constants';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-move-to-unsuccessful-form',
	templateUrl: './move-to-unsuccessful-form.component.html',
	styleUrls: ['./move-to-unsuccessful-form.component.scss'],
})
export class MoveToUnsuccessfulFormComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	ALL_OPTIONS_ID = ALL_OPTIONS_ID;
	reason: DynamicInput = {
		key: 'reason',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		label: 'talent_acquisition.reason',
		validations: {
			exists: true,
		},
	};
	causedBy: DynamicInput = {
		label: 'talent_acquisition.caused_by',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		key: 'caused_by',
		config: {
			radioListClasses: 'flex-row',
		},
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
	};

	constructor(private translateService: TranslateService, private ref: ChangeDetectorRef) {}

	ngOnInit(): void {
		this.ref.detectChanges();
		this.formGroup.patchValue({
			[this.causedBy.key]: CAUSED_BY.APPLICANT,
		});
	}

	rejectionReasonChanged(): void {
		if (this.formGroup.value.rejection_reason !== ALL_OPTIONS_ID) {
			this.formGroup.removeControl(this.reason.key);
		}
	}
}
