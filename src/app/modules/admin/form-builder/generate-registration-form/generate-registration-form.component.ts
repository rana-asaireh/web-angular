import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { FormBuilderDataService } from '../services/form-builder-data.service';

@Component({
	selector: 'hyr-generate-registration-form',
	templateUrl: './generate-registration-form.component.html',
	styleUrls: ['./generate-registration-form.component.scss'],
})
export class GenerateRegistrationFormComponent implements OnInit {
	stepsNumber = 1;
	activeStepNumber = 0;
	formStepsNumbers: number[] = [];
	mainRegistrationFormGroup: FormGroup = new FormGroup({});
	templateSections = [
		[
			{
				content: 'Section',
				effectAllowed: 'move',
				disable: false,
				handle: false,
				isSection: true,
				_id: '1312312312',
				subSections: [
					{
						content: 'Sub 1',
						effectAllowed: 'move',
						disable: false,
						handle: false,
						isSection: false,
					},
					{
						content: 'Sub 2',
						effectAllowed: 'move',
						disable: false,
						handle: false,
						isSection: false,
					},
				],
			},
		],
		[
			{
				content: 'Section 1',
				effectAllowed: 'move',
				disable: false,
				handle: false,
				isSection: true,
				_id: '1312312312',
				subSections: [
					{
						content: 'Sub 24444',
						effectAllowed: 'move',
						disable: false,
						handle: false,
						isSection: false,
					},
				],
			},
		],
	];
	availableInputsList = [];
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
		private location: Location,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private formBuilderDataService: FormBuilderDataService,
	) {}

	ngOnInit(): void {
		this.getAvailableInputsList();
		this.formStepsNumbers = [...Array(this.templateSections.length).keys()];
	}

	getAvailableInputsList(): void {
		// TODO:: change any to type
		this.formBuilderDataService.getAvailableInputsList().subscribe((data: any) => {
			this.availableInputsList = data;
		});
	}

	addNewStep(): void {
		this.stepsNumber++;
		this.templateSections.push([]);
		this.formStepsNumbers = [...Array(this.templateSections.length).keys()];
		console.log('add');
		console.log(this.formStepsNumbers);
	}

	stepClicked($event: any): void {
		this.activeStepNumber = $event.stepNumber;
		console.log(this.templateSections);
	}

	moveItem($event: any): void {
		if ($event.effect === 'move') {
			const index = $event.list.indexOf($event.item);
			$event.list.splice(index, 1);
		}
	}

	// onDragEnd(event: DragEvent, test:any): void {
	//     // console.log(event);
	//     // console.log(test);
	// }

	onDropInFormTemplate($event: any): void {
		console.log($event);
		if ($event.list === undefined) {
			$event.list = [];
			console.log($event);
		}
		if ($event.event.data.isSection) {
			if ($event.list && ($event.event.dropEffect === 'copy' || $event.event.dropEffect === 'move')) {
				this.addItemInDestinationArea($event);
				this.removeItemFromAvailableInputsList($event.event.data?._id);

				console.log($event.list);
			}
		} else {
			this.showAlertModal('settings.form_builder.you_cant_add_input_directly_without_section');
		}
	}

	// TODO:: should check this on update to remove sections already selected
	removeItemFromAvailableInputsList(id: string): void {
		const itemIndex = this.availableInputsList.findIndex((section: any) => {
			return section._id === id;
		});

		if (itemIndex > -1) {
			this.availableInputsList.splice(itemIndex, 1);
		}
	}

	onDropInFormTemplateSection($event: any): void {
		console.log('on drop drag sub item ');

		$event.event.index = $event.event.index ? $event.event.index - 1 : $event.event.index;
		if ($event.list && $event.event.dropEffect === 'move') {
			this.addItemInDestinationArea($event);
		}
	}

	addItemInDestinationArea($event: any): void {
		console.log($event);
		let index = $event.event.index;
		if (typeof index === 'undefined') {
			index = $event.list?.length;
		}

		$event.list?.splice(index, 0, $event.event.data);

		// this.templateSections[this.activeStepNumber] = $event.list;
		// if (this.activeStepNumber > this.templateSections.length) {
		//     this.templateSections[this.activeStepNumber] = $event.list;
		// }
		// else {
		//     this.templateSections.push($event.list)
		// }
		console.log(this.activeStepNumber);
		console.log($event.list);
		// this.templateSections.push($event.list)
		console.log(this.templateSections);
	}

	showAlertModal(text: string): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.type = 'alert';
		modal.componentInstance.body = this.translateService.instant(text);
	}

	goBack(): void {
		this.location.back();
	}
}
