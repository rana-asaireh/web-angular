import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { LocationGetModel } from '@shared/models/locations.model';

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

	constructor(public modal: NgbActiveModal, private inputGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.formGroup.addControl('name', this.inputGeneratorService.generateFormControl(this.name));
		this.formGroup.addControl('address', this.inputGeneratorService.generateFormControl(this.address));
		if (this.locationInformation) {
			this.formGroup.patchValue({
				name: this.locationInformation.name,
				address: this.locationInformation.address,
			});
		}
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.modal.close(this.formGroup.value);
		}
	}
}
