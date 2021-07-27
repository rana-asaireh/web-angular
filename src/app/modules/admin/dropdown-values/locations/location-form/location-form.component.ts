import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-location-form',
	templateUrl: './location-form.component.html',
	styleUrls: ['./location-form.component.scss'],
})
export class LocationFormComponent implements OnInit {
	formGroup = new FormGroup({});
	locationName = new TextBox({
		key: 'locationName',
		label: 'settings.dropdown_values.locations.location_name',
		placeholder: '',
		validation: { required: true },
	});

	constructor(public modal: NgbActiveModal, private inputGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.formGroup.addControl('locationName', this.inputGeneratorService.generateFormControl(this.locationName));
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.modal.close();
		}
	}
}
