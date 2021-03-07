import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CompleteRegistrationFormService } from './services/complete-registration-form.service';
import { Step } from '@shared/models/wizard-step.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-complete-registration-form',
	templateUrl: './complete-registration-form.component.html',
	styleUrls: ['./complete-registration-form.component.scss'],
})
export class CompleteRegistrationFormComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	numberOfSteps = 0;
	stepSections = [] as any;
	wizardSteps: Step[] = [];
	activeStep = 0;
	sectionFormData: any;
	fields = [{ first_name: '' }, { last_name: '' }, { birth_date: '' }];
	constructor(
		private completeRegistrationFormService: CompleteRegistrationFormService,
		private currentUserService: CurrentUserService,
		private toastService: ToastService,
		private translate: TranslateService,
		private router: Router,
	) {}

	ngOnInit(): void {
		// activate next step to already completed one
		this.getFormValues();

		console.log(this.formGroup);
		console.log(this.formGroup?.value?.professional_experience);
	}

	getFormValues(): any {
		this.completeRegistrationFormService.getFormValues(this.activeStep).subscribe(data => {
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
			this.wizardSteps.push({ isDisabled: true, isActive: i === 0 });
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
	}

	back(): void {
		this.activateStep({
			index: --this.activeStep,
		});
	}

	onSubmit(): void {
		this.completeRegistrationFormService
			.update(
				this.completeRegistrationFormService.generatePayload(
					this.stepSections,
					this.formGroup,
					this.activeStep,
				),
			)
			.subscribe(
				() => {
					if (this.activeStep + 1 !== this.numberOfSteps) {
						this.activateStep({ index: ++this.activeStep });
					} else {
						this.router.navigate(['/job-seeker/profile']);
					}
				},
				(error: any) => {
					if (error?.error?.errors) {
						this.toastService.show(this.translate.instant(error?.error?.errors[0]?.msg), {
							classname: 'bg-danger text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
					}
				},
			);
	}
}
