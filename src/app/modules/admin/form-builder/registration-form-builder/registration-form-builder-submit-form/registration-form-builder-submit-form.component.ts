import { Component, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES, REDIRECT_AFTER_TIME, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { FieldsBuilderService } from '../../services/fields-builder.service';
import { JobSeekerDynamicField } from '@shared/models/job-seeker-dynamic-field.model';
import { RegistrationFormSettingsModalComponent } from '../components/registration-form-settings-modal/registration-form-settings-modal.component';
import { ToastService } from '@shared/services/toast/toast.service';
import { RegistrationFormBuilderService } from '../../services/registration-form-builder.service';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import {
	RegistrationForm,
	RegistrationFormSection,
	RegistrationFormStep,
} from '@shared/models/registration-form.model';

@Component({
	selector: 'hyr-registration-form-builder',
	templateUrl: './registration-form-builder-submit-form.component.html',
	styleUrls: ['./registration-form-builder-submit-form.component.scss'],
})
export class RegistrationFormBuilderSubmitFormComponent implements OnInit {
	activeStepNumber = 0;
	isCreateBtnDisabled = false;
	registrationFormId = '';
	mainRegistrationFormGroup: FormGroup = new FormGroup({});
	formSteps: RegistrationFormStep[] = [];
	availableInputsList: DynamicInput[] = [];
	formName: DynamicInput = {
		key: 'formName',
		label: '',
		placeholder: 'settings.form_builder.form_name',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
		config: {
			hideTopLabel: true,
			focus: true,
			classes: 'fs-20 font-weight-bold bg-body primary-border',
		},
	};

	constructor(
		public modalService: NgbModal,
		public translateService: TranslateService,
		private fieldsBuilderService: FieldsBuilderService,
		private registrationFormBuilderService: RegistrationFormBuilderService,
		private toastService: ToastService,
		private activatedRoute: ActivatedRoute,
		private router: Router,
	) {}
	// TODO validate all fields before submit
	ngOnInit(): void {
		this.getAvailableInputsList();
		this.defineStepsFormArray();
		this.activatedRoute.paramMap.subscribe((params: ParamMap) => {
			this.registrationFormId = params.get('id') as string;
			if (this.registrationFormId) {
				this.getRegistrationFormDetails(params.get('id') as string);
			} else {
				this.addNewStep();
			}
		});
		// TODO:: remove selected items in update case from available inputs
	}

	// TODO :: Important make sure to trim titles

	// TODO:: Check updated composite if reflected  after already added into reg form

	get formStepsArray(): FormArray {
		return this.mainRegistrationFormGroup.get('formSteps') as FormArray;
	}

	get formSectionArray(): FormArray {
		return this.formStepsArray.controls[this.activeStepNumber] as FormArray;
	}

	defineStepsFormArray(): void {
		this.mainRegistrationFormGroup.addControl('formSteps', new FormArray([]));
	}

	getAvailableInputsList(): void {
		this.fieldsBuilderService.getAvailableInputsList({ limit: 500 }).subscribe((data: JobSeekerDynamicField) => {
			this.availableInputsList = data.docs;
		});
	}

	getRegistrationFormDetails(id: string): void {
		this.registrationFormBuilderService.getRegistrationFormDetails(id).subscribe((data: RegistrationForm) => {
			this.mainRegistrationFormGroup.patchValue({ formName: data.name });
			data.steps.forEach((step: RegistrationFormStep) => {
				this.addNewStep(step);
			});
		});
	}

	addNewStep(step: RegistrationFormStep = { order: 0, sections: [{ title: '', fields: [] }] }): void {
		// when add new step if the step don't have data[sections] we need to init new section
		this.formSteps.push(step);

		// generate section form items based on how many in the step
		const sectionsGroups: FormGroup[] = [];
		step.sections.forEach((section: RegistrationFormSection) => {
			sectionsGroups.push(new FormGroup({ sectionTitle: new FormControl(section.title) }));
		});

		this.formStepsArray.push(new FormArray([...sectionsGroups]));
	}

	addNewSection(): void {
		console.log(this.mainRegistrationFormGroup);
		this.formSectionArray.push(new FormGroup({ sectionTitle: new FormControl() }));
		this.formSteps[this.activeStepNumber].sections.push({ title: '', fields: [] });
	}

	stepClicked($event: { stepNumber: number }): void {
		this.activeStepNumber = $event.stepNumber;
	}

	moveItem($event: any): void {
		if ($event.effect === 'move') {
			const index = $event.list.indexOf($event.item);
			$event.list.splice(index, 1);
		}
	}

	openAdvancedRegistrationFormSettingsModal(): void {
		const modalReference = this.modalService.open(RegistrationFormSettingsModalComponent);
		modalReference.componentInstance.header = this.translateService.instant(
			'settings.form_builder.add_new_registration_form',
		);
		modalReference.componentInstance.body = this.translateService.instant(
			'talent_acquisition.submit_evaluation_confirmation_body',
		);
		// TODO:: implement this
		modalReference.result.then(
			() => {},
			() => {},
		);
	}

	// TODO:: should check this on update to remove sections already selected
	removeItemFromAvailableInputsList(id: string): void {
		const itemIndex = this.availableInputsList.findIndex((section: DynamicInput) => {
			return section._id === id;
		});

		if (itemIndex > -1) {
			this.availableInputsList.splice(itemIndex, 1);
		}
	}

	onDropInFormTemplateSection($event: any): void {
		console.log($event.event.data);
		// $event.event.index = $event.event.index ? $event.event.index - 1 : $event.event.index;
		if ($event.list && $event.event.dropEffect === 'move') {
			this.addItemInDestinationArea($event);
			// TODO:: remove on edit
			this.removeItemFromAvailableInputsList($event.event.data?._id);
		}
	}

	addItemInDestinationArea($event: any): void {
		let index = $event.event.index;
		if (typeof index === 'undefined') {
			index = $event.list?.length;
		}

		$event.list?.splice(index, 0, $event.event.data);
	}

	// showAlertModal(text: string): void {
	// 	const modal = this.modalService.open(ModalComponent, { centered: true });
	// 	modal.componentInstance.type = 'alert';
	// 	modal.componentInstance.body = this.translateService.instant(text);
	// }

	moveSectionUp(index: number): void {
		const sectionToMove = this.formSteps[this.activeStepNumber].sections?.splice(index, 1);
		this.formSteps[this.activeStepNumber].sections?.splice(index - 1, 0, sectionToMove[0]);
		const currentGroup = this.formSectionArray.at(index);
		this.formSectionArray.removeAt(index);
		this.formSectionArray.insert(index - 1, currentGroup);
	}

	moveSectionDown(index: number): void {
		const sectionToMove = this.formSteps[this.activeStepNumber].sections?.splice(index, 1);
		this.formSteps[this.activeStepNumber].sections?.splice(index + 1, 0, sectionToMove[0]);
		const currentGroup = this.formSectionArray.at(index);
		this.formSectionArray.removeAt(index);
		this.formSectionArray.insert(index + 1, currentGroup);
	}

	sectionUpdated(event: any): void {
		this.formSteps[this.activeStepNumber].sections[event.sectionIndex] = { ...event.section };
	}

	submitRegistrationForm(): void {
		this.isCreateBtnDisabled = true;
		this.mainRegistrationFormGroup.markAllAsTouched();
		scrollToFirstInvalidControl();
		const formSchema: RegistrationForm = {
			_id: this.registrationFormId,
			name: this.mainRegistrationFormGroup.value.formName,
			icon: '',
			image: '',
			steps: this.formSteps.map((step: RegistrationFormStep, stepIndex: number) => {
				return {
					order: stepIndex,
					sections: step.sections.map((section: RegistrationFormSection, index: number) => {
						return {
							title: this.formStepsArray.value[stepIndex][index]?.sectionTitle,
							fields: section.fields,
						};
					}),
				};
			}),
		};

		this.registrationFormId ? this.updateRegistrationForm(formSchema) : this.createRegistrationForm(formSchema);
	}

	createRegistrationForm(formSchema: RegistrationForm): void {
		this.registrationFormBuilderService.createRegistrationForm(formSchema).subscribe(
			() => {
				this.isCreateBtnDisabled = false;
				this.toastService.show(
					this.translateService.instant('settings.form_builder.new_registration_form_added_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);

				setTimeout(() => {
					this.router.navigate(['/admin/form-builder']);
				}, REDIRECT_AFTER_TIME);
			},
			() => {
				this.isCreateBtnDisabled = false;
			},
		);
	}
	updateRegistrationForm(formSchema: RegistrationForm): void {
		this.registrationFormBuilderService.updateRegistrationForm(formSchema).subscribe(
			() => {
				this.isCreateBtnDisabled = false;
				this.toastService.show(
					this.translateService.instant('settings.form_builder.new_registration_form_added_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
				setTimeout(() => {
					this.router.navigate(['/admin/form-builder']);
				}, REDIRECT_AFTER_TIME);
			},
			() => {
				this.isCreateBtnDisabled = false;
			},
		);
	}
	removeSection(index: number): void {
		const removeSectionModalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		removeSectionModalReference.componentInstance.body = this.translateService.instant(
			'settings.form_builder.are_you_sure_want_to_delete_this_section',
		);
		removeSectionModalReference.result
			.then(() => {
				this.formSectionArray.removeAt(index);
				this.formSteps[this.activeStepNumber].sections.splice(index, 1);
				this.toastService.show(
					this.translateService.instant('settings.form_builder.section_deleted_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
			})
			.catch(() => {});
	}
}
