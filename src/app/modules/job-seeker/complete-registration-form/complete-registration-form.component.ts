import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CompleteRegistrationFormService } from './services/complete-registration-form.service';
import { Step } from '../../../shared/models/wizard-step.model';

@Component({
	selector: 'hyr-complete-registration-form',
	templateUrl: './complete-registration-form.component.html',
	styleUrls: ['./complete-registration-form.component.scss'],
})
export class CompleteRegistrationFormComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	completeSignupSteps = [];
	wizardSteps: Step[] = [];
	activeStep = 1;
	fields = [{ first_name: '' }, { last_name: '' }, { birth_date: '' }];
	constructor(private completeRegistrationFormService: CompleteRegistrationFormService) {}

	ngOnInit(): void {
		this.getSchemaList();
	}

	onSubmit(): void {
		console.log(this.formGroup);
		console.log(this.formGroup.value);
	}

	getSchemaList(): any {
		this.completeRegistrationFormService.getFormSchema().subscribe(data => {
			console.log(data);
			this.completeSignupSteps = data.steps;
			this.wizardGenerator(data?.steps?.length);
		});
	}

	// generate top wizard based on schema
	wizardGenerator(stepsNumber: number): void {
		for (let i = 0; i < stepsNumber; i++) {
			// i !== 1
			this.wizardSteps.push({ isDisabled: false, isActive: i === 0 });
		}
	}

	activateStep(event: any): void {
		console.log(event);
		for (let i = 0; i < this.completeSignupSteps.length; i++) {
			// i !== 1
			if (i !== event.index) {
				this.wizardSteps[i].isActive = false;
			} else {
				this.activeStep = i;
				this.wizardSteps[i].isActive = true;
			}
			// this.wizardSteps.push({ isDisabled: false, isActive: i === event.index })
		}
		// this.wizardSteps[stepNumber].isActive = true;
	}
}
