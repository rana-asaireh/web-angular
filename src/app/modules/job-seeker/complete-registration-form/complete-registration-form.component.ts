import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CompleteRegistrationFormService } from './services/complete-registration-form.service';
import { Step } from '@shared/models/wizard-step.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-complete-registration-form',
	templateUrl: './complete-registration-form.component.html',
	styleUrls: ['./complete-registration-form.component.scss'],
})
export class CompleteRegistrationFormComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	completeSignupSteps = [] as any;
	wizardSteps: Step[] = [];
	activeStep = 0;
	sectionFormData: any;
	fields = [{ first_name: '' }, { last_name: '' }, { birth_date: '' }];
	constructor(
		private completeRegistrationFormService: CompleteRegistrationFormService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.getSchemaList();
	}

	getSchemaList(): any {
		this.completeRegistrationFormService.getFormSchema().subscribe(data => {
			this.completeSignupSteps = data.steps;
			this.wizardGenerator(data?.steps?.length);

			// activate next step to already completed one
			this.activeStep = this.currentUserService.getCompleteRegistrationStep();
			this.activateStep({ index: this.currentUserService.getCompleteRegistrationStep() });
		});
	}

	getFormValues(): any {
		this.completeRegistrationFormService.getFormValues(this.activeStep).subscribe(data => {
			console.log(data);
			this.sectionFormData = data;
		});
	}

	// generate top wizard based on schema
	wizardGenerator(stepsNumber: number): void {
		for (let i = 0; i < stepsNumber; i++) {
			this.wizardSteps.push({ isDisabled: false, isActive: i === 0 });
		}
	}

	activateStep(event: any): void {
		for (let i = 0; i < this.completeSignupSteps.length; i++) {
			if (i <= event.index) {
				if (i === event.index) {
					this.activeStep = i;
				}
				this.wizardSteps[i].isActive = true;
			} else {
				this.wizardSteps[i].isActive = false;
			}
		}

		// if user already saved steps
		if (this.activeStep > 0) {
		}

		this.getFormValues();

		console.log(this.activeStep);
	}

	back(): void {
		this.activateStep({
			index: --this.activeStep,
		});
	}

	onSubmit(): void {
		console.log(this.formGroup);
		console.log(this.formGroup.value);
		this.completeRegistrationFormService
			.update(
				this.completeRegistrationFormService.generatePayload(
					this.completeSignupSteps[this.activeStep],
					this.formGroup,
				),
			)
			.subscribe(data => {
				console.log(data);
				if (this.activeStep + 1 !== this.completeSignupSteps.length) {
					this.activateStep({ index: ++this.activeStep });
				} else {
					// TODO:: should redirect to profile
				}
			});
	}
}
