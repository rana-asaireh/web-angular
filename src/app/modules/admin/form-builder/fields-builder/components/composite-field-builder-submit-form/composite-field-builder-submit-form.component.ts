import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants';
import { JobSeekerDynamicInput } from '@shared/models/job-seeker-dynamic-field.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-composite-field-builder-submit-form',
	templateUrl: './composite-field-builder-submit-form.component.html',
	styleUrls: ['./composite-field-builder-submit-form.component.scss'],
})
export class CompositeFieldBuilderSubmitFormComponent implements OnInit {
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() itemMoved = new EventEmitter<any>();
	@Output() itemDroppedInMainFormTemplate = new EventEmitter<any>();
	@Output() itemDroppedInFormTemplateSection = new EventEmitter<any>();
	@Output() showInputConfigModalClicked = new EventEmitter<any>();
	compositeFormGroup: FormGroup = new FormGroup({});
	compositeTitle: DynamicInput = {
		key: 'compositeTitle',
		label: '',
		placeholder: 'settings.form_builder.composite_title',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
		config: {
			hideTopLabel: true,
			focus: true,
		},
	};
	compositeFields: JobSeekerDynamicInput[] = [];
	moveTypes = {
		INTERNAL: 'internal',
		EXTERNAL: 'external',
	};
	currentMoveType = this.moveTypes.EXTERNAL;

	constructor(public modalService: NgbModal, public translateService: TranslateService) {}

	ngOnInit(): void {}

	updateMoveFieldType(moveType: string): void {
		this.currentMoveType = moveType;
	}

	moveItem($event: any): void {
		console.log('move', $event);
		if ($event.effect === 'move') {
			const index = $event.list.indexOf($event.item);
			$event.list.splice(index, 1);
		}
	}

	onDropInFormTemplate($event: any): void {
		if ($event.list === undefined) {
			$event.list = [];
		}

		if ($event.list && ($event.event.dropEffect === 'copy' || $event.event.dropEffect === 'move')) {
			// prevent drop already added field when drag from available fields
			if (
				this.checkIfFieldAlreadyAddedToComposite($event.event?.data) &&
				this.currentMoveType === this.moveTypes.EXTERNAL
			) {
				this.showAlertModal('settings.form_builder.field_with_same_key_already_added');
			} else {
				this.addItemInDestinationArea($event);
			}
		}

		this.updateMoveFieldType(this.moveTypes.EXTERNAL);
	}

	checkIfFieldAlreadyAddedToComposite(droppedField: JobSeekerDynamicInput): boolean {
		return this.compositeFields.some((inputField: JobSeekerDynamicInput) => {
			return inputField.key === droppedField.key;
		});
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
}
