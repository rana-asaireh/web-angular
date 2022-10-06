import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { InputBase } from '../../input-base';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { apiPaths } from '@shared/api-paths';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { isNotNullable } from '@shared/utilities/object';

@Component({
	selector: 'hyr-checkbox',
	templateUrl: './checkbox.component.html',
	styleUrls: ['./checkbox.component.scss'],
})
export class CheckboxComponent implements OnInit, OnChanges {
	@Input() input: InputBase<boolean>;
	@Input() form: FormGroup = new FormGroup({});
	@Output() inputUpdated = new EventEmitter<any>();
	@Input() controlName: any;
	@Input() fGroupName = '';
	imageLoadError = false;
	apiPaths = apiPaths;
	selectedCheckboxes: string[] = [];
	encodeURIComponent = encodeURIComponent;
	websiteSettings!: WebsiteSettings;

	constructor(private websiteSettingsService: WebsiteSettingsService) {
		this.input = {
			value: true,
			controlType: '',
			key: '',
			label: '',
			placeholder: '',
			validation: {},
			type: '',
			options: [],
			config: {},
		};
	}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((website: WebsiteSettings) => {
			this.websiteSettings = website;
		});
	}

	ngOnChanges(): void {
		// preselect checkboxes for related checkboxes
		if (this.input.config?.checkedValues) {
			this.selectedCheckboxes = [...this.input.config?.checkedValues];
			const checkBoxesArray: FormArray = this.form.get(this.input.key) as FormArray;
			if (Array.isArray(checkBoxesArray.value)) {
				checkBoxesArray?.clear();
			}
			this.selectedCheckboxes.forEach(selectedCheckbox => {
				checkBoxesArray.push(new FormControl(selectedCheckbox));
			});
		}
	}

	inputChanged(targetValue: string = ''): void {
		// this.form.controls['name'] will be available for dynamic array of groups of checkboxes
		this.inputUpdated.emit({
			input: this.input,
			control: this.form.controls[this.input.key] ? this.form.controls[this.input.key] : this.form.controls.name,
			targetValue,
		});
	}

	// in case set of related checkboxes , we need to handle Form Array
	onCheckboxChange(e: any): void {
		const checkBoxesArray: FormArray = this.form.get(this.input.key) as FormArray;

		if (e.target.checked) {
			checkBoxesArray.push(new FormControl(e.target.value));
		} else {
			let i = 0;
			checkBoxesArray.controls.forEach((item: any) => {
				if (item.value === e.target.value) {
					checkBoxesArray.removeAt(i);
					return;
				}
				i++;
			});
		}

		this.inputChanged(e.target.value);
	}

	createNgIfStatement(checkbox: any): boolean {
		if (checkbox.websiteSettingKey) {
			const key = this.websiteSettings?.[checkbox.websiteSettingKey];
			if (isNotNullable(key) && checkbox?.websiteSettingKey) {
				return key;
			}
		}
		return true;
	}
}
