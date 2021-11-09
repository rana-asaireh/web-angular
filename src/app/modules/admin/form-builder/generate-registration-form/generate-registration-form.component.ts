import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { DRAG_DROP_EFFECTS, INPUT_BUILDER_TYPES } from '@shared/constants';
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
	activeStepNumber = 1;
	templates = [1, 2, 3];
	dragDropEffects = DRAG_DROP_EFFECTS;
	mainRegistrationFormGroup: FormGroup = new FormGroup({});
	templateSections = [];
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
	}

	getAvailableInputsList(): void {
		// TODO:: change any to type
		this.formBuilderDataService.getAvailableInputsList().subscribe((data: any) => {
			this.availableInputsList = data;
		});
	}

	addNewStep(): void {
		this.stepsNumber++;
	}

	stepClicked($event: any): void {
		this.activeStepNumber = $event.stepNumber;
	}

	moveItem($event: any): void {
		if ($event.effect === this.dragDropEffects.MOVE) {
			const index = $event.list.indexOf($event.item);
			$event.list.splice(index, 1);
		}
	}

	// onDragEnd(event: DragEvent, test:any): void {
	//     // console.log(event);
	//     // console.log(test);
	// }

	onDropInFormTemplate($event: any): void {
		if ($event.event.data.isSection) {
			if (
				$event.list &&
				($event.event.dropEffect === this.dragDropEffects.COPY ||
					$event.event.dropEffect === this.dragDropEffects.MOVE)
			) {
				this.addItemInDestinationArea($event);
				this.removeItemFromAvailableInputsList($event.event.data?._id);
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
		if ($event.list && $event.event.dropEffect === this.dragDropEffects.MOVE) {
			this.addItemInDestinationArea($event);
		}
	}

	addItemInDestinationArea($event: any): void {
		let index = $event.event.index;
		if (typeof index === 'undefined') {
			index = $event.list?.length;
		}

		$event.list?.splice(index, 0, $event.event.data);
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
