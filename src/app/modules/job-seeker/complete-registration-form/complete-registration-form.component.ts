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

	// TODO this should be remove and make next and submit buttons dynamic
	// completeSignupSteps = [1,2,3,4] as any;
	numberOfSteps = 0;
	stepSections = [] as any;
	wizardSteps: Step[] = [];
	activeStep = 0;
	sectionFormData: any;
	fields = [{ first_name: '' }, { last_name: '' }, { birth_date: '' }];
	constructor(
		private completeRegistrationFormService: CompleteRegistrationFormService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		// activate next step to already completed one
		this.getFormValues();
	}

	// getSchemaList(): any {
	// 	this.completeRegistrationFormService.getFormSchema().subscribe(data => {
	// 		this.completeSignupSteps = data.steps;
	// 		this.wizardGenerator(data?.steps?.length);
	//
	// 		// activate next step to already completed one
	// 		this.activeStep = this.currentUserService.getCompleteRegistrationStep();
	// 		this.activateStep({ index: this.currentUserService.getCompleteRegistrationStep() });
	// 	});
	// }

	getFormValues(): any {
		this.completeRegistrationFormService.getFormValues(this.activeStep).subscribe(data => {
			console.log(this.numberOfSteps);

			if (!this.numberOfSteps) {
				this.numberOfSteps = data.sectionSchema.numberOfSteps;
				this.wizardGenerator(this.numberOfSteps);
				this.activeStep = this.currentUserService.getCompleteRegistrationStep();
				this.activateStep({ index: this.currentUserService.getCompleteRegistrationStep() });
			}
			this.stepSections = data.sectionSchema.sections;
			this.sectionFormData = data.stepSectionsValues;
		});
	}

	// generate top wizard based on schema
	wizardGenerator(stepsNumber: number): void {
		for (let i = 0; i < stepsNumber; i++) {
			this.wizardSteps.push({ isDisabled: false, isActive: i === 0 });
		}
	}

	activateStep(event: any): void {
		for (let i = 0; i < this.numberOfSteps; i++) {
			if (i <= event.index) {
				if (i === event.index) {
					this.activeStep = i;
				}
				this.wizardSteps[i].isActive = true;
			} else {
				this.wizardSteps[i].isActive = false;
			}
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
					this.stepSections,
					this.formGroup,
					this.activeStep,
				),
			)
			.subscribe(data => {
				console.log(data);
				if (this.activeStep + 1 !== this.numberOfSteps) {
					this.activateStep({ index: ++this.activeStep });
				} else {
					// TODO:: should redirect to profile
				}
			});
	}
}
