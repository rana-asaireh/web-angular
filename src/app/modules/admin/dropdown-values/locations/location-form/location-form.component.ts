import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { LocationGetModel } from '@shared/models/locations.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-location-form',
	templateUrl: './location-form.component.html',
	styleUrls: ['./location-form.component.scss'],
})
export class LocationFormComponent implements OnInit {
	@Input() locationInformation: LocationGetModel | undefined;
	formGroup = new FormGroup({});
	name = new TextBox({
		key: 'name',
		label: 'settings.dropdown_values.locations.name',
		placeholder: '',
		validation: { required: true },
	});
	address = new TextBox({
		key: 'address',
		label: 'settings.dropdown_values.locations.address',
		placeholder: '',
		validation: { required: true },
	});
	showOnMap: InputBase<boolean> = new Checkbox({
		key: 'showOnMap',
		label: 'settings.dropdown_values.locations.show_on_map',
		value: false,
		config: {
			hideTopLabel: true,
			noSpacing: true,
		},
	});
	placeToSearchFor = '/';
	editMode = false;
	modalSchema!: ModalWrapper;

	constructor(
		public modal: NgbActiveModal,
		private inputGeneratorService: InputsGeneratorService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.initForm();
		this.modalSchema = {
			title: this.editMode
				? 'settings.dropdown_values.update'
				: this.translateService.instant('settings.dropdown_values.create_new_dropdown_value', {
						dropdown_value: this.translateService.instant('settings.dropdown_values.locations.locations'),
				  }),
		};
	}

	initForm(): void {
		if (this.locationInformation) {
			this.name.value = this.locationInformation.name;
			this.address.value = this.locationInformation.address;
			this.showOnMap.value = this.locationInformation.show_on_map;
			this.placeToSearchFor = this.locationInformation.address;
			this.editMode = true;
		}
		this.formGroup.addControl('name', this.inputGeneratorService.generateFormControl(this.name));
		this.formGroup.addControl('address', this.inputGeneratorService.generateFormControl(this.address));
		this.formGroup.addControl('showOnMap', this.inputGeneratorService.generateFormControl(this.showOnMap));
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.modal.close(this.formGroup.value);
		}
	}

	searchForAddress(address: string): void {
		if (address) {
			this.placeToSearchFor = address;
		}
	}

	showOnMapUpdated(event: any): void {
		if (event.control.value) {
			this.searchForAddress(this.formGroup.value.address);
		}
	}
}
