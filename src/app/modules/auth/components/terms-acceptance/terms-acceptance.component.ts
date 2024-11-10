import {
	Component,
	Input,
	Output,
	EventEmitter,
	TemplateRef,
	ViewChild,
	ChangeDetectorRef,
	AfterViewInit,
} from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-terms-acceptance',
	templateUrl: './terms-acceptance.component.html',
	styleUrls: ['./terms-acceptance.component.scss'],
})
export class TermsAcceptanceComponent implements AfterViewInit {
	@Input() form!: FormGroup;
	@Output() checkboxUpdated = new EventEmitter();
	@ViewChild('CheckboxLabelTemplate') CheckboxLabelTemplateRef!: TemplateRef<any>;
	acceptDataCollectionCheckbox: DynamicInput = {
		key: 'acceptDataCollection',
		label: 'signup.i_agree_to_the_use_of_my_information_full_sentence',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: { hideTopLabel: true, showRequiredValidation: true },
		validations: { exists: true },
	};

	agreeOfPrivacyPolicyCheckbox: DynamicInput = {
		key: 'agreeOfPrivacyPolicy',
		label: '',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: { hideTopLabel: true, labelTemplate: this.CheckboxLabelTemplateRef, showRequiredValidation: true },
		validations: { exists: true },
	};

	constructor(private ref: ChangeDetectorRef) {}

	ngAfterViewInit(): void {
		this.configurePrivacyPolicyCheckbox();
	}

	configurePrivacyPolicyCheckbox(): void {
		if (this.agreeOfPrivacyPolicyCheckbox.config) {
			this.agreeOfPrivacyPolicyCheckbox.config.labelTemplate = this.CheckboxLabelTemplateRef;
			this.agreeOfPrivacyPolicyCheckbox = { ...this.agreeOfPrivacyPolicyCheckbox };
			this.ref.detectChanges();
		}
	}

	checkAcceptTermsValue(event: { event: { control: FormControl } }): void {
		if (!event.event.control.value) {
			event.event.control.patchValue(undefined);
		}
	}
}
