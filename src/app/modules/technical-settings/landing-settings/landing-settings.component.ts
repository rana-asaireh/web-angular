import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { LandingService } from '../../landing-page/services/landing.service';

@Component({
	selector: 'hyr-landing-settings',
	templateUrl: './landing-settings.component.html',
	styleUrls: ['./landing-settings.component.scss'],
})
export class LandingSettingsComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	landingTemplate = new TextArea({
		key: 'landing_template',
		value: '',
		label: 'landing.landing_template',
		placeholder: 'landing.landing_template',
		config: {
			rows: 20,
		},
	});

	constructor(private inputGeneratorService: InputsGeneratorService, private landingService: LandingService) {}

	ngOnInit(): void {
		this.formGroup = this.inputGeneratorService.generateFormGroup([this.landingTemplate]);
		this.landingService.getActiveLanding().subscribe((data: any) => {
			this.formGroup.patchValue({ landing_template: data });
		});
	}

	formSubmitted(): void {
		console.log(this.formGroup);
		this.landingService.updateLandingPage(this.formGroup.value.landing_template).subscribe(() => {
			console.log('updated successfully');
		});
	}
}
